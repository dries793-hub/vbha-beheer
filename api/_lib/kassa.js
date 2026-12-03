import { sumupAan, sumupTx } from "./sumup.js";
import crypto from "node:crypto";
import { admin, httpErr, sendError, requireUser } from "./sb.js";
import { body, configDoc, algemeen, rateLimit } from "./publiek.js";
import { onlineConfigured } from "./betaalprovider.js";

/* ============ Kassa (fuif, kinderfeest, jaarmarkt) ============
   Config "kassa": { actief: "fuif"|"kinderfeest"|"jaarmarkt", scan: true, code: {code, sinds},
                     activiteiten: { <act>: { tegels: [{id, naam, prijs, kleur, icoon, inkom}] } } }
   Tabel "kassa": één rij per verkoop
     data {activiteit, jaar, items:[{id, naam, prijs, aantal, inkom}], bedrag, betaalwijze: bancontact|cash, status: wacht|betaald|verlopen,
           aangemeld, betaaldOp, betaalToken, betaling, ontvangen (cash)}
   Openbaar: POST /api/kassa {actie, token, ...} met een kassacode (gastlogin, 1 dag geldig). */

export const ACTS = { fuif: "In Vier en Vlam", kinderfeest: "Kinderfeest", jaarmarkt: "Jaarmarkt" };
const tid = () => "t" + crypto.randomBytes(4).toString("hex");
export function standaardTegels(act, fuif) {
  if (act === "fuif") {
    const kp = Number(fuif && (fuif.kassaPrijs || fuif.prijs)) || 7, dr = (fuif && Array.isArray(fuif.drank) ? fuif.drank : [20, 50]).map(Number).filter(v => v > 0);
    return [{ id: "inkom", naam: "Inkom", prijs: kp, kleur: "rood", icoon: "ticket", inkom: true }, ...dr.map(v => ({ id: "d" + v, naam: "Drankkaart €" + v, prijs: v, kleur: "goud", icoon: "bier" }))];
  }
  if (act === "kinderfeest") return [{ id: tid(), naam: "Frisdrank", prijs: 1.5, kleur: "blauw", icoon: "frisdrank" }, { id: tid(), naam: "Koffie", prijs: 1.5, kleur: "bruin", icoon: "koffie" }, { id: tid(), naam: "Taart", prijs: 2, kleur: "roze", icoon: "taart" }];
  return [{ id: tid(), naam: "Bier", prijs: 2.5, kleur: "goud", icoon: "bier" }, { id: tid(), naam: "Frisdrank", prijs: 2, kleur: "blauw", icoon: "frisdrank" }, { id: tid(), naam: "Koffie", prijs: 2, kleur: "bruin", icoon: "koffie" }];
}
/* Naast de vaste kassa's (fuif, kinderfeest, jaarmarkt) kan elke activiteit uit de agenda een eigen kassa krijgen
   (vinkje "Kassa gebruiken" = metKassa): sleutel "a-<id van de activiteit>". */
const vastVan = a => (t => /jaarmarkt/.test(t) ? "jaarmarkt" : /vier en vlam|fuif/.test(t) ? "fuif" : /kinderfeest/.test(t) ? "kinderfeest" : "")(String((a && a.titel) || "").toLowerCase());
export const kassaSleutel = (id, a) => !a || a.metKassa === false ? "" : vastVan(a) || (a.metKassa === true ? "a-" + id : "");
async function actVan(sb, sleutel) {
  if (ACTS[sleutel]) return { naam: ACTS[sleutel] };
  if (!/^a-/.test(String(sleutel || ""))) return null;
  const { data } = await sb.from("activiteiten").select("id,data").eq("id", sleutel.slice(2)).maybeSingle();
  if (!data || kassaSleutel(data.id, data.data) !== sleutel) return null;
  return { naam: data.data.titel || "Activiteit", jaar: Number(String(data.data.datum || "").slice(0, 4)) || null };
}
export async function kassaCfg(sb) {
  const [k, f, A] = await Promise.all([configDoc(sb, "kassa"), configDoc(sb, "fuif"), algemeen(sb)]);
  const eigen = /^a-/.test(String(k.actief || "")) ? await actVan(sb, k.actief) : null;
  const actief = ACTS[k.actief] || eigen ? k.actief : "fuif";
  const code = k.code && k.code.code ? k.code : (f.kassa && f.kassa.code ? f.kassa : null); // oude kassacode van de fuif
  const acts = k.activiteiten || {};
  const tegels = (Array.isArray(acts[actief] && acts[actief].tegels) ? acts[actief].tegels : standaardTegels(actief, f))
    .map(t => ({ id: String(t.id), naam: String(t.naam || "").slice(0, 40), prijs: Math.round(Math.max(0, Number(t.prijs) || 0) * 100) / 100, kleur: t.kleur || "grijs", icoon: t.icoon || "", inkom: !!t.inkom, ...(t.categorie ? { categorie: String(t.categorie).slice(0, 60) } : {}) })).filter(t => t.naam && t.prijs >= 0);
  const jaar = actief === "fuif" ? (Number(String(f.datum || "").slice(0, 4)) || A.jaar) : eigen ? (eigen.jaar || A.jaar) : A.jaar;
  // SumUp-kaartlezer (Air) via de SumUp-app op de gsm/tablet ("Payment Switch"): affiliate key + app-id uit Kassa › instellingen
  const su = k.sumup || {}, sumup = su.aan && /^[A-Za-z0-9_-]{8,80}$/.test(String(su.key || "")) ? { key: String(su.key), appId: String(su.appId || "be.vbha.kassa").slice(0, 120) } : null;
  return { k, actief, naam: actief === "fuif" ? (f.naam || ACTS.fuif) : eigen ? eigen.naam : ACTS[actief], tegels, scan: k.scan !== false, code, jaar, sumup }; // scannen kan bij elke activiteit
}
// kassacode: 1 dag (24 uur) geldig vanaf het aanmaken
const sleutel = () => String(process.env.BETAAL_GEHEIM || process.env.SUPABASE_SERVICE_ROLE_KEY || "");
const sig = (exp, code) => crypto.createHmac("sha256", sleutel()).update(`vbha-kassa|${exp}|${String(code).toUpperCase()}`).digest("base64url").slice(0, 32);
// standaard 1 dag; de administrator kan een eigen einde instellen (code.tot)
export const codeTot = code => code && code.code ? (code.tot && Date.parse(code.tot) ? Date.parse(code.tot) : (Date.parse(code.sinds || "") || 0) + 24 * 3600 * 1000) : 0;
function tokenOk(K, token) {
  const code = K.code && K.code.code; if (!code || !sleutel() || Date.now() > codeTot(K.code)) return false;
  const [exp, s] = String(token || "").split("."); if (!/^\d{10,13}$/.test(exp || "") || Number(exp) < Date.now()) return false;
  const a = Buffer.from(sig(exp, code)), b = Buffer.from(String(s || "")); return a.length === b.length && crypto.timingSafeEqual(a, b);
}
const rond = n => Math.round(n * 100) / 100;
async function haal(sb, id) { const { data } = await sb.from("kassa").select("id,data").eq("id", String(id || "")).maybeSingle(); return data; }
async function totalen(sb, act, jaar) {
  const out = []; for (let from = 0; ; from += 1000) { const { data, error } = await sb.from("kassa").select("data").eq("data->>activiteit", act).eq("data->>jaar", String(jaar)).eq("data->>status", "betaald").range(from, from + 999); if (error) throw error; out.push(...data); if (data.length < 1000) break; }
  const per = {}; let bc = 0, cash = 0, kaart = 0;
  for (const { data: d } of out) { for (const i of d.items || []) per[i.naam] = (per[i.naam] || 0) + (Number(i.aantal) || 0); if (d.betaalwijze === "cash") cash += Number(d.bedrag) || 0; else if (d.betaalwijze === "sumup") kaart += Number(d.bedrag) || 0; else bc += Number(d.bedrag) || 0; }
  return { verkopen: out.length, per, bancontact: rond(bc), cash: rond(cash), kaart: rond(kaart) };
}

/* ---------- kassatelling: beginkassa (wisselgeld) en eindtelling, per kassa en jaar ----------
   Tabel "kassatel" (RLS zonder policies: enkel via de server), id "<act>|<jaar>":
   data { begin: {st:{"50":2,...}, tot, op, door}, eind: {...}, log:[{soort, tot, op, door}] }
   Enkel admin en wie "Kassa" mag bewerken (kassaApi). */
export const COUPURES = [100, 50, 20, 10, 5, 2, 1, 0.5, 0.2, 0.1, 0.05, 0.02, 0.01];
export function telNet(st) {
  const o = {}; let c = 0;
  for (const w of COUPURES) { const n = Math.max(0, Math.min(100000, Math.floor(Number(st && st[String(w)]) || 0))); if (n) { o[String(w)] = n; c += n * Math.round(w * 100); } }
  return { st: o, tot: c / 100 };
}
async function tellingBewaar(sb, act, jaar, soort, st, door) {
  if (!["begin", "eind"].includes(soort)) throw httpErr(400, "Onbekende telling.");
  if (!ACTS[act] && !/^a-[\w-]+$/.test(act)) throw httpErr(400, "Onbekende kassa.");
  jaar = Number(jaar); if (!(jaar > 2000 && jaar < 2100)) throw httpErr(400, "Ongeldig jaar.");
  const id = act + "|" + jaar, { data: r } = await sb.from("kassatel").select("data").eq("id", id).maybeSingle();
  const cur = (r && r.data) || {}, t = { ...telNet(st), op: new Date().toISOString(), door: String(door || "").slice(0, 80) };
  const nieuw = { ...cur, [soort]: t, log: [...(cur.log || []), { soort, tot: t.tot, op: t.op, door: t.door }].slice(-30) };
  const { error } = await sb.from("kassatel").upsert({ id, data: nieuw, updated_at: t.op }); if (error) throw error;
  return nieuw;
}

/* ---------- openbaar: /api/kassa ---------- */
export default async function kassaPubliek(req, res) {
  res.setHeader("Cache-Control", "no-store");
  try {
    if (req.method !== "POST") throw httpErr(405, "Gebruik POST");
    const sb = admin(), b = body(req), K = await kassaCfg(sb);
    if (b.actie === "login") {
      await rateLimit(sb, req, "kassalogin", 10, 900, httpErr);
      const code = K.code && K.code.code, inv = String(b.code || "").trim().toUpperCase().replace(/\s+/g, "");
      const a = Buffer.from(String(code || "").toUpperCase()), x = Buffer.from(inv);
      if (!code || a.length !== x.length || !crypto.timingSafeEqual(a, x)) throw httpErr(403, "Deze kassacode klopt niet.");
      if (Date.now() > codeTot(K.code)) throw httpErr(403, "Deze kassacode is verlopen. Vraag een nieuwe code aan het bestuur.");
      const exp = String(codeTot(K.code)); // toegang zolang de kassacode geldig is
      return res.status(200).json({ ok: true, token: exp + "." + sig(exp, code), tot: Number(exp) });
    }
    /* terugkeerpagina na SumUp (/kassa-terug): kan in een ander tabblad of in Safari openen dan de kassa zelf (app op het beginscherm),
       dus zonder kassatoegang, maar met het geheime betaaltoken van precies deze verkoop. Een "gelukt" wordt zoals bij de kassa nagekeken bij SumUp. */
    const terug = b.actie === "terug";
    if (!terug && !tokenOk(K, b.token)) throw httpErr(401, "Je kassatoegang is verlopen. Geef een geldige kassacode in.");
    await rateLimit(sb, req, "kassa", 900, 600, httpErr);
    if (b.actie === "stand") {
      let fuif = null;
      if (K.actief === "fuif") { const { fuifStand } = await import("./fuif.js"); fuif = await fuifStand(sb, K.jaar); }
      return res.status(200).json({ ok: true, activiteit: K.actief, naam: K.naam, tegels: K.tegels, scan: K.scan, online: onlineConfigured(), sumup: K.sumup, jaar: K.jaar, totalen: await totalen(sb, K.actief, K.jaar), fuif });
    }
    if (b.actie === "scan") { if (!K.scan) throw httpErr(403, "Scannen staat uit."); const { scanTicket } = await import("./fuif.js"); return res.status(200).json(await scanTicket(sb, b.code, "kassa (gast)", false)); }
    if (b.actie === "verkoop") {
      const want = b.items || {};let cash = b.betaalwijze === "cash", kaart = b.betaalwijze === "sumup";
      if (kaart && !K.sumup) throw httpErr(501, "De SumUp-kaartlezer staat niet aan in de kassa-instellingen.");
      const items = K.tegels.map(t => ({ id: t.id, naam: t.naam, prijs: t.prijs, aantal: Math.max(0, Math.min(200, Math.floor(Number(want[t.id])) || 0)), ...(t.inkom ? { inkom: true } : {}), ...(t.categorie ? { categorie: String(t.categorie).slice(0, 60) } : {}) })).filter(i => i.aantal);
      if (!items.length) throw httpErr(400, "Kies minstens één item.");
      const bedrag = rond(items.reduce((n, i) => n + i.aantal * i.prijs, 0));
      if (b.bedrag != null && Math.abs(Number(b.bedrag) - bedrag) > 0.001) throw httpErr(409, "De prijzen werden intussen aangepast. Herlaad de kassa.");
      if (bedrag === 0) cash = true; // enkel gratis items (bv. inkom met kaart): meteen afgerond, geen betaling
      if (cash) kaart = false;
      const id = "k" + Date.now().toString(36) + crypto.randomBytes(3).toString("hex"), token = crypto.randomBytes(18).toString("base64url"), nu = new Date().toISOString();
      const row = { id, data: { activiteit: K.actief, jaar: K.jaar, items, bedrag, betaalwijze: cash ? "cash" : kaart ? "sumup" : "bancontact", status: cash ? "betaald" : "wacht", aangemeld: nu, betaalToken: token, ...(cash ? { betaaldOp: nu, ontvangen: Number(b.ontvangen) || null } : {}) } };
      if (!cash && !kaart && !onlineConfigured()) throw httpErr(501, "Bancontact is niet ingesteld.");
      const { error } = await sb.from("kassa").insert(row); if (error) throw error;
      if (cash) return res.status(200).json({ ok: true, id, bedrag, status: "SUCCEEDED" });
      if (kaart) return res.status(200).json({ ok: true, id, bedrag, bt: token, sumup: K.sumup, titel: (K.naam || "Kassa").slice(0, 40) });
      const { startBetaling } = await import("./betaal.js");
      let bt; try { bt = await startBetaling(sb, req, "kassa", row, { bedrag, jaar: K.jaar, terug: "/betaald" }); }
      catch (e) { console.error("kassa betaling", e); await sb.from("kassa").delete().eq("id", id); throw httpErr(502, "De betaling kon niet gestart worden. Probeer opnieuw."); }
      return res.status(200).json({ ok: true, id, bedrag, deeplink: bt.deeplink, qrcode: bt.qrcode, checkout: bt.checkout, verlooptOp: bt.verlooptOp });
    }
    const row = await haal(sb, b.id); if (!row) throw httpErr(404, "Verkoop niet gevonden.");
    if (terug) {
      const t1 = Buffer.from(String(row.data.betaalToken || "")), t2 = Buffer.from(String(b.t || ""));
      if (!t1.length || t1.length !== t2.length || !crypto.timingSafeEqual(t1, t2) || row.data.betaalwijze !== "sumup") throw httpErr(403, "Ongeldige link.");
      b.actie = "sumup";
    }
    if (b.actie === "status") {
      if (row.data.status === "betaald") return res.status(200).json({ ok: true, status: "SUCCEEDED" });
      // al afgesloten via de terugkeerpagina (geannuleerd/mislukt): meteen melden, ook als SumUp geen transactie heeft
      if (row.data.betaalwijze === "sumup" && row.data.status === "verlopen" && row.data.sumupFout) return res.status(200).json({ ok: true, status: "FAILED" });
      if (row.data.betaalwijze === "sumup") { const st = await suNakijken(sb, row); return res.status(200).json({ ok: true, status: st }); }
      const { controleerBetaling } = await import("./betaal.js"); const st = await controleerBetaling(sb, "kassa", row);
      return res.status(200).json({ ok: true, status: st && st.status });
    }
    if (b.actie === "sumup") { // terug uit de SumUp-app: smp-status success|failed|invalidstate; met de API-sleutel kijken we het na bij SumUp
      if (row.data.betaalwijze !== "sumup") throw httpErr(400, "Geen SumUp-verkoop.");
      if (row.data.status === "betaald") return res.status(200).json({ ok: true, status: "SUCCEEDED", bedrag: row.data.bedrag });
      const ok = String(b.status || "").toLowerCase() === "success", tx = String(b.tx || "").replace(/[^\w-]/g, "").slice(0, 60);
      let api = null; try { api = await sumupTx(row.id); } catch (e) { console.error("sumup tx", e.message); }
      if ((api && api.ok) || (ok && !(api && api.gevonden))) { // SumUp bevestigt (of de API is niet ingesteld/nog niet bijgewerkt: dan de app volgen; de geplande taak kijkt later na)
        await sb.from("kassa").update({ data: { ...row.data, status: "betaald", betaaldOp: new Date().toISOString(), sumupTx: tx || (api && api.code) || null, ...(api && api.ok ? { sumupCode: api.code, sumupOk: true } : {}) } }).eq("id", row.id).in("data->>status", ["wacht", "verlopen"]);
        return res.status(200).json({ ok: true, status: "SUCCEEDED", bedrag: row.data.bedrag });
      }
      // SumUp is nog bezig (PENDING): niet afsluiten, de kassa blijft wachten en vraagt verder na
      if (api && api.gevonden && !/FAILED|CANCELLED/.test(api.status || "")) return res.status(200).json({ ok: true, status: "PENDING", bedrag: row.data.bedrag });
      await sb.from("kassa").update({ data: { ...row.data, status: "verlopen", sumupFout: String((api && api.gevonden && api.status) || b.status || "mislukt").slice(0, 40), sumupInfo: String(b.info || "").replace(/[^\w=&.:%+ -]/g, "").slice(0, 300), gestopt: new Date().toISOString() } }).eq("id", row.id).eq("data->>status", "wacht");
      return res.status(200).json({ ok: true, status: "FAILED", bedrag: row.data.bedrag, items: row.data.items });
    }
    if (b.actie === "stop") { if (row.data.status === "wacht") await sb.from("kassa").update({ data: { ...row.data, status: "verlopen", gestopt: new Date().toISOString() } }).eq("id", row.id).eq("data->>status", "wacht"); return res.status(200).json({ ok: true }); }
    if (b.actie === "nieuweqr") {
      if (row.data.status !== "wacht") throw httpErr(409, "Deze verkoop is afgesloten.");
      const { startBetaling } = await import("./betaal.js"); const bt = await startBetaling(sb, req, "kassa", row, { bedrag: row.data.bedrag, jaar: row.data.jaar, terug: "/betaald" });
      return res.status(200).json({ ok: true, deeplink: bt.deeplink, qrcode: bt.qrcode, checkout: bt.checkout, verlooptOp: bt.verlooptOp });
    }
    throw httpErr(400, "Onbekende actie.");
  } catch (e) { sendError(res, e); }
}

// na een gelukte Bancontact-betaling (vanuit controleerBetaling / callback)
export async function kassaBetaald(sb, id) {
  const row = await haal(sb, id); if (!row || row.data.status === "betaald") return;
  await sb.from("kassa").update({ data: { ...row.data, status: "betaald", betaaldOp: (row.data.betaling && row.data.betaling.betaaldOp) || new Date().toISOString() } }).eq("id", id).in("data->>status", ["wacht", "verlopen"]);
}
// geplande taak: lopende betalingen nakijken, oude op "verlopen"
export async function kassaCron(sb) {
  const { data } = await sb.from("kassa").select("id,data").eq("data->>status", "wacht").limit(40);
  const { controleerBetaling } = await import("./betaal.js"); let n = 0, su = 0;
  for (const r of data || []) {
    try { if (r.data.betaalwijze === "sumup") { if ((await suNakijken(sb, r)) === "SUCCEEDED") { n++; continue; } }
      const st = r.data.betaling && r.data.betaling.id ? await controleerBetaling(sb, "kassa", r) : null;
      if (st && st.status === "SUCCEEDED") { await kassaBetaald(sb, r.id); n++; continue; }
      if (Date.now() - Date.parse(r.data.aangemeld || 0) > 30 * 60000) await sb.from("kassa").update({ data: { ...r.data, status: "verlopen" } }).eq("id", r.id).eq("data->>status", "wacht");
    } catch (e) { console.error("kassa cron", e); }
  }
  // SumUp: afgebroken verkopen van de laatste 24 uur (betaald maar de app kreeg geen bevestiging) en betaalde verkopen zonder bevestiging van SumUp
  if (sumupAan()) {
    const sinds = new Date(Date.now() - 24 * 3600e3).toISOString();
    const { data: S } = await sb.from("kassa").select("id,data").eq("data->>betaalwijze", "sumup").in("data->>status", ["verlopen", "betaald"]).gte("data->>aangemeld", sinds).limit(60);
    for (const r of S || []) {
      if (r.data.status === "betaald" && (r.data.sumupOk || r.data.sumupCheck)) continue;
      try { const t = await sumupTx(r.id); if (!t) break;
        if (t.ok && r.data.status !== "betaald") { await sb.from("kassa").update({ data: { ...r.data, status: "betaald", betaaldOp: new Date().toISOString(), sumupCode: t.code, sumupOk: true, laatBevestigd: true } }).eq("id", r.id).eq("data->>status", "verlopen"); su++; }
        else if (t.ok) await sb.from("kassa").update({ data: { ...r.data, sumupCode: t.code, sumupOk: true } }).eq("id", r.id);
        else if (r.data.status === "betaald" && t.gevonden && /FAILED|CANCELLED/.test(t.status)) await sb.from("kassa").update({ data: { ...r.data, sumupCheck: t.status } }).eq("id", r.id);
      } catch (e) { console.error("kassa sumup", e.message); break; }
    }
  }
  return { betaald: n, sumupLaat: su };
}
// één SumUp-verkoop in wacht nakijken bij SumUp: "SUCCEEDED" | "FAILED" | "PENDING"
async function suNakijken(sb, row) {
  let t = null; try { t = await sumupTx(row.id); } catch (e) { console.error("sumup tx", e.message); }
  if (t && t.ok) { await sb.from("kassa").update({ data: { ...row.data, status: "betaald", betaaldOp: new Date().toISOString(), sumupCode: t.code, sumupTx: row.data.sumupTx || t.code, sumupOk: true } }).eq("id", row.id).in("data->>status", ["wacht", "verlopen"]); return "SUCCEEDED"; }
  if (t && t.gevonden && /FAILED|CANCELLED/.test(t.status)) return "FAILED";
  return t && !t.gevonden ? "NONE" : "PENDING"; // NONE: SumUp kent (nog) geen betaling met deze verkoop (bv. verworpen in de SumUp-app)
}
// app (admin): POST /api/mail?f=kassa {actie:"wis", id}
/* Elk profiel (ook lezen): op de dag van een activiteit met een kassa de openbare kassa openen.
   Zet de kassa op die activiteit en maakt zo nodig een nieuwe kassacode (1 dag geldig). */
async function kassaVandaag(req, res, b) {
  const { sb } = await requireUser(req, {}), act = String(b.act || "");
  if (!ACTS[act] && !/^a-/.test(act)) throw httpErr(400, "Onbekende kassa.");
  const dag = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Brussels" });
  const { data: A } = await sb.from("activiteiten").select("id,data").eq("data->>datum", dag);
  let ok = (A || []).some(r => kassaSleutel(r.id, r.data || {}) === act);
  if (!ok && act === "kinderfeest") { const kf = await configDoc(sb, "kinderfeest"); ok = kf && kf.datum === dag; }
  if (!ok) throw httpErr(403, "Vandaag staat er geen activiteit met deze kassa in de agenda.");
  const K = await configDoc(sb, "kassa") || {};
  const geldig = K.code && K.code.code && Date.now() < codeTot(K.code);
  const nieuw = { ...K, actief: act };
  if (!geldig) { const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; nieuw.code = { code: Array.from(crypto.randomBytes(6), v => abc[v % 32]).join(""), sinds: new Date().toISOString(), door: "dashboard" }; }
  if (K.actief !== act || !geldig) { const { error } = await sb.from("config").upsert({ id: "kassa", data: nieuw }); if (error) throw error; }
  return res.status(200).json({ ok: true, code: nieuw.code.code, nieuw: !geldig });
}
export async function kassaApi(req, res) {
  res.setHeader("Cache-Control", "no-store");
  { const b0 = body(req); if (b0 && b0.actie === "vandaag") return await kassaVandaag(req, res, b0); }
  const { sb, rol, user } = await requireUser(req, { write: true, functie: "kassa" }), b = body(req);
  if (b.actie === "tellingen") { const { data, error } = await sb.from("kassatel").select("id,data"); if (error) throw error; return res.status(200).json({ ok: true, tellingen: Object.fromEntries((data || []).map(r => [r.id, r.data])) }); }
  if (b.actie === "telling") {
    let door = ""; if (user && user.id) { const { data: m } = await sb.from("bestuur").select("naam").eq("user_id", user.id).maybeSingle(); door = (m && m.naam) || ""; }
    return res.status(200).json({ ok: true, telling: await tellingBewaar(sb, String(b.act || ""), b.jaar, b.soort, b.stukken, door) });
  }
  if (b.actie === "wis") {
    if (!["admin", "bewerker"].includes(rol)) throw httpErr(403, "Enkel een administrator kan transacties wissen.");
    const { error } = await sb.from("kassa").delete().eq("id", String(b.id || "")); if (error) throw error;
    return res.status(200).json({ ok: true });
  }
  if (b.actie === "controle") { const row = await haal(sb, b.id); if (!row) throw httpErr(404, "Niet gevonden."); const { controleerBetaling } = await import("./betaal.js"); const st = await controleerBetaling(sb, "kassa", row); return res.status(200).json({ ok: true, status: st && st.status }); }
  throw httpErr(400, "Onbekende actie.");
}

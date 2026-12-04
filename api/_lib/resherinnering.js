import { admin, requireUser, sendError, httpErr } from "./sb.js";
import { algemeen, configDoc } from "./publiek.js";
import { tekenRonde } from "./lidlink.js";
import { registreer, sysMail } from "./sjabloon.js";
import { huisstijl, kaderBlok, knop, p, esc, site } from "./bevestiging.js";
import { smtpConfigured } from "./smtp.js";
import { rondeStandLid, kaartBlok } from "./open_ronde.js";

/* ============ Kalenderronde: herinnering voor reservaties die blijven liggen ============
   Wie een straat (of stuk) al een ingesteld aantal dagen gereserveerd heeft zonder ze als bedeeld te melden, krijgt één
   vriendelijke mail: nog bezig, of mag de straat terug vrij? Met de persoonlijke kaartlink (bedeeld melden of reservatie annuleren).
   Eén mail per lid per dag (alle straten samen), één keer per reservatie (ronde.data.herOp). Vanaf 10u, via de mailwachtrij.
   Nooit vanuit de testomgeving (geen SMTP).
   Config "resherinnering": {aan, dagen, laatst:"YYYY-MM-DD"}
   POST /api/mail?f=resherinnering {actie:"stand"|"test"} */
export const RH_DEF = { aan: true, dagen: 14, tussen: 7 };
const tussenVan = c => Math.max(0, Math.min(60, Number(c.tussen ?? RH_DEF.tussen) || 0));
/* wie kreeg de laatste <dagen> dagen al een herinnering over de kalenders (dozen in handen of een vorige reservatieherinnering)? */
async function recentGemaild(sb, dagen) {
  const S = new Set(); if (!dagen) return S;
  const { data } = await sb.from("mail_wachtrij").select("data").or("batch.like.kalender-herinnering-2*,batch.like.ronde-herinnering-2*").in("status", ["ok", "wacht", "bezig"]).gte("gemaakt", new Date(Date.now() - dagen * 864e5).toISOString()).limit(2000);
  for (const r of data || []) { const a = String((r.data && r.data.aan) || "").trim().toLowerCase(); if (a) S.add(a); }
  return S;
}
const geldig = a => /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(String(a || ""));
const vandaagBxl = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Brussels" }).format(new Date());
const uurBxl = () => Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Brussels", hour: "2-digit", hour12: false }).format(new Date()));
const dagenVan = c => Math.max(3, Math.min(90, Number(c.dagen) || RH_DEF.dagen));

registreer({ key: "ronde-reservatie-herinnering", naam: "Kalenderronde: reservatie nog niet bedeeld",
  wanneer: "Een ingesteld aantal dagen na een reservatie op de kaart, als de straat nog niet als bedeeld gemeld is (Kalenders › tandwiel). Eén keer per reservatie.",
  onderwerp: "Nog bezig met je straten voor de kalenderronde?",
  body: p("Dag {voornaam}!") + p("Een tijdje geleden reserveerde je {als:een}deze straat{/als:een}{niet:een}deze straten{/niet:een} voor de kalenderronde. Bedankt daarvoor!")
    + kaderBlok("Nog niet als bedeeld gemeld", "{straten}")
    + p("Ben je er nog mee bezig? Dan hoef je niets te doen. Ben je al klaar, meld het dan even als <b>bedeeld</b> op je kaart.")
    + p("Lukt het niet meer? Geen probleem: geef de straat via je kaart terug vrij (<b>Reservatie annuleren</b>), dan kan iemand anders ze overnemen.")
    + "{kaart}<p>{knop_kaart}</p>" + p("Alvast bedankt voor je hulp!"),
  velden: [["voornaam", "Voornaam"], ["jaar", "Jaar"], ["straten", "Lijst met de straten"], ["aantal_straten", "Aantal straten"], ["dagen", "Aantal dagen gereserveerd (bv. 14 dagen)"], ["link_kaart", "Persoonlijke link naar de kaart"], ["knop_kaart", "Knop naar de kaart"], ["kaart", "Kaartje met al je straten + totaal"]],
  voorbeeld: { voornaam: "Jan", jaar: "2026", aantal_straten: "2", dagen: "14 dagen", link_kaart: "https://vbha.be/kaart", een: "" } });

/* reservaties die een herinnering nodig hebben, per lid */
async function teLang(sb, jaar, dagen) {
  const grens = Date.now() - dagen * 864e5, rijen = [];
  for (let van = 0; ; van += 1000) {
    const { data, error } = await sb.from("ronde").select("id,data").eq("data->>jaar", String(jaar)).eq("data->>status", "reserved").range(van, van + 999);
    if (error) throw error; rijen.push(...(data || [])); if (!data || data.length < 1000) break;
  }
  // al als bedeeld gemeld maar nog niet nagekeken door het bestuur: geen herinnering
  const gemeld = new Set();
  { const { data: M } = await sb.from("rondemeldingen").select("data").eq("data->>jaar", String(jaar)).eq("data->>soort", "done").eq("data->>stand", "open").limit(1000);
    for (const m of M || []) for (const s of (m.data && m.data.straten) || []) gemeld.add(String(s)); }
  const G = new Map();
  for (const r of rijen) { const d = r.data || {}; const t = Date.parse(d.at || ""); if (!d.lidId || d.herOp || !t || t > grens || gemeld.has(String(d.straat))) continue;
    if (!G.has(d.lidId)) G.set(d.lidId, []); G.get(d.lidId).push(r); }
  return G;
}

async function ledenVan(sb, ids) {
  const L = new Map(); for (let i = 0; i < ids.length; i += 200) { const { data } = await sb.from("leden").select("id,data").in("id", ids.slice(i, i + 200)); for (const l of data || []) L.set(l.id, l.data || {}); }
  return L;
}

async function mailVoor(sb, A, lidId, lid, rs, dagen, kaartVan = lidId) {
  const ADR = await (await import("./adressen.js")).krTelling(sb), NM = (await import("./kr_namen.js")).default;
  const per = new Map(); for (const r of rs) { const id = String(r.data.straat || ""), sid = id.split("~")[0], k = NM[sid] || sid; per.set(k, { deel: (per.get(k)?.deel) || id.includes("~"), a: (per.get(k)?.a || 0) + (Number(ADR[id]) || 0) }); }
  const S = [...per].map(([naam, x]) => ({ naam: naam + (x.deel ? " (deel)" : ""), a: x.a })).sort((a, b) => a.naam.localeCompare(b.naam, "nl"));
  const link = lidId ? site() + `/kaart?k=${encodeURIComponent(lidId)}&j=${A.jaar}&t=${tekenRonde(lidId, A.jaar)}` : site() + "/kaart";
  const ST = kaartVan ? await rondeStandLid(sb, A.jaar, kaartVan).catch(() => null) : null;
  const m = await sysMail(sb, "ronde-reservatie-herinnering", { voornaam: esc(lid.voornaam || "lid"), jaar: String(A.jaar), een: S.length === 1, aantal_straten: S.length, dagen: dagen + " dagen", kaart: kaartBlok(ST),
    straten: S.map(x => p(`<b>${esc(x.naam)}</b>${x.a ? ` · ${x.a} ${x.a === 1 ? "adres" : "adressen"}` : ""}`, "margin:0 0 6px")).join(""), link_kaart: esc(link), knop_kaart: knop("Open mijn kaart", link) });
  return { onderwerp: m.onderwerp, html: huisstijl(m.html, A.vereniging || "Vriendenkring Brandweer Hoofdpost Aalst") };
}

/* geplande taak (elk uur via de bevestigingen-cron): één ronde per dag, vanaf 10u */
export async function resHerinneringCron(sb) {
  const c = { ...RH_DEF, ...(await configDoc(sb, "resherinnering")) }; if (c.aan === false) return { uit: true };
  const vandaag = vandaagBxl(); if (c.laatst === vandaag) return { al: vandaag };
  if (uurBxl() < 10 || uurBxl() > 20) return { wacht: true };
  if (!smtpConfigured()) return { geenSmtp: true }; // testomgeving: nooit mails
  const k = await configDoc(sb, "kaart"); if (k && k.aan === false) return { kaartUit: true };
  const A = await algemeen(sb), dagen = dagenVan(c);
  // de herinnering "dozen in handen" komt binnenkort (vóór de deadline): dan nu geen aparte reservatieherinnering
  { const kh = { aan: true, dagen: 7, ...(await configDoc(sb, "kalherinnering")) }, { data: J } = await sb.from("jaren").select("data").eq("id", String(A.jaar)).maybeSingle(), t = String(J?.data?.kalTegen || "");
    if (kh.aan !== false && !(kh.verstuurd || {})[A.jaar] && /^\d{4}-\d{2}-\d{2}$/.test(t)) { const op = new Date(t + "T12:00:00Z"); op.setUTCDate(op.getUTCDate() - (Math.max(1, Math.min(60, Number(kh.dagen) || 7))));
      const opIso = op.toISOString().slice(0, 10), grens = new Date(Date.now() + tussenVan(c) * 864e5).toISOString().slice(0, 10); if (opIso >= vandaag && opIso <= grens) return { wachtOpDozenHerinnering: opIso }; } }
  const G = await teLang(sb, A.jaar, dagen);
  // eerst de dag noteren: nooit twee rondes op dezelfde dag
  const c2 = await configDoc(sb, "resherinnering"); await sb.from("config").upsert({ id: "resherinnering", data: { ...c2, laatst: vandaag } });
  if (!G.size) return { verstuurd: 0 };
  const L = await ledenVan(sb, [...G.keys()]), nu = new Date().toISOString(), berichten = [], recent = await recentGemaild(sb, tussenVan(c));
  let zonder = 0, later = 0;
  for (const [lidId, rs] of G) {
    const lid = L.get(lidId) || {}, aan = String(lid.email || "").trim();
    if (geldig(aan) && recent.has(aan.toLowerCase())) { later++; continue; } // kort geleden al een herinnering: later (niet als verstuurd noteren)
    for (const r of rs) await sb.from("ronde").update({ data: { ...r.data, herOp: nu, ...(geldig(aan) ? {} : { herNiet: "geen e-mailadres" }) } }).eq("id", r.id).is("data->herOp", null);
    if (!geldig(aan)) { zonder++; continue; }
    const m = await mailVoor(sb, A, lidId, lid, rs, dagen);
    berichten.push({ batch: "ronde-herinnering-" + vandaag, data: { aan, aanNaam: `${lid.voornaam || ""} ${lid.naam || ""}`.trim(), onderwerp: m.onderwerp, html: m.html, label: "Herinnering reservatie kalenderronde" } });
  }
  for (let i = 0; i < berichten.length; i += 200) { const { error } = await sb.from("mail_wachtrij").insert(berichten.slice(i, i + 200)); if (error) throw error; }
  return { verstuurd: berichten.length, zonder, later };
}

export async function resHerinneringApi(req, res) {
  try {
    res.setHeader("Cache-Control", "no-store");
    let b = req.body || {}; if (typeof b === "string") { try { b = JSON.parse(b); } catch { b = {}; } }
    const { user } = await requireUser(req, { write: true, functie: "kalverdeling" });
    const sb = admin(), A = await algemeen(sb), c = { ...RH_DEF, ...(await configDoc(sb, "resherinnering")) }, dagen = Math.max(3, Math.min(90, Number(b.dagen) || dagenVan(c)));
    if (b.actie === "stand") {
      const G = await teLang(sb, A.jaar, dagen), L = await ledenVan(sb, [...G.keys()]);
      const zonder = [...G.keys()].filter(id => !geldig((L.get(id) || {}).email)).map(id => { const l = L.get(id) || {}; return `${l.voornaam || ""} ${l.naam || ""}`.trim() || id; });
      const recent = await recentGemaild(sb, tussenVan({ tussen: b.tussen ?? c.tussen })), wacht = [...G.keys()].filter(id => recent.has(String((L.get(id) || {}).email || "").trim().toLowerCase())).length;
      return res.status(200).json({ aan: c.aan !== false, dagen, leden: G.size, wacht, straten: [...G.values()].reduce((t, x) => t + x.length, 0), zonder, laatst: c.laatst || null, smtp: smtpConfigured() });
    }
    if (b.actie !== "test") throw httpErr(400, "Onbekende actie.");
    if (!smtpConfigured()) throw httpErr(501, "Versturen is niet ingesteld.");
    const naar = String((user && user.email) || "").trim(); if (!geldig(naar)) throw httpErr(400, "Geen e-mailadres gevonden voor jouw account.");
    // voorbeeld: straten van een bestaande reservatie, maar zonder de persoonlijke link van dat lid
    const G = await teLang(sb, A.jaar, 0), [vbId, vbRs] = [...G][0] || [null, [{ data: { straat: "slotstraat" } }]], rs = vbRs.slice(0, 3);
    const m = await mailVoor(sb, A, null, { voornaam: "Jan" }, rs, dagen, vbId); // kaartje van dat lid, zonder zijn persoonlijke link
    const { error } = await sb.from("mail_wachtrij").insert({ batch: "ronde-herinnering-voorbeeld", data: { aan: naar, aanNaam: "Voorbeeld", onderwerp: "[Voorbeeld] " + m.onderwerp, html: m.html } }); if (error) throw error;
    return res.status(200).json({ ok: true, naar });
  } catch (e) { sendError(res, e); }
}

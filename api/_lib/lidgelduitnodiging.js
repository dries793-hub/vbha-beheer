import { admin, requireUser, sendError, httpErr } from "./sb.js";
import { configDoc } from "./publiek.js";
import { ondertekenLinks } from "./lidlink.js";
import { smtpConfigured } from "./smtp.js";
import { meldPush } from "./push.js";
import { lidgeldLijst } from "./betaalherinnering.js";

/* ============ Uitnodiging lidgeld: elk jaar automatisch (standaard 3 januari, 10u) ============
   Aan alle leden die het lidgeld van het nieuwe werkjaar nog niet betaalden (zelfde lijst als de betalingsherinneringen:
   zonder ere-voorzitters, zonder wie al betaalde), met het gekozen sjabloon uit Communicatie › Mails.
   De app maakt het sjabloon op (zelfde opmaak en agenda als bij manueel versturen) met plaatshouders en houdt die
   momentopname bij zolang een beheerder de app open heeft; de server vult per lid in (naam, bedrag, persoonlijke links).
   Config "lidgelduitnodiging": {aan, datum:"MM-DD", tpl, render:{jaar, onderwerp, gewoon, erewacht, op, door}, verstuurd:{[jaar]:{op, aantal, zonder}}}
   Nooit vanuit de testomgeving (geen SMTP). Eén keer per jaar; venster van 14 dagen na de datum (als de server even niet bereikbaar was). */
export const LU_DEF = { aan: true, datum: "01-03", tpl: "tpl-lidgeld-agenda" };
export const LU_BEDRAG = "987654.32", LU_BEDRAG_T = "987654,32"; // plaatshouder voor het bedrag (in de opgemaakte mail)
const vandaagBxl = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Brussels" }).format(new Date());
const uurBxl = () => Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Brussels", hour: "2-digit", hour12: false }).format(new Date()));
const geldig = a => /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(String(a || ""));
const plus = (iso, d) => { const t = new Date(iso + "T12:00:00Z"); t.setUTCDate(t.getUTCDate() + d); return t.toISOString().slice(0, 10); };
const fmt = n => { const x = Number(n); return Number.isInteger(x) ? String(x) : x.toFixed(2).replace(".", ","); };
const escH = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// het werkjaar van de volgende uitnodiging (dit jaar als de datum nog komt of het venster nog loopt en ze nog niet verstuurd is)
export function volgendJaar(c, nu = vandaagBxl()) {
  const Y = Number(nu.slice(0, 4)), d = /^\d{2}-\d{2}$/.test(String(c.datum || "")) ? c.datum : LU_DEF.datum;
  return !(c.verstuurd || {})[Y] && nu <= plus(`${Y}-${d}`, 14) ? Y : Y + 1;
}

/* één mail invullen: plaatshouders van de app vervangen, daarna de persoonlijke links ondertekenen */
export function vulIn(R, x) {
  const v = R[x.ere ? "erewacht" : "gewoon"] || R.gewoon, vn = x.voornaam || "", nm = [x.voornaam, x.achternaam].filter(Boolean).join(" ") || x.naam;
  const med = `${x.achternaam || ""} ${x.voornaam || ""} lidgeld ${x.jaar}`.replace(/\s+/g, " ").trim();
  const vul = (t, h) => String(t || "").split("%40%40LIDID%40%40").join(encodeURIComponent(x.id)).split("@@LIDID@@").join(encodeURIComponent(x.id))
    .split("@@VOORNAAM@@").join(h ? escH(vn) : vn).split("@@NAAM@@").join(h ? escH(nm) : nm).split("@@MEDEDELING@@").join(h ? escH(med) : med)
    .split("b=" + LU_BEDRAG).join("b=" + Number(x.bedrag)).split(LU_BEDRAG_T).join(fmt(x.bedrag)).split(LU_BEDRAG).join(fmt(x.bedrag)).replace(/Dag\s+!/g, "Hallo!");
  return { onderwerp: vul(R.onderwerp, false), html: ondertekenLinks(vul(v, true)) };
}

async function ontvangers(sb, jaar) {
  const L = await lidgeldLijst(sb, { lidgeld: { jaar, vervaldatum: jaar + "-01-31" } });
  const ids = L.lijst.map(x => x.id), D = new Map();
  for (let i = 0; i < ids.length; i += 200) { const { data } = await sb.from("leden").select("id,data").in("id", ids.slice(i, i + 200)); for (const r of data || []) D.set(r.id, r.data || {}); }
  const bl = ((await configDoc(sb, "mail")).geblokkeerd) || {}, gezien = new Set(), lijst = [], zonder = [];
  for (const x of L.lijst) {
    const l = D.get(x.id) || {}; if (l.overleden) continue;
    const aan = String(x.aan || "").trim(), k = aan.toLowerCase();
    if (!geldig(aan)) { zonder.push(x.naam); continue; }
    if (bl[k] || gezien.has(k)) continue; gezien.add(k);
    lijst.push({ ...x, aan, voornaam: l.voornaam || x.voornaam || "", achternaam: l.naam || "", ere: l.categorie === "Erewacht" });
  }
  return { lijst, zonder };
}

/* geplande taak (elk uur via de bevestigingen-cron) */
export async function lidgeldUitnodigingCron(sb) {
  const c = { ...LU_DEF, ...(await configDoc(sb, "lidgelduitnodiging")) }; if (c.aan === false) return { uit: true };
  const nu = vandaagBxl(), Y = Number(nu.slice(0, 4)), dag = `${Y}-${/^\d{2}-\d{2}$/.test(c.datum) ? c.datum : LU_DEF.datum}`;
  if ((c.verstuurd || {})[Y]) return { al: c.verstuurd[Y].op };
  if (nu < dag || nu > plus(dag, 14) || uurBxl() < 10) return { wacht: dag };
  if (!smtpConfigured()) return { geenSmtp: true };
  const R = c.render;
  if (!R || Number(R.jaar) !== Y || !R.gewoon) { // geen opgemaakte mail voor dit jaar: niets versturen, de beheerder verwittigen (één keer per dag)
    if (c.gemeldGeenRender !== nu) { await sb.from("config").upsert({ id: "lidgelduitnodiging", data: { ...(await configDoc(sb, "lidgelduitnodiging")), gemeldGeenRender: nu } });
      try { await meldPush(sb, "beheerder", { titel: "Uitnodiging lidgeld wacht", tekst: "Open de app even (als beheerder), dan wordt de uitnodiging voor het lidgeld " + Y + " klaargezet en verstuurd.", url: "/#leden", tag: "lidgeld-uitnodiging" }); } catch (e) { console.error("lu push", e); } }
    return { geenRender: true };
  }
  const { lijst, zonder } = await ontvangers(sb, Y), batch = "lidgeld-uitnodiging-" + Y;
  // eerst als verstuurd noteren (nooit twee keer), dan in de wachtrij en in "Verzonden"
  const c2 = await configDoc(sb, "lidgelduitnodiging");
  await sb.from("config").upsert({ id: "lidgelduitnodiging", data: { ...c2, verstuurd: { ...(c2.verstuurd || {}), [Y]: { op: new Date().toISOString(), aantal: lijst.length, zonder: zonder.length } } } });
  const rijen = lijst.map(x => { const m = vulIn(R, { ...x, jaar: Y }); return { batch, data: { aan: x.aan, aanNaam: x.naam, onderwerp: m.onderwerp, html: m.html, label: "Uitnodiging lidgeld " + Y } }; });
  for (let i = 0; i < rijen.length; i += 200) { const { error } = await sb.from("mail_wachtrij").insert(rijen.slice(i, i + 200)); if (error) throw error; }
  if (rijen.length) {
    try { await sb.from("mailings").insert({ id: "m-lu-" + Y, data: { datum: new Date().toISOString(), door: "automatisch", groep: "Uitnodiging lidgeld (automatisch)", onderwerp: rijen[0].data.onderwerp, aantal: rijen.length, sjabloon: R.naam || "", sjabloonId: c.tpl || "", wachtrij: batch, bezig: true, ok: 0, fout: [] } }); } catch (e) { console.error("lu mailings", e); }
    try { await meldPush(sb, "beheerder", { titel: "Uitnodiging lidgeld verstuurd", tekst: `${rijen.length} leden kregen de uitnodiging voor het lidgeld ${Y}.`, url: "/#mails", tag: "lidgeld-uitnodiging" }); } catch (e) { console.error("lu push", e); }
  }
  return { verstuurd: rijen.length, zonder: zonder.length };
}

export async function lidgeldUitnodigingApi(req, res) {
  try {
    res.setHeader("Cache-Control", "no-store");
    let b = req.body || {}; if (typeof b === "string") { try { b = JSON.parse(b); } catch { b = {}; } }
    const { user } = await requireUser(req, { write: true, functie: "leden" });
    const sb = admin(), c = { ...LU_DEF, ...(await configDoc(sb, "lidgelduitnodiging")) }, jaar = volgendJaar(c);
    if (b.actie === "stand") {
      const { lijst, zonder } = await ontvangers(sb, jaar);
      return res.status(200).json({ jaar, datum: c.datum, aantal: lijst.length, zonder, render: c.render ? { jaar: c.render.jaar, op: c.render.op } : null, verstuurd: c.verstuurd || {}, smtp: smtpConfigured() });
    }
    if (b.actie !== "test") throw httpErr(400, "Onbekende actie.");
    if (!smtpConfigured()) throw httpErr(501, "Versturen is niet ingesteld.");
    if (!c.render || !c.render.gewoon) throw httpErr(400, "Bewaar eerst de instellingen, dan wordt de mail opgemaakt.");
    const naar = String((user && user.email) || "").trim(); if (!geldig(naar)) throw httpErr(400, "Geen e-mailadres gevonden voor jouw account.");
    const m = vulIn(c.render, { id: "voorbeeld", naam: "Peeters Jan", voornaam: "Jan", achternaam: "Peeters", bedrag: 30, jaar: c.render.jaar, ere: false });
    const { error } = await sb.from("mail_wachtrij").insert({ batch: "lidgeld-uitnodiging-voorbeeld", data: { aan: naar, aanNaam: "Voorbeeld", onderwerp: "[Voorbeeld] " + m.onderwerp, html: m.html } }); if (error) throw error;
    return res.status(200).json({ ok: true, naar });
  } catch (e) { sendError(res, e); }
}

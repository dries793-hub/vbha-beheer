import { admin, sendError, httpErr } from "./sb.js";
import { configDoc, rateLimit } from "./publiek.js";
import { tekenVul, kloptVul } from "./lidlink.js";

/* ============ Agenda in je gsm-agenda (iCalendar) ============
   Persoonlijke, ondertekende link (niet aan een jaar gebonden, dus blijvend geldig):
   - lid:     /api/agenda?l=<lidId>&t=<teken "ag">            -> activiteiten van de vereniging (zoals in de activiteitenmail) + banket en kinderfeest
   - bestuur: /api/agenda?b=<gebruiker>&t=<teken "agb">       -> idem + de bestuursvergaderingen
   Met &ics=1 een agendabestand (text/calendar) dat Google Agenda, iPhone en Outlook regelmatig opnieuw ophalen;
   zonder: JSON voor de pagina /agenda (lijst + knoppen om te abonneren). */
export const agendaTeken = lidId => tekenVul("ag", lidId, 0);
export const agendaTekenBestuur = uid => tekenVul("agb", uid, 0);

const DAG = 864e5;
const vandaag = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Brussels" }).format(new Date());
function uurVan(t) { const m = /(\d{1,2})\s*[:uh.]\s*(\d{2})?/i.exec(String(t || "")); if (!m) return null; const h = +m[1], mi = +(m[2] || 0); return h < 24 && mi < 60 ? [h, mi] : null; }
const pad = n => String(n).padStart(2, "0");
const icsTekst = s => String(s || "").replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
// regels van hoogstens 75 tekens (iCalendar)
const vouw = r => { const out = []; let s = r; while (s.length > 74) { out.push(s.slice(0, 74)); s = " " + s.slice(74); } out.push(s); return out.join("\r\n"); };

async function items(sb, bestuur) {
  const van = new Date(Date.now() - 60 * DAG).toISOString().slice(0, 10), L = [];
  const { data: A } = await sb.from("activiteiten").select("id,data").limit(1000);
  for (const r of A || []) { const a = r.data || {}; if (!a.datum || a.bron || a.datum < van) continue; if (a.inMail === false && !bestuur) continue;
    L.push({ id: "act-" + r.id, datum: a.datum, uur: a.uur || "", titel: a.titel || "Activiteit", locatie: a.locatie || "", info: a.info || "", duur: 180 }); }
  try { const k = await configDoc(sb, "kinderfeest"); if (k.datum && k.datum >= van && k.inMail !== false) L.push({ id: "kinderfeest-" + k.datum, datum: k.datum, uur: k.tijd || "", titel: "Kinderfeest", locatie: k.locatie || "", info: "", duur: 240 }); } catch (e) {}
  try { const b = await configDoc(sb, "banket"); if (b.datum && b.datum >= van && b.inMail !== false) L.push({ id: "banket-" + b.datum, datum: b.datum, uur: b.uur || "", titel: "Banket", locatie: b.locatie || "", info: "", duur: 300 }); } catch (e) {}
  if (bestuur) { const { data: V } = await sb.from("vergaderingen").select("id,data").limit(500);
    for (const r of V || []) { const v = r.data || {}; if (!v.datum || v.datum < van) continue; L.push({ id: "verg-" + r.id, datum: v.datum, uur: v.uur || "", titel: v.titel || v.soort || "Bestuursvergadering", locatie: v.locatie || "", info: "", duur: 120, verg: true }); } }
  return L.sort((a, b) => (a.datum + a.uur).localeCompare(b.datum + b.uur));
}

export function ics(L, naam) {
  const nu = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z"), R = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//VBHA//Agenda//NL", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    "X-WR-CALNAME:" + icsTekst(naam), "X-WR-TIMEZONE:Europe/Brussels", "REFRESH-INTERVAL;VALUE=DURATION:PT12H", "X-PUBLISHED-TTL:PT12H",
    "BEGIN:VTIMEZONE", "TZID:Europe/Brussels", "BEGIN:DAYLIGHT", "TZOFFSETFROM:+0100", "TZOFFSETTO:+0200", "TZNAME:CEST", "DTSTART:19700329T020000", "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU", "END:DAYLIGHT",
    "BEGIN:STANDARD", "TZOFFSETFROM:+0200", "TZOFFSETTO:+0100", "TZNAME:CET", "DTSTART:19701025T030000", "RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU", "END:STANDARD", "END:VTIMEZONE"];
  for (const x of L) {
    const d = x.datum.replace(/-/g, ""), u = uurVan(x.uur);
    R.push("BEGIN:VEVENT", "UID:" + x.id.replace(/[^\w.-]/g, "") + "@vbha.be", "DTSTAMP:" + nu);
    if (u) { const s = new Date(Date.UTC(+x.datum.slice(0, 4), +x.datum.slice(5, 7) - 1, +x.datum.slice(8, 10), u[0], u[1]) + x.duur * 60000);
      R.push(`DTSTART;TZID=Europe/Brussels:${d}T${pad(u[0])}${pad(u[1])}00`, `DTEND;TZID=Europe/Brussels:${s.getUTCFullYear()}${pad(s.getUTCMonth() + 1)}${pad(s.getUTCDate())}T${pad(s.getUTCHours())}${pad(s.getUTCMinutes())}00`); }
    else { const e = new Date(Date.UTC(+x.datum.slice(0, 4), +x.datum.slice(5, 7) - 1, +x.datum.slice(8, 10)) + DAG).toISOString().slice(0, 10).replace(/-/g, ""); R.push("DTSTART;VALUE=DATE:" + d, "DTEND;VALUE=DATE:" + e); }
    R.push("SUMMARY:" + icsTekst(x.titel)); if (x.locatie) R.push("LOCATION:" + icsTekst(x.locatie)); if (x.info) R.push("DESCRIPTION:" + icsTekst(String(x.info).replace(/<[^>]+>/g, "")));
    R.push("END:VEVENT");
  }
  R.push("END:VCALENDAR");
  return R.map(vouw).join("\r\n") + "\r\n";
}

export default async function handler(req, res) {
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  try {
    if (req.method !== "GET") throw httpErr(405, "Gebruik GET");
    const q = req.query || {}, t = String(q.t || ""), sb = admin();
    await rateLimit(sb, req, "agenda", 120, 600, httpErr);
    let bestuur = false, voornaam = "", pad = "";
    if (q.b) { const uid = String(q.b); if (!kloptVul("agb", uid, 0, t)) throw httpErr(403, "Deze agendalink is niet (meer) geldig.");
      const { data } = await sb.from("bestuur").select("user_id").eq("user_id", uid).maybeSingle(); if (!data) throw httpErr(403, "Deze agendalink is niet meer geldig.");
      bestuur = true; pad = `b=${encodeURIComponent(uid)}`; }
    else { const l = String(q.l || ""); if (!l || !kloptVul("ag", l, 0, t)) throw httpErr(403, "Deze agendalink is niet (meer) geldig. Gebruik de link uit je mail.");
      const { data } = await sb.from("leden").select("data").eq("id", l).maybeSingle(); if (!data || data.data?.geenLid) throw httpErr(403, "Deze agendalink is niet meer geldig.");
      voornaam = data.data?.voornaam || ""; pad = `l=${encodeURIComponent(l)}`; }
    const L = await items(sb, bestuur), naam = bestuur ? "VBHA (bestuur)" : "VBHA";
    if (q.ics != null) {
      res.setHeader("Content-Type", "text/calendar; charset=utf-8"); res.setHeader("Cache-Control", "private, max-age=900");
      res.setHeader("Content-Disposition", 'inline; filename="vbha.ics"');
      return res.status(200).send(ics(L, naam));
    }
    res.setHeader("Cache-Control", "no-store");
    const host = req.headers.host || "vbha.be", feed = `${host}/api/agenda?${pad}&t=${encodeURIComponent(t)}&ics=1`;
    return res.status(200).json({ voornaam, bestuur, vandaag: vandaag(), items: L.filter(x => x.datum >= vandaag()).map(({ id, duur, ...x }) => x), webcal: "webcal://" + feed, https: "https://" + feed });
  } catch (e) { sendError(res, e); }
}

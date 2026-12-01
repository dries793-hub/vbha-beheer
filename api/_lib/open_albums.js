import { admin, sendError, httpErr, IS_TEST } from "./sb.js";
import { rateLimit, algemeen, actieveLeden, body } from "./publiek.js";
import { kloptVul, tekenVul } from "./lidlink.js";
import { r2Aan, r2Url } from "./r2.js";
import { registreer, sysMail } from "./sjabloon.js";
import { huisstijl, knop, p, esc, site } from "./bevestiging.js";
import { smtpConfigured, afzender, verstuur } from "./smtp.js";

registreer({ key: "albums-login", naam: "Fotoalbums: persoonlijke link", wanneer: "Als een lid op vbha.be/albums zijn naam invult.",
  onderwerp: "Je persoonlijke link naar de fotoalbums",
  body: p("Dag {voornaam}!") + p("Met de knop hieronder kom je op onze fotopagina met alle fotoalbums van de vriendenkring. Je kan er de foto’s bekijken, een diavoorstelling starten en je favorieten downloaden.") + "<p>{knop}</p>"
    + p("De foto’s zijn enkel voor eigen gebruik: deel ze niet op sociale media of elders zonder toestemming van wie erop staat en van de fotograaf.", "margin:0 0 12px;font-size:13.5px;color:#686B71")
    + p("Deze link is enkel voor jou bedoeld: stuur deze mail dus niet door. Heb je niets aangevraagd? Dan mag je deze mail gewoon negeren.", "margin:0 0 16px;font-size:13.5px;color:#686B71"),
  velden: [["voornaam", "Voornaam"], ["link", "Persoonlijke link naar de fotoalbums"], ["knop", "Knop naar de fotoalbums"]], voorbeeld: { voornaam: "Jan", link: "https://vbha.be/albums" } });
const geldigMail = a => /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(String(a || ""));
const basisUrl = req => { const h = req.headers["x-forwarded-host"] || req.headers.host; return IS_TEST && h ? "https://" + h : site(); };
// de persoonlijke link vervalt na 12 maanden: d = maand van uitgifte (jjjjmm), mee ondertekend
const maandNu = () => { const n = new Date(); return n.getUTCFullYear() * 100 + n.getUTCMonth() + 1; };
const maanden = d => Math.floor(d / 100) * 12 + (d % 100) - 1;
export const albumsLink = (lidId, basis) => { const d = maandNu(); return `${basis || site()}/albums?v=${encodeURIComponent(lidId)}&d=${d}&t=${tekenVul("fa", lidId, d)}`; };
export const albumsLinkGeldig = (v, d, t) => { const n = Number(d); if (!/^\d{6}$/.test(String(d || ""))) return false; const x = maanden(maandNu()) - maanden(n); return x >= 0 && x <= 12 && kloptVul("fa", v, n, t); };

/* aanmelden met je naam: we mailen de persoonlijke link (POST /api/albums {actie:"login", lidId}) */
async function login(req, res) {
  const sb = admin(); const b = body(req);
  if (b.actie !== "login") throw httpErr(400, "Onbekende actie");
  await rateLimit(sb, req, "albumslogin", 8, 3600, httpErr);
  if (b.website) return res.status(200).json({ ok: true });
  const A = await algemeen(sb), l = (await actieveLeden(sb, A.jaar)).find(x => x.id === String(b.lidId || ""));
  if (!l) throw httpErr(400, "Kies je naam uit de lijst van leden. Enkel actieve leden kunnen de fotoalbums bekijken.");
  const { data: lr } = await sb.from("leden").select("data").eq("id", l.id).maybeSingle(); const email = String(lr?.data?.email || "").trim();
  if (!geldigMail(email)) return res.status(200).json({ ok: false, geenMail: true });
  const link = albumsLink(l.id, basisUrl(req));
  if (IS_TEST) return res.status(200).json({ ok: true, testLink: link }); // testomgeving: er vertrekt nooit een mail
  if (!smtpConfigured()) throw httpErr(501, "Mails versturen is niet ingesteld.");
  const m = await sysMail(sb, "albums-login", { voornaam: esc(l.voornaam || l.naam), link: esc(link), knop: knop("Naar de fotoalbums", link) });
  const [x] = await verstuur([{ aan: email, aanNaam: l.naam, onderwerp: m.onderwerp, html: huisstijl(m.html, A.vereniging), van: afzender() }]);
  if (!x || !x.ok) throw httpErr(502, "De mail kon niet verstuurd worden. Probeer het later opnieuw.");
  return res.status(200).json({ ok: true });
}

/* Persoonlijke verzameling van alle fotoalbums: GET /api/albums?v=<lidId>&d=<jjjjmm>&t=<handtekening>
   De link is ondertekend (tekenVul("fa", lidId, jjjjmm)), is 12 maanden geldig en werkt enkel voor actieve leden.
   Per album bepaalt "delen" wie het ziet: "leden" (standaard, alle actieve leden), "bestuur" (enkel bestuursleden) of "niet".
   We tonen de gepubliceerde eigen albums (nieuwste eerst) met een omslagfoto (tijdelijke link, 6 uur)
   en de openbare albumlink (/album?c=<id>.<token>). */
export default async function albums(req, res) {
  try {
    if (req.method === "POST") return await login(req, res);
    // groepsfoto bovenaan de albumpagina: uit de fotoopslag (staat niet in de publieke code)
    if (req.method === "GET" && req.query.hero) {
      if (!r2Aan()) throw httpErr(404, "Niet gevonden");
      const r = await fetch(r2Url("GET", "Albums/_site/hero.jpg", 120)); if (!r.ok) throw httpErr(404, "Niet gevonden");
      res.setHeader("Content-Type", "image/jpeg"); res.setHeader("Cache-Control", "public, max-age=86400, s-maxage=604800");
      return res.status(200).send(Buffer.from(await r.arrayBuffer()));
    }
    if (req.method !== "GET") throw httpErr(405, "Niet toegelaten");
    const sb = admin();
    await rateLimit(sb, req, "albums", 120, 600, httpErr);
    const v = String(req.query.v || ""), t = String(req.query.t || "");
    if (!v || !/^[\w-]{1,80}$/.test(v) || !albumsLinkGeldig(v, req.query.d, t)) throw httpErr(403, "Deze link is verlopen of werkt niet (meer). Vul hieronder je naam in, dan mailen we je een nieuwe link.");
    const A = await algemeen(sb);
    const l = (await actieveLeden(sb, A.jaar)).find(x => x.id === v);
    if (!l) throw httpErr(403, "Deze pagina is enkel voor actieve leden van de vriendenkring.");
    const { data: lr } = await sb.from("leden").select("data").eq("id", v).maybeSingle();
    const bestuur = !!(lr && lr.data && lr.data.bestuur === true);
    const { data: rows, error } = await sb.from("fotoalbums").select("id,data");
    if (error) throw error;
    const L = (rows || []).map(r => ({ id: r.id, a: r.data || {} }))
      .filter(({ id, a }) => (a.delen || "leden") === "leden" || (a.delen === "bestuur" && bestuur))
      .filter(({ id, a }) => a.soort === "eigen" && a.status === "gepubliceerd" && a.publiek && /^[A-Za-z0-9]{16,64}$/.test(String(a.publiek.token || "")) && /^[\w-]{3,80}$/.test(id) && (a.publiek.fotos || []).length)
      .sort((x, y) => String(y.a.datum || "").localeCompare(String(x.a.datum || "")) || String(x.a.titel || "").localeCompare(String(y.a.titel || "")));
    const cov = L.map(({ id, a }) => { const F = (a.publiek.fotos || []).filter(f => f && /^[\w-]{3,40}$/.test(f.id)); const c = F.find(f => f.id === a.cover) || F[0]; return c ? { pad: `Albums/${id}/pub/${c.id}.jpg`, w: c.w, h: c.h } : null; });
    const urls = {};
    const r2 = [], sup = [];
    L.forEach(({ a }, i) => { if (cov[i]) (a.opslag === "r2" ? r2 : sup).push(cov[i].pad); });
    if (r2.length && r2Aan()) for (const p of r2) urls[p] = r2Url("GET", p, 6 * 3600);
    if (sup.length) { const { data } = await sb.storage.from("documenten").createSignedUrls(sup, 6 * 3600); for (const d of data || []) if (d.signedUrl) urls[d.path] = d.signedUrl; }
    const lijst = L.map(({ id, a }, i) => ({
      titel: a.titel || "Fotoalbum", datum: a.datum || "", fotograaf: a.fotograaf || "", omschrijving: String(a.omschrijving || "").slice(0, 300),
      aantal: (a.publiek.fotos || []).length, bestuur: a.delen === "bestuur", link: `/album?c=${encodeURIComponent(id)}.${a.publiek.token}`,
      cover: cov[i] && urls[cov[i].pad] ? { u: urls[cov[i].pad], w: cov[i].w || 0, h: cov[i].h || 0 } : null
    }));
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("X-Robots-Tag", "noindex, nofollow");
    return res.status(200).json({ voornaam: l.voornaam || "", albums: lijst });
  } catch (e) { return sendError(res, e); }
}

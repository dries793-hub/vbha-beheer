import { admin, requireUser, sendError, httpErr } from "./sb.js";
import { algemeen, actieveLeden } from "./publiek.js";
import { albumsLink } from "./open_albums.js";
import { registreer, sysMail } from "./sjabloon.js";
import { huisstijl, knop, p, esc, lang, site } from "./bevestiging.js";
import { smtpConfigured } from "./smtp.js";

/* ============ Fotoalbums: mail "nieuw fotoalbum" naar de leden ============
   Vanuit Fotoalbums (beheer) stuurt het bestuur een mail naar de actieve leden die het album mogen zien
   (album.delen: "leden" = alle actieve leden, "bestuur" = enkel bestuursleden). De knop opent de persoonlijke
   albumpagina (/albums?v=…&t=…). Via de mailwachtrij; in album.mail wordt bijgehouden wanneer en naar hoeveel.
   POST /api/mail?f=albummail {actie:"stand"|"test"|"stuur", album, opnieuw?} */
const geldig = a => /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(String(a || ""));

registreer({ key: "album-nieuw", naam: "Fotoalbums: nieuw fotoalbum",
  wanneer: "Als het bestuur bij een gepubliceerd fotoalbum op “Mail naar de leden” klikt.",
  onderwerp: "Nieuw fotoalbum: {titel}",
  body: p("Dag {voornaam}!") + p("Er werd een nieuw fotoalbum toegevoegd: <b>{titel}</b>{als:datum} van {datum}{/als:datum}.")
    + "{als:omschrijving}" + p("{omschrijving}") + "{/als:omschrijving}"
    + p("Op onze fotopagina vind je dit album en alle andere albums van de vriendenkring. Je kan er de foto’s bekijken, een diavoorstelling starten en je favorieten downloaden.")
    + "<p>{knop}</p>" + p("Veel kijkplezier!") + p("De foto’s zijn enkel voor eigen gebruik door de leden van de vriendenkring. Deel ze niet op sociale media of elders zonder toestemming van wie erop staat en van de fotograaf.", "margin:0 0 16px;font-size:13.5px;color:#686B71"),
  velden: [["voornaam", "Voornaam"], ["titel", "Titel van het album"], ["datum", "Datum (lang)"], ["fotograaf", "Fotograaf"], ["aantal", "Aantal foto’s"], ["omschrijving", "Omschrijving"], ["link", "Persoonlijke link naar de fotoalbums"], ["knop", "Knop naar de fotoalbums"]],
  voorbeeld: { voornaam: "Jan", titel: "Lof 2025", datum: "zaterdag 6 december 2025", fotograaf: "Swirko", aantal: "12", omschrijving: "", link: "https://vbha.be/albums" } });

async function stand(sb, id) {
  const { data: r } = await sb.from("fotoalbums").select("id,data").eq("id", String(id || "")).maybeSingle();
  if (!r) throw httpErr(404, "Album niet gevonden.");
  const a = r.data || {};
  const A = await algemeen(sb), L = await actieveLeden(sb, A.jaar), delen = a.delen || "leden";
  let doel = L;
  if (delen === "bestuur") {
    const ids = L.map(x => x.id), B = new Set();
    for (let i = 0; i < ids.length; i += 200) { const { data } = await sb.from("leden").select("id,data").in("id", ids.slice(i, i + 200)); for (const l of data || []) if (l.data && l.data.bestuur === true) B.add(l.id); }
    doel = L.filter(x => B.has(x.id));
  } else if (delen === "niet") doel = [];
  // één mail per e-mailadres (gezinnen delen soms een adres)
  const gezien = new Set(), met = [];
  for (const x of doel) if (geldig(x.em) && !gezien.has(x.em)) { gezien.add(x.em); met.push(x); }
  return { A, id: r.id, a, delen, met, zonder: doel.filter(x => !geldig(x.em)).map(x => x.naam) };
}

async function mailVoor(sb, X, x) {
  const a = X.a, link = albumsLink(x.id);
  const m = await sysMail(sb, "album-nieuw", { voornaam: esc(x.voornaam || x.naam), titel: esc(a.titel || "Fotoalbum"), datum: /^\d{4}-\d{2}-\d{2}$/.test(a.datum || "") ? esc(lang(a.datum).replace(/^./, c => c.toLowerCase())) : "",
    fotograaf: esc(a.fotograaf || ""), aantal: String(((a.publiek && a.publiek.fotos) || a.fotos || []).length), omschrijving: esc(a.omschrijving || ""), link: esc(link), knop: knop("Bekijk de fotoalbums", link) });
  return { onderwerp: m.onderwerp, html: huisstijl(m.html, X.A.vereniging) };
}

export async function albumMailApi(req, res) {
  try {
    res.setHeader("Cache-Control", "no-store");
    let b = req.body || {}; if (typeof b === "string") { try { b = JSON.parse(b); } catch { b = {}; } }
    const { user } = await requireUser(req, { write: true, functie: "fotos" });
    const sb = admin(), X = await stand(sb, b.album);
    const klaar = X.a.status === "gepubliceerd" && X.a.publiek && X.a.publiek.token;
    if (b.actie === "stand") return res.status(200).json({ aantal: X.met.length, zonder: X.zonder, delen: X.delen, klaar: !!klaar, vorige: X.a.mail || null, smtp: smtpConfigured() });
    if (!smtpConfigured()) throw httpErr(501, "Versturen is niet ingesteld.");
    if (!klaar) throw httpErr(400, "Publiceer het album eerst.");
    if (b.actie === "test") {
      const naar = String((user && user.email) || "").trim(); if (!geldig(naar)) throw httpErr(400, "Geen e-mailadres gevonden voor jouw account.");
      const vb = X.met[0] || { id: "voorbeeld", naam: "Jan", voornaam: "Jan" };
      const m = await mailVoor(sb, X, vb);
      const { error } = await sb.from("mail_wachtrij").insert({ batch: "album-nieuw-voorbeeld", data: { aan: naar, aanNaam: "Voorbeeld", onderwerp: "[Voorbeeld] " + m.onderwerp, html: m.html } }); if (error) throw error;
      return res.status(200).json({ ok: true, naar });
    }
    if (b.actie !== "stuur") throw httpErr(400, "Onbekende actie.");
    if (X.a.mail && !b.opnieuw) throw httpErr(409, "Deze mail werd al verstuurd.");
    if (!X.met.length) throw httpErr(400, "Er zijn geen leden met een e-mailadres om naar te sturen.");
    const berichten = [];
    for (const x of X.met) { const m = await mailVoor(sb, X, x); berichten.push({ batch: "album-nieuw-" + X.id, data: { aan: x.em, aanNaam: x.naam, onderwerp: m.onderwerp, html: m.html } }); }
    // eerst noteren (nooit per ongeluk dubbel), dan in de wachtrij
    const { data: vers } = await sb.from("fotoalbums").select("data").eq("id", X.id).maybeSingle();
    await sb.from("fotoalbums").update({ data: { ...(vers && vers.data || X.a), mail: { op: new Date().toISOString(), aantal: berichten.length, door: (user && user.email) || "", delen: X.delen } } }).eq("id", X.id);
    for (let i = 0; i < berichten.length; i += 200) { const { error } = await sb.from("mail_wachtrij").insert(berichten.slice(i, i + 200)); if (error) throw error; }
    return res.status(200).json({ ok: true, aantal: berichten.length });
  } catch (e) { sendError(res, e); }
}

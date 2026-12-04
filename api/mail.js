import { requireUser, sendError, httpErr } from "./_lib/sb.js";
import { smtpConfigured, afzender, verstuur } from "./_lib/smtp.js";
import { ondertekenLinks } from "./_lib/lidlink.js";
import { herinneringen, herinneringTest, vergaderingAfgerond } from "./_lib/herinnering.js";
import { bevestigingenCron, kfVoorbeeld } from "./_lib/bevestiging.js";
import { factuurActie } from "./_lib/factuur.js";
import { sponsorBevestiging } from "./_lib/sponsorbev.js";
import { betaalHerinneringApi } from "./_lib/betaalherinnering.js";
import { pushApi } from "./_lib/push.js";
import { inkomendApi } from "./_lib/inkomend.js";
import { inWachtrij, wachtrijCron } from "./_lib/wachtrij.js";
import { fuifApi } from "./_lib/fuif.js";
import { kassaApi } from "./_lib/kassa.js";
import { shopApi } from "./_lib/shop.js";
import r2Api from "./_lib/r2.js";
import smsApi from "./_lib/sms.js";

// Mails versturen vanuit Communicatie › Mails (enkel voor bewerkers).
// GET  -> {ingesteld, van}
// POST {berichten:[{aan, aanNaam, onderwerp, html}]} -> {resultaten:[{aan, ok, fout}]}  (max. 15 per aanroep)
export const config = { maxDuration: 60 };

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  try {
    if (req.query && req.query.f === "herinnering") return await herinneringen(req, res); // geplande taak (Supabase pg_cron)
    if (req.query && req.query.f === "herinnering-test") return await herinneringTest(req, res); // voorbeeld naar de administrator
    if (req.query && req.query.f === "vergadering-afgerond") return await vergaderingAfgerond(req, res); // verslag + volgende vergadering naar het bestuur
    if (req.query && req.query.f === "inkomend") return await inkomendApi(req, res); // inkomende facturen uit de mailbox
    if (req.query && req.query.f === "push") return await pushApi(req, res); // pushmeldingen: toestel aan- of afmelden, testmelding
    if (req.query && req.query.f === "factuur") return await factuurActie(req, res); // facturatie: PDF, definitief maken, versturen, herinnering
    if (req.query && req.query.f === "betaalherinnering") return await betaalHerinneringApi(req, res); // voorbeeld automatische betalingsherinneringen
    if (req.query && req.query.f === "sponsorbev") return await sponsorBevestiging(req, res); // sponsorbevestiging (PDF / mail)
    if (req.query && req.query.f === "kf-voorbeeld") return await kfVoorbeeld(req, res); // voorbeeld bevestigingsmail kinderfeest
    if (req.query && req.query.f === "sms") return await smsApi(req, res); // sms via BudgetSMS (shiften)
    if (req.query && req.query.f === "goud") { const { goudApp } = await import("./_lib/goudmail.js"); return await goudApp(req, res); } // proficiat-mail goudstatus (admin)
    if (req.query && req.query.f === "statuslink") { // persoonlijke statuspagina van een lid openen vanuit de lidfiche
      const { sb, rol } = await requireUser(req); if (rol !== "admin") throw httpErr(403, "Enkel voor de administrator."); const id = String(req.query.id || "");
      const { data: row } = await sb.from("leden").select("id").eq("id", id).maybeSingle(); if (!row) throw httpErr(404, "Lid niet gevonden");
      const { tekenStatus, tekenVul, tekenRonde } = await import("./_lib/lidlink.js"); const { site } = await import("./_lib/bevestiging.js"); const j = new Date().getFullYear();
      // in de testomgeving naar de testsite (niet naar vbha.be)
      const { IS_TEST } = await import("./_lib/sb.js"), basis = IS_TEST && req.headers.host ? `https://${req.headers.host}` : site();
      // persoonlijke inschrijflinks (zoals in de mails): banket, familiedag, kinderfeest
      if (req.query.soort) { const { algemeen } = await import("./_lib/publiek.js"); const A = await algemeen(sb), J = A.jaar, e = encodeURIComponent(id); const { configDoc } = await import("./_lib/publiek.js"); const PJ = Number((await configDoc(sb, "pontoise")).jaar) || 0;
        return res.status(200).json({ links: { banket: `${basis}/banket?v=${e}&j=${J}&t=${tekenVul("bk", id, J)}`, familiedag: `${basis}/familiedag?v=${e}&j=${J}&t=${tekenVul("fd", id, J)}`, kinderfeest: `${basis}/kinderfeest?v=${e}&j=${J}&t=${tekenVul("kf", id, J)}`, kaart: `${basis}/kaart?k=${e}&j=${J}&t=${tekenRonde(id, J)}`, albums: (await import("./_lib/open_albums.js")).albumsLink(id, basis), ...(PJ ? { pontoise: `${basis}/pontoise?v=${e}&j=${PJ}&t=${encodeURIComponent(tekenVul("pt", id, PJ))}` } : {}) } }); }
      return res.status(200).json({ link: `${basis}/status?l=${encodeURIComponent(id)}&j=${j}&t=${tekenStatus(id, j)}` });
    }
    if (req.query && req.query.f === "terug") { const { terugApp } = await import("./_lib/terugbetaling.js"); return await terugApp(req, res); } // terugbetalingen en onkostennota's
    if (req.query && req.query.f === "rondemail") { const { rondeMailApi } = await import("./_lib/rondemail.js"); return await rondeMailApi(req, res); } // kalenderronde: mail bij goedgekeurde reservatie
    if (req.query && req.query.f === "stats") { const { statsApi } = await import("./_lib/stats.js"); return await statsApi(req, res); } // statistieken website en sociale media
    if (req.query && req.query.f === "social") { const { default: socialApi } = await import("./_lib/social.js"); return await socialApi(req, res); } // sociale media: posts klaarzetten en publiceren (ook geplande taak)
    if (req.query && req.query.f === "bcsplit") { // Bancontact-bulkstortingen opsplitsen (knop in de app of beheerder met geplande-taaksleutel)
      const { requireUser, isDbCron, admin } = await import("./_lib/sb.js"); const { splitsBulk } = await import("./_lib/bcsplit.js");
      let b = req.body || {}; if (typeof b === "string") { try { b = JSON.parse(b); } catch { b = {}; } }
      let sb; if (req.method === "POST" && await isDbCron(req)) sb = admin(); else { if (req.method !== "POST") return res.status(405).json({ error: "Gebruik POST" });
        if (b.actie === "kalstat") { // kalenderoverzicht lezen: ook wie leesrecht heeft op Kalenders › Overzicht
          const u = await requireUser(req), R = u.rechten, adm = u.rol === "admin" || u.rol === "bewerker";
          const ok = adm || (R ? (["lezen", "bewerken"].includes(R["kalenders:kalfin"]) && R.kalenders !== "geen") || R.financien === "bewerken" : u.rol === "boekhouder");
          if (!ok) return res.status(403).json({ error: "Je hebt geen toegang tot het kalenderoverzicht" });
        } else await requireUser(req, { boek: true });
        sb = admin(); }
      if (b.actie === "kalstat") { const { kalStat } = await import("./_lib/bcsplit.js"); return res.status(200).json(await kalStat(sb, Number(b.jaar) || new Date().getFullYear())); }
      if (b.actie === "export") { const { bcExport } = await import("./_lib/bcsplit.js"); return res.status(200).json(await bcExport(sb, b.rijen)); } // Bancontact-export opladen
      return res.status(200).json(await splitsBulk(sb, { ids: Array.isArray(b.ids) ? b.ids.slice(0, 50).map(String) : null, proef: !!b.proef }));
    }
    if (req.query && req.query.f === "klik") { const { klikApi } = await import("./_lib/klik.js"); return await klikApi(req, res); } // knop in een mail: klik bewaren en doorsturen
    if (req.query && req.query.f === "backup") { const { backupApi } = await import("./_lib/backup.js"); return await backupApi(req, res); } // wekelijkse back-up (ook manueel door een administrator)
    if (req.query && req.query.f === "jaardoc") { const { jaardocApi } = await import("./_lib/jaardoc.js"); return await jaardocApi(req, res); } // jaarrekening / jaarverslag als PDF
    if (req.query && req.query.f === "sysSjablonen") { // sjablonen van de automatische mails aanmaken (of één terugzetten naar de standaardtekst)
      const { requireUser } = await import("./_lib/sb.js"); const { sb } = await requireUser(req, { write: true, functie: "mails" });
      for (const m of ["albummail", "open_albums", "bevestiging", "betaalherinnering", "betaalwacht", "factuur", "fuif", "gebruikers", "goudmail", "herinnering", "huur", "kalherinnering", "resherinnering", "kfcadeau", "open_kinderfeest", "open_pontoise", "open_visite", "open_sponsor", "rondemail", "shop", "sponsorbev", "terugbetaling", "uitnodiging"]) await import(`./_lib/${m}.js`);
      const { zaaiSjablonen, sysDefs } = await import("./_lib/sjabloon.js"); const { admin } = await import("./_lib/sb.js");
      let b = req.body || {}; if (typeof b === "string") { try { b = JSON.parse(b); } catch { b = {}; } }
      const r = await zaaiSjablonen(admin(), b.herstel ? String(b.herstel) : null);
      return res.status(200).json({ ...r, sleutels: sysDefs().map(d => d.key) });
    }
    if (req.query && req.query.f === "r2") return await r2Api(req, res); // fotoalbums: tijdelijke links naar Cloudflare R2
    if (req.query && req.query.f === "huur") { const { huurApi } = await import("./_lib/huur.js"); return await huurApi(req, res); } // materiaalverhuur: goedkeuren, betaald, terug …
    if (req.query && req.query.f === "shop") return await shopApi(req, res); // webshop: status van een bestelling, mails
    if (req.query && req.query.f === "kfcadeau") { const { kfCadeauApp } = await import("./_lib/kfcadeau.js"); return await kfCadeauApp(req, res); } // kinderfeest: cadeaulink, prijzen en voorraad opnieuw controleren
    if (req.query && req.query.f === "pontoise") { const { pontoiseApp } = await import("./_lib/open_pontoise.js"); return await pontoiseApp(req, res); } // Pontoise: leden uitnodigen
    if (req.query && req.query.f === "visite") { const { visiteApp } = await import("./_lib/open_visite.js"); return await visiteApp(req, res); } // Pontoise naar Aalst: uitnodiging (Frans)
    if (req.query && req.query.f === "albummail") { const { albumMailApi } = await import("./_lib/albummail.js"); return await albumMailApi(req, res); } // fotoalbums: mail "nieuw album" naar de leden
    if (req.query && req.query.f === "lidgelduitnodiging") { const { lidgeldUitnodigingApi } = await import("./_lib/lidgelduitnodiging.js"); return await lidgeldUitnodigingApi(req, res); } // uitnodiging lidgeld: elk jaar automatisch
    if (req.query && req.query.f === "agendalink") { // bestuur: persoonlijke agendalink (activiteiten + vergaderingen)
      const { user } = await requireUser(req); const { agendaTekenBestuur } = await import("./_lib/open_agenda.js"); const { IS_TEST } = await import("./_lib/sb.js"); const { site } = await import("./_lib/bevestiging.js");
      const basis = IS_TEST && req.headers.host ? `https://${req.headers.host}` : site();
      return res.status(200).json({ link: `${basis}/agenda?b=${encodeURIComponent(user.id)}&t=${encodeURIComponent(agendaTekenBestuur(user.id))}` }); }
    if (req.query && req.query.f === "resherinnering") { const { resHerinneringApi } = await import("./_lib/resherinnering.js"); return await resHerinneringApi(req, res); } // kalenderronde: herinnering voor lang gereserveerde straten
    if (req.query && req.query.f === "kalherinnering") { const { kalHerinneringApi } = await import("./_lib/kalherinnering.js"); return await kalHerinneringApi(req, res); } // kalenders: herinnering dozen in handen
    if (req.query && req.query.f === "uitnodiging") { const { uitnodigingApi } = await import("./_lib/uitnodiging.js"); return await uitnodigingApi(req, res); } // activiteit: leden uitnodigen
    if (req.query && req.query.f === "vgaanw") { const { vergaderingApp } = await import("./_lib/open_vergadering.js"); return await vergaderingApp(req, res); } // bestuursvergadering: aanwezig/verontschuldigd
    if (req.query && req.query.f === "sponsorgeo") { const { sponsorGeoApi } = await import("./_lib/erewachtgeo.js"); return await sponsorGeoApi(req, res); } // sponsors op de kalenderkaart
    if (req.query && req.query.f === "adressen") { const { adressenApi } = await import("./_lib/adressen.js"); return await adressenApi(req, res); } // Adressenregister: synchroniseren, adrespunten, straatdetail
    if (req.query && req.query.f === "ledengeo") { const { ledenGeoApi } = await import("./_lib/erewachtgeo.js"); return await ledenGeoApi(req, res); } // leden dicht bij huis (automatisch verdelen)
    if (req.query && req.query.f === "erewachtgeo") { const { erewachtGeoApi } = await import("./_lib/erewachtgeo.js"); return await erewachtGeoApi(req, res); } // erewacht op de kalenderkaart
    if (req.query && req.query.f === "kassa") return await kassaApi(req, res); // kassa: transacties wissen of nakijken
    if (req.query && req.query.f === "fuif") return await fuifApi(req, res); // fuif: tickets scannen en bestellingen beheren
    if (req.query && req.query.f === "wachtrij") return await wachtrijCron(req, res); // geplande taak: bulkmails uit de wachtrij versturen
    if (req.query && req.query.f === "bevestigingen") return await bevestigingenCron(req, res); // geplande taak: bevestigingen na 20 min zonder online betaling
    if (req.method === "GET") { await requireUser(req); return res.status(200).json({ ingesteld: smtpConfigured(), van: afzender() }); }
    if (req.method !== "POST") throw httpErr(405, "Gebruik GET of POST");
    await requireUser(req, { write: true, functie: "mails" });
    if (!smtpConfigured()) throw httpErr(501, "Versturen is niet ingesteld (SMTP_HOST, SMTP_USER, SMTP_PASS in Vercel).");
    const b = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
    if (b.wachtrij) return await inWachtrij(req, res, b); // bulkmail: in de wachtrij, de server verstuurt ze gespreid
    const L = (Array.isArray(b.berichten) ? b.berichten : []).slice(0, 15)
      .map(m => ({ aan: String(m.aan || "").trim(), aanNaam: String(m.aanNaam || "").slice(0, 120), onderwerp: String(m.onderwerp || "").slice(0, 300), html: String(m.html || "").slice(0, 300000), antwoordAan: m.antwoordAan ? String(m.antwoordAan).trim() : "" }))
      .filter(m => /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(m.aan) && m.onderwerp);
    if (!L.length) throw httpErr(400, "Geen geldige berichten.");
    for (const m of L) m.html = ondertekenLinks(m.html); // betaallinks voor het lidgeld
    const r = await verstuur(L, { geenLog: true }); // staat al in het logboek als verzending (mailings)
    res.status(200).json({ resultaten: L.map((m, i) => ({ aan: m.aan, ...r[i] })) });
  } catch (e) { sendError(res, e); }
}

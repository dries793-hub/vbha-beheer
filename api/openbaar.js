import { sendError, httpErr } from "./_lib/sb.js";
import banket from "./_lib/open_banket.js";
import kinderfeest from "./_lib/open_kinderfeest.js";
import ronde from "./_lib/open_ronde.js";
import leden from "./_lib/open_leden.js";
import sponsor from "./_lib/open_sponsor.js";
import status from "./_lib/open_status.js";
import adres from "./_lib/open_adres.js";
import kalender from "./_lib/open_kalender.js";
import deel from "./_lib/open_deel.js";
import fuif from "./_lib/fuif.js";
import kassa from "./_lib/kassa.js";
import shop from "./_lib/shop.js";
import site from "./_lib/open_site.js";
import album from "./_lib/open_album.js";
import albums from "./_lib/open_albums.js";
import familiedag from "./_lib/open_familiedag.js";
import pontoise from "./_lib/open_pontoise.js";
import huur from "./_lib/huur.js";
import visite from "./_lib/open_visite.js";
import vergadering from "./_lib/open_vergadering.js";
import terug from "./_lib/terugbetaling.js";
import mijn from "./_lib/open_mijn.js";
import agenda from "./_lib/open_agenda.js";
import mailfoto from "./_lib/open_mailfoto.js";
import { telApi as tel } from "./_lib/stats.js";

// Eén serverfunctie voor de openbare pagina's (Vercel Hobby laat maximaal 12 functies toe).
// vercel.json stuurt /api/banket, /api/kinderfeest en /api/ronde hierheen met ?f=...
const H = { banket, kinderfeest, ronde, leden, sponsor, status, reglement: status, deel, adres, kalender, fuif, kassa, shop, site, sitefoto: site, sponsorlogo: site, album, albums, familiedag, pontoise, huur, visite, vergadering, terug, tel, mijn, agenda, mailfoto };

export const config = { maxDuration: 60 }; // o.a. productgegevens ophalen via de tussendienst (kinderfeest-cadeaus)
export default async function handler(req, res) {
  let f = String(req.query?.f || "");
  if (!H[f]) { const m = String(req.url || "").match(/\/api\/(banket|kinderfeest|ronde|leden|sponsor|status|reglement|deel|adres|kalender|fuif|kassa|shop|albums|album|familiedag|pontoise|huur|visite|vergadering|terug|tel|mijn|agenda|sponsorlogo)\b/); if (m) f = m[1]; }
  if (!H[f]) return sendError(res, httpErr(404, "Niet gevonden"));
  return H[f](req, res);
}

import { admin, sendError, httpErr } from "./sb.js";
import { algemeen, actieveLeden, zoekLeden, rateLimit } from "./publiek.js";

// Naamsuggesties voor de inschrijfpagina's (banket, kinderfeest): GET ?q=pee → [{id, naam}]
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  try {
    if (req.method !== "GET") throw httpErr(405, "Gebruik GET");
    const sb = admin();
    await rateLimit(sb, req, "leden", 40, 600, httpErr);
    const A = await algemeen(sb);
    // ?kaart=1 (kalenderkaart): erewachters niet voorstellen
    const L = await actieveLeden(sb, A.jaar), kaart = req.query?.kaart != null;
    res.status(200).json(zoekLeden(kaart ? L.filter(l => !l.ere) : L, String(req.query?.q || "").slice(0, 60)));
  } catch (e) { sendError(res, e); }
}

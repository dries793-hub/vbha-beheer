import { admin, sendError, httpErr } from "./sb.js";

/* Foto's in de mails (activiteiten, foto bovenaan een sjabloon): enkel de map Mailfotos/ van de opslag is openbaar.
   GET /api/openbaar?f=mailfoto&k=<sleutel>&v=<versie>  -> JPEG (lang in de cache: een nieuwe foto krijgt een nieuwe sleutel) */
export default async function handler(req, res) {
  try {
    if (req.method !== "GET") throw httpErr(405, "Gebruik GET");
    const k = String(req.query?.k || "");
    if (!/^m[0-9a-z]{6,30}$/.test(k)) throw httpErr(404, "Niet gevonden");
    const { data, error } = await admin().storage.from("documenten").download("Mailfotos/" + k + ".jpg");
    if (error || !data) throw httpErr(404, "Niet gevonden");
    res.setHeader("Content-Type", "image/jpeg");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "public, max-age=604800, s-maxage=31536000, immutable");
    return res.status(200).send(Buffer.from(await data.arrayBuffer()));
  } catch (e) { sendError(res, e); }
}

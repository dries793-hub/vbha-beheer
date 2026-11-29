import { admin, sendError, httpErr } from "./sb.js";
import { rateLimit, algemeen, actieveLeden } from "./publiek.js";
import { kloptVul } from "./lidlink.js";
import { r2Aan, r2Url } from "./r2.js";

/* Persoonlijke verzameling van alle fotoalbums: GET /api/albums?v=<lidId>&t=<handtekening>
   De link is ondertekend (tekenVul("fa", lidId, 0)) en werkt enkel voor actieve leden.
   Per album bepaalt "delen" wie het ziet: "leden" (standaard, alle actieve leden), "bestuur" (enkel bestuursleden) of "niet".
   We tonen de gepubliceerde eigen albums (nieuwste eerst) met een omslagfoto (tijdelijke link, 6 uur)
   en de openbare albumlink (/album?c=<id>.<token>). */
export default async function albums(req, res) {
  try {
    if (req.method !== "GET") throw httpErr(405, "Niet toegelaten");
    const sb = admin();
    await rateLimit(sb, req, "albums", 120, 600, httpErr);
    const v = String(req.query.v || ""), t = String(req.query.t || "");
    if (!v || !/^[\w-]{1,80}$/.test(v) || !kloptVul("fa", v, 0, t)) throw httpErr(403, "Deze link werkt niet (meer). Vraag een nieuwe link aan het bestuur.");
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
    const cov = L.map(({ id, a }) => { const F = (a.publiek.fotos || []).filter(f => f && /^[\w-]{3,40}$/.test(f.id)); const c = F.find(f => f.id === a.cover) || F[0]; return c ? { pad: `Albums/${id}/klein/${c.id}.jpg`, w: c.w, h: c.h } : null; });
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

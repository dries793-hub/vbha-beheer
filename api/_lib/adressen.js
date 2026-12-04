/* ============ Officiële adressen (Adressenregister, Digitaal Vlaanderen) voor de kalenderronde ============
   Bron: WFS Adressenregister:Adres van Digitaal Vlaanderen (https://geo.api.vlaanderen.be/Adressenregister/wfs), gemeente Aalst (NIS 41002).
   Per adres bewaren we in de tabel "adressen": adres_id (ObjectId), straatnaam_id (StraatnaamObjectId), straatnaam, postcode, huisnummer,
   busnummer, status (AdresStatus), lat/lng, binnen (in het verdeelgebied), kr_straat en segment (stuk op de kaart), sync-datums.

   Koppeling (in deze volgorde, nooit omgekeerd):
   1. de officiële straat van een adres = zijn StraatnaamObjectId (nooit de dichtstbijzijnde weg of een naamvergelijking per adres);
   2. die straat (straatnaam_id) hoort bij één of meer straten van de kaart (tabel adres_koppeling: eenmalig bepaald, na te kijken en aan te passen);
   3. het adres gaat naar het dichtstbijzijnde stuk van ENKEL die kaartstraten. Een adres van straat A komt dus nooit op een stuk van straat B.
   Binnen/buiten: het punt van het adres ligt in een van de grenzen van het verdeelgebied (dezelfde grenzen als op de kaart).

   Officiële aantallen: enkel status "InGebruik", niet verdwenen uit het register, binnen het verdeelgebied. Elk busnummer is één adres.
   Een stuk = som van zijn adressen; een straat = som van haar stukken; een deelgemeente = som van haar straten (bottom-up, zonder schattingen). */
import KR from "./kr_segmenten.js";

export const WFS = "https://geo.api.vlaanderen.be/Adressenregister/wfs";
export const GEMEENTE = "41002"; // Aalst
export const PAGINA = 5000;

/* ---------- geometrie ---------- */
export function dec(s) { const pts = []; let i = 0, la = 0, lo = 0; while (i < s.length) { for (let k = 0; k < 2; k++) { let r = 0, sh = 0, b; do { b = s.charCodeAt(i++) - 63; r |= (b & 31) << sh; sh += 5 } while (b >= 32); const d = (r & 1) ? ~(r >> 1) : (r >> 1); if (k === 0) la += d; else lo += d } pts.push([la / 1e5, lo / 1e5]) } return pts }
const RINGEN = KR.grens.flatMap(g => g.ringen.map(dec));
const inRing = (p, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const yi = r[i][0], xi = r[i][1], yj = r[j][0], xj = r[j][1]; if (((yi > p[0]) !== (yj > p[0])) && (p[1] < (xj - xi) * (p[0] - yi) / (yj - yi) + xi)) c = !c } return c };
export const binnenGebied = (lat, lng) => RINGEN.some(r => inRing([lat, lng], r));
export const STRATEN = new Map(KR.straten.map(s => [s.id, s]));
const SEGS = new Map(); // kaartstraat -> [{id, lijnen}]
for (const s of KR.segs) { if (!SEGS.has(s.sid)) SEGS.set(s.sid, []); SEGS.get(s.sid).push({ id: s.id, sid: s.sid, l: s.g.map(dec) }) }
export const segmentenVan = sid => SEGS.get(sid) || [];
export const alleSegmenten = () => KR.segs.map(s => s.id);
// afstand (m) van een punt tot een lijnstuk, in een lokaal vlak (voldoende nauwkeurig op deze schaal)
function afstand(p, a, b) { const k = Math.cos(p[0] * Math.PI / 180) * 111320, m = 111320;
  const ax = (a[1] - p[1]) * k, ay = (a[0] - p[0]) * m, bx = (b[1] - p[1]) * k, by = (b[0] - p[0]) * m, dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
  const t = L ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / L)) : 0; return Math.hypot(ax + t * dx, ay + t * dy) }
/* dichtstbijzijnde stuk, uitsluitend gekozen uit de stukken van de opgegeven kaartstraten */
export function dichtsteStuk(lat, lng, krIds) { let best = null; const p = [lat, lng];
  for (const sid of krIds || []) for (const s of segmentenVan(sid)) for (const l of s.l) for (let i = 1; i < l.length; i++) { const d = afstand(p, l[i - 1], l[i]); if (!best || d < best.d) best = { seg: s.id, sid, d } }
  return best }

/* ---------- koppeling officiële straat (straatnaam_id) -> straten op de kaart ----------
   Enkel voor straten (niet per adres): de straatnaam van het register wordt één keer vergeleken met de namen op de kaart en het resultaat
   wordt bewaard in adres_koppeling (bron "auto"); een manuele koppeling (bron "manueel") gaat altijd voor en wordt nooit overschreven. */
export const naamSleutel = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[’‘`´]/g, "'").replace(/[^a-z0-9']+/g, " ").trim();
const kort = s => naamSleutel(s).replace(/[ ']/g, "");
let NAAMIDX = null;
function naamIndex() { if (NAAMIDX) return NAAMIDX; const m = new Map(), add = (k, id) => { if (!k) return; if (!m.has(k)) m.set(k, new Set()); m.get(k).add(id) };
  for (const s of KR.straten) { const delen = String(s.n).split(/\s+\/\s+/); for (const d of delen) { add(naamSleutel(d), s.id); add("#" + kort(d), s.id) } }
  return (NAAMIDX = m) }
// afkortingen in het register ("Dr.", "St.") staan voluit op de kaart
const voluit = s => naamSleutel(s).replace(/\bdr\b/g, "dokter").replace(/\bst\b/g, "sint").replace(/\bo l v\b/g, "onze lieve vrouw");
/* straten die op de kaart in meer dan één lijn getekend zijn onder een andere naam dan in het register (vaststelling bij de eerste vergelijking):
   de adressen van die officiële straat mogen ook op deze kaartstraten vallen (telkens het dichtste stuk van deze straten samen). */
export const OOK = { "steenweg op dendermonde": ["steenweg-naar-dendermonde"], "heilig hartlaan": ["heilige-hartlaan"], "moutstraat": ["korte-moutstraat"], "kwalenhoekstraat": ["daalbroek--nieuwerkerken"] };
export function autoKoppeling(straatnaam) { const I = naamIndex(); const a = I.get(naamSleutel(straatnaam)) || I.get("#" + kort(straatnaam)) || I.get(voluit(straatnaam)) || I.get("#" + voluit(straatnaam).replace(/[ ']/g, ""));
  const uit = new Set(a || []); for (const x of OOK[naamSleutel(straatnaam)] || []) if (STRATEN.has(x)) uit.add(x); return [...uit] }

/* ---------- Adressenregister ophalen (één pagina) ---------- */
export async function wfsPagina(start, aantal = PAGINA) {
  const u = WFS + "?service=WFS&version=2.0.0&request=GetFeature&typeNames=Adressenregister:Adres&outputFormat=application/json&srsName=EPSG:4326&sortBy=ObjectId"
    + "&count=" + aantal + "&startIndex=" + start + "&CQL_FILTER=" + encodeURIComponent("GemeenteObjectId='" + GEMEENTE + "'");
  const r = await fetch(u, { headers: { Accept: "application/json" } }); const t = await r.text(); if (!r.ok) throw new Error("Adressenregister antwoordt niet (" + r.status + ")");
  let j; try { j = JSON.parse(t) } catch { throw new Error("Onverwacht antwoord van het Adressenregister") }
  return (j.features || []).map(f => { const p = f.properties || {}, c = (f.geometry && f.geometry.coordinates) || [null, null];
    // EPSG:4326: sommige servers geven [lat,lng], andere [lng,lat]; in Aalst is de breedtegraad ~50,9 en de lengtegraad ~4,0
    const [x, y] = c.map(Number), lat = x > 40 ? x : y, lng = x > 40 ? y : x;
    return { adres_id: Number(p.ObjectId), straatnaam_id: Number(p.StraatnaamObjectId), straatnaam: String(p.Straatnaam || ""), postcode: String(p.PostinfoObjectId || ""),
      huisnummer: String(p.Huisnummer || ""), busnummer: p.Busnummer ? String(p.Busnummer) : null, status: String(p.AdresStatus || ""), versie: String(p.VersieId || ""),
      lat: Number.isFinite(lat) ? lat : null, lng: Number.isFinite(lng) ? lng : null } });
}

/* ---------- één adres plaatsen: binnen/buiten en stuk van de eigen straat ---------- */
export function plaats(a, krIds) {
  const binnen = a.lat != null && binnenGebied(a.lat, a.lng);
  const d = a.lat != null && krIds && krIds.length ? dichtsteStuk(a.lat, a.lng, krIds) : null;
  return { binnen, kr_straat: d ? d.sid : null, segment: d && binnen ? d.seg : null, afstand: d ? Math.round(d.d * 10) / 10 : null };
}

/* ======================= opslag en synchronisatie (server) ======================= */
const cfgLees = async (sb, id) => { const { data } = await sb.from("config").select("data").eq("id", id).maybeSingle(); return (data && data.data) || null };
const cfgZet = async (sb, id, data) => { const { error } = await sb.from("config").upsert({ id, data }); if (error) throw error };
async function koppelingLaden(sb) { const { data, error } = await sb.from("adres_koppeling").select("straatnaam_id,straatnaam,kr_straten,bron"); if (error) throw error;
  return new Map((data || []).map(r => [Number(r.straatnaam_id), r])) }
const VELDEN = "adres_id,straatnaam_id,straatnaam,postcode,huisnummer,busnummer,status,versie,lat,lng,binnen,kr_straat,segment,afstand,gewijzigd_op,verdwenen_op";

export async function syncStart(sb) { const nu = new Date().toISOString(), S = (await cfgLees(sb, "adressync")) || {};
  // al bezig (bv. de geplande taak, of een tweede klik): verdergaan waar die was i.p.v. opnieuw te beginnen
  if (S.run && Date.now() - Date.parse(S.run.bij || S.run.op) < 30 * 60e3) return S.run;
  S.run = { op: nu, volgende: 0, opgehaald: 0, nieuw: 0, gewijzigd: 0, terug: 0, pagina: 0 }; await cfgZet(sb, "adressync", S); return S.run }

/* één pagina van het register verwerken: ophalen, plaatsen, vergelijken met wat we hadden, wegschrijven */
export async function syncPagina(sb) {
  const S = (await cfgLees(sb, "adressync")) || {}; const R = S.run; if (!R) throw new Error("Geen synchronisatie bezig.");
  if (R.volgende == null) return { klaar: true, run: R };
  const rijen = await wfsPagina(R.volgende);
  const K = await koppelingLaden(sb), nieuweK = [];
  for (const a of rijen) if (!K.has(a.straatnaam_id)) { const k = { straatnaam_id: a.straatnaam_id, straatnaam: a.straatnaam, kr_straten: autoKoppeling(a.straatnaam), bron: "auto" }; K.set(a.straatnaam_id, k); nieuweK.push(k) }
  if (nieuweK.length) { const { error } = await sb.from("adres_koppeling").upsert(nieuweK, { onConflict: "straatnaam_id", ignoreDuplicates: true }); if (error) throw error }
  const bestaand = new Map();
  for (let i = 0; i < rijen.length; i += 500) { const ids = rijen.slice(i, i + 500).map(a => a.adres_id);
    const { data, error } = await sb.from("adressen").select("adres_id,versie,status,straatnaam_id,huisnummer,busnummer,lat,lng,gewijzigd_op,verdwenen_op,eerst_gezien").in("adres_id", ids); if (error) throw error;
    for (const r of data || []) bestaand.set(Number(r.adres_id), r) }
  const nu = new Date().toISOString(), uit = [];
  for (const a of rijen) { const o = bestaand.get(a.adres_id), p = plaats(a, (K.get(a.straatnaam_id) || {}).kr_straten || []);
    const anders = o && (o.versie !== a.versie || o.status !== a.status || Number(o.straatnaam_id) !== a.straatnaam_id || o.huisnummer !== a.huisnummer || (o.busnummer || null) !== a.busnummer || o.lat !== a.lat || o.lng !== a.lng);
    if (!o) R.nieuw++; else if (anders) R.gewijzigd++; if (o && o.verdwenen_op) R.terug++;
    uit.push({ ...a, ...p, laatst_gezien: R.op, eerst_gezien: o ? o.eerst_gezien : nu, gewijzigd_op: !o || anders ? nu : o.gewijzigd_op, verdwenen_op: null }) }
  for (let i = 0; i < uit.length; i += 1000) { const { error } = await sb.from("adressen").upsert(uit.slice(i, i + 1000), { onConflict: "adres_id" }); if (error) throw error }
  R.opgehaald += rijen.length; R.pagina++; R.bij = new Date().toISOString(); R.volgende = rijen.length < PAGINA ? null : R.volgende + PAGINA;
  S.run = R; await cfgZet(sb, "adressync", S); return { klaar: R.volgende == null, run: R };
}

/* manuele koppeling van een officiële straat aan kaartstraten (bron "manueel", gaat altijd voor); de adressen van die straat worden opnieuw geplaatst */
export async function koppel(sb, straatnaamId, krStraten) {
  const id = Number(straatnaamId); if (!Number.isFinite(id)) throw new Error("Ongeldige straat.");
  const kr = [...new Set((Array.isArray(krStraten) ? krStraten : []).map(String))].filter(x => STRATEN.has(x)).slice(0, 10);
  const { data: o } = await sb.from("adres_koppeling").select("straatnaam").eq("straatnaam_id", id).maybeSingle();
  const { error } = await sb.from("adres_koppeling").upsert({ straatnaam_id: id, straatnaam: (o && o.straatnaam) || "", kr_straten: kr, bron: "manueel", op: new Date().toISOString() }); if (error) throw error;
  let n = 0;
  for (let van = 0; ; van += 1000) { const { data, error: e } = await sb.from("adressen").select("adres_id,lat,lng").eq("straatnaam_id", id).order("adres_id").range(van, van + 999); if (e) throw e;
    const uit = (data || []).map(a => ({ adres_id: a.adres_id, ...plaats(a, kr) }));
    for (const u of uit) { const { error: e2 } = await sb.from("adressen").update({ binnen: u.binnen, kr_straat: u.kr_straat, segment: u.segment, afstand: u.afstand }).eq("adres_id", u.adres_id); if (e2) throw e2 }
    n += uit.length; if (!data || data.length < 1000) break }
  return { koppeling: { straatnaam_id: id, kr_straten: kr }, adressen: n, telling: await tellingBerekenen(sb) };
}

/* afronden: wat niet meer in het register stond als verdwenen markeren (niet wissen), telling opnieuw berekenen */
export async function syncAfronden(sb) {
  const S = (await cfgLees(sb, "adressync")) || {}; const R = S.run; if (!R) throw new Error("Geen synchronisatie bezig.");
  if (R.volgende != null) throw new Error("De synchronisatie is nog niet volledig.");
  const { count: verdwenen, error } = await sb.from("adressen").update({ verdwenen_op: new Date().toISOString() }, { count: "exact" }).lt("laatst_gezien", R.op).is("verdwenen_op", null); if (error) throw error;
  const T = await tellingBerekenen(sb);
  const L = { op: R.op, klaar: new Date().toISOString(), opgehaald: R.opgehaald, actief: T.inGebruik, binnen: T.binnen, nieuw: R.nieuw, gewijzigd: R.gewijzigd, terug: R.terug, verdwenen: verdwenen || 0 };
  S.laatste = L; S.geschiedenis = [L, ...(S.geschiedenis || [])].slice(0, 24); S.run = null; await cfgZet(sb, "adressync", S); return L;
}
export async function tellingBerekenen(sb) { const { data, error } = await sb.rpc("adres_telling"); if (error) throw error;
  const T = { ...data, op: new Date().toISOString() }; await cfgZet(sb, "adrestelling", T); TEL = null; return T }

/* ---------- officiële telling voor de server (reserveren, melden, mails): zelfde vorm als kr_adressen.js ---------- */
let TEL = null, TEL_T = 0;
export async function krTelling(sb) {
  if (TEL && Date.now() - TEL_T < 300000) return TEL;
  let T = null; try { T = await cfgLees(sb, "adrestelling") } catch (e) { }
  if (!T || !T.seg) { TEL = (await import("./kr_adressen.js")).default; TEL_T = Date.now(); return TEL }
  const m = {}; for (const s of KR.segs) m[s.id] = Number(T.seg[s.id]) || 0;
  for (const s of KR.straten) m[s.id] = segmentenVan(s.id).reduce((t, x) => t + m[x.id], 0);
  TEL = m; TEL_T = Date.now(); return m;
}

/* officiële telling voor de kaart (openbaar, zonder adressen): enkel aantallen per stuk en per straat */
export async function tellingPubliek(sb) {
  const T = await cfgLees(sb, "adrestelling"); if (!T || !T.seg) return null;
  const seg = {}, str = {}; for (const s of KR.segs) { const n = Number(T.seg[s.id]) || 0; if (n) seg[s.id] = n; str[s.sid] = (str[s.sid] || 0) + n }
  return { op: T.op, seg, str };
}

/* ---------- API: /api/mail?f=adressen ----------
   GET  ?straat=<kaartstraat>          adressen van die straat (binnen én buiten het gebied), voor het straatdetail
   GET  ?bbox=zuid,west,noord,oost     adressen in dat gebied (laag "Adrespunten"), max. 4000
   GET  ?sync=1                        stand van de synchronisatie
   POST {actie:"start"|"pagina"|"afronden"}  synchroniseren (administrator), of als geplande taak: één keer per jaar op 1 september (alles na elkaar, tot ±50 s per oproep) */
export async function adressenApi(req, res) {
  const { admin, requireUser, isDbCron, httpErr } = await import("./sb.js");
  res.setHeader("Cache-Control", "no-store");
  if (req.method === "POST" && await isDbCron(req)) { const sb = admin(), t0 = Date.now();
    let S = (await cfgLees(sb, "adressync")) || {};
    if (!S.run) { const vorig = S.laatste && Date.parse(S.laatste.op); if (vorig && Date.now() - vorig < 300 * 864e5) return res.status(200).json({ wacht: true, laatste: S.laatste }); await syncStart(sb) }
    // één pagina per oproep: het register antwoordt traag (±40 s per 5000 adressen), zo blijft elke oproep binnen de tijdslimiet
    const r = await syncPagina(sb);
    if (r.klaar) return res.status(200).json({ klaar: true, laatste: await syncAfronden(sb) });
    return res.status(200).json({ bezig: true, run: r.run }) }
  let b = req.body || {}; if (typeof b === "string") { try { b = JSON.parse(b) } catch { b = {} } }
  if (req.method === "POST") { const { sb } = await requireUser(req, { write: true });
    if (b.actie === "start") return res.status(200).json({ run: await syncStart(sb) });
    if (b.actie === "pagina") return res.status(200).json(await syncPagina(sb));
    if (b.actie === "afronden") return res.status(200).json({ laatste: await syncAfronden(sb) });
    if (b.actie === "koppel") return res.status(200).json(await koppel(sb, b.straatnaamId, b.krStraten));
    if (b.actie === "telling") return res.status(200).json({ telling: await tellingBerekenen(sb) });
    throw httpErr(400, "Onbekende actie") }
  const { sb } = await requireUser(req, { functie: "kalenders" }), q = req.query || {};
  if (q.sync) return res.status(200).json({ sync: (await cfgLees(sb, "adressync")) || {}, telling: await (async () => { const T = await cfgLees(sb, "adrestelling"); return T ? { op: T.op, inGebruik: T.inGebruik, binnen: T.binnen, binnenOpStuk: T.binnenOpStuk, alle: T.alle, verdwenen: T.verdwenen, nietGekoppeld: (T.nietGekoppeld || []).slice(0, 50) } : null })() });
  let qq = sb.from("adressen").select(VELDEN);
  if (q.straat) { const id = String(q.straat).slice(0, 120);
    const { data: K } = await sb.from("adres_koppeling").select("straatnaam_id").contains("kr_straten", [id]);
    const ids = (K || []).map(k => k.straatnaam_id); qq = ids.length ? qq.or("kr_straat.eq." + id + ",straatnaam_id.in.(" + ids.join(",") + ")").limit(4000) : qq.eq("kr_straat", id).limit(4000) }
  else if (q.bbox) { const [s, w, n, e] = String(q.bbox).split(",").map(Number); if (![s, w, n, e].every(Number.isFinite) || n - s > 0.05 || e - w > 0.08) throw httpErr(400, "Zoom verder in.");
    qq = qq.gte("lat", s).lte("lat", n).gte("lng", w).lte("lng", e).limit(4000) }
  else throw httpErr(400, "Geef een straat of een gebied.");
  const { data, error } = await qq; if (error) throw error;
  return res.status(200).json({ adressen: (data || []).filter(a => !a.verdwenen_op) });
}

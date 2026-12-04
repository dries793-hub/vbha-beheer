/* ============ Adresregister: aanvullende bronnen, controle, VBHA-correcties en datasetversies ============
   Bronnen
   1. Adressenregister (Digitaal Vlaanderen) — primaire, authentieke bron (adressen.js, WFS Adressenregister:Adres).
   2. Gebouwenregister (Digitaal Vlaanderen) — enkel kwaliteitscontrole, verhoogt nooit een aantal:
      - WFS Gebouwenregister:Gebouweenheid en :Gebouw (https://geo.api.vlaanderen.be/Gebouwenregister/wfs) binnen het kader van het verdeelgebied;
      - de officiële koppeling adres -> gebouweenheid via de Basisregisters-API (https://api.basisregisters.vlaanderen.be/v2/gebouweenheden?adresObjectId=…).
   3. OpenStreetMap — onafhankelijke controle (Overpass API, enkel objecten met addr:housenumber binnen het kader, één keer per jaar).
      Licentie ODbL: © OpenStreetMap-bijdragers. OSM-gegevens worden enkel intern vergeleken; een adres dat enkel in OSM voorkomt wordt
      nooit automatisch meegeteld (afwijking "mogelijk ontbrekend adres", na te kijken door een beheerder).
   4. Eigen VBHA-correcties (tabel adres_correcties) — afzonderlijke laag, overschrijft nooit de brondata.

   Jaarlijkse update (1 september, of de knop "Adresregister jaarlijks bijwerken") in stappen (één stap per oproep, binnen de tijdslimiet):
     adressen (pagina's van 5000) -> eenheden (WFS) -> gebouwen (WFS) -> koppelingen (API per adres binnen het gebied) -> osm (4 tegels)
     -> analyse (OSM-vergelijking, afwijkingen, telling) -> nieuwe dataset met status "staging".
   De actieve telling verandert pas als een beheerder die dataset activeert; terugzetten = een vorige dataset opnieuw activeren.
   Elke dataset bewaart zijn eigen telling: een nieuwe dataset verandert de aantallen van een vorig kalenderjaar niet. */
import KR from "./kr_segmenten.js";
import { binnenGebied, dec } from "./adressen.js";

const WFS_GB = "https://geo.api.vlaanderen.be/Gebouwenregister/wfs";
const API_GE = "https://api.basisregisters.vlaanderen.be/v2/gebouweenheden";
// eerst de hoofdserver (actueelste gegevens); spiegels pas na 3 mislukte pogingen (die lopen soms maanden achter: peildatum staat in het rapport)
const OVERPASS = ["https://overpass-api.de/api/interpreter", "https://overpass-api.de/api/interpreter", "https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter", "https://overpass.private.coffee/api/interpreter", "https://overpass-api.de/api/interpreter"];
const PAG = 5000;

// kader van het verdeelgebied (uit de grenzen van de kaart), met een kleine marge
export const KADER = (() => { let s = 90, w = 180, n = -90, e = -180; for (const g of KR.grens) for (const r of g.ringen) for (const [la, lo] of dec(r)) { s = Math.min(s, la); n = Math.max(n, la); w = Math.min(w, lo); e = Math.max(e, lo) }
  const m = 0.002; return { s: s - m, w: w - m, n: n + m, e: e + m } })();
const bboxWfs = () => [KADER.s, KADER.w, KADER.n, KADER.e].map(x => x.toFixed(5)).join(",") + ",urn:ogc:def:crs:EPSG::4326";

const cfgLees = async (sb, id) => { const { data } = await sb.from("config").select("data").eq("id", id).maybeSingle(); return (data && data.data) || null };
const cfgZet = async (sb, id, data) => { const { error } = await sb.from("config").upsert({ id, data }); if (error) throw error };
const latLng = c => { const [x, y] = (c || []).map(Number); return x > 40 ? [x, y] : [y, x] };

/* ---------- Gebouwenregister ---------- */
async function wfsGb(type, props, start) {
  const u = WFS_GB + "?service=WFS&version=2.0.0&request=GetFeature&typeNames=Gebouwenregister:" + type + "&outputFormat=application/json&srsName=EPSG:4326&sortBy=ObjectId"
    + "&count=" + PAG + "&startIndex=" + start + "&propertyName=" + props + "&bbox=" + encodeURIComponent(bboxWfs());
  const r = await fetch(u, { headers: { Accept: "application/json" } }); if (!r.ok) throw new Error("Gebouwenregister antwoordt niet (" + r.status + ")");
  return (await r.json()).features || [];
}
export async function stapEenheden(sb, R) {
  const F = await wfsGb("Gebouweenheid", "ObjectId,GebouweenheidStatus,Functie,GebouwObjectId,Geometrie", R.volgende || 0);
  const rij = F.map(f => { const p = f.properties || {}, [lat, lng] = latLng(f.geometry && f.geometry.coordinates);
    return { gebouweenheid_id: Number(p.ObjectId), gebouw_id: Number(p.GebouwObjectId) || null, status: String(p.GebouweenheidStatus || ""), functie: p.Functie ? String(p.Functie) : null,
      lat: Number.isFinite(lat) ? lat : null, lng: Number.isFinite(lng) ? lng : null, binnen: Number.isFinite(lat) && binnenGebied(lat, lng), laatst_gezien: R.op } });
  for (let i = 0; i < rij.length; i += 1000) { const { error } = await sb.from("gebouweenheden").upsert(rij.slice(i, i + 1000), { onConflict: "gebouweenheid_id" }); if (error) throw error }
  R.eenheden = (R.eenheden || 0) + rij.length; R.volgende = F.length < PAG ? null : (R.volgende || 0) + PAG; return R.volgende == null;
}
export async function stapGebouwen(sb, R) {
  const F = await wfsGb("Gebouw", "ObjectId,GebouwStatus", R.volgende || 0);
  const rij = F.map(f => ({ gebouw_id: Number((f.properties || {}).ObjectId), status: String((f.properties || {}).GebouwStatus || ""), laatst_gezien: R.op }));
  for (let i = 0; i < rij.length; i += 1000) { const { error } = await sb.from("gebouwen").upsert(rij.slice(i, i + 1000), { onConflict: "gebouw_id" }); if (error) throw error }
  R.gebouwen = (R.gebouwen || 0) + rij.length; R.volgende = F.length < PAG ? null : (R.volgende || 0) + PAG; return R.volgende == null;
}
/* officiële koppeling adres -> gebouweenheid(en), voor de actieve adressen binnen het gebied; zoveel als past in ±35 s */
export async function stapKoppelingen(sb, R, t0) {
  let klaar = false;
  while (Date.now() - t0 < 35000) {
    const { data: A, error } = await sb.from("adressen").select("adres_id").eq("status", "InGebruik").is("verdwenen_op", null).eq("binnen", true)
      .or("gebouw_op.is.null,gebouw_op.lt." + R.op).order("adres_id").limit(240); if (error) throw error;
    if (!A || !A.length) { klaar = true; break }
    const rij = [], fout = [];
    for (let i = 0; i < A.length; i += 12) await Promise.all(A.slice(i, i + 12).map(async a => {
      for (let p = 0; p < 3; p++) { try {
        const r = await fetch(API_GE + "?adresObjectId=" + a.adres_id + "&limit=100", { headers: { Accept: "application/json" } });
        if (r.status === 429 || r.status >= 500) { await new Promise(z => setTimeout(z, 600 * (p + 1))); continue }
        if (!r.ok) throw new Error(r.status); const j = await r.json();
        for (const g of j.gebouweenheden || []) rij.push({ adres_id: a.adres_id, gebouweenheid_id: Number(g.identificator && g.identificator.objectId), status: g.gebouweenheidStatus || null, laatst_gezien: R.op });
        return } catch (e) { if (p === 2) fout.push(a.adres_id) } }
      if (!fout.includes(a.adres_id)) fout.push(a.adres_id) }));
    const ok = A.map(a => a.adres_id).filter(id => !fout.includes(id) || rij.some(x => x.adres_id === id));
    for (let i = 0; i < rij.length; i += 1000) { const { error: e } = await sb.from("adres_gebouweenheid").upsert(rij.slice(i, i + 1000), { onConflict: "adres_id,gebouweenheid_id" }); if (e) throw e }
    // ook adressen die na 3 pogingen mislukten afvinken (anders blijft de stap hangen); ze worden geteld en gemeld in het rapport
    const ids = A.map(a => a.adres_id); const { error: e2 } = await sb.from("adressen").update({ gebouw_op: R.op }).in("adres_id", ids); if (e2) throw e2;
    R.koppelingen = (R.koppelingen || 0) + rij.length; R.koppelAdressen = (R.koppelAdressen || 0) + ok.length; R.koppelFout = (R.koppelFout || 0) + (ids.length - ok.length);
  }
  return klaar;
}

/* ---------- OpenStreetMap (Overpass), het kader in 4 tegels ---------- */
function tegel(i) { const mLa = (KADER.s + KADER.n) / 2, mLo = (KADER.w + KADER.e) / 2;
  return [[KADER.s, KADER.w, mLa, mLo], [KADER.s, mLo, mLa, KADER.e], [mLa, KADER.w, KADER.n, mLo], [mLa, mLo, KADER.n, KADER.e]][i] }
export async function stapOsm(sb, R, t0) {
  const i = R.tegel || 0, [s, w, n, e] = tegel(i), bb = [s, w, n, e].map(x => x.toFixed(5)).join(",");
  const q = `[out:json][timeout:50];(node["addr:housenumber"](${bb});way["addr:housenumber"](${bb});relation["addr:housenumber"](${bb}););out center tags;`;
  let j = null, laatste = "";
  for (let p = 0; p < 6 && !j && Date.now() - t0 < 40000; p++) { const url = OVERPASS[p % OVERPASS.length];
    try { const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": "VBHA-kalenderverdeling/1.0 (jaarlijkse adrescontrole)" }, body: "data=" + encodeURIComponent(q), signal: AbortSignal.timeout(Math.max(5000, 42000 - (Date.now() - t0))) });
      if (!r.ok) { laatste = url + " " + r.status; await new Promise(z => setTimeout(z, 1500 * (p + 1))); continue } j = await r.json() } catch (x) { laatste = url + " " + (x.message || x) } }
  if (!j) { R.osmPogingen = (R.osmPogingen || 0) + 1; if (R.osmPogingen > 8) throw new Error("OpenStreetMap (Overpass) is niet bereikbaar: " + laatste); return false }
  R.osmPogingen = 0; if (j.osm3s && j.osm3s.timestamp_osm_base) { const t = j.osm3s.timestamp_osm_base; if (!R.osmPeildatum || t < R.osmPeildatum) R.osmPeildatum = t } // oudste peildatum van de 4 tegels
  const rij = [];
  for (const el of j.elements || []) { const t = el.tags || {}, c = el.type === "node" ? [el.lat, el.lon] : el.center ? [el.center.lat, el.center.lon] : null; if (!c) continue;
    // "12;14" of "12,14" = meerdere adressen op één object; bereiken ("12-16") laten we als één (onvoldoende info om op te splitsen)
    const nrs = String(t["addr:housenumber"] || "").split(/\s*[;,]\s*/).filter(Boolean), bus = t["addr:unit"] || t["addr:flats"] || t["addr:door"] || null;
    nrs.forEach((nr, k) => rij.push({ osm_id: el.type[0] + el.id + (nrs.length > 1 ? "#" + k : ""), straat: t["addr:street"] || null, huisnummer: nr, bus: bus && !/[;,-]/.test(bus) ? String(bus) : null,
      postcode: t["addr:postcode"] || null, lat: c[0], lng: c[1], op_gebouw: el.type !== "node" || !!t.building, binnen: binnenGebied(c[0], c[1]), laatst_gezien: R.op })) }
  for (let k = 0; k < rij.length; k += 1000) { const { error } = await sb.from("osm_adressen").upsert(rij.slice(k, k + 1000), { onConflict: "osm_id" }); if (error) throw error }
  R.osm = (R.osm || 0) + rij.length; R.tegel = i + 1; return R.tegel >= 4;
}

/* ---------- analyse en dataset ---------- */
const DEELG = (() => { const m = {}; for (const s of KR.straten) m[s.id] = s.w; return m })();
const WIJK = ["Centrum", "Gijzegem", "Hofstade", "Nieuwerkerken"];
export function aggregeer(T) {
  // stuk -> straat -> deelgemeente (bottom-up, zonder schattingen); punten idem
  const str = {}, strP = {}, dg = {}, dgP = {};
  for (const s of KR.segs) { const n = Number((T.seg || {})[s.id]) || 0, p = Number((T.punten || {})[s.id]) || 0;
    str[s.sid] = (str[s.sid] || 0) + n; strP[s.sid] = (strP[s.sid] || 0) + p; const w = WIJK[DEELG[s.sid]] || String(DEELG[s.sid]); dg[w] = (dg[w] || 0) + n; dgP[w] = (dgP[w] || 0) + p }
  const tot = Object.values(dg).reduce((t, n) => t + n, 0);
  return { straatOff: str, straatPunten: strP, deelgemeente: dg, deelgemeentePunten: dgP, totaalOpStuk: tot,
    controle: { stukkenGelijkAanBinnenOpStuk: tot === Number(T.binnenOpStuk), binnenGelijkAanStukPlusZonder: Number(T.binnen) === Number(T.binnenOpStuk) + Number(T.binnenZonderStuk) } };
}
/* de zware vergelijking (OSM + afwijkingen, ±25 s) loopt als achtergrondtaak in de databank (adres_analyse_plan -> pg_cron);
   deze stap plant ze één keer en wacht daarna tot ze klaar is. Geeft null zolang ze bezig is. */
export async function analyseKlaar(sb, R) {
  if (R.analyse !== "gepland") { const { error } = await sb.rpc("adres_analyse_plan", { p_op: R.op }); if (error) throw error; R.analyse = "gepland"; return null }
  const A = await cfgLees(sb, "adresanalyse");
  if (A && A.status === "fout" && Date.parse(A.op) === Date.parse(R.op)) { R.analyse = null; throw new Error("Analyse mislukt: " + A.fout) }
  if (A && A.status === "klaar" && Date.parse(A.op) === Date.parse(R.op)) return A;
  await new Promise(z => setTimeout(z, 5000)); return null;
}
export async function stapAnalyse(sb, R, S, gebruiker, pre) {
  const osm = pre.osm, afw = pre.afwijkingen;
  const { data: T0, error: e3 } = await sb.rpc("adres_telling"); if (e3) throw e3;
  // kwaliteitscijfers per kaartstraat (voor het straatdetail in Adrescontrole)
  const kw = {}; for (let van = 0; ; van += 1000) { const { data, error } = await sb.from("adres_afwijkingen").select("kr_straat,soort,prioriteit,beoordeling").is("opgelost_op", null).not("kr_straat", "is", null).range(van, van + 999); if (error) throw error;
    for (const a of data || []) { const k = kw[a.kr_straat] || (kw[a.kr_straat] = {}); const s = a.beoordeling ? "beoordeeld" : a.soort; k[s] = (k[s] || 0) + 1 } if (!data || data.length < 1000) break }
  const T = { ...T0, kwaliteit: kw, ...aggregeer(T0), osm, afwijkingen: afw, op: new Date().toISOString() };
  const { data: vorige } = await sb.from("adres_datasets").select("id,kalenderjaar,telling").eq("status", "actief").order("kalenderjaar", { ascending: false }).limit(1);
  const V = vorige && vorige[0], VT = V && V.telling;
  const impact = []; if (VT && VT.straatOff) for (const s of KR.straten) { const a = Number(VT.straatOff[s.id]) || 0, b = Number(T.straatOff[s.id]) || 0, pa = Number((VT.straatPunten || {})[s.id]) || 0, pb = Number(T.straatPunten[s.id]) || 0;
    if (a !== b || pa !== pb) impact.push({ straat: s.id, naam: s.n, voor: a, na: b, puntenVoor: pa, puntenNa: pb }) }
  impact.sort((x, y) => Math.abs(y.na - y.voor) - Math.abs(x.na - x.voor));
  // kalenderjaar = het lopende jaar van de kalenderronde (de beheerder kan dat bij het activeren niet wijzigen; elke dataset hoort bij één jaar)
  let jaar = new Date().getFullYear(); try { const { algemeen } = await import("./publiek.js"); jaar = Number((await algemeen(sb)).jaar) || jaar } catch (e) { }
  const rapport = { vorigeDataset: V ? V.id : null, adressen: { opgehaald: R.opgehaald, nieuw: R.nieuw, gewijzigd: R.gewijzigd, terug: R.terug, verdwenen: R.verdwenen || 0 },
    gebouwen: { eenheden: R.eenheden || 0, gebouwen: R.gebouwen || 0, koppelingen: R.koppelingen || 0, adressenOpgevraagd: R.koppelAdressen || 0, mislukt: R.koppelFout || 0 },
    osm: { objecten: R.osm || 0, klassen: osm }, afwijkingen: afw, totalen: { voor: VT ? { binnen: VT.binnen, punten: VT.puntenTotaal } : null, na: { binnen: T.binnen, punten: T.puntenTotaal } },
    straatImpact: impact.slice(0, 300), straatImpactAantal: impact.length };
  const bronnen = { adressenregister: { bron: "WFS Adressenregister:Adres (Digitaal Vlaanderen)", peildatum: R.op, gemeente: "41002" },
    gebouwenregister: { bron: "WFS Gebouwenregister + Basisregisters-API v2 (Digitaal Vlaanderen)", peildatum: R.op },
    osm: { bron: "OpenStreetMap via Overpass API (© OpenStreetMap-bijdragers, ODbL)", peildatum: R.osmPeildatum || R.op } };
  const { data: D, error: e4 } = await sb.from("adres_datasets").insert({ kalenderjaar: R.kalenderjaar || jaar, status: "staging", peildatum: R.op, bronnen, telling: T, rapport, aangemaakt_door: gebruiker || "geplande taak" }).select("id").single(); if (e4) throw e4;
  return { dataset: D.id, telling: T, rapport };
}

/* actieve telling (voor kaart, reserveren, melden): punten = bedelingspunten (officieel + bevestigde correcties) */
export function actiefVan(D) { const T = D.telling || {};
  return { ...T, seg: T.punten || T.seg, segOfficieel: T.seg, dataset: D.id, kalenderjaar: D.kalenderjaar, op: new Date().toISOString() } }
export async function activeer(sb, id, gebruiker) {
  const { data: D, error } = await sb.from("adres_datasets").select("*").eq("id", Number(id)).single(); if (error || !D) throw new Error("Dataset niet gevonden.");
  if (!D.telling || !D.telling.seg) throw new Error("Deze dataset is niet volledig.");
  // controles vóór activeren: geen gedeeltelijke dataset
  const c = (D.telling.controle || {}); if (c.stukkenGelijkAanBinnenOpStuk === false) throw new Error("Controle mislukt: de stukken tellen niet op tot het totaal.");
  const { error: e1 } = await sb.from("adres_datasets").update({ status: "archief" }).eq("kalenderjaar", D.kalenderjaar).eq("status", "actief"); if (e1) throw e1;
  const { error: e2 } = await sb.from("adres_datasets").update({ status: "actief", geactiveerd_door: gebruiker || null, geactiveerd_op: new Date().toISOString() }).eq("id", D.id); if (e2) throw e2;
  await cfgZet(sb, "adrestelling", actiefVan({ ...D, status: "actief" }));
  return { ok: true, dataset: D.id };
}
/* na een bevestigde/gewijzigde correctie: bedelingspunten van de actieve dataset herberekenen (enkel als er geen nieuwere staging-dataset is) */
export async function puntenHerberekenen(sb, volledig) {
  const { data: L } = await sb.from("adres_datasets").select("id,status,kalenderjaar,telling,import_op").in("status", ["actief", "staging"]).order("import_op", { ascending: false }).limit(5);
  const act = (L || []).find(d => d.status === "actief"); if (!act) return null;
  if ((L || []).some(d => d.status === "staging" && d.import_op > act.import_op)) return { uitgesteld: true };
  const { data: T0, error } = await sb.rpc("adres_telling"); if (error) throw error;
  // volledig (manuele straatkoppeling gewijzigd): alle officiële cijfers opnieuw; anders enkel de bedelingspunten (correcties)
  const T = volledig ? { ...act.telling, ...T0 } : { ...act.telling, punten: T0.punten, puntenTotaal: T0.puntenTotaal, correctiesBevestigd: T0.correctiesBevestigd };
  Object.assign(T, aggregeer(T)); T.puntenOp = new Date().toISOString();
  const { error: e } = await sb.from("adres_datasets").update({ telling: T }).eq("id", act.id); if (e) throw e;
  await cfgZet(sb, "adrestelling", actiefVan({ ...act, telling: T })); return { ok: true };
}

/* ---------- correcties en beoordelingen ---------- */
export const CORR = { bevestigd: "Officieel adres bevestigd", ontbrekend: "Vermoedelijk ontbrekend adres", bestaat_niet: "Adres bestaat niet meer",
  geen_bedelingspunt: "Geen afzonderlijk bedelingspunt", meerdere_punten: "Meerdere bedelingspunten", segment: "Foutieve segmenttoewijzing", ligging: "Foutieve geografische ligging", opmerking: "Andere opmerking" };
const STATUS = ["nieuw", "te_controleren", "bevestigd", "afgewezen"];
export async function correctieBewaar(sb, b, gebruiker) {
  const soort = String(b.soort || ""); if (!CORR[soort]) throw new Error("Onbekend soort correctie.");
  const status = STATUS.includes(b.status) ? b.status : "nieuw";
  const rij = { soort, status, reden: String(b.reden || "").slice(0, 500) || null, bron: String(b.bron || "").slice(0, 200) || null, gewijzigd_op: new Date().toISOString(), gewijzigd_door: gebruiker || null,
    punten: b.punten != null ? Math.max(0, Math.min(50, Math.round(Number(b.punten) || 0))) : null, segment: b.segment && KR.segs.some(s => s.id === b.segment) ? String(b.segment) : null,
    lat: Number.isFinite(Number(b.lat)) ? Number(b.lat) : null, lng: Number.isFinite(Number(b.lng)) ? Number(b.lng) : null };
  if (soort === "ontbrekend" && !rij.segment) throw new Error("Kies het stuk van de straat voor het ontbrekende adres.");
  if (soort === "segment" && !rij.segment) throw new Error("Kies het juiste stuk.");
  if (soort === "meerdere_punten" && !(rij.punten >= 2)) throw new Error("Geef het aantal bedelingspunten (minstens 2).");
  let res;
  if (b.id) { const { data, error } = await sb.from("adres_correcties").update({ ...rij, controle: null }).eq("id", String(b.id)).select("*").single(); if (error) throw error; res = data }
  else { const adresId = b.adresId != null ? Number(b.adresId) : null; let oud = null;
    if (adresId) { const { data: a } = await sb.from("adressen").select("adres_id,straatnaam,huisnummer,busnummer,status,lat,lng,segment,binnen").eq("adres_id", adresId).maybeSingle(); if (!a) throw new Error("Adres niet gevonden."); oud = a;
      if (rij.lat == null) { rij.lat = a.lat; rij.lng = a.lng } }
    const { data, error } = await sb.from("adres_correcties").insert({ ...rij, adres_id: adresId, lokaal_id: adresId ? null : "vbha-" + Date.now().toString(36), oud, nieuw: b.nieuw || null, gebruiker: gebruiker || null }).select("*").single(); if (error) throw error; res = data }
  const p = await puntenHerberekenen(sb).catch(() => null);
  return { correctie: res, punten: p };
}
export async function afwijkingBeoordeel(sb, sleutel, beoordeling, opmerking, gebruiker) {
  if (!["bevestigd", "afgewezen", null].includes(beoordeling)) throw new Error("Ongeldige beoordeling.");
  const { error } = await sb.from("adres_afwijkingen").update({ beoordeling, opmerking: opmerking ? String(opmerking).slice(0, 500) : null, beoordeeld_door: gebruiker || null, beoordeeld_op: new Date().toISOString() }).eq("sleutel", String(sleutel)); if (error) throw error;
  return { ok: true };
}

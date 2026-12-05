import zlib from "node:zlib";
import fs from "node:fs";
import path from "node:path";

/* Ondergrond zoals op de kaart (GRB van Digitaal Vlaanderen, public/kaart.json): groen, water, wegen, spoor en gebouwen als vlakken.
   Eén keer ingelezen per functie-instantie; lukt dat niet, dan blijft enkel het stratennet als achtergrond. */
let GRB = null;
function grb() {
  if (GRB !== null) return GRB;
  try {
    const d = JSON.parse(fs.readFileSync(path.join(process.cwd(), "public", "kaart.json"), "utf8")), L = {};
    const dec = s => { const pts = []; let i = 0, la = 0, lo = 0; while (i < s.length) { for (let k = 0; k < 2; k++) { let r = 0, sh = 0, b; do { b = s.charCodeAt(i++) - 63; r |= (b & 31) << sh; sh += 5; } while (b >= 32); const v = r & 1 ? ~(r >> 1) : r >> 1; if (k) lo += v; else la += v; } pts.push([lo / 1e5, la / 1e5]); } return pts; };
    for (const k of ["green", "water", "road", "rail", "bld"]) L[k] = ((d.L && d.L[k]) || []).map(it => { const R = (Array.isArray(it) ? it : [it]).map(dec); let a = 180, b = 90, c = -180, e = -90;
      for (const [lo, la] of R[0] || []) { if (lo < a) a = lo; if (lo > c) c = lo; if (la < b) b = la; if (la > e) e = la; } return { b: [a, b, c, e], R }; });
    GRB = L;
  } catch (e) { GRB = false; }
  return GRB;
}
/* vlakken vullen (even-oneven per vlak, 4 deellijnen per pixel voor zachte randen); dekking 0..1 per pixel */
function vul(buf, W, H, ringen) {
  const SUB = 4; let y0 = Infinity, y1 = -Infinity; const E = [];
  for (const q of ringen) for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; if (a[1] === b[1]) continue; E.push(a[1] < b[1] ? [a[0], a[1], b[0], b[1]] : [b[0], b[1], a[0], a[1]]); if (a[1] < y0) y0 = a[1]; if (a[1] > y1) y1 = a[1]; }
  const ys = Math.max(0, Math.floor(y0 * SUB)), ye = Math.min(H * SUB - 1, Math.ceil(y1 * SUB));
  for (let sy = ys; sy <= ye; sy++) { const y = (sy + .5) / SUB, X = [];
    for (const e of E) if (y >= e[1] && y < e[3]) X.push(e[0] + (y - e[1]) * (e[2] - e[0]) / (e[3] - e[1]));
    if (X.length < 2) continue; X.sort((a, b) => a - b); const row = Math.floor(sy / SUB) * W;
    for (let i = 0; i + 1 < X.length; i += 2) { let xa = Math.max(0, X[i]), xb = Math.min(W, X[i + 1]); if (xb <= xa) continue;
      const ia = Math.floor(xa), ib = Math.floor(xb);
      if (ia === ib) { if (ia < W) buf[row + ia] += (xb - xa) / SUB; continue; }
      buf[row + ia] += (ia + 1 - xa) / SUB; for (let x = ia + 1; x < ib; x++) buf[row + x] += 1 / SUB; if (ib < W) buf[row + ib] += (xb - ib) / SUB; } }
}

/* Kaartbeeld (PNG) met de straten van één lid voor de kalenderronde, om in een mail te tonen.
   Zonder extra pakketten: de lijnen worden hier zelf getekend (anti-aliased, ronde uiteinden) en als PNG gecodeerd.
   Achtergrond = alle straten van de verdeelregio in lichtgrijs; enkel de straten van het lid krijgen een kleur
   (gereserveerd blauw, afgewerkt groen: dezelfde kleuren als de kaart op vbha.be/kaart). */
export const KLEUR = { reserved: "#2F6FE4", done: "#18794A" };
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));

/* lijnen: arrays van [lng, lat]; bg: idem (alle straten); geeft een Buffer (PNG) terug */
// bereik van de ondergrond (kaart.json): het beeld gaat daar niet buiten (anders lege stroken links/rechts)
let GRB_BB = null;
function grbBereik() {
  if (GRB_BB !== null) return GRB_BB;
  const G = grb(); if (!G) return (GRB_BB = false);
  let a = 180, b = 90, c = -180, e = -90;
  for (const it of G.road || []) { const q = it.b; if (q[0] < a) a = q[0]; if (q[1] < b) b = q[1]; if (q[2] > c) c = q[2]; if (q[3] > e) e = q[3]; }
  return (GRB_BB = c > a ? [a, b, c, e] : false);
}
export function tekenKaart({ lagen, bg, grens, W = 1200, H = 800 }) {
  // lagen met achter: true (straten van anderen, gedempt) tellen niet mee voor het kader: het kaartje toont jouw straten
  const alle = lagen.filter(l => !l.achter).flatMap(l => l.lijnen).flat();
  if (!alle.length) return null;
  let lo0 = Infinity, lo1 = -Infinity, la0 = Infinity, la1 = -Infinity;
  for (const [lo, la] of alle) { if (lo < lo0) lo0 = lo; if (lo > lo1) lo1 = lo; if (la < la0) la0 = la; if (la > la1) la1 = la; }
  const lat0 = (la0 + la1) / 2, kx = 111320 * Math.cos(lat0 * Math.PI / 180), ky = 110540;
  // bereik in meter, met marge en een minimum (zodat er altijd wat omgeving zichtbaar is)
  let w = (lo1 - lo0) * kx, h = (la1 - la0) * ky;
  w = Math.max(w * 1.24 + 120, 650); h = Math.max(h * 1.24 + 120, 650 * H / W);
  const sc = Math.min(W / w, H / h);
  let cx = (lo0 + lo1) / 2, cy = (la0 + la1) / 2;
  const D = grbBereik();
  if (D) {
    // beeld binnen de ondergrond houden (maar altijd met de eigen straten erin): te breed/hoog -> smaller/lager beeld, anders verschuiven
    const d0 = Math.min(D[0], lo0), d1 = Math.max(D[2], lo1), e0 = Math.min(D[1], la0), e1 = Math.max(D[3], la1);
    const bw = (d1 - d0) * kx * sc, bh = (e1 - e0) * ky * sc;
    if (bw < W) { W = Math.max(400, Math.floor(bw / 2) * 2); cx = (d0 + d1) / 2; }
    else { const hw = W / 2 / (kx * sc); cx = Math.min(Math.max(cx, d0 + hw), d1 - hw); }
    if (bh < H) { H = Math.max(300, Math.floor(bh / 2) * 2); cy = (e0 + e1) / 2; }
    else { const hh = H / 2 / (ky * sc); cy = Math.min(Math.max(cy, e0 + hh), e1 - hh); }
  }
  const P = ([lo, la]) => [W / 2 + (lo - cx) * kx * sc, H / 2 - (la - cy) * ky * sc];
  const laag = () => new Float32Array(W * H);
  function lijn(buf, pts, breed) {
    const r = breed / 2;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i];
      const x0 = Math.max(0, Math.floor(Math.min(ax, bx) - r - 1)), x1 = Math.min(W - 1, Math.ceil(Math.max(ax, bx) + r + 1));
      const y0 = Math.max(0, Math.floor(Math.min(ay, by) - r - 1)), y1 = Math.min(H - 1, Math.ceil(Math.max(ay, by) + r + 1));
      if (x0 > x1 || y0 > y1) continue;
      const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const px = x + 0.5 - ax, py = y + 0.5 - ay, t = l2 ? Math.max(0, Math.min(1, (px * dx + py * dy) / l2)) : 0;
        const d = Math.hypot(px - t * dx, py - t * dy), a = r + 0.5 - d;
        if (a > 0) { const k = y * W + x, v = a > 1 ? 1 : a; if (v > buf[k]) buf[k] = v; }
      }
    }
  }
  const zichtbaar = pts => pts.some(([x, y]) => x > -50 && x < W + 50 && y > -50 && y < H + 50);
  // ondergrond (GRB-vlakken) binnen het beeld; gebouwen enkel als er genoeg ingezoomd is
  const G = grb(), vlak = {}, mpp = 1 / sc;
  if (G) { const [b0, b1] = [[cx - W / 2 / (kx * sc), cy - H / 2 / (ky * sc)], [cx + W / 2 / (kx * sc), cy + H / 2 / (ky * sc)]];
    for (const k of ["green", "water", "road", "rail", "bld"]) { if (k === "bld" && mpp > 4) continue; const buf = laag();
      for (const it of G[k]) { const q = it.b; if (q[2] < b0[0] || q[0] > b1[0] || q[3] < b0[1] || q[1] > b1[1]) continue; vul(buf, W, H, it.R.map(r => r.map(P))); }
      vlak[k] = buf; } }
  const ondergrond = laag();
  for (const l of bg || []) { const q = l.map(P); if (zichtbaar(q)) lijn(ondergrond, q, G ? 1.4 : 2.2); }
  // grens van de verdeelregio: dunne streepjeslijn
  const gr = laag(), streep = (q, aan = 14, uit = 9) => { let st = [q[0]], rest = aan, on = true; const out = [];
    for (let i = 1; i < q.length; i++) { let [ax, ay] = q[i - 1]; const [bx, by] = q[i]; let l = Math.hypot(bx - ax, by - ay);
      while (l > rest) { const f = rest / l, nx = ax + (bx - ax) * f, ny = ay + (by - ay) * f; if (on) { st.push([nx, ny]); out.push(st); } st = [[nx, ny]]; on = !on; l -= rest; ax = nx; ay = ny; rest = on ? aan : uit; }
      rest -= l; if (on) st.push([bx, by]); else st = [[bx, by]]; }
    if (on && st.length > 1) out.push(st); return out; };
  for (const l of grens || []) { const q = l.map(P); if (zichtbaar(q)) for (const s of streep(q)) lijn(gr, s, 2.5); }
  const rand = laag(), kleur = lagen.map(() => laag());
  lagen.forEach((L, i) => { for (const l of L.lijnen) { const q = l.map(P); if (!zichtbaar(q)) continue; if (!L.achter) lijn(rand, q, 9); lijn(kleur[i], q, 5); } });
  // samenstellen
  // kleuren zoals de kaart op vbha.be/kaart (lichte stijl)
  const VK = { green: hex("#DCEAD5"), water: hex("#C6DCEF"), road: [255, 255, 255], rail: hex("#D2D5DA"), bld: hex("#DDE0E5") };
  const BG = G ? hex("#EEF0F3") : hex("#F3F1EC"), GR = G ? hex("#D3D7DD") : hex("#CFCAC1"), GZ = hex("#9C958A"), WI = [255, 255, 255], K = lagen.map(l => hex(l.kleur));
  const raw = Buffer.alloc((W * 3 + 1) * H);
  for (let y = 0; y < H; y++) {
    raw[y * (W * 3 + 1)] = 0;
    for (let x = 0; x < W; x++) {
      const k = y * W + x; let c = BG;
      const mix = (c, d, a) => a <= 0 ? c : [c[0] + (d[0] - c[0]) * a, c[1] + (d[1] - c[1]) * a, c[2] + (d[2] - c[2]) * a];
      for (const v in vlak) c = mix(c, VK[v], Math.min(1, vlak[v][k]));
      c = mix(c, GR, ondergrond[k]); c = mix(c, GZ, gr[k]); c = mix(c, WI, rand[k]); for (let i = 0; i < K.length; i++) c = mix(c, K[i], kleur[i][k] * (lagen[i].demp || 1));
      const o = y * (W * 3 + 1) + 1 + x * 3; raw[o] = c[0] + 0.5; raw[o + 1] = c[1] + 0.5; raw[o + 2] = c[2] + 0.5;
    }
  }
  tekst(raw, W, H, "© OpenStreetMap");
  return png(W, H, raw);
}

const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc = b => { let c = 0xffffffff; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function blok(type, data) { const l = Buffer.alloc(4); l.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); }
function png(W, H, raw) {
  const ih = Buffer.alloc(13); ih.writeUInt32BE(W, 0); ih.writeUInt32BE(H, 4); ih[8] = 8; ih[9] = 2; ih[10] = 0; ih[11] = 0; ih[12] = 0;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), blok("IHDR", ih), blok("IDAT", zlib.deflateSync(raw, { level: 9 })), blok("IEND", Buffer.alloc(0))]);
}

/* klein bronvermelding rechtsonder (eigen pixellettertype, geen lettertypebestanden nodig) */
const FONT = {
  "©": ["  ###  ", " #   # ", "# ### #", "# #   #", "# ### #", " #   # ", "  ###  "],
  " ": ["  ", "  ", "  ", "  ", "  ", "  ", "  "],
  O: [" ### ", "#   #", "#   #", "#   #", "#   #", "#   #", " ### "], S: [" ####", "#    ", "#    ", " ### ", "    #", "    #", "#### "],
  M: ["#   #", "## ##", "# # #", "# # #", "#   #", "#   #", "#   #"], p: ["    ", "    ", "### ", "#  #", "### ", "#   ", "#   "],
  e: ["    ", "    ", " ## ", "#  #", "####", "#   ", " ###"], n: ["    ", "    ", "### ", "#  #", "#  #", "#  #", "#  #"],
  t: [" #  ", " #  ", "### ", " #  ", " #  ", " #  ", "  ##"], r: ["   ", "   ", "# #", "## ", "#  ", "#  ", "#  "],
  a: ["    ", "    ", " ## ", "   #", " ###", "#  #", " ###"] };
function tekst(raw, W, H, t, sc = 2) {
  const G = [...t].map(c => FONT[c] || FONT[" "]), bw = G.reduce((s, g) => s + g[0].length + 1, -1) * sc, bh = 7 * sc, pad = 6;
  const x0 = W - bw - pad * 2 - 6, y0 = H - bh - pad * 2 - 6, stride = W * 3 + 1;
  const zet = (x, y, c, a) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const o = y * stride + 1 + x * 3; for (let k = 0; k < 3; k++) raw[o + k] = raw[o + k] + (c[k] - raw[o + k]) * a; };
  for (let y = y0; y < y0 + bh + pad * 2; y++) for (let x = x0; x < x0 + bw + pad * 2; x++) zet(x, y, [255, 255, 255], 0.82);
  let x = x0 + pad;
  for (const g of G) { for (let r = 0; r < 7; r++) for (let c = 0; c < g[r].length; c++) if (g[r][c] === "#") for (let a = 0; a < sc; a++) for (let b = 0; b < sc; b++) zet(x + c * sc + a, y0 + pad + r * sc + b, [96, 98, 104], 1); x += (g[0].length + 1) * sc; }
}

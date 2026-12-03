import zlib from "node:zlib";

/* Kaartbeeld (PNG) met de straten van één lid voor de kalenderronde, om in een mail te tonen.
   Zonder extra pakketten: de lijnen worden hier zelf getekend (anti-aliased, ronde uiteinden) en als PNG gecodeerd.
   Achtergrond = alle straten van de verdeelregio in lichtgrijs; enkel de straten van het lid krijgen een kleur
   (gereserveerd blauw, afgewerkt groen: dezelfde kleuren als de kaart op vbha.be/kaart). */
export const KLEUR = { reserved: "#2F6FE4", done: "#18794A" };
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));

/* lijnen: arrays van [lng, lat]; bg: idem (alle straten); geeft een Buffer (PNG) terug */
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
  const sc = Math.min(W / w, H / h), cx = (lo0 + lo1) / 2, cy = (la0 + la1) / 2;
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
  const ondergrond = laag();
  for (const l of bg || []) { const q = l.map(P); if (zichtbaar(q)) lijn(ondergrond, q, 2.2); }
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
  const BG = hex("#F3F1EC"), GR = hex("#CFCAC1"), GZ = hex("#9C958A"), WI = [255, 255, 255], K = lagen.map(l => hex(l.kleur));
  const raw = Buffer.alloc((W * 3 + 1) * H);
  for (let y = 0; y < H; y++) {
    raw[y * (W * 3 + 1)] = 0;
    for (let x = 0; x < W; x++) {
      const k = y * W + x; let c = BG;
      const mix = (c, d, a) => a <= 0 ? c : [c[0] + (d[0] - c[0]) * a, c[1] + (d[1] - c[1]) * a, c[2] + (d[2] - c[2]) * a];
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

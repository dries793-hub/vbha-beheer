// Maakt api/_lib/kr_segmenten.js uit public/kaart.html: de straten, hun stukken (van kruispunt tot kruispunt, zelfde ids als op de kaart)
// en de grenzen van het verdeelgebied. De server gebruikt dit om officiële adressen aan een stuk van hun eigen straat toe te wijzen.
// Opnieuw maken (na een wijziging aan de kaart): node tools/kr_segmenten.mjs
import { createRequire } from "node:module"; const { chromium } = createRequire(import.meta.url)("playwright");
import fs from "node:fs";
const b = await chromium.launch(); const p = await b.newPage();
await p.route("**/api/**", r => r.fulfill({ status: 200, contentType: "application/json", body: "{}" }));
await p.route(/^https?:\/\/(?!localhost)/, r => r.abort());
await p.goto("file://" + new URL("../public/kaart.html", import.meta.url).pathname);
await p.waitForTimeout(800);
const o = await p.evaluate(() => {
  const enc = pts => { let s = "", la = 0, lo = 0; const e = v => { v = v < 0 ? ~(v << 1) : v << 1; let r = ""; while (v >= 0x20) { r += String.fromCharCode((0x20 | (v & 0x1f)) + 63); v >>= 5 } return r + String.fromCharCode(v + 63) };
    for (const [a, c] of pts) { const A = Math.round(a * 1e5), C = Math.round(c * 1e5); s += e(A - la) + e(C - lo); la = A; lo = C } return s };
  const straten = KR_ALLE.map(s => ({ id: s.id, n: s.n, w: s.w, v: KR_VERBORGEN.includes(s.n) ? 1 : 0 }));
  const segs = [...KR_DELEN.values()].flat().map(d => ({ id: d.id, sid: d.sid, g: d.g.map(enc) }));
  const gr = document.getElementById("krGrens").textContent.trim().split("\n").map(l => ({ naam: l.slice(0, l.indexOf(" ")), ringen: l.slice(l.indexOf(" ") + 1).trim().split(" ") }));
  return { straten, segs, grens: gr };
});
await b.close();
const out = new URL("../api/_lib/kr_segmenten.js", import.meta.url).pathname;
fs.writeFileSync(out, "// GEGENEREERD uit public/kaart.html met tools/kr_segmenten.mjs: straten, stukken (Google-polyline) en grenzen van het verdeelgebied.\nexport default " + JSON.stringify(o) + ";\n");
console.log(o.straten.length, "straten", o.segs.length, "stukken", o.grens.length, "grenzen", fs.statSync(out).size, "bytes");

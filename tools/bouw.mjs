// Bouwt de beheer-app: src/beheer/*.js (leesbare bron) -> public/js/*.js (verkleind), met een versienummer per bestand in beheer.html.
//   a1.js … a5.js: de app, in deze volgorde geladen (gewone scripts, gedeelde globale namen).
//   l-<naam>.js:   luie onderdelen, pas geladen als de pagina geopend wordt (window.LUI in beheer.html).
// Gebruik: node tools/bouw.mjs
import fs from "node:fs"; import crypto from "node:crypto"; import { execFileSync } from "node:child_process";
const R = new URL("..", import.meta.url).pathname, SRC = R + "src/beheer/", OUT = R + "public/js/";
const esb = ["/opt/npm-tools/node_modules/.bin/esbuild", "esbuild"].find(p => { try { execFileSync(p, ["--version"]); return true; } catch { return false; } });
if (!esb) throw new Error("esbuild niet gevonden");
const v = t => crypto.createHash("sha1").update(t).digest("hex").slice(0, 10);
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT);
const H = {}; let alles = "";
for (const f of fs.readdirSync(SRC).filter(f => f.endsWith(".js")).sort()) {
  const min = execFileSync(esb, [SRC + f, "--minify", "--target=es2020", "--charset=utf8", "--log-level=warning"], { maxBuffer: 64 << 20 }).toString();
  fs.writeFileSync(OUT + f, min); execFileSync("node", ["--check", OUT + f]); H[f] = v(min); alles += min;
}
let b = fs.readFileSync(R + "public/beheer.html", "utf8");
const delen = Object.keys(H).filter(f => /^a\d+\.js$/.test(f)).sort((x, y) => parseInt(x.slice(1)) - parseInt(y.slice(1)));
const lui = Object.fromEntries(Object.keys(H).filter(f => f.startsWith("l-")).map(f => [f.slice(2, -3), `/js/${f}?v=${H[f]}`]));
const tags = delen.map(f => `<script src="/js/${f}?v=${H[f]}"></script>`).join("\n");
const re = /<script>window\.APP_VERSIE=[^<]*<\/script>\n(?:<script src="\/js\/a\d+\.js\?v=[0-9a-f]+"><\/script>\n?)+/;
if (!re.test(b)) throw new Error("scriptblok in beheer.html niet gevonden");
b = b.replace(re, `<script>window.APP_VERSIE="${v(alles)}";window.LUI=${JSON.stringify(lui)}</script>\n${tags}\n`);
fs.writeFileSync(R + "public/beheer.html", b);
console.log("gebouwd:", delen.length, "delen,", Object.keys(lui).length, "luie onderdelen, versie", v(alles));

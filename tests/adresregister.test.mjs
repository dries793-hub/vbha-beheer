// Validatie van de adreslogica (zonder netwerk): node tests/adresregister.test.mjs
import assert from "node:assert/strict";
import KR from "../api/_lib/kr_segmenten.js";
import { dec, ligging, plaats, binnenGebied, grensAfstand, segmentenVan, autoKoppeling, krTelling } from "../api/_lib/adressen.js";
import { aggregeer, KADER } from "../api/_lib/adreskwaliteit.js";

let n = 0; const t = (naam, f) => { f(); n++; };

// --- grensgevallen en polygoncontroles ---
const ring = dec(KR.grens[0].ringen[0]);
t("geen coördinaten = onbeslist (verdwijnt niet, telt niet als binnen)", () => { assert.deepEqual(ligging(null, null), { binnen: false, ligging: "onbeslist" }); });
t("hoekpunt van de grens = grens", () => { const [la, lo] = ring[0]; assert.equal(ligging(la, lo).ligging, "grens"); assert.ok(grensAfstand(la, lo) < 0.01); });
t("ver buiten het kader = buiten", () => { assert.equal(ligging(51.5, 3.0).ligging, "buiten"); assert.equal(binnenGebied(51.5, 3.0), false); });
t("punt op een stuk van een straat binnen het gebied = binnen", () => { const s = KR.segs.find(x => { const p = dec(x.g[0])[0]; return binnenGebied(p[0], p[1]) && grensAfstand(p[0], p[1]) > 50; });
  const p = dec(s.g[0])[0]; assert.equal(ligging(p[0], p[1]).ligging, "binnen"); });
t("kader omvat alle grenzen", () => { for (const g of KR.grens) for (const r of g.ringen) for (const [la, lo] of dec(r)) assert.ok(la >= KADER.s && la <= KADER.n && lo >= KADER.w && lo <= KADER.e); });

// --- segmenttoewijzing: enkel stukken van de eigen (gekoppelde) straat ---
t("adres van straat A komt nooit op een stuk van straat B", () => {
  const A = KR.straten.find(s => s.id === "slotstraat"), B = KR.straten.find(s => s.id === "abbeelstraat");
  const pB = dec(KR.segs.find(x => x.sid === B.id).g[0])[0]; // punt precies op straat B
  const r = plaats({ lat: pB[0], lng: pB[1] }, [A.id]);
  assert.equal(r.kr_straat, A.id); if (r.segment) assert.ok(segmentenVan(A.id).some(x => x.id === r.segment));
});
t("geen gekoppelde kaartstraat: geen stuk, adres blijft bestaan (binnen/buiten wel bepaald)", () => {
  const p = dec(KR.segs[0].g[0])[0], r = plaats({ lat: p[0], lng: p[1] }, []); assert.equal(r.segment, null); assert.equal(r.kr_straat, null); assert.ok(["binnen", "buiten", "grens"].includes(r.ligging));
});
t("buiten het gebied: wel een straat, nooit een stuk", () => { const s = KR.straten[0]; const r = plaats({ lat: 51.5, lng: 3.0 }, [s.id]); assert.equal(r.segment, null); });
t("straatnaam-koppeling: afkortingen en vaste aanvullingen", () => {
  assert.ok(autoKoppeling("Slotstraat").includes("slotstraat"));
  assert.ok(autoKoppeling("Steenweg op Dendermonde").includes("steenweg-naar-dendermonde"));
});

// --- aggregatie: stuk -> straat -> deelgemeente zonder dubbeltellingen; schattingen nooit in officiële totalen ---
t("straat- en deelgemeentetotalen = som van de stukken", () => {
  const seg = {}, punten = {}; KR.segs.forEach((s, i) => { seg[s.id] = (i % 7); punten[s.id] = (i % 7) + (i % 13 === 0 ? 1 : 0) });
  const som = Object.values(seg).reduce((a, b) => a + b, 0);
  const A = aggregeer({ seg, punten, binnen: som + 5, binnenOpStuk: som, binnenZonderStuk: 5 });
  assert.equal(Object.values(A.deelgemeente).reduce((a, b) => a + b, 0), som);
  assert.equal(Object.values(A.straatOff).reduce((a, b) => a + b, 0), som);
  for (const s of KR.straten.slice(0, 50)) assert.equal(A.straatOff[s.id] || 0, segmentenVan(s.id).reduce((t2, x) => t2 + seg[x.id], 0));
  assert.equal(A.controle.stukkenGelijkAanBinnenOpStuk, true); assert.equal(A.controle.binnenGelijkAanStukPlusZonder, true);
});
t("stukken + niet toegewezen = totaal binnen (controle faalt bij een verschil)", () => {
  const A = aggregeer({ seg: { [KR.segs[0].id]: 3 }, punten: {}, binnen: 10, binnenOpStuk: 3, binnenZonderStuk: 6 }); assert.equal(A.controle.binnenGelijkAanStukPlusZonder, false);
});
t("elke kaartstraat heeft enkel eigen stukken (geen stuk in twee straten)", () => { const z = new Set(); for (const s of KR.segs) { assert.ok(!z.has(s.id)); z.add(s.id) } });

// --- telling zonder databank: terugval op de ingebouwde cijfers, zelfde sleutels ---
const fake = { from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null }) }) }) }) };
const T = await krTelling(fake);
t("terugval-telling heeft alle stukken en straten", () => { for (const s of KR.segs) assert.ok(s.id in T); for (const s of KR.straten) assert.ok(s.id in T); });

console.log("adresregister: " + n + " tests geslaagd");

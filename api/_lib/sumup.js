import { selectAll } from "./sb.js";

/* SumUp REST API (enkel serverzijde; de sleutel staat in de Vercel-omgeving als SUMUP_API_KEY, nooit in de app of de code).
   1) Kaartbetalingen van de kassa nakijken: elke verkoop gaat met foreign-tx-id = id van de kassarij naar de SumUp-app,
      dus we vragen de transactie op met ?foreign_transaction_id=<id> (simple_status SUCCESSFUL = betaald).
   2) Uitbetalingen: GET /v1.0/merchants/{code}/payouts geeft per transactie het uitbetaalde bedrag en de kosten.
      Een storting van SumUp op de bankrekening wordt daarmee opgesplitst in de opbrengst per categorie (bruto)
      en een uitgave "Kosten kaartbetalingen". */
const API = "https://api.sumup.com";
const r2 = n => Math.round(n * 100) / 100;
export const sumupAan = () => /^[\w.-]{10,}$/.test(String(process.env.SUMUP_API_KEY || ""));
let MC = null;
async function vraag(pad) {
  const r = await fetch(API + pad, { headers: { Authorization: "Bearer " + process.env.SUMUP_API_KEY, Accept: "application/json" }, signal: AbortSignal.timeout(12000) });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error("SumUp " + r.status);
  return r.json();
}
async function merchant() {
  if (MC) return MC;
  const env = String(process.env.SUMUP_MERCHANT_CODE || "").trim();
  if (/^[A-Z0-9]{4,20}$/i.test(env)) return (MC = env);
  const me = await vraag("/v0.1/me"); const c = me && me.merchant_profile && me.merchant_profile.merchant_code;
  if (!c) throw new Error("SumUp: geen merchant code");
  return (MC = c);
}
/* transactie van een kassaverkoop: { gevonden, ok, status, code, bedrag } */
export async function sumupTx(foreignId) {
  if (!sumupAan()) return null;
  const mc = await merchant();
  const t = await vraag(`/v2.1/merchants/${encodeURIComponent(mc)}/transactions?foreign_transaction_id=${encodeURIComponent(foreignId)}`);
  if (!t) return { gevonden: false, ok: false };
  const st = String(t.simple_status || t.status || "").toUpperCase();
  return { gevonden: true, ok: st === "SUCCESSFUL" || st === "PAID_OUT", status: st, code: t.transaction_code || null, bedrag: Number(t.amount) || null };
}
const KASSA_CAT = { fuif: "Fuif", kinderfeest: "Kinderfeest", jaarmarkt: "Jaarmarkt" };
const dag = d => new Date(d).toISOString().slice(0, 10);

/* uitbetalingen ophalen (laatste 60 dagen) en de stortingen van SumUp in de boekhouding opsplitsen */
export async function sumupPayouts(sb, { proef = false } = {}) {
  if (!sumupAan()) return { uit: true };
  const mc = await merchant(), nu = Date.now();
  const L = await vraag(`/v1.0/merchants/${encodeURIComponent(mc)}/payouts?start_date=${dag(nu - 60 * 864e5)}&end_date=${dag(nu)}&format=json&limit=1000&order=desc`) || [];
  const items = (Array.isArray(L) ? L : L.items || []).map(x => {
    const ded = /DEDUCTION/i.test(x.type || ""), a = Math.abs(Number(x.amount) || 0), f = Math.abs(Number(x.fee) || 0);
    return { id: String(x.id || ""), type: String(x.type || "PAYOUT"), datum: String(x.date || "").slice(0, 10), bedrag: ded ? -a : a, kost: ded ? 0 : f, ref: String(x.reference || ""), code: String(x.transaction_code || "") };
  }).filter(x => x.datum);
  if (!proef) await sb.from("config").upsert({ id: "sumup_payouts", data: { op: new Date().toISOString(), items: items.slice(0, 2000) } });
  // stortingen van SumUp op de bank: inkomend, nog niet opgesplitst en nog zonder (definitieve) categorie
  const jaar = new Date().getFullYear(), alle = [];
  for (const j of [jaar - 1, jaar]) alle.push(...(await selectAll(sb, "boekingen", q => q.eq("jaar", j))).map(r => ({ id: r.id, ...r.data })));
  const isSu = b => b.rekening !== "Kas" && b.richting !== "uit" && /sumup/i.test((b.partij || "") + " " + (b.mededeling || "")) && !/\*\*/.test((b.partij || "") + " " + (b.mededeling || ""));
  const todo = alle.filter(b => isSu(b) && !b.bulk && !b.bulkVan && b.datum && (!b.categorie || b.status === "controle"));
  const uit = { payouts: items.length, gesplitst: 0, delen: 0, overgeslagen: [], plan: [] };
  if (!todo.length || !items.length) return uit;
  // per uitbetalingsdag groeperen; bedrag van SumUp = netto of bruto (we proberen beide)
  const perDag = new Map(); for (const x of items) (perDag.get(x.datum) || perDag.set(x.datum, []).get(x.datum)).push(x);
  const gebruikt = new Set(alle.filter(b => b.bulk && b.bulk.sumup).map(b => b.bulk.dag));
  // kassaverkopen met SumUp: transactiecode -> categorieën
  const K = (await selectAll(sb, "kassa")).map(r => r.data || {}).filter(d => d.betaalwijze === "sumup" && d.status === "betaald");
  const perCode = new Map(); for (const d of K) for (const c of [d.sumupCode, d.sumupTx]) if (c) perCode.set(String(c), d);
  let TC = {}; try { const { data } = await sb.from("config").select("data").eq("id", "kassa").maybeSingle(); for (const a of Object.values((data && data.data && data.data.activiteiten) || {})) for (const t of a.tegels || []) if (t.categorie) TC[t.id] = t.categorie; } catch (e) {}
  const nr = {}; for (const b of alle) nr[b.jaar] = Math.max(nr[b.jaar] || 0, Number(b.nr) || 0);
  for (const b of todo) {
    const tot = r2(Number(b.bedrag) || 0);
    let hit = null;
    for (const [d, X] of perDag) {
      if (gebruikt.has(d)) continue;
      const verschil = (Date.parse(b.datum) - Date.parse(d)) / 864e5; if (verschil < -1 || verschil > 6) continue;
      const som = r2(X.reduce((s, x) => s + x.bedrag, 0)), kost = r2(X.reduce((s, x) => s + x.kost, 0));
      if (Math.abs(som - tot) < 0.011) hit = { d, X, netto: true };
      else if (Math.abs(r2(som - kost) - tot) < 0.011) hit = { d, X, netto: false };
      if (hit) break;
    }
    if (!hit) { uit.overgeslagen.push({ id: b.id, reden: `geen uitbetaling van SumUp gevonden voor ${tot} op ${b.datum}` }); continue; }
    gebruikt.add(hit.d);
    // bruto per categorie
    const cats = new Map(); let kosten = 0, onbekend = 0;
    for (const x of hit.X) {
      const bruto = hit.netto ? r2(x.bedrag + x.kost) : x.bedrag; kosten = r2(kosten + x.kost);
      const v = x.code && perCode.get(x.code);
      if (!v || x.bedrag < 0) { onbekend = r2(onbekend + bruto); continue; }
      const def = KASSA_CAT[v.activiteit] || "Andere opbrengsten", m = new Map();
      for (const i of v.items || []) { const c = i.categorie || TC[i.id] || def; m.set(c, r2((m.get(c) || 0) + (Number(i.aantal) || 0) * (Number(i.prijs) || 0))); }
      const somI = r2([...m.values()].reduce((s, y) => s + y, 0));
      if (!somI) { cats.set(def, r2((cats.get(def) || 0) + bruto)); continue; }
      let rest = bruto; const E = [...m.entries()];
      E.forEach(([c, y], i) => { const deel = i === E.length - 1 ? rest : r2(bruto * y / somI); rest = r2(rest - deel); cats.set(c, r2((cats.get(c) || 0) + deel)); });
    }
    // onbekende transacties (niet via de kassa van de app): bij de grootste categorie, anders "Andere opbrengsten"
    if (onbekend) { const groot = [...cats.entries()].sort((a, c) => c[1] - a[1])[0]; const c = groot ? groot[0] : (b.categorie || "Andere opbrengsten"); cats.set(c, r2((cats.get(c) || 0) + onbekend)); }
    const [jj, mm, dd] = hit.d.split("-"), dTxt = `${dd}/${mm}`, n = hit.X.length;
    const delen = [...cats.entries()].filter(([, y]) => Math.abs(y) > 0.004).map(([cat, y]) => ({ cat, bedrag: y, richting: "in", med: `SumUp ${dTxt}: ${cat} (kaartbetalingen, bruto)` }));
    if (kosten > 0.004) delen.push({ cat: "Kosten kaartbetalingen", bedrag: kosten, richting: "uit", med: `SumUp ${dTxt}: kosten van ${n} kaartbetaling${n === 1 ? "" : "en"}` });
    const controle = r2(delen.reduce((s, x) => s + (x.richting === "uit" ? -x.bedrag : x.bedrag), 0));
    if (!delen.length || Math.abs(controle - tot) > 0.011) { uit.overgeslagen.push({ id: b.id, reden: `opsplitsing (${controle}) ≠ storting (${tot})` }); continue; }
    if (proef) { uit.plan.push({ id: b.id, dag: hit.d, totaal: tot, delen }); continue; }
    const basis = { ...b }; delete basis.id;
    const [eerste, ...andere] = delen;
    const bulk = { totaal: tot, dag: hit.d, sumup: true, delen: delen.length, mededeling: b.mededeling, op: new Date().toISOString() };
    const { error: e1 } = await sb.from("boekingen").update({ data: { ...basis, bedrag: eerste.bedrag, richting: eerste.richting, categorie: eerste.cat, status: null, regelNaam: "SumUp uitgesplitst", mededeling: eerste.med, bulk } }).eq("id", b.id); if (e1) throw e1;
    let i = 0;
    for (const x of andere) {
      i++; nr[b.jaar] = (nr[b.jaar] || 0) + 1;
      const { bankRef, ...zonderRef } = basis;
      const { error } = await sb.from("boekingen").upsert({ id: `${b.id}-d${i}`, data: { ...zonderRef, nr: nr[b.jaar], bedrag: x.bedrag, richting: x.richting, categorie: x.cat, status: null, regelNaam: "SumUp uitgesplitst", mededeling: x.med, bulkVan: b.id } }); if (error) throw error;
      uit.delen++;
    }
    uit.gesplitst++;
  }
  return uit;
}

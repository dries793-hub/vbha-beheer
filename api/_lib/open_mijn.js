/* ============ Mijn inschrijving (banket, familiedag) ============
   Persoonlijke link in de bevestigingsmail: /mijn?s=<banket|familiedag>&i=<id>&t=<handtekening>
   Zolang de inschrijvingen lopen kan het lid:
     - de inschrijving bekijken en aanpassen (banket: personen, menu's, opmerkingen; familiedag: aantallen, opmerking)
     - het openstaande bedrag (of het verschil na een aanpassing) betalen met Bancontact of overschrijving
     - annuleren
   Betaalde het lid te veel (verlaging of annulatie), dan maakt de server een terugbetaling aan (Financiën › Terugbetalingen,
   melding op het dashboard). Een geannuleerde inschrijving wordt verwijderd en bewaard in config "annulaties".
   GET  /api/openbaar?f=mijn&s&i&t            -> gegevens
   POST {s,i,t, actie:"wijzig"|"betaal"|"betaalstatus"|"annuleer", ...} */
import { admin, sendError, httpErr } from "./sb.js";
import { body, rateLimit, clean, algemeen, configDoc, inschrijving, norm } from "./publiek.js";
import { kloptVul } from "./lidlink.js";
import { epcPayload, qrSvg } from "./epc.js";
import { onlineConfigured } from "./betaalprovider.js";
import { startBetaling, controleerBetaling } from "./betaal.js";
import { fdInfo, fdBereken } from "./open_familiedag.js";
import { registreer, sysMail } from "./sjabloon.js";
import { huisstijl, kaderBlok, tabel, rij, p, esc, eur, lang, mailBanket, mailFamiliedag } from "./bevestiging.js";
import { meldPush } from "./push.js";

const SOORTEN = { banket: { tabel: "banket", naam: "het banket", titel: "Banket", cat: "Banket" }, familiedag: { tabel: "familiedag", naam: "de familiedag", titel: "Familiedag", cat: "Familiedag" } };
const r2 = n => Math.round(n * 100) / 100;
const menu = v => /veg/i.test(String(v || "")) ? "Vegetarisch" : "Vlees en vis";

registreer({ key: "inschrijving-geannuleerd", naam: "Inschrijving geannuleerd (door het lid)", wanneer: "Als een lid zijn inschrijving voor het banket of de familiedag annuleert via de link in de bevestigingsmail.",
  onderwerp: "Je inschrijving voor {wat} is geannuleerd",
  body: p("Dag {voornaam}!") + p("Je inschrijving voor <b>{wat}</b> is geannuleerd. Jammer dat je er niet bij kan zijn!")
    + "{als:terug}" + kaderBlok("Terugbetaling", p("Je had al <b>{terug}</b> betaald. Dat bedrag storten we zo snel mogelijk terug{als:iban} op je rekening{/als:iban}{niet:iban}. Je krijgt nog een aparte mail om je rekeningnummer door te geven{/niet:iban}.", "margin:0"), "#1a7f45", "#f1faf4") + "{/als:terug}"
    + p("Was dit een vergissing? Schrijf je dan gewoon opnieuw in zolang de inschrijvingen lopen, of antwoord op deze mail.", "margin:0 0 16px;font-size:13.5px;color:#686B71"),
  velden: [["voornaam", "Voornaam"], ["wat", "Waarvoor (bv. het banket 2026)"], ["terug", "Terug te betalen bedrag (leeg: geen terugbetaling)"], ["iban", "Voorwaarde: rekeningnummer gekend"]],
  voorbeeld: { voornaam: "Jan", wat: "het banket 2026", terug: "€65,00", iban: "1" } });

/* ---------- hulpfuncties ---------- */
async function laad(sb, s, i, t) {
  const S = SOORTEN[s]; if (!S || !i || !kloptVul("mi", i, s, t)) throw httpErr(404, "Deze link is niet (meer) geldig. Gebruik de link uit je laatste bevestigingsmail.");
  const { data: row } = await sb.from(S.tabel).select("id,data").eq("id", i).maybeSingle();
  if (!row) { // misschien al geannuleerd
    const an = await configDoc(sb, "annulaties"); const x = (an.lijst || []).find(a => a.id === i && a.soort === s);
    if (x) throw httpErr(410, "Deze inschrijving werd geannuleerd" + (x.op ? " op " + new Date(x.op).toLocaleDateString("nl-BE", { day: "numeric", month: "long", year: "numeric" }) : "") + ".");
    throw httpErr(404, "Deze inschrijving werd niet gevonden. Neem contact op met het bestuur.");
  }
  return { S, row };
}
async function ctx(sb, s, d) {
  const A = await algemeen(sb);
  if (s === "banket") {
    const c = await configDoc(sb, "banket"), jaar = Number(d.jaar) || A.jaar, ins = inschrijving(c, jaar + "-12-01");
    return { A, c, jaar, ins, prijs: Number(c.prijs) || 65, datum: c.datum || "", uur: c.uur || "19u00", locatie: c.locatie || "" };
  }
  const I = await fdInfo(sb), c = await configDoc(sb, "fd_" + (Number(d.jaar) || A.jaar));
  return { A, c, I, jaar: Number(d.jaar) || A.jaar, ins: { open: I.open, tot: I.tot, totTekst: I.totTekst }, datum: c.datum || "", uur: c.uur || "", locatie: c.locatie || "", titel: c.titel || "Familiedag " + (Number(d.jaar) || A.jaar) };
}
const tegoedVan = d => Array.isArray(d.tegoed) ? d.tegoed.reduce((t, x) => t + (Number(x.bedrag) || 0), 0) : 0;
function teBetalen(s, d, C) {
  if (s === "banket") return Math.max(0, r2((d.personen === 2 ? 2 : 1) * (d.prijsPP != null && d.prijsPP !== "" ? Number(d.prijsPP) : C.prijs) - tegoedVan(d)));
  return Math.max(0, r2(Number(d.teBetalen) || 0));
}
const toks = s => norm(s).replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(x => x.length > 1);
/* betaald = manueel OK, of online (alle geslaagde betalingen) + overschrijvingen op naam; min wat al teruggestort werd */
async function betaaldVan(sb, s, d, due, jaar) {
  if (d.betaald === "OK") return { al: due, online: 0, manueel: true };
  const geslaagd = [...(Array.isArray(d.betalingen) ? d.betalingen : []), d.betaling].filter(y => y && y.status === "SUCCEEDED");
  const online = r2(geslaagd.reduce((t, y) => t + (Number(y.bedrag) || 0), 0));
  let bank = 0;
  const t = toks(d.naam), w = s === "banket" ? "banket" : "familiedag";
  if (t.length && d.betaald !== "NOK") {
    const { data } = await sb.from("boekingen").select("data").eq("jaar", jaar).limit(5000);
    bank = (data || []).map(r => r.data || {}).filter(b => b.richting !== "uit" && !b.bulkVan && !b.bulk && (b.categorie === SOORTEN[s].cat || norm(b.mededeling).includes(w)) && t.every(x => (norm(b.mededeling) + " " + norm(b.partij)).includes(x))).reduce((a, b) => a + (Number(b.bedrag) || 0), 0);
  }
  const terug = Array.isArray(d.terug) ? d.terug.reduce((a, x) => a + (Number(x.bedrag) || 0), 0) : 0;
  return { al: r2(online + bank - terug), online, bank: r2(bank), terug: r2(terug) };
}
async function voornaamVan(sb, d) {
  if (d.lidId) { const { data: l } = await sb.from("leden").select("data").eq("id", d.lidId).maybeSingle(); if (l && l.data) return { voornaam: l.data.voornaam || "", email: String(l.data.email || d.email || "").trim() }; }
  return { voornaam: String(d.naam || "").split(" ").slice(-1)[0], email: String(d.email || "").trim() };
}
async function stuurMail(sb, m) { if (!m || !m.aan) return; await sb.from("mail_wachtrij").insert({ batch: "mijn-" + Date.now().toString(36), data: { aan: m.aan, aanNaam: m.aanNaam || "", onderwerp: m.onderwerp, html: m.html } }); }

async function stand(sb, s, row, req) {
  const d = row.data || {}, C = await ctx(sb, s, d), due = teBetalen(s, d, C), B = await betaaldVan(sb, s, d, due, C.jaar), open = r2(Math.max(0, due - B.al));
  const pend = d.betaling && d.betaling.status !== "SUCCEEDED" && d.betaling.mijn && Number(d.betaling.bedrag) === open ? d.betaling : null;
  const mededeling = `${d.naam} ${SOORTEN[s].titel} ${C.jaar}`;
  let qr = null; if (open > 0) { try { qr = qrSvg(epcPayload({ naam: C.A.vereniging, iban: C.A.rekeningnummer, bedrag: open, mededeling })); } catch (e) {} }
  const V = await voornaamVan(sb, d);
  const uit = { soort: s, jaar: C.jaar, titel: s === "banket" ? "Banket " + C.jaar : C.titel, datum: C.datum, datumTekst: C.datum ? lang(C.datum) : "", uur: C.uur, locatie: C.locatie,
    naam: d.naam, voornaam: V.voornaam, kanWijzigen: !!C.ins.open, totTekst: C.ins.totTekst, teBetalen: due, al: B.al, open, teveel: r2(Math.max(0, B.al - due)),
    kanOnline: onlineConfigured(), rekeningnummer: C.A.rekeningnummer, begunstigde: C.A.vereniging, mededeling, qr, online: pend ? { status: pend.status, deeplink: pend.deeplink, checkout: pend.checkout, qrcode: pend.qrcode, verlooptOp: pend.verlooptOp } : null,
    opmerking: d.opmerking || "" };
  if (s === "banket") Object.assign(uit, { personen: d.personen === 2 ? 2 : 1, menu1: menu(d.menu1), menu2: d.personen === 2 ? menu(d.menu2) : "", opmerking1: d.opmerking1 ?? d.opmerking ?? "", opmerking2: d.opmerking2 || "", prijsPP: d.prijsPP != null && d.prijsPP !== "" ? Number(d.prijsPP) : C.prijs, tegoed: r2(tegoedVan(d)), status: d.status || null, korting: d.korting || 0 });
  else Object.assign(uit, { prijzen: C.I.prijzen, aantallen: Object.fromEntries((d.lijnen || []).map(l => [l.id, Number(l.aantal) || 0])), lijnen: d.lijnen || [], kortingBedrag: d.kortingBedrag || 0, korting: Number(d.korting) || 0, gasten: !!(d.gasten && Object.keys(d.gasten).length), isLid: !!d.lidId, tegoed: r2(tegoedVan(d)) });
  return uit;
}

/* ---------- handler ---------- */
export default async function mijn(req, res) {
  res.setHeader("Cache-Control", "no-store"); res.setHeader("X-Robots-Tag", "noindex, nofollow");
  try {
    const sb = admin(), b = req.method === "POST" ? body(req) : (req.query || {});
    const s = String(b.s || ""), i = String(b.i || ""), t = String(b.t || "");
    await rateLimit(sb, req, "mijn", 120, 600, httpErr);
    let { S, row } = await laad(sb, s, i, t);
    if (req.method === "GET") return res.status(200).json(await stand(sb, s, row, req));
    if (req.method !== "POST") throw httpErr(405, "Gebruik GET of POST");
    const d = row.data || {}, C = await ctx(sb, s, d);
    const terugLink = `/mijn?s=${s}&i=${encodeURIComponent(i)}&t=${encodeURIComponent(t)}&betaling=terug`;

    if (b.actie === "betaalstatus") {
      if (d.betaling && d.betaling.mijn && d.betaling.status !== "SUCCEEDED") { try { await controleerBetaling(sb, S.tabel, row); } catch (e) { console.error("mijn status", e); } }
      const { data: r2w } = await sb.from(S.tabel).select("id,data").eq("id", i).maybeSingle();
      return res.status(200).json(await stand(sb, s, r2w || row, req));
    }
    if (b.actie === "betaal") { // het openstaande bedrag online betalen
      if (!onlineConfigured()) throw httpErr(501, "Online betalen is niet ingesteld. Schrijf het bedrag gerust over.");
      const due = teBetalen(s, d, C), B = await betaaldVan(sb, s, d, due, C.jaar), open = r2(due - B.al);
      if (!(open > 0)) throw httpErr(400, "Er staat niets meer open voor deze inschrijving.");
      let rij0 = row;
      if (d.betaling && d.betaling.status === "SUCCEEDED") { // vorige geslaagde betaling bewaren, zodat ze blijft meetellen
        const d2 = { ...d, betalingen: [...(Array.isArray(d.betalingen) ? d.betalingen : []), d.betaling] }; delete d2.betaling;
        await sb.from(S.tabel).update({ data: d2 }).eq("id", i); rij0 = { id: i, data: d2 };
      }
      const bt = await startBetaling(sb, req, S.tabel, rij0, { bedrag: open, jaar: C.jaar, terug: terugLink });
      { const { data: r3 } = await sb.from(S.tabel).select("data").eq("id", i).maybeSingle(); if (r3 && r3.data && r3.data.betaling && r3.data.betaling.id === bt.id && !r3.data.betaling.mijn) await sb.from(S.tabel).update({ data: { ...r3.data, betaling: { ...r3.data.betaling, mijn: true } } }).eq("id", i); }
      return res.status(200).json({ status: bt.status, deeplink: bt.deeplink, checkout: bt.checkout, qrcode: bt.qrcode, verlooptOp: bt.verlooptOp, bedrag: open });
    }
    if (b.actie === "iban") { // gekend rekeningnummer tonen (gedeeltelijk) voor het formulier
      const { ibanGekend } = await import("./terugbetaling.js");
      return res.status(200).json({ iban: await ibanGekend(sb, d.lidId, d.naam) });
    }
    if (!C.ins.open) throw httpErr(403, "De inschrijvingen zijn afgesloten: aanpassen of annuleren kan niet meer online. Neem contact op met het bestuur.");

    if (b.actie === "wijzig") {
      const oud = teBetalen(s, d, C), Bo = await betaaldVan(sb, s, d, oud, C.jaar);
      let nieuw = { ...d }, wat = "";
      if (s === "banket") {
        const personen = Number(b.personen) === 2 ? 2 : 1;
        if (personen === 2 && !b.menu2) throw httpErr(400, "Kies het menu voor je partner.");
        nieuw = { ...d, personen, menu1: menu(b.menu1 || d.menu1), menu2: personen === 2 ? menu(b.menu2) : "", opmerking1: clean(b.opmerking1, 300), opmerking2: personen === 2 ? clean(b.opmerking2, 300) : "" };
        nieuw.opmerking = [nieuw.opmerking1 ? (personen === 2 ? "Jij: " : "") + nieuw.opmerking1 : "", personen === 2 && nieuw.opmerking2 ? "Partner: " + nieuw.opmerking2 : ""].filter(Boolean).join(" · ");
        // goudtegoed nooit meer dan de nieuwe prijs
        const vol = r2(personen * (d.prijsPP != null && d.prijsPP !== "" ? Number(d.prijsPP) : C.prijs));
        if (tegoedVan(d) > vol) nieuw.tegoed = [{ ...(d.tegoed[0] || {}), lidId: d.lidId, bedrag: vol }];
        nieuw.teBetalen = r2(vol - tegoedVan(nieuw));
        wat = `${personen === 2 ? "2 personen" : "1 persoon"}`;
      } else {
        const I = C.I, isLid = !!d.lidId, Bn = fdBereken(I, b.aantallen || {}, isLid);
        if (!Bn.personen) throw httpErr(400, "Kies met hoeveel personen je komt. Wil je niet meer komen? Annuleer dan je inschrijving.");
        // korting zoals bij de inschrijving (zelfde percentage), gasten volgen het nieuwe aantal
        const gasten = {}; let gezin = 0;
        for (const l of Bn.lijnen) { const g = Math.max(0, Math.min(l.aantal, Number((d.gasten || {})[l.id]) || 0)); if (g) gasten[l.id] = g; gezin += (l.aantal - g) * l.prijs; }
        const kortingBedrag = d.korting > 0 ? Math.round(gezin * d.korting) / 100 : 0, naKorting = r2(Bn.totaal - kortingBedrag);
        const teg = r2(Math.min(tegoedVan(d), naKorting));
        nieuw = { ...d, lijnen: Bn.lijnen, personen: Bn.personen, opmerking: clean(b.opmerking, 400), teBetalen: r2(naKorting - teg), ...(kortingBedrag > 0 ? { kortingBedrag, volPrijs: Bn.totaal, gasten } : { kortingBedrag: 0 }) };
        if (tegoedVan(d) > 0) nieuw.tegoed = teg > 0 ? [{ lidId: d.lidId, bedrag: teg }] : [];
        wat = `${Bn.personen} ${Bn.personen === 1 ? "persoon" : "personen"}`;
      }
      const due = teBetalen(s, nieuw, C), teveel = r2(Bo.al - due);
      nieuw.gewijzigd = { op: new Date().toISOString(), door: "lid", van: oud, naar: due };
      nieuw.nieuw = true;
      let terug = null;
      if (teveel > 0.004) { // te veel betaald: terugbetaling
        const V = await voornaamVan(sb, d);
        terug = await (await import("./terugbetaling.js")).terugNaInschrijving(sb, { naam: d.naam, email: V.email, lidId: d.lidId, bedrag: teveel, reden: `Aanpassing inschrijving ${SOORTEN[s].naam} ${C.jaar}`, iban: b.iban });
        nieuw.terug = [...(Array.isArray(d.terug) ? d.terug : []), { bedrag: teveel, op: new Date().toISOString(), tb: terug && terug.id }];
      }
      // een lopende (onbetaalde) online betaling voor het oude bedrag vervalt
      if (nieuw.betaling && nieuw.betaling.status !== "SUCCEEDED") delete nieuw.betaling;
      const { error } = await sb.from(S.tabel).update({ data: nieuw }).eq("id", i); if (error) throw error;
      await meldPush(sb, "iedereen", { titel: `Inschrijving ${SOORTEN[s].titel.toLowerCase()} aangepast`, tekst: `${d.naam} · nu ${wat}${teveel > 0.004 ? ` · ${eur(teveel).replace(/&nbsp;/g, " ")} terug te betalen` : ""}`, url: "/#" + s, tag: "mijn-" + i, lidId: d.lidId }).catch(() => {});
      // aangepaste bevestiging
      try { const m = await (s === "banket" ? mailBanket : mailFamiliedag)(sb, { id: i, data: nieuw }); if (m) { m.onderwerp = "Aangepast: " + m.onderwerp; await stuurMail(sb, m); } } catch (e) { console.error("mijn mail", e); }
      row = { id: i, data: nieuw };
      return res.status(200).json({ ok: true, terug: teveel > 0.004 ? { bedrag: teveel, iban: !!(terug && terug.iban) } : null, ...(await stand(sb, s, row, req)) });
    }

    if (b.actie === "annuleer") {
      const due = teBetalen(s, d, C), B = await betaaldVan(sb, s, d, due, C.jaar), V = await voornaamVan(sb, d);
      let terug = null;
      if (B.al > 0.004) terug = await (await import("./terugbetaling.js")).terugNaInschrijving(sb, { naam: d.naam, email: V.email, lidId: d.lidId, bedrag: B.al, reden: `Annulatie ${SOORTEN[s].naam} ${C.jaar}`, iban: b.iban });
      // bewaren in config "annulaties" en de inschrijving verwijderen (tellingen, lijsten en goudtegoed kloppen dan meteen)
      const an = await configDoc(sb, "annulaties");
      const lijst = [{ soort: s, id: i, jaar: C.jaar, naam: d.naam, lidId: d.lidId || null, op: new Date().toISOString(), betaald: B.al, terug: terug ? terug.id : null, reden: clean(b.reden, 300), data: d }, ...(Array.isArray(an.lijst) ? an.lijst : [])].slice(0, 400);
      const { error: e1 } = await sb.from("config").upsert({ id: "annulaties", data: { ...an, lijst } }); if (e1) throw e1;
      const { error: e2 } = await sb.from(S.tabel).delete().eq("id", i); if (e2) throw e2;
      await meldPush(sb, "iedereen", { titel: `Inschrijving ${SOORTEN[s].titel.toLowerCase()} geannuleerd`, tekst: `${d.naam}${B.al > 0.004 ? ` · ${eur(B.al).replace(/&nbsp;/g, " ")} terug te betalen` : ""}`, url: "/#" + s, tag: "mijn-" + i, lidId: d.lidId }).catch(() => {});
      try { if (V.email) { const m = await sysMail(sb, "inschrijving-geannuleerd", { voornaam: esc(V.voornaam), wat: esc(`${SOORTEN[s].naam} ${C.jaar}`), terug: B.al > 0.004 ? eur(B.al) : "", iban: !!(terug && terug.iban) });
        await stuurMail(sb, { aan: V.email, aanNaam: d.naam, onderwerp: m.onderwerp, html: huisstijl(m.html, C.A.vereniging) }); } } catch (e) { console.error("annulatie mail", e); }
      return res.status(200).json({ ok: true, geannuleerd: true, terug: B.al > 0.004 ? { bedrag: B.al, iban: !!(terug && terug.iban) } : null });
    }
    throw httpErr(400, "Onbekende actie");
  } catch (e) { sendError(res, e); }
}

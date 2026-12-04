const HU = { tab: "res", filter: "open", q: "", maand: null },
  HU_DEF = {
    open: !0,
    titel: "Materiaalverhuur",
    intro: "Als lid kan je materiaal van de vriendenkring huren, aan een voordelige ledenprijs.",
    info: "",
    afhaaladres: "Kazerne Brandweer Aalst, Vrijheidstraat 55, 9300 Aalst",
    contact: "",
    meldAan: "",
    korting: !0,
    tegoed: !0,
    voorwaarden: `1. Enkel voor eigen gebruik. Het materiaal wordt gehuurd door het lid zelf, voor eigen gebruik: een privéfeest of een evenement waarop het lid zelf aanwezig is. Het is niet toegelaten het materiaal door te verhuren, uit te lenen of ter beschikking te stellen aan derden (personen, verenigingen of bedrijven), ook niet gratis.
2. Afhalen en terugbrengen. Het materiaal wordt afgehaald en teruggebracht in de kazerne, op het moment dat we samen afspreken. Bij het afhalen controleer je samen met het bestuur of alles volledig en in orde is.
3. Zorgvuldig gebruik. Je gebruikt het materiaal waarvoor het bedoeld is en volgens de richtlijnen. Je past niets aan. Een tent zet je stevig vast en breek je af bij harde wind of storm.
4. Proper en volledig terug. Je brengt alles proper, droog en volledig terug: een tent droog, hoezen gewassen, met alle onderdelen.
5. Schade, verlies of diefstal. Meld schade, verlies of diefstal meteen aan het bestuur. De kosten voor herstelling, reiniging of vervanging zijn voor de huurder en worden eerst verrekend met de waarborg. Zijn de kosten hoger dan de waarborg, dan betaalt de huurder het verschil bij.
6. Verantwoordelijkheid. Tijdens de huurperiode ben je verantwoordelijk voor het materiaal en voor het veilig gebruik ervan. De vriendenkring is niet aansprakelijk voor schade of ongevallen die ontstaan door het gebruik van het gehuurde materiaal.
7. Te laat terugbrengen. Breng je het materiaal later terug dan afgesproken, dan kan een extra huurbeurt aangerekend worden.
8. Niet naleven. Bij misbruik, zoals het doorverhuren van het materiaal, kan de vriendenkring de waarborg (gedeeltelijk) inhouden en het lid uitsluiten van verdere verhuur.`,
    minVooraf: 2,
    betaalDagen: 3,
    autoVrijgeven: !0,
    vrijgevenNa: 2,
  },
  huCfg = () => ({ ...HU_DEF, ...((S.config && S.config.get("huur")) || {}) }),
  huEur = (t) => "€ " + Number(t || 0).toLocaleString("nl-BE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
  huImg = (t) => (t ? "/api/huur?img=" + encodeURIComponent(t) : ""),
  HU_ST = {
    tebetalen: ["warn", "Te betalen"],
    betaald: ["ok", "Bevestigd"],
    uitgeleend: ["info", "Afgehaald"],
    afgerond: ["neutral", "Afgerond"],
    geannuleerd: ["neutral", "Geannuleerd"],
    geblokkeerd: ["neutral", "Eigen gebruik"],
    opgeheven: ["neutral", "Opgeheven"],
  },
  HU_ACT = ["tebetalen", "betaald", "uitgeleend", "geblokkeerd"],
  huRes = () =>
    [...S.huur.values()].sort(
      (t, e) =>
        String(t.van || "").localeCompare(String(e.van || "")) || String(t.aangemeld || "").localeCompare(String(e.aangemeld || "")),
    ),
  huD = (t) => {
    const e = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t || "");
    return e ? new Date(+e[1], +e[2] - 1, +e[3]) : null;
  },
  huKort = (t) => {
    const e = huD(t);
    return e ? e.toLocaleDateString("nl-BE", { weekday: "short", day: "numeric", month: "short" }) : "";
  },
  huPer = (t, e) => (t === e ? huKort(t) : huKort(t) + " – " + huKort(e)),
  huPrijsT = (t) => {
    const e = Math.max(1, Number(t.beurtDagen) || 1);
    return t.prijsModus === "beurt"
      ? huEur(t.prijsBeurt) + " per huurbeurt" + (e > 1 ? ` (max. ${e} d.)` : " (1 dag)")
      : t.prijsModus === "beurtdag"
        ? huEur(t.prijsBeurt) + ` voor ${e === 1 ? "1 dag" : e + " dagen"} + ${huEur(t.prijsDag)}/extra dag`
        : huEur(t.prijsDag) + " per dag";
  },
  huVandaag = () => todayISO(),
  huTeLaat = (t) => t.staat === "tebetalen" && !t.betaald && t.betaalTegen && t.betaalTegen < huVandaag();
VIEWS.huur = () => ({
  title: "Materiaalverhuur",
  sub: "Huurwinkel voor leden",
  actions: `<a class="btn" href="/huur" target="_blank" rel="noopener" title="Openbare huurwinkel">${ic("link")}Huurwinkel<span class="fu-dot ${huCfg().open !== !1 ? "open" : ""}" title="${huCfg().open !== !1 ? "Huurwinkel open" : "Huurwinkel gesloten"}"></span></a>${huMag() ? `${HU.tab === "kal" ? `<button class="btn" data-hu="blok" title="Data afsluiten voor eigen gebruik van de vriendenkring">${ic("kalender")}Blokkeren</button>` : ""}${HU.tab === "art" ? `<button class="btn" data-hu="nieuwItem">${ic("plus")}Artikel</button>` : ""}<button class="btn primary" data-hu="nieuw">${ic("plus")}Nieuwe reservatie</button><button class="btn iconbtn" data-hu="inst" aria-label="Instellingen materiaalverhuur" title="Instellingen">${ic("instellingen")}</button>` : ""}`,
  body() {
    const t = huRes(),
      e = huVandaag(),
      a =
        t.filter((l) => l.staat === "betaald" && l.van <= plusD(e, 2)).length +
        t.filter((l) => l.staat === "uitgeleend" && l.tot < e).length;
    return (
      `<div class="ka-tabs" role="tablist"><button type="button" data-hu="tab" data-v="res" class="${HU.tab === "res" ? "on" : ""}">Reservaties${a ? ` <span class="bt-n" title="Binnenkort af te halen of terug te brengen">${a}</span>` : ""}</button><button type="button" data-hu="tab" data-v="kal" class="${HU.tab === "kal" ? "on" : ""}">Kalender</button><button type="button" data-hu="tab" data-v="art" class="${HU.tab === "art" ? "on" : ""}">Artikelen</button></div>` +
      (HU.tab === "art" ? huArtikelen() : HU.tab === "kal" ? huKalender() : huLijst(t))
    );
  },
});
const plusD = (t, e) => {
  const a = huD(t);
  return (
    a.setDate(a.getDate() + e),
    a.getFullYear() + "-" + String(a.getMonth() + 1).padStart(2, "0") + "-" + String(a.getDate()).padStart(2, "0")
  );
};
function huLijst(t) {
  const e = huVandaag(),
    a = e.slice(0, 4),
    l = t.filter((n) => n.staat === "tebetalen"),
    r = t.filter((n) => n.staat === "betaald"),
    o = t.filter((n) => n.staat === "uitgeleend"),
    c = o.filter((n) => n.tot < e),
    s = t
      .filter((n) => n.betaald && String(n.van || "").startsWith(a) && n.staat !== "geannuleerd")
      .reduce((n, h) => n + (Number(h.teBetalen) || 0) - (Number(h.waarborg) || 0), 0),
    d = norm(HU.q);
  let i = HU.filter === "open" ? t.filter((n) => HU_ACT.includes(n.staat)) : [...t].reverse();
  return (
    d && (i = i.filter((n) => norm([n.nr, n.naam, n.email, n.reden, (n.lijnen || []).map((h) => h.naam).join(" ")].join(" ")).includes(d))),
    `<div class="tiles"><div class="tile hero"><span class="lbl">Af te halen</span><span class="val">${r.length}</span>${r.length ? `<span class="muted small">eerste: ${esc(huKort(r[0].van))}</span>` : ""}</div>
    <div class="tile"><span class="lbl">Uitgeleend</span><span class="val">${o.length}</span>${c.length ? `<span class="muted small" style="color:var(--accent,#c0161f)">${c.length} te laat terug</span>` : ""}</div>
    <div class="tile"><span class="lbl">Nog te betalen</span><span class="val">${l.length}</span></div>
    <div class="tile"><span class="lbl">Huuropbrengst ${a}</span><span class="val">${huEur(s)}</span></div></div>
   <div class="panel"><div class="panel-b uni-zoekrij"><div class="search">${ic("search")}<input data-huq placeholder="Zoek op nummer, naam of artikel" value="${esc(HU.q)}"></div>
     <div class="seg"><button type="button" data-hu="filter" data-v="open" class="${HU.filter === "open" ? "on" : ""}">Lopend</button><button type="button" data-hu="filter" data-v="alle" class="${HU.filter === "alle" ? "on" : ""}">Alle</button></div></div>
   <div class="mlist altijd" role="list">${
     i
       .map((n) => {
         const [h, g] = huPill(n),
           v = (n.lijnen || []).map((b) => (b.aantal > 1 ? b.aantal + "× " : "") + b.naam).join(", ");
         return `<button type="button" class="ml-row" role="listitem" data-hu="toon" data-id="${esc(n.id)}"><span class="ml-m"><span class="ml-n"><b>${esc(n.naam)}</b> <span class="muted small">${esc(n.nr || "")}</span></span><span class="ml-s">${esc(huPer(n.van, n.tot))} · ${esc(v)}${n.staat === "geblokkeerd" && n.reden ? " · " + esc(n.reden) : ""}</span></span><span class="ml-amt">${n.staat === "geblokkeerd" ? "" : huEur(n.teBetalen)}</span><span class="pill ${h}">${g}</span><span class="ml-chev" aria-hidden="true">›</span></button>`;
       })
       .join("") || `<div class="empty">${HU.filter === "open" ? "Geen lopende reservaties." : "Nog geen reservaties."}</div>`
   }</div></div>`
  );
}
const huPill = (t) => {
  const e = huVandaag();
  return huTeLaat(t)
    ? ["danger", "Betaling te laat"]
    : t.staat === "uitgeleend" && t.tot < e
      ? ["danger", "Te laat terug"]
      : t.staat === "betaald" && t.van <= e
        ? ["warn", "Vandaag af te halen"]
        : HU_ST[t.staat] || ["neutral", t.staat];
};
document.addEventListener("input", (t) => {
  if (!t.target.matches("[data-huq]")) return;
  HU.q = t.target.value;
  const e = t.target.selectionStart;
  renderBody();
  const a = $("[data-huq]");
  if (a) {
    a.focus();
    try {
      a.setSelectionRange(e, e);
    } catch {}
  }
});
const HU_BEELD = new Map();
async function huBeeld(t) {
  if (HU_BEELD.has(t)) return HU_BEELD.get(t);
  try {
    const { data: e } = await SB.from("beelden").select("data").eq("id", t).maybeSingle(),
      a = e && e.data && e.data.web ? `data:${e.data.mime || "image/jpeg"};base64,${e.data.web}` : "";
    return (HU_BEELD.set(t, a), a);
  } catch {
    return "";
  }
}
async function huBeeldenVul(t) {
  for (const e of (t || document).querySelectorAll("[data-hubeeld]")) {
    const a = await huBeeld(e.dataset.hubeeld);
    a && (e.tagName === "IMG" ? (e.src = a) : (e.style.backgroundImage = `url('${a}')`));
  }
}
async function huFotoOp(t, e = "huurp-") {
  const a = await new Promise((i, n) => {
      const h = URL.createObjectURL(t),
        g = new Image();
      ((g.onload = () => {
        (i(g), setTimeout(() => URL.revokeObjectURL(h), 1e3));
      }),
        (g.onerror = () => n(new Error(t.name + ": geen geldige afbeelding"))),
        (g.src = h));
    }),
    l = Math.min(1, 1400 / Math.max(a.naturalWidth, a.naturalHeight)),
    r = document.createElement("canvas");
  ((r.width = Math.round(a.naturalWidth * l)), (r.height = Math.round(a.naturalHeight * l)));
  const o = r.getContext("2d");
  ((o.fillStyle = "#fff"), o.fillRect(0, 0, r.width, r.height), o.drawImage(a, 0, 0, r.width, r.height));
  const c = r.toDataURL("image/jpeg", 0.84).split(",")[1],
    s = e + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    { error: d } = await SB.from("beelden").upsert({
      id: s,
      data: { mime: "image/jpeg", web: c, naam: t.name, op: new Date().toISOString() },
    });
  if (d) throw d;
  return (HU_BEELD.set(s, "data:image/jpeg;base64," + c), s);
}
const huBewijsHtml = (t, e) =>
  e
    ? `<div class="hu-bw"><b>${t}</b> <span class="muted small">${esc(new Date(e.op).toLocaleString("nl-BE", { dateStyle: "short", timeStyle: "short" }))}${e.door ? " · " + esc(e.door) : ""}</span>
  ${(e.check || []).length ? `<div class="hu-ck">${e.check.map((a) => `<span class="${a.ok ? "ok" : "nok"}">${a.ok ? "✓" : "✗"} ${esc(a.t)}</span>`).join("")}</div>` : ""}${e.opm ? `<div class="small">${esc(e.opm)}</div>` : ""}
  ${(e.fotos || []).length ? `<div class="hu-fo">${e.fotos.map((a) => `<a href="#" data-hu="foto" data-id="${esc(a)}" class="hu-th" data-hubeeld="${esc(a)}"></a>`).join("")}</div>` : ""}
  ${e.handtekening ? `<div class="small muted">Getekend door ${esc(e.getekendDoor || "het lid")}</div><img class="hu-sig" data-hubeeld="${esc(e.handtekening)}" alt="Handtekening">` : ""}</div>`
    : "";
function huWisMag(t) {
  return ROL !== "admin" || !huMag()
    ? !1
    : t.staat === "geblokkeerd" || t.staat === "opgeheven"
      ? !0
      : !t.betaald && !t.afhaling && !(t.tegoed || []).length && (t.staat === "geannuleerd" || t.staat === "tebetalen");
}
function huWis(t) {
  const e = S.huur.get(t);
  if (!e || !huWisMag(e)) return;
  const a = e.staat === "geblokkeerd" || e.staat === "opgeheven";
  confirmBox(
    `${a ? "Blokkering" : "Reservatie"} <b>${esc(e.nr || "")}</b>${a ? "" : " van <b>" + esc(e.naam) + "</b>"} definitief verwijderen?${e.staat === "geblokkeerd" || e.staat === "tebetalen" ? " De data komen dan weer vrij in de huurwinkel." : ""}`,
    "Verwijderen",
    async () => {
      try {
        (await write("huur", t, null, { del: !0 }), closeModal(), toast(a ? "Blokkering verwijderd." : "Reservatie verwijderd."));
      } catch (l) {
        handleWriteError(l);
      }
    },
  );
}
function huToon(t) {
  const e = S.huur.get(t);
  if (!e) return;
  e.nieuw && canWrite && writeVers("huur", t, { nieuw: !1 }).catch(() => {});
  const [a, l] = huPill(e),
    r = huMag(),
    o = (e.tegoed || []).reduce((n, h) => n + (Number(h.bedrag) || 0), 0),
    c = e.lidId && S.leden.get(e.lidId),
    s = e.staat === "geblokkeerd" || e.staat === "opgeheven",
    d = (n, h, g = "") => `<button class="btn ${g}" data-hu="${n}" data-id="${esc(e.id)}">${h}</button>`;
  (modal(
    `${s ? "Blokkering" : "Reservatie"} ${esc(e.nr || "")}`,
    `<div class="stack" style="gap:14px">
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><span class="pill ${a}">${l}</span>${s ? "" : `<span class="pill ${e.betaald ? "ok" : "warn"}">${e.betaald ? "Betaald" : "Niet betaald"}</span>`}${e.bron === "beheer" && !s ? '<span class="pill neutral">ingegeven door bestuur</span>' : ""}${e.automatisch ? '<span class="pill neutral">automatisch vrijgegeven</span>' : ""}</div>
    <div class="hu-per"><b>${esc(huPer(e.van, e.tot))}</b> <span class="muted">· ${e.dagen === 1 ? "1 dag" : e.dagen + " dagen"}</span></div>
    ${
      s
        ? `<div class="fu-ko">${(e.lijnen || []).map((n) => `<div class="fu-kr"><span>${esc(n.naam)}</span><span class="muted">${n.aantal} ${n.aantal === 1 ? "stuk" : "stuks"}</span><b></b></div>`).join("")}</div>${e.reden ? `<p style="margin:0">${esc(e.reden)}</p>` : ""}`
        : `<div class="fu-ko">${(e.lijnen || []).map((n) => `<div class="fu-kr"><span>${esc(n.naam)}</span><span class="muted">${n.aantal} × ${huEur(n.stuk != null ? n.stuk : n.huur / n.aantal)}</span><b>${huEur(n.huur)}</b></div>`).join("")}
      ${e.kortingBedrag ? `<div class="fu-kr"><span>Korting ${e.lidStatus ? esc(e.lidStatus.toLowerCase()) + " " : ""}(${e.korting}%)</span><span></span><b>− ${huEur(e.kortingBedrag)}</b></div>` : ""}
      ${o ? `<div class="fu-kr"><span>Goudtegoed</span><span></span><b>− ${huEur(o)}</b></div>` : ""}
      ${e.waarborg ? `<div class="fu-kr"><span>Waarborg</span><span class="muted">terug te geven</span><b>${huEur(e.waarborg)}</b></div>` : ""}
      <div class="fu-kr fu-tot"><span><b>Totaal</b>${e.aangepast ? ` <span class="muted small">(aangepast, berekend: ${huEur(e.aangepast.van)})</span>` : ""}</span><span></span><b>${huEur(e.teBetalen)}</b></div></div>
    <dl class="kv"><dt>Lid</dt><dd><b>${esc(e.naam)}</b>${c ? "" : ' <span class="muted small">(niet meer in de ledenlijst)</span>'}</dd>
      <dt>Gsm</dt><dd>${e.gsm ? `<a href="tel:${esc(String(e.gsm).replace(/\s/g, ""))}">${esc(e.gsm)}</a>` : c && c.telefoon ? `<a href="tel:${esc(String(c.telefoon).replace(/\s/g, ""))}">${esc(c.telefoon)}</a>` : "–"}</dd><dt>E-mail</dt><dd>${e.email ? `<a href="mailto:${esc(e.email)}">${esc(e.email)}</a>` : "–"}</dd>
      <dt>Betaling</dt><dd>${e.betaald ? `${{ bancontact: "Bancontact", cash: "Cash", tegoed: "Volledig met tegoed" }[e.betaalwijze] || "Overschrijving"} · ${esc(new Date(e.betaaldOp || e.aangemeld).toLocaleDateString("nl-BE"))}` : e.staat === "tebetalen" ? `Te betalen vóór ${esc(huKort(e.betaalTegen))}${e.betaalwijze ? ` · gekozen: ${e.betaalwijze}` : ""}<div class="muted small">Mededeling: Huur ${esc(e.nr)} ${esc(e.naam)} · wordt automatisch herkend in de transacties</div>` : "–"}</dd>
      ${e.waarborgTerug ? `<dt>Waarborg</dt><dd>${huEur(e.waarborgTerug.bedrag)} terug (${e.waarborgTerug.wijze === "cash" ? "cash" : "overschrijving"})${e.waarborgTerug.ingehouden ? `, ${huEur(e.waarborgTerug.ingehouden)} ingehouden` : ""}${e.waarborgTerug.opm ? `<div class="muted small">${esc(e.waarborgTerug.opm)}</div>` : ""}</dd>` : ""}
      ${e.opmerking ? `<dt>Opmerking lid</dt><dd>${esc(e.opmerking)}</dd>` : ""}${e.reden ? `<dt>Reden</dt><dd>${esc(e.reden)}</dd>` : ""}</dl>`
    }
    ${huBewijsHtml("Afgehaald", e.afhaling)}${huBewijsHtml("Teruggebracht", e.terugname)}
    ${r ? `<div class="fld"><label for="huNot">Interne notitie</label><textarea id="huNot" rows="2" style="min-height:64px" maxlength="1000" placeholder="Enkel zichtbaar voor het bestuur">${esc(e.notitie || "")}</textarea></div>` : e.notitie ? `<p class="muted">${esc(e.notitie)}</p>` : ""}
    <details><summary class="muted small" style="cursor:pointer">Geschiedenis</summary><div class="small" style="margin-top:6px">${
      (e.log || [])
        .slice()
        .reverse()
        .map(
          (n) =>
            `<div>${esc(new Date(n.op).toLocaleString("nl-BE", { dateStyle: "short", timeStyle: "short" }))} · ${esc(n.wat)}${n.door ? ` <span class="muted">(${esc(n.door)})</span>` : ""}</div>`,
        )
        .join("") || "–"
    }</div>
      ${
        e.mail
          ? `<div class="muted small" style="margin-top:6px">Mails: ${Object.entries(e.mail)
              .map(([n, h]) => esc(n) + " " + esc(new Date(h).toLocaleDateString("nl-BE")))
              .join(" · ")}</div>`
          : ""
      }</details>
    <div class="err" id="huErr"></div></div>`,
    r
      ? s
        ? `${huWisMag(e) ? d("wis", "Verwijderen", "ghost danger") : ""}${e.staat === "geblokkeerd" ? d("annuleren", "Blokkering opheffen", "ghost danger") : ""}<span class="grow"></span><button class="btn" data-act="closeModal">Sluiten</button>`
        : `${huWisMag(e) ? d("wis", "Verwijderen", "ghost danger") : ""}${HU_ACT.includes(e.staat) ? d("annuleren", "Reservatie annuleren", "ghost danger") : ""}${e.lidId ? d("link", "Link naar huurwinkel", "ghost") : ""}${e.afhaling ? d("contract", "Huurcontract (pdf)", "ghost") + (e.email ? d("contractmail", "Contract mailen", "ghost") : "") : ""}<span class="grow"></span>
     ${e.staat === "tebetalen" ? d("herinner", "Betaalgegevens opnieuw mailen") + d("betaald", "Betaling ontvangen", "primary") : ""}
     ${e.staat === "betaald" || (e.staat === "tebetalen" && e.bron === "beheer") ? d("uitgeleend", "Afgehaald", e.staat === "betaald" ? "primary" : "") : ""}
     ${e.staat === "uitgeleend" ? d("terug", "Teruggebracht", "primary") : ""}`
      : '<button class="btn" data-act="closeModal">Sluiten</button>',
    { wide: !0 },
  ),
    huBeeldenVul($("#modal")));
  const i = $("#huNot");
  i &&
    i.addEventListener("change", async () => {
      try {
        (await huApi({ actie: "notitie", id: t, notitie: i.value }), toast("Notitie bewaard."));
      } catch (n) {
        toast(n.message, !0);
      }
    });
}
function huBewijsForm(t, e) {
  const a = new Map(huItems().map((r) => [r.id, r])),
    l = [];
  for (const r of t.lijnen || []) {
    const o = a.get(r.id),
      c = (o && Array.isArray(o.checklist) ? o.checklist : []).filter(Boolean);
    if (c.length) for (const s of c) l.push((r.aantal > 1 ? r.aantal + "× " : "") + r.naam + ": " + s);
    else l.push((r.aantal > 1 ? r.aantal + "× " : "") + r.naam);
  }
  return `<div class="full"><span class="lbl">${e === "af" ? "Meegegeven" : "Teruggekregen"} — vink af wat in orde is</span><div class="hu-cl">${l.map((r, o) => `<label><input type="checkbox" data-hucl="${o}" data-t="${esc(r)}"><span>${esc(r)}</span></label>`).join("")}</div></div>
    <div class="full"><span class="lbl">Foto's van de staat</span><div class="hu-fo" id="huFo"></div><label class="btn sm" for="huFF" style="cursor:pointer;margin-top:6px">${ic("upload")}Foto nemen of kiezen</label><input type="file" id="huFF" accept="image/*" capture="environment" multiple hidden><span class="muted small" id="huFS" style="margin-left:8px"></span></div>`;
}
let HU_FOTOS = [];
document.addEventListener("change", async (t) => {
  if (t.target.id !== "huFF") return;
  const e = $("#huFS");
  let a = 0;
  for (const r of [...t.target.files].slice(0, 10)) {
    e && (e.textContent = `Opladen ${++a}…`);
    try {
      HU_FOTOS.push(await huFotoOp(r));
    } catch (o) {
      toast(o.message, !0);
    }
  }
  (e && (e.textContent = ""), (t.target.value = ""));
  const l = $("#huFo");
  l && ((l.innerHTML = HU_FOTOS.map((r) => `<span class="hu-th" data-hubeeld="${esc(r)}"></span>`).join("")), huBeeldenVul(l));
});
const huBewijsLees = () => ({ check: $$("[data-hucl]").map((t) => ({ t: t.dataset.t, ok: t.checked })), fotos: HU_FOTOS.slice() });
function huTekenVlak(t) {
  const e = t.getContext("2d"),
    a = () => t.getBoundingClientRect();
  let l = !1,
    r = !0;
  (() => {
    const s = a(),
      d = devicePixelRatio || 1;
    ((t.width = s.width * d),
      (t.height = s.height * d),
      e.scale(d, d),
      (e.lineWidth = 2.2),
      (e.lineCap = "round"),
      (e.lineJoin = "round"),
      (e.strokeStyle = "#111"));
  })();
  const c = (s) => {
    const d = a();
    return [s.clientX - d.left, s.clientY - d.top];
  };
  return (
    t.addEventListener("pointerdown", (s) => {
      ((l = !0), (r = !1), t.setPointerCapture(s.pointerId));
      const [d, i] = c(s);
      (e.beginPath(), e.moveTo(d, i));
    }),
    t.addEventListener("pointermove", (s) => {
      if (!l) return;
      const [d, i] = c(s);
      (e.lineTo(d, i), e.stroke());
    }),
    ["pointerup", "pointercancel"].forEach((s) =>
      t.addEventListener(s, () => {
        l = !1;
      }),
    ),
    {
      leeg: () => r,
      wis: () => {
        (e.clearRect(0, 0, t.width, t.height), (r = !0));
      },
      blob: () => new Promise((s) => t.toBlob(s, "image/png")),
    }
  );
}
function huContractHtml(t) {
  const e = huCfg(),
    a = (t.tegoed || []).reduce((l, r) => l + (Number(r.bedrag) || 0), 0);
  return `<div class="hu-ct"><h3>Huurcontract ${esc(t.nr)}</h3><p><b>Verhuurder:</b> ${esc((S.config.get("algemeen") || {}).vereniging || "Vriendenkring Brandweer Hoofdpost Aalst")}<br><b>Huurder:</b> ${esc(t.naam)}${t.gsm ? " · " + esc(t.gsm) : ""}${t.email ? " · " + esc(t.email) : ""}<br><b>Periode:</b> ${esc(huPer(t.van, t.tot))} (${t.dagen === 1 ? "1 dag" : t.dagen + " dagen"})</p>
  <table>${(t.lijnen || []).map((l) => `<tr><td>${l.aantal} × ${esc(l.naam)}</td><td>${huEur(l.huur)}</td></tr>`).join("")}${t.kortingBedrag ? `<tr><td>Korting (${t.korting}%)</td><td>− ${huEur(t.kortingBedrag)}</td></tr>` : ""}${a ? `<tr><td>Goudtegoed</td><td>− ${huEur(a)}</td></tr>` : ""}${t.waarborg ? `<tr><td>Waarborg</td><td>${huEur(t.waarborg)}</td></tr>` : ""}<tr><td><b>Totaal ${t.betaald ? "(betaald)" : ""}</b></td><td><b>${huEur(t.teBetalen)}</b></td></tr></table>
  <p><b>Voorwaarden:</b> ${esc(e.voorwaarden || "")}</p><p class="small">Afhaaladres: ${esc(e.afhaaladres || "")}</p></div>`;
}
function huActie(t, e) {
  const a = S.huur.get(e);
  if (!a) return;
  const l = (c, s = !0) =>
      `<label class="un-c" style="display:flex;gap:10px;align-items:center;margin-top:12px"><input type="checkbox" id="huM"${s ? " checked" : ""} style="width:17px;height:17px;accent-color:var(--accent,#c0161f)"><b>${c}</b></label>`,
    r = async (c, s) => {
      const d = $("#huOk");
      d && (d.disabled = !0);
      try {
        const i = await huApi({ ...c, id: e });
        (closeModal(), toast(s + (i.gemaild ? " Het lid kreeg een mail." : "")));
      } catch (i) {
        const n = $("#huE");
        (n ? (n.textContent = i.message) : toast(i.message, !0), d && (d.disabled = !1));
      }
    },
    o = (c, s, d, i) => {
      (modal(
        c,
        `<div class="form">${s}<div class="err full" id="huE"></div></div>`,
        `<button class="btn" data-hu="toon" data-id="${esc(e)}">Terug</button><button class="btn primary" id="huOk">${d}</button>`,
        { wide: !0 },
      ),
        ($("#huOk").onclick = i));
    };
  if (t === "annuleren") {
    if (a.staat === "geblokkeerd") {
      confirmBox("De blokkering opheffen? De data komen dan weer vrij in de huurwinkel.", "Opheffen", () =>
        r({ actie: "annuleren" }, "Blokkering opgeheven."),
      );
      return;
    }
    o(
      "Reservatie annuleren",
      `${fld("huR", "Reden (komt in de mail)", '<textarea id="huR" rows="2" style="min-height:64px" maxlength="600"></textarea>', "full")}${a.betaald ? `<p class="full note warn" style="margin:0">Deze reservatie is al betaald (${huEur(a.teBetalen)}). Vergeet het bedrag niet terug te storten.</p>` : ""}<div class="full">${l("Mail naar het lid")}</div>`,
      "Annuleren",
      () => r({ actie: "annuleren", reden: $("#huR").value, mail: $("#huM").checked }, "Reservatie geannuleerd."),
    );
  } else if (t === "betaald")
    o(
      "Betaling ontvangen",
      `<p class="full muted" style="margin:0">${huEur(a.teBetalen)} · mededeling “Huur ${esc(a.nr)} ${esc(a.naam)}”. Overschrijvingen met deze mededeling worden ook automatisch herkend.</p>${fld("huW", "Betaald met", '<select id="huW"><option value="overschrijving">Overschrijving</option><option value="cash">Cash</option><option value="bancontact">Bancontact</option></select>')}<div class="full">${l("Bevestiging met afhaalinfo naar het lid")}</div>`,
      "Bewaren",
      () => r({ actie: "betaald", wijze: $("#huW").value, mail: $("#huM").checked }, "Betaling aangeduid."),
    );
  else if (t === "uitgeleend") {
    HU_FOTOS = [];
    let c = null;
    (o(
      "Materiaal afgehaald",
      `${huBewijsForm(a, "af")}${fld("huO", "Opmerking", '<textarea id="huO" rows="2" style="min-height:64px" maxlength="800" placeholder="Bv. kleine scheur in zijwand al aanwezig"></textarea>', "full")}
      <div class="full"><span class="lbl">Huurcontract — laat het lid tekenen</span>${huContractHtml(a)}<div class="hu-sigw"><canvas id="huSig"></canvas><button type="button" class="btn sm ghost" id="huSigW">Wissen</button></div>${fld("huSigN", "Getekend door", `<input id="huSigN" value="${esc(a.naam)}" maxlength="100">`, "")}
      <label class="un-c" style="display:flex;gap:10px;align-items:center;margin-top:10px"><input type="checkbox" id="huMC"${a.email ? " checked" : " disabled"} style="width:17px;height:17px;accent-color:var(--accent,#c0161f)"><b>Getekend contract (pdf) mailen naar de huurder${a.email ? "" : " (geen e-mailadres)"}</b></label></div>`,
      "Bewaren",
      async () => {
        const s = $("#huOk");
        if (c.leeg() && !confirm("Het lid heeft nog niet getekend. Toch bewaren zonder handtekening?")) return;
        s.disabled = !0;
        let d = null;
        try {
          c.leeg() || (d = await huSigOp($("#huSig")));
        } catch (i) {
          toast("Handtekening bewaren lukte niet: " + i.message, !0);
        }
        ((s.disabled = !1),
          r(
            {
              actie: "uitgeleend",
              ...huBewijsLees(),
              opm: $("#huO").value,
              handtekening: d,
              getekendDoor: $("#huSigN").value,
              mailContract: $("#huMC").checked,
            },
            "Aangeduid als afgehaald.",
          ));
      },
    ),
      (c = huTekenVlak($("#huSig"))),
      ($("#huSigW").onclick = () => c.wis()));
  } else if (t === "terug") {
    HU_FOTOS = [];
    const c = Number(a.waarborg) || 0;
    o(
      "Materiaal teruggebracht",
      `${huBewijsForm(a, "terug")}${c ? `${fld("huWb", "Waarborg terug (€)", `<input id="huWb" inputmode="decimal" value="${esc(String(c).replace(".", ","))}">`)}${fld("huWw", "Terug via", '<select id="huWw"><option value="overschrijving">Overschrijving</option><option value="cash">Cash</option></select>')}<p class="full muted small" style="margin:0">Waarborg: ${huEur(c)}. Vul minder in als je een deel inhoudt.</p>` : '<p class="full muted" style="margin:0">Geen waarborg voor deze huur.</p>'}
      ${fld("huWo", "Opmerking (bv. schade; komt in de mail als er iets ingehouden wordt)", '<textarea id="huWo" rows="2" style="min-height:64px" maxlength="600"></textarea>', "full")}<div class="full">${l("Bedankmail naar het lid")}</div>`,
      "Bewaren",
      () =>
        r(
          {
            actie: "terug",
            ...huBewijsLees(),
            terug: c ? $("#huWb").value : "",
            wijze: c ? $("#huWw").value : "",
            opm: $("#huWo").value,
            mail: $("#huM").checked,
          },
          "Huur afgerond.",
        ),
    );
  } else
    t === "herinner"
      ? r({ actie: "mail", soort: "tebetalen" }, "Betaalgegevens opnieuw gemaild.")
      : t === "link"
        ? huLink(a.lidId)
        : t === "contract"
          ? huContract(a)
          : t === "contractmail"
            ? confirmBox(`Het huurcontract mailen naar <b>${esc(a.email)}</b>?`, "Mailen", () =>
                r({ actie: "contractMail" }, "Contract gemaild."),
              )
            : t === "foto" &&
              huBeeld(e).then((c) => {
                if (!c) return;
                const s = document.createElement("div");
                ((s.className = "hu-lb"),
                  (s.innerHTML = `<img src="${c}" alt="">`),
                  (s.onclick = () => s.remove()),
                  document.body.append(s));
              });
}
async function huContract(t) {
  const e = window.open("", "_blank");
  try {
    const a = await huApi({ actie: "contract", id: t.id }),
      l = new Blob([Uint8Array.from(atob(a.pdf), (o) => o.charCodeAt(0))], { type: "application/pdf" }),
      r = URL.createObjectURL(l);
    if (e) e.location.href = r;
    else {
      const o = document.createElement("a");
      ((o.href = r), (o.download = a.naam), o.click());
    }
  } catch (a) {
    (e && e.close(), toast(a.message, !0));
  }
}
async function huSigOp(t) {
  const e = Math.min(1, 500 / t.width),
    a = document.createElement("canvas");
  ((a.width = Math.round(t.width * e)), (a.height = Math.round(t.height * e)));
  const l = a.getContext("2d");
  l.drawImage(t, 0, 0, a.width, a.height);
  const r = l.getImageData(0, 0, a.width, a.height).data,
    o = a.width * a.height,
    c = new Uint8Array(o * 3),
    s = new Uint8Array(o);
  for (let g = 0; g < o; g++) ((c[g * 3] = r[g * 4]), (c[g * 3 + 1] = r[g * 4 + 1]), (c[g * 3 + 2] = r[g * 4 + 2]), (s[g] = r[g * 4 + 3]));
  const d = async (g) => {
      const v = new Blob([g]).stream().pipeThrough(new CompressionStream("deflate")),
        b = new Uint8Array(await new Response(v).arrayBuffer());
      let y = "";
      for (let j = 0; j < b.length; j += 8192) y += String.fromCharCode(...b.subarray(j, j + 8192));
      return btoa(y);
    },
    i = "huurp-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    n = a.toDataURL("image/png").split(",")[1],
    { error: h } = await SB.from("beelden").upsert({
      id: i,
      data: {
        mime: "image/png",
        web: n,
        naam: "handtekening.png",
        op: new Date().toISOString(),
        pdf: { w: a.width, h: a.height, data: await d(c), alpha: await d(s) },
      },
    });
  if (h) throw h;
  return (HU_BEELD.set(i, "data:image/png;base64," + n), i);
}
async function huLink(t) {
  const e = S.leden.get(t);
  e &&
    confirmBox(
      `De persoonlijke link naar de huurwinkel mailen naar <b>${esc(naamVol(e))}</b>${e.email ? ` (${esc(e.email)})` : ""}?`,
      "Mailen",
      async () => {
        try {
          const a = await huApi({ actie: "link", lidId: t, mail: !0 });
          toast(a.test ? "Testomgeving: geen mail verstuurd." : a.ok ? "Link gemaild naar " + a.naar + "." : "Mailen lukte niet.", !a.ok);
        } catch (a) {
          toast(a.message, !0);
        }
      },
    );
}
function huKalender() {
  const t = huItems(),
    e = huRes().filter((u) => HU_ACT.includes(u.staat) || u.staat === "afgerond"),
    a = HU.maand || huVandaag().slice(0, 7),
    [l, r] = a.split("-").map(Number),
    o = new Date(l, r, 0).getDate(),
    c = huVandaag(),
    s = (u) => `${a}-${String(u).padStart(2, "0")}`,
    d = new Date(l, r - 1, 1).toLocaleDateString("nl-BE", { month: "long", year: "numeric" }),
    i = (u) => {
      const p = new Date(l, r - 1, u).getDay();
      return p === 0 || p === 6;
    },
    n = Array.from({ length: o }, (u, p) => {
      const k = new Date(l, r - 1, p + 1);
      return `<th class="${i(p + 1) ? "we" : ""}${s(p + 1) === c ? " vd" : ""}"><span>${"zmdwdvz"[k.getDay()]}</span><b>${p + 1}</b></th>`;
    }).join(""),
    h = (u) => {
      const p = String(u.naam || "").trim();
      if (u.staat === "geblokkeerd") return u.reden || "Eigen gebruik";
      const k = p.split(/\s+/);
      return k.length > 1 ? k.slice(1).join(" ") + " " + k[0][0] + "." : p;
    },
    g = (u) => {
      const p = Math.max(1, Number(u.aantal) || 1),
        k = [];
      let w = 1;
      const z = (f) => e.filter((D) => D.van <= f && D.tot >= f && (D.lijnen || []).some((B) => B.id === u.id));
      for (; w <= o; ) {
        const f = z(s(w)),
          D = f
            .map((x) => x.id)
            .sort()
            .join(",");
        let B = w;
        for (
          ;
          B < o &&
          z(s(B + 1))
            .map((x) => x.id)
            .sort()
            .join(",") === D;
        )
          B++;
        if (f.length) {
          const x = f.reduce(
              (m, N) => m + (N.lijnen || []).filter((E) => E.id === u.id).reduce((E, R) => E + (Number(R.aantal) || 0), 0),
              0,
            ),
            V = f.every((m) => m.staat === "geblokkeerd")
              ? "blk"
              : f.every((m) => m.staat === "tebetalen")
                ? "aan"
                : f.some((m) => m.staat === "uitgeleend")
                  ? "uit"
                  : "bez",
            C = f.some((m) => m.van === s(w)),
            I = f.some((m) => m.tot === s(B)),
            H = (p > 1 ? `${x}/${p} · ` : "") + f.map(h).join(", "),
            O = f.map((m) => `${m.naam} · ${huPer(m.van, m.tot)} · ${(HU_ST[m.staat] || [])[1] || m.staat}`).join(`
`);
          k.push(
            `<td colspan="${B - w + 1}" class="hk-r"><button type="button" class="hk-b ${V}${x >= p ? "" : " deel"}${C ? " s" : ""}${I ? " e" : ""}" data-hu="toon" data-id="${esc(f[0].id)}" title="${esc(O)}"><span>${esc(H)}</span></button></td>`,
          );
        } else
          for (let x = w; x <= B; x++)
            k.push(
              `<td class="hk-v${i(x) ? " we" : ""}${s(x) === c ? " vd" : ""}"${huMag() ? ` data-bd="${s(x)}" data-it="${esc(u.id)}" title="Klik of sleep om ${esc(u.naam)} te blokkeren voor eigen gebruik"` : ""}></td>`,
            );
        w = B + 1;
      }
      return `<tr><th class="nm" title="${esc(u.naam)}">${esc(u.naam)}${p > 1 ? ` <span class="muted">×${p}</span>` : ""}</th>${k.join("")}</tr>`;
    },
    v = new Date(l, r - 2, 1),
    b = new Date(l, r, 1),
    y = (u) => u.getFullYear() + "-" + String(u.getMonth() + 1).padStart(2, "0"),
    j = e.filter((u) => u.van <= s(o) && u.tot >= s(1)).sort((u, p) => u.van.localeCompare(p.van)),
    M = j.filter((u) => u.staat !== "geblokkeerd"),
    T = M.filter((u) => u.van >= s(1) && u.van <= s(o)).reduce((u, p) => u + (Number(p.teBetalen) || 0), 0),
    A = M.reduce((u, p) => {
      const k = p.van < s(1) ? s(1) : p.van,
        w = p.tot > s(o) ? s(o) : p.tot;
      return u + Math.round((new Date(w) - new Date(k)) / 864e5) + 1;
    }, 0),
    L = (u, p) => `<div class="hk-st"><b>${u}</b><span>${p}</span></div>`;
  return `<div class="panel"><div class="panel-b hk-top"><div class="hk-nav"><button class="btn sm" data-hu="maand" data-v="${y(v)}" aria-label="Vorige maand">‹</button><b>${esc(d)}</b><button class="btn sm" data-hu="maand" data-v="${y(b)}" aria-label="Volgende maand">›</button>${a !== c.slice(0, 7) ? `<button class="btn sm ghost" data-hu="maand" data-v="${c.slice(0, 7)}">Vandaag</button>` : ""}</div>
    <span class="grow"></span><div class="hk-lg"><span><i class="bez"></i>bevestigd</span><span><i class="uit"></i>afgehaald</span><span><i class="aan"></i>nog te betalen</span><span><i class="blk"></i>eigen gebruik</span></div></div>
    <div class="hk-in"><div class="hk-sts">${L(M.length, M.length === 1 ? "reservatie" : "reservaties")}${L(A, "huurdagen")}${L(huEur(T), "huur (start deze maand)")}${L(j.length - M.length, "blokkering" + (j.length - M.length === 1 ? "" : "en"))}</div>
    ${
      t.length
        ? `<div class="hu-kal"><table style="min-width:${180 + o * 30}px"><colgroup><col style="width:180px">${"<col>".repeat(o)}</colgroup><thead><tr><th class="nm"></th>${n}</tr></thead><tbody>${t.map(g).join("")}</tbody></table></div>
      `
        : '<div class="empty">Voeg eerst een artikel toe.</div>'
    }
    ${
      j.length
        ? `<div class="mlist altijd" style="margin-top:12px">${j
            .map((u) => {
              const [p, k] = huPill(u);
              return `<button type="button" class="ml-row" data-hu="toon" data-id="${esc(u.id)}"><span class="ml-m"><span class="ml-n"><b>${esc(huPer(u.van, u.tot))}</b> · ${esc(u.staat === "geblokkeerd" ? u.reden || "Eigen gebruik" : u.naam)}</span><span class="ml-s">${esc((u.lijnen || []).map((w) => (w.aantal > 1 ? w.aantal + "× " : "") + w.naam).join(", "))}${u.staat !== "geblokkeerd" && u.teBetalen != null ? " · " + huEur(u.teBetalen) : ""}</span></span><span class="pill ${p}">${k}</span><span class="ml-chev" aria-hidden="true">›</span></button>`;
            })
            .join("")}</div>`
        : `<div class="empty" style="margin-top:12px">Geen reservaties of blokkeringen in ${esc(d)}.</div>`
    }</div></div>`;
}
let HUE = null;
function huArtikelen() {
  const t = huItems();
  return `<div class="panel"><div class="mlist altijd" role="list">${t.map((e) => `<div class="sh-artw" role="listitem" data-id="${esc(e.id)}">${huMag() && t.length > 1 ? '<span class="sh-grip" data-hugrip title="Versleep om de volgorde te wijzigen" aria-label="Verslepen"><svg viewBox="0 0 10 16" aria-hidden="true"><circle cx="2.5" cy="3" r="1.4"/><circle cx="7.5" cy="3" r="1.4"/><circle cx="2.5" cy="8" r="1.4"/><circle cx="7.5" cy="8" r="1.4"/><circle cx="2.5" cy="13" r="1.4"/><circle cx="7.5" cy="13" r="1.4"/></svg></span>' : ""}<button type="button" class="ml-row sh-art" data-hu="item" data-id="${esc(e.id)}"><span class="sh-th" style="background-image:url('${huImg(e.hoofd || (e.afbeeldingen || [])[0])}');background-size:contain;background-repeat:no-repeat;background-position:center;background-color:#fff"></span><span class="ml-m"><span class="ml-n"><b>${esc(e.naam)}</b>${e.actief === !1 ? ' <span class="pill neutral">verborgen</span>' : ""}</span><span class="ml-s">${esc(huPrijsT(e))}${Number(e.waarborg) ? " · waarborg " + huEur(e.waarborg) : ""} · ${Math.max(1, Number(e.aantal) || 1)} ${Math.max(1, Number(e.aantal) || 1) === 1 ? "stuk" : "stuks"}</span></span><span class="ml-chev" aria-hidden="true">›</span></button></div>`).join("") || `<div class="empty">Nog geen artikelen. ${huMag() ? "Klik op <b>Artikel</b> om er een toe te voegen (bv. de Easy up tent)." : ""}</div>`}</div></div>`;
}
function huItem(t) {
  const e = t ? S.huur_items.get(t) : null;
  HUE = {
    id: t || "hi" + Date.now().toString(36),
    nieuw: !e,
    naam: e ? e.naam : "",
    beschrijving: (e && e.beschrijving) || "",
    aantal: (e && e.aantal) || 1,
    prijsModus: e ? e.prijsModus || "dag" : "beurt",
    prijsDag: e ? (e.prijsDag ?? "") : "",
    prijsBeurt: e ? (e.prijsBeurt ?? "") : "",
    beurtDagen: e ? e.beurtDagen || 1 : 2,
    maxDagen: e ? (e.maxDagen ?? "") : "",
    checklist: e && Array.isArray(e.checklist) ? e.checklist : [],
    waarborg: e ? (e.waarborg ?? "") : "",
    korting: e ? e.korting !== !1 : !0,
    actief: e ? e.actief !== !1 : !0,
    volgorde: e ? e.volgorde || 0 : huItems().length,
    afbeeldingen: [...((e && e.afbeeldingen) || [])],
    hoofd: (e && e.hoofd) || null,
    weg: [],
  };
  const a = huMag() ? "" : " disabled",
    l = (i, n, h = "") => `<input id="${i}" inputmode="decimal" value="${esc(String(n ?? "").replace(".", ","))}" placeholder="${h}"${a}>`;
  modal(
    HUE.nieuw ? "Nieuw huurartikel" : "Huurartikel bewerken",
    `<form id="fHu" class="form" onsubmit="return false">
    ${fld("hiN", "Naam *", inp("hiN", HUE.naam, 'maxlength="80" placeholder="bv. Easy up tent 3 × 3 m"' + a), "full")}
    ${fld("hiB", "Beschrijving", `<textarea id="hiB" rows="3" style="min-height:88px" maxlength="1500" placeholder="Afmetingen, wat er bij zit, gewicht …"${a}>${esc(HUE.beschrijving)}</textarea>`, "full")}
    ${fld("hiM", "Prijs", `<select id="hiM"${a}><option value="dag"${HUE.prijsModus === "dag" ? " selected" : ""}>Per dag</option><option value="beurt"${HUE.prijsModus === "beurt" ? " selected" : ""}>Per huurbeurt (vast bedrag)</option><option value="beurtdag"${HUE.prijsModus === "beurtdag" ? " selected" : ""}>Per huurbeurt + per extra dag</option></select>`, "full")}
    <div class="fld" id="hiBw">${'<label for="hiPb">Prijs per huurbeurt (€)</label>' + l("hiPb", HUE.prijsBeurt)}</div>
    <div class="fld" id="hiDw"><label for="hiBd" id="hiBdL">Dagen per huurbeurt</label>${l("hiBd", HUE.beurtDagen)}</div>
    <div class="fld" id="hiPw"><label for="hiPd" id="hiPdL">Prijs per dag (€)</label>${l("hiPd", HUE.prijsDag)}</div>
    <div class="fld" id="hiMw"><label for="hiMx">Maximum aantal dagen</label>${l("hiMx", HUE.maxDagen, "leeg = geen maximum")}</div>
    ${fld("hiW", "Waarborg per stuk (€)", l("hiW", HUE.waarborg, "0"))}${fld("hiA", "Aantal stuks", `<input id="hiA" type="number" min="1" max="99" value="${esc(HUE.aantal)}"${a}>`)}
    <div class="full" style="display:flex;gap:22px;flex-wrap:wrap"><label class="spi-sw" for="hiZ"><input type="checkbox" id="hiZ" role="switch"${HUE.actief ? " checked" : ""}${a}><span class="spi-sw-t" aria-hidden="true"></span><b>Zichtbaar in de huurwinkel</b></label></div>
    ${fld(
      "hiC",
      "Checklist bij afhalen en terugbrengen (één onderdeel per regel)",
      `<textarea id="hiC" rows="3" style="min-height:88px" maxlength="1500" placeholder="Tent&#10;4 zijwanden&#10;4 haringen en spanbanden&#10;Draagtas"${a}>${esc(
        (HUE.checklist || []).join(`
`),
      )}</textarea>`,
      "full",
    )}
    <p class="full muted small" id="hiVb" style="margin:0"></p>
    <div class="full"><span class="lbl">Foto's</span><p class="muted small" style="margin:2px 0 8px">Tik op ★ om de hoofdfoto te kiezen.</p><div class="sh-imgs" id="hiImgs"></div>
      ${huMag() ? `<label class="btn" for="hiF" style="cursor:pointer;margin-top:8px">${ic("upload")}Foto's toevoegen</label><input type="file" id="hiF" accept="image/*" multiple hidden><span class="muted small" id="hiSt" style="margin-left:8px"></span>` : ""}</div>
    <div class="err full" id="hiErr"></div></form>`,
    `${!HUE.nieuw && huMag() ? '<button class="btn ghost danger" id="hiDel">Verwijderen</button><span class="grow"></span>' : ""}<button class="btn" data-act="closeModal">Annuleren</button>${huMag() ? '<button class="btn primary" id="hiOk">Bewaren</button>' : ""}`,
    { wide: !0 },
  );
  const r = () => {
      const i = $("#hiM").value;
      (($("#hiBw").hidden = i === "dag"),
        ($("#hiDw").hidden = i === "dag"),
        ($("#hiPw").hidden = i === "beurt"),
        ($("#hiMw").hidden = i === "beurt"),
        ($("#hiBdL").textContent = i === "beurt" ? "Maximum aantal dagen per huurbeurt" : "Dagen inbegrepen in de huurbeurt"),
        ($("#hiPdL").textContent = i === "beurtdag" ? "Prijs per extra dag (€)" : "Prijs per dag (€)"),
        c());
    },
    o = (i) => Number(String($("#" + i).value || "").replace(",", ".")) || 0,
    c = () => {
      const i = $("#hiM").value,
        n = Math.max(1, parseInt($("#hiBd").value, 10) || 1),
        h = (g) => (i === "beurt" ? o("hiPb") : i === "beurtdag" ? o("hiPb") + Math.max(0, g - n) * o("hiPd") : o("hiPd") * g);
      $("#hiVb").innerHTML =
        "Voorbeeld (zonder korting): " +
        (i === "beurt"
          ? `1 huurbeurt = <b>${huEur(h(1))}</b>`
          : [1, 2, 3].map((g) => `${g} ${g === 1 ? "dag" : "dagen"} = <b>${huEur(h(g))}</b>`).join(" · ")) +
        (o("hiW") ? ` · waarborg ${huEur(o("hiW"))}` : "");
    };
  ($("#hiM").addEventListener("change", r), $("#fHu").addEventListener("input", c), r(), huImgsTeken());
  const s = $("#hiOk");
  s && (s.onclick = huItemBewaar);
  const d = $("#hiDel");
  d &&
    (d.onclick = () => {
      if ([...S.huur.values()].some((i) => HU_ACT.includes(i.staat) && (i.lijnen || []).some((n) => n.id === HUE.id))) {
        toast("Er zijn nog lopende reservaties voor dit artikel. Verberg het artikel in plaats van het te verwijderen.", !0);
        return;
      }
      confirmBox(`Artikel <b>${esc(HUE.naam)}</b> verwijderen? Bestaande reservaties blijven bewaard.`, "Verwijderen", async () => {
        const i = HUE.afbeeldingen;
        await write("huur_items", HUE.id, null, { del: !0 });
        for (const n of i)
          try {
            await SB.from("beelden").delete().eq("id", n);
          } catch {}
        toast("Artikel verwijderd.");
      });
    });
}
function huImgsTeken() {
  const t = $("#hiImgs");
  if (!t) return;
  const e = HUE.afbeeldingen,
    a = HUE.hoofd && e.includes(HUE.hoofd) ? HUE.hoofd : e[0];
  t.innerHTML =
    e
      .map(
        (l) =>
          `<div class="sh-im${l === a ? " hoofd" : ""}" style="background-image:url('${huImg(l)}')">${huMag() ? `<button type="button" class="st" data-huim="hoofd" data-v="${esc(l)}" aria-label="Hoofdfoto">${l === a ? "★" : "☆"}</button><button type="button" class="x" data-huim="weg" data-v="${esc(l)}" aria-label="Foto verwijderen">×</button>` : ""}${l === a ? '<span class="hb">Hoofd</span>' : ""}</div>`,
      )
      .join("") || `<div class="muted small">Nog geen foto's.</div>`;
}
(document.addEventListener("click", (t) => {
  const e = t.target.closest("[data-huim]");
  if (!e || !HUE) return;
  t.preventDefault();
  const a = e.dataset.v;
  (e.dataset.huim === "hoofd"
    ? (HUE.hoofd = a)
    : ((HUE.afbeeldingen = HUE.afbeeldingen.filter((l) => l !== a)),
      HUE.weg.push(a),
      HUE.hoofd === a && (HUE.hoofd = HUE.afbeeldingen[0] || null)),
    huImgsTeken());
}),
  document.addEventListener("change", async (t) => {
    if (t.target.id !== "hiF" || !HUE) return;
    const e = [...t.target.files].slice(0, 12),
      a = $("#hiSt");
    let l = 0;
    for (const r of e) {
      a && (a.textContent = `Opladen ${++l} van ${e.length}…`);
      try {
        const o = await new Promise((g, v) => {
            const b = URL.createObjectURL(r),
              y = new Image();
            ((y.onload = () => {
              (g(y), setTimeout(() => URL.revokeObjectURL(b), 1e3));
            }),
              (y.onerror = () => v(new Error(r.name + ": geen geldige afbeelding"))),
              (y.src = b));
          }),
          c = Math.min(1, 1400 / Math.max(o.naturalWidth, o.naturalHeight)),
          s = document.createElement("canvas");
        ((s.width = Math.round(o.naturalWidth * c)), (s.height = Math.round(o.naturalHeight * c)));
        const d = s.getContext("2d");
        ((d.fillStyle = "#fff"), d.fillRect(0, 0, s.width, s.height), d.drawImage(o, 0, 0, s.width, s.height));
        const i = s.toDataURL("image/jpeg", 0.86).split(",")[1],
          n = "huur-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
          { error: h } = await SB.from("beelden").upsert({
            id: n,
            data: { mime: "image/jpeg", web: i, naam: r.name, op: new Date().toISOString() },
          });
        if (h) throw h;
        (HUE.afbeeldingen.push(n), HUE.hoofd || (HUE.hoofd = n), huImgsTeken());
      } catch (o) {
        toast(o.message || "Opladen lukte niet.", !0);
      }
    }
    (a && (a.textContent = ""), (t.target.value = ""));
  }));
async function huItemBewaar() {
  const t = $("#hiErr"),
    e = (c) => {
      const s = String($("#" + c).value || "")
        .trim()
        .replace(",", ".");
      return s === "" ? "" : Math.round(Number(s) * 100) / 100;
    },
    a = $("#hiM").value,
    l = $("#hiN").value.trim();
  if (!l) {
    t.textContent = "Vul een naam in.";
    return;
  }
  const r = {
    naam: l,
    beschrijving: $("#hiB").value.trim(),
    prijsModus: a,
    prijsDag: e("hiPd") || 0,
    prijsBeurt: e("hiPb") || 0,
    beurtDagen: Math.max(1, parseInt($("#hiBd").value, 10) || 1),
    maxDagen: a === "beurt" ? null : parseInt($("#hiMx").value, 10) || null,
    waarborg: e("hiW") || 0,
    aantal: Math.max(1, parseInt($("#hiA").value, 10) || 1),
    actief: $("#hiZ").checked,
    checklist: $("#hiC")
      .value.split(
        `
`,
      )
      .map((c) => c.trim())
      .filter(Boolean)
      .slice(0, 40),
    volgorde: HUE.volgorde,
    afbeeldingen: HUE.afbeeldingen,
    hoofd: HUE.hoofd && HUE.afbeeldingen.includes(HUE.hoofd) ? HUE.hoofd : HUE.afbeeldingen[0] || null,
  };
  if (a !== "beurt" && !(r.prijsDag > 0)) {
    t.textContent = a === "beurtdag" ? "Vul de prijs per extra dag in." : "Vul de prijs per dag in.";
    return;
  }
  if (a !== "dag" && !(r.prijsBeurt > 0)) {
    t.textContent = "Vul de prijs per huurbeurt in.";
    return;
  }
  const o = HUE.weg;
  (closeModal(), await write("huur_items", HUE.id, r));
  for (const c of o)
    try {
      await SB.from("beelden").delete().eq("id", c);
    } catch {}
  (toast("Artikel bewaard."), (HUE = null));
}
function huInst() {
  const t = huCfg(),
    e = huMag() ? "" : " disabled";
  modal(
    "Instellingen materiaalverhuur",
    `<form id="fHI" class="form" onsubmit="return false">
    <div class="full spi-st"><div class="spi-st-r"><label class="spi-sw" for="hcO"><input type="checkbox" id="hcO" role="switch"${t.open !== !1 ? " checked" : ""}${e}><span class="spi-sw-t" aria-hidden="true"></span><b>Huurwinkel open</b></label></div><p class="muted small" style="margin:4px 0 0">Gesloten: leden kunnen niets nieuws aanvragen, maar wel hun reservaties bekijken en betalen.</p></div>
    ${fld("hcT", "Titel", inp("hcT", t.titel, 'maxlength="80"' + e), "full")}${fld("hcI", "Intro (bovenaan de huurwinkel)", `<textarea id="hcI" rows="2" style="min-height:64px" maxlength="400"${e}>${esc(t.intro)}</textarea>`, "full")}
    ${fld("hcA", "Afhaaladres", inp("hcA", t.afhaaladres, 'maxlength="200"' + e), "full")}
    ${fld("hcF", "Info afhalen en terugbrengen (in de bevestigingsmail)", `<textarea id="hcF" rows="3" style="min-height:88px" maxlength="800" placeholder="leeg = “Je haalt het materiaal af in de kazerne (adres). We nemen contact met je op om een moment af te spreken.”"${e}>${esc(t.info)}</textarea>`, "full")}
    ${fld("hcC", "Contactpersoon (naam en gsm, in de mails)", inp("hcC", t.contact, 'maxlength="160" placeholder="bv. Jan Peeters · 0470 12 34 56"' + e))}${fld("hcM", "Melding nieuwe reservatie naar (e-mail)", inp("hcM", t.meldAan, 'type="email" maxlength="160" placeholder="leeg = enkel een pushmelding"' + e))}
    ${fld("hcOn", "Ondertekenaar huurcontract", inp("hcOn", t.ondertekenaar || "Dries Uyttersprot", 'maxlength="80"' + e))}
    ${fld("hcV", "Huurvoorwaarden (lid moet akkoord gaan)", `<textarea id="hcV" rows="10" style="min-height:240px" maxlength="5000"${e}>${esc(t.voorwaarden)}</textarea>`, "full")}
    ${fld("hcMin", "Ten vroegste huren na … dagen", `<input id="hcMin" type="number" min="0" max="60" value="${esc(t.minVooraf)}"${e}>`)}${fld("hcBd", "Betalen binnen … dagen (overschrijving)", `<input id="hcBd" type="number" min="1" max="60" value="${esc(t.betaalDagen)}"${e}>`)}
    <div class="full" style="display:flex;gap:22px;flex-wrap:wrap"><label class="spi-sw" for="hcK"><input type="checkbox" id="hcK" role="switch"${t.korting !== !1 ? " checked" : ""}${e}><span class="spi-sw-t" aria-hidden="true"></span><b>Korting volgens status (puntensysteem)</b></label>
      <label class="spi-sw" for="hcAv"><input type="checkbox" id="hcAv" role="switch"${t.autoVrijgeven !== !1 ? " checked" : ""}${e}><span class="spi-sw-t" aria-hidden="true"></span><b>Niet betaald: automatisch vrijgeven</b></label>
      <label class="spi-sw" for="hcG"><input type="checkbox" id="hcG" role="switch"${t.tegoed !== !1 ? " checked" : ""}${e}><span class="spi-sw-t" aria-hidden="true"></span><b>Goudtegoed inwisselen (reglement 2027)</b></label></div>
    ${fld("hcVn", "Vrijgeven … dagen na de betaaldatum", `<input id="hcVn" type="number" min="0" max="30" value="${esc(t.vrijgevenNa)}"${e}>`)}
    <p class="full muted small" style="margin:0">De korting is dezelfde als bij de ledenactiviteiten (instellingen puntensysteem ${JAAR}). Ze geldt enkel op de huurprijs, niet op de waarborg.</p>
    <div class="err full" id="hcErr"></div></form>`,
    `<button class="btn" data-act="closeModal">Annuleren</button>${huMag() ? '<button class="btn primary" id="hcOk">Bewaren</button>' : ""}`,
    { wide: !0 },
  );
  const a = $("#hcOk");
  a &&
    (a.onclick = async () => {
      const l = (c) => $("#" + c).value.trim(),
        r = l("hcM");
      if (r && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(r)) {
        $("#hcErr").textContent = "Het e-mailadres voor de melding klopt niet.";
        return;
      }
      const o = {
        ...stripId(S.config.get("huur") || {}),
        open: $("#hcO").checked,
        titel: l("hcT") || HU_DEF.titel,
        intro: l("hcI"),
        afhaaladres: l("hcA"),
        info: l("hcF"),
        contact: l("hcC"),
        meldAan: r,
        voorwaarden: l("hcV"),
        minVooraf: Math.max(0, parseInt(l("hcMin"), 10) || 0),
        betaalDagen: Math.max(1, parseInt(l("hcBd"), 10) || 7),
        korting: $("#hcK").checked,
        tegoed: $("#hcG").checked,
        autoVrijgeven: $("#hcAv").checked,
        ondertekenaar: l("hcOn") || "Dries Uyttersprot",
        vrijgevenNa: Math.max(0, parseInt(l("hcVn"), 10) || 0),
      };
      (closeModal(), await write("config", "huur", o), toast("Instellingen bewaard."));
    });
}
function huNieuw() {
  const t = huItems();
  if (!t.length) {
    toast("Voeg eerst een artikel toe.", !0);
    return;
  }
  let e = null,
    a = null,
    l = 0;
  const r = [...S.leden.values()].filter((i) => i.naam && !i.dubbelVan && !i.overleden && !i.geenLid),
    o = (i) => String(naamVol(i)).trim().replace(/\s+/g, " "),
    c = (i) => {
      const n = norm(i).split(" ").filter(Boolean);
      return n.length
        ? r.filter((h) => {
            const g = norm(o(h));
            return n.every((v) => g.includes(v));
          })
        : [];
    };
  modal(
    "Nieuwe reservatie",
    `<form id="fHN" class="form" onsubmit="return false">
    <div class="fld full"><label for="hnL">Lid</label><input id="hnL" placeholder="Typ een naam" autocomplete="off"><div id="hnS" class="pt-sug"></div></div>
    ${fld("hnV", "Van", '<input id="hnV" type="date">')}${fld("hnT", "Tot en met", '<input id="hnT" type="date">')}
    <div class="fld full"><span class="lbl">Artikels</span><div class="fdn-pr">${t.map((i) => `<label class="fdn-r"><span><b>${esc(i.naam)}</b><small>${esc(huPrijsT(i))}</small></span><input type="number" min="0" max="${Math.max(1, Number(i.aantal) || 1)}" value="0" data-hn="${esc(i.id)}"></label>`).join("")}</div></div>
    <div class="full" id="hnP"></div>
    ${fld("hnB", "Te betalen (€)", '<input id="hnB" inputmode="decimal" placeholder="berekend">')}
    ${fld("hnO", "Opmerking", '<textarea id="hnO" rows="2" style="min-height:64px" maxlength="600"></textarea>', "full")}
    <div class="full" style="display:flex;gap:22px;flex-wrap:wrap"><label class="un-c" style="display:flex;gap:10px;align-items:center"><input type="checkbox" id="hnK" style="width:17px;height:17px;accent-color:var(--accent,#c0161f)"><b>Al betaald (cash of overschrijving)</b></label><label class="un-c" style="display:flex;gap:10px;align-items:center"><input type="checkbox" id="hnM" style="width:17px;height:17px;accent-color:var(--accent,#c0161f)"><b>Mail naar het lid (bevestiging of betaalgegevens)</b></label></div>
    <div class="err full" id="hnE"></div></form>`,
    '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="hnOk">Reservatie maken</button>',
    { wide: !0 },
  );
  const s = () => {
      const i = {};
      return (
        $$("[data-hn]").forEach((n) => {
          const h = parseInt(n.value, 10) || 0;
          h > 0 && (i[n.dataset.hn] = h);
        }),
        i
      );
    },
    d = async () => {
      const i = ++l,
        n = $("#hnV").value,
        h = $("#hnT").value || n,
        g = s(),
        v = $("#hnP");
      if (((a = null), !e || !n || !Object.keys(g).length)) {
        v.innerHTML = "";
        return;
      }
      try {
        const b = await huApi({ actie: "prijs", lidId: e.id, van: n, tot: h, items: g });
        if (i !== l) return;
        ((a = b),
          (v.innerHTML = `<div class="note" style="margin:0">${b.dagen === 1 ? "1 dag" : b.dagen + " dagen"} · huur ${huEur(b.huurBruto)}${b.kortingBedrag ? ` − korting ${b.korting}% (${esc(String(b.lidStatus || "").toLowerCase())}) ${huEur(b.kortingBedrag)}` : ""}${b.waarborg ? ` + waarborg ${huEur(b.waarborg)}` : ""} = <b>${huEur(b.teBetalen)}</b></div>`),
          ($("#hnB").placeholder = String(b.teBetalen).replace(".", ",")));
      } catch (b) {
        i === l && (v.innerHTML = `<div class="note warn" style="margin:0">${esc(b.message)}</div>`);
      }
    };
  ($("#fHN").addEventListener("input", (i) => {
    if (i.target.id === "hnL") {
      const n = i.target.value.trim();
      if (e && n === o(e)) return;
      e = null;
      const h = n.length >= 2 ? c(n).slice(0, 8) : [];
      $("#hnS").innerHTML =
        h.map((g) => `<button type="button" class="pt-sug-i" data-hnk="${esc(g.id)}">${esc(o(g))}</button>`).join("") ||
        (n.length >= 2 ? '<div class="muted small" style="padding:6px 2px">Geen lid gevonden.</div>' : "");
      return;
    }
    d();
  }),
    $("#fHN").addEventListener("change", (i) => {
      (i.target.id === "hnV" && !$("#hnT").value && ($("#hnT").value = i.target.value), d());
    }),
    $("#hnS").addEventListener("click", (i) => {
      const n = i.target.closest("[data-hnk]");
      n && ((e = S.leden.get(n.dataset.hnk)), ($("#hnL").value = o(e)), ($("#hnS").innerHTML = ""), d());
    }),
    ($("#hnOk").onclick = async () => {
      const i = $("#hnE");
      if (((i.textContent = ""), !e)) {
        i.textContent = "Kies het lid uit de suggesties.";
        return;
      }
      if (!a) {
        i.textContent = "Kies data en minstens één artikel.";
        return;
      }
      const n = $("#hnOk");
      n.disabled = !0;
      try {
        const h = await huApi({
          actie: "nieuw",
          lidId: e.id,
          van: $("#hnV").value,
          tot: $("#hnT").value || $("#hnV").value,
          items: s(),
          bedrag: $("#hnB").value,
          opmerking: $("#hnO").value,
          betaald: $("#hnK").checked,
          mail: $("#hnM").checked,
        });
        (closeModal(), toast("Reservatie gemaakt." + (h.gemaild ? " Het lid kreeg een mail." : "")));
      } catch (h) {
        ((i.textContent = h.message), (n.disabled = !1));
      }
    }));
}
document.addEventListener("click", (t) => {
  const e = t.target.closest("[data-hu]");
  if (!e) return;
  const a = e.dataset.hu;
  (t.preventDefault(),
    a === "tab"
      ? ((HU.tab = e.dataset.v), render())
      : a === "filter"
        ? ((HU.filter = e.dataset.v), renderBody())
        : a === "maand"
          ? ((HU.maand = e.dataset.v), renderBody())
          : a === "foto"
            ? huActie("foto", e.dataset.id)
            : a === "blok"
              ? huBlok()
              : a === "wis"
                ? huWis(e.dataset.id)
                : a === "toon"
                  ? huToon(e.dataset.id)
                  : a === "item"
                    ? huItem(e.dataset.id)
                    : a === "nieuwItem"
                      ? huItem(null)
                      : a === "inst"
                        ? huInst()
                        : a === "nieuw"
                          ? huNieuw()
                          : huActie(a, e.dataset.id));
});
{
  const t = document.createElement("style");
  ((t.textContent = `.hu-per{font-size:15.5px}.fu-tot{border-top:1px solid var(--line);padding-top:6px;margin-top:2px}
.hu-kal{overflow-x:auto;margin:10px 0 0;-webkit-overflow-scrolling:touch}.hu-kal table{border-collapse:separate;border-spacing:0 4px;font-size:11.5px;table-layout:fixed;width:100%}
.hu-kal th{font-weight:500;color:var(--muted);text-align:center;padding:4px 0 6px;line-height:1.15}.hu-kal th span{display:block;font-size:10.5px;text-transform:uppercase;letter-spacing:.04em}.hu-kal th b{display:block;font-size:13px;font-weight:600;color:var(--ink)}
.hu-kal th.we{background:color-mix(in srgb,var(--sunken,#f1f1f2) 70%,transparent)}.hu-kal th.vd b{background:var(--accent,#c0161f);color:#fff;border-radius:50%;width:24px;height:24px;line-height:24px;margin:2px auto 0}.hu-kal th.vd span{color:var(--accent,#c0161f);font-weight:700}
.hu-kal th.nm{text-align:left;color:var(--ink);font-weight:600;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0 10px 0 4px;position:sticky;left:0;background:var(--surface,#fff);z-index:2}.hu-kal th.nm .muted{font-weight:500}
.hu-kal td{height:34px;padding:0}.hu-kal td.hk-v{background:var(--sunken,#f1f1f2);border-left:1px solid var(--surface,#fff)}.hu-kal td.hk-v.we{background:color-mix(in srgb,var(--sunken,#f1f1f2) 70%,var(--line,#ddd))}
.hu-kal td.hk-v.vd{box-shadow:inset 0 0 0 2px var(--accent,#c0161f)}.hu-kal td.hk-v.hk-sel{background:color-mix(in srgb,#7d838c 55%,var(--sunken,#f1f1f2))!important}.hu-kal td.hk-v[data-bd]{cursor:pointer;user-select:none;-webkit-user-select:none;touch-action:pan-y}.hu-kal td.hk-v[data-bd]:hover{background:color-mix(in srgb,var(--accent,#c0161f) 14%,var(--sunken,#f1f1f2))}
.hu-kal td.hk-r{padding:0 1px}.hk-b{display:flex;align-items:center;width:100%;height:30px;border:0;margin:2px 0;padding:0 8px;font:600 12px/1 inherit;font-family:inherit;color:#fff;cursor:pointer;border-radius:3px;text-align:left;overflow:hidden}
.hk-b span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}.hk-b.s{border-top-left-radius:15px;border-bottom-left-radius:15px;padding-left:12px}.hk-b.e{border-top-right-radius:15px;border-bottom-right-radius:15px}
.hk-b.bez{background:var(--accent,#c0161f)}.hk-b.uit{background:#7a1f24}.hk-b.aan{background:repeating-linear-gradient(135deg,#5d82d6 0 6px,#7c9be0 6px 12px)}.hk-b.blk{background:#7d838c}.hk-b.deel{opacity:.72}
.hk-b:hover{filter:brightness(1.08)}.hk-b:focus-visible{outline:2px solid var(--ink);outline-offset:2px}
.hk-in{padding:0 20px 20px}.hk-in .mlist{margin-left:0;margin-right:0}
.hk-top{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.hk-nav{display:flex;align-items:center;gap:8px}.hk-nav>b{min-width:150px;text-align:center;text-transform:capitalize;font-size:16px}
.hk-lg{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:12.5px;color:var(--muted)}.hk-lg span{display:inline-flex;align-items:center;gap:6px}.hk-lg i{width:18px;height:10px;border-radius:5px;display:inline-block}
.hk-lg i.bez{background:var(--accent,#c0161f)}.hk-lg i.uit{background:#7a1f24}.hk-lg i.aan{background:repeating-linear-gradient(135deg,#5d82d6 0 3px,#7c9be0 3px 6px)}.hk-lg i.blk{background:#7d838c}
.hk-sts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:2px 0 4px}.hk-st{border:1px solid var(--line);border-radius:10px;padding:8px 12px;display:grid;gap:2px}.hk-st b{font-size:18px}.hk-st span{font-size:12px;color:var(--muted)}
@media (max-width:640px){.hk-in{padding:0 12px 14px}.hk-sts{grid-template-columns:repeat(2,minmax(0,1fr))}.hk-nav>b{min-width:120px}}
.hu-bw{border:1px solid var(--line);border-radius:10px;padding:10px 12px;display:grid;gap:6px}.hu-ck{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:13px}.hu-ck .ok{color:var(--good,#18794a)}.hu-ck .nok{color:var(--accent,#c0161f)}
.hu-fo{display:flex;gap:8px;flex-wrap:wrap}.hu-th{width:72px;height:72px;border-radius:8px;background:var(--sunken) center/cover no-repeat;border:1px solid var(--line);display:block}
.hu-sig{max-height:80px;max-width:260px;background:#fff;border:1px solid var(--line);border-radius:8px}
.hu-cl{display:grid;gap:6px;margin-top:4px}.hu-cl label{display:flex;gap:10px;align-items:center;font-size:14px;cursor:pointer}.hu-cl input{width:18px;height:18px;accent-color:var(--accent,#c0161f)}
.hu-ct{border:1px solid var(--line);border-radius:10px;padding:12px 14px;font-size:13.5px;max-height:220px;overflow:auto;background:var(--sunken)}.hu-ct h3{margin:0 0 6px;font-size:15px}.hu-ct table{width:100%;border-collapse:collapse;margin:6px 0}.hu-ct td{padding:3px 0;border-bottom:1px solid var(--line)}.hu-ct td:last-child{text-align:right}
.hu-sigw{position:relative;margin-top:10px}#huSig{width:100%;height:160px;border:1.5px dashed var(--line-strong,#ccc);border-radius:10px;background:#fff;touch-action:none;display:block}.hu-sigw .btn{position:absolute;top:6px;right:6px}
.hu-lb{position:fixed;inset:0;background:rgba(0,0,0,.85);display:grid;place-items:center;z-index:9999;padding:16px;cursor:zoom-out}.hu-lb img{max-width:100%;max-height:100%;border-radius:10px}
.hu-lg{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;color:var(--muted)}.hu-lg i{width:14px;height:14px;border-radius:4px;display:inline-block;background:var(--accent,#c0161f)}.hu-lg i.aan{background:repeating-linear-gradient(135deg,#9db8ee 0 4px,#c9d8f6 4px 8px)}
.seg{display:inline-flex;border:1px solid var(--line);border-radius:10px;overflow:hidden}.seg button{border:0;background:none;padding:8px 14px;font:inherit;font-size:13.5px;cursor:pointer;color:var(--muted)}.seg button.on{background:var(--sunken);color:var(--ink);font-weight:600}`),
    document.head.appendChild(t));
}
document.addEventListener("pointerdown", (t) => {
  const e = t.target.closest("[data-hugrip]");
  if (!e || !huMag()) return;
  const a = e.closest(".sh-artw"),
    l = a && a.parentElement;
  if (!l) return;
  (t.preventDefault(), e.setPointerCapture(t.pointerId), a.classList.add("sh-sleep"));
  const r = $$(".sh-artw", l)
      .map((s) => s.dataset.id)
      .join(),
    o = (s) => {
      const d = s.clientY,
        i = $$(".sh-artw", l).find((n) => n !== a && d < n.getBoundingClientRect().top + n.getBoundingClientRect().height / 2) || null;
      (i ? a.nextElementSibling !== i : l.lastElementChild !== a) && l.insertBefore(a, i);
    },
    c = async () => {
      (e.removeEventListener("pointermove", o),
        e.removeEventListener("pointerup", c),
        e.removeEventListener("pointercancel", c),
        a.classList.remove("sh-sleep"));
      const s = $$(".sh-artw", l).map((d) => d.dataset.id);
      if (s.join() !== r) {
        try {
          for (let d = 0; d < s.length; d++) {
            const i = S.huur_items.get(s[d]);
            if (!i || Number(i.volgorde) === d) continue;
            const { id: n, ...h } = i;
            (S.huur_items.set(n, { ...i, volgorde: d }), await write("huur_items", n, { ...h, volgorde: d }));
          }
          toast("Volgorde bewaard.");
        } catch (d) {
          toast(d.message, !0);
        }
        renderBody();
      }
    };
  (e.addEventListener("pointermove", o), e.addEventListener("pointerup", c), e.addEventListener("pointercancel", c));
});

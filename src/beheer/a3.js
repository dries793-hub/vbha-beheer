((ICON.fuif =
  '<path d="M12 3c1.5 3 4.5 4.5 4.5 8.5a4.5 4.5 0 0 1-9 0C7.5 9 9 8 9.5 6c1 1.2 1.6 2 2.5 2.4C12.3 6.8 12 5 12 3z"/><path d="M10 16.5a2 2 0 0 0 4 0c0-1.5-2-2.5-2-4-.8 1.2-2 2.3-2 4z"/>'),
  (ICON.scan =
    '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><path d="M7 12h10"/>'));
{
  const e = NAV.find((t) => t.id === "administratie");
  if (e && !e.items.some((t) => t[0] === "fuif")) {
    const t = e.items.findIndex((a) => a[0] === "kalenders");
    e.items.splice(t < 0 ? 0 : t + 1, 0, ["fuif", "In Vier en Vlam"]);
  }
}
(ROUTES.some((e) => e[0] === "fuif") || ROUTES.push(["fuif", "In Vier en Vlam"]),
  COLS.includes("tickets") || (COLS.push("tickets"), (S.tickets = new Map())));
const FU_DEF = {
    kassaPrijs: 0,
    naam: "In Vier en Vlam",
    datum: "",
    deuren: "",
    locatie: "",
    prijs: 5,
    open: !0,
    max: 0,
    perBestelling: 10,
    info: "",
    drankAan: !0,
    drank: [20, 50],
    drankKorting: 10,
  },
  fuDrank = (e) => e && e.soort === "drank",
  fuCfg = () => ({ ...FU_DEF, ...((S.config && S.config.get("fuif")) || {}) }),
  fuJaar = () => Number(String(fuCfg().datum || "").slice(0, 4)) || JAAR,
  FU = { q: "", alles: !1 };
function fuTot(e) {
  if (!e.datum) return "";
  const t = String(e.deuren || "").match(/(\d{1,2})\s*[u:h.]\s*(\d{2})?/i);
  return t ? `${e.datum}T${String(Math.min(23, +t[1])).padStart(2, "0")}:${t[2] || "00"}` : `${e.datum}T23:59`;
}
function fuNu() {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Brussels",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  })
    .format(new Date())
    .replace(" ", "T");
}
function fuStatus(e) {
  if (!e.datum) return { k: "dicht", t: "Gesloten: stel eerst de datum in" };
  if (fuNu() >= fuTot(e)) return { k: "dicht", t: "Afgelopen: de fuif is begonnen" };
  if (e.open === !1) return { k: "dicht", t: "Manueel gesloten" };
  const [t, a] = fuTot(e).split("T");
  return { k: "open", t: `Open tot ${fmtDate(t)} ${a.replace(":", "u")}` };
}
const fuEur = (e) => "€ " + Number(e || 0).toLocaleString("nl-BE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
  fuNaam = (e) =>
    e.bron === "genodigde" && e.organisatie
      ? e.organisatie + (e.voornaam || e.naam ? " · " + [e.voornaam, e.naam].filter(Boolean).join(" ") : "")
      : e.bron === "sponsor" && e.bedrijf
        ? e.bedrijf
        : [e.voornaam, e.naam].filter(Boolean).join(" "),
  FU_ST = {
    betaald: ["ok", "Betaald"],
    wacht: ["warn", "Betaling bezig"],
    verlopen: ["neutral", "Niet betaald"],
    geannuleerd: ["neutral", "Geannuleerd"],
    uitgenodigd: ["warn", "Uitgenodigd"],
  };
document.addEventListener("change", async (e) => {
  if (e.target.matches('[data-fu="alles"]')) ((FU.alles = e.target.checked), renderBody());
  else if (e.target.id === "fuSw") {
    const t = S.config.get("fuif") || {},
      a = { ...stripId(t), open: e.target.checked };
    (S.config.set("fuif", { ...a, id: "fuif" }),
      await write("config", "fuif", a),
      toast(e.target.checked ? "Online ticketverkoop staat open." : "Online ticketverkoop is gesloten."),
      renderBody());
  }
});
function fuToon(e) {
  const t = S.tickets.get(e);
  if (!t) return;
  const [a, n] = FU_ST[t.status] || ["neutral", t.status],
    s = canWrite,
    i = [...S.leden.values()].filter((r) => !r.geenLid && !r.dubbelVan).sort((r, l) => naamVol(r).localeCompare(naamVol(l), "nl"));
  modal(
    "Bestelling " + fuNaam(t),
    `<div class="stack" style="gap:14px">
    <dl class="kv"><dt>Status</dt><dd><span class="pill ${a}">${n}</span>${t.betaaldOp ? ` <span class="muted small">${esc(new Date(t.betaaldOp).toLocaleString("nl-BE"))}</span>` : ""}</dd>
      <dt>Tickets</dt><dd>${t.aantal || 0} × ${fuEur(t.prijs)}</dd>${(t.drank || []).map((r) => `<dt>Drankkaart ${fuEur(r.waarde)}</dt><dd>${r.aantal} × ${fuEur(r.prijs)} <span class="muted small">(voorverkoop)</span></dd>`).join("")}<dt>Totaal</dt><dd><b>${fuEur(t.bedrag)}</b>${t.korting ? ` <span class="muted small">· koper bespaarde ${fuEur(t.korting)}</span>` : ""}</dd><dt>E-mail</dt><dd>${esc(t.email)}</dd><dt>Adres</dt><dd>${esc(t.adres)}</dd>${t.telefoon ? `<dt>Telefoon</dt><dd>${esc(t.telefoon)}</dd>` : ""}
      <dt>Besteld</dt><dd>${esc(new Date(t.aangemeld).toLocaleString("nl-BE"))}</dd>${t.mail ? `<dt>Tickets gemaild</dt><dd>${esc(new Date(t.mail.op).toLocaleString("nl-BE"))} naar ${esc(t.mail.aan)}</dd>` : ""}</dl>
    <div class="fld"><label for="fuVia">Verkocht via lid (puntensysteem)</label><select id="fuVia" class="sel"${s ? "" : " disabled"}><option value="">Geen lid</option>${i.map((r) => `<option value="${esc(r.id)}"${t.via && t.via.lidId === r.id ? " selected" : ""}>${esc(naamVol(r))}</option>`).join("")}</select>${t.via && t.via.tekst && !t.via.lidId ? `<span class="help">De koper typte: <b>${esc(t.via.tekst)}</b></span>` : ""}${t.punten ? `<span class="help">${t.punten.aantal} ${t.punten.aantal === 1 ? "kaart" : "kaarten"} geteld bij ${esc((S.leden.get(t.punten.lidId) && naamVol(S.leden.get(t.punten.lidId))) || "")} (${t.punten.jaar}).</span>` : ""}</div>
    ${(t.tickets || []).length ? `<div><span class="lbl">Tickets</span><div class="stack" style="gap:6px;margin-top:6px">${t.tickets.map((r) => `<div style="display:flex;align-items:center;gap:10px;justify-content:space-between;border:1px solid var(--line);border-radius:10px;padding:8px 12px"><span>${fuDrank(r) ? `<span class="pill warn">Drank €${r.waarde}</span>` : '<span class="pill info">Ticket</span>'} <b>${r.nr}</b> · <span style="font-family:ui-monospace,Menlo,monospace">${esc(r.code.replace(/(.{4})(?=.)/g, "$1 "))}</span></span>${r.gescand ? `<span class="small"><span class="pill ok">${fuDrank(r) ? "Afgehaald" : "Binnen"}</span> ${esc(new Date(r.gescand.op).toLocaleTimeString("nl-BE", { hour: "2-digit", minute: "2-digit" }))}${s ? ` <button type="button" class="linkbtn" data-fu="ontscan" data-id="${esc(t.id)}" data-c="${esc(r.code)}">ongedaan</button>` : ""}</span>` : fuDrank(r) ? '<span class="pill neutral">Nog niet afgehaald</span>' : '<span class="pill neutral">Nog niet binnen</span>'}</div>`).join("")}</div></div>` : ""}
    <div class="err" id="fuErr"></div></div>`,
    `${s && (typeof ADM != "function" || ADM()) ? `<button class="btn ghost danger" data-fu="wis" data-id="${esc(t.id)}">Wissen</button>` : ""}${s && (typeof ADM != "function" || ADM()) && t.status !== "geannuleerd" ? `<button class="btn ghost danger" data-fu="annuleer" data-id="${esc(t.id)}">Annuleren</button><span class="grow"></span>` : ""}${t.status === "wacht" && s ? `<button class="btn" data-fu="controle" data-id="${esc(t.id)}">Betaling nakijken</button>` : ""}${t.status === "betaald" ? `<button class="btn" data-fu="pdf" data-id="${esc(t.id)}">${ic("download")}PDF</button>${s ? `<button class="btn" data-fu="mail" data-id="${esc(t.id)}">${ic("mails")}Opnieuw mailen</button>` : ""}` : ""}<button class="btn primary" data-act="closeModal">Sluiten</button>`,
  );
  const o = $("#fuVia");
  o &&
    s &&
    (o.onchange = async () => {
      o.disabled = !0;
      try {
        (await api("/api/mail?f=fuif", { method: "POST", body: JSON.stringify({ actie: "koppel", id: e, lidId: o.value }) }),
          toast(o.value ? "Tickets tellen mee bij " + naamVol(S.leden.get(o.value)) + "." : "Tickets aan geen lid meer gekoppeld."));
      } catch (r) {
        $("#fuErr").textContent = r.message;
      }
      o.disabled = !1;
    });
}
document.addEventListener("click", async (e) => {
  const t = e.target.closest("[data-fu]");
  if (!t || t.tagName === "INPUT") return;
  const a = t.dataset.fu,
    n = t.dataset.id;
  if (a === "toon") (e.preventDefault(), fuToon(n));
  else if (a === "inst") (e.preventDefault(), fuInst());
  else if (a === "scan") (e.preventDefault(), fuScan());
  else if (a === "kassa") (e.preventDefault(), kaOpen("fuif"));
  else if (a === "mail") {
    t.disabled = !0;
    try {
      (await api("/api/mail?f=fuif", { method: "POST", body: JSON.stringify({ actie: "mail", id: n }) }),
        toast("Tickets opnieuw gemaild."));
    } catch (s) {
      toast(s.message, !0);
    }
    t.disabled = !1;
  } else if (a === "controle") {
    t.disabled = !0;
    try {
      const s = await api("/api/mail?f=fuif", { method: "POST", body: JSON.stringify({ actie: "controle", id: n }) });
      toast("Status bij Bancontact: " + (s.status || "onbekend"));
    } catch (s) {
      toast(s.message, !0);
    }
    t.disabled = !1;
  } else if (a === "pdf") {
    t.disabled = !0;
    try {
      const s = await api("/api/mail?f=fuif", { method: "POST", body: JSON.stringify({ actie: "pdf", id: n }) }),
        i = Uint8Array.from(atob(s.pdf), (l) => l.charCodeAt(0)),
        o = URL.createObjectURL(new Blob([i], { type: "application/pdf" })),
        r = document.createElement("a");
      ((r.href = o), (r.download = s.naam), document.body.append(r), r.click(), r.remove(), setTimeout(() => URL.revokeObjectURL(o), 4e3));
    } catch (s) {
      toast(s.message, !0);
    }
    t.disabled = !1;
  } else if (a === "ontscan")
    try {
      (await api("/api/mail?f=fuif", { method: "POST", body: JSON.stringify({ actie: "ontscan", id: n, code: t.dataset.c }) }),
        toast("Scan ongedaan gemaakt."),
        setTimeout(() => fuToon(n), 400));
    } catch (s) {
      toast(s.message, !0);
    }
  else if (a === "wis") {
    const s = S.tickets.get(n);
    if (!s) return;
    const i = s.bron === "kassa";
    confirmBox(
      i
        ? `Deze kassatransactie van <b>${fuEur(s.bedrag)}</b> (${s.betaalwijze === "cash" ? "cash" : "Bancontact"}) definitief wissen? Ze telt dan niet meer mee in de totalen.`
        : `De bestelling van <b>${esc(fuNaam(s))}</b> (${fuEur(s.bedrag)}) definitief wissen? De tickets worden ongeldig${s.punten ? " en de kaarten in het puntensysteem worden teruggeteld" : ""}. Dit kan niet ongedaan gemaakt worden.`,
      "Wissen",
      async () => {
        try {
          (await api("/api/mail?f=fuif", { method: "POST", body: JSON.stringify({ actie: "wis", id: n }) }),
            S.tickets.delete(n),
            toast("Gewist."),
            render(!0));
        } catch (o) {
          toast(o.message, !0);
        }
      },
    );
  } else if (a === "annuleer") {
    const s = S.tickets.get(n);
    if (typeof ADM == "function" && !ADM()) return;
    confirmBox(
      `Gekochte tickets zijn niet annuleerbaar. Enkel een administrator kan dit uitzonderlijk doen.<br><br>Bestelling van <b>${esc(fuNaam(s))}</b> toch annuleren? De tickets worden ongeldig${s.punten ? " en de kaarten in het puntensysteem worden teruggeteld" : ""}.<br><small class="muted">Het geld terugstorten doe je zelf.</small>`,
      "Toch annuleren",
      async () => {
        try {
          (await api("/api/mail?f=fuif", { method: "POST", body: JSON.stringify({ actie: "annuleer", id: n }) }),
            toast("Bestelling geannuleerd."));
        } catch (i) {
          toast(i.message, !0);
        }
      },
    );
  }
});
function fuInst() {
  const e = fuCfg(),
    t = canWrite ? "" : " disabled",
    a = "https://vbha.be/invierenvlam";
  modal(
    "Instellingen " + (e.naam || "fuif"),
    `<form id="fFu" class="form" onsubmit="return false">
    <div class="full spi-st"><div class="spi-st-r"><label class="spi-sw" for="fuOpen"><input type="checkbox" id="fuOpen" role="switch"${e.open !== !1 ? " checked" : ""}${t}><span class="spi-sw-t" aria-hidden="true"></span><b>Online ticketverkoop open</b></label><span class="pill ${fuStatus(e).k === "open" ? "ok" : "neutral"}" style="margin-left:auto">${esc(fuStatus(e).t)}</span></div><small class="muted" style="display:block;margin-top:6px">De verkoop sluit ook vanzelf bij de start van de fuif (datum en uur bij "Deuren open"). Zonder uur: om middernacht na de fuif.</small></div>
    ${fld("fuN", "Naam", inp("fuN", e.naam, t))}${fld("fuD", "Datum", `<input id="fuD" type="date" value="${esc(e.datum)}"${t}>`)}
    ${fld("fuU", "Deuren open", inp("fuU", e.deuren, 'placeholder="bv. 21u00"' + t))}${fld("fuL", "Locatie", inp("fuL", e.locatie, 'placeholder="Zaal, straat nr, gemeente"' + t))}
    ${fld("fuP", "Ticketprijs online (€)", `<input id="fuP" inputmode="decimal" value="${esc(String(e.prijs).replace(".", ","))}"${t}>`)}${fld("fuM", "Maximum aantal tickets", `<input id="fuM" inputmode="numeric" value="${e.max || ""}" placeholder="leeg = onbeperkt"${t}>`)}
    ${fld("fuB", "Max. tickets per bestelling", `<input id="fuB" inputmode="numeric" value="${e.perBestelling || 10}"${t}>`)}
    <div class="full pi-sec" style="margin:4px 0 0"><h4>Drankkaarten in voorverkoop</h4>
      <label class="sp-nat" for="fuDA"><input type="checkbox" id="fuDA"${e.drankAan !== !1 ? " checked" : ""}${t}><span><b>Drankkaarten aanbieden bij het bestellen</b><small>Kopers zien de kassaprijs doorstreept en de voorverkoopprijs met korting.</small></span></label>
      <div class="form" style="margin-top:8px">${fld("fuDW", "Waarde drankkaarten (€)", inp("fuDW", (e.drank || []).join(", "), 'placeholder="bv. 20, 50"' + t))}${fld("fuDK", "Korting in voorverkoop (%)", `<input id="fuDK" inputmode="numeric" value="${e.drankKorting ?? 10}"${t}>`)}</div>
      <p class="pi-note" id="fuDV" style="margin:6px 0 0"></p></div>
    ${fld("fuI", "Extra info in de ticketmail", `<textarea id="fuI" rows="2" placeholder="bv. Gratis vestiaire. Minimumleeftijd 16 jaar."${t}>${esc(e.info || "")}</textarea>`, "full")}
    <div class="err full" id="fuIErr"></div></form>
    <div class="pi-sec"><h4>Afbeelding bovenaan (affiche of banner)</h4><p class="pi-note" style="margin:0 0 8px">Komt bovenaan de bestelpagina en op elk ticket en elke drankkaart in de PDF. JPG of PNG, liefst breed (bv. 1600 × 600).</p>
      <div id="fuKop">${e.header ? `<img src="/api/fuif?header=${esc(e.header)}" alt="" style="display:block;width:100%;max-height:220px;object-fit:cover;border-radius:10px;border:1px solid var(--line)">` : '<div class="muted small">Nog geen afbeelding.</div>'}</div>
      ${canWrite ? `<div class="bar" style="margin:8px 0 0"><label class="btn sm" for="fuKopF" style="cursor:pointer">${ic("upload")}${e.header ? "Andere afbeelding" : "Afbeelding opladen"}</label><input type="file" id="fuKopF" accept="image/jpeg,image/png,image/webp" hidden>${e.header ? '<button type="button" class="btn sm ghost danger" data-fu="kopweg">Verwijderen</button>' : ""}<span class="muted small" id="fuKopSt"></span></div>` : ""}</div>
    <div class="pi-sec ka-qrs"><h4>Ticketpagina en QR-code voor de affiche</h4><p class="pi-note" style="margin:0 0 8px">Wie de QR-code scant, komt op de pagina om tickets te bestellen en met Bancontact te betalen.</p>
    <div class="bar" style="margin:0"><input class="sel" style="flex:1;min-width:0" readonly value="${esc(a)}" onclick="this.select()"><button type="button" class="btn" data-act="kopieerLink" data-v="${esc(a)}">${ic("copy")}Kopiëren</button><a class="btn" href="/invierenvlam" target="_blank" rel="noopener">Openen</a></div>
    <div class="ka-qr"><img alt="QR-code naar de ticketpagina" src="${kaQr(a, 8)}" width="148" height="148"><div class="ka-qr-b"><span class="muted small">Voor de affiche, flyers of Facebook.</span><button type="button" class="btn sm" data-kaqr="kopie" data-v="${esc(a)}">${ic("copy")}QR kopiëren</button><button type="button" class="btn sm" data-kaqr="png" data-v="${esc(a)}" data-n="QR tickets ${esc(e.naam || "fuif")}">${ic("download")}QR downloaden</button></div></div></div>`,
    `<button class="btn" data-act="closeModal">${canWrite ? "Annuleren" : "Sluiten"}</button>${canWrite ? '<button class="btn primary" id="fuOk">Bewaren</button>' : ""}`,
    { wide: !0 },
  );
  const n = () => {
    const i = $("#fuDV");
    if (!i) return;
    const o = Math.min(90, Math.max(0, Number(($("#fuDK").value || "").replace(",", ".")) || 0)),
      r = ($("#fuDW").value || "")
        .split(/[^\d.,]+/)
        .map((l) => Number(l.replace(",", ".")))
        .filter((l) => l > 0);
    i.textContent = r.length
      ? "Voorverkoopprijs: " + r.map((l) => "€" + l + " → " + fuEur(Math.round(l * (100 - o)) / 100)).join(" · ")
      : "";
  };
  (["fuDW", "fuDK"].forEach((i) => {
    const o = $("#" + i);
    o && o.addEventListener("input", n);
  }),
    n());
  const s = $("#fuOk");
  s &&
    (s.onclick = async () => {
      const i = (l) => ($("#" + l).value || "").trim(),
        o = Math.round(Number(i("fuP").replace(",", ".")) * 100) / 100;
      if (!(o > 0)) {
        $("#fuIErr").textContent = "Vul een geldige prijs in.";
        return;
      }
      const r = {
        ...stripId(S.config.get("fuif") || {}),
        open: $("#fuOpen").checked,
        naam: i("fuN") || FU_DEF.naam,
        datum: i("fuD"),
        deuren: i("fuU"),
        locatie: i("fuL"),
        prijs: o,
        drankAan: $("#fuDA").checked,
        drank: [
          ...new Set(
            i("fuDW")
              .split(/[^\d.,]+/)
              .map((l) => Math.round(Number(l.replace(",", ".")) * 100) / 100)
              .filter((l) => l > 0 && l <= 500),
          ),
        ].sort((l, d) => l - d),
        drankKorting: Math.min(90, Math.max(0, Number(i("fuDK").replace(",", ".")) || 0)),
        max: Math.max(0, parseInt(i("fuM"), 10) || 0),
        perBestelling: Math.min(50, Math.max(1, parseInt(i("fuB"), 10) || 10)),
        info: i("fuI"),
      };
      (closeModal(),
        S.config.set("fuif", { ...r, id: "fuif" }),
        await write("config", "fuif", r),
        toast("Instellingen bewaard."),
        render(!0));
    });
}
const FU_JSQR = { src: "/lib/jsQR.js", sri: "sha384-b5Ya4Bq3qCyz39m2ISh+4DxjAIljdeFwK/BsXLuj9gugaNwAcj/ia15fxNZL9Nlx" };
let FUS = null;
function fuLaadJsQR() {
  return window.jsQR
    ? Promise.resolve()
    : new Promise((e, t) => {
        const a = document.createElement("script");
        ((a.src = FU_JSQR.src),
          FU_JSQR.sri && ((a.integrity = FU_JSQR.sri), (a.crossOrigin = "anonymous")),
          (a.onload = e),
          (a.onerror = () => t(new Error("De QR-lezer kon niet geladen worden."))),
          document.head.append(a));
      });
}
async function fuScan() {
  (modal(
    "Tickets scannen",
    `<div class="fu-scan"><div class="fu-cam"><video id="fuV" playsinline muted></video><div class="fu-kader"></div><div class="fu-res" id="fuRes" hidden></div></div>
    <p class="muted small" id="fuStat" style="margin:8px 0 0;text-align:center">Camera starten…</p>
    <form class="fu-man" id="fuMan" onsubmit="return false"><input id="fuCode" placeholder="Of typ de ticketcode" autocomplete="off" autocapitalize="characters"><button class="btn" id="fuCodeOk">Controleren</button></form></div>`,
    '<span class="muted small" id="fuTel"></span><span class="grow"></span><button class="btn primary" data-act="closeModal">Klaar</button>',
    { onClose: fuStop },
  ),
    ($("#fuCodeOk").onclick = () => {
      const e = $("#fuCode").value.trim();
      e && (fuCheck(e), ($("#fuCode").value = ""));
    }),
    (FUS = { bezig: !1, stop: !1, laatst: "", t: 0 }));
  try {
    const e = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: !1 });
    if (!FUS || FUS.stop) {
      e.getTracks().forEach((o) => o.stop());
      return;
    }
    FUS.stream = e;
    const t = $("#fuV");
    ((t.srcObject = e), await t.play());
    let a = null;
    if ("BarcodeDetector" in window)
      try {
        (await BarcodeDetector.getSupportedFormats()).includes("qr_code") && (a = new BarcodeDetector({ formats: ["qr_code"] }));
      } catch {}
    (a || (await fuLaadJsQR()), ($("#fuStat").textContent = "Richt de camera op de QR-code van het ticket."));
    const n = document.createElement("canvas"),
      s = n.getContext("2d", { willReadFrequently: !0 }),
      i = async () => {
        if (!(!FUS || FUS.stop)) {
          if (!FUS.bezig && t.readyState >= 2) {
            let o = "";
            try {
              if (a) {
                const r = await a.detect(t);
                o = (r[0] && r[0].rawValue) || "";
              } else {
                const r = Math.min(720, t.videoWidth),
                  l = Math.round((t.videoHeight * r) / t.videoWidth);
                ((n.width = r), (n.height = l), s.drawImage(t, 0, 0, r, l));
                const d = window.jsQR(s.getImageData(0, 0, r, l).data, r, l, { inversionAttempts: "dontInvert" });
                o = (d && d.data) || "";
              }
            } catch {}
            o && !(o === FUS.laatst && Date.now() - FUS.t < 4e3) && ((FUS.laatst = o), (FUS.t = Date.now()), fuCheck(o));
          }
          FUS.raf = requestAnimationFrame(i);
        }
      };
    i();
  } catch (e) {
    const t = $("#fuStat");
    t &&
      (t.textContent =
        e && e.name === "NotAllowedError"
          ? "Geen toegang tot de camera. Sta de camera toe in je browser, of typ de code hieronder."
          : "De camera kon niet starten" + (e && e.message ? ": " + e.message : "") + ". Typ de code hieronder.");
  }
}
function fuStop() {
  FUS && ((FUS.stop = !0), cancelAnimationFrame(FUS.raf), FUS.stream && FUS.stream.getTracks().forEach((e) => e.stop()), (FUS = null));
}
async function fuCheck(e) {
  if (!FUS) return;
  FUS.bezig = !0;
  const t = $("#fuRes");
  try {
    const a = await api("/api/mail?f=fuif", { method: "POST", body: JSON.stringify({ actie: "scan", code: e }) }),
      n = (s) => new Date(s).toLocaleTimeString("nl-BE", { hour: "2-digit", minute: "2-digit" });
    ((t.className = "fu-res " + (a.ok ? (a.soort === "drank" ? "dk" : "ok") : a.al ? "al" : "nok")),
      (t.innerHTML = a.ok
        ? a.soort === "drank"
          ? `<b>🍺 Drankkaart €${esc(a.waarde)} geven</b><span>${esc(a.naam)}</span><small>Drankkaart ${a.nr} van ${a.van}, betaald in voorverkoop</small>`
          : `<b>✓ Geldig</b><span>${esc(a.naam)}</span><small>Ticket ${a.nr} van ${a.van}</small>`
        : `<b>${a.al ? "⚠ Al gescand" : "✕ Niet geldig"}</b><span>${esc(a.naam || "")}</span><small>${esc(a.reden || "")}${a.al && a.op ? " Om " + n(a.op) + "." : ""}</small>`),
      (t.hidden = !1));
    try {
      navigator.vibrate && navigator.vibrate(a.ok ? 80 : [60, 60, 60]);
    } catch {}
    if (a.ok && a.soort !== "drank") {
      FUS.n = (FUS.n || 0) + 1;
      const s = $("#fuTel");
      s && (s.textContent = `${FUS.n} gescand in deze sessie`);
    }
  } catch (a) {
    ((t.className = "fu-res nok"), (t.innerHTML = `<b>Fout</b><small>${esc(a.message)}</small>`), (t.hidden = !1));
  }
  setTimeout(() => {
    if (!FUS) return;
    FUS.bezig = !1;
    const a = $("#fuRes");
    a && (a.hidden = !0);
  }, 2200);
}
document.addEventListener(
  "click",
  async (e) => {
    const t = e.target.closest('[data-fu="kassacode"],[data-fu="kassauit"]');
    if (!t) return;
    (e.preventDefault(), e.stopPropagation());
    const a = S.config.get("fuif") || {},
      n = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789",
      s = new Uint32Array(6);
    crypto.getRandomValues(s);
    const i = [...s].map((r) => n[r % 32]).join(""),
      o = { ...stripId(a), kassa: t.dataset.fu === "kassauit" ? null : { code: i, sinds: new Date().toISOString(), door: ME_NAME || "" } };
    (S.config.set("fuif", { ...o, id: "fuif" }),
      await write("config", "fuif", o),
      toast(o.kassa ? "Nieuwe kassacode: " + i : "Gastlogin kassa uitgeschakeld."),
      fuInst());
  },
  !0,
);
async function fuKopVerwerk(e) {
  const t = $("#fuKopSt");
  t && (t.textContent = "Verwerken…");
  try {
    const a = await new Promise((m, b) => {
        const w = URL.createObjectURL(e),
          x = new Image();
        ((x.onload = () => {
          (m(x), setTimeout(() => URL.revokeObjectURL(w), 1e3));
        }),
          (x.onerror = () => b(new Error("Deze afbeelding kan niet gelezen worden."))),
          (x.src = w));
      }),
      n = (m, b) => {
        const w = Math.min(1, m / a.naturalWidth, b / a.naturalHeight),
          x = Math.max(1, Math.round(a.naturalWidth * w)),
          h = Math.max(1, Math.round(a.naturalHeight * w)),
          v = document.createElement("canvas");
        ((v.width = x), (v.height = h));
        const f = v.getContext("2d");
        return ((f.fillStyle = "#fff"), f.fillRect(0, 0, x, h), f.drawImage(a, 0, 0, x, h), v);
      },
      s = n(1600, 1600).toDataURL("image/jpeg", 0.85).split(",")[1],
      i = n(900, 600),
      o = i.getContext("2d").getImageData(0, 0, i.width, i.height).data,
      r = new Uint8Array(i.width * i.height * 3);
    for (let m = 0, b = 0; m < o.length; m += 4) ((r[b++] = o[m]), (r[b++] = o[m + 1]), (r[b++] = o[m + 2]));
    const l = new Uint8Array(await new Response(new Blob([r]).stream().pipeThrough(new CompressionStream("deflate"))).arrayBuffer());
    let d = "";
    for (let m = 0; m < l.length; m += 32768) d += String.fromCharCode.apply(null, l.subarray(m, m + 32768));
    const c = {
        mime: "image/jpeg",
        web: s,
        pdf: { w: i.width, h: i.height, data: btoa(d) },
        naam: e.name,
        op: new Date().toISOString(),
        door: ME_NAME || "",
      },
      { error: u } = await SB.from("beelden").upsert({ id: "fuif-header", data: c });
    if (u) throw u;
    const p = S.config.get("fuif") || {},
      g = { ...stripId(p), header: Date.now().toString(36) };
    (S.config.set("fuif", { ...g, id: "fuif" }), await write("config", "fuif", g), toast("Afbeelding opgeladen."), fuInst());
  } catch (a) {
    (t && (t.textContent = ""), toast(a.message || "Opladen lukte niet.", !0));
  }
}
(document.addEventListener("change", (e) => {
  e.target.id === "fuKopF" && e.target.files[0] && fuKopVerwerk(e.target.files[0]);
}),
  document.addEventListener(
    "click",
    (e) => {
      e.target.closest('[data-fu="kopweg"]') &&
        (e.preventDefault(),
        e.stopPropagation(),
        confirmBox("De afbeelding bovenaan de bestelpagina en de tickets verwijderen?", "Verwijderen", async () => {
          await SB.from("beelden").delete().eq("id", "fuif-header");
          const t = S.config.get("fuif") || {},
            a = { ...stripId(t), header: null };
          (S.config.set("fuif", { ...a, id: "fuif" }), await write("config", "fuif", a), toast("Afbeelding verwijderd."), fuInst());
        }));
    },
    !0,
  ));
var KASSA_KLEUREN = {
    rood: ["#c0161f", "#fdecec"],
    oranje: ["#d4570e", "#fff0e5"],
    goud: ["#b07a12", "#fff6e0"],
    groen: ["#1a7f45", "#e8f6ee"],
    blauw: ["#1f5fbf", "#e9f1fd"],
    paars: ["#6b3fb5", "#f1ebfb"],
    roze: ["#c2367a", "#fdebf3"],
    bruin: ["#7a4b2a", "#f6eee7"],
    grijs: ["#55585e", "#f0f1f2"],
    zwart: ["#1a1b1e", "#e9e9ea"],
  },
  KASSA_ICONEN = {
    bier: '<path d="M6 9h10v10.5A1.5 1.5 0 0 1 14.5 21h-7A1.5 1.5 0 0 1 6 19.5z"/><path d="M16 11h1.6a2.4 2.4 0 0 1 2.4 2.4v1.7a2.4 2.4 0 0 1-2.4 2.4H16"/><path d="M5.5 9.2a2.6 2.6 0 0 1 1.7-4.3 3.2 3.2 0 0 1 5.6-.9 2.6 2.6 0 0 1 3.7 2.4 1.8 1.8 0 0 1-.6 2.8"/><path d="M9 13v5M12.5 13v5"/>',
    pils: '<path d="M7 3h10l-1.6 16.4a1.8 1.8 0 0 1-1.8 1.6h-3.2a1.8 1.8 0 0 1-1.8-1.6z"/><path d="M7.3 6.5h9.4"/><path d="M10.5 10.5v.01M13 13v.01M11 15.5v.01"/>',
    tripel: '<path d="M7 3.5h10c0 4.5-1.5 7.5-5 8-3.5-.5-5-3.5-5-8z"/><path d="M12 11.5V19M8.5 20.5h7"/><path d="M7.4 6.5h9.2"/>',
    frisdrank:
      '<path d="M7.5 5h9v14.5a1.5 1.5 0 0 1-1.5 1.5H9a1.5 1.5 0 0 1-1.5-1.5z"/><path d="M8.5 5V3.5h7V5"/><path d="M7.5 9h9M7.5 16h9"/><path d="M10.5 12.5h3"/>',
    cola: '<path d="M9.5 3h5v2.5c0 1 1.5 1.8 1.5 4V20a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V9.5c0-2.2 1.5-3 1.5-4z"/><path d="M8 13h8M8 16.5h8"/>',
    water:
      '<path d="M10 3h4v2.2c2 .8 3 2.3 3 4.3V20a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V9.5c0-2 1-3.5 3-4.3z"/><path d="M7 12c1.7-1 3.3 1 5 0s3.3 1 5 0"/>',
    wijn: '<path d="M7.5 3h9l-.4 5.5A4.1 4.1 0 0 1 12 12.4 4.1 4.1 0 0 1 7.9 8.5z"/><path d="M8 7h8"/><path d="M12 12.4V20M8.5 21h7"/>',
    cava: '<path d="M9.5 3h5l-.6 7.3A1.9 1.9 0 0 1 12 12a1.9 1.9 0 0 1-1.9-1.7z"/><path d="M12 12v8M9 21h6"/><path d="M11.2 6.5v.01M12.8 8.5v.01"/>',
    wijnfles:
      '<path d="M10.8 2.5h2.4v5.2c0 1 3.3 2 3.3 5.3V20a1.5 1.5 0 0 1-1.5 1.5H9A1.5 1.5 0 0 1 7.5 20v-7c0-3.3 3.3-4.3 3.3-5.3z"/><path d="M10.8 4.5h2.4"/><path d="M7.5 14.5h9v4h-9z"/>',
    champagne:
      '<path d="M10.5 6.5h3v1.8c0 .9 3 2 3 4.7V20a1.5 1.5 0 0 1-1.5 1.5H9A1.5 1.5 0 0 1 7.5 20v-7c0-2.7 3-3.8 3-4.7z"/><path d="M10 4h4v2.5h-4z"/><path d="M12 4V2.5M9.5 3 8.5 2M14.5 3l1-1"/><path d="M7.5 14h9"/>',
    cocktail: '<path d="M4 4h16l-8 8z"/><path d="M12 12v8M8.5 21h7"/><path d="M15 2.5 13 8"/><circle cx="17.5" cy="6.5" r="2"/>',
    jenever: '<path d="M8 6h8l-1 12.5a1.6 1.6 0 0 1-1.6 1.5h-2.8A1.6 1.6 0 0 1 9 18.5z"/><path d="M8.3 10h7.4"/><path d="M10 3.5h4"/>',
    koffie:
      '<path d="M4 9h12v5.5A5.5 5.5 0 0 1 10.5 20h-1A5.5 5.5 0 0 1 4 14.5z"/><path d="M16 11h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M3 21h14"/><path d="M8 3.2c-.9 1 .9 1.8 0 3M12 3.2c-.9 1 .9 1.8 0 3"/>',
    thee: '<path d="M5 9h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path d="M16 11h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M10.5 9V5.5"/><rect x="9" y="3" width="3" height="2.6" rx=".5"/>',
    chocomelk:
      '<path d="M5 8h12l-1 11.2a2 2 0 0 1-2 1.8H8a2 2 0 0 1-2-1.8z"/><path d="M5.4 12h11.2"/><path d="M9 4.5c-.8.9.8 1.6 0 2.6M13 4.5c-.8.9.8 1.6 0 2.6"/><path d="M17 10.5h1a2 2 0 0 1 0 4h-1.3"/>',
    frietjes:
      '<path d="M5.5 11h13l-2 10h-9z"/><path d="M8 11 7 4.5M10.5 11 10 3.5M13.5 11 14 3.5M16 11l1-6.5"/><path d="M9 15.5c1.8 1 4.2 1 6 0"/>',
    hamburger:
      '<path d="M4 11a8 6 0 0 1 16 0z"/><path d="M3.5 14h17"/><path d="M4.5 14c1.2 1.5 2.5-.6 3.8.6s2.5-1.1 3.7 0 2.5-1.1 3.7 0 2.5-.6 3.8-.6"/><path d="M4.5 17.5h15a1.5 1.5 0 0 1-1.5 2.5H6a1.5 1.5 0 0 1-1.5-2.5z"/><path d="M9 8v.01M12 7v.01M15 8v.01"/>',
    hotdog:
      '<path d="M3.5 13.5a3 3 0 0 1 3-3h11a3 3 0 0 1 0 6h-11a3 3 0 0 1-3-3z"/><path d="M2.5 12.5a3.5 3.5 0 0 1 3.5-3.5h12a3.5 3.5 0 0 1 3.5 3.5"/><path d="M6 13.5c1.5-1 3 1 4.5 0s3 1 4.5 0 2.5 1 3 0"/>',
    worst:
      '<path d="M5.5 16.5c-2-2-2-5 0-7l4-4a4.9 4.9 0 0 1 7 7l-4 4c-2 2-5 2-7 0z"/><path d="M4.5 18.5 3 20M19.5 5.5 21 4"/><path d="M9 10.5l1.5 1.5M12 8.5l1.5 1.5M11 13.5l1.5 1.5"/>',
    broodje:
      '<path d="M3 13c0-4 4-6.5 9-6.5s9 2.5 9 6.5v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M3.5 16.5h17l-1.2 2.3a2 2 0 0 1-1.8 1.2h-11a2 2 0 0 1-1.8-1.2z"/><path d="M8 9.5l1.5 1.5M12 8.5l1.5 1.5M16 9.5 17 11"/>',
    croque:
      '<path d="M4 8.5a3.5 3.5 0 0 1 3.5-3.5h9A3.5 3.5 0 0 1 20 8.5c0 1-.6 1.7-1.5 2V19a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1v-8.5c-.9-.3-1.5-1-1.5-2z"/><path d="M5.5 14h13"/><path d="M8 16.8c1.3.8 2.7-.8 4 0s2.7-.8 4 0"/>',
    soep: '<path d="M3 11h18a9 9 0 0 1-9 8 9 9 0 0 1-9-8z"/><path d="M8 21h8"/><path d="M9 3.5c-1 1.1 1 2 0 3.2M13 3.5c-1 1.1 1 2 0 3.2"/><path d="M17 9 21 4"/>',
    pizza:
      '<path d="M12 21 3.5 6.5A16 16 0 0 1 20.5 6.5z"/><path d="M5.3 9.5a13 13 0 0 1 13.4 0"/><circle cx="10" cy="12.5" r="1.2"/><circle cx="14" cy="11.5" r="1"/><circle cx="12.2" cy="16" r="1"/>',
    chips:
      '<path d="M6 3h12l-1 2.5v13L18 21H6l1-2.5v-13z"/><path d="M9.5 10.5c1-1.2 3.5-1.2 4.5.2-.5 2-3.6 2.5-4.5-.2z"/><path d="M7 6.5h10M7 17h10"/>',
    popcorn:
      '<path d="M6 10h12l-2 11H8z"/><path d="M9.5 10 10.5 21M14.5 10 13.5 21"/><path d="M6.5 10a2.3 2.3 0 0 1 1-4.3 2.6 2.6 0 0 1 4.5-1.6 2.6 2.6 0 0 1 4.5 1.6 2.3 2.3 0 0 1 1 4.3"/>',
    pannenkoek:
      '<ellipse cx="12" cy="11" rx="8.5" ry="3.5"/><path d="M3.5 11v2.5c0 2 3.8 3.5 8.5 3.5s8.5-1.5 8.5-3.5V11"/><path d="M3.5 14c0 2 3.8 3.5 8.5 3.5s8.5-1.5 8.5-3.5v2.5c0 2-3.8 3.5-8.5 3.5s-8.5-1.5-8.5-3.5z"/><path d="M10 9.5h4"/>',
    wafel: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M4 9.3h16M4 14.7h16M9.3 4v16M14.7 4v16"/>',
    taart:
      '<path d="M4 20h16v-7.5H4z"/><path d="M4 16c2 1.4 4-1 6 0s4 1.4 6 0 3-1 4 0"/><path d="M8 12.5V9M12 12.5V9M16 12.5V9"/><path d="M8 6.5c0-1 .8-1.5 0-2.5M12 6.5c0-1 .8-1.5 0-2.5M16 6.5c0-1 .8-1.5 0-2.5"/>',
    ijs: '<path d="M8 10.5a4 4 0 0 1 8 0"/><path d="M7.5 10.5h9L12 21z"/><path d="M10 13.5l3 3M12.5 12.5l1.5 1.5"/>',
    snoep: '<circle cx="12" cy="12" r="4"/><path d="M8.5 10 4 7v10l4.5-3M15.5 10 20 7v10l-4.5-3"/><path d="M10.5 10.5c1 1 2 2 3 3"/>',
    ticket:
      '<path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4z"/><path d="M14 6v12" stroke-dasharray="2 2"/>',
    drankkaart:
      '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3 9.5h18"/><circle cx="7.5" cy="14.5" r="1.3"/><circle cx="12" cy="14.5" r="1.3"/><circle cx="16.5" cy="14.5" r="1.3"/>',
    munt: '<circle cx="12" cy="12" r="8"/><path d="M14.5 9.5a3 3 0 1 0 0 5M8 11h5M8 13h5"/>',
    tombola:
      '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1.2"/><circle cx="15" cy="15" r="1.2"/><circle cx="15" cy="9" r="1.2"/><circle cx="9" cy="15" r="1.2"/>',
    cadeau:
      '<path d="M4 11h16v10H4zM2.5 7.5h19V11h-19zM12 7.5V21"/><path d="M12 7.5C10.5 4 7 3.5 7 5.8 7 7.5 12 7.5 12 7.5zM12 7.5c1.5-3.5 5-4 5-1.7 0 1.7-5 1.7-5 1.7z"/>',
    ballon: '<path d="M12 3a5 5 0 0 1 5 5c0 4-3 7-5 7s-5-3-5-7a5 5 0 0 1 5-5z"/><path d="M12 15l-1 2h2zM12 17c0 2-2 2-2 4"/>',
    tshirt: '<path d="M8 3l-5 3 2 4 2-1v12h10V9l2 1 2-4-5-3a4 4 0 0 1-8 0z"/>',
    ster: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  };
function kassaIcoon(e, t) {
  var a = KASSA_ICONEN[e];
  return a
    ? '<svg viewBox="0 0 24 24" aria-hidden="true" style="width:30px;height:30px;fill:none;stroke:' +
        (t || "currentColor") +
        ';stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round">' +
        a +
        "</svg>"
    : "";
}
const KA_VAST = { fuif: "In Vier en Vlam", kinderfeest: "Kinderfeest", jaarmarkt: "Jaarmarkt" };
function kaActs() {
  const e = { ...KA_VAST },
    t = [...((S && S.activiteiten) || new Map()).values()]
      .filter((a) => a.datum)
      .sort((a, n) => String(n.datum).localeCompare(String(a.datum)));
  for (const a of t) {
    const n = agKassa(a);
    n && !e[n] && (e[n] = a.titel || "Activiteit");
  }
  return e;
}
const kaEigen = (e) => (/^a-/.test(String(e || "")) ? S.activiteiten.get(String(e).slice(2)) : null);
function kaDatum(e) {
  if (e === "fuif") return (typeof fuCfg == "function" && fuCfg().datum) || "";
  if (e === "kinderfeest") return (typeof kfCfg == "function" && kfCfg().datum) || "";
  if (e === "jaarmarkt") {
    const a = [...((S && S.activiteiten) || new Map()).values()]
        .filter((s) => s.datum && agKassa(s) === "jaarmarkt")
        .map((s) => s.datum)
        .sort(),
      n = todayISO();
    return a.find((s) => s >= n) || a[a.length - 1] || "";
  }
  const t = kaEigen(e);
  return (t && t.datum) || "";
}
function kaCatDef(e) {
  if (KA_CAT[e]) return KA_CAT[e];
  const t = kaEigen(e),
    a = t && t.titel,
    n = typeof catList == "function" ? catList(ctx()) : [];
  return a && n.includes(a) ? a : "Andere opbrengsten";
}
((ICON.kassa = '<rect x="3" y="10" width="18" height="10" rx="2"/><path d="M6 10V5h8v5M8 7h4M7 14h2M11 14h2M15 14h2M7 17h10"/>'),
  (ICON.jaarmarkt =
    '<path d="M3 10l2-6h14l2 6"/><path d="M3 10c0 1.7 1.3 3 3 3s3-1.3 3-3c0 1.7 1.3 3 3 3s3-1.3 3-3c0 1.7 1.3 3 3 3s3-1.3 3-3"/><path d="M5 13v7h14v-7"/>'),
  COLS.includes("kassa") || (COLS.push("kassa"), (S.kassa = new Map())));
{
  const e = NAV.find((t) => t.id === "boekhouding");
  e && !e.items.some((t) => t[0] === "kassa") && e.items.push(["kassa", "Kassa"]);
}
for (const [e, t] of [
  ["kassa", "Kassa"],
  ["jaarmarkt", "Jaarmarkt"],
])
  ROUTES.some((a) => a[0] === e) || ROUTES.push([e, t]);
const kaCfg = () => (S.config && S.config.get("kassa")) || {},
  kaAdm = () => canWrite && (typeof ADM != "function" || ADM()),
  kaEur = (e) => "€ " + Number(e || 0).toLocaleString("nl-BE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
  kaId = () => "t" + Math.random().toString(16).slice(2, 10);
function kaStandaard(e) {
  const t = (S.config && S.config.get("fuif")) || {};
  if (e === "fuif") {
    const a = Number(t.kassaPrijs || t.prijs) || 7,
      n = (Array.isArray(t.drank) ? t.drank : [20, 50]).map(Number).filter((s) => s > 0);
    return [
      { id: "inkom", naam: "Inkom", prijs: a, kleur: "rood", icoon: "ticket", inkom: !0 },
      ...n.map((s) => ({ id: "d" + s, naam: "Drankkaart €" + s, prijs: s, kleur: "goud", icoon: "bier" })),
    ];
  }
  return e === "kinderfeest"
    ? [
        { id: kaId(), naam: "Frisdrank", prijs: 1.5, kleur: "blauw", icoon: "frisdrank" },
        { id: kaId(), naam: "Koffie", prijs: 1.5, kleur: "bruin", icoon: "koffie" },
        { id: kaId(), naam: "Taart", prijs: 2, kleur: "roze", icoon: "taart" },
      ]
    : [
        { id: kaId(), naam: "Bier", prijs: 2.5, kleur: "goud", icoon: "bier" },
        { id: kaId(), naam: "Frisdrank", prijs: 2, kleur: "blauw", icoon: "frisdrank" },
        { id: kaId(), naam: "Koffie", prijs: 2, kleur: "bruin", icoon: "koffie" },
      ];
}
const kaTegels = (e) => {
  const t = (kaCfg().activiteiten || {})[e];
  return Array.isArray(t && t.tegels) ? t.tegels : kaStandaard(e);
};
function kaTrans(e, t) {
  return [...(S.kassa || new Map()).values()]
    .filter((a) => (!e || a.activiteit === e) && (t == null || Number(a.jaar) === Number(t)))
    .sort((a, n) => String(n.aangemeld || "").localeCompare(String(a.aangemeld || "")));
}
function kaCode() {
  const e = kaCfg().code;
  if (e && e.code) return e;
  const t = (S.config && S.config.get("fuif")) || {};
  return t.kassa && t.kassa.code ? t.kassa : null;
}
const kaCodeTot = (e) => (e && e.code ? (e.tot && Date.parse(e.tot) ? Date.parse(e.tot) : (Date.parse(e.sinds || "") || 0) + 864e5) : 0),
  kaLokaal = (e) => {
    const t = new Date(e);
    return (t.setMinutes(t.getMinutes() - t.getTimezoneOffset()), t.toISOString().slice(0, 16));
  },
  kaGeldig = () => {
    const e = kaCode();
    return e && kaCodeTot(e) > Date.now() ? e.code : "";
  };
async function kaBewaar(e) {
  const t = kaCfg(),
    a = { ...stripId(t), ...e };
  (S.config.set("kassa", { ...a, id: "kassa" }), await write("config", "kassa", a));
}
async function kaNieuweCode() {
  const e = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789",
    t = new Uint32Array(6);
  crypto.getRandomValues(t);
  const a = [...t].map((n) => e[n % 32]).join("");
  return (await kaBewaar({ code: { code: a, sinds: new Date().toISOString(), door: ME_NAME || "" } }), a);
}
/* De kassa moet in de gewone browser van het toestel draaien (niet in de geïnstalleerde app):
   de SumUp-app keert na een kaartbetaling terug naar de browser. Vanuit de geïnstalleerde app (beginscherm):
   - iPhone/iPad: x-safari-https:// opent Safari zelf (iOS 17 en later)
   - Android: een intent-link opent de standaardbrowser
   Anders (gewone browser, computer): een nieuw tabblad. */
function kaNaarBrowser(e, t) {
  const a = new URL(e, location.origin).href,
    app = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === !0,
    ua = navigator.userAgent || "",
    ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  if (t && !t.closed) t.close();
  if (app && ios) {
    location.href = "x-safari-" + a;
    setTimeout(() => {
      document.visibilityState === "visible" && toast("Open de kassa in Safari: " + a.replace(/^https?:\/\//, ""), !0);
    }, 2500);
    return;
  }
  if (app && /Android/i.test(ua)) {
    const u = new URL(a);
    location.href = `intent://${u.host}${u.pathname}${u.search}#Intent;scheme=https;action=android.intent.action.VIEW;S.browser_fallback_url=${encodeURIComponent(a)};end`;
    return;
  }
  const w = window.open(a, "_blank");
  w ? (w.opener = null) : (location.href = a);
}
/* na het aanmaken van een code (wachten op de server) mag de app geen nieuw venster meer openen zonder nieuwe tik:
   daarom een knop tonen, zodat de kassa net als op de kassapagina in de gewone browser van het toestel opent */
function kaKlaar(e) {
  (modal("Kassa klaar", '<p style="margin:0">De kassa staat klaar.</p>', '<button class="btn" data-act="closeModal">Sluiten</button><button class="btn primary" id="kaKlaarOk">Kassa openen</button>'),
    ($("#kaKlaarOk").onclick = () => {
      (closeModal(), kaNaarBrowser(e, null));
    }));
}
function kaOpen(e) {
  const t = kaCfg(),
    a = kaActs()[t.actief] ? t.actief : "fuif",
    n = kaGeldig(),
    s = async (i) => {
      try {
        e && e !== a && (await kaBewaar({ actief: e }));
        let o = n;
        o || (o = await kaNieuweCode());
        const r = "/kassa?code=" + encodeURIComponent(o);
        (kaKlaar(r), n || toast("Nieuwe kassacode: " + o + " (1 dag geldig)"));
      } catch (o) {
        (i && i.close(), toast(o.message, !0));
      }
    };
  if ((e && e !== a) || !n) {
    if (!kaAdm()) {
      toast(
        n
          ? "De kassa staat op " + kaActs()[a] + ". Vraag een administrator om over te schakelen."
          : "Er is geen geldige kassacode. Vraag een administrator om de kassa te openen.",
        !0,
      );
      return;
    }
    confirmBox(
      [
        e && e !== a ? `De kassa staat nu op <b>${esc(kaActs()[a])}</b>. Overschakelen naar <b>${esc(kaActs()[e])}</b>?` : "",
        n ? "" : "Er wordt een nieuwe kassacode aangemaakt (1 dag geldig).",
      ]
        .filter(Boolean)
        .join("<br><br>"),
      "Kassa openen",
      () => s(null),
    );
    return;
  }
  kaNaarBrowser("/kassa?code=" + encodeURIComponent(n), null);
}
const KA_UI = { tab: {}, alles: !1 };
(document.addEventListener("change", (e) => {
  e.target.matches('[data-ka="alles"]') && ((KA_UI.alles = e.target.checked), renderBody());
}),
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-ka]");
    if (!t || t.tagName === "INPUT") return;
    const a = t.dataset.ka;
    if (a === "open") (e.preventDefault(), kaOpen(t.dataset.act || null));
    else if (a === "inst") (e.preventDefault(), kassaInst(t.dataset.act || (route() === "kassa" && KA_UI.det) || null));
    else if (a === "wis") {
      e.preventDefault();
      const n = S.kassa.get(t.dataset.id);
      if (!n) return;
      confirmBox(
        `Deze transactie van <b>${kaEur(n.bedrag)}</b> (${n.betaalwijze === "cash" ? "cash" : n.betaalwijze === "sumup" ? "kaart via SumUp" : "Bancontact"}) definitief wissen? Ze telt dan niet meer mee in de totalen.<br><small class="muted">Een Bancontact-betaling wordt hiermee niet teruggestort.</small>`,
        "Wissen",
        async () => {
          try {
            (await api("/api/mail?f=kassa", { method: "POST", body: JSON.stringify({ actie: "wis", id: n.id }) }),
              S.kassa.delete(n.id),
              toast("Transactie gewist."),
              render(!0));
          } catch (s) {
            toast(s.message, !0);
          }
        },
      );
    }
  }));
const KA_ED = { act: "fuif", tegels: {}, open: null };
function kassaInst(e) {
  const t = kaCfg();
  ((KA_ED.act = e || (kaActs()[t.actief] ? t.actief : "fuif")), (KA_ED.tegels = {}));
  for (const a of Object.keys(kaActs())) KA_ED.tegels[a] = kaTegels(a).map((n) => ({ ...n }));
  ((KA_ED.open = null),
    (KA_ED.actief = kaActs()[t.actief] ? t.actief : "fuif"),
    (KA_ED.scan = t.scan !== !1),
    (KA_ED.sumup = { aan: !1, key: "", appId: "be.vbha.kassa", ...(t.sumup || {}) }),
    (KA_ED.mode = e ? "tegels" : "algemeen"),
    modal(
      e ? "Kassategels · " + kaActs()[e] : "Instellingen kassa",
      '<div id="kaEd"></div>',
      '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="kaOk">Bewaren</button>',
      { wide: !0 },
    ),
    kaEdTeken(),
    ($("#kaOk").onclick = async () => {
      if (KA_ED.mode === "algemeen") {
        const s = KA_ED.sumup,
          i = String(($("#kaSuK") || {}).value ?? s.key).trim(),
          o = String(($("#kaSuA") || {}).value ?? s.appId).trim() || "be.vbha.kassa";
        if (s.aan && !/^[A-Za-z0-9_-]{8,80}$/.test(i)) {
          toast("Vul een geldige affiliate key van SumUp in (of zet SumUp uit).", !0);
          return;
        }
        (closeModal(),
          await kaBewaar({ actief: KA_ED.actief, scan: KA_ED.scan, sumup: { aan: !!s.aan, key: i, appId: o.slice(0, 120) } }),
          toast("Kassa-instellingen bewaard. De kassa neemt ze binnen een minuut over."),
          render(!0));
        return;
      }
      const a = [];
      for (const [s, i] of Object.entries(KA_ED.tegels))
        s === KA_ED.act &&
          i.forEach((o, r) => {
            (String(o.naam || "").trim() || a.push(`${kaActs()[s]}: tegel ${r + 1} heeft geen naam`),
              (String(o.prijs ?? "").trim() === "" || !(Number(o.prijs) >= 0)) &&
                a.push(`${kaActs()[s]}: ${o.naam || "tegel " + (r + 1)} heeft geen geldige prijs`));
          });
      if (a.length) {
        $("#kaErr").innerHTML = a.map(esc).join("<br>");
        return;
      }
      const n = {};
      for (const [s, i] of Object.entries(KA_ED.tegels))
        n[s] = {
          tegels: i.map((o) => ({
            id: o.id,
            naam: String(o.naam).trim().slice(0, 40),
            prijs: Math.round(Number(o.prijs) * 100) / 100,
            kleur: o.kleur || "grijs",
            icoon: o.icoon || "",
            ...((r) => (r && r !== KA_CAT[s] ? { categorie: String(r).trim().slice(0, 60) } : {}))(
              o.categorie || (/^a-/.test(s) ? kaCatDef(s) : ""),
            ),
            ...(o.inkom ? { inkom: !0 } : {}),
          })),
        };
      (closeModal(),
        await kaBewaar({ activiteiten: { ...(kaCfg().activiteiten || {}), [KA_ED.act]: n[KA_ED.act] } }),
        toast("Kassategels bewaard. De kassa neemt ze binnen een minuut over."),
        render(!0));
    }));
}
function kaEdTeken() {
  const e = KA_ED,
    t = e.tegels[e.act] || [],
    a = kaCode(),
    n = kaCodeTot(a),
    s = a && n > Date.now(),
    i = "https://vbha.be/kassa" + (s ? "?code=" + a.code : ""),
    o = (r) => KASSA_KLEUREN[r] || KASSA_KLEUREN.grijs;
  $("#kaEd").innerHTML = `${
    e.mode === "tegels"
      ? ""
      : `<div class="pi-sec"><h4>Extra functies</h4>
      <div class="spi-st"><div class="spi-st-r"><label class="spi-sw" for="kaScan"><input type="checkbox" id="kaScan" role="switch"${e.scan ? " checked" : ""}><span class="spi-sw-t" aria-hidden="true"></span><b>Scanfunctie</b></label></div></div>
      <div class="spi-st" style="margin-top:8px"><div class="spi-st-r"><label class="spi-sw" for="kaSu"><input type="checkbox" id="kaSu" role="switch"${e.sumup.aan ? " checked" : ""}><span class="spi-sw-t" aria-hidden="true"></span><b>Kaartbetalingen met SumUp</b></label></div></div>
      <div style="display:none"><div id="kaSuV" hidden><input id="kaSuK" value="${esc(e.sumup.key || "")}"><input id="kaSuA" value="${esc(e.sumup.appId || "be.vbha.kassa")}"></div></div></div>`
  }
    ${
      e.mode !== "tegels"
        ? ""
        : `<div class="pi-sec">
      <div class="ka-tl">${
        t
          .map((r, l) => {
            const [d, c] = o(r.kleur);
            return `<div class="ka-t" data-i="${l}">
        <div class="ka-t-r"><button type="button" class="ka-prev" style="--k:${d};--b:${c}" data-kae="icoon" data-i="${l}" title="Icoon kiezen" aria-label="Icoon kiezen">${kassaIcoon(r.icoon, d) || '<span style="font-size:11px;color:var(--muted)">icoon</span>'}</button>
          <input class="ka-n" data-kae="naam" data-i="${l}" value="${esc(r.naam)}" placeholder="Naam" maxlength="40" aria-label="Naam tegel">
          <span class="ka-p"><span>€</span><input data-kae="prijs" data-i="${l}" value="${esc(String(r.prijs ?? "").replace(".", ","))}" inputmode="decimal" aria-label="Prijs"></span>
          <span class="ka-mv"><button type="button" data-kae="op" data-i="${l}" aria-label="Omhoog"${l ? "" : " disabled"}>↑</button><button type="button" data-kae="neer" data-i="${l}" aria-label="Omlaag"${l < t.length - 1 ? "" : " disabled"}>↓</button></span>
          <button type="button" class="fu-x" data-kae="weg" data-i="${l}" aria-label="Tegel verwijderen" title="Verwijderen">×</button></div>
        <div class="ka-kl">${Object.entries(KASSA_KLEUREN)
          .map(
            ([u, [p]]) =>
              `<button type="button" class="${r.kleur === u ? "on" : ""}" style="background:${p}" data-kae="kleur" data-i="${l}" data-v="${u}" aria-label="Kleur ${u}" title="${u}"></button>`,
          )
          .join(
            "",
          )}<input class="ka-cat" data-kae="cat" data-i="${l}" list="kaCats" value="${esc(r.categorie || "")}" placeholder="Categorie: ${esc(kaCatDef(e.act))}" maxlength="60" aria-label="Categorie in de boekhouding" title="Categorie in de boekhouding (leeg = ${esc(kaCatDef(e.act))})">${e.act === "fuif" ? `<label class="cbx small muted" style="margin-left:auto"><input type="checkbox" data-kae="inkom" data-i="${l}"${r.inkom ? " checked" : ""}>telt als inkom</label>` : ""}</div>
        ${
          e.open === l
            ? `<div class="ka-ic">${Object.keys(KASSA_ICONEN)
                .map(
                  (u) =>
                    `<button type="button" class="${r.icoon === u ? "on" : ""}" data-kae="kies" data-i="${l}" data-v="${u}" title="${u}">${kassaIcoon(u, d)}</button>`,
                )
                .join(
                  "",
                )}<button type="button" class="${r.icoon ? "" : "on"}" data-kae="kies" data-i="${l}" data-v="" title="geen icoon" style="font-size:12px">geen</button></div>`
            : ""
        }</div>`;
          })
          .join("") || '<div class="muted small">Nog geen tegels.</div>'
      }</div>
      <div class="bar" style="margin:10px 0 0"><button type="button" class="btn" data-kae="nieuw">${ic("plus")}Tegel toevoegen</button><button type="button" class="btn ghost" data-kae="std">Standaardtegels</button></div></div>`
    }
    ${
      e.mode === "tegels"
        ? ""
        : `<div class="pi-sec ka-qrs"><h4>Kassacode (gastlogin)</h4>
      ${
        s
          ? `<div class="bar" style="margin:0;align-items:center"><span style="font:700 24px ui-monospace,Menlo,monospace;letter-spacing:.18em">${esc(a.code)}</span><span class="pill ok">tot ${esc(new Date(n).toLocaleString("nl-BE", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }))}</span><span class="grow"></span><button type="button" class="btn sm" data-kae="code">Nieuwe code</button><button type="button" class="btn sm ghost danger" data-kae="codeuit">Uitschakelen</button></div>
      ${kaAdm() ? `<div class="form ka-tot">${fld("kaTotD", "Geldig tot", `<input id="kaTotD" type="date" value="${esc(kaLokaal(n).slice(0, 10))}" min="${esc(kaLokaal(Date.now()).slice(0, 10))}">`)}${fld("kaTotU", "Uur", `<input id="kaTotU" type="text" inputmode="numeric" maxlength="5" placeholder="uu:mm" value="${esc(kaLokaal(n).slice(11, 16))}">`)}<button type="button" class="btn" data-kae="codetot">Bewaren</button></div>` : ""}
      <div class="ka-qr"><img alt="QR-code om de kassa te openen" src="${kaQr(i, 8)}" width="148" height="148"><div class="ka-qr-b"><span class="muted small">Scan met de gsm aan de kassa: de code wordt meteen ingevuld.</span><button type="button" class="btn sm" data-act="kopieerLink" data-v="${esc(i)}">${ic("copy")}Link kopiëren</button><button type="button" class="btn sm" data-kaqr="png" data-v="${esc(i)}" data-n="QR kassa">${ic("download")}QR downloaden</button></div></div>`
          : `<button type="button" class="btn" data-kae="code">Kassacode aanmaken</button>${a ? ' <span class="muted small">De vorige code is verlopen.</span>' : ""}`
      }</div>`
    }
    <div class="err" id="kaErr"></div>`;
}
(document.addEventListener("click", async (e) => {
  const t = e.target.closest("[data-kae]");
  if (!t || t.tagName === "INPUT") return;
  const a = KA_ED,
    n = a.tegels[a.act],
    s = +t.dataset.i,
    i = t.dataset.kae;
  if ((e.preventDefault(), i === "actief")) ((a.actief = t.dataset.v), (a.open = null));
  else if (i === "act") ((a.act = t.dataset.v), (a.open = null));
  else if (i === "icoon") a.open = a.open === s ? null : s;
  else if (i === "kies") ((n[s].icoon = t.dataset.v), (a.open = null));
  else if (i === "kleur") n[s].kleur = t.dataset.v;
  else if (i === "op" && s > 0) (([n[s - 1], n[s]] = [n[s], n[s - 1]]), (a.open = null));
  else if (i === "neer" && s < n.length - 1) (([n[s + 1], n[s]] = [n[s], n[s + 1]]), (a.open = null));
  else if (i === "weg") (n.splice(s, 1), (a.open = null));
  else if (i === "nieuw") {
    (n.push({ id: kaId(), naam: "", prijs: "", kleur: Object.keys(KASSA_KLEUREN)[n.length % 8], icoon: "" }), (a.open = null), kaEdTeken());
    const o = document.querySelectorAll(".ka-n");
    o.length && o[o.length - 1].focus();
    return;
  } else if (i === "std") ((a.tegels[a.act] = kaStandaard(a.act)), (a.open = null));
  else if (i === "code") (await kaNieuweCode(), toast("Nieuwe kassacode aangemaakt."));
  else if (i === "codetot") {
    const o = ($("#kaTotD") || {}).value,
      r = kaUurNet(($("#kaTotU") || {}).value),
      l = r && r.match(/^(\d{2}):(\d{2})$/);
    if ((r && $("#kaTotU") && ($("#kaTotU").value = r), !o || !l || +l[1] > 23 || +(l[2] || 0) > 59)) {
      toast("Kies een datum en een uur (bv. 23:30).", !0);
      return;
    }
    const d = o + "T" + String(l[1]).padStart(2, "0") + ":" + (l[2] || "00"),
      c = new Date(d).getTime();
    if (!d || !(c > Date.now())) {
      toast("Kies een moment in de toekomst.", !0);
      return;
    }
    const u = kaCode();
    if (!u) {
      toast("Er is geen kassacode.", !0);
      return;
    }
    (await kaBewaar({ code: { ...u, tot: new Date(c).toISOString() } }),
      toast(
        "De kassacode blijft geldig tot " +
          new Date(c).toLocaleString("nl-BE", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) +
          ".",
      ));
  } else if (i === "codeuit") {
    await kaBewaar({ code: null });
    const o = (S.config && S.config.get("fuif")) || {};
    if (o.kassa) {
      const r = { ...stripId(o), kassa: null };
      (S.config.set("fuif", { ...r, id: "fuif" }), await write("config", "fuif", r));
    }
    toast("Kassacode uitgeschakeld.");
  }
  kaEdTeken();
}),
  document.addEventListener("input", (e) => {
    const t = e.target;
    if (!t.matches || !t.matches("#kaEd [data-kae]")) return;
    const a = KA_ED.tegels[KA_ED.act],
      n = +t.dataset.i;
    t.dataset.kae === "naam"
      ? (a[n].naam = t.value)
      : t.dataset.kae === "prijs"
        ? (a[n].prijs = t.value.replace(",", "."))
        : t.dataset.kae === "cat" && (a[n].categorie = t.value.trim());
  }),
  document.addEventListener("change", (e) => {
    const t = e.target;
    if (t.id === "kaScan") {
      KA_ED.scan = t.checked;
      return;
    }
    if (t.id === "kaSu") {
      KA_ED.sumup.aan = t.checked;
      const a = $("#kaSuV");
      a && (a.hidden = !t.checked);
      return;
    }
    t.matches && t.matches('#kaEd [data-kae="inkom"]') && (KA_ED.tegels[KA_ED.act][+t.dataset.i].inkom = t.checked);
  }));
function kaUurNet(e) {
  const t = String(e || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/[.hu,]/g, ":");
  let a = t.match(/^(\d{1,2})(?::(\d{1,2}))?$/) || t.match(/^(\d{1,2})(\d{2})$/);
  if (!a) return null;
  const n = +a[1],
    s = +(a[2] || 0);
  return n > 23 || s > 59 ? null : String(n).padStart(2, "0") + ":" + String(s).padStart(2, "0");
}
(document.addEventListener(
  "focusout",
  (e) => {
    const t = e.target;
    if (!t || t.id !== "kaTotU") return;
    const a = kaUurNet(t.value);
    a && (t.value = a);
  },
  !0,
),
  document.addEventListener(
    "keydown",
    (e) => {
      const t = e.target;
      if (!t || t.id !== "kaTotU" || e.key !== "Enter") return;
      const a = kaUurNet(t.value);
      a && (t.value = a);
    },
    !0,
  ));
const KA_CAT = { fuif: "Fuif", kinderfeest: "Kinderfeest", jaarmarkt: "Jaarmarkt" };
((ICON.webshop =
  '<path d="M3 4h2l2.2 11.2a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 2-1.5L20.5 8H6.2"/><circle cx="10" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/>'),
  NAV.some((e) => (Array.isArray(e) ? e[0] : e.id) === "webshop") || NAV.push(["webshop", "Webshop"]),
  ROUTES.some((e) => e[0] === "webshop") || ROUTES.push(["webshop", "Webshop"]));
for (const e of ["shop_items", "shop_orders"]) COLS.includes(e) || (COLS.push(e), (S[e] = new Map()));
const SH = { tab: "best", filter: "open", q: "" },
  SH_DEF = {
    open: !1,
    naam: "VBHA webshop",
    intro: "Steun de Vriendenkring Brandweer Aalst met een patch of ander aandenken.",
    afhaaladres: "Kazerne Brandweer Aalst, Vrijheidstraat, 9300 Aalst",
    verpakking: 20,
    gratisVanaf: 0,
    info: "",
    tarieven: [
      { tot: 100, prijs: 2.5, naam: "Brief (1 zegel)" },
      { tot: 350, prijs: 4.5, naam: "Brief (2 zegels)" },
      { tot: 2e3, prijs: 9, naam: "Pakje tot 2 kg" },
      { tot: 5e3, prijs: 12, naam: "Pakje tot 5 kg" },
      { tot: 1e4, prijs: 16, naam: "Pakje tot 10 kg" },
    ],
  },
  shCfg = () => ({ ...SH_DEF, ...((S.config && S.config.get("shop")) || {}) }),
  shEur = (e) => "€ " + Number(e || 0).toLocaleString("nl-BE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
  shImg = (e) => (e ? "/api/shop?img=" + encodeURIComponent(e) : ""),
  shAdm = () => canWrite && (typeof ADM != "function" || ADM()),
  SH_ST = {
    nieuw: ["warn", "Nieuw"],
    betaald: ["info", "Betaald"],
    verzonden: ["ok", "Verzonden"],
    klaar: ["info", "Klaar voor afhaling"],
    afgehaald: ["ok", "Afgehaald"],
    geannuleerd: ["neutral", "Geannuleerd"],
  },
  shZicht = (e) => e.actief !== !1 || !!(e.actiefVanaf && Date.parse(e.actiefVanaf) <= Date.now()),
  shLok = (e) => {
    if (!e) return "";
    const t = new Date(e);
    if (isNaN(t)) return "";
    const a = (n) => String(n).padStart(2, "0");
    return `${t.getFullYear()}-${a(t.getMonth() + 1)}-${a(t.getDate())}T${a(t.getHours())}:${a(t.getMinutes())}`;
  },
  shItems = () =>
    [...S.shop_items.values()].sort(
      (e, t) => (Number(e.volgorde) || 0) - (Number(t.volgorde) || 0) || String(e.naam).localeCompare(String(t.naam), "nl"),
    );
function shToon(e) {
  const t = S.shop_orders.get(e);
  if (!t) return;
  const [a, n] = SH_ST[t.status] || ["neutral", t.status],
    s = canWrite,
    i = t.klant || {},
    o = (r, l, d, c = "") =>
      `<button class="btn ${c}" data-sh="status" data-id="${esc(t.id)}" data-v="${r}"${d ? ' data-mail="1"' : ""}>${l}</button>`;
  modal(
    "Bestelling " + t.nr,
    `<div class="stack" style="gap:14px">
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><span class="pill ${a}">${n}</span><span class="pill ${t.betaald ? "ok" : "warn"}">${t.betaald ? "Betaald" : "Niet betaald"}</span><span class="muted small">${esc(new Date(t.aangemeld).toLocaleString("nl-BE"))}</span></div>
    <div class="fu-ko">${(t.items || []).map((r) => `<div class="fu-kr"><span>${esc(r.naam)}</span><span class="muted">${r.aantal} × ${shEur(r.prijs)}</span><b>${shEur(r.aantal * r.prijs)}</b></div>`).join("")}<div class="fu-kr"><span>${t.levering === "post" ? "Verzending (" + esc(t.verzendNaam || "bpost") + ")" : "Afhalen in de kazerne"}</span><span class="muted">${t.gewicht ? t.gewicht + " g" : ""}</span><b>${t.verzendkost ? shEur(t.verzendkost) : "gratis"}</b></div><div class="fu-kt tot"><span>Totaal</span><b>${shEur(t.totaal)}</b></div></div>
    <dl class="kv"><dt>Klant</dt><dd><b>${esc(i.voornaam + " " + i.naam)}</b></dd><dt>Telefoon</dt><dd><a href="tel:${esc(String(i.telefoon || "").replace(/\s/g, ""))}">${esc(i.telefoon)}</a></dd><dt>E-mail</dt><dd><a href="mailto:${esc(i.email)}">${esc(i.email)}</a></dd><dt>Adres</dt><dd>${esc(i.adres)}</dd>
      <dt>Betaling</dt><dd>${t.betaalwijze === "bancontact" ? "Bancontact" : t.betaalwijze === "cash" ? "Cash bij afhalen" : "Overschrijving"}${t.bancontactMislukt ? ' <span class="muted small">(Bancontact lukte niet)</span>' : ""}${!t.betaald && t.betaalwijze === "overschrijving" ? `<div class="muted small">Mededeling: Webshop ${esc(t.nr)} ${esc(i.naam)}</div>` : ""}</dd>${t.opmerking ? `<dt>Opmerking</dt><dd>${esc(t.opmerking)}</dd>` : ""}</dl>
    <div class="err" id="shErr"></div></div>`,
    s
      ? `${t.status !== "geannuleerd" ? o("geannuleerd", "Annuleren", !1, "ghost danger") : ""}<span class="grow"></span>${!t.betaald && t.status !== "geannuleerd" ? o("betaald", "Betaald") : ""}${t.levering === "post" && t.status !== "verzonden" && t.status !== "geannuleerd" ? o("verzonden", "Verzonden + mail", !0, "primary") : ""}${t.levering === "afhalen" && !["klaar", "afgehaald", "geannuleerd"].includes(t.status) ? o("klaar", "Klaar + mail", !0) : ""}${t.levering === "afhalen" && t.status !== "afgehaald" && t.status !== "geannuleerd" ? o("afgehaald", "Afgehaald", !1, "primary") : ""}`
      : '<button class="btn" data-act="closeModal">Sluiten</button>',
  );
}
document.addEventListener(
  "click",
  (e) => {
    const t = e.target.closest('[data-act="shToon"]');
    t && (e.preventDefault(), e.stopPropagation(), shToon(t.dataset.id));
  },
  !0,
);
let SHE = null;
function shItem(e) {
  const t = e ? S.shop_items.get(e) : null;
  SHE = {
    id: e || "i" + Date.now().toString(36),
    nieuw: !t,
    naam: t ? t.naam : "",
    prijs: t ? t.prijs : 10,
    beschrijving: (t && t.beschrijving) || "",
    gewicht: t ? (t.gewicht ?? 15) : 15,
    voorraad: t && t.voorraad != null ? t.voorraad : "",
    actief: t ? shZicht(t) : !0,
    vanaf: t && t.actief === !1 && t.actiefVanaf && !shZicht(t) ? t.actiefVanaf : "",
    volgorde: t ? t.volgorde || 0 : shItems().length,
    afbeeldingen: [...((t && t.afbeeldingen) || [])],
    hoofd: (t && t.hoofd) || null,
    weg: [],
  };
  const a = shAdm() ? "" : " disabled";
  (modal(
    SHE.nieuw ? "Nieuw artikel" : "Artikel bewerken",
    `<form id="fSh" class="form" onsubmit="return false">
    ${fld("shN", "Naam *", inp("shN", SHE.naam, 'maxlength="80" placeholder="bv. Patch VBHA"' + a), "full")}
    ${fld("shP", "Prijs (€) *", `<input id="shP" inputmode="decimal" value="${esc(String(SHE.prijs).replace(".", ","))}"${a}>`)}${fld("shG", "Gewicht per stuk (g)", `<input id="shG" inputmode="numeric" value="${esc(SHE.gewicht)}"${a}>`)}
    ${fld("shV", "Voorraad", `<input id="shV" inputmode="numeric" value="${esc(SHE.voorraad)}" placeholder="leeg = onbeperkt"${a}>`)}${fld("shA", "Zichtbaar in de webshop", `<label class="spi-sw" for="shA" style="margin-top:6px"><input type="checkbox" id="shA" role="switch"${SHE.actief ? " checked" : ""}${a}><span class="spi-sw-t" aria-hidden="true"></span><b>${SHE.actief ? "zichtbaar" : "verborgen"}</b></label>`)}<div class="fld full" id="shVanW"${SHE.actief ? " hidden" : ""}><label for="shVan">Zichtbaar maken op</label><div class="sh-van"><input type="date" id="shVan" value="${esc(shLok(SHE.vanaf).slice(0, 10))}"${a}><input id="shVanU" inputmode="numeric" maxlength="5" placeholder="10:00" value="${esc(shLok(SHE.vanaf).slice(11, 16))}" aria-label="Uur (24u)"${a}><span class="muted small">uur</span></div><p class="help">Leeg = blijft verborgen. Op dit moment komt het artikel vanzelf in de webshop.</p></div>
    ${fld("shB", "Beschrijving", `<textarea id="shB" rows="3" maxlength="1500"${a}>${esc(SHE.beschrijving)}</textarea>`, "full")}
    <div class="full"><span class="lbl">Afbeeldingen</span><p class="muted small" style="margin:2px 0 8px">Tik op ★ om de hoofdafbeelding te kiezen (die staat in het overzicht van de webshop).</p><div class="sh-imgs" id="shImgs"></div>
      ${shAdm() ? `<label class="btn" for="shF" style="cursor:pointer;margin-top:8px">${ic("upload")}Afbeeldingen toevoegen</label><input type="file" id="shF" accept="image/*" multiple hidden><span class="muted small" id="shSt" style="margin-left:8px"></span>` : ""}</div>
    <div class="err full" id="shErr"></div></form>`,
    `${!SHE.nieuw && shAdm() ? '<button class="btn ghost danger" id="shDel">Verwijderen</button><span class="grow"></span>' : ""}<button class="btn" data-act="closeModal">Annuleren</button>${shAdm() ? '<button class="btn primary" id="shOk">Bewaren</button>' : ""}`,
    { wide: !0 },
  ),
    shImgsTeken());
  const n = $("#shOk");
  n && (n.onclick = shItemBewaar);
  const s = $("#shDel");
  s &&
    (s.onclick = () =>
      confirmBox(`Artikel <b>${esc(SHE.naam)}</b> verwijderen? Bestaande bestellingen blijven bewaard.`, "Verwijderen", async () => {
        const i = SHE.afbeeldingen;
        await write("shop_items", SHE.id, null, { del: !0 });
        for (const o of i)
          try {
            await SB.from("beelden").delete().eq("id", o);
          } catch {}
        toast("Artikel verwijderd.");
      }));
}
function shImgsTeken() {
  const e = $("#shImgs");
  if (!e) return;
  const t = SHE.afbeeldingen,
    a = SHE.hoofd && t.includes(SHE.hoofd) ? SHE.hoofd : t[0];
  e.innerHTML =
    t
      .map(
        (n) =>
          `<div class="sh-im${n === a ? " hoofd" : ""}" style="background-image:url('${shImg(n)}')">${shAdm() ? `<button type="button" class="st" data-shim="hoofd" data-v="${esc(n)}" title="Hoofdafbeelding" aria-label="Hoofdafbeelding">${n === a ? "★" : "☆"}</button><button type="button" class="x" data-shim="weg" data-v="${esc(n)}" title="Verwijderen" aria-label="Afbeelding verwijderen">×</button>` : ""}${n === a ? '<span class="hb">Hoofd</span>' : ""}</div>`,
      )
      .join("") || '<div class="muted small">Nog geen afbeeldingen.</div>';
}
(document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-shim]");
  if (!t || !SHE) return;
  e.preventDefault();
  const a = t.dataset.v;
  (t.dataset.shim === "hoofd"
    ? (SHE.hoofd = a)
    : ((SHE.afbeeldingen = SHE.afbeeldingen.filter((n) => n !== a)),
      SHE.weg.push(a),
      SHE.hoofd === a && (SHE.hoofd = SHE.afbeeldingen[0] || null)),
    shImgsTeken());
}),
  document.addEventListener("change", async (e) => {
    if (e.target.id === "shA") {
      const s = e.target.parentElement.querySelector("b");
      s && (s.textContent = e.target.checked ? "zichtbaar" : "verborgen");
      const i = $("#shVanW");
      i && (i.hidden = e.target.checked);
      return;
    }
    if (e.target.id !== "shF" || !SHE) return;
    const t = [...e.target.files].slice(0, 12),
      a = $("#shSt");
    let n = 0;
    for (const s of t) {
      a && (a.textContent = `Opladen ${++n} van ${t.length}…`);
      try {
        const i = await new Promise((p, g) => {
            const m = URL.createObjectURL(s),
              b = new Image();
            ((b.onload = () => {
              (p(b), setTimeout(() => URL.revokeObjectURL(m), 1e3));
            }),
              (b.onerror = () => g(new Error(s.name + ": geen geldige afbeelding"))),
              (b.src = m));
          }),
          o = Math.min(1, 1400 / Math.max(i.naturalWidth, i.naturalHeight)),
          r = document.createElement("canvas");
        ((r.width = Math.round(i.naturalWidth * o)), (r.height = Math.round(i.naturalHeight * o)));
        const l = r.getContext("2d");
        ((l.fillStyle = "#fff"), l.fillRect(0, 0, r.width, r.height), l.drawImage(i, 0, 0, r.width, r.height));
        const d = r.toDataURL("image/jpeg", 0.86).split(",")[1],
          c = "shop-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
          { error: u } = await SB.from("beelden").upsert({
            id: c,
            data: { mime: "image/jpeg", web: d, naam: s.name, op: new Date().toISOString() },
          });
        if (u) throw u;
        (SHE.afbeeldingen.push(c), SHE.hoofd || (SHE.hoofd = c), shImgsTeken());
      } catch (i) {
        toast(i.message || "Opladen lukte niet.", !0);
      }
    }
    (a && (a.textContent = ""), (e.target.value = ""));
  }));
async function shItemBewaar() {
  const e = (o) => ($("#" + o).value || "").trim(),
    t = Math.round(Number(e("shP").replace(",", ".")) * 100) / 100,
    a = $("#shErr");
  if (!e("shN")) {
    a.textContent = "Vul een naam in.";
    return;
  }
  if (!(t > 0)) {
    a.textContent = "Vul een geldige prijs in.";
    return;
  }
  const n = e("shV"),
    s = {
      naam: e("shN"),
      prijs: t,
      gewicht: Math.max(0, parseInt(e("shG"), 10) || 0),
      voorraad: n === "" ? "" : Math.max(0, parseInt(n, 10) || 0),
      actief: $("#shA").checked,
      actiefVanaf: null,
      beschrijving: e("shB"),
      volgorde: SHE.volgorde,
      afbeeldingen: SHE.afbeeldingen,
      hoofd: SHE.hoofd && SHE.afbeeldingen.includes(SHE.hoofd) ? SHE.hoofd : SHE.afbeeldingen[0] || null,
    };
  if (!s.actief) {
    const o = e("shVan");
    if (o) {
      const r = e("shVanU") || "00:00",
        l = r.match(/^(\d{1,2})(?:[:.u]?(\d{2}))?$/);
      if (!l || +l[1] > 23 || +(l[2] || 0) > 59) {
        a.textContent = "Vul het uur in als 24u, bv. 10:00 of 18:30.";
        return;
      }
      const d = new Date(o + "T" + String(l[1]).padStart(2, "0") + ":" + (l[2] || "00"));
      if (isNaN(d)) {
        a.textContent = "Ongeldige datum.";
        return;
      }
      if (d <= new Date()) {
        a.textContent = "Kies een moment in de toekomst, of zet het artikel meteen zichtbaar.";
        return;
      }
      s.actiefVanaf = d.toISOString();
    }
  }
  const i = SHE.weg;
  (closeModal(), await write("shop_items", SHE.id, s));
  for (const o of i)
    try {
      await SB.from("beelden").delete().eq("id", o);
    } catch {}
  (toast("Artikel bewaard."), (SHE = null));
}
let SHT = null;
function shInst() {
  const e = shCfg(),
    t = "https://vbha.be/shop";
  ((SHT = e.tarieven.map((a) => ({ ...a }))),
    modal(
      "Instellingen webshop",
      `<form id="fShI" class="form" onsubmit="return false">
    <div class="full spi-st"><div class="spi-st-r"><label class="spi-sw" for="shO"><input type="checkbox" id="shO" role="switch"${e.open !== !1 ? " checked" : ""}><span class="spi-sw-t" aria-hidden="true"></span><b>Webshop open</b></label></div></div>
    ${fld("shIN", "Naam van de webshop", inp("shIN", e.naam))}${fld("shIA", "Afhaaladres (kazerne)", inp("shIA", e.afhaaladres))}
    ${fld("shII", "Korte intro bovenaan", `<textarea id="shII" rows="2">${esc(e.intro || "")}</textarea>`, "full")}
    ${fld("shIX", "Extra info in de bevestigingsmail", `<textarea id="shIX" rows="2" placeholder="optioneel">${esc(e.info || "")}</textarea>`, "full")}
    <div class="full pi-sec" style="margin:0"><h4>Verzendkosten bpost (volgens gewicht)</h4><p class="pi-note" style="margin:0 0 8px">Gewicht van de bestelling = som van de artikelen + verpakking. De eerste schijf waarin het gewicht past, bepaalt de prijs. Een paar patches gaan als brief; zwaardere bestellingen als pakje.</p>
      <div id="shT"></div><button type="button" class="btn sm" data-sht="nieuw" style="margin-top:8px">${ic("plus")}Schijf toevoegen</button>
      <div class="form" style="margin-top:12px">${fld("shIV", "Gewicht verpakking (g)", `<input id="shIV" inputmode="numeric" value="${esc(e.verpakking)}">`)}${fld("shIG", "Gratis verzending vanaf (€)", `<input id="shIG" inputmode="decimal" value="${e.gratisVanaf ? esc(String(e.gratisVanaf).replace(".", ",")) : ""}" placeholder="leeg = nooit">`)}</div></div>
    <div class="err full" id="shIErr"></div></form>
    <div class="pi-sec ka-qrs"><h4>Link en QR-code van de webshop</h4><div class="bar" style="margin:0"><input class="sel" style="flex:1;min-width:0" readonly value="${esc(t)}" onclick="this.select()"><button type="button" class="btn" data-act="kopieerLink" data-v="${esc(t)}">${ic("copy")}Kopiëren</button></div>
      <div class="ka-qr"><img alt="QR-code naar de webshop" src="${kaQr(t, 8)}" width="148" height="148"><div class="ka-qr-b"><span class="muted small">Voor flyers, affiches of sociale media.</span><button type="button" class="btn sm" data-kaqr="kopie" data-v="${esc(t)}">${ic("copy")}QR kopiëren</button><button type="button" class="btn sm" data-kaqr="png" data-v="${esc(t)}" data-n="QR webshop">${ic("download")}QR downloaden</button></div></div></div>`,
      '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="shIOk">Bewaren</button>',
      { wide: !0 },
    ),
    shTTeken(),
    ($("#shIOk").onclick = async () => {
      const a = (i) => ($("#" + i).value || "").trim(),
        n = SHT.map((i) => ({
          tot: parseInt(i.tot, 10) || 0,
          prijs: Math.round(Number(String(i.prijs).replace(",", ".")) * 100) / 100,
          naam: String(i.naam || "").trim(),
        }))
          .filter((i) => i.tot > 0 && i.prijs >= 0)
          .sort((i, o) => i.tot - o.tot);
      if (!n.length) {
        $("#shIErr").textContent = "Voeg minstens één verzendschijf toe.";
        return;
      }
      const s = {
        ...stripId(S.config.get("shop") || {}),
        open: $("#shO").checked,
        naam: a("shIN") || SH_DEF.naam,
        afhaaladres: a("shIA"),
        intro: a("shII"),
        info: a("shIX"),
        tarieven: n,
        verpakking: Math.max(0, parseInt(a("shIV"), 10) || 0),
        gratisVanaf: Math.max(0, Number(a("shIG").replace(",", ".")) || 0),
      };
      (closeModal(),
        S.config.set("shop", { ...s, id: "shop" }),
        await write("config", "shop", s),
        toast("Instellingen webshop bewaard."),
        render(!0));
    }));
}
function shTTeken() {
  const e = $("#shT");
  e &&
    (e.innerHTML =
      '<div class="sh-t sh-th2"><span>Tot (gram)</span><span>Prijs (€)</span><span>Omschrijving</span><span></span></div>' +
      SHT.map(
        (t, a) =>
          `<div class="sh-t"><input data-sht="tot" data-i="${a}" inputmode="numeric" value="${esc(t.tot)}" aria-label="Tot gram"><input data-sht="prijs" data-i="${a}" inputmode="decimal" value="${esc(String(t.prijs).replace(".", ","))}" aria-label="Prijs"><input data-sht="naam" data-i="${a}" value="${esc(t.naam || "")}" placeholder="bv. Pakje tot 2 kg" aria-label="Omschrijving"><button type="button" class="fu-x" data-sht="weg" data-i="${a}" aria-label="Schijf verwijderen">×</button></div>`,
      ).join(""));
}
(document.addEventListener("input", (e) => {
  const t = e.target;
  !t.matches || !t.matches("#shT [data-sht]") || (SHT[+t.dataset.i][t.dataset.sht] = t.value);
}),
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-sht]");
    !t ||
      t.tagName === "INPUT" ||
      (e.preventDefault(),
      t.dataset.sht === "nieuw" ? SHT.push({ tot: "", prijs: "", naam: "" }) : t.dataset.sht === "weg" && SHT.splice(+t.dataset.i, 1),
      shTTeken());
  }),
  document.addEventListener("click", async (e) => {
    const t = e.target.closest("[data-sh]");
    if (!t) return;
    const a = t.dataset.sh;
    if ((e.preventDefault(), a === "tab")) ((SH.tab = t.dataset.v), renderBody());
    else if (a === "filter") ((SH.filter = t.dataset.v), renderBody());
    else if (a === "inst") shInst();
    else if (a === "nieuwItem") shItem(null);
    else if (a === "item") shItem(t.dataset.id);
    else if (a === "status") {
      const n = t.dataset.id,
        s = t.dataset.v,
        i = async () => {
          t.disabled = !0;
          try {
            const o = await api("/api/mail?f=shop", {
              method: "POST",
              body: JSON.stringify({ actie: "status", id: n, status: s, mail: !!t.dataset.mail }),
            });
            (closeModal(), toast((SH_ST[s] || [0, s])[1] + (o.gemaild ? " · klant gemaild" : "") + "."));
          } catch (o) {
            (toast(o.message, !0), (t.disabled = !1));
          }
        };
      s === "geannuleerd" ? confirmBox("Deze bestelling annuleren? Een eventuele betaling stort je zelf terug.", "Annuleren", i) : i();
    }
  }));
const NW_MAP = { bkToon: "banket", kfToon: "kinderfeest", toonLid: "leden", toonSponsor: "sponsors", shToon: "shop_orders" },
  nwDag = (e) =>
    new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Brussels", year: "numeric", month: "2-digit", day: "2-digit" }).format(e);
function nwIsNieuw(e) {
  const t = e && (e.aangemeld || e.ingeschreven);
  if (!t) return !1;
  const a = new Date(t);
  return !isNaN(a) && nwDag(a) === nwDag(new Date());
}
function nwLabels() {
  const e = $("#main");
  e &&
    e.querySelectorAll('[data-act][data-id],[data-fu="toon"][data-id]').forEach((t) => {
      if (t.querySelector(".nw-tag") || t.closest(".nmeld")) return;
      const a = t.dataset.fu === "toon" ? "tickets" : NW_MAP[t.dataset.act];
      if (!a || !S[a] || !nwIsNieuw(S[a].get(t.dataset.id))) return;
      const n = t.querySelector(".ml-n b,td b,b");
      if (!n) return;
      let s = n;
      for (; s.nextSibling && s.nextSibling.nodeType === 3 && s.nextSibling.textContent.trim(); ) s = s.nextSibling;
      const i = document.createElement("span");
      ((i.className = "nw-tag"),
        (i.title = "Vandaag ingeschreven"),
        (i.textContent = "Nieuw"),
        s.after(" ", i),
        t.querySelectorAll(".pill.info").forEach((o) => {
          o.textContent.trim().toLowerCase() === "nieuw" && o.remove();
        }));
    });
}
{
  let e = 0;
  new MutationObserver(() => {
    e ||
      (e = requestAnimationFrame(() => {
        ((e = 0), nwLabels());
      }));
  }).observe(document.body, { childList: !0, subtree: !0 });
}
var NAV_ALIAS = (typeof NAV_ALIAS < "u" && NAV_ALIAS) || {};
NAV_ALIAS.verwerken = "boekingen";
{
  const e = NAV.find((t) => t.id === "boekhouding");
  if (e) {
    const t = e.items.findIndex((a) => a[0] === "verwerken");
    t >= 0 && e.items.splice(t, 1);
  }
}
function bkTabs(e) {
  let t = 0;
  try {
    t = teVerwerken(ctx()).length;
  } catch {}
  return `<div class="ka-tabs" role="tablist"><a role="tab" href="#boekingen" class="${e === "boekingen" ? "on" : ""}">Transacties</a><a role="tab" href="#verwerken" class="${e === "verwerken" ? "on" : ""}">Te verwerken${t ? ` <span class="bt-n">${t}</span>` : ""}</a></div>`;
}
for (const e of ["boekingen", "verwerken"]) {
  const t = VIEWS[e];
  if (!t) continue;
  const a = function () {
    const n = t.apply(this, arguments),
      s = n.body;
    return (
      (n.body = function () {
        return bkTabs(e) + String(s.apply(this, arguments));
      }),
      n
    );
  };
  (Object.assign(a, t), (VIEWS[e] = a));
}
{
  const e = document.createElement("style");
  ((e.textContent = `.vw-t{table-layout:fixed;width:100%}.vw-t td.desc{min-width:0}.vw-t .d1,.vw-t .d2{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.vw-t select{width:100%}.vw-why{font-size:11.5px;color:var(--muted);margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.vw-t td:last-child .btn{vertical-align:middle}.vw-t .iconbtn svg{width:15px;height:15px}
@media(max-width:760px){.vw-bar{display:flex;flex-wrap:wrap;gap:8px}.vw-bar .vw-n,.vw-bar .grow{display:none}.vw-bar .btn{flex:1 1 calc(50% - 4px);justify-content:center;white-space:nowrap;margin:0}.vw-bar #bcSplit{flex-basis:100%}
.vw-t td:last-child{display:flex!important;flex-direction:row!important;gap:8px;align-items:center;text-align:left!important}.vw-t td:last-child::before{display:none}.vw-t td:last-child .btn.solid{flex:1;justify-content:center}.vw-t td:last-child .iconbtn{flex:0 0 auto}}`),
    document.head.appendChild(e));
}
const bcIsBulk = (e) =>
  e &&
  e.rekening !== "Kas" &&
  e.richting !== "uit" &&
  BC_PARTIJ.test(e.partij || "") &&
  /^\d{8}-.*bulkrecon/i.test(String(e.mededeling || "").trim());
{
  const e = VIEWS.verwerken.after;
  VIEWS.verwerken.after = function () {
    const t = e && e.apply(this, arguments);
    try {
      const a = teVerwerken(ctx()).filter(bcIsBulk),
        n = document.querySelector("#main .bar, .bar");
      a.length &&
        canWrite &&
        n &&
        !document.getElementById("bcSplit") &&
        n.insertAdjacentHTML(
          "beforeend",
          `<button class="btn" id="bcSplit" data-ids="${esc(a.map((s) => s.id).join(","))}" title="Bancontact stort online betalingen per dag samen. De app splitst ze op volgens de betalingen van die dag; de rest gaat naar Kalenders.">${ic("bank")}Bancontact opsplitsen (${a.length})</button>`,
        );
    } catch {}
    return t;
  };
}
(document.addEventListener("click", async (e) => {
  const t = e.target.closest("#bcSplit");
  if (t) {
    t.disabled = !0;
    try {
      const a = await api("/api/mail?f=bcsplit", { method: "POST", body: JSON.stringify({ ids: t.dataset.ids.split(",") }) });
      toast(
        a.gesplitst
          ? `${a.gesplitst} ${a.gesplitst === 1 ? "storting" : "stortingen"} opgesplitst in ${a.gesplitst + a.delen} delen.`
          : "Niets opgesplitst." + (a.overgeslagen && a.overgeslagen.length ? " " + a.overgeslagen[0].reden : ""),
        !a.gesplitst,
      );
    } catch (a) {
      (toast("Opsplitsen lukte niet: " + (a.message || a), !0), (t.disabled = !1));
    }
  }
}),
  (function () {
    if (window.__zoekx) return;
    window.__zoekx = 1;
    const e = document.createElement("style");
    ((e.textContent = `.zx-w{position:relative;display:block;flex:1 1 auto;min-width:0}.zx-w>input{width:100%}
.zx{position:absolute!important;right:6px;top:50%;transform:translateY(-50%);width:30px!important;height:30px!important;border:0!important;border-radius:50%!important;background:transparent!important;color:var(--muted,#777)!important;display:none!important;align-items:center;justify-content:center;cursor:pointer;padding:0!important;margin:0!important;box-shadow:none!important}
.zx:hover{background:rgba(127,127,127,.16)!important}.zx svg{position:static!important;transform:none!important;left:auto!important;width:16px!important;height:16px!important;stroke:currentColor!important;fill:none!important;stroke-width:2.4!important}
.zx-on>.zx{display:flex!important}.zx-on>input{padding-right:40px!important}
.search input::-webkit-search-cancel-button,.zx-w input::-webkit-search-cancel-button{-webkit-appearance:none;display:none}`),
      document.head.appendChild(e));
    const t = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke-linecap="round"/></svg>',
      a = (o) => {
        const r = o.parentElement;
        r && r.classList.toggle("zx-on", !!o.value);
      };
    function n(o) {
      if (o.dataset.zx) return;
      o.dataset.zx = "1";
      let r = o.parentElement;
      if (!r) return;
      if (!r.classList.contains("search")) {
        const d = document.createElement("span");
        ((d.className = "zx-w"), r.insertBefore(d, o), d.appendChild(o), (r = d));
      }
      const l = document.createElement("button");
      ((l.type = "button"),
        (l.className = "zx"),
        l.setAttribute("aria-label", "Zoekveld leegmaken"),
        (l.title = "Leegmaken"),
        (l.innerHTML = t),
        l.addEventListener("mousedown", (d) => d.preventDefault()),
        l.addEventListener("click", (d) => {
          (d.preventDefault(),
            d.stopPropagation(),
            (o.value = ""),
            o.dispatchEvent(new Event("input", { bubbles: !0 })),
            o.dispatchEvent(new Event("change", { bubbles: !0 })),
            a(o),
            o.focus());
        }),
        r.appendChild(l),
        a(o));
    }
    const s = () => document.querySelectorAll('.search input:not([data-zx]),input[type="search"]:not([data-zx])').forEach(n);
    document.addEventListener(
      "input",
      (o) => {
        const r = o.target;
        r && r.dataset && r.dataset.zx && a(r);
      },
      !0,
    );
    let i = 0;
    (new MutationObserver(() => {
      i ||
        ((i = 1),
        requestAnimationFrame(() => {
          ((i = 0), s());
        }));
    }).observe(document.documentElement, { childList: !0, subtree: !0 }),
      document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", s) : s());
  })());
const sgG = (e) => ((e && e.geschenk) || {})[JAAR] || {},
  sgD = (e) => (e ? fmtDate(String(e).slice(0, 10)) : "");
function sgPills(e) {
  const t = sgG(e),
    a = [];
  return (
    t.kalender && a.push('<span class="badge badge--info">Kalender</span>'),
    !t.kaarten &&
      t.uitnodiging &&
      a.push(
        `<span class="badge badge--neutral" title="${esc("Uitnodiging gemaild op " + sgD(t.uitnodiging.op) + ", nog niet aangevraagd")}">Uitgenodigd</span>`,
      ),
    t.kaarten &&
      a.push(
        `<span class="badge badge--success" title="${t.kaarten.papier ? "Op papier gegeven" : esc("Gemaild" + (t.kaarten.mail ? " op " + sgD(t.kaarten.mail.op) + " naar " + t.kaarten.mail.aan : " (nog niet verstuurd)"))}">Kaarten${t.kaarten.ticketId && !t.kaarten.mail ? " (mail mislukt)" : ""}</span>`,
      ),
    a.join(" ")
  );
}
async function sgZet(e, t) {
  const a = S.sponsors.get(e);
  if (!a) return;
  const n = { ...(a.geschenk || {}) };
  n[JAAR] = { ...(n[JAAR] || {}), ...t };
  for (const s of Object.keys(n[JAAR])) n[JAAR][s] == null && delete n[JAAR][s];
  await write("sponsors", e, { geschenk: n }, { merge: !0 });
}
function sgBlok(e, t) {
  const a = sgG(e),
    n = a.kaarten,
    s = typeof fuCfg == "function" ? fuCfg() : {},
    i = n
      ? n.papier
        ? `Op papier gegeven op ${sgD(n.op)}`
        : `${n.aantal || 0} inkomkaarten${n.drank ? ` + drankkaart ${eur(n.drank)}` : ""} · ${n.mail ? `gemaild op ${sgD(n.mail.op)} naar ${esc(n.mail.aan)}` : "<b>mail is niet vertrokken</b>"}`
      : "";
  return `<div class="full sg" id="sgBlok"><div class="sg-h"><b>Return</b></div>
   <label class="sp-nat" for="sgKal"><input type="checkbox" id="sgKal"${a.kalender ? " checked" : ""}${canWrite ? "" : " disabled"}><span><b>Kalender ontvangen</b>${a.kalender ? `<small>Aangeduid op ${sgD(a.kalender.op)}</small>` : ""}</span></label>
   <div class="sp-nat sg-k${n ? " on" : ""}"><span style="flex:1;min-width:0"><b>Fuifkaarten ${esc(s.naam || "In Vier en Vlam")}</b><small>${n ? i : a.uitnodiging ? `Uitnodiging gemaild op ${sgD(a.uitnodiging.op)} naar ${esc(a.uitnodiging.aan || "")}. Nog niet aangevraagd: de tickets worden pas aangemaakt als de sponsor op de knop in de mail drukt.` : ""}</small>
    <span class="sg-acts">${canWrite ? (n ? (n.ticketId ? `<button type="button" class="btn sm" data-sg="opnieuw" data-id="${esc(n.ticketId)}">Opnieuw mailen</button><a class="btn sm ghost" href="#fuif">In fuifmodule</a>` : `<button type="button" class="btn sm ghost" data-sg="papierUit" data-id="${esc(t)}">Ongedaan maken</button>`) : `<button type="button" class="btn sm${a.uitnodiging ? "" : " primary"}" data-sg="uitnodig" data-id="${esc(t)}">${a.uitnodiging ? "Opnieuw uitnodigen" : "Uitnodiging mailen"}</button><button type="button" class="btn sm ghost" data-sg="papier" data-id="${esc(t)}">Op papier gegeven</button>`) : ""}</span></span></div></div>`;
}
{
  const e = sponsorForm;
  sponsorForm = function (t, a) {
    if ((e(t, a), !a)) return;
    const n = $("#spErr");
    if (!n) return;
    n.insertAdjacentHTML("beforebegin", sgBlok(t, a));
    const s = $("#sgKal");
    s &&
      (s.onchange = async () => {
        s.disabled = !0;
        try {
          (await sgZet(a, { kalender: s.checked ? { op: new Date().toISOString(), door: ME_NAME || "" } : null }),
            toast(s.checked ? "Kalender aangeduid als ontvangen." : "Kalender niet meer aangeduid."));
        } catch {
          (toast("Bewaren lukte niet.", !0), (s.checked = !s.checked));
        }
        s.disabled = !1;
      });
  };
}
function sgHerteken(e) {
  const t = $("#sgBlok"),
    a = S.sponsors.get(e);
  if (!t || !a) return;
  t.outerHTML = sgBlok(a, e);
  const n = $("#sgKal");
  n &&
    (n.onchange = async () => {
      n.disabled = !0;
      try {
        await sgZet(e, { kalender: n.checked ? { op: new Date().toISOString(), door: ME_NAME || "" } : null });
      } catch {
        toast("Bewaren lukte niet.", !0);
      }
      n.disabled = !1;
    });
}
document.addEventListener(
  "click",
  async (e) => {
    const t = e.target.closest("[data-sg]");
    if (!t) return;
    (e.preventDefault(), e.stopPropagation());
    const a = t.dataset.sg,
      n = t.dataset.id;
    if (a === "papier") {
      (await sgZet(n, { kaarten: { op: new Date().toISOString(), door: ME_NAME || "", papier: !0 } }),
        toast("Kaarten aangeduid als op papier gegeven."),
        setTimeout(() => sgHerteken(n), 300));
      return;
    }
    if (a === "papierUit") {
      (await sgZet(n, { kaarten: null }), setTimeout(() => sgHerteken(n), 300));
      return;
    }
    if (a === "opnieuw") {
      t.disabled = !0;
      try {
        (await api("/api/mail?f=fuif", { method: "POST", body: JSON.stringify({ actie: "mail", id: n }) }),
          toast("Kaarten opnieuw gemaild."));
      } catch (s) {
        toast(s.message, !0);
      }
      t.disabled = !1;
      return;
    }
    if (a === "uitnodig") {
      const s = S.sponsors.get(n);
      if (!s) return;
      if (!s.email) {
        toast("Vul eerst het e-mailadres van de sponsor in.", !0);
        return;
      }
      t.disabled = !0;
      try {
        const i = await api("/api/mail?f=fuif", {
          method: "POST",
          body: JSON.stringify({ actie: "sponsoruitnodiging", ids: [n], jaar: JAAR }),
        });
        (toast(
          i.aantal
            ? "Uitnodiging staat klaar om te versturen naar " + s.email + "."
            : "Niet verstuurd: " + ((i.over[0] || {}).reden || "onbekend"),
          !i.aantal,
        ),
          setTimeout(() => sgHerteken(n), 500));
      } catch (i) {
        (toast(i.message, !0), (t.disabled = !1));
      }
      return;
    }
    if (a === "bulk") {
      sgBulk();
      return;
    }
    if (a === "mail") {
      const s = S.sponsors.get(n);
      if (!s) return;
      const i = typeof fuCfg == "function" ? fuCfg() : {},
        o = $("#sgBlok");
      if (!o) return;
      const r = o.innerHTML;
      ((o.innerHTML = `<div class="sg-h"><b>Fuifkaarten mailen</b><span class="muted small">Gratis tickets met QR-code, ze tellen mee in de fuifmodule.</span></div>
     <div class="form-grid" style="grid-template-columns:1fr 1fr;gap:10px">${fld("sgN", "Inkomkaarten", `<input id="sgN" type="number" min="0" max="50" value="${esc(i.sponsorTickets ?? 10)}" inputmode="numeric">`)}${fld("sgD", "Drankkaart (€, 0 = geen)", `<input id="sgD" type="number" min="0" max="500" step="5" value="${esc(i.sponsorDrank ?? 50)}" inputmode="decimal">`)}
     ${fld("sgA", "Naar e-mailadres", `<input id="sgA" type="email" value="${esc(s.email || "")}">`, "full")}</div>
     <div class="err" id="sgErr"></div><div class="bar" style="gap:8px;justify-content:flex-end"><button type="button" class="btn sm" id="sgTerug">Annuleren</button><button type="button" class="btn sm primary" id="sgGo">Aanmaken en mailen</button></div>`),
        ($("#sgTerug").onclick = () => sgHerteken(n)),
        ($("#sgGo").onclick = async () => {
          const l = $("#sgGo");
          ((l.disabled = !0), (l.textContent = "Bezig…"));
          try {
            const d = await api("/api/mail?f=fuif", {
              method: "POST",
              body: JSON.stringify({
                actie: "sponsor",
                sponsorId: n,
                jaar: JAAR,
                aantal: num($("#sgN").value),
                drank: num($("#sgD").value),
                aan: $("#sgA").value.trim(),
              }),
            });
            (toast(
              d.mail ? "Kaarten gemaild naar " + d.aan + "." : "Kaarten aangemaakt, maar de mail vertrok niet. Probeer opnieuw.",
              !d.mail,
            ),
              setTimeout(() => sgHerteken(n), 500));
          } catch (d) {
            (($("#sgErr").textContent = d.message), (l.disabled = !1), (l.textContent = "Aanmaken en mailen"));
          }
        }));
    }
  },
  !0,
);
{
  const e = VIEWS.sponsors,
    t = function () {
      const a = e.apply(this, arguments),
        n = a.body;
      return (
        (a.body = function () {
          let s = n.apply(this, arguments);
          return (
            (s = s
              .replace(
                /(<thead><tr>(?:(?!<\/thead>)[\s\S])*?Bedrijf(?:(?!<\/thead>)[\s\S])*?)(<\/tr><\/thead>)/,
                (i, o, r) => o + "<th>Ontvangen</th>" + r,
              )
              .replace('colspan="7" class="empty">Geen sponsors.', 'colspan="8" class="empty">Geen sponsors.')),
            (s = s.replace(/(<tr class="click" data-act="toonSponsor" data-id="([^"]*)">[\s\S]*?)(<\/tr>)/g, (i, o, r, l) => {
              const d = S.sponsors.get(r.replace(/&amp;/g, "&").replace(/&quot;/g, '"'));
              return o.replace(/<td class="muted">/g, '<td class="muted nowrap">') + `<td data-l="Return">${d ? sgPills(d) : ""}</td>` + l;
            })),
            s
          );
        }),
        a
      );
    };
  (Object.assign(t, e), (VIEWS.sponsors = t));
}
function sgBulk() {
  const e = typeof fuCfg == "function" ? fuCfg() : {},
    t = [...S.sponsors.values()].sort((s, i) => (s.bedrijf || "").localeCompare(i.bedrijf || "", "nl")),
    a = (s) => {
      const i = sgG(s),
        o = !!i.kaarten,
        r = !s.email,
        l = !o && !r && !i.kalender && !i.uitnodiging;
      return `<label class="sg-r${o || r ? " off" : ""}"><input type="checkbox" data-sgb="${esc(s.id)}"${l ? " checked" : ""}${o || r ? " disabled" : ""}><span><b>${esc(s.bedrijf || "")}</b><small>${o ? "kreeg al kaarten" : r ? "geen e-mailadres" : esc(s.email)}${i.kalender ? " · kreeg een kalender" : ""}${!o && i.uitnodiging ? " · al uitgenodigd op " + sgD(i.uitnodiging.op) : ""}</small></span></label>`;
    };
  modal(
    "Fuifkaarten aanbieden aan sponsors",
    `<div class="stack" style="gap:12px">
   <p class="muted small" style="margin:0">Elke aangevinkte sponsor krijgt een persoonlijke mail met een knop. Drukt hij erop, dan worden de tickets en de drankkaart op zijn naam aangemaakt en gemaild (één keer). Wie niet reageert, krijgt geen tickets: zo worden er geen QR-codes aangemaakt die niet gebruikt worden.</p>
   <div class="form-grid" style="grid-template-columns:1fr 1fr;gap:10px">${fld("sgbN", "Inkomkaarten per sponsor", `<input id="sgbN" type="number" min="0" max="50" value="${esc(e.sponsorTickets ?? 10)}" inputmode="numeric">`)}${fld("sgbD", "Drankkaart (€, 0 = geen)", `<input id="sgbD" type="number" min="0" max="500" step="5" value="${esc(e.sponsorDrank ?? 50)}" inputmode="decimal">`)}</div>
   <div class="bar" style="gap:8px"><span class="small muted" id="sgbCnt"></span><span class="grow"></span><button type="button" class="linkbtn small" id="sgbAll">Alles</button><button type="button" class="linkbtn small" id="sgbNone">Niets</button></div>
   <div class="sg-lst">${t.map(a).join("") || '<p class="muted">Nog geen sponsors.</p>'}</div><div class="err" id="sgbErr"></div></div>`,
    '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="sgbGo">Uitnodigingen mailen</button>',
  );
  const n = () => {
    const s = $$("[data-sgb]:checked").length;
    (($("#sgbCnt").textContent = s + " sponsor" + (s === 1 ? "" : "s") + " gekozen"), ($("#sgbGo").disabled = !s));
  };
  (n(),
    $$("[data-sgb]").forEach((s) => (s.onchange = n)),
    ($("#sgbAll").onclick = () => {
      ($$("[data-sgb]:not(:disabled)").forEach((s) => (s.checked = !0)), n());
    }),
    ($("#sgbNone").onclick = () => {
      ($$("[data-sgb]").forEach((s) => (s.checked = !1)), n());
    }),
    ($("#sgbGo").onclick = async () => {
      const s = $$("[data-sgb]:checked").map((o) => o.dataset.sgb),
        i = $("#sgbGo");
      ((i.disabled = !0), (i.textContent = "Bezig…"));
      try {
        const o = Math.max(0, Math.min(50, Math.floor(num($("#sgbN").value)))),
          r = Math.max(0, Math.min(500, num($("#sgbD").value)));
        (o !== (e.sponsorTickets ?? 10) || r !== (e.sponsorDrank ?? 50)) &&
          (await write("config", "fuif", { sponsorTickets: o, sponsorDrank: r }, { merge: !0 }));
        const l = await api("/api/mail?f=fuif", {
          method: "POST",
          body: JSON.stringify({ actie: "sponsoruitnodiging", ids: s, jaar: JAAR }),
        });
        (closeModal(),
          toast(
            `${l.aantal} uitnodiging${l.aantal === 1 ? "" : "en"} in de wachtrij gezet${l.over.length ? `, ${l.over.length} overgeslagen` : ""}. Ze vertrekken de komende minuten.`,
          ));
      } catch (o) {
        (($("#sgbErr").textContent = o.message), (i.disabled = !1), (i.textContent = "Uitnodigingen mailen"));
      }
    }));
}
{
  const e = spiInstel;
  spiInstel = function () {
    e.apply(this, arguments);
    const t = $("#fSpi");
    !t ||
      (typeof canWrite < "u" && !canWrite) ||
      t.insertAdjacentHTML(
        "beforeend",
        '<div class="full sg-inst"><div><b>Fuifkaarten aanbieden</b><div class="muted small">Stuur sponsors een mail met een knop om gratis tickets en een drankkaart voor de fuif aan te vragen.</div></div><button type="button" class="btn sm" data-sg="bulk">Sponsors kiezen…</button></div>',
      );
  };
}
function spStop(e) {
  return !!e && Array.isArray(e.stopJaren) && e.stopJaren.map(Number).includes(JAAR);
}
let SP_STOP_ID = null;
{
  const e = sponsorForm;
  sponsorForm = function (t, a) {
    SP_STOP_ID = a || null;
    const n = e.apply(this, arguments);
    if (a) {
      const s = document.getElementById("sNat"),
        i = s && s.closest("label");
      i &&
        i.insertAdjacentHTML(
          "afterend",
          `<label class="full sp-nat" for="sStop"><input type="checkbox" id="sStop"${spStop(t) ? " checked" : ""}${canWrite ? "" : " disabled"}><span><b>Geen sponsor meer in ${JAAR}</b></span></label>`,
        );
    }
    return n;
  };
}
(document.addEventListener(
  "click",
  (e) => {
    if (!e.target.closest("#spOk")) return;
    const t = document.getElementById("sStop");
    if (!t) return;
    const a = SP_STOP_ID && S.sponsors.get(SP_STOP_ID);
    if (!a) return;
    const n = new Set((a.stopJaren || []).map(Number));
    (t.checked ? n.add(JAAR) : n.delete(JAAR), (a.stopJaren = [...n].sort()));
  },
  !0,
),
  (function () {
    const e = () => "vbha_gelezen_" + ((typeof ME_NAME < "u" && ME_NAME) || "x"),
      t = () => {
        try {
          return JSON.parse(localStorage.getItem(e()) || "[]");
        } catch {
          return [];
        }
      },
      a = (h) => {
        try {
          localStorage.setItem(e(), JSON.stringify(h.slice(-400)));
        } catch {}
        m();
      },
      n = (h) => {
        const v = h.matches && h.matches("a") ? h : h.querySelector("a");
        return (
          ((v && v.getAttribute("href")) || "") +
          "|" +
          ((v && v.dataset && v.dataset.id) || "") +
          "|" +
          h.textContent.replace(/\s+/g, " ").trim().slice(0, 240)
        );
      },
      s = (h) => h.closest(".nm-i") || h.closest(".nmeld");
    let i = !1;
    const o = () => "vbha_dicht2_" + ((typeof ME_NAME < "u" && ME_NAME) || "x"),
      r = () => {
        try {
          const h = JSON.parse(localStorage.getItem(o()) || "[]");
          return Array.isArray(h) ? h : [];
        } catch {
          return [];
        }
      },
      l = (h) => {
        try {
          localStorage.setItem(o(), JSON.stringify(h.slice(-400)));
        } catch {}
        m();
      },
      d = (h) => {
        const v = h.querySelector(".nm-body");
        if (!v) return "";
        const f = [...v.querySelectorAll("b")].map((k) => k.dataset.t0 || k.textContent);
        return (f.length ? f.join("|") : v.textContent)
          .replace(/\d{1,2}\/\d{1,2}\/\d{2,4}/g, "")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 400);
      };
    let c = !1,
      u = !1,
      p = 0;
    async function g() {
      if (!(c || u || typeof SB > "u" || !SB || typeof ME > "u" || !ME)) {
        c = !0;
        try {
          const { data: h } = await SB.from("meldingen_gelezen").select("data").maybeSingle(),
            v = (h && h.data) || {};
          Array.isArray(v.verborgen) && dmZetVerb(v.verborgen, !0);
          const f = [...new Set([...t(), ...(v.gelezen || [])])],
            k = [...new Set([...r(), ...(v.dicht || [])])];
          try {
            (localStorage.setItem(e(), JSON.stringify(f.slice(-400))), localStorage.setItem(o(), JSON.stringify(k.slice(-400))));
          } catch {}
          ((u = !0), ((v.gelezen || []).length !== f.length || (v.dicht || []).length !== k.length) && m(), w());
        } catch {
        } finally {
          c = !1;
        }
      }
    }
    window.dmSync = () => m();
    function m() {
      u &&
        (clearTimeout(p),
        (p = setTimeout(async () => {
          try {
            await SB.from("meldingen_gelezen").upsert(
              { data: { gelezen: t().slice(-400), dicht: r().slice(-400), verborgen: dmVerb() }, gewijzigd: new Date().toISOString() },
              { onConflict: "user_id" },
            );
          } catch {}
        }, 800)));
    }
    appInterval(g, 3e3);
    function b(h, v) {
      const f = +h.dataset.n0,
        k = h.querySelector(".nm-body > b");
      if (!k || !f || v >= f || k.textContent === "Meldingen") return;
      k.dataset.t0 || (k.dataset.t0 = k.textContent);
      const y = k.dataset.t0;
      if (!new RegExp("(^|\\D)" + f + "(\\D|$)").test(y)) return;
      let j = y.replace(new RegExp("(^|\\D)" + f + "(?=\\D|$)"), "$1" + v);
      (v === 1 &&
        (j = j
          .replace(/^1 nieuwe leden hebben zich aangemeld/, "Er heeft zich een nieuw lid aangemeld")
          .replace(/^1 leden behaalden/, "Een lid behaalde")
          .replace(/Er zijn 1 transacties/, "Er is 1 transactie")
          .replace(/\b1 leden\b/, "1 lid")),
        k.textContent !== j && (k.textContent = j));
    }
    function w() {
      if (i || !document.querySelector(".nmeld")) return;
      const h = new Set(r());
      document.querySelectorAll(".nmeld").forEach((f) => {
        if (!f.closest(".modal")) {
          if (h.has(d(f))) {
            f.remove();
            return;
          }
          !f.querySelector(".nm-x") &&
            !f.dataset.dx &&
            ((f.dataset.dx = "1"),
            f.insertAdjacentHTML(
              "beforeend",
              `<button type="button" class="nm-x" data-dicht aria-label="Melding sluiten" title="Sluiten">${typeof ic == "function" ? ic("x") : "×"}</button>`,
            ));
        }
      });
      const v = new Set(t());
      document.querySelectorAll(".nmeld").forEach((f) => {
        if (f.closest(".modal")) return;
        const k = [...f.querySelectorAll(".nm-i")];
        if (k.length) {
          (f.dataset.n0 || (f.dataset.n0 = k.length),
            k.forEach((j) => {
              v.has(n(j)) && j.remove();
            }));
          const y = f.querySelectorAll(".nm-i").length;
          y ? b(f, y) : f.remove();
        } else v.has(n(f)) && f.remove();
      });
    }
    window.addEventListener(
      "click",
      (h) => {
        const v = h.target.closest("[data-dicht]");
        if (v) {
          (h.preventDefault(), h.stopPropagation());
          const z = v.closest(".nmeld");
          if (!z) return;
          const A = r(),
            E = d(z);
          (E && !A.includes(E) && A.push(E), l(A));
          const N = [...z.querySelectorAll(".nm-i")];
          if (N.length) {
            const B = t();
            for (const I of N) {
              const T = n(I);
              B.includes(T) || B.push(T);
            }
            a(B);
          }
          z.remove();
          return;
        }
        if (h.target.closest("[data-gl]")) {
          (h.preventDefault(),
            (i = !0),
            typeof render == "function" && render(),
            setTimeout(() => {
              i = !1;
            }, 800));
          return;
        }
        const k = h.target.closest(".nmeld a, .nmeld button");
        if (!k || k.closest(".modal") || k.closest("[data-nsd]")) return;
        const y = s(k);
        if (!y) return;
        const j = t(),
          M = n(y);
        (j.includes(M) || (j.push(M), a(j)),
          setTimeout(() => {
            if (y.isConnected) {
              const z = y.closest(".nmeld");
              (y.remove(), z && z !== y && !z.querySelector(".nm-i") && z.remove());
            }
          }, 400));
      },
      !0,
    );
    let x = 0;
    new MutationObserver(() => {
      if (!x) {
        x = 1;
        try {
          w();
        } finally {
          x = 0;
        }
      }
    }).observe(document.documentElement, { childList: !0, subtree: !0 });
  })());
function vrijHtml(e, t, a) {
  const n = a && a.jl && a.jl.vrijstelling,
    s = typeof canWrite > "u" || canWrite;
  return !s && !n
    ? ""
    : `<label class="sp-nat vrij-l" for="vrijC" style="margin-top:8px"><input type="checkbox" id="vrijC" data-vrij="${esc(t)}"${n ? " checked" : ""}${s ? "" : " disabled"}><span><b>Vrijstelling puntensysteem</b>${n && n.op ? `<small>Gegeven op ${esc(fmtDate(String(n.op).slice(0, 10)))}${n.door ? " door " + esc(n.door) : ""}.</small>` : ""}</span></label>
   `;
}
document.addEventListener("change", async (e) => {
  const t = e.target;
  if (t.dataset && t.dataset.vrij) {
    const a = t.dataset.vrij,
      n = t.checked,
      s = $("#vrijR");
    try {
      (await setJL(a, {
        vrijstelling: n ? { reden: (s && s.value.trim()) || "", op: new Date().toISOString(), door: ME_NAME || "" } : null,
      }),
        s && ((s.hidden = !n), n && s.focus()),
        toast(n ? `Vrijgesteld voor ${JAAR}: telt als goud in ${JAAR + 1}.` : "Vrijstelling ingetrokken."));
    } catch {
      ((t.checked = !n), toast("Bewaren lukte niet.", !0));
    }
    return;
  }
  if (t.dataset && t.dataset.vrijr) {
    const a = t.dataset.vrijr,
      n = S.jaarleden.get(JAAR + "_" + a) || {};
    if (!n.vrijstelling) return;
    try {
      (await setJL(a, { vrijstelling: { ...n.vrijstelling, reden: t.value.trim() } }), toast("Reden bewaard."));
    } catch {
      toast("Bewaren lukte niet.", !0);
    }
  }
});
function vrijLabels() {
  if (route() === "punten")
    for (const e of document.querySelectorAll('#body [data-act="toonLid"][data-id],#body [data-act="ptOpen"][data-id]')) {
      const t =
        e.dataset.act === "ptOpen"
          ? (e.querySelector("b") || {}).parentElement
          : e.tagName === "TR"
            ? e.querySelector(".dt-id") || e.firstElementChild
            : e;
      if (!t || t.querySelector(".vrij-tag")) continue;
      const a = S.jaarleden.get(JAAR + "_" + e.dataset.id);
      a &&
        a.vrijstelling &&
        t.insertAdjacentHTML("beforeend", ' <span class="vrij-tag" title="Vrijstelling puntensysteem">vrijgesteld</span>');
    }
}
{
  const e = VIEWS.punten.after;
  VIEWS.punten.after = function () {
    const t = e && e.apply(this, arguments);
    try {
      vrijLabels();
    } catch {}
    return t;
  };
}
{
  const e = document.createElement("style");
  ((e.textContent =
    ".vrij-tag{display:inline-block!important;margin:0 0 0 6px!important;padding:0 7px!important;min-height:0!important;height:auto!important;line-height:17px!important;border:0!important;border-radius:999px;background:var(--info-soft,#e8efff);color:var(--info,#2f5bd3);font-size:11px!important;font-weight:600;vertical-align:middle;white-space:nowrap;box-shadow:none!important}"),
    document.head.appendChild(e));
}
{
  const e = toonLid;
  toonLid = function () {
    const t = e.apply(this, arguments);
    try {
      const a = $("#lgOv"),
        n = a && a.closest(".fld") && a.closest(".fld").parentElement;
      if (!n || n.dataset.lfd) return t;
      n.dataset.lfd = "1";
      const s = [...n.children],
        i = s.find((p) => /^Lidgeld \d{4}/.test(p.textContent.trim())),
        o = a.closest(".fld"),
        r = s.find((p) => /^Punten \d{4}/.test(p.textContent.trim())),
        l = n.querySelector(".vrij-l"),
        d = (p, g) => {
          if (!p) return "";
          const m = p.querySelector("b"),
            b = m ? m.textContent : g,
            w = p.cloneNode(!0),
            x = w.querySelector("b");
          x && x.remove();
          let h = w.innerHTML.replace(/^\s*:?\s*(&nbsp;)?\s*/, "").replace(/^:\s*/, "");
          return `<div class="lf-k"><span class="lf-t">${esc(b)}</span><span class="lf-w">${h}</span></div>`;
        },
        c = document.createElement("div");
      ((c.className = "lf-blok"), (c.innerHTML = d(i, "Lidgeld")), o && c.append(o));
      const u = document.createElement("div");
      if (((u.className = "lf-blok"), r)) {
        const p = r.textContent.match(/:\s*(\d+)/),
          g = r.querySelector(".medal,.badge");
        u.innerHTML = `<div class="lf-k"><span class="lf-t">${esc((r.querySelector("b") || {}).textContent || "Punten")}</span><span class="lf-w">${p ? `<b class="lf-pt">${p[1]} pt</b>` : ""}${g ? g.outerHTML : ""}</span></div>`;
      }
      (l && ((l.style.marginTop = ""), u.append(l)), (n.innerHTML = ""), (n.style.gap = "12px"), n.append(c), (r || l) && n.append(u));
    } catch (a) {
      console.warn(a);
    }
    return t;
  };
}
{
  const e = document.createElement("style");
  ((e.textContent = `.lf-blok{border:1px solid var(--border-subtle,var(--line));border-radius:12px;padding:14px 16px;display:flex;flex-direction:column;gap:12px;background:var(--bg-surface,#fff)}
.lf-k{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}.lf-t{font-weight:600;font-size:15px}.lf-w{display:inline-flex;align-items:center;gap:8px;color:var(--text-secondary)}.lf-pt{color:var(--text-primary);font-weight:600;font-variant-numeric:tabular-nums}
.lf-blok .fld{margin:0}.lf-blok .vrij-l{margin:0!important;border:0!important;padding:0!important;background:none!important;box-shadow:none!important}`),
    document.head.appendChild(e));
}
const WJ_MND = ["januari", "februari", "maart", "april", "mei", "juni", "juli", "augustus", "september", "oktober", "november", "december"];
function wjCfg() {
  const e = cfg().overlopend || {};
  return { cats: Array.isArray(e.cats) ? e.cats : ["Kalenders", "Sponsoring"], maand: Number(e.maand) || 5 };
}
function wjVan(e, t) {
  if (((t = Number(t ?? e.jaar)), e.werkjaar)) return Number(e.werkjaar);
  if (e.categorie === "Lidgeld" && e.lidgeldJaar) return Number(e.lidgeldJaar);
  const a = wjCfg();
  return a.cats.includes(e.categorie) && e.datum && Number(String(e.datum).slice(5, 7)) < a.maand ? t - 1 : t;
}
function catKey(e, t) {
  const a = e.categorie || "(geen categorie)";
  if (!e.categorie) return a;
  const n = wjVan(e, t);
  return n !== Number(t ?? e.jaar) ? a + " " + n : a;
}
function wjLabels(e, t) {
  for (const a of Object.keys(e)) {
    const n = a.match(/^(.*) (\d{4})$/);
    n && e[n[1]] && !e[n[1] + " " + t] && ((e[n[1] + " " + t] = e[n[1]]), delete e[n[1]]);
  }
  return e;
}
function catMatch(e, t) {
  const a = e.categorie || "(geen categorie)";
  return a === t ? !0 : e.categorie ? catKey(e) === t || a + " " + wjVan(e) === t : !1;
}
function wjPill(e) {
  if (!e.categorie) return "";
  const t = wjVan(e);
  return t !== Number(e.jaar)
    ? ` <span class="pill neutral" title="Hoort bij werkjaar ${t}${e.werkjaar ? " (manueel gekozen)" : ""}">${t}</span>`
    : "";
}
function wjPaneel() {
  const e = wjCfg(),
    t = JAAR,
    a = [...S.boekingen.values()].filter((s) => s.categorie && (e.cats.includes(s.categorie) || s.werkjaar)),
    n = [];
  for (const s of [...new Set(a.map((i) => i.categorie))].sort((i, o) => i.localeCompare(o, "nl")))
    for (const i of [t - 1, t]) {
      const o = a.filter((c) => c.categorie === s && wjVan(c) === i);
      if (!o.length) continue;
      const r = (c) => o.filter((u) => Number(u.jaar) === c).reduce((u, p) => u + (p.richting === "uit" ? -p.bedrag : p.bedrag), 0),
        l = [i - 1, i, i + 1].map((c) => [c, r(c), o.some((u) => Number(u.jaar) === c)]),
        d = l.reduce((c, u) => c + u[1], 0);
      n.push(
        `<tr><td><b>${esc(s)} ${i}</b></td><td class="small">${l
          .filter((c) => c[2])
          .map((c) => `${c[1] >= 0 ? "+" : "−"}${eur(Math.abs(c[1]))} <span class="muted">in ${c[0]}</span>`)
          .join("<br>")}</td><td class="num ${d >= 0 ? "in" : "out"}"><b>${d >= 0 ? "+" : "−"}${eur(Math.abs(d))}</b></td></tr>`,
      );
    }
  return n.length
    ? `<div class="panel"><div class="panel-h"><h2>Resultaat per werkjaar</h2><span class="grow"></span><span class="muted small">Overlopend: ${esc(e.cats.join(", "))} · vóór 1 ${WJ_MND[e.maand - 1]} = vorig werkjaar</span></div><div class="tw"><table class="rcards"><thead><tr><th>Werkjaar</th><th>Geboekt in</th><th class="num">Totaal</th></tr></thead><tbody>${n.join("")}</tbody></table></div></div>`
    : "";
}
function wjInstHtml(e) {
  const t = wjCfg(),
    a = canWrite ? "" : " disabled";
  return `<div class="pi-sec"><h4>Overlopende werkjaren</h4><div class="form"><div class="fld full"><span class="lbl">Categorieën die over de jaargrens lopen</span><div class="wj-cats" id="wjCats">${e.boekCategorieen.map((n) => `<label class="wj-cat"><input type="checkbox" value="${esc(n)}"${t.cats.includes(n) ? " checked" : ""}${a}><span>${esc(n)}</span></label>`).join("")}</div></div>
  <div class="fld"><label for="wjMaand">Nieuw werkjaar vanaf</label><select id="wjMaand"${a}>${WJ_MND.map((n, s) => `<option value="${s + 1}"${t.maand === s + 1 ? " selected" : ""}>1 ${n}</option>`).join("")}</select></div></div></div>`;
}
function wjInstVals() {
  const e = $("#wjCats");
  return e ? { cats: [...e.querySelectorAll("input:checked")].map((t) => t.value), maand: Number($("#wjMaand").value) || 5 } : null;
}
wjPaneel = function () {
  return "";
};
{
  const e = document.createElement("style");
  ((e.textContent = `.wj-cats{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:6px;margin:6px 0 4px}
.wj-cat{display:flex;align-items:center;gap:8px;padding:8px 10px;border:1px solid var(--line);border-radius:8px;font-weight:400!important;font-size:14px;cursor:pointer;background:var(--surface,#fff);min-width:0}
.wj-cat input{flex:none;margin:0;width:auto}.wj-cat span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.wj-cat:has(input:checked){border-color:var(--accent,#c0161f);background:var(--accent-soft,#fcebec)}`),
    document.head.appendChild(e));
}
const JB = { cache: new Map(), net: null },
  jbBasis = () => {
    const e = [...S.jaren.keys()].map(Number).filter(Boolean);
    return e.length ? Math.min(...e) : null;
  },
  jbIsAuto = (e) => {
    const t = jbBasis();
    return t != null && Number(e) > t && S.jaren.has(String(Number(e) - 1));
  };
function jbNet() {
  if (JB.net) return JB.net;
  const e = new Map();
  for (const t of S.boekingen.values()) {
    const a = Number(t.jaar);
    if (!a) continue;
    const n = e.get(a) || { kas: 0, rek: 0 },
      s = (t.richting === "uit" ? -1 : 1) * (Number(t.bedrag) || 0);
    (t.rekening === "Kas" ? (n.kas += s) : (n.rek += s), e.set(a, n));
  }
  return ((JB.net = e), e);
}
function jbAuto(e) {
  if (((e = Number(e)), !jbIsAuto(e))) return {};
  if (typeof loaded < "u" && loaded.has && !loaded.has("boekingen")) return {};
  if (JB.cache.has(e)) return JB.cache.get(e);
  const t = jaarCfg(e - 1),
    a = jbNet().get(e - 1) || { kas: 0, rek: 0 },
    n = {
      beginKas: Math.round(((Number(t.beginKas) || 0) + a.kas) * 100) / 100,
      beginRekening: Math.round(((Number(t.beginRekening) || 0) + a.rek) * 100) / 100,
    };
  return (JB.cache.set(e, n), n);
}
{
  const e = render;
  render = function () {
    return (JB.cache.clear(), (JB.net = null), e.apply(this, arguments));
  };
}
{
  let e = "";
  appInterval(async () => {
    try {
      if (typeof ROL > "u" || ROL !== "admin" || !S.jaren.size || !S.boekingen.size || !(loaded.has("boekingen") && loaded.has("jaren")))
        return;
      let t = 0;
      for (const n of S.boekingen.values())
        t += (Number(n.bedrag) || 0) * (n.richting === "uit" ? -1 : 1) * (n.rekening === "Kas" ? 3 : 1) + (Number(n.jaar) || 0);
      const a =
        S.boekingen.size +
        "|" +
        t.toFixed(2) +
        "|" +
        S.jaren.size +
        "|" +
        [...S.jaren.values()].map((n) => n.beginKas + "/" + n.beginRekening).join(",");
      if (a === e) return;
      ((e = a), JB.cache.clear(), (JB.net = null));
      for (const n of [...S.jaren.keys()].sort()) {
        const s = Number(n);
        if (!jbIsAuto(s)) continue;
        const i = jbAuto(s),
          o = S.jaren.get(n) || {};
        if (
          Math.abs((Number(o.beginKas) || 0) - i.beginKas) > 0.004 ||
          Math.abs((Number(o.beginRekening) || 0) - i.beginRekening) > 0.004
        ) {
          const { id: r, ...l } = o;
          await write("jaren", n, { ...l, beginKas: i.beginKas, beginRekening: i.beginRekening });
        }
      }
    } catch {}
  }, 2e4);
}
{
  const e = document.createElement("style");
  ((e.textContent =
    ".jb-v{padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:var(--soft,#f4f4f5);font-weight:600;font-variant-numeric:tabular-nums;text-align:right}"),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent =
    ".jb-ro{background:var(--soft,#f4f4f5)!important;color:var(--ink)!important;border-color:var(--line)!important;font-weight:600;pointer-events:none;box-shadow:none!important}"),
    document.head.appendChild(e));
}
function kfkGroepen(e) {
  const t = [];
  for (const a of String(e || "").split(/\n+/)) {
    const n = a.trim().match(/^(\d{4})(?:\s*[-–]\s*(\d{4}))?\s*:\s*(.*)$/);
    if (!n) continue;
    const s = Number(n[1]),
      i = Number(n[2] || n[1]),
      o = n[3],
      r = o.match(/(\d+(?:[.,]\d{1,2})?)\s*(?:eur|euro|€)/i) || o.match(/€\s*(\d+(?:[.,]\d{1,2})?)/);
    t.push({
      van: Math.min(s, i),
      tot: Math.max(s, i),
      label: n[2] ? Math.min(s, i) + "–" + Math.max(s, i) : String(s),
      tekst: o.trim(),
      bedrag: r ? Number(r[1].replace(",", ".")) : null,
      vbha: !r && /vbha|voorzien/i.test(o),
    });
  }
  return t;
}
function kfVbKost() {
  const e = kfCfg();
  if (e.cadeauVbha != null && e.cadeauVbha !== "") return Number(e.cadeauVbha);
  const t = [...(S.config || new Map()).entries()]
    .filter(([a, n]) => /^kf_\d{4}$/.test(a) && Number(a.slice(3)) < Number(JAAR) && n && n.cadeauVbha != null && n.cadeauVbha !== "")
    .sort((a, n) => n[0].localeCompare(a[0]));
  return t.length ? Number(t[0][1].cadeauVbha) : null;
}
function kfKost() {
  const e = kfCfg(),
    t = kfStats(),
    a = typeof kfMailCfg == "function" ? kfMailCfg() : {},
    n = kfkGroepen(a.groepen),
    s = kfVbKost(),
    i = n.map((c) => ({ ...c, n: 0, prijs: c.bedrag != null ? c.bedrag : c.vbha ? s : null })),
    o = { n: 0, label: "Geen groep" },
    r = { n: 0 };
  for (const c of t.L)
    for (const u of c.kinderen || []) {
      const p = kfLeeftijd(u.geb, e.datum);
      if (p != null && p > e.leeftijd) continue;
      if (!u.geb) {
        r.n++;
        continue;
      }
      const g = Number(String(u.geb).slice(0, 4)),
        m = i.find((b) => g >= b.van && g <= b.tot);
      m ? m.n++ : o.n++;
    }
  let l = 0,
    d = 0;
  for (const c of i) c.n && (c.prijs == null ? (d += c.n) : (l += c.n * c.prijs));
  return ((d += o.n + r.n), { rij: i, los: o, onb: r, tot: Math.round(l * 100) / 100, zonder: d, cadeaus: t.cadeau, vb: s });
}
function kfkTile() {
  const e = kfKost(),
    t = e.cadeaus - e.zonder > 0 ? e.tot / (e.cadeaus - e.zonder) : 0;
  return `<div class="tile"><span class="lbl">Voorziene kost cadeaus</span><span class="val">${eur(e.tot)}</span>${e.zonder ? `<span class="hint"><b style="color:var(--warn,#b45309)">${e.zonder} zonder bedrag</b></span>` : ""}</div>`;
}
function kfkPaneel() {
  const e = kfKost(),
    t = e.rij.filter((s) => s.n || s.prijs != null);
  if (!t.length && !e.zonder) return "";
  const a = (s, i, o, r) =>
    `<div class="kfk-r"><div><b>${s}</b><small>${i}</small></div><span class="kfk-b">${r ? '<span class="pill warn">geen bedrag</span>' : `<b>${o}</b>`}</span></div>`;
  return `<div class="panel"><div class="panel-h"><h2>Voorziene kost cadeaus</h2></div><div class="kfk">${t.map((s) => a(esc(s.label), `${s.n}${s.prijs != null ? " × " + eur(s.prijs) : " " + (s.n === 1 ? "cadeau" : "cadeaus")}${s.tekst && /vbha/i.test(s.tekst) ? " · VBHA" : s.tekst && !/eur|€/i.test(s.tekst) ? " · " + esc(s.tekst) : ""}`, s.prijs != null ? eur(s.n * s.prijs) : "", s.prijs == null && s.n)).join("") + (e.onb.n ? a("Geboortedatum onbekend", `${e.onb.n} ${e.onb.n === 1 ? "cadeau" : "cadeaus"}`, "", !0) : "")}
   <div class="kfk-r kfk-t"><div><b>Totaal</b><small>${e.cadeaus} ${e.cadeaus === 1 ? "cadeau" : "cadeaus"}</small></div><span class="kfk-b"><b>${eur(e.tot)}</b></span></div></div></div>`;
}
{
  const e = VIEWS.kinderfeest;
  ((VIEWS.kinderfeest = function () {
    const t = e.apply(this, arguments),
      a = t.body;
    return (
      (t.body = function () {
        let n = String(a.apply(this, arguments));
        ((n = n.replace(/(<div class="tiles"><div class="tile hero">[\s\S]*?<\/span><\/div>)/, (i) => i + kfkTile())),
          (n = n.replace('<div class="tiles"><div class="tile hero">', '<div class="tiles kf-tl"><div class="tile hero">')));
        const s = n.indexOf('<div class="bar"><div class="search">');
        return (s >= 0 && (n = n.slice(0, s) + kfkPaneel() + n.slice(s)), n);
      }),
      t
    );
  }),
    Object.assign(VIEWS.kinderfeest, e));
}
{
  const e = kfInst;
  kfInst = function () {
    e.apply(this, arguments);
    const t = $("#kmG");
    if (!t) return;
    const a = kfCfg(),
      n = canWrite ? "" : " disabled";
    t.closest(".fld").insertAdjacentHTML(
      "afterend",
      `<div class="fld"><label for="kfVb">Kost cadeau voorzien door VBHA</label><div class="sfx"><input id="kfVb" type="number" min="0" step="0.01" inputmode="decimal" value="${a.cadeauVbha != null ? esc(a.cadeauVbha) : ""}"${n}><span>€ per kind</span></div><span class="help">Voor de groep waarvoor de vriendenkring zelf het cadeau koopt.</span></div>`,
    );
    const s = $("#kiOk");
    if (!s || !s.onclick) return;
    const i = s.onclick;
    s.onclick = async function (o) {
      const r = $("#kfVb").value.trim(),
        l = "kf_" + JAAR,
        d = S.config.get(l) || {};
      return (S.config.set(l, { ...d, id: l, cadeauVbha: r === "" ? null : Math.max(0, num(r)) }), i.call(this, o));
    };
  };
}
{
  const e = document.createElement("style");
  ((e.textContent = `.kfk{display:flex;flex-direction:column}.kfk-r{display:flex;align-items:center;gap:12px;padding:12px 20px;border-top:1px solid var(--line)}.kfk-r:first-child{border-top:0}
.kfk-r>div{flex:1;min-width:0}.kfk-r b{display:block}.kfk-r small{display:block;color:var(--muted);font-size:13px;margin-top:2px}.kfk-b{white-space:nowrap;text-align:right}.kfk-t{background:var(--soft,#f6f6f7)}
.tiles.kf-tl{grid-template-columns:repeat(2,minmax(0,1fr))}.tiles.kf-tl .tile.hero{grid-column:auto}
@media(max-width:640px){.kfk-r{padding:10px 16px}.tiles.kf-tl .val{font-size:26px}}`),
    document.head.appendChild(e));
}
const PUNTEN_START = () => Number((S.config.get("algemeen") || {}).puntenStart) || 2026;
function stNuVan(e, t, a, n) {
  if (!t || !t.ok) return "niet actief";
  if (e.categorie === "Erewacht" || isEreVoorzitter(e)) return "GOUD";
  const s = a - 1;
  if (s < PUNTEN_START()) return "GOUD";
  const i = S.jaarleden.get(s + "_" + e.id) || {};
  if (i.vrijstelling) return "GOUD";
  const o = n.gewichten,
    r =
      (i.kaarten || 0) * o.kaarten +
      (i.kalUitgevoerd || 0) * o.kalenders +
      (i.shifts || 0) * o.shifts +
      (Number(i.shiftPt) || 0) +
      (i.vergaderingen || 0) * o.vergaderingen +
      (i.extraPunten || 0);
  return r < (n.drempels.brons || 0) ? "GEEN" : r < n.drempels.zilver ? "BRONS" : r < n.drempels.goud ? "ZILVER" : "GOUD";
}
UI.ledenStJ = "nu";
const stL = (e) => (UI.ledenStJ === "volgend" ? e.status : e.statusNu || e.status);
function stJaarSeg() {
  return "";
}
document.addEventListener("click", (e) => {
  const t = e.target.closest('[data-act="ledenStJ"]');
  t && ((UI.ledenStJ = t.dataset.v), render(!0));
});
function stDonut(e, t) {
  const a = typeof r27Aan == "function" && r27Aan(),
    n = (d) => (d === "GEEN" ? (a ? "Basis" : "Geen status") : d.charAt(0) + d.slice(1).toLowerCase()),
    s = ["GOUD", "ZILVER", "BRONS", ...(e.GEEN || a ? ["GEEN"] : [])],
    i = 54,
    o = 2 * Math.PI * i;
  let r = 0;
  const l = s
    .map((d) => {
      const c = t ? e[d] / t : 0,
        u = c * o,
        p =
          c > 0
            ? `<a href="#leden" data-stf="${d}"><circle r="${i}" cx="70" cy="70" fill="none" stroke="var(--${d.toLowerCase()})" stroke-width="22" stroke-dasharray="${u.toFixed(2)} ${(o - u).toFixed(2)}" stroke-dashoffset="${(-r).toFixed(2)}" transform="rotate(-90 70 70)"><title>${n(d)}: ${e[d]}</title></circle></a>`
            : "";
      return ((r += u), p);
    })
    .join("");
  return `<div class="st-donut"><svg viewBox="0 0 140 140" role="img" aria-label="Status van ${t} actieve leden: ${s.map((d) => n(d).toLowerCase() + " " + e[d]).join(", ")}"><circle r="${i}" cx="70" cy="70" fill="none" stroke="var(--line)" stroke-width="22"/>${l}<text x="70" y="72" text-anchor="middle" class="st-dn">${t}</text><text x="70" y="90" text-anchor="middle" class="st-dl">actief</text></svg>
   <div class="st-leg">${s
     .map((d) => {
       const c = t ? Math.round((e[d] / t) * 100) : 0,
         u = `var(--${d.toLowerCase()})`;
       return `<a class="st-r" href="#leden" data-stf="${d}" title="Toon de leden met status ${n(d).toLowerCase()}" style="--c:${u}"><div class="st-rt"><span>${n(d)}</span><b>${e[d]}</b></div><div class="st-rb"><i><em style="width:${c}%"></em></i><small>${c}%</small></div></a>`;
     })
     .join("")}</div></div>`;
}
{
  const e = document.createElement("style");
  ((e.textContent = `.st-leg .st-r{display:flex!important;flex-direction:column;gap:6px;padding:8px 12px;border-radius:10px;background:var(--soft,#f6f6f7);border-left:4px solid var(--c)}
.st-leg .st-rt{display:flex!important;grid-template-columns:none;gap:8px;align-items:baseline;justify-content:space-between;font-size:14px;font-weight:600}.st-rt b{font-size:20px;font-variant-numeric:tabular-nums}
.st-leg .st-rb{display:flex!important;grid-template-columns:none;align-items:center;gap:10px}.st-leg .st-rb i{flex:1;width:auto;height:6px;border-radius:99px;background:var(--line);overflow:hidden}.st-rb em{display:block;height:100%;background:var(--c);border-radius:99px}.st-rb small{width:34px;text-align:right;color:var(--muted);font-size:12px;font-variant-numeric:tabular-nums}
.st-donut{display:flex;align-items:center;gap:24px}.st-donut svg{width:150px;height:150px;flex:none}
.st-dn{font-size:26px;font-weight:700;fill:var(--ink);font-variant-numeric:tabular-nums}.st-dl{font-size:11px;fill:var(--muted)}
.st-leg{flex:1;min-width:0;display:flex;flex-direction:column;gap:10px}.st-leg>div:not(.st-r){display:grid;grid-template-columns:12px 1fr auto 44px;gap:10px;align-items:center;font-size:14.5px}
.st-leg i{width:12px;height:12px;border-radius:3px}.st-leg b{font-variant-numeric:tabular-nums}.st-leg small{color:var(--muted);text-align:right;font-variant-numeric:tabular-nums}
@media (max-width:640px){.st-donut{flex-wrap:nowrap;gap:16px}.st-donut svg{width:112px;height:112px}.st-leg{gap:8px}.st-leg div{grid-template-columns:10px 1fr auto 36px;gap:8px;font-size:14px}.st-leg i{width:10px;height:10px}}`),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent = `@media (max-width:640px){.st-donut{gap:12px}.st-donut svg{width:96px;height:96px}.st-leg{gap:6px}
 .st-leg .st-r{padding:5px 10px;gap:3px;border-left-width:3px;border-radius:8px}.st-leg .st-rt{font-size:13px}.st-leg .st-rt b{font-size:15px}.st-leg .st-rb i{height:4px}.st-leg .st-rb small{font-size:11px;width:30px}}`),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent = ".eq>.stackcol{display:flex;flex-direction:column;gap:16px}.eq>.stackcol>.panel:last-child{flex:1}"),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent = `.st-donut{gap:28px!important;justify-content:center}.st-donut svg{width:210px!important;height:210px!important}
.st-donut .st-leg{display:flex;flex-direction:column;gap:6px!important;flex:0 1 240px;max-width:240px}
.st-leg .st-r{padding:6px 10px!important;gap:3px!important;min-height:0!important;border-radius:8px}
.st-leg .st-rt{display:flex!important;justify-content:space-between!important;align-items:baseline;font-size:13px!important;text-align:left}.st-leg .st-rt b{font-size:16px!important}
.st-leg .st-rb{display:flex!important;align-items:center;gap:8px}.st-leg .st-rb small{font-size:11px!important}
@media (max-width:640px){.st-donut svg{width:150px!important;height:150px!important}.st-donut{gap:14px!important}.st-donut .st-leg{flex:1 1 auto}}`),
    document.head.appendChild(e));
}
UI.ledenStF = UI.ledenStF || "";
function stFiltSel() {
  return `<label class="select-filter"><span class="sr-only">Status</span><select class="sel" id="ledenStF"><option value="">Alle statussen</option>${["GOUD", "ZILVER", "BRONS", ...((jaarCfg(JAAR).drempels || {}).brons > 0 || (typeof r27Aan == "function" && r27Aan()) ? ["GEEN"] : [])].map((t) => `<option value="${t}"${UI.ledenStF === t ? " selected" : ""}>${t === "GEEN" ? (typeof r27Aan == "function" && r27Aan() ? "Basis" : "Geen status") : t.charAt(0) + t.slice(1).toLowerCase()}</option>`).join("")}</select></label>`;
}
(document.addEventListener("change", (e) => {
  e.target.id === "ledenStF" && ((UI.ledenStF = e.target.value), saveUI(), ($("#ledenList").innerHTML = ledenTable()));
}),
  document.addEventListener(
    "click",
    (e) => {
      const t = e.target.closest("[data-stf]");
      t &&
        ((UI.ledenStF = t.dataset.stf),
        (UI.ledenStJ = "nu"),
        (UI.ledenF = "alle"),
        (UI.ledenCat = ""),
        (UI.ledenQ = ""),
        saveUI(),
        location.hash === "#leden" && (e.preventDefault(), render(!0)));
    },
    !0,
  ));
{
  const e = document.createElement("style");
  ((e.textContent =
    "a.st-r{color:inherit;text-decoration:none;cursor:pointer;transition:background .15s}a.st-r:hover{background:var(--line)!important}.st-donut svg a circle{cursor:pointer;transition:opacity .15s}.st-donut svg a:hover circle{opacity:.8}"),
    document.head.appendChild(e));
}
((UI.puntStF = UI.puntStF || ""),
  document.addEventListener("change", (e) => {
    if (e.target.id !== "puntStF") return;
    ((UI.puntStF = e.target.value), saveUI());
    const t = $("#puntList");
    t && (t.innerHTML = puntTable());
  }));
const PT_SORT = [
  ["naam", "Sorteren: achternaam"],
  ["voornaam", "Sorteren: voornaam"],
  ["k:totaal", "Sorteren: punten"],
  ["k:status", "Sorteren: status"],
  ["k:kalUitgevoerd", "Sorteren: dozen"],
  ["k:shifts", "Sorteren: shifts"],
  ["k:vergaderingen", "Sorteren: vergaderingen"],
  ["k:kaarten", "Sorteren: kaarten"],
  ["k:extra", "Sorteren: extra"],
];
function ptSortSel() {
  const e = UI.puntSort === "totaal" ? "k:totaal" : UI.puntSort || "naam";
  return `<label class="select-filter only-sm"><span class="sr-only">Sorteren</span><select class="sel" id="puntSortSel">${PT_SORT.map(([t, a]) => `<option value="${t}"${e === t ? " selected" : ""}>${a}</option>`).join("")}</select></label>`;
}
document.addEventListener("change", (e) => {
  if (e.target.id !== "puntSortSel") return;
  const t = e.target.value;
  ((UI.puntSort = t), t.startsWith("k:") && (UI.puntDir = -1), saveUI());
  const a = $("#puntList");
  a && (a.innerHTML = puntTable());
});
{
  const e = NAV.find((t) => t.id === "boekhouding");
  if (e && !e.items.some((t) => t[0] === "begroting")) {
    const t = e.items.findIndex((a) => a[0] === "historiek");
    e.items.splice(t >= 0 ? t : e.items.length, 0, ["begroting", "Begroting"]);
  }
}
(ROUTES.some((e) => e[0] === "begroting") || ROUTES.push(["begroting", "Begroting"]),
  typeof BOEK_ROUTES < "u" && BOEK_ROUTES.add("begroting"),
  (ICON.begroting =
    '<rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 7h8M8 11h2M12 11h2M16 11h0M8 15h2M12 15h2M8 18.5h6"/>'));
const BG = { tab: null, focus: null, t: null, doc: null, jaar: null },
  BG_ALG = new Set(["Lidgeld", "Sponsoring", "Andere kosten", "Andere opbrengsten", "Bank- en verzekeringskosten"]),
  bgId = () => Math.random().toString(36).slice(2, 9),
  bgMag = () => canWrite;
function bgStandaard() {
  return (cfg().boekCategorieen || [])
    .filter((t) => !BG_ALG.has(t))
    .map((t) => ({ id: bgId(), naam: t, categorie: t, personen: 0, winst: 0, posten: [] }));
}
function bgDoc() {
  if (BG.jaar !== JAAR || !BG.doc) {
    const e = S.config.get("begroting_" + JAAR);
    ((BG.doc = e && Array.isArray(e.tabs) ? JSON.parse(JSON.stringify({ tabs: e.tabs })) : { tabs: bgStandaard(), nieuw: !0 }),
      (BG.jaar = JAAR));
  }
  return BG.doc;
}
function bgTab() {
  const e = bgDoc();
  let t = e.tabs.find((a) => a.id === BG.tab);
  return (t || ((t = e.tabs[0] || null), (BG.tab = t && t.id)), t);
}
const bgLijn = (e, t) => Math.round((e.pp ? Number(t.personen) || 0 : Number(e.aantal) || 0) * (Number(e.prijs) || 0) * 100) / 100;
function bgSom(e) {
  let t = 0,
    a = 0,
    n = 0,
    s = 0,
    i = 0;
  for (const o of e.posten || []) {
    const r = bgLijn(o, e);
    o.soort === "opbrengst" ? ((a += r), o.pp ? ((n += r), (i += Number(o.prijs) || 0)) : (s += r)) : (t += r);
  }
  return { k: Math.round(t * 100) / 100, o: Math.round(a * 100) / 100, r: Math.round((a - t) * 100) / 100, oPP: n, oVast: s, ppPrijs: i };
}
function bgWerkelijk(e) {
  if (!e.categorie) return null;
  let t = 0,
    a = 0,
    n = 0;
  for (const s of S.boekingen.values())
    s.categorie === e.categorie && wjVan(s) === JAAR && (n++, s.richting === "uit" ? (a += s.bedrag) : (t += s.bedrag));
  return { i: Math.round(t * 100) / 100, u: Math.round(a * 100) / 100, r: Math.round((t - a) * 100) / 100, n };
}
function bgBewaar(e) {
  clearTimeout(BG.t);
  const t = async () => {
    BG.t = null;
    const a = bgDoc();
    delete a.nieuw;
    try {
      await write("config", "begroting_" + JAAR, { tabs: a.tabs, gewijzigd: new Date().toISOString(), door: ME_NAME || "" });
    } catch {}
  };
  if (e) return t();
  BG.t = setTimeout(t, 700);
}
const bgE = (e) => `${e < 0 ? "−" : ""}${eur(Math.abs(e))}`;
function bgRij(e, t) {
  const a = bgMag() ? "" : " disabled",
    n = e.pp;
  return `<div class="bg-r" data-bgp="${esc(e.id)}">
    <input class="bg-n" data-bgf="naam" value="${esc(e.naam || "")}" placeholder="${e.soort === "opbrengst" ? "bv. Inkom" : "bv. Traiteur"}" aria-label="Omschrijving"${a}>
    <label class="bg-pp${n ? " on" : ""}" title="Het aantal volgt automatisch het aantal personen van de activiteit"><input type="checkbox" data-bgf="pp"${n ? " checked" : ""}${a}><span>per persoon</span></label>
    <div class="bg-a"><span class="bg-l">Aantal</span><input data-bgf="aantal" inputmode="decimal" value="${n ? esc(t.personen || 0) : esc(e.aantal ?? "")}" aria-label="Aantal"${n ? " disabled" : a}></div>
    <div class="bg-p"><span class="bg-l">Prijs</span><div class="sfx"><span>€</span><input data-bgf="prijs" inputmode="decimal" value="${esc(e.prijs ?? "")}" aria-label="Prijs per stuk"${a}></div></div>
    <b class="bg-t" data-bgtot>${eur(bgLijn(e, t))}</b>
    ${bgMag() ? `<button type="button" class="bg-x" data-bgact="weg" aria-label="Post verwijderen" title="Verwijderen">${ic("x")}</button>` : "<span></span>"}</div>`;
}
function bgBlok(e, t, a) {
  const n = (e.posten || []).filter((i) => (i.soort || "kost") === t),
    s = n.reduce((i, o) => i + bgLijn(o, e), 0);
  return `<div class="panel"><div class="panel-h"><h2>${a}</h2><span class="grow"></span><b class="${t === "kost" ? "out" : "in"}" data-bgsom="${t}">${eur(s)}</b></div><div class="panel-b bg-list">
    ${n.length ? '<div class="bg-r bg-kop" aria-hidden="true"><span>Omschrijving</span><span></span><span>Aantal</span><span>Prijs</span><span class="r">Totaal</span><span></span></div>' : ""}${n.map((i) => bgRij(i, e)).join("") || `<div class="bg-leeg">Nog geen ${t === "kost" ? "kosten" : "opbrengsten"} begroot.</div>`}
    ${bgMag() ? `<button type="button" class="btn sm" data-bgact="nieuw" data-soort="${t}">${ic("plus")}${t === "kost" ? "Kost" : "Opbrengst"} toevoegen</button>` : ""}</div></div>`;
}
function bgPP(e) {
  const t = bgSom(e),
    a = Number(e.personen) || 0,
    n = Number(e.winst) || 0,
    s = bgMag() ? "" : " disabled",
    i = a ? (t.k - t.oVast) / a : 0,
    o = a ? (t.k - t.oVast + n) / a : 0;
  return `<div class="panel"><div class="panel-h"><h2>Prijs per persoon</h2></div><div class="panel-b"><div class="bg-ppf">
    <div class="fld"><label for="bgN">Aantal personen</label><input id="bgN" data-bgt="personen" inputmode="numeric" value="${esc(e.personen || "")}" placeholder="bv. 250"${s}></div>
    <div class="fld"><label for="bgW">Gewenste winst</label><div class="sfx"><span>€</span><input id="bgW" data-bgt="winst" inputmode="decimal" value="${esc(e.winst || "")}" placeholder="0"${s}></div></div></div>
    <div class="bg-calc" data-bgcalc>${
      a
        ? `<div><span>Kost per persoon</span><b>${eur(t.k / a)}</b></div>
      <div><span>Prijs om quitte te spelen</span><b>${eur(Math.max(0, i))}</b></div>
      ${n ? `<div class="hl"><span>Prijs voor ${eur(n)} winst</span><b>${eur(Math.max(0, o))}</b></div>` : ""}
      ${t.ppPrijs ? `<div><span>Met je prijs van ${eur(t.ppPrijs)} per persoon</span><b class="${t.r >= 0 ? "in" : "out"}">${bgE(t.r)}</b></div>` : ""}`
        : '<p class="muted small" style="margin:0">Vul het aantal personen in om de prijs per persoon te berekenen. Een post met <span class="bg-chipt">per persoon</span> aangeduid telt dan automatisch mee met dat aantal.</p>'
    }</div></div></div>`;
}
function bgTiles(e) {
  const t = bgSom(e),
    a = bgWerkelijk(e);
  return `<div class="tiles" data-bgtiles><div class="tile"><span class="lbl">Begrote kosten</span><span class="val out">${eur(t.k)}</span></div><div class="tile"><span class="lbl">Begrote opbrengsten</span><span class="val in">${eur(t.o)}</span></div>
   <div class="tile hero"><span class="lbl">Begroot resultaat</span><span class="val">${bgE(t.r)}</span></div>
   <div class="tile"><span class="lbl">Werkelijk ${JAAR}</span><span class="val ${a && a.r < 0 ? "out" : "in"}">${a ? bgE(a.r) : "–"}</span><span class="hint">${a ? `${a.n} transacties` : "geen categorie gekozen"}</span></div></div>`;
}
((VIEWS.begroting = () => ({
  title: "Begroting",
  sub: "Begroting per activiteit " + JAAR,
  actions: bgMag()
    ? '<button class="btn iconbtn" data-bgact="beheer" title="Activiteiten beheren" aria-label="Activiteiten beheren">' +
      ic("instellingen") +
      "</button>"
    : "",
  body() {
    const e = bgDoc(),
      t = bgTab(),
      a = S.config.get("begroting_" + (JAAR - 1)),
      n = `<div class="bg-tabbar"><div class="bg-tl" role="tablist" aria-label="Activiteiten">${e.tabs.map((i) => `<button type="button" role="tab" aria-selected="${i.id === BG.tab}" class="bg-t1${i.id === BG.tab ? " on" : ""}" data-bgact="tab" data-id="${esc(i.id)}">${esc(i.naam)}</button>`).join("")}</div></div>`,
      s =
        e.nieuw && a && bgMag()
          ? `<div class="panel"><div class="panel-b" style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><span class="grow">Er is nog geen begroting voor ${JAAR}.</span><button class="btn sm" data-bgact="kopie">Begroting ${JAAR - 1} overnemen</button></div></div>`
          : "";
    return t
      ? n +
          s +
          `<div class="bar" style="margin:0"><b style="font-size:17px">${esc(t.naam)}</b><span class="grow"></span></div>` +
          bgTiles(t) +
          `<div class="bg-blokken">${bgBlok(t, "kost", "Kosten")}${bgBlok(t, "opbrengst", "Opbrengsten")}</div>` +
          bgPP(t)
      : n + '<div class="panel"><div class="empty">Nog geen activiteiten. Voeg er een toe via het tandwieltje rechtsboven.</div></div>';
  },
})),
  (VIEWS.begroting.after = () => {
    if (!BG.focus) return;
    const e = document.querySelector(BG.focus.sel);
    if (e && document.activeElement !== e) {
      e.focus();
      try {
        BG.focus.pos != null && e.setSelectionRange(BG.focus.pos, BG.focus.pos);
      } catch {}
    }
  }));
function bgHerreken() {
  const e = bgTab();
  if (!e) return;
  const t = $("[data-bgtiles]");
  t && (t.outerHTML = bgTiles(e));
  for (const n of $$("[data-bgp]")) {
    const s = (e.posten || []).find((i) => i.id === n.dataset.bgp);
    s &&
      ((n.querySelector("[data-bgtot]").textContent = eur(bgLijn(s, e))),
      s.pp && (n.querySelector('[data-bgf="aantal"]').value = e.personen || 0));
  }
  for (const n of ["kost", "opbrengst"]) {
    const s = $(`[data-bgsom="${n}"]`);
    s && (s.textContent = eur((e.posten || []).filter((i) => (i.soort || "kost") === n).reduce((i, o) => i + bgLijn(o, e), 0)));
  }
  const a = $("[data-bgcalc]");
  if (a) {
    const n = document.createElement("div");
    ((n.innerHTML = bgPP(e)), (a.innerHTML = n.querySelector("[data-bgcalc]").innerHTML));
  }
}
(document.addEventListener("focusin", (e) => {
  const t = e.target;
  if (!t.closest || !t.closest("#body")) return;
  const a = t.closest("[data-bgp]");
  BG.focus =
    t.dataset.bgf && a
      ? { sel: `[data-bgp="${a.dataset.bgp}"] [data-bgf="${t.dataset.bgf}"]` }
      : t.dataset.bgt
        ? { sel: `[data-bgt="${t.dataset.bgt}"]` }
        : null;
}),
  document.addEventListener("focusout", (e) => {
    e.target.dataset &&
      (e.target.dataset.bgf || e.target.dataset.bgt) &&
      setTimeout(() => {
        (!document.activeElement || (!(document.activeElement.dataset || {}).bgf && !(document.activeElement.dataset || {}).bgt)) &&
          (BG.focus = null);
      }, 0);
  }),
  document.addEventListener("input", (e) => {
    const t = e.target,
      a = bgTab();
    if (!a || route() !== "begroting") return;
    if (t.dataset.bgt) {
      ((a[t.dataset.bgt] = num(t.value)), BG.focus && (BG.focus.pos = t.selectionStart), bgHerreken(), bgBewaar());
      return;
    }
    const n = t.closest && t.closest("[data-bgp]");
    if (!n || !t.dataset.bgf) return;
    const s = (a.posten || []).find((o) => o.id === n.dataset.bgp);
    if (!s) return;
    const i = t.dataset.bgf;
    if (i === "naam") s.naam = t.value;
    else if (i === "pp") {
      ((s.pp = t.checked), renderBody(), bgBewaar());
      return;
    } else s[i] = t.value === "" ? "" : num(t.value);
    (BG.focus && (BG.focus.pos = t.selectionStart), bgHerreken(), bgBewaar());
  }),
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-bgact]");
    if (!t) return;
    const a = bgDoc(),
      n = bgTab(),
      s = t.dataset.bgact;
    if (s === "tab") {
      ((BG.tab = t.dataset.id), (BG.focus = null), renderBody());
      return;
    }
    if (bgMag()) {
      if (s === "nieuw" && n) {
        const i = { id: bgId(), soort: t.dataset.soort, naam: "", aantal: 1, prijs: "", pp: !1 };
        ((n.posten = n.posten || []).push(i), (BG.focus = { sel: `[data-bgp="${i.id}"] [data-bgf="naam"]` }), renderBody(), bgBewaar());
        return;
      }
      if (s === "weg" && n) {
        const i = t.closest("[data-bgp]").dataset.bgp;
        ((n.posten = n.posten.filter((o) => o.id !== i)), (BG.focus = null), renderBody(), bgBewaar());
        return;
      }
      if (s === "kopie") {
        const i = S.config.get("begroting_" + (JAAR - 1));
        if (!i) return;
        ((a.tabs = JSON.parse(JSON.stringify(i.tabs || []))),
          delete a.nieuw,
          (BG.tab = null),
          bgBewaar(!0),
          renderBody(),
          toast("Begroting " + (JAAR - 1) + " overgenomen."));
        return;
      }
      ((s === "tabNieuw" || s === "tabInst") && bgTabForm(s === "tabInst" ? n : null), s === "beheer" && bgBeheer());
    }
  }));
function bgTabForm(e) {
  const t = bgDoc(),
    a = cfg().boekCategorieen || [];
  (modal(
    e ? "Tabblad " + e.naam : "Activiteit toevoegen",
    `<form id="fBg" class="form">${fld("bgTn", "Naam", inp("bgTn", e ? e.naam : "", 'maxlength="60" placeholder="bv. In Vier en Vlam"'), "full")}
    ${fld("bgTc", "Categorie in de boekhouding", `<select id="bgTc"><option value="">Geen (geen vergelijking met werkelijk)</option>${a.map((s) => `<option${e && e.categorie === s ? " selected" : ""}>${esc(s)}</option>`).join("")}</select>`, "full")}
    <p class="full help" style="margin:0">De categorie wordt gebruikt om de begroting te vergelijken met de werkelijke transacties van werkjaar ${JAAR}.</p><div class="err full" id="bgTerr"></div></form>`,
    `${e ? '<button class="btn danger" id="bgTdel" style="margin-right:auto">Verwijderen</button>' : ""}<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="bgTok">Bewaren</button>`,
  ),
    ($("#bgTok").onclick = () => {
      const s = $("#bgTn").value.trim();
      if (!s) {
        $("#bgTerr").textContent = "Geef een naam.";
        return;
      }
      const i = $("#bgTc").value;
      if (e) ((e.naam = s), (e.categorie = i));
      else {
        const o = { id: bgId(), naam: s, categorie: i, personen: 0, winst: 0, posten: [] };
        (t.tabs.push(o), (BG.tab = o.id));
      }
      (closeModal(), bgBewaar(!0), renderBody());
    }));
  const n = $("#bgTdel");
  n &&
    (n.onclick = () =>
      confirmBox(`Tabblad <b>${esc(e.naam)}</b> met alle posten verwijderen?`, "Verwijderen", () => {
        ((t.tabs = t.tabs.filter((s) => s !== e)), (BG.tab = null), closeModal(), bgBewaar(!0), renderBody());
      }));
}
{
  const e = render;
  render = function (t) {
    return (
      S.config.get("begroting_" + JAAR) && BG.doc && BG.jaar === JAAR && !BG.focus && !BG.t && (BG.doc = null),
      e.apply(this, arguments)
    );
  };
}
document.addEventListener("click", (e) => {
  if (!e.target.closest('[data-act="bgPrint"]')) return;
  const t = bgDoc(),
    a = window.open("", "_blank");
  if (!a) return;
  const n = (s) => {
    const i = bgSom(s),
      o = (r) =>
        (s.posten || [])
          .filter((l) => (l.soort || "kost") === r)
          .map(
            (l) =>
              `<tr><td>${esc(l.naam || "")}</td><td class="n">${l.pp ? esc(s.personen || 0) + " p." : esc(l.aantal ?? "")}</td><td class="n">${eur(Number(l.prijs) || 0)}</td><td class="n">${eur(bgLijn(l, s))}</td></tr>`,
          )
          .join("");
    return `<h2>${esc(s.naam)}</h2><table><tr><th>Kosten</th><th class="n">Aantal</th><th class="n">Prijs</th><th class="n">Totaal</th></tr>${o("kost")}<tr class="t"><td colspan="3">Totaal kosten</td><td class="n">${eur(i.k)}</td></tr>
    <tr><th>Opbrengsten</th><th></th><th></th><th></th></tr>${o("opbrengst")}<tr class="t"><td colspan="3">Totaal opbrengsten</td><td class="n">${eur(i.o)}</td></tr><tr class="t"><td colspan="3">Begroot resultaat</td><td class="n">${bgE(i.r)}</td></tr></table>`;
  };
  (a.document.write(
    `<!doctype html><html lang="nl"><head><meta charset="utf-8"><title>Begroting ${JAAR}</title><style>body{font:13px/1.5 system-ui,sans-serif;margin:28px;color:#111}h1{font-size:20px}h2{font-size:15px;margin:22px 0 6px}table{border-collapse:collapse;width:100%}td,th{padding:4px 6px;border-bottom:1px solid #ddd;text-align:left}.n{text-align:right}.t td{font-weight:700}</style></head><body><h1>Begroting ${JAAR}</h1>${t.tabs.map(n).join("")}<script>print()<\/script></body></html>`,
  ),
    a.document.close());
});
{
  const e = document.createElement("style");
  ((e.textContent = `
.bg-tabbar{display:flex;align-items:flex-end;gap:12px;border-bottom:1px solid var(--line);margin:0 0 18px}
.bg-tl{display:flex;gap:2px;overflow-x:auto;scrollbar-width:none;flex:1;min-width:0;-webkit-mask-image:linear-gradient(90deg,#000 92%,transparent);mask-image:linear-gradient(90deg,#000 92%,transparent);padding-right:24px}.bg-tl::-webkit-scrollbar{display:none}
.bg-t1{flex:none;display:inline-flex;align-items:center;gap:6px;white-space:nowrap;background:none;border:0;border-bottom:3px solid transparent;margin-bottom:-1px;padding:10px 14px;font:inherit;font-size:14.5px;font-weight:500;color:var(--muted);cursor:pointer;border-radius:8px 8px 0 0}
.bg-t1:hover{color:var(--ink);background:var(--soft,#f1f1f2)}.bg-t1.on{color:var(--ink);font-weight:650;border-bottom-color:var(--accent,#c0161f)}
.bg-t1 svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.bg-sep{flex:none;width:1px;background:var(--line);margin:10px 6px}
.bg-plus{flex:none;margin-bottom:6px;display:inline-flex;align-items:center;gap:6px}.bg-plus svg{width:15px;height:15px}
@media (max-width:640px){.bg-tabbar{flex-direction:column-reverse;align-items:stretch;gap:8px}.bg-plus{align-self:flex-start;margin:0}}
.bg-blokken{display:flex;flex-direction:column;gap:16px;margin-bottom:16px}.bg-blokken>.panel{margin:0}
.bg-list{display:flex;flex-direction:column;gap:6px;align-items:flex-start}
.bg-r{display:grid;grid-template-columns:minmax(0,1fr) auto 72px 112px 96px 34px;gap:8px;align-items:center;width:100%}
.bg-kop{font-size:11.5px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:var(--muted);padding:0 2px 2px}.bg-kop .r{text-align:right}
.bg-r input:not([type=checkbox]){width:100%;min-width:0;height:38px;box-sizing:border-box;padding:0 10px;border:1px solid var(--line-strong,#ccced2);border-radius:8px;background:var(--surface,#fff);font:inherit;font-size:14.5px;color:var(--ink)}
.bg-r input:not([type=checkbox]):focus{outline:none;border-color:var(--ink);box-shadow:0 0 0 3px rgba(0,0,0,.06)}
.bg-r input:disabled{background:var(--soft,#f4f4f5);color:var(--muted)}
.bg-r [data-bgf=aantal],.bg-r [data-bgf=prijs]{text-align:right;font-variant-numeric:tabular-nums}
.bg-r .sfx{position:relative;display:block}.bg-r .sfx span{position:absolute;left:10px;top:50%;transform:translateY(-50%);color:var(--muted);font-size:13.5px;pointer-events:none}.bg-r .sfx input{padding-left:24px}
.bg-l{display:none}.bg-t{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap;font-size:15px}
.bg-pp{display:inline-flex;align-items:center;cursor:pointer;user-select:none}.bg-pp input{position:absolute;opacity:0;pointer-events:none}
.bg-pp span{display:inline-block;padding:7px 10px;border:1px solid var(--line-strong,#ccced2);border-radius:99px;font-size:12.5px;font-weight:500;color:var(--muted);white-space:nowrap;line-height:1}
.bg-pp.on span,.bg-pp input:checked+span{background:var(--accent-soft,#fcebec);border-color:var(--accent,#c0161f);color:var(--accent,#c0161f)}
.bg-pp input:focus-visible+span{outline:2px solid var(--ink);outline-offset:2px}
.bg-x{display:grid;place-items:center;width:34px;height:34px;border:0;background:none;color:var(--muted);cursor:pointer;border-radius:8px}.bg-x:hover{color:var(--bad,#b91c1c);background:var(--soft,#f3f4f6)}
.bg-x svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}
.bg-leeg{width:100%;padding:14px;border:1px dashed var(--line-strong,#ccced2);border-radius:10px;color:var(--muted);font-size:13.5px;text-align:center}
.bg-list>.btn{margin-top:4px}
.bg-chipt{display:inline-block;padding:2px 8px;border-radius:99px;background:var(--accent-soft,#fcebec);color:var(--accent,#c0161f);font-size:12px;font-weight:600}
.bg-ppf{display:grid;grid-template-columns:repeat(2,minmax(0,220px));gap:12px;margin-bottom:12px}
.bg-calc{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px}.bg-calc>div{border:1px solid var(--line);border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;gap:2px}
.bg-calc span{font-size:12.5px;color:var(--muted)}.bg-calc b{font-size:20px;font-variant-numeric:tabular-nums}.bg-calc small{font-size:11.5px;color:var(--muted)}.bg-calc .hl{border-color:var(--ink)}
@media (max-width:760px){.bg-kop{display:none}
 .bg-list{gap:0!important}.bg-r{grid-template-columns:auto 64px minmax(0,1fr) auto;grid-template-areas:"n n n x" "pp a p t";gap:6px 8px;padding:10px 0;border:0;border-bottom:1px solid var(--line);border-radius:0;background:none}
 .bg-r:last-child{border-bottom:0}.bg-n{grid-area:n}.bg-x{grid-area:x}.bg-pp{grid-area:pp;align-self:center}.bg-a{grid-area:a}.bg-p{grid-area:p}.bg-t{grid-area:t;text-align:right;font-size:14.5px;white-space:nowrap;align-self:center}
 .bg-l{display:none}.bg-r input:not([type=checkbox]){height:36px}.bg-pp span{font-size:12px;padding:3px 8px}.bg-ppf{grid-template-columns:1fr 1fr}
 [data-bgtiles].tiles{grid-template-columns:1fr 1fr;gap:10px}[data-bgtiles] .tile.hero{grid-column:auto}[data-bgtiles] .tile{padding:12px 14px}[data-bgtiles] .val{font-size:21px}[data-bgtiles] .lbl{font-size:13px}}`),
    document.head.appendChild(e));
}
function bgKopieData() {
  const e = bgDoc(),
    t = BG.tab === "__tot" ? null : [bgTab()].filter(Boolean),
    a = [],
    n = t ? `Begroting ${t[0].naam} ${JAAR}` : `Begroting ${JAAR} – alle activiteiten`;
  if (!t) {
    a.push(["Activiteit", "Kosten", "Opbrengsten", "Begroot resultaat", "Werkelijk"]);
    let c = 0,
      u = 0;
    for (const p of e.tabs) {
      const g = bgSom(p),
        m = bgWerkelijk(p);
      ((c += g.k), (u += g.o), a.push([p.naam, eur(g.k), eur(g.o), bgE(g.r), m ? bgE(m.r) : "–"]));
    }
    return (a.push(["Totaal", eur(c), eur(u), bgE(u - c), ""]), { tit: n, rows: a, extra: [] });
  }
  const s = t[0],
    i = bgSom(s),
    o = Number(s.personen) || 0,
    r = Number(s.winst) || 0;
  a.push(["Omschrijving", "Aantal", "Prijs", "Totaal"]);
  for (const c of ["kost", "opbrengst"]) {
    const u = (s.posten || []).filter((p) => (p.soort || "kost") === c);
    a.push([c === "kost" ? "KOSTEN" : "OPBRENGSTEN", "", "", ""]);
    for (const p of u) a.push([p.naam || "", p.pp ? o + " pers." : String(p.aantal ?? ""), eur(Number(p.prijs) || 0), eur(bgLijn(p, s))]);
    a.push([c === "kost" ? "Totaal kosten" : "Totaal opbrengsten", "", "", eur(c === "kost" ? i.k : i.o)]);
  }
  a.push(["Begroot resultaat", "", "", bgE(i.r)]);
  const l = [];
  o &&
    (l.push(
      ["Aantal personen", String(o)],
      ["Kost per persoon", eur(i.k / o)],
      ["Prijs om quitte te spelen", eur(Math.max(0, (i.k - i.oVast) / o))],
    ),
    r && l.push([`Prijs voor ${eur(r)} winst`, eur(Math.max(0, (i.k - i.oVast + r) / o))]));
  const d = bgWerkelijk(s);
  return (d && l.push([`Werkelijk resultaat ${JAAR}`, bgE(d.r)]), { tit: n, rows: a, extra: l });
}
async function bgKopieer() {
  const { tit: e, rows: t, extra: a } = bgKopieData(),
    n = (r) => /^(KOSTEN|OPBRENGSTEN|Totaal|Begroot resultaat|Omschrijving|Activiteit)/.test(r[0]),
    s = (r, l, d) =>
      `<td style="border:1px solid #bbb;padding:4px 8px;${l ? "text-align:right;" : ""}${d ? "font-weight:bold;" : ""}">${esc(r)}</td>`,
    i = `<p><b>${esc(e)}</b></p><table style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:10pt">${t.map((r) => `<tr>${r.map((l, d) => s(l, d, n(r))).join("")}</tr>`).join("")}</table>${a.length ? `<table style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:10pt;margin-top:8px">${a.map((r) => `<tr>${s(r[0], 0, !1)}${s(r[1], 1, !0)}</tr>`).join("")}</table>` : ""}`,
    o = [e, "", ...t.map((r) => r.join("	").replace(/\t+$/, "")), ...(a.length ? ["", ...a.map((r) => r.join(": "))] : [])].join(`
`);
  try {
    (window.ClipboardItem && navigator.clipboard.write
      ? await navigator.clipboard.write([
          new ClipboardItem({ "text/html": new Blob([i], { type: "text/html" }), "text/plain": new Blob([o], { type: "text/plain" }) }),
        ])
      : await navigator.clipboard.writeText(o),
      toast("Gekopieerd. Plak het in je verslag: in Word of Google Docs komt het als tabel."));
  } catch {
    prompt("Kopieer de begroting:", o);
  }
}
{
  const e = VIEWS.begroting;
  ((VIEWS.begroting = function () {
    const t = e.apply(this, arguments);
    return ((t.actions = '<button class="btn" data-act="bgKopie">' + ic("copy") + "Kopiëren</button>" + t.actions), t);
  }),
    Object.assign(VIEWS.begroting, e));
}
document.addEventListener("click", (e) => {
  e.target.closest('[data-act="bgKopie"]') && bgKopieer();
});
{
  const e = VIEWS.begroting.after;
  VIEWS.begroting.after = function () {
    const t = e && e.apply(this, arguments),
      a = document.querySelector(".bg-tl .bg-t1.on");
    if (a) {
      const n = a.parentElement,
        s = a.offsetLeft - n.offsetLeft;
      (s < n.scrollLeft || s + a.offsetWidth > n.scrollLeft + n.clientWidth) && (n.scrollLeft = s - 16);
    }
    return t;
  };
}
function bgBeheer() {
  const e = bgDoc(),
    t = (
      a,
      n,
    ) => `<div class="bgb-r" data-bgb="${esc(a.id)}"><span class="bgb-n"><b>${esc(a.naam)}</b><small>${a.categorie ? "categorie " + esc(a.categorie) : "geen categorie"}${(a.posten || []).length ? " · " + a.posten.length + " post" + (a.posten.length === 1 ? "" : "en") : ""}</small></span>
    <button type="button" class="btn sm iconbtn" data-bgb-op="op" title="Naar voren"${n ? "" : " disabled"}>↑</button><button type="button" class="btn sm iconbtn" data-bgb-op="neer" title="Naar achteren"${n < e.tabs.length - 1 ? "" : " disabled"}>↓</button>
    <button type="button" class="btn sm iconbtn" data-bgb-op="wijzig" title="Wijzigen">${ic("potlood")}</button><button type="button" class="btn sm iconbtn danger" data-bgb-op="weg" title="Verwijderen">${ic("x")}</button></div>`;
  (modal(
    "Activiteiten " + JAAR,
    `<p class="muted small" style="margin:0 0 12px">Elke activiteit is een tabblad in de begroting.</p><div class="bgb-l">${e.tabs.map(t).join("") || '<div class="bg-leeg">Nog geen activiteiten.</div>'}</div>
    <div class="bgb-nw"><input id="bgbN" maxlength="60" placeholder="Nieuwe activiteit, bv. Familiedag"><button type="button" class="btn primary" id="bgbAdd">${ic("plus")}Toevoegen</button></div>`,
    '<button class="btn" data-act="closeModal">Sluiten</button>',
  ),
    ($("#bgbAdd").onclick = async () => {
      const a = bgDoc(),
        n = $("#bgbN").value.trim();
      if (!n) {
        $("#bgbN").focus();
        return;
      }
      const i = (cfg().boekCategorieen || []).find((r) => norm(r) === norm(n)) || "",
        o = { id: bgId(), naam: n, categorie: i, personen: 0, winst: 0, posten: [] };
      (a.tabs.push(o),
        (BG.tab = o.id),
        await bgBewaar(!0),
        renderBody(),
        bgBeheer(),
        setTimeout(() => {
          const r = $("#bgbN");
          r && r.focus();
        }, 50));
    }),
    ($("#bgbN").onkeydown = (a) => {
      a.key === "Enter" && (a.preventDefault(), $("#bgbAdd").click());
    }),
    document.querySelectorAll("[data-bgb-op]").forEach(
      (a) =>
        (a.onclick = async () => {
          const n = bgDoc(),
            s = a.closest("[data-bgb]").dataset.bgb,
            i = n.tabs.findIndex((l) => l.id === s),
            o = n.tabs[i],
            r = a.dataset.bgbOp;
          if (r === "op" && i > 0)
            (([n.tabs[i - 1], n.tabs[i]] = [n.tabs[i], n.tabs[i - 1]]), await bgBewaar(!0), renderBody(), bgBeheer());
          else if (r === "neer" && i < n.tabs.length - 1)
            (([n.tabs[i + 1], n.tabs[i]] = [n.tabs[i], n.tabs[i + 1]]), await bgBewaar(!0), renderBody(), bgBeheer());
          else if (r === "wijzig") bgTabForm(o);
          else if (r === "weg") {
            const l = (o.posten || []).length,
              d = async () => {
                (closeModal(),
                  n.tabs.splice(i, 1),
                  BG.tab === s && (BG.tab = null),
                  await bgBewaar(!0),
                  renderBody(),
                  bgBeheer(),
                  toast(`"${o.naam}" verwijderd.`));
              };
            l ? confirmBox(`<b>${esc(o.naam)}</b> heeft ${l} post${l === 1 ? "" : "en"}. Toch verwijderen?`, "Verwijderen", d) : d();
          }
        }),
    ));
}
{
  const e = document.createElement("style");
  ((e.textContent = `.bgb-l{display:flex;flex-direction:column;gap:6px;margin-bottom:14px}
.bgb-r{display:flex;align-items:center;gap:6px;padding:8px 10px;border:1px solid var(--line);border-radius:10px;background:var(--surface,#fff)}.bgb-n{flex:1;min-width:0;display:flex;flex-direction:column}.bgb-n small{color:var(--muted);font-size:12px}
.bgb-r .iconbtn svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}.bgb-r .danger{color:var(--bad,#b91c1c)}
.bgb-nw{display:flex;gap:8px}.bgb-nw input{flex:1;min-width:0;height:38px;padding:0 10px;border:1px solid var(--line-strong,#ccced2);border-radius:8px;font:inherit}`),
    document.head.appendChild(e));
}
{
  const e = bgBeheer;
  bgBeheer = function () {
    (e.apply(this, arguments), typeof voetExport == "function" && voetExport("bgExport", "Exporteren"));
  };
}
function bgExport() {
  const e = bgDoc(),
    t = XLSX.utils.book_new(),
    a = (l) => Math.round((Number(l) || 0) * 100) / 100,
    n = e.tabs.map((l) => {
      const d = bgSom(l),
        c = bgWerkelijk(l);
      return {
        Activiteit: l.naam,
        Categorie: l.categorie || "",
        Personen: Number(l.personen) || 0,
        "Begrote kosten": d.k,
        "Begrote opbrengsten": d.o,
        "Begroot resultaat": d.r,
        "Werkelijke inkomsten": c ? c.i : "",
        "Werkelijke kosten": c ? c.u : "",
        "Werkelijk resultaat": c ? c.r : "",
      };
    }),
    s = n.reduce(
      (l, d) => ({
        k: l.k + d["Begrote kosten"],
        o: l.o + d["Begrote opbrengsten"],
        r: l.r + d["Begroot resultaat"],
        w: l.w + (Number(d["Werkelijk resultaat"]) || 0),
      }),
      { k: 0, o: 0, r: 0, w: 0 },
    );
  n.push({
    Activiteit: "Totaal",
    Categorie: "",
    Personen: "",
    "Begrote kosten": a(s.k),
    "Begrote opbrengsten": a(s.o),
    "Begroot resultaat": a(s.r),
    "Werkelijke inkomsten": "",
    "Werkelijke kosten": "",
    "Werkelijk resultaat": a(s.w),
  });
  const i = (l) =>
      Object.keys(l[0] || { a: 1 }).map((d) => ({
        wch: Math.min(40, Math.max(10, d.length + 2, ...l.map((c) => String(c[d] ?? "").length))),
      })),
    o = XLSX.utils.json_to_sheet(n);
  ((o["!cols"] = i(n)), XLSX.utils.book_append_sheet(t, o, "Overzicht " + JAAR));
  const r = new Set();
  for (const l of e.tabs) {
    const d = (l.posten || []).map((p) => ({
      Soort: p.soort === "opbrengst" ? "Opbrengst" : "Kost",
      Omschrijving: p.naam || "",
      "Per persoon": p.pp ? "ja" : "",
      Aantal: p.pp ? Number(l.personen) || 0 : Number(p.aantal) || 0,
      Prijs: a(p.prijs),
      Totaal: bgLijn(p, l),
    }));
    if (!d.length) continue;
    let c =
      String(l.naam || "Activiteit")
        .replace(/[\\\/?*\[\]:]/g, "")
        .slice(0, 28) || "Activiteit";
    for (; r.has(c); ) c = c.slice(0, 26) + "_" + r.size;
    r.add(c);
    const u = XLSX.utils.json_to_sheet(d);
    ((u["!cols"] = i(d)), XLSX.utils.book_append_sheet(t, u, c));
  }
  (save(`VBHA_Begroting_${JAAR}.xlsx`, XLSX.write(t, { type: "array", bookType: "xlsx" })), toast("Begroting geëxporteerd."));
}
document.addEventListener(
  "click",
  (e) => {
    if (e.target.closest('[data-act="bgExport"]')) {
      (e.preventDefault(), e.stopPropagation());
      try {
        bgExport();
      } catch (a) {
        toast(a.message, !0);
      }
    }
  },
  !0,
);
{
  const e = NAV.find((t) => t.id === "communicatie");
  e && !e.items.some((t) => t[0] === "website") && e.items.push(["website", "Website"]);
}
(ROUTES.some((e) => e[0] === "website") || ROUTES.push(["website", "Website"]),
  (ICON.website =
    '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z"/>'));
const WS_BLOKKEN = [
    ["viv", "In Vier en Vlam", "Info over de fuif met een knop om tickets te bestellen. Zet aan zodra de kalenders bedeeld zijn."],
    ["kalender", "Bedeling kalenders", "De nieuwe kalender, met de knop om je adres door te geven."],
    ["steun", "Steun de Vriendenkring", "Bedrag kiezen en betalen met Bancontact, plus de overschrijvingsgegevens."],
    ["sponsors", "Onze sponsors", "De bewegende band met de logo's van de sponsors."],
  ],
  WS_DEF = {
    blokken: { viv: !1, kalender: !0, steun: !0, sponsors: !0 },
    kal_titel: "De nieuwe brandweerkalender " + (new Date().getFullYear() + 1) + " wordt nu bedeeld",
    kal_tekst:
      "De komende weken brengen onze brandweermensen de kalender van Brandweer Aalst bij je langs. Bedankt om de Vriendenkring te steunen!",
    viv_titel: "In Vier en Vlam",
    viv_datum: "De fuif van de Vriendenkring",
    viv_tekst: "De fuif van de Vriendenkring Brandweer Hoofdpost Aalst. Bestel nu je tickets!",
    spo_titel: "Onze sponsors",
    spo_tekst: "Dankzij deze sponsors kunnen we de kalender maken. Hartelijk dank voor jullie steun!",
  };
let WS = null;
function wsCfg() {
  const e = S.config.get("website") || {};
  return { ...WS_DEF, ...stripId(e), blokken: { ...WS_DEF.blokken, ...(e.blokken || {}) }, fotos: { ...(e.fotos || {}) } };
}
function wsWerk() {
  return (WS || (WS = JSON.parse(JSON.stringify(wsCfg()))), WS);
}
function wsVolg(e) {
  const t = WS_BLOKKEN.map((i) => i[0]),
    a = (e.eigen || []).map((i) => i.id),
    n = (Array.isArray(e.volgorde) ? e.volgorde : []).filter((i, o, r) => (t.includes(i) || a.includes(i)) && r.indexOf(i) === o),
    s = [...n, ...t.filter((i) => !n.includes(i))];
  for (const i of e.eigen || [])
    if (!s.includes(i.id)) {
      const o = i.plaats || "midden";
      if (o === "boven") s.unshift(i.id);
      else if (o === "onder") s.push(i.id);
      else {
        const r = Math.max(s.indexOf("viv"), s.indexOf("kalender"));
        s.splice(r + 1, 0, i.id);
      }
    }
  return s;
}
const wsAan = (e, t) => {
    const a = (e.eigen || []).find((n) => n.id === t);
    return a ? a.aan !== !1 : !!e.blokken[t];
  },
  wsNaam = (e, t) => {
    const a = (e.eigen || []).find((n) => n.id === t);
    return a ? a.titel || "Nieuw onderdeel" : (WS_BLOKKEN.find((n) => n[0] === t) || [t, t])[1];
  };
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-wsvolg]");
  if (!t || !canWrite) return;
  const a = wsWerk(),
    n = wsVolg(a),
    s = n.indexOf(t.dataset.wsvolg),
    i = s + Number(t.dataset.r);
  s < 0 || i < 0 || i >= n.length || (([n[s], n[i]] = [n[i], n[s]]), (a.volgorde = n), renderBody());
});
const wsGewijzigd = () => WS && JSON.stringify(WS) !== JSON.stringify(wsCfg());
async function fotoVerklein(e, t = 1600, a = 0.85) {
  let n;
  try {
    n = await createImageBitmap(e, { imageOrientation: "from-image" });
  } catch {
    n = await new Promise((g, m) => {
      const b = new Image();
      ((b.onload = () => g(b)), (b.onerror = () => m(new Error("Dit bestand is geen geldige foto."))), (b.src = URL.createObjectURL(e)));
    });
  }
  const s = n.width,
    i = n.height,
    o = Math.min(1, t / Math.max(s, i)),
    r = Math.round(s * o),
    l = Math.round(i * o),
    d = document.createElement("canvas");
  ((d.width = r), (d.height = l));
  const c = d.getContext("2d");
  return (
    (c.imageSmoothingQuality = "high"),
    c.drawImage(n, 0, 0, r, l),
    { blob: await new Promise((p) => d.toBlob(p, "image/jpeg", a)), w: r, h: l, canvas: d, bron: n }
  );
}
const WS_FOTO_URL = {};
async function wsFotoUrl(e) {
  if (!e || !e.pad) return "";
  if (e.pad.startsWith("/w/")) return e.pad;
  if (WS_FOTO_URL[e.pad]) return WS_FOTO_URL[e.pad];
  const { data: t } = await SB.storage.from(DOC_BUCKET).createSignedUrl(e.pad, 3600);
  return ((WS_FOTO_URL[e.pad] = t ? t.signedUrl : ""), WS_FOTO_URL[e.pad]);
}
function wsKantSel(e) {
  const t = wsWerk(),
    a = canWrite ? "" : " disabled",
    n = e === "kalender" || e === "viv",
    s = e === "kalender" ? "kal_fotokant" : "viv_fotokant",
    i = n ? null : (t.eigen || []).find((r) => r.id === e),
    o = (n ? t[s] : i && i.fotoKant) || "links";
  return `<select data-ws-kant aria-label="Plaats van de foto" ${n ? `data-wsk="${s}"` : 'data-wsef="fotoKant"'} style="width:auto"${a}><option value="links"${o === "links" ? " selected" : ""}>Foto links van de tekst</option><option value="rechts"${o === "rechts" ? " selected" : ""}>Foto rechts van de tekst</option></select>`;
}
function wsFotoBlok(e, t) {
  const a = wsWerk(),
    n = a.fotos[e],
    s = canWrite ? "" : " disabled";
  return `<div class="fld full"><span class="lbl">${t}</span>${n || e === "kalender" ? `<div style="margin:0 0 8px">${wsKantSel(e)}</div>` : ""}<div class="ws-foto"><div class="ws-fi" data-wsimg="${e}">${n ? '<span class="laad k" role="status" aria-label="Laden"><span class="lader-c"></span></span>' : e === "kalender" ? '<img src="/w/kalender-2027.jpg" alt="">' : '<span class="muted small">Geen foto: de tekst staat dan over de volle breedte.</span>'}</div>
   <div class="ws-fk"><label class="btn sm${canWrite ? "" : " disabled"}">${ic("upload")}Foto opladen<input type="file" accept="image/*" data-wsup="${e}" hidden${s}></label>${n ? `<button type="button" class="btn sm ghost" data-wsact="fotoWeg" data-k="${e}"${s}>Foto verwijderen</button>` : ""}<span class="help">JPG of PNG. Wordt automatisch verkleind tot 1600 px.</span></div></div></div>`;
}
((VIEWS.website = () => ({
  title: "Website",
  sub: "Startpagina vbha.be",
  actions: `<a class="btn" href="https://vbha.be" target="_blank" rel="noopener">${ic("link")}Website openen</a>`,
  body() {
    const e = wsWerk(),
      t = canWrite ? "" : " disabled",
      a = (n, s, i) => `<textarea id="${n}" data-wsk="${s}" maxlength="${i}" rows="3"${t}>${esc(e[s] || "")}</textarea>`;
    return `<div class="panel"><div class="panel-h"><h2>Wat staat er op de startpagina?</h2></div><div class="panel-b ws-bl">
      <div class="ws-vr"><label class="ws-row"><span class="ws-sw"><input type="checkbox" data-wsnieuws${e.nieuws_aan !== !1 ? " checked" : ""}${t}><i></i></span><span><b>Nieuws van de vriendenkring</b><small>Altijd bovenaan: de laatste post van Sociale media${e.nieuws && e.nieuws.titel ? " (" + esc(e.nieuws.titel) + ")" : " (nog geen post)"}</small></span></label></div>
      ${wsVolg(e)
        .map((n, s, i) => {
          const o = esc(wsNaam(e, n));
          return `<div class="ws-vr"><label class="ws-row"><span class="ws-sw"><input type="checkbox" data-wsblok="${n}"${wsAan(e, n) ? " checked" : ""}${t}><i></i></span><span><b>${o}</b></span></label>${canWrite ? `<span class="ws-pijl"><button type="button" class="btn sm iconbtn" data-wsvolg="${n}" data-r="-1" title="Hoger" aria-label="${o} hoger"${s ? "" : " disabled"}>▲</button><button type="button" class="btn sm iconbtn" data-wsvolg="${n}" data-r="1" title="Lager" aria-label="${o} lager"${s < i.length - 1 ? "" : " disabled"}>▼</button></span>` : ""}</div>`;
        })
        .join("")}</div></div>
    <div class="grid g2" style="align-items:start">
    <div class="panel${e.blokken.viv ? "" : " ws-uit"}"><div class="panel-h"><h2>In Vier en Vlam</h2>${e.blokken.viv ? '<span class="pill ok">aan</span>' : '<span class="pill neutral">uit</span>'}</div><div class="panel-b"><div class="form">
      ${fld("wsVd", "Bovenregel (datum, plaats)", `<input id="wsVd" data-wsk="viv_datum" maxlength="120" value="${esc(e.viv_datum || "")}" placeholder="bv. Zaterdag 24 april 2027 · Kazerne Aalst"${t}>`, "full")}
      ${fld("wsVt", "Titel", `<input id="wsVt" data-wsk="viv_titel" maxlength="140" value="${esc(e.viv_titel || "")}"${t}>`, "full")}
      ${fld("wsVx", "Tekst", a("wsVx", "viv_tekst", 800), "full")}
      ${wsFotoBlok("viv", "Foto")}
      ${wsKnoppen("viv_knoppen", e.viv_knoppen, "Extra knoppen (naast Bestel je tickets)")}
      <p class="full help" style="margin:0">De knop <b>Bestel je tickets</b> gaat naar de ticketpagina van de fuif (vbha.be/invierenvlam).</p></div></div></div>
    <div class="panel${e.blokken.kalender ? "" : " ws-uit"}"><div class="panel-h"><h2>Bedeling kalenders</h2>${e.blokken.kalender ? '<span class="pill ok">aan</span>' : '<span class="pill neutral">uit</span>'}</div><div class="panel-b"><div class="form">
      ${fld("wsKt", "Titel", `<input id="wsKt" data-wsk="kal_titel" maxlength="140" value="${esc(e.kal_titel || "")}"${t}>`, "full")}
      ${fld("wsKx", "Tekst", a("wsKx", "kal_tekst", 600), "full")}
      ${wsFotoBlok("kalender", "Foto")}
      ${wsKnoppen("kal_knoppen", e.kal_knoppen, "Extra knoppen (naast Geef je adres door)")}</div></div></div></div>
    <div class="grid g2" style="align-items:start">
    <div class="panel${e.blokken.sponsors ? "" : " ws-uit"}"><div class="panel-h"><h2>Onze sponsors</h2>${e.blokken.sponsors ? '<span class="pill ok">aan</span>' : '<span class="pill neutral">uit</span>'}</div><div class="panel-b"><div class="form">
      ${fld("wsSt", "Titel", `<input id="wsSt" data-wsk="spo_titel" maxlength="120" value="${esc(e.spo_titel || "")}"${t}>`, "full")}
      ${fld("wsSx", "Tekst", a("wsSx", "spo_tekst", 400), "full")}</div></div></div>
    ${wsEigenPaneel()}</div>
    <div class="panel ws-save"><div class="panel-b" style="display:flex;gap:10px;flex-wrap:wrap;align-items:center"><span class="grow muted small" id="wsStat">${wsGewijzigd() ? "Je hebt wijzigingen die nog niet gepubliceerd zijn." : "Alles is gepubliceerd."}</span>
      <button class="btn" data-wsact="voorbeeld">${ic("search")}Voorbeeld</button>${canWrite ? `<button class="btn ghost" data-wsact="herstel"${wsGewijzigd() ? "" : " disabled"}>Wijzigingen ongedaan maken</button><button class="btn primary" data-wsact="publiceer">Publiceren</button>` : ""}</div></div>`;
  },
})),
  (VIEWS.website.after = () => {
    const e = wsWerk();
    for (const t of Object.keys(e.fotos || {})) {
      const a = e.fotos[t];
      if (!a) continue;
      const n = $(`[data-wsimg="${t}"]`);
      if (!n) continue;
      const s = (i) => {
        i && n.isConnected && (n.innerHTML = `<img src="${esc(i)}" alt="">`);
      };
      a.lokaal ? s(a.lokaal) : wsFotoUrl(a).then(s);
    }
  }));
function wsStat() {
  const e = $("#wsStat");
  e && (e.textContent = wsGewijzigd() ? "Je hebt wijzigingen die nog niet gepubliceerd zijn." : "Alles is gepubliceerd.");
  const t = $('[data-wsact="herstel"]');
  t && (t.disabled = !wsGewijzigd());
}
(document.addEventListener("input", (e) => {
  const t = e.target.dataset && e.target.dataset.wsk;
  t && ((wsWerk()[t] = e.target.value), wsStat());
}),
  document.addEventListener("change", async (e) => {
    const t = e.target;
    if (t.dataset && "wsnieuws" in t.dataset) {
      ((wsWerk().nieuws_aan = t.checked), renderBody());
      return;
    }
    if (t.dataset && t.dataset.wsblok) {
      const a = wsWerk(),
        n = (a.eigen || []).find((s) => s.id === t.dataset.wsblok);
      (n ? (n.aan = t.checked) : (a.blokken[t.dataset.wsblok] = t.checked), renderBody());
      return;
    }
    if (t.dataset && t.dataset.wsup) {
      const a = t.dataset.wsup,
        n = t.files && t.files[0];
      if (!n) return;
      const s = $(`[data-wsimg="${a}"]`);
      s && (s.innerHTML = '<span class="muted small">Foto verwerken…</span>');
      try {
        const i = await fotoVerklein(n, 1600, 0.85),
          o = Date.now().toString(36),
          r = `Website/${a}-${o}.jpg`,
          { error: l } = await SB.storage.from(DOC_BUCKET).upload(r, i.blob, { contentType: "image/jpeg", upsert: !1 });
        if (l) throw l;
        const d = wsWerk();
        ((d.fotos[a] = { pad: r, v: o, w: i.w, h: i.h, lokaal: URL.createObjectURL(i.blob) }),
          renderBody(),
          toast("Foto opgeladen. Klik op Publiceren om ze op de website te zetten."));
      } catch (i) {
        (toast("Opladen mislukt: " + (i.message || i), !0), renderBody());
      }
    }
  }));
const wsBewaarbaar = (e) => {
  const t = JSON.parse(JSON.stringify(e));
  for (const a in t.fotos) delete t.fotos[a].lokaal;
  return t;
};
document.addEventListener("click", async (e) => {
  const t = e.target.closest("[data-wsact]");
  if (!t) return;
  const a = t.dataset.wsact;
  if (a === "fotoWeg") {
    (delete wsWerk().fotos[t.dataset.k], renderBody());
    return;
  }
  if (a === "herstel") {
    ((WS = null), renderBody());
    return;
  }
  if (a === "voorbeeld") {
    const n = window.open("", "_blank");
    t.disabled = !0;
    try {
      const s = await api("/api/openbaar?f=site", { method: "POST", body: JSON.stringify({ cfg: wsBewaarbaar(wsWerk()) }) }),
        i = URL.createObjectURL(new Blob([s.html], { type: "text/html" }));
      n ? (n.location.href = i) : window.open(i, "_blank");
    } catch (s) {
      (n && n.close(), toast("Voorbeeld lukte niet: " + (s.message || s), !0));
    } finally {
      t.disabled = !1;
    }
    return;
  }
  if (a === "publiceer") {
    const n = wsBewaarbaar(wsWerk());
    if (!Object.values(n.blokken).some(Boolean)) {
      toast("Zet minstens één onderdeel aan.", !0);
      return;
    }
    t.disabled = !0;
    try {
      let s = wsCfg();
      try {
        const { data: l } = await SB.from("config").select("data").eq("id", "website").maybeSingle();
        l && l.data && (s = { ...s, ...l.data, fotos: { ...(l.data.fotos || {}) } });
      } catch {}
      (s.nieuws ? (n.nieuws = s.nieuws) : delete n.nieuws,
        s.fotos && s.fotos.nieuws ? (n.fotos.nieuws = s.fotos.nieuws) : delete n.fotos.nieuws,
        await write("config", "website", { ...n, gewijzigd: new Date().toISOString(), door: ME_NAME || "" }));
      const i = Object.values(wsCfg().fotos || {}).map((l) => l.pad),
        o = Object.values(n.fotos).map((l) => l.pad),
        r = i.filter((l) => !o.includes(l) && !l.startsWith("/w/"));
      (r.length &&
        SB.storage
          .from(DOC_BUCKET)
          .remove(r)
          .catch(() => {}),
        S.config.set("website", { ...n, id: "website" }),
        (WS = null),
        renderBody(),
        toast("Gepubliceerd. De website is binnen een minuut bijgewerkt."));
    } catch {
    } finally {
      t.disabled = !1;
    }
  }
});
{
  const e = document.createElement("style");
  ((e.textContent = `
.ws-bl{display:flex;flex-direction:column;gap:12px}.ws-vr{display:flex;align-items:center;gap:10px}.ws-vr .ws-row{flex:1;align-items:center}.ws-pijl{display:flex;gap:4px}.ws-pijl .btn{font-size:11px;min-width:30px}.ws-row{display:flex;gap:14px;align-items:flex-start;cursor:pointer}.ws-row b{display:block}.ws-row small{display:block;color:var(--muted);font-size:13px;margin-top:2px}
.ws-sw{position:relative;flex:0 0 auto;width:44px;height:26px;margin-top:1px}.ws-sw input{position:absolute;opacity:0;inset:0;margin:0;cursor:pointer}.ws-sw i{position:absolute;inset:0;border-radius:99px;background:var(--line);transition:background .15s}
.ws-sw i::after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:transform .15s}
.ws-sw input:checked+i{background:var(--ok,#16a34a)}.ws-sw input:checked+i::after{transform:translateX(18px)}.ws-sw input:focus-visible+i{outline:2px solid var(--ink);outline-offset:2px}
.ws-uit{opacity:.72}.ws-foto{display:flex;flex-direction:column;gap:10px}.ws-fi{border:1px dashed var(--line);border-radius:12px;min-height:90px;max-width:320px;display:flex;align-items:center;justify-content:center;overflow:hidden;background:var(--soft,#f6f6f6)}
.ws-fi img{display:block;width:auto;max-width:100%;height:auto;max-height:180px}.ws-fi span{padding:16px;text-align:center}.ws-fk{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.ws-fk .help{flex-basis:100%}
@media (min-width:900px){.ws-save{position:sticky;bottom:12px;z-index:5;box-shadow:0 6px 24px rgba(0,0,0,.08)}}`),
    document.head.appendChild(e));
}
const wsUrlOk = (e) =>
    /^(https?:\/\/[^\s"'<>]+|\/[^\s"'<>]*|mailto:[^\s"'<>]+|tel:[+\d\s()-]+)$/i.test(String(e || "").trim()) &&
    !/^\/\//.test(String(e).trim());
function wsKnoppen(e, t, a) {
  t = t || [];
  const n = canWrite ? "" : " disabled";
  return `<div class="fld full"><span class="lbl">${a}</span><div class="ws-kn" data-wskn="${esc(e)}">${t
    .map(
      (s, i) => `<div class="ws-knr" data-i="${i}">
    <input data-knf="label" maxlength="60" value="${esc(s.label || "")}" placeholder="Tekst op de knop" aria-label="Tekst op de knop"${n}>
    <input data-knf="url" maxlength="500" value="${esc(s.url || "")}" placeholder="https://… of /pagina" aria-label="Link"${n} class="${s.url && !wsUrlOk(s.url) ? "fout" : ""}">
    <select data-knf="stijl" aria-label="Stijl"${n}><option value="rood"${s.stijl !== "rand" ? " selected" : ""}>Rood</option><option value="rand"${s.stijl === "rand" ? " selected" : ""}>Rand</option></select>
    ${canWrite ? `<button type="button" class="bg-x" data-wsact="knWeg" aria-label="Knop verwijderen" title="Verwijderen">${ic("x")}</button>` : ""}</div>`,
    )
    .join("")}
    ${canWrite && t.length < 4 ? `<button type="button" class="btn sm" data-wsact="knNieuw">${ic("plus")}Knop toevoegen</button>` : ""}</div>
    ${t.length ? '<span class="help">Link naar een andere site (https://…), een pagina van vbha.be (bv. /invierenvlam of /steun), mailto: of tel:.</span>' : ""}</div>`;
}
function wsKnopLijst(e) {
  const t = wsWerk();
  if (e === "viv_knoppen" || e === "kal_knoppen") return (t[e] = t[e] || []);
  const a = (t.eigen || []).find((n) => n.id === e);
  return a ? (a.knoppen = a.knoppen || []) : [];
}
function wsEigenPaneel() {
  const e = wsWerk(),
    t = e.eigen || [],
    a = canWrite ? "" : " disabled";
  return `<div class="panel"><div class="panel-h"><h2>Eigen onderdelen</h2><span class="grow"></span>${canWrite && t.length < 12 ? `<button class="btn sm primary" data-wsact="eigenNieuw">${ic("plus")}Onderdeel toevoegen</button>` : ""}</div><div class="panel-b ws-eig">
    ${t.length ? "" : '<p class="muted small" style="margin:0">Voeg zelf een blok toe met een titel, tekst, foto en knoppen, bv. voor een wandeling, een oproep of nieuws.</p>'}
    ${t
      .map(
        (
          n,
          s,
        ) => `<div class="ws-e${n.aan === !1 ? " ws-uit" : ""}" data-wse="${esc(n.id)}"><div class="ws-eh"><label class="ws-row" style="align-items:center"><span class="ws-sw"><input type="checkbox" data-wsef="aan"${n.aan !== !1 ? " checked" : ""}${a}><i></i></span><b>${esc(n.titel || "Nieuw onderdeel")}</b></label><span class="grow"></span>
      ${canWrite ? '<button type="button" class="btn sm danger ghost" data-wsact="eigenWeg">Verwijderen</button>' : ""}</div>
      <div class="form">${fld("wsK" + n.id, "Bovenregel", `<input id="wsK${esc(n.id)}" data-wsef="kicker" maxlength="120" value="${esc(n.kicker || "")}" placeholder="bv. Zondag 6 april"${a}>`, "full")}
      ${fld("wsT" + n.id, "Titel", `<input id="wsT${esc(n.id)}" data-wsef="titel" maxlength="140" value="${esc(n.titel || "")}"${a}>`, "full")}
      ${fld("wsX" + n.id, "Tekst", `<textarea id="wsX${esc(n.id)}" data-wsef="tekst" maxlength="1500" rows="3"${a}>${esc(n.tekst || "")}</textarea>`, "full")}
      ${wsFotoBlok(n.id, "Foto (optioneel)")}${wsKnoppen(n.id, n.knoppen, "Knoppen")}</div></div>`,
      )
      .join("")}</div></div>`;
}
(document.addEventListener("input", (e) => {
  const t = e.target,
    a = t.closest && t.closest(".ws-knr");
  if (a && t.dataset.knf) {
    const i = wsKnopLijst(a.closest("[data-wskn]").dataset.wskn)[+a.dataset.i];
    (i && ((i[t.dataset.knf] = t.value), t.dataset.knf === "url" && t.classList.toggle("fout", !!t.value && !wsUrlOk(t.value))), wsStat());
    return;
  }
  const n = t.closest && t.closest("[data-wse]");
  if (n && t.dataset.wsef && t.dataset.wsef !== "aan") {
    const s = (wsWerk().eigen || []).find((i) => i.id === n.dataset.wse);
    if (s && ((s[t.dataset.wsef] = t.value), t.dataset.wsef === "titel")) {
      const i = n.querySelector(".ws-eh b");
      i && (i.textContent = t.value || "Nieuw onderdeel");
    }
    wsStat();
  }
}),
  document.addEventListener("change", (e) => {
    const t = e.target,
      a = t.closest && t.closest("[data-wse]");
    if (a && t.dataset.wsef === "aan") {
      const n = (wsWerk().eigen || []).find((s) => s.id === a.dataset.wse);
      (n && (n.aan = t.checked), renderBody());
    }
    if (t.closest && t.closest(".ws-knr") && t.dataset.knf === "stijl") {
      const n = t.closest(".ws-knr"),
        s = wsKnopLijst(n.closest("[data-wskn]").dataset.wskn);
      (s[+n.dataset.i] && (s[+n.dataset.i].stijl = t.value), wsStat());
    }
  }),
  document.addEventListener(
    "click",
    (e) => {
      const t = e.target.closest("[data-wsact]");
      if (!t || !canWrite) return;
      const a = t.dataset.wsact,
        n = wsWerk();
      n.eigen = n.eigen || [];
      const s = t.closest("[data-wskn]"),
        i = t.closest("[data-wse]"),
        o = i ? n.eigen.findIndex((r) => r.id === i.dataset.wse) : -1;
      if (a === "knNieuw" && s) {
        const r = wsKnopLijst(s.dataset.wskn);
        (r.push({ label: "", url: "", stijl: r.length ? "rand" : "rood" }),
          renderBody(),
          setTimeout(() => {
            const l = $$(`[data-wskn="${s.dataset.wskn}"] .ws-knr`).pop();
            l && l.querySelector("input").focus();
          }, 30));
        return;
      }
      if (a === "knWeg" && s) {
        (wsKnopLijst(s.dataset.wskn).splice(+t.closest(".ws-knr").dataset.i, 1), renderBody());
        return;
      }
      if (a === "eigenNieuw") {
        const r = "e" + Date.now().toString(36);
        (n.eigen.push({ id: r, aan: !0, plaats: "midden", kicker: "", titel: "", tekst: "", knoppen: [] }),
          renderBody(),
          setTimeout(() => {
            const l = $("#wsT" + r);
            l && (l.scrollIntoView({ block: "center" }), l.focus());
          }, 30));
        return;
      }
      if (a === "eigenWeg" && o >= 0) {
        confirmBox(
          `Onderdeel <b>${esc(n.eigen[o].titel || "zonder titel")}</b> verwijderen? Pas na Publiceren verdwijnt het van de website.`,
          "Verwijderen",
          () => {
            (closeModal(), delete n.fotos[n.eigen[o].id], n.eigen.splice(o, 1), renderBody());
          },
        );
        return;
      }
      if (a === "eigenOp" && o > 0) {
        (([n.eigen[o - 1], n.eigen[o]] = [n.eigen[o], n.eigen[o - 1]]), renderBody());
        return;
      }
      if (a === "eigenNeer" && o >= 0 && o < n.eigen.length - 1) {
        (([n.eigen[o + 1], n.eigen[o]] = [n.eigen[o], n.eigen[o + 1]]), renderBody());
        return;
      }
    },
    !0,
  ),
  document.addEventListener(
    "click",
    (e) => {
      if (!e.target.closest('[data-wsact="publiceer"],[data-wsact="voorbeeld"]')) return;
      const a = wsWerk(),
        s = [...(a.viv_knoppen || []), ...(a.kal_knoppen || []), ...(a.eigen || []).flatMap((i) => i.knoppen || [])].find(
          (i) => (i.label || i.url) && !(i.label && wsUrlOk(i.url)),
        );
      s &&
        (e.stopImmediatePropagation(),
        e.preventDefault(),
        toast(`Knop "${s.label || "zonder tekst"}": vul een tekst en een geldige link in (https://…, /pagina, mailto: of tel:).`, !0));
    },
    !0,
  ));
{
  const e = document.createElement("style");
  ((e.textContent = `.ws-kn{display:flex;flex-direction:column;gap:8px;align-items:flex-start}.ws-knr{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr) 92px 32px;gap:8px;width:100%;align-items:center}
.ws-knr input,.ws-knr select{width:100%;min-width:0}.ws-knr input.fout{border-color:var(--bad,#b91c1c);background:#fff5f5}
.ws-eig{display:flex;flex-direction:column;gap:14px}.ws-e{border:1px solid var(--line);border-radius:14px;padding:12px 14px}.ws-eh{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:10px}
@media (max-width:760px){.ws-knr{grid-template-columns:1fr 92px 32px;border:1px solid var(--line);border-radius:10px;padding:8px}.ws-knr input[data-knf="url"]{grid-column:1/4;grid-row:2}}`),
    document.head.appendChild(e));
}
ICON.delen = '<path d="M12 3v12M7.5 7.5 12 3l4.5 4.5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>';
const FA = { id: null, a: null, urls: {}, logo: {}, sel: null, busy: null, t: null, focus: null },
  FA_POS = [
    ["lt", "linksboven"],
    ["ct", "boven"],
    ["rt", "rechtsboven"],
    ["lm", "links"],
    ["cm", "midden"],
    ["rm", "rechts"],
    ["lb", "linksonder"],
    ["cb", "onder"],
    ["rb", "rechtsonder"],
  ],
  faId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
  faTok = () => {
    const e = new Uint8Array(24);
    return (crypto.getRandomValues(e), [...e].map((t) => "abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789"[t % 57]).join(""));
  },
  faPad = (e, t, a) => `Albums/${e}/${t}/${a}.jpg`,
  faLink = (e) => (e && e.publiek && e.publiek.token ? `https://vbha.be/album?c=${encodeURIComponent(e.id)}.${e.publiek.token}` : ""),
  faWmDef = () => ({ docId: "", pos: "rb", grootte: 18, dekking: 85 }),
  faLogos = () =>
    [...S.documenten.values()]
      .filter(
        (e) => (e.map === "Logo" || String(e.map || "").startsWith("Logo/")) && /^image\/(png|jpe?g|webp|gif|svg)/i.test(e.type || ""),
      )
      .sort((e, t) => String(e.naam).localeCompare(String(t.naam), "nl")),
  faWmNorm = (e) => {
    try {
      typeof e == "string" && (e = JSON.parse(e));
    } catch {
      return e;
    }
    return e && e.docId
      ? JSON.stringify(
          Object.keys(e)
            .sort()
            .reduce((t, a) => ((t[a] = e[a]), t), {}),
        )
      : "null";
  },
  faWmKey = (e) => faWmNorm(e.watermerk && e.watermerk.docId ? e.watermerk : null),
  faGewijzigd = (e) =>
    e.status === "gepubliceerd" &&
    (JSON.stringify(((e.publiek && e.publiek.fotos) || []).map((t) => t.id)) !== JSON.stringify(e.fotos.map((t) => t.id)) ||
      e.fotos.some((t) => faWmNorm(t.pubKey) !== faWmKey(e))),
  faR2 = (e) => {
    const t = /^Albums\/([^/]+)\//.exec(e);
    if (!t) return !1;
    const a = FA.a && FA.a.id === t[1] ? FA.a : S.fotoalbums.get(t[1]);
    return !!(a && a.opslag === "r2");
  };
async function faR2Api(e, t) {
  const a = Array.isArray(t) ? { actie: e, paden: t } : { actie: e, ...t };
  return api("/api/mail?f=r2", { method: "POST", body: JSON.stringify(a) });
}
const FA_GB = (e) => (e / 1e9).toLocaleString("nl-BE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " GB";
async function faRuimte(e) {
  if (!(await faR2Aan())) return ((FA.ruimte = null), null);
  try {
    FA.ruimte = await faR2Api("ruimte", { vers: !!e });
  } catch {}
  return FA.ruimte;
}
function faMeter() {
  const e = FA.ruimte;
  if (!e) return "";
  const t = Math.min(100, e.procent),
    a = t >= 95 ? "var(--bad,#b91c1c)" : t >= 80 ? "#d97706" : "var(--ok,#16a34a)";
  return `<div class="fa-meter" title="Opslag bij Cloudflare (gratis tot 10 GB)"><div><span>Fotoruimte</span><b>${FA_GB(e.gebruikt)} van 10 GB</b></div><i><em style="width:${t}%;background:${a}"></em></i>${t >= 80 ? `<small style="color:${a}">${t >= 97 ? "Vol: oude albums of foto's verwijderen om ruimte te maken." : "Bijna vol: nog ongeveer " + FA_GB(Math.max(0, e.max - e.gebruikt)) + " vrij."}</small>` : ""}</div>`;
}
async function faPast(e, t) {
  if (!t) return !0;
  const a = await faRuimte(!0);
  if (!a) return !0;
  const n = e * 9e5,
    s = a.gebruikt + n;
  if (a.gebruikt >= a.max)
    return (
      modal(
        "Fotoruimte vol",
        `<p style="margin:0">Je gebruikt ${FA_GB(a.gebruikt)} van de 10 GB gratis ruimte bij Cloudflare. Verwijder eerst oude albums of foto's voor je nieuwe oplaadt.</p>`,
        '<button class="btn primary" data-act="closeModal">OK</button>',
      ),
      !1
    );
  if (s > a.max) {
    const i = Math.max(0, Math.floor((a.max - a.gebruikt) / 9e5));
    return (
      modal(
        "Niet genoeg ruimte",
        `<p style="margin:0">Er is nog ongeveer ${FA_GB(a.max - a.gebruikt)} vrij, genoeg voor ± ${i} foto's. Je wil er ${e} opladen. Kies minder foto's of verwijder eerst oude albums.</p>`,
        '<button class="btn primary" data-act="closeModal">OK</button>',
      ),
      !1
    );
  }
  return s / a.limiet >= 0.8
    ? await new Promise((i) => {
        (modal(
          "Fotoruimte bijna vol",
          `<p style="margin:0">Na het opladen gebruik je ongeveer <b>${FA_GB(s)}</b> van de 10 GB gratis ruimte bij Cloudflare (${Math.round((s / a.limiet) * 100)}%). Boven 10 GB laat de app geen foto's meer toe.</p>`,
          '<button class="btn" id="faRn">Annuleren</button><button class="btn primary" id="faRj">Toch opladen</button>',
        ),
          ($("#faRj").onclick = () => {
            (closeModal(), i(!0));
          }),
          ($("#faRn").onclick = () => {
            (closeModal(), i(!1));
          }));
      })
    : !0;
}
let FA_VIA = !1;
async function faBlob(e, t) {
  if (!FA_VIA && t)
    try {
      const i = await fetch(t);
      if (i.ok) return await i.blob();
    } catch {
      FA_VIA = !0;
    }
  if (!faR2(e)) return await (await fetch(t)).blob();
  const a = await faR2Api("haal", { pad: e }),
    n = atob(a.data || ""),
    s = new Uint8Array(n.length);
  for (let i = 0; i < n.length; i++) s[i] = n.charCodeAt(i);
  return new Blob([s], { type: "image/jpeg" });
}
let FA_R2 = null;
async function faR2Aan() {
  if (FA_R2 !== null) return FA_R2;
  try {
    FA_R2 = !!(await api("/api/mail?f=r2")).aan;
  } catch {
    FA_R2 = !1;
  }
  return FA_R2;
}
async function faUrls(e) {
  const t = e.filter((s) => !FA.urls[s]),
    a = t.filter(faR2),
    n = t.filter((s) => !faR2(s));
  for (let s = 0; s < a.length; s += 400)
    try {
      const i = await faR2Api("lees", a.slice(s, s + 400));
      Object.assign(FA.urls, i.urls || {});
    } catch {}
  for (let s = 0; s < n.length; s += 100) {
    const { data: i } = await SB.storage.from(DOC_BUCKET).createSignedUrls(n.slice(s, s + 100), 3600);
    for (const o of i || []) o.signedUrl && (FA.urls[o.path] = o.signedUrl);
  }
  return e.map((s) => FA.urls[s] || "");
}
async function faUp(e, t) {
  if (faR2(e)) {
    let n;
    try {
      n = await faR2Api("schrijf", { paden: [e], bytes: t.size });
    } catch (o) {
      throw /vol/i.test(o.message || "") ? ((FA.vol = o.message), new Error(o.message)) : o;
    }
    n.procent != null && (FA.ruimte = n);
    const s = n.urls && n.urls[e];
    if (!s) throw new Error("Geen link om op te laden");
    let i = null;
    try {
      const o = await fetch(s, { method: "PUT", body: t, headers: { "Content-Type": "image/jpeg" } });
      o.ok || (i = "Cloudflare weigerde (" + o.status + ")");
    } catch (o) {
      i = (o && o.message) || "netwerkfout";
    }
    if (i) {
      const o = await new Promise((r, l) => {
        const d = new FileReader();
        ((d.onload = () => r(String(d.result).split(",")[1] || "")),
          (d.onerror = () => l(new Error("Bestand niet leesbaar"))),
          d.readAsDataURL(t));
      });
      try {
        await faR2Api("opladen", { pad: e, data: o });
      } catch (r) {
        throw new Error("Opladen mislukt: " + i + " / via server: " + ((r && r.message) || r));
      }
    }
    delete FA.urls[e];
    return;
  }
  const { error: a } = await SB.storage.from(DOC_BUCKET).upload(e, t, { contentType: "image/jpeg", upsert: !0 });
  if (a) throw a;
  delete FA.urls[e];
}
async function faWis(e) {
  const t = e.filter(faR2),
    a = e.filter((n) => !faR2(n));
  try {
    t.length && (await faR2Api("wis", t));
  } catch {}
  for (let n = 0; n < a.length; n += 100)
    await SB.storage
      .from(DOC_BUCKET)
      .remove(a.slice(n, n + 100))
      .catch(() => {});
}
async function faLogo(e) {
  if (!e) return null;
  if (FA.logo[e]) return FA.logo[e];
  const t = S.documenten.get(e);
  if (!t) return null;
  const [a] = await faUrls([t.pad]),
    n = await (await fetch(a)).blob(),
    s = await createImageBitmap(n);
  return ((FA.logo[e] = { bmp: s, url: URL.createObjectURL(n) }), FA.logo[e]);
}
function faWmTeken(e, t, a, n, s) {
  if (!n || !s) return;
  const i = (t * s.grootte) / 100,
    o = (i * n.height) / n.width,
    r = 0.03 * Math.min(t, a),
    l = s.pos[0] === "l" ? r : s.pos[0] === "r" ? t - i - r : (t - i) / 2,
    d = s.pos[1] === "t" ? r : s.pos[1] === "b" ? a - o - r : (a - o) / 2;
  (e.save(), (e.globalAlpha = s.dekking / 100), (e.imageSmoothingQuality = "high"), e.drawImage(n, l, d, i, o), e.restore());
}
const faSave = (e) => {
  clearTimeout(FA.t);
  const t = async () => {
    FA.t = null;
    const a = FA.a;
    if (!a) return;
    const { id: n, ...s } = a;
    try {
      await write("fotoalbums", a.id, { ...s, gewijzigd: new Date().toISOString() });
    } catch {}
  };
  if (e) return t();
  FA.t = setTimeout(t, 600);
};
function faOpen(e) {
  const t = S.fotoalbums.get(e);
  t &&
    ((FA.id = e),
    (FA.a = JSON.parse(JSON.stringify(t))),
    (FA.a.fotos = FA.a.fotos || []),
    (FA.a.watermerk = FA.a.watermerk || null),
    (FA.sel = null),
    window.scrollTo(0, 0),
    renderBody());
}
function faSluit() {
  (FA.t && faSave(!0), (FA.id = null), (FA.a = null), renderBody());
}
ftKaarten = function () {
  const e = ftLijst();
  return e.length
    ? `<div class="ft-grid">${e
        .map((t) => {
          if (t.soort === "eigen") {
            const i = (t.fotos || []).length,
              o = [t.datum ? fmtDate(t.datum) : t.jaar, i + " foto" + (i === 1 ? "" : "'s")].filter(Boolean).join(" · ");
            return `<div class="ft-card"><button type="button" class="ft-hit" data-act="faOpen" data-id="${esc(t.id)}" aria-label="${esc(t.titel || "Album")} openen" style="border:0;background:none;padding:0"></button><div class="ft-img leeg" data-facover="${esc(t.id)}"><span>${ic("fotos")}</span></div>
        <div class="ft-b"><div class="ft-t"><b>${esc(t.titel || "Album")}</b>${o ? `<span>${esc(o)}</span>` : ""}</div>
        <div class="ft-h">${t.status === "gepubliceerd" ? (faGewijzigd(t) ? '<span class="pill warn">gepubliceerd · wijzigingen</span>' : '<span class="pill ok">gepubliceerd</span>') : '<span class="pill neutral">concept</span>'}${t.delen === "bestuur" ? ' <span class="pill neutral">enkel bestuur</span>' : t.delen === "niet" ? ' <span class="pill neutral">niet in albumpagina</span>' : ""}</div></div></div>`;
          }
          const a = ftLink(t.link),
            n = ftLink(t.cover),
            s = [t.datum ? fmtDate(t.datum) : t.jaar, t.fotograaf].filter(Boolean).join(" · ");
          return `<div class="ft-card">${a ? `<a class="ft-hit" href="${esc(a)}" target="_blank" rel="noopener" aria-label="${esc(t.titel || "Album")} openen"></a>` : ""}<div class="ft-img${n ? "" : " leeg"}" >${n ? `<img src="${esc(n)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : `<span>${ic("fotos")}</span>`}</div>
      <div class="ft-b"><div class="ft-t"><b>${esc(t.titel || "Album")}</b>${s ? `<span>${esc(s)}</span>` : ""}${t.omschrijving ? `<span class="ft-o">${esc(t.omschrijving)}</span>` : ""}</div>
      ${canWrite ? `<button type="button" class="btn sm iconbtn ft-edit" data-act="ftEdit" data-id="${esc(t.id)}" aria-label="Album wijzigen" title="Wijzigen">${ic("potlood")}</button>` : ""}
      ${a ? `<div class="ft-h">${esc(ftHost(a))}</div>` : ""}</div></div>`;
        })
        .join("")}</div>`
    : `<div class="panel"><div class="empty">${FT.q ? "Geen albums gevonden." : "Nog geen fotoalbums."}${canWrite && !FT.q ? `<div style="margin-top:12px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button class="btn primary" data-act="faNieuw">${ic("plus")}Album maken</button></div>` : ""}</div></div>`;
};
async function faCovers() {
  if (!FA.ruimteGeladen)
    ((FA.ruimteGeladen = !0),
      faR2Aan().then((n) => {
        n &&
          faRuimte().then(() => {
            const s = $("#faMeterBox");
            s && (s.innerHTML = faMeter());
          });
      }));
  else {
    const n = $("#faMeterBox");
    n && (n.innerHTML = faMeter());
  }
  const e = $$("[data-facover]"),
    t = [];
  for (const n of e) {
    const s = S.fotoalbums.get(n.dataset.facover),
      i = (s && (s.fotos || []).find((o) => o.id === s.cover)) || (s && (s.fotos || [])[0]);
    i && t.push([n, faPad(s.id, "mini", i.id)]);
  }
  if (!t.length) return;
  const a = await faUrls(t.map((n) => n[1]));
  t.forEach(([n, s], i) => {
    a[i] && n.isConnected && (n.classList.remove("leeg"), (n.innerHTML = `<img src="${esc(a[i])}" alt="" loading="lazy">`));
  });
}
const FA_DELEN = [
  ["leden", "Alle leden"],
  ["bestuur", "Enkel bestuursleden"],
  ["niet", "Niemand (niet in de albumpagina)"],
];
function faEditor() {
  const e = FA.a,
    t = canWrite ? "" : " disabled",
    a = e.fotos.length,
    n = e.watermerk || faWmDef(),
    s = faLogos(),
    i = e.status === "gepubliceerd",
    o = faLink(e),
    r = faGewijzigd(e);
  return `<div class="bar fa-bar"><button class="btn" data-fa="terug">← Alle albums</button><span class="grow"></span>${i ? (r ? '<span class="pill warn">gepubliceerd · niet-gepubliceerde wijzigingen</span>' : '<span class="pill ok">gepubliceerd</span>') : '<span class="pill neutral">concept</span>'}</div>
  ${i ? `<div class="panel fa-link"><div class="panel-b"><div class="fa-lk"><span class="muted small">Deelbare link</span><a href="${esc(o)}" target="_blank" rel="noopener">${esc(o)}</a></div><div class="fa-lkb"><button class="btn sm" data-fa="kopie">${ic("copy")}Link kopiëren</button><button class="btn sm" data-fa="deel">${ic("delen")}Delen</button></div></div></div>` : ""}
  <div class="grid g2" style="align-items:start">
  <div class="panel"><div class="panel-h"><h2>Album</h2></div><div class="panel-b"><div class="form">
    ${fld("faT", "Titel", `<input id="faT" data-faf="titel" maxlength="120" value="${esc(e.titel || "")}" placeholder="bv. Banket 2026"${t}>`, "full")}
    ${fld("faD", "Datum", `<input id="faD" type="date" data-faf="datum" value="${esc(e.datum || "")}"${t}>`)}${fld("faF", "Fotograaf", `<input id="faF" data-faf="fotograaf" maxlength="120" value="${esc(e.fotograaf || "")}"${t}>`)}
    ${fld("faO", "Omschrijving", `<textarea id="faO" data-faf="omschrijving" maxlength="600" rows="3"${t}>${esc(e.omschrijving || "")}</textarea>`, "full")}
    ${fld("faZ", "Zichtbaar voor", `<select id="faZ" data-faf="delen"${t}>${FA_DELEN.map(([l, d]) => `<option value="${l}"${(e.delen || "leden") === l ? " selected" : ""}>${d}</option>`).join("")}</select>`, "full")}
    <p class="full help" style="margin:-4px 0 0">Bepaalt wie het album ziet op de persoonlijke pagina met alle fotoalbums. Wie de deelbare link van dit album heeft, kan het altijd openen.</p></div></div></div>
  <div class="panel"><div class="panel-h"><h2>Watermerk</h2></div><div class="panel-b"><div class="form">
    ${fld("faWl", "Logo", `<select id="faWl" data-fawm="docId"${t}><option value="">Geen watermerk</option>${s.map((l) => `<option value="${esc(l.id)}"${n.docId === l.id ? " selected" : ""}>${esc(l.naam)}</option>`).join("")}</select>`, "full")}
    ${s.length ? "" : '<p class="full help" style="margin:0">Zet eerst een logo (PNG met transparante achtergrond) in Documenten › Logo.</p>'}
    <div class="fld"><span class="lbl">Plaats</span><div class="fa-pos" role="radiogroup" aria-label="Plaats van het watermerk">${FA_POS.map(([l, d]) => `<button type="button" role="radio" aria-checked="${n.pos === l}" aria-label="${d}" title="${d}" class="${n.pos === l ? "on" : ""}" data-fapos="${l}"${n.docId ? t : " disabled"}><i></i></button>`).join("")}</div></div>
    <div class="fld"><label for="faWg">Grootte <b id="faWgV">${n.grootte}%</b></label><input id="faWg" type="range" min="5" max="50" step="1" value="${n.grootte}" data-fawm="grootte"${n.docId ? t : " disabled"}><span class="help">van de breedte van de foto</span>
      <label for="faWd" style="margin-top:10px">Zichtbaarheid <b id="faWdV">${n.dekking}%</b></label><input id="faWd" type="range" min="20" max="100" step="5" value="${n.dekking}" data-fawm="dekking"${n.docId ? t : " disabled"}></div>
    <div class="full fa-wmv"><canvas id="faWmC" width="800" height="533" aria-label="Voorbeeld van het watermerk"></canvas><span class="muted small" id="faWmT">${a ? "Voorbeeld op " + (FA.sel ? "de gekozen foto" : "de omslagfoto") + ". Klik op een foto hieronder om een andere te kiezen." : "Laad eerst foto's op."}</span></div></div></div></div></div>
  <div class="panel"><div class="panel-h"><h2>Foto's <span class="muted" style="font-weight:500">${a}</span></h2><span class="grow"></span>${canWrite ? `<label class="btn primary sm">${ic("upload")}Foto's opladen<input type="file" accept="image/*" multiple hidden data-faup></label>` : ""}</div>
    <div class="panel-b">${FA.busy ? `<div class="fa-prog"><div><b>${esc(FA.busy.t)}</b><span>${FA.busy.i} / ${FA.busy.n}</span></div><i><em style="width:${FA.busy.n ? Math.round((FA.busy.i / FA.busy.n) * 100) : 0}%"></em></i></div>` : ""}
    ${
      a
        ? `<div class="fa-grid">${e.fotos
            .map(
              (
                l,
                d,
              ) => `<div class="fa-it${FA.sel === l.id ? " sel" : ""}${e.cover === l.id || (!e.cover && d === 0) ? " cov" : ""}" data-faid="${esc(l.id)}"><button type="button" class="fa-img" data-fa="kies" aria-label="Foto ${d + 1} kiezen voor het voorbeeld"><img data-famini="${esc(l.id)}" alt="" loading="lazy"></button>
      ${canWrite ? `<div class="fa-ib"><button type="button" data-fa="cover" title="Als omslagfoto" aria-label="Als omslagfoto">★</button><button type="button" data-fa="links" title="Naar voren" aria-label="Naar voren"${d ? "" : " disabled"}>‹</button><button type="button" data-fa="rechts" title="Naar achteren" aria-label="Naar achteren"${d < a - 1 ? "" : " disabled"}>›</button><button type="button" data-fa="weg" title="Verwijderen" aria-label="Foto verwijderen">✕</button></div>` : ""}</div>`,
            )
            .join("")}</div>`
        : `<label class="fa-drop${canWrite ? "" : " uit"}" data-fadrop>${ic("upload")}<b>Sleep foto's hierheen of klik om op te laden</b><span>JPG, PNG of HEIC van je gsm. Ze worden automatisch verkleind.</span><input type="file" accept="image/*" multiple hidden data-faup${t}></label>`
    }</div></div>
  <div class="panel fa-save"><div class="panel-b" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
    ${canWrite ? '<button class="btn danger ghost" data-fa="verwijder">Album verwijderen</button>' : ""}<span class="grow"></span>
    <button class="btn" data-fa="voorbeeld"${a ? "" : " disabled"}>${ic("search")}Voorbeeld album</button>
    ${canWrite ? (i ? `${(e.delen || "leden") !== "niet" ? `<button class="btn" data-fa="mail" title="Mail de leden dat er een nieuw album is">${ic("mails")}${e.mail ? "Opnieuw mailen" : "Mail naar de leden"}</button>` : ""}<button class="btn" data-fa="depubliceer">Offline halen</button><button class="btn primary" data-fa="publiceer"${r && !FA.busy ? "" : " disabled"}>Wijzigingen publiceren</button>` : `<button class="btn primary" data-fa="publiceer"${a && !FA.busy ? "" : " disabled"}>Publiceren</button>`) : ""}</div></div>`;
}
{
  const e = VIEWS.fotos;
  ((VIEWS.fotos = function () {
    const t = e.apply(this, arguments);
    if (FA.id && FA.a) return { title: FA.a.titel || "Fotoalbum", actions: "", body: faEditor };
    const a = t.body;
    return (
      (t.body = function () {
        return `<div id="faMeterBox">${faMeter()}</div>` + String(a.apply(this, arguments));
      }),
      {
        ...t,
        actions: canWrite
          ? `${FA.a ? "" : `<button class="btn" data-w data-fa="mailkies" title="Mail de leden over een gepubliceerd album">${ic("mails")}Mail naar de leden</button>`}<button class="btn primary" data-w data-act="faNieuw">${ic("plus")}Album maken</button>`
          : "",
      }
    );
  }),
    Object.assign(VIEWS.fotos, e),
    (VIEWS.fotos.after = () => {
      if (!(FA.id && FA.a)) {
        faCovers();
        return;
      }
      if ((faMinis(), faWmVoorbeeld(), FA.focus)) {
        const t = $(FA.focus.sel);
        if (t && document.activeElement !== t) {
          t.focus();
          try {
            t.setSelectionRange(FA.focus.pos, FA.focus.pos);
          } catch {}
        }
      }
    }));
}
async function faMinis() {
  const e = FA.a;
  if (!e) return;
  const t = $$("[data-famini]");
  if (!t.length) return;
  const a = await faUrls(t.map((n) => faPad(e.id, "mini", n.dataset.famini)));
  t.forEach((n, s) => {
    a[s] && (n.src = a[s]);
  });
}
let FA_WMJOB = 0;
async function faWmVoorbeeld() {
  const e = $("#faWmC");
  if (!e || !FA.a) return;
  const t = FA.a,
    a = ++FA_WMJOB,
    n = t.fotos.find((i) => i.id === FA.sel) || t.fotos.find((i) => i.id === t.cover) || t.fotos[0],
    s = e.getContext("2d");
  if (!n) {
    ((e.width = 800), (e.height = 300), (s.fillStyle = "#eee"), s.fillRect(0, 0, 800, 300));
    return;
  }
  try {
    const [i] = await faUrls([faPad(t.id, "bron", n.id)]),
      o = FA.urls["bmp:" + n.id] || (await createImageBitmap(await faBlob(faPad(t.id, "bron", n.id), i)));
    if (((FA.urls["bmp:" + n.id] = o), a !== FA_WMJOB)) return;
    const r = Math.min(1, 900 / Math.max(o.width, o.height));
    ((e.width = Math.round(o.width * r)), (e.height = Math.round(o.height * r)), s.drawImage(o, 0, 0, e.width, e.height));
    const l = t.watermerk;
    if (l && l.docId) {
      const d = await faLogo(l.docId);
      if (a !== FA_WMJOB) return;
      d && faWmTeken(s, e.width, e.height, d.bmp, l);
    }
  } catch {}
}
function faMailKies() {
  const e = [...S.fotoalbums.values()]
    .filter((t) => t && t.status === "gepubliceerd" && (t.delen || "leden") !== "niet")
    .sort((t, a) => String(a.datum || "").localeCompare(String(t.datum || "")));
  if (!e.length) {
    toast("Publiceer eerst een album.", !0);
    return;
  }
  (modal(
    "Mail naar de leden",
    `<p style="margin:0 0 10px">Over welk album wil je de leden mailen?</p><div class="mlist altijd">${e.map((t) => `<button type="button" class="ml-row" data-famk="${esc(t.id)}"><span class="ml-m"><span class="ml-n"><b>${esc(t.titel || "Fotoalbum")}</b>${t.delen === "bestuur" ? ' <span class="pill neutral">enkel bestuur</span>' : ""}</span><span class="ml-s">${esc(t.datum ? new Date(t.datum).toLocaleDateString("nl-BE", { day: "numeric", month: "long", year: "numeric" }) : "")}${t.mail ? " · al gemaild op " + esc(new Date(t.mail.op).toLocaleDateString("nl-BE")) : ""}</span></span><span class="ml-chev" aria-hidden="true">›</span></button>`).join("")}</div>`,
    '<button class="btn" data-act="closeModal">Annuleren</button>',
  ),
    document.querySelectorAll("[data-famk]").forEach(
      (t) =>
        (t.onclick = () => {
          const a = S.fotoalbums.get(t.dataset.famk);
          a && faMail({ ...a, id: t.dataset.famk });
        }),
    ));
}
function faMail(e) {
  const t = e || FA.a;
  if (!t) return;
  const a = (s) => api("/api/mail?f=albummail", { method: "POST", body: JSON.stringify({ album: t.id, ...s }) });
  modal(
    "Mail naar de leden",
    `<div class="stack" style="gap:12px"><p style="margin:0">Laat de leden weten dat <b>${esc(t.titel || "het album")}</b> online staat. Elk lid krijgt een knop naar zijn persoonlijke pagina met alle fotoalbums.</p>
    <div id="faMI" class="muted">Even tellen…</div><div class="err" id="faME"></div></div>`,
    '<button class="btn" data-act="closeModal">Annuleren</button><span class="grow"></span><button class="btn" id="faMT" disabled>Voorbeeld naar mij</button><button class="btn primary" id="faMS" disabled>Versturen</button>',
  );
  let n = null;
  (a({ actie: "stand" })
    .then((s) => {
      n = s;
      const i = s.vorige;
      $("#faMI").innerHTML = s.klaar
        ? s.smtp
          ? `Naar <b>${s.aantal}</b> ${s.delen === "bestuur" ? "bestuursleden" : "actieve leden"} met een e-mailadres.${s.zonder && s.zonder.length ? ` <span class="small">${s.zonder.length} zonder e-mailadres.</span>` : ""}${i ? `<div class="pill warn" style="margin-top:8px">Al verstuurd op ${esc(new Date(i.op).toLocaleString("nl-BE", { dateStyle: "short", timeStyle: "short" }))} naar ${i.aantal} leden</div>` : ""}`
          : "Versturen is niet ingesteld."
        : "Publiceer het album eerst.";
      const o = s.klaar && s.smtp && s.aantal > 0;
      (($("#faMT").disabled = !(s.klaar && s.smtp)), ($("#faMS").disabled = !o), i && ($("#faMS").textContent = "Opnieuw versturen"));
    })
    .catch((s) => {
      (($("#faMI").textContent = ""), ($("#faME").textContent = s.message || String(s)));
    }),
    ($("#faMT").onclick = async (s) => {
      const i = s.currentTarget;
      i.disabled = !0;
      try {
        const o = await a({ actie: "test" });
        toast("Voorbeeld verstuurd naar " + o.naar + ".");
      } catch (o) {
        toast("Lukt niet: " + (o.message || o), !0);
      }
      i.disabled = !1;
    }),
    ($("#faMS").onclick = () => {
      n &&
        confirmBox(`De mail naar <b>${n.aantal}</b> leden versturen?`, "Versturen", async () => {
          try {
            const s = await a({ actie: "stuur", opnieuw: !!n.vorige });
            (FA.a && FA.a.id === t.id && (FA.a.mail = { op: new Date().toISOString(), aantal: s.aantal, delen: n.delen }),
              closeModal(),
              renderBody(),
              toast(`Mail verstuurd naar ${s.aantal} leden.`));
          } catch (s) {
            toast("Lukt niet: " + (s.message || s), !0);
          }
        });
    }));
}
function faFoutMelding(e, t) {
  const a = t.some((s) => s.heic),
    n = [...new Set(t.map((s) => s.fout))];
  modal(
    e ? "Niet alle foto's zijn opgeladen" : "Opladen mislukt",
    `<p style="margin:0">${e ? `${e} foto${e === 1 ? "" : "'s"} opgeladen, ` : ""}${t.length} lukte${t.length === 1 ? "" : "n"} niet.</p>
    ${a ? `<p style="margin:10px 0 0"><b>HEIC-foto's van een iPhone</b> kan je browser op de computer niet lezen. Laad ze rechtstreeks op vanaf de iPhone (dan worden ze automatisch omgezet), of zet ze eerst om naar JPG.</p>` : ""}
    <p class="muted small" style="margin:10px 0 4px">Reden${n.length > 1 ? "en" : ""}:</p><ul class="small" style="margin:0;padding-left:18px;max-height:200px;overflow:auto">${t
      .slice(0, 30)
      .map((s) => `<li>${esc(s.naam)}: ${esc(s.fout)}</li>`)
      .join("")}${t.length > 30 ? `<li>… en nog ${t.length - 30}</li>` : ""}</ul>`,
    '<button class="btn primary" data-act="closeModal">OK</button>',
  );
}
async function faOpladen(e) {
  const t = FA.a;
  if (!t || !e.length) return;
  if (((e = [...e].filter((l) => /^image\//.test(l.type) || /\.(heic|heif|jpe?g|png|webp)$/i.test(l.name))), !e.length)) {
    toast("Kies foto's (JPG of PNG).", !0);
    return;
  }
  if (!(await faPast(e.length, t.opslag === "r2"))) return;
  ((FA.vol = null), (FA.busy = { t: "Foto's opladen", i: 0, n: e.length }), renderBody());
  let a = 0;
  const n = [],
    s = [];
  let i = 0;
  const o = async () => {
    for (; i < e.length; ) {
      const l = e[i++];
      try {
        const c = await fotoVerklein(l, 1920, 0.86),
          u = faId(),
          p = document.createElement("canvas"),
          g = Math.min(1, 400 / Math.max(c.w, c.h));
        ((p.width = Math.round(c.w * g)),
          (p.height = Math.round(c.h * g)),
          p.getContext("2d").drawImage(c.canvas, 0, 0, p.width, p.height));
        const m = await new Promise((w) => p.toBlob(w, "image/jpeg", 0.8));
        (await faUp(faPad(t.id, "bron", u), c.blob), await faUp(faPad(t.id, "mini", u), m));
        let b = {};
        try {
          b = faKenmerk(p);
        } catch {}
        n.push({ id: u, naam: String(l.name || "").slice(0, 120), w: c.w, h: c.h, _t: l.lastModified || 0, t: l.lastModified || 0, ...b });
      } catch (c) {
        (a++,
          console.error(c),
          s.push({
            naam: String(l.name || "foto"),
            heic: /hei[cf]/i.test((l.type || "") + " " + (l.name || "")),
            fout: String((c && c.message) || c || "onbekende fout").slice(0, 160),
          }));
      }
      FA.busy.i++;
      const d = $(".fa-prog");
      d &&
        ((d.querySelector("span").textContent = FA.busy.i + " / " + FA.busy.n),
        (d.querySelector("em").style.width = Math.round((FA.busy.i / FA.busy.n) * 100) + "%"));
    }
  };
  (await Promise.all([o(), o(), o()]), n.sort((l, d) => l._t - d._t || l.naam.localeCompare(d.naam, "nl", { numeric: !0 })));
  for (const l of n) (delete l._t, t.fotos.push(l));
  if ((!t.cover && t.fotos[0] && (t.cover = t.fotos[0].id), (FA.busy = null), await faSave(!0), renderBody(), FA.vol)) {
    modal(
      "Fotoruimte vol",
      `<p style="margin:0">${esc(FA.vol)}</p><p class="muted small">${n.length} foto's werden wel opgeladen.</p>`,
      '<button class="btn primary" data-act="closeModal">OK</button>',
    );
    return;
  }
  if (a) {
    (faR2Api("fout", { fouten: s.slice(0, 20) }).catch(() => {}), faFoutMelding(n.length, s));
    return;
  }
  toast(n.length + " foto" + (n.length === 1 ? "" : "'s") + " opgeladen.");
  const r = new Set(n.map((l) => l.id));
  FA.a === t &&
    faDubbels(t).some((l) => l.some((d) => r.has(d.id))) &&
    setTimeout(() => {
      FA.a === t && !document.querySelector(".modal") && faDubModal();
    }, 500);
}
async function faPubliceer() {
  const e = FA.a;
  if (!e || !e.fotos.length) return;
  FA.vol = null;
  const t = faWmKey(e),
    a = e.watermerk && e.watermerk.docId ? e.watermerk : null;
  let n = null;
  if (a && ((n = await faLogo(a.docId)), !n)) {
    toast("Het logo voor het watermerk is niet gevonden.", !0);
    return;
  }
  const s = e.fotos.filter((d) => faWmNorm(d.pubKey) !== faWmNorm(t));
  ((FA.busy = { t: "Foto's klaarmaken met watermerk", i: 0, n: s.length }), renderBody());
  let i = 0,
    o = 0;
  const r = async () => {
    for (; o < s.length; ) {
      const d = s[o++];
      try {
        const [u] = await faUrls([faPad(e.id, "bron", d.id)]),
          p = await createImageBitmap(await faBlob(faPad(e.id, "bron", d.id), u)),
          g = Math.min(1, 1600 / Math.max(p.width, p.height)),
          m = Math.round(p.width * g),
          b = Math.round(p.height * g),
          w = document.createElement("canvas");
        ((w.width = m), (w.height = b));
        const x = w.getContext("2d");
        ((x.imageSmoothingQuality = "high"), x.drawImage(p, 0, 0, m, b), a && faWmTeken(x, m, b, n.bmp, a));
        const h = await new Promise((j) => w.toBlob(j, "image/jpeg", 0.84)),
          v = document.createElement("canvas"),
          f = Math.min(1, 640 / Math.max(m, b));
        ((v.width = Math.round(m * f)), (v.height = Math.round(b * f)));
        const k = v.getContext("2d");
        ((k.imageSmoothingQuality = "high"), k.drawImage(w, 0, 0, v.width, v.height));
        const y = await new Promise((j) => v.toBlob(j, "image/jpeg", 0.8));
        (await faUp(faPad(e.id, "pub", d.id), h), await faUp(faPad(e.id, "klein", d.id), y), (d.pubKey = t), (d.pw = m), (d.ph = b));
      } catch (u) {
        (i++, console.error(u));
      }
      FA.busy.i++;
      const c = $(".fa-prog");
      c &&
        ((c.querySelector("span").textContent = FA.busy.i + " / " + FA.busy.n),
        (c.querySelector("em").style.width = Math.round((FA.busy.i / FA.busy.n) * 100) + "%"));
    }
  };
  if ((await Promise.all([r(), r(), r()]), (FA.busy = null), i)) {
    if ((await faSave(!0), renderBody(), FA.vol)) {
      (modal("Fotoruimte vol", `<p style="margin:0">${esc(FA.vol)}</p>`, '<button class="btn primary" data-act="closeModal">OK</button>'),
        (FA.vol = null));
      return;
    }
    toast(i + " foto's konden niet verwerkt worden. Probeer opnieuw te publiceren.", !0);
    return;
  }
  const l = (e.weg || []).flatMap((d) => ["pub", "klein"].map((c) => faPad(e.id, c, d)));
  (l.length && (await faWis(l)),
    (e.weg = []),
    (e.publiek = {
      token: (e.publiek && e.publiek.token) || faTok(),
      op: new Date().toISOString(),
      door: ME_NAME || "",
      fotos: e.fotos.map((d) => ({ id: d.id, w: d.pw || d.w, h: d.ph || d.h })),
    }),
    (e.status = "gepubliceerd"),
    await faSave(!0),
    renderBody(),
    toast("Album gepubliceerd. Kopieer de link om ze te delen."));
}
async function faVoorbeeld() {
  const e = FA.a,
    t = window.open("/album?voorbeeld=1", "_blank");
  if (!t) {
    toast("Je browser blokkeerde het nieuwe venster.", !0);
    return;
  }
  const a = e.fotos,
    n = await faUrls(a.map((d) => faPad(e.id, "bron", d.id))),
    s = await faUrls(a.map((d) => faPad(e.id, "mini", d.id)));
  let i = null;
  if (e.watermerk && e.watermerk.docId && (await faLogo(e.watermerk.docId))) {
    const [c] = await faUrls([S.documenten.get(e.watermerk.docId).pad]);
    i = { ...e.watermerk, url: c };
  }
  const o = {
    soort: "vbhaAlbum",
    album: {
      titel: e.titel || "Fotoalbum",
      datum: e.datum || "",
      omschrijving: e.omschrijving || "",
      fotograaf: e.fotograaf || "",
      cover: e.cover,
      fotos: a.map((d, c) => ({ id: d.id, w: d.w, h: d.h, g: n[c], k: s[c] })),
    },
    wm: i,
  };
  let r = !1;
  const l = (d) => {
    d.source === t &&
      d.data &&
      d.data.soort === "vbhaAlbumKlaar" &&
      ((r = !0), t.postMessage(o, location.origin), removeEventListener("message", l));
  };
  (addEventListener("message", l),
    setTimeout(() => {
      if (!r)
        try {
          t.postMessage(o, location.origin);
        } catch {}
    }, 2500));
}
async function faVerwijder() {
  const e = FA.a;
  confirmBox(
    `Album <b>${esc(e.titel || "")}</b> met alle ${e.fotos.length} foto's verwijderen? De deelbare link werkt dan niet meer.`,
    "Verwijderen",
    async () => {
      closeModal();
      const t = [...new Set([...e.fotos.map((a) => a.id), ...(e.weg || []), ...((e.publiek && e.publiek.fotos) || []).map((a) => a.id)])];
      (await faWis(t.flatMap((a) => ["bron", "mini", "pub", "klein"].map((n) => faPad(e.id, n, a)))),
        await write("fotoalbums", e.id, null, { del: !0 }),
        (FA.id = null),
        (FA.a = null),
        renderBody(),
        toast("Album verwijderd."));
    },
  );
}
(document.addEventListener("click", async (e) => {
  const t = e.target.closest("[data-act]");
  if (t) {
    if (t.dataset.act === "faNieuw") {
      if (t.disabled) return;
      t.disabled = !0;
      const l = await faR2Aan();
      t.disabled = !1;
      const d = "album-" + faId(),
        c = {
          soort: "eigen",
          opslag: l ? "r2" : "supabase",
          titel: "",
          datum: "",
          jaar: JAAR,
          fotograaf: "",
          omschrijving: "",
          fotos: [],
          watermerk: null,
          status: "concept",
          aangemaakt: new Date().toISOString(),
          door: ME_NAME || "",
        };
      (S.fotoalbums.set(d, { ...c, id: d }),
        (FA.id = d),
        (FA.a = { ...c, id: d }),
        (FA.sel = null),
        faSave(!0),
        renderBody(),
        setTimeout(() => {
          const u = $("#faT");
          u && u.focus();
        }, 60));
      return;
    }
    if (t.dataset.act === "faOpen") {
      faOpen(t.dataset.id);
      return;
    }
  }
  const a = e.target.closest("[data-fa]");
  if (a && a.dataset.fa === "mailkies") {
    faMailKies();
    return;
  }
  if (!a || !FA.a) return;
  const n = FA.a,
    s = a.dataset.fa,
    i = a.closest("[data-faid]"),
    o = i && i.dataset.faid,
    r = n.fotos.findIndex((l) => l.id === o);
  if (s === "terug") {
    faSluit();
    return;
  }
  if (s === "kies") {
    ((FA.sel = o), $$(".fa-it").forEach((d) => d.classList.toggle("sel", d.dataset.faid === o)));
    const l = $("#faWmT");
    (l && (l.textContent = "Voorbeeld op de gekozen foto. Klik op een andere foto om te wisselen."),
      faWmVoorbeeld(),
      $("#faWmC").scrollIntoView({ block: "nearest", behavior: "smooth" }));
    return;
  }
  if (s === "voorbeeld") {
    faVoorbeeld();
    return;
  }
  if (s === "kopie") {
    try {
      (await navigator.clipboard.writeText(faLink(n)), toast("Link gekopieerd."));
    } catch {
      prompt("Kopieer de link:", faLink(n));
    }
    return;
  }
  if (s === "deel") {
    try {
      await navigator.share({ title: n.titel, text: "Bekijk de foto's van " + (n.titel || ""), url: faLink(n) });
    } catch (l) {
      if (!(l && l.name === "AbortError"))
        try {
          (await navigator.clipboard.writeText(faLink(n)), toast("Link gekopieerd."));
        } catch {}
    }
    return;
  }
  if (!(!canWrite || FA.busy)) {
    if (s === "cover") {
      ((n.cover = o), faSave(), renderBody());
      return;
    }
    if (s === "links" && r > 0) {
      (([n.fotos[r - 1], n.fotos[r]] = [n.fotos[r], n.fotos[r - 1]]), faSave(), renderBody());
      return;
    }
    if (s === "rechts" && r < n.fotos.length - 1) {
      (([n.fotos[r + 1], n.fotos[r]] = [n.fotos[r], n.fotos[r + 1]]), faSave(), renderBody());
      return;
    }
    if (s === "weg") {
      (n.fotos.splice(r, 1),
        n.cover === o && (n.cover = n.fotos[0] ? n.fotos[0].id : null),
        FA.sel === o && (FA.sel = null),
        faWis([faPad(n.id, "bron", o), faPad(n.id, "mini", o)]),
        n.status === "gepubliceerd" ? (n.weg = n.weg || []).push(o) : faWis([faPad(n.id, "pub", o), faPad(n.id, "klein", o)]),
        faSave(!0),
        renderBody());
      return;
    }
    if (s === "mail") {
      faMail();
      return;
    }
    if (s === "publiceer") {
      if (!(n.titel || "").trim()) {
        toast("Geef het album eerst een titel.", !0);
        const l = $("#faT");
        l && l.focus();
        return;
      }
      ((a.disabled = !0), await faPubliceer());
      return;
    }
    if (s === "depubliceer") {
      confirmBox(
        "Album offline halen? De deelbare link toont dan een melding. Publiceer je later opnieuw, dan werkt dezelfde link weer.",
        "Offline halen",
        async () => {
          (closeModal(), (n.status = "concept"), await faSave(!0), renderBody(), toast("Het album staat offline."));
        },
      );
      return;
    }
    if (s === "verwijder") {
      faVerwijder();
      return;
    }
  }
}),
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-fapos]");
    !t ||
      !FA.a ||
      !canWrite ||
      ((FA.a.watermerk = { ...faWmDef(), ...FA.a.watermerk, pos: t.dataset.fapos }),
      $$("[data-fapos]").forEach((a) => {
        const n = a === t;
        (a.classList.toggle("on", n), a.setAttribute("aria-checked", n));
      }),
      faSave(),
      faWmVoorbeeld());
  }),
  document.addEventListener("input", (e) => {
    const t = e.target;
    if (FA.a) {
      if (t.dataset.faf) {
        ((FA.a[t.dataset.faf] = t.value),
          t.dataset.faf === "datum" && /^\d{4}/.test(t.value) && (FA.a.jaar = Number(t.value.slice(0, 4))),
          (FA.focus = { sel: `[data-faf="${t.dataset.faf}"]`, pos: t.selectionStart }),
          faSave());
        return;
      }
      if (t.dataset.fawm) {
        const a = t.dataset.fawm;
        if (a === "docId") {
          ((FA.a.watermerk = t.value ? { ...faWmDef(), ...(FA.a.watermerk || {}), docId: t.value } : null), faSave(), renderBody());
          return;
        }
        FA.a.watermerk = { ...faWmDef(), ...FA.a.watermerk, [a]: Number(t.value) };
        const n = $(a === "grootte" ? "#faWgV" : "#faWdV");
        (n && (n.textContent = t.value + "%"), faSave(), faWmVoorbeeld());
      }
    }
  }),
  document.addEventListener("focusout", (e) => {
    e.target.dataset &&
      e.target.dataset.faf &&
      setTimeout(() => {
        (document.activeElement && document.activeElement.dataset && document.activeElement.dataset.faf) || (FA.focus = null);
      }, 0);
  }),
  document.addEventListener("change", (e) => {
    if (e.target.dataset && e.target.dataset.faup !== void 0) {
      const t = [...(e.target.files || [])];
      ((e.target.value = ""), faOpladen(t));
    }
  }),
  document.addEventListener("dragover", (e) => {
    const t = e.target.closest && e.target.closest("[data-fadrop],.fa-grid");
    t && FA.a && canWrite && (e.preventDefault(), t.classList.add("over"));
  }),
  document.addEventListener("dragleave", (e) => {
    const t = e.target.closest && e.target.closest("[data-fadrop],.fa-grid");
    t && t.classList.remove("over");
  }),
  document.addEventListener("drop", (e) => {
    const t = e.target.closest && e.target.closest("[data-fadrop],.fa-grid");
    !t || !FA.a || !canWrite || (e.preventDefault(), t.classList.remove("over"), faOpladen([...(e.dataTransfer.files || [])]));
  }),
  addEventListener("beforeunload", (e) => {
    FA.busy && (e.preventDefault(), (e.returnValue = ""));
  }),
  addEventListener("hashchange", () => {
    FA.id && route() !== "fotos" && (FA.t && faSave(!0), (FA.id = null), (FA.a = null));
  }));
{
  const e = document.createElement("style");
  ((e.textContent = `
.fa-bar{margin:0}.fa-link .panel-b{display:flex;gap:12px;flex-wrap:wrap;align-items:center;justify-content:space-between}.fa-lk{display:flex;flex-direction:column;min-width:0;gap:2px}.fa-lk a{word-break:break-all;font-weight:600}.fa-lkb{display:flex;gap:6px;flex-wrap:wrap}
.fa-pos{display:grid;grid-template-columns:repeat(3,38px);gap:5px}.fa-pos button{width:38px;height:28px;border:1px solid var(--line);border-radius:7px;background:var(--soft,#f4f4f5);display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0}
.fa-pos button i{width:10px;height:10px;border-radius:3px;background:var(--line)}.fa-pos button.on{background:var(--ink);border-color:var(--ink)}.fa-pos button.on i{background:#fff}.fa-pos button:disabled{opacity:.45;cursor:default}
input[type=range]{width:100%;accent-color:var(--ink)}
.fa-wmv{display:flex;flex-direction:column;gap:6px}.fa-wmv canvas{width:100%;height:auto;border-radius:10px;border:1px solid var(--line);background:#eee}
.fa-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px;border-radius:12px}.fa-grid.over,.fa-drop.over{outline:2px dashed var(--ink);outline-offset:4px}
.fa-it{position:relative;border-radius:10px;overflow:hidden;background:var(--soft,#eee);aspect-ratio:1;border:2px solid transparent}.fa-it.sel{border-color:var(--ink)}
.fa-it.cov::after{content:"Omslag";position:absolute;left:6px;top:6px;background:rgba(0,0,0,.65);color:#fff;font-size:11px;font-weight:600;padding:2px 7px;border-radius:99px;pointer-events:none}
.fa-img{display:block;width:100%;height:100%;border:0;padding:0;background:none;cursor:pointer}.fa-img img{width:100%;height:100%;object-fit:cover;display:block}
.fa-ib{position:absolute;right:4px;bottom:4px;display:flex;gap:3px}.fa-ib button{width:28px;height:28px;border-radius:8px;border:0;background:rgba(0,0,0,.6);color:#fff;font-size:14px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center}.fa-ib button:disabled{opacity:.35}
.fa-ib button:hover:not(:disabled){background:rgba(0,0,0,.85)}@media (hover:hover){.fa-ib{opacity:0;transition:opacity .15s}.fa-it:hover .fa-ib,.fa-it:focus-within .fa-ib{opacity:1}}
.fa-drop{display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;padding:36px 16px;border:2px dashed var(--line);border-radius:14px;cursor:pointer;color:var(--muted)}.fa-drop b{color:var(--ink)}.fa-drop svg{width:28px;height:28px}.fa-drop.uit{pointer-events:none;opacity:.6}
.fa-prog{margin-bottom:12px}.fa-prog div{display:flex;justify-content:space-between;font-size:13.5px;margin-bottom:6px}.fa-prog i{display:block;height:8px;border-radius:99px;background:var(--line);overflow:hidden}.fa-prog em{display:block;height:100%;background:var(--ink);transition:width .3s}
@media (min-width:900px){.fa-save{position:sticky;bottom:12px;z-index:5;box-shadow:0 6px 24px rgba(0,0,0,.08)}}
button.ft-hit{position:absolute;inset:0;z-index:1;cursor:pointer;width:100%}
.fa-meter{display:flex;flex-direction:column;gap:6px;padding:12px 14px;border:1px solid var(--line);border-radius:12px;background:var(--surface,#fff)}.fa-meter div{display:flex;justify-content:space-between;font-size:13.5px}.fa-meter span{color:var(--muted)}.fa-meter i{display:block;height:8px;border-radius:99px;background:var(--line);overflow:hidden}.fa-meter em{display:block;height:100%}.fa-meter small{font-size:12.5px}#faMeterBox:empty{display:none}`),
    document.head.appendChild(e));
}
function faKenmerk(e) {
  const t = e.width,
    a = e.height,
    n = document.createElement("canvas"),
    s = n.getContext("2d", { willReadFrequently: !0 });
  ((n.width = 9), (n.height = 8), s.drawImage(e, 0, 0, 9, 8));
  const i = s.getImageData(0, 0, 9, 8).data,
    o = (h) => i[h * 4] * 0.299 + i[h * 4 + 1] * 0.587 + i[h * 4 + 2] * 0.114;
  let r = "";
  for (let h = 0; h < 8; h++) {
    let v = 0;
    for (let f = 0; f < 8; f++) v = (v << 1) | (o(h * 9 + f) > o(h * 9 + f + 1) ? 1 : 0);
    r += v.toString(16).padStart(2, "0");
  }
  ((n.width = 4), (n.height = 4), s.drawImage(e, 0, 0, 4, 4));
  const l = s.getImageData(0, 0, 4, 4).data;
  let d = "";
  for (let h = 0; h < 16; h++) for (let v = 0; v < 3; v++) d += l[h * 4 + v].toString(16).padStart(2, "0");
  const c = Math.min(1, 256 / Math.max(t, a)),
    u = Math.max(8, Math.round(t * c)),
    p = Math.max(8, Math.round(a * c));
  ((n.width = u), (n.height = p), s.drawImage(e, 0, 0, u, p));
  const g = s.getImageData(0, 0, u, p).data,
    m = new Float32Array(u * p);
  for (let h = 0; h < u * p; h++) m[h] = g[h * 4] * 0.299 + g[h * 4 + 1] * 0.587 + g[h * 4 + 2] * 0.114;
  let b = 0,
    w = 0,
    x = 0;
  for (let h = 1; h < p - 1; h++)
    for (let v = 1; v < u - 1; v++) {
      const f = h * u + v,
        k = 4 * m[f] - m[f - 1] - m[f + 1] - m[f - u] - m[f + u];
      ((b += k), (w += k * k), x++);
    }
  return { dh: r, kl: d, sc: x ? Math.round(w / x - (b / x) ** 2) : 0 };
}
function faHam(e, t) {
  let a = 0;
  for (let n = 0; n < 16; n += 2) {
    let s = parseInt(e.substr(n, 2), 16) ^ parseInt(t.substr(n, 2), 16);
    for (; s; ) ((a += s & 1), (s >>= 1));
  }
  return a;
}
function faKl(e, t) {
  let a = 0;
  for (let n = 0; n < 96; n += 2) a += Math.abs(parseInt(e.substr(n, 2), 16) - parseInt(t.substr(n, 2), 16));
  return a / 48;
}
function faLijkt(e, t) {
  if (
    !e.dh ||
    !t.dh ||
    !e.kl ||
    !t.kl ||
    (e.t && t.t && Math.abs(e.t - t.t) > 3 * 6e4) ||
    (e.w && e.h && t.w && t.h && Math.abs(e.w / e.h - t.w / t.h) > 0.05)
  )
    return !1;
  const a = faHam(e.dh, t.dh),
    n = faKl(e.kl, t.kl);
  return (a <= 14 && n <= 24) || (a <= 24 && n <= 18);
}
const faDubSleutel = (e) =>
  e
    .map((t) => t.id)
    .sort()
    .join(",");
function faDubbels(e) {
  const t = e.fotos || [],
    a = t.map((o, r) => r),
    n = (o) => (a[o] === o ? o : (a[o] = n(a[o])));
  for (let o = 0; o < t.length; o++) for (let r = o + 1; r < Math.min(t.length, o + 6); r++) faLijkt(t[o], t[r]) && (a[n(r)] = n(o));
  const s = new Map();
  t.forEach((o, r) => {
    const l = n(r);
    (s.has(l) || s.set(l, []), s.get(l).push(o));
  });
  const i = new Set(e.dubOk || []);
  return [...s.values()].filter((o) => o.length > 1 && !i.has(faDubSleutel(o)));
}
const faBeste = (e) => e.reduce((t, a) => ((a.sc || 0) > (t.sc || 0) ? a : t), e[0]);
async function faKenmerkenAanvullen() {
  const e = FA.a;
  if (!e || FA.kmBezig || !canWrite) return;
  const t = e.fotos.filter((s) => !s.dh);
  if (!t.length) return;
  FA.kmBezig = !0;
  let a = 0,
    n = 0;
  try {
    const s = await faUrls(t.map((o) => faPad(e.id, "mini", o.id))),
      i = async () => {
        for (; a < t.length; ) {
          const o = a++,
            r = t[o];
          if (s[o])
            try {
              const l = await createImageBitmap(await (await fetch(s[o])).blob());
              (Object.assign(r, faKenmerk(l)), l.close && l.close(), n++);
            } catch {}
        }
      };
    await Promise.all([i(), i(), i(), i()]);
  } finally {
    FA.kmBezig = !1;
  }
  FA.a === e && (n && faSave(!0), faDubBalk());
}
function faDubBalk() {
  const e = FA.a,
    t = $(".fa-grid");
  if (!e) return;
  let a = $("#faDub");
  if (!t) {
    a && a.remove();
    return;
  }
  a || (t.insertAdjacentHTML("beforebegin", '<div id="faDub"></div>'), (a = $("#faDub")));
  const n = faDubbels(e),
    s = new Set(n.flat().map((o) => o.id));
  $$(".fa-it").forEach((o) => o.classList.toggle("dub", s.has(o.dataset.faid)));
  const i = n.reduce((o, r) => o + r.length - 1, 0);
  a.innerHTML = n.length
    ? `<div class="fa-dub"><span><b>${n.length === 1 ? "1 reeks" : n.length + " reeksen"} gelijkaardige foto's</b> <span class="muted">· ${i} ${i === 1 ? "foto" : "foto's"} mogelijk overbodig</span></span><button type="button" class="btn sm" data-fa="dubbels">Bekijken</button></div>`
    : FA.kmBezig
      ? `<div class="fa-dub stil"><span class="muted small">Controle op gelijkaardige foto's…</span></div>`
      : "";
}
function faDubModal(e) {
  const t = FA.a;
  if (!t) return;
  const a = faDubbels(t);
  if (!a.length) {
    (closeModal(), toast("Geen gelijkaardige foto's (meer) gevonden."), faDubBalk());
    return;
  }
  const n = e && FA.dubWeg;
  ((FA.dubWeg = new Set()),
    (FA.dubG = a),
    a.forEach((o) => {
      const r = faBeste(o);
      o.forEach((l) => {
        (n ? n.has(l.id) : l !== r) && FA.dubWeg.add(l.id);
      });
    }));
  const s =
    `<p class="muted small" style="margin:0 0 12px">Deze foto's zijn kort na elkaar genomen en lijken sterk op elkaar. Van elke reeks blijft standaard de scherpste foto behouden. ${canWrite ? "Tik op een foto om te wisselen tussen behouden en verwijderen." : ""}</p>` +
    a
      .map((o, r) => {
        const l = faBeste(o);
        return `<div class="fa-dg"><div class="fa-dgh"><b>Reeks ${r + 1}</b><span class="muted small">${o.length} foto's</span><span class="grow"></span>${canWrite ? `<button type="button" class="linkbtn" data-fadok="${r}">Geen dubbels</button>` : ""}</div>
      <div class="fa-dgl">${o.map((d) => `<button type="button" class="fa-dgi${FA.dubWeg.has(d.id) ? " weg" : ""}" data-fadw="${esc(d.id)}"${canWrite ? "" : " disabled"} aria-pressed="${FA.dubWeg.has(d.id)}"><img data-famini2="${esc(d.id)}" alt=""><span class="fa-dgs">${FA.dubWeg.has(d.id) ? "Verwijderen" : "Behouden"}</span>${d === l ? "<em>scherpst</em>" : ""}</button>`).join("")}</div></div>`;
      })
      .join("");
  (modal(
    "Gelijkaardige foto's",
    s,
    `<button class="btn" data-act="closeModal">Sluiten</button>${canWrite ? '<button class="btn danger" data-fa="dubweg" id="faDubGo"></button>' : ""}`,
    { wide: !0 },
  ),
    faDubKnop());
  const i = $$("[data-famini2]");
  faUrls(i.map((o) => faPad(t.id, "mini", o.dataset.famini2))).then((o) =>
    i.forEach((r, l) => {
      o[l] && (r.src = o[l]);
    }),
  );
}
function faDubKnop() {
  const e = $("#faDubGo");
  if (!e) return;
  const t = FA.dubWeg.size;
  ((e.disabled = !t), (e.textContent = t ? `${t} ${t === 1 ? "foto" : "foto's"} verwijderen` : "Niets geselecteerd"));
}
function faWegMeerdere(e) {
  const t = FA.a,
    a = new Set(e);
  ((t.fotos = t.fotos.filter((n) => !a.has(n.id))),
    a.has(t.cover) && (t.cover = t.fotos[0] ? t.fotos[0].id : null),
    a.has(FA.sel) && (FA.sel = null),
    faWis(e.flatMap((n) => [faPad(t.id, "bron", n), faPad(t.id, "mini", n)])),
    t.status === "gepubliceerd"
      ? (t.weg = t.weg || []).push(...e)
      : faWis(e.flatMap((n) => [faPad(t.id, "pub", n), faPad(t.id, "klein", n)])),
    faSave(!0),
    renderBody());
}
document.addEventListener("click", (e) => {
  if (!FA.a) return;
  const t = e.target.closest("[data-fadw]");
  if (t && canWrite) {
    const s = t.dataset.fadw,
      i = !FA.dubWeg.has(s);
    (i ? FA.dubWeg.add(s) : FA.dubWeg.delete(s),
      t.classList.toggle("weg", i),
      t.setAttribute("aria-pressed", i),
      (t.querySelector(".fa-dgs").textContent = i ? "Verwijderen" : "Behouden"),
      faDubKnop());
    return;
  }
  const a = e.target.closest("[data-fadok]");
  if (a && canWrite) {
    const s = FA.dubG && FA.dubG[Number(a.dataset.fadok)];
    if (!s) return;
    ((FA.a.dubOk = [...new Set([...(FA.a.dubOk || []), faDubSleutel(s)])]), faSave(!0), faDubBalk(), faDubModal(!0));
    return;
  }
  const n = e.target.closest("[data-fa]");
  if (n) {
    if (n.dataset.fa === "dubbels") {
      faDubModal();
      return;
    }
    if (n.dataset.fa === "dubweg" && canWrite && !FA.busy) {
      const s = [...FA.dubWeg].filter((i) => FA.a.fotos.some((o) => o.id === i));
      if (!s.length) return;
      (closeModal(), faWegMeerdere(s), toast(s.length + " " + (s.length === 1 ? "foto" : "foto's") + " verwijderd."));
      return;
    }
  }
});
{
  const e = VIEWS.fotos.after;
  VIEWS.fotos.after = function () {
    const t = e.apply(this, arguments);
    return (FA.id && FA.a && (faDubBalk(), faKenmerkenAanvullen()), t);
  };
}
{
  const e = document.createElement("style");
  ((e.textContent = `
.fa-dub{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:10px 12px;margin-bottom:12px;border-radius:12px;background:#fff7ed;border:1px solid #fed7aa;color:#7c2d12;font-size:14px}
.fa-dub.stil{background:none;border-color:transparent;padding:0 0 6px}
.fa-it.dub{border-color:#f59e0b}
.fa-dg{margin-bottom:16px}.fa-dgh{display:flex;gap:8px;align-items:baseline;margin-bottom:8px}
.fa-dgl{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px}
.fa-dgi{position:relative;padding:0;border:3px solid var(--ok,#16a34a);border-radius:12px;overflow:hidden;background:var(--soft,#eee);aspect-ratio:1;cursor:pointer}
.fa-dgi img{width:100%;height:100%;object-fit:cover;display:block}.fa-dgi.weg{border-color:var(--bad,#b91c1c)}.fa-dgi.weg img{opacity:.45}
.fa-dgs{position:absolute;left:6px;bottom:6px;background:var(--ok,#16a34a);color:#fff;font-size:12px;font-weight:600;padding:2px 8px;border-radius:99px}.fa-dgi.weg .fa-dgs{background:var(--bad,#b91c1c)}
.fa-dgi em{position:absolute;right:6px;top:6px;background:rgba(0,0,0,.65);color:#fff;font-size:11px;font-style:normal;font-weight:600;padding:2px 7px;border-radius:99px}`),
    document.head.appendChild(e));
}
var RECHTEN = null;
const FUNC = [
    ["leden", "Ledenlijst", ["leden"], "Leden"],
    ["punten", "Puntensysteem", ["punten"], "Leden"],
    ["overzicht", "Overzicht", ["boekhouding"], "Financiën"],
    ["financien", "Transacties", ["boekingen", "verwerken"], "Financiën"],
    ["facturen", "Facturen", ["facturen", "inkomend"], "Financiën"],
    ["begroting", "Begroting", ["begroting"], "Financiën"],
    ["historiek", "Historiek", ["historiek"], "Financiën"],
    ["kassa", "Kassa", ["kassa"], "Financiën"],
    ["kalenders", "Kalenders", ["kalenders", "ronde", "kalcontrole"], "Activiteiten"],
    ["kalverdeling", "Dozen meegeven of terugbrengen", [], "Activiteiten"],
    ["fuif", "In Vier en Vlam", ["fuif"], "Activiteiten"],
    ["banket", "Banket", ["banket"], "Activiteiten"],
    ["kinderfeest", "Kinderfeest", ["kinderfeest"], "Activiteiten"],
    ["agenda", "Agenda en verslagen", ["agenda", "verslagen"], "Vereniging"],
    ["sponsors", "Sponsors", ["sponsors"], "Vereniging"],
    ["documenten", "Documenten", ["documenten"], "Vereniging"],
    ["shiften", "Shiften", ["shiften"], "Vereniging"],
    ["mails", "Mail", ["mails"], "Media"],
    ["sms", "Sms", ["sms"], "Media"],
    ["social", "Sociale media", ["social"], "Media"],
    ["website", "Website", ["website"], "Media"],
    ["webshop", "Webshop", ["webshop"], "Media"],
    ["fotos", "Fotoalbums", ["fotos"], "Media"],
  ],
  FUNC_VAN = {};
for (const [e, , t] of FUNC) for (const a of t) FUNC_VAN[a] = e;
const RECHT_LBL = { geen: "Verborgen", lezen: "Lezen", bewerken: "Bewerken" };
function rechtenVanProfiel(e) {
  const t = {};
  for (const [a] of FUNC)
    t[a] =
      e === "admin" || (e === "boekhouder" && ["financien", "facturen", "terug", "overzicht", "historiek", "begroting"].includes(a))
        ? "bewerken"
        : "lezen";
  return t;
}
function recht(e) {
  if (((e = (typeof NAV_ALIAS < "u" && NAV_ALIAS[e]) || e), ROL === "admin")) return "bewerken";
  const t = FUNC_VAN[e];
  return t
    ? t === "sms"
      ? (RECHTEN && ROL === ROL_ECHT && RECHTEN.sms) || "geen"
      : RECHTEN && ROL === ROL_ECHT
        ? RECHTEN[t] || "geen"
        : ROL === "boekhouder" && BOEK_ROUTES.has(e)
          ? "bewerken"
          : "lezen"
    : "lezen";
}
magSchrijven = function (e) {
  return recht(e || route()) === "bewerken";
};
let NAV_ORIG = null;
function navFilter() {
  NAV_ORIG || (NAV_ORIG = NAV.map((t) => (Array.isArray(t) ? t : { ...t, items: [...t.items] })));
  const e = NAV_ORIG.map((t) =>
    Array.isArray(t) ? (recht(t[0]) === "geen" ? null : t) : { ...t, items: t.items.filter((a) => recht(a[0]) !== "geen") },
  ).filter((t) => t && (Array.isArray(t) || t.items.length));
  ((NAV.length = 0), NAV.push(...e));
}
{
  const e = render;
  render = function () {
    if (typeof ROL < "u" && (navFilter(), recht(route()) === "geen" && route() !== "dashboard")) {
      location.hash = "#dashboard";
      return;
    }
    return e.apply(this, arguments);
  };
}
document.addEventListener(
  "click",
  (e) => {
    const t = e.target.closest('a[href^="#"]');
    if (!t) return;
    const a = t.getAttribute("href").slice(1);
    a && recht(a) === "geen" && (e.preventDefault(), toast("Dit onderdeel is niet beschikbaar voor jou.", !0));
  },
  !0,
);
function rgHtml(e) {
  const t = e.rechten || rechtenVanProfiel(e.rol === "admin" ? "lezer" : e.rol);
  return `<div class="fld full" id="rgWrap"><span class="lbl">Wat mag ${esc((e.naam || "deze persoon").split(" ")[0])} zien en doen?</span>
   <div class="rg-tab">${FUNC.map(([a, n, , s], i) => `${s && s !== (FUNC[i - 1] || [])[3] ? `<div class="rg-g">${esc(s)}</div>` : ""}<div class="rg-r${a === "kalverdeling" ? " rg-sub" : ""}"><span>${esc(n)}</span><div class="seg rg-seg" role="radiogroup" aria-label="${esc(n)}">${["geen", "lezen", "bewerken"].map((o) => `<button type="button" role="radio" data-rgf="${a}" data-v="${o}" aria-checked="${(t[a] || "geen") === o}" class="${(t[a] || "geen") === o ? "on" : ""}">${RECHT_LBL[o]}</button>`).join("")}</div></div>`).join("")}
   <div class="rg-snel"><span class="muted small">Alles op:</span>${["geen", "lezen", "bewerken"].map((a) => `<button type="button" class="btn sm ghost" data-rgall="${a}">${RECHT_LBL[a]}</button>`).join("")}</div></div></div>`;
}
function rgLees() {
  const e = $("#rgWrap");
  if (!e) return;
  const t = {};
  for (const [a] of FUNC) {
    const n = e.querySelector(`[data-rgf="${a}"].on`);
    t[a] = n ? n.dataset.v : "geen";
  }
  return t;
}
function rgAdmin() {
  const e = $("#rgWrap"),
    t = $("#gbAdm"),
    a = $("#gbBoekW");
  (e && t && (e.hidden = t.checked), a && t && (a.hidden = t.checked));
}
document.addEventListener("change", (e) => {
  e.target.id === "gbAdm" && rgAdmin();
});
{
  const e = gbNieuw;
  gbNieuw = function () {
    e.apply(this, arguments);
    const t = $("#fGb");
    t && (t.querySelector(".err").insertAdjacentHTML("beforebegin", rgHtml({ rol: "lezer", naam: "" })), rgAdmin());
  };
}
{
  const e = gbEdit;
  gbEdit = function (t) {
    e.apply(this, arguments);
    const a = GB.gebruikers.find((r) => r.id === t),
      n = $("#fGb");
    if (!a || !n) return;
    const s = n.querySelector("#gbReset");
    ((s ? s.closest(".fld") : n.querySelector(".err")).insertAdjacentHTML("beforebegin", rgHtml(a)), rgAdmin());
    const o = $("#gbOk");
    o.onclick = async () => {
      const r = $("#gbAdm").checked,
        l = { naam: $("#gbN").value.trim(), rol: gbRol() },
        d = r ? null : rgLees();
      try {
        (await api("/api/gebruikers", { method: "POST", body: JSON.stringify({ actie: "wijzig", id: t, ...l, rechten: d }) }),
          closeModal(),
          toast("Bewaard."),
          gbLaad());
      } catch (c) {
        $("#gbErr").textContent = c.message;
      }
    };
  };
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-rgf],[data-rgall]");
  if (!t || t.disabled) return;
  const a = $("#rgWrap");
  if (a) {
    if (t.dataset.rgall) {
      a.querySelectorAll("[data-rgf]").forEach((n) => {
        const s = n.dataset.v === t.dataset.rgall;
        (n.classList.toggle("on", s), n.setAttribute("aria-checked", s));
      });
      return;
    }
    t.closest(".rg-seg")
      .querySelectorAll("[data-rgf]")
      .forEach((n) => {
        const s = n === t;
        (n.classList.toggle("on", s), n.setAttribute("aria-checked", s));
      });
  }
});
{
  const e = document.createElement("style");
  ((e.textContent = `.rg-tab{display:flex;flex-direction:column;gap:6px;border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin-bottom:6px}
.rg-r{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:8px}.rg-r>span{font-weight:600;font-size:13.5px;line-height:1.25}.rg-seg{flex-wrap:nowrap}.rg-seg button{font-size:12px;padding:5px 8px}
.rg-snel{display:flex;gap:6px;align-items:center;flex-wrap:wrap;border-top:1px solid var(--line);padding-top:8px;margin-top:4px}`),
    document.head.appendChild(e));
}
var SIM_U = null;
{
  const e = recht;
  recht = function (t) {
    if (SIM_U && ROL !== ROL_ECHT && ROL !== "admin" && SIM_U.rechten) {
      const a = FUNC_VAN[(typeof NAV_ALIAS < "u" && NAV_ALIAS[t]) || t];
      if (a) return SIM_U.rechten[a] || "geen";
    }
    return e.apply(this, arguments);
  };
}
magSchrijven = function (e) {
  return recht(e || route()) === "bewerken";
};
{
  const e = gbBanner;
  gbBanner = function () {
    e.apply(this, arguments);
    const t = $("#simBar .sim-t");
    t &&
      SIM_U &&
      ROL !== ROL_ECHT &&
      (t.innerHTML = `Je bekijkt de app als <b>${esc(SIM_U.naam || SIM_U.email)}</b> (${SIM_U.rechten ? "rechten per functie" : esc(ROL_LBL[ROL].toLowerCase())}).`);
  };
}
{
  const e = gbSim;
  gbSim = function (t, a, n) {
    SIM_U = n || null;
    try {
      n ? sessionStorage.setItem("vbhaSimU", n.id) : sessionStorage.removeItem("vbhaSimU");
    } catch {}
    (e.call(this, t, !0),
      a ||
        toast(
          ROL === ROL_ECHT
            ? "Je ziet de app terug als administrator."
            : "Je bekijkt de app nu als " + (n ? n.naam || n.email : ROL_LBL[ROL].toLowerCase()) + ".",
        ));
  };
}
async function gbSimLijst() {
  if (!GB || !GB.gebruikers || !GB.gebruikers.length)
    try {
      GB = await api("/api/gebruikers");
    } catch {
      GB = { gebruikers: [] };
    }
  return (GB.gebruikers || []).filter((e) => e.rol !== "admin" && !e.ik);
}
gbSimKies = async function () {
  closeAcct();
  const e = await gbSimLijst();
  (modal(
    "Bekijken als",
    `
  ${e.length ? `<h4 style="margin:0 0 6px">Gebruiker</h4><div class="gb-rkeus" style="margin-bottom:14px">${e.map((t) => `<label class="sp-nat"><input type="radio" name="simR" value="u:${esc(t.id)}"${SIM_U && SIM_U.id === t.id ? " checked" : ""}><span><b>${esc(t.naam || t.email)}</b></span></label>`).join("")}</div>` : ""}
  <div class="gb-rkeus"><label class="sp-nat"><input type="radio" name="simR" value="admin"${SIM_U ? "" : " checked"}><span><b>Jezelf (administrator)</b></span></label></div>`,
    '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="simOk">Bekijken</button>',
  ),
    ($("#simOk").onclick = () => {
      const t = ($('input[name="simR"]:checked') || {}).value || "admin";
      if ((closeModal(), t.startsWith("u:"))) {
        const a = e.find((n) => "u:" + n.id === t);
        if (a) {
          gbSim(a.rol === "admin" ? "lezer" : a.rol, !1, a);
          return;
        }
      }
      gbSim(t);
    }));
};
{
  const e = gbSimStart;
  gbSimStart = async function () {
    let t = null;
    try {
      t = sessionStorage.getItem("vbhaSimU");
    } catch {}
    if (t && ROL_ECHT === "admin") {
      const n = (await gbSimLijst()).find((s) => s.id === t);
      if (n) {
        gbSim(n.rol, !0, n);
        return;
      }
    }
    return e.apply(this, arguments);
  };
}
function rechtRuw(e) {
  if (ROL === "admin") return "bewerken";
  const t = (typeof SIM_U < "u" && SIM_U && ROL !== ROL_ECHT && SIM_U.rechten) || (RECHTEN && ROL === ROL_ECHT ? RECHTEN : null);
  return t ? t[e] || "geen" : null;
}
function kalBeperkt() {
  return rechtRuw("kalenders") !== "bewerken" && rechtRuw("kalverdeling") === "bewerken" && ROL !== "admin";
}
{
  const e = recht;
  recht = function (t) {
    const a = e.apply(this, arguments);
    return t === "kalenders" && a !== "bewerken" && rechtRuw("kalverdeling") === "bewerken" ? "bewerken" : a;
  };
}
{
  const e = document.createElement("style");
  ((e.textContent =
    ".rg-g{font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin:14px 0 4px}.rg-g:first-child{margin-top:0}.rg-sub>span{padding-left:14px;font-size:13.5px}"),
    document.head.appendChild(e));
}
ML_VELDEN.push([
  "Puntensysteem",
  [
    ["status_volgend", "Status volgend jaar"],
    ["status_tussenstand", "Tussenstand (persoonlijke zin)"],
    ["status_uitleg", "Uitleg goud (niet bij goudleden)"],
  ],
]);
function stTussen(e) {
  const t = ctx(),
    a = t.rows.get(e);
  if (!a) return { st: "", zin: "" };
  const n = t.c || cfg(),
    s = n.drempels || { zilver: 65, goud: 100 },
    i = n.gewichten || { kalenders: 25 },
    o = JAAR + 1;
  if (a.lid.categorie === "Erewacht") return { st: "goud", zin: "Als lid van de erewacht heb je altijd de goudstatus." };
  const r = a.p.totaal,
    l = r >= s.goud ? "goud" : r >= s.zilver ? "zilver" : "brons";
  if (l === "goud")
    return {
      st: l,
      zin: `Proficiat: je hebt de goudstatus voor ${o} al behaald. Je geniet volgend jaar van de maximale korting op onze betalende activiteiten.`,
    };
  const d = Math.max(1, Math.ceil((s.goud - r) / (i.kalenders || 25))),
    c = a.jl || {},
    u = Math.max(0, (Number(c.kalOpgehaald) || 0) - (Number(c.kalUitgevoerd) || 0)),
    p = (g) => (g === 1 ? "1 doos" : g + " dozen");
  if (u > 0) {
    const g = d - u;
    return {
      st: l,
      zin:
        `Je haalde al ${p(u)} kalenders op die nog niet als bedeeld zijn doorgegeven: die punten tellen pas mee zodra je laat weten dat ze bedeeld zijn. ` +
        (g <= 0
          ? "Zijn ze bedeeld, dan heb je de goudstatus en geniet je volgend jaar van de maximale korting op onze betalende activiteiten."
          : `Zijn ze bedeeld, dan heb je daarna nog ${p(g)} nodig voor de goudstatus en de maximale korting op onze betalende activiteiten.`),
    };
  }
  return {
    st: l,
    zin: `Met nog ${d === 1 ? "slechts 1 doos" : d + " dozen"} kalenders bedelen haal je de goudstatus en geniet je volgend jaar van de maximale korting op onze betalende activiteiten.`,
  };
}
{
  const e = mlMap;
  mlMap = function (t) {
    const a = e.apply(this, arguments);
    if (t && t.lidId) {
      const n = stTussen(t.lidId);
      ((a.status_volgend = n.st),
        (a.status_tussenstand = n.zin),
        (a.status_uitleg =
          n.st && n.st !== "goud"
            ? "Elke doos kalenders die je bedeelt, brengt je dichter bij de goudstatus. Als goudlid geniet je van de maximale korting op onze betalende activiteiten, zoals het banket."
            : ""));
    } else ((a.status_volgend = ""), (a.status_tussenstand = ""), (a.status_uitleg = ""));
    return a;
  };
}
{
  const e = vul;
  vul = function (t, a, n) {
    const s = e.apply(this, arguments);
    return n
      ? s.replace(/<p>\s*<\/p>/g, "")
      : s.replace(
          /\n{3,}/g,
          `

`,
        );
  };
}
const goudCfg = () => (S.config.get("algemeen") || {}).goudMail || {};
{
  const e = puntInst;
  puntInst = function () {
    const t = e.apply(this, arguments),
      a = goudCfg(),
      n = a.aan !== !1,
      s = ROL === "admin" ? "" : " disabled",
      i = $$("#modal .pi-sec"),
      o = i[i.length - 1];
    return (
      o &&
        o.insertAdjacentHTML(
          "afterend",
          `<div class="pi-sec"><h4>Automatische mails</h4><label class="ws-row"><span class="ws-sw"><input type="checkbox" data-goudaan${n ? " checked" : ""}${s}><i></i></span><span><b>Proficiat bij goudstatus</b></span></label>${stOpt("statusMail", "Wijziging van status", s)}${stOpt("puntenMail", "Nieuw toegekende punten", s)}</div>`,
        ),
      t
    );
  };
}
(document.addEventListener("change", async (e) => {
  if (e.target.dataset && e.target.dataset.goudaan !== void 0) {
    const t = S.config.get("algemeen") || {};
    try {
      (await write("config", "algemeen", { ...stripId(t), goudMail: { ...(t.goudMail || {}), aan: e.target.checked } }),
        toast(e.target.checked ? "Proficiat-mail staat aan." : "Proficiat-mail staat uit."));
    } catch {
      e.target.checked = !e.target.checked;
    }
  }
}),
  document.addEventListener("click", (e) => {
    e.target.closest('[data-act="stTussen"]') &&
      ((MAIL = null), (UI.mailTpl = "tpl-tussenstand"), (UI.mailGroep = "tussenstand"), saveUI(), (location.hash = "#mails"));
  }));
{
  const e = groepen;
  groepen = function () {
    const t = e.apply(this, arguments),
      a = t.find((i) => i.id === "betaald-niet-ere");
    if (!a || t.some((i) => i.id === "tussenstand")) return t;
    const n = (i) => {
        const o = i.lidId && S.jaarleden.get(JAAR + "_" + i.lidId);
        return !!(o && o.vrijstelling);
      },
      s = a.list.filter((i) => !n(i));
    return (
      t.splice(t.indexOf(a) + 1, 0, {
        ...a,
        id: "tussenstand",
        label: "Actieve leden zonder erewacht en zonder vrijstelling",
        list: s,
        geblokt: a.geblokt || [],
      }),
      t
    );
  };
}
{
  const e = groepen;
  groepen = function () {
    const t = e.apply(this, arguments),
      a = t.find((o) => o.id === "betaald-niet-ere");
    if (!a || t.some((o) => o.id === "goud-volgend")) return t;
    const n = ctx(),
      s = (n.c && n.c.drempels) || { goud: 100 },
      i = a.list.filter((o) => {
        const r = n.rows.get(o.lidId);
        return !r || r.jl.vrijstelling || r.p.totaal < s.goud ? !1 : !(r.jl.goudMail && r.jl.goudMail.verstuurd);
      });
    return (
      t.splice(t.indexOf(a) + 1, 0, {
        ...a,
        id: "goud-volgend",
        label: "Goudstatus " + (JAAR + 1) + " behaald (nog geen proficiat-mail)",
        list: i,
        geblokt: a.geblokt || [],
      }),
      t
    );
  };
}
document.addEventListener("click", (e) => {
  e.target.closest('[data-act="stGoud"]') &&
    ((MAIL = null), (UI.mailTpl = "tpl-goud"), (UI.mailGroep = "goud-volgend"), saveUI(), (location.hash = "#mails"));
});
{
  const e = mlSend;
  mlSend = function () {
    const t = e.apply(this, arguments);
    try {
      if (mlGroep().id !== "goud-volgend") return t;
      const a = $("#msGo");
      if (!a) return t;
      a.addEventListener(
        "click",
        () => {
          const n = mailRecips();
          setTimeout(async () => {
            const s = new Date().toISOString();
            for (const i of n) {
              if (!i.lidId) continue;
              const o = JAAR + "_" + i.lidId,
                r = S.jaarleden.get(o) || { jaar: JAAR, lidId: i.lidId },
                { id: l, ...d } = r;
              try {
                await write("jaarleden", o, { ...d, goudMail: { ...(r.goudMail || {}), op: s, verstuurd: !0, via: "bulk" } });
              } catch {}
            }
          }, 0);
        },
        { once: !0 },
      );
    } catch {}
    return t;
  };
}
{
  const e = groepen;
  groepen = function () {
    const t = e.apply(this, arguments),
      a = t.find((r) => r.id === "betaald");
    if (!a || t.some((r) => r.id.startsWith("st:"))) return t;
    const n = ctx(),
      s = { GOUD: "goud", ZILVER: "zilver", BRONS: "brons", GEEN: "geen status" },
      i = [];
    for (const [r, l] of [
      ["statusNu", JAAR],
      ["status", JAAR + 1],
    ])
      for (const d of ["GOUD", "ZILVER", "BRONS", ...(n.c.drempels.brons > 0 ? ["GEEN"] : [])]) {
        const c = a.list.filter((u) => {
          const p = u.lidId && n.rows.get(u.lidId);
          return p && String(p[r] || "").toUpperCase() === d;
        });
        i.push({
          ...a,
          sect: "Status",
          id: "st:" + l + ":" + d,
          label: `Status ${l}: ${s[d]}${l === JAAR ? "" : " (tussenstand)"}`,
          list: c,
          geblokt: [],
        });
      }
    const o = t.findIndex((r) => r.sect !== "Leden");
    return (t.splice(o < 0 ? t.length : o, 0, ...i), t);
  };
}
{
  const e = document.createElement("style");
  ((e.textContent =
    ".pt-lid{border:0;background:none;padding:0;font:inherit;color:inherit;cursor:pointer;text-align:left}.pt-lid:hover{color:var(--accent);text-decoration:underline}"),
    document.head.appendChild(e));
}
function ptVast(e, t) {
  const a =
    (Number(e.jl[t]) || 0) +
    (t === "shifts" && Array.isArray(e.jl.shiftLijst) ? e.jl.shiftLijst.filter((n) => n && Number(n.pt) > 0).length : 0);
  return ROL_ECHT === "admin" && ROL === "admin"
    ? `<button type="button" class="pt-vast adm" data-act="ptAanpas" data-id="${esc(e.lid.id)}" data-f="${t}" title="Manueel aanpassen (enkel administrator)">${a}</button>`
    : `<span class="pt-vast">${a}</span>`;
}
document.addEventListener(
  "click",
  (e) => {
    const t = e.target.closest('[data-act="ptAanpas"]');
    if (!t || ROL !== "admin") return;
    e.stopPropagation();
    const a = t.dataset.id,
      n = t.dataset.f,
      s = S.leden.get(a),
      i = JAAR + "_" + a,
      o = S.jaarleden.get(i) || { jaar: JAAR, lidId: a };
    if (n === "shifts") {
      ptShiftModal(a);
      return;
    }
    (modal(
      `${{ shifts: "Shifts", vergaderingen: "Vergaderingen", kaarten: "Kaarten" }[n] || n} ${JAAR}: ${esc(s ? naamVol(s) : "")}`,
      `<div class="fld"><label for="ptAv">Aantal</label><input id="ptAv" type="number" min="0" max="999" inputmode="numeric" value="${Number(o[n]) || 0}"></div>`,
      '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="ptAok">Bewaren</button>',
    ),
      setTimeout(() => {
        const r = $("#ptAv");
        r && (r.focus(), r.select());
      }, 40),
      ($("#ptAok").onclick = async () => {
        const r = Math.max(0, Math.min(999, parseInt($("#ptAv").value, 10) || 0));
        closeModal();
        const { id: l, ...d } = o;
        (await write("jaarleden", i, { ...d, jaar: JAAR, lidId: a, [n]: r }), renderBody(), toast("Aangepast."));
      }));
  },
  !0,
);
{
  const e = document.createElement("style");
  ((e.textContent =
    ".pt-vast{display:inline-block;min-width:40px;text-align:center;font-weight:600;font-variant-numeric:tabular-nums;padding:0 10px;border:1px solid transparent;line-height:inherit}.pt-vast.adm{border:1px dashed transparent;background:none;border-radius:8px;padding:0 10px;font:inherit;font-weight:600;cursor:pointer;color:inherit}.pt-vast.adm:hover{border-color:var(--line-strong,#ccc);background:var(--soft,#f4f4f5)}"),
    document.head.appendChild(e));
}
function stOpt(e, t, a) {
  const n = ((S.config.get("algemeen") || {})[e] || {}).aan === !0;
  return `<label class="ws-row"><span class="ws-sw"><input type="checkbox" data-mailopt="${e}"${n ? " checked" : ""}${a}><i></i></span><span><b>${t}</b></span></label>`;
}
document.addEventListener("change", async (e) => {
  const t = e.target.dataset && e.target.dataset.mailopt;
  if (!t) return;
  const a = S.config.get("algemeen") || {};
  try {
    (await write("config", "algemeen", { ...stripId(a), [t]: { ...(a[t] || {}), aan: e.target.checked } }),
      toast(
        t === "kalVorig"
          ? e.target.checked
            ? "Straten van vorig jaar opnieuw reserveren staat aan."
            : "Straten van vorig jaar opnieuw reserveren staat uit."
          : e.target.checked
            ? "Automatische mail staat aan."
            : "Automatische mail staat uit.",
      ),
      t === "kalVorig" && render(!0));
  } catch {
    e.target.checked = !e.target.checked;
  }
});
{
  const e = document.createElement("style");
  ((e.textContent = ".pi-sec .ws-row+.ws-row{margin-top:12px}"), document.head.appendChild(e));
}
function ptShiftModal(e) {
  const t = S.leden.get(e),
    a = JAAR + "_" + e,
    n = S.jaarleden.get(a) || { jaar: JAAR, lidId: e };
  let s = (Array.isArray(n.shiftLijst) ? n.shiftLijst : []).map((d) => ({ ...d })),
    i = Math.max(0, (Number(n.shifts) || 0) - s.reduce((d, c) => d + (Number(c.n) || 0), 0));
  const o = [...S.activiteiten.values()]
    .filter((d) => String(d.datum || "").slice(0, 4) === String(JAAR) && d.titel)
    .sort((d, c) => String(c.datum).localeCompare(String(d.datum)));
  modal(
    `Shifts ${JAAR}: ${esc(t ? naamVol(t) : "")}`,
    `<div class="stack ps-dlg"><p class="muted small" style="margin:0">Bij welke activiteit hielp dit lid? Het totaal telt voor de punten.</p><div id="psL"></div>
    <div class="ps-add"><span class="ps-add-t">Shift toevoegen</span><select id="psAct" class="sel"><option value="">Activiteit kiezen…</option>${o.map((d) => `<option value="${esc(d.id)}">${esc(d.titel)} (${esc(fmtDate(d.datum))})</option>`).join("")}<option value="__vrij">Andere (zelf typen)…</option></select><input id="psVrij" placeholder="Naam activiteit" hidden><div class="ps-add-b"><label class="ps-pa" title="De helper was een partner (geen lid) die dit lid aanbracht"><input type="checkbox" id="psPa">Geholpen door een partner</label><button type="button" class="btn sm" id="psPlus">${ic("plus")}Toevoegen</button></div></div>
    <div class="ps-tot" id="psTot"></div></div>`,
    '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="psOk">Bewaren</button>',
  );
  const r = (d, c) =>
      `<div class="ps-st"><button type="button" data-psm="${d}" aria-label="Minder"${c <= 0 ? " disabled" : ""}>−</button><b>${c}</b><button type="button" data-psp="${d}" aria-label="Meer">+</button></div>`,
    l = () => {
      $("#psL").innerHTML =
        s
          .map((u, p) =>
            Number(u.pt) > 0
              ? `<div class="ps-r"><span><b>${esc(u.t)}</b> <small class="muted">vaste punten</small></span><b class="ps-vp">${+u.pt} pt</b><button type="button" class="ps-x" data-psx="${p}" aria-label="Verwijderen">${ic("x")}</button></div>`
              : `<div class="ps-r"><span><b>${esc(u.t)}</b>${u.d ? `<small class="muted"> ${esc(fmtDate(u.d))}</small>` : ""}<button type="button" class="ps-chip${u.pa ? " aan" : ""}" data-pspa="${p}" title="Klik om aan te duiden of een partner (geen lid) hielp, aangebracht door dit lid">+ partner</button></span>${r(p, Number(u.n) || 0)}<button type="button" class="ps-x" data-psx="${p}" aria-label="Verwijderen">${ic("x")}</button></div>`,
          )
          .join("") + `<div class="ps-r ps-rest"><span>Zonder activiteit</span>${r("r", i)}<span class="ps-x"></span></div>`;
      const d = s.reduce((u, p) => u + (Number(p.n) || 0), 0) + i,
        c = s.reduce((u, p) => u + (Number(p.pt) || 0), 0);
      $("#psTot").innerHTML =
        `<span>Totaal</span><span><b>${d}</b> ${d === 1 ? "shift" : "shiften"}${c ? ` + <b>${c}</b> vaste punten` : ""}</span>`;
    };
  (l(),
    ($("#psAct").onchange = () => {
      (($("#psVrij").hidden = $("#psAct").value !== "__vrij"), $("#psVrij").hidden || $("#psVrij").focus());
    }),
    ($("#psPlus").onclick = () => {
      const d = $("#psAct").value;
      if (!d) return;
      let c;
      const u = $("#psPa").checked;
      if (d === "__vrij") {
        const p = $("#psVrij").value.trim();
        if (!p) return;
        c = { t: p, d: "", n: u ? 2 : 1, pa: u };
      } else {
        const p = S.activiteiten.get(d);
        if (!p) return;
        const g = s.find((m) => m.act === d && !!m.pa === u);
        if (g) {
          ((g.n = (Number(g.n) || 0) + (u ? 2 : 1)), l());
          return;
        }
        c = { t: p.titel, d: p.datum || "", n: u ? 2 : 1, act: d, pa: u };
      }
      (i > 0 && i--,
        s.push(c),
        ($("#psAct").value = ""),
        ($("#psVrij").value = ""),
        ($("#psVrij").hidden = !0),
        ($("#psPa").checked = !1),
        l());
    }),
    $(".ps-dlg").addEventListener("click", (d) => {
      const c = d.target.closest("[data-pspa]");
      if (c) {
        const m = s[c.dataset.pspa];
        m.pa = !m.pa;
        const b = Number(m.n) || 0;
        ((m.n = m.pa ? Math.max(2, b * 2) : Math.max(1, Math.round(b / 2))), l());
        return;
      }
      const u = d.target.closest("[data-psm]"),
        p = d.target.closest("[data-psp]"),
        g = d.target.closest("[data-psx]");
      if (u) {
        const m = u.dataset.psm;
        (m === "r" ? (i = Math.max(0, i - 1)) : (s[m].n = Math.max(0, (Number(s[m].n) || 0) - 1)), l());
      } else if (p) {
        const m = p.dataset.psp;
        (m === "r" ? i++ : (s[m].n = (Number(s[m].n) || 0) + 1), l());
      } else g && (s.splice(Number(g.dataset.psx), 1), l());
    }),
    ($("#psOk").onclick = async () => {
      const d = s
          .filter((m) => (Number(m.n) || 0) > 0 || (Number(m.pt) || 0) > 0)
          .map((m) => ({
            t: m.t,
            d: m.d || "",
            n: Number(m.n) || 0,
            ...(Number(m.pt) > 0 ? { pt: Number(m.pt) } : {}),
            ...(m.act ? { act: m.act } : {}),
            ...(m.pa ? { pa: !0 } : {}),
          })),
        c = d.reduce((m, b) => m + b.n, 0) + i,
        u = d.reduce((m, b) => m + (b.pt || 0), 0);
      closeModal();
      const { id: p, ...g } = n;
      (await write("jaarleden", a, { ...g, jaar: JAAR, lidId: e, shifts: c, shiftPt: u, shiftLijst: d }),
        renderBody(),
        toast("Shiften bewaard."));
    }));
}
{
  const e = document.createElement("style");
  ((e.textContent = `.ps-dlg{gap:12px}.ps-r{display:grid;grid-template-columns:1fr auto 30px;align-items:center;gap:10px;padding:6px 0;border-bottom:1px solid var(--line)}.ps-r small{font-size:12.5px}
.ps-chip{margin-left:8px;padding:1px 8px;border:1px dashed var(--line-strong);border-radius:999px;background:none;color:var(--muted);font:inherit;font-size:11.5px;line-height:18px;cursor:pointer;vertical-align:1px}.ps-chip:hover{color:var(--ink);border-color:var(--ink)}.ps-chip.aan{border-style:solid;border-color:#c98a12;background:#fdf3dc;color:#8a5a00}
.ps-pa{display:inline-flex;align-items:center;gap:6px;font-size:13px;white-space:nowrap;cursor:pointer}.ps-add .ps-pa input{margin:0;flex:none;min-width:0;width:16px;height:16px}
.ps-vp{font-variant-numeric:tabular-nums;padding-right:6px}.pt-vp{display:block;font-size:11px;color:var(--muted);font-weight:500;line-height:1.1}
.ps-rest span:first-child{color:var(--muted)}.ps-st{display:inline-flex;align-items:center;gap:6px}.ps-st button{width:32px;height:32px;padding:0;border:1px solid var(--line-strong);border-radius:8px;background:var(--surface);font-size:17px;line-height:1;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;color:inherit}.ps-st button:disabled{opacity:.35;cursor:default}.ps-st b{min-width:20px;text-align:center}
.ps-x{width:30px;height:30px;border:0;background:none;color:var(--muted);cursor:pointer;display:inline-flex;align-items:center;justify-content:center;padding:0}.ps-x svg{width:16px;height:16px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round}.ps-x:hover{color:var(--accent)}
.ps-add{display:flex;gap:8px;flex-wrap:wrap}.ps-add .sel{flex:1;min-width:180px}.ps-add input{flex:1;min-width:140px}.ps-tot{text-align:right;font-size:14px}`),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent = `.ps-dlg{gap:16px}
.ps-dlg>p.muted{font-size:13.5px}
#psL{display:flex;flex-direction:column}
.ps-r{grid-template-columns:minmax(0,1fr) auto 32px;padding:10px 0;border-bottom:1px solid var(--border-subtle,var(--line))}
.ps-r:first-child{border-top:1px solid var(--border-subtle,var(--line))}
.ps-r>span:first-child{min-width:0;font-size:14.5px}
.ps-rest>span:first-child{font-size:14px}
.ps-st{gap:4px;background:var(--bg-subtle);border-radius:10px;padding:3px}
.ps-st button{width:30px;height:30px;border:0;border-radius:8px;background:transparent;font-size:18px}
.ps-st button:not(:disabled):hover{background:var(--bg-surface,#fff);box-shadow:0 1px 2px rgba(0,0,0,.08)}
.ps-st b{min-width:24px;font-variant-numeric:tabular-nums}
.ps-add{display:grid;gap:10px;padding:14px;border-radius:12px;background:var(--bg-subtle)}
.ps-add-t{font-size:12.5px;font-weight:600;color:var(--text-secondary);text-transform:uppercase;letter-spacing:.04em}
.ps-add .sel,.ps-add #psVrij{width:100%;min-width:0;background-color:var(--bg-surface,#fff)!important;border-color:var(--border-subtle,var(--line))!important}
.ps-add-b{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.ps-pa{font-size:13.5px;color:var(--text-secondary)}
.ps-tot{display:flex;justify-content:space-between;align-items:baseline;padding-top:2px;font-size:14.5px;color:var(--text-secondary)}
.ps-tot b{font-size:18px;color:var(--text-primary)}`),
    document.head.appendChild(e));
}
function lofItem() {
  const e = [...S.activiteiten.values()]
      .filter((a) => /^\s*lof\b/i.test(a.titel || "") && /^\d{4}-\d{2}-\d{2}$/.test(a.datum || ""))
      .sort((a, n) => a.datum.localeCompare(n.datum)),
    t = todayISO();
  return e.find((a) => a.datum >= t) || e[e.length - 1] || null;
}
{
  const e = mlMap;
  mlMap = function (t) {
    const a = e.apply(this, arguments),
      n = lofItem(),
      s = n ? new Date(n.datum + "T12:00:00") : null,
      i = (o) => (s ? s.toLocaleDateString("nl-BE", o) : "");
    return (
      (a.lof_datum = i({ weekday: "long", day: "numeric", month: "long", year: "numeric" })),
      (a.lof_dag = i({ weekday: "long", day: "numeric", month: "long" })),
      (a.lof_uur = (n && n.uur) || ""),
      (a.lof_locatie = (n && n.locatie) || ""),
      (a.lof_info = (n && n.info) || ""),
      a
    );
  };
}
ML_VELDEN.push([
  "Lof (agenda)",
  [
    ["lof_datum", "Datum"],
    ["lof_dag", "Dag (zonder jaar)"],
    ["lof_uur", "Uur"],
    ["lof_locatie", "Locatie"],
    ["lof_info", "Extra info"],
  ],
]);
{
  const e = NAV.find((t) => t.id === "administratie");
  e && !e.items.some((t) => t[0] === "shiften") && e.items.push(["shiften", "Shiften"]);
}
(ROUTES.some((e) => e[0] === "shiften") || ROUTES.push(["shiften", "Shiften"]),
  (ICON.shiften = '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'));
const SHF = { id: null, sel: null },
  SH_TEKST =
    "Hallo {voornaam}, je shift op {activiteit} ({datum}): {taak} van {van} tot {tot}. Graag 10 min vooraf aanwezig. Dank je! VBHA",
  shId = () => Math.random().toString(36).slice(2, 9);
function shTel(e) {
  let t = String(e || "").replace(/[^\d+]/g, "");
  return t
    ? (t.startsWith("00")
        ? (t = "+" + t.slice(2))
        : t.startsWith("0") && t.length >= 9
          ? (t = "+32" + t.slice(1))
          : /^32\d{8,9}$/.test(t) && (t = "+" + t),
      /^\+\d{9,14}$/.test(t) ? t : "")
    : "";
}
const shApple = () => /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent);
function shSmsLink(e, t) {
  const a = encodeURIComponent(t);
  return e.length
    ? shApple()
      ? e.length === 1
        ? `sms:${e[0]}&body=${a}`
        : `sms:/open?addresses=${e.join(",")}&body=${a}`
      : `sms:${e.join(",")}?body=${a}`
    : "";
}
const shAan = (e) => e.metShiften === !0 || (e.metShiften === void 0 && (e.shiften || []).length > 0);
function shActs() {
  const e = new Date().toISOString().slice(0, 10);
  return [...S.activiteiten.values()]
    .filter((t) => t.datum && shAan(t))
    .sort((t, a) => String(t.datum).localeCompare(String(a.datum)))
    .map((t) => ({ ...t, toekomst: t.datum >= e }));
}
function shAct() {
  const e = shActs();
  let t = SHF.id && S.activiteiten.get(SHF.id);
  return (
    t ||
      ((t = e.find((a) => a.toekomst && (a.shiften || []).length) || e.find((a) => a.toekomst) || e[e.length - 1] || null),
      (SHF.id = t && t.id)),
    t
  );
}
function shVul(e, t, a, n) {
  const s = t.datum ? fmtDate(t.datum) : "";
  return String(e || SH_TEKST)
    .replace(/\{voornaam\}/g, (n && n.voornaam) || "")
    .replace(/\{activiteit\}/g, t.titel || "de activiteit")
    .replace(/\{datum\}/g, s)
    .replace(/\{taak\}/g, a.taak || "")
    .replace(/\{van\}/g, a.van || "")
    .replace(/\{tot\}/g, a.tot || "")
    .replace(/\{locatie\}/g, t.locatie || "")
    .replace(/Hallo\s+,/g, "Hallo,")
    .replace(/\s+,/g, ",")
    .replace(/\s{2,}/g, " ")
    .trim();
}
async function shBewaar(e, t) {
  const a = S.activiteiten.get(e.id) || e,
    { id: n, toekomst: s, ...i } = { ...a, ...t };
  await write("activiteiten", e.id, i);
}
function shHelper(e, t) {
  if (String(t).startsWith("x:")) {
    const n = (e.extern || []).find((s) => s.id === t);
    return n
      ? {
          id: t,
          naam: n.naam,
          voornaam: String(n.naam || "").split(" ")[0],
          tel: shTel(n.tel),
          telTxt: n.tel || "",
          info: n.info || (n.via && S.leden.get(n.via) ? "via " + S.leden.get(n.via).voornaam : ""),
          via: n.via || null,
          mail: String(n.mail || "").trim(),
          lid: !1,
        }
      : null;
  }
  const a = S.leden.get(t);
  return a
    ? {
        id: t,
        naam: naamVol(a),
        voornaam: a.voornaam || "",
        tel: shTel(a.telefoon),
        telTxt: a.telefoon || "",
        mail: String(a.email || "").trim(),
        info: "",
        lid: !0,
        l: a,
      }
    : null;
}
function shPool(e) {
  const t = [...(e.helpers || [])];
  for (const a of e.shiften || []) for (const n of a.leden || []) t.includes(n) || t.push(n);
  return t;
}
function shIngedeeld(e) {
  const t = new Map();
  for (const a of e.shiften || []) for (const n of a.leden || []) t.set(n, (t.get(n) || []).concat(a.id));
  return t;
}
async function shVerplaats(e, t, a) {
  const n = shAct();
  if (!n || t === a) return;
  const s = (n.shiften || []).map((o) => {
      let r = [...(o.leden || [])];
      return (o.id === t && (r = r.filter((l) => l !== e)), o.id === a && !r.includes(e) && r.push(e), { ...o, leden: r });
    }),
    i = shPool(n);
  ((SHF.sel = null), await shBewaar(n, { shiften: s, helpers: i }));
}
(document.addEventListener("dragstart", (e) => {
  const t = e.target.closest && e.target.closest(".sh-tg[data-hid]");
  t &&
    (e.dataTransfer.setData("text/vbha-helper", JSON.stringify({ id: t.dataset.hid, van: t.dataset.van })),
    (e.dataTransfer.effectAllowed = "move"),
    setTimeout(() => t.classList.add("drag"), 0),
    document.body.classList.add("sh-sleept"));
}),
  document.addEventListener("click", (e) => {
    if (!shHier() || !canWrite || e.target.closest(".sh-tx,button,a,input,select")) return;
    const t = e.target.closest(".sh-tg[data-hid]");
    if (t) {
      const n = SHF.sel && SHF.sel.id === t.dataset.hid && SHF.sel.van === t.dataset.van;
      ((SHF.sel = n ? null : { id: t.dataset.hid, van: t.dataset.van }),
        $$(".sh-tg.sel").forEach((s) => s.classList.remove("sel")),
        n || (t.classList.add("sel"), toast("Tik nu op de shift of op Helpers om te verplaatsen.")),
        document.body.classList.toggle("sh-kiest", !!SHF.sel));
      return;
    }
    const a = e.target.closest(".sh-zone,.sh-kol");
    if (a && SHF.sel) {
      const n = a.matches(".sh-zone") ? a : a.querySelector(".sh-zone"),
        s = SHF.sel;
      (document.body.classList.remove("sh-kiest"), shVerplaats(s.id, s.van, n.dataset.zone));
    }
  }),
  document.addEventListener("keydown", (e) => {
    const t = e.target.closest && e.target.closest(".sh-tg[data-hid]");
    t && (e.key === "Enter" || e.key === " ") && (e.preventDefault(), t.click());
  }));
function shLidVan(e) {
  const t = norm(e);
  if (!t) return null;
  for (const a of S.leden.values()) if (norm(naamVol(a)) === t || norm((a.voornaam || "") + " " + (a.naam || "")) === t) return a;
  return null;
}
async function shVoegToe() {
  const e = shAct(),
    t = $("[data-shadd]"),
    a = t.value.trim();
  if (!a) {
    t.focus();
    return;
  }
  const n = shLidVan(a);
  if (n) {
    if (shPool(e).includes(n.id)) {
      toast(`${n.voornaam} staat al bij de helpers.`, !0);
      return;
    }
    (await shBewaar(e, { helpers: [...shPool(e), n.id] }),
      setTimeout(() => {
        const s = $("[data-shadd]");
        s && s.focus();
      }, 60));
    return;
  }
  shExtern(e, a);
}
function shExtern(e, t) {
  (modal(
    "Helper die geen lid is",
    `<form class="form" id="fShx">${fld("shxN", "Naam", inp("shxN", t, 'maxlength="80"'), "full")}${fld("shxT", "Gsm-nummer", inp("shxT", "", 'type="tel" placeholder="optioneel, voor de sms"'))}${fld("shxM", "E-mailadres", inp("shxM", "", 'type="email" placeholder="optioneel, voor de mail"'))}${fld(
      "shxV",
      "Aangebracht door (lid)",
      `<input id="shxV" list="shxLeden" autocomplete="off" placeholder="bv. Dries Uyttersprot"><datalist id="shxLeden">${[
        ...S.leden.values(),
      ]
        .filter((a) => !a.geenLid)
        .sort((a, n) => naamVol(a).localeCompare(naamVol(n), "nl"))
        .map((a) => `<option value="${esc(naamVol(a))}">`)
        .join("")}</datalist>`,
      "full",
    )}${fld("shxI", "Info", inp("shxI", "", 'maxlength="60" placeholder="bv. partner"'))}<div class="err full" id="shxErr"></div></form>`,
    '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="shxOk">Toevoegen</button>',
  ),
    setTimeout(() => {
      const a = $("#shxT");
      a && a.focus();
    }, 50),
    ($("#shxOk").onclick = async () => {
      const a = $("#shxN").value.trim();
      if (!a) {
        $("#shxErr").textContent = "Geef een naam.";
        return;
      }
      const n = $("#shxV").value.trim(),
        s = n ? shLidVan(n) : null;
      if (n && !s) {
        $("#shxErr").textContent = "Kies het lid dat deze helper aanbracht uit de lijst.";
        return;
      }
      const i = {
        id: "x:" + shId(),
        naam: a,
        tel: $("#shxT").value.trim(),
        mail: $("#shxM").value.trim(),
        info: $("#shxI").value.trim(),
        via: s ? s.id : null,
      };
      (closeModal(), await shBewaar(e, { extern: [...(e.extern || []), i], helpers: [...shPool(e), i.id] }));
      const o = $("[data-shadd]");
      o && ((o.value = ""), o.focus());
    }));
}
function shForm(e, t) {
  ((t = t || { taak: "", van: e.uur || "", tot: "", nodig: "" }),
    modal(
      t.id ? "Shift wijzigen" : "Shift toevoegen",
      `<form class="form" id="fSh">${fld("shT", "Taak of locatie", inp("shT", t.taak, 'maxlength="80" placeholder="bv. Bar, Kassa, Opbouw"'), "full")}
    ${fld("shV", "Van", tijd24("shV", t.van))}${fld("shTo", "Tot", tijd24("shTo", t.tot))}
    ${fld("shN", "Aantal personen nodig", inp("shN", t.nodig || "", 'type="number" min="0" max="99" inputmode="numeric" placeholder="optioneel"'))}<div class="err full" id="shErr"></div></form>`,
      `${t.id ? '<button class="btn danger" id="shDel" style="margin-right:auto">Verwijderen</button>' : ""}<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="shOk">Bewaren</button>`,
    ),
    ($("#shOk").onclick = async () => {
      const n = shTijd($("#shV").value),
        s = shTijd($("#shTo").value);
      if (n == null || s == null) {
        (($("#shErr").textContent = "Geef een geldig uur, bv. 18:30 of 1830."), (n == null ? $("#shV") : $("#shTo")).focus());
        return;
      }
      const i = { taak: $("#shT").value.trim(), van: n, tot: s, nodig: Math.max(0, parseInt($("#shN").value, 10) || 0) };
      if (!i.taak) {
        $("#shErr").textContent = "Geef de shift een naam.";
        return;
      }
      const o = [...(e.shiften || [])];
      if (t.id) {
        const r = o.findIndex((l) => l.id === t.id);
        o[r] = { ...o[r], ...i };
      } else o.push({ id: shId(), ...i, leden: [] });
      (o.sort((r, l) => String(r.van || "").localeCompare(String(l.van || "")) || String(r.taak).localeCompare(String(l.taak), "nl")),
        closeModal(),
        await shBewaar(e, { shiften: o, helpers: shPool(e) }));
    }));
  const a = $("#shDel");
  a &&
    (a.onclick = () =>
      confirmBox(`Shift <b>${esc(t.taak)}</b> verwijderen? De ingedeelde helpers gaan terug naar de pool.`, "Verwijderen", async () => {
        closeModal();
        const n = shPool(e);
        await shBewaar(e, { shiften: (e.shiften || []).filter((s) => s.id !== t.id), helpers: n });
      }));
}
function shInstellingen(e) {
  (SMSD || smsDienst(),
    modal(
      "Instellingen shiften",
      `<p class="muted small" style="margin:0 0 10px">Deze tekst krijgt elke helper van <b>${esc(e.titel || "deze activiteit")}</b>, persoonlijk (geen groepsgesprek).</p>
    <textarea id="shTk" rows="4" maxlength="600" style="width:100%">${esc(e.smsTekst || SH_TEKST)}</textarea>
    <p class="help" style="margin:6px 0 0">Velden: {voornaam} {activiteit} {datum} {taak} {van} {tot} {locatie}. <span id="shTkN"></span></p>
    <div class="pi-sec" style="margin-top:14px"><h4>Versturen</h4><p class="small" style="margin:0">${SMSD && SMSD.aan ? `Met de sms-knop bij een shift verstuurt de app de sms'en in één keer via BudgetSMS, met afzender <b>${esc(SMSD.afzender || "VBHA")}</b>.` : "De sms-knop bij een shift opent de sms'en één voor één op je eigen gsm; jij drukt telkens op verzenden."}</p></div>
    <div class="pi-sec" style="margin-top:14px"><h4>Puntensysteem</h4><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><span class="grow small">${e.shiftenToegekend ? `Toegekend op ${esc(fmtDate(String(e.shiftenToegekend).slice(0, 10)))}.` : "Na de activiteit: geef elk ingedeeld lid 1 shift. Een helper die geen lid is, telt voor het lid dat hem of haar aanbracht."}</span><button type="button" class="btn" data-sh="punten"${e.shiftenToegekend || !(e.shiften || []).length ? " disabled" : ""}>Shiften toekennen</button></div></div>`,
      '<button class="btn ghost" id="shTkStd" style="margin-right:auto">Standaardtekst</button><button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="shTkOk">Bewaren</button>',
    ));
  const t = () => {
    const a = $("#shTk").value,
      n = a.length;
    $("#shTkN").textContent = `${n} tekens${n > 160 ? ` (${Math.ceil(n / 153)} sms-delen)` : ""}`;
  };
  (t(),
    ($("#shTk").oninput = t),
    ($("#shTkStd").onclick = () => {
      (($("#shTk").value = SH_TEKST), t());
    }),
    ($("#shTkOk").onclick = async () => {
      const a = $("#shTk").value.trim();
      (closeModal(), await shBewaar(e, { smsTekst: a && a !== SH_TEKST ? a : "" }), toast("Tekst bewaard."));
    }));
}
let SMSD = null;
async function smsDienst() {
  if (SMSD) return SMSD;
  SMSD = { aan: !1, laden: !0 };
  try {
    SMSD = await api("/api/mail?f=sms");
  } catch {
    SMSD = { aan: !1 };
  }
  return SMSD;
}
const SHV = {};
function shSmsEenVoorEen(e, t, a) {
  const n = SHV[t.id] || new Set();
  modal(
    "Sms: " + (t.taak || "shift"),
    `<p class="muted small" style="margin:0 0 10px">Tik op een naam: je sms-app opent met de tekst al ingevuld. Druk op verzenden en kom terug voor de volgende.</p>
    <div class="sh-sl">${a.map((i) => `<a class="sh-sli${n.has(i.id) ? " ok" : ""}" href="${esc(shSmsLink([i.tel], shVul(e.smsTekst, e, t, i)))}" data-shsv="${esc(t.id)}" data-hid="${esc(i.id)}">${ic("mails")}<span>${esc(i.naam)}</span><small>${n.has(i.id) ? "geopend" : ""}</small></a>`).join("")}</div>`,
    `${shMailLijst(e, t).length ? `<button class="btn" id="shMailNu" style="margin-right:auto">${ic("mails")}Mail sturen (${shMailLijst(e, t).length})</button>` : ""}<button class="btn" data-act="closeModal">Sluiten</button>`,
  );
  const s = $("#shMailNu");
  s &&
    (s.onclick = async () => {
      ((s.disabled = !0), (s.textContent = "Bezig…"));
      const i = await shMail(e, t);
      (toast(shMailUitslag(i, !0)), (s.textContent = i && i.ok ? "Mail verstuurd" : "Mail sturen"), (s.disabled = !!(i && i.ok)));
    });
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-shsv]");
  if (!t) return;
  ((SHV[t.dataset.shsv] = SHV[t.dataset.shsv] || new Set()).add(t.dataset.hid), t.classList.add("ok"));
  const a = t.querySelector("small");
  a && (a.textContent = "geopend");
});
async function shSms(e, t) {
  const a = (t.leden || []).map((i) => shHelper(e, i)).filter((i) => i && i.tel);
  if (!a.length) {
    if (shMailLijst(e, t).length) {
      shMailVraag(e, t);
      return;
    }
    toast("Niemand in deze shift heeft een gsm-nummer of e-mailadres.", !0);
    return;
  }
  if ((await smsDienst(), !SMSD || !SMSD.aan)) {
    shSmsEenVoorEen(e, t, a);
    return;
  }
  const n = shVul(e.smsTekst, e, t, a[0]),
    s = n.length <= 160 ? 1 : Math.ceil(n.length / 153);
  (modal(
    "Sms: " + (t.taak || "shift"),
    `<p style="margin:0 0 10px">${a.length} ${a.length === 1 ? "persoon krijgt" : "personen krijgen"} elk een eigen sms van <b>${esc(SMSD.afzender || "VBHA")}</b>. Voorbeeld voor ${esc(a[0].voornaam || "")}:</p>
    <div class="sh-vb">${esc(n)}</div>${shMailVink(e, t)}`,
    `<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="shSmsOk">${ic("mails")}Versturen</button>`,
  ),
    ($("#shSmsOk").onclick = async () => {
      const i = $("#shSmsOk");
      ((i.disabled = !0), (i.textContent = "Bezig…"));
      try {
        const o = await api("/api/mail?f=sms", {
            method: "POST",
            body: JSON.stringify({ berichten: a.map((c) => ({ tel: c.tel, tekst: shVul(e.smsTekst, e, t, c), label: c.naam })) }),
          }),
          r = o.resultaten.filter((c) => c.ok).length,
          l = o.resultaten.filter((c) => !c.ok),
          d = $("#shMailJa") && $("#shMailJa").checked ? await shMail(e, t) : null;
        (await shBewaar(e, {
          shiften: (e.shiften || []).map((c) =>
            c.id === t.id ? { ...c, smsVerstuurd: { op: new Date().toISOString(), n: a.length, ok: r } } : c,
          ),
        }),
          modal(
            "Sms versturen",
            `<p style="margin:0">${r} van ${a.length} sms'en verstuurd${o.kost ? ` (kost ${eur(o.kost)})` : ""}.</p>${l.length ? `<ul style="margin:10px 0 0">${l.map((c) => `<li><b>${esc(c.label)}</b>: ${esc(c.fout || "mislukt")}</li>`).join("")}</ul>` : ""}${shMailUitslag(d)}`,
            '<button class="btn primary" data-act="closeModal">Sluiten</button>',
          ));
      } catch (o) {
        (closeModal(), toast("Versturen lukte niet: " + (o.message || o), !0));
      }
    }));
}
document.addEventListener("click", async (e) => {
  const t = e.target.closest("[data-sh]");
  if (!t || !shHier()) return;
  const a = shAct();
  if (!a) return;
  const n = t.closest("[data-shid]"),
    s = n && (a.shiften || []).find((i) => i.id === n.dataset.shid);
  switch (t.dataset.sh) {
    case "print":
      if (!(a.shiften || []).length) {
        toast("Er zijn nog geen shiften om af te drukken.", !0);
        break;
      }
      modal(
        "Afdrukken",
        '<div class="sh-pk"><button type="button" class="sh-pko" data-shpr="vol"><b>Ingevulde lijst</b></button><button type="button" class="sh-pko" data-shpr="leeg"><b>Lege inschrijflijst</b></button></div>',
        '<button class="btn" data-act="closeModal">Annuleren</button>',
      );
      break;
    case "nieuw":
      canWrite && shForm(a, null);
      break;
    case "instellingen":
      canWrite && shInstellingen(a);
      break;
    case "bewerk":
      canWrite && s && shForm(a, s);
      break;
    case "add":
      canWrite && shVoegToe();
      break;
    case "sms":
      s && shSms(a, s);
      break;
    case "punten":
      shPunten(a);
      break;
  }
});
function shPrint(e, t) {
  const a = e.shiften || [];
  if (!a.length) {
    toast("Er zijn nog geen shiften om af te drukken.", !0);
    return;
  }
  const n = window.open("", "_blank");
  if (!n) {
    toast("Je browser blokkeerde het nieuwe venster.", !0);
    return;
  }
  const s = (c) => String(c ?? "").replace(/[&<>"]/g, (u) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[u]),
    i = shIngedeeld(e),
    o = shPool(e)
      .filter((c) => !i.has(c))
      .map((c) => shHelper(e, c))
      .filter(Boolean),
    r = a
      .map((c) => {
        const u = t
            ? []
            : (c.leden || [])
                .map((m) => shHelper(e, m))
                .filter(Boolean)
                .sort((m, b) => m.naam.localeCompare(b.naam, "nl")),
          p = Number(c.nodig) || 0,
          g = t ? Math.max(p, 6) : Math.max(0, p - u.length);
        return `<section class="k"><header><b>${s(c.taak || "Shift")}</b><span>${s(c.van && c.tot ? c.van + " – " + c.tot : c.van || "")}</span><i>${t ? "" : u.length + (p ? " / " + p : "")}</i></header>
      <ol>${u.map((m) => `<li><span class="n">${s(m.naam)}${m.lid ? "" : ` <small>(${s(m.info || "geen lid")})</small>`}</span></li>`).join("")}${'<li class="open"><span class="n">&nbsp;</span></li>'.repeat(g)}</ol></section>`;
      })
      .join(""),
    l = e.datum ? fmtDate(e.datum) : "",
    d = (EMBLEM.match(/src="([^"]+)"/) || [])[1] || "";
  (n.document
    .write(`<!doctype html><html lang="nl"><head><meta charset="utf-8"><title>Shiften ${s(e.titel || "")}</title><link rel="stylesheet" href="${location.origin}/fonts/inter.css">
<style>@page{size:A4 portrait;margin:0}*{box-sizing:border-box}body{margin:0;font:11pt/1.35 "Inter",system-ui,Arial,sans-serif;color:#1a1b1e;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.kop{display:flex;align-items:center;gap:14px;padding:0 2px 8px}.kop img{height:46px}.kop .t{flex:1}.kop h1{margin:0;font-size:17pt;font-weight:700;color:#1a1b1e}.kop p{margin:2px 0 0;color:#686b71;font-size:10pt}
.rood{height:3px;background:#c0161f;margin-bottom:12px}
.grid{display:grid;grid-template-columns:repeat(${Math.min(2, a.length)},1fr);gap:8px}
.k{border:1px solid #d9dadd;border-radius:8px;overflow:hidden;break-inside:avoid}.k header{display:flex;align-items:baseline;gap:8px;background:#f5f5f6;padding:7px 10px;border-bottom:2px solid #c0161f}
.k header b{font-size:12pt}.k header span{color:#686b71;font-size:9.5pt;flex:1}.k header i{font-style:normal;font-weight:700;font-size:9.5pt}
ol{list-style:none;margin:0;padding:0}li{display:flex;gap:8px;justify-content:space-between;padding:5px 10px;border-bottom:1px solid #eee;min-height:24px}li:last-child{border-bottom:0}.n{font-weight:600}.n small{font-weight:400;color:#686b71}.t{color:#686b71;font-size:9.5pt;white-space:nowrap}
li.open .n{flex:1;border-bottom:1px dashed #bbb}li.open{min-height:36px;align-items:flex-end}li.open .g{flex:0 0 38%;border-bottom:1px dashed #bbb}.int{margin:0 0 12px;font-size:11pt}
.vrij{margin-top:10px;font-size:9.5pt;color:#686b71}.vrij b{color:#1a1b1e}
.voet{margin-top:8px;font-size:8.5pt;color:#9a9ca1;display:flex;justify-content:space-between}
@media print{.blad{padding:10mm 12mm}}@media screen{body{background:#eee;padding:20px}.blad{background:#fff;width:210mm;margin:0 auto;padding:10mm;box-shadow:0 4px 20px rgba(0,0,0,.15)}}</style></head><body><div class="blad">
<div class="kop">${d ? `<img src="${d}" alt="VBHA">` : ""}<div class="t"><h1>${t ? "Helpers gezocht: " : "Shiften "}${s(e.titel || "")}</h1><p>${s([l, e.uur, e.locatie].filter(Boolean).join(" · "))}</p></div></div><div class="rood"></div>
${t ? '<p class="int">Help je mee? Schrijf je naam op een vrije lijn bij de shift van je keuze.</p>' : ""}<div class="grid">${r}</div>
</div>
<script>window.onload=()=>{const i=document.querySelector(".kop img");const go=()=>setTimeout(()=>window.print(),250);if(i&&!i.complete){i.onload=go;i.onerror=()=>{i.remove();go()}}else go()}<\/script></body></html>`),
    n.document.close());
}
const SH_TAB = {};
function shHier() {
  const e = route();
  return e === "shiften" || (!!SH_TAB[e] && (e === "fuif" || e === "jaarmarkt"));
}
{
  const e = shVerplaats;
  shVerplaats = function (t, a, n) {
    const s = shAct(),
      i = s && (s.shiften || []).find((r) => r.id === n),
      o = (i && Number(i.nodig)) || 0;
    if (i && o && a !== n && !(i.leden || []).includes(t) && (i.leden || []).length >= o) {
      const r = shHelper(s, t);
      return new Promise((l) =>
        confirmBox(
          `De shift <b>${esc(i.taak || "Shift")}</b> is al opgevuld (${(i.leden || []).length} / ${o}). Wil je <b>${esc(r ? r.naam : "deze persoon")}</b> toch toevoegen?`,
          "Toch toevoegen",
          async () => {
            (closeModal(), await e(t, a, n), l());
          },
        ),
      );
    }
    return e.apply(this, arguments);
  };
}
function shTijd(e) {
  if (
    ((e = String(e || "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "")),
    !e)
  )
    return "";
  let t,
    a,
    n = /^(\d{1,2})[:.hu](\d{1,2})?$/.exec(e) || /^(\d{1,2})$/.exec(e);
  if (n) ((t = +n[1]), (a = n[2] ? +n[2].padEnd(2, "0") : 0));
  else if ((n = /^(\d{3,4})$/.exec(e))) ((t = +e.slice(0, -2)), (a = +e.slice(-2)));
  else return null;
  return (t === 24 && a === 0 && (t = 0), t < 24 && a < 60 ? String(t).padStart(2, "0") + ":" + String(a).padStart(2, "0") : null);
}
function tijd24(e, t) {
  return `<input id="${e}" class="t24" data-t24 type="text" inputmode="numeric" autocomplete="off" maxlength="5" placeholder="uu:mm" value="${esc(shTijd(t) || "")}">`;
}
(document.addEventListener("focusout", (e) => {
  const t = e.target.closest("[data-t24]");
  if (!t) return;
  const a = shTijd(t.value);
  (a != null && (t.value = a), t.classList.toggle("fout", a == null));
}),
  (SHF.weerg = SHF.weerg || "bord"));
function shViaKies(e, t) {
  const a = `<datalist id="shvLeden">${[...S.leden.values()]
    .filter((n) => !n.geenLid)
    .sort((n, s) => naamVol(n).localeCompare(naamVol(s), "nl"))
    .map((n) => `<option value="${esc(naamVol(n))}">`)
    .join("")}</datalist>`;
  (modal(
    "Wie bracht deze helpers aan?",
    `<p class="muted small" style="margin:0 0 12px">Een helper die geen lid is, telt als shift voor het lid dat hem of haar aanbracht.</p><form class="form" id="fShv">${t.map((n, s) => fld("shv" + s, esc(n.naam), `<input id="shv${s}" list="shvLeden" autocomplete="off" placeholder="Naam van het lid">`, "full")).join("")}${a}<div class="err full" id="shvErr"></div></form>`,
    '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="shvOk">Bewaren en verder</button>',
  ),
    ($("#shvOk").onclick = async () => {
      const n = {};
      for (let i = 0; i < t.length; i++) {
        const o = $("#shv" + i).value.trim(),
          r = o ? shLidVan(o) : null;
        if (!r) {
          (($("#shvErr").textContent = `Kies voor ${t[i].naam} een lid uit de lijst.`), $("#shv" + i).focus());
          return;
        }
        n[t[i].id] = r.id;
      }
      closeModal();
      const s = S.activiteiten.get(e.id) || e;
      (await shBewaar(e, { extern: (s.extern || []).map((i) => (n[i.id] ? { ...i, via: n[i.id] } : i)) }),
        setTimeout(() => shPunten(S.activiteiten.get(e.id) || e), 150));
    }));
}
function shMailLijst(e, t) {
  return (t.leden || []).map((a) => shHelper(e, a)).filter((a) => a && /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(a.mail || ""));
}
function shMailVink(e, t) {
  const a = shMailLijst(e, t).length;
  return a
    ? `<label class="cbx" style="margin-top:12px"><input type="checkbox" id="shMailJa" checked> Ook een mail sturen met de info over de shift (${a} ${a === 1 ? "persoon" : "personen"} met een e-mailadres)</label>`
    : '<p class="muted small" style="margin:12px 0 0">Niemand in deze shift heeft een e-mailadres, dus er gaat geen mail mee.</p>';
}
function shMailUitslag(e, t) {
  if (!e) return "";
  if (e.fout && !e.n) return t ? "Mail niet verstuurd: " + e.fout : `<p style="margin:10px 0 0">Mail niet verstuurd: ${esc(e.fout)}</p>`;
  const a = `${e.ok} van ${e.n} mails verstuurd.`;
  return t ? a : `<p style="margin:10px 0 0">${a}${e.mis.length ? ` Niet gelukt: ${e.mis.map(esc).join(", ")}` : ""}</p>`;
}
function shMailHtml(e, t, a) {
  const n = (t.leden || []).map((l) => shHelper(e, l)).filter(Boolean),
    s = n.filter((l) => l.id !== a.id).map((l) => l.naam),
    i = e.datum
      ? new Date(e.datum + "T12:00").toLocaleDateString("nl-BE", { weekday: "long", day: "numeric", month: "long", year: "numeric" })
      : "",
    o = (l, d) =>
      d
        ? `<tr><td style="padding:3px 14px 3px 0;color:#686b71;white-space:nowrap;vertical-align:top">${l}</td><td style="padding:3px 0"><b>${esc(d)}</b></td></tr>`
        : "",
    r = `<p>Dag ${esc(a.voornaam || a.naam || "")}!</p>
<p>Fijn dat je komt helpen op <strong>${esc(e.titel || "onze activiteit")}</strong>! Hieronder vind je alle info over je shift.</p>
<div data-blok="kader"><h2>${esc(t.taak || "Je shift")}</h2><table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse">${o("Datum", i)}${o("Uur", t.van && t.tot ? t.van + " – " + t.tot : t.van || "")}${o("Locatie", e.locatie || "")}${s.length ? o("Samen met", s.join(", ")) : ""}</table></div>
<p>Wil je ongeveer 10 minuten voor het begin van je shift aanwezig zijn? Zo kunnen we rustig overdragen en op tijd starten.</p>
<p>Lukt het toch niet? Laat het ons dan zo snel mogelijk weten door op deze mail te antwoorden, zodat we iemand anders kunnen zoeken.</p>
<p>Alvast bedankt voor je hulp!</p>
<p>Vriendelijke groeten,<br>Het bestuur</p>`;
  return mlKader(mlStijl(r));
}
async function shMail(e, t) {
  const a = shMailLijst(e, t);
  if (!a.length) return { n: 0, ok: 0, mis: [], fout: "niemand heeft een e-mailadres" };
  const n = e.datum ? fmtDate(e.datum) : "",
    s = `Je shift op ${e.titel || "de activiteit"}${n ? " (" + n + ")" : ""}`,
    i = a.map((l) => ({ aan: l.mail, aanNaam: l.naam, onderwerp: s, html: shMailHtml(e, t, l) }));
  let o = 0;
  const r = [];
  try {
    for (let l = 0; l < i.length; l += 15) {
      const d = await api("/api/mail", { method: "POST", body: JSON.stringify({ berichten: i.slice(l, l + 15) }) });
      for (const c of d.resultaten || []) c.ok ? o++ : r.push((a.find((u) => u.mail === c.aan) || {}).naam || c.aan);
    }
  } catch (l) {
    return { n: a.length, ok: o, mis: r, fout: l.message || String(l) };
  }
  try {
    await shBewaar(e, {
      shiften: ((S.activiteiten.get(e.id) || e).shiften || []).map((l) =>
        l.id === t.id ? { ...l, mailVerstuurd: { op: new Date().toISOString(), n: a.length, ok: o } } : l,
      ),
    });
  } catch {}
  return { n: a.length, ok: o, mis: r };
}
function shMailVraag(e, t) {
  const a = shMailLijst(e, t);
  (modal(
    "Mail: " + (t.taak || "shift"),
    `<p style="margin:0">Niemand in deze shift heeft een gsm-nummer. ${a.length} ${a.length === 1 ? "persoon krijgt" : "personen krijgen"} wel een mail met de info over de shift.</p>`,
    `<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="shMailOk">${ic("mails")}Mail versturen</button>`,
  ),
    ($("#shMailOk").onclick = async () => {
      const n = $("#shMailOk");
      ((n.disabled = !0), (n.textContent = "Bezig…"));
      const s = await shMail(e, t);
      modal("Mail versturen", shMailUitslag(s) || "", '<button class="btn primary" data-act="closeModal">Sluiten</button>');
    }));
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-shpr]");
  if (!t) return;
  const a = shAct();
  (closeModal(), a && shPrint(a, t.dataset.shpr === "leeg"));
});
function shPunten(e) {
  if (!e || e.shiftenToegekend) return;
  const t = [...new Set((e.shiften || []).flatMap((o) => o.leden || []))]
    .filter((o) => String(o).startsWith("x:"))
    .map((o) => (e.extern || []).find((r) => r.id === o))
    .filter((o) => o && !(o.via && S.leden.get(o.via)));
  if (t.length) {
    shViaKies(e, t);
    return;
  }
  const a = {},
    n = {};
  for (const o of e.shiften || [])
    for (const r of o.leden || []) {
      const l = String(r).startsWith("x:") ? (e.extern || []).find((c) => c.id === r) : null,
        d = l ? l.via : r;
      d && S.leden.get(d) && ((a[d] = (a[d] || 0) + 1), l && (n[d] = (n[d] || 0) + 1));
    }
  const s = Object.keys(a);
  if (!s.length) {
    toast("Er is nog geen lid ingedeeld.", !0);
    return;
  }
  const i = Number(String(e.datum).slice(0, 4)) || JAAR;
  confirmBox(
    `${s.length} ${s.length === 1 ? "lid krijgt" : "leden krijgen"} ${Object.values(a).reduce((o, r) => o + r, 0)} shift(en) bij in het puntensysteem van ${i}. Doorgaan?`,
    "Toekennen",
    async () => {
      closeModal();
      for (const o of s) {
        const r = i + "_" + o,
          l = S.jaarleden.get(r) || { jaar: i, lidId: o },
          { id: d, ...c } = l,
          u = (Array.isArray(l.shiftLijst) ? l.shiftLijst : []).filter((g) => g.act !== e.id),
          p = a[o] - (n[o] || 0);
        (p > 0 && u.push({ t: e.titel || "Activiteit", d: e.datum || "", n: p, act: e.id }),
          n[o] && u.push({ t: e.titel || "Activiteit", d: e.datum || "", n: n[o], act: e.id, pa: !0 }),
          await write("jaarleden", r, { ...c, jaar: i, lidId: o, shifts: (Number(l.shifts) || 0) + a[o], shiftLijst: u }));
      }
      (await shBewaar(e, { shiftenToegekend: new Date().toISOString() }), toast("Shiften toegekend in het puntensysteem."));
    },
  );
}
function shOpenPunten() {
  const e = todayISO(),
    t = new Date(Date.parse(e) - 45 * 864e5).toISOString().slice(0, 10);
  return [...S.activiteiten.values()]
    .filter(
      (a) =>
        a.datum && a.datum < e && a.datum >= t && !a.shiftenToegekend && shAan(a) && (a.shiften || []).some((n) => (n.leden || []).length),
    )
    .sort((a, n) => String(a.datum).localeCompare(String(n.datum)));
}
function shDash() {
  if (!canWrite || (typeof ROL < "u" && ROL !== "admin")) return "";
  const e = shOpenPunten();
  return e.length
    ? e
        .map((t) => {
          const a = new Set((t.shiften || []).flatMap((n) => n.leden || [])).size;
          return `<div class="nmeld" role="status" data-shd="${esc(t.id)}"><span class="nm-ic">${ic("shiften")}</span><div class="nm-body"><b>${esc(t.titel || "Activiteit")} (${esc(fmtDate(t.datum))}): ${a} ${a === 1 ? "helper staat" : "helpers staan"} op de shiftlijst zonder punten</b>
    <div><button type="button" class="nm-btn" data-shd-punten="${esc(t.id)}">${ic("shiften")}Punten toekennen</button></div></div></div>`;
        })
        .join("")
    : "";
}
(document.addEventListener(
  "click",
  (e) => {
    const t = e.target.closest("[data-shd-punten]");
    if (!t) return;
    (e.preventDefault(), e.stopPropagation());
    const a = S.activiteiten.get(t.dataset.shdPunten);
    a && shPunten(a);
  },
  !0,
),
  viewHook("dashboard", { voor: () => shDash() }),
  COLS.includes("familiedag") || COLS.push("familiedag"),
  (S.familiedag = S.familiedag || new Map()));
{
  const e = NAV.find((t) => t.id === "administratie");
  if (e && !e.items.some((t) => t[0] === "familiedag")) {
    const t = e.items.findIndex((a) => a[0] === "kinderfeest");
    e.items.splice(t >= 0 ? t + 1 : e.items.length, 0, ["familiedag", "Familiedag"]);
  }
}
(ROUTES.some((e) => e[0] === "familiedag") || ROUTES.push(["familiedag", "Familiedag"]),
  typeof FUNC < "u" &&
    !FUNC.some((e) => e[0] === "familiedag") &&
    (FUNC.splice(FUNC.findIndex((e) => e[0] === "kinderfeest") + 1, 0, ["familiedag", "Familiedag", ["familiedag"], "Activiteiten"]),
    (FUNC_VAN.familiedag = "familiedag")),
  (ICON.familiedag =
    '<circle cx="7" cy="6.5" r="2.3"/><circle cx="17" cy="6.5" r="2.3"/><circle cx="12" cy="11" r="1.8"/><path d="M3.5 20v-4.5a3.5 3.5 0 0 1 7 0V20M13.5 20v-4.5a3.5 3.5 0 0 1 7 0V20M9.5 20v-2.5a2.5 2.5 0 0 1 5 0V20"/>'));
const FD_DEF_PRIJZEN = [
    { id: "volw", naam: "Volwassene", uitleg: "", prijs: 15, lidGratis: !1 },
    { id: "kind", naam: "Kind", uitleg: "3 tot 12 jaar", prijs: 8, lidGratis: !1 },
    { id: "klein", naam: "Kind onder 3 jaar", uitleg: "", prijs: 0, lidGratis: !1 },
  ],
  fdCfg = () => {
    const e = S.config.get("fd_" + JAAR) || {};
    return {
      titel: "Familiedag " + JAAR,
      datum: "",
      uur: "",
      locatie: "",
      info: "",
      nietLeden: !1,
      ...e,
      prijzen: Array.isArray(e.prijzen) && e.prijzen.length ? e.prijzen : FD_DEF_PRIJZEN,
    };
  },
  fdLijst = () =>
    [...S.familiedag.values()]
      .filter((e) => Number(e.jaar) === JAAR)
      .sort((e, t) => String(t.aangemeld || "").localeCompare(String(e.aangemeld || ""))),
  fdOnline = (e) =>
    [...(Array.isArray(e.betalingen) ? e.betalingen : []), e.betaling]
      .filter((t) => t && t.status === "SUCCEEDED")
      .reduce((t, a) => t + (Number(a.bedrag) || 0), 0) -
    (Array.isArray(e.terug) ? e.terug.reduce((t, a) => t + (Number(a.bedrag) || 0), 0) : 0),
  fdBetaald = (e) => !(e.teBetalen > 0) || e.betaald === "OK" || fdOnline(e) >= Number(e.teBetalen) - 0.01,
  fdStatus = (e) =>
    e.teBetalen > 0
      ? fdBetaald(e)
        ? '<span class="pill ok">✓ betaald</span>'
        : e.betaling && !["EXPIRED", "FAILED", "CANCELLED", "AUTHORIZATION_FAILED"].includes(e.betaling.status)
          ? '<span class="pill warn">betaling bezig</span>'
          : '<span class="pill nok">open</span>'
      : '<span class="pill neutral">gratis</span>';
let FDQ = "";
VIEWS.familiedag = () => ({
  title: "Familiedag",
  sub: "Inschrijvingen familiedag " + JAAR,
  actions: `<a class="btn" href="/familiedag" target="_blank" rel="noopener" title="Openbare inschrijfpagina, om te delen">${ic("link")}Inschrijfpagina${typeof insPill == "function" ? insPill(insStatus(fdCfg(), fdCfg().datum || JAAR + "-12-31")) : ""}</a><button class="btn" data-act="fdExport">${ic("download")}Exporteren</button><button class="btn iconbtn" data-w data-act="fdInst" title="Instellingen familiedag" aria-label="Instellingen familiedag">${ic("instellingen")}</button>`,
  body() {
    const e = fdCfg(),
      t = fdLijst(),
      a = {};
    let n = 0,
      s = 0,
      i = 0,
      o = 0;
    for (const d of t) {
      ((n += d.personen || 0), (s += d.teBetalen || 0), fdBetaald(d) && (i += d.teBetalen || 0));
      for (const c of d.lijnen || []) ((a[c.id] = a[c.id] || { naam: c.naam, n: 0 }), (a[c.id].n += c.aantal), c.gratis && (o += c.aantal));
    }
    const r = norm(FDQ),
      l = r ? t.filter((d) => norm([d.naam, d.email, d.opmerking].join(" ")).includes(r)) : t;
    return `${e.datum ? "" : '<div class="note">Stel eerst de datum, de locatie en de prijzen in via het tandwiel. Daarna kan je de inschrijfpagina delen.</div>'}
    <div class="tiles"><div class="tile hero"><span class="lbl">Ingeschreven personen</span><span class="val">${n}</span><span class="hint">${t.length} ${t.length === 1 ? "inschrijving" : "inschrijvingen"}</span></div>
      <div class="tile"><span class="lbl">Te ontvangen</span><span class="val">${eur(s)}</span><span class="hint">${eur(i)} ontvangen${o ? ` · ${o} gratis voor leden` : ""}</span></div></div>
    <div class="panel"><div class="panel-h"><h2>Per soort</h2></div><div class="panel-b"><div class="fd-soort">${
      e.prijzen
        .map((d) => {
          const c = a[d.id] ? a[d.id].n : 0,
            u = n ? Math.round((c / n) * 100) : 0,
            p = Number(d.prijs) || 0;
          return `<div class="fd-sk"><div class="fd-sk-h"><span>${esc(d.naam)}</span><small>${p ? eur(p) : "gratis"}${p && d.lidGratis ? " · gratis voor leden" : ""}</small></div><b>${c}</b><div class="fd-sk-bar"><i style="width:${u}%"></i></div><small class="fd-sk-p">${u}% van de personen</small></div>`;
        })
        .join("") || '<div class="muted small">Nog geen prijzen ingesteld.</div>'
    }</div></div></div>
    <div class="bar"><div class="search">${ic("search")}<input data-fdq placeholder="Zoek op naam of e-mail" value="${esc(FDQ)}"></div></div>
    <div class="panel"><div class="tw">${
      l.length
        ? `<table class="rcards"><thead><tr><th>Naam</th><th>Personen</th><th class="num">Bedrag</th><th>Betaling</th><th>Ingeschreven</th></tr></thead><tbody>
      ${l
        .map(
          (
            d,
          ) => `<tr class="click" data-act="fdToon" data-id="${esc(d.id)}"><td><b>${esc(d.naam)}</b>${d.lidId ? "" : ' <span class="pill neutral">geen lid</span>'}${d.opmerking ? `<div class="muted small">${esc(d.opmerking)}</div>` : ""}</td>
        <td>${(d.lijnen || []).map((c) => `${c.aantal}× ${esc(c.naam)}`).join(", ")}</td><td class="num">${d.teBetalen > 0 ? eur(d.teBetalen) : "–"}</td><td>${fdStatus(d)}</td><td class="nowrap">${d.aangemeld ? esc(fmtDate(String(d.aangemeld).slice(0, 10))) : ""}</td></tr>`,
        )
        .join("")}</tbody></table>`
        : `<div class="empty">${FDQ ? "Geen inschrijvingen gevonden." : "Nog geen inschrijvingen voor " + JAAR + "."}</div>`
    }</div></div>`;
  },
});
function fdInst() {
  const e = fdCfg(),
    t = canWrite ? "" : " disabled",
    a = (
      s,
      i,
    ) => `<div class="fd-pr" data-i="${i}"><input data-fp="naam" value="${esc(s.naam)}" placeholder="bv. Volwassene" maxlength="60"${t}><input data-fp="uitleg" value="${esc(s.uitleg || "")}" placeholder="uitleg (optioneel)" maxlength="80"${t}>
    <div class="sfx"><span>€</span><input data-fp="prijs" inputmode="decimal" value="${esc(s.prijs)}"${t}></div><label class="fd-g"><input type="checkbox" data-fp="lidGratis"${s.lidGratis ? " checked" : ""}${t}> gratis voor leden</label>
    <button type="button" class="bg-x" data-fdpr="weg" aria-label="Prijs verwijderen"${t}>${ic("x")}</button></div>`;
  modal(
    "Familiedag " + JAAR,
    `<form id="fFd" class="form">${typeof insVelden == "function" ? insVelden(e, e.datum || JAAR + "-12-31", "") : ""}
    ${fld("fdT", "Titel", inp("fdT", e.titel, 'maxlength="80"'), "full")}
    ${fld("fdD", "Datum", `<input id="fdD" type="date" value="${esc(e.datum || "")}">`)}${uurVeld("fdU", e.uur, "")}
    ${fld("fdL", "Locatie", inp("fdL", e.locatie, 'placeholder="bv. Kazerne Aalst, Vrijheidstraat 55, Aalst"'), "full")}
    ${fld("fdI", "Info op de inschrijfpagina", `<textarea id="fdI" rows="3" maxlength="800">${esc(e.info || "")}</textarea>`, "full")}
    <div class="fld full"><span class="lbl">Prijzen</span><div id="fdPr" class="fd-prl">${e.prijzen.map(a).join("")}</div>
      ${canWrite ? `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button type="button" class="btn sm" data-fdpr="nieuw">${ic("plus")}Prijs toevoegen</button><button type="button" class="btn sm ghost" data-fdpr="allesGratis">Alles gratis voor leden</button></div>` : ""}
      <span class="help">Met <b>gratis voor leden</b> betaalt een lid niets voor die soort (op kosten van de vriendenkring). Is het totaal 0, dan is er geen betaling.</span></div>
    <label class="sp-nat full"><input type="checkbox" id="fdN"${e.nietLeden ? " checked" : ""}><span><b>Ook niet-leden kunnen inschrijven</b><small>Zij vullen hun naam en e-mailadres in en betalen de gewone prijs.</small></span></label>
    <div class="err full" id="fdErr"></div></form>`,
    '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" data-w id="fdOk">Bewaren</button>',
    { wide: !0 },
  );
  const n = () =>
    $$("#fdPr .fd-pr")
      .map((s, i) => {
        const o = (r) => s.querySelector(`[data-fp="${r}"]`);
        return {
          id: (e.prijzen[+s.dataset.i] || {}).id || "p" + Date.now().toString(36) + i,
          naam: o("naam").value.trim(),
          uitleg: o("uitleg").value.trim(),
          prijs: Math.max(0, num(o("prijs").value)),
          lidGratis: o("lidGratis").checked,
        };
      })
      .filter((s) => s.naam);
  ($("#fFd").addEventListener("click", (s) => {
    const i = s.target.closest("[data-fdpr]");
    if (i) {
      if (i.dataset.fdpr === "nieuw") {
        ((e.prijzen = [...n(), { id: "p" + Date.now().toString(36), naam: "", uitleg: "", prijs: 0, lidGratis: !1 }]),
          ($("#fdPr").innerHTML = e.prijzen.map(a).join("")));
        const o = $$("#fdPr [data-fp=naam]").pop();
        o && o.focus();
      }
      if (i.dataset.fdpr === "weg") {
        const o = +i.closest(".fd-pr").dataset.i;
        ((e.prijzen = n().filter((r, l) => l !== o)), ($("#fdPr").innerHTML = e.prijzen.map(a).join("")));
      }
      i.dataset.fdpr === "allesGratis" && $$('#fdPr [data-fp="lidGratis"]').forEach((o) => (o.checked = !0));
    }
  }),
    ($("#fdOk").onclick = async () => {
      const s = n();
      if (!s.length) {
        $("#fdErr").textContent = "Voeg minstens één prijs toe.";
        return;
      }
      const i = typeof insLees == "function" ? insLees() : {},
        o = {
          ...stripId(S.config.get("fd_" + JAAR) || {}),
          titel: $("#fdT").value.trim() || "Familiedag " + JAAR,
          datum: $("#fdD").value,
          uur: $("#fdU").value.trim(),
          locatie: $("#fdL").value.trim(),
          info: $("#fdI").value.trim(),
          nietLeden: $("#fdN").checked,
          prijzen: s,
          ...(i.open !== void 0 ? { open: i.open } : {}),
          ...(/^\d{4}-\d{2}-\d{2}$/.test(i.inschrijvenTot || "") ? { inschrijvenTot: i.inschrijvenTot } : {}),
        };
      (closeModal(), await write("config", "fd_" + JAAR, o), toast("Instellingen familiedag bewaard."));
    }));
}
function fdToon(e) {
  const t = S.familiedag.get(e);
  if (!t) return;
  modal(
    t.naam,
    `<dl class="kv"><dt>Naam</dt><dd>${esc(t.naam)}${t.lidId ? "" : " (geen lid)"}</dd><dt>E-mail</dt><dd>${esc(t.email || "–")}</dd>
    ${(t.lijnen || []).map((s) => `<dt>${esc(s.naam)}</dt><dd>${s.aantal} × ${s.gratis ? "gratis voor leden" : eur(s.prijs)}</dd>`).join("")}<dt>Bedrag</dt><dd>${t.teBetalen > 0 ? eur(t.teBetalen) : "gratis"} ${fdStatus(t)}</dd>
    ${t.opmerking ? `<dt>Opmerking</dt><dd>${esc(t.opmerking)}</dd>` : ""}<dt>Ingeschreven</dt><dd>${esc(t.aangemeld ? fmtDate(String(t.aangemeld).slice(0, 10)) : "")}</dd></dl>`,
    `${canWrite ? '<button class="btn danger" id="fdDel" style="margin-right:auto">Verwijderen</button>' : ""}${canWrite && t.teBetalen > 0 && !fdBetaald(t) ? '<button class="btn" id="fdOkB">Op betaald zetten</button>' : ""}<button class="btn primary" data-act="closeModal">Sluiten</button>`,
  );
  const a = $("#fdOkB");
  a &&
    (a.onclick = async () => {
      closeModal();
      const { id: s, ...i } = t;
      (await write("familiedag", e, { ...i, betaald: "OK", betaaldManueel: new Date().toISOString() }), toast("Op betaald gezet."));
    });
  const n = $("#fdDel");
  n &&
    (n.onclick = () =>
      confirmBox(`Inschrijving van <b>${esc(t.naam)}</b> verwijderen?`, "Verwijderen", async () => {
        (closeModal(), await write("familiedag", e, null, { del: !0 }), toast("Verwijderd."));
      }));
}
(document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-act]");
  if (!t) return;
  const a = t.dataset.act;
  if (a === "fdInst") fdInst();
  else if (a === "fdToon") fdToon(t.dataset.id);
  else if (a === "fdExport") {
    const n = fdLijst(),
      s = fdCfg(),
      i = n.map((r) => {
        const l = { Naam: r.naam, Lid: r.lidId ? "ja" : "nee", "E-mail": r.email || "" };
        for (const d of s.prijzen) l[d.naam] = ((r.lijnen || []).find((c) => c.id === d.id) || {}).aantal || 0;
        return (
          Object.assign(l, {
            Personen: r.personen || 0,
            Bedrag: r.teBetalen || 0,
            Betaald: fdBetaald(r) ? "ja" : "nee",
            Opmerking: r.opmerking || "",
          }),
          l
        );
      }),
      o = XLSX.utils.book_new();
    (XLSX.utils.book_append_sheet(o, XLSX.utils.json_to_sheet(i), "Familiedag"), XLSX.writeFile(o, `Familiedag_${JAAR}.xlsx`));
  }
}),
  document.addEventListener("input", (e) => {
    if (e.target.dataset && e.target.dataset.fdq !== void 0) {
      ((FDQ = e.target.value), renderBody());
      const t = $("[data-fdq]");
      t && (t.focus(), t.setSelectionRange(t.value.length, t.value.length));
    }
  }));
{
  const e = document.createElement("style");
  ((e.textContent = `.fd-soort{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px}
.fd-sk{border:1px solid var(--line);border-radius:12px;padding:14px 16px;display:flex;flex-direction:column;gap:6px;background:var(--surface,#fff)}
.fd-sk-h{display:flex;flex-direction:column;gap:1px}.fd-sk-h span{font-weight:600;font-size:14.5px}.fd-sk-h small{color:var(--muted);font-size:12.5px}
.fd-sk b{font-size:30px;line-height:1.1;font-variant-numeric:tabular-nums}
.fd-sk-bar{height:6px;border-radius:99px;background:var(--line);overflow:hidden}.fd-sk-bar i{display:block;height:100%;background:var(--accent,#c0161f);border-radius:99px}
.fd-sk-p{color:var(--muted);font-size:12px}
.fd-prl{display:flex;flex-direction:column;gap:8px}.fd-pr{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr) 100px auto 32px;gap:8px;align-items:center}.fd-pr input{min-width:0;width:100%}.fd-g{display:inline-flex;gap:6px;align-items:center;font-size:13px;white-space:nowrap}.fd-g input{width:auto}
@media (max-width:700px){.fd-pr{grid-template-columns:1fr 100px 32px;border:1px solid var(--line);border-radius:10px;padding:8px}.fd-pr [data-fp=naam]{grid-column:1/3}.fd-pr [data-fp=uitleg]{grid-column:1/4;grid-row:2}.fd-pr .sfx{grid-row:3;grid-column:2}.fd-g{grid-row:3;grid-column:1}.fd-pr .bg-x{grid-row:1;grid-column:3}}`),
    document.head.appendChild(e));
}
{
  const e = VIEWS.familiedag,
    t = function () {
      const a = e.apply(this, arguments);
      return ((a.actions = String(a.actions || "").replace(/<button class="btn" data-act="fdExport">[\s\S]*?<\/button>/, "")), a);
    };
  (Object.assign(t, e), (VIEWS.familiedag = t));
}
{
  const e = fdInst;
  fdInst = function () {
    (e.apply(this, arguments), typeof voetExport == "function" && voetExport("fdExport", "Exporteren"));
  };
}
COLS.includes("rondemeldingen") || (COLS.push("rondemeldingen"), (S.rondemeldingen = new Map()));
const rmLijst = () =>
    [...(S.rondemeldingen || new Map()).values()]
      .filter((e) => Number(e.jaar) === JAAR && e.stand === "open")
      .sort((e, t) => String(e.op).localeCompare(String(t.op))),
  rmNaam = (e) =>
    (typeof KR < "u" && KR.byId && KR.byId.get(e) && KR.byId.get(e).n) ||
    (typeof KR_DEEL < "u" && KR_DEEL.get && KR_DEEL.get(e) && KR.byId && KR.byId.get(KR_DEEL.get(e).sid)
      ? KR.byId.get(KR_DEEL.get(e).sid).n + " (deel)"
      : String(e)),
  rmDT = (e) => {
    const t = new Date(e);
    return isNaN(t) ? "" : fmtDate(e.slice(0, 10)) + " " + t.toLocaleTimeString("nl-BE", { hour: "2-digit", minute: "2-digit" });
  };
function rmPending() {
  const e = {};
  for (const t of rmLijst()) for (const a of t.straten || []) e[a] = t.soort;
  return e;
}
function rmGroepen() {
  const e = new Map();
  for (const t of rmLijst()) {
    const a = (t.lidId || norm(t.toon || t.naam || "")) + "|" + t.soort;
    let n = e.get(a);
    (n || e.set(a, (n = { key: a, ms: [], straten: [], soort: t.soort, toon: t.toon || t.naam || "?", op: t.op })), n.ms.push(t));
    for (const s of t.straten || []) n.straten.includes(s) || n.straten.push(s);
    String(t.op) > String(n.op) && (n.op = t.op);
  }
  return [...e.values()];
}
function rmInfo(e) {
  const t = new Map();
  for (const i of e) {
    const o = typeof KR_DEEL < "u" && KR_DEEL.get(i),
      r = KR.byId.get(o ? o.sid : i);
    if (!r) continue;
    let l = r.n,
      d = o ? o.a : r.a;
    if (o && typeof krGroepen == "function") {
      const c = krGroepen(o.sid).find((p) => p.ids.includes(i)),
        u = c && typeof krdTussen == "function" ? krdTussen(c) : "";
      l = r.n + " (" + (u || "stuk " + (c ? c.n : o.nr)) + ")";
    }
    t.set(l, (t.get(l) || 0) + d);
  }
  const a = [...t].map(([i, o]) => ({ naam: i, adressen: o })),
    n = a.reduce((i, o) => i + o.adressen, 0),
    s = (jaarCfg(JAAR) || {}).perDoos || 100;
  return { L: a, tot: n, dozen: Math.ceil(n / s) };
}
function rmPanel() {
  const e = rmGroepen();
  return e.length
    ? `<div class="panel rm-p"><div class="panel-h"><h2>Meldingen te controleren <span class="rm-n">${e.length}</span></h2><span class="grow"></span>${canWrite && e.length > 1 ? '<button class="btn sm primary" data-rm="alles">Alles goedkeuren</button>' : ""}</div>
   <div class="panel-b rm-l">${e
     .map((t) => {
       const a = rmInfo(t.straten);
       return `<div class="rm-i" data-rmg="${esc(t.key)}"><div class="rm-t"><b>${esc(t.toon)}</b><span class="pill ${t.soort === "done" ? "ok" : "info"}">${t.soort === "done" ? "bedeeld" : "gereserveerd"}</span><small>${esc(rmDT(t.op))}${t.ms.length > 1 ? ` · ${t.ms.length} meldingen` : ""}</small></div>
     <div class="rm-s">${t.straten
       .map((n) => {
         const s = krAll()[n];
         return `<span${s ? ` title="Staat al op de kaart als ${s.status === "done" ? "bedeeld" : "gereserveerd"}${s.by ? " door " + esc(s.by) : ""}" class="al"` : ""}>${esc(rmNaam(n))}${s ? " ⚠" : ""}</span>`;
       })
       .join("")}</div>
     <div class="rm-sum muted small">${t.straten.length} ${t.straten.length === 1 ? "straat" : "straten"} · ± ${a.tot} adressen${t.soort === "done" ? "" : ` · ${a.dozen} ${a.dozen === 1 ? "doos" : "dozen"}`}</div>${t.soort === "done" ? rdKaart(t) : ""}
     <div class="rm-a"><button class="btn sm" data-rm="toon" title="Op de kaart tonen">${ic("kaart")}<span class="rm-kt">Op de kaart</span></button>${canWrite ? '<span class="grow"></span><button class="btn sm ghost danger" data-rm="weiger">Weigeren</button><button class="btn sm primary" data-rm="ok">Goedkeuren</button>' : ""}</div></div>`;
     })
     .join("")}
</div></div>`
    : "";
}
async function rmKeurGroep(e, t) {
  const a = t && e.soort === "done" ? rdVoorstel(e) : null,
    n = a && a.A > 0 && rdAanvinkt(e);
  for (const s of e.ms) await rmKeur(s, t, !0);
  (t &&
    e.soort !== "done" &&
    rmMail(
      e.ms.map((s) => s.id),
      e.straten,
    ),
    a && (await rdToepassen(a, n)));
}
async function rmKeur(e, t, a) {
  if (!canWrite || !e) return;
  const { id: n, ...s } = e;
  if (t) {
    const i = krAll(),
      o = new Date().toISOString(),
      r = e.lidId && S.leden.get(e.lidId),
      l = r ? naamVol(r).trim() : e.naam || "";
    let d = 0;
    for (const c of e.straten || []) {
      const u = i[c];
      if (u && u.status === "done" && e.soort !== "done") continue;
      const p = {
        jaar: JAAR,
        straat: c,
        status: e.soort === "done" ? "done" : "reserved",
        by: l,
        lidId: e.lidId || null,
        at: e.op || o,
        viaMelding: n,
      };
      S.ronde.set(JAAR + "_" + c, { ...p, id: JAAR + "_" + c });
      try {
        (await write("ronde", JAAR + "_" + c, p), d++);
      } catch {}
    }
    try {
      const c = typeof krSegWeg == "function" ? krSegWeg(e.straten || []) : [];
      c.length && (await writeMany(c, () => {}));
    } catch {}
    (await write("rondemeldingen", n, { ...s, stand: "goedgekeurd", gekeurd: o, door: ME_NAME || "" }),
      toast(`${d} ${d === 1 ? "straat" : "straten"} aangeduid.`),
      e.soort !== "done" && !a && rmMail([n], e.straten || []));
  } else
    (await write("rondemeldingen", n, { ...s, stand: "geweigerd", gekeurd: new Date().toISOString(), door: ME_NAME || "" }),
      toast("Melding geweigerd."));
  ((dirty = !0), renderBody());
}
document.addEventListener("click", async (e) => {
  const t = e.target.closest("[data-rm]");
  if (!t) return;
  const a = t.closest("[data-rmg]"),
    n = a && rmGroepen().find((i) => i.key === a.dataset.rmg),
    s = n && { straten: n.straten, toon: n.toon };
  if (t.dataset.rm === "toon" && s) {
    if (((KR.ss = new Set((s.straten || []).filter((o) => KR.byId && KR.byId.has(o)))), KR.map)) {
      (krStyleAll(), krCard());
      const o = [...KR.ss].map((r) => KR.lines.get(r)).filter(Boolean);
      o.length && KR.map.fitBounds(L.featureGroup(o).getBounds(), { maxZoom: 17, padding: [40, 40] });
    }
    const i = $("#krSlot");
    i && i.scrollIntoView({ block: "center", behavior: "smooth" });
    return;
  }
  if (t.dataset.rm === "ok" && n) {
    ((t.disabled = !0), await rmKeurGroep(n, !0));
    return;
  }
  if (t.dataset.rm === "weiger") {
    confirmBox(`De melding van <b>${esc(n.toon)}</b> weigeren? De straten blijven zoals ze zijn.`, "Weigeren", async () => {
      (closeModal(), await rmKeurGroep(n, !1));
    });
    return;
  }
  if (t.dataset.rm === "alles") {
    t.disabled = !0;
    for (const i of rmGroepen()) await rmKeurGroep(i, !0);
  }
});
{
  const e = VIEWS.ronde,
    t = function () {
      const a = e.apply(this, arguments),
        n = a.body;
      return (
        (a.body = function () {
          const s = String(n.apply(this, arguments)),
            i = rmPanel(),
            o = '<div class="panel"><div class="kr-slot" id="krSlot"></div></div>';
          return i && s.includes(o) ? s.replace(o, i + o) : i + s;
        }),
        a
      );
    };
  (Object.assign(t, e), (VIEWS.ronde = t));
}
{
  const e = krStyleAll;
  krStyleAll = function () {
    e.apply(this, arguments);
    try {
      const t = rmPending(),
        a = krAll(),
        n = krDikte(KR.map ? KR.map.getZoom() : 15);
      for (const [s, i] of KR.lines)
        t[s] && !(a[s] && a[s].status === "done") && !KR.ss.has(s)
          ? (i.setStyle({ color: "#f59e0b", weight: n[1], dashArray: "7 6", opacity: 1 }), i.bringToFront())
          : i.options.dashArray && i.setStyle({ dashArray: null });
    } catch {}
  };
}
function rmMelding() {
  if (!(ROL === "admin" || (typeof recht == "function" && recht("ronde") === "bewerken"))) return "";
  const e = rmLijst();
  return e.length
    ? `<div class="nmeld dm-v" role="status"><span class="nm-ic">${ic("kaart")}</span><div class="nm-body"><b>Te controleren meldingen</b>
   <div class="nm-l">${e
     .slice(0, 5)
     .map(
       (t) =>
         `<a class="nm-i" href="#ronde"><b>${esc(t.toon || t.naam || "")}</b><span>${(t.straten || []).length} ${(t.straten || []).length === 1 ? "straat" : "straten"} ${t.soort === "done" ? "bedeeld" : "gereserveerd"}${t.dozen && t.dozen.nodig ? " · nog dozen nodig" : ""}</span></a>`,
     )
     .join("")}</div></div></div>`
    : "";
}
viewHook("dashboard", { voor: () => rmMelding() });
{
  const e = document.createElement("style");
  ((e.textContent = `.rm-sum{margin:6px 0 2px}.rm-p{border-color:#f59e0b}.rm-n{display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;min-width:22px;height:22px;padding:0 6px;border-radius:99px;background:#f59e0b;color:#fff;font-size:12.5px;font-weight:600;line-height:1;font-variant-numeric:tabular-nums;margin-left:6px;vertical-align:middle;position:relative;top:-1px}
.rm-l{display:flex;flex-direction:column;gap:10px}.rm-i{border:1px solid var(--line);border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:8px}
.rm-t{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.rm-t small{color:var(--muted);margin-left:auto}.rm-s{display:flex;flex-wrap:wrap;gap:6px}.rm-s span{background:var(--soft,#f2f2f3);border-radius:99px;padding:3px 10px;font-size:13px}.rm-s span.al{background:#fff4e5;color:#b45309}
.rm-a{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.rm-a svg{width:15px;height:15px}
@media(max-width:640px){.rm-l{gap:8px}.rm-i{padding:10px 12px;gap:6px}.rm-t{gap:6px}.rm-t small{flex-basis:100%;margin-left:0;font-size:12px}.rm-a{flex-wrap:nowrap;gap:6px}.rm-a .btn{padding:0 10px}.rm-kt{display:none}
 .kr-wijk{grid-template-columns:minmax(0,1fr)}.kr-wijk span{white-space:normal}.kr-wijk b{font-size:13.5px}}`),
    document.head.appendChild(e));
}
{
  const e = navTitel,
    t = () => {
      const a = { verwerken: "boekingen", verrekening: "boekingen", inkomend: "facturen", sms: "mails" };
      if (typeof KAL_TABS < "u") {
        const n = KAL_TABS.map((s) => s[0]).find((s) => e(s)) || "kalenders";
        for (const [s] of KAL_TABS) a[s] = n;
      }
      return a;
    };
  navTitel = function (a) {
    const n = t()[a];
    return n && e(n) ? e(n) : typeof INST_TABS < "u" && INST_TABS.some((s) => s[0] === a) ? "Instellingen" : e(a);
  };
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-lidmail]");
  if (!t) return;
  const a = t.dataset.lidmail,
    n = () => {
      (closeModal(), (UI.mailGroep = "los"), (UI.mailLos = a));
      const s = S.templates.get("tpl-leeg");
      ((MAIL = s
        ? mlVanTpl(s)
        : {
            ...mlVanTpl(null),
            naam: "Lege mail",
            onderwerp: "",
            body: "<p>Dag {voornaam}!</p><p><br></p><p>Vriendelijke groeten,<br>Het bestuur</p>",
          }),
        (UI.mailTpl = s ? s.id : ""),
        saveUI(),
        location.hash === "#mails" ? render(!0) : (location.hash = "#mails"));
    };
  typeof MAIL < "u" && MAIL && MAIL.dirty
    ? confirmBox("Je hebt in Mails nog niet-bewaarde wijzigingen. Toch een nieuwe mail beginnen?", "Nieuwe mail", n)
    : n();
});
{
  const e = document.createElement("style");
  ((e.textContent = `.kr-tg h3{margin:0 0 8px;font-size:13px;font-weight:600;color:var(--muted);text-transform:uppercase;letter-spacing:.06em}.kr-tg{margin-bottom:14px}
.tiles.kr-t4{grid-template-columns:repeat(4,minmax(0,1fr))}.tiles.kr-t4 .tile.hero{grid-column:auto}@media(max-width:640px){.tiles.kr-t4{grid-template-columns:repeat(2,minmax(0,1fr))}}`),
    document.head.appendChild(e));
}
{
  const e = NAV.find((a) => a.id === "communicatie");
  if (e)
    for (const [a, n] of [
      ["shiften", "Shiften"],
      ["fotos", "Fotoalbums"],
    ]) {
      for (const s of NAV) s.items && (s.items = s.items.filter((i) => i[0] !== a));
      e.items.push([a, n]);
    }
  const t = ROUTES.find((a) => a[0] === "fotos");
  t && (t[1] = "Fotoalbums");
}
{
  const e = document.createElement("style");
  ((e.textContent =
    "@media (max-width:760px){.top:not(:has(>.btn:not(.iconbtn))):has(>.btn.iconbtn){flex-wrap:nowrap}.top:not(:has(>.btn:not(.iconbtn))):has(>.btn.iconbtn)>div:not(.grow){flex:1 1 0}}"),
    document.head.appendChild(e));
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-bksort]");
  if (t) {
    UI.bkSort = t.dataset.bksort;
    try {
      saveUI();
    } catch {}
    renderBody();
  }
});
function dashVandaag() {
  let e = [];
  try {
    e = agItems().filter((t) => t.datum === todayISO() && t.t !== "verg");
  } catch {
    return "";
  }
  return e.length
    ? e
        .map((t) => {
          const a = t.kassa && typeof kaActs == "function" && kaActs()[t.kassa] ? t.kassa : "";
          return `<section class="dv-card" aria-label="Vandaag">
     <div class="dv-k"><span class="dv-dag">Vandaag</span><h2>${esc(t.titel)}</h2><div class="dv-m">${[t.uur, t.locatie].filter(Boolean).map(esc).join(" · ")}</div></div>
     <div class="dv-a">${a ? `<button type="button" class="btn primary" data-dv-kassa="${a}">${ic("kassa")}Kassa openen</button>` : ""}${ROL === "admin" ? `${t.shift ? `<a class="btn" href="#shiften">${ic("shiften")}Shiften</a>` : ""}` : ""}</div></section>`;
        })
        .join("")
    : "";
}
(document.addEventListener("click", async (e) => {
  const t = e.target.closest("[data-dv-kassa]");
  if (!t) return;
  if ((e.preventDefault(), typeof SIM_DAG < "u" && SIM_DAG)) {
    toast("Fictieve datum: de kassa wordt niet echt geopend.");
    return;
  }
  const k = t.dataset.dvKassa,
    c = typeof kaCfg == "function" ? kaCfg() : {},
    g = typeof kaGeldig == "function" ? kaGeldig() : null;
  if (g && c.actief === k) {
    kaNaarBrowser("/kassa?code=" + encodeURIComponent(g), null); // zoals op de kassapagina: meteen in de browser van het toestel
    return;
  }
  t.disabled = !0;
  try {
    const n = await api("/api/mail?f=kassa", { method: "POST", body: JSON.stringify({ actie: "vandaag", act: k }) });
    (kaKlaar("/kassa?code=" + encodeURIComponent(n.code)), n.nieuw && toast("Nieuwe kassacode: " + n.code + " (1 dag geldig)"));
  } catch (n) {
    toast(n.message || "De kassa kon niet geopend worden.", !0);
  }
  t.disabled = !1;
}),
  viewHook("dashboard", { voor: () => dashVandaag() }));
async function rmMail(e, t) {
  try {
    const a = rmInfo(t),
      n = await api("/api/mail?f=rondemail", { method: "POST", body: JSON.stringify({ ids: e, straten: a.L, dozen: a.dozen }) });
    n && n.ok && !n.al ? toast("Bevestigingsmail verstuurd.") : n && n.reden && toast("Geen mail verstuurd: " + n.reden + ".", !0);
  } catch (a) {
    toast("Mail niet verstuurd: " + a.message, !0);
  }
}
const rdKw = ["", "¼", "½", "¾"],
  rdFd = (e) => {
    e = Math.round((Number(e) || 0) * 4) / 4;
    const t = Math.floor(e + 1e-9),
      a = Math.round((e - t) * 4);
    return ((t || "") + (a ? (t ? " " : "") + rdKw[a] : "") || "0") + " " + (e > 1 || e === 0 ? "dozen" : "doos");
  },
  rdJl = (e) => [...S.jaarleden.values()].find((t) => Number(t.jaar) === JAAR && t.lidId === e);
function rdVoorstel(e) {
  const t = [...e.ms].reverse().find((r) => r.dozen);
  if (!t) return null;
  let a = t.dozen;
  const n = t.lidId && rdJl(t.lidId),
    s = (n && Number(n.kalOpgehaald)) || 0,
    i = e.ms.filter((r) => r.dozen && r.dozen.gebruikt != null);
  if (i.length) {
    const r = Math.round(i.reduce((c, u) => c + (Number(u.dozen.gebruikt) || 0), 0) * 4) / 4,
      l = i[i.length - 1].dozen;
    a = { gebruikt: r, boven: i.some((c) => c.dozen.boven), nodig: l.nodig, nodigN: l.nodigN };
    const d = Math.min(r, s);
    return { d: a, jl: n, op: s, A: Math.round(d * 100) / 100, naar: Math.round((s - d) * 100) / 100 };
  }
  let o = 0;
  return (
    a.over === !0
      ? (o = Math.max(0, s - (Number(a.rest) || 0)))
      : a.over === !1 && (o = a.af === "alle" ? s : Math.min(Number(a.af) || 0, s)),
    { d: a, jl: n, op: s, A: Math.round(o * 100) / 100, naar: Math.round((s - o) * 100) / 100 }
  );
}
function rdAanvinkt(e) {
  const t = document.querySelector(`[data-rmg="${CSS.escape(e.key)}"] .rd-cb`);
  return !t || t.checked;
}
function rdKaart(e) {
  const t = rdVoorstel(e);
  if (!t) return "";
  const a = t.d,
    n = [];
  (a.gebruikt != null
    ? (n.push(`<b>${rdFd(a.gebruikt)}</b> gebruikt`), a.boven && n.push('<b class="rd-nodig">meer dan volgens de lijst</b>'))
    : a.over === !0
      ? n.push(`Nog <b>${rdFd(a.rest)}</b> over`)
      : a.over === !1 && n.push(a.af === "alle" ? "<b>Alle dozen</b> bedeeld" : `<b>${rdFd(a.af)}</b> bedeeld, niets meer over`),
    a.nodig === !0
      ? n.push(`<b class="rd-nodig">heeft nog ${a.nodigN ? rdFd(a.nodigN) : "dozen"} nodig</b>`)
      : a.nodig === !1 && n.push("geen dozen meer nodig"));
  const s = (r) => {
      try {
        const l = (typeof KR < "u" && KR.byId && KR.byId.get(r)) || KR_ALLE.find((d) => d.id === r);
        return l ? l.n : r;
      } catch {
        return r;
      }
    },
    i = e.ms
      .filter((r) => r.dozen && (r.dozen.datum || r.dozen.perStraat))
      .map((r) => {
        const l = r.dozen,
          d = l.datum
            ? new Date(l.datum + "T12:00:00").toLocaleDateString("nl-BE", { weekday: "short", day: "numeric", month: "short" })
            : "",
          c =
            l.perStraat && Object.keys(l.perStraat).length > 1
              ? Object.entries(l.perStraat)
                  .map(([u, p]) => `${esc(s(u))} ${rdFd(p)}`)
                  .join(" · ") + (l.verdeling === "auto" ? " (volgens de adressen)" : "")
              : "";
        return [d ? "Bedeeld op " + d : "", c].filter(Boolean).join(" — ");
      })
      .filter(Boolean),
    o =
      (i.length ? `<div class="small muted rd-d">${i.join("<br>")}</div>` : "") +
      (t.jl && t.A > 0 && canWrite
        ? `<label class="rd-v"><input type="checkbox" class="rd-cb" checked> In de verdeling: in handen ${rdFd(t.op)} → ${rdFd(t.naar)}</label>`
        : "");
  return `<div class="rd"><div class="rd-t"><span>${n.join(" · ")}</span></div>${o}${!t.jl && (a.over != null || a.gebruikt != null) ? '<div class="small muted">Niet gevonden in de dozenverdeling.</div>' : ""}</div>`;
}
async function rdToepassen(e, t) {
  try {
    if (t && e.jl && e.A > 0) {
      const a = S.jaarleden.get(e.jl.id),
        n = (a && Number(a.kalOpgehaald)) || 0,
        s = Math.round(Math.min(e.A, n) * 100) / 100;
      s > 0 && kalBeweeg(e.jl.id, "klaar", s, { reden: "gemeld via de kaart" });
    }
  } catch (a) {
    toast("Dozen niet bijgewerkt: " + a.message, !0);
  }
  e.d.nodig === !0 && canWrite && e.jl && typeof kalMee == "function"
    ? setTimeout(() => {
        kalMee(e.jl.id);
        const a = $("#kalN");
        a && e.d.nodigN && ((a.value = e.d.nodigN), a.dispatchEvent(new Event("input", { bubbles: !0 })));
      }, 350)
    : e.d.nodig === !0 && toast("Opgelet: dit lid heeft nog dozen nodig.");
}
{
  const e = document.createElement("style");
  ((e.textContent =
    ".rd{display:flex;flex-direction:column;gap:6px;padding:8px 10px;border-radius:10px;background:var(--soft,#f2f2f3);font-size:13.5px}.rd-t{display:flex;align-items:center;gap:8px}.rd-t svg{width:16px;height:16px;flex:none;color:var(--muted)}.rd-nodig{color:#b45309}.rd-v{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--muted)}.rd-v input{width:16px;height:16px;margin:0}"),
    document.head.appendChild(e));
}
{
  const e = () => {
      const a = document.getElementById("body");
      if (!a) return;
      const n = [...a.querySelectorAll(":scope > .dv-card")];
      if (!(!n.length || n.every((s, i) => a.children[i] === s)))
        for (let s = n.length - 1; s >= 0; s--) a.insertBefore(n[s], a.firstChild);
    },
    t = document.getElementById("main") || document.body;
  new MutationObserver(e).observe(t, { childList: !0, subtree: !0 });
}
const RC_ST = {
    pending: ["warn", "Te controleren"],
    confirmed: ["ok", "Bevestigd"],
    adjusted: ["info", "Aangepast"],
    rejected: ["nok", "Afgewezen"],
  },
  RC_BRON = { personal_link: "Persoonlijke link", manual_member_selection: "Naam gekozen", admin: "Beheer" },
  rcMag = () =>
    canWrite && (ROL === "admin" || (typeof recht == "function" && (recht("kalenders") === "bewerken" || recht("ronde") === "bewerken"))),
  rcAlle = () =>
    [...(S.rondemeldingen || new Map()).values()].filter(
      (e) => Number(e.jaar) === JAAR && e.soort === "done" && e.controle && e.bron !== "migratie",
    ),
  rcPer = () => Number((jaarCfg(JAAR) || {}).perDoos) || 100,
  rcTeller = () => {
    let e = 0;
    for (const t of S.jaarleden.values()) Number(t.jaar) === JAAR && (e += (Number(t.kalUitgevoerd) || 0) - (Number(t.kalTerugRest) || 0));
    return Math.round(
      (e +
        rcAlle()
          .filter((t) => t.controle === "pending")
          .reduce((t, a) => t + (Number(a.effectief) || 0), 0)) *
        rcPer(),
    );
  },
  rcN = (e) => krNum(Math.round(Number(e) || 0));
function rcStraten(e) {
  return (e.straten || []).map((t) => rmNaam(t));
}
function rcLijst() {
  const e = UI.rcF || "pending",
    t = norm(UI.rcQ || "");
  let a = rcAlle().filter((n) => e === "alle" || n.controle === e);
  return (
    t &&
      (a = a.filter((n) =>
        norm([n.toon, n.naam, ...rcStraten(n), String(n.op || "").slice(0, 10), rmDT(n.op || "")].join(" ")).includes(t),
      )),
    a.sort((n, s) =>
      e === "pending"
        ? String(n.op).localeCompare(String(s.op))
        : String(s.gecontroleerd || s.op).localeCompare(String(n.gecontroleerd || n.op)),
    )
  );
}
function rcRes() {
  const e = new Map();
  for (const t of S.ronde.values()) {
    if (Number(t.jaar) !== JAAR || t.status !== "reserved" || !t.bron || Date.now() - (Date.parse(t.at || "") || 0) > 3 * 864e5) continue;
    const a = (t.lidId || t.by || "?") + "|" + String(t.at || "").slice(0, 10);
    e.has(a) || e.set(a, { k: a, lidId: t.lidId, by: t.by, at: t.at, rs: [] });
    const n = e.get(a);
    (n.rs.push(t), String(t.at) < String(n.at) && (n.at = t.at));
  }
  return [...e.values()].sort((t, a) => String(t.at).localeCompare(String(a.at)));
}
function rcResRij(e) {
  const t = e.rs.map((n) => rmNaam(n.straat)),
    a = rcMag();
  return `<div class="rc-i rc-ri"><span class="rc-wie"><b>${esc(e.by || "?")}</b><small>${esc(rmDT(e.at || ""))}</small></span>
   <span class="rc-s">${esc(t.slice(0, 4).join(", "))}${t.length > 4 ? ` <span class="muted">+${t.length - 4}</span>` : ""}</span>
   <span class="pill info">Reservatie</span>
   ${a ? `<span class="rc-ra"><button type="button" class="btn sm ghost danger" data-rcres="weg" data-k="${esc(e.k)}">Afwijzen</button><button type="button" class="btn sm primary" data-rcres="ok" data-k="${esc(e.k)}">Bevestigen</button></span>` : ""}</div>`;
}
async function rcResDoe(e, t) {
  const a = rcRes().find((i) => i.k === e);
  if (!a) return;
  const n = new Date().toISOString(),
    s = async () => {
      try {
        for (const i of a.rs) {
          const { id: o, ...r } = i;
          if (t) {
            const l = { ...r, gecontroleerd: n, gecontroleerdDoor: ME_NAME || "" };
            (S.ronde.set(o, { ...l, id: o }), await write("ronde", o, l));
          } else (S.ronde.delete(o), await write("ronde", o, null, { del: !0 }));
        }
        toast(
          t
            ? `Reservatie bevestigd (${a.rs.length} ${a.rs.length === 1 ? "straat" : "straten"}).`
            : `Reservatie afgewezen: ${a.rs.length === 1 ? "de straat is" : "de straten zijn"} terug vrij.`,
        );
      } catch (i) {
        toast("Mislukt: " + (i.message || i), !0);
      }
      ((dirty = !0), renderBody());
    };
  if (t) return s();
  confirmBox(
    `De reservatie van <b>${esc(a.by || "")}</b> afwijzen? ${a.rs.length === 1 ? "De straat komt" : "De " + a.rs.length + " straten komen"} terug vrij op de kaart.`,
    "Afwijzen",
    async () => {
      (closeModal(), await s());
    },
  );
}
function rcPanel() {
  const e = rcAlle(),
    t = [],
    a = (l) => e.filter((d) => d.controle === l).length + (l === "pending" ? t.length : 0),
    n = UI.rcF || "pending",
    s = rcLijst();
  if (!e.length && !t.length) return "";
  const i = norm(UI.rcQ || ""),
    o =
      n === "pending"
        ? t.filter((l) => !i || norm([l.by, ...l.rs.map((d) => rmNaam(d.straat)), rmDT(l.at || "")].join(" ")).includes(i))
        : [],
    r = [
      ["pending", "Te controleren"],
      ["confirmed", "Bevestigd"],
      ["adjusted", "Aangepast"],
      ["rejected", "Afgewezen"],
      ["alle", "Alle"],
    ];
  return `<div class="panel rc-p"><div class="toolbar filter-toolbar rc-h" role="search" aria-label="Bedelingen zoeken en filteren"><label class="search-field"><span class="sr-only">Zoek op lid, straat of datum</span>${ic("search")}<input type="search" id="rcQ" placeholder="Zoek op lid, straat of datum" value="${esc(UI.rcQ || "")}" autocomplete="off"></label>
     <div class="seg segmented-filter" role="group" aria-label="Status">${r.map(([l, d]) => `<button type="button" data-rcf="${l}" class="${n === l ? "on" : ""}" aria-pressed="${n === l}">${d}${l !== "alle" && a(l) ? ` <span class="rc-c">${a(l)}</span>` : ""}</button>`).join("")}</div></div>
    <div class="panel-b rc-l">${o.map(rcResRij).join("")}${s.map(rcRij).join("")}${!o.length && !s.length ? `<div class="empty">${n === "pending" ? "Er is niets meer te controleren." : "Geen meldingen."}</div>` : ""}</div></div>`;
}
{
  const e = VIEWS.kalcontrole;
  ((VIEWS.kalcontrole = function () {
    const t = e.apply(this, arguments),
      a = t.body;
    return (
      (t.body = function () {
        const n = String(a.apply(this, arguments)),
          s = rcPanel();
        if (!s) return n;
        const i = n.indexOf('<div class="panel');
        return i >= 0 ? n.slice(0, i) + s + n.slice(i) : n + s;
      }),
      t
    );
  }),
    Object.assign(VIEWS.kalcontrole, e));
}
function rcRij(e) {
  const [t, a] = RC_ST[e.controle] || ["neutral", e.controle],
    n = rcStraten(e),
    s = e.controle === "pending" && rcMag(),
    i = e.dozen && e.dozen.samen;
  return `<div class="rc-i" role="button" tabindex="0" data-rcid="${esc(e.id)}"><span class="rc-wie"><b>${esc(e.toon || e.naam || "?")}</b><small>${esc(rmDT(e.op || ""))}</small></span>
   <span class="rc-s">${esc(n.slice(0, 3).join(", "))}${n.length > 3 ? ` <span class="muted">+${n.length - 3}</span>` : ""}${i ? `<small class="muted rc-sm">samen met ${esc(i)}</small>` : ""}</span>
   <span class="rc-g"><b>${esc(rdFd(e.gemeld))}</b><small>gemeld</small></span>
   ${s ? `<button type="button" class="btn sm primary rc-snel" data-rcsnel="${esc(e.id)}" title="Meteen bevestigen zoals gemeld">Bevestigen</button>` : `<span class="pill ${t}">${a}</span>`}${e.opm ? `<span class="rc-o" title="${esc(e.opm)}">${esc(e.opm)}</span>` : ""}</div>`;
}
(document.addEventListener(
  "click",
  (e) => {
    const t = e.target.closest("[data-rcsnel]");
    if (!t) return;
    (e.preventDefault(), e.stopPropagation());
    const a = t.dataset.rcsnel;
    t.disabled = !0;
    const n = $("#modal");
    (n && (n.style.visibility = "hidden"),
      rcOpen(a),
      Promise.resolve(rcDoe("ok")).finally(() => {
        (n && (n.style.visibility = ""), $("#rcA") && closeModal());
      }));
  },
  !0,
),
  document.addEventListener("keydown", (e) => {
    (e.key === "Enter" || e.key === " ") &&
      e.target.matches &&
      e.target.matches("div.rc-i[data-rcid]") &&
      (e.preventDefault(), rcOpen(e.target.dataset.rcid));
  }));
{
  const e = document.createElement("style");
  ((e.textContent = "div.rc-i{cursor:pointer}.rc-i .rc-sm{display:block;font-size:12px}.rc-i .rc-snel{justify-self:end}"),
    document.head.appendChild(e));
}
function rcOpen(e) {
  const t = S.rondemeldingen.get(e);
  if (!t) return;
  const a = rcMag() && t.controle === "pending",
    n = rmInfo(t.straten || []),
    s = t.dozen || {},
    i = t.lidId && rdJl(t.lidId),
    o = [];
  (s.over === !0 ? o.push(`Nog <b>${rdFd(s.rest)}</b> over`) : s.over === !1 && o.push("<b>Alle dozen</b> bedeeld"),
    s.samen && o.push(`samen met <b>${esc(s.samen)}</b> (volgens het lid)`),
    s.nodig === !0
      ? o.push(`<b class="rd-nodig">heeft nog ${s.nodigN ? rdFd(s.nodigN) : "dozen"} nodig</b>`)
      : s.nodig === !1 && o.push("geen dozen meer nodig"));
  const r = (t.audit || [])
      .map(
        (c) =>
          `<li><span class="rc-at">${esc(rmDT(c.t || ""))}</span><span><b>${esc({ gemeld: "Gemeld door het lid", bevestigd: "Bevestigd", aangepast: "Aangepast", afgewezen: "Afgewezen" }[c.actie] || c.actie)}</b>${c.naam ? ` door ${esc(c.naam)}` : ""} · ${esc(rdFd(c.effNa))}${c.reden ? `<br><span class="muted">Reden: ${esc(c.reden)}</span>` : ""}${c.opm ? `<br><span class="muted">${esc(c.opm)}</span>` : ""}</span></li>`,
      )
      .join(""),
    l = `<div class="rc-m"><div class="rc-kop"><div><b>${esc(t.toon || t.naam || "?")}</b><div class="muted small">${esc(rmDT(t.op || ""))} · ${esc(RC_BRON[t.bron] || t.bron || "")}</div></div><span class="pill ${(RC_ST[t.controle] || [])[0] || "neutral"}">${(RC_ST[t.controle] || [])[1] || ""}</span></div>
    <ul class="rc-sl">${n.L.map((c) => `<li><span>${esc(c.naam)}</span><span class="muted">± ${rcN(c.adressen)} ${c.adressen === 1 ? "adres" : "adressen"}</span></li>`).join("")}</ul>
    <dl class="rc-dl"><div><dt>Gemeld als bedeeld</dt><dd>${esc(rdFd(t.gemeld))}</dd></div><div><dt>Dozen in handen (verdeling)</dt><dd>${i ? esc(rdFd(i.kalOpgehaald || 0)) : "–"}</dd></div>${t.bevestigd != null ? `<div><dt>Bevestigd</dt><dd>${esc(rdFd(t.bevestigd))}</dd></div>` : ""}</dl>
    ${o.length ? `<div class="rd"><div class="rd-t"><span>${o.join(" · ")}</span></div></div>` : ""}
    ${
      a
        ? `<label class="fld"><span>Bedeelde dozen</span><input type="number" id="rcA" min="0" step="0.25" inputmode="decimal" value="${esc(String(t.gemeld))}"></label>
     ${
       i
         ? `<label class="rc-sam"><input type="checkbox" id="rcSam"> Samen met een ander lid gedaan</label>
     <div class="rc-samb" id="rcSamB" hidden><label class="fld"><span>Ander lid</span><select id="rcSamL"><option value="">Kies een lid…</option>${rcPartners(
       i,
     )
       .map(([c, u]) => `<option value="${esc(c)}">${esc(u)}</option>`)
       .join("")}</select></label>
       <label class="fld"><span>Deel ander lid</span><input type="number" id="rcSamN" min="0.25" step="0.25" inputmode="decimal" value="${esc(String(Math.round(Number(t.gemeld) * 2) / 4 || 0.25))}"></label>
       <p class="small muted" id="rcSamT"></p></div>`
         : ""
     }
     <label class="fld"><span>Reden <small class="muted" id="rcRl">(verplicht bij aanpassen of afwijzen)</small></span><textarea id="rcR" rows="2" class="rc-ta" placeholder="Bv. nog een halve doos over"></textarea></label>
     <div class="rc-eff" id="rcEff" aria-live="polite"></div>${i ? "" : '<p class="small nok">Dit lid staat niet in de dozenverdeling: de dozen kunnen niet geboekt worden.</p>'}`
        : t.controle === "rejected"
          ? '<p class="muted small">Afgewezen: telt niet mee.</p>'
          : ""
    }
    ${r ? `<details class="rc-aud"><summary>Geschiedenis</summary><ol>${r}</ol></details>` : ""}</div>`,
    d = a
      ? '<button class="btn ghost danger" data-rc="wijs">Afwijzen</button><span class="grow"></span><button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" data-rc="ok">Bevestigen</button>'
      : '<span class="grow"></span><button class="btn" data-act="closeModal">Sluiten</button>';
  (modal("Melding controleren", l, d), (UI.rcOpen = e), rcEffect());
}
const rcPartners = (e) =>
  [...S.jaarleden.values()]
    .filter((t) => Number(t.jaar) === JAAR && t.id !== e.id)
    .map((t) => [t.id, kalNaam(t)])
    .sort((t, a) => t[1].localeCompare(a[1], "nl"));
function rcSamen() {
  const e = $("#rcSam");
  if (!e || !e.checked) return null;
  const t = ($("#rcSamL") || {}).value,
    a = rcKw(($("#rcSamN") || {}).value || "");
  return { id: t, n: a, j: t && S.jaarleden.get(t) };
}
async function rcNaDozen(e, t) {
  try {
    const a = e.dozen || {},
      n = e.toon || e.naam || "",
      s = [],
      i = S.jaarleden.get(kpJlId(e.lidId, n)),
      o = [...S.ronde.values()].some(
        (l) => l && Number(l.jaar) === JAAR && l.status === "reserved" && (e.lidId ? l.lidId === e.lidId : norm(l.by || "") === norm(n)),
      );
    i &&
      (Number(i.kalMeeTeGeven) || 0) > 0 &&
      a.nodig !== !0 &&
      (!o || a.nodig === !1) &&
      (await setJLid(i.id, { kalMeeTeGeven: 0 }), s.push("nog mee te geven vervallen"));
    const r = a.over === !0 ? (Number(t) === Number(e.gemeld) ? Number(a.rest) || 0 : Math.max(0, (Number(a.opBij) || 0) - Number(t))) : 0;
    if ((r > 0 && (await kpZet(e.lidId, n, "kalTerugTeBrengen", r), s.push(`${kalDoos(kpR(r))} terug te brengen`)), a.nodig === !0)) {
      const l = Number(a.nodigN) || 1;
      (await kpZet(e.lidId, n, "kalMeeTeGeven", l), s.push(`${kalDoos(kpR(l))} nog mee te geven`));
    }
    s.length && toast(`${n}: ${s.join(" en ")} (zie Verdeling).`);
  } catch (a) {
    toast("Dozen niet klaargezet: " + (a.message || a), !0);
  }
}
const rcKw = (e) => {
  const t = Number(String(e).replace(",", "."));
  return String(e).trim() !== "" && isFinite(t) && t >= 0 && Math.abs(t * 4 - Math.round(t * 4)) < 1e-9 ? t : null;
};
function rcEffect() {
  const e = UI.rcOpen,
    t = e && S.rondemeldingen.get(e),
    a = $("#rcEff"),
    n = $("#rcA");
  if (!t || !a || !n) return;
  const s = rcKw(n.value),
    i = s != null,
    o = rcPer(),
    r = rcTeller(),
    l = $("[data-rc=ok]"),
    d = i && s !== Number(t.gemeld);
  l && ((l.textContent = d ? "Aanpassen en bevestigen" : "Bevestigen"), (l.disabled = !i));
  const c = $("#rcSamB"),
    u = rcSamen();
  c && (c.hidden = !u);
  const p = $("#rcSamT");
  if (p && u) {
    const b = i ? s : 0,
      w = b - (u.n || 0);
    p.innerHTML = u.j
      ? u.n == null || u.n <= 0 || w < 0
        ? `<span class="nok">Geef een aantal tussen ¼ en ${esc(rdFd(b))}.</span>`
        : `${esc(t.toon || "")}: <b>${esc(rdFd(w))}</b> · ${esc(kalNaam(u.j))}: <b>${esc(rdFd(u.n))}</b> (dozen en punten)`
      : "Kies het andere lid.";
  }
  const g = $("#rcRl");
  g && (g.textContent = d ? "(verplicht)" : "(verplicht bij aanpassen of afwijzen)");
  const m = Math.round(r + (s - (Number(t.effectief) || 0)) * o);
  a.innerHTML = i
    ? `<span>Effect op de teller</span><b>${rcN(r)} → ${rcN(m)} bedeeld</b><small>${m === r ? "geen verschil" : (m > r ? "+" : "") + rcN(m - r)}</small>`
    : '<span class="nok">Geef een aantal dozen (per kwart doos, bv. 2,5).</span>';
}
async function rcDoe(e) {
  const t = UI.rcOpen,
    a = t && S.rondemeldingen.get(t);
  if (!a) return;
  const n = rcKw(($("#rcA") || {}).value || ""),
    s = (($("#rcR") || {}).value || "").trim();
  if (e === "ok" && n == null) return;
  if ((e === "ok" && n !== Number(a.gemeld) && (e = "pas"), (e === "pas" || e === "wijs") && !s)) {
    toast(e === "wijs" ? "Geef een reden voor de afwijzing." : "Geef een reden voor de aanpassing.", !0);
    const c = $("#rcR");
    c && c.focus();
    return;
  }
  const i = a.lidId && rdJl(a.lidId),
    o = e !== "wijs" ? rcSamen() : null,
    r = e === "pas" ? n : Number(a.gemeld);
  if (o && (!o.j || o.n == null || o.n <= 0 || o.n > r)) {
    toast(o.j ? "Kijk het aantal dozen voor het andere lid na." : "Kies het andere lid.", !0);
    return;
  }
  const l = o ? `Samen met ${kalNaam(o.j)}: ${rdFd(o.n)} voor ${kalNaam(o.j)}, ${rdFd(r - o.n)} voor ${a.toon || ""}` : null,
    d = async () => {
      for (const c of document.querySelectorAll("#modal [data-rc]")) c.disabled = !0;
      try {
        const { data: c, error: u } = await SB.rpc("ronde_controle", {
          p_id: t,
          p_actie: e === "ok" ? "bevestig" : e,
          p_aantal: e === "pas" ? n : null,
          p_reden: s || null,
          p_opm: l,
        });
        if (u) throw u;
        const p = c && c.melding;
        if ((p && S.rondemeldingen.set(t, { ...p, id: t }), e === "wijs"))
          for (const g of a.vorig || []) {
            const m = JAAR + "_" + g.straat,
              b = S.ronde.get(m);
            b && b.viaMelding === t && (g.data ? S.ronde.set(m, { ...g.data, id: m }) : S.ronde.delete(m));
          }
        if ((closeModal(), e !== "wijs" && !(c && c.al))) {
          const g = r - (o ? o.n : 0);
          if (o && i) {
            const m = { reden: `samen bedeeld (${a.toon || ""} en ${kalNaam(o.j)})` };
            (kalBeweeg(i.id, "mee", -o.n, m), kalBeweeg(o.j.id, "mee", o.n, m), kalBeweeg(o.j.id, "klaar", o.n, m));
          }
          (i && g > 0 && (await rdToepassen({ d: a.dozen || {}, jl: i, A: g }, !0)), await rcNaDozen(a, r));
        }
        (toast(
          c && c.al
            ? "Er veranderde niets."
            : e === "wijs"
              ? "Melding afgewezen."
              : e === "pas"
                ? "Aangepast en in de verdeling geboekt."
                : "Bevestigd en in de verdeling geboekt.",
        ),
          (dirty = !0),
          renderBody());
      } catch (c) {
        for (const u of document.querySelectorAll("#modal [data-rc]")) u.disabled = !1;
        toast(String(c.message || c).replace(/^.*?: /, ""), !0);
      }
    };
  if (e === "wijs") {
    confirmBox(
      `De melding van <b>${esc(a.toon || "")}</b> afwijzen? De ${esc(rdFd(a.effectief))} tellen niet meer mee en de straten komen terug zoals ze vóór de melding waren.`,
      "Afwijzen",
      async () => {
        (closeModal(), await d());
      },
    );
    return;
  }
  await d();
}
(document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-rcid]");
  if (t) {
    rcOpen(t.dataset.rcid);
    return;
  }
  const a = e.target.closest("[data-rcf]");
  if (a) {
    UI.rcF = a.dataset.rcf;
    try {
      saveUI();
    } catch {}
    renderBody();
    return;
  }
  const n = e.target.closest("[data-rc]");
  n && (n.dataset.rc === "ok" || n.dataset.rc === "wijs") && rcDoe(n.dataset.rc);
}),
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-rcres]");
    t && rcResDoe(t.dataset.k, t.dataset.rcres === "ok");
  }),
  document.addEventListener("change", (e) => {
    (e.target.id === "rcSam" || e.target.id === "rcSamL") && rcEffect();
  }),
  document.addEventListener("input", (e) => {
    ((e.target.id === "rcA" || e.target.id === "rcSamN") && rcEffect(),
      e.target.id === "rcQ" &&
        ((UI.rcQ = e.target.value),
        clearTimeout(rcOpen.t),
        (rcOpen.t = setTimeout(() => {
          const t = e.target.selectionStart;
          renderBody();
          const a = $("#rcQ");
          if (a) {
            a.focus();
            try {
              a.setSelectionRange(t, t);
            } catch {}
          }
        }, 250))));
  }));
function rcMelding() {
  if (!rcMag()) return "";
  const e = rcAlle()
      .filter((n) => n.controle === "pending")
      .sort((n, s) => String(n.op).localeCompare(String(s.op))),
    t = rcRes().reverse(),
    a = [
      ...e.map((n) => ({
        t: String(n.op || ""),
        h: `<a class="nm-i" href="#kalcontrole"><b>${esc(n.toon || n.naam || "")}</b><span>Bedeeld · te controleren · ${(n.straten || []).length} ${(n.straten || []).length === 1 ? "straat" : "straten"} · ${esc(rdFd(n.gemeld))}</span></a>`,
      })),
      ...t.map((n) => ({
        t: String(n.at || ""),
        h: `<a class="nm-i" href="#ronde"><b>${esc(n.by || "")}</b><span>Reservatie · ${n.rs.length} ${n.rs.length === 1 ? "straat" : "straten"} · ${esc(rmDT(n.at || ""))}</span></a>`,
      })),
    ].sort((n, s) => s.t.localeCompare(n.t));
  return a.length
    ? `<div class="nmeld dm-v" role="status"><span class="nm-ic">${ic("kaart")}</span><div class="nm-body"><b>Nieuwe kalenderrondes</b>
   <div class="nm-l">${a
     .slice(0, 8)
     .map((n) => n.h)
     .join("")}</div></div></div>`
    : "";
}
viewHook("dashboard", { voor: () => rcMelding() });
{
  const e = document.createElement("style");
  ((e.textContent = `.rc-t .val small{font-size:15px;color:var(--muted);font-weight:500}.rc-bar{height:6px;border-radius:99px;background:var(--line);margin-top:8px;overflow:hidden}.rc-bar i{display:block;height:100%;background:var(--good,#16a34a);border-radius:99px}
.rc-h{flex-wrap:wrap;gap:10px}.rc-seg{flex-wrap:wrap}.rc-c{display:inline-flex;margin-left:4px;min-width:18px;height:18px;padding:0 5px;box-sizing:border-box;border-radius:99px;background:rgba(127,127,127,.16);color:inherit;font-size:11.5px;align-items:center;justify-content:center;font-variant-numeric:tabular-nums}
.rc-p .rc-h{padding:12px 16px;border-bottom:1px solid var(--line)}.rc-p .rc-l{padding:12px 16px}.rc-sam{display:flex;align-items:center;gap:10px;font-size:14px;font-weight:500;cursor:pointer;min-height:40px}.rc-sam input{width:20px;height:20px}.rc-samb{display:grid;grid-template-columns:1fr 140px;gap:10px;padding:12px;border-radius:10px;background:var(--soft,#f2f2f3)}.rc-samb p{grid-column:1/-1;margin:0}@media(max-width:520px){.rc-samb{grid-template-columns:1fr}}#modal textarea.rc-ta{min-height:64px!important;height:64px;resize:vertical}
.rc-l{display:flex;flex-direction:column;gap:8px}.rc-i{display:grid;grid-template-columns:minmax(160px,1.1fr) minmax(0,2fr) 90px auto;gap:12px;align-items:center;width:100%;text-align:left;border:1px solid var(--line);border-radius:12px;padding:10px 12px;background:var(--surface,#fff);color:inherit;font:inherit;cursor:pointer}
.rc-i:hover{border-color:var(--ink,#111)}.rc-wie{display:flex;flex-direction:column;min-width:0}.rc-wie small,.rc-g small{color:var(--muted);font-size:12px}.rc-s{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13.5px}
.rc-g{display:flex;flex-direction:column;align-items:flex-end;font-variant-numeric:tabular-nums}.rc-o{grid-column:1/-1;font-size:12.5px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rc-ri{cursor:default;grid-template-columns:minmax(160px,1.1fr) minmax(0,2fr) auto auto}.rc-ri:hover{border-color:var(--line)}.rc-ra{display:flex;gap:8px}@media(max-width:760px){.rc-ri{grid-template-columns:minmax(0,1fr) auto}.rc-ri .rc-ra{grid-column:1/-1;justify-content:flex-end}}
.rc-f{display:flex;align-items:center;gap:10px;padding:10px 16px;border-top:1px solid var(--line)}
.rc-m{display:flex;flex-direction:column;gap:12px}.rc-kop{display:flex;justify-content:space-between;gap:10px;align-items:flex-start}.rc-sl{list-style:none;margin:0;padding:0;border:1px solid var(--line);border-radius:10px}.rc-sl li{display:flex;justify-content:space-between;gap:10px;padding:8px 12px;font-size:13.5px}.rc-sl li+li{border-top:1px solid var(--line)}
.rc-dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin:0}.rc-dl div{background:var(--soft,#f2f2f3);border-radius:10px;padding:8px 10px}.rc-dl dt{font-size:12px;color:var(--muted)}.rc-dl dd{margin:2px 0 0;font-size:18px;font-weight:600;font-variant-numeric:tabular-nums}
.rc-m .fld{display:flex;flex-direction:column;gap:4px}.rc-m .fld>span{font-size:13px;font-weight:500}
.rc-eff{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;padding:10px 12px;border-radius:10px;border:1px dashed var(--line)}.rc-eff span{font-size:13px;color:var(--muted)}.rc-eff b{font-size:16px;font-variant-numeric:tabular-nums}.rc-eff small{color:var(--muted)}
.rc-aud summary{cursor:pointer;font-size:13px;font-weight:500}.rc-aud ol{list-style:none;margin:8px 0 0;padding:0;display:flex;flex-direction:column;gap:8px;font-size:13px}.rc-aud li{display:grid;grid-template-columns:120px 1fr;gap:8px}.rc-at{color:var(--muted);font-variant-numeric:tabular-nums}
@media(max-width:760px){.rc-i{grid-template-columns:minmax(0,1fr) auto auto;gap:4px 10px}.rc-s{grid-column:1/-1;grid-row:2;white-space:normal}.rc-i .pill{grid-column:3;grid-row:1}.rc-aud li{grid-template-columns:1fr}}`),
    document.head.appendChild(e));
}
{
  const e = rcOpen;
  rcOpen = function (t) {
    const a = e.apply(this, arguments);
    try {
      const n = S.rondemeldingen.get(t),
        s = (n && n.dozen) || {};
      if (!s.samenId || n.controle !== "pending") return a;
      const i = $("#rcSam"),
        o = $("#rcSamL"),
        r = $("#rcSamN");
      if (!i || !o) return a;
      const l = kpJlId(s.samenId, s.samen);
      if (!o.querySelector(`option[value="${CSS.escape(l)}"]`)) {
        const d = S.jaarleden.get(l);
        if (!d) return a;
        o.insertAdjacentHTML("beforeend", `<option value="${esc(l)}">${esc(kalNaam(d))}</option>`);
      }
      ((i.checked = !0), (o.value = l), r && (r.value = String(Math.round(Number(n.gemeld) * 2) / 4 || 0.25)), rcEffect());
    } catch {}
    return a;
  };
}
{
  const e = document.createElement("style");
  ((e.textContent = `.rc-m .rc-sam{min-height:32px;font-size:14px}.rc-m .rc-sam input{width:16px;height:16px;accent-color:var(--ink)}
.rc-m .rc-samb{grid-template-columns:1fr 120px;gap:8px;padding:0;background:none;margin-top:-6px}.rc-m .rc-samb .fld{gap:4px;margin:0}.rc-m .rc-samb .fld>span{font-size:12px;color:var(--muted)}
.rc-m .rc-samb select,.rc-m .rc-samb input{min-height:38px;height:38px;padding:0 10px;font-size:14px}.rc-m .rc-samb p{font-size:12.5px}
@media(max-width:520px){.rc-m .rc-samb{grid-template-columns:1fr 96px}}`),
    document.head.appendChild(e));
}
{
  const e = kalTabs;
  kalTabs = function (t) {
    let a = e.apply(this, arguments);
    try {
      const n = rcMag() ? rcAlle().filter((s) => s.controle === "pending").length : 0;
      n &&
        (a = a.replace(
          /(<a href="#kalcontrole"[^>]*>)([^<]*)(<\/a>)/,
          `$1$2<span class="cnt" aria-label="${n} te controleren">${n}</span>$3`,
        ));
    } catch {}
    return a;
  };
}
{
  const e = document.createElement("style");
  ((e.textContent = "nav.tabs a .cnt{margin-left:6px;vertical-align:1px}"), document.head.appendChild(e));
}
const SZ = { el: null, box: null, L: [], i: -1 };
function szOpties(e) {
  const t = e.dataset.szList || e.getAttribute("list"),
    a = t && document.getElementById(t);
  if (!a) return [];
  const n = new Set();
  if (S.leden)
    for (const i of S.leden.values())
      (n.add(((i.voornaam || "") + " " + (i.naam || "")).trim()), n.add(((i.naam || "") + " " + (i.voornaam || "")).trim()));
  const s = new Map();
  for (const i of [...a.options].map((o) => o.value).filter(Boolean)) {
    const o = norm(i),
      r = s.get(o);
    (!r || (!n.has(r) && n.has(i))) && s.set(o, i);
  }
  return [...s.values()];
}
function szZoek(e) {
  const t = szOpties(e),
    a = norm(e.value);
  if (a.length < 3) return [];
  const n = (s) => {
    const i = norm(s);
    return i === a
      ? -1
      : i.startsWith(a)
        ? 0
        : i.split(/[\s(·\-/]+/).some((r) => r.startsWith(a))
          ? 1
          : a
                .split(" ")
                .filter(Boolean)
                .every((r) => i.includes(r))
            ? 2
            : 9;
  };
  return t
    .map((s) => ({ v: s, s: n(s) }))
    .filter((s) => s.s < 9 && s.s >= 0)
    .sort((s, i) => s.s - i.s || s.v.localeCompare(i.v, "nl"))
    .slice(0, 8)
    .map((s) => s.v);
}
function szDicht() {
  (SZ.box && (SZ.box.remove(), (SZ.box = null)), (SZ.L = []), (SZ.i = -1));
}
function szToon(e) {
  const t = szZoek(e);
  if (((SZ.el = e), (SZ.L = t), (SZ.i = -1), !t.length)) {
    szDicht();
    return;
  }
  SZ.box ||
    ((SZ.box = document.createElement("div")),
    (SZ.box.className = "sz-box"),
    SZ.box.setAttribute("role", "listbox"),
    document.body.appendChild(SZ.box));
  const a = e.getBoundingClientRect();
  (Object.assign(SZ.box.style, { left: a.left + scrollX + "px", top: a.bottom + scrollY + 4 + "px", width: a.width + "px" }),
    (SZ.box.innerHTML = t
      .map(
        (n, s) =>
          `<button type="button" class="sz-o" role="option" data-szi="${s}">${esc(n)}${szBestuur(n) ? '<span class="sz-st" title="Bestuurslid" aria-label="bestuurslid">★</span>' : ""}</button>`,
      )
      .join("")));
}
function szBestuur(e) {
  if (!S.leden) return !1;
  const t = norm(e);
  if (!SZ.bst || SZ.bstN !== S.leden.size) {
    ((SZ.bstN = S.leden.size), (SZ.bst = []));
    for (const a of S.leden.values())
      a.bestuur &&
        !a.geenLid &&
        SZ.bst.push(norm((a.voornaam || "") + " " + (a.naam || "")).trim(), norm((a.naam || "") + " " + (a.voornaam || "")).trim());
  }
  return SZ.bst.some((a) => a && (t === a || t.startsWith(a + " ") || t.startsWith(a + "(")));
}
function szKies(e) {
  const t = SZ.el,
    a = SZ.L[e];
  !t ||
    a == null ||
    ((t.value = a), szDicht(), t.dispatchEvent(new Event("input", { bubbles: !0 })), t.dispatchEvent(new Event("change", { bubbles: !0 })));
}
function szMarkeer() {
  SZ.box && [...SZ.box.children].forEach((e, t) => e.classList.toggle("on", t === SZ.i));
}
(document.addEventListener("focusin", (e) => {
  const t = e.target;
  t &&
    t.tagName === "INPUT" &&
    t.hasAttribute("list") &&
    ((t.dataset.szList = t.getAttribute("list")), t.removeAttribute("list"), t.setAttribute("autocomplete", "off"));
}),
  document.addEventListener("input", (e) => {
    const t = e.target;
    t && t.dataset && t.dataset.szList && e.isTrusted && szToon(t);
  }),
  document.addEventListener(
    "keydown",
    (e) => {
      !SZ.box ||
        e.target !== SZ.el ||
        (e.key === "ArrowDown"
          ? (e.preventDefault(), (SZ.i = Math.min(SZ.L.length - 1, SZ.i + 1)), szMarkeer())
          : e.key === "ArrowUp"
            ? (e.preventDefault(), (SZ.i = Math.max(0, SZ.i - 1)), szMarkeer())
            : e.key === "Enter" && SZ.i >= 0
              ? (e.preventDefault(), e.stopPropagation(), szKies(SZ.i))
              : e.key === "Escape" && (e.preventDefault(), e.stopPropagation(), szDicht()));
    },
    !0,
  ),
  document.addEventListener(
    "mousedown",
    (e) => {
      const t = e.target.closest && e.target.closest("[data-szi]");
      if (t) {
        (e.preventDefault(), szKies(+t.dataset.szi));
        return;
      }
      SZ.box && e.target !== SZ.el && szDicht();
    },
    !0,
  ),
  document.addEventListener("focusout", (e) => {
    e.target === SZ.el &&
      setTimeout(() => {
        document.activeElement !== SZ.el && szDicht();
      }, 120);
  }),
  addEventListener(
    "scroll",
    () => {
      SZ.box && SZ.el && szToon(SZ.el);
    },
    !0,
  ));
const AUTO_SOORT = { banket: "Banket", kinderfeest: "Kinderfeest", familiedag: "Familiedag" },
  autoId = (e) => "auto-" + e + "-" + JAAR,
  autoCfg = (e) => (e === "banket" ? bkCfg() : e === "kinderfeest" ? kfCfg() : fdCfg()),
  autoDoc = (e) => S.activiteiten && S.activiteiten.get(autoId(e));
function autoVelden(e) {
  const t = autoCfg(e);
  return {
    titel: e === "familiedag" ? t.titel || "Familiedag " + JAAR : AUTO_SOORT[e],
    datum: t.datum || "",
    uur: (e === "kinderfeest" ? t.tijd : t.uur) || "",
    locatie: t.locatie || "",
  };
}
function autoVinkjes(e) {
  const t = autoDoc(e),
    a = !!(t && (t.metShiften === !0 || (t.metShiften === void 0 && (t.shiften || []).length))),
    n = e === "kinderfeest" ? !(t && t.metKassa === !1) : !!(t && t.metKassa === !0),
    s = canWrite ? "" : " disabled";
  return `<label class="sp-nat full" for="avS"><input type="checkbox" id="avS"${a ? " checked" : ""}${s}><span><b>Gebruiken in shiften</b></span></label><label class="sp-nat full" for="avK"><input type="checkbox" id="avK"${n ? " checked" : ""}${s}><span><b>Kassa gebruiken</b></span></label>`;
}
async function autoBewaar(e, t, a) {
  const n = autoDoc(e);
  if (!n && !t && !(a && e !== "kinderfeest")) return;
  const s = autoVelden(e),
    i = { ...(n ? stripId(n) : {}), ...s, bron: e, inMail: !1, metShiften: t, metKassa: a };
  (S.activiteiten.set(autoId(e), { ...i, id: autoId(e) }), await write("activiteiten", autoId(e), i));
}
let autoSyncBezig = !1;
async function autoSync() {
  if (!(!canWrite || autoSyncBezig || !S.activiteiten)) {
    autoSyncBezig = !0;
    try {
      for (const e of Object.keys(AUTO_SOORT)) {
        const t = autoDoc(e);
        if (!t) continue;
        const a = autoVelden(e);
        if (Object.keys(a).some((n) => (t[n] || "") !== a[n])) {
          const n = { ...stripId(t), ...a };
          (S.activiteiten.set(t.id, { ...n, id: t.id }), await write("activiteiten", t.id, n));
        }
      }
    } catch {
    } finally {
      autoSyncBezig = !1;
    }
  }
}
function autoMetVinkjes(e, t, a, n) {
  return function () {
    const s = e.apply(this, arguments);
    try {
      const i = $(a);
      if (i && !$("#avS")) {
        const r = i.querySelector(".err"),
          l = autoVinkjes(t);
        r ? r.insertAdjacentHTML("beforebegin", l) : i.insertAdjacentHTML("beforeend", l);
      }
      const o = $(n);
      if (o && canWrite) {
        const r = o.onclick;
        o.onclick = async function (l) {
          const d = $("#avS") && $("#avS").checked,
            c = $("#avK") && $("#avK").checked,
            u = r ? await r.call(this, l) : void 0;
          if ($("#avS")) return u;
          try {
            (await autoBewaar(t, !!d, !!c), await autoSync());
          } catch {
            toast("Shiften/kassa bewaren lukte niet.", !0);
          }
          return u;
        };
      }
    } catch {}
    return s;
  };
}
{
  const e = agAutoForm;
  agAutoForm = function (t) {
    const a = t === "bk" ? "banket" : "kinderfeest";
    return a === "banket" ? e.apply(this, arguments) : autoMetVinkjes(e, a, "#fAa", "#aaOk").apply(this, arguments);
  };
}
((kfInst = autoMetVinkjes(kfInst, "kinderfeest", "#fKfI", "#kiOk")), (fdInst = autoMetVinkjes(fdInst, "familiedag", "#fFd", "#fdOk")));
for (const e of ["shiften", "kassa"]) {
  const t = VIEWS[e];
  if (!t) continue;
  const a = function () {
    return (setTimeout(autoSync, 300), t.apply(this, arguments));
  };
  (Object.assign(a, t), (VIEWS[e] = a));
}
const KFCD = { open: !1, f: "alle", s: "naam", d: 1 };
function kfcBudget(e) {
  const t = Number(String(e || "").slice(0, 4)),
    a = kfkGroepen(kfMailCfg().groepen).find((i) => t >= i.van && t <= i.tot);
  if (!a) return { bedrag: null, vbha: !1 };
  const n = a.vbha || a.bedrag == null,
    s = Number(kfCfg().cadeauVbha);
  return { bedrag: n ? (kfCfg().cadeauVbha != null && kfCfg().cadeauVbha !== "" && Number.isFinite(s) ? s : null) : a.bedrag, vbha: n };
}
const kfcVoorbij = () => todayISO() > kfMailCfg().tot;
function kfcKids() {
  const e = kfCfg(),
    t = [];
  for (const a of kfLijst())
    (a.kinderen || []).forEach((n, s) => {
      const i = kfLeeftijd(n.geb, e.datum);
      if (i != null && i > e.leeftijd) return;
      const o = kfcBudget(n.geb, n),
        r = o.vbha
          ? "vbha"
          : n.cadeau && n.cadeau.bon
            ? "bon"
            : n.cadeau && (n.cadeau.items || []).length
              ? "gekozen"
              : kfcVoorbij()
                ? "geenkeuze"
                : "open";
      t.push({ r: a, k: n, i: s, a: i, B: o, st: r, besteld: !!(n.besteld && n.besteld.op) });
    });
  return t;
}
function kfcStats(e) {
  const t = { gekozen: 0, bon: 0, geenkeuze: 0, open: 0, vbha: 0, bonBedrag: 0, winkels: {} };
  for (const a of e)
    if ((t[a.st]++, (a.st === "bon" || a.st === "geenkeuze") && (t.bonBedrag += a.B.bedrag || 0), a.st === "gekozen"))
      for (const n of a.k.cadeau.items) {
        const s = t.winkels[n.winkel] || (t.winkels[n.winkel] = { n: 0, b: 0 });
        (s.n++, (s.b += Number(n.prijs) || 0));
      }
  return t;
}
const kfcStLbl = {
  gekozen: ["ok", "Gekozen"],
  bon: ["info", "Bon bol.com"],
  geenkeuze: ["warn", "Bon bol.com (geen keuze)"],
  open: ["neutral", "Nog niet gekozen"],
  vbha: ["neutral", "Vriendenkring voorziet cadeau"],
};
function kfcAlt(e) {
  const t = e.alt;
  if (!t || t.geen || !(Number(t.prijs) > 0)) return "";
  const a = (o, r) => Math.round(Number(r) * (1 - kfcPct(kfcWinkel(o)) / 100) * 100) / 100,
    n = a(e.winkel, e.prijs),
    s = a(t.winkel, t.prijs);
  if (!(s < n - 0.004)) return "";
  const i = kfcPct(kfcWinkel(t.winkel));
  return `<div class="small" style="color:var(--good,#18794A)">Goedkoper bij ${esc(t.winkel)}: <a href="${esc(t.url)}" target="_blank" rel="noopener"><b>${eur(t.prijs)}</b></a>${i > 0 ? ` (met Pluspas ${eur(s)})` : ""} · − ${eur(n - s)}</div>`;
}
function kfcPot(e) {
  const t = (e.kinderen || []).map((d) => ({ k: d, B: kfcBudget(d.geb, d) })).filter((d) => d.B.bedrag != null && !d.B.vbha),
    a = t.filter((d) => d.k.cadeau && (d.k.cadeau.bon || (d.k.cadeau.items || []).length)),
    n = t.reduce((d, c) => d + c.B.bedrag, 0),
    s = a.reduce((d, c) => d + c.B.bedrag, 0),
    i = a.reduce((d, c) => d + (c.k.cadeau.bon ? c.B.bedrag : Number(c.k.cadeau.keuzeTotaal ?? c.k.cadeau.totaal) || 0), 0),
    o = Math.max(0, Math.round((i - s) * 100) / 100),
    r = Number(e.bijbetaald) || 0,
    l = t.length && a.length === t.length;
  return { pot: n, best: i, extra: o, bet: r, alles: l, open: l ? Math.max(0, Math.round((o - r) * 100) / 100) : 0 };
}
function kfcPaneel() {
  if (!kfMailCfg().cadeau || !kfMailCfg().keuze) return "";
  const e = kfcKids();
  if (!e.length) return "";
  const t = kfcStats(e),
    a = kfMailCfg(),
    n = canWrite,
    s = (f) =>
      KFCD.f === "alle" ||
      (KFCD.f === "bon"
        ? f.st === "bon" || f.st === "geenkeuze" || f.st === "vbha"
        : KFCD.f === "bij"
          ? kfcPot(f.r).extra > 0
          : KFCD.f === "gekozen"
            ? f.st !== "open"
            : f.st === KFCD.f),
    i = new Map();
  for (const f of e) (i.has(f.r.id) || i.set(f.r.id, { r: f.r, K: [] }), i.get(f.r.id).K.push(f));
  const o = [...i.values()]
      .filter((f) => f.K.some(s))
      .sort((f, k) => KFCD.d * String(f.r.lid || "").localeCompare(String(k.r.lid || ""), "nl")),
    r = (f) =>
      f.st === "gekozen" ? Number(f.k.cadeau.totaal) || 0 : f.st === "bon" || f.st === "geenkeuze" ? Number(f.B.bedrag) || 0 : -1,
    l = (f) => (f.st === "open" || f.st === "vbha" ? 2 : f.besteld ? 1 : 0),
    d =
      KFCD.s === "naam"
        ? null
        : e
            .filter(s)
            .sort(
              (f, k) =>
                (KFCD.s === "bedrag" ? r(f) - r(k) : l(f) - l(k)) * KFCD.d || String(f.k.naam).localeCompare(String(k.k.naam), "nl"),
            ),
    c = (f, k, y) =>
      `<div class="${y || ""}"><button type="button" class="kc-so${KFCD.s === f ? " on" : ""}" data-kfc="sort" data-v="${f}">${k}${KFCD.s === f ? (KFCD.d > 0 ? " ▲" : " ▼") : ""}</button></div>`,
    u = [...i.values()].map((f) => kfcPot(f.r)),
    p = u.filter((f) => f.extra > 0 && f.bet < f.extra - 0.004),
    g = u.filter((f) => f.extra > 0 && f.bet >= f.extra - 0.004),
    m = e.filter((f) => f.st === "gekozen").reduce((f, k) => f + (Number(k.k.cadeau.totaal) || 0), 0),
    b = (f, k, y) =>
      `<button type="button" class="${KFCD.f === f ? "on" : ""}" data-kfc="f" data-v="${f}">${k}${y != null ? ` <span class="muted">${y}</span>` : ""}</button>`,
    w = (f) => (f.foto ? `<img src="${esc(f.foto)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : '<span class="kc-ph"></span>'),
    x = (f, k, y) => {
      const j =
          f.auto === !1
            ? '<span class="pill warn">niet gecontroleerd</span>'
            : f.beschikbaar === !1
              ? '<span class="pill nok">niet op voorraad</span>' +
                (f.voorraadMail ? ' <span class="pill neutral">ouder verwittigd</span>' : "")
              : f.controleMislukt
                ? '<span class="pill warn">controle mislukt</span>'
                : "",
        M = f.gewisseld
          ? ` <span class="pill info" title="Niet op voorraad bij ${esc(f.gewisseld.van)}">overgezet van ${esc(f.gewisseld.van)}</span>`
          : "",
        z = f.vorigePrijs != null && f.vorigePrijs !== f.prijs ? ` <span class="muted small">(was ${eur(f.vorigePrijs)})</span>` : "",
        A = (() => {
          const N = String(f.naam || f.url || "").split(/\s+[-–|]\s+/);
          let B = N.slice(0, 3).join(" · ");
          return (N.length > 3 && (B += "…"), B);
        })();
      return `<div class="kc-p">${w(f)}<div class="kc-pm"><div class="kc-pl"><a href="${esc(f.url)}" target="_blank" rel="noopener" title="${esc(f.naam || "")}">${esc(A)}</a><span class="kc-w">${esc(kfcWinkel(f.winkel))}</span>${j}${M}</div>${kfcAlt(f)}</div><b class="kc-pr">${eur(f.prijs)}${z}</b></div>`;
    },
    h = (f) => {
      const [k, y] = kfcStLbl[f.st],
        j = f.B.bedrag,
        M = f.k.cadeau || {};
      let z = "",
        A = "";
      if (f.st === "gekozen") {
        const N = Number(M.totaal) || 0,
          B = j ? Math.min(100, Math.round((N / j) * 100)) : 0;
        ((z = M.items.map((I, T) => x(I, f, T)).join("")),
          (A = `<b>${eur(N)}</b><div class="kc-bar"><span style="width:${B}%"${N > j + 0.004 ? ' class="te"' : ""}></span></div>`));
      } else
        f.st === "bon" || f.st === "geenkeuze"
          ? ((z = `<span class="pill ${k}">${y}</span>`), (A = `<b>${eur(j)}</b>`))
          : ((z = `<span class="pill ${k}">${y}</span>`), f.st === "vbha" && j != null && (A = `<b>${eur(j)}</b>`));
      const E =
        f.st === "open"
          ? ""
          : `<input type="checkbox" data-kfc="besteld" data-id="${esc(f.r.id)}" data-i="${f.i}"${f.besteld ? " checked" : ""}${n ? "" : " disabled"} aria-label="Besteld" title="${f.besteld ? "Besteld op " + fmtDate(String(f.k.besteld.op).slice(0, 10)) + (f.k.besteld.door ? " door " + esc(f.k.besteld.door) : "") : "Besteld"}">`;
      return `<div class="kc-r${f.st === "vbha" ? " vb" : ""}"><div class="kc-n">${n && f.st !== "vbha" && !f.besteld && (f.st === "gekozen" || f.st === "bon" || kfcBeheerMag()) ? `<button type="button" class="kc-kn" data-kfc="kind" data-id="${esc(f.r.id)}" data-i="${f.i}" title="${kfcBeheerMag() ? "Cadeau invullen of beheren" : "Keuze beheren"}">${esc(f.k.naam)}</button>` : `<b>${esc(f.k.naam)}</b>`}<span class="muted small">${f.a == null ? "" : f.a + " j"}</span>${d ? `<span class="muted small kc-lid">${esc(f.r.lid || "")}</span>` : ""}</div><div class="kc-b">${j != null ? eur(j) : ""}</div><div class="kc-c">${z}</div><div class="kc-t">${A}</div><div class="kc-v">${E}</div></div>`;
    },
    v = (f) => {
      const k = f.K.filter(s),
        y = f.K.filter((E) => E.st !== "vbha"),
        j = y.filter((E) => E.st !== "open").length,
        M = kfcPot(f.r),
        z = y.length > 1 && M.pot ? `<span class="muted small">samen ${eur(M.best)} van ${eur(M.pot)}</span>` : "",
        A =
          M.extra > 0
            ? `<span class="pill ${M.bet >= M.extra - 0.004 ? "ok" : "warn"}">${M.bet >= M.extra - 0.004 ? "+ " + eur(M.extra) + " bijbetaald" : M.alles ? eur(M.open) + " bijbetaling open" : eur(M.extra) + " boven budget"}</span>`
            : "";
      return `<div class="kc-gr"><div class="kc-gh"><div class="kc-gt"><button type="button" class="kc-gn" data-act="kfToon" data-id="${esc(f.r.id)}" title="Inschrijving openen">${esc(f.r.lid || "")}</button>${typeof nwIsNieuw == "function" && nwIsNieuw(f.r) ? ' <span class="nw-tag" title="Vandaag ingeschreven">Nieuw</span>' : ""}</div>${A}</div>${k.map(h).join("")}</div>`;
    };
  return `<div class="panel kcd"><div class="panel-h"><h2>Cadeaus</h2>${kfcVoorbij() ? '<span class="pill neutral">afgesloten</span>' : ""}<span class="grow"></span>
    ${n ? `${e.some((f) => f.st === "open" && !f.r.cadeauMeld && String((f.r.bevestiging && f.r.bevestiging.op) || f.r.aangemeld || "") < String(kfMailCfg().keuzeSinds || "9999")) ? `<button type="button" class="btn" data-kfc="meld" title="Wie zich inschreef vóór de cadeaukiezer aan stond, een mail met de keuzelink sturen">${ic("mails")}Ouders verwittigen</button>` : ""}<button type="button" class="btn" data-kfc="vergelijk" title="Prijs en voorraad opnieuw opvragen en vergelijken met de andere winkel"><span class="kcd-lg">Prijs en voorraad controleren</span><span class="kcd-sm">Controleren</span></button><button type="button" class="btn primary" data-kfc="bestel">${ic("download")}Bestellijst</button>` : ""}</div>
   <div class="panel-b"><div class="tiles kcd-t">
     <div class="tile"><span class="lbl">Gekozen</span><span class="val">${t.gekozen + t.bon + t.geenkeuze + t.vbha}</span></div>
     <div class="tile"><span class="lbl">Bon bol.com</span><span class="val">${t.bon + t.geenkeuze + t.vbha}</span></div>
     <div class="tile"><span class="lbl">Nog niet gekozen</span><span class="val">${t.open}</span></div>
     <div class="tile"><span class="lbl">Bijbetalingen</span><span class="val">${p.length + g.length}</span></div></div>
   <div class="kc-zb"><div class="search">${ic("search")}<input id="kcdQ" placeholder="Zoek op naam, kind of product" value="${esc(KFCQ)}" autocomplete="off"></div><div class="seg kc-f" role="group" aria-label="Filter cadeaus">${b("alle", "Alle")}${b("gekozen", "Gekozen", t.gekozen + t.bon + t.geenkeuze + t.vbha)}${b("bon", "Bon", t.bon + t.geenkeuze + t.vbha)}${b("open", '<span class="tl">Nog niet gekozen</span><span class="ts">Open</span>', t.open)}${p.length + g.length ? b("bij", '<span class="tl">Bijbetaling</span><span class="ts">Bijbet.</span>', p.length + g.length) : ""}</div></div>
   <div class="kc-l"><div class="kc-r kc-hd">${c("naam", "Kind")}<div class="kc-b">Budget</div><div>Keuze</div>${c("bedrag", "Bedrag", "kc-t")}${c("besteld", "Besteld", "kc-v")}</div>${(d ? d.map(h).join("") : o.map(v).join("")) || '<div class="empty">Geen kinderen in deze selectie.</div>'}</div></div></div>`;
}
function kfcBestel() {
  const e = kfcKids(),
    t = {},
    a = [];
  for (const o of e) {
    if (o.st === "gekozen") for (const r of o.k.cadeau.items) (t[r.winkel] || (t[r.winkel] = [])).push({ x: o, it: r });
    (o.st === "bon" || o.st === "geenkeuze" || o.st === "vbha") && a.push(o);
  }
  const n = (o) =>
      `<label class="cbx small"><input type="checkbox" data-kfc="besteld" data-id="${esc(o.r.id)}" data-i="${o.i}"${o.besteld ? " checked" : ""}${canWrite ? "" : " disabled"}> besteld</label>`,
    s = (o, r, l, d) =>
      canWrite && o ? `<button type="button" class="btn" ${r}>${ic("check")}${l}</button>` : d ? `<span class="pill ok">${d}</span>` : "",
    i = Object.entries(t)
      .map(
        ([
          o,
          r,
        ]) => `<div class="pi-sec"><div class="kcd-sh"><h4>${esc(o)} · ${r.length} ${r.length === 1 ? "product" : "producten"} · ${eur(r.reduce((l, d) => l + (Number(d.it.prijs) || 0), 0))}</h4><span class="kcd-shb"><button type="button" class="btn" data-kfc="linksopen" data-w="${esc(o)}">${ic("link")}Alle links openen</button>${s(
          r.some((l) => !l.x.besteld),
          `data-kfc="winkelbesteld" data-w="${esc(o)}"`,
          "Alle cadeaus besteld",
          "alles besteld",
        )}</span></div>
    ${r.map(({ x: l, it: d }) => `<div class="kcd-b"><div style="min-width:0"><b>${esc(l.k.naam)}</b> <span class="muted small">${esc(l.r.lid || "")}</span><div class="kcd-pr"><span title="${esc(d.naam || "")}">${esc(kfcKort(d.naam))}</span>${kfcEan(d) ? ` <span class="kcd-ean" title="EAN-nummer">EAN ${esc(kfcEan(d))}</span>` : ""} <a class="kcd-lnk" href="${esc(d.url)}" target="_blank" rel="noopener">link</a></div>${d.beschikbaar === !1 ? ' <span class="pill nok">niet op voorraad</span>' : ""}${kfcAlt(d)}</div><span class="nowrap"><b>${eur(d.prijs)}</b></span><span></span>${n(l)}</div>`).join("")}</div>`,
      )
      .join("");
  modal(
    "Bestellijst cadeaus kinderfeest",
    `${kfcPluspasHtml()}${i || '<p class="muted">Nog geen gekozen cadeaus.</p>'}
    ${
      a.length
        ? `<div class="pi-sec"><div class="kcd-sh"><h4>Bonnen bol.com · ${a.length} · ${eur(a.reduce((o, r) => o + (r.B.bedrag || 0), 0))}</h4><span class="kcd-shb"><a class="btn sm" href="${KFC_BON_URL}" target="_blank" rel="noopener">${ic("link")}Cadeaukaart openen</a>${s(
            a.some((o) => !o.besteld),
            'data-kfc="bonnenbesteld"',
            "Alle bonnen besteld",
            "alle bonnen besteld",
          )}</span></div>${a.map((o) => `<div class="kcd-b"><div><b>${esc(o.k.naam)}</b> <span class="muted small">${esc(o.r.lid || "")}${o.st === "geenkeuze" ? " · geen keuze" : o.st === "vbha" ? " · voorzien door de vriendenkring" : ""}</span></div><span class="nowrap">${o.B.bedrag != null ? `<b>${eur(o.B.bedrag)}</b>` : '<span class="muted small">bedrag?</span>'}</span><span></span>${n(o)}</div>`).join("")}</div>`
        : ""
    }`,
    `<button class="btn" data-kfc="xlsx" style="margin-right:auto">${ic("download")}Excel</button><button class="btn primary" data-act="closeModal">Sluiten</button>`,
    { wide: !0 },
  );
}
const kfcPP = () => {
    const e = Number(kfMailCfg().pluspas);
    return Number.isFinite(e) && e >= 0 && e < 50 ? e : 5.5;
  },
  kfcPct = (e) => (e === "bol.com" ? kfcPP() : 0),
  kfcWinkel = (e) => (/dream/i.test(e || "") ? "Dreamland" : /bol/i.test(e || "") ? "bol.com" : e || "Andere");
function kfcPluspas() {
  const e = kfcKids(),
    t = {},
    a = (s, i, o) => {
      const r = t[s] || (t[s] = { nodig: 0, alles: 0 });
      ((r.alles += i), o || (r.nodig += i));
    };
  for (const s of e) {
    if (s.st === "gekozen") for (const i of s.k.cadeau.items) a(kfcWinkel(i.winkel), Number(i.prijs) || 0, s.besteld);
    (s.st === "bon" || s.st === "geenkeuze" || s.st === "vbha") && a("bol.com", s.B.bedrag || 0, s.besteld);
  }
  const n = [...new Set(e.map((s) => s.r))].reduce((s, i) => s + (Number(i.bijbetaald) || 0), 0);
  return { W: t, bij: n, pct: kfcPP() };
}
function kfcPluspasHtml() {
  const { W: e, bij: t } = kfcPluspas(),
    a = Object.entries(e).filter(([, d]) => d.alles > 0);
  if (!a.length) return "";
  const n = (d) => Math.round(d * 100) / 100,
    s = (d) => d.toString().replace(".", ","),
    i = ([d, c]) => {
      const u = kfcPct(d),
        p = u > 0 ? Math.ceil(c.nodig) : n(c.nodig),
        g = n(p * (1 - u / 100));
      return `<div class="kcd-ppk"><span class="muted small">${u > 0 ? `Bon Pluspas – ${esc(d)}` : esc(d)}</span><b>${eur(p)}</b>${c.alles > c.nodig + 0.004 ? `<span class="muted small">${eur(c.alles - c.nodig)} al besteld</span>` : ""}</div>`;
    },
    o = a.reduce((d, [, c]) => d + c.alles, 0),
    r = a.reduce((d, [c, u]) => d + (kfcPct(c) > 0 ? Math.ceil(u.nodig) : u.nodig), 0),
    l = n(
      a.reduce((d, [c, u]) => {
        const p = kfcPct(c),
          g = p > 0 ? Math.ceil(u.nodig) : u.nodig;
        return d + n(g * (1 - p / 100));
      }, 0),
    );
  return `<div class="pi-sec kcd-pp"><h4>Aan te kopen</h4><div class="kcd-ppg">${a.map(i).join("")}</div>
   <div class="muted small" style="margin-top:8px">${(() => {
     let d = 0,
       c = 0;
     const u = (p, g) => Number(g) * (1 - kfcPct(kfcWinkel(p)) / 100);
     for (const p of kfcKids())
       if (p.st === "gekozen" && !p.besteld)
         for (const g of p.k.cadeau.items) {
           const m = g.alt;
           if (m && !m.geen && Number(m.prijs) > 0) {
             const b = u(g.winkel, g.prijs) - u(m.winkel, m.prijs);
             b > 0.004 && (d++, (c += b));
           }
         }
     return d
       ? `<b style="color:var(--good,#18794A)">${d} ${d === 1 ? "product is" : "producten zijn"} goedkoper in de andere winkel (samen − ${eur(n(c))}): zie hieronder.</b>`
       : "";
   })()}</div></div>`;
}
function kfcExcel() {
  const e = [];
  for (const a of kfcKids()) {
    const n = {
      Kind: a.k.naam,
      Leeftijd: a.a ?? "",
      Lid: a.r.lid || "",
      "E-mail": a.r.email || "",
      Budget: a.B.bedrag ?? "",
      Status: kfcStLbl[a.st][1],
      Besteld: a.besteld ? "ja" : "",
    };
    if (a.st === "gekozen")
      for (const s of a.k.cadeau.items)
        e.push({
          ...n,
          Winkel: s.winkel,
          Product: kfcKort(s.naam),
          "Volledige naam": s.naam,
          EAN: kfcEan(s),
          Prijs: s.prijs,
          Link: s.url,
          "Op voorraad": s.beschikbaar === !1 ? "nee" : s.beschikbaar ? "ja" : "?",
        });
    else
      e.push({
        ...n,
        Winkel: a.st === "bon" || a.st === "geenkeuze" ? "bol.com (bon)" : "",
        Product: "",
        "Volledige naam": "",
        EAN: "",
        Prijs: a.st === "bon" || a.st === "geenkeuze" ? a.B.bedrag : "",
        Link: "",
        "Op voorraad": "",
      });
  }
  const t = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(t, XLSX.utils.json_to_sheet(e), "Cadeaus");
  {
    const { W: a } = kfcPluspas(),
      n = Object.entries(a).map(([s, i]) => {
        const o = kfcPct(s),
          r = o > 0 ? Math.ceil(i.nodig) : Math.round(i.nodig * 100) / 100;
        return {
          Winkel: s,
          "Totaal cadeaus": Math.round(i.alles * 100) / 100,
          "Nog te kopen": Math.round(i.nodig * 100) / 100,
          "Korting Pluspas (%)": o,
          "Bon / bedrag": r,
          Kost: Math.round(r * (1 - o / 100) * 100) / 100,
        };
      });
    n.length && XLSX.utils.book_append_sheet(t, XLSX.utils.json_to_sheet(n), "Pluspas");
  }
  XLSX.writeFile(t, `Cadeaus kinderfeest ${JAAR}.xlsx`);
}
async function kfcBesteld(e, t, a) {
  const n = await kfVers(e);
  if (!n) return;
  const s = (n.kinderen || []).map((o, r) => {
      if (r !== +t) return o;
      const l = { ...o };
      return (a ? (l.besteld = { op: new Date().toISOString(), door: ME_NAME || "" }) : delete l.besteld, l);
    }),
    i = { ...stripId(n), kinderen: s };
  (S.kinderfeest.set(e, { ...i, id: e }), await write("kinderfeest", e, i));
}
(document.addEventListener("change", async (e) => {
  const t = e.target;
  if (!(!t.matches || !t.matches('input[data-kfc="besteld"]'))) {
    t.disabled = !0;
    try {
      (await kfcBesteld(t.dataset.id, t.dataset.i, t.checked),
        document
          .querySelectorAll(`input[data-kfc="besteld"][data-id="${CSS.escape(t.dataset.id)}"][data-i="${t.dataset.i}"]`)
          .forEach((a) => (a.checked = t.checked)));
    } catch (a) {
      ((t.checked = !t.checked), toast(a.message, !0));
    } finally {
      t.disabled = !1;
    }
  }
}),
  document.addEventListener("click", async (e) => {
    const t = e.target.closest("[data-kfc]");
    if (!t || t.tagName === "INPUT") return;
    const a = t.dataset.kfc;
    if (a === "f") ((KFCD.f = t.dataset.v), renderBody());
    else if (a === "meld") {
      e.preventDefault();
      try {
        const n = await api("/api/mail?f=kfcadeau", { method: "POST", body: JSON.stringify({ actie: "meld", dry: !0, jaar: JAAR }) });
        if (!n.aantal) {
          toast("Er is niemand meer te verwittigen.");
          return;
        }
        confirmBox(
          `<b>${n.aantal}</b> ${n.aantal === 1 ? "gezin" : "gezinnen"} schreef zich in vóór de cadeaukiezer online stond:<div class="muted small" style="margin:8px 0">${n.wie.map(esc).join(", ")}</div>Een mail sturen met hun persoonlijke link om het cadeau online te kiezen?`,
          "Mails versturen",
          async () => {
            try {
              const s = await api("/api/mail?f=kfcadeau", { method: "POST", body: JSON.stringify({ actie: "meld", jaar: JAAR }) }),
                i = new Date().toISOString();
              for (const o of kfLijst())
                if (n.wie.includes(o.lid)) {
                  const r = S.kinderfeest.get(o.id);
                  r && S.kinderfeest.set(o.id, { ...r, cadeauMeld: i });
                }
              (toast(
                `${s.aantal} ${s.aantal === 1 ? "mail staat" : "mails staan"} in de wachtrij en ${s.aantal === 1 ? "vertrekt" : "vertrekken"} de komende minuten.`,
              ),
                renderBody());
            } catch (s) {
              toast(s.message, !0);
            }
          },
        );
      } catch (n) {
        toast(n.message, !0);
      }
    } else if (a === "bonnenbesteld") {
      e.preventDefault();
      const n = kfcKids().filter((s) => (s.st === "bon" || s.st === "geenkeuze" || s.st === "vbha") && !s.besteld);
      if (!n.length) return;
      ((t.disabled = !0), (t.textContent = "Bezig…"));
      try {
        for (const s of n) await kfcBesteld(s.r.id, s.i, !0);
        toast(`${n.length} ${n.length === 1 ? "bon" : "bonnen"} als besteld aangeduid.`);
      } catch (s) {
        toast("Niet gelukt: " + (s.message || s), !0);
      }
      (kfcBestel(), renderBody());
    } else if (a === "linksopen") {
      e.preventDefault();
      const n = t.dataset.w,
        s = [];
      for (const r of kfcKids())
        if (r.st === "gekozen") for (const l of r.k.cadeau.items) l.winkel === n && l.url && s.push({ it: l, x: r });
      const i = [...new Set((s.some((r) => !r.x.besteld) ? s.filter((r) => !r.x.besteld) : s).map((r) => r.it.url))];
      if (!i.length) return;
      let o = Number(t.dataset.i || 0);
      if ((o >= i.length && (o = 0), o)) {
        const r = window.open(i[o], "_blank");
        if (r)
          try {
            r.opener = null;
          } catch {}
        o++;
      } else {
        let r = 0;
        for (const l of i) {
          const d = window.open(l, "_blank");
          if (!d) break;
          try {
            d.opener = null;
          } catch {}
          r++;
        }
        if (!r) return toast("Je browser blokkeerde het nieuwe tabblad. Sta pop-ups toe voor deze site.", !0);
        o = r;
      }
      o < i.length
        ? ((t.dataset.i = o), (t.innerHTML = `${ic("link")}Volgende link openen (${o + 1}/${i.length})`))
        : (delete t.dataset.i,
          (t.innerHTML = `${ic("link")}Alle links openen`),
          toast(`${i.length} ${i.length === 1 ? "link" : "links"} geopend.`));
    } else if (a === "winkelbesteld") {
      e.preventDefault();
      const n = t.dataset.w,
        s = kfcKids().filter((i) => i.st === "gekozen" && !i.besteld && i.k.cadeau.items.some((o) => o.winkel === n));
      if (!s.length) return;
      ((t.disabled = !0), (t.textContent = "Bezig…"));
      try {
        for (const i of s) await kfcBesteld(i.r.id, i.i, !0);
        toast(`${s.length} ${s.length === 1 ? "cadeau" : "cadeaus"} bij ${n} als besteld aangeduid.`);
      } catch (i) {
        toast("Niet gelukt: " + (i.message || i), !0);
      }
      (kfcBestel(), renderBody());
    } else if (a === "sort") {
      const n = t.dataset.v;
      (KFCD.s === n ? (KFCD.d = -KFCD.d) : ((KFCD.s = n), (KFCD.d = n === "bedrag" ? -1 : 1)), renderBody());
    } else if (a === "bestel") (e.preventDefault(), kfcBestel());
    else if (a === "xlsx") (e.preventDefault(), kfcExcel());
    else if (a === "link") {
      e.preventDefault();
      try {
        const n = await api("/api/mail?f=kfcadeau", { method: "POST", body: JSON.stringify({ actie: "link", id: t.dataset.id }) }),
          s = S.kinderfeest.get(t.dataset.id) || {};
        (modal(
          "Keuzepagina " + (s.lid || ""),
          `<div class="stack"><input id="kfcUrl" readonly value="${esc(n.url)}" onfocus="this.select()" style="font-size:13px"></div>`,
          `<button class="btn" id="kfcCp">${ic("copy")}Kopiëren</button><a class="btn primary" href="${esc(n.url)}" target="_blank" rel="noopener">${ic("link")}Openen</a>`,
        ),
          ($("#kfcCp").onclick = () => {
            navigator.clipboard
              .writeText(n.url)
              .then(() => toast("Link gekopieerd."))
              .catch(() => {
                ($("#kfcUrl").select(), toast("Kopieer de geselecteerde link.", !0));
              });
          }));
      } catch (n) {
        toast(n.message || "De link ophalen lukte niet.", !0);
      }
    } else if (a === "kind" && kfcBeheerMag()) (e.preventDefault(), kfcBeheer(t.dataset.id, +t.dataset.i));
    else if (a === "kind") {
      e.preventDefault();
      const n = S.kinderfeest.get(t.dataset.id);
      if (!n) return;
      const s = +t.dataset.i,
        i = (n.kinderen || [])[s];
      if (!i || !i.cadeau) return;
      const o = i.cadeau;
      modal(
        "Keuze van " + i.naam,
        `<div class="stack">${o.bon ? `<div class="kcd-b"><div><b>Bon bol.com</b></div><span></span><span></span><button class="btn sm danger" data-kfc="weg" data-id="${esc(n.id)}" data-i="${s}" data-n="bon">Weghalen</button></div>` : (o.items || []).map((r, l) => `<div class="kcd-b"><div style="min-width:0"><b>${esc(r.naam || r.url)}</b> <span class="muted small">${esc(r.winkel || "")}</span></div><span class="nowrap"><b>${eur(r.prijs)}</b></span><a class="btn sm" href="${esc(r.url)}" target="_blank" rel="noopener">Openen</a><button class="btn sm danger" data-kfc="weg" data-id="${esc(n.id)}" data-i="${s}" data-n="${l}">Weghalen</button></div>`).join("")}
      <p class="muted small" style="margin:0">Na het weghalen kan de ouder opnieuw kiezen zolang de termijn loopt.</p></div>`,
        '<button class="btn primary" data-act="closeModal">Sluiten</button>',
      );
    } else if (a === "weg") {
      (e.preventDefault(), t.closest(".modal") && closeModal());
      const n = S.kinderfeest.get(t.dataset.id);
      if (!n) return;
      const s = +t.dataset.i,
        i = (n.kinderen || [])[s];
      if (!i || !i.cadeau) return;
      const o = t.dataset.n,
        r =
          o === "bon"
            ? `de keuze <b>bon bol.com</b> van ${esc(i.naam)}`
            : `<b>${esc((i.cadeau.items[+o] || {}).naam || "dit product")}</b> uit de cadeaulijst van ${esc(i.naam)}`;
      confirmBox(
        `${r} weghalen?${o === "bon" ? "" : " De ouder kan daarna opnieuw kiezen zolang de termijn loopt."}`,
        "Weghalen",
        async () => {
          const l = await kfVers(t.dataset.id);
          if (!l || !l.kinderen || !l.kinderen[s]) return;
          const d = l.kinderen.map((u, p) => {
              if (p !== s || !u.cadeau) return u;
              const g = { ...u };
              if (o === "bon") return (delete g.cadeau, g);
              const m = (u.cadeau.items || []).filter((b, w) => w !== +o);
              return (
                m.length
                  ? (g.cadeau = {
                      ...u.cadeau,
                      items: m,
                      totaal: Math.round(m.reduce((b, w) => b + (Number(w.prijs) || 0), 0) * 100) / 100,
                    })
                  : delete g.cadeau,
                g
              );
            }),
            c = { ...stripId(l), kinderen: d };
          S.kinderfeest.set(l.id, { ...c, id: l.id });
          try {
            (await write("kinderfeest", l.id, c), toast("Weggehaald."), renderBody());
          } catch (u) {
            toast(u.message, !0);
          }
        },
      );
      return;
    } else if (a === "vergelijk") {
      e.preventDefault();
      const n = [],
        s = (i) => i && Date.now() - Date.parse(i) < 6 * 36e5;
      for (const i of kfcKids())
        i.st === "gekozen" &&
          !i.besteld &&
          i.k.cadeau.items.forEach((o, r) => {
            (s(o.gecontroleerd) && (!o.artikelnr || s(o.alt && o.alt.op))) || n.push({ x: i, n: r });
          });
      if (!n.length) {
        toast("Alles is de laatste 6 uur al gecontroleerd.");
        return;
      }
      confirmBox(
        `Prijs en voorraad van <b>${n.length}</b> ${n.length === 1 ? "product" : "producten"} controleren en vergelijken met de andere winkel?`,
        "Controleren",
        async () => {
          t.disabled = !0;
          let i = 0,
            o = 0,
            r = 0,
            l = 0,
            d = 0,
            c = 0;
          const u = (p, g) => Number(g) * (1 - kfcPct(kfcWinkel(p)) / 100);
          for (const { x: p, n: g } of n) {
            (i++, (t.textContent = `Controleren ${i}/${n.length}…`));
            try {
              const m = await api("/api/mail?f=kfcadeau", {
                  method: "POST",
                  body: JSON.stringify({ actie: "vergelijk", id: p.r.id, kind: p.i, item: g }),
                }),
                b = S.kinderfeest.get(p.r.id);
              if (b && m.item) {
                const w = b.kinderen[p.i].cadeau;
                ((w.items[g] = m.item),
                  (w.totaal = Math.round(w.items.reduce((h, v) => h + (Number(v.prijs) || 0), 0) * 100) / 100),
                  m.gewijzigd && r++,
                  m.gewisseld && d++,
                  m.gemeld && c++,
                  m.item.beschikbaar === !1 && l++);
                const x = m.item.alt;
                x && !x.geen && u(x.winkel, x.prijs) < u(m.item.winkel, m.item.prijs) - 0.004 && o++;
              }
            } catch {}
          }
          ((t.disabled = !1),
            (t.innerHTML = '<span class="kcd-lg">Prijs en voorraad controleren</span><span class="kcd-sm">Controleren</span>'),
            toast(
              [
                `${n.length} ${n.length === 1 ? "product" : "producten"} gecontroleerd`,
                r ? `${r} gewijzigd` : "",
                d ? `${d} overgezet naar de andere winkel (daar wel op voorraad)` : "",
                l
                  ? `${l} niet op voorraad` + (c ? ` (${c} ${c === 1 ? "ouder" : "ouders"} gevraagd een ander artikel te kiezen)` : "")
                  : "",
                o ? `${o} goedkoper in de andere winkel` : "",
              ]
                .filter(Boolean)
                .join(" · ") + ".",
              !!l,
            ),
            renderBody());
        },
      );
      return;
    }
  }));
{
  const e = VIEWS.kinderfeest,
    t = function () {
      const a = e.apply(this, arguments),
        n = a.body;
      return (
        (a.body = function () {
          let s = String(n.apply(this, arguments));
          const i = s.indexOf('<div class="bar"><div class="search">'),
            o = kfcPaneel();
          return o && i >= 0
            ? s.slice(0, i).replace(/<div class="tile"><span class="lbl">Cadeaus doorgegeven<\/span>[\s\S]*?<\/span><\/div>/, "") +
                o +
                s.slice(i)
            : i >= 0
              ? s.slice(0, i) + o + s.slice(i)
              : s + o;
        }),
        a
      );
    };
  (Object.assign(t, e), (VIEWS.kinderfeest = t));
}
let KFCQ = "";
function kfcZoek() {
  const e = norm(KFCQ);
  document.querySelectorAll(".kc-gr,.kc-l>.kc-r:not(.kc-hd)").forEach((t) => {
    t.hidden = !!e && !norm(t.textContent).includes(e);
  });
}
(document.addEventListener("input", (e) => {
  e.target.id === "kcdQ" && ((KFCQ = e.target.value), kfcZoek());
}),
  new MutationObserver(() => {
    KFCQ && document.querySelector(".kc-l") && kfcZoek();
  }).observe(document.documentElement, { childList: !0, subtree: !0 }));
function kfcDash() {
  try {
    if (
      !canWrite ||
      (typeof ROL < "u" && ROL !== "admin" && !(typeof RECHTEN == "object" && RECHTEN && RECHTEN.kinderfeest === "bewerken"))
    )
      return "";
    const e = kfMailCfg(),
      t = kfCfg(),
      a = todayISO();
    if (!e.cadeau || !e.keuze || !(a > e.tot) || a > t.datum) return "";
    const n = kfcKids().filter((o) => (o.st === "gekozen" || o.st === "bon" || o.st === "geenkeuze") && !o.besteld);
    if (!n.length) return "";
    const s = n.filter((o) => o.st === "gekozen").reduce((o, r) => o + r.k.cadeau.items.length, 0),
      i = n.filter((o) => o.st !== "gekozen").length;
    return `<div class="nmeld" role="status" data-kfcd="1"><span class="nm-ic">${ic("kinderfeest")}</span><div class="nm-body"><b>Kinderfeest: cadeaus bestellen voor ${n.length} ${n.length === 1 ? "kind" : "kinderen"}</b><div class="small muted">${s ? s + (s === 1 ? " product" : " producten") : ""}${s && i ? " · " : ""}${i ? i + (i === 1 ? " bon" : " bonnen") + " bol.com" : ""}</div>
    <div><button type="button" class="nm-btn" data-kfc="bestel">${ic("download")}Bestellijst</button></div></div></div>`;
  } catch {
    return "";
  }
}
viewHook("dashboard", { voor: () => kfcDash() });
function kfLeeftijdTaart() {
  const e = kfStats(),
    t = e.c,
    a = [];
  for (let d = 0; d <= t.leeftijd; d++) {
    const c = e.per.get(d) || 0;
    c && a.push([d === 0 ? "< 1 jaar" : d + " jaar", c]);
  }
  e.onbekend && a.push(["onbekend", e.onbekend]);
  const n = a.reduce((d, c) => d + c[1], 0);
  if (!n) return "";
  const s = [
      "#c0161f",
      "#2563eb",
      "#16a34a",
      "#d97706",
      "#7c3aed",
      "#0891b2",
      "#db2777",
      "#65a30d",
      "#ea580c",
      "#4f46e5",
      "#0d9488",
      "#a16207",
      "#be123c",
    ],
    i = 52,
    o = 2 * Math.PI * i;
  let r = 0;
  return `<div class="panel"><div class="panel-h"><h2>Cadeautjes per leeftijd</h2></div><div class="panel-b"><div class="kf-taart">
    <svg viewBox="0 0 140 140" width="160" height="160" role="img" aria-label="Cadeautjes per leeftijd"><g transform="rotate(-90 70 70)">${a
      .map(([d, c], u) => {
        const p = (c / n) * o,
          g = `<circle r="${i}" cx="70" cy="70" fill="none" stroke="${s[u % s.length]}" stroke-width="26" stroke-dasharray="${p.toFixed(2)} ${(o - p).toFixed(2)}" stroke-dashoffset="${(-r).toFixed(2)}"><title>${esc(d)}: ${c}</title></circle>`;
        return ((r += p), g);
      })
      .join(
        "",
      )}</g><text x="70" y="68" text-anchor="middle" font-size="22" font-weight="700" fill="currentColor">${n}</text><text x="70" y="86" text-anchor="middle" font-size="10" fill="currentColor" opacity=".6">cadeaus</text></svg>
    <div class="kf-leg">${a.map(([d, c], u) => `<div><i style="background:${s[u % s.length]}"></i><span>${esc(d)}</span><b>${c}</b></div>`).join("")}</div></div></div></div>`;
}
{
  const e = VIEWS.kinderfeest,
    t = function () {
      const a = e.apply(this, arguments),
        n = a.body;
      return (
        (a.body = function () {
          let s = String(n.apply(this, arguments));
          const i = /<div class="panel"><div class="panel-h"><h2>Cadeautjes per leeftijd<\/h2>[\s\S]*?<\/div><\/div><\/div>/,
            o = /<div class="panel"><div class="panel-h"><h2>Voorziene kost cadeaus<\/h2>[\s\S]*?<\/span><\/div><\/div><\/div>/,
            r = s.match(i);
          if (!r) return s;
          const l = s.match(o),
            d = kfLeeftijdTaart() || r[0];
          return (
            (s = s.replace(i, "\0")),
            l && (s = s.replace(o, "")),
            s.replace("\0", () => `<div class="grid g2 kf-dub" style="align-items:start">${d}${l ? l[0] : ""}</div>`)
          );
        }),
        a
      );
    };
  (Object.assign(t, e), (VIEWS.kinderfeest = t));
}
{
  const e = document.createElement("style");
  ((e.textContent = `.kf-taart{display:flex;align-items:center;gap:24px;flex-wrap:wrap;justify-content:center}.kf-taart svg{flex:none}
.kf-leg{display:grid;grid-template-columns:repeat(2,minmax(120px,auto));gap:6px 22px;font-size:14px}.kf-leg div{display:flex;align-items:center;gap:8px}.kf-leg i{width:11px;height:11px;border-radius:3px;flex:none}.kf-leg span{flex:1}.kf-leg small{color:var(--muted);min-width:34px;text-align:right}
.kf-dub>.panel{margin:0;min-width:0}@media(max-width:860px){.kf-dub{grid-template-columns:1fr}}`),
    document.head.appendChild(e));
}
{
  const e = kfForm;
  kfForm = function (t, a) {
    if ((e.apply(this, arguments), !a || !kfMailCfg().cadeau || !kfMailCfg().keuze || !canWrite)) return;
    const n = $("#kfErr");
    n &&
      (n.insertAdjacentHTML(
        "beforebegin",
        `<div class="fld full kf-kp"><label>Keuzepagina</label><div class="kf-kpr"><input id="kfcUrl" readonly placeholder="Link laden…"><button type="button" class="btn sm" id="kfcCp">${ic("copy")}Kopiëren</button><a class="btn sm" id="kfcOp" target="_blank" rel="noopener">${ic("link")}Openen</a></div></div>`,
      ),
      api("/api/mail?f=kfcadeau", { method: "POST", body: JSON.stringify({ actie: "link", id: a }) })
        .then((s) => {
          const i = $("#kfcUrl"),
            o = $("#kfcOp");
          (i && (i.value = s.url), o && (o.href = s.url));
          const r = $("#kfcCp");
          (r &&
            (r.onclick = () => {
              navigator.clipboard
                .writeText(s.url)
                .then(() => toast("Link gekopieerd."))
                .catch(() => {
                  (i.select(), toast("Kopieer de geselecteerde link.", !0));
                });
            }),
            i && (i.onfocus = () => i.select()));
        })
        .catch(() => {
          const s = $("#kfcUrl");
          s && (s.placeholder = "Link ophalen lukte niet.");
        }));
  };
}
{
  const e = document.createElement("style");
  ((e.textContent =
    ".kf-kpr{display:flex;gap:6px;align-items:center}.kf-kpr input{flex:1;min-width:0;font-size:13px}.kf-kpr .btn{flex:none}"),
    document.head.appendChild(e));
}
function kfgRijen() {
  return kfkGroepen(($("#kmG") || {}).value || "").map((e) => ({
    van: e.van,
    tot: e.tot,
    vb: e.vbha || e.bedrag == null,
    bedrag: e.bedrag,
  }));
}
function kfgTeken(e) {
  const t = $("#kfgW");
  if (!t) return;
  const a = canWrite ? "" : " disabled",
    n = ($("#kfVb") || {}).value || "";
  t.innerHTML = `<div class="kfg-h"><span>Geboortejaar</span><span>Cadeau</span><span>Bedrag</span><span></span></div>${e
    .map(
      (s, i) => `<div class="kfg-r" data-i="${i}">
    <div class="kfg-j"><input type="number" class="kfg-van" value="${s.van || ""}" min="2000" max="2100" aria-label="Van"${a}><span>–</span><input type="number" class="kfg-tot" value="${s.tot || ""}" min="2000" max="2100" aria-label="Tot en met"${a}></div>
    <select class="kfg-t"${a}><option value="b"${s.vb ? "" : " selected"}>Ouders kiezen</option><option value="v"${s.vb ? " selected" : ""}>Bon vriendenkring</option></select>
    <div class="sfx"><input type="number" class="kfg-b" min="0" step="0.01" inputmode="decimal" value="${s.vb ? esc(n) : s.bedrag != null ? s.bedrag : ""}"${a}><span>€</span></div>
    ${canWrite ? `<button type="button" class="kfg-x" aria-label="Groep verwijderen">${ic("x")}</button>` : "<span></span>"}</div>`,
    )
    .join("")}
    ${canWrite ? `<button type="button" class="btn sm ghost kfg-add">${ic("plus")}Groep toevoegen</button>` : ""}`;
}
function kfgLees() {
  return [...document.querySelectorAll("#kfgW .kfg-r")].map((t) => ({
    van: Number(t.querySelector(".kfg-van").value) || 0,
    tot: Number(t.querySelector(".kfg-tot").value) || 0,
    vb: t.querySelector(".kfg-t").value === "v",
    bedrag: t.querySelector(".kfg-b").value,
  }));
}
function kfgSchrijf() {
  const e = kfgLees(),
    t = $("#kmG"),
    a = $("#kfVb");
  let n = null;
  const s = e
    .filter((i) => i.van)
    .map((i) => {
      const o = Math.min(i.van, i.tot || i.van),
        r = Math.max(i.van, i.tot || i.van),
        l = o === r ? String(o) : o + "-" + r;
      if (i.vb) return (i.bedrag !== "" && (n = i.bedrag), l + ": cadeau voorzien door VBHA");
      const d = Number(String(i.bedrag).replace(",", "."));
      return l + ": " + (Number.isFinite(d) && i.bedrag !== "" ? d.toFixed(2).replace(".", ",") : "0,00") + " EUR per kind";
    });
  (t &&
    (t.value = s.join(`
`)),
    a && n != null && (a.value = n),
    document.querySelectorAll("#kfgW .kfg-r").forEach((i) => {
      const o = i.querySelector(".kfg-t").value === "v",
        r = i.querySelector(".kfg-b");
      o && n != null && document.activeElement !== r && (r.value = n);
    }));
}
{
  const e = kfInst;
  kfInst = function () {
    e.apply(this, arguments);
    const t = $("#kmG");
    if (!t) return;
    const a = t.closest(".fld"),
      n = ($("#kfVb") || document.createElement("i")).closest(".fld");
    ((a.style.display = "none"),
      n && (n.style.display = "none"),
      a.insertAdjacentHTML(
        "afterend",
        '<div class="fld full"><label>Cadeau per geboortejaar</label><div id="kfgW" class="kfg"></div></div>',
      ),
      kfgTeken(kfgRijen()));
  };
}
(document.addEventListener("input", (e) => {
  e.target.closest && e.target.closest("#kfgW") && kfgSchrijf();
}),
  document.addEventListener("change", (e) => {
    e.target.classList && e.target.classList.contains("kfg-t") && (kfgSchrijf(), kfgTeken(kfgRijen()));
  }),
  document.addEventListener("click", (e) => {
    const t = e.target.closest(".kfg-x"),
      a = e.target.closest(".kfg-add");
    if (t) {
      (t.closest(".kfg-r").remove(), kfgSchrijf(), kfgTeken(kfgRijen()));
      return;
    }
    if (a) {
      e.preventDefault();
      const n = kfgRijen(),
        s = Math.max(...n.map((i) => i.tot || 0), Number(JAAR) - 12) + 1;
      (n.push({ van: s, tot: s, vb: !1, bedrag: null }), kfgTeken(n));
      return;
    }
    e.target.closest('[data-km="standaard"]') && setTimeout(() => kfgTeken(kfgRijen()), 0);
  }));
{
  const e = document.createElement("style");
  ((e.textContent = `.kfg{border:1px solid var(--line);border-radius:10px;overflow:hidden}
.kfg-h,.kfg-r{display:grid;grid-template-columns:minmax(150px,1.2fr) minmax(150px,1.3fr) 110px 32px;gap:8px;align-items:center;padding:6px 10px}
.kfg-h{background:var(--sunken);font-size:12px;font-weight:600;color:var(--muted);text-transform:uppercase;letter-spacing:.03em}.kfg-r{border-top:1px solid var(--line)}
.kfg-j{display:flex;align-items:center;gap:6px}.kfg-j input{min-width:0;width:100%}.kfg-j span{color:var(--muted)}
.kfg-r select,.kfg-r input{min-width:0}.kfg-x{border:0;background:none;color:var(--muted);cursor:pointer;width:28px;height:28px;border-radius:6px;display:grid;place-items:center}.kfg-x:hover{background:#fdecec;color:#b91c1c}
.kfg-x svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}.kfg .kfg-add{margin:8px 10px}
@media(max-width:560px){.kfg-h{display:none}.kfg-r{grid-template-columns:1fr 1fr;}.kfg-j{grid-column:1/-1}}`),
    document.head.appendChild(e));
}
function kfcKort(e) {
  e = String(e || "")
    .replace(/\s+/g, " ")
    .trim();
  const t = e.match(/^(.{6,}?)\s*(?:\s[-–—|]\s|,\s|\s\(|:\s)/);
  let a = t ? t[1] : e;
  return (a.length > 70 && (a = a.slice(0, 67).replace(/\s+\S*$/, "") + "…"), a);
}
function kfcEan(e) {
  const t = String((e && e.artikelnr) || "").replace(/\s/g, "");
  return /^\d{8}$|^\d{12,14}$/.test(t) ? t : "";
}
{
  const e = document.createElement("style");
  ((e.textContent =
    ".kcd-lnk{color:var(--accent);text-decoration:underline}.kcd-pr{font-size:13.5px;margin-top:2px}.kcd-ean{font:12px/1.4 ui-monospace,SFMono-Regular,Menlo,monospace;color:var(--muted);background:var(--sunken,#f1f1f2);border-radius:4px;padding:1px 6px;white-space:nowrap;user-select:all}"),
    document.head.appendChild(e));
}
const KFC_BON_URL = "https://www.bol.com/be/nl/p/bol-kids-cadeaukaart-50-euro/9300000293928141/",
  kfcBeheerMag = () => canWrite && (ROL === "admin" || ROL === "boekhouder"),
  KFB = { p: null, mail: !0 };
function kfcBeheerHtml(e, t) {
  const a = (e.kinderen || [])[t],
    n = kfcBudget(a.geb, a).bedrag,
    s = a.cadeau || {},
    i = s.items || [],
    o = i.reduce((c, u) => c + (Number(u.prijs) || 0), 0),
    r = KFB.p,
    l = s.bon
      ? '<div class="kfb-it"><div><b>Bon bol.com</b></div><span></span><button class="btn sm danger" data-kfb="weg" data-n="bon">Weghalen</button></div>'
      : i.length
        ? i
            .map(
              (c, u) =>
                `<div class="kfb-it">${c.foto ? `<img src="${esc(c.foto)}" alt="" loading="lazy">` : "<span></span>"}<div style="min-width:0"><a href="${esc(c.url)}" target="_blank" rel="noopener"><b>${esc(c.naam || c.url)}</b></a><div class="muted small">${esc(kfcWinkel(c.winkel))}${c.auto === !1 ? " · niet automatisch gecontroleerd" : ""}</div></div><b class="nowrap">${eur(c.prijs)}</b><button class="btn sm danger" data-kfb="weg" data-n="${u}">Weghalen</button></div>`,
            )
            .join("")
        : '<p class="muted" style="margin:0">Nog niets gekozen.</p>',
    d = r
      ? `<div class="kfb-pv">${r.foto ? `<img src="${esc(r.foto)}" alt="">` : ""}<div style="min-width:0">${r.auto ? `<b>${esc(r.naam)}</b><div class="muted small">${esc(kfcWinkel(r.winkel))}${r.levertijd ? " · " + esc(r.levertijd) : ""}${r.beschikbaar === !1 ? ' · <span style="color:var(--bad)">niet op voorraad</span>' : ""}</div>` : `<div class="muted small" style="margin-bottom:6px">De winkel gaf de gegevens niet vrij. Vul naam en prijs zelf in.</div><input class="inp" id="kfbN" placeholder="Naam van het product" value="${esc(r.naam || "")}"><input class="inp" id="kfbP" placeholder="Prijs (bv. 24,99)" inputmode="decimal" value="${r.prijs != null ? String(r.prijs).replace(".", ",") : ""}" style="margin-top:6px">`}</div>
      ${r.auto ? `<b class="nowrap">${eur(r.prijs)}</b>` : ""}<button class="btn primary sm" data-kfb="voeg"${r.beschikbaar === !1 ? " disabled" : ""}>Toevoegen</button></div>`
      : "";
  return `<div class="stack kfb">
    <p class="muted small" style="margin:0">${esc(e.lid || "")} · budget <b>${n != null ? eur(n) : "–"}</b>${i.length ? ` · gekozen <b>${eur(o)}</b>${n != null && o > n + 0.004 ? ` <span class="pill warn">${eur(o - n)} boven budget</span>` : ""}` : ""}${kfcVoorbij() ? ' · <span class="pill neutral">keuzetermijn voorbij</span>' : ""}</p>
    <div class="kfb-l">${l}</div>
    ${(() => {
      const c = kfcPot(e);
      return (e.kinderen || []).filter((p) => kfcBudget(p.geb, p).bedrag != null && !kfcBudget(p.geb, p).vbha).length < 2 && !(c.extra > 0)
        ? ""
        : `<div class="kfb-gz"><span>Gezin ${esc(e.lid || "")}: samen <b>${eur(c.best)}</b> van <b>${eur(c.pot)}</b>${c.alles ? "" : ' <span class="muted">(nog niet voor elk kind gekozen)</span>'}</span>${c.extra > 0 ? `<span class="pill ${c.bet >= c.extra - 0.004 ? "ok" : "warn"}">${c.bet >= c.extra - 0.004 ? eur(c.extra) + " bijbetaald" : eur(c.extra) + " boven budget" + (c.alles ? " · bij te betalen" : "")}</span>` : '<span class="pill ok">binnen budget</span>'}${c.alles || e.cadeauMail ? `<span class="kfb-ml muted small">${e.cadeauMail && e.cadeauMail.op ? `Bevestiging verstuurd op ${esc(new Date(e.cadeauMail.op).toLocaleString("nl-BE", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }))}${e.cadeauMail.bij > 0 ? ` (met ${eur(e.cadeauMail.bij)} bij te betalen)` : ""}` : "Nog geen bevestiging verstuurd"}${c.alles ? ` <button class="btn sm" data-kfb="mail">${e.cadeauMail ? "Opnieuw sturen" : "Bevestiging sturen"}</button>` : ""}</span>` : ""}</div>`;
    })()}
    ${s.bon ? "" : `<div class="kfb-add"><label for="kfbU" class="small"><b>Product toevoegen</b> <span class="muted">(plak de link van bol.com of dreamland.be)</span></label><div class="kfb-r"><input class="inp" id="kfbU" type="url" placeholder="https://www.bol.com/…" autocomplete="off"><button class="btn primary" data-kfb="haal">Toevoegen</button></div>${d}</div>`}
    ${!i.length && !s.bon ? '<button class="btn" data-kfb="bon" style="align-self:flex-start">Bon bol.com kiezen</button>' : ""}
    <label class="cbx small" style="white-space:normal;align-items:flex-start;line-height:1.4"><input type="checkbox" id="kfbM"${KFB.mail ? " checked" : ""}> Bevestigingsmail naar de ouder sturen zodra voor alle kinderen van het gezin gekozen is (boven het budget: met betaalgegevens)</label></div>`;
}
function kfcBeheer(e, t) {
  const a = S.kinderfeest.get(e);
  if (!a) return;
  ((KFB.p = null), (KFB.id = e), (KFB.i = t));
  const n = (a.kinderen || [])[t];
  modal("Cadeau voor " + n.naam, kfcBeheerHtml(a, t), '<button class="btn primary" data-act="closeModal">Klaar</button>');
}
function kfcBeheerHertoon() {
  const e = S.kinderfeest.get(KFB.id),
    t = document.querySelector("#modal .modal-b");
  e && t && (t.innerHTML = kfcBeheerHtml(e, KFB.i));
}
async function kfcBeheerZet(e, t) {
  const a = S.kinderfeest.get(KFB.id),
    n = await api("/api/mail?f=kfcadeau", {
      method: "POST",
      body: JSON.stringify({ actie: "zet", id: KFB.id, kind: KFB.i, items: e, bon: !!t, mail: KFB.mail }),
    });
  (S.kinderfeest.set(KFB.id, { ...n.data, id: KFB.id }),
    (KFB.p = null),
    kfcBeheerHertoon(),
    renderBody(),
    toast(
      n.gemaild
        ? n.teBetalen > 0
          ? `Bewaard. De ouder kreeg de bevestigingsmail met de vraag om ${eur(n.teBetalen)} bij te betalen.`
          : "Bewaard. De ouder kreeg de bevestigingsmail."
        : n.teBetalen > 0
          ? `Bewaard. Het gezin gaat ${eur(n.teBetalen)} boven het budget.`
          : n.alleGekozen
            ? "Bewaard."
            : "Bewaard. De mail volgt als voor alle kinderen van het gezin gekozen is.",
      n.teBetalen > 0 && !n.gemaild,
    ));
}
(document.addEventListener("change", (e) => {
  e.target && e.target.id === "kfbM" && (KFB.mail = e.target.checked);
}),
  document.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target && e.target.id === "kfbU") {
      e.preventDefault();
      const t = document.querySelector('[data-kfb="haal"]');
      t && t.click();
    }
  }),
  document.addEventListener("click", async (e) => {
    const t = e.target.closest("[data-kfb]");
    if (!t) return;
    e.preventDefault();
    const a = t.dataset.kfb,
      n = S.kinderfeest.get(KFB.id);
    if (!n) return;
    const s = (n.kinderen || [])[KFB.i],
      i = s.cadeau || {},
      o = (i.items || []).map((l) => ({ url: l.url })),
      r = async (l) => {
        t.disabled = !0;
        const d = t.textContent;
        t.textContent = "Bezig…";
        try {
          await l();
        } catch (c) {
          (toast(c.message || String(c), !0), (t.disabled = !1), (t.textContent = d));
        }
      };
    if (a === "mail")
      return r(async () => {
        const l = await api("/api/mail?f=kfcadeau", { method: "POST", body: JSON.stringify({ actie: "zet", alleenMail: !0, id: KFB.id }) }),
          d = S.kinderfeest.get(KFB.id);
        (d && S.kinderfeest.set(KFB.id, { ...d, cadeauMail: { op: new Date().toISOString(), bij: l.teBetalen || 0 } }),
          toast(l.teBetalen > 0 ? `Bevestiging verstuurd, met ${eur(l.teBetalen)} bij te betalen.` : "Bevestiging verstuurd."),
          kfcBeheerHertoon());
      });
    if (a === "haal") {
      const l = ($("#kfbU").value || "").trim();
      return l
        ? r(async () => {
            const d = await api("/api/mail?f=kfcadeau", { method: "POST", body: JSON.stringify({ actie: "check", url: l }) });
            if (d && d.auto && d.beschikbaar !== !1) {
              if (o.some((u) => u.url === d.url)) {
                (toast("Dit product staat al in de lijst.", !0), kfcBeheerHertoon());
                return;
              }
              if (o.length >= 6) {
                toast("Maximaal 6 producten per kind.", !0);
                return;
              }
              await kfcBeheerZet([...o, d]);
              return;
            }
            ((KFB.p = d), kfcBeheerHertoon());
            const c = $("#kfbU");
            c && (c.value = l);
          })
        : toast("Plak eerst de link van het product.", !0);
    }
    if (a === "voeg") {
      const l = KFB.p;
      if (!l) return;
      let d = { ...l };
      if (!l.auto) {
        const c = ($("#kfbN").value || "").trim(),
          u = Number(String($("#kfbP").value || "").replace(",", "."));
        if (!c || !(u > 0)) return toast("Vul de naam en de prijs in.", !0);
        d = { url: l.url, naam: c, prijs: u };
      }
      return o.some((c) => c.url === d.url)
        ? toast("Dit product staat al in de lijst.", !0)
        : o.length >= 6
          ? toast("Maximaal 6 producten per kind.", !0)
          : r(() => kfcBeheerZet([...o, d]));
    }
    if (a === "bon") return r(() => kfcBeheerZet([], !0));
    if (a === "weg") {
      const l = t.dataset.n;
      return r(() => kfcBeheerZet(l === "bon" ? [] : o.filter((d, c) => c !== +l)));
    }
  }));
{
  const e = document.createElement("style");
  ((e.textContent = `
.kfb .kfb-l{display:flex;flex-direction:column;gap:8px}.kfb-gz .kfb-ml{flex-basis:100%;display:flex;align-items:center;gap:8px;flex-wrap:wrap}.kfb-gz{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 12px;border-radius:10px;background:var(--sunken);font-size:14px}
.kfb-it,.kfb-pv{display:grid;grid-template-columns:44px minmax(0,1fr) auto auto;gap:10px;align-items:center;padding:8px;border:1px solid var(--line);border-radius:10px;background:var(--surface)}
.kfb-it img,.kfb-pv img{width:44px;height:44px;object-fit:contain;border-radius:6px;background:#fff}.kfb-it a{color:inherit;text-decoration:none}.kfb-it a:hover b{text-decoration:underline}
.kfb-add{display:flex;flex-direction:column;gap:8px;padding-top:6px;border-top:1px solid var(--line)}.kfb-r{display:flex;gap:8px}.kfb-r .inp{flex:1;min-width:0}
.kfb-pv{grid-template-columns:44px minmax(0,1fr) auto auto}.kfb-pv:not(:has(img)){grid-template-columns:minmax(0,1fr) auto auto}
@media (max-width:600px){.kfb-it,.kfb-pv{grid-template-columns:40px minmax(0,1fr) auto}.kfb-it .btn,.kfb-pv .btn{grid-column:1/-1;justify-self:end}}
`),
    document.head.appendChild(e));
}
const VGA_NORM = (e) =>
    String(e || "")
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim(),
  vgaIk = () => {
    const e = VGA_NORM(ME_NAME);
    return (typeof vaBestuur == "function" ? vaBestuur() : []).find((t) => VGA_NORM(t.voornaam + " " + t.naam) === e);
  },
  vgaOpen = (e) => !e.afgerond && String(e.datum || "") >= todayISO();
function vgaTel(e) {
  const t = Object.values(e.antwoorden || {}),
    a = t.filter((s) => s && s.s === "aanwezig").length,
    n = t.filter((s) => s && s.s === "verontschuldigd").length;
  return { a, o: n };
}
function vgaBlok(e, t) {
  const a = vaBestuur(),
    n = e.antwoorden || {},
    s = vgaIk(),
    i = vgaOpen(e),
    { a: o, o: r } = vgaTel(e);
  if (!a.length) return "";
  const l = (d) => i && (canWrite || (s && s.id === d.id));
  return `<div class="fld full vga" id="vgaW"><div class="va-aw-h"><span class="lbl" style="margin:0">Aanwezigheid</span><span class="muted small">${o} aanwezig · ${r} verontschuldigd · ${a.length - o - r} nog niet</span>${i && canWrite ? `<button type="button" class="btn sm" style="margin-left:auto" data-vga="link" data-id="${esc(t)}" title="Link waarmee elk bestuurslid zijn aanwezigheid kan doorgeven (bv. voor WhatsApp)">${ic("link")}Link kopiëren</button>` : ""}</div>
   <div class="vga-l">${a
     .map((d) => {
       const c = (n[d.id] || {}).s || "",
         u = l(d);
       return `<div class="vga-r${s && s.id === d.id ? " ik" : ""}"><span class="vga-n">${esc(d.voornaam + " " + d.naam)}${s && s.id === d.id ? ' <span class="muted small">(jij)</span>' : ""}</span>
     <div class="seg vga-s">${[
       ["aanwezig", "Aanwezig"],
       ["verontschuldigd", "Verontschuldigd"],
     ]
       .map(
         ([p, g]) =>
           `<button type="button" class="${c === p ? "on " + p : ""}" data-vga="zet" data-id="${esc(t)}" data-lid="${esc(d.id)}" data-s="${p}"${u ? "" : " disabled"}>${g}</button>`,
       )
       .join("")}</div></div>`;
     })
     .join("")}</div></div>`;
}
{
  const e = vgForm;
  vgForm = function (t, a) {
    if ((e(t, a), !a || !t || !vgBestuur(t))) return;
    const n = $("#vgErr");
    n && n.insertAdjacentHTML("beforebegin", vgaBlok(t, a));
  };
}
document.addEventListener("click", async (e) => {
  const t = e.target.closest("[data-vga]");
  if (!t) return;
  e.preventDefault();
  const a = t.dataset.id;
  if (t.dataset.vga === "link") {
    try {
      const r = await api("/api/mail?f=vgaanw", { method: "POST", body: JSON.stringify({ actie: "link", id: a }) });
      (await navigator.clipboard.writeText(r.link), toast("Link gekopieerd. Wie hem heeft, kan voor elk bestuurslid aanduiden."));
    } catch (r) {
      toast(r.message || "Kopiëren lukte niet.", !0);
    }
    return;
  }
  const n = S.vergaderingen.get(a);
  if (!n) return;
  const s = t.dataset.lid,
    i = ((n.antwoorden || {})[s] || {}).s || "",
    o = i === t.dataset.s ? "" : t.dataset.s;
  t.closest(".vga-s")
    .querySelectorAll("button")
    .forEach((r) => (r.disabled = !0));
  try {
    const r = await api("/api/mail?f=vgaanw", { method: "POST", body: JSON.stringify({ actie: "zet", id: a, lid: s, s: o }) }),
      l = { ...(S.vergaderingen.get(a) || n), antwoorden: r.antwoorden || {} };
    S.vergaderingen.set(a, l);
    const d = $("#vgaW");
    d && (d.outerHTML = vgaBlok(l, a));
  } catch (r) {
    toast(r.message, !0);
    const l = $("#vgaW");
    l && (l.outerHTML = vgaBlok(n, a));
  }
});
{
  const e = document.createElement("style");
  ((e.textContent = `.vga .va-aw-h{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px}.vga-l{display:flex;flex-direction:column;gap:6px}
.vga-r{display:flex;align-items:center;gap:10px;padding:6px 10px;border:1px solid var(--line);border-radius:10px}.vga-r.ik{border-color:var(--accent)}.vga-n{flex:1;min-width:0;font-weight:500}
.vga-s{flex:none}.vga-s button.on.aanwezig{background:#15803d!important;color:#fff!important}.vga-s button.on.verontschuldigd{background:#b45309!important;color:#fff!important}.vga-s button:disabled{opacity:.55;cursor:default}
@media(max-width:560px){.vga-r{flex-wrap:wrap}.vga-s{width:100%}.vga-s button{flex:1}}`),
    document.head.appendChild(e));
}
{
  ROUTES.some((t) => t[0] === "sms") || ROUTES.push(["sms", "Sms"]);
  const e = NAV.find((t) => t.id === "communicatie");
  if (e) {
    const t = e.items.findIndex((n) => n[0] === "sms");
    t >= 0 && e.items.splice(t, 1);
    const a = e.items.find((n) => n[0] === "mails");
    a && (a[1] = "Communicatie");
  }
}
var NAV_ALIAS = (typeof NAV_ALIAS < "u" && NAV_ALIAS) || {};
NAV_ALIAS.sms = "mails";
{
  const e = recht;
  recht = function (t) {
    return t === "sms" || t === "social"
      ? ROL === "admin"
        ? "bewerken"
        : typeof SIM_U < "u" && SIM_U && ROL !== ROL_ECHT && SIM_U.rechten
          ? SIM_U.rechten[t] || "geen"
          : (RECHTEN && ROL === ROL_ECHT && RECHTEN[t]) || "geen"
      : e.apply(this, arguments);
  };
}
function comTabs(e) {
  const t = [
    ["mails", "Mail"],
    ["sms", "Sms"],
  ].filter(([a]) => a === "mails" || recht(a) !== "geen");
  return t.length < 2
    ? ""
    : `<div class="ka-tabs" role="tablist">${t.map(([a, n]) => `<a role="tab" href="#${a}" class="${e === a ? "on" : ""}">${n}</a>`).join("")}</div>`;
}
const SMS = { groep: "bestuur", los: "", tekst: "", uit: new Set(), dienst: null, log: null },
  smsNr = (e) => {
    let t = String(e || "").replace(/[^\d+]/g, "");
    return (
      t.startsWith("+")
        ? (t = t.slice(1))
        : t.startsWith("00")
          ? (t = t.slice(2))
          : t.startsWith("0") && t.length >= 9 && (t = "32" + t.slice(1)),
      /^\d{9,15}$/.test(t) ? t : ""
    );
  },
  smsGsm = (e) => {
    const t = smsNr(e);
    return t && (!t.startsWith("32") || /^324\d{8}$/.test(t)) ? t : "";
  },
  smsToon = (e) => (e.startsWith("32") ? "0" + e.slice(2, 5) + " " + e.slice(5, 7) + " " + e.slice(7, 9) + " " + e.slice(9) : "+" + e);
function smsGroepen() {
  const e = [],
    t = (n) => {
      let s = n.lidId && S.leden.get(n.lidId);
      if (!s && n.email) {
        const i = String(n.email).trim().toLowerCase();
        s = [...S.leden.values()].find(
          (o) =>
            String(o.email || "")
              .trim()
              .toLowerCase() === i,
        );
      }
      return s;
    },
    a = [...S.leden.values()]
      .filter((n) => n.bestuur && !n.geenLid)
      .map((n) => ({ id: "l:" + n.id, naam: naamVol(n), voornaam: n.voornaam || "", tel: n.telefoon }));
  if ((e.push({ sect: "Leden", id: "bestuur", label: "Bestuursleden", list: a }), typeof groepen == "function"))
    for (const n of groepen())
      n.id !== "los" &&
        e.push({
          sect: n.sect,
          id: n.id,
          label: n.label,
          list: n.list.map((s) => {
            const i = t(s),
              o =
                !i && n.id === "sponsors"
                  ? [...S.sponsors.values()].find((r) => spNaam(r) === s.bedrijf || (s.email && r.email === s.email))
                  : null;
            return {
              id: i ? "l:" + i.id : "x:" + (s.email || s.label),
              naam: i ? naamVol(i) : s.label || s.naam || "",
              voornaam: i ? i.voornaam || "" : s.voornaam || "",
              tel: i ? i.telefoon : (o && o.telefoon) || "",
            };
          }),
        });
  e.push({
    sect: "Andere",
    id: "los",
    label: "Losse nummers",
    list: String(SMS.los || "")
      .split(/[\n,;]+/)
      .map((n) => n.trim())
      .filter(Boolean)
      .map((n) => ({ id: "n:" + n, naam: smsToon(smsGsm(n) || n), voornaam: "", tel: n })),
  });
  for (const n of e) {
    const s = new Set(),
      i = [];
    ((n.list = n.list.filter((o) => {
      const r = smsGsm(o.tel);
      return r ? (s.has(r) ? !1 : (s.add(r), (o.nr = r), !0)) : (i.push(o), !1);
    })),
      (n.zonder = i));
  }
  return e;
}
const smsVul = (e, t) => String(e || "").replace(/\{voornaam\}/gi, t.voornaam || "");
function smsDelen(e) {
  const t = e.length;
  return t ? (t <= 160 ? 1 : Math.ceil(t / 153)) : 0;
}
async function smsLaad() {
  if (
    (SMS.dienst ||
      ((SMS.dienst = { laden: !0 }),
      api("/api/mail?f=sms&tegoed=1")
        .then((e) => {
          ((SMS.dienst = e), route() === "sms" && renderBody());
        })
        .catch(() => {
          SMS.dienst = { aan: !1 };
        })),
    !SMS.log)
  ) {
    SMS.log = [];
    try {
      const { data: e } = await SB.from("logboek").select("id,ts,wie,nieuw").eq("tabel", "sms").order("id", { ascending: !1 }).limit(60);
      ((SMS.log = e || []), route() === "sms" && renderBody());
    } catch {}
  }
}
((VIEWS.sms = () => ({
  title: "Mail en sms",
  body() {
    if (recht("sms") === "geen") return '<div class="panel"><div class="empty">Dit onderdeel is niet beschikbaar.</div></div>';
    (!SMS.dienst || !SMS.log) && smsLaad();
    const e = SMS.dienst || {},
      t = smsGroepen(),
      a = t.find((d) => d.id === SMS.groep) || t[0],
      n = canWrite,
      s = a.list.filter((d) => !SMS.uit.has(d.id)),
      i = SMS.tekst,
      o = smsDelen(smsVul(i, { voornaam: "Xxxxxxxx" })),
      r = [...new Set(t.map((d) => d.sect))]
        .map(
          (d) =>
            `<optgroup label="${esc(d)}">${t
              .filter((c) => c.sect === d)
              .map((c) => `<option value="${esc(c.id)}"${c.id === a.id ? " selected" : ""}>${esc(c.label)} (${c.list.length})</option>`)
              .join("")}</optgroup>`,
        )
        .join(""),
      l = (SMS.log || []).reduce((d, c) => {
        const u = (c.nieuw && c.nieuw.batch) || c.ts.slice(0, 16);
        return (
          d[u] || (d[u] = { ts: c.ts, wie: c.wie, tekst: c.nieuw && c.nieuw.tekst, n: 0, ok: 0 }),
          d[u].n++,
          c.nieuw && c.nieuw.ok && d[u].ok++,
          d
        );
      }, {});
    return (
      comTabs("sms") +
      `<div class="grid g2 sms-g" style="align-items:start">
   <div class="panel"><div class="panel-h"><h2>Nieuwe sms</h2><span class="grow"></span>${e.laden ? '<span class="laad k" role="status" aria-label="Laden"><span class="lader-c"></span></span>' : e.aan ? `<span class="pill ok">${e.tegoed ? "Tegoed " + esc(e.tegoed) : "Actief"}</span>` : '<span class="pill warn">sms-dienst niet ingesteld</span>'}</div><div class="panel-b stack">
    <div class="fld"><label for="smsG">Naar</label><select id="smsG">${r}</select></div>
    ${a.id === "los" ? `<div class="fld"><label for="smsLos">Gsm-nummers</label><textarea id="smsLos" rows="3" placeholder="0476 12 34 56, 0499 …">${esc(SMS.los)}</textarea></div>` : ""}
    <div class="fld"><label for="smsT">Tekst</label><textarea id="smsT" rows="5" maxlength="612" placeholder="Dag {voornaam}! …"${n ? "" : " disabled"}>${esc(i)}</textarea>
      <div class="sms-tel muted small"><span id="smsN">${i.length} tekens${o > 1 ? ` · ${o} sms-delen per persoon` : ""}</span><button type="button" class="lnkb" data-sms="vn">{voornaam} invoegen</button></div></div>
    <div class="sms-act"><span><b id="smsCnt">${s.length}</b> ${s.length === 1 ? "ontvanger" : "ontvangers"}</span><button type="button" class="btn primary" data-sms="stuur"${n && e.aan && s.length && i.trim() ? "" : " disabled"}>${ic("mails")}Versturen</button></div>
   </div></div>
   <div class="panel"><div class="panel-h"><h2>Ontvangers</h2><span class="grow"></span>${a.list.length ? '<button type="button" class="btn sm ghost" data-sms="alle">Alles</button><button type="button" class="btn sm ghost" data-sms="geen">Niets</button>' : ""}</div>
    <div class="sms-l">${a.list.map((d) => `<label class="sms-r"><input type="checkbox" data-smsr="${esc(d.id)}"${SMS.uit.has(d.id) ? "" : " checked"}><span>${esc(d.naam)}</span><small>${esc(smsToon(d.nr))}</small></label>`).join("") || '<div class="empty">Niemand met een gsm-nummer in deze groep.</div>'}
    ${a.zonder.length ? `<div class="sms-z muted small">Geen gsm-nummer: ${a.zonder.map((d) => esc(d.naam)).join(", ")}</div>` : ""}</div></div></div>
   <div class="panel" style="margin-top:16px"><div class="panel-h"><h2>Verstuurd</h2></div><div class="list">${
     Object.values(l)
       .slice(0, 15)
       .map(
         (d) =>
           `<div class="li" style="padding:10px 16px;gap:12px"><div class="grow" style="min-width:0"><div class="trunc">${esc(d.tekst || "")}</div><div class="muted small">${esc(new Date(d.ts).toLocaleString("nl-BE", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }))} · ${esc(d.wie || "")}</div></div><span class="pill ${d.ok === d.n ? "ok" : "warn"}">${d.ok}/${d.n}</span></div>`,
       )
       .join("") || '<div class="empty">Nog niets verstuurd.</div>'
   }</div></div>`
    );
  },
})),
  document.addEventListener("change", (e) => {
    if (e.target.id === "smsG") {
      ((SMS.groep = e.target.value), (SMS.uit = new Set()), renderBody());
      return;
    }
    const t = e.target.closest && e.target.closest("[data-smsr]");
    t && (t.checked ? SMS.uit.delete(t.dataset.smsr) : SMS.uit.add(t.dataset.smsr), smsTel());
  }),
  document.addEventListener("input", (e) => {
    e.target.id === "smsT"
      ? ((SMS.tekst = e.target.value), smsTel())
      : e.target.id === "smsLos" &&
        ((SMS.los = e.target.value),
        clearTimeout(SMS.lt),
        (SMS.lt = setTimeout(() => {
          const t = e.target.selectionStart;
          renderBody();
          const a = $("#smsLos");
          a && (a.focus(), a.setSelectionRange(t, t));
        }, 700)));
  }));
function smsTel() {
  const e = smsGroepen(),
    t = e.find((l) => l.id === SMS.groep) || e[0],
    a = t.list.filter((l) => !SMS.uit.has(l.id)).length,
    n = SMS.tekst,
    s = smsDelen(smsVul(n, { voornaam: "Xxxxxxxx" })),
    i = $("#smsN");
  i && (i.textContent = `${n.length} tekens${s > 1 ? ` · ${s} sms-delen per persoon` : ""}`);
  const o = $("#smsCnt");
  o && (o.textContent = a);
  const r = document.querySelector('[data-sms="stuur"]');
  r && (r.disabled = !(canWrite && SMS.dienst && SMS.dienst.aan && a && n.trim()));
}
document.addEventListener("click", async (e) => {
  const t = e.target.closest("[data-sms]");
  if (!t) return;
  e.preventDefault();
  const a = t.dataset.sms,
    n = smsGroepen(),
    s = n.find((i) => i.id === SMS.groep) || n[0];
  if (a === "alle") {
    ((SMS.uit = new Set()), renderBody());
    return;
  }
  if (a === "geen") {
    ((SMS.uit = new Set(s.list.map((i) => i.id))), renderBody());
    return;
  }
  if (a === "vn") {
    const i = $("#smsT");
    if (!i) return;
    const o = i.selectionStart ?? i.value.length;
    ((i.value = i.value.slice(0, o) + "{voornaam}" + i.value.slice(i.selectionEnd ?? o)), (SMS.tekst = i.value), i.focus(), smsTel());
    return;
  }
  if (a === "stuur") {
    const i = s.list.filter((r) => !SMS.uit.has(r.id)),
      o = SMS.tekst.trim();
    if (!i.length || !o) return;
    confirmBox(
      `<b>${i.length}</b> ${i.length === 1 ? "sms" : "sms'en"} versturen naar <b>${esc(s.label)}</b>?<div class="muted small" style="margin-top:8px">Voorbeeld: ${esc(smsVul(o, i[0]))}</div>`,
      "Versturen",
      async () => {
        const r = "sms-" + Date.now().toString(36);
        let l = 0,
          d = 0;
        const c = [];
        toast("Bezig met versturen…");
        for (let u = 0; u < i.length; u += 40) {
          const p = i.slice(u, u + 40);
          try {
            const g = await api("/api/mail?f=sms", {
              method: "POST",
              body: JSON.stringify({
                module: "sms",
                batch: r,
                berichten: p.map((m) => ({ tel: m.nr, tekst: smsVul(o, m), label: m.naam })),
              }),
            });
            for (const m of g.resultaten || []) m.ok ? l++ : c.push(m);
            d += g.kost || 0;
          } catch (g) {
            c.push({ label: "(rest)", fout: g.message });
            break;
          }
        }
        ((SMS.log = null),
          (SMS.dienst = null),
          modal(
            "Sms versturen",
            `<p style="margin:0">${l} van ${i.length} ${i.length === 1 ? "sms" : "sms'en"} verstuurd${d ? ` (kost ${eur(d)})` : ""}.</p>${c.length ? `<ul style="margin:10px 0 0">${c.map((u) => `<li><b>${esc(u.label || "")}</b>: ${esc(u.fout || "")}</li>`).join("")}</ul>` : ""}`,
            '<button class="btn primary" data-act="closeModal">Sluiten</button>',
          ),
          l === i.length && (SMS.tekst = ""),
          renderBody());
      },
    );
  }
});
{
  const e = document.createElement("style");
  ((e.textContent = `.sms-tel{display:flex;justify-content:space-between;gap:10px;margin-top:4px}.lnkb{border:0;background:none;padding:0;font:inherit;color:var(--accent);cursor:pointer;text-decoration:underline}
.sms-act{display:flex;align-items:center;justify-content:space-between;gap:10px}.sms-l{max-height:none}.sms-r{display:grid;grid-template-columns:20px minmax(0,1fr) auto;gap:10px;align-items:center;padding:8px 16px;border-top:1px solid var(--line);cursor:pointer}
.sms-r:first-child{border-top:0}.sms-r input{accent-color:var(--accent);width:16px;height:16px}.sms-r small{color:var(--muted);font-variant-numeric:tabular-nums}.sms-z{padding:10px 16px;border-top:1px solid var(--line)}
@media(max-width:860px){.sms-g{grid-template-columns:1fr}}`),
    document.head.appendChild(e));
}
{
  const e = VIEWS.mails,
    t = function () {
      const a = e.apply(this, arguments),
        n = a.body;
      return (
        (a.title = "Communicatie"),
        (a.actions = ""),
        (a.body = function () {
          let s = String(n.apply(this, arguments));
          return (
            (s = s.replace(
              '<select class="sel ml-tpl"',
              `<button class="btn sm ml-kb" data-w data-act="mlNieuw" type="button" title="Nieuw sjabloon">${ic("plus")}Nieuw</button><select class="sel ml-tpl"`,
            )),
            canWrite &&
              (s = s.replace(
                '<h2>Ontvangers</h2><span class="grow"></span>',
                `<h2>Ontvangers</h2><span class="grow"></span><button class="btn sm ml-kb" data-act="mlLijstBeheer" type="button">${ic("leden")}Mailinglijsten</button>`,
              )),
            comTabs("mails") + s
          );
        }),
        a
      );
    };
  (Object.assign(t, e), (VIEWS.mails = t));
}
{
  const e = document.createElement("style");
  ((e.textContent = ".ml-kb{flex:none;white-space:nowrap}.ml-ed-p>.panel-h,.ml-ed-p+.panel>.panel-h{gap:8px}"),
    document.head.appendChild(e));
}
(ROUTES.some((e) => e[0] === "social") || ROUTES.push(["social", "Sociale media"]),
  delete NAV_ALIAS.social,
  (ICON.facebook = '<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M15.5 8h-1.6A2.4 2.4 0 0 0 11.5 10.4V20.5M9 13h5.5"/>'),
  (ICON.prul = '<path d="M4 7h16M9.5 7V4.5h5V7M6 7l1 13h10l1-13M10 11v6M14 11v6"/>'),
  (ICON.instagram =
    '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".6" fill="currentColor"/>'),
  (ICON.website = ICON.website || '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/>'));
function soKop(e) {
  e = String(e || "")
    .trim()
    .split(
      `
`,
    )[0]
    .trim();
  const t = e.match(/^(.{8,}?[.!?…])((?:\s*\p{Extended_Pictographic}\uFE0F?)*)(?=\s|$)/u);
  return (t ? t[1] + t[2] : e).slice(0, 120);
}
const SOC = { posts: null, kop: {}, laden: !1, ed: null, busy: !1 },
  SO_TAGS = "#vbha #brandweeraalst #brandweer #aalst #vriendenkring",
  soLeeg = () => ({
    id: null,
    tekst: "",
    titel: "",
    link: "",
    hashtags: SO_TAGS,
    fotos: [],
    kanalen: { facebook: !!SOC.kop.facebook, instagram: !!SOC.kop.instagram, website: !SOC.kop.facebook && !SOC.kop.instagram },
    webKnop: { aan: !1, label: "", url: "" },
    modus: "nu",
    plan: "",
  });
function soVanuit({ titel: e, datum: t, uur: a, locatie: n, info: s, link: i }) {
  const o = /^\d{4}-\d{2}-\d{2}$/.test(t || "")
      ? new Date(t + "T12:00:00").toLocaleDateString("nl-BE", { weekday: "long", day: "numeric", month: "long" })
      : "",
    r = [
      e,
      [o ? "📅 " + o + (a ? " om " + a : "") : "", n ? "📍 " + n : ""].filter(Boolean).join(`
`),
      s || "",
      i ? "Inschrijven of meer info via de link." : "",
    ].filter(Boolean).join(`

`);
  ((SOC.ed = {
    ...soLeeg(),
    titel: String(e || "").slice(0, 140),
    tekst: r.slice(0, 2200),
    link: i || "",
    kanalen: { facebook: SOC.kop.facebook !== !1, instagram: !1, website: !0 },
    webKnop: i ? { aan: !0, label: "Inschrijven", url: i } : { aan: !1, label: "", url: "" },
  }),
    closeModal(),
    (location.hash = "#social"),
    route() === "social" && renderBody(),
    toast("Post klaargezet. Voeg nog een foto toe als je ook op Instagram wil posten."));
}
const soBron = {
  kf: () => {
    const e = kfCfg();
    return { titel: "Kinderfeest", datum: e.datum, uur: e.tijd, locatie: e.locatie, info: e.info, link: "https://vbha.be/kinderfeest" };
  },
  bk: () => {
    const e = bkCfg();
    return { titel: "Banket", datum: e.datum, uur: e.uur, locatie: e.locatie, info: e.info, link: "https://vbha.be/banket" };
  },
  fu: () => {
    const e = fuCfg();
    return {
      titel: e.naam || "In Vier en Vlam",
      datum: e.datum,
      uur: e.deuren,
      locatie: e.locatie,
      info: e.info,
      link: "https://vbha.be/invierenvlam",
    };
  },
  fd: () => {
    const e = fdCfg();
    return { titel: e.titel, datum: e.datum, uur: e.uur, locatie: e.locatie, info: e.info, link: "https://vbha.be/familiedag" };
  },
  ag: () => ({
    titel: ($("#agT") || {}).value || "",
    datum: ($("#agD") || {}).value || "",
    uur: ($("#agU") || {}).value || "",
    locatie: ($("#agL") || {}).value || "",
    info: ($("#agI") || {}).value || "",
  }),
};
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-sopost]");
  if (!t) return;
  e.preventDefault();
  const a = soBron[t.dataset.sopost];
  a && soVanuit(a());
});
for (const [e, t] of [
  ["kinderfeest", "kf"],
  ["banket", "bk"],
  ["fuif", "fu"],
  ["familiedag", "fd"],
]) {
  const a = VIEWS[e];
  if (!a) continue;
  const n = function () {
    return a.apply(this, arguments);
  };
  (Object.assign(n, a), (VIEWS[e] = n));
}
const MO = { view: "nieuw", vers: !0, pv: null },
  moPv = () => !0;
function moSjablonen(e) {
  const t = mlTpls();
  return [...new Set([...ML_CATS, ...t.map((n) => n.categorie || "Algemeen")])]
    .filter((n) => t.some((s) => (s.categorie || "Algemeen") === n))
    .map(
      (n) =>
        `<div class="mo-sc">${esc(n)}</div>${t
          .filter((s) => (s.categorie || "Algemeen") === n)
          .map(
            (s) =>
              `<button type="button" class="mo-si${MO.view === "nieuw" && s.id === e.tplId ? " on" : ""}" data-mo="tpl" data-id="${esc(s.id)}" title="${esc(s.onderwerp || "")}">${esc(s.naam || "Zonder naam")}</button>`,
          )
          .join("")}`,
    )
    .join("");
}
function moZijbalk(e) {
  const t = (S.mailings && S.mailings.size) || 0;
  return `<aside class="mo-zb">${canWrite ? `<button type="button" class="btn primary mo-nw" data-mo="nieuw">${ic("plus")}Nieuwe mail</button>` : ""}
    <nav class="mo-mp"><button type="button" class="mo-si${MO.view === "nieuw" && !e.tplId ? " on" : ""}" data-mo="opstel">${ic("mails")}Opstellen</button><button type="button" class="mo-si${MO.view === "verzonden" ? " on" : ""}" data-mo="verzonden">${ic("upload")}Verzonden<small>${t || ""}</small></button></nav>
    <div class="mo-sl"><div class="mo-sk">Sjablonen</div>${moSjablonen(e) || '<div class="muted small" style="padding:4px 10px">Nog geen sjablonen.</div>'}</div>
    <select class="sel mo-zbm" data-change="mlTpl" aria-label="Sjabloon"><option value="">${e.tplId ? "Geen sjabloon" : "Sjabloon kiezen…"}</option>${mlTpls()
      .map((a) => `<option value="${esc(a.id)}"${a.id === e.tplId ? " selected" : ""}>${esc(a.naam || "Zonder naam")}</option>`)
      .join("")}</select></aside>`;
}
function moOpstel(e) {
  const t = canWrite ? "" : " disabled",
    a = groepen(),
    n = mlGroep(),
    s = e.uit,
    i = n.list.filter((m) => m.email),
    o = i.filter((m) => !s.has(String(m.email).toLowerCase())),
    r = [...new Set(a.map((m) => m.sect))],
    l = e.groep && a.find((m) => m.id === e.groep),
    d = MAILSMTP === null ? (mailSmtpLaad(), null) : MAILSMTP,
    c =
      e.opmaak === "huisstijl"
        ? mlEditor(e).replace(/<span class="help">[\s\S]*?<\/span>\s*$/, "")
        : `<textarea id="mlRaw" data-mlv="body" spellcheck="${e.isHtml ? "false" : "true"}" class="ml-raw"${t}>${esc(e.body)}</textarea>
      <div class="mo-raw muted small">${e.isHtml ? "Volledig HTML-bestand." : "Gewone tekst."} <button class="linkbtn" data-act="mlNaarHuisstijl"${t}>Omzetten naar huisstijl</button></div>`,
    u = o.length && canWrite && d && d.ingesteld,
    p = `<div class="mo-bk">${d && d.ingesteld ? `<button class="btn primary mo-send" data-act="mlSend"${u ? "" : " disabled"}>${ic("mails")}Verzenden</button><button class="btn" data-mo="test"${u ? "" : " disabled"}>Testmail</button>` : d ? '<span class="muted small">Rechtstreeks versturen is niet ingesteld.</span>' : ""}
    <span class="grow"></span><span class="ml-dirty" id="mlDirty">${e.dirty ? "Niet bewaard" : ""}</span>
    ${
      canWrite
        ? `<details class="mo-dd"><summary class="btn">Sjabloon ▾</summary><div class="mo-ddm">${e.tplId ? `<button type="button" data-act="mlSave"${e.dirty ? "" : " disabled"}>Sjabloon „${esc(e.naam)}" bijwerken</button><button type="button" data-mo="alsnieuw">Opslaan als nieuw sjabloon</button><button type="button" class="danger" data-act="mlDel">Sjabloon verwijderen</button>` : '<button type="button" data-mo="alsnieuw">Opslaan als sjabloon</button>'}
      <label for="mlFile">HTML-bestand laden</label><input type="file" id="mlFile" accept=".html,.htm,text/html" hidden><button type="button" data-act="mailZip"${i.length ? "" : " disabled"}>Concepten downloaden (.zip)</button><button type="button" data-act="mailCopy"${i.length ? "" : " disabled"}>Adressen kopiëren (BCC)</button></div></details>`
        : ""
    }</div>`,
    g = `<div class="mo-vl">
    <div class="mo-r"><span class="mo-l">Aan</span><span class="mo-v mo-aan"><select class="sel mo-gr" data-change="mlGroep" aria-label="Doelgroep">${r
      .map(
        (m) =>
          `<optgroup label="${esc(m)}">${a
            .filter((b) => b.sect === m)
            .map((b) => `<option value="${esc(b.id)}"${b.id === n.id ? " selected" : ""}>${esc(b.label)}</option>`)
            .join("")}</optgroup>`,
      )
      .join("")}</select>
      <button type="button" class="mo-n" data-mo="ont">${o.length} ${o.length === 1 ? "ontvanger" : "ontvangers"}${i.length > o.length ? ` · ${i.length - o.length} uitgezonderd` : ""} ›</button></span></div>
    ${n.id === "los" ? `<div class="mo-r"><span class="mo-l"></span><textarea id="mlLos" class="ml-los mo-v" placeholder="E-mailadressen, gescheiden door een komma of een nieuwe regel">${esc(UI.mailLos || "")}</textarea></div>` : ""}
    ${l && l.id !== n.id ? `<div class="mo-r"><span class="mo-l"></span><span class="mo-v ml-tip">Dit sjabloon is bedoeld voor <b>${esc(l.label)}</b>. <button class="linkbtn" data-act="mlGroepTpl">Die groep kiezen</button></span></div>` : ""}
    <div class="mo-r"><label class="mo-l" for="mOnd">Onderwerp</label><input id="mOnd" class="mo-v mo-ond" data-mlv="onderwerp" value="${esc(e.onderwerp)}"${t}></div>
    ${
      e.sys
        ? ""
        : `<div class="mo-r"><label class="mo-l" for="mBov">Bovenschrift</label><input id="mBov" class="mo-v mo-ond mo-bov" data-mlv="boven" value="${esc(e.boven || "")}" placeholder="Rood, bovenaan (bv. Banket)" maxlength="40"${t}></div>
    <div class="mo-r"><label class="mo-l" for="mTit">Titel</label><input id="mTit" class="mo-v mo-ond mo-tit" data-mlv="titel" value="${esc(e.titel || "")}" placeholder="Grote titel (bv. Banket {jaar})" maxlength="80"${t}></div>`
    }</div>`;
  return `<div class="mo-op${moPv() ? " met-pv" : ""}"><div class="panel mo-ed">${p}${ML_LAST ? `<div class="mo-prog" id="mailProg">${ML_LAST}</div>` : '<div id="mailProg"></div>'}${g}<div class="mo-inh">${c}</div></div>
    ${moPv() ? `<div class="panel mo-pv"><div class="panel-h"><h2>Voorbeeld</h2></div><div class="panel-b stack" style="gap:10px"><div class="ml-head" id="mHead"></div><div class="ml-prev${mlGsm() ? " gsm" : ""}"><iframe id="mlFrame" title="Voorbeeld van de mail" sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox"></iframe></div></div></div>` : ""}</div>
    ${mlNastuurUI()}`;
}
const MV = { auto: null, bezig: !1, f: "alle", n: 60, fout: null };
async function moAutoLaad() {
  if (!MV.bezig) {
    MV.bezig = !0;
    try {
      const { data: e, error: t } = await SB.from("logboek")
        .select("id,ts,nieuw")
        .eq("tabel", "mails")
        .order("id", { ascending: !1 })
        .limit(1e3);
      if (t) throw t;
      ((MV.auto = e || []), (MV.fout = null));
    } catch (e) {
      ((MV.auto = []), (MV.fout = e.message));
    } finally {
      MV.bezig = !1;
    }
    route() === "mails" && MO.view === "verzonden" && renderBody();
  }
}
function moVerzonden() {
  !MV.auto && !MV.bezig && setTimeout(moAutoLaad, 0);
  const e = (r) => {
      const l = new Date(r);
      return isNaN(l)
        ? ""
        : l.toLocaleDateString("nl-BE", { day: "numeric", month: "short", year: "numeric" }) +
            " " +
            l.toLocaleTimeString("nl-BE", { hour: "2-digit", minute: "2-digit" });
    },
    t = [...(S.mailings || new Map()).values()].map((r) => ({ soort: "zelf", d: String(r.datum || ""), m: r })),
    a = (MV.auto || []).map((r) => ({ soort: "auto", d: String(r.ts || ""), m: r.nieuw || {} })),
    n = [...(MV.f !== "auto" ? t : []), ...(MV.f !== "zelf" ? a : [])].sort((r, l) => l.d.localeCompare(r.d)),
    s = (r) => {
      const l = r.m;
      if (r.soort === "auto")
        return l.ok === !1 ? `<span class="pill warn" title="${esc(l.fout || "")}">mislukt</span>` : '<span class="pill ok">✓</span>';
      const d = (l.fout || []).length,
        c = Number(l.aantal) || 0,
        u = Number(l.ok) || 0;
      return l.bezig
        ? `<span class="pill info">bezig · ${c}</span>`
        : d
          ? `<span class="pill warn" title="${esc(d + " niet gelukt: " + (l.fout || []).slice(0, 20).join(", "))}">${u} / ${c}</span>`
          : `<span class="pill ok">✓ ${u || c}</span>`;
    },
    i = (r) => {
      const l = r.m,
        d = r.soort === "auto";
      return `<div class="ml-h"><div class="ml-hm"><b class="trunc">${esc(l.onderwerp || "(zonder onderwerp)")}</b>
    <span class="muted small trunc">${esc(e(r.d))} · ${d ? esc(l.aanNaam ? l.aanNaam + " <" + (l.aan || "") + ">" : l.aan || "") : esc(l.groep || "") + (l.aantal ? " (" + l.aantal + ")" : "")}</span></div>${d ? '<span class="mo-tag">automatisch</span>' : ""}${s(r)}</div>`;
    };
  return `<div class="panel ml-hist"><div class="panel-h"><h2>Verzonden</h2><span class="grow"></span>${`<div class="seg" role="group" aria-label="Filter">${[
    ["alle", "Alles"],
    ["zelf", "Zelf verstuurd"],
    ["auto", "Automatisch"],
  ]
    .map(([r, l]) => `<button type="button" class="${MV.f === r ? "on" : ""}" data-mvf="${r}">${l}</button>`)
    .join("")}</div>`}</div>
    ${MV.bezig && !MV.auto && MV.f !== "zelf" ? '<div class="laad" role="status"><span class="lader-c"></span><span class="sr">Laden</span></div>' : n.length ? `<div class="ml-hl">${n.slice(0, MV.n).map(i).join("")}</div>` : '<div class="empty">Nog niets verstuurd.</div>'}
    ${n.length > MV.n ? '<div style="padding:10px 16px;border-top:1px solid var(--line)"><button class="btn sm" data-mvf="meer">Meer tonen</button></div>' : ""}</div>`;
}
(document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-mvf]");
  t && (t.dataset.mvf === "meer" ? (MV.n += 100) : ((MV.f = t.dataset.mvf), (MV.n = 60)), renderBody());
}),
  addEventListener("hashchange", () => {
    route() !== "mails" && (MV.auto = null);
  }));
{
  const e = VIEWS.mails,
    t = function () {
      const a = e.apply(this, arguments);
      return (
        (a.title = "Mail en sms"),
        (a.actions = ""),
        (a.body = function () {
          const n = typeof comTabs == "function" ? comTabs("mails") : "";
          (UI.mlDev && delete UI.mlDev,
            MO.vers && ((MO.vers = !1), (!MAIL || !MAIL.dirty) && ((MAIL = mlVanTpl(null)), (UI.mailTpl = ""))));
          const s = mailState();
          return (
            n + `<div class="mo-w">${moZijbalk(s)}<div class="mo-hf">${MO.view === "verzonden" ? moVerzonden() : moOpstel(s)}</div></div>`
          );
        }),
        a
      );
    };
  (Object.assign(t, e), (VIEWS.mails = t));
}
function moOntvangers() {
  const e = mailState(),
    t = mlGroep(),
    a = e.uit,
    n = t.list.filter((i) => i.email),
    s = t.list.filter((i) => !i.email);
  (modal(
    `Ontvangers · ${esc(t.label)}`,
    `<div class="stack" style="gap:10px"><div class="mo-sam"><span id="moTel"></span><span class="grow"></span>${n.length > 1 ? '<button class="linkbtn" data-mo="alle">Iedereen</button><button class="linkbtn" data-mo="niemand">Niemand</button>' : ""}${canWrite ? `<button class="btn sm" data-act="mlLijstBeheer" type="button">${ic("leden")}Mailinglijsten</button>` : ""}</div>
    ${
      n.length
        ? `<div class="mo-rl">${n
            .map((i) => {
              const o = String(i.email).toLowerCase();
              return `<label><input type="checkbox" data-mluit="${esc(o)}"${a.has(o) ? "" : " checked"}><b class="trunc">${esc(i.label)}</b><span class="muted trunc">${esc(i.email)}</span></label>`;
            })
            .join("")}</div>`
        : '<div class="muted">Geen ontvangers met een e-mailadres.</div>'
    }
    ${
      s.length
        ? `<div class="muted small">${s.length} zonder e-mailadres: ${esc(
            s
              .slice(0, 12)
              .map((i) => i.label)
              .join(", "),
          )}${s.length > 12 ? "…" : ""}</div>`
        : ""
    }
    ${mlBlokUI(t).replace(/<div class="muted small" style="margin:2px 0 6px">[\s\S]*?<\/div>/, "")}</div>`,
    '<button class="btn primary" data-act="closeModal">Klaar</button>',
    { wide: !0 },
  ),
    moTel());
}
function moTel() {
  const e = mailState(),
    t = mlGroep().list.filter((s) => s.email),
    a = t.filter((s) => !e.uit.has(String(s.email).toLowerCase())).length,
    n = $("#moTel");
  n && (n.innerHTML = `<b>${a}</b> van ${t.length} geselecteerd`);
}
(document.addEventListener("change", (e) => {
  e.target.dataset && e.target.dataset.mluit !== void 0 && setTimeout(moTel, 0);
}),
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-mo]");
    if (!t || route() !== "mails") return;
    const a = t.dataset.mo,
      n = () => {
        MO.view = "nieuw";
      };
    if (a === "nieuw")
      return mlWissel(() => {
        ((MAIL = mlVanTpl(null)), (UI.mailTpl = ""), saveUI(), n(), render(!0));
      });
    if (a === "opstel") return (n(), renderBody());
    if (a === "tpl")
      return mlWissel(() => {
        (n(), mlKies(t.dataset.id));
      });
    if (a === "verzonden") {
      const s = $("#mlEd");
      return (s && MAIL && (MAIL.body = s.innerHTML), (MO.view = "verzonden"), (MV.auto = null), renderBody());
    }
    if (a === "pv") {
      const s = $("#mlEd");
      return (s && MAIL && (MAIL.body = s.innerHTML), (MO.pv = !moPv()), renderBody());
    }
    if (a === "ont") return moOntvangers();
    if (a === "test") {
      (modal(
        "Testmail",
        `<div class="form"><div class="fld full"><label for="mlTestAan">Naar</label><input id="mlTestAan" type="email" value="${esc(UI.mlTestAan || (ME ? ME.email : ""))}"></div></div>`,
        '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="moTest">Testmail sturen</button>',
      ),
        ($("#moTest").onclick = async () => {
          (await mlTest(), closeModal());
        }));
      return;
    }
    if (a === "alle" || a === "niemand") {
      const s = mailState();
      ((s.uit = new Set(
        a === "niemand"
          ? mlGroep()
              .list.filter((i) => i.email)
              .map((i) => String(i.email).toLowerCase())
          : [],
      )),
        (s.idx = 0),
        document.querySelectorAll("[data-mluit]").forEach((i) => (i.checked = a === "alle")),
        moTel(),
        renderBody());
      return;
    }
    if (a === "alsnieuw") {
      const s = t.closest("details");
      s && (s.open = !1);
      const i = mailState(),
        o = $("#mlEd");
      o && (i.body = o.innerHTML);
      const r = [...new Set([...ML_CATS, ...mlTpls().map((l) => l.categorie || "Algemeen")])];
      (modal(
        i.tplId ? "Opslaan als nieuw sjabloon" : "Opslaan als sjabloon",
        `<div class="form"><div class="fld full"><label for="moNaam">Naam</label><input id="moNaam" value="${esc(i.tplId ? i.naam + " (kopie)" : i.naam)}"></div>
      <div class="fld full"><label for="moCat">Categorie</label><select id="moCat" class="sel">${r.map((l) => `<option${l === i.categorie ? " selected" : ""}>${esc(l)}</option>`).join("")}</select></div></div>`,
        '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="moBew">Opslaan</button>',
      ),
        setTimeout(() => {
          const l = $("#moNaam");
          l && (l.focus(), l.select());
        }, 30),
        ($("#moBew").onclick = async () => {
          const l = $("#moNaam").value.trim();
          if (!l) {
            toast("Geef een naam.", !0);
            return;
          }
          ((i.naam = l), (i.categorie = $("#moCat").value), (i.tplId = ""), closeModal(), await mlBewaar(!1));
        }));
    }
  }),
  document.addEventListener("click", (e) => {
    const t = document.querySelector(".mo-dd[open]");
    t && !t.contains(e.target) && (t.open = !1);
  }),
  document.addEventListener(
    "change",
    (e) => {
      (e.target.id === "mlFile" && (MO.view = "nieuw"), e.target.classList && e.target.classList.contains("mo-zbm") && (MO.view = "nieuw"));
    },
    !0,
  ),
  addEventListener("hashchange", () => {
    route() !== "mails" && ((MO.view = "nieuw"), (MO.vers = !0));
  }));
{
  const e = document.createElement("style");
  ((e.textContent = `.mo-w{display:grid;grid-template-columns:220px minmax(0,1fr);gap:16px;align-items:start}
.mo-zb{position:sticky;top:12px;display:flex;flex-direction:column;gap:12px}.mo-nw{justify-content:center;width:100%}
.mo-mp,.mo-sl{display:flex;flex-direction:column;gap:2px}.mo-si{display:flex;align-items:center;gap:8px;width:100%;text-align:left;border:0;background:none;padding:7px 10px;border-radius:8px;font:500 14px/1.25 var(--f-body);color:var(--ink,#111);cursor:pointer;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mo-si:hover{background:var(--sunken,#eee)}.mo-si.on{background:var(--ink,#111);color:#fff}.mo-si svg{width:16px;height:16px;flex:none;stroke:currentColor;fill:none;stroke-width:1.8}.mo-si small{margin-left:auto;color:inherit;opacity:.6;font-size:12px}
.mo-sk{font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.05em;color:var(--muted);padding:6px 10px 2px;border-top:1px solid var(--line);margin-top:4px;padding-top:12px}
.mo-sc{font-size:11.5px;color:var(--muted);padding:8px 10px 2px}.mo-sl .mo-si{font-weight:400;padding:5px 10px 5px 16px}.mo-zbm{display:none}
.mo-op{display:grid;grid-template-columns:minmax(0,1fr);gap:16px;align-items:start}.mo-op.met-pv{grid-template-columns:minmax(0,1fr)}.mo-op>.panel{margin:0}.mo-pv{position:static}
.mo-bk{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:12px 16px;border-bottom:1px solid var(--line)}.mo-send{padding-inline:18px}.mo-bk .btn.on{background:var(--ink,#111);color:#fff;border-color:var(--ink,#111)}
.mo-prog:empty{display:none}.mo-prog{padding:10px 16px;border-bottom:1px solid var(--line)}
.mo-vl{border-bottom:1px solid var(--line)}.mo-r{display:grid;grid-template-columns:96px minmax(0,1fr);align-items:center;gap:8px;padding:6px 16px;border-top:1px solid var(--line)}.mo-r:first-child{border-top:0}
.mo-l{color:var(--muted);font-size:14px}.mo-v{min-width:0}.mo-aan{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.mo-aan .mo-gr{width:auto!important;flex:0 1 auto;max-width:min(100%,360px);border:0;background:var(--sunken,#f1f1f1);font-weight:500}
.mo-n{border:0;background:none;color:var(--accent);font:500 14px var(--f-body);cursor:pointer;padding:4px 2px}.mo-ond{border:0;outline:0;font:500 15px var(--f-body);padding:8px 0;background:none;width:100%}
.mo-inh{padding:12px 16px 16px}.mo-inh .ml-ed{min-height:340px}.mo-raw{margin-top:6px}
.mo-dd{position:relative}.mo-dd summary{list-style:none;cursor:pointer}.mo-dd summary::-webkit-details-marker{display:none}
.mo-ddm{position:absolute;right:0;top:calc(100% + 4px);z-index:20;background:var(--surface);border:1px solid var(--line);border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.12);padding:6px;min-width:250px;display:flex;flex-direction:column}
.mo-ddm button,.mo-ddm label{border:0;background:none;text-align:left;padding:8px 10px;border-radius:6px;font:400 14px var(--f-body);color:var(--ink,#111);cursor:pointer}.mo-ddm button:hover,.mo-ddm label:hover{background:var(--sunken,#eee)}.mo-ddm .danger{color:var(--accent)}.mo-ddm button:disabled{opacity:.45;cursor:default}
.ml-hist .ml-hm .trunc{max-width:none!important}.mo-tag{font-size:11.5px;color:var(--muted);border:1px solid var(--line);border-radius:999px;padding:1px 8px;margin-right:6px;white-space:nowrap}.mo-sam{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.mo-rl{max-height:55vh;overflow:auto;border:1px solid var(--line);border-radius:10px}
.mo-rl label{display:grid;grid-template-columns:18px minmax(0,1fr) minmax(0,1.2fr);gap:10px;align-items:center;padding:8px 12px;border-top:1px solid var(--line);cursor:pointer;font-size:14px}.mo-rl label:first-child{border-top:0}.mo-rl input{accent-color:var(--accent);width:16px;height:16px}.mo-rl b{font-weight:500}
@media(max-width:1100px){.mo-op.met-pv{grid-template-columns:1fr}.mo-pv{position:static}}
@media(max-width:860px){.mo-w{grid-template-columns:1fr}.mo-zb{position:static;flex-direction:row;flex-wrap:wrap;align-items:center;gap:8px}.mo-nw{width:auto}.mo-mp{flex-direction:row}.mo-mp .mo-si{width:auto}.mo-sl{display:none}.mo-zbm{display:block;flex:1;min-width:150px}
.mo-r{grid-template-columns:76px minmax(0,1fr);padding:6px 12px}.mo-bk{padding:10px 12px}.mo-inh{padding:10px 12px 12px}.mo-rl label{grid-template-columns:18px minmax(0,1fr)}.mo-rl label span{grid-column:2}}`),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent =
    ".mo-bov{color:var(--accent)!important;font-weight:700;text-transform:uppercase;letter-spacing:.08em;font-size:12.5px!important}.mo-tit{font-weight:700;font-size:16px!important}"),
    document.head.appendChild(e));
}

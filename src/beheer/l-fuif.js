function fuLijst() {
  const a = fuJaar();
  return [...S.tickets.values()]
    .filter((n) => Number(n.jaar) === a)
    .sort((n, s) => String(s.aangemeld || "").localeCompare(String(n.aangemeld || "")));
}
function fuStats() {
  const a = fuLijst(),
    n = a.filter((i) => i.bron !== "kassa"),
    s = n.filter((i) => i.status === "betaald"),
    t = (typeof kaTrans == "function" ? kaTrans("fuif", fuJaar()) : []).filter((i) => i.status === "betaald"),
    c = t.reduce((i, l) => i + (l.items || []).filter((g) => g.inkom).reduce((g, b) => g + (Number(b.aantal) || 0), 0), 0),
    r = t.filter((i) => i.betaalwijze !== "cash").reduce((i, l) => i + (Number(l.bedrag) || 0), 0),
    o = t.filter((i) => i.betaalwijze === "cash").reduce((i, l) => i + (Number(l.bedrag) || 0), 0),
    d = new Map();
  for (const i of t)
    for (const l of i.items || [])
      if (!l.inkom && /drank/i.test(l.naam)) {
        const g = Number(l.prijs);
        d.set(g, (d.get(g) || 0) + l.aantal);
      }
  const e = s.reduce((i, l) => i + (l.tickets || []).filter((g) => !fuDrank(g)).length, 0),
    u = s.reduce((i, l) => i + (l.tickets || []).filter((g) => g.gescand && !fuDrank(g)).length, 0),
    m = new Map();
  let k = 0,
    p = 0,
    f = 0;
  for (const i of s)
    for (const l of i.drank || [])
      (m.set(l.waarde, (m.get(l.waarde) || 0) + l.aantal),
        (k += l.aantal * l.waarde),
        i.bron !== "sponsor" && (f += l.aantal * (l.waarde - l.prijs)));
  for (const i of s) p += (i.tickets || []).filter((l) => fuDrank(l) && l.gescand).length;
  const v = new Map();
  for (const i of s)
    if (i.via && i.via.lidId) {
      const l = i.via.lidId;
      v.set(l, (v.get(l) || 0) + (i.tickets || []).filter((g) => !fuDrank(g)).length);
    }
  return {
    L: n,
    B: s,
    K: t,
    kT: c,
    kBc: r,
    kCash: o,
    kDk: d,
    tk: e,
    bin: u,
    dk: m,
    dkW: k,
    dkB: p,
    dkKort: f,
    omzet: s.reduce((i, l) => i + (Number(l.bedrag) || 0), 0),
    via: v,
  };
}
((VIEWS.fuif = () => ({
  title: fuCfg().naam || "In Vier en Vlam",
  sub: "Tickets fuif",
  actions: `<a class="btn" href="/invierenvlam" target="_blank" rel="noopener" title="Openbare ticketpagina">${ic("link")}Ticketpagina${(() => {
    const a = fuStatus(fuCfg());
    return `<span class="fu-dot ${a.k === "open" ? "open" : ""}" title="${esc(a.t)}" aria-label="${esc(a.t)}"></span>`;
  })()}</a>${typeof ADM != "function" || ADM() ? `<button class="btn iconbtn" data-fu="inst" aria-label="Instellingen fuif" title="Instellingen fuif">${ic("instellingen")}</button>` : ""}`,
  body() {
    const a = fuCfg(),
      n = fuStats(),
      s = norm(FU.q);
    let t = (FU.alles ? n.L : n.L.filter((e) => e.status === "betaald" || e.status === "wacht")).filter((e) => e.status !== "uitgenodigd");
    s &&
      (t = t.filter((e) =>
        norm(
          [fuNaam(e), e.email, e.adres, e.via && (e.via.naam || e.via.tekst), ...(e.tickets || []).map((u) => u.code)].join(" "),
        ).includes(s),
      ));
    const c = [...n.via.entries()]
        .map(([e, u]) => ({ l: S.leden.get(e), n: u }))
        .filter((e) => e.l)
        .sort((e, u) => u.n - e.n),
      r = n.B.filter((e) => e.via && e.via.tekst && !e.via.lidId),
      o = fuStatus(a),
      d = fuGebruik(n);
    return `<div class="tiles">
      <div class="tile hero"><span class="lbl">Tickets verkocht</span><span class="val">${n.tk - d.sp.t - d.gast.t + n.kT}${a.max ? `<small style="font-size:.5em;color:var(--muted)"> / ${a.max} online</small>` : ""}</span>${d.sp.t + d.gast.t ? `<span class="hint">+ ${d.sp.t + d.gast.t} gratis (sponsors en genodigden)</span>` : ""}</div>
      <div class="tile"><span class="lbl">Ontvangen</span><span class="val">${fuEur(n.omzet + n.kBc + n.kCash)}</span></div>
      <div class="tile"><span class="lbl">Inkom</span><span class="val">${n.bin + n.kT}</span></div>
      <div class="tile"><span class="lbl">Drankkaarten</span><span class="val">${[...n.dk.values(), ...n.kDk.values()].reduce((e, u) => e + u, 0)}</span></div></div>
      ${fuGebruikHtml(d)}
        ${r.length ? `<div class="note">${r.length} ${r.length === 1 ? "bestelling vermeldt" : "bestellingen vermelden"} een lid dat we niet automatisch vonden. Open de bestelling en kies het juiste lid, dan tellen de tickets mee in het puntensysteem.</div>` : ""}
    <div class="grid g2" style="align-items:start">
    <div class="panel" style="min-width:0"><div class="panel-h"><h2>Bestellingen</h2></div>
      <div class="panel-b uni-zoekrij"><div class="search">${ic("search")}<input id="fuQ" data-fuq placeholder="Zoeken" value="${esc(FU.q)}"></div><div class="seg"><button type="button" class="${FU.alles ? "" : "on"}" data-fualles="0">Betaald</button><button type="button" class="${FU.alles ? "on" : ""}" data-fualles="1">Alle</button></div></div>
      <div class="mlist altijd" role="list">${
        t
          .map((e) => {
            const [u, m] =
                e.bron === "sponsor" && e.status === "betaald"
                  ? ["info", "Sponsor"]
                  : e.bron === "genodigde" && e.status === "betaald"
                    ? ["info", "Genodigde"]
                    : FU_ST[e.status] || ["neutral", e.status],
              k = (e.tickets || []).filter((f) => f.gescand && !fuDrank(f)).length,
              p = (e.drank || []).reduce((f, v) => f + v.aantal, 0);
            return `<button type="button" class="ml-row" role="listitem" data-fu="toon" data-id="${esc(e.id)}"><span class="ml-m"><span class="ml-n"><b>${esc(fuNaam(e))}</b></span><span class="ml-s">${e.aantal || 0} ${e.aantal == 1 ? "ticket" : "tickets"}${p ? ` + ${p} ${p == 1 ? "drankkaart" : "drankkaarten"}` : ""}${e.via && (e.via.naam || e.via.tekst) ? ` · via ${esc(e.via.naam || e.via.tekst)}${e.via.lidId ? "" : " (?)"}` : ""}${k ? ` · ${k} binnen` : ""} · ${esc(fmtDate(String(e.aangemeld || "").slice(0, 10)))}</span></span><span class="pill ${u}">${m}</span><span class="ml-chev" aria-hidden="true">›</span></button>`;
          })
          .join("") || `<div class="empty">${s ? "Niets gevonden." : "Nog geen bestellingen."}</div>`
      }</div></div>
    <div class="stack" style="gap:16px;min-width:0">
    ${fgPaneel()}
    <div class="panel" style="min-width:0"><div class="panel-h"><h2>Verkocht via leden</h2></div><div class="panel-b">${c.length ? `<div class="stack" style="gap:6px">${c.map((e) => `<div style="display:flex;justify-content:space-between;gap:10px"><span>${esc(naamVol(e.l))}</span><b>${e.n}</b></div>`).join("")}</div>` : '<div class="muted small">Nog geen tickets via een lid verkocht.</div>'}</div></div></div>
    </div>`;
  },
})),
  document.addEventListener("input", (a) => {
    if (a.target.matches("[data-fuq]")) {
      FU.q = a.target.value;
      const n = a.target.selectionStart;
      renderBody();
      const s = $("#fuQ");
      if (s) {
        s.focus();
        try {
          s.setSelectionRange(n, n);
        } catch {}
      }
    }
  }),
  document.addEventListener("click", (a) => {
    const n = a.target.closest("[data-fualles]");
    n && ((FU.alles = n.dataset.fualles === "1"), renderBody());
  }));
const fuKassaTot = (a) => (a.kassa && a.kassa.code ? (Date.parse(a.kassa.sinds || "") || 0) + 864e5 : 0);
function fuGebruik(a) {
  const n = () => ({ t: 0, ts: 0, d: 0, ds: 0, dw: 0, dwo: 0 }),
    s = n(),
    t = n(),
    c = n();
  for (const r of a.B) {
    const o = r.bron === "sponsor" ? t : r.bron === "genodigde" ? c : s;
    for (const d of r.tickets || [])
      fuDrank(d)
        ? (o.d++, (o.dw += Number(d.waarde) || 0), d.gescand ? o.ds++ : (o.dwo += Number(d.waarde) || 0))
        : (o.t++, d.gescand && o.ts++);
  }
  return { on: s, sp: t, gast: c };
}
function fuGebruikHtml(a) {
  const { on: n, sp: s, gast: t } = a;
  if (!n.t && !n.d && !s.t && !s.d && !t.t && !t.d) return "";
  const c = (r, o, d, e) =>
    o ? `<tr><td>${r}</td><td class="num">${o}</td><td class="num">${d}</td><td class="num"><b>${o - d}</b>${e || ""}</td></tr>` : "";
  return `<div class="panel" style="margin-top:16px"><div class="panel-h"><h2>Gebruik aan de kassa</h2><span class="grow"></span><span class="muted small">QR-codes die (nog) niet gescand werden</span></div><div class="tw"><table><thead><tr><th></th><th class="num">Aangemaakt</th><th class="num">Gescand</th><th class="num">Niet gebruikt</th></tr></thead><tbody>
   ${c("Tickets online", n.t, n.ts)}${c("Tickets sponsors", s.t, s.ts)}${c("Tickets genodigden", t.t, t.ts)}
   ${c("Drankkaarten online", n.d, n.ds, n.dwo ? ` <span class="muted small">(${fuEur(n.dwo)})</span>` : "")}${c("Drankkaarten sponsors", s.d, s.ds, s.dwo ? ` <span class="muted small">(${fuEur(s.dwo)})</span>` : "")}${c("Drankkaarten genodigden", t.d, t.ds, t.dwo ? ` <span class="muted small">(${fuEur(t.dwo)})</span>` : "")}
   </tbody></table></div></div>`;
}
const fgLijst = () =>
  fuLijst()
    .filter((a) => a.bron === "genodigde" && a.status !== "geannuleerd")
    .sort((a, n) => (a.organisatie || a.naam || "").localeCompare(n.organisatie || n.naam || "", "nl"));
function fgPaneel() {
  const a = fgLijst(),
    n = a.filter((t) => t.status === "betaald").length,
    s = typeof canWrite > "u" || canWrite;
  return `<div class="panel" style="min-width:0"><div class="panel-h"><h2>Genodigden</h2>${a.length ? `<span class="cnt">${n}/${a.length}</span>` : ""}<span class="grow"></span>${s ? `<button type="button" class="btn sm" data-fg="nieuw">${ic("plus")}Toevoegen</button>` : ""}</div>
   ${
     a.length
       ? `<div class="mlist altijd" role="list">${a
           .map((t) => {
             const c = (t.drank && t.drank[0] && t.drank[0].waarde) || 0,
               r = (t.tickets || []).filter((d) => d.gescand && !fuDrank(d)).length,
               o =
                 t.status === "betaald"
                   ? '<span class="pill ok">Aangevraagd</span>'
                   : t.uitnodiging
                     ? `<span class="pill warn" title="Uitnodiging gemaild op ${esc(fmtDate(String(t.uitnodiging.op).slice(0, 10)))}">Uitgenodigd</span>`
                     : '<span class="pill neutral">Niet gemaild</span>';
             return `<button type="button" class="ml-row" role="listitem" data-fg="toon" data-id="${esc(t.id)}"><span class="ml-m"><span class="ml-n"><b>${esc(fuNaam(t))}</b></span><span class="ml-s">${t.aantal || 0} ${t.aantal == 1 ? "ticket" : "tickets"}${c ? ` + drankkaart ${fuEur(c)}` : ""}${t.status === "betaald" && r ? ` · ${r} binnen` : ""}${t.status !== "betaald" && t.uitnodiging ? ` · gemaild ${esc(fmtDate(String(t.uitnodiging.op).slice(0, 10)))}` : ""}</span></span>${o}<span class="ml-chev" aria-hidden="true">›</span></button>`;
           })
           .join("")}</div>`
       : '<div class="panel-b"><p class="muted small" style="margin:0">Nodig bevriende vriendenkringen of sympathisanten uit.</p></div>'
   }</div>`;
}
function fgForm(a) {
  const n = !a;
  a = a || { aantal: 2, drank: [] };
  const s = (a.drank && a.drank[0] && a.drank[0].waarde) || 0,
    t = a.status === "betaald";
  if (
    (modal(
      n ? "Genodigde toevoegen" : fuNaam(a) || "Genodigde",
      `<form id="fgF" class="form">
   ${fld("fgO", "Organisatie (optioneel)", `<input id="fgO" name="organisatie" value="${esc(a.organisatie || "")}" placeholder="bv. Vriendenkring Brandweer Ninove">`, "full")}
   ${fld("fgV", "Voornaam", `<input id="fgV" name="voornaam" value="${esc(a.voornaam || "")}">`)}${fld("fgN", "Naam", `<input id="fgN" name="naam" value="${esc(a.naam || "")}">`)}
   ${fld("fgE", "E-mail *", `<input id="fgE" name="email" type="email" value="${esc(a.email || "")}">`, "full")}
   ${fld("fgA", "Gratis tickets", `<input id="fgA" name="aantal" type="number" min="0" max="50" inputmode="numeric" value="${esc(a.aantal ?? 2)}">`)}${fld("fgD", "Drankkaart (€, 0 = geen)", `<input id="fgD" name="drank" type="number" min="0" max="500" step="5" inputmode="decimal" value="${esc(s)}">`)}
   ${fld("fgB", "Persoonlijke boodschap in de mail (optioneel)", `<textarea id="fgB" name="boodschap" rows="3" placeholder="bv. Bedankt voor jullie hulp op onze opendeurdag!">${esc(a.boodschap || "")}</textarea>`, "full")}
   ${t ? `<p class="full note">Deze genodigde vroeg de tickets al aan op ${esc(fmtDate(String(a.betaaldOp || "").slice(0, 10)))}. Opnieuw mailen of annuleren kan via de bestelling.</p>` : a.uitnodiging ? `<p class="full muted small" style="margin:0">Uitnodiging gemaild op ${esc(fmtDate(String(a.uitnodiging.op).slice(0, 10)))} naar ${esc(a.uitnodiging.aan || "")}${a.uitnodiging.n > 1 ? ` (${a.uitnodiging.n} keer)` : ""}. Nog niet aangevraagd.</p>` : ""}
   <div class="err full" id="fgErr"></div></form>`,
      `${!n && !t ? '<button class="btn ghost danger" id="fgDel">Verwijderen</button><span class="grow"></span>' : ""}${t ? `<span class="grow"></span><button class="btn" data-fu="toon" data-id="${esc(a.id)}">Bestelling openen</button>` : `<button class="btn" id="fgOk">Bewaren</button><button class="btn primary" id="fgMail">${a.uitnodiging ? "Bewaren en opnieuw mailen" : "Bewaren en uitnodiging mailen"}</button>`}`,
    ),
    t)
  ) {
    $$("#fgF input,#fgF textarea").forEach((r) => (r.disabled = !0));
    return;
  }
  const c = async (r) => {
    const o = formData($("#fgF")),
      d = $("#fgErr");
    if (((d.textContent = ""), !o.organisatie.trim() && !o.voornaam.trim() && !o.naam.trim())) {
      d.textContent = "Vul een naam of organisatie in.";
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(o.email.trim())) {
      ((d.textContent = "Vul een geldig e-mailadres in."), $("#fgE").focus());
      return;
    }
    $$(".modal-f .btn").forEach((e) => (e.disabled = !0));
    try {
      const e = await api("/api/mail?f=fuif", {
        method: "POST",
        body: JSON.stringify({ actie: "gast", id: n ? "" : a.id, ...o, aantal: num(o.aantal), drank: num(o.drank), mail: r }),
      });
      (closeModal(),
        toast(
          r
            ? e.gemaild
              ? "Uitnodiging staat klaar en vertrekt binnen enkele minuten."
              : "Bewaard, maar de uitnodiging kon niet gemaild worden."
            : "Genodigde bewaard.",
        ));
    } catch (e) {
      ((d.textContent = e.message), $$(".modal-f .btn").forEach((u) => (u.disabled = !1)));
    }
  };
  (($("#fgOk").onclick = () => c(!1)),
    ($("#fgMail").onclick = () => c(!0)),
    n ||
      ($("#fgDel").onclick = () =>
        confirmBox(`Genodigde <b>${esc(fuNaam(a))}</b> verwijderen? Een al gemailde knop werkt dan niet meer.`, "Verwijderen", async () => {
          try {
            (await api("/api/mail?f=fuif", { method: "POST", body: JSON.stringify({ actie: "gastweg", id: a.id }) }),
              toast("Genodigde verwijderd."));
          } catch (r) {
            toast(r.message, !0);
          }
        })));
}
document.addEventListener(
  "click",
  (a) => {
    const n = a.target.closest("[data-fg]");
    if (n) {
      if ((a.preventDefault(), a.stopPropagation(), n.dataset.fg === "nieuw")) fgForm(null);
      else if (n.dataset.fg === "toon") {
        const s = S.tickets.get(n.dataset.id);
        s && fgForm(s);
      }
    }
  },
  !0,
);

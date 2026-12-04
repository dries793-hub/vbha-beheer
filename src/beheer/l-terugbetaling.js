function tbRij(t) {
  const e = t.data,
    [s, a] = TB_ST[t.status] || ["neutral", t.status],
    i = t.status === "betaald" ? tbBoeking(t) : null,
    n = [];
  return (
    tbVol() &&
      (t.status === "aangevraagd" &&
        n.push(`<button type="button" class="btn sm" data-tb="kopie" data-id="${esc(t.id)}">${ic("copy")}Link kopiëren</button>`),
      t.status === "ingediend" &&
        (n.push(`<button type="button" class="btn sm" data-tb="ok" data-id="${esc(t.id)}">${ic("check")}Goedkeuren en betalen</button>`),
        n.push(`<button type="button" class="btn sm ghost" data-tb="nee" data-id="${esc(t.id)}">Weigeren</button>`)),
      t.status === "goedgekeurd" &&
        (n.push(`<button type="button" class="btn sm" data-tb="betaal" data-id="${esc(t.id)}">${ic("qr")}Betalen</button>`),
        n.push(`<button type="button" class="btn sm ghost" data-tb="betaald" data-id="${esc(t.id)}">Op betaald zetten</button>`))),
    `<div class="tb-r"><div class="tb-m"><div class="tb-t"><button type="button" class="tb-nm" data-tb="detail" data-id="${esc(t.id)}">${esc(e.naam)}</button><span class="pill ${s}">${a}</span>${e.soort === "onkosten" ? '<span class="pill neutral">onkostennota</span>' : e.soort === "kaart" ? '<span class="pill neutral">kasticket bankkaart</span>' : ""}${e.geenBon ? '<span class="pill warn">zonder bewijsstuk</span>' : ""}</div>
    <div class="muted small">${esc(e.reden || "")}${e.datum ? " · " + fmtDate(e.datum) : ""}${
      e.iban
        ? " · " +
          esc(
            String(e.iban)
              .replace(/(.{4})/g, "$1 ")
              .trim(),
          )
        : ""
    }${e.ibanAnders ? ` · <b style="color:var(--bad,#b42318)">ander IBAN dan gekend (…${esc(e.ibanAnders)})</b>` : ""}${e.bon ? ` · <button type="button" class="lnkb" data-tb="bon" data-id="${esc(t.id)}">bewijsstuk</button>` : ""}</div>
    ${t.status === "betaald" ? `<div class="muted small">Betaald${e.betaaldOp ? " op " + fmtDate(String(e.betaaldOp).slice(0, 10)) : ""}${i ? " · transactie " + fmtDate(i.datum) : ""}</div>` : t.status === "geweigerd" && e.weigerReden ? `<div class="muted small">Reden: ${esc(e.weigerReden)}</div>` : ""}</div>
   <b class="tb-b">${eur(e.bedrag)}</b><div class="tb-a">${n.join("")}${tbKan(t) ? `<button type="button" class="iconbtn" data-tb="weg" data-id="${esc(t.id)}" title="Verwijderen" aria-label="Verwijderen">${ic("prul")}</button>` : ""}</div></div>`
  );
}
VIEWS.terug = () => ({
  title: "Terugbetalingen",
  actions: tbMag()
    ? `<button class="btn primary" data-tb="nieuw">${ic("plus")}Nieuwe terugbetaling</button>${tbVol() ? `<button class="btn iconbtn" data-tb="link" aria-label="Instellingen" title="Instellingen">${ic("instellingen")}</button>` : ""}`
    : "",
  body() {
    if (!tbMag()) return '<div class="panel"><div class="empty">Dit onderdeel is niet beschikbaar.</div></div>';
    if (!TB.lijst) return (tbLaad(), '<div class="laad" role="status"><span class="lader-c"></span><span class="sr">Laden</span></div>');
    const t = ["aangevraagd", "ingediend", "goedgekeurd", "wacht"],
      e = TB.lijst
        .filter(
          (a) =>
            TB.f === "alle" || (TB.f === "kaart" ? a.data.soort === "kaart" : TB.f === "open" ? t.includes(a.status) : a.status === TB.f),
        )
        .filter((a) => {
          const i = norm(TB.q || "");
          if (!i) return !0;
          const n = a.data || {};
          return norm([n.naam, n.reden, n.iban, String(n.bedrag || "").replace(".", ",")].join(" ")).includes(i);
        }),
      s = TB.lijst.filter((a) => a.status === "goedgekeurd").reduce((a, i) => a + num(i.data.bedrag), 0);
    return `<div class="bar fc-bar"><div class="search tb-zoek">${ic("search")}<input id="tbQ" type="search" placeholder="Zoek op naam, reden of bedrag" value="${esc(TB.q || "")}" autocomplete="off" aria-label="Zoek in de terugbetalingen"></div><div class="seg">${[
      ["open", "Open"],
      ["betaald", "Betaald"],
      ["geweigerd", "Geweigerd"],
      ...(TB.lijst.some((a) => a.data.soort === "kaart") ? [["kaart", "Kastickets"]] : []),
      ["alle", "Alle"],
    ]
      .map(([a, i]) => {
        const n = TB.lijst.filter(
          (d) => a === "alle" || (a === "kaart" ? d.data.soort === "kaart" : a === "open" ? t.includes(d.status) : d.status === a),
        ).length;
        return `<button type="button" data-tbf="${a}" class="${TB.f === a ? "on" : ""}">${i}${n ? ` <span class="tb-n">${n}</span>` : ""}</button>`;
      })
      .join("")}</div><span class="grow"></span>${s ? `<span class="muted">Nog te betalen: <b>${eur(s)}</b></span>` : ""}</div>
   <div class="panel">${e.length ? e.map(tbRij).join("") : `<div class="empty">${TB.q ? "Niets gevonden." : TB.f === "open" ? "Geen openstaande terugbetalingen." : "Niets gevonden."}</div>`}</div>`;
  },
});
{
  const t = document.createElement("style");
  ((t.textContent =
    "#fTb textarea{width:100%;font:inherit;resize:vertical;min-height:0;height:58px}.tb-up{display:flex;align-items:center;gap:10px;padding:11px 12px;border:1.5px dashed var(--line);border-radius:8px;cursor:pointer;color:var(--muted);font-size:14px}.tb-up svg{width:20px;height:20px;flex:none;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.tb-up.ok{border-style:solid;border-color:#18794a;color:#18794a}.tb-geen{display:flex;align-items:center;gap:8px;margin-top:10px;font-size:14px;font-weight:500;cursor:pointer}.tb-geen[hidden]{display:none}.tb-geen input{width:18px;height:18px;margin:0}#tbI.tb-okv{border-color:#18794a;background:#e3f4ea}"),
    document.head.appendChild(t));
}
{
  const t = VIEWS.terug;
  VIEWS.terug = function () {
    const e = t.apply(this, arguments),
      s = e.body;
    return (
      (e.body = function () {
        const a = s.apply(this, arguments);
        if (tbVol() && TB.lijst)
          for (const i of TB.lijst.filter((n) => n.data.nieuw && n.status === "goedgekeurd"))
            ((i.data.nieuw = !1), tbApi({ actie: "gezien", id: i.id }).catch(() => {}));
        return a;
      }),
      e
    );
  };
}
{
  const t = document.createElement("style");
  ((t.textContent = `.tb-r{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:14px;align-items:center;padding:12px 16px;border-top:1px solid var(--line)}.tb-r:first-child{border-top:0}
.tb-t{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.tb-b{font-variant-numeric:tabular-nums;white-space:nowrap}.tb-a{display:flex;gap:6px;align-items:center;flex-wrap:wrap;justify-content:flex-end}
.tb-a .iconbtn svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.8}.lnkb{border:0;background:none;padding:0;font:inherit;color:var(--accent);cursor:pointer;text-decoration:underline}
.tb-lk{display:flex;gap:8px}.tb-sh{display:grid;grid-template-columns:auto minmax(0,1fr);gap:16px;margin-top:16px;padding-top:14px;border-top:1px solid var(--line)}.tb-blk{display:flex;flex-direction:column;gap:6px;min-width:0}.tb-blk .lbl{font-size:12.5px;font-weight:600;color:var(--muted)}.tb-blk>.btn{align-self:flex-start}@media(max-width:560px){.tb-sh{grid-template-columns:1fr}}.tb-ml{display:flex;gap:6px;flex:1;min-width:0}.tb-ml input{flex:1;min-width:0}.tb-lk input{flex:1;min-width:0}
.tb-qr{display:grid;grid-template-columns:240px minmax(0,1fr);gap:20px;align-items:start}
@media(max-width:700px){.tb-r{grid-template-columns:minmax(0,1fr) auto}.tb-a{grid-column:1/-1;justify-content:flex-start}.tb-qr{grid-template-columns:1fr}}`),
    document.head.appendChild(t));
}
{
  const t = document.createElement("style");
  ((t.textContent = `.tb-nm{border:0;background:none;padding:0;font:inherit;font-weight:700;color:var(--ink);cursor:pointer}.tb-nm:hover{color:var(--accent);text-decoration:underline}
.tb-dh{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:14px}.tb-h{display:flex;flex-direction:column;gap:4px;font-size:13.5px}.tb-h div{display:grid;grid-template-columns:150px minmax(0,1fr);gap:10px}`),
    document.head.appendChild(t));
}
{
  const t = document.createElement("style");
  ((t.textContent = ".tb-ib{display:flex;gap:6px}.tb-ib input{flex:1;min-width:0}"), document.head.appendChild(t));
}
document.addEventListener("input", (t) => {
  t.target.id === "tbQ" &&
    ((TB.q = t.target.value),
    clearTimeout(TB.qt),
    (TB.qt = setTimeout(() => {
      const e = t.target.selectionStart;
      renderBody();
      const s = $("#tbQ");
      if (s) {
        s.focus();
        try {
          s.setSelectionRange(e, e);
        } catch {}
      }
    }, 200)));
});
{
  const t = document.createElement("style");
  ((t.textContent =
    ".fc-bar .tb-zoek{flex:1 1 220px;max-width:340px;min-width:0}.fc-bar .tb-zoek input{width:100%}@media (max-width:640px){.fc-bar .tb-zoek{flex-basis:100%;max-width:none}}"),
    document.head.appendChild(t));
}

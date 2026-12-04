function shTegel(t, e, n, a) {
  const r = SHF.sel && SHF.sel.id === e.id && SHF.sel.van === n;
  return `<div class="sh-tg${e.lid ? "" : " ext"}${r ? " sel" : ""}${a ? " dub" : ""}" ${canWrite ? 'draggable="true" tabindex="0"' : ""} data-hid="${esc(e.id)}" data-van="${esc(n)}" title="${esc(e.naam + (e.telTxt ? " · " + e.telTxt : "") + (e.info ? " · " + e.info : ""))}">
    <span class="sh-av">${esc((e.voornaam || e.naam || "?").charAt(0).toUpperCase())}</span><span class="sh-tn"><b>${esc(e.naam)}</b><small>${e.lid ? "" : "geen lid" + (e.info ? " · " + esc(e.info) : "")}${e.tel ? "" : `${e.lid ? "" : " · "}<span class="sh-nonr">geen gsm</span>`}</small></span>
    ${canWrite ? `<button type="button" class="sh-tm" data-shmulti="${esc(e.id)}" aria-label="Shiften van ${esc(e.naam)} kiezen" title="Op meerdere shifts">${ic("shiften")}</button>` : ""}
    ${canWrite ? `<button type="button" class="sh-tx" data-shx="${esc(e.id)}" data-van="${esc(n)}" aria-label="${n === "pool" ? "Helper verwijderen" : "Terug naar de pool"}" title="${n === "pool" ? "Helper verwijderen" : "Terug naar de pool"}">${ic("x")}</button>` : ""}</div>`;
}
((VIEWS.shiften = () => ({
  title: "Shiften",
  sub: "Wie helpt waar en wanneer",
  actions:
    '<button class="btn" data-sh="print">' +
    ic("download") +
    "Afdrukken</button>" +
    (canWrite
      ? '<button class="btn primary" data-sh="nieuw">' +
        ic("plus") +
        'Shift toevoegen</button><button class="btn iconbtn" data-sh="instellingen" title="Instellingen shiften" aria-label="Instellingen shiften">' +
        ic("instellingen") +
        "</button>"
      : ""),
  body() {
    const t = shActs(),
      e = shAct();
    if (!e)
      return '<div class="panel"><div class="empty">Er is nog geen activiteit voor de shiften. Open de activiteit in de <a href="#agenda">Agenda</a> en vink <b>Gebruiken in shiften</b> aan.</div></div>';
    const n = e.shiften || [],
      a = shPool(e),
      r = shIngedeeld(e),
      i = a
        .filter((s) => !r.has(s))
        .map((s) => shHelper(e, s))
        .filter(Boolean)
        .sort((s, l) => s.naam.localeCompare(l.naam, "nl")),
      d = [...S.leden.values()].filter((s) => !s.geenLid).sort((s, l) => naamVol(s).localeCompare(naamVol(l), "nl")),
      h = n.reduce((s, l) => s + (Number(l.nodig) || 0), 0),
      x = n.reduce((s, l) => s + (l.leden || []).length, 0);
    return `<div class="panel sh-poolp"><div class="panel-h sh-kop"><select class="sel" data-shkies aria-label="Activiteit">${t.map((s) => `<option value="${esc(s.id)}"${s.id === e.id ? " selected" : ""}>${esc(fmtDate(s.datum) + " · " + (s.titel || "Activiteit"))}${s.toekomst ? "" : " – voorbij"}</option>`).join("")}</select>
      <div class="sh-info"><b>${esc(e.titel || "Activiteit")}</b><span>${esc([fmtDate(e.datum), e.uur, e.locatie].filter(Boolean).join(" · "))}</span></div>
      <div class="sh-cnt"><span><b>${a.length}</b> helpers</span><span><b>${x}</b>${h ? " / " + h : ""} plaatsen ingevuld</span></div></div>
      <div class="panel-b"><div class="sh-hl"><b>Helpers</b><span class="muted small">${i.length ? i.length + " nog niet ingedeeld" : a.length ? "iedereen is ingedeeld" : ""}</span></div>${canWrite ? `<div class="sh-add"><input list="shLeden" data-shadd placeholder="Naam van een lid of iemand anders (bv. partner)…" aria-label="Helper toevoegen"><button class="btn" data-sh="add">${ic("plus")}Helper</button></div>` : ""}
      <div class="sh-zone sh-pool" data-zone="pool">${i.map((s) => shTegel(e, s, "pool")).join("") || `<span class="sh-hint">${a.length ? "Sleep een tegel hierheen om iemand uit een shift te halen." : "Voeg hierboven de helpers toe. Daarna sleep je ze naar een shift."}</span>`}</div></div></div>
    <datalist id="shLeden">${d.map((s) => `<option value="${esc(naamVol(s))}">`).join("")}</datalist>
    ${
      n.length
        ? `<div class="sh-bord">${n
            .map((s) => {
              const l = (s.leden || []).map((o) => shHelper(e, o)).filter(Boolean),
                c = Number(s.nodig) || 0,
                g = c && l.length >= c;
              return `<div class="sh-kol" data-shid="${esc(s.id)}"><div class="sh-kh"><div class="sh-kt"><b>${esc(s.taak || "Shift")}</b><small>${esc(s.van && s.tot ? s.van + " – " + s.tot : s.van || "")}</small></div>
        <span class="sh-pl ${c ? (g ? "ok" : "warn") : ""}">${l.length}${c ? " / " + c : ""}</span>
        ${l.some((o) => o.tel) ? `<button type="button" class="btn sm iconbtn" data-sh="sms" title="Sms naar deze shift" aria-label="Sms naar ${esc(s.taak || "deze shift")}">${ic("mails")}</button>` : ""}
        ${canWrite ? `<button type="button" class="btn sm iconbtn" data-sh="bewerk" title="Shift wijzigen" aria-label="Shift wijzigen">${ic("potlood")}</button>` : ""}</div>
        <div class="sh-zone" data-zone="${esc(s.id)}">${l.map((o) => shTegel(e, o, s.id, (r.get(o.id) || []).length > 1)).join("") || '<span class="sh-hint">Sleep helpers hierheen</span>'}</div>
        </div>`;
            })
            .join("")}</div>`
        : `<div class="panel"><div class="empty">Nog geen shiften voor deze activiteit. Maak per taak of locatie een shift, bv. Bar, Kassa of Opbouw.${canWrite ? `<div style="margin-top:12px"><button class="btn primary" data-sh="nieuw">${ic("plus")}Shift toevoegen</button></div>` : ""}</div></div>`
    }
`;
  },
})),
  document.addEventListener("dragend", (t) => {
    (document.body.classList.remove("sh-sleept"),
      $$(".sh-tg.drag").forEach((e) => e.classList.remove("drag")),
      $$(".sh-zone.over").forEach((e) => e.classList.remove("over")));
  }),
  document.addEventListener("dragover", (t) => {
    const e = t.target.closest && t.target.closest(".sh-zone,.sh-kol");
    if (!e || !document.body.classList.contains("sh-sleept")) return;
    t.preventDefault();
    const n = e.matches(".sh-zone") ? e : e.querySelector(".sh-zone");
    ($$(".sh-zone.over").forEach((a) => {
      a !== n && a.classList.remove("over");
    }),
      n.classList.add("over"));
  }),
  document.addEventListener("drop", (t) => {
    const e = t.target.closest && t.target.closest(".sh-zone,.sh-kol");
    if (!e) return;
    const n = t.dataTransfer && t.dataTransfer.getData("text/vbha-helper");
    if (!n) return;
    t.preventDefault();
    const a = e.matches(".sh-zone") ? e : e.querySelector(".sh-zone");
    a.classList.remove("over");
    const r = JSON.parse(n);
    shVerplaats(r.id, r.van, a.dataset.zone);
  }),
  document.addEventListener("click", async (t) => {
    const e = t.target.closest("[data-shx]");
    if (!e || !canWrite) return;
    (t.preventDefault(), t.stopPropagation());
    const n = shAct(),
      a = e.dataset.shx,
      r = e.dataset.van;
    if (r !== "pool") {
      await shVerplaats(a, r, "pool");
      return;
    }
    const i = shHelper(n, a);
    confirmBox(
      `<b>${esc(i ? i.naam : "Deze helper")}</b> verwijderen als helper voor ${esc(n.titel || "deze activiteit")}?`,
      "Verwijderen",
      async () => {
        (closeModal(),
          await shBewaar(n, {
            helpers: shPool(n).filter((d) => d !== a),
            shiften: (n.shiften || []).map((d) => ({ ...d, leden: (d.leden || []).filter((h) => h !== a) })),
            extern: (n.extern || []).filter((d) => d.id !== a),
          }));
      },
    );
  }),
  document.addEventListener("keydown", (t) => {
    t.key === "Enter" && t.target.dataset && t.target.dataset.shadd !== void 0 && (t.preventDefault(), shVoegToe());
  }),
  document.addEventListener("change", (t) => {
    t.target.dataset && t.target.dataset.shkies !== void 0 && ((SHF.id = t.target.value), (SHF.sel = null), renderBody());
  }));
{
  const t = document.createElement("style");
  ((t.textContent = `
.sh-kop{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:16px}.sh-kop .sel{max-width:320px}
.sh-info{display:flex;flex-direction:column;min-width:0;flex:1}.sh-info span{color:var(--muted);font-size:13.5px}
.sh-cnt{display:flex;gap:16px;color:var(--muted);font-size:13.5px}.sh-cnt b{color:var(--ink);font-size:16px;font-variant-numeric:tabular-nums}
.sh-add{display:flex;gap:8px;margin-bottom:12px}.sh-add input{flex:1;min-width:0;height:40px;padding:0 12px;border:1px solid var(--line-strong,#ccced2);border-radius:10px;font:inherit}
.sh-zone{display:flex;flex-wrap:wrap;gap:8px;align-content:flex-start;min-height:52px;padding:8px;border:1.5px dashed transparent;border-radius:12px;transition:border-color .12s,background .12s}
.sh-pool{background:var(--soft,#f6f6f7)}
.sh-sleept .sh-zone,.sh-kiest .sh-zone{border-color:var(--line-strong,#ccced2)}.sh-zone.over{border-color:var(--accent,#c0161f)!important;background:var(--accent-soft,#fcebec)}
.sh-kiest .sh-kol,.sh-kiest .sh-pool{cursor:pointer}
.sh-hint{color:var(--muted);font-size:13px;align-self:center;padding:6px}
.sh-bord{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:14px;align-items:start;margin:16px 0}
.sh-kol{background:var(--surface,#fff);border:1px solid var(--line);border-radius:14px;overflow:hidden;display:flex;flex-direction:column}
.sh-kh{display:flex;align-items:center;gap:6px;padding:12px 12px 10px 14px;border-bottom:1px solid var(--line)}.sh-kt{flex:1;min-width:0;display:flex;flex-direction:column}.sh-kt b{font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sh-kt small{color:var(--muted);font-size:12.5px}
.sh-kh .iconbtn svg{width:15px;height:15px}
.sh-pl{font-size:12.5px;font-weight:700;padding:3px 8px;border-radius:99px;background:var(--soft,#f1f1f2);color:var(--muted);font-variant-numeric:tabular-nums}.sh-pl.ok{background:#e8f6ee;color:#16733c}.sh-pl.warn{background:#fff4e5;color:#b45309}
.sh-kol .sh-zone{flex-direction:column;flex-wrap:nowrap;min-height:120px;margin:8px}.sh-kol .sh-tg{width:100%}
.sh-kf{font-size:12px;color:var(--muted);padding:0 14px 10px}
.sh-tg{display:flex;align-items:center;gap:9px;padding:7px 8px 7px 7px;background:var(--surface,#fff);border:1px solid var(--line-strong,#d9dadd);border-radius:10px;box-shadow:0 1px 2px rgba(0,0,0,.05);cursor:grab;user-select:none;max-width:100%;min-width:0;box-sizing:border-box}
.sh-pool .sh-tg{width:auto}
.sh-tg:hover{border-color:var(--ink)}.sh-tg.drag{opacity:.4}.sh-tg.sel{outline:2.5px solid var(--accent,#c0161f);outline-offset:1px}.sh-tg.dub{border-color:#f59e0b}
.sh-av{flex:none;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:var(--ink);color:#fff;font-size:12.5px;font-weight:700}
.sh-tg.ext .sh-av{background:#fff;color:var(--ink);border:1.5px dashed var(--ink)}
.sh-tn{flex:1;min-width:0;display:flex;flex-direction:column;line-height:1.2}.sh-tn b{font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sh-tn small{font-size:11.5px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sh-tn small:empty{display:none}
.sh-nonr{color:#b45309}
.sh-tx{flex:none;width:24px;height:24px;display:grid;place-items:center;border:0;background:none;color:var(--muted);border-radius:6px;cursor:pointer;opacity:.55}.sh-tx:hover{opacity:1;background:var(--soft,#f1f1f2);color:var(--bad,#b91c1c)}.sh-tx svg{width:13px;height:13px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round}
.sh-pt{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.sh-vb{background:var(--soft,#f4f4f5);border-radius:14px;padding:10px 12px;white-space:pre-wrap;font-size:14px}
.sh-sl{display:flex;flex-direction:column;gap:6px}.sh-sli{display:flex;align-items:center;gap:10px;padding:10px 12px;border:1px solid var(--line);border-radius:10px;text-decoration:none;color:var(--ink)}.sh-sli svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:1.8}.sh-sli span{flex:1}.sh-sli small{color:#16733c}.sh-sli.ok{background:#f1faf4;border-color:#bfe5cd}
@media (max-width:640px){.sh-kop .sel{max-width:none;width:100%}.sh-bord{grid-template-columns:1fr}}`),
    document.head.appendChild(t));
}
document.addEventListener("click", (t) => {
  const e = t.target.closest("[data-shtab]");
  e && ((SH_TAB[e.dataset.shtab] = !!e.dataset.v), renderBody());
});
{
  const t = document.createElement("style");
  ((t.textContent =
    ".sh-tab [data-shkies]{display:none}.sh-tabbar{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:0 0 12px}"),
    document.head.appendChild(t));
}
{
  const t = document.createElement("style");
  ((t.textContent = ".t24.fout{border-color:var(--bad,#b91c1c)}"), document.head.appendChild(t));
}
const shMin = (t) => {
    const e = /^(\d{1,2}):(\d{2})/.exec(String(t || ""));
    return e ? Number(e[1]) * 60 + Number(e[2]) : null;
  },
  shHHMM = (t) => (
    (t = ((Math.round(t) % 1440) + 1440) % 1440),
    String(Math.floor(t / 60)).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0")
  );
function shSpan(t) {
  const e = shMin(t.van);
  if (e == null) return null;
  let n = shMin(t.tot);
  return (n == null && (n = e + 60), n <= e && (n += 1440), { v: e, t: n });
}
const SHR_UUR = 56;
function shRooster(t) {
  const e = t.shiften || [],
    n = e.map((o) => ({ s: o, p: shSpan(o) })).filter((o) => o.p),
    a = e.filter((o) => !shSpan(o));
  if (!e.length)
    return `<div class="panel"><div class="empty">Nog geen shiften voor deze activiteit.${canWrite ? `<div style="margin-top:12px"><button class="btn primary" data-sh="nieuw">${ic("plus")}Shift toevoegen</button></div>` : ""}</div></div>`;
  const r = shMin(t.uur);
  let i = Math.min(...n.map((o) => o.p.v), r ?? 1 / 0),
    d = Math.max(...n.map((o) => o.p.t), r != null ? r + 240 : -1 / 0);
  (isFinite(i) || ((i = 480), (d = 1440)),
    (i = Math.max(0, Math.floor(i / 60) * 60 - 60)),
    (d = Math.min(2880, Math.ceil(d / 60) * 60 + 60)),
    d - i < 360 && (d = i + 360),
    (SHF.rr = { lo: i, hi: d }));
  const h = (o) => Math.round(((o - i) / 60) * SHR_UUR),
    x = h(d),
    s = new Map();
  for (const o of n.sort((u, m) => u.p.v - m.p.v)) {
    const u = String(o.s.taak || "Shift")
      .trim()
      .toLowerCase();
    s.has(u) || s.set(u, { naam: o.s.taak || "Shift", banen: [] });
    const m = s.get(u);
    let p = m.banen.find((f) => f[f.length - 1].p.t <= o.p.v);
    (p || ((p = []), m.banen.push(p)), p.push(o));
  }
  const l = [];
  for (let o = i; o <= d; o += 60) l.push(o);
  const c = (o, u, m) => {
      const p = o.s,
        f = (p.leden || []).map((b) => shHelper(t, b)).filter(Boolean),
        v = Number(p.nodig) || 0,
        k = v && f.length >= v;
      return `<div class="shr-b${canWrite ? " mag" : ""}" data-shrb="${esc(p.id)}" style="top:${h(o.p.v)}px;height:${h(i + o.p.t - o.p.v)}px;left:calc(${((u / m) * 100).toFixed(3)}% + 3px);width:calc(${(100 / m).toFixed(3)}% - 6px)" title="${esc((p.taak || "Shift") + " " + p.van + " – " + (p.tot || ""))}">
      ${canWrite ? '<span class="shr-h t" data-shrh="l"></span><span class="shr-h b" data-shrh="r"></span>' : ""}
      <div class="shr-in"><b>${esc(p.taak || "Shift")}</b><span class="shr-n ${v ? (k ? "ok" : "warn") : ""}">${f.length}${v ? " / " + v : ""}</span><span class="shr-t">${esc(shHHMM(o.p.v))} – ${esc(shHHMM(o.p.t))}</span>
      <small>${f.map((b) => esc(b.voornaam || b.naam)).join(", ")}</small></div></div>`;
    },
    g = [...s.values()];
  return `<div class="panel shr"><div class="shr-sc"><div class="shr-w" style="min-width:${56 + g.length * 170}px">
    <div class="shr-kop"><div class="shr-as"></div>${g.map((o) => `<div class="shr-kh">${esc(o.naam)}</div>`).join("")}</div>
    <div class="shr-lijf" style="height:${x}px"><div class="shr-as">${l.map((o) => `<span style="top:${h(o)}px">${shHHMM(o)}</span>`).join("")}</div>
      ${g.map((o) => `<div class="shr-k" data-shrk>${l.map((u) => `<i style="top:${h(u)}px"></i>`).join("")}${r != null ? `<em class="shr-ev" style="top:${h(r)}px" title="Start activiteit"></em>` : ""}${o.banen.map((u, m) => u.map((p) => c(p, m, o.banen.length)).join("")).join("")}</div>`).join("")}</div>
  </div></div></div>
  ${a.length ? `<div class="panel"><div class="panel-b"><span class="muted small">Zonder uren (niet op het rooster): </span>${a.map((o) => `<button class="btn sm" data-shredit="${esc(o.id)}">${esc(o.taak || "Shift")}</button>`).join(" ")}</div></div>` : ""}`;
}
{
  const t = VIEWS.shiften;
  ((VIEWS.shiften = function () {
    const e = t.apply(this, arguments),
      n = e.body;
    return (
      (e.body = function () {
        const a = String(n.apply(this, arguments)),
          r = shAct(),
          i = a.indexOf('<div class="panel sh-poolp">');
        if (!r || i < 0) return a;
        const d = `<div class="ka-tabs sh-wtabs" role="tablist"><button type="button" role="tab" data-shw="bord" class="${SHF.weerg === "rooster" ? "" : "on"}">Bord</button><button type="button" role="tab" data-shw="rooster" class="${SHF.weerg === "rooster" ? "on" : ""}">Rooster</button></div>`;
        if (SHF.weerg !== "rooster") return d + a;
        const h = a.indexOf('<div class="panel-b"><div class="sh-hl">', i);
        return d + a.slice(i, h) + "</div>" + shRooster(r);
      }),
      e
    );
  }),
    Object.assign(VIEWS.shiften, t));
}
(document.addEventListener("click", (t) => {
  const e = t.target.closest("[data-shw]");
  if (e) {
    ((SHF.weerg = e.dataset.shw), renderBody());
    return;
  }
  const n = t.target.closest("[data-shredit]");
  if (n && canWrite) {
    const a = shAct(),
      r = a && (a.shiften || []).find((i) => i.id === n.dataset.shredit);
    r && shForm(a, r);
  }
}),
  document.addEventListener("pointerdown", (t) => {
    const e = t.target.closest(".shr-b");
    if (!e || !canWrite || t.button > 0) return;
    const n = shAct(),
      a = n && (n.shiften || []).find((p) => p.id === e.dataset.shrb);
    if (!a) return;
    const r = shSpan(a),
      { lo: i, hi: d } = SHF.rr,
      h = 60 / SHR_UUR,
      x = (t.target.closest("[data-shrh]") || {}).dataset?.shrh || "m",
      s = t.clientY;
    let l = r.v,
      c = r.t,
      g = !1;
    (e.setPointerCapture(t.pointerId), e.classList.add("drag"), t.preventDefault());
    const o = () => {
        ((e.style.top = Math.round((l - i) / h) + "px"), (e.style.height = Math.round((c - l) / h) + "px"));
        const p = e.querySelector(".shr-t");
        p && (p.textContent = shHHMM(l) + " – " + shHHMM(c));
      },
      u = (p) => {
        const f = Math.round(((p.clientY - s) * h) / 15) * 15;
        Math.abs(p.clientY - s) > 4 && (g = !0);
        const v = r.t - r.v;
        (x === "m"
          ? ((l = Math.min(Math.max(i, r.v + f), d - v)), (c = l + v))
          : x === "l"
            ? ((l = Math.min(Math.max(i, r.v + f), r.t - 15)), (c = r.t))
            : ((c = Math.max(Math.min(d, r.t + f), r.v + 15)), (l = r.v)),
          o());
      },
      m = async () => {
        if (
          (e.removeEventListener("pointermove", u),
          e.removeEventListener("pointerup", m),
          e.removeEventListener("pointercancel", m),
          e.classList.remove("drag"),
          !g)
        ) {
          shForm(n, a);
          return;
        }
        if (l === r.v && c === r.t) return;
        const p = (n.shiften || [])
          .map((f) => (f.id === a.id ? { ...f, van: shHHMM(l), tot: shHHMM(c) } : f))
          .sort((f, v) => String(f.van || "").localeCompare(String(v.van || "")) || String(f.taak).localeCompare(String(v.taak), "nl"));
        try {
          (await shBewaar(n, { shiften: p }), toast(`${a.taak || "Shift"}: ${shHHMM(l)} – ${shHHMM(c)}`));
        } catch {
          toast("Bewaren lukte niet.", !0);
        }
        renderBody();
      };
    (e.addEventListener("pointermove", u), e.addEventListener("pointerup", m), e.addEventListener("pointercancel", m));
  }));
{
  const t = document.createElement("style");
  ((t.textContent = `
.sh-wtabs{margin:0 0 16px}.shr{padding:12px 0 8px}.shr-sc{overflow-x:auto;padding:0 12px}.shr-w{position:relative}
.shr-kop{display:flex;position:sticky;top:0;z-index:4;background:var(--surface,#fff)}.shr-kop .shr-as{flex:0 0 56px}.shr-kh{flex:1;min-width:150px;padding:6px 8px 8px;font-weight:700;font-size:14px;text-align:center;border-bottom:1px solid var(--line)}
.shr-lijf{display:flex;position:relative;margin:10px 0 12px}.shr-lijf>.shr-as{flex:0 0 56px;position:relative}.shr-lijf>.shr-as span{position:absolute;right:8px;transform:translateY(-50%);font-size:12px;color:var(--muted)}
.shr-k{flex:1;min-width:150px;position:relative;border-left:1px solid var(--line)}.shr-k:last-child{border-right:1px solid var(--line)}.shr-k i{position:absolute;left:0;right:0;border-top:1px dashed var(--line)}
.shr-ev{position:absolute;left:0;right:0;border-top:2px solid #c0161f;opacity:.5}
.shr-b{position:absolute;border-radius:10px;background:#fff;border:1px solid var(--line);border-top:4px solid #c0161f;box-shadow:0 1px 3px rgba(0,0,0,.08);overflow:hidden;touch-action:none;user-select:none;z-index:1}
.shr-b.mag{cursor:grab}.shr-b.drag{cursor:grabbing;box-shadow:0 6px 18px rgba(0,0,0,.18);z-index:3}
.shr-in{padding:5px 8px;display:grid;grid-template-columns:1fr auto;column-gap:6px;font-size:12.5px;line-height:1.3}
.shr-in b{font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.shr-t{grid-column:1/-1;color:var(--muted);white-space:nowrap}.shr-n{font-weight:700;font-size:12px}.shr-n.warn{color:#b45309}.shr-n.ok{color:#15803d}
.shr-in small{grid-column:1/-1;color:var(--muted);overflow-wrap:anywhere}
.shr-h{position:absolute;left:0;right:0;height:10px;z-index:2;cursor:ns-resize}.shr-h.t{top:-4px}.shr-h.b{bottom:0}.shr-h:hover{background:rgba(192,22,31,.15)}
.shr-tip{margin:0 16px}`),
    document.head.appendChild(t));
}
document.addEventListener("click", (t) => {
  const e = t.target.closest("[data-shmulti]");
  if (!e || !canWrite) return;
  t.stopPropagation();
  const n = shAct(),
    a = n && shHelper(n, e.dataset.shmulti);
  if (!a) return;
  const r = n.shiften || [];
  if (!r.length) {
    toast("Maak eerst een shift.", !0);
    return;
  }
  (modal(
    "Shiften van " + a.naam,
    `<p class="muted small" style="margin:0 0 10px">Duid alle shiften aan waarop ${esc(a.voornaam || a.naam)} komt werken.</p><div class="sh-ml">${r
      .map((i) => {
        const d = Number(i.nodig) || 0,
          h = (i.leden || []).length,
          x = (i.leden || []).includes(a.id);
        return `<label class="cbx sh-mli"><input type="checkbox" data-shmk="${esc(i.id)}"${x ? " checked" : ""}><span><b>${esc(i.taak || "Shift")}</b> <span class="muted">${esc(i.van && i.tot ? i.van + " – " + i.tot : i.van || "")}</span></span><span class="muted small">${h}${d ? " / " + d : ""}</span></label>`;
      })
      .join("")}</div>`,
    '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="shMkOk">Bewaren</button>',
  ),
    ($("#shMkOk").onclick = async () => {
      const i = new Set(
        $$("[data-shmk]")
          .filter((s) => s.checked)
          .map((s) => s.dataset.shmk),
      );
      closeModal();
      const d = S.activiteiten.get(n.id) || n,
        h = (d.shiften || []).map((s) => {
          let l = (s.leden || []).filter((c) => c !== a.id);
          return (i.has(s.id) && l.push(a.id), { ...s, leden: l });
        }),
        x = shPool(d);
      (x.includes(a.id) || x.push(a.id),
        await shBewaar(n, { shiften: h, helpers: x }),
        toast(
          i.size
            ? `${a.voornaam || a.naam} staat op ${i.size} ${i.size === 1 ? "shift" : "shiften"}.`
            : `${a.voornaam || a.naam} staat op geen enkele shift.`,
        ));
    }));
});
{
  const t = document.createElement("style");
  ((t.textContent = `.sh-tm{border:0;background:none;color:var(--muted);padding:4px;border-radius:6px;cursor:pointer;display:grid;place-items:center}.sh-tm:hover{background:var(--soft,#f2f2f3);color:var(--ink)}.sh-tm svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.sh-ml{display:flex;flex-direction:column;gap:6px}.sh-mli{display:flex!important;align-items:center;gap:10px;padding:10px 12px;border:1px solid var(--line);border-radius:10px}.sh-mli>span:nth-of-type(1){flex:1}`),
    document.head.appendChild(t));
}
{
  const t = document.createElement("style");
  ((t.textContent =
    ".sh-poolp>.sh-kop{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin:0}.sh-poolp>.sh-kop .sel{max-width:280px}.sh-poolp>.sh-kop .sh-cnt{margin-left:auto}.sh-hl{display:flex;align-items:baseline;gap:8px;margin:0 0 10px}.sh-hl b{font-size:15px}"),
    document.head.appendChild(t));
}
{
  const t = document.createElement("style");
  ((t.textContent = `@media(max-width:640px){.sh-poolp>.sh-kop{display:grid;grid-template-columns:minmax(0,1fr);gap:6px;padding:12px 14px}.sh-poolp>.sh-kop .sel{max-width:none;width:100%}
 .sh-poolp>.sh-kop .sh-info b{display:none}.sh-poolp>.sh-kop .sh-info span{font-size:13px}.sh-poolp>.sh-kop .sh-cnt{margin-left:0;gap:14px;font-size:13px}.sh-poolp>.sh-kop .sh-cnt b{font-size:15px}
 .sh-poolp .panel-b{padding:12px 14px}.sh-add{gap:8px}.sh-add input{min-width:0}.sh-pool .sh-hint{font-size:12.5px;padding:2px 4px}}`),
    document.head.appendChild(t));
}
{
  const t = document.createElement("style");
  ((t.textContent =
    ".sh-pk{display:flex;flex-direction:column;gap:10px}.sh-pko{display:flex;flex-direction:column;align-items:flex-start;gap:3px;padding:14px 16px;border:1px solid var(--line);border-radius:12px;background:var(--surface,#fff);cursor:pointer;text-align:left;font:inherit;color:inherit}.sh-pko:hover{border-color:var(--accent,#c0161f)}.sh-pko b{font-size:15px}.sh-pko small{color:var(--muted);font-size:13px}"),
    document.head.appendChild(t));
}

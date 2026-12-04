const kaJaar = (a) =>
  a === "fuif" && typeof fuJaar == "function" ? fuJaar() : (kaEigen(a) && Number(String(kaEigen(a).datum).slice(0, 4))) || JAAR;
function kaTot(a) {
  const s = a.filter((d) => d.status === "betaald"),
    n = new Map();
  let r = 0,
    i = 0,
    e = 0;
  for (const d of s) {
    for (const u of d.items || []) {
      const p = n.get(u.naam) || { n: 0, b: 0 };
      ((p.n += Number(u.aantal) || 0), (p.b += (Number(u.aantal) || 0) * (Number(u.prijs) || 0)), n.set(u.naam, p));
    }
    d.betaalwijze === "cash"
      ? (i += Number(d.bedrag) || 0)
      : d.betaalwijze === "sumup"
        ? (e += Number(d.bedrag) || 0)
        : (r += Number(d.bedrag) || 0);
  }
  return { B: s, per: n, bc: r, cash: i, kaart: e, tot: r + i + e };
}
document.addEventListener("click", (a) => {
  const s = a.target.closest("[data-katab]");
  s && ((KA_UI.tab[s.dataset.katab] = s.dataset.v), renderBody());
});
function kaTabBody(a, s) {
  const n = kaJaar(a),
    r = kaTrans(a, n),
    i = kaTot(r),
    e = kaCfg(),
    d = (kaActs()[e.actief] ? e.actief : "fuif") === a,
    u = kaAdm(),
    p = (t) => new Date(t).toLocaleString("nl-BE", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }),
    o = KA_UI.alles ? r : i.B,
    c = [...i.per.entries()].sort((t, l) => l[1].b - t[1].b);
  return `${
    s
      ? ""
      : `<div class="ka-kop"><div></div>
    <div class="ka-kop-b">${u ? `<button class="btn" data-ka="inst" data-act="${a}">${ic("instellingen")}Tegels en instellingen</button>` : ""}<button class="btn primary" data-ka="open" data-act="${a}">${ic("kassa")}Kassa openen</button></div></div>`
  }
  <div class="tiles"><div class="tile hero"><span class="lbl">Totaal kassa</span><span class="val">${kaEur(i.tot)}</span></div>
    <div class="tile"><span class="lbl">Bancontact</span><span class="val">${kaEur(i.bc)}</span></div>${i.kaart ? `<div class="tile"><span class="lbl">Kaart (SumUp)</span><span class="val">${kaEur(i.kaart)}</span></div>` : ""}
    <div class="tile"><span class="lbl">Cash</span><span class="val">${kaEur(i.cash)}</span></div></div>
  <div class="grid g2" style="align-items:start">
   ${kaTelPanel(a)}
   ${kaCashPanel(a)}
   ${(() => {
     const t = kaPerCat(a, i.B);
     return t.length > 1
       ? `<div class="panel" style="min-width:0"><div class="panel-h"><h2>Per categorie</h2></div><div class="panel-b"><div class="fu-ko">${t.map((l) => `<div class="ka-cr"><div class="ka-cr1"><span>${esc(l.cat)}</span><b>${kaEur(l.bc + l.cash)}</b></div><div class="muted small">${[l.bc ? "Bancontact " + kaEur(l.bc) : "", l.cash ? "cash " + kaEur(l.cash) : ""].filter(Boolean).join(" · ") || "—"}</div></div>`).join("")}</div></div></div>`
       : "";
   })()}
   <div class="panel" style="min-width:0"><div class="panel-h"><h2>Verkocht per tegel</h2></div><div class="panel-b">${c.length ? `<div class="fu-ko">${c.map(([t, l]) => `<div class="fu-kr"><span>${esc(t)}</span><span class="muted">${l.n}×</span><b>${kaEur(l.b)}</b></div>`).join("")}<div class="fu-kt tot"><span>Totaal</span><b>${kaEur(i.tot)}</b></div></div>` : '<div class="muted small">Nog niets verkocht.</div>'}</div></div>
   <div class="panel" style="min-width:0"><div class="panel-h"><h2>Transacties</h2><span class="grow"></span><label class="cbx small muted"><input type="checkbox" data-ka="alles"${KA_UI.alles ? " checked" : ""}>ook niet betaald</label></div><div class="panel-b" style="padding-top:4px">${
     o.length
       ? o
           .slice(0, 300)
           .map((t) => {
             const l = (t.items || []).map((k) => k.aantal + "× " + k.naam).join(", "),
               b =
                 t.status === "betaald"
                   ? ""
                   : ` <span class="pill ${t.status === "wacht" ? "warn" : "neutral"}">${t.status === "wacht" ? "betaling bezig" : "niet betaald"}</span>`;
             return `<div class="fu-trr"><div style="min-width:0"><b>${kaEur(t.bedrag)}</b> <span class="pill ${t.betaalwijze === "cash" ? "neutral" : "info"}">${t.betaalwijze === "cash" ? "Cash" : t.betaalwijze === "sumup" ? "Kaart (SumUp)" : "Bancontact"}</span>${b}${t.betaalwijze === "sumup" && t.sumupCheck ? ` <span class="pill warn" title="SumUp meldt deze betaling als ${esc(t.sumupCheck)}">⚠ niet bevestigd door SumUp</span>` : t.betaalwijze === "sumup" && t.sumupOk ? ' <span class="muted small" title="Nagekeken bij SumUp">✓ SumUp</span>' : ""}<div class="muted small" style="overflow-wrap:anywhere">${esc(p(t.betaaldOp || t.aangemeld))} · ${esc(l)}</div></div>${u ? `<button type="button" class="fu-x" data-ka="wis" data-id="${esc(t.id)}" aria-label="Transactie wissen" title="Transactie wissen">×</button>` : ""}</div>`;
           })
           .join("")
       : '<div class="muted small">Nog geen transacties.</div>'
   }</div></div>
  </div>`;
}
((VIEWS.jaarmarkt = () => ({
  title: "Jaarmarkt",
  sub: "Kassa jaarmarkt",
  actions: `${kaAdm() ? `<button class="btn iconbtn" data-ka="inst" data-act="jaarmarkt" aria-label="Instellingen kassa" title="Instellingen kassa">${ic("instellingen")}</button>` : ""}`,
  body() {
    return kaTabBody("jaarmarkt", !0);
  },
})),
  (VIEWS.kassa = () => ({
    title: "Kassa",
    sub: "Verkoop aan de kassa",
    actions: `<button class="btn primary" data-ka="open">${ic("kassa")}Kassa openen</button>${kaAdm() ? `<button class="btn iconbtn" data-ka="inst" aria-label="Instellingen kassa" title="Instellingen kassa">${ic("instellingen")}</button>` : ""}`,
    body() {
      const a = kaCfg(),
        s = kaActs()[a.actief] ? a.actief : "fuif",
        n = kaCode(),
        r = kaCodeTot(n);
      if (KA_UI.det && kaActs()[KA_UI.det]) {
        const e = KA_UI.det;
        return (
          `<div class="bar" style="margin-bottom:12px"><button type="button" class="btn" data-katerug>‹ Alle activiteiten</button><h2 style="margin:0;font-size:18px">${esc(kaActs()[e])} ${kaJaar(e)}</h2></div>` +
          kaTabBody(e, !0)
        );
      }
      const i = (e) => {
        const d = kaTot(kaTrans(e, kaJaar(e)));
        return `<div class="ka-ovw${e === s ? " on" : ""}"><a class="ka-ov" href="#kassa" data-katoon="${e}"><span class="ka-ov-i">${ic(e === "fuif" ? "fuif" : e === "kinderfeest" ? "kinderfeest" : e === "jaarmarkt" ? "jaarmarkt" : "kassa")}</span><span class="ka-ov-m"><b>${esc(kaActs()[e])}${e === s ? ' <span class="pill ok">actief</span>' : ""}</b><small>${kaDatum(e) ? esc(fmtDate(kaDatum(e))) : kaJaar(e)} · ${d.B.length} ${d.B.length === 1 ? "verkoop" : "verkopen"} · Bancontact ${kaEur(d.bc)} · cash ${kaEur(d.cash)}</small></span><span class="ka-ov-t">${kaEur(d.tot)}</span><span class="ml-chev" aria-hidden="true">›</span></a></div>`;
      };
      return `<div class="tiles ka-st2"><div class="tile"><span class="lbl">Actieve kassa</span>${
        kaAdm()
          ? `<select id="kaAkt" class="ka-akt" aria-label="Actieve kassa">${Object.keys(kaActs())
              .sort((e, d) => (kaDatum(e) || "9999").localeCompare(kaDatum(d) || "9999"))
              .map(
                (e) =>
                  `<option value="${esc(e)}"${e === s ? " selected" : ""}>${esc(kaActs()[e])}${kaDatum(e) ? " · " + esc(fmtDate(kaDatum(e))) : ""}</option>`,
              )
              .join("")}</select>`
          : `<span class="val">${esc(kaActs()[s])}</span>`
      }</div>
      <div class="tile"><span class="lbl">Kassacode</span>${n && r > Date.now() ? `<span class="val" style="font-family:ui-monospace,Menlo,monospace;letter-spacing:.12em">${esc(n.code)}</span><span class="hint">tot ${esc(new Date(r).toLocaleString("nl-BE", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }))}</span>` : '<span class="val">geen</span>'}</div></div>
    <div class="panel"><div class="panel-h"><h2>Overzicht per activiteit</h2><span class="grow"></span>${kaAdm() ? `<button type="button" class="btn sm" data-kanieuw>${ic("plus")}Activiteit toevoegen</button>` : ""}</div><div class="ka-ovl">${Object.keys(
      kaActs(),
    )
      .sort((e, d) => (kaDatum(e) || "9999").localeCompare(kaDatum(d) || "9999"))
      .map(i)
      .join("")}</div></div>`;
    },
  })),
  document.addEventListener("click", (a) => {
    const s = a.target.closest("[data-katoon]");
    if (s) {
      (a.preventDefault(), (KA_UI.det = s.dataset.katoon), renderBody(), window.scrollTo({ top: 0 }));
      return;
    }
    a.target.closest("[data-katerug]") && (a.preventDefault(), (KA_UI.det = null), renderBody());
  }));
{
  const a = document.createElement("style");
  ((a.textContent = ".tiles.ka-st2{grid-template-columns:repeat(2,minmax(0,1fr))}"), document.head.appendChild(a));
}
function kaPerCat(a, s) {
  const n = new Map((kaTegels(a) || []).map((i) => [i.id, i])),
    r = new Map();
  for (const i of s)
    for (const e of i.items || []) {
      const d = e.categorie || (n.get(e.id) || {}).categorie || kaCatDef(a),
        u = r.get(d) || { cat: d, bc: 0, cash: 0 },
        p = (Number(e.aantal) || 0) * (Number(e.prijs) || 0);
      (i.betaalwijze === "cash" ? (u.cash += p) : (u.bc += p), r.set(d, u));
    }
  return [...r.values()]
    .map((i) => ({ ...i, bc: Math.round(i.bc * 100) / 100, cash: Math.round(i.cash * 100) / 100 }))
    .sort((i, e) => e.bc + e.cash - (i.bc + i.cash));
}
document.addEventListener("focusin", (a) => {
  if (!a.target.matches || !a.target.matches(".ka-cat") || document.getElementById("kaCats")) return;
  const s = document.createElement("datalist");
  ((s.id = "kaCats"),
    (s.innerHTML = (typeof catList == "function" ? catList(ctx()) : []).map((n) => `<option value="${esc(n)}">`).join("")),
    document.body.appendChild(s));
});
function kaCashBoek(a, s) {
  const n = new Map();
  for (const r of S.boekingen.values())
    r.kassa &&
      r.kassa.act === a &&
      Number(r.kassa.jaar) === Number(s) &&
      r.rekening === "Kas" &&
      n.set(r.categorie, r2((n.get(r.categorie) || 0) + (r.richting === "uit" ? -r.bedrag : r.bedrag)));
  return n;
}
function kaCashRest(a, s) {
  const n = kaTot(kaTrans(a, s)),
    r = kaPerCat(a, n.B),
    i = kaCashBoek(a, s);
  return r
    .filter((e) => e.cash > 0)
    .map((e) => ({ cat: e.cat, cash: e.cash, geboekt: i.get(e.cat) || 0, rest: r2(e.cash - (i.get(e.cat) || 0)) }));
}
function kaCashPanel(a) {
  if (!canWrite) return "";
  const s = kaJaar(a),
    n = kaCashRest(a, s);
  if (!n.length) return "";
  const r = n.filter((e) => e.rest > 0.004),
    i = r2(r.reduce((e, d) => e + d.rest, 0));
  return `<div class="panel" style="min-width:0"><div class="panel-h"><h2>Cash naar de kas</h2></div><div class="panel-b"><div class="fu-ko">${n.map((e) => `<div class="fu-kr"><span>${esc(e.cat)}</span><span class="muted">${e.rest > 0.004 ? (e.geboekt ? "al " + kaEur(e.geboekt) + " geboekt · " : "") + "nog te boeken" : "geboekt"}</span><b>${kaEur(e.rest > 0.004 ? e.rest : e.cash)}</b></div>`).join("")}</div>
   ${r.length ? `<div style="margin-top:10px"></div><button class="btn primary" data-kacash="${a}">${ic("plus")}Cash in kas boeken (${kaEur(i)})</button>` : '<p class="muted small" style="margin:8px 0 0">Alle cash van de kassa staat in de kas.</p>'}</div></div>`;
}
function kaCashModal(a) {
  const s = kaJaar(a),
    n = kaCashRest(a, s).filter((t) => t.rest > 0.004);
  if (!n.length) {
    toast("Er is geen cash meer te boeken.");
    return;
  }
  const r = kaTrans(a, s).filter((t) => t.status === "betaald" && t.betaalwijze === "cash"),
    i = String((r[0] && (r[0].betaaldOp || r[0].aangemeld)) || "").slice(0, 10) || todayISO(),
    e = Number(i.slice(0, 4)) === JAAR ? i : todayISO();
  modal(
    "Cash in kas boeken",
    `<form id="fKaCash" class="form" onsubmit="return false">
    <div class="fld full"><label for="kcDat">Datum</label><input id="kcDat" type="date" value="${esc(e)}"></div>
    ${n.map((t, l) => `<div class="fld full"><label for="kcB${l}">${esc(t.cat)} <span class="muted small">(kassa: ${kaEur(t.rest)})</span></label><input id="kcB${l}" inputmode="decimal" value="${String(t.rest.toFixed(2)).replace(".", ",")}"></div>`).join("")}
    <div class="fld"><label for="kcTot">Geteld totaal <span class="muted small">(kassa: ${kaEur(r2(n.reduce((t, l) => t + l.rest, 0)))})</span></label><input id="kcTot" inputmode="decimal" value="${String(r2(n.reduce((t, l) => t + l.rest, 0)).toFixed(2)).replace(".", ",")}"></div>${(() => {
      const t = kaTelMag() ? kaTelVan(a, s || JAAR) : {};
      return t.eind && !kaCashBoek(a, s).size
        ? `<input type="hidden" id="kcTel" value="${r2(t.eind.tot - (t.begin ? t.begin.tot : 0))}">`
        : "";
    })()}
    ${n.length > 1 ? `<div class="fld"><label for="kcCor">Verschil boeken op</label><select id="kcCor">${n.map((t, l) => `<option value="${l}">${esc(t.cat)}</option>`).join("")}</select></div>` : ""}
    <div class="muted small full" id="kcVer" style="margin:0"></div><div class="err full" id="kcErr"></div></form>`,
    '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="kcOk">Boeken</button>',
    { wide: !1 },
  );
  const d = (t) => $("#kcB" + t),
    u = (t) => n.reduce((l, b, k) => l + (k === t ? 0 : num(d(k).value)), 0),
    p = (t) => String(r2(t).toFixed(2)).replace(".", ","),
    o = r2(n.reduce((t, l) => t + l.rest, 0)),
    c = () => {
      const t = r2(num($("#kcTot").value) - o);
      $("#kcVer").textContent = Math.abs(t) > 0.004 ? "Verschil met de kassa: " + (t > 0 ? "+ " : "− ") + kaEur(Math.abs(t)) : "";
    };
  (n.forEach((t, l) =>
    d(l).addEventListener("input", () => {
      (($("#kcTot").value = p(u(-1))), c());
    }),
  ),
    $("#kcTot").addEventListener("input", () => {
      const t = n.length > 1 ? Number($("#kcCor").value) : 0;
      ((d(t).value = p(num($("#kcTot").value) - u(t))), c());
    }),
    $("#kcTel") && (($("#kcTot").value = p(Number($("#kcTel").value))), $("#kcTot").dispatchEvent(new Event("input"))),
    $("#kcCor") &&
      $("#kcCor").addEventListener("change", () => {
        (n.forEach((t, l) => (d(l).value = p(t.rest))), $("#kcTot").dispatchEvent(new Event("input")));
      }),
    ($("#kcOk").onclick = async () => {
      const t = $("#kcErr");
      if (n.some((k, m) => num(d(m).value) < 0)) {
        t.textContent = "Het verschil is groter dan het bedrag van die categorie. Kies een andere categorie.";
        return;
      }
      const l = $("#kcDat").value;
      if (!l) {
        t.textContent = "Kies een datum.";
        return;
      }
      if (Number(l.slice(0, 4)) !== JAAR) {
        t.textContent = `De datum valt buiten boekjaar ${JAAR}. Kies eerst het juiste boekjaar.`;
        return;
      }
      const b = n.map((k, m) => ({ cat: k.cat, b: r2(Math.abs(num($("#kcB" + m).value))) })).filter((k) => k.b > 0);
      if (!b.length) {
        t.textContent = "Vul minstens één bedrag in.";
        return;
      }
      $("#kcOk").disabled = !0;
      try {
        const k = [];
        for (const m of b) {
          const g = nextNr(),
            v = newId("boekingen"),
            f = {
              bron: "manueel",
              jaar: JAAR,
              nr: g,
              datum: l,
              categorie: m.cat,
              mededeling: "Cash kassa " + kaActs()[a] + " " + s + (b.length > 1 ? " (" + m.cat + ")" : ""),
              partij: "Kassa",
              iban: "",
              rekening: "Kas",
              bedrag: m.b,
              richting: "in",
              lidId: null,
              lidgeldJaar: null,
              werkjaar: null,
              status: null,
              kassa: { act: a, jaar: Number(s) },
            };
          (S.boekingen.set(v, { ...f, id: v }), (dirty = !0), await write("boekingen", v, f), k.push(g));
        }
        (closeModal(), toast((k.length === 1 ? "Transactie " : "Transacties ") + k.join(", ") + " toegevoegd in de kas."), render(!0));
      } catch (k) {
        (($("#kcOk").disabled = !1), (t.textContent = k.message));
      }
    }));
}
document.addEventListener("click", (a) => {
  const s = a.target.closest("[data-kacash]");
  s && (a.preventDefault(), kaCashModal(s.dataset.kacash));
});
const KA_COUP = [100, 50, 20, 10, 5, 2, 1, 0.5, 0.2, 0.1, 0.05, 0.02, 0.01],
  KA_TEL = { d: null, bezig: !1 },
  kaTelMag = () => ROL === "admin" || (typeof rechtRuw == "function" && rechtRuw("kassa") === "bewerken");
function kaTelLaad() {
  KA_TEL.bezig ||
    KA_TEL.d ||
    ((KA_TEL.bezig = !0),
    api("/api/mail?f=kassa", { method: "POST", body: JSON.stringify({ actie: "tellingen" }) })
      .then((a) => {
        ((KA_TEL.d = a.tellingen || {}), (KA_TEL.bezig = !1), (route() === "kassa" || KA_UI.det) && renderBody());
      })
      .catch(() => {
        ((KA_TEL.d = {}), (KA_TEL.bezig = !1));
      }));
}
const kaTelVan = (a, s) => (KA_TEL.d || {})[a + "|" + s] || {},
  kaCoupL = (a) => (a >= 1 ? "€ " + a : Math.round(a * 100) + " cent");
function kaTelPanel(a) {
  if (!kaTelMag()) return "";
  if (!KA_TEL.d)
    return (
      kaTelLaad(),
      '<div class="panel" style="min-width:0"><div class="panel-h"><h2>Kassatelling</h2></div><div class="panel-b"><span class="laad k" role="status" aria-label="Laden"><span class="lader-c"></span></span></div></div>'
    );
  const s = kaJaar(a) || JAAR,
    n = kaTelVan(a, s),
    r = kaTot(kaTrans(a, s)).cash,
    i = n.begin ? n.begin.tot : 0,
    e = r2(i + r),
    d = (p) =>
      p
        ? `<span class="muted small">${esc(new Date(p.op).toLocaleString("nl-BE", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }))}${p.door ? " · " + esc(p.door) : ""}</span>`
        : "",
    u = n.eind ? r2(n.eind.tot - e) : null;
  return `<div class="panel" style="min-width:0"><div class="panel-h"><h2>Kassatelling</h2><span class="grow"></span><div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end"><button class="btn sm" data-katel="begin" data-act="${esc(a)}">Beginkassa</button><button class="btn sm" data-katel="eind" data-act="${esc(a)}">Eindtelling</button></div></div><div class="panel-b"><div class="fu-ko">
   <div class="fu-kr"><span>Beginkassa (wisselgeld)</span>${d(n.begin)}<b>${n.begin ? kaEur(i) : '<span class="muted">niet geteld</span>'}</b></div>
   <div class="fu-kr"><span>Cash verkopen</span><span></span><b>${kaEur(r)}</b></div>
   <div class="fu-kr"><span>Verwacht in de kassa</span><span></span><b>${kaEur(e)}</b></div>
   <div class="fu-kr"><span>Eindtelling</span>${d(n.eind)}<b>${n.eind ? kaEur(n.eind.tot) : '<span class="muted">niet geteld</span>'}</b></div>
   ${
     n.eind
       ? `<div class="fu-kr"><span>Verschil</span><span></span><b style="color:${Math.abs(u) < 0.005 ? "#15803d" : "#b91c1c"}">${Math.abs(u) < 0.005 ? "klopt" : (u > 0 ? "+ " : "− ") + kaEur(Math.abs(u))}</b></div>
   <div class="fu-kt tot"><span>Opbrengst cash (eind − begin)</span><b>${kaEur(r2(n.eind.tot - i))}</b></div>`
       : ""
   }</div></div></div>`;
}
function kaTelModal(a, s) {
  const n = kaJaar(a) || JAAR,
    r = kaTelVan(a, n),
    i = { ...((r[s] || {}).st || {}) },
    e = (o) =>
      `<div class="ka-tr"><b>${kaCoupL(o)}</b><button type="button" class="btn iconbtn" data-ktm="${o}" aria-label="Eén minder">−</button><input inputmode="numeric" data-kti="${o}" value="${i[String(o)] || ""}" placeholder="0" aria-label="Aantal ${kaCoupL(o)}"><button type="button" class="btn iconbtn" data-ktp="${o}" aria-label="Eén meer">+</button><span class="muted" data-kts="${o}"></span></div>`;
  modal(
    s === "begin" ? "Beginkassa" : "Eindtelling",
    `<div class="stack"><div class="ka-tg"><div><div class="lbl">Briefjes</div>${KA_COUP.filter((o) => o >= 5)
      .map(e)
      .join("")}</div><div><div class="lbl">Munten</div>${KA_COUP.filter((o) => o < 5)
      .map(e)
      .join("")}</div></div>
    <div class="ka-tt"><span>${s === "begin" ? "Wisselgeld bij de start" : "Geteld in de kassa"}</span><b id="ktTot"></b></div><div id="ktSam"></div><div class="err" id="ktErr"></div></div>`,
    '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="ktOk">Opslaan</button>',
    { wide: !0 },
  );
  const d = () => KA_COUP.reduce((o, c) => o + (Number(i[String(c)]) || 0) * Math.round(c * 100), 0) / 100,
    u = () => {
      for (const c of KA_COUP) {
        const t = document.querySelector(`[data-kts="${c}"]`),
          l = Number(i[String(c)]) || 0;
        t && (t.textContent = l ? kaEur(l * c) : "");
      }
      const o = d();
      if ((($("#ktTot").textContent = kaEur(o)), s === "eind")) {
        const c = r.begin ? r.begin.tot : 0,
          t = kaTot(kaTrans(a, n)).cash,
          l = r2(o - c - t);
        $("#ktSam").innerHTML =
          `<div class="fu-ko"><div class="fu-kr"><span>Beginkassa</span><span></span><b>${r.begin ? kaEur(c) : "niet geteld"}</b></div><div class="fu-kr"><span>Cash verkopen</span><span></span><b>${kaEur(t)}</b></div><div class="fu-kr"><span>Verschil met verwacht</span><span></span><b style="color:${Math.abs(l) < 0.005 ? "#15803d" : "#b91c1c"}">${Math.abs(l) < 0.005 ? "klopt" : (l > 0 ? "+ " : "− ") + kaEur(Math.abs(l))}</b></div><div class="fu-kt tot"><span>Opbrengst cash</span><b>${kaEur(r2(o - c))}</b></div></div>`;
      }
    },
    p = $("#ktTot").closest(".stack");
  (p.addEventListener("input", (o) => {
    const c = o.target.closest("[data-kti]");
    c && ((c.value = c.value.replace(/\D/g, "").slice(0, 5)), (i[c.dataset.kti] = Number(c.value) || 0), u());
  }),
    p.addEventListener("click", (o) => {
      const c = o.target.closest("[data-ktp],[data-ktm]");
      if (!c) return;
      const t = c.dataset.ktp || c.dataset.ktm,
        l = Math.max(0, (Number(i[t]) || 0) + (c.dataset.ktp ? 1 : -1));
      i[t] = l;
      const b = p.querySelector(`[data-kti="${t}"]`);
      (b && (b.value = l || ""), u());
    }),
    u(),
    ($("#ktOk").onclick = async () => {
      $("#ktOk").disabled = !0;
      try {
        const o = await api("/api/mail?f=kassa", {
          method: "POST",
          body: JSON.stringify({ actie: "telling", act: a, jaar: n, soort: s, stukken: i }),
        });
        ((KA_TEL.d = { ...(KA_TEL.d || {}), [a + "|" + n]: o.telling }),
          closeModal(),
          toast(s === "begin" ? "Beginkassa opgeslagen." : "Eindtelling opgeslagen."),
          renderBody());
      } catch (o) {
        ($("#ktOk") && ($("#ktOk").disabled = !1), $("#ktErr") ? ($("#ktErr").textContent = o.message) : toast(o.message));
      }
    }));
}
document.addEventListener("click", (a) => {
  const s = a.target.closest("[data-katel]");
  s && (a.preventDefault(), kaTelMag() && kaTelModal(s.dataset.act, s.dataset.katel));
});
{
  const a = document.createElement("style");
  ((a.textContent = `.ka-tg{display:grid;grid-template-columns:1fr 1fr;gap:18px}@media(max-width:640px){.ka-tg{grid-template-columns:1fr}}
.ka-tr{display:grid;grid-template-columns:70px 38px minmax(0,1fr) 38px 80px;gap:6px;align-items:center;padding:3px 0}.ka-tr input{text-align:center;min-width:0}.ka-tr .iconbtn{width:38px;height:38px;justify-content:center;font-size:18px;padding:0}.ka-tr span{text-align:right;font-variant-numeric:tabular-nums;font-size:13px}
.ka-tt{display:flex;justify-content:space-between;align-items:baseline;border-top:1px solid var(--line);padding-top:10px}.ka-tt b{font-size:22px}`),
    document.head.appendChild(a));
}
{
  const a = document.createElement("style");
  ((a.textContent =
    ".ka-cr{padding:9px 0;border-bottom:1px solid var(--line)}.ka-cr:last-child{border-bottom:0}.ka-cr1{display:flex;justify-content:space-between;gap:12px;align-items:baseline}.ka-cr1 span{min-width:0;overflow-wrap:anywhere}.ka-cr1 b{white-space:nowrap;font-variant-numeric:tabular-nums}.ka-cr .small{margin-top:2px}"),
    document.head.appendChild(a));
}
{
  const a = document.createElement("style");
  ((a.textContent = `.modal:has(.ka-tg){max-width:660px}.ka-tg{gap:10px 28px}.ka-tg .lbl{margin-bottom:4px}
.ka-tr{grid-template-columns:62px 30px 52px 30px minmax(60px,1fr)!important;gap:0!important;padding:2px 0!important}
.ka-tr .iconbtn{width:30px!important;height:30px!important;font-size:16px!important;border-radius:8px 0 0 8px}.ka-tr .iconbtn[data-ktp]{border-radius:0 8px 8px 0}
.ka-tr input{height:30px;padding:0 4px;border-radius:0;border-left:0;border-right:0;font-weight:600}.ka-tr input:focus{position:relative;z-index:1}
.ka-tr span{padding-left:8px}.ka-tt{padding-top:8px}.ka-tt b{font-size:20px}`),
    document.head.appendChild(a));
}
function kaZetActief(a, s) {
  !a ||
    a === kaCfg().actief ||
    (confirmBox(
      `De kassa overschakelen naar <b>${esc(kaActs()[a] || a)}</b>?<br><span class="muted small">Een open kassascherm neemt dit binnen een minuut over.</span>`,
      "Actief zetten",
      async () => {
        try {
          (await kaBewaar({ actief: a }), toast("De kassa staat nu op " + (kaActs()[a] || a) + "."), renderBody());
        } catch (n) {
          toast(n.message, !0);
        }
      },
    ),
    setTimeout(() => {
      const n = $("#modal .btn:not(.primary)");
      n && s && n.addEventListener("click", s, { once: !0 });
    }, 0));
}
(document.addEventListener(
  "click",
  (a) => {
    const s = a.target.closest("[data-kaactief]");
    s && (a.preventDefault(), a.stopPropagation(), kaZetActief(s.dataset.kaactief));
  },
  !0,
),
  document.addEventListener("change", (a) => {
    if (a.target.id !== "kaAkt") return;
    const s = a.target,
      n = kaCfg().actief;
    kaZetActief(s.value, () => {
      s.value = n;
    });
  }),
  document.addEventListener("click", (a) => {
    a.target.closest("[data-kanieuw]") &&
      (modal(
        "Activiteit toevoegen",
        `<p class="muted small" style="margin:0 0 12px">De activiteit komt ook in de agenda, met "Kassa gebruiken" aangevinkt. Daarna kies je de tegels (producten en prijzen) bij de instellingen van de kassa.</p>
    <div class="form"><div class="fld full"><label for="kaNt">Naam</label><input id="kaNt" maxlength="120" placeholder="bv. Lof 2026, Opendeurdag"></div><div class="fld"><label for="kaNd">Datum</label><input id="kaNd" type="date" value="${todayISO()}"></div><div class="fld"><label for="kaNu">Uur (optioneel)</label><input id="kaNu" maxlength="40" placeholder="bv. 14u00"></div>
    <label class="sp-nat full" for="kaNa"><input type="checkbox" id="kaNa" checked><span><b>Meteen de actieve kassa</b></span></label><p class="err" id="kaNe"></p></div>`,
        '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="kaNok">Toevoegen</button>',
      ),
      ($("#kaNok").onclick = async () => {
        const n = $("#kaNt").value.trim(),
          r = $("#kaNd").value;
        if (!n) {
          $("#kaNe").textContent = "Vul een naam in.";
          return;
        }
        if (!/^\d{4}-\d{2}-\d{2}$/.test(r)) {
          $("#kaNe").textContent = "Kies een datum.";
          return;
        }
        const i = agId("act");
        try {
          await write("activiteiten", i, {
            titel: n,
            datum: r,
            uur: $("#kaNu").value.trim(),
            locatie: "",
            info: "",
            inMail: !1,
            metShiften: !1,
            metKassa: !0,
          });
          const e = "a-" + i,
            d = $("#kaNa").checked;
          (d && (await kaBewaar({ actief: e })),
            closeModal(),
            toast("Activiteit toegevoegd" + (d ? " en actief gezet" : "") + "."),
            renderBody());
        } catch (e) {
          $("#kaNe").textContent = e.message;
        }
      }));
  }));
{
  const a = document.createElement("style");
  ((a.textContent =
    '.ka-ovw{display:flex;align-items:center;gap:8px;border-top:1px solid var(--line)}.ka-ovw:first-child{border-top:0}.ka-ovw>.ka-ov{flex:1;min-width:0;border-top:0!important}.ka-rad{flex:none;width:22px;height:22px;margin-left:16px;border-radius:50%;border:2px solid var(--line-strong,#c9c7c2);background:var(--surface,#fff);cursor:pointer;padding:0;display:grid;place-items:center;transition:border-color .15s}.ka-rad:hover:not(:disabled){border-color:var(--good,#1a7f45)}.ka-rad[aria-checked="true"]{border-color:var(--good,#1a7f45);cursor:default}.ka-rad[aria-checked="true"]:after{content:"";width:10px;height:10px;border-radius:50%;background:var(--good,#1a7f45)}.ka-ovw.on{background:color-mix(in srgb,var(--good,#1a7f45) 6%,transparent)}.ka-akt{margin-top:4px;width:100%;max-width:340px;font:600 16px var(--font,inherit);padding:8px 10px;border-radius:10px;border:1px solid var(--line);background:var(--surface)}'),
    document.head.appendChild(a));
}

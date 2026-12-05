const SMO = { view: "nieuw" };
function smoGroep() {
  const e = smsGroepen();
  return { G: e, g: e.find((t) => t.id === SMS.groep) || e[0] };
}
function smoZijbalk() {
  const e = smoLog().length;
  return `<aside class="mo-zb">${canWrite ? `<button type="button" class="btn primary mo-nw" data-smo="nieuw">${ic("plus")}Nieuwe sms</button>` : ""}
    <nav class="mo-mp"><button type="button" class="mo-si${SMO.view === "nieuw" ? " on" : ""}" data-smo="opstel">${ic("mails")}Opstellen</button><button type="button" class="mo-si${SMO.view === "verzonden" ? " on" : ""}" data-smo="verzonden">${ic("upload")}Verzonden<small>${e || ""}</small></button></nav></aside>`;
}
function smoLog() {
  return Object.values(
    (SMS.log || []).reduce((e, t) => {
      const n = (t.nieuw && t.nieuw.batch) || t.ts.slice(0, 16);
      return (
        e[n] || (e[n] = { ts: t.ts, wie: t.wie, tekst: t.nieuw && t.nieuw.tekst, n: 0, ok: 0 }),
        e[n].n++,
        t.nieuw && t.nieuw.ok && e[n].ok++,
        e
      );
    }, {}),
  );
}
function smoOpstel() {
  const e = SMS.dienst || {},
    { G: t, g: n } = smoGroep(),
    a = canWrite,
    r = n.list.filter((u) => !SMS.uit.has(u.id)),
    s = SMS.tekst,
    i = smsDelen(smsVul(s, { voornaam: "Xxxxxxxx" })),
    l = [...new Set(t.map((u) => u.sect))],
    o = `<div class="mo-bk"><button class="btn primary mo-send" data-sms="stuur"${a && e.aan && r.length && s.trim() ? "" : " disabled"}>${ic("mails")}Verzenden</button>
    <span class="grow"></span>${e.laden ? '<span class="laad k" role="status" aria-label="Laden"><span class="lader-c"></span></span>' : e.aan ? `<span class="pill ok">${e.tegoed ? "Tegoed " + esc(e.tegoed) : "Actief"}</span>` : '<span class="pill warn">sms-dienst niet ingesteld</span>'}</div>`,
    d = `<div class="mo-vl"><div class="mo-r"><span class="mo-l">Aan</span><span class="mo-v mo-aan"><select class="sel mo-gr" id="smsG" aria-label="Doelgroep">${l
      .map(
        (u) =>
          `<optgroup label="${esc(u)}">${t
            .filter((g) => g.sect === u)
            .map((g) => `<option value="${esc(g.id)}"${g.id === n.id ? " selected" : ""}>${esc(g.label)}</option>`)
            .join("")}</optgroup>`,
      )
      .join("")}</select>
      <button type="button" class="mo-n" data-smo="ont"><span id="smsCnt">${r.length}</span> ${r.length === 1 ? "ontvanger" : "ontvangers"}${n.list.length > r.length ? ` · ${n.list.length - r.length} uitgezonderd` : ""} ›</button></span></div>
    ${n.id === "los" ? `<div class="mo-r"><span class="mo-l">Nummers</span><textarea id="smsLos" class="mo-v ml-los" rows="2" placeholder="0476 12 34 56, 0499 …">${esc(SMS.los)}</textarea></div>` : ""}</div>`,
    c = r[0] || { voornaam: "Voornaam" };
  return `<div class="panel mo-ed">${o}${d}<div class="mo-inh"><textarea id="smsT" class="smo-t" rows="6" maxlength="612" placeholder="Dag {voornaam}! …"${a ? "" : " disabled"}>${esc(s)}</textarea>
      <div class="sms-tel muted small"><span id="smsN">${s.length} tekens${i > 1 ? ` · ${i} sms-delen per persoon` : ""}</span><button type="button" class="lnkb" data-sms="vn">{voornaam} invoegen</button></div></div></div>
    <div class="panel mo-pv"><div class="panel-h"><h2>Voorbeeld</h2><span class="grow"></span><span class="muted small">${esc(r[0] ? r[0].naam + " · " + smsToon(r[0].nr) : "")}</span></div><div class="panel-b"><div class="smo-tel"><div class="smo-bel" id="smoPv">${esc(smsVul(s, c)) || '<span class="muted">Je tekst verschijnt hier.</span>'}</div></div></div></div>`;
}
function smoVerzonden() {
  const e = smoLog();
  return `<div class="panel ml-hist"><div class="panel-h"><h2>Verzonden</h2></div>${e.length ? `<div class="ml-hl">${e.map((t) => `<div class="ml-h"><div class="ml-hm"><b class="trunc">${esc(t.tekst || "")}</b><span class="muted small trunc">${esc(new Date(t.ts).toLocaleString("nl-BE", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }))} · ${esc(t.wie || "")}</span></div><span class="pill ${t.ok === t.n ? "ok" : "warn"}">${t.ok === t.n ? "✓ " + t.n : t.ok + " / " + t.n}</span></div>`).join("")}</div>` : `<div class="empty">Nog geen sms'en verstuurd.</div>`}</div>`;
}
{
  const e = VIEWS.sms;
  ((VIEWS.sms = function () {
    const t = e.apply(this, arguments);
    return (
      (t.body = function () {
        return recht("sms") === "geen"
          ? '<div class="panel"><div class="empty">Dit onderdeel is niet beschikbaar.</div></div>'
          : ((!SMS.dienst || !SMS.log) && smsLaad(),
            comTabs("sms") +
              `<div class="mo-w">${smoZijbalk()}<div class="mo-hf">${SMO.view === "verzonden" ? smoVerzonden() : `<div class="mo-op">${smoOpstel()}</div>`}</div></div>`);
      }),
      t
    );
  }),
    Object.assign(VIEWS.sms, e));
}
function smoOntvangers() {
  const { g: e } = smoGroep();
  (modal(
    `Ontvangers · ${esc(e.label)}`,
    `<div class="stack" style="gap:10px"><div class="mo-sam"><span id="smoTel"></span><span class="grow"></span>${e.list.length > 1 ? '<button class="linkbtn" data-smo="alle">Iedereen</button><button class="linkbtn" data-smo="geen">Niemand</button>' : ""}</div>
    ${e.list.length ? `<div class="mo-rl">${e.list.map((t) => `<label><input type="checkbox" data-smsr="${esc(t.id)}"${SMS.uit.has(t.id) ? "" : " checked"}><b class="trunc">${esc(t.naam)}</b><span class="muted trunc">${esc(smsToon(t.nr))}</span></label>`).join("")}</div>` : '<div class="muted">Niemand met een gsm-nummer in deze groep.</div>'}
    ${e.zonder.length ? `<div class="muted small">Geen gsm-nummer: ${e.zonder.map((t) => esc(t.naam)).join(", ")}</div>` : ""}</div>`,
    '<button class="btn primary" data-act="closeModal">Klaar</button>',
    {
      wide: !0,
      onClose: () => {
        route() === "sms" && renderBody();
      },
    },
  ),
    smoTel());
}
function smoTel() {
  const { g: e } = smoGroep(),
    t = e.list.filter((a) => !SMS.uit.has(a.id)).length,
    n = $("#smoTel");
  n && (n.innerHTML = `<b>${t}</b> van ${e.list.length} geselecteerd`);
}
(document.addEventListener("change", (e) => {
  e.target.dataset && e.target.dataset.smsr !== void 0 && setTimeout(smoTel, 0);
}),
  document.addEventListener("input", (e) => {
    if (e.target.id !== "smsT") return;
    const t = $("#smoPv");
    if (!t) return;
    const { g: n } = smoGroep(),
      a = n.list.find((r) => !SMS.uit.has(r.id)) || { voornaam: "Voornaam" };
    t.textContent = smsVul(e.target.value, a) || "";
  }),
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-smo]");
    if (!t || route() !== "sms") return;
    const n = t.dataset.smo;
    if (n === "nieuw") return ((SMS.tekst = ""), (SMS.uit = new Set()), (SMO.view = "nieuw"), renderBody());
    if (n === "opstel") return ((SMO.view = "nieuw"), renderBody());
    if (n === "verzonden") return ((SMO.view = "verzonden"), (SMS.log = null), renderBody());
    if (n === "ont") return smoOntvangers();
    if (n === "alle" || n === "geen") {
      const { g: a } = smoGroep();
      ((SMS.uit = new Set(n === "geen" ? a.list.map((r) => r.id) : [])),
        document.querySelectorAll("[data-smsr]").forEach((r) => (r.checked = n === "alle")),
        smoTel(),
        smsTel());
    }
  }),
  addEventListener("hashchange", () => {
    route() !== "sms" && (SMO.view = "nieuw");
  }));
{
  const e = document.createElement("style");
  ((e.textContent = `.smo-t{width:100%;min-height:150px;border:1px solid var(--line);border-radius:8px;padding:12px;font:inherit;font-size:15px;resize:vertical;background:var(--surface);color:var(--ink)}
.smo-tel{max-width:340px;margin:0 auto;padding:18px 14px;border-radius:22px;background:var(--sunken,#f1f2f3);min-height:120px}.smo-bel{background:var(--surface);border:1px solid var(--line);border-radius:16px 16px 16px 4px;padding:10px 12px;font-size:14.5px;line-height:1.4;white-space:pre-wrap;overflow-wrap:anywhere;max-width:92%}`),
    document.head.appendChild(e));
}
((MO.kies = MO.kies || []), (SMO.kies = SMO.kies || []));
const lkLid = (e) => S.leden.get(e);
{
  const e = groepen;
  groepen = function () {
    const t = e.apply(this, arguments),
      n = typeof mlGeblok == "function" ? mlGeblok() : {},
      a = [],
      r = MO.kies
        .map(lkLid)
        .filter(Boolean)
        .map((s) => ({
          lidId: s.id,
          email: s.email,
          voornaam: s.voornaam || "",
          naam: naamVol(s),
          label: naamVol(s),
          bedrag: 0,
          mededeling: `${s.naam} ${s.voornaam} lidgeld ${JAAR}`,
        }))
        .filter((s) => {
          const i = String(s.email || "")
            .trim()
            .toLowerCase();
          return i && n[i] ? (a.push(s), !1) : !0;
        });
    return (t.push({ sect: "Andere", id: "kies", label: "Zelf gekozen leden", list: r, geblokt: a }), t);
  };
}
{
  const e = smsGroepen;
  smsGroepen = function () {
    const t = e.apply(this, arguments).filter((s) => s.id !== "kies"),
      n = new Set(),
      a = [],
      r = SMO.kies
        .map(lkLid)
        .filter(Boolean)
        .map((s) => ({ id: "l:" + s.id, naam: naamVol(s), voornaam: s.voornaam || "", tel: s.telefoon }))
        .filter((s) => {
          const i = smsGsm(s.tel);
          return i ? (n.has(i) ? !1 : (n.add(i), (s.nr = i), !0)) : (a.push(s), !1);
        });
    return (t.push({ sect: "Andere", id: "kies", label: "Zelf gekozen leden", list: r, zonder: a }), t);
  };
}
function lkRij(e) {
  const t = e === "sms" ? SMO.kies : MO.kies;
  return `<div class="mo-r"><span class="mo-l"></span><span class="mo-v lk">${
    (e === "sms" ? SMS.groep === "kies" : UI.mailGroep === "kies")
      ? t
          .map((a) => {
            const r = lkLid(a);
            return r
              ? `<span class="lk-c">${esc(naamVol(r))}<button type="button" data-lkweg="${esc(a)}" data-lks="${e}" aria-label="${esc(naamVol(r))} weghalen">×</button></span>`
              : "";
          })
          .join("")
      : ""
  }
    <span class="lk-w"><input id="lkZoek" data-lks="${e}" autocomplete="off" placeholder="Zoek een lid op naam…" aria-label="Lid zoeken"><span class="lk-s" id="lkSug" hidden></span></span></span></div>`;
}
{
  const e = moOpstel;
  moOpstel = function () {
    return e
      .apply(this, arguments)
      .replace(/(<div class="mo-r"><span class="mo-l">Aan<\/span>[\s\S]*?<\/span><\/div>)/, (n) => n + lkRij("mail"));
  };
}
{
  const e = smoOpstel;
  smoOpstel = function () {
    return e
      .apply(this, arguments)
      .replace(/(<div class="mo-r"><span class="mo-l">Aan<\/span>[\s\S]*?<\/span><\/div>)/, (n) => n + lkRij("sms"));
  };
}
let LK_HITS = [],
  LK_ACT = 0;
function lkToon(e) {
  const t = norm(e.value.trim()),
    n = e.dataset.lks,
    a = n === "sms" ? SMO.kies : MO.kies,
    r = $("#lkSug");
  r &&
    ((LK_HITS =
      t.length < 2
        ? []
        : [...S.leden.values()]
            .filter(
              (s) =>
                !a.includes(s.id) &&
                t.split(/\s+/).every((i) => norm(s.voornaam + " " + s.naam + " " + s.naam + " " + s.voornaam).includes(i)),
            )
            .sort((s, i) => naamVol(s).localeCompare(naamVol(i), "nl"))
            .slice(0, 8)),
    (LK_ACT = 0),
    (r.innerHTML =
      LK_HITS.map((s, i) => {
        const l = n === "sms" ? (smsGsm(s.telefoon) ? smsToon(smsGsm(s.telefoon)) : "geen gsm-nummer") : s.email || "geen e-mailadres";
        return `<button type="button" data-lki="${i}" class="${i ? "" : "on"}"><b>${esc(naamVol(s))}</b><small>${esc(l)}</small></button>`;
      }).join("") || (t.length >= 2 ? '<span class="lk-g">Geen lid gevonden.</span>' : "")),
    (r.hidden = t.length < 2));
}
function lkKies(e, t) {
  if (e) {
    if (t === "sms")
      (SMO.kies.includes(e.id) || SMO.kies.push(e.id), SMS.groep !== "kies" && ((SMS.groep = "kies"), (SMS.uit = new Set())));
    else if ((MO.kies.includes(e.id) || MO.kies.push(e.id), UI.mailGroep !== "kies")) {
      UI.mailGroep = "kies";
      const n = mailState();
      ((n.uit = new Set()), (n.idx = 0));
    }
    (renderBody(),
      setTimeout(() => {
        const n = $("#lkZoek");
        n && n.focus();
      }, 0));
  }
}
(document.addEventListener("input", (e) => {
  e.target.id === "lkZoek" && lkToon(e.target);
}),
  document.addEventListener("keydown", (e) => {
    if (e.target.id !== "lkZoek") return;
    const t = $("#lkSug");
    !t ||
      t.hidden ||
      !LK_HITS.length ||
      (e.key === "ArrowDown" || e.key === "ArrowUp"
        ? (e.preventDefault(),
          (LK_ACT = (LK_ACT + (e.key === "ArrowDown" ? 1 : -1) + LK_HITS.length) % LK_HITS.length),
          t.querySelectorAll("[data-lki]").forEach((n, a) => n.classList.toggle("on", a === LK_ACT)))
        : e.key === "Enter"
          ? (e.preventDefault(), lkKies(LK_HITS[LK_ACT], e.target.dataset.lks))
          : e.key === "Escape" && (t.hidden = !0));
  }),
  document.addEventListener("mousedown", (e) => {
    const t = e.target.closest("[data-lki]");
    t && (e.preventDefault(), lkKies(LK_HITS[+t.dataset.lki], ($("#lkZoek") || { dataset: {} }).dataset.lks));
  }),
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-lkweg]");
    if (!t) return;
    const n = t.dataset.lkweg;
    (t.dataset.lks === "sms" ? (SMO.kies = SMO.kies.filter((a) => a !== n)) : (MO.kies = MO.kies.filter((a) => a !== n)), renderBody());
  }),
  document.addEventListener("focusout", (e) => {
    e.target.id === "lkZoek" &&
      setTimeout(() => {
        const t = $("#lkSug");
        t && (t.hidden = !0);
      }, 150);
  }));
{
  const e = document.createElement("style");
  ((e.textContent = `.lk{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:4px 0}.lk-c{display:inline-flex;align-items:center;gap:4px;background:var(--sunken,#f1f1f1);border:1px solid var(--line);border-radius:999px;padding:2px 4px 2px 10px;font-size:13.5px}
.lk-c button{border:0;background:none;cursor:pointer;color:var(--muted);font-size:16px;line-height:1;padding:0 4px}.lk-w{position:relative;flex:1;min-width:200px}.lk-w input{width:100%;border:0;outline:0;background:none;font:inherit;font-size:14.5px;padding:6px 0;color:var(--ink)}
.lk-s{position:absolute;left:0;right:0;top:100%;z-index:30;background:var(--surface);border:1px solid var(--line);border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.12);padding:4px;display:flex;flex-direction:column;max-height:300px;overflow:auto}.lk-s[hidden]{display:none}
.lk-s button{display:flex;justify-content:space-between;gap:10px;border:0;background:none;text-align:left;padding:8px 10px;border-radius:6px;font:inherit;cursor:pointer;color:inherit}.lk-s button.on,.lk-s button:hover{background:var(--sunken,#eee)}.lk-s small{color:var(--muted);white-space:nowrap}.lk-g{padding:8px 10px;color:var(--muted);font-size:14px}`),
    document.head.appendChild(e));
}
((NAV_ALIAS.verrekening = "boekingen"), ROUTES.some((e) => e[0] === "verrekening") || ROUTES.push(["verrekening", "Verrekeningen"]));
{
  const e = FUNC.find((t) => t[0] === "financien");
  e && !e[2].includes("verrekening") && (e[2].push("verrekening"), (FUNC_VAN.verrekening = "financien"));
}
{
  const e = bkTabs;
  bkTabs = function (t) {
    return e(t).replace("</div>", `<a role="tab" href="#verrekening" class="${t === "verrekening" ? "on" : ""}">Verrekeningen</a></div>`);
  };
}
const VR_ONS = "vbha",
  vrCfg = () => {
    const e = S.config.get("verrekeningen") || {};
    return { lijst: Array.isArray(e.lijst) ? e.lijst : [] };
  };
async function vrBewaar(e) {
  const t = { ...stripId(S.config.get("verrekeningen") || {}), lijst: e };
  (S.config.set("verrekeningen", { ...t, id: "verrekeningen" }), await write("config", "verrekeningen", t));
}
function vrBoek(e) {
  return [...S.boekingen.values()]
    .filter((t) => t.categorie === e.categorie && (!e.vanaf || String(t.datum) >= e.vanaf) && (!e.tot || String(t.datum) <= e.tot))
    .sort((t, n) => String(t.datum).localeCompare(String(n.datum)));
}
function vrReken(e) {
  const t = e.partners || [],
    n = new Set(e.uitgesloten || []),
    a = {};
  for (const g of t) a[g.id] = { p: g, in: 0, uit: 0 };
  for (const g of vrBoek(e))
    n.has(g.id) || !a[VR_ONS] || g.verrekening || (a[VR_ONS][g.richting === "uit" ? "uit" : "in"] += num(g.bedrag));
  if (a[VR_ONS]) for (const g of vrFact(e)) (e.facturen || []).includes(g.k) && (a[VR_ONS][g.uit ? "uit" : "in"] += g.b);
  for (const g of e.posten || []) a[g.partner] && (a[g.partner][g.richting === "uit" ? "uit" : "in"] += num(g.bedrag));
  const r = Object.values(a).reduce((g, m) => g + m.in, 0),
    s = Object.values(a).reduce((g, m) => g + m.uit, 0),
    i = r2(r - s),
    l = t.reduce((g, m) => g + num(m.pct), 0) || 1;
  for (const g of Object.values(a))
    ((g.in = r2(g.in)),
      (g.uit = r2(g.uit)),
      (g.net = r2(g.in - g.uit)),
      (g.deel = r2((i * num(g.p.pct)) / l)),
      (g.saldo = r2(g.net - g.deel)));
  const o = vrAfr(e);
  for (const g of o) {
    const m = a[g.vrPartner];
    if (!m || !a[VR_ONS]) continue;
    const h = num(g.bedrag) * (g.richting === "uit" ? 1 : -1);
    ((a[VR_ONS].saldo = r2(a[VR_ONS].saldo - h)), (m.saldo = r2(m.saldo + h)));
  }
  const d = Object.values(a)
      .filter((g) => g.saldo > 0.004)
      .map((g) => ({ id: g.p.id, b: g.saldo })),
    c = Object.values(a)
      .filter((g) => g.saldo < -0.004)
      .map((g) => ({ id: g.p.id, b: -g.saldo })),
    u = [];
  for (d.sort((g, m) => m.b - g.b), c.sort((g, m) => m.b - g.b); d.length && c.length; ) {
    const g = d[0],
      m = c[0],
      h = r2(Math.min(g.b, m.b));
    (u.push({ van: g.id, aan: m.id, bedrag: h }),
      (g.b = r2(g.b - h)),
      (m.b = r2(m.b - h)),
      g.b <= 0.004 && d.shift(),
      m.b <= 0.004 && c.shift());
  }
  return { R: a, tin: r2(r), tuit: r2(s), res: i, bet: u, afr: o };
}
function vrFact(e) {
  const t = [],
    n = (a) => (!e.vanaf || a >= e.vanaf) && (!e.tot || a <= e.tot);
  try {
    for (const a of S.facturen.values()) {
      if (!a.nr) continue;
      const r = String(a.datum || "");
      if (!n(r)) continue;
      const s = fcTot(a).totaal * (a.type === "credit" ? -1 : 1);
      t.push({
        k: "f:" + a.id,
        d: r,
        naam: (a.type === "credit" ? "Creditnota " : "Factuur ") + a.nr + (a.klant && a.klant.naam ? " · " + a.klant.naam : ""),
        b: r2(s),
        uit: !1,
      });
    }
  } catch {}
  try {
    if (typeof inkDocs == "function")
      for (const a of inkDocs()) {
        const r = inkDatum(a);
        n(r) &&
          t.push({
            k: "i:" + a.id,
            d: r,
            naam: "Inkomende factuur · " + (inkVan(a) || a.naam || ""),
            b: r2(inkTot(a) || Number(a.inkomend && a.inkomend.bedragPdf) || inkSom(a.id) || 0),
            uit: !0,
          });
      }
  } catch {}
  return t.sort((a, r) => r.d.localeCompare(a.d));
}
function vrSom(e) {
  let t = 0,
    n = 0;
  for (const a of e) {
    const r = a.b;
    r < 0 ? (n -= r) : (t += r);
  }
  return ((t = r2(t)), (n = r2(n)), `<span class="muted small">· ${eur(r2(t - n))}</span>`);
}
function vrAfr(e) {
  return [...S.boekingen.values()].filter((t) => t.verrekening === e.id).sort((t, n) => String(t.datum).localeCompare(String(n.datum)));
}
const vrNaam = (e, t) => ((e.partners || []).find((n) => n.id === t) || {}).naam || t,
  VR = { open: {} },
  vrTand = (e) => `<button class="btn iconbtn" ${e} aria-label="Instellingen" title="Instellingen">${ic("instellingen")}</button>`;
VIEWS.verrekening = () => ({
  title: "Verrekeningen",
  actions:
    (canWrite ? `<button class="btn primary" data-vr="nieuw">${ic("plus")}Nieuwe verrekening</button>` : "") +
    (vrCfg().lijst.length ? vrTand('data-vr="kies"') : ""),
  body() {
    const e = vrCfg().lijst;
    return (
      bkTabs("verrekening") +
      (e.length
        ? e.map(vrKaart).join("")
        : `<div class="panel"><div class="empty">Nog geen verrekeningen.${canWrite ? `<div style="margin-top:12px"><button class="btn primary" data-vr="nieuw">${ic("plus")}Nieuwe verrekening</button></div>` : ""}</div></div>`)
    );
  },
});
function vrKaart(e) {
  const t = vrReken(e),
    n = e.partners || [],
    a = vrBoek(e),
    r = new Set(e.uitgesloten || []),
    s = VR.open[e.id] || {},
    i = canWrite ? "" : " disabled",
    l = e.vanaf || e.tot ? ` · ${e.vanaf ? fmtDate(e.vanaf) : "…"} – ${e.tot ? fmtDate(e.tot) : "…"}` : "";
  return `<div class="panel vr-k"><div class="panel-h"><div style="min-width:0"><h2>${esc(e.naam || e.categorie)}</h2></div><span class="grow"></span>
    ${e.afgerond ? '<span class="pill ok">Afgerond</span>' : '<span class="pill info">Lopend</span>'}</div>
   <div class="panel-b stack">
    <div class="vr-uit">${t.bet.length ? t.bet.map((o) => `<div class="vr-bet">${ic("bank")}<span class="grow"><b>${esc(vrNaam(e, o.van))}</b> betaalt <b class="vr-bd">${eur(o.bedrag)}</b> aan <b>${esc(vrNaam(e, o.aan))}</b></span></div>`).join("") : `<div class="vr-bet ok">${ic("check")}<span>Alles is in evenwicht: niemand moet nog iets betalen.</span></div>`}
     ${t.afr.length ? `<div class="muted small">Al afgerekend: ${t.afr.map((o) => `${fmtDate(o.datum)} ${eur(o.bedrag)} ${o.richting === "uit" ? "aan" : "van"} ${esc(vrNaam(e, o.vrPartner))} (${esc(o.rekening || "")})`).join(" · ")}</div>` : ""}
</div>
    <div class="tablewrap"><table class="vr-t"><thead><tr><th>Partij</th><th class="num">Inkomsten</th><th class="num">Kosten</th><th class="num">Netto</th><th class="num">Aandeel</th><th class="num">Verschil</th></tr></thead><tbody>
     ${n
       .map((o) => {
         const d = t.R[o.id];
         return `<tr><td><b>${esc(o.naam)}</b> <span class="muted small">${num(o.pct)}%</span></td><td class="num">${eur(d.in)}</td><td class="num">${eur(d.uit)}</td><td class="num">${eur(d.net)}</td><td class="num">${eur(d.deel)}</td><td class="num ${d.saldo > 0.004 ? "vr-min" : d.saldo < -0.004 ? "vr-plus" : ""}">${d.saldo > 0.004 ? "moet " + eur(d.saldo) + " geven" : d.saldo < -0.004 ? "krijgt " + eur(-d.saldo) : "—"}</td></tr>`;
       })
       .join("")}</tbody></table></div>
    <details${s.ons ? " open" : ""} data-vrd="ons" data-id="${esc(e.id)}"><summary><b>Onze transacties</b> <span class="muted small">${a.length - a.filter((o) => r.has(o.id)).length} van ${a.length} meegeteld</span>${vrSom(a.filter((o) => !r.has(o.id) && !o.verrekening).map((o) => ({ b: num(o.bedrag) * (o.richting === "uit" ? -1 : 1) })))}</summary>
     <div class="vr-l">${a.map((o) => `<label class="vr-r"><input type="checkbox" data-vrx="${esc(o.id)}" data-id="${esc(e.id)}"${r.has(o.id) ? "" : " checked"}${i}><span class="muted small">${fmtDate(o.datum)}</span><span class="trunc">${esc(o.partij || "")} <span class="muted small">${esc(o.mededeling || "")}</span></span><b class="num ${o.richting === "uit" ? "vr-min" : "vr-plus"}">${o.richting === "uit" ? "−" : "+"}${eur(o.bedrag)}</b></label>`).join("") || '<div class="muted small" style="padding:10px">Geen transacties in deze categorie.</div>'}</div>
</details>
    ${(() => {
      const o = vrFact(e),
        d = new Set(e.facturen || []);
      if (!o.length) return "";
      const c = [...o.filter((u) => d.has(u.k)), ...o.filter((u) => !d.has(u.k))];
      return `<details${s.fact ? " open" : ""} data-vrd="fact" data-id="${esc(e.id)}"><summary><b>Facturen</b> <span class="muted small">${d.size ? o.filter((u) => d.has(u.k)).length + " meegeteld" : "geen meegeteld"}</span>${vrSom(o.filter((u) => d.has(u.k)).map((u) => ({ b: u.uit ? -u.b : u.b })))}</summary>
       <div class="vr-l">${c.map((u) => `<label class="vr-r"><input type="checkbox" data-vrf="${esc(u.k)}" data-id="${esc(e.id)}"${d.has(u.k) ? " checked" : ""}${i}><span class="muted small">${u.d ? fmtDate(u.d) : ""}</span><span class="trunc">${esc(u.naam)}</span><b class="num ${u.uit || u.b < 0 ? "vr-min" : "vr-plus"}">${u.uit || u.b < 0 ? "−" : "+"}${eur(Math.abs(u.b))}</b></label>`).join("")}</div></details>`;
    })()}
    ${[...n]
      .sort((o, d) => (o.id === VR_ONS ? 0 : 1) - (d.id === VR_ONS ? 0 : 1))
      .map((o) => {
        const d = (e.posten || []).filter((c) => c.partner === o.id).sort((c, u) => String(c.datum).localeCompare(String(u.datum)));
        return `<details${s[o.id] ? " open" : ""} data-vrd="${esc(o.id)}" data-id="${esc(e.id)}"><summary><b>${o.id === VR_ONS ? "Andere kosten en inkomsten" : "Kosten en inkomsten"} van ${esc(o.naam)}</b> <span class="muted small">${d.length} ${d.length === 1 ? "post" : "posten"} · niet in ${o.id === VR_ONS ? "de" : "onze"} transacties</span>${vrSom(d.map((c) => ({ b: num(c.bedrag) * (c.richting === "uit" ? -1 : 1) })))}</summary>
       <div class="vr-l">${d.map((c) => `<div class="vr-r"><span class="muted small">${c.datum ? fmtDate(c.datum) : ""}</span><span class="trunc">${esc(c.omschrijving || "")}</span><b class="num ${c.richting === "uit" ? "vr-min" : "vr-plus"}">${c.richting === "uit" ? "−" : "+"}${eur(num(c.bedrag))}</b>${canWrite ? `<button type="button" class="iconbtn" data-vr="postWeg" data-id="${esc(e.id)}" data-p="${esc(c.id)}" aria-label="Verwijderen" title="Verwijderen">${ic("prul")}</button>` : ""}</div>`).join("") || '<div class="muted small" style="padding:10px">Nog niets ingevuld.</div>'}</div>
       ${canWrite ? `<div class="fld vr-add" data-id="${esc(e.id)}" data-p="${esc(o.id)}"><input type="date" class="vr-ad" value="${todayISO()}" aria-label="Datum"><input class="vr-ao" placeholder="Omschrijving (bv. drank, affiches)" maxlength="120"><select class="sel vr-ar" aria-label="Soort"><option value="uit">Kost</option><option value="in">Inkomst</option></select><input class="vr-ab" inputmode="decimal" placeholder="Bedrag" aria-label="Bedrag"><button type="button" class="btn sm" data-vr="postAdd">${ic("plus")}Toevoegen</button></div>` : ""}</details>`;
      })
      .join("")}
    ${
      canWrite
        ? t.bet
            .filter((o) => o.van === VR_ONS || o.aan === VR_ONS)
            .map(
              (o) =>
                `<div class="vr-afr"><button type="button" class="btn primary" data-vr="afr" data-id="${esc(e.id)}" data-van="${esc(o.van)}" data-aan="${esc(o.aan)}" data-b="${o.bedrag}">${ic("check")}Als betaald boeken</button></div>`,
            )
            .join("")
        : ""
    }
   </div></div>`;
}
{
  const e = document.createElement("style");
  ((e.textContent = ".vr-afr{display:flex;justify-content:flex-end}"), document.head.appendChild(e));
}
function vrForm(e) {
  const t = !e;
  e = e || {
    partners: [
      { id: VR_ONS, naam: "VBHA", pct: 50 },
      { id: "p" + Date.now().toString(36), naam: "", pct: 50 },
    ],
  };
  const n = catList(ctx());
  modal(
    t ? "Nieuwe verrekening" : "Verrekening instellen",
    `<form id="fVr" class="form">
   ${fld("vrN", "Naam", inp("vrN", e.naam || "", 'maxlength="80" placeholder="bv. 150 jaar met Vriendenkring Moorsel"'), "full")}
   ${fld("vrC", "Categorie (onze transacties)", `<select id="vrC" class="sel">${n.map((a) => `<option${a === e.categorie ? " selected" : ""}>${esc(a)}</option>`).join("")}</select>`, "full")}
   ${fld("vrV", "Vanaf (optioneel)", `<input id="vrV" type="date" value="${esc(e.vanaf || "")}">`)}${fld("vrT", "Tot en met (optioneel)", `<input id="vrT" type="date" value="${esc(e.tot || "")}">`)}
   <div class="full fc-sec"><h4>Partijen en verdeelsleutel</h4></div>
   <div class="full vr-ps" id="vrPs">${e.partners.map((a) => vrPartRij(a)).join("")}</div>
   <div class="full"><button type="button" class="btn sm ghost" data-vr="partAdd">${ic("plus")}Partij toevoegen</button></div>
   ${t ? "" : `<label class="sp-nat full" for="vrA"><input type="checkbox" id="vrA"${e.afgerond ? " checked" : ""}><span><b>Afgerond</b><small>De verrekening is betaald en afgesloten.</small></span></label>`}
   <div class="err full" id="vrErr"></div></form>`,
    `${t ? "" : `<button class="btn danger" data-vr="weg" data-id="${esc(e.id)}" style="margin-right:auto">Verwijderen</button>`}<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" data-vr="bewaar" data-id="${esc(e.id || "")}">Bewaren</button>`,
  );
}
const vrPartRij = (e) =>
  `<div class="vr-p" data-pid="${esc(e.id)}"><input class="vr-pn" value="${esc(e.naam)}" placeholder="Naam van de vereniging" maxlength="60"${e.id === VR_ONS ? " readonly" : ""}><input class="vr-pp" inputmode="decimal" value="${esc(String(e.pct ?? ""))}" aria-label="Aandeel in procent"><span class="muted">%</span>${e.id === VR_ONS ? '<span class="vr-x"></span>' : `<button type="button" class="iconbtn" data-vr="partWeg" aria-label="Partij verwijderen">${ic("prul")}</button>`}</div>`;
(document.addEventListener(
  "toggle",
  (e) => {
    const t = e.target;
    if (!t.matches || !t.matches("details[data-vrd]")) return;
    const n = VR.open[t.dataset.id] || (VR.open[t.dataset.id] = {});
    n[t.dataset.vrd] = t.open;
  },
  !0,
),
  document.addEventListener("change", async (e) => {
    const t = e.target.closest && e.target.closest("[data-vrf]");
    if (!t) return;
    const n = vrCfg().lijst.map((s) => ({ ...s })),
      a = n.find((s) => s.id === t.dataset.id);
    if (!a) return;
    const r = new Set(a.facturen || []);
    (t.checked ? r.add(t.dataset.vrf) : r.delete(t.dataset.vrf), (a.facturen = [...r]));
    try {
      await vrBewaar(n);
    } catch {}
    renderBody();
  }),
  document.addEventListener("change", async (e) => {
    const t = e.target.closest && e.target.closest("[data-vrx]");
    if (!t) return;
    const n = vrCfg().lijst.map((s) => ({ ...s })),
      a = n.find((s) => s.id === t.dataset.id);
    if (!a) return;
    const r = new Set(a.uitgesloten || []);
    (t.checked ? r.delete(t.dataset.vrx) : r.add(t.dataset.vrx), (a.uitgesloten = [...r]));
    try {
      await vrBewaar(n);
    } catch {}
    renderBody();
  }),
  document.addEventListener("click", async (e) => {
    const t = e.target.closest("[data-vr]");
    if (!t) return;
    e.preventDefault();
    const n = t.dataset.vr,
      a = vrCfg().lijst.map((s) => ({ ...s })),
      r = a.find((s) => s.id === t.dataset.id);
    if (n === "nieuw") {
      vrForm(null);
      return;
    }
    if (n === "bewerk" && r) {
      vrForm(r);
      return;
    }
    if (n === "kies") {
      vrInst();
      return;
    }
    if (n === "afr" && r) {
      const s = t.dataset.van === VR_ONS,
        i = s ? t.dataset.aan : t.dataset.van,
        l = num(t.dataset.b),
        o = vrNaam(r, i);
      (modal(
        "Afrekening boeken",
        `<form class="form" id="fVrA">${fld("vraD", "Datum", `<input id="vraD" type="date" value="${todayISO()}">`)}${fld("vraR", "Rekening", '<select id="vraR" class="sel"><option>Kas</option><option>Rekening</option></select>')}
      ${fld("vraB", "Bedrag (€)", inp("vraB", String(l).replace(".", ","), 'inputmode="decimal"'), "full")}<div class="muted small full">${s ? "Uitgaande" : "Inkomende"} transactie in categorie <b>${esc(r.categorie)}</b> ${s ? "aan" : "van"} <b>${esc(o)}</b>. Telt niet als kost of inkomst van de activiteit.</div><div class="err full" id="vraE"></div></form>`,
        '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="vraOk">Boeken</button>',
      ),
        ($("#vraOk").onclick = async () => {
          const d = $("#vraD").value,
            c = num($("#vraB").value),
            u = $("#vraE");
          if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) {
            u.textContent = "Kies een datum.";
            return;
          }
          if (Number(d.slice(0, 4)) !== JAAR) {
            u.textContent = `De datum valt buiten boekjaar ${JAAR}.`;
            return;
          }
          if (!(c > 0)) {
            u.textContent = "Vul een bedrag in.";
            return;
          }
          const g = {
            bron: "manueel",
            jaar: JAAR,
            nr: nextNr(),
            datum: d,
            categorie: r.categorie,
            mededeling: "Verrekening " + (r.naam || r.categorie),
            partij: o,
            iban: "",
            rekening: $("#vraR").value,
            bedrag: c,
            richting: s ? "uit" : "in",
            lidId: null,
            status: null,
            verrekening: r.id,
            vrPartner: i,
          };
          $("#vraOk").disabled = !0;
          try {
            (await write("boekingen", newId("boekingen"), g), closeModal(), toast("Afrekening geboekt."), renderBody());
          } catch (m) {
            ((u.textContent = m.message || "Niet gelukt"), ($("#vraOk").disabled = !1));
          }
        }));
      return;
    }
    if (n === "partAdd") {
      ($("#vrPs").insertAdjacentHTML("beforeend", vrPartRij({ id: "p" + Date.now().toString(36), naam: "", pct: "" })), vrGelijk());
      return;
    }
    if (n === "partWeg") {
      t.closest(".vr-p").remove();
      return;
    }
    if (n === "weg" && r) {
      confirmBox(
        `Verrekening <b>${esc(r.naam || r.categorie)}</b> verwijderen? De ingevulde kosten en inkomsten van de andere partijen gaan verloren. Onze transacties blijven ongewijzigd.`,
        "Verwijderen",
        async () => {
          (await vrBewaar(a.filter((s) => s.id !== r.id)), toast("Verrekening verwijderd."), renderBody());
        },
      );
      return;
    }
    if (n === "bewaar") {
      const s = $("#vrErr"),
        i = [...document.querySelectorAll("#vrPs .vr-p")].map((m) => ({
          id: m.dataset.pid,
          naam: m.querySelector(".vr-pn").value.trim(),
          pct: num(m.querySelector(".vr-pp").value),
        }));
      if (i.length < 2) {
        s.textContent = "Voeg minstens één andere partij toe.";
        return;
      }
      if (i.some((m) => !m.naam)) {
        s.textContent = "Geef elke partij een naam.";
        return;
      }
      const l = r2(i.reduce((m, h) => m + h.pct, 0));
      if (Math.abs(l - 100) > 0.01) {
        s.textContent = `De verdeelsleutel moet samen 100% zijn (nu ${l}%).`;
        return;
      }
      const o = t.dataset.id || "vr" + Date.now().toString(36),
        d = a.find((m) => m.id === o) || {},
        c = new Set(i.map((m) => m.id)),
        u = {
          ...d,
          id: o,
          naam: $("#vrN").value.trim(),
          categorie: $("#vrC").value,
          vanaf: $("#vrV").value || "",
          tot: $("#vrT").value || "",
          partners: i,
          posten: (d.posten || []).filter((m) => c.has(m.partner)),
          uitgesloten: d.uitgesloten || [],
          afgerond: !!($("#vrA") && $("#vrA").checked),
        },
        g = a.findIndex((m) => m.id === o);
      (g >= 0 ? (a[g] = u) : a.unshift(u), (t.disabled = !0));
      try {
        (await vrBewaar(a),
          closeModal(),
          toast("Verrekening bewaard."),
          route() !== "verrekening" ? (location.hash = "#verrekening") : renderBody());
      } catch (m) {
        ((s.textContent = "Bewaren lukte niet: " + (m.message || "")), (t.disabled = !1));
      }
      return;
    }
    if (n === "postAdd") {
      const s = t.closest(".vr-add"),
        i = a.find((d) => d.id === s.dataset.id);
      if (!i) return;
      const l = num(s.querySelector(".vr-ab").value),
        o = s.querySelector(".vr-ao").value.trim();
      if (!(l > 0)) {
        toast("Vul een bedrag in.", !0);
        return;
      }
      if (!o) {
        toast("Vul een omschrijving in.", !0);
        return;
      }
      i.posten = [
        ...(i.posten || []),
        {
          id: "x" + Date.now().toString(36),
          partner: s.dataset.p,
          datum: s.querySelector(".vr-ad").value || "",
          omschrijving: o,
          bedrag: l,
          richting: s.querySelector(".vr-ar").value,
        },
      ];
      try {
        (await vrBewaar(a), renderBody());
      } catch {
        toast("Bewaren lukte niet.", !0);
      }
      return;
    }
    if (n === "postWeg" && r) {
      r.posten = (r.posten || []).filter((s) => s.id !== t.dataset.p);
      try {
        (await vrBewaar(a), renderBody());
      } catch {
        toast("Verwijderen lukte niet.", !0);
      }
      return;
    }
  }));
{
  const e = document.createElement("style");
  ((e.textContent = `.vr-k+.vr-k{margin-top:16px}.vr-uit{display:flex;flex-direction:column;gap:8px}
.vr-bet{display:flex;align-items:center;gap:12px;padding:14px 16px;border-radius:12px;background:var(--accent-soft,#fcebec);font-size:15px}.vr-bet svg{width:22px;height:22px;flex:none;fill:none;stroke:var(--accent);stroke-width:1.8}
.vr-bet.ok{background:var(--good-soft,#e7f6ee)}.vr-bet.ok svg{stroke:var(--good,#15803d)}.vr-bd{font-size:17px}
.vr-t{width:100%}.vr-t th,.vr-t td{padding:8px 10px}.vr-min{color:#b91c1c}.vr-plus{color:var(--good,#15803d)}
details[data-vrd]>summary{cursor:pointer;padding:6px 0}.vr-l{border:1px solid var(--line);border-radius:10px;max-height:360px;overflow:auto;margin-top:6px}
.vr-r{display:grid;grid-template-columns:auto 86px minmax(0,1fr) auto;gap:10px;align-items:center;padding:7px 12px;border-top:1px solid var(--line);font-size:14px}.vr-r:first-child{border-top:0}
div.vr-r{grid-template-columns:86px minmax(0,1fr) auto auto}.vr-r input{accent-color:var(--accent)}.vr-r .iconbtn svg,.vr-p .iconbtn svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.8}
.vr-add{display:grid!important;grid-template-columns:150px minmax(0,1fr) 110px 110px auto;gap:8px;margin-top:8px}.vr-add input,.vr-add select{min-width:0}
.vr-ps{display:flex;flex-direction:column;gap:8px}.vr-p{display:grid;grid-template-columns:minmax(0,1fr) 80px auto 32px;gap:8px;align-items:center}.vr-x{width:32px}
@media(max-width:760px){.vr-add{grid-template-columns:1fr 1fr}.vr-add .vr-ao{grid-column:1/-1}.vr-r{grid-template-columns:auto 70px minmax(0,1fr) auto}div.vr-r{grid-template-columns:70px minmax(0,1fr) auto auto}}`),
    document.head.appendChild(e));
}
for (const e of ["boekingen", "verwerken"]) {
  const t = VIEWS[e],
    n = function () {
      const a = t.apply(this, arguments);
      return (
        (a.actions =
          String(a.actions || "").replace(/<button class="btn" data-act="exportBoek">[\s\S]*?<\/button>/, "") +
          vrTand('data-act="finInst"')),
        a
      );
    };
  (Object.assign(n, t), (VIEWS[e] = n));
}
{
  const e = finInst;
  finInst = function () {
    (e.apply(this, arguments), typeof voetExport == "function" && voetExport("exportBoek", "Exporteren"));
  };
}
function vrInst() {
  const e = vrCfg().lijst;
  if (e.length === 1) {
    vrForm({ ...e[0] });
    return;
  }
  modal(
    "Instellingen verrekeningen",
    `<div class="stack" style="gap:8px">${e.map((t) => `<button type="button" class="btn" style="justify-content:space-between" data-vr="bewerk" data-id="${esc(t.id)}"><span>${esc(t.naam || t.categorie)}</span><span class="muted small">${t.afgerond ? "Afgerond" : "Lopend"}</span></button>`).join("")}</div>`,
    '<button class="btn" data-act="closeModal">Sluiten</button>',
  );
}
const vrPctTxt = (e) => String(r2(e)).replace(".", ",");
function vrGelijk() {
  const e = [...document.querySelectorAll("#vrPs .vr-pp")];
  if (!e.length) return;
  const t = e.length,
    n = Math.floor(1e4 / t) / 100;
  e.forEach((a, r) => (a.value = vrPctTxt(r === t - 1 ? 100 - n * (t - 1) : n)));
}
function vrBalans(e) {
  const t = [...document.querySelectorAll("#vrPs .vr-pp")];
  if (t.length < 2) return;
  const n = t.indexOf(e),
    a = t[n === t.length - 1 ? 0 : t.length - 1];
  let r = Math.min(100, Math.max(0, num(e.value)));
  const s = t.filter((i) => i !== e && i !== a).reduce((i, l) => i + num(l.value), 0);
  (r + s > 100 ? ((r = r2(100 - s)), (e.value = vrPctTxt(r))) : num(e.value) !== r && (e.value = vrPctTxt(r)),
    (a.value = vrPctTxt(Math.max(0, 100 - r - s))));
}
(document.addEventListener("input", (e) => {
  e.target.matches && e.target.matches("#vrPs .vr-pp") && e.target.value.trim() !== "" && vrBalans(e.target);
}),
  document.addEventListener("click", (e) => {
    e.target.closest &&
      e.target.closest('[data-vr="partWeg"]') &&
      setTimeout(() => {
        const t = document.querySelectorAll("#vrPs .vr-pp");
        t.length && vrBalans(t[0]);
      }, 0);
  }));
function krSugInit(e, t) {
  const n = e.querySelector("#krQ"),
    a = e.querySelector("#krSug");
  if (!n || !a) return;
  let r = [],
    s = -1;
  const i = () => {
      a.querySelectorAll("button").forEach((d, c) => d.classList.toggle("on", c === s));
    },
    l = () => {
      const d = krFold(n.value.trim());
      ((r = d.length >= 3 ? KR_SORTED.filter((c) => krFold(c.n).includes(d) || krFold(c.w).startsWith(d)).slice(0, 8) : []),
        (s = r.length ? 0 : -1),
        (a.innerHTML =
          r
            .map(
              (c, u) =>
                `<li><button type="button" data-i="${u}"><span>${esc(c.n)}<small>${esc(c.w)}</small></span>${t ? t(c) : ""}</button></li>`,
            )
            .join("") + (d.length >= 3 && !r.length ? '<li class="kr-sug-leeg">Geen straat gevonden.</li>' : "")),
        (a.hidden = d.length < 3),
        i());
    },
    o = (d) => {
      ((a.hidden = !0), (n.value = ""), n.blur(), krPick(d));
    };
  (n.addEventListener("input", l),
    n.addEventListener("focus", () => {
      n.value.trim().length >= 3 && l();
    }),
    n.addEventListener("blur", () =>
      setTimeout(() => {
        a.hidden = !0;
      }, 150),
    ),
    n.addEventListener("keydown", (d) => {
      d.key === "ArrowDown" && r.length
        ? (d.preventDefault(), (s = (s + 1) % r.length), i())
        : d.key === "ArrowUp" && r.length
          ? (d.preventDefault(), (s = (s - 1 + r.length) % r.length), i())
          : d.key === "Enter" && r.length
            ? (d.preventDefault(), o(r[Math.max(0, s)]))
            : d.key === "Escape" && ((n.value = ""), (a.hidden = !0), n.blur());
    }),
    a.addEventListener("mousedown", (d) => d.preventDefault()),
    a.addEventListener("click", (d) => {
      const c = d.target.closest("[data-i]");
      c && o(r[+c.dataset.i]);
    }));
}
{
  const e = document.createElement("style");
  ((e.textContent = `
.kr-si{cursor:text}.kr-si input{flex:1;min-width:0;border:0;outline:0;background:none;padding:0;font:inherit;color:var(--ink)}.kr-si input::placeholder{color:var(--muted)}.kr-si input::-webkit-search-cancel-button{cursor:pointer}
.kr-si:focus-within{border-color:var(--info);color:var(--ink)}
.kr-sug{position:absolute;top:calc(100% + 6px);left:0;right:0;margin:0;padding:4px;list-style:none;background:var(--surface);border:1px solid var(--line-strong);border-radius:var(--r);box-shadow:0 8px 24px rgba(17,18,20,.16);max-height:min(340px,55vh);overflow:auto}
.kr-sug button{display:flex;width:100%;align-items:center;justify-content:space-between;gap:10px;padding:9px 10px;border:0;border-radius:8px;background:none;font:inherit;font-size:14.5px;color:var(--ink);text-align:left;cursor:pointer}
.kr-sug button:hover,.kr-sug button.on{background:var(--sunken,#f1f2f3)}.kr-sug button>span:first-child{display:flex;flex-direction:column;min-width:0}.kr-sug small{color:var(--muted);font-size:12.5px}
.kr-sug em{font-style:normal;font-size:12px;color:var(--muted);white-space:nowrap}.kr-sug em.ok{color:var(--good,#15803d)}.kr-sug em.res{color:var(--info,#2563eb)}.kr-sug-leeg{padding:10px;color:var(--muted);font-size:14px}
`),
    document.head.appendChild(e));
}
(ROUTES.some((e) => e[0] === "terug") || ROUTES.push(["terug", "Terugbetalingen"]),
  (ICON.terug = ICON.terug || '<path d="M3 10l9-6 9 6"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>'));
{
  const e = NAV.find((t) => t.id === "boekhouding");
  if (e && !e.items.some((t) => t[0] === "terug")) {
    const t = e.items.findIndex((n) => n[0] === "facturen");
    e.items.splice(t < 0 ? e.items.length : t + 1, 0, ["terug", "Terugbetalingen"]);
  }
}
if (!FUNC.some((e) => e[0] === "terug")) {
  const e = FUNC.findIndex((t) => t[0] === "facturen");
  (FUNC.splice(e < 0 ? FUNC.length : e + 1, 0, ["terug", "Terugbetalingen", ["terug"], "Financiën"]), (FUNC_VAN.terug = "terug"));
}
const TB_RECHT = recht;
{
  const e = recht;
  recht = function (t) {
    const n = e.apply(this, arguments);
    return ((typeof NAV_ALIAS < "u" && NAV_ALIAS[t]) || t) === "terug" && n === "geen" ? "lezen" : n;
  };
}
const tbMag = () => !0,
  tbVol = () => ROL === "admin" || TB_RECHT("terug") === "bewerken",
  tbKan = (e) => tbVol() || (!!e && e.eigen && !["betaald", "goedgekeurd"].includes(e.status)),
  TB = { lijst: null, link: "", f: "open", laden: !1 },
  TB_ST = {
    aangevraagd: ["neutral", "Wacht op rekeningnummer"],
    ingediend: ["warn", "Te keuren"],
    goedgekeurd: ["info", "Te betalen"],
    betaald: ["ok", "Betaald"],
    geweigerd: ["nok", "Geweigerd"],
    wacht: ["neutral", "Wacht op transactie"],
    gekoppeld: ["ok", "Gekoppeld"],
  };
async function tbApi(e) {
  return api("/api/mail?f=terug", { method: "POST", body: JSON.stringify(e) });
}
async function tbLaad() {
  if (!TB.laden) {
    TB.laden = !0;
    try {
      const e = await tbApi({ actie: "lijst" });
      ((TB.lijst = Array.isArray(e && e.lijst) ? e.lijst : []), (TB.link = e && e.onkostLink), tbAutoBetaald());
    } catch {
      TB.lijst = TB.lijst || [];
    }
    ((TB.laden = !1), ["terug", "dashboard", "facturen", "inkomend"].includes(route()) && renderBody());
  }
}
function tbBoeking(e) {
  const t = e.data,
    n = String(t.iban || "")
      .replace(/\s+/g, "")
      .toUpperCase();
  if (!n) return null;
  const a = String(t.op || e.gemaakt || "").slice(0, 10);
  return (
    [...S.boekingen.values()].find(
      (r) =>
        r.richting === "uit" &&
        String(r.iban || "")
          .replace(/\s+/g, "")
          .toUpperCase() === n &&
        Math.abs(num(r.bedrag) - num(t.bedrag)) < 0.005 &&
        String(r.datum) >= a,
    ) || null
  );
}
async function tbAutoBetaald() {
  if (tbVol()) {
    for (const e of TB.lijst || [])
      if (!(e.status !== "goedgekeurd" || !tbBoeking(e)))
        try {
          const n = await tbApi({ actie: "zet", id: e.id, status: "betaald" });
          TB.lijst = n.lijst;
        } catch {}
  }
}
function tbMijnLid() {
  const e = typeof SIM_U < "u" && SIM_U && ROL !== ROL_ECHT ? SIM_U : null,
    t = String(e ? e.email : (ME && ME.email) || "").toLowerCase(),
    n = norm(e ? e.naam || "" : ME_NAME || ""),
    a = [...S.leden.values()].filter((r) => !r.geenLid && !r.dubbelVan);
  return (
    a.find((r) => t && String(r.email || "").toLowerCase() === t) ||
    a.find((r) => n && (norm(naamVol(r)) === n || norm((r.voornaam || "") + " " + (r.naam || "")) === n)) ||
    null
  );
}
let TBF = { mask: "", bon: null };
const tbKaart = () => !!document.querySelector('input[name="tbBm"][value="kaart"]:checked');
async function tbVerklein(e) {
  if (e.type === "application/pdf") {
    if (e.size > 4e6) throw new Error("De PDF is te groot (max. 4 MB).");
    return {
      data: await new Promise((r, s) => {
        const i = new FileReader();
        ((i.onload = () => r(i.result)), (i.onerror = s), i.readAsDataURL(e));
      }),
      naam: e.name,
    };
  }
  let t;
  try {
    t = await createImageBitmap(e, { imageOrientation: "from-image" });
  } catch {
    t = await new Promise((s, i) => {
      const l = new Image();
      ((l.onload = () => s(l)), (l.onerror = () => i(new Error("Dit bestand is geen foto of PDF."))), (l.src = URL.createObjectURL(e)));
    });
  }
  const n = Math.min(1, 2e3 / Math.max(t.width, t.height)),
    a = document.createElement("canvas");
  return (
    (a.width = Math.round(t.width * n)),
    (a.height = Math.round(t.height * n)),
    a.getContext("2d").drawImage(t, 0, 0, a.width, a.height),
    { data: a.toDataURL("image/jpeg", 0.82), naam: (e.name || "bon").replace(/\.[^.]+$/, "") + ".jpg" }
  );
}
async function tbIbanVan(e) {
  const t = $("#tbI");
  if (t && (t.value === TBF.mask && ((t.value = ""), t.classList.remove("tb-okv")), (TBF.mask = ""), !!e))
    try {
      const n = await tbApi({ actie: "lidiban", lidId: e.id }),
        a = String(n.iban || "");
      (a || n.masker) &&
        $("#tbI") &&
        !t.value.trim() &&
        ((TBF.mask = n.masker || a.slice(0, 4) + " •••• •••• " + a.slice(-4)), (t.value = TBF.mask), t.classList.add("tb-okv"));
    } catch {}
}
function tbForm() {
  const e = [...S.leden.values()].filter((r) => !r.geenLid && !r.dubbelVan).sort((r, s) => naamVol(r).localeCompare(naamVol(s), "nl")),
    t = (r) => e.find((s) => naamVol(s).trim() === String(r || "").trim()),
    n = tbMijnLid(),
    a = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  ((TBF = { mask: "", bon: null }),
    modal(
      "Nieuwe terugbetaling",
      `<form id="fTb" class="form">
   <div class="fld full"><label>Betaald met</label><div class="tb-bm" role="radiogroup"><label><input type="radio" name="tbBm" value="eigen" checked><span>Eigen geld</span></label><label><input type="radio" name="tbBm" value="kaart"><span>Kaart vriendenkring</span></label></div></div>
   ${fld("tbN", "Naam", `<input id="tbN" list="tbNl" maxlength="80" autocomplete="off" placeholder="Begin de naam te typen" value="${esc(n ? naamVol(n).trim() : "")}"><datalist id="tbNl">${e.map((r) => `<option value="${esc(naamVol(r).trim())}"></option>`).join("")}</datalist>`, "full")}
   ${fld("tbB", "Bedrag (€)", inp("tbB", "", 'inputmode="decimal" placeholder="0,00"'))}${fld("tbD", "Datum van de aankoop", `<input id="tbD" type="date" value="${a}" max="${a}">`)}
   ${fld("tbR", "Waarvoor?", '<textarea id="tbR" maxlength="300" rows="3" placeholder="bv. drank voor de bestuursvergadering, affiches jaarmarkt"></textarea>', "full")}
   <div class="fld full"><label for="tbBon">Kasticket of factuur</label><label class="tb-up" id="tbUp"><input type="file" id="tbBon" accept="image/*,application/pdf" hidden>${ic("upload")}<span id="tbBonT">Foto nemen of bestand kiezen</span></label><label class="tb-geen" id="tbGeenW" hidden><input type="checkbox" id="tbGeen"> Ik heb geen kasticket of factuur</label></div>
   <div class="full tb-eigen">${fld("tbI", "Rekeningnummer (IBAN) voor de terugbetaling", inp("tbI", "", 'maxlength="42" placeholder="BE00 0000 0000 0000" autocomplete="off" spellcheck="false"'), "full")}</div>
   <div class="err full" id="tbErr"></div></form>`,
      '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" data-tb="maak">Indienen</button>',
    ),
    $("#tbN").addEventListener("change", () => tbIbanVan(t($("#tbN").value))),
    $("#fTb").addEventListener("change", (r) => {
      if (r.target.name !== "tbBm") return;
      const s = tbKaart();
      (($("#fTb .tb-eigen").hidden = s), s && ($("#tbGeenW").hidden = !0));
      const i = $("#modal .modal-h h3");
      i && (i.textContent = s ? "Kasticket kaart vriendenkring" : "Nieuwe terugbetaling");
    }),
    $("#tbI").addEventListener("focus", (r) => {
      TBF.mask && r.target.value === TBF.mask && r.target.select();
    }),
    $("#tbI").addEventListener("input", (r) => {
      TBF.mask &&
        r.target.value !== TBF.mask &&
        (r.target.classList.remove("tb-okv"), r.target.value.includes("•") && (r.target.value = ""));
    }),
    $("#tbBon").addEventListener("change", async (r) => {
      const s = r.target.files[0];
      if (s) {
        $("#tbBonT").textContent = "Bezig…";
        try {
          ((TBF.bon = await tbVerklein(s)), ($("#tbBonT").textContent = "✓ " + (s.name || "bewijsstuk")), $("#tbUp").classList.add("ok"));
        } catch (i) {
          ((TBF.bon = null), ($("#tbBonT").textContent = i.message), $("#tbUp").classList.remove("ok"));
        }
      }
    }),
    n && tbIbanVan(n));
}
function tbLinkModal(e, t, n, a) {
  const r = a && a.data.lidId && S.leden.get(a.data.lidId),
    s = (a && (a.data.email || (r && r.email))) || "";
  modal(
    e,
    `<p style="margin:0 0 10px">${n}</p><div class="tb-lk"><input id="tbLk" readonly value="${esc(t)}"><button type="button" class="btn" data-tb="kopieer">${ic("copy")}Kopiëren</button></div>
   <div class="tb-sh"><div class="tb-blk"><span class="lbl">Via WhatsApp</span><a class="btn sm" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(t)}">${ic("delen")}Delen in WhatsApp</a></div><div class="tb-blk"><span class="lbl">Via mail</span>${
     a
       ? `<span class="tb-ml"><input id="tbMl" type="email" placeholder="E-mailadres" value="${esc(s)}"><button type="button" class="btn sm" data-tb="mail" data-id="${esc(a.id)}">${ic("mails")}Mailen</button></span>`
       : `<span class="tb-ml"><input id="tbMn" list="tbMnL" placeholder="Naam van het lid" autocomplete="off"><datalist id="tbMnL">${[
           ...S.leden.values(),
         ]
           .filter((i) => !i.geenLid && i.email)
           .sort((i, l) => naamVol(i).localeCompare(naamVol(l), "nl"))
           .map((i) => `<option value="${esc(naamVol(i).trim())}"></option>`)
           .join("")}</datalist><button type="button" class="btn sm" data-tb="mailOnk">${ic("mails")}Mailen</button></span>`
   }</div></div>
   ${a && (a.data.gemaild || []).length ? `<p class="muted small" style="margin:8px 0 0">Al gemaild naar ${esc(a.data.gemaild.slice(-1)[0].aan)} op ${fmtDate(String(a.data.gemaild.slice(-1)[0].op).slice(0, 10))}.</p>` : ""}`,
    '<button class="btn primary" data-act="closeModal">Sluiten</button>',
  );
}
function tbQr(e) {
  const t = e.data,
    n = inkAscii(t.tnv || t.naam).slice(0, 70),
    a = String(t.iban).replace(/\s+/g, "").toUpperCase(),
    r = inkAscii("VBHA " + (t.soort === "onkosten" ? "onkosten " : "terugbetaling ") + (t.reden || "")).slice(0, 140),
    s = qrcode(0, "M");
  (s.addData(
    ["BCD", "002", "1", "SCT", "", n, a, "EUR" + num(t.bedrag).toFixed(2), "", "", r].join(`
`),
  ),
    s.make(),
    modal(
      "Terugbetalen",
      `<div class="tb-qr"><div class="ink-qc">${s.createSvgTag({ cellSize: 5, margin: 3, scalable: !0 })}</div><div><div class="muted small">Aan</div><b>${esc(t.tnv || t.naam)}</b><div class="muted small" style="margin-top:8px">Rekening</div><b>${esc(a.replace(/(.{4})/g, "$1 ").trim())}</b><div class="muted small" style="margin-top:8px">Bedrag</div><b>${eur(t.bedrag)}</b><div class="muted small" style="margin-top:8px">Mededeling</div><span>${esc(r)}</span>
    <p class="muted small" style="margin-top:12px">Scan met de Argenta-app. Zodra de betaling in de transacties staat, gaat ze vanzelf op betaald.</p></div></div>`,
      '<button class="btn" data-act="closeModal">Sluiten</button>',
      { wide: !0 },
    ));
}
document.addEventListener("click", async (e) => {
  const t = e.target.closest("[data-tbf]");
  if (t) {
    ((TB.f = t.dataset.tbf), renderBody());
    return;
  }
  const n = e.target.closest("[data-tb]");
  if (!n) return;
  e.preventDefault();
  const a = n.dataset.tb,
    r = TB.lijst && TB.lijst.find((i) => i.id === n.dataset.id),
    s = async (i, l = {}) => {
      try {
        const o = await tbApi({ actie: "zet", id: r.id, status: i, ...l });
        return ((TB.lijst = o.lijst), renderBody(), !0);
      } catch (o) {
        return (toast(o.message, !0), !1);
      }
    };
  if (a === "nieuw") {
    tbForm();
    return;
  }
  if (a === "mailOnk") {
    const i = ($("#tbMn") || {}).value.trim(),
      l = [...S.leden.values()].find((o) => naamVol(o).trim() === i);
    if (!l) {
      toast("Kies een lid uit de lijst.", !0);
      return;
    }
    if (!l.email) {
      toast("Van dit lid is geen e-mailadres gekend.", !0);
      return;
    }
    n.disabled = !0;
    try {
      const o = await tbApi({ actie: "mailOnkost", lidId: l.id });
      (toast("Link gemaild naar " + naamVol(l).trim() + " (" + o.aan + ")."), ($("#tbMn").value = ""));
    } catch (o) {
      toast(o.message, !0);
    }
    n.disabled = !1;
    return;
  }
  if (a === "link") {
    tbLinkModal(
      "Link onkostennota",
      TB.link || "https://vbha.be/onkosten",
      "Stuur deze link naar (bestuurs)leden. Ze vullen hun onkosten in met een foto van het kasticket en hun rekeningnummer; de aanvraag verschijnt hier om goed te keuren.",
    );
    return;
  }
  if (a === "kopieer") {
    const i = $("#tbLk");
    try {
      (await navigator.clipboard.writeText(i.value), toast("Link gekopieerd."));
    } catch {
      (i.select(), document.execCommand("copy"), toast("Link gekopieerd."));
    }
    return;
  }
  if (a === "maak") {
    const i = (g) => $(g).value.trim(),
      l = $("#tbErr"),
      o = i("#tbN"),
      d = num(i("#tbB")),
      c = i("#tbI") === TBF.mask && TBF.mask ? "" : i("#tbI").replace(/\s+/g, "").toUpperCase();
    if (!o) {
      l.textContent = "Vul de naam in.";
      return;
    }
    if (!(d > 0)) {
      l.textContent = "Vul een bedrag in.";
      return;
    }
    if (!i("#tbR")) {
      l.textContent = "Schrijf kort waarvoor de kosten waren.";
      return;
    }
    if (tbKaart() && !TBF.bon) {
      l.textContent = "Neem een foto van het kasticket of laad het op.";
      return;
    }
    if (!tbKaart() && !TBF.bon && !$("#tbGeen").checked) {
      (($("#tbGeenW").hidden = !1),
        (l.textContent = "Voeg een foto van het kasticket of de factuur toe, of vink aan dat je er geen hebt."));
      return;
    }
    if (!tbKaart() && c && !inkIbanOk(c)) {
      l.textContent = "Dit IBAN-nummer klopt niet.";
      return;
    }
    const u = [...S.leden.values()].find((g) => naamVol(g).trim() === o && !g.dubbelVan);
    n.disabled = !0;
    try {
      if (tbKaart()) {
        const m = await tbApi({
          actie: "maak",
          betaald: "kaart",
          naam: o,
          bedrag: d,
          reden: i("#tbR"),
          datum: i("#tbD"),
          bon: TBF.bon,
          lidId: u ? u.id : "",
        });
        ((TB.lijst = m.lijst),
          (TB.f = "kaart"),
          closeModal(),
          renderBody(),
          toast("Kasticket bewaard. Het wordt gekoppeld zodra de betaling op de rekening staat."));
        return;
      }
      const g = await tbApi({
        actie: "maak",
        naam: o,
        bedrag: d,
        reden: i("#tbR"),
        datum: i("#tbD"),
        bon: TBF.bon,
        geenBon: !TBF.bon && $("#tbGeen").checked,
        iban: c,
        lidId: u ? u.id : "",
      });
      ((TB.lijst = g.lijst),
        (TB.f = "open"),
        renderBody(),
        tbVol()
          ? c || g.ibanVorig
            ? (closeModal(),
              toast(g.ibanVorig ? "Gekend rekeningnummer gebruikt: klaar om te betalen." : "Terugbetaling klaar om te betalen."))
            : tbLinkModal(
                "Link voor " + esc(o),
                g.link,
                `Stuur deze link naar <b>${esc(o)}</b>. Daar vult hij of zij het rekeningnummer in; daarna kan je hier betalen.`,
                g.lijst.find((m) => m.id === g.id),
              )
          : (closeModal(), toast("Ingediend. Na goedkeuring wordt het bedrag teruggestort.")));
    } catch (g) {
      ((l.textContent = g.message), (n.disabled = !1));
    }
    return;
  }
  if (r) {
    if (a === "detail") {
      tbDetail(r);
      return;
    }
    if (a === "bewaar") {
      const i = (o) => $(o).value.trim(),
        l = $("#tdErr");
      n.disabled = !0;
      try {
        const o = await tbApi({
          actie: "bewerk",
          id: r.id,
          naam: i("#tdN"),
          email: i("#tdE"),
          bedrag: num(i("#tdB")),
          datum: i("#tdD"),
          reden: i("#tdR"),
          iban: i("#tdI"),
        });
        ((TB.lijst = o.lijst), closeModal(), toast("Bewaard."), renderBody());
      } catch (o) {
        ((l.textContent = o.message), (n.disabled = !1));
      }
      return;
    }
    if (a === "kopie") {
      tbLinkModal(
        "Link voor " + esc(r.data.naam),
        r.link,
        `Stuur deze link naar <b>${esc(r.data.naam)}</b> om het rekeningnummer door te geven.`,
        r,
      );
      return;
    }
    if (a === "mail") {
      const i = ($("#tbMl") || {}).value.trim();
      if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(i)) {
        toast("Vul een geldig e-mailadres in.", !0);
        return;
      }
      n.disabled = !0;
      try {
        const l = await tbApi({ actie: "mail", id: r.id, email: i });
        ((TB.lijst = l.lijst), closeModal(), toast("Mail met de link verstuurd naar " + i + "."), renderBody());
      } catch (l) {
        (toast(l.message, !0), (n.disabled = !1));
      }
      return;
    }
    if (a === "bon") {
      const i = window.open("", "_blank");
      try {
        const l = await tbApi({ actie: "bon", id: r.id });
        if (!l.url) throw new Error("Geen bewijsstuk gevonden.");
        i ? (i.location.href = l.url) : (location.href = l.url);
      } catch (l) {
        (i && i.close(), toast(l.message, !0));
      }
      return;
    }
    if (a === "ok") {
      confirmBox(
        `Onkosten van <b>${esc(r.data.naam)}</b> (${eur(r.data.bedrag)}) goedkeuren en betalen?`,
        "Goedkeuren en betalen",
        async () => {
          if (!(await s("goedgekeurd"))) return;
          const i = (TB.lijst || []).find((l) => l.id === r.id);
          i && i.data && i.data.iban ? tbQr(i) : toast("Goedgekeurd. Er is nog geen rekeningnummer om te betalen.");
        },
      );
      return;
    }
    if (a === "nee") {
      (modal(
        "Weigeren",
        '<div class="fld"><label for="tbW">Reden (optioneel)</label><input id="tbW" maxlength="300"></div>',
        '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="tbWok">Weigeren</button>',
      ),
        ($("#tbWok").onclick = () => {
          const i = $("#tbW").value.trim();
          (closeModal(), s("geweigerd", { reden: i }));
        }));
      return;
    }
    if (a === "betaal") {
      tbQr(r);
      return;
    }
    if (a === "betaald") {
      confirmBox(`${eur(r.data.bedrag)} aan <b>${esc(r.data.naam)}</b> op betaald zetten?`, "Op betaald zetten", () => s("betaald"));
      return;
    }
    if (a === "weg") {
      confirmBox(
        `Deze ${r.data.soort === "onkosten" ? "onkostennota" : "terugbetaling"} van <b>${esc(r.data.naam)}</b> verwijderen?`,
        "Verwijderen",
        async () => {
          try {
            const i = await tbApi({ actie: "weg", id: r.id });
            ((TB.lijst = i.lijst), renderBody());
          } catch (i) {
            toast(i.message, !0);
          }
        },
      );
      return;
    }
  }
});
{
  const e = VIEWS.dashboard,
    t = function () {
      const n = e.apply(this, arguments),
        a = n.body;
      return (
        (n.body = function () {
          if (!fcMag()) return a.apply(this, arguments);
          TB.lijst || tbLaad();
          const r = (TB.lijst || []).filter((c) => c.status === "ingediend"),
            s = (TB.lijst || []).filter((c) => c.status === "goedgekeurd" && c.data.nieuw && c.data.ibanOp),
            i = (TB.lijst || []).filter((c) => c.status === "aangevraagd" && c.data.annulatie && c.data.nieuw),
            l = s.length
              ? `<div class="nmeld dm-b" role="status"><span class="nm-ic">${ic("bank")}</span><div class="nm-body"><b>${s.length === 1 ? "Rekeningnummer doorgegeven" : s.length + " rekeningnummers doorgegeven"}: klaar om terug te betalen</b><div class="nm-l">${s
                  .slice(0, 5)
                  .map(
                    (c) =>
                      `<a class="nm-i" href="#terug"><b>${esc(c.data.naam)}</b><span>${eur(c.data.bedrag)} · ${esc(String(c.data.reden || "").slice(0, 40))}</span></a>`,
                  )
                  .join("")}</div></div></div>`
              : "";
          return (
            (i.length
              ? `<div class="nmeld dm-b" role="status"><span class="nm-ic">${ic("bank")}</span><div class="nm-body"><b>${i.length === 1 ? "Terug te betalen na een annulatie" : i.length + " terugbetalingen na een annulatie"}: wacht op rekeningnummer</b><div class="nm-l">${i
                  .slice(0, 5)
                  .map(
                    (c) =>
                      `<a class="nm-i" href="#terug"><b>${esc(c.data.naam)}</b><span>${eur(c.data.bedrag)} · ${esc(String(c.data.reden || "").slice(0, 40))}</span></a>`,
                  )
                  .join("")}</div></div></div>`
              : "") +
            l +
            (r.length && !(ROL === "admin" || ROL === "boekhouder")
              ? `<div class="nmeld dm-v" role="status"><span class="nm-ic">${ic("bon")}</span><div class="nm-body"><b>${r.length === 1 ? "Een onkostennota" : r.length + " onkostennota's"} om goed te keuren</b><div class="nm-l">${r
                  .slice(0, 5)
                  .map(
                    (c) =>
                      `<a class="nm-i" href="#terug"><b>${esc(c.data.naam)}</b><span>${eur(c.data.bedrag)} · ${esc(String(c.data.reden || "").slice(0, 40))}</span></a>`,
                  )
                  .join("")}</div></div></div>`
              : "") +
            a.apply(this, arguments)
          );
        }),
        n
      );
    };
  (Object.assign(t, e), (VIEWS.dashboard = t));
}
function tbDetail(e) {
  const t = e.data,
    [n, a] = TB_ST[e.status] || ["neutral", e.status],
    r = tbKan(e) ? "" : " disabled",
    s = (l) =>
      l ? new Date(l).toLocaleString("nl-BE", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "",
    i = [
      [t.op || e.gemaakt, t.soort === "onkosten" ? "Ingediend via het formulier" : "Aangemaakt" + (t.door ? " door " + t.door : "")],
      ...(t.gemaild || []).map((l) => [l.op, "Link gemaild naar " + l.aan]),
      [t.ibanOp, "Rekeningnummer doorgegeven"],
      [t.goedgekeurdOp, "Goedgekeurd" + (t.goedgekeurdDoor ? " door " + t.goedgekeurdDoor : "")],
      [t.geweigerdOp, "Geweigerd" + (t.weigerReden ? ": " + t.weigerReden : "")],
      [t.betaaldOp, "Betaald"],
    ]
      .filter((l) => l[0])
      .sort((l, o) => String(l[0]).localeCompare(String(o[0])));
  modal(
    esc(t.naam),
    `<div class="tb-dh"><span class="pill ${n}">${a}</span><span class="pill neutral">${t.soort === "onkosten" ? "onkostennota" : "terugbetaling"}</span>${t.bon ? `<button type="button" class="btn sm ghost" data-tb="bon" data-id="${esc(e.id)}">Bewijsstuk bekijken</button>` : ""}${e.link && e.status === "aangevraagd" ? `<button type="button" class="btn sm ghost" data-tb="kopie" data-id="${esc(e.id)}">${ic("link")}Link</button>` : ""}</div>
   <form id="fTd" class="form">${fld("tdN", "Naam", inp("tdN", t.naam, 'maxlength="80"' + r))}${fld("tdE", "E-mail", inp("tdE", t.email || "", 'type="email" maxlength="160"' + r))}
    ${fld("tdB", "Bedrag (€)", inp("tdB", num(t.bedrag).toFixed(2).replace(".", ","), 'inputmode="decimal"' + r))}${fld("tdD", "Datum", `<input id="tdD" type="date" value="${esc(t.datum || "")}"${r}>`)}
    ${fld("tdR", "Reden", inp("tdR", t.reden || "", 'maxlength="300"' + r), "full")}${fld(
      "tdI",
      "Rekeningnummer (IBAN)",
      inp(
        "tdI",
        String(t.iban || "")
          .replace(/(.{4})/g, "$1 ")
          .trim(),
        'maxlength="42"' + r,
      ) +
        (t.ibanAnders
          ? `<div class="small" style="color:var(--bad,#b42318);margin-top:4px">Gekend rekeningnummer van dit lid eindigt op …${esc(t.ibanAnders)}. Controleer voor je betaalt.</div>`
          : ""),
      "full",
    )}
    <div class="full"><span class="lbl">Verloop</span><div class="tb-h">${i.map(([l, o]) => `<div><span class="muted small">${esc(s(l))}</span><span>${esc(o)}</span></div>`).join("")}</div></div>
    <div class="err full" id="tdErr"></div></form>`,
    tbKan(e)
      ? `<button class="btn danger" data-tb="weg" data-id="${esc(e.id)}" style="margin-right:auto">Verwijderen</button><button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" data-tb="bewaar" data-id="${esc(e.id)}">Bewaren</button>`
      : '<button class="btn" data-act="closeModal">Sluiten</button>',
  );
}
{
  const e = toonLid;
  toonLid = function (t) {
    const n = e.apply(this, arguments);
    return (
      fcMag() &&
        tbApi({ actie: "lidiban", lidId: t })
          .then((a) => {
            const r = document.querySelector(".modal dl.kv");
            !r ||
              r.querySelector("[data-lidiban]") ||
              r.insertAdjacentHTML(
                "beforeend",
                `<dt>Rekeningnummer</dt><dd data-lidiban>${a.iban ? esc(a.iban.replace(/(.{4})/g, "$1 ").trim()) : "–"}${canWrite ? ` <button type="button" class="lnkb" data-lidibanw="${esc(t)}">${a.iban ? "wijzigen" : "toevoegen"}</button>` : ""}</dd>`,
              );
          })
          .catch(() => {}),
      n
    );
  };
}
(document.addEventListener("click", async (e) => {
  const t = e.target.closest("[data-lidibanw]");
  if (!t) return;
  e.preventDefault();
  const n = t.dataset.lidibanw,
    a = t.closest("dd"),
    r = (a.firstChild && a.firstChild.nodeType === 3 ? a.firstChild.textContent : "").replace("–", "").trim();
  ((a.innerHTML = `<span class="tb-ib"><input id="lidIb" value="${esc(r)}" placeholder="BE.. .... .... ...." maxlength="42"><button type="button" class="btn sm" id="lidIbOk">Bewaren</button></span>`),
    $("#lidIb").focus(),
    ($("#lidIbOk").onclick = async () => {
      const s = $("#lidIb").value.replace(/\s+/g, "").toUpperCase();
      if (s && !inkIbanOk(s)) {
        toast("Dit IBAN-nummer klopt niet.", !0);
        return;
      }
      try {
        const i = await tbApi({ actie: "lidibanZet", lidId: n, iban: s });
        ((a.innerHTML = `${i.iban ? esc(i.iban.replace(/(.{4})/g, "$1 ").trim()) : "–"} <button type="button" class="lnkb" data-lidibanw="${esc(n)}">${i.iban ? "wijzigen" : "toevoegen"}</button>`),
          toast("Rekeningnummer bewaard."));
      } catch (i) {
        toast(i.message, !0);
      }
    }));
}),
  window.addEventListener("hashchange", () => {
    route() === "terug" && typeof tbLaad == "function" && tbMag() && tbLaad();
  }));
const gdAutoAan = () => ((S.config.get("algemeen") || {}).goudMail || {}).aan !== !1;
function gdKandidaten(e) {
  if (ROL !== "admin" && !e) return [];
  let t;
  try {
    t = ctx();
  } catch {
    return [];
  }
  const n = t.c && t.c.drempels && t.c.drempels.goud;
  return n
    ? [...t.rows.values()]
        .filter((a) => a.huidig && a.lid.categorie !== "Erewacht" && !a.jl.vrijstelling && !a.jl.goudMail && a.p && a.p.totaal >= n)
        .sort((a, r) => naamVol(a.lid).localeCompare(naamVol(r.lid), "nl"))
    : [];
}
const GD_WEG = "vbha_gd_weg",
  GD_ZET = new Set();
function gdSinds(e) {
  const t = e.jl || {};
  if (t.goudSinds) return t.goudSinds;
  const n = (t.goudMail && String(t.goudMail.op || "").slice(0, 10)) || todayISO(),
    a = JAAR + "_" + e.lid.id;
  return (
    canWrite &&
      !GD_ZET.has(a) &&
      S.jaarleden.has(a) &&
      (GD_ZET.add(a),
      setTimeout(() => {
        try {
          setJLid(a, { goudSinds: n });
        } catch {}
      }, 0)),
    n
  );
}
const gdGlKey = () => "vbha_gelezen_" + ((typeof ME_NAME < "u" && ME_NAME) || "x");
function gdWeg() {
  const e = new Set();
  try {
    for (const t of JSON.parse(localStorage.getItem(GD_WEG) || "[]")) e.add(t);
  } catch {}
  try {
    for (const t of JSON.parse(localStorage.getItem(gdGlKey()) || "[]")) String(t).startsWith("gd|") && e.add(String(t).slice(3));
  } catch {}
  return e;
}
let GD_T = 0;
function gdMarkeer() {
  (clearTimeout(GD_T),
    (GD_T = setTimeout(() => {
      if (route() !== "dashboard" || document.hidden) return;
      const e = [...document.querySelectorAll(".gd-m [data-gid]")].map((t) => "gd|" + t.dataset.gid);
      if (e.length)
        try {
          const t = JSON.parse(localStorage.getItem(gdGlKey()) || "[]"),
            n = [...new Set([...t, ...e])];
          n.length !== t.length && (localStorage.setItem(gdGlKey(), JSON.stringify(n.slice(-400))), window.dmSync && window.dmSync());
        } catch {}
    }, 5e3)));
}
document.addEventListener(
  "click",
  (e) => {
    const t = e.target.closest && e.target.closest("[data-dicht]"),
      n = t && t.closest(".gd-m");
    if (!n) return;
    const a = gdWeg();
    n.querySelectorAll("[data-gid]").forEach((r) => a.add(r.dataset.gid));
    try {
      localStorage.setItem(GD_WEG, JSON.stringify([...a].slice(-500)));
    } catch {}
  },
  !0,
);
function gdMeldingAuto() {
  if (ROL !== "admin") return "";
  let e;
  try {
    e = ctx();
  } catch {
    return "";
  }
  const t = e.c && e.c.drempels && e.c.drempels.goud;
  if (!t) return "";
  const n = Date.now() - (Number(((S.config.get("algemeen") || {}).goudMail || {}).dagen) || 3) * 864e5;
  let a = [...e.rows.values()]
    .filter(
      (s) =>
        s.huidig &&
        s.lid.categorie !== "Erewacht" &&
        !s.jl.vrijstelling &&
        s.p &&
        s.p.totaal >= t &&
        (!s.jl.goudMail || (s.jl.goudMail.via !== "bulk" && !s.jl.goudMail.reden && Date.parse(s.jl.goudMail.op || 0) > n)),
    )
    .sort((s, i) => naamVol(s.lid).localeCompare(naamVol(i.lid), "nl"));
  try {
    if (localStorage.getItem(GD_WEG) == null) {
      const s = a.filter((i) => i.jl.goudMail && Date.parse(i.jl.goudMail.op || 0) < Date.now() - 432e5).map((i) => JAAR + "_" + i.lid.id);
      localStorage.setItem(GD_WEG, JSON.stringify(s));
    }
  } catch {}
  const r = gdWeg();
  return (
    (a = a.filter((s) => !r.has(JAAR + "_" + s.lid.id))),
    a.length
      ? `<div class="nmeld dm-v gd-m" role="status"><span class="nm-ic">${ic("medaille")}</span><div class="nm-body"><b>${a.length === 1 ? "Een lid behaalde" : a.length + " leden behaalden"} de goudstatus voor ${JAAR + 1}</b>
   <div class="gd-l">${a
     .slice(0, 12)
     .map((s) => {
       const i = s.jl.goudMail;
       return `<div class="gd-r" data-gid="${esc(JAAR + "_" + s.lid.id)}"><span class="gd-n"><b>${esc(naamVol(s.lid))}</b><span class="muted small">${s.p.totaal} punten · goud sinds ${fmtDate(gdSinds(s))}</span></span></div>`;
     })
     .join("")}</div></div></div>`
      : ""
  );
}
function gdMelding() {
  if (gdAutoAan()) return gdMeldingAuto();
  const e = gdKandidaten();
  return e.length
    ? `<div class="nmeld dm-v gd-m" role="status"><span class="nm-ic">${ic("medaille")}</span><div class="nm-body"><b>${e.length === 1 ? "Een lid behaalde" : e.length + " leden behaalden"} de goudstatus voor ${JAAR + 1}</b>
   <div class="gd-l">${e
     .slice(0, 12)
     .map(
       (
         t,
       ) => `<div class="gd-r"><span class="gd-n"><b>${esc(naamVol(t.lid))}</b><span class="muted small">${t.p.totaal} punten${t.lid.email ? "" : " · geen e-mailadres"}</span></span>
    <span class="gd-a"><button type="button" class="btn sm" data-gd="mail" data-id="${esc(t.lid.id)}"${t.lid.email ? "" : " disabled"}>${ic("mails")}<span class="gd-tl">Proficiat-mail</span></button></span></div>`,
     )
     .join("")}</div>
   ${e.length > 1 ? `<div class="gd-al"><button type="button" class="btn sm primary" data-gd="mailAlle">${ic("mails")}Iedereen een proficiat-mail sturen</button></div>` : ""}</div></div>`
    : "";
}
async function gdDoe(e, t) {
  try {
    const n = await api("/api/mail?f=goud", { method: "POST", body: JSON.stringify({ actie: e, lidIds: t, jaar: JAAR }) }),
      a = new Date().toISOString();
    for (const r of n.resultaten || []) {
      const s = JAAR + "_" + r.lidId,
        i = S.jaarleden.get(s) || { id: s, jaar: JAAR, lidId: r.lidId };
      S.jaarleden.set(s, { ...i, goudMail: { op: a, via: "app", verstuurd: r.verstuurd } });
    }
    ((dirty = !0),
      toast(e === "mail" ? (n.mails === 1 ? "Proficiat-mail verstuurd." : n.mails + " proficiat-mails verstuurd.") : "Overgeslagen."),
      renderBody());
  } catch (n) {
    toast(n.message, !0);
  }
}
(document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-gd]");
  if (!t) return;
  e.preventDefault();
  const n = t.dataset.gd;
  if (n === "mailAlle") {
    const r = gdKandidaten().filter((s) => s.lid.email);
    confirmBox(`<b>${r.length}</b> leden een proficiat-mail sturen voor de goudstatus ${JAAR + 1}?`, "Versturen", () =>
      gdDoe(
        "mail",
        r.map((s) => s.lid.id),
      ),
    );
    return;
  }
  const a = gdKandidaten().find((r) => r.lid.id === t.dataset.id);
  if (a) {
    if (n === "mail") {
      confirmBox(
        `<b>${esc(naamVol(a.lid))}</b> (${esc(a.lid.email)}) een proficiat-mail sturen voor de goudstatus ${JAAR + 1}?`,
        "Versturen",
        () => gdDoe("mail", [a.lid.id]),
      );
      return;
    }
    n === "overslaan" && gdDoe("overslaan", [a.lid.id]);
  }
}),
  viewHook("dashboard", {
    voor: () => {
      const e = gdMelding();
      return (e && gdMarkeer(), e);
    },
  }));
{
  const e = document.createElement("style");
  ((e.textContent = `.gd-l{display:flex;flex-direction:column;gap:6px;margin-top:8px}.gd-r{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.gd-n{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;min-width:0}.gd-a{display:flex;gap:6px;flex:none}.gd-al{margin-top:10px}
@media(max-width:760px){.gd-l{gap:0;margin-top:6px}.gd-r{flex-wrap:nowrap;padding:8px 0;border-top:1px solid rgba(0,0,0,.08)}.gd-r:first-child{border-top:0}
 .gd-n{flex-direction:column;align-items:flex-start;gap:0}.gd-n b{font-size:15px}.gd-tl{display:none}.gd-a .btn{padding:6px 10px}.gd-a .btn svg{margin:0}
 .gd-al .btn{width:100%;justify-content:center}}`),
    document.head.appendChild(e));
}
document.addEventListener("change", (e) => {
  if (e.target && e.target.id === "mpBestuur") {
    try {
      localStorage.setItem("vbha_mp_bestuur", e.target.checked ? "1" : "0");
    } catch {}
    renderBody();
  }
});
{
  const e = document.createElement("style");
  ((e.textContent =
    ".mp-b{display:inline-flex;align-items:center;gap:6px;cursor:pointer;color:var(--muted,#667);font-weight:500;white-space:nowrap}.mp-b input{margin:0;width:16px;height:16px;accent-color:var(--red,#c8102e)}"),
    document.head.appendChild(e));
}
{
  let e = !1,
    t = 0;
  const n = new Set();
  appInterval(async () => {
    if (e || !gdAutoAan() || typeof canWrite > "u" || !canWrite || Date.now() - t < 6e4) return;
    const a = Number((S.config.get("algemeen") || {}).actiefJaar) || 0;
    if (a && a !== JAAR) return;
    let r;
    try {
      r = gdKandidaten(!0).filter((s) => s.lid.email && !n.has(s.lid.id));
    } catch {
      return;
    }
    if (r.length) {
      ((e = !0), (t = Date.now()));
      try {
        (await api("/api/mail?f=goud", { method: "POST", body: JSON.stringify({ actie: "auto" }) }), r.forEach((s) => n.add(s.lid.id)));
      } catch {
      } finally {
        e = !1;
      }
    }
  }, 15e3);
}
function khVorig(e, t) {
  const n = S.leden.get(e);
  if (!n) return [];
  const a = [norm(n.voornaam + " " + n.naam), norm(n.naam + " " + n.voornaam)],
    r = new Set();
  for (const s of S.ronde.values())
    Number(s.jaar) !== t - 1 ||
      s.status !== "done" ||
      !s.straat ||
      ![{ lidId: s.lidId, by: s.by }, ...(Array.isArray(s.mee) ? s.mee : [])].some((l) =>
        l.lidId ? l.lidId === e : !!(l.by && a.includes(norm(l.by))),
      ) ||
      r.add(s.straat);
  return [...r];
}
function khInfo(e) {
  const t = KR.byId.get(String(e).split("~")[0]);
  if (!t) return null;
  if (!String(e).includes("~")) return { n: t.n, a: t.a };
  const n = KR_DEEL.get(e),
    a = (KR_DELEN.get(t.id) || []).length;
  return { n: t.n + (a > 1 && n ? " (deel " + n.nr + ")" : ""), a: n ? n.a : 0 };
}
function khDozen(e) {
  const t = Number(jaarCfg(JAAR).perDoos) || 100;
  return Math.ceil(e.reduce((n, a) => n + ((khInfo(a) || {}).a || 0), 0) / t);
}
const khAan = () => ((S.config.get("algemeen") || {}).kalVorig || {}).aan === !0;
{
  const e = mlMap;
  mlMap = function (t) {
    const n = e.apply(this, arguments),
      a = t && t.lidId ? khVorig(t.lidId, JAAR) : [],
      r = String(jaarCfg(JAAR).kalTegen || "");
    n.straten_vorig_jaar = a.map((s) => (khInfo(s) || { n: s }).n).join(", ");
    {
      const s = a.length ? khDozen(a) : 0;
      n.dozen_vorig_jaar = a.length ? s + (s === 1 ? " doos" : " dozen") : "";
    }
    n.kalender_tegen = /^\d{4}-\d{2}-\d{2}$/.test(r) ? r.slice(8, 10) + "/" + r.slice(5, 7) + "/" + r.slice(0, 4) : "";
    {
      const s = /^beheer\.vbha\.be$/.test(location.hostname) ? "https://vbha.be" : location.origin;
      n.link_straten = t && t.lidId ? `${s}/kaart?l=${encodeURIComponent(t.lidId)}&j=${JAAR}&t=@@SIG@@` : s + "/kaart";
    }
    return n;
  };
}
(ML_VELDEN.push([
  "Kalenders",
  [
    ["straten_vorig_jaar", "Straten vorig jaar"],
    ["dozen_vorig_jaar", "Dozen voor die straten"],
    ["kalender_tegen", "In de bus tegen"],
    ["link_straten", "Straten opnieuw reserveren (persoonlijk)"],
  ],
]),
  ML_LINKS.push(["{link_straten}", "Straten van vorig jaar opnieuw reserveren"]));
{
  const e = vul,
    t = /\{(straten_vorig_jaar|dozen_vorig_jaar|link_straten)\}/,
    n = (a, r, s) =>
      r
        ? a
            .replace(/<div data-blok="kader">(?:(?!<\/div>)[\s\S])*?<\/div>/g, (i) => (s.test(i) ? "" : i))
            .replace(/<p\b[^>]*>(?:(?!<\/p>)[\s\S])*?<\/p>/g, (i) => (s.test(i) ? "" : i))
        : a.split(/\n/).filter((i) => !s.test(i)).join(`
`);
  vul = function (a, r, s) {
    let i = String(a || "");
    return (
      t.test(i) && !(khAan() && r && r.lidId && khVorig(r.lidId, JAAR).length) && (i = n(i, s, t)),
      /\{kalender_tegen\}/.test(i) &&
        !/^\d{4}-\d{2}-\d{2}$/.test(String(jaarCfg(JAAR).kalTegen || "")) &&
        (i = n(i, s, /\{kalender_tegen\}/)),
      e.call(this, i, r, s)
    );
  };
}
{
  const e = vul;
  vul = function (t, n, a) {
    let r = e.apply(this, arguments);
    if (a && n && n.lidId) {
      const s = encodeURIComponent(n.lidId);
      r = r.replace(
        /href="https:\/\/vbha\.be\/(banket|kinderfeest)"/g,
        (i, l) => `href="https://vbha.be/${l}?v=${s}&amp;j=${JAAR}&amp;t=@@SIG@@"`,
      );
    }
    return r;
  };
}
{
  const e = VIEWS.punten,
    t = function () {
      const n = e.apply(this, arguments);
      return (
        (n.actions = String(n.actions || "")
          .replace(
            '<button class="btn iconbtn" data-w data-act="puntInst"',
            `<button class="btn primary" data-w data-act="ptExtraBulk">${ic("plus")}Punten toevoegen</button><button class="btn iconbtn" data-w data-act="puntInst"`,
          )
          .replace(
            '<button class="btn primary" data-act="docRol" data-v="reglement"',
            '<button class="btn" data-act="docRol" data-v="reglement"',
          )),
        n
      );
    };
  (Object.assign(t, e), (VIEWS.punten = t));
}
function ptExtraBulk() {
  const e = ctx(),
    t = e.leden
      .filter((o) => o.categorie !== "Erewacht")
      .sort((o, d) => (o.naam || "").localeCompare(d.naam || "", "nl") || (o.voornaam || "").localeCompare(d.voornaam || "", "nl")),
    n = new Set();
  let a = "extra";
  const r = [
    ["shifts", "Shifts"],
    ["vergaderingen", "Vergaderingen"],
    ["kaarten", "Kaarten"],
    ["extra", "Extra inspanning"],
  ];
  modal(
    "Punten toevoegen " + JAAR,
    `<div class="seg pe-seg" role="group" aria-label="Soort">${r.map(([o, d]) => `<button type="button" data-pes="${o}"${o === "extra" ? ' class="on"' : ""}>${d}</button>`).join("")}</div><div class="form"><div class="fld full" id="peTw"><label for="peT">Omschrijving</label><input id="peT" type="text" placeholder="Bv. opbouw tent 150 jaar"></div>
    <div class="fld"><label for="peP" id="pePl">Punten per lid</label><div class="sfx"><input id="peP" type="number" min="1" step="1" inputmode="numeric"><span id="pePs">pt</span></div></div>
    <div class="fld"><label for="peQ">Leden</label><input id="peQ" type="search" placeholder="Zoek…" autocomplete="off"></div></div>
    <div class="pe-bar"><span id="peN">0 gekozen</span><span class="grow"></span><button type="button" class="btn sm ghost" id="peAl">Alle zichtbare</button><button type="button" class="btn sm ghost" id="peGeen">Geen</button></div>
    <div class="pe-l" id="peL">${t.map((o) => `<label class="pe-r" data-q="${esc(norm(naamVol(o) + " " + o.voornaam + " " + o.naam))}"${o.bestuur ? ' data-best="1"' : ""}><input type="checkbox" value="${esc(o.id)}"><span><b>${esc(o.naam)}</b> ${esc(o.voornaam || "")}</span></label>`).join("")}</div>`,
    '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="peOk">Toekennen</button>',
  );
  const s = () => {
    $("#peN").textContent = n.size + " gekozen";
  };
  $("#peL").addEventListener("change", (o) => {
    const d = o.target;
    d.type === "checkbox" && (d.checked ? n.add(d.value) : n.delete(d.value), s());
  });
  const i = () => {
    const o = norm($("#peQ").value),
      d = a === "vergaderingen";
    (document.querySelectorAll("#peL .pe-r").forEach((c) => {
      const u = d && !c.dataset.best;
      if (((c.hidden = u || (!!o && !c.dataset.q.includes(o))), u)) {
        const g = c.querySelector("input");
        g.checked && ((g.checked = !1), n.delete(g.value));
      }
    }),
      s());
  };
  $("#peQ").addEventListener("input", i);
  const l = (o) => {
    (document.querySelectorAll("#peL .pe-r").forEach((d) => {
      if (d.hidden && o) return;
      const c = d.querySelector("input");
      ((c.checked = o), o ? n.add(c.value) : n.delete(c.value));
    }),
      s());
  };
  (document.querySelectorAll("[data-pes]").forEach(
    (o) =>
      (o.onclick = () => {
        ((a = o.dataset.pes), document.querySelectorAll("[data-pes]").forEach((c) => c.classList.toggle("on", c === o)));
        const d = a === "extra";
        (($("#peTw").hidden = !d),
          ($("#pePl").textContent = d ? "Punten per lid" : "Aantal per lid"),
          ($("#pePs").textContent = d ? "pt" : { shifts: "shifts", vergaderingen: "verg.", kaarten: "kaarten" }[a]),
          !d && !$("#peP").value && ($("#peP").value = 1),
          i());
      }),
  ),
    document.querySelector("[data-pes]").click(),
    ($("#peAl").onclick = () => l(!0)),
    ($("#peGeen").onclick = () => l(!1)),
    ($("#peOk").onclick = async () => {
      const o = $("#peT").value.trim(),
        d = Math.round(num($("#peP").value)),
        c = a === "extra";
      if (c && !o) {
        toast("Vul een omschrijving in.", !0);
        return;
      }
      if (!(d > 0)) {
        toast(c ? "Vul het aantal punten in." : "Vul het aantal in.", !0);
        return;
      }
      if (!n.size) {
        toast("Kies minstens één lid.", !0);
        return;
      }
      const u = $("#peOk");
      ((u.disabled = !0), (u.textContent = "Bezig…"));
      try {
        for (const g of n) {
          const m = S.jaarleden.get(JAAR + "_" + g) || {};
          c ? await saveExtras(g, [...extraLijnen(m), { tekst: o, punten: d }]) : await setJL(g, { [a]: (Number(m[a]) || 0) + d });
        }
        (closeModal(),
          renderBody(),
          toast(
            `${c ? d + " punten" : "+" + d + " " + { shifts: d === 1 ? "shift" : "shifts", vergaderingen: d === 1 ? "vergadering" : "vergaderingen", kaarten: d === 1 ? "kaart" : "kaarten" }[a]} voor ${n.size} ${n.size === 1 ? "lid" : "leden"}.`,
          ));
      } catch (g) {
        (toast("Niet gelukt: " + (g.message || g), !0), (u.disabled = !1), (u.textContent = "Toekennen"));
      }
    }));
}
document.addEventListener("click", (e) => {
  e.target.closest('[data-act="ptExtraBulk"]') && ptExtraBulk();
});
{
  const e = document.createElement("style");
  ((e.textContent = `.pe-seg{display:grid!important;grid-template-columns:repeat(4,1fr);width:100%;margin:0 0 16px;overflow:hidden!important}.pe-seg button{padding:10px 8px;white-space:normal}@media(max-width:560px){.pe-seg{grid-template-columns:1fr 1fr}.pe-seg button:nth-child(2n){border-right:0}.pe-seg button:nth-child(-n+2){border-bottom:1px solid var(--line-strong)}}#peTw[hidden]{display:none}
.pe-bar{display:flex;align-items:center;gap:6px;margin:14px 0 6px;font-size:13.5px;color:var(--muted)}
.pe-l{max-height:46vh;overflow:auto;border:1px solid var(--line);border-radius:10px}.pe-r{display:flex;align-items:center;gap:10px;padding:9px 12px;border-top:1px solid var(--line);cursor:pointer;font-size:14.5px}.pe-r:first-child{border-top:0}.pe-r[hidden]{display:none}.pe-r input{width:18px;height:18px;margin:0}`),
    document.head.appendChild(e));
}
const xAdm = () => ROL_ECHT === "admin" && ROL === "admin",
  xLijst = (e) => extraLijnen(e).filter((t) => (t.tekst || "").trim() || +t.punten);
((extraHtml = function (e) {
  const t = xLijst(e.jl),
    n = t.reduce((r, s) => r + (+s.punten || 0), 0),
    a = esc(
      t.map((r) => (r.tekst || "Extra") + ": " + (+r.punten || 0) + " pt").join(`
`),
    );
  return xAdm()
    ? `<button type="button" class="pt-vast adm" data-act="xBew" data-id="${esc(e.lid.id)}"${a ? ` title="${a}"` : ""}>${n}</button>`
    : t.length
      ? `<button type="button" class="pt-vast adm" data-act="xToon" data-id="${esc(e.lid.id)}">${n}</button>`
      : `<span class="pt-vast">${n}</span>`;
}),
  document.addEventListener(
    "click",
    (e) => {
      const t = e.target.closest('[data-act="xToon"]');
      if (!t) return;
      e.stopPropagation();
      const n = t.dataset.id,
        a = S.leden.get(n),
        r = xLijst(S.jaarleden.get(JAAR + "_" + n) || {});
      modal(
        `Extra inspanningen ${JAAR}: ${esc(a ? naamVol(a) : "")}`,
        `<div class="xt">${r.map((s) => `<div class="xt-r"><span>${esc(s.tekst || "Extra")}</span><b>${+s.punten || 0} pt</b></div>`).join("")}<div class="xt-r xt-tot"><span>Totaal</span><b>${r.reduce((s, i) => s + (+i.punten || 0), 0)} pt</b></div></div>`,
        '<button class="btn" data-act="closeModal">Sluiten</button>',
      );
    },
    !0,
  ),
  document.addEventListener(
    "click",
    (e) => {
      const t = e.target.closest('[data-act="xBew"]');
      if (!t || ROL !== "admin") return;
      e.stopPropagation();
      const n = t.dataset.id,
        a = S.leden.get(n),
        r = xLijst(S.jaarleden.get(JAAR + "_" + n) || {}).map((l) => ({ ...l })),
        s = (l, o) =>
          `<div class="xe-r"><input type="text" data-xe="t" data-i="${o}" value="${esc(l.tekst || "")}" placeholder="Omschrijving"><div class="sfx"><input type="number" min="0" step="1" inputmode="numeric" data-xe="p" data-i="${o}" value="${+l.punten || 0}"><span>pt</span></div><button type="button" class="btn sm ghost danger" data-xe="weg" data-i="${o}">Verwijderen</button></div>`,
        i = () => {
          $("#xeL").innerHTML = r.map(s).join("") || '<p class="muted" style="margin:0">Nog geen extra inspanningen.</p>';
        };
      (modal(
        `Extra inspanningen ${JAAR}: ${esc(a ? naamVol(a) : "")}`,
        `<div id="xeL"></div><button type="button" class="btn sm" id="xePlus" style="margin-top:12px">${ic("plus")}Extra inspanning toevoegen</button>`,
        '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="xeOk">Bewaren</button>',
      ),
        i(),
        ($("#xePlus").onclick = () => {
          (r.push({ tekst: "", punten: 0 }), i());
          const l = $$('#xeL [data-xe="t"]');
          l.length && l[l.length - 1].focus();
        }),
        $("#xeL").addEventListener("input", (l) => {
          const o = l.target,
            d = +o.dataset.i;
          o.dataset.xe === "t" ? (r[d].tekst = o.value) : o.dataset.xe === "p" && (r[d].punten = Math.max(0, Math.round(num(o.value))));
        }),
        $("#xeL").addEventListener("click", (l) => {
          const o = l.target.closest('[data-xe="weg"]');
          o && (r.splice(+o.dataset.i, 1), i());
        }),
        ($("#xeOk").onclick = async () => {
          (await saveExtras(
            n,
            r.filter((l) => (l.tekst || "").trim() || +l.punten),
          ),
            closeModal(),
            renderBody(),
            toast("Aangepast."));
        }));
    },
    !0,
  ));
{
  const e = document.createElement("style");
  ((e.textContent = `.xt-r{display:flex;justify-content:space-between;gap:12px;padding:9px 0;border-top:1px solid var(--line)}.xt-r:first-child{border-top:0}.xt-r b{white-space:nowrap}.xt-tot{border-top:2px solid var(--ink)}
.xro{display:inline-flex;align-items:center;gap:10px;max-width:100%}.xro-t{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--muted);font-size:14px}
.xe-r{display:grid;grid-template-columns:1fr 110px auto;gap:8px;align-items:center}.xe-r+.xe-r{margin-top:8px}.xe-r input[type=text]{width:100%;font:inherit;padding:10px 12px;border:1px solid var(--line-strong);border-radius:8px;background:var(--surface);color:var(--ink);box-sizing:border-box}`),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent = `#modal .form:has(#peP){grid-template-columns:150px minmax(0,1fr);gap:12px 14px;align-items:end}
#modal .form:has(#peP) #peTw{grid-column:1/-1}
#modal .form:has(#peP) .sfx{min-height:40px}
#modal #peQ{min-height:40px;background-color:var(--bg-subtle);border-color:transparent;border-radius:10px}
#modal #peQ:focus{background-color:var(--bg-surface);border-color:var(--info)}
@media (max-width:420px){#modal .form:has(#peP){grid-template-columns:120px minmax(0,1fr)}}`),
    document.head.appendChild(e));
}
{
  const e = puntTable;
  puntTable = function () {
    let t = String(e.apply(this, arguments));
    return (
      (t = t.replace('<table class="rcards ptab"', '<table class="rcards ptab data-table"')),
      (t = t.replace(
        /<tr><td class="nm"([^>]*)><button type="button" class="pt-lid" data-act="toonLid" data-id="([^"]+)" title="Gegevens van dit lid">([\s\S]*?)<\/button>/g,
        (n, a, r, s) => `<tr class="click" data-act="toonLid" data-id="${r}"><td class="nm"${a}><span class="dt-id">${s}</span>`,
      )),
      t
    );
  };
}
{
  const e = document.createElement("style");
  ((e.textContent = `.ptab .dt-id b{font-weight:inherit}
table.ptab{width:100%!important}.ptab td .pt-vast{display:inline-block;min-height:0;padding:0 8px;line-height:1.5;font-weight:400;border-radius:6px}
.ptab td .pt-vast.adm:hover{background:var(--bg-surface);box-shadow:inset 0 0 0 1px var(--border-strong)}
.ptab td.num{font-variant-numeric:tabular-nums}.ptab tbody td{line-height:1.5!important;vertical-align:middle}.ptab td .medal{padding:1px 8px;line-height:1.5}`),
    document.head.appendChild(e));
}
function krWie(e) {
  if (!e) return "onbekend";
  const t = [e.by || "onbekend", ...(Array.isArray(e.mee) ? e.mee.map((n) => n && n.by).filter(Boolean) : [])];
  return t.length < 2 ? t[0] : t.slice(0, -1).join(", ") + " en " + t[t.length - 1];
}
function krMeeVeld(e) {
  return `<div class="fld"><label for="krMeeIn">Samen met <span class="muted">(optioneel)</span></label><div class="kmee" id="krMee">${(Array.isArray(
    e,
  )
    ? e
    : []
  )
    .map((n) => n && n.by)
    .filter(Boolean)
    .map((n) => `<span class="kmee-c" data-n="${esc(n)}">${esc(n)}<button type="button" aria-label="Verwijderen">×</button></span>`)
    .join("")}<input id="krMeeIn" list="krWieLijst" autocomplete="off" placeholder="Naam toevoegen…"></div></div>`;
}
function krMeeInit() {
  const e = $("#krMee"),
    t = $("#krMeeIn");
  if (!e || !t) return;
  const n = () => {
    const a = t.value.trim();
    if (a) {
      if (![...e.querySelectorAll(".kmee-c")].some((r) => norm(r.dataset.n) === norm(a))) {
        const r = document.createElement("span");
        ((r.className = "kmee-c"), (r.dataset.n = a), (r.textContent = a));
        const s = document.createElement("button");
        ((s.type = "button"), s.setAttribute("aria-label", "Verwijderen"), (s.textContent = "×"), r.append(s), e.insertBefore(r, t));
      }
      t.value = "";
    }
  };
  (t.addEventListener("keydown", (a) => {
    if (a.key === "Enter" || a.key === ",") (a.preventDefault(), a.stopPropagation(), n());
    else if (a.key === "Backspace" && !t.value) {
      const r = t.previousElementSibling;
      r && r.classList.contains("kmee-c") && r.remove();
    }
  }),
    t.addEventListener("change", n),
    t.addEventListener("blur", n),
    e.addEventListener("click", (a) => {
      const r = a.target.closest(".kmee-c button");
      r ? r.parentElement.remove() : t.focus();
    }));
}
function krMeeWaarde(e) {
  const t = $("#krMee");
  if (!t) return null;
  const n = $("#krMeeIn"),
    a = [...t.querySelectorAll(".kmee-c")].map((i) => i.dataset.n);
  n && n.value.trim() && a.push(n.value.trim());
  const r = norm(e || ""),
    s = new Set();
  return a
    .filter((i) => {
      const l = norm(i);
      return !l || l === r || s.has(l) ? !1 : (s.add(l), !0);
    })
    .map((i) => {
      const l = krLidVanNaam(i);
      return { by: l ? naamVol(l).trim() : i, lidId: l ? l.id : null };
    });
}
{
  const e = document.createElement("style");
  ((e.textContent = `.kmee{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:6px 8px;border:1px solid var(--line-strong);border-radius:8px;background:var(--surface);min-height:44px;cursor:text}
.kmee input{flex:1;min-width:140px;border:0!important;outline:0;box-shadow:none!important;padding:4px 2px!important;background:none;font:inherit;min-height:0}
.kmee-c{display:inline-flex;align-items:center;gap:4px;padding:3px 4px 3px 10px;border-radius:999px;background:var(--sunken);font-size:14px}.kmee-c button{border:0;background:none;cursor:pointer;font-size:16px;line-height:1;color:var(--muted);padding:0 4px}`),
    document.head.appendChild(e));
}
const TESTLID = "test-vbha";
let TL_RAW = null;
const tlAan = () => !!(S.config.get("testlid") || {}).aan;
function tlFilter(e) {
  const t = tlAan() && ROL_ECHT === "admin";
  let n = !1;
  for (const r of e.values())
    if (r.test && !t) {
      n = !0;
      break;
    }
  if (!n) return e;
  const a = new Map();
  for (const [r, s] of e) (s.test && !t) || a.set(r, s);
  return a;
}
viewHook("instellingen", {
  na() {
    return "";
  },
});
function tlSporen() {
  const e = (n) => n && (n.lidId === TESTLID || n.lid === TESTLID),
    t = (n) => [...(n || new Map()).entries()].filter(([a, r]) => e(r));
  return {
    ronde: t(S.ronde),
    meld: t(S.rondemeldingen),
    jl: t(S.jaarleden).filter(
      ([n, a]) => a.kal || a.kalOpgehaald || 0 || a.kalUitgevoerd || 0 || (a.kalLog || []).length || a.kalMeeTeGeven || 0,
    ),
    banket: t(S.banket),
    kinderfeest: t(S.kinderfeest),
    familiedag: t(S.familiedag),
  };
}
async function tlTerugdraaien(e) {
  let t = 0;
  const n = async (a, r, s) => {
    try {
      (await write(a, s, null, { del: !0 }), r && r.delete(s), t++);
    } catch (i) {
      console.warn(a, s, i);
    }
  };
  for (const [a] of e.ronde) await n("ronde", S.ronde, a);
  for (const [a] of e.meld) await n("rondemeldingen", S.rondemeldingen, a);
  for (const [a] of e.banket) await n("banket", S.banket, a);
  for (const [a] of e.kinderfeest) await n("kinderfeest", S.kinderfeest, a);
  for (const [a] of e.familiedag) await n("familiedag", S.familiedag, a);
  for (const [a] of e.jl)
    try {
      (await setJLid(a, {
        kal: !1,
        kalToegevoegd: !1,
        kalOpgehaald: 0,
        kalUitgevoerd: 0,
        kalTerugRest: 0,
        kalAfExact: null,
        kalLog: [],
        kalMeeTeGeven: 0,
        kalTerugTeBrengen: 0,
      }),
        t++);
    } catch (r) {
      console.warn(r);
    }
  if ((typeof KRG < "u" && KRG.clear(), typeof KR < "u" && KR.map && typeof krStyleAll == "function"))
    try {
      krStyleAll();
    } catch {}
  return t;
}
(document.addEventListener(
  "change",
  async (e) => {
    if (e.target.id !== "tlAan" || e.target.checked) return;
    const t = tlSporen(),
      n = [
        [t.ronde.length, "straat|straten op de kaart"],
        [t.meld.length, "melding|meldingen"],
        [t.jl.reduce((r, [, s]) => r + (s.kalOpgehaald || 0), 0), "doos in handen|dozen in handen"],
        [t.banket.length, "banketinschrijving|banketinschrijvingen"],
        [t.kinderfeest.length, "kinderfeestinschrijving|kinderfeestinschrijvingen"],
        [t.familiedag.length, "familiedaginschrijving|familiedaginschrijvingen"],
      ].filter(([r]) => r > 0);
    if (!n.length && !t.jl.length) return;
    e.stopImmediatePropagation();
    const a = e.target;
    ((a.checked = !0),
      confirmBox(
        `Testlid uitzetten en alles van het testlid terugdraaien?<br><span class="muted small">${
          n
            .map(([r, s]) => {
              const [i, l] = s.split("|");
              return `${kalFmt ? kalFmt(r) : r} ${r === 1 ? i : l}`;
            })
            .join(" · ") || "kalenderverdeling"
        }</span><br><span class="small">Straten komen terug op te doen en dozen terug in stock.</span>`,
        "Terugdraaien en uitzetten",
        async () => {
          try {
            const r = await tlTerugdraaien(t);
            (await write("config", "testlid", { aan: !1 }),
              (a.checked = !1),
              TL_RAW && (S.leden = tlFilter(TL_RAW)),
              (dirty = !0),
              schedule(),
              toast(`Testlid staat uit. ${r} ${r === 1 ? "wijziging" : "wijzigingen"} teruggedraaid.`),
              render(!0));
          } catch (r) {
            toast("Terugdraaien lukte niet: " + (r.message || r), !0);
          }
        },
      ));
  },
  !0,
),
  document.addEventListener("change", async (e) => {
    if (e.target.id !== "tlAan") return;
    const t = e.target.checked;
    try {
      (await write("config", "testlid", { aan: t }),
        TL_RAW && (S.leden = tlFilter(TL_RAW)),
        (dirty = !0),
        schedule(),
        toast(t ? "Testlid staat aan." : "Testlid staat uit."));
    } catch (n) {
      ((e.target.checked = !t), toast(n.message, !0));
    }
  }),
  Object.assign(ICON, {
    inschrijving: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9z"/><path d="M9 13l2 2 4-4"/>',
    medaille: '<circle cx="12" cy="15" r="5"/><path d="M8.5 11 6 3h4l2 4 2-4h4l-2.5 8"/><path d="M12 13v4"/>',
    alarm: '<path d="M12 4 2.5 20h19z"/><path d="M12 10v4M12 17h.01"/>',
    betaal:
      '<rect x="2.5" y="5.5" width="19" height="13" rx="2.5"/><path d="M15 9.5a3.2 3.2 0 1 0 0 5"/><path d="M9.5 11h4.5M9.5 13h4.5"/>',
    geld: '<rect x="2.5" y="5.5" width="19" height="13" rx="2.5"/><path d="M15 9.5a3.2 3.2 0 1 0 0 5"/><path d="M9.5 11h4.5M9.5 13h4.5"/><path d="M19 3v4M17 5h4"/>',
    bon: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
    qr: '<rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1"/><rect x="14" y="3.5" width="6.5" height="6.5" rx="1"/><rect x="3.5" y="14" width="6.5" height="6.5" rx="1"/><path d="M14 14h2.5v2.5H14zM18 18h2.5v2.5H18zM18 14h2.5M14 18v2.5h2"/>',
    lidplus: '<circle cx="10" cy="8" r="4"/><path d="M3 20c0-3.5 3-6 7-6s7 2.5 7 6"/><path d="M19 8v6M16 11h6"/>',
  }));
const TBD_BEW = new Set();
function tbdBewaar(e, t) {
  if (TBD_BEW.has(e.id) || !(ROL === "admin" || ROL === "boekhouder")) return;
  const n = e.inkomend || {},
    a = {};
  if (
    (n.domi == null && inkDomi(e) && (a.domi = !0),
    !n.totaal && !n.bedragPdf && t && Number(t.totaal) > 0 && (a.bedragPdf = Number(t.totaal)),
    t && t.tekstOk && n.verval === void 0 && (a.verval = t.verval || ""),
    !n.nr && t && t.nr && (a.nr = t.nr),
    !Object.keys(a).length)
  )
    return;
  TBD_BEW.add(e.id);
  const r = S.documenten.get(e.id) || e;
  write("documenten", e.id, { ...stripId(r), inkomend: { ...(r.inkomend || {}), ...a } }).catch(() => {});
}
function tbDashLijst() {
  if (typeof inkDocs == "function")
    for (const n of inkDocs()) n.inkomend && inkOpen(n) && tbdBewaar(n, (typeof INK < "u" && INK.txt.get(n.id)) || null);
  const e =
      typeof inkDocs == "function"
        ? inkDocs()
            .filter((n) => n.inkomend && inkOpen(n) && !inkDomi(n) && !(typeof inkBetaald == "function" && inkBetaald(n)))
            .map((n) => {
              const a = (typeof INK < "u" && INK.txt.get(n.id)) || {},
                r = inkTot(n) || Number(a.totaal) || 0,
                s = r > 0 ? r - inkSom(n.id) : 0;
              (!r || (n.inkomend || {}).verval === void 0) &&
                typeof inkLees == "function" &&
                !INK.txt.has(n.id) &&
                !INK.bezig.has(n.id) &&
                /pdf/i.test(n.type || n.naam) &&
                inkLees(n)
                  .then(() => {
                    INK.txt.has(n.id) && route() === "dashboard" && renderBody();
                  })
                  .catch(() => {});
              const i = n.inkomend || {},
                l = i.nr || a.nr || (typeof inkNrUit == "function" ? inkNrUit(i.onderwerp || n.omschrijving) : ""),
                o = String(i.ontvangen || n.op || "").slice(0, 10),
                d = i.verval || a.verval || "";
              return {
                soort: "f",
                id: n.id,
                naam: inkVan(n) || n.naam,
                bedrag: s > 0.005 ? s : null,
                info: "factuur" + (l ? " " + l : "") + (d ? (d < todayISO() ? " · vervallen sinds " : " · vervalt ") + fmtDate(d) : ""),
              };
            })
        : [],
    t = ((typeof TB < "u" && TB.lijst) || [])
      .filter((n) => n.status === "goedgekeurd" || n.status === "ingediend")
      .map((n) => ({
        soort: "o",
        id: n.id,
        naam: n.data.naam,
        bedrag: Number(n.data.bedrag) || null,
        info: (n.data.soort === "onkosten" ? "onkostennota" : "terugbetaling") + (n.status === "ingediend" ? " · nog goed te keuren" : ""),
        iban: !!n.data.iban,
        nieuw: n.status === "ingediend",
      }));
  return e.concat(t);
}
{
  const e = VIEWS.dashboard,
    t = function () {
      const n = e.apply(this, arguments),
        a = n.body;
      return (
        (n.body = function () {
          const r = a.apply(this, arguments);
          if (!(ROL === "admin" || ROL === "boekhouder")) return r;
          typeof TB < "u" && !TB.lijst && typeof tbLaad == "function" && tbLaad();
          const s = tbDashLijst();
          if (!s.length) return r;
          const i = s.reduce((l, o) => l + (o.bedrag || 0), 0);
          return (
            `<div class="panel tbd"><div class="panel-h"><h2><span class="tbd-ic">${ic("qr")}</span>Te verwerken betalingen</h2></div><div class="tbd-l">${s.map((l) => `<div class="tbd-r"><a class="tbd-n" href="#${l.soort === "f" ? "inkomend" : "terug"}"><b>${esc(l.naam)}</b><span>${esc(l.info)}</span></a><span class="tbd-b">${l.bedrag != null ? eur(l.bedrag) : ""}</span>${l.soort === "f" ? `<button type="button" class="btn sm tbd-ico" data-inkbet="${esc(l.id)}" aria-label="Betalen" title="Betalen">${ic("qr")}<span>Betalen</span></button>` : l.nieuw ? `<button type="button" class="btn sm" data-tb="ok" data-id="${esc(l.id)}">Goedkeuren</button>` : l.iban ? `<button type="button" class="btn sm tbd-ico" data-tb="betaal" data-id="${esc(l.id)}" aria-label="Betalen" title="Betalen">${ic("qr")}<span>Betalen</span></button>` : '<span class="pill neutral">wacht op rekeningnr.</span>'}</div>`).join("")}</div></div>` +
            r
          );
        }),
        n
      );
    };
  (Object.assign(t, e), (VIEWS.dashboard = t));
}
async function ktVerklein(e) {
  if (!/^image\//.test(e.type) || /gif|svg/.test(e.type)) return e;
  try {
    const t = await createImageBitmap(e),
      n = 1800,
      a = Math.min(1, n / Math.max(t.width, t.height)),
      r = document.createElement("canvas");
    ((r.width = Math.round(t.width * a)), (r.height = Math.round(t.height * a)), r.getContext("2d").drawImage(t, 0, 0, r.width, r.height));
    const s = await new Promise((i) => r.toBlob(i, "image/jpeg", 0.82));
    return s ? new File([s], (e.name || "kasticket").replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" }) : e;
  } catch {
    return e;
  }
}
{
  const e = boekingForm;
  boekingForm = function (t, n, a) {
    if ((e(t, n, a), !n || !t || !(ROL === "admin" || ROL === "boekhouder"))) return;
    const r = $("#fBoek");
    if (!r) return;
    const s = S.boekingen.get(n) || t,
      i = s.documentId && S.documenten.get(s.documentId);
    if (i) {
      if (i.map === "Kastickets") {
        const l = r.querySelector(".ink-fb span");
        l && l.firstChild && l.firstChild.nodeType === 3 && (l.firstChild.textContent = "Kasticket: ");
      }
      return;
    }
    (r.insertAdjacentHTML(
      "beforeend",
      `<div class="full kt-r"><label class="btn sm ghost kt-b">${ic("upload")}<span>Kasticket toevoegen</span><input type="file" id="ktF" accept="image/*,application/pdf" hidden></label></div>`,
    ),
      ($("#ktF").onchange = async (l) => {
        const o = l.target.files && l.target.files[0];
        if (!o) return;
        const d = $(".kt-b span");
        d && (d.textContent = "Bezig met opladen…");
        try {
          const c = await ktVerklein(o);
          if (c.size > 15 * 1048576) throw new Error("Het bestand is te groot (max. 15 MB).");
          const u = agId("doc"),
            g = (c.name.match(/\.[a-z0-9]+$/i) || [".jpg"])[0].toLowerCase(),
            m = `Kasticket ${fmtDate(s.datum)} ${s.partij || ""}`.trim().replace(/[\/\\]/g, "-") + g,
            h = `Kastickets/${u}${g}`,
            { error: x } = await SB.storage
              .from(DOC_BUCKET)
              .upload(h, c, { contentType: c.type || "application/octet-stream", upsert: !1 });
          if (x) throw x;
          await write("documenten", u, {
            naam: m,
            pad: h,
            map: "Kastickets",
            grootte: c.size,
            type: c.type || "",
            omschrijving: s.mededeling || "",
            door: ME_NAME || "",
            op: new Date().toISOString(),
            kasticket: { boekingId: n },
          });
          const b = S.boekingen.get(n) || s;
          (await write("boekingen", n, { ...stripId(b), documentId: u }),
            closeModal(),
            toast("Kasticket toegevoegd."),
            setTimeout(() => boekingForm(S.boekingen.get(n) || { ...b, documentId: u }, n), 60));
        } catch (c) {
          (d && (d.textContent = "Kasticket toevoegen"), toast("Opladen lukte niet: " + c.message, !0));
        }
      }));
  };
}
ROUTES.some((e) => e[0] === "kalfin") || ROUTES.push(["kalfin", "Kalenders overzicht"]);
var NAV_ALIAS = (typeof NAV_ALIAS < "u" && NAV_ALIAS) || {};
NAV_ALIAS.kalfin = "kalenders";
for (const e of NAV) e && e.items && (e.items = e.items.filter((t) => t[0] !== "kalfin"));
var kfFinMag = () => ROL === "admin" || ROL === "boekhouder";
KAL_TABS.some((e) => e[0] === "kalfin") || KAL_TABS.unshift(["kalfin", "Overzicht"]);
{
  const e = kalTabs;
  kalTabs = function (t) {
    const n = e.apply(this, arguments);
    return kfFinMag() ? n : n.replace(/<a href="#kalfin"[^>]*>[^<]*<\/a>/, "");
  };
}
let KF = { jaar: null, data: null, vorig: null, bezig: !1, fout: "" };
async function kfLaad() {
  if (!KF.bezig) {
    ((KF.bezig = !0), (KF.fout = ""));
    try {
      const e = (t) => api("/api/mail?f=bcsplit", { method: "POST", body: JSON.stringify({ actie: "kalstat", jaar: t }) });
      (([KF.data, KF.vorig] = await Promise.all([e(JAAR), e(Number(JAAR) - 1).catch(() => null)])), (KF.jaar = JAAR));
    } catch (e) {
      KF.fout = e.message;
    }
    ((KF.bezig = !1), route() === "kalfin" && renderBody());
  }
}
const kfEur = (e) => eur(e);
function kfMed(e) {
  if (!e.length) return 0;
  const t = [...e].sort((a, r) => a - r),
    n = t.length >> 1;
  return t.length % 2 ? t[n] : (t[n - 1] + t[n]) / 2;
}
((VIEWS.kalfin = () => ({
  title: "Kalenders " + JAAR,
  sub: "Financieel overzicht",
  body() {
    if (!kfFinMag()) return kalTabs("kalfin") + '<div class="empty">Enkel voor de administrator en de boekhouder.</div>';
    if ((KF.jaar !== JAAR && !KF.bezig && setTimeout(kfLaad, 0), KF.jaar !== JAAR && !KF.fout))
      return kalTabs("kalfin") + '<div class="laad" role="status"><span class="lader-c"></span><span class="sr">Laden</span></div>';
    const e = ctx(),
      t = [...S.boekingen.values()].filter((j) => wjVan(j) === Number(JAAR)),
      n = t.filter((j) => j.categorie === "Kalenders"),
      a = n.filter((j) => j.richting !== "uit"),
      r = n.filter((j) => j.richting === "uit"),
      s = (j) => j.reduce((C, U) => C + (Number(U.bedrag) || 0), 0),
      i = (j) => j.regelNaam === "Bancontact uitgesplitst" || BC_PARTIJ.test(j.partij || ""),
      l = s(a.filter((j) => j.rekening === "Kas")),
      o = s(a.filter((j) => j.rekening !== "Kas" && i(j))),
      d = s(a.filter((j) => j.rekening !== "Kas" && !i(j))),
      c = Number(KF.data && KF.data.onderweg) || 0,
      u = l + o + d + c,
      g = s(r),
      m = t.filter((j) => j.categorie === "Sponsoring"),
      h = s(m.filter((j) => j.richting !== "uit")),
      x = s(m.filter((j) => j.richting === "uit"));
    let b = h;
    try {
      b = [...S.sponsors.values()].filter((j) => !spStop(j)).reduce((j, C) => j + num(C.bedrag), 0);
    } catch {}
    const p = b,
      f = b - h,
      k = u + p - g - x,
      v = kalJr,
      y = v(Number(JAAR)),
      A = v(Number(JAAR) - 1);
    ((y.si += f), (y.res += f), (y.kin += c), (y.res += c));
    const M = y.res;
    let w = 0;
    try {
      if (typeof KR_STREETS < "u" && KR_STREETS.length) {
        const j = krMarks(),
          C = krDelen();
        w = KR_STREETS.reduce((U, W) => U + krAdrGedaan(W, j, C), 0);
      }
    } catch {}
    let z = 0;
    for (const j of S.jaarleden.values()) Number(j.jaar) === Number(JAAR) && j.lidId !== "test-vbha" && (z += Number(j.kalUitgevoerd) || 0);
    const E = Number(jaarCfg(JAAR).perDoos) || 100,
      I = z * E,
      B = I || (Number(jaarCfg(JAAR).kalenderStock) || 0) * E,
      T = ((KF.data && KF.data.betalingen) || []).map((j) => ({ ...j, o: !1 })),
      D = kalOvBoek,
      R = D(Number(JAAR)).map((j) => ({
        a: Number(j.bedrag) || 0,
        d: String(j.datum || ""),
        o: !0,
        n: j.partij || "",
        m: j.mededeling || "",
      })),
      O = KF.vorig ? (KF.vorig.betalingen || []).length + D(Number(JAAR) - 1).length : 0,
      K = (() => {
        const j = Number(JAAR) - 1;
        let C = 0;
        for (const W of S.jaarleden.values()) Number(W.jaar) === j && W.lidId !== "test-vbha" && (C += Number(W.kalUitgevoerd) || 0);
        const U = Number(jaarCfg(j).perDoos) || 100;
        return C * U || (Number(jaarCfg(j).kalenderStock) || 0) * U;
      })(),
      V = T.concat(R),
      N = V.map((j) => j.a),
      _ = N.length,
      H = N.reduce((j, C) => j + C, 0),
      P = T.length,
      J = R.length,
      ae = _ ? Math.max(...N) : 0,
      se = _ ? H / _ : 0,
      de = kfMed(N),
      re = new Map();
    for (const j of N) re.set(j, (re.get(j) || 0) + 1);
    const Q = [...re.entries()].sort((j, C) => C[1] - j[1] || C[0] - j[0])[0],
      q = (j, C, U) =>
        `<div class="tile"><span class="lbl">${j}</span><span class="val">${C}</span>${U ? `<span class="muted small">${U}</span>` : ""}</div>`,
      Y = [
        [0, 5, "5€"],
        [5, 10, "10€"],
        [10, 15, "15€"],
        [15, 20, "20€"],
        [20, 25, "25€"],
        [25, 30, "30€"],
        [30, 40, "40€"],
        [40, 50, "50€"],
        [50, 1e9, "> 50€"],
      ],
      F = (j, C, U) => (j > C + 1e-9 && j <= U + 1e-9) || (C === 0 && j <= U);
    ((KF.P = T.concat(R)), (KF.SCH = Y), (KF.inS = F));
    const G = Y.map(([j, C, U]) => ({
        l: U,
        q: T.filter((W) => F(W.a, j, C)).length,
        o: R.filter((W) => F(W.a, j, C)).length,
        get n() {
          return this.q + this.o;
        },
      })),
      Z = Math.max(1, ...G.map((j) => j.n)),
      ie = new Map();
    for (const j of V) {
      const C = ie.get(j.d) || { q: 0, o: 0, nq: 0, no: 0 };
      ((C[j.o ? "o" : "q"] += j.a), C[j.o ? "no" : "nq"]++, ie.set(j.d, C));
    }
    const X = [...ie.entries()]
        .filter(([j]) => j >= JAAR + "-" + kalSz().van)
        .sort()
        .map(([j, C]) => [j, C.q + C.o, C]),
      oe = Math.max(1, ...X.map((j) => j[1])),
      ce = X.length ? X.reduce((j, C) => (C[1] > j[1] ? C : j)) : null,
      ne = (j, C, U, W, ee, te) =>
        `<span class="kf-b"><i style="width:${(j / U) * 100}%" data-t="Bancontact: ${W(j)}${ee != null ? " · " + le(ee) : ""}"></i><i class="ov" style="width:${(C / U) * 100}%" data-t="Overschrijving: ${W(C)}${te != null ? " · " + le(te) : ""}"></i></span>`,
      le = (j) => j + " " + (j === 1 ? "betaling" : "betalingen");
    return (
      kalTabs("kalfin") +
      `
  <div class="tiles kf-t kf-t4">${q("Totale winst", `<span style="color:var(--${M >= 0 ? "good" : "bad"})">${M >= 0 ? "" : "−"}${kfEur(Math.abs(M))}</span>`, "")}
    ${q("Omzet kalenders", kfEur(u), "")}
    
    ${q("Kosten kalenders", kfEur(g), "")}${q("Respons", B && KF.data ? kalRespons(_, B) : "–", "")}</div>

  <div class="panel"><div class="panel-h"><h2>Betalingen</h2><span class="kf-lg"><i></i>Bancontact${_ ? " " + Math.round((P / _) * 100) + "%" : ""} <i class="ov"></i>overschrijving${_ ? " " + (100 - Math.round((P / _) * 100)) + "%" : ""}</span></div>
   ${
     KF.bezig && !KF.data
       ? '<div class="laad" role="status"><span class="lader-c"></span><span class="sr">Laden</span></div>'
       : KF.fout
         ? `<div class="empty">${esc(KF.fout)}</div>`
         : _
           ? `
   <div class="panel-b"><div class="tiles kf-t">${q("Aantal betalingen", _.toLocaleString("nl-BE"), "")}${q("Meest gegeven", Q ? kfEur(Q[0]) : "–", "")}${q("Gemiddelde per betaling", kfEur(se), "")}${q("Hoogste betaling", kfEur(ae), "")}</div>
   <div class="kf-2"><div><h3 class="kf-h">Verdeling van de bedragen</h3>${G.map((j, C) => (C === G.length - 1 && !j.n ? "" : `<div class="kf-r kf-rn"><span class="kfx-k" data-kfv="${C}">${j.l}</span>${ne(j.q, j.o, Z, le)}<b>${j.n}</b></div>`)).join("")}</div>
   <div class="kf-pd${KF_PD_ALLE ? " alle" : ""}">${X.length > 10 ? `<button type="button" class="kf-h kf-pdk" data-kfpd aria-expanded="${KF_PD_ALLE}">Per dag <small>${KF_PD_ALLE ? "alle " + X.length + " dagen ▴" : "laatste 10 · toon alle " + X.length + " ▾"}</small></button>` : '<h3 class="kf-h">Per dag</h3>'}${X.map(([j, C, U], W) => `<div class="kf-r${!KF_PD_ALLE && W < X.length - 10 ? " kf-oud" : ""}"><span class="kfx-k" data-kfd="${j}">${fmtDate(j).slice(0, 5)}</span>${ne(U.q, U.o, oe, kfEur, U.nq, U.no)}<b>${kfEur(C)}</b></div>`).join("")}</div></div></div>`
           : '<div class="empty">Nog geen betalingen.</div>'
   }</div>
  ${
    A.kin || A.si
      ? (() => {
          const j = (U, W, ee) => {
              if (!W) return '<td class="num muted" data-l="Verschil">–</td>';
              const te = U - W,
                pe = Math.round((te / Math.abs(W)) * 100);
              return `<td class="num" data-l="Verschil" style="color:var(--${(ee ? te <= 0 : te >= 0) ? "good" : "bad"})">${te >= 0 ? "+" : "−"}${kfEur(Math.abs(te))}</td>`;
            },
            C = (U, W, ee, te) =>
              `<tr><td>${U}</td><td class="num" data-l="${JAAR}">${kfEur(W)}</td><td class="num" data-l="${Number(JAAR) - 1}">${kfEur(ee)}</td>${j(W, ee, te)}</tr>`;
          return `<div class="panel"><div class="panel-h"><h2>Vergelijking met vorig jaar</h2><span class="kv-lg"><i></i>${JAAR} <i class="v"></i>${Number(JAAR) - 1}</span></div>${kvGrafieken(y, A, I)}${
            ((KF.detHtml = `<div class="tw"><table class="kf-vg"><thead><tr><th></th><th class="num">${JAAR}</th><th class="num">${Number(JAAR) - 1}</th><th class="num">Verschil</th></tr></thead><tbody>
      ${C("Totale winst", y.res, A.res).replace(/<td class="num" data-l="(\d{4})">([^<]*)<\/td>/g, (U, W, ee) => `<td class="num" data-l="${W}" style="font-weight:700;color:var(--${(W == JAAR ? y.res : A.res) >= 0 ? "good" : "bad"})">${ee}</td>`)}${C("Omzet kalenders", y.kin, A.kin)}${C("Sponsors", y.si, A.si)}${C("Kosten kalenders", y.kuit, A.kuit, !0)}
      ${y.opl && A.opl ? `<tr><td>Oplage</td><td class="num" data-l="${JAAR}">${y.opl.toLocaleString("nl-BE")}</td><td class="num" data-l="${Number(JAAR) - 1}">${A.opl.toLocaleString("nl-BE")}</td><td class="num muted" data-l="Verschil">${y.opl - A.opl >= 0 ? "+" : "−"}${Math.abs(y.opl - A.opl).toLocaleString("nl-BE")}</td></tr>` + C("Kostprijs per kalender", (y.kuit - y.si) / y.opl, (A.kuit - A.si) / A.opl, !0) + C("Gemiddelde omzet per kalender", y.kin / y.opl, A.kin / A.opl) + C("Winst per kalender", y.res / y.opl, A.res / A.opl) : ""}
      ${
        B && K && O
          ? (() => {
              const U = (_ / B) * 100,
                W = (O / K) * 100,
                ee = U - W,
                te = (pe) => pe.toLocaleString("nl-BE", { maximumFractionDigits: 1 }) + " %";
              return `<tr><td>Respons</td><td class="num" data-l="${JAAR}">${te(U)}</td><td class="num" data-l="${Number(JAAR) - 1}">${te(W)}</td><td class="num" data-l="Verschil" style="color:var(--${ee >= 0 ? "good" : "bad"})">${ee >= 0 ? "+" : "−"}${Math.abs(ee).toLocaleString("nl-BE", { maximumFractionDigits: 1 })} %</td></tr>`;
            })()
          : ""
      }</tbody></table></div>`),
            (KF.detJaar = JAAR),
            "")
          }</div>`;
        })()
      : ""
  }`
    );
  },
})),
  document.addEventListener("click", (e) => {
    let t = document.getElementById("kfTip");
    const n = e.target.closest && e.target.closest(".kf-b i[data-t], .kv-bar[data-t]");
    if ((document.querySelectorAll(".kf-b i.on").forEach((r) => r.classList.remove("on")), !n)) {
      t && t.remove();
      return;
    }
    (n.classList.add("on"),
      t || ((t = document.createElement("div")), (t.id = "kfTip"), (t.className = "kf-tip"), document.body.appendChild(t)),
      (t.textContent = n.dataset.t));
    const a = n.getBoundingClientRect();
    ((t.style.left = Math.max(8, Math.min(innerWidth - t.offsetWidth - 8, a.left + a.width / 2 - t.offsetWidth / 2)) + "px"),
      (t.style.top = a.top + scrollY - t.offsetHeight - 8 + "px"));
  }),
  addEventListener("hashchange", () => {
    const e = document.getElementById("kfTip");
    e && e.remove();
  }),
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-kfv],[data-kfd]");
    if (!t || !KF.P) return;
    let n, a;
    if (t.dataset.kfv != null) {
      const [s, i, l] = KF.SCH[Number(t.dataset.kfv)];
      ((n = KF.P.filter((o) => KF.inS(o.a, s, i))), (a = "Betalingen " + l));
    } else ((n = KF.P.filter((s) => s.d === t.dataset.kfd)), (a = "Betalingen " + fmtDate(t.dataset.kfd)));
    n = [...n].sort((s, i) => (s.d + (s.t || "")).localeCompare(i.d + (i.t || "")));
    const r = n.reduce((s, i) => s + i.a, 0);
    modal(
      a,
      `<div class="muted small" style="margin-bottom:8px">${n.length} ${n.length === 1 ? "betaling" : "betalingen"} · ${kfEur(r)}</div><div class="tw"><table class="kf-lt"><tbody>${n.map((s) => `<tr><td class="nw">${fmtDate(s.d).slice(0, 5)}${s.t ? " " + esc(s.t) : ""}</td><td><span class="kf-dot${s.o ? " ov" : ""}"></span>${s.o ? "Overschrijving" : "Bancontact"}${s.n ? ` <span class="muted">· ${esc(s.n)}</span>` : ""}${s.m ? `<div class="muted small">${esc(s.m)}</div>` : ""}</td><td class="num"><b>${kfEur(s.a)}</b></td></tr>`).join("")}</tbody></table></div>`,
      '<button class="btn" data-act="closeModal">Sluiten</button>',
    );
  }));
function kvReeks(e) {
  const t = kalSz(),
    n = e + "-" + t.van,
    a = (t.tot < t.van ? e + 1 : e) + "-" + t.tot,
    r = new Date(n + "T12:00:00"),
    s = Math.round((new Date(a + "T12:00:00") - r) / 864e5) + 1,
    i = new Array(s).fill(0);
  for (const o of S.boekingen.values()) {
    if (o.categorie !== "Kalenders" || o.richting === "uit") continue;
    const d = String(o.datum || "");
    if (d < n || d > a) continue;
    const c = Math.round((new Date(d + "T12:00:00") - r) / 864e5);
    c >= 0 && c < s && (i[c] += Number(o.bedrag) || 0);
  }
  let l = 0;
  return { d0: r, n: s, cum: i.map((o) => (l += o)) };
}
function kvVloeiend(e) {
  const t = e.length;
  if (!t) return "";
  if (t < 3) return e.map((s, i) => (i ? "L" : "M") + s[0].toFixed(1) + " " + s[1].toFixed(1)).join("");
  const n = [],
    a = [];
  for (let s = 0; s < t - 1; s++) n.push((e[s + 1][1] - e[s][1]) / (e[s + 1][0] - e[s][0] || 1));
  ((a[0] = n[0]), (a[t - 1] = n[t - 2]));
  for (let s = 1; s < t - 1; s++) a[s] = n[s - 1] * n[s] <= 0 ? 0 : (n[s - 1] + n[s]) / 2;
  for (let s = 0; s < t - 1; s++) {
    if (n[s] === 0) {
      a[s] = a[s + 1] = 0;
      continue;
    }
    const i = a[s] / n[s],
      l = a[s + 1] / n[s],
      o = i * i + l * l;
    if (o > 9) {
      const d = 3 / Math.sqrt(o);
      ((a[s] = d * i * n[s]), (a[s + 1] = d * l * n[s]));
    }
  }
  let r = "M" + e[0][0].toFixed(1) + " " + e[0][1].toFixed(1);
  for (let s = 0; s < t - 1; s++) {
    const i = (e[s + 1][0] - e[s][0]) / 3;
    r += `C${(e[s][0] + i).toFixed(1)} ${(e[s][1] + a[s] * i).toFixed(1)} ${(e[s + 1][0] - i).toFixed(1)} ${(e[s + 1][1] - a[s + 1] * i).toFixed(1)} ${e[s + 1][0].toFixed(1)} ${e[s + 1][1].toFixed(1)}`;
  }
  return r;
}
let KVK = 1e9,
  KV_W = 1;
const kvPos = (e) => (e <= KVK ? e : KVK + (e - KVK) * KV_W),
  kvTerug = (e) => (e <= KVK ? e : KVK + (e - KVK) / KV_W);
let KV_UITLEG = null;
function kvUitlegTekst(e) {
  const t = KV_UITLEG;
  if (!t) return "";
  const n = (a) => "€ " + a.toLocaleString("nl-BE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${Math.round(t.f * 100)}% bedeeld. Een bedeelde kalender brengt dit jaar naar verwachting ${n(t.pk)} op${t.pk0 ? " (vorig jaar " + n(t.pk0) + ")" : ""}; betalingen komen gemiddeld ${Math.round(t.tau)} dagen na de bedeling binnen. Omzet volgens dit jaar ${e(t.eD)}${t.eK ? ", volgens vorig jaar " + e(t.eK) + "; gewogen " + Math.round(t.f * 100) + "/" + (100 - Math.round(t.f * 100)) : ""}.`;
}
function kvLagSchat(e, t, n, a) {
  try {
    if (!(t >= 7 && n > 0 && a > 0) || typeof krAll != "function") return null;
    const r = new Map(),
      s = (g, m) => {
        if (!(m > 0)) return;
        const h = String(g || "").slice(0, 10);
        if (!/^\d{4}-\d{2}-\d{2}$/.test(h)) return;
        const x = Math.max(0, Math.min(t, Math.round((new Date(h + "T12:00:00") - e.d0) / 864e5)));
        r.set(x, (r.get(x) || 0) + m);
      },
      i = krAll();
    for (const g in i) {
      const m = i[g],
        h = KR.byId.get(g);
      m && m.status === "done" && h && s(m.at, h.a);
    }
    if (typeof krDelen == "function") {
      const g = krDelen();
      for (const m in g) {
        const h = g[m],
          x = KR_DEEL.get(m);
        if (!h || h.status !== "done" || !x) continue;
        const b = String(m).split("~")[0];
        (i[b] && i[b].status === "done") || s(h.at, x.a);
      }
    }
    {
      const g = Math.min(...r.keys());
      if (g > 0 && e.cum[g - 1] > 0) {
        const m = r.get(g);
        r.delete(g);
        const h = Math.max(0, [...Array(g).keys()].find((x) => e.cum[x] > 0) - 3);
        r.set(h, (r.get(h) || 0) + m);
      }
    }
    const l = [...r.entries()],
      o = l.reduce((g, m) => g + m[1], 0);
    if (o < 50) return null;
    let d = null;
    for (let g = 1; g <= 45; g += 0.5) {
      let m = 0,
        h = 0;
      const x = [];
      for (let f = 0; f <= t; f++) {
        let k = 0;
        for (const [v, y] of l) {
          const A = f - v + 1;
          A > 0 && (k += y * (1 - Math.exp(-A / g)));
        }
        (x.push(k), (m += e.cum[f] * k), (h += k * k));
      }
      if (!h) continue;
      const b = m / h;
      let p = 0;
      for (let f = 0; f <= t; f++) {
        const k = e.cum[f] - b * x[f];
        p += k * k;
      }
      (!d || p < d.e) && (d = { e: p, y: b, tau: g });
    }
    if (!d || !(d.y > 0)) return null;
    const c = Math.max(e.cum[t], d.y * o);
    return { eD: (c * a) / n, pk: c / n, tau: d.tau, adr: o };
  } catch {
    return null;
  }
}
function kvGrafieken(e, t, n) {
  const a = Number(JAAR),
    r = kvReeks(a),
    s = kvReeks(a - 1),
    i = Math.max(r.n, s.n);
  ((KVK = Math.round((new Date(a + 1 + "-01-01T12:00:00") - r.d0) / 864e5)),
    KVK > 0 && KVK < i - 1 ? (KV_W = KVK / (2 * (i - 1 - KVK))) : ((KVK = 1e9), (KV_W = 1)));
  const l = Math.round((new Date(todayISO() + "T12:00:00") - r.d0) / 864e5),
    o = l < 0 ? -1 : Math.min(l, r.n - 1),
    d = (R) => s.cum[Math.min(R, s.n - 1)] || 0,
    c = s.cum[s.n - 1] || 0,
    u = o >= 0 ? r.cum[o] : 0,
    g = Number(e.opl) || 0,
    m = g > 0 ? Math.min(1, n / g) : 0,
    h = [];
  let x = 0,
    b = null;
  if (o >= 0 && o < r.n - 1 && u > 0) {
    const O = o >= 14 ? (u - r.cum[o - 14]) / 14 : u / (o + 1),
      K = (F) => (F < 0 ? 0 : d(F)),
      V = (F) => {
        const G = F - 10,
          Z = Math.min(F + 10, s.n - 1);
        return Z < G ? 0 : (K(Z) - K(G - 1)) / (Z - G + 1);
      },
      N = V(o),
      _ = [];
    let H = 0;
    for (let F = o + 1; F < r.n; F++) {
      const G = N > 0 ? (O * V(F)) / N : O * Math.max(0, 1 - (F - o) / (r.n - o));
      _.push((H += G));
    }
    const P = u + H,
      J = n > 0 && g > 0 ? u * Math.max(1, g / n) : 0;
    (P > u && h.push(["volgens het huidige tempo", P]),
      J && m >= 0.3 && h.push([`volgens ${Math.round(m * 100)}% bedeelde kalenders`, J]),
      (x = P > u && J && m >= 0.3 ? (1 - m) * P + m * J : P > u ? P : m >= 0.3 ? J : 0),
      x && (b = r.cum.map((F, G) => (G < o ? null : G === o ? u : u + (x - u) * (H > 0 ? _[G - o - 1] / H : (G - o) / (r.n - 1 - o))))));
    const ae = Number(t.opl) || 0,
      se = (F, G) => Math.round((new Date(F + "T12:00:00") - G) / 864e5),
      de = jaarCfg(a).kalTegen,
      re = jaarCfg(a - 1).kalTegen || a + "-01-15",
      Q = g > 0 && ae > 0 && c > 0 ? (g * c) / ae : 0,
      q = kvLagSchat(r, o, n, g);
    KV_UITLEG = null;
    let Y = Q;
    if (
      (q && Q
        ? ((Y = (1 - m) * Q + m * q.eD), (KV_UITLEG = { f: m, eK: Q, eD: q.eD, pk: q.pk, pk0: c / ae, tau: q.tau }))
        : q && ((Y = q.eD), (KV_UITLEG = { f: m, eK: 0, eD: q.eD, pk: q.pk, pk0: 0, tau: q.tau })),
      Y > u * 1.02 && /^\d{4}-\d{2}-\d{2}$/.test(de || ""))
    ) {
      const F = Math.min(s.n - 1, Math.max(0, se(re, s.d0))),
        G = Math.max(0, se(de, r.d0)),
        Z = Math.min(r.n - 1, Math.max(o + 1, G + 7)),
        ie = c > d(F) ? (c - d(F)) / c : 0,
        X = Y - u,
        oe = X * (1 - ie);
      ((x = Y),
        (h.length = 0),
        h.push(["prognose", Y]),
        (b = r.cum.map((ce, ne) => {
          if (ne < o) return null;
          if (ne <= Z) return u + (oe * (ne - o)) / (Z - o);
          const le = c > d(F) ? (d(F + (ne - Z)) - d(F)) / (c - d(F)) : (ne - Z) / (r.n - 1 - Z);
          return u + oe + (X - oe) * le;
        })));
    }
  }
  const p = (R) => (R < 0 ? "−" : "") + "€ " + Math.round(Math.abs(R)).toLocaleString("nl-BE"),
    f = (Number(e.res) || 0) - u,
    k = (Number(t.res) || 0) - c,
    v = (R, O = 3) =>
      R.map((K, V) => {
        const N = Math.min(O, V, R.length - 1 - V);
        if (!N) return K;
        const _ = V - N,
          H = V + N;
        let P = 0;
        for (let J = _; J <= H; J++) P += R[J];
        return P / (H - _ + 1);
      }),
    y = (o >= 0 ? v(r.cum.slice(0, o + 1)) : []).concat(r.cum.slice(o + 1)).map((R) => R + f),
    A = v(s.cum).map((R) => R + k),
    M = b
      ? b
          .slice(0, o)
          .map(() => null)
          .concat(v(b.slice(o), 7))
          .map((R) => (R == null ? null : R + f))
      : null,
    w = x ? x + f : 0,
    z = (R, O, K) => {
      const V = R < 400 ? 44 : 58,
        N = 10,
        _ = 14,
        H = 26,
        P = R - V - N,
        J = O - _ - H,
        ae = [0, ...A, ...(o >= 0 ? y.slice(0, o + 1) : []), ...(x ? [w] : [])],
        se = Math.max(...ae),
        de = Math.min(...ae),
        re = Math.max(1, se - de),
        Q = [1, 2, 2.5, 5, 10].map((j) => j * Math.pow(10, Math.floor(Math.log10(re / 4)))).find((j) => re / j <= 5) || re / 4,
        q = Math.ceil((se + re * 0.06) / Q) * Q,
        Y = Math.floor(de / Q) * Q,
        F = (j) => V + (kvPos(j) / kvPos(i - 1)) * P,
        G = (j) => _ + J - ((j - Y) / (q - Y || 1)) * J,
        Z = (j, C = 0) => kvVloeiend(j.map((U, W) => [F(W + C), G(U)]));
      let ie = "";
      for (let j = Y; j <= q + 1e-6; j += Q)
        ie += `<line x1="${V}" x2="${R - N}" y1="${G(j)}" y2="${G(j)}" class="${Math.abs(j) < 1e-6 ? "kv-nul" : "kv-gr"}"/><text x="${V - 8}" y="${G(j) + 4}" text-anchor="end" class="kv-ax">${Math.abs(j) < 1e-6 ? "0" : (j < 0 ? "−" : "") + Math.round((Math.abs(j) / 1e3) * 10) / 10 + "k"}</text>`;
      let X = "";
      for (let j = 0; j < i; j++) {
        const C = new Date(r.d0.getTime() + j * 864e5);
        ((C.getDate() === 1 && (R >= 400 || (j <= KVK + 1 && C.getMonth() !== 1) || j === KVK)) || j === 0 || (R < 400 && j === i - 1)) &&
          (j >= i - 2 || F(i - 1) - F(j) >= 30) &&
          (X += `<line x1="${F(j)}" x2="${F(j)}" y1="${_ + J}" y2="${_ + J + 4}" class="kv-gr"/><text x="${F(j)}" y="${O - 6}" text-anchor="${j === 0 ? "start" : j >= i - 2 ? "end" : "middle"}" class="kv-ax">${C.toLocaleDateString("nl-BE", { month: "short" }).replace(".", "")}</text>`);
      }
      const oe = M ? Z(M.slice(o), o) : "",
        ce = M
          ? `<circle cx="${F(r.n - 1)}" cy="${G(w)}" r="4" class="kv-pp"/><text x="${F(r.n - 1) - 6}" y="${G(w) + (w < 0 || G(w) - 10 < _ + 12 ? 20 : -10)}" text-anchor="end" class="kv-pl">Prognose ${p(w)}${KV_UITLEG ? `<title>${esc(kvUitlegTekst(p))}</title>` : ""}</text>`
          : "",
        ne = o >= 0 ? Z(y.slice(0, o + 1)) : "",
        le = o >= 0 ? `<circle cx="${F(o)}" cy="${G(y[o])}" r="4.5" class="kv-pa"/>` : "";
      return `<svg viewBox="0 0 ${R} ${O}" class="kv-svg ${K}" data-sw="${R}" data-pl="${V}" data-iw="${P}" role="img" aria-label="Winst kalenders doorheen het seizoen, ${a} tegenover ${a - 1}">${ie}${X}${(() => {
        const j = A[A.length - 1];
        if (!isFinite(j)) return "";
        const C = G(j);
        return `<line x1="${V}" x2="${R - N}" y1="${C}" y2="${C}" class="kv-vj"/>`;
      })()}
    <path d="${Z(A)}" class="kv-lb"/>${oe ? `<path d="${oe}" class="kv-lp"/>` : ""}${ce}${ne ? `<path d="${ne}" class="kv-la"/>` : ""}${le}<line class="kv-x" x1="0" x2="0" y1="${_}" y2="${_ + J}" style="display:none"/><rect x="${V}" y="${_}" width="${P}" height="${J}" fill="transparent" class="kv-hit"/></svg>`;
    },
    E = `<div class="kv-c"><h3 class="kf-h">Winst</h3><div class="kv-svgw">${z(600, 230, "kv-gr1")}${z(340, 220, "kv-gr2")}<div class="kv-tip" hidden></div></div></div>`;
  KV = { A: r, B: s, tot: o, n: i, kEur: p, WA: r.cum.map((R) => R + f), WB: s.cum.map((R) => R + k), WP: M };
  const I = [
      ["Omzet", e.kin, t.kin],
      ["Sponsors", e.si, t.si],
      ["Kosten", e.kuit, t.kuit],
      ["Winst", e.res, t.res],
    ],
    B = Math.max(1, ...I.flatMap((R) => [Math.abs(R[1]), Math.abs(R[2])])),
    T = (R, O, K) =>
      `<div class="kv-br"><span class="kv-trk"><span class="kv-bar ${O}" style="width:${Math.max(0.6, (Math.abs(R) / B) * 100)}%" data-t="${K}: ${R < 0 ? "−" : ""}${p(Math.abs(R))}"></span></span><b>${R < 0 ? "−" : ""}${p(Math.abs(R))}</b></div>`,
    D = `<div class="kv-c"><h3 class="kf-h">Kerncijfers</h3>${I.map(([R, O, K]) => `<div class="kv-rij"><span class="kv-l">${R}</span><div>${T(O, "a", R + " " + a)}${T(K, "b", R + " " + (a - 1))}</div></div>`).join("")}</div>`;
  return `<div class="panel-b kv-wrap">${E}${D}</div>`;
}
let KV = null,
  KV_OPEN = !1;
{
  const e = document.createElement("style");
  ((e.textContent =
    ".kv-vj{stroke:#c06c97;stroke-opacity:.45;stroke-width:1;stroke-dasharray:3 4;fill:none}.kv-vjt{font-size:10.5px;fill:#c06c97;fill-opacity:.8}"),
    document.head.appendChild(e));
}
(document.addEventListener(
  "toggle",
  (e) => {
    e.target && e.target.id === "kvDet" && (KV_OPEN = e.target.open);
  },
  !0,
),
  document.addEventListener("pointermove", (e) => {
    const t = e.target.closest && e.target.closest(".kv-svg"),
      n = document.querySelector(".kv-tip");
    if (!t || !KV) {
      (n && (n.hidden = !0), document.querySelectorAll(".kv-x").forEach((h) => (h.style.display = "none")));
      return;
    }
    const a = +t.dataset.sw,
      r = +t.dataset.pl,
      s = +t.dataset.iw,
      i = t.getBoundingClientRect(),
      l = ((e.clientX - i.left) / i.width) * a,
      o = Math.max(0, Math.min(KV.n - 1, Math.round(kvTerug(((l - r) / s) * kvPos(KV.n - 1))))),
      d = r + (kvPos(o) / kvPos(KV.n - 1)) * s,
      c = t.querySelector(".kv-x");
    (c.setAttribute("x1", d), c.setAttribute("x2", d), (c.style.display = ""));
    const u = new Date(KV.A.d0.getTime() + o * 864e5),
      g = Number(JAAR);
    ((n.innerHTML = `<b>${u.toLocaleDateString("nl-BE", { day: "numeric", month: "long" })}</b><span><i class="a"></i>${g}: ${o <= KV.tot ? KV.kEur(KV.WA[o]) : KV.WP && KV.WP[o] != null ? "prognose " + KV.kEur(KV.WP[o]) : "–"}</span><span><i class="b"></i>${g - 1}: ${KV.kEur(KV.WB[Math.min(o, KV.B.n - 1)])}</span>`),
      (n.hidden = !1));
    const m = (d / a) * i.width;
    n.style.left =
      Math.max(0, Math.min(i.width - n.offsetWidth, m + 12 > i.width - n.offsetWidth ? m - n.offsetWidth - 12 : m + 12)) + "px";
  }));
{
  const e = document.createElement("style");
  ((e.textContent = `:root{--kv-a:#2F6FE4;--kv-b:#C2709A}:root[data-theme="dark"]{--kv-a:#5A8BE8;--kv-b:#BE6E98}
.kv-wrap{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:28px;border-bottom:1px solid var(--line)}@media(max-width:860px){.kv-wrap{grid-template-columns:1fr;gap:18px}}
.kv-lg{display:inline-flex;align-items:center;gap:6px;font-size:13px;color:var(--muted)}.kv-lg i{width:10px;height:10px;border-radius:3px;background:var(--kv-a);display:inline-block}.kv-lg i.v{background:var(--kv-b);margin-left:8px}
.kv-det>summary{cursor:pointer;list-style:none;display:flex;align-items:center;gap:8px;padding:12px 18px;font-weight:700;font-size:13px;color:var(--ink)}.kv-det>summary::-webkit-details-marker{display:none}.kv-det>summary::before{content:"";flex:none;width:16px;height:16px;background:var(--muted);-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M9 6l6 6-6 6'/%3E%3C/svg%3E") center/16px no-repeat;mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M9 6l6 6-6 6'/%3E%3C/svg%3E") center/16px no-repeat;transition:transform .15s}.kv-det[open]>summary::before{transform:rotate(90deg)}.kv-det[open]>summary{border-bottom:1px solid var(--line)}.kv-svgw{position:relative}.kv-gr2{display:none!important}@media(max-width:560px){.kv-gr1{display:none!important}.kv-gr2{display:block!important}}.kv-svg{width:100%;height:auto;display:block;touch-action:pan-y}.kv-gr{stroke:var(--line);stroke-width:1}.kv-nul{stroke:var(--muted);stroke-width:1;opacity:.6}.kv-ax{font-size:11px;fill:var(--muted)}
.kv-la,.kv-lb{fill:none;stroke-width:2;stroke-linejoin:round;stroke-linecap:round}.kv-la{stroke:var(--kv-a)}.kv-lb{stroke:var(--kv-b)}.kv-pa{fill:var(--kv-a);stroke:var(--surface);stroke-width:2}.kv-lp{fill:none;stroke:var(--kv-a);stroke-width:2;stroke-dasharray:5 5;opacity:.75}.kv-pp{fill:var(--surface);stroke:var(--kv-a);stroke-width:2}.kv-pl{font-size:11.5px;font-weight:600;fill:var(--ink)}.kv-prog{margin-top:8px;font-size:13px;display:flex;flex-direction:column;gap:2px}.kv-prog span{color:var(--muted);font-size:12.5px}.kv-x{stroke:var(--muted);stroke-width:1;stroke-dasharray:3 3}
.kv-tip{position:absolute;top:8px;background:var(--surface);border:1px solid var(--line);border-radius:8px;padding:7px 10px;font-size:12.5px;box-shadow:0 4px 14px rgba(0,0,0,.08);pointer-events:none;display:flex;flex-direction:column;gap:2px;white-space:nowrap}.kv-tip[hidden]{display:none}
.kv-tip i{display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:6px}.kv-tip i.a{background:var(--kv-a)}.kv-tip i.b{background:var(--kv-b)}
.kv-wrap>.kv-c:last-child{display:flex;flex-direction:column}.kv-wrap>.kv-c:last-child>.kv-rij{flex:1}
.kv-rij{display:grid;grid-template-columns:72px minmax(0,1fr);gap:10px;align-items:center;padding:7px 0;border-top:1px solid var(--line)}.kv-rij:first-of-type{border-top:0}.kv-l{font-size:13px;color:var(--muted)}
.kv-br{display:flex;align-items:center;gap:8px;margin:2px 0}.kv-br b{font-size:12.5px;font-weight:600;white-space:nowrap;font-variant-numeric:tabular-nums}.kv-trk{flex:1;min-width:0;display:flex}
.kv-br b{flex:none;min-width:64px;text-align:right}
.kv-bar{height:12px;border-radius:0 4px 4px 0;cursor:pointer;flex:none;display:block}.kv-bar.a{background:var(--kv-a)}.kv-bar.b{background:var(--kv-b)}`),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent =
    ".tiles.kf-t.kf-t4{grid-template-columns:repeat(4,minmax(0,1fr))}@media(max-width:760px){.tiles.kf-t.kf-t4{grid-template-columns:1fr 1fr}}"),
    document.head.appendChild(e));
}
let KF_PD_ALLE = !1;
document.addEventListener("click", (e) => {
  e.target.closest("[data-kfpd]") && ((KF_PD_ALLE = !KF_PD_ALLE), renderBody());
});
{
  const e = document.createElement("style");
  ((e.textContent =
    ".kf-oud{display:none!important}.kf-pdk{display:flex;align-items:baseline;gap:8px;width:100%;background:none;border:0;padding:0;cursor:pointer;text-align:left;color:inherit;font-family:inherit}.kf-pdk small{font-weight:500;color:var(--muted);font-size:12px}.kf-pdk:hover small{color:var(--accent)}"),
    document.head.appendChild(e));
}
const KAL_BC_RE = /bancontact|payconiq|worldline|segregated account|banksys|ccv/i;
function kalOvBoek(e) {
  const t = kalSz(),
    n = e + "-" + t.van,
    a = (t.tot < t.van ? e + 1 : e) + "-" + t.tot;
  return [...S.boekingen.values()].filter(
    (r) =>
      r.categorie === "Kalenders" &&
      r.richting !== "uit" &&
      r.rekening !== "Kas" &&
      !(
        r.regelNaam === "Bancontact uitgesplitst" ||
        r.bulk ||
        r.bulkVan ||
        BC_PARTIJ.test(r.partij || "") ||
        KAL_BC_RE.test((r.partij || "") + " " + (r.mededeling || ""))
      ) &&
      String(r.datum || "") >= n &&
      String(r.datum || "") <= a,
  );
}
function kalRespons(e, t) {
  return t ? ((e / t) * 100).toLocaleString("nl-BE", { maximumFractionDigits: 1 }) + " %" : "–";
}
function kalJr(e) {
  const t = (p) => p.reduce((f, k) => f + (Number(k.bedrag) || 0), 0),
    n = [...S.boekingen.values()].filter((p) => wjVan(p) === e),
    a = n.filter((p) => p.categorie === "Kalenders"),
    r = n.filter((p) => p.categorie === "Sponsoring"),
    s = todayISO().slice(4),
    i = (p) => String(p.datum || "").slice(0, 4) + s;
  let l = 0;
  for (const p of S.jaarleden.values()) Number(p.jaar) === e && p.lidId !== "test-vbha" && (l += Number(p.kalUitgevoerd) || 0);
  const o = t(a.filter((p) => p.richting !== "uit")),
    d = t(a.filter((p) => p.richting === "uit")),
    c = t(r.filter((p) => p.richting !== "uit")),
    u = t(r.filter((p) => p.richting === "uit")),
    g = jaarCfg(e),
    m = (Number(g.kalenderStock) || 0) * (Number(g.perDoos) || 100),
    h = Number(g.kalSponsVast),
    x = h > 0 ? h : c,
    b = h > 0 ? 0 : u;
  return {
    opl: m,
    kin: o,
    kinTot: t(a.filter((p) => p.richting !== "uit" && String(p.datum || "") <= String(e) + s)),
    kuit: d,
    si: x,
    res: o + x - d - b,
    dz: l,
    n: a.filter((p) => p.richting !== "uit").length,
  };
}
function kalFin(e) {
  const t = kalJr(e);
  if (e !== Number(JAAR)) return t;
  const n = (o) => o.reduce((d, c) => d + (Number(c.bedrag) || 0), 0),
    a = [...S.boekingen.values()].filter((o) => wjVan(o) === e),
    r = n(a.filter((o) => o.categorie === "Sponsoring" && o.richting !== "uit"));
  let s = r;
  try {
    s = [...S.sponsors.values()].filter((o) => !spStop(o)).reduce((o, d) => o + num(d.bedrag), 0);
  } catch {}
  const i = Number(typeof KF < "u" && KF.data && KF.data.onderweg) || 0,
    l = s - r;
  return { ...t, si: t.si + l, res: t.res + l + i, kin: t.kin + i };
}
const KZ = { zones: null, res: null, key: "", open: null, sort: "y" },
  KZ_ZONE_EXTRA = { keizersplein: "west", "korte-nieuwstraat": "west", boterstraat: "west" },
  KZ_DG_EXTRA = {
    hazelaarstraat: "nieuwerkerken",
    kwadesteenstraat: "nieuwerkerken",
    kwalestraat: "nieuwerkerken",
    restert: "nieuwerkerken",
    sintelstraat: "nieuwerkerken",
    zurendries: "nieuwerkerken",
  };
function kzDeelgem(e) {
  const t = String(e).split("~")[0],
    n = t.match(/--([a-z-]+)$/);
  return n ? n[1] : ((S.config.get("kalzone") || {}).deelgemeente || {})[t] || KZ_DG_EXTRA[t] || "aalst";
}
const KZ_DG = {
  aalst: "Aalst",
  hofstade: "Hofstade",
  nieuwerkerken: "Nieuwerkerken",
  gijzegem: "Gijzegem",
  baardegem: "Baardegem",
  meldert: "Meldert",
  moorsel: "Moorsel",
  herdersem: "Herdersem",
  erembodegem: "Erembodegem",
  nieuwerkerkenaalst: "Nieuwerkerken",
};
function kzNaamDg(e) {
  return (
    KZ_DG[e] ||
    e
      .split("-")
      .map((t) => t[0].toUpperCase() + t.slice(1))
      .join(" ")
  );
}
function kzMidden(e) {
  try {
    const t = krGeo(e);
    let n = 0,
      a = 0,
      r = 0;
    for (const s of t || []) for (const i of s) ((n += i[1]), (a += i[0]), r++);
    return r ? [n / r, a / r] : null;
  } catch {
    return null;
  }
}
function kzZones() {
  if (KZ.zones) return KZ.zones;
  const e = Math.cos((50.94 * Math.PI) / 180),
    t = new Map();
  for (const r of KR_STREETS) {
    const s = kzMidden(r.id);
    if (!s) continue;
    const i = kzDeelgem(r.id);
    (t.has(i) || t.set(i, []), t.get(i).push({ id: r.id, a: Number(r.a) || 0, x: s[0] * 111320 * e, y: s[1] * 111320 }));
  }
  const n = new Map(),
    a = [];
  for (const [r, s] of [...t].sort((i, l) => i[0].localeCompare(l[0]))) {
    const i = s.reduce((p, f) => p + f.a, 0),
      l = s.map((p) => Math.max(1, p.a)),
      o = l.reduce((p, f) => p + f, 0),
      d = s.reduce((p, f, k) => p + f.x * l[k], 0) / o,
      c = (p) => {
        const f = s.map((v, y) => [p(v), l[y]]).sort((v, y) => v[0] - y[0]);
        let k = 0;
        for (const [v, y] of f) if (((k += y), k >= o / 2)) return v;
        return f.length ? f[f.length - 1][0] : 0;
      },
      u = c((p) => p.y),
      g = r === "aalst" ? c((p) => p.x) : d,
      m = r === "aalst" ? ["noord", "oost", "zuid", "west"] : s.length > 1 ? ["noord", "zuid"] : [""],
      h = s.map((p) => {
        const f = KZ_ZONE_EXTRA[p.id];
        if (f && m.includes(f)) return m.indexOf(f);
        if (r !== "aalst") return m.length > 1 && p.y < u ? 1 : 0;
        const k = p.x - g,
          v = p.y - u;
        return Math.abs(v) >= Math.abs(k) ? (v >= 0 ? 0 : 2) : k >= 0 ? 1 : 3;
      }),
      x = m.length;
    m.forEach((p, f) => a.push({ id: r + "-" + f, naam: kzNaamDg(r) + (p ? " " + p : ""), dg: r, adr: 0, straten: [] }));
    const b = a.length - x;
    s.forEach((p, f) => {
      const k = a[b + h[f]];
      ((k.adr += p.a), k.straten.push(p.id), n.set(p.id, k.id));
    });
  }
  for (let r = a.length - 1; r >= 0; r--) a[r].straten.length || a.splice(r, 1);
  return ((KZ.zones = { Z: a, zone: n }), KZ.zones);
}
((KZ.bc = {}), (KZ.bcBezig = {}));
function kzBcLaad(e) {
  if (!(KZ.bc[e] !== void 0 || KZ.bcBezig[e])) {
    if (e === Number(JAAR) - 1 && typeof KF < "u" && KF.vorig) {
      KZ.bc[e] = KF.vorig.betalingen || [];
      return;
    }
    ((KZ.bcBezig[e] = !0),
      api("/api/mail?f=bcsplit", { method: "POST", body: JSON.stringify({ actie: "kalstat", jaar: e }) })
        .then((t) => {
          KZ.bc[e] = (t && t.betalingen) || [];
        })
        .catch(() => {
          KZ.bc[e] = null;
        })
        .finally(() => {
          ((KZ.bcBezig[e] = !1), (KZ.key = ""), /^#kal(fin|analyse)/.test(location.hash) && renderBody());
        }));
  }
}
function kzLevDag(e, t, n) {
  const a = String(e || "").slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(a) ? Math.max(0, Math.min(n, Math.round((new Date(a + "T12:00:00") - t) / 864e5))) : null;
}
function kzLeveringen(e, t, n, a) {
  const { zone: r } = kzZones(),
    s = [],
    i = new Set(),
    l = (o, d) => {
      const c = String(o).split("~")[0],
        u = String(o).includes("~") ? KR_DEEL.get(o) : KR.byId.get(o),
        g = KR.byId.get(c);
      if (!u || !r.has(c) || i.has(o)) return;
      const m = kzLevDag(d, t, n);
      m != null &&
        (i.add(o), s.push({ id: o, n: (g ? g.n : c) + (o.includes("~") ? " (deel)" : ""), a: Number(u.a) || 0, d: m, z: r.get(c) }));
    };
  if (e === Number(JAAR)) {
    const o = krAll(),
      d = typeof krDelen == "function" ? krDelen() : {};
    for (const c in o) {
      const u = o[c];
      u && u.status === "done" && l(c, u.at);
    }
    for (const c in d) {
      const u = d[c];
      if (!u || u.status !== "done") continue;
      const g = String(c).split("~")[0];
      (o[g] && o[g].status === "done") || l(c, u.at);
    }
  } else {
    const o = new Set();
    for (const c of S.ronde.values())
      Number(c.jaar) === e && c.status === "done" && c.straat && !String(c.straat).includes("~") && o.add(c.straat);
    for (const c of S.ronde.values())
      Number(c.jaar) !== e ||
        c.status !== "done" ||
        !c.straat ||
        (String(c.straat).includes("~") && o.has(String(c.straat).split("~")[0])) ||
        l(c.straat, c.at);
    const d = ((S.config.get("kalzone") || {}).bedeling || {})[e] || [];
    for (const c of d) for (const u of c.straten || []) l(u, c.datum);
  }
  if (s.length && a) {
    const o = Math.min(...s.map((d) => d.d));
    if (o > 0 && a(o - 1) > 0) {
      let d = 0;
      for (; d < o && !(a(d) > 0); ) d++;
      d = Math.max(0, d - 3);
      for (const c of s) c.d === o && (c.d = d);
    }
  }
  return s.filter((o) => o.a > 0);
}
function kzInkomsten(e, t) {
  const n = t.n,
    a = new Array(n).fill(0),
    r = (m, h) => {
      const x = Math.round((new Date(String(m).slice(0, 10) + "T12:00:00") - t.d0) / 864e5);
      x >= 0 && x < n && (a[x] += Number(h) || 0);
    };
  let s = "boekingen";
  const i = kalSz(),
    l = e + "-" + i.van,
    o = (i.tot < i.van ? e + 1 : e) + "-" + i.tot,
    d = (m) => /bancontact|payconiq|worldline|ccv/i.test((m.partij || "") + " " + (m.mededeling || "")),
    c = e === Number(JAAR) ? typeof KF < "u" && KF.data && KF.data.betalingen : KZ.bc[e];
  if (Array.isArray(c) && c.length) {
    s = "betalingen";
    for (const m of c) r(m.d, m.a);
    for (const m of S.boekingen.values()) {
      if (m.categorie !== "Kalenders" || m.richting === "uit" || m.rekening === "Kas" || d(m)) continue;
      const h = String(m.datum || "");
      h >= l && h <= o && r(h, m.bedrag);
    }
  } else for (let m = 0; m < n; m++) a[m] = t.cum[m] - (m ? t.cum[m - 1] : 0);
  const u = [];
  let g = 0;
  for (let m = 0; m < n; m++) ((g += a[m]), u.push(g));
  return { dag: a, cum: u, bron: s };
}
function kzTau(e, t, n) {
  let a = null;
  const r = t.map((s) => [s.d, s.a]);
  for (let s = 1; s <= 30; s += 0.5) {
    let i = 0,
      l = 0;
    const o = [];
    for (let u = 0; u <= n; u++) {
      let g = 0;
      for (const [m, h] of r) {
        const x = u - m + 1;
        x > 0 && (g += h * (1 - Math.exp(-x / s)));
      }
      (o.push(g), (i += e[u] * g), (l += g * g));
    }
    if (!l) continue;
    const d = i / l;
    let c = 0;
    for (let u = 0; u <= n; u++) {
      const g = e[u] - d * o[u];
      c += g * g;
    }
    (!a || c < a.e) && (a = { e: c, tau: s });
  }
  return a ? a.tau : 7;
}
function kzSeizoen(e) {
  const t = kvReeks(e),
    n = e === Number(JAAR),
    a = n ? Math.min(t.n - 1, Math.max(0, Math.round((new Date(todayISO() + "T12:00:00") - t.d0) / 864e5))) : t.n - 1,
    r = kzInkomsten(e, t),
    s = kzLeveringen(e, t.d0, a, n ? (i) => r.cum[i] : null);
  return a < 10 || s.length < 20 || !(r.cum[a] > 0) ? null : { Y: e, A: t, tot: a, I: r, L: s, tau: kzTau(r.cum, s, a) };
}
function kzOplos(e, t) {
  const n = t.length,
    a = e.map((r, s) => [...r, t[s]]);
  for (let r = 0; r < n; r++) {
    let s = r;
    for (let l = r + 1; l < n; l++) Math.abs(a[l][r]) > Math.abs(a[s][r]) && (s = l);
    [a[r], a[s]] = [a[s], a[r]];
    const i = a[r][r] || 1e-12;
    for (let l = 0; l < n; l++) {
      if (l === r) continue;
      const o = a[l][r] / i;
      if (o) for (let d = r; d <= n; d++) a[l][d] -= o * a[r][d];
    }
  }
  return a.map((r, s) => r[n] / (r[s] || 1e-12));
}
function kzBereken() {
  try {
    const e = Number(JAAR),
      t = new Set([e]);
    for (const M of S.ronde.values())
      Number(M.jaar) < e &&
        Number(M.jaar) >= Math.max(e - 6, typeof kaVanaf == "function" ? kaVanaf() : 2025) &&
        M.status === "done" &&
        t.add(Number(M.jaar));
    for (const M of Object.keys((S.config.get("kalzone") || {}).bedeling || {}))
      Number(M) < e && Number(M) >= Math.max(e - 6, typeof kaVanaf == "function" ? kaVanaf() : 2025) && t.add(Number(M));
    for (const M of t) M !== e && kzBcLaad(M);
    const n = [...t].sort().map(kzSeizoen).filter(Boolean),
      a = n.find((M) => M.Y === e);
    if (!a) return { leeg: "Nog te weinig bedeelde straten of betalingen om iets te zeggen." };
    const { Z: r } = kzZones(),
      s = new Map(r.map((M, w) => [M.id, w])),
      i = r.length,
      l = (M, w) => (w > 0 ? 1 - Math.exp(-w / M) : 0);
    for (const M of n) {
      M.X = [];
      for (let w = 0; w <= M.tot; w++) {
        const z = new Array(i).fill(0);
        for (const E of M.L) z[s.get(E.z)] += E.a * l(M.tau, w - E.d + 1);
        M.X.push(z);
      }
      M.adrZ = new Array(i).fill(0);
      for (const w of M.L) M.adrZ[s.get(w.z)] += w.a;
    }
    const o = new Array(i).fill(0);
    for (const M of n) M.adrZ.forEach((w, z) => (o[z] += w));
    const d = (M) => {
        let w = new Array(i).fill(1),
          z = n.map(() => 1);
        for (let E = 0; E < 12; E++) {
          z = n.map((K, V) => {
            let N = 0,
              _ = 0;
            for (const H of M[V]) {
              const P = K.X[H].reduce((J, ae, se) => J + ae * w[se], 0);
              ((N += K.I.cum[H] * P), (_ += P * P));
            }
            return _ ? N / _ : 0;
          });
          const I = Array.from({ length: i }, () => new Array(i).fill(0)),
            B = new Array(i).fill(0);
          n.forEach((K, V) => {
            for (const N of M[V]) {
              const _ = K.X[N].map((H) => H * z[V]);
              for (let H = 0; H < i; H++)
                if (_[H]) {
                  B[H] += _[H] * K.I.cum[N];
                  for (let P = 0; P < i; P++) I[H][P] += _[H] * _[P];
                }
            }
          });
          const T = I.reduce((K, V, N) => K + V[N], 0) / Math.max(1, o.filter(Boolean).length),
            D = T * (typeof KZ_LAM == "number" ? KZ_LAM : 0.03);
          for (let K = 0; K < i; K++) ((I[K][K] += D), (B[K] += D));
          w = kzOplos(I, B).map((K) => Math.max(0, K));
          const R = o.reduce((K, V) => K + V, 0),
            O = R ? w.reduce((K, V, N) => K + V * o[N], 0) / R : 1;
          O > 0 && ((w = w.map((K) => K / O)), (z = z.map((K) => K * O)));
        }
        return { r: w, lv: z };
      },
      c = n.map((M) => [...Array(M.tot + 1).keys()]),
      u = d(c),
      g = n.indexOf(a);
    let m = 12345;
    const h = () => (m = (m * 1103515245 + 12345) % 2147483648) / 2147483648,
      x = [];
    for (let M = 0; M < 120; M++)
      x.push(
        d(
          c.map((w) => {
            const z = [];
            for (; z.length < w.length; ) {
              const E = Math.floor(h() * Math.max(1, w.length - 2));
              z.push(E, E + 1, E + 2);
            }
            return z.slice(0, w.length).map((E) => Math.min(E, w.length - 1));
          }),
        ),
      );
    const b = (M, w) => {
        const z = [...M].sort((E, I) => E - I);
        return z[Math.min(z.length - 1, Math.max(0, Math.round(w * (z.length - 1))))];
      },
      p = a.tau,
      f = (M) => (M > 0 ? Math.exp(-(M - 1) / p) - Math.exp(-M / p) : 0),
      k = new Map(),
      v = (M) => u.lv[g] * u.r[M];
    for (let M = 0; M <= a.tot; M++) {
      const w = a.I.dag[M];
      if (!w) continue;
      let z = 0;
      const E = [];
      for (const I of a.L) {
        const B = v(s.get(I.z)) * I.a * f(M - I.d + 1);
        B > 0 && (E.push([I, B]), (z += B));
      }
      if (z) for (const [I, B] of E) k.set(I.id, (k.get(I.id) || 0) + (w * B) / z);
    }
    const y = r.map((M, w) => {
        const z = a.L.filter((N) => N.z === M.id),
          E = v(w),
          I = x.map((N) => N.lv[g] * N.r[w]),
          B = b(I, 0.1),
          T = b(I, 0.9),
          D = x.map((N) => N.r[w]),
          R = o[w]
            ? n.reduce((N, _) => N + _.L.filter((H) => H.z === M.id).reduce((H, P) => H + P.a * Math.min(30, _.tot - P.d), 0), 0) / o[w]
            : 0,
          O = E > 0 ? (T - B) / E : 9,
          K = o[w] < 150 || R < 6 ? "weinig" : O < 0.3 && o[w] >= 500 && R >= 10 ? "betrouwbaar" : O < 0.7 ? "indicatief" : "weinig",
          V = n.map((N, _) => ({ Y: N.Y, adr: N.adrZ[w], y: u.lv[_] * u.r[w] })).filter((N) => N.adr > 0);
        return {
          z: M,
          adr: a.adrZ[w],
          adrAlle: o[w],
          adrTot: M.adr,
          y: E,
          lo: B,
          hi: T,
          ix: u.r[w],
          ixLo: b(D, 0.1),
          ixHi: b(D, 0.9),
          label: K,
          oud: R,
          perJaar: V,
          straten: z
            .map((N) => {
              const _ = k.get(N.id) || 0,
                H = l(p, a.tot - N.d + 1);
              return { ...N, est: _, pa: N.a && H > 0.05 ? _ / (N.a * H) : 0 };
            })
            .sort((N, _) => _.pa - N.pa),
        };
      }),
      A = [...t].filter((M) => M !== e && KZ.bcBezig[M]);
    return {
      R: y,
      tau: p,
      yg: u.lv[g],
      bron: a.I.bron,
      tot: a.tot,
      d0: a.A.d0,
      jaren: n.map((M) => M.Y),
      niveau: n.map((M, w) => ({ Y: M.Y, y: u.lv[w] })),
      wacht: A,
    };
  } catch (e) {
    return (console.error(e), { leeg: "Berekening niet gelukt: " + (e.message || e) });
  }
}
const kzE = (e) => "€ " + (Number(e) || 0).toLocaleString("nl-BE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
  KZ_LBL = { betrouwbaar: ["Betrouwbaar", "ok"], indicatief: ["Indicatief", "info"], weinig: ["Te weinig gegevens", ""] };
function kzKleurI(e) {
  return (
    (matchMedia("(prefers-color-scheme: dark)").matches && document.documentElement.dataset.theme !== "light") ||
    document.documentElement.dataset.theme === "dark"
      ? ["#E5675A", "#F09A4E", "#E3CB5C", "#7CC98A", "#2FA866"]
      : ["#C2372B", "#E8812F", "#E4C23A", "#6DB874", "#17703F"]
  )[Math.max(0, Math.min(4, e))];
}
function kzKleur(e, t, n) {
  const a = KZ.rang;
  if (a && a.length > 1) {
    const s = a.filter((l) => l < e - 1e-9).length,
      i = a.filter((l) => Math.abs(l - e) < 1e-9).length;
    return kzKleurI(Math.floor(((s + (i - 1) / 2) / (a.length - 1)) * 4.999));
  }
  const r = n > t ? (e - t) / (n - t) : 0.5;
  return kzKleurI(Math.floor(r * 4.999));
}
function kzKaart(e) {
  const { zone: t } = kzZones(),
    n = Math.cos((50.94 * Math.PI) / 180),
    a = new Map(e.R.map((k) => [k.z.id, k])),
    r = new Set(e.R.flatMap((k) => (k.straten || []).map((v) => v.id))),
    s = e.R.filter((k) => k.label !== "weinig"),
    i = Math.min(...s.map((k) => k.y)),
    l = Math.max(...s.map((k) => k.y));
  KZ.rang = s.map((k) => k.y).sort((k, v) => k - v);
  let o = 1 / 0,
    d = -1 / 0,
    c = 1 / 0,
    u = -1 / 0;
  const g = [];
  for (const k of KR_STREETS) {
    const v = krGeo(k.id) || [],
      y = a.get(t.get(k.id));
    for (const A of v) {
      const M = A.map((w) => [w[1] * n, -w[0]]);
      for (const [w, z] of M) (w < o && (o = w), w > d && (d = w), z < c && (c = z), z > u && (u = z));
      g.push({ pts: M, r: r.has(k.id) ? y : null, z: r.has(k.id) ? t.get(k.id) : "" });
    }
  }
  const m = 600,
    h = Math.round((m * (u - c)) / (d - o)),
    x = (k) => (((k - o) / (d - o)) * m).toFixed(1),
    b = (k) => (((k - c) / (u - c)) * h).toFixed(1),
    p = (k) => "M" + k.map(([v, y]) => x(v) + " " + b(y)).join("L");
  {
    const v = new Map(),
      y = (A, M, w) => {
        const z = Math.floor(A / 20) + "," + Math.floor(M / 20);
        (v.has(z) || v.set(z, []), v.get(z).push([A, M, w]));
      };
    for (const A of g) {
      if (!A.z) continue;
      let M = null;
      for (const w of A.pts) {
        const z = +x(w[0]),
          E = +b(w[1]);
        if (M) {
          const I = Math.hypot(z - M[0], E - M[1]),
            B = Math.ceil(I / 6);
          for (let T = 1; T < B; T++) y(M[0] + ((z - M[0]) * T) / B, M[1] + ((E - M[1]) * T) / B, A.z);
        }
        (y(z, E, A.z), (M = [z, E]));
      }
    }
    KZ.hit = { C: 20, g: v };
  }
  const f = new Map();
  for (const k of g) {
    const y = (k.r && k.r.label !== "weinig" ? kzKleur(k.r.y, i, l) : "var(--kz-leeg)") + "|" + (k.z || "");
    (f.has(y) || f.set(y, []), f.get(y).push(p(k.pts)));
  }
  return `<svg class="kz-map" viewBox="0 0 ${m} ${h}" role="img" aria-label="Kaart: opbrengst per adres per zone">${[...f]
    .map(([k, v]) => {
      const [y, A] = k.split("|");
      return `<path d="${v.join("")}" stroke="${y}" data-kzz="${esc(A)}"/>`;
    })
    .join("")}</svg>
   <div class="kz-lg"><span>minder</span>${[0, 1, 2, 3, 4].map((k) => `<i style="background:${kzKleurI(k)}"></i>`).join("")}<span>meer per adres</span><i class="leeg"></i><span>nog niet bedeeld of nog geen schatting</span></div>`;
}
function kzPanel() {
  if (typeof kalSz != "function" || typeof KR_STREETS > "u" || !KR_STREETS.length) return "";
  const e = [S.ronde.size, S.boekingen.size, typeof KF < "u" && KF.P ? KF.P.length : 0, todayISO()].join("|");
  KZ.key !== e && ((KZ.res = kzBereken()), (KZ.key = e));
  const t = KZ.res,
    n = '<div class="panel-h"><h2>Opbrengst per zone</h2></div>';
  if (t.leeg) return `<div class="panel kz">${n}<div class="panel-b"><p class="muted" style="margin:0">${esc(t.leeg)}</p></div></div>`;
  const a = [...t.R]
      .filter((s) => s.adr > 0)
      .sort(
        KZ.sort === "naam"
          ? (s, i) => s.z.naam.localeCompare(i.z.naam, "nl")
          : (s, i) => (s.label === "weinig") - (i.label === "weinig") || i.y - s.y,
      ),
    r = t.R.filter((s) => !s.adr).map((s) => s.z.naam);
  return `<div class="panel kz">${n}<div class="panel-b">
   <div class="kz-g"><div class="kz-k">${kzKaart(t)}</div>
   <div class="tw"><table class="kz-t"><thead><tr><th><button type="button" class="kz-s" data-kzsort="naam">Zone</button></th><th class="num"><button type="button" class="kz-s" data-kzsort="y">Per adres</button></th><th class="kz-lb">Schatting</th></tr></thead><tbody>
   ${a
     .map((s) => {
       const [i, l] = KZ_LBL[s.label];
       return `<tr class="kz-r${s.label === "weinig" ? " kz-zw" : ""}" data-kzz="${esc(s.z.id)}"><td><span class="kz-n"><i class="kz-sw" style="background:${s.label === "weinig" ? "var(--kz-leeg)" : kzKleur(s.y)}"></i>${esc(s.z.naam)}</span><span class="pill ${l} kz-pm">${i}</span></td>
     <td class="num" data-l="Per adres"><b>${s.label === "weinig" ? "–" : kzE(s.y)}</b></td><td class="kz-lb"><span class="pill ${l}">${i}</span></td></tr>`;
     })
     .join("")}
   </tbody></table></div></div>
   ${r.length ? `<p class="muted small" style="margin:10px 0 0">Nog niets bedeeld in: ${r.map(esc).join(", ")}.</p>` : ""}
</div></div>`;
}
function kzDgPanel() {
  const e = KZ.res;
  return !e || !e.R || e.leeg ? "" : `<div class="panel"><div class="panel-h"><h2>Per deelgemeente</h2></div>${kzDgTabel(e)}</div>`;
}
function kzDgTabel(e) {
  const t = new Map();
  for (const o of e.R) {
    const d = t.get(o.z.dg) || { dg: o.z.dg, adr: 0, adrTot: 0, ontv: 0, verw: 0, vol: 0 };
    ((d.adr += o.adr),
      (d.adrTot += o.adrTot),
      (d.ontv += o.straten.reduce((c, u) => c + u.est, 0)),
      (d.verw += o.y * o.adr),
      (d.vol += o.y * o.adrTot),
      t.set(o.z.dg, d));
  }
  const n = KZ.dgSort || "verw",
    a = KZ.dgOm ? -1 : 1,
    r = { ontv: (o) => o.ontv, verw: (o) => o.verw, pa: (o) => (o.adr ? o.verw / o.adr : 0) },
    s = [...t.values()].sort(
      n === "nm" ? (o, d) => a * kzNaamDg(o.dg).localeCompare(kzNaamDg(d.dg), "nl") : (o, d) => a * (r[n](d) - r[n](o)),
    ),
    i = s.reduce(
      (o, d) => ({ adr: o.adr + d.adr, adrTot: o.adrTot + d.adrTot, ontv: o.ontv + d.ontv, verw: o.verw + d.verw, vol: o.vol + d.vol }),
      { adr: 0, adrTot: 0, ontv: 0, verw: 0, vol: 0 },
    ),
    l = (o, d, c) =>
      `<tr${c ? ' class="kz-tot"' : ""}><td>${c ? "<b>" + o + "</b>" : '<span class="kz-n">' + o + "</span>"}</td><td class="num" data-l="Al ontvangen">${kzE(d.ontv)}</td><td class="num" data-l="Verwacht van bedeeld">${kzE(d.verw)}</td><td class="num" data-l="Per adres">${d.adr ? kzE(d.verw / d.adr) : "–"}</td></tr>`;
  return `<div class="tw"><table class="kz-t kz-dg"><thead><tr>${[
    ["nm", "Deelgemeente", ""],
    ["ontv", "Al ontvangen", "num"],
    ["verw", "Verwacht van bedeeld", "num"],
    ["pa", "Per adres", "num"],
  ]
    .map(
      ([o, d, c]) =>
        `<th${c ? ' class="num"' : ""}><button type="button" class="kz-s" data-kzdg="${o}"${n === o ? ' aria-sort="' + ((o === "nm") == (a === 1) ? "ascending" : "descending") + '"' : ""}>${d}${n === o ? ((o === "nm") == (a === 1) ? " ↑" : " ↓") : ""}</button></th>`,
    )
    .join("")}</tr></thead><tbody>
    ${s.map((o) => l(esc(kzNaamDg(o.dg)), o)).join("")}${l("Totaal", i, !0)}</tbody></table></div>`;
}
function kzZoneOpen(e) {
  const t = KZ.res;
  if (!t || !t.R) return;
  const n = t.R.find((r) => r.z.id === e);
  if (!n) return;
  const a = n.straten;
  modal(
    n.z.naam,
    `
   ${a.length ? `<div class="tw"><table class="kz-t"><thead><tr><th>Straat</th><th class="num">Adressen</th><th class="num">Bedeeld</th><th class="num">Geschat</th><th class="num">Per adres</th></tr></thead><tbody>${a.map((r) => `<tr><td>${esc(r.n)}</td><td class="num" data-l="Adressen">${r.a}</td><td class="num" data-l="Bedeeld">${fmtDate(new Date(t.d0.getTime() + r.d * 864e5 + 36e5).toISOString().slice(0, 10))}</td><td class="num" data-l="Geschat">${kzE(r.est)}</td><td class="num" data-l="Per adres"><b>${r.pa ? kzE(r.pa) : "–"}</b></td></tr>`).join("")}</tbody></table></div>` : '<p class="muted">Nog geen straten bedeeld in deze zone.</p>'}`,
    '<button class="btn" data-act="closeModal">Sluiten</button>',
  );
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-kzdg]");
  if (t) {
    const i = t.dataset.kzdg;
    ((KZ.dgOm = (KZ.dgSort || "verw") === i ? !KZ.dgOm : !1), (KZ.dgSort = i), renderBody());
    return;
  }
  const n = e.target.closest("[data-kzbd]");
  if (n) {
    ((KZ.bdSort = n.dataset.kzbd), renderBody());
    return;
  }
  const a = e.target.closest("[data-kzsort]");
  if (a) {
    ((KZ.sort = a.dataset.kzsort), renderBody());
    return;
  }
  const r = e.target.closest(".kz .kz-map");
  if (r) {
    const i = kzZoneBij(r, e.clientX, e.clientY);
    i && kzZoneOpen(i);
    return;
  }
  const s = e.target.closest(".kz [data-kzz]");
  s && s.dataset.kzz && kzZoneOpen(s.dataset.kzz);
});
{
  const e = document.createElement("style");
  ((e.textContent = `
:root{--kz-leeg:#D9DBDF}@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--kz-leeg:#34363C}}:root[data-theme="dark"]{--kz-leeg:#34363C}
.kz-g{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:20px;align-items:start}
@media (max-width:900px){.kz-g{grid-template-columns:minmax(0,1fr)}}.kz-g>*{min-width:0}
.kz-map{width:100%;height:auto;display:block}.kz-map path{fill:none;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
.kz-lg{display:flex;align-items:center;flex-wrap:wrap;gap:4px;font-size:12px;color:var(--text-secondary,#6b6b70);margin-top:8px}
.kz-lg i{width:18px;height:8px;border-radius:2px;display:inline-block}.kz-lg i.leeg{background:var(--kz-leeg);margin-left:12px}.kz-lg span{margin:0 4px}
.kz-t{width:100%}.kz-t:not(.kz-dg) th:first-child{width:auto}.kz-t:not(.kz-dg) th.num,.kz-t:not(.kz-dg) td.num{width:90px}.kz-lb{width:120px;text-align:left}.kz-t td{vertical-align:middle}.kz-r{cursor:pointer}.kz-r:hover td,.kz-r.kz-hl td{background:var(--sunken)}.kz-sw{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:8px;vertical-align:0}.kz-map path{transition:opacity .15s,stroke-width .15s}.kz-map.hl path{opacity:.22}.kz-map.hl path.kz-hl{opacity:1;stroke-width:2.8}.kz-zw td{color:var(--text-secondary,#6b6b70)}
.kz-v{display:block;font-size:11.5px}.kz-tot td{border-top:2px solid var(--line);font-weight:600}.kz-dg td,.kz-dg th{white-space:nowrap}@media (max-width:600px){.kz-bd th:nth-child(2),.kz-bd td:nth-child(2){display:none}.kz-bd td:first-child{white-space:normal}}.kz-t .kz-pm{display:none!important}@media (max-width:600px){.kz-r td:nth-child(3),.kz-t:not(.kz-dg) thead th:nth-child(3){display:none}.kz-t .kz-pm{display:inline-flex!important;margin-top:4px}.kz-n{display:block}.kz-t td,.kz-t th{padding-left:6px!important;padding-right:6px!important}}.kz-n{font-weight:600}.kz-s{background:none;border:0;padding:0;font:inherit;color:inherit;cursor:pointer;text-transform:inherit;letter-spacing:inherit}
`),
    document.head.appendChild(e));
}
function kzZoneBij(e, t, n) {
  const a = KZ.hit;
  if (!a || !e.getScreenCTM) return "";
  const r = e.getScreenCTM();
  if (!r) return "";
  const s = new DOMPoint(t, n).matrixTransform(r.inverse()),
    i = 30,
    l = Math.floor(s.x / a.C),
    o = Math.floor(s.y / a.C),
    d = Math.ceil(i / a.C);
  let c = "",
    u = i * i;
  for (let g = l - d; g <= l + d; g++)
    for (let m = o - d; m <= o + d; m++) {
      const h = a.g.get(g + "," + m);
      if (h)
        for (const x of h) {
          const b = (x[0] - s.x) ** 2 + (x[1] - s.y) ** 2;
          b < u && ((u = b), (c = x[2]));
        }
    }
  return c;
}
function kzHl(e, t) {
  if (e.dataset.kzhl === t) return;
  ((e.dataset.kzhl = t), e.querySelectorAll(".kz-hl").forEach((a) => a.classList.remove("kz-hl")));
  const n = e.querySelector(".kz-map");
  (n && (n.classList.toggle("hl", !!t), (n.style.cursor = t ? "pointer" : "")),
    t && e.querySelectorAll(`[data-kzz="${CSS.escape(t)}"]`).forEach((a) => a.classList.add("kz-hl")));
}
let kzRaf = 0;
(document.addEventListener("mousemove", (e) => {
  const t = e.target.closest && e.target.closest(".kz");
  if (!t || kzRaf) return;
  const n = e.target,
    a = e.clientX,
    r = e.clientY;
  kzRaf = requestAnimationFrame(() => {
    kzRaf = 0;
    const s = n.closest(".kz-map");
    if (s) return kzHl(t, kzZoneBij(s, a, r));
    const i = n.closest("tr[data-kzz]");
    kzHl(t, i ? i.dataset.kzz : "");
  });
}),
  document.addEventListener("mouseout", (e) => {
    const t = e.target.closest && e.target.closest(".kz");
    !t || (e.relatedTarget && t.contains(e.relatedTarget)) || kzHl(t, "");
  }),
  ROUTES.some((e) => e[0] === "kalanalyse") || ROUTES.push(["kalanalyse", "Kalenders analyse"]));
var NAV_ALIAS = (typeof NAV_ALIAS < "u" && NAV_ALIAS) || {};
NAV_ALIAS.kalanalyse = "kalenders";
for (const e of NAV) e && e.items && (e.items = e.items.filter((t) => t[0] !== "kalanalyse"));
KAL_TABS.some((e) => e[0] === "kalanalyse") || KAL_TABS.push(["kalanalyse", "Analyse"]);
{
  const e = kalTabs;
  kalTabs = function (t) {
    const n = e.apply(this, arguments);
    return kfFinMag() ? n : n.replace(/<a href="#kalanalyse"[^>]*>[^<]*<\/a>/, "");
  };
}
const KAN = { h: new Map(), bezig: !1 },
  kaVanaf = () => Number((S.config.get("algemeen") || {}).kalAnalyseVanaf) || 2025;
async function kaHash(e) {
  const t = String(e || "")
    .replace(/\s+/g, "")
    .toUpperCase();
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{8,30}$/.test(t)) return "";
  if (KAN.h.has(t)) return KAN.h.get(t);
  try {
    const n = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("vbha-iban:" + t)),
      a = [...new Uint8Array(n)]
        .map((r) => r.toString(16).padStart(2, "0"))
        .join("")
        .slice(0, 20);
    return (KAN.h.set(t, a), a);
  } catch {
    return "";
  }
}
function kaNaam(e) {
  if (/unknown|onbekend|^\s*naamloos\s*$/i.test(String(e || ""))) return "";
  const t = String(e || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toUpperCase()
    .replace(/[^A-Z ]+/g, " ")
    .split(/\s+/)
    .filter(
      (n) =>
        n.length > 1 &&
        ![
          "EN",
          "BV",
          "BVBA",
          "NV",
          "VZW",
          "MR",
          "MEVR",
          "DHR",
          "HR",
          "MEVROUW",
          "MENEER",
          "FAM",
          "FAMILIE",
          "EO",
          "OF",
          "DE",
          "VAN",
          "DEN",
          "DER",
          "LE",
          "LA",
        ].includes(n),
    );
  return t.length ? t.sort().join(" ") : "";
}
function kaSzGrenzen(e) {
  const t = kalSz();
  return { van: e + "-" + t.van, tot: (t.tot < t.van ? e + 1 : e) + "-" + t.tot };
}

async function kaBetalingen(e) {
  const { van: t, tot: n } = kaSzGrenzen(e),
    a = [],
    r = e === Number(JAAR) ? typeof KF < "u" && KF.data && KF.data.betalingen : typeof KZ < "u" ? KZ.bc[e] : null;
  for (const s of r || []) {
    const i = [];
    s.h && i.push("h:" + s.h);
    const l = kaNaam(s.n);
    (l && i.push("n:" + l), a.push({ a: Number(s.a) || 0, d: String(s.d), t: String(s.t || ""), k: i, ov: !1 }));
  }
  for (const s of kalOvBoek(e)) {
    const i = String(s.datum || ""),
      l = [],
      o = await kaHash(s.iban);
    o && l.push("h:" + o);
    const d = kaNaam(s.partij);
    (d && l.push("n:" + d), a.push({ a: Number(s.bedrag) || 0, d: i, t: "", k: l, ov: !0 }));
  }
  return { Y: e, L: a, qr: Array.isArray(r) };
}
function kaSchenkers(e) {
  const t = new Map(),
    n = (r) => {
      for (; t.get(r) !== r; ) (t.set(r, t.get(t.get(r))), (r = t.get(r)));
      return r;
    },
    a = (r, s) => {
      ((r = n(r)), (s = n(s)), r !== s && t.set(r, s));
    };
  for (const r of e) for (const s of r.L) for (const i of s.k) t.has(i) || t.set(i, i);
  for (const r of e) for (const s of r.L) for (let i = 1; i < s.k.length; i++) a(s.k[0], s.k[i]);
  for (const r of e) for (const s of r.L) s.s = s.k.length ? n(s.k[0]) : null;
}
function kaStuks(e) {
  let t = 0;
  for (const a of S.jaarleden.values()) Number(a.jaar) === e && a.lidId !== "test-vbha" && (t += Number(a.kalUitgevoerd) || 0);
  const n = Number(jaarCfg(e).perDoos) || 100;
  return t * n || (Number(jaarCfg(e).kalenderStock) || 0) * n;
}
async function kaBereken() {
  const e = Number(JAAR),
    t = [];
  for (let b = Math.max(e - 6, kaVanaf()); b <= e; b++) {
    const { van: p, tot: f } = kaSzGrenzen(b);
    let k = !1;
    for (const v of S.boekingen.values())
      if (v.categorie === "Kalenders" && String(v.datum || "") >= p && String(v.datum || "") <= f) {
        k = !0;
        break;
      }
    (k || b === e) && t.push(b);
  }
  for (const b of t) b !== e && typeof kzBcLaad == "function" && kzBcLaad(b);
  const n = [];
  for (const b of t) n.push(await kaBetalingen(b));
  kaSchenkers(n);
  const { van: a } = kaSzGrenzen(e),
    r = Math.round((new Date(todayISO() + "T12:00:00") - new Date(a + "T12:00:00")) / 864e5),
    s = (b, p) => {
      const { van: f } = kaSzGrenzen(b.Y),
        k = new Date(new Date(f + "T12:00:00").getTime() + p * 864e5).toISOString().slice(0, 10);
      return b.L.filter((v) => v.d <= k);
    },
    i = (b, p) => {
      let f = 0,
        k = 0;
      for (const v of S.boekingen.values()) {
        if (v.categorie !== "Kalenders" || v.richting === "uit" || wjVan(v) !== b || (p && String(v.datum || "") > p)) continue;
        const y = Number(v.bedrag) || 0;
        ((f += y), v.rekening === "Kas" && (k += y));
      }
      return { t: f, kas: k };
    },
    l = (b, p) => {
      const f = p.map((w) => w.a),
        k = f.reduce((w, z) => w + z, 0),
        v = new Map();
      for (const w of p) {
        const z = w.s || "?" + Math.random();
        v.set(z, (v.get(z) || 0) + w.a);
      }
      const y = kaStuks(b.Y),
        A = p.filter((w) => w.ov),
        M = i(b.Y, p.__grens || null);
      return {
        Y: b.Y,
        n: p.length,
        boek: M.t + ((b.Y === Number(JAAR) && !p.__grens && typeof KF < "u" && KF.data && Number(KF.data.onderweg)) || 0),
        kas: M.kas,
        som: k,
        gem: p.length ? k / p.length : 0,
        med: kfMed(f),
        schenkers: v.size,
        perSchenker: v.size ? k / v.size : 0,
        S: v,
        ovN: A.length,
        ovSom: A.reduce((w, z) => w + z.a, 0),
        stuks: y,
        respons: y ? p.length / y : 0,
        perKal: y ? k / y : 0,
        qr: b.qr,
      };
    },
    o = n.map((b) => l(b, b.L)),
    d = n.map((b) => {
      const p = s(b, r),
        { van: f } = kaSzGrenzen(b.Y);
      return ((p.__grens = new Date(new Date(f + "T12:00:00").getTime() + r * 864e5).toISOString().slice(0, 10)), l(b, p));
    }),
    c = (b, p) => {
      const f = [...p.S.keys()].filter((I) => b.S.has(I)),
        k = p.schenkers - f.length,
        v = [...b.S.keys()].filter((I) => !p.S.has(I)).length;
      let y = 0,
        A = 0,
        M = 0,
        w = 0,
        z = 0;
      for (const I of f) {
        const B = b.S.get(I),
          T = p.S.get(I);
        ((w += B), (z += T), T > B + 0.5 ? y++ : T < B - 0.5 ? A++ : M++);
      }
      return {
        per: [
          [0, 5, "tot € 5"],
          [5, 10, "€ 5 – 10"],
          [10, 15, "€ 10 – 15"],
          [15, 20, "€ 15 – 20"],
          [20, 30, "€ 20 – 30"],
          [30, 50, "€ 30 – 50"],
          [50, 1e9, "€ 50 of meer"],
        ]
          .map(([I, B, T]) => {
            const D = f.filter((R) => {
              const O = b.S.get(R);
              return (I === 0 ? O > 0 : O > I + 1e-9) && O <= B + 1e-9;
            });
            return {
              lbl: T,
              n: D.length,
              a: D.reduce((R, O) => R + b.S.get(O), 0),
              b: D.reduce((R, O) => R + p.S.get(O), 0),
              meer: D.filter((R) => p.S.get(R) > b.S.get(R) + 0.5).length,
              min: D.filter((R) => p.S.get(R) < b.S.get(R) - 0.5).length,
            };
          })
          .filter((I) => I.n),
        van: b.Y,
        naar: p.Y,
        terug: f.length,
        pct: b.schenkers ? f.length / b.schenkers : 0,
        nieuw: k,
        weg: v,
        meer: y,
        minder: A,
        zelfde: M,
        bA: w,
        bB: z,
        somNieuw: [...p.S].filter(([I]) => !b.S.has(I)).reduce((I, [, B]) => I + B, 0),
      };
    },
    u = [];
  for (let b = 1; b < o.length; b++) u.push(c(o[b - 1], o[b]));
  const g = o.length > 1 ? c(d[d.length - 2], o[o.length - 1]) : null,
    m = new Map();
  o.forEach((b) => {
    for (const p of b.S.keys()) m.has(p) || m.set(p, b.Y);
  });
  const h = o.map((b) => ({
      Y: b.Y,
      n: [...m.values()].filter((p) => p === b.Y).length,
      later: o.map((p) => (p.Y < b.Y ? null : [...p.S.keys()].filter((f) => m.get(f) === b.Y).length)),
    })),
    x = [
      [0, 5, "tot 5"],
      [5, 10, "5–10"],
      [10, 15, "10–15"],
      [15, 20, "15–20"],
      [20, 30, "20–30"],
      [30, 50, "30–50"],
      [50, 1e9, "50+"],
    ];
  return {
    vol: o,
    gelijk: d,
    paren: u,
    nuPaar: g,
    coh: h,
    SCH: x,
    schijf: (b) =>
      x.map(([p, f]) =>
        b.n ? n.find((k) => k.Y === b.Y).L.filter((k) => (p === 0 ? k.a > 0 : k.a > p + 1e-9) && k.a <= f + 1e-9).length / b.n : 0,
      ),
    moment: (b) => {
      const p = n.find((y) => y.Y === b),
        f = new Array(7).fill(0),
        k = new Array(24).fill(0);
      let v = 0;
      for (const y of p.L) {
        if (y.ov) continue;
        const A = (new Date(y.d + "T12:00:00").getDay() + 6) % 7;
        f[A]++;
        const M = Number(String(y.t).slice(0, 2));
        (y.t && M >= 0 && M < 24 && k[M]++, v++);
      }
      return { W: f, U: k, n: v };
    },
    dagNu: r,
    wacht: t.filter((b) => b !== e && typeof KZ < "u" && KZ.bcBezig[b]),
    zonderCode: n.map((b) => ({
      Y: b.Y,
      qr: b.L.filter((p) => !p.ov).length,
      code: b.L.filter((p) => !p.ov && p.k.some((f) => f.startsWith("h:"))).length,
    })),
  };
}
const kaP = (e) => Math.round(e * 100) + " %",
  kaE = (e) => eur(e),
  kaN = (e) => (Number(e) || 0).toLocaleString("nl-BE");
function kaBalk(e, t) {
  return `<span class="ka-b"><i class="${t || ""}" style="width:${Math.max(0.5, Math.min(100, e * 100)).toFixed(1)}%"></i></span>`;
}
function kaHtml(e) {
  const t = Number(JAAR),
    n = e.vol,
    a = n[n.length - 1],
    r = n.length > 1 ? n[n.length - 2] : null,
    s = e.gelijk.length > 1 ? e.gelijk[e.gelijk.length - 2] : null,
    i = (p, f, k) =>
      `<div class="tile"><span class="lbl">${p}</span><span class="val">${f}</span>${k ? `<span class="muted small">${k}</span>` : ""}</div>`,
    l = (p, f, k) =>
      f
        ? (p >= f ? `<span class="ka-up">▲ ${k(p - f)}</span>` : `<span class="ka-dn">▼ ${k(f - p)}</span>`) +
          ` t.o.v. ${r.Y} op dezelfde dag`
        : "";
  let o = `<div class="tiles kf-t kf-t4" title="Seizoen ${t} tot vandaag">
    ${i("Omzet kalenders", kaE(a.boek), l(a.boek, s && s.boek, kaE))}${i("Betalingen", kaN(a.n), l(a.n, s && s.n, kaN))}
    ${i("Gemiddelde per betaling", kaE(a.gem), s ? `${r.Y} op dezelfde dag: ${kaE(s.gem)}` : "")}${i("Respons", a.stuks ? kalRespons(a.n, a.stuks) : "–", a.stuks ? `betalingen per bedeelde kalender (${kaN(a.stuks)})` : "nog geen bedeelde dozen")}</div>`;
  const d = new Map(n.map((p) => [p.Y, typeof kalFin == "function" ? kalFin(p.Y) : null])),
    c = (p, f) => {
      const k = d.get(p.Y);
      return k ? k[f] : null;
    },
    u = (p, f) => {
      const k = d.get(p.Y);
      return k && k.opl ? f(k) / k.opl : null;
    },
    g = [
      ["Omzet kalenders", (p) => c(p, "kin") ?? p.boek, kaE],
      ["Sponsors", (p) => c(p, "si"), kaE],
      ["Kosten kalenders", (p) => c(p, "kuit"), kaE, !0],
      ["Totale winst", (p) => c(p, "res"), kaE, !1, !0],
      ["Betalingen", (p) => p.n, kaN],
      ["Gemiddelde per betaling", (p) => p.gem, kaE],
      ["Mediaan per betaling", (p) => p.med, kaE],
      ["Schenkers", (p) => p.schenkers, kaN],
      ["Oplage", (p) => c(p, "opl") || null, kaN, "n"],
      ["Bedeelde kalenders", (p) => p.stuks || null, kaN, "n"],
      [
        "Respons",
        (p) => (p.stuks ? p.n / p.stuks : null),
        (p) => (p * 100).toLocaleString("nl-BE", { maximumFractionDigits: 1 }) + " %",
        !1,
        !1,
        (p) => (p >= 0 ? "+" : "−") + Math.abs(p * 100).toLocaleString("nl-BE", { maximumFractionDigits: 1 }) + " %",
      ],
      ["Kostprijs per kalender", (p) => u(p, (f) => f.kuit - f.si), kaE, !0],
      ["Omzet per kalender", (p) => u(p, (f) => f.kin), kaE],
      ["Winst per kalender", (p) => u(p, (f) => f.res), kaE],
    ],
    m = n[n.length - 1],
    h = n.length > 1 ? n[n.length - 2] : null,
    x = (p, f, k, v) => {
      if (!h) return "";
      const y = p(m),
        A = p(h);
      if (y == null || A == null || isNaN(y) || isNaN(A)) return '<td class="num muted" data-l="Verschil">–</td>';
      const M = y - A;
      if (Math.abs(M) < 1e-9) return '<td class="num muted" data-l="Verschil">–</td>';
      const w = k ? M <= 0 : M >= 0;
      return `<td class="num${k === "n" ? " muted" : ""}" data-l="Verschil"${k === "n" ? "" : ` style="color:var(--${w ? "good" : "bad"})"`}>${v ? v(M) : (M >= 0 ? "+" : "−") + f(Math.abs(M))}</td>`;
    };
  ((o += `<div class="panel"><div class="panel-h"><h2>Kerncijfers per seizoen</h2></div><div class="tw"><table class="ka-t ka-kc"><thead><tr><th></th>${n.map((p) => `<th class="num">${p.Y}${p.Y === t ? ' <small class="muted">(lopend)</small>' : ""}</th>`).join("")}${h ? '<th class="num">Verschil</th>' : ""}</tr></thead><tbody>
    ${g
      .map(
        ([p, f, k, v, y, A]) =>
          `<tr${y ? ' class="ka-vet"' : ""}><td>${p}</td>${n
            .map((M) => {
              const w = f(M);
              return `<td class="num" data-l="${M.Y}"${y && w != null ? ` style="color:var(--${w >= 0 ? "good" : "bad"})"` : ""}>${w == null || isNaN(w) ? "–" : k(w)}</td>`;
            })
            .join("")}${x(f, k, v, A)}</tr>`,
      )
      .join("")}
    </tbody></table></div></div>`),
    e.paren.length &&
      (o += `<div class="panel"><div class="panel-h"><h2>Trouwe schenkers</h2></div><div class="tw"><table class="ka-t kan-tr"><thead><tr><th>Van → naar</th><th class="num">Gaven opnieuw</th><th class="num">Gaven toen</th><th class="num">Geven nu</th><th class="num">Verschil</th><th class="num">Gemiddeld per schenker</th></tr></thead><tbody>
    ${e.paren.map((p) => `<tr><td><b>${p.van} → ${p.naar}</b>${p.naar === t ? ' <small class="muted">(lopend)</small>' : ""}</td><td class="num" data-l="Gaven opnieuw">${kaN(p.terug)} <small class="muted">(${kaP(p.pct)})</small></td><td class="num" data-l="Gaven toen (${p.van})">${kaE(p.bA)}</td><td class="num" data-l="Geven nu (${p.naar})">${kaE(p.bB)}</td><td class="num" data-l="Verschil">${(p.bB - p.bA >= 0 ? "+" : "−") + kaE(Math.abs(p.bB - p.bA))}</td><td class="num" data-l="Gemiddeld per schenker">${p.terug ? kaE(p.bA / p.terug) + " → " + kaE(p.bB / p.terug) : "–"}</td></tr>`).join("")}
    </tbody></table></div>
    ${(() => {
      const p = e.paren[e.paren.length - 1];
      return !p || !p.per.length
        ? ""
        : `<div class="panel-b"><details class="kan-det"><summary>Bedragen per schijf (${p.van} → ${p.naar})</summary><div class="tw"><table class="ka-t kan-tr"><thead><tr><th>Gaf in ${p.van}</th><th class="num">Schenkers</th><th class="num">Gaven in ${p.van}</th><th class="num">Geven in ${p.naar}</th><th class="num">Nu meer</th><th class="num">Evenveel</th><th class="num">Nu minder</th></tr></thead><tbody>
    ${[...p.per, { lbl: "Totaal", tot: 1, n: p.terug, a: p.bA, b: p.bB, meer: p.meer, min: p.minder }].map((f) => `<tr${f.tot ? ' class="ka-vet"' : ""}><td>${f.tot ? f.lbl : "<b>" + f.lbl + "</b>"}</td><td class="num" data-l="Schenkers">${kaN(f.n)}</td><td class="num" data-l="Gaven in ${p.van}">${kaE(f.a)}</td><td class="num" data-l="Geven in ${p.naar}">${kaE(f.b)}</td><td class="num" data-l="Nu meer">${kaN(f.meer)}</td><td class="num" data-l="Evenveel">${kaN(f.n - f.meer - f.min)}</td><td class="num" data-l="Nu minder">${kaN(f.min)}</td></tr>`).join("")}
    </tbody></table></div></details></div>`;
    })()}
    <div class="panel-b"><div class="tw"><table class="ka-t ka-c"><thead><tr><th>Eerste gift in</th><th class="num">Schenkers</th>${n.map((p) => `<th class="num">${p.Y}</th>`).join("")}</tr></thead><tbody>
    ${e.coh
      .filter((p) => p.n)
      .map(
        (p) =>
          `<tr><td><b>${p.Y}</b></td><td class="num">${kaN(p.n)}</td>${p.later.map((f, k) => (f == null ? "<td></td>" : `<td class="num" style="background:color-mix(in srgb,var(--kv-a) ${Math.round((f / p.n) * 45)}%,transparent)">${kaN(f)}<small class="muted"> ${kaP(f / p.n)}</small></td>`)).join("")}</tr>`,
      )
      .join("")}
    </tbody></table></div></div></div>`));
  const b = n.slice(-3);
  return (
    (o += `<div class="panel"><div class="panel-h"><h2>Hoeveel geven mensen?</h2><span class="ka-lg">${b.map((p, f) => `<i class="c${b.length - 1 - f}"></i>${p.Y}`).join(" ")}</span></div><div class="panel-b">
    ${e.SCH.map(
      (p, f) =>
        `<div class="ka-r"><span>${p[2]} €</span><div>${b
          .map((k, v) => {
            const y = e.schijf(k)[f];
            return `<div class="ka-rb">${kaBalk(y, "c" + (b.length - 1 - v))}<small>${kaP(y)}</small></div>`;
          })
          .join("")}</div></div>`,
    ).join("")}</div></div>`),
    o
  );
}
async function kaLaad() {
  if (!KAN.bezig) {
    KAN.bezig = !0;
    try {
      ((KAN.res = await kaBereken()), (KAN.key = kaKey()));
    } catch (e) {
      (console.error(e), (KAN.res = { fout: e.message || String(e) }));
    }
    ((KAN.bezig = !1), /^#kalanalyse/.test(location.hash) && renderBody());
  }
}
const kaKey = () =>
  [
    S.boekingen.size,
    typeof KF < "u" && KF.data ? (KF.data.betalingen || []).length : 0,
    typeof KZ < "u" ? Object.keys(KZ.bc).join(",") : "",
    todayISO(),
  ].join("|");
VIEWS.kalanalyse = () => ({
  title: "Kalenders " + JAAR,
  sub: "Analyse van de opbrengst over de seizoenen heen",
  body() {
    if (!kfFinMag())
      return (
        kalTabs("kalanalyse") +
        '<div class="panel"><div class="empty">De analyse is enkel beschikbaar voor de administrator en de boekhouder.</div></div>'
      );
    (typeof KF < "u" && KF.jaar !== JAAR && !KF.bezig && typeof kfLaad == "function" && setTimeout(kfLaad, 0),
      (!KAN.res || KAN.key !== kaKey()) && setTimeout(kaLaad, 0));
    const e = KAN.res;
    let t = kalTabs("kalanalyse");
    return (
      e
        ? e.fout
          ? (t += `<div class="panel"><div class="empty">Analyse niet gelukt: ${esc(e.fout)}</div></div>`)
          : (t += kaHtml(e))
        : (t += '<div class="panel"><div class="empty">Analyse wordt berekend…</div></div>'),
      t + (typeof kzPanel == "function" ? kzPanel() : "") + (typeof kzDgPanel == "function" ? kzDgPanel() : "")
    );
  },
});
{
  const e = document.createElement("style");
  ((e.textContent = `
.ka-t th,.ka-t td{white-space:nowrap}.ka-n{margin:10px 16px 14px!important}.panel-b .ka-n{margin:10px 0 0!important}.ka-z{margin:14px 0 0}
.ka-up{color:var(--good)}.ka-dn{color:var(--bad,#c0392b)}
.ka-lg{display:inline-flex;align-items:center;gap:6px;font-size:13px;color:var(--muted)}.ka-lg i{width:10px;height:10px;border-radius:3px;display:inline-block;margin-left:6px}
.ka-lg i.c0,.ka-b i.c0,.ka-vb i{background:var(--kv-a)}.ka-lg i.c1,.ka-b i.c1,.ka-vb i.c1{background:var(--kv-b)}.ka-lg i.c2,.ka-b i.c2{background:var(--muted)}
.ka-r{display:grid;grid-template-columns:64px minmax(0,1fr);gap:10px;align-items:center;padding:6px 0;border-bottom:1px solid var(--line)}.ka-r:last-of-type{border-bottom:0}.ka-r>span{font-size:13px;color:var(--muted)}
.ka-rb{display:grid;grid-template-columns:minmax(0,1fr) 44px;gap:8px;align-items:center;margin:2px 0}.ka-rb small{text-align:right;font-variant-numeric:tabular-nums;color:var(--muted)}
.ka-b{display:block;height:8px}.ka-b i{display:block;height:8px;border-radius:0 4px 4px 0}
.ka-w{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;align-items:end}.ka-w.ka-u{grid-template-columns:repeat(24,minmax(0,1fr));gap:2px}
.ka-w>div{display:flex;flex-direction:column;align-items:center;gap:4px}.ka-w small{font-size:11px;color:var(--muted);height:14px}
.ka-vb{display:flex;align-items:flex-end;gap:2px;height:90px;width:100%;justify-content:center}.ka-vb i{display:block;width:min(14px,45%);border-radius:3px 3px 0 0;min-height:1px}
.ka-c td{min-width:70px}
.kan-det>summary{cursor:pointer;font-weight:600;font-size:13px;padding:6px 0;color:var(--text-secondary,#6b6b70)}.kan-det[open]>summary{margin-bottom:8px}
@media (max-width:600px){.ka-t th,.ka-t td,.kz-dg th,.kz-dg td{padding:8px 6px!important;font-size:12.5px}.ka-t th,.kz-dg th{white-space:normal}
.ka-kc td:first-child{white-space:normal}.ka-kc th small{display:block}.ka-c td{min-width:0}.kz-dg td:first-child{white-space:normal}
.kan-tr,.kan-tr tbody{display:block;width:100%}.kan-tr thead{display:none}.kan-tr tr{display:grid;grid-template-columns:1fr 1fr;gap:8px 12px;padding:10px 0}.kan-tr td{display:flex;flex-direction:column;align-items:flex-start;text-align:left!important;border:0!important;padding:0 6px!important;white-space:normal}
.kan-tr td:first-child{grid-column:1/-1}.kan-tr td[data-l]::before{content:attr(data-l);font-size:11px;color:var(--text-secondary,#6b6b70)}}
.ka-kc{width:100%}.ka-kc tr.ka-vet td{font-weight:700}.ka-kc td:first-child{color:var(--text-secondary,#6b6b70)}.ka-kc td.num,.ka-kc th.num{white-space:nowrap}
`),
    document.head.appendChild(e));
}
const RTAB = {
    kalenders: [
      ["kalenders", "Verdeling"],
      ["ronde", "Kaart"],
      ["kalcontrole", "Controle"],
      ["kalfin", "Overzicht"],
      ["kalanalyse", "Analyse"],
    ],
    financien: [
      ["boekingen", "Transacties"],
      ["verwerken", "Te verwerken"],
    ],
    facturen: [
      ["facturen", "Uitgaand"],
      ["inkomend", "Inkomend"],
    ],
    agenda: [
      ["agenda", "Agenda"],
      ["verslagen", "Verslagen"],
    ],
  },
  RN = { geen: 0, lezen: 1, bewerken: 2 },
  rtFunc = (e) => {
    for (const t in RTAB) if (RTAB[t].some((n) => n[0] === e)) return t;
    return null;
  },
  rtTabDef = (e, t, n, a) => (e === "kalenders" && (t === "kalfin" || t === "kalanalyse") && a !== "boekhouder" ? "geen" : n);
function rtR() {
  return (typeof SIM_U < "u" && SIM_U && ROL !== ROL_ECHT && SIM_U.rechten) || (RECHTEN && ROL === ROL_ECHT ? RECHTEN : null);
}
{
  const e = recht;
  recht = function (t) {
    const n = e.apply(this, arguments);
    if (ROL === "admin") return n;
    const a = rtR();
    if (!a) return n;
    const r = rtFunc(t);
    if (!r || (t === "kalenders" && typeof rechtRuw == "function" && rechtRuw("kalverdeling") === "bewerken")) return n;
    const s = a[r + ":" + t] || rtTabDef(r, t, n, ROL);
    return RN[s] < RN[n] ? s : n;
  };
}
((magSchrijven = function (e) {
  return recht(e || route()) === "bewerken";
}),
  (kfFinMag = () => ROL === "admin" || (rtR() ? recht("kalfin") !== "geen" : ROL === "boekhouder")));
const RT_ALIAS = { ...(typeof NAV_ALIAS < "u" ? NAV_ALIAS : {}) };
{
  const e = navFilter;
  navFilter = function () {
    e.apply(this, arguments);
    for (const t in RTAB) {
      const n = RTAB[t].map((s) => s[0]),
        a = n.find((s) => recht(s) !== "geen");
      for (const s of n) RT_ALIAS[s] ? (NAV_ALIAS[s] = RT_ALIAS[s]) : delete NAV_ALIAS[s];
      if (!a || a === n[0] || recht(n[0]) !== "geen") continue;
      const r = NAV_ORIG.flatMap((s) => (Array.isArray(s) ? [s] : s.items)).find((s) => s[0] === n[0]);
      if (r) {
        for (const s of NAV)
          if (!Array.isArray(s) && NAV_ORIG.find((i) => i.id === s.id && i.items.includes(r)) && !s.items.some((i) => i[0] === a)) {
            const i = NAV_ORIG.find((l) => l.id === s.id)
              .items.filter((l) => l === r || s.items.includes(l))
              .indexOf(r);
            s.items.splice(Math.max(0, i), 0, [a, r[1]]);
          }
        for (const s of n) s !== a && (NAV_ALIAS[s] = a);
        delete NAV_ALIAS[a];
      }
    }
  };
}
{
  const e = render;
  render = function () {
    if (typeof ROL < "u" && ROL !== "admin") {
      const t = route(),
        n = rtFunc(t);
      if (n && recht(t) === "geen") {
        const a = RTAB[n].find((r) => recht(r[0]) !== "geen");
        if (a) {
          location.hash = "#" + a[0];
          return;
        }
      }
    }
    return e.apply(this, arguments);
  };
}
function rtVerberg() {
  typeof ROL > "u" ||
    ROL === "admin" ||
    document.querySelectorAll("#body .tabs a[href^='#'],#body .ka-tabs a[href^='#']").forEach((e) => {
      const t = e.getAttribute("href").slice(1);
      rtFunc(t) && recht(t) === "geen" && e.remove();
    });
}
{
  const e = document.getElementById("body");
  e && new MutationObserver(rtVerberg).observe(e, { childList: !0 });
}
{
  const e = rgHtml;
  rgHtml = function (t) {
    let n = e.apply(this, arguments);
    const a = t.rechten || rechtenVanProfiel(t.rol === "admin" ? "lezer" : t.rol);
    for (const r in RTAB) {
      const s = a[r] || "geen",
        i = RTAB[r]
          .map(([o, d]) => {
            const c = a[r + ":" + o] || rtTabDef(r, o, s, t.rol);
            return `<div class="rg-r rg-sub rg-tabr" data-rgt="${r}"><span>${esc(d)}</span><div class="seg rg-seg" role="radiogroup" aria-label="${esc(d)}">${["geen", "lezen", "bewerken"].map((u) => `<button type="button" role="radio" data-rgf="${r}:${o}" data-v="${u}" aria-checked="${c === u}" class="${c === u ? "on" : ""}">${RECHT_LBL[u]}</button>`).join("")}</div></div>`;
          })
          .join(""),
        l = n.match(
          new RegExp(
            `<div class="rg-r[^"]*"><span>[^<]*</span><div class="seg rg-seg"[^>]*>(?:<button[^>]*data-rgf="${r}"[^>]*>[^<]*</button>)+</div></div>`,
          ),
        );
      l && (n = n.replace(l[0], l[0] + i));
    }
    return n;
  };
}
{
  const e = rgLees;
  rgLees = function () {
    const t = e.apply(this, arguments);
    if (!t) return t;
    const n = $("#rgWrap");
    for (const a in RTAB)
      for (const [r] of RTAB[a]) {
        const s = n.querySelector(`[data-rgf="${a}:${r}"].on`);
        if (s) {
          const i = RN[s.dataset.v] > RN[t[a]] ? t[a] : s.dataset.v;
          t[a + ":" + r] = i;
        }
      }
    return t;
  };
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-rgf]");
  if (!t || !RTAB[t.dataset.rgf]) return;
  const n = $("#rgWrap");
  if (!n) return;
  const a = t.dataset.v;
  n.querySelectorAll(`[data-rgt="${t.dataset.rgf}"]`).forEach((r) => {
    const s = r.querySelector("[data-rgf]"),
      i = s.dataset.rgf.split(":")[1],
      l = (r.querySelector(".on") || s).dataset.v,
      o = i === "kalfin" && RN[l] < RN[a] ? l : a;
    r.querySelectorAll("[data-rgf]").forEach((d) => {
      const c = d.dataset.v === o;
      (d.classList.toggle("on", c), d.setAttribute("aria-checked", c));
    });
  });
});
{
  const e = document.createElement("style");
  ((e.textContent = ".rg-tabr>span{font-weight:500;color:var(--muted)}"), document.head.appendChild(e));
}
{
  const e = navFilter;
  navFilter = function () {
    if ((e.apply(this, arguments), !kfFinMag())) return;
    const t = RTAB.kalenders.map((a) => a[0]);
    let n = !1;
    for (const a of NAV) {
      const r = Array.isArray(a) ? [a] : a.items;
      for (let s = 0; s < r.length; s++) t.includes(r[s][0]) && r[s][0] !== "kalfin" && ((r[s] = ["kalfin", r[s][1]]), (n = !0));
    }
    if (n) {
      for (const a of t) a !== "kalfin" && (NAV_ALIAS[a] = "kalfin");
      delete NAV_ALIAS.kalfin;
    }
  };
}
typeof ICON < "u" && !ICON.kalfin && (ICON.kalfin = ICON.kalenders);
{
  const e = rgHtml;
  rgHtml = function (t) {
    return e
      .apply(this, arguments)
      .replace(
        /<\/div><\/div>$/,
        '<button type="button" class="btn sm ghost" id="rgAlle">Op alle gebruikers toepassen</button></div></div>',
      );
  };
}
document.addEventListener("click", async (e) => {
  const t = e.target.closest("#rgAlle");
  if (!t || t.disabled) return;
  const n = ((typeof GB < "u" && GB && GB.gebruikers) || []).filter((s) => s.rol !== "admin" && s.rol !== "boekhouder");
  if (!n.length) {
    toast("Geen andere gebruikers.", !0);
    return;
  }
  if (!t.dataset.zeker) {
    ((t.dataset.zeker = "1"),
      (t.textContent = `Zeker? ${n.length} ${n.length === 1 ? "gebruiker" : "gebruikers"} – klik opnieuw`),
      setTimeout(() => {
        t.isConnected && (delete t.dataset.zeker, (t.textContent = "Op alle gebruikers toepassen"));
      }, 5e3));
    return;
  }
  const a = rgLees();
  ((t.disabled = !0), (t.textContent = "Bezig…"));
  let r = 0;
  for (const s of n)
    try {
      (await api("/api/gebruikers", { method: "POST", body: JSON.stringify({ actie: "wijzig", id: s.id, rechten: a }) }), (s.rechten = a));
    } catch {
      r++;
    }
  ((t.disabled = !1),
    delete t.dataset.zeker,
    (t.textContent = "Op alle gebruikers toepassen"),
    toast(r ? `${r} niet bewaard.` : `Toegepast op ${n.length} ${n.length === 1 ? "gebruiker" : "gebruikers"}.`, !!r));
});
const RJ_BASIS = (e) =>
    ["financien", "facturen", "begroting", "historiek"].includes(e) ? "geen" : e === "kalverdeling" ? "bewerken" : "lezen",
  RJ = [
    ["bestuur", "Bestuurslid", {}],
    ["kalender", "Kalenderverantwoordelijke", { kalenders: "bewerken", kalverdeling: "bewerken" }],
    [
      "activiteit",
      "Kassa en activiteiten",
      {
        kassa: "bewerken",
        fuif: "bewerken",
        banket: "bewerken",
        kinderfeest: "bewerken",
        familiedag: "bewerken",
        pontoise: "bewerken",
        shiften: "bewerken",
        webshop: "bewerken",
      },
    ],
    [
      "communicatie",
      "Media",
      { mails: "bewerken", social: "bewerken", sms: "bewerken", website: "bewerken", fotos: "bewerken", agenda: "bewerken" },
    ],
    [
      "financieel",
      "Financieel",
      {
        financien: "bewerken",
        facturen: "bewerken",
        begroting: "bewerken",
        historiek: "lezen",
        overzicht: "bewerken",
        sponsors: "bewerken",
        kalverdeling: "lezen",
        terug: "bewerken",
        jaardocumenten: "bewerken",
      },
    ],
    ["lezen", "Alles lezen", { financien: "lezen", facturen: "lezen", begroting: "lezen", historiek: "lezen", kalverdeling: "lezen" }],
  ];
{
  const e = rgHtml;
  rgHtml = function (t) {
    const n = e.apply(this, arguments);
    return n.includes('class="rg-snel"')
      ? n.replace(
          '<div class="rg-snel">',
          `<div class="rg-snel rg-sj"><span class="muted small">Sjabloon:</span><select class="sel" id="rgSjabloon" style="width:auto"><option value="">Kiezen…</option>${RJ.map(([a, r]) => `<option value="${a}">${esc(r)}</option>`).join("")}${
            rjEigen().length
              ? `<optgroup label="Eigen sjablonen">${rjEigen()
                  .map((a) => `<option value="e:${esc(a.id)}">${esc(a.naam)}</option>`)
                  .join("")}</optgroup>`
              : ""
          }</select><button type="button" class="btn sm ghost" id="rgSjBewaar">${ic("plus")}Als sjabloon bewaren</button><button type="button" class="btn sm ghost danger" id="rgSjWis" hidden>Sjabloon verwijderen</button></div><div class="rg-snel">`,
        )
      : n;
  };
}
document.addEventListener("change", (e) => {
  if (e.target.id !== "rgSjabloon") return;
  const t = $("#rgSjWis");
  if ((t && (t.hidden = !e.target.value.startsWith("e:")), !e.target.value || e.target.value.startsWith("e:"))) return;
  const n = RJ.find((s) => s[0] === e.target.value),
    a = $("#rgWrap");
  if (!n || !a) return;
  const r = [...new Set([...a.querySelectorAll("[data-rgf]")].map((s) => s.dataset.rgf).filter((s) => !s.includes(":")))];
  for (const s of r) {
    const i = n[2][s] || RJ_BASIS(s),
      l = a.querySelector(`[data-rgf="${s}"][data-v="${i}"]`);
    l && l.click();
  }
  toast(`Sjabloon "${n[1]}" ingevuld. Pas aan waar nodig en bewaar.`);
});
function rjEigen() {
  const e = S.config.get("rechtsjablonen");
  return Array.isArray(e && e.lijst) ? e.lijst : [];
}
async function rjBewaarLijst(e) {
  const t = { ...stripId(S.config.get("rechtsjablonen") || {}), lijst: e };
  (S.config.set("rechtsjablonen", { id: "rechtsjablonen", ...t }), await write("config", "rechtsjablonen", t));
}
function rjSelect(e) {
  const t = $("#rgSjabloon");
  if (!t) return;
  const n = t.closest(".rg-sj"),
    a = document.createElement("div");
  a.innerHTML = rgHtml({ rol: "lezer", naam: "" });
  const r = a.querySelector("#rgSjabloon");
  r && ((t.innerHTML = r.innerHTML), (t.value = e || ""));
  const s = $("#rgSjWis");
  s && (s.hidden = !String(e || "").startsWith("e:"));
}
if (
  (document.addEventListener("change", (e) => {
    if (e.target.id !== "rgSjabloon" || !e.target.value.startsWith("e:")) return;
    const t = rjEigen().find((s) => "e:" + s.id === e.target.value),
      n = $("#rgWrap");
    if (!t || !n) return;
    const a = t.rechten || {},
      r = [...new Set([...n.querySelectorAll("[data-rgf]")].map((s) => s.dataset.rgf))].sort((s, i) => s.includes(":") - i.includes(":"));
    for (const s of r) {
      const i = a[s] || (s.includes(":") ? null : "geen");
      if (!i) continue;
      const l = n.querySelector(`[data-rgf="${s}"][data-v="${i}"]`);
      l && l.click();
    }
    toast(`Sjabloon "${t.naam}" ingevuld. Pas aan waar nodig en bewaar.`);
  }),
  document.addEventListener(
    "click",
    async (e) => {
      const t = e.target.closest("#rgSjBewaar,#rgSjWis,#rgSjOk,#rgSjNee");
      if (!t) return;
      (e.preventDefault(), e.stopPropagation());
      const n = t.closest(".rg-sj");
      if (t.id === "rgSjBewaar") {
        if (n.querySelector("#rgSjNaam")) return;
        const a = rjEigen().find((r) => "e:" + r.id === $("#rgSjabloon").value);
        (n.insertAdjacentHTML(
          "afterend",
          `<div class="rg-snel rg-sjn"><input class="inp" id="rgSjNaam" placeholder="Naam van het sjabloon" value="${esc(a ? a.naam : "")}" style="flex:1;min-width:160px"><button type="button" class="btn sm primary" id="rgSjOk">Bewaren</button><button type="button" class="btn sm ghost" id="rgSjNee">Annuleren</button></div>`,
        ),
          $("#rgSjNaam").focus());
        return;
      }
      if (t.id === "rgSjNee") {
        const a = $(".rg-sjn");
        a && a.remove();
        return;
      }
      if (t.id === "rgSjOk") {
        const a = $("#rgSjNaam").value.trim();
        if (!a) return toast("Geef het sjabloon een naam.", !0);
        const r = rgLees();
        if (!r) return;
        const s = rjEigen().slice(),
          i = s.findIndex((d) => norm(d.naam) === norm(a)),
          l = i >= 0 ? s[i].id : "s" + Date.now().toString(36),
          o = { id: l, naam: a, rechten: r };
        (i >= 0 ? (s[i] = o) : s.push(o), (t.disabled = !0));
        try {
          (await rjBewaarLijst(s),
            $(".rg-sjn").remove(),
            rjSelect("e:" + l),
            toast(i >= 0 ? `Sjabloon "${a}" bijgewerkt.` : `Sjabloon "${a}" bewaard.`));
        } catch (d) {
          ((t.disabled = !1), toast("Bewaren lukte niet: " + (d.message || d), !0));
        }
        return;
      }
      if (t.id === "rgSjWis") {
        const a = $("#rgSjabloon").value,
          r = rjEigen().find((s) => "e:" + s.id === a);
        if (!r) return;
        if (!t.dataset.zeker) {
          ((t.dataset.zeker = "1"),
            (t.textContent = "Zeker? Klik opnieuw"),
            setTimeout(() => {
              t.isConnected && (delete t.dataset.zeker, (t.textContent = "Sjabloon verwijderen"));
            }, 4e3));
          return;
        }
        try {
          (await rjBewaarLijst(rjEigen().filter((s) => s.id !== r.id)), rjSelect(""), toast(`Sjabloon "${r.naam}" verwijderd.`));
        } catch (s) {
          toast("Verwijderen lukte niet: " + (s.message || s), !0);
        }
      }
    },
    !0,
  ),
  !INST_TABS.some((e) => e[0] === "gegevens"))
) {
  const e = INST_TABS.findIndex((t) => t[0] === "logboek");
  (INST_TABS.splice(e < 0 ? INST_TABS.length : e, 0, ["gegevens", "Gegevens"]), INST_IDS.push("gegevens"));
}
(ROUTES.some((e) => e[0] === "gegevens") || ROUTES.push(["gegevens", "Gegevens"]),
  (VIEWS.gegevens = () => ({
    title: "Instellingen",
    sub: "Gegevens",
    body() {
      return ROL !== "admin" && ROL !== "boekhouder"
        ? instTabs("gegevens") + '<div class="panel"><div class="empty">Enkel voor de administrator en de boekhouder.</div></div>'
        : instTabs("gegevens");
    },
  })));
const INST_OVZ = [
  ["Leden", "leden", '[data-act="ledenInst"]'],
  ["Transacties en financieel", "boekingen", '[data-act="finInst"]'],
  ["Punten", "punten", '[data-act="puntInst"]'],
  ["Kalenders", "kalenders", '[data-act="kalInst"]'],
  ["Kalenderronde", "ronde", '[data-act="kaInst"]'],
  ["Banket", "banket", '[data-act="bkInst"]'],
  ["Kinderfeest", "kinderfeest", '[data-act="kfInst"]'],
  ["Familiedag", "familiedag", '[data-act="fdInst"]'],
  ["Pontoise", "pontoise", '[data-act="ptInst"]'],
  ["Fuif", "fuif", '[data-fu="inst"]'],
  ["Kassa", "kassa", '[data-ka="inst"]'],
  ["Shiften", "shiften", '[data-sh="instellingen"]'],
  ["Webshop", "webshop", '[data-sh="inst"]'],
  ["Sponsors", "sponsors", '[data-spi="open"]'],
  ["Facturen", "facturen", '[data-fc="instel"]'],
  ["Inkomende facturen", "inkomend", '[data-ink="instel"]'],
  ["Begroting", "begroting", '[data-bgact="beheer"]'],
  ["Onkostennota's", "terug", '[data-tb="link"]'],
];
{
  const e = document.createElement("style");
  ((e.textContent =
    ".io-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px}.io-a{display:flex;align-items:center;gap:8px;padding:9px 12px;border:1px solid var(--line);border-radius:10px;color:inherit;text-decoration:none;font-weight:500}.io-a:hover{background:var(--hover,rgba(0,0,0,.04))}.io-a svg{width:16px;height:16px;flex:none;color:var(--muted)}"),
    document.head.appendChild(e));
}
(INST_IDS.includes("kliks") || INST_IDS.push("kliks"), ROUTES.some((e) => e[0] === "kliks") || ROUTES.push(["kliks", "Kliks in mails"]));
const MK = { data: null, bezig: !1, fout: null, q: "" };
async function mkLaad() {
  if (!MK.bezig) {
    MK.bezig = !0;
    try {
      const { data: e, error: t } = await SB.rpc("mail_kliks_lijst", { dagen: 180 });
      if (t) throw t;
      ((MK.data = e || { kliks: [] }), (MK.fout = null));
    } catch (e) {
      MK.fout = e.message;
    } finally {
      MK.bezig = !1;
    }
    (route() === "kliks" || route() === "logboek") && renderBody();
  }
}
const mkWie = (e) => {
  e = String(e || "").toLowerCase();
  for (const t of S.leden.values()) if (String(t.email || "").toLowerCase() === e) return naamVol(t);
  return e;
};
function mkPaneel(e) {
  if (ROL_ECHT !== "admin") return '<div class="panel"><div class="empty">Enkel voor de administrator.</div></div>';
  if (!MK.data && !MK.fout)
    return (setTimeout(mkLaad, 0), '<div class="laad" role="status"><span class="lader-c"></span><span class="sr">Laden</span></div>');
  if (MK.fout) return `<div class="panel"><div class="empty">${esc(MK.fout)}</div></div>`;
  e = norm(e || "");
  const t = (MK.data.kliks || [])
    .map((n) => ({ ...n, wie: mkWie(n.email) }))
    .filter((n) => !e || norm([n.wie, n.email, n.label, n.knop].join(" ")).includes(e));
  return `<div class="panel"><div class="panel-h"><h2>${t.length} ${t.length === 1 ? "knop" : "knoppen"} aangeklikt</h2><span class="grow"></span><span class="muted small">laatste 6 maanden</span></div>
   <div class="tw"><table class="tbl"><thead><tr><th>Wie</th><th>Mail</th><th>Knop</th><th class="num">Kliks</th><th>Laatst</th></tr></thead><tbody>
   ${t.map((n) => `<tr><td><b>${esc(n.wie)}</b></td><td>${esc(n.label || "")}<div class="muted small">verstuurd ${fmtDate(String(n.verstuurd).slice(0, 10))}</div></td><td>${esc(n.knop || "")}</td><td class="num">${n.aantal}</td><td class="muted small">${new Date(n.laatst).toLocaleString("nl-BE", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })}</td></tr>`).join("") || '<tr><td colspan="5" class="empty">Nog geen kliks.</td></tr>'}
   </tbody></table></div></div>`;
}
VIEWS.kliks = () => ({
  title: "Instellingen",
  body() {
    return (
      setTimeout(() => {
        UI.logT = "kliks";
        try {
          saveUI();
        } catch {}
        location.replace("#logboek");
      }, 0),
      ""
    );
  },
});
{
  const e = VIEWS.logboek,
    t = function () {
      const n = e.apply(this, arguments),
        a = n.body;
      return (
        (n.body = function () {
          let r = String(a.apply(this, arguments));
          if (
            (ROL_ECHT === "admin" &&
              (r = r.replace(
                '<option value="boekingen"',
                `<option value="kliks"${UI.logT === "kliks" ? " selected" : ""}>Kliks in mails</option><option value="boekingen"`,
              )),
            UI.logT !== "kliks")
          )
            return r;
          const s = r.indexOf('<div class="panel"><div class="tw"><table class="rcards logt"');
          return s < 0 ? r : r.slice(0, s).replace(/<select class="sel" data-change="logW"[\s\S]*?<\/select>/, "") + mkPaneel(UI.logQ);
        }),
        n
      );
    };
  (Object.assign(t, e), (VIEWS.logboek = t));
}
(addEventListener("hashchange", () => {
  route() === "logboek" && UI.logT === "kliks" && ((MK.data = null), (MK.fout = null));
}),
  document.addEventListener("input", (e) => {
    if (e.target.id !== "mkQ") return;
    MK.q = e.target.value;
    const t = e.target.selectionStart;
    renderBody();
    const n = $("#mkQ");
    if (n) {
      n.focus();
      try {
        n.setSelectionRange(t, t);
      } catch {}
    }
  }),
  addEventListener("hashchange", () => {
    route() === "kliks" && ((MK.data = null), (MK.fout = null));
  }));
{
  const e = NAV.find((t) => !Array.isArray(t) && t.id === "communicatie");
  e && !e.items.some((t) => t[0] === "statistieken") && e.items.push(["statistieken", "Statistieken"]);
}
(ROUTES.some((e) => e[0] === "statistieken") || ROUTES.push(["statistieken", "Statistieken"]),
  (ICON.statistieken = '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>'),
  typeof FUNC < "u" &&
    !FUNC.some((e) => e[0] === "statistieken") &&
    (FUNC.push(["statistieken", "Statistieken", ["statistieken"], "Media"]), (FUNC_VAN.statistieken = "statistieken")));
const ST = { per: 30, data: null, social: null, bezig: !1, fout: null },
  tile = (e, t, n) =>
    `<div class="tile"${n ? ` data-tu="${esc(n)}"` : ""}><span class="lbl">${e}</span><span class="val">${t}</span></div>`;
async function stLaad() {
  if (ST.bezig) {
    ST.opnieuw = !0;
    return;
  }
  ((ST.bezig = !0), (ST.opnieuw = !1));
  try {
    const e = await api("/api/mail?f=stats", { method: "POST", body: JSON.stringify({ dagen: 365, social: !ST.social }) });
    ((ST.data = e),
      ST.social || (ST.social = { kanalen: e.social || [] }),
      (ST.social.stand = e.stand || []),
      (ST.fout = null),
      (ST.op = Date.now()));
  } catch (e) {
    ST.fout = e.message;
  } finally {
    ST.bezig = !1;
  }
  if (ST.opnieuw) return stLaad();
  route() === "statistieken" && renderBody();
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-st]");
  t &&
    ((ST.per = +t.dataset.st),
    document.querySelectorAll("[data-st]").forEach((n) => n.classList.toggle("on", +n.dataset.st === ST.per)),
    ST.data ? renderBody() : stLaad());
});
const IK = { actief: null, echt: null },
  ikPaginas = () => INST_TABS.filter(([e]) => VIEWS[e]);
instTabs = function (e) {
  const t = ikPaginas(),
    n = ROL === "admin" ? INST_OVZ.filter(([, r]) => VIEWS[r] && (typeof recht != "function" || recht(r) !== "geen")) : [],
    a = (r, s, i, l) =>
      `<${l ? 'button type="button"' : "a"} class="ik-b${i ? " on" : ""}" ${l || `href="#${r}"`}>${esc(s)}</${l ? "button" : "a"}>`;
  return `<div class="panel ik-p"><div class="panel-b"><div class="ik-g">${t.map(([r, s]) => a(r, s, IK.actief == null && r === e)).join("")}</div>
   ${n.length ? `<div class="ik-l">Per onderdeel</div><div class="ik-g">${n.map(([r], s) => a("", r, IK.actief === s, `data-ik="${s}"`)).join("")}</div>` : ""}</div></div>`;
};
function ikUit() {
  if (IK.echt) {
    const e = document.getElementById("modal");
    (e && e !== IK.echt && ((e.innerHTML = ""), (e.id = "instInline")), (IK.echt.id = "modal"), (IK.echt = null));
  }
  ((IK.actief = null),
    document.body.classList.remove("ik-sub"),
    document.querySelectorAll(".ik-b[data-ik].on").forEach((e) => e.classList.remove("on")));
}
function ikZone() {
  let e =
    document.getElementById("instInline") ||
    (IK.echt && document.getElementById("modal") !== IK.echt ? document.getElementById("modal") : null);
  if (!e) {
    const t = $("#main");
    if (!t) return null;
    ((e = document.createElement("div")), (e.id = "instInline"), (e.className = "wrap inner"), t.after(e));
  }
  return (e.classList.add("inst-inline"), e);
}
async function ikOpen(e) {
  const t = INST_OVZ[e];
  if (!t) return;
  const [, n, a] = t;
  (route() !== "instellingen" && ((location.hash = "#instellingen"), await new Promise((l) => setTimeout(l, 250))), ikUit());
  const r = ikZone();
  if (!r) return;
  ((IK.actief = e),
    (IK.echt = document.getElementById("modal")),
    (IK.echt.id = "modalOverlay"),
    (r.id = "modal"),
    (r.innerHTML = ""),
    document.body.classList.add("ik-sub"),
    document.querySelectorAll(".ik-b:not([data-ik]).on").forEach((l) => l.classList.remove("on")),
    document.querySelectorAll(".ik-b[data-ik]").forEach((l) => l.classList.toggle("on", Number(l.dataset.ik) === e)));
  const s = a.match(/^\[([\w-]+)="([^"]*)"\]$/),
    i = document.createElement("button");
  ((i.type = "button"), (i.hidden = !0), s && i.setAttribute(s[1], s[2]), i.setAttribute("data-w", ""), document.body.appendChild(i));
  try {
    i.click();
  } finally {
    i.remove();
  }
  if ((await new Promise((l) => setTimeout(l, 350)), r.innerHTML.trim())) window.scrollTo({ top: 0, behavior: "smooth" });
  else {
    (ikUit(), (location.hash = "#" + n));
    let l = 0;
    const o = setInterval(() => {
      const d = document.querySelector(a);
      (d || ++l > 25) && (clearInterval(o), d && d.click());
    }, 120);
  }
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-ik]");
  t && (e.preventDefault(), ikOpen(Number(t.dataset.ik)));
});
{
  const e = closeModal;
  closeModal = function () {
    const t = e.apply(this, arguments);
    return (IK.echt && ikUit(), t);
  };
}
addEventListener("hashchange", () => {
  (IK.echt || IK.actief != null) && ikUit();
});
{
  const e = document.createElement("style");
  ((e.textContent = `.ik-p .panel-b{display:flex;flex-direction:column;gap:10px}.ik-g{display:flex;flex-wrap:wrap;gap:8px}.ik-l{font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin-top:4px}
.ik-b{display:inline-flex;align-items:center;padding:8px 14px;border:1px solid var(--line);border-radius:999px;background:var(--surface);color:inherit;text-decoration:none;font:inherit;font-size:14px;font-weight:500;cursor:pointer}
.ik-b:hover{border-color:var(--muted)}.ik-b.on{background:var(--ink,#1f2328);border-color:var(--ink,#1f2328);color:#fff}
body.ik-sub #body>*:not(.ik-p){display:none}
.inst-inline{margin-top:18px;padding-top:0}.inst-inline:empty{display:none}.inst-inline .modal-bg{position:static;background:none;padding:0;display:block;z-index:auto;overflow:visible}
.inst-inline .modal,.inst-inline .modal.wide{width:100%;max-width:none;box-shadow:none;margin:0;max-height:none;border-radius:12px;display:block}`),
    document.head.appendChild(e));
}
const JD_GELD = (e) => Math.round((Number(e) || 0) * 100) / 100,
  jdBoek = (e) => [...S.boekingen.values()].filter((t) => Number(t.jaar) === e),
  jdIn = (e) => e.richting !== "uit",
  jdOntv = (e) =>
    /lidgeld/i.test(e)
      ? "Lidgelden"
      : /subsidie/i.test(e)
        ? "Subsidies"
        : /schenking|gift|legaat/i.test(e)
          ? "Schenkingen en legaten"
          : /sponsor/i.test(e)
            ? "Sponsoring"
            : "Andere ontvangsten",
  jdUitg = (e) =>
    /loon|bezoldig|vergoeding personeel/i.test(e)
      ? "Bezoldigingen"
      : /bankkost|bank-|verzekering|belasting|taks/i.test(e)
        ? "Andere uitgaven"
        : "Goederen en diensten";
function jdCijfers(e) {
  const t = jdBoek(e),
    n = {},
    a = {},
    r = {};
  let s = 0,
    i = 0,
    l = 0,
    o = 0;
  for (const c of t) {
    const u = c.categorie || "Niet ingedeeld",
      g = JD_GELD(c.bedrag),
      m = jdIn(c),
      h = n[u] || (n[u] = { in: 0, uit: 0 });
    m
      ? ((h.in += g), (s += g), (a[jdOntv(u)] = (a[jdOntv(u)] || 0) + g))
      : ((h.uit += g), (i += g), (r[jdUitg(u)] = (r[jdUitg(u)] || 0) + g));
    const x = m ? g : -g;
    c.rekening === "Kas" ? (l += x) : (o += x);
  }
  const d = jaarCfg(e);
  return {
    cat: n,
    o: a,
    u: r,
    tin: JD_GELD(s),
    tuit: JD_GELD(i),
    res: JD_GELD(s - i),
    beginKas: JD_GELD(d.beginKas),
    beginRek: JD_GELD(d.beginRekening),
    eindKas: JD_GELD(num(d.beginKas) + l),
    eindRek: JD_GELD(num(d.beginRekening) + o),
  };
}
function jdOpen(e) {
  const t = e + "-12-31";
  let n = 0,
    a = 0;
  const r = [],
    s = [];
  try {
    for (const i of S.facturen.values()) {
      if (!i.nr || i.type === "credit" || String(i.datum || "") > t || fcStatus(i) === "gecrediteerd") continue;
      const o = fcTot(i).totaal,
        d = [...S.boekingen.values()].filter((u) => fcHoort(u, i) && String(u.datum || "") <= t).reduce((u, g) => u + num(g.bedrag), 0),
        c = JD_GELD(o - d);
      c > 0.004 && ((n += c), r.push([`Factuur ${i.nr}${i.klant && i.klant.naam ? " · " + i.klant.naam : ""}`, c]));
    }
  } catch {}
  try {
    if (typeof inkDocs == "function")
      for (const i of inkDocs()) {
        if (inkDatum(i) > t) continue;
        const l = inkTot(i) || num(i.inkomend && i.inkomend.bedragPdf);
        if (!l) continue;
        const o = inkBoekVan(i.id)
            .filter((c) => String(c.datum || "") <= t)
            .reduce((c, u) => c + num(u.bedrag), 0),
          d = JD_GELD(l - o);
        d > 0.004 && ((a += d), s.push([`Factuur ${inkVan(i) || i.naam}`, d]));
      }
  } catch {}
  return { vord: JD_GELD(n), schuld: JD_GELD(a), V: r, Sc: s };
}
function jdBegroting(e) {
  const t = S.config.get("begroting_" + e);
  if (!t || !Array.isArray(t.tabs)) return null;
  const n = [];
  let a = 0,
    r = 0;
  for (const s of t.tabs) {
    let i = 0,
      l = 0;
    for (const o of s.posten || []) {
      const d = num(o.aantal || 1) * num(o.prijs) * (o.pp ? Math.max(1, num(s.personen)) : 1);
      o.soort === "opbrengst" ? (i += d) : (l += d);
    }
    ((a += i), (r += l), n.push([s.naam || s.categorie || "", JD_GELD(i), JD_GELD(l), JD_GELD(i - l)]));
  }
  return { R: n, ti: JD_GELD(a), tu: JD_GELD(r) };
}
const jdVer = () => (S.config.get("algemeen") || {}).vereniging || "Vriendenkring Brandweer Hoofdpost Aalst";
function jdRekening(e) {
  const t = jdCijfers(e),
    n = jdCijfers(e - 1),
    a = !1,
    r = jdOpen(e),
    s = a ? jdOpen(e - 1) : null,
    i = a ? ["", String(e), String(e - 1)] : ["", String(e)],
    l = (h, x, b, p) => ({ c: a ? [h, x, b] : [h, x], t: p }),
    o = [],
    d = ["Goederen en diensten", "Bezoldigingen", "Andere uitgaven"],
    c = ["Lidgelden", "Schenkingen en legaten", "Subsidies", "Sponsoring", "Andere ontvangsten"];
  o.push({
    kop: "Staat van ontvangsten en uitgaven",
    tabel: {
      kols: i,
      rijen: [
        l("Uitgaven", null, null, "kop"),
        ...d.map((h) => l(h, JD_GELD(t.u[h]), JD_GELD(n.u[h]), "sub")),
        l("Totaal uitgaven", t.tuit, n.tuit, "tot"),
        l("Ontvangsten", null, null, "kop"),
        ...c.map((h) => l(h, JD_GELD(t.o[h]), JD_GELD(n.o[h]), "sub")),
        l("Totaal ontvangsten", t.tin, n.tin, "tot"),
        l(t.res >= 0 ? "Overschot van het boekjaar" : "Tekort van het boekjaar", t.res, n.res, "tot"),
      ],
    },
  });
  const u = [...new Set([...Object.keys(t.cat), ...Object.keys(n.cat)])].sort((h, x) => h.localeCompare(x, "nl"));
  o.push({
    kop: "Detail per activiteit en rubriek",
    tabel: {
      kols: ["", `Ontvangsten ${e}`, `Uitgaven ${e}`, `Resultaat ${e}`, ...(a ? [`Resultaat ${e - 1}`] : [])],
      breed: a ? [175, 80, 80, 80, 80] : [255, 80, 80, 80],
      rijen: [
        ...u
          .filter((h) => t.cat[h])
          .map((h) => {
            const x = t.cat[h],
              b = n.cat[h];
            return { c: [h, JD_GELD(x.in), JD_GELD(x.uit), JD_GELD(x.in - x.uit), ...(a ? [b ? JD_GELD(b.in - b.uit) : ""] : [])] };
          }),
        { c: ["Totaal", t.tin, t.tuit, t.res, ...(a ? [n.res] : [])], t: "tot" },
      ],
    },
  });
  const g = (h, x) => JD_GELD(h.eindKas + h.eindRek + (x ? x.vord : 0) - (x ? x.schuld : 0));
  (o.push({
    kop: `Staat van het vermogen op 31/12/${e}`,
    tabel: {
      kols: i,
      rijen: [
        l("Bezittingen", null, null, "kop"),
        l("Liquide middelen – rekening", t.eindRek, n.eindRek, "sub"),
        l("Liquide middelen – kas", t.eindKas, n.eindKas, "sub"),
        l("Vorderingen (openstaande uitgaande facturen)", r.vord, s ? s.vord : 0, "sub"),
        l("Totaal bezittingen", JD_GELD(t.eindKas + t.eindRek + r.vord), JD_GELD(n.eindKas + n.eindRek + (s ? s.vord : 0)), "tot"),
        l("Schulden", null, null, "kop"),
        l("Leveranciers (openstaande inkomende facturen)", r.schuld, s ? s.schuld : 0, "sub"),
        l("Totaal schulden", r.schuld, s ? s.schuld : 0, "tot"),
        l("Eigen vermogen", g(t, r), g(n, s), "tot"),
      ],
    },
  }),
    o.push({
      kop: "Verloop van de liquide middelen",
      tabel: {
        kols: ["", "Rekening", "Kas", "Totaal"],
        rijen: [
          { c: [`Beginsaldo 1/1/${e}`, t.beginRek, t.beginKas, JD_GELD(t.beginRek + t.beginKas)] },
          { c: ["Ontvangsten min uitgaven", JD_GELD(t.eindRek - t.beginRek), JD_GELD(t.eindKas - t.beginKas), t.res] },
          { c: [`Eindsaldo 31/12/${e}`, t.eindRek, t.eindKas, JD_GELD(t.eindRek + t.eindKas)], t: "tot" },
        ],
      },
    }),
    (r.V.length || r.Sc.length) &&
      o.push({
        kop: "Openstaande facturen op 31/12/" + e,
        tabel: {
          kols: ["", "Bedrag"],
          rijen: [
            ...(r.V.length ? [{ c: ["Vorderingen", null], t: "kop" }, ...r.V.map((h) => ({ c: h, t: "sub" }))] : []),
            ...(r.Sc.length ? [{ c: ["Schulden", null], t: "kop" }, ...r.Sc.map((h) => ({ c: h, t: "sub" }))] : []),
          ],
        },
      }));
  const m = jdBegroting(e + 1);
  return (
    m &&
      m.R.length &&
      o.push({
        kop: `Begroting ${e + 1}`,
        tabel: {
          kols: ["", "Ontvangsten", "Uitgaven", "Resultaat"],
          rijen: [...m.R.map((h) => ({ c: h })), { c: ["Totaal", m.ti, m.tu, JD_GELD(m.ti - m.tu)], t: "tot" }],
        },
      }),
    o.push({
      kop: "Toelichting",
      tekst: [
        "Vereenvoudigde boekhouding voor kleine verenigingen zonder winstoogmerk (art. 3:47 WVV en KB van 29 april 2019). Ontvangsten en uitgaven worden opgenomen op het ogenblik van de betaling. Liquide middelen, vorderingen en schulden zijn gewaardeerd aan hun nominale waarde. De vereniging is niet onderworpen aan de btw.",
      ],
    }),
    o.push({
      kop: "Goedkeuring",
      tekst: [
        `De jaarrekening ${e} werd goedgekeurd door de algemene vergadering van ____ / ____ / ________, die kwijting verleende aan de bestuurders.`,
      ],
      handtekening: ["Voorzitter", "Penningmeester"],
    }),
    { titel: `Jaarrekening ${e}`, sub: `Boekjaar 1/1/${e} – 31/12/${e}`, secties: o }
  );
}
function jdVerslag(e) {
  const t = jdCijfers(e),
    n = [],
    a = String(e),
    r = [...S.leden.values()].filter(
      (v) =>
        !v.test &&
        !v.geenLid &&
        v.id !== "test-vbha" &&
        (!v.lidSinds || String(v.lidSinds).slice(0, 4) <= a) &&
        (!v.lidTot || String(v.lidTot).slice(0, 4) >= a),
    ),
    s = r.filter((v) => String(v.lidSinds || "").slice(0, 4) === a).length,
    i = r.filter((v) => v.categorie === "Erewacht").length,
    l = [...S.jaarleden.values()].filter((v) => Number(v.jaar) === e && v.lidId !== "test-vbha"),
    o = l.filter((v) => v.lidgeld === "OK" || v.lidgeldOp || v.lidgeldBron).length;
  (n.push({
    kop: "Inleiding",
    tekst: [
      `Dit jaarverslag geeft een overzicht van de werking van ${jdVer()} in ${e}: de leden, de activiteiten, de vergaderingen van het bestuur en de financiële toestand, met een vooruitblik op ${e + 1}.`,
    ],
  }),
    n.push({
      kop: "Leden",
      tabel: {
        kols: ["", ""],
        rijen: [
          { c: ["Aantal leden", String(r.length)] },
          { c: ["waarvan erewacht", String(i)], t: "sub" },
          { c: ["Nieuwe leden in " + e, String(s)] },
          ...(l.length ? [{ c: ["Lidgeld betaald voor " + e, String(o)] }] : []),
        ],
      },
    }));
  const d = [...S.activiteiten.values()]
      .filter((v) => String(v.datum || "").startsWith(a))
      .sort((v, y) => String(v.datum).localeCompare(String(y.datum))),
    c = [...S.banket.values()].filter((v) => Number(v.jaar) === e),
    u = c.reduce((v, y) => v + (num(y.personen) || 1), 0),
    g = [...S.kinderfeest.values()].filter((v) => Number(v.jaar) === e),
    m = g.reduce((v, y) => v + ((y.kinderen || []).length || 0), 0),
    h = l.reduce((v, y) => v + (num(y.kalUitgevoerd) || 0), 0),
    x = jaarCfg(e),
    b = [];
  (h && b.push({ c: ["Kalenders: dozen bedeeld", `${h} dozen (${(h * (num(x.perDoos) || 100)).toLocaleString("nl-BE")} kalenders)`] }),
    c.length && b.push({ c: ["Banket: inschrijvingen", `${c.length} (${u} personen)`] }),
    g.length && b.push({ c: ["Kinderfeest: gezinnen", `${g.length} (${m} kinderen)`] }));
  try {
    const v = [...S.sponsors.values()].filter((y) => (typeof spStop == "function" ? !spStop(y) : !0));
    v.length && b.push({ c: ["Sponsors", String(v.length)] });
  } catch {}
  (n.push({
    kop: "Activiteiten",
    tekst: d.length ? [] : ["In de agenda staan voor dit jaar geen activiteiten."],
    tabel: d.length
      ? {
          kols: ["Activiteit", "Datum"],
          breed: [375, 120],
          rijen: d.map((v) => ({ c: [[v.titel, v.locatie].filter(Boolean).join(" – "), fmtDate(v.datum)] })),
        }
      : null,
  }),
    b.length && n.push({ kop: "Enkele cijfers", tabel: { kols: ["", ""], breed: [255, 240], rijen: b } }));
  const p = Object.keys(t.cat).sort((v, y) => v.localeCompare(y, "nl"));
  n.push({
    kop: "Financieel resultaat per activiteit",
    tabel: {
      kols: ["", "Ontvangsten", "Uitgaven", "Resultaat"],
      rijen: [
        ...p.map((v) => ({ c: [v, JD_GELD(t.cat[v].in), JD_GELD(t.cat[v].uit), JD_GELD(t.cat[v].in - t.cat[v].uit)] })),
        { c: ["Totaal", t.tin, t.tuit, t.res], t: "tot" },
      ],
    },
  });
  const f = [...S.vergaderingen.values()]
    .filter((v) => String(v.datum || "").startsWith(a))
    .sort((v, y) => String(v.datum).localeCompare(String(y.datum)));
  (f.length &&
    n.push({
      kop: "Vergaderingen",
      tekst: [`Het bestuur kwam in ${e} ${f.length} keer samen.`],
      tabel: {
        kols: ["Vergadering", "Datum"],
        breed: [375, 120],
        rijen: f.map((v) => ({ c: [[v.soort || "Vergadering", v.titel, v.agenda].filter(Boolean).join(" – "), fmtDate(v.datum)] })),
      },
    }),
    n.push({
      kop: "Financiële toestand",
      tabel: {
        kols: ["", ""],
        breed: [255, 240],
        rijen: [
          { c: ["Totaal ontvangsten", t.tin] },
          { c: ["Totaal uitgaven", t.tuit] },
          { c: [t.res >= 0 ? "Overschot" : "Tekort", t.res], t: "tot" },
          { c: [`Liquide middelen op 31/12/${e}`, JD_GELD(t.eindKas + t.eindRek)] },
        ],
      },
    }));
  const k = [...S.activiteiten.values()]
    .filter((v) => String(v.datum || "") > a + "-12-31")
    .sort((v, y) => String(v.datum).localeCompare(String(y.datum)));
  return (
    n.push({
      kop: `Vooruitblik op ${e + 1}`,
      tekst: k.length ? [] : ["De planning voor het volgende werkjaar wordt opgemaakt door het bestuur."],
      tabel: k.length
        ? {
            kols: ["Gepland", "Datum"],
            breed: [375, 120],
            rijen: k.map((v) => ({ c: [[v.titel, v.locatie].filter(Boolean).join(" – "), fmtDate(v.datum)] })),
          }
        : null,
    }),
    n.push({
      kop: "Goedkeuring",
      tekst: ["Dit jaarverslag werd voorgesteld aan de algemene vergadering van ____ / ____ / ________."],
      handtekening: ["Voorzitter", "Secretaris"],
    }),
    { titel: `Jaarverslag ${e}`, sub: jdVer(), secties: n }
  );
}
async function jdPdf(e, t, n) {
  const a = e === "rekening" ? jdRekening(t) : jdVerslag(t),
    r = `VBHA_${e === "rekening" ? "Jaarrekening" : "Jaarverslag"}_${t}.pdf`;
  n && (n.disabled = !0);
  try {
    const s = await api("/api/mail?f=jaardoc", { method: "POST", body: JSON.stringify({ doc: a, naam: r }) }),
      i = atob(s.pdf),
      l = new Uint8Array(i.length);
    for (let o = 0; o < i.length; o++) l[o] = i.charCodeAt(o);
    save(r, new Blob([l], { type: "application/pdf" }));
  } catch (s) {
    toast(s.message, !0);
  } finally {
    n && (n.disabled = !1);
  }
}
function jdXlsx(e, t) {
  const n = e === "rekening" ? jdRekening(t) : jdVerslag(t),
    a = XLSX.utils.book_new(),
    r = [[jdVer()], [n.titel], [n.sub], []];
  for (const i of n.secties) {
    r.push([i.kop]);
    for (const l of i.tekst || []) r.push([l]);
    if (i.tabel) {
      r.push(i.tabel.kols);
      for (const l of i.tabel.rijen) {
        const o = l.c || l;
        r.push(o.map((d, c) => (c === 0 && l.t === "sub" ? "   " + d : (d ?? ""))));
      }
    }
    (i.handtekening && r.push([], i.handtekening), r.push([]));
  }
  const s = XLSX.utils.aoa_to_sheet(r);
  s["!cols"] = [{ wch: 52 }, { wch: 16 }, { wch: 16 }, { wch: 16 }, { wch: 16 }];
  for (const i in s) i[0] !== "!" && typeof s[i].v == "number" && (s[i].z = "€ #,##0.00;[Red]-€ #,##0.00");
  (XLSX.utils.book_append_sheet(a, s, n.titel.slice(0, 31)),
    save(n.titel.replace(/\s+/g, "_") + ".xlsx", XLSX.write(a, { type: "array", bookType: "xlsx" })));
}
if (
  (ROUTES.some((e) => e[0] === "jaardocumenten") || ROUTES.push(["jaardocumenten", "Jaardocumenten"]),
  (ICON.jaardocumenten = '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/><path d="M10 17v-3M13 17v-5M16 17v-2"/>'),
  typeof FUNC < "u" && !FUNC.some((e) => e[0] === "jaardocumenten"))
) {
  const e = FUNC.findIndex((t) => t[0] === "documenten");
  (FUNC.splice(e + 1, 0, ["jaardocumenten", "Jaardocumenten", ["jaardocumenten"], "Vereniging"]),
    (FUNC_VAN.jaardocumenten = "jaardocumenten"));
}
{
  const e = recht;
  recht = function (t) {
    return t === "jaardocumenten" && ROL !== "admin"
      ? (RECHTEN && ROL === ROL_ECHT ? RECHTEN.jaardocumenten : null) || (ROL === "boekhouder" ? "bewerken" : "geen")
      : e.apply(this, arguments);
  };
}
VIEWS.jaardocumenten = () => ({
  title: "Jaardocumenten",
  body() {
    return recht("jaardocumenten") === "geen"
      ? '<div class="panel"><div class="empty">Enkel voor de administrator en de boekhouder.</div></div>'
      : jdPanel();
  },
});
const JD = { jaar: null };
function jdPanel() {
  const e = [...S.jaren.keys()]
      .map(Number)
      .filter(Boolean)
      .sort((c, u) => u - c),
    t = JD.jaar || Number(JAAR),
    n = jdCijfers(t),
    a = jdOpen(t),
    r = t >= Number(new Date().getFullYear()),
    s = (c) => eur(c),
    i = (c, u, g, m) =>
      `<div class="tile"${g ? ` data-tu="${esc(g)}"` : ""}><span class="lbl">${c}</span><span class="val${m ? " " + m : ""}">${u}</span></div>`,
    l = Object.entries(n.cat)
      .map(([c, u]) => ({ c, in: JD_GELD(u.in), uit: JD_GELD(u.uit), s: JD_GELD(u.in - u.uit) }))
      .sort((c, u) => Math.abs(u.s) - Math.abs(c.s)),
    o = n.cat["Niet ingedeeld"],
    d = (c, u, g) =>
      `<div class="jd-d"><div class="jd-dt"><span class="jd-ic">${ic("jaardocumenten")}</span><div><b>${u}</b><small>${g}</small></div></div><div class="jd-db"><button type="button" class="btn sm" data-jd="pdf" data-s="${c}">${ic("download")}PDF</button><button type="button" class="btn sm" data-jd="xlsx" data-s="${c}">${ic("download")}Excel</button></div></div>`;
  return `<div class="jd-top"><label for="jdJ">Boekjaar</label><select class="sel" id="jdJ" style="width:auto">${e.map((c) => `<option${c === t ? " selected" : ""}>${c}</option>`).join("")}</select>${r ? '<span class="pill info">lopend boekjaar</span>' : '<span class="pill ok">afgesloten</span>'}${o ? `<span class="pill warn">${s(o.in + o.uit)} nog niet ingedeeld</span>` : ""}</div>
   <div class="tiles jd-tiles">${i("Inkomsten", s(n.tin), "Alle ontvangsten van " + t + ".")}${i("Uitgaven", s(n.tuit), "Alle uitgaven van " + t + ".")}${i("Resultaat", s(n.res), "Inkomsten min uitgaven van " + t + ".", n.res < 0 ? "neg" : "pos")}${i(r ? "Saldo nu" : "Saldo 31/12", s(JD_GELD(n.eindRek + n.eindKas)), `Rekening ${s(n.eindRek)} + kas ${s(n.eindKas)}. Begin van het jaar: ${s(JD_GELD(n.beginRek + n.beginKas))}.`)}</div>
   <div class="panel"><div class="panel-h"><h2>Documenten ${t}</h2></div><div class="panel-b jd-ds">${d("rekening", "Jaarrekening", "Resultatenrekening, balans en openstaande facturen")}${d("verslag", "Jaarverslag", "Werking, activiteiten en kerncijfers van het jaar")}</div></div>
   <div class="jd-2"><div class="panel"><div class="panel-h"><h2>Resultaat per rubriek</h2></div><div class="tw"><table class="tbl"><thead><tr><th>Rubriek</th><th class="num jd-x">Inkomsten</th><th class="num jd-x">Uitgaven</th><th class="num">Saldo</th></tr></thead><tbody>
     ${l.map((c) => `<tr><td>${esc(c.c)}<small class="jd-sub">${[c.in ? "+ " + s(c.in) : "", c.uit ? "− " + s(c.uit) : ""].filter(Boolean).join(" · ")}</small></td><td class="num jd-x">${c.in ? s(c.in) : ""}</td><td class="num jd-x">${c.uit ? s(c.uit) : ""}</td><td class="num"><b class="${c.s < 0 ? "jd-neg" : ""}">${s(c.s)}</b></td></tr>`).join("") || '<tr><td colspan="4" class="empty">Nog geen transacties.</td></tr>'}
     </tbody><tfoot><tr><td><b>Totaal</b><small class="jd-sub">+ ${s(n.tin)} · − ${s(n.tuit)}</small></td><td class="num jd-x"><b>${s(n.tin)}</b></td><td class="num jd-x"><b>${s(n.tuit)}</b></td><td class="num"><b class="${n.res < 0 ? "jd-neg" : ""}">${s(n.res)}</b></td></tr></tfoot></table></div></div>
    <div class="panel"><div class="panel-h"><h2>Openstaand op 31/12</h2></div><div class="panel-b stack" style="gap:12px">
     <div><div class="jd-ok"><span>Te ontvangen</span><b>${s(a.vord)}</b></div>${a.V.map(([c, u]) => `<div class="jd-li"><span class="trunc">${esc(c)}</span><span>${s(u)}</span></div>`).join("")}</div>
     <div><div class="jd-ok"><span>Te betalen</span><b>${s(a.schuld)}</b></div>${a.Sc.map(([c, u]) => `<div class="jd-li"><span class="trunc">${esc(c)}</span><span>${s(u)}</span></div>`).join("")}</div></div></div></div>`;
}
(document.addEventListener("change", (e) => {
  e.target.id === "jdJ" && route() === "jaardocumenten" && ((JD.jaar = Number(e.target.value)), renderBody());
}),
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-jd]");
    if (!t) return;
    const n = Number(($("#jdJ") || {}).value) || Number(JAAR);
    t.dataset.jd === "pdf" ? jdPdf(t.dataset.s, n, t) : jdXlsx(t.dataset.s, n);
  }));
{
  const e = document.createElement("style");
  ((e.textContent = `.jd-r{display:flex;align-items:center;gap:8px}
.jd-top{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:0 0 16px}.jd-top label{font-weight:600}
.jd-tiles{grid-template-columns:repeat(auto-fit,minmax(170px,1fr));margin-bottom:16px}.jd-tiles .val.neg,.jd-neg{color:var(--accent)}.jd-tiles .val.pos{color:var(--good)}
.jd-ds{display:grid;grid-template-columns:1fr 1fr;gap:12px}.jd-d{display:flex;flex-direction:column;gap:12px;justify-content:space-between;border:1px solid var(--line);border-radius:10px;padding:14px}
.jd-dt{display:flex;gap:12px;align-items:flex-start}.jd-dt b{display:block;font-size:15px}.jd-dt small{color:var(--muted);font-size:13px}.jd-ic{width:38px;height:38px;border-radius:9px;background:var(--sunken,#f1f1f1);display:grid;place-items:center;flex:none}.jd-ic svg{width:20px;height:20px;stroke:currentColor;fill:none;stroke-width:1.7}
.jd-db{display:flex;gap:8px}.jd-2{display:grid;grid-template-columns:1.4fr 1fr;gap:16px;align-items:start;margin-top:16px}.jd-2>.panel{margin:0}
.jd-ok{display:flex;justify-content:space-between;font-size:14px;padding-bottom:6px;border-bottom:1px solid var(--line);margin-bottom:4px}.jd-ok span{color:var(--muted)}.jd-li{display:flex;justify-content:space-between;gap:10px;font-size:13.5px;padding:3px 0}
@media(max-width:860px){.jd-ds,.jd-2{grid-template-columns:1fr}}
.jd-sub{display:none}@media(max-width:640px){.jd-x{display:none}.jd-sub{display:block;color:var(--muted);font-size:12.5px;margin-top:2px;font-weight:400}}`),
    document.head.appendChild(e));
}
function osLijsten() {
  const e = ctx(),
    t = (s) => Math.round((Number(s) || 0) * 100) / 100,
    n = [],
    a = [],
    r = new Set();
  try {
    for (const s of S.facturen.values()) {
      if (!s.nr || s.type === "credit" || fcStatus(s) === "gecrediteerd") continue;
      const l = fcTot(s).totaal,
        o = [...S.boekingen.values()].filter((c) => fcHoort(c, s)).reduce((c, u) => c + num(u.bedrag), 0),
        d = t(l - o);
      d > 0.004 &&
        (n.push({ g: "Facturen", n: (s.klant && s.klant.naam) || "Factuur " + s.nr, s: "factuur " + s.nr, b: d, h: "#facturen" }),
        s.klant && s.klant.sponsorId && r.add(s.klant.sponsorId));
    }
  } catch {}
  try {
    for (const s of S.sponsors.values()) {
      if (spStop(s) || (s.naturaJaren || []).includes(JAAR) || r.has(s.id)) continue;
      const i = t(num(s.bedrag) - sponsorOntvangen(s, e));
      i > 0.004 && n.push({ g: "Sponsoring", n: spNaam(s) || "Sponsor", s: "sponsoring " + JAAR, b: i, h: "#sponsors" });
    }
  } catch {}
  try {
    for (const s of bkRows()) {
      if (s.p.ok) continue;
      const i = t(s.due - Math.min(s.p.bedrag || 0, s.due));
      i > 0.004 && n.push({ g: "Banket", n: s.r.naam || "Inschrijving", s: "banket " + JAAR, b: i, h: "#banket" });
    }
  } catch {}
  try {
    if (typeof inkDocs == "function")
      for (const s of inkDocs()) {
        if (typeof inkBetaald == "function" && inkBetaald(s)) continue;
        const i = inkTot(s) || num(s.inkomend && s.inkomend.bedragPdf);
        if (!i) continue;
        const l = t(i - inkBoekVan(s.id).reduce((o, d) => o + num(d.bedrag), 0));
        l > 0.004 &&
          a.push({ g: "Inkomende facturen", n: inkVan(s) || s.naam || "Factuur", s: fmtDate(inkDatum(s)), b: l, h: "#inkomend" });
      }
  } catch {}
  return { IN: n, UIT: a };
}
function osKolom(e, t, n) {
  const a = t.reduce((s, i) => s + i.b, 0),
    r = [...new Set(t.map((s) => s.g))];
  return `<div class="os-k"><div class="os-h"><span>${e}</span><b class="${a > 0.004 ? n : ""}">${eur(a)}</b></div>${
    t.length
      ? r
          .map((s) => {
            const i = t.filter((o) => o.g === s).sort((o, d) => d.b - o.b),
              l = i.reduce((o, d) => o + d.b, 0);
            return `<div class="os-g"><a class="os-gh" href="${i[0].h}"><span>${esc(s)}<span class="os-n">${i.length}</span></span><b>${eur(l)}</b></a>${i
              .slice(0, 4)
              .map(
                (o) =>
                  `<a class="os-r" href="${o.h}"><span class="os-nm"><b>${esc(o.n)}</b><small>${esc(o.s)}</small></span><span class="num">${eur(o.b)}</span></a>`,
              )
              .join("")}${i.length > 4 ? `<a class="os-m" href="${i[0].h}">Toon alle ${i.length} ›</a>` : ""}</div>`;
          })
          .join("")
      : '<div class="os-leeg">Niets openstaand.</div>'
  }</div>`;
}
{
  const e = VIEWS.boekhouding;
  if (e) {
    const t = function () {
      const n = e.apply(this, arguments),
        a = n.body;
      return (
        (n.body = function () {
          const r = String(a.apply(this, arguments)),
            { IN: s, UIT: i } = osLijsten();
          if (!s.length && !i.length) return r;
          const l = `<div class="os-w"><div class="panel os">${osKolom("Nog te ontvangen", s, "in")}</div><div class="panel os">${osKolom("Nog te betalen", i, "out")}</div></div>`;
          return r + l;
        }),
        n
      );
    };
    (Object.assign(t, e), (VIEWS.boekhouding = t));
  }
}
{
  const e = document.createElement("style");
  ((e.textContent = `.os-w{display:grid;grid-template-columns:1fr 1fr;gap:16px;align-items:start;margin-top:var(--space-5,20px)}@media(max-width:760px){.os-w{grid-template-columns:1fr}}
.os-w>.panel.os{margin:0;padding:0;overflow:hidden}
.os-h{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:14px 18px;border-bottom:1px solid var(--border-subtle,var(--line))}
.os-h>span{font-weight:600;font-size:14.5px}.os-h b{font-size:20px;font-weight:650;font-variant-numeric:tabular-nums}.os-h b.in{color:var(--good)}.os-h b.out{color:var(--bad)}
.os-g+.os-g{border-top:1px solid var(--border-subtle,var(--line))}
.os-gh{display:flex;justify-content:space-between;align-items:center;padding:10px 18px;background:var(--bg-subtle);font-size:12.5px;font-weight:600;color:var(--text-secondary);text-transform:uppercase;letter-spacing:.03em;text-decoration:none}
.os-gh b{color:var(--text-primary);font-size:13.5px;letter-spacing:0;font-variant-numeric:tabular-nums}
.os-n{display:inline-block;margin-left:8px;padding:0 7px;border-radius:99px;background:var(--bg-surface,#fff);box-shadow:inset 0 0 0 1px var(--border-subtle,var(--line));font-size:11.5px;line-height:18px;letter-spacing:0;color:var(--text-secondary)}
.os-r{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:9px 18px;font-size:13.5px;color:var(--text-primary);text-decoration:none;border-top:1px solid var(--border-subtle,var(--line));min-width:0}
.os-gh+.os-r{border-top:0}.os-r:hover{background:var(--bg-subtle)}
.os-nm{display:flex;align-items:baseline;gap:8px;min-width:0;overflow:hidden}.os-nm b{flex:0 1 auto;min-width:0;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.os-nm small{flex:0 100 auto;min-width:0;color:var(--text-secondary);font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.os-r .num{white-space:nowrap;font-variant-numeric:tabular-nums}
.os-m{display:block;padding:9px 18px;font-size:13px;font-weight:500;color:var(--text-secondary);text-decoration:none;border-top:1px solid var(--border-subtle,var(--line))}.os-m:hover{color:var(--text-primary);background:var(--bg-subtle)}
.os-leeg{font-size:13.5px;color:var(--text-secondary);padding:16px 18px}`),
    document.head.appendChild(e));
}
Object.assign(LOG_TYPE, {
  rondemeldingen: "Kalenderronde",
  kalenderaanvragen: "Kalender aan huis",
  familiedag: "Familiedag",
  pontoise: "Pontoise",
  pontoise_bezoek: "Bezoek Pontoise",
  sponsors: "Sponsor",
  tickets: "Fuif",
  shop_orders: "Webshop",
  terugbetalingen: "Terugbetaling",
  regels: "Regel",
  templates: "Sjabloon",
  social_posts: "Sociale media",
});
{
  const e = logOnderwerp;
  logOnderwerp = function (t) {
    const n = t.nieuw || t.oud || {},
      a = t.nieuw || {},
      r = t.oud || {};
    if (t.tabel === "rondemeldingen") {
      const s = (n.straten || []).length,
        i = (n.straten || [])
          .slice(0, 3)
          .map((c) => {
            try {
              return rmNaam(c);
            } catch {
              return c;
            }
          })
          .join(", "),
        l =
          t.actie === "gewijzigd" && a.stand !== r.stand
            ? a.stand === "goedgekeurd"
              ? "goedgekeurd"
              : a.stand === "geweigerd"
                ? "geweigerd"
                : a.stand
            : "gemeld als " + (n.soort === "done" ? "bedeeld" : "gereserveerd"),
        o = n.dozen,
        d = o
          ? (o.over === !0
              ? ` · nog ${kalFmt(o.rest)} ${o.rest > 1 ? "dozen" : "doos"} over`
              : o.over === !1
                ? o.af === "alle"
                  ? " · alle dozen bedeeld"
                  : ` · ${kalFmt(o.af)} bedeeld`
                : "") + (o.nodig ? " · nog dozen nodig" : "")
          : "";
      return (
        esc((n.toon || n.naam || "") + ": " + s + " " + (s === 1 ? "straat" : "straten") + " " + l) +
        ` <span class="muted">· ${esc(i)}${s > 3 ? " …" : ""}${esc(d)}</span>`
      );
    }
    return t.tabel === "sponsors"
      ? esc((typeof spNaam == "function" ? spNaam(n) : "") || n.naam || t.doc_id)
      : t.tabel === "kalenderaanvragen"
        ? esc([n.naam, n.adres].filter(Boolean).join(" · ") || t.doc_id)
        : ["familiedag", "pontoise", "tickets", "shop_orders", "terugbetalingen"].includes(t.tabel)
          ? esc(n.naam || [n.voornaam, n.naam].filter(Boolean).join(" ") || n.lid || t.doc_id)
          : ["regels", "templates"].includes(t.tabel)
            ? esc(n.naam || n.titel || t.doc_id)
            : t.tabel === "social_posts"
              ? esc(String(n.tekst || t.doc_id).slice(0, 60))
              : e.apply(this, arguments);
  };
}
(function () {
  const e = document.createElement("style");
  ((e.textContent =
    ".mp-panel .li.mp-weg{display:none!important}.grid.g2.eq .panel-b:has(>.list){padding-top:4px;padding-bottom:4px}.grid.g2.eq .panel-b>.list>.li.mp-laatst,.grid.g2.eq .panel-b>.list>.li:last-child{border-bottom:0}"),
    document.head.appendChild(e));
  function t() {
    const s = document.querySelector(".mp-panel");
    if (!s) return;
    const i = [...s.querySelectorAll(".list>.li")];
    if ((i.forEach((c) => c.classList.remove("mp-weg", "mp-laatst")), !matchMedia("(min-width:761px)").matches)) return;
    const l = s.parentElement && s.parentElement.querySelector(".stackcol");
    if (!l) return;
    s.style.display = "none";
    const o = l.getBoundingClientRect().height;
    ((s.style.display = ""), (s.style.alignSelf = "start"));
    let d = i.length;
    for (; d > 5 && s.getBoundingClientRect().height > o + 1; ) i[--d].classList.add("mp-weg");
    (i.forEach((c, u) => c.classList.toggle("mp-laatst", u === d - 1)), (s.style.alignSelf = ""));
  }
  let n = 0;
  const a = () => {
      (cancelAnimationFrame(n), (n = requestAnimationFrame(t)));
    },
    r = () => {
      const s = document.getElementById("main");
      if (!s) return setTimeout(r, 300);
      (new MutationObserver(a).observe(s, { childList: !0, subtree: !0 }), a());
    };
  (r(), addEventListener("resize", a));
})();
const kalSz = () => {
    const e = (S.config.get("algemeen") || {}).kalSeizoen || {},
      t = (n) => /^\d{2}-\d{2}$/.test(String(n || ""));
    return { van: t(e.van) ? e.van : "11-01", tot: t(e.tot) ? e.tot : "05-01" };
  },
  vwDM = (e) => {
    const [t, n] = e.split("-");
    return n + "/" + t;
  },
  vwMD = (e) => {
    const t = String(e || "")
      .trim()
      .match(/^(\d{1,2})\/(\d{1,2})$/);
    if (!t) return null;
    const n = +t[1],
      a = +t[2];
    return n >= 1 && n <= 31 && a >= 1 && a <= 12 ? String(a).padStart(2, "0") + "-" + String(n).padStart(2, "0") : null;
  };
(viewHook("herinneringen", {
  na() {
    if (ROL_ECHT !== "admin") return "";
    const e = S.config.get("algemeen") || {},
      t = S.config.get("betaalWacht") || {},
      n = kalSz();
    return `<form class="panel" id="vwForm"><div class="panel-h"><h2>Goudmelding</h2></div><div class="panel-b"><div class="form">
    ${((r, s, i, l = "") => `<div class="fld"><label for="${r}">${s}</label><input class="inp" id="${r}" value="${esc(String(i))}"${l}></div>`)("vwGoud", "Hoeveel dagen de goudmelding op het dashboard blijft staan", Number((e.goudMail || {}).dagen) || 3, ' type="number" min="1" max="30"')}
   </div><div style="margin-top:12px"><button class="btn primary" type="submit">Bewaren</button></div></div></form>`;
  },
}),
  document.addEventListener("submit", async (e) => {
    if (e.target.id !== "vwForm") return;
    e.preventDefault();
    const n = Math.round(Number(((a) => ($("#" + a) || {}).value)("vwGoud")));
    if (!(n >= 1 && n <= 30)) return toast("Goudmelding: tussen 1 en 30 dagen.", !0);
    try {
      const a = S.config.get("algemeen") || {};
      (await write("config", "algemeen", { goudMail: { ...(a.goudMail || {}), dagen: n } }, { merge: !0 }),
        typeof KF < "u" && (KF.jaar = null),
        toast("Bewaard."));
    } catch (a) {
      toast(a.message, !0);
    }
  }));
const DM_SOORTEN = [
    ["inschrijvingen", "Nieuwe inschrijvingen", /nieuwe inschrijving/i],
    ["leden", "Nieuwe leden en lidgeld", /nieuw lid|nieuwe leden|lidgeld ontvangen/i],
    ["verwerken", "Transacties te verwerken", /transacties? te verwerken/i],
    ["tebetalen", "Te verwerken betalingen", /^te verwerken betalingen/i],
    [
      "facturen",
      "Facturen: betaald, inkomend, klaar om te betalen",
      /factuur werd betaald|facturen werden betaald|inkomende factu|betaling van een factuur|betalingen van facturen/i,
    ],
    ["onkosten", "Onkostennota's en terugbetalingen", /onkostennota|rekeningnummer/i],
    ["bank", "Bank: koppeling en saldo", /koppeling met de bank|saldo van de rekening/i],
    ["herinneringen", "Betalingsherinneringen verstuurd", /betalingsherinnering/i],
    ["sponsors", "Sponsorinschrijvingen", /sponsorinschrijving/i],
    ["kalender", "Kalender aan huis", /kalender aan huis/i],
    ["ronde", "Kalenderronde: te controleren", /kalenderronde/i],
    ["kinderfeest", "Kinderfeest: cadeaus", /kinderfeest: cadeaus/i],
    ["shiften", "Shiften: helpers", /helpers? sta/i],
    ["goud", "Goudstatus behaald", /goudstatus/i],
  ],
  DM_KEY = () => "vbha_dmverb_" + ((typeof ME_NAME < "u" && ME_NAME) || "x");
function dmVerbLokaal() {
  try {
    return localStorage.getItem(DM_KEY());
  } catch {
    return null;
  }
}
function dmVerb() {
  try {
    const e = JSON.parse(dmVerbLokaal() || "[]");
    return Array.isArray(e) ? e : [];
  } catch {
    return [];
  }
}
function dmZetVerb(e, t) {
  try {
    localStorage.setItem(DM_KEY(), JSON.stringify(e));
  } catch {}
  (!t && window.dmSync && window.dmSync(), dmVerberg());
}
const dmSoortVan = (e) => {
  e = String(e || "")
    .replace(/\s+/g, " ")
    .trim();
  const t = DM_SOORTEN.find((n) => n[2].test(e));
  return t ? t[0] : null;
};
function dmVerberg() {
  if (route() !== "dashboard") return;
  const e = new Set(dmVerb());
  e.size &&
    (document.querySelectorAll("#body .nmeld").forEach((t) => {
      const n = t.querySelector(".nm-body > b");
      e.has(dmSoortVan(n && (n.dataset.t0 || n.textContent))) && t.remove();
    }),
    document.querySelectorAll("#body .panel.tbd").forEach((t) => {
      e.has("tebetalen") && t.remove();
    }));
}
{
  const e = document.getElementById("body");
  e && new MutationObserver(dmVerberg).observe(e, { childList: !0 });
}
(viewHook("herinneringen", {
  na() {
    const e = new Set(dmVerb());
    return `<div class="panel"><div class="panel-h"><h2>Meldingen op het dashboard</h2></div><div class="panel-b"><div class="hr-soorten mp-sl">${DM_SOORTEN.map(([t, n]) => `<label><input type="checkbox" name="dmS" value="${t}"${e.has(t) ? "" : " checked"}>${esc(n)}</label>`).join("")}</div>
   <div class="bar" style="margin-top:10px"><button class="btn primary" type="button" data-dm="bewaar">Bewaren</button></div></div></div>`;
  },
}),
  document.addEventListener("click", (e) => {
    e.target.closest('[data-dm="bewaar"]') &&
      (dmZetVerb(
        $$('input[name="dmS"]')
          .filter((n) => !n.checked)
          .map((n) => n.value),
      ),
      toast("Bewaard. Dit geldt voor jou op al je toestellen."));
  }));
const BW = { gezien: new Set(), n: 0, data: null, op: 0, bezig: !1, backups: null },
  BW_NEGEER = /ResizeObserver loop|^Script error\.?$|Load failed|Failed to fetch|NetworkError|AbortError|cancelled|geannuleerd/i;
function bwMeld(e, t) {
  try {
    if (
      typeof SB > "u" ||
      !SB ||
      typeof ME > "u" ||
      !ME ||
      !ME.id ||
      ((e = String(e || "").slice(0, 500)), !e || BW_NEGEER.test(e) || BW.gezien.has(e) || BW.n >= 15)
    )
      return;
    (BW.gezien.add(e), BW.n++);
    const n = "v=" + (window.APP_VERSIE || "");
    SB.from("app_fouten")
      .insert({
        user_id: ME.id,
        rol: typeof ROL < "u" ? ROL : null,
        route: (() => {
          try {
            return route();
          } catch {
            return location.hash;
          }
        })(),
        bericht: e,
        stack: String(t || "").slice(0, 2e3),
        versie: (n.split("v=")[1] || "").slice(0, 20),
        toestel: navigator.userAgent.slice(0, 200),
      })
      .then(
        () => {},
        () => {},
      );
  } catch {}
}
(addEventListener("error", (e) => bwMeld(e.message || (e.error && e.error.message), e.error && e.error.stack)),
  addEventListener("unhandledrejection", (e) => {
    const t = e.reason;
    bwMeld((t && t.message) || String(t || ""), t && t.stack);
  }));
async function bwLaad() {
  if (!(BW.bezig || ROL_ECHT !== "admin" || Date.now() - BW.op < 5 * 6e4)) {
    BW.bezig = !0;
    try {
      const { data: e, error: t } = await SB.rpc("bewaking_overzicht");
      t || ((BW.data = e), (BW.op = Date.now()), route() === "dashboard" && renderBody());
    } catch {
    } finally {
      BW.bezig = !1;
    }
  }
}
const BW_TAAK = {
  "bank-sync": "Banksynchronisatie",
  bevestigingen: "Bevestigingsmails",
  herinnering: "Herinneringen",
  mailwachtrij: "Mailwachtrij",
  social: "Sociale media",
  opkuis: "Opkuis",
  backup: "Back-up",
};
function bwMelding() {
  if (typeof ROL_ECHT > "u" || ROL_ECHT !== "admin") return "";
  setTimeout(bwLaad, 0);
  const e = BW.data;
  if (!e) return "";
  const t = e.fouten || [],
    n = e.cron || [],
    a = !e.backup || Date.now() - Date.parse(e.backup) > 9 * 864e5,
    r = [];
  for (const i of n)
    r.push(
      `<div class="nm-i"><b>${esc(BW_TAAK[i.job] || i.job)} faalde</b> <span class="muted small">${i.laatst ? fmtDate(String(i.laatst).slice(0, 10)) + " · " : ""}${esc(String(i.fout || "").slice(0, 120))}</span></div>`,
    );
  a &&
    r.push(
      `<div class="nm-i"><b>${e.backup ? "Geen back-up meer sinds " + fmtDate(String(e.backup).slice(0, 10)) : "Nog geen automatische back-up"}</b></div>`,
    );
  for (const i of t.slice(0, 6))
    r.push(
      `<div class="nm-i"><b>${esc(String(i.bericht).slice(0, 140))}</b> <span class="muted small">${esc(i.route || "")} · ${i.aantal}× · ${i.wie} ${i.wie === 1 ? "gebruiker" : "gebruikers"} · ${fmtDate(String(i.laatst).slice(0, 10))}</span></div>`,
    );
  if (!r.length) return "";
  const s = [
    n.length ? n.length + (n.length === 1 ? " geplande taak faalde" : " geplande taken faalden") : "",
    t.length ? t.length + (t.length === 1 ? " fout in de app" : " fouten in de app") : "",
    a ? "back-up" : "",
  ]
    .filter(Boolean)
    .join(" · ");
  return `<div class="nmeld dm-v bw-m" role="status"><span class="nm-ic">${ic("alarm")}</span><div class="nm-body"><b>Bewaking: ${esc(s)}</b><div class="nm-l bw-l">${r.join("")}</div></div></div>`;
}
(viewHook("dashboard", { voor: () => bwMelding() }),
  typeof DM_SOORTEN < "u" && DM_SOORTEN.push(["bewaking", "Bewaking: fouten, geplande taken, back-up", /^bewaking:/i]));
async function bwBackups() {
  try {
    const t = await api("/api/mail?f=backup", { method: "POST", body: JSON.stringify({ actie: "lijst" }) });
    BW.backups = t.backups || [];
  } catch (t) {
    BW.backups = { fout: t.message };
  }
  const e = $("#bwLijst");
  e && (e.innerHTML = bwLijstHtml());
}
const bwKB = (e) =>
  e > 1048576 ? (e / 1048576).toLocaleString("nl-BE", { maximumFractionDigits: 1 }) + " MB" : Math.round((e || 0) / 1024) + " kB";
function bwLijstHtml() {
  const e = BW.backups;
  return e
    ? e.fout
      ? `<div class="muted small">${esc(e.fout)}</div>`
      : e.length
        ? e
            .map(
              (t) =>
                `<div class="bw-r"><span>${fmtDate(String(t.op || "").slice(0, 10))} <span class="muted small">${String(t.op || "").slice(11, 16)} · ${bwKB(t.grootte)}</span></span><button type="button" class="btn sm" data-bw="dl" data-n="${esc(t.naam)}">${ic("download")}Downloaden</button></div>`,
            )
            .join("")
        : '<div class="muted small">Nog geen back-ups.</div>'
    : '<span class="laad k" role="status" aria-label="Laden"><span class="lader-c"></span></span>';
}
(viewHook("gegevens", {
  na() {
    return ROL_ECHT !== "admin"
      ? ""
      : (BW.backups || setTimeout(bwBackups, 0),
        `<div class="panel"><div class="panel-h"><h2>Back-ups</h2><button type="button" class="btn sm" data-bw="maak">Nu back-up maken</button></div><div class="panel-b"><div id="bwLijst" class="bw-l2">${bwLijstHtml()}</div></div></div>`);
  },
}),
  document.addEventListener("click", async (e) => {
    const t = e.target.closest("[data-bw]");
    if (t) {
      t.disabled = !0;
      try {
        if (t.dataset.bw === "maak") {
          const n = await api("/api/mail?f=backup", { method: "POST", body: JSON.stringify({ actie: "maak" }) });
          (toast(`Back-up gemaakt: ${n.rijen.toLocaleString("nl-BE")} rijen uit ${n.tabellen} tabellen.`),
            (BW.backups = null),
            (BW.op = 0),
            bwBackups());
        } else {
          const n = await api("/api/mail?f=backup", { method: "POST", body: JSON.stringify({ actie: "link", naam: t.dataset.n }) }),
            a = document.createElement("a");
          ((a.href = n.url), (a.download = t.dataset.n), document.body.appendChild(a), a.click(), a.remove());
        }
      } catch (n) {
        toast(n.message, !0);
      } finally {
        t.disabled = !1;
      }
    }
  }));
{
  const e = document.createElement("style");
  ((e.textContent =
    ".bw-r{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:6px 0;border-top:1px solid var(--line)}.bw-r:first-child{border-top:0}.bw-l .nm-i{display:block;padding:3px 0}"),
    document.head.appendChild(e));
}
const LIBS_KLAAR = new Promise((e) => {
  const t = window.LIBS_LAAT || [];
  if (!t.length) return e();
  const n = () => {
      let s = t.length;
      for (const i of t) {
        const l = document.createElement("script");
        ((l.src = i),
          (l.async = !1),
          (l.onload = l.onerror =
            () => {
              --s === 0 && e();
            }),
          document.head.appendChild(l));
      }
    },
    a = Date.now(),
    r = () => {
      if (document.getElementById("lader") && Date.now() - a < 15e3) return setTimeout(r, 250);
      (window.requestIdleCallback || ((s) => setTimeout(s, 1)))(n, { timeout: 2500 });
    };
  document.readyState === "complete" ? r() : addEventListener("load", r);
});
let LIBS_OK = !(window.LIBS_LAAT || []).length;
LIBS_KLAAR.then(() => {
  LIBS_OK = !0;
});
const LIBS_NODIG = /excel|xlsx|export|import|zip|download|csv|back-?up|jaarrekening|jaarverslag|afdruk|pdf|bestand/i;
(document.addEventListener(
  "click",
  (e) => {
    if (LIBS_OK) return;
    const t = e.target.closest && e.target.closest("button,[data-act],label,a[download]");
    if (!t || t.closest("#sheet,.tabbar,nav")) return;
    const n = [
      t.dataset && t.dataset.act,
      t.id,
      t.getAttribute("download") != null ? "download" : "",
      t.getAttribute("title"),
      t.getAttribute("for"),
      String(t.textContent || "").slice(0, 60),
      t.querySelector && t.querySelector('input[type="file"]') ? "bestand" : "",
    ].join(" ");
    LIBS_NODIG.test(n) && (e.preventDefault(), e.stopImmediatePropagation(), LIBS_KLAAR.then(() => t.click()));
  },
  !0,
),
  document.addEventListener(
    "change",
    (e) => {
      if (LIBS_OK || !(e.target && e.target.type === "file")) return;
      e.stopImmediatePropagation();
      const t = e.target;
      LIBS_KLAAR.then(() => t.dispatchEvent(new Event("change", { bubbles: !0 })));
    },
    !0,
  ));
{
  const e = (r) => NAV.find((s) => !Array.isArray(s) && s.id === r),
    t = (r) => {
      let s = null;
      for (const i of NAV)
        if (!Array.isArray(i)) {
          const l = i.items.findIndex((o) => o[0] === r);
          l >= 0 && (s = i.items.splice(l, 1)[0]);
        }
      return s;
    },
    n = e("administratie"),
    a = e("communicatie");
  if (a && !e("vereniging")) {
    const r = { id: "vereniging", label: "Vereniging", items: [] };
    for (const s of ["agenda", "sponsors", "documenten"]) {
      const i = t(s);
      i && r.items.push(i);
    }
    a.label = "Media";
    {
      const s = a.items.find((i) => i[0] === "mails");
      if ((s && (s[1] = "Mail en sms"), !a.items.some((i) => i[0] === "social"))) {
        const i = a.items.indexOf(s);
        a.items.splice(i + 1, 0, ["social", "Sociale media"]);
      }
    }
    NAV.splice(NAV.indexOf(a), 0, r);
  }
  {
    const r = e("boekhouding"),
      s = e("vereniging"),
      i = t("kassa");
    i && (r || n).items.push(i);
    const l = t("shiften");
    (l && (s || n).items.push(l), s && s.items.push(["jaardocumenten", "Jaardocumenten"]));
    const o = NAV.findIndex((c) => Array.isArray(c) && c[0] === "webshop");
    if ((o >= 0 ? NAV.splice(o, 1)[0] : t("webshop")) && a) {
      const c = a.items.findIndex((u) => u[0] === "website");
      a.items.splice(c >= 0 ? c + 1 : a.items.length, 0, ["webshop", "Webshop"]);
    }
  }
  ICON.vereniging = ICON.vereniging || ICON.agenda || ICON.communicatie;
}
((KORT.communicatie = "Media"),
  ICON.social ||
    (ICON.social =
      '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/>'));
{
  const e = document.createElement("style");
  ((e.textContent = `@media (max-width:760px){.tabbar{padding:4px 4px max(6px,calc(env(safe-area-inset-bottom,0px) - 14px))!important;gap:2px}
.tabbar a,.tabbar button{flex:1 1 0;padding:6px 0 4px;gap:4px;font-size:10px!important;letter-spacing:-.02em}.tabbar svg{width:21px;height:21px}}`),
    document.head.appendChild(e));
}
const KRD = { tussen: new Map(), pts: null };
function krdPunten() {
  if (KRD.pts) return KRD.pts;
  const e = new Map();
  for (const t of KR_STREETS)
    for (const n of t.g)
      for (const a of n) {
        const r = Math.round(a[0] * 500) + "|" + Math.round(a[1] * 500);
        let s = e.get(r);
        (s || e.set(r, (s = [])), s.push([a[0], a[1], t.id]));
      }
  return (KRD.pts = e);
}
function krdBuur(e, t) {
  const n = krdPunten(),
    a = Math.round(e[0] * 500),
    r = Math.round(e[1] * 500),
    s = Math.cos((e[0] * Math.PI) / 180);
  let i = null,
    l = 35;
  for (let o = -1; o <= 1; o++)
    for (let d = -1; d <= 1; d++)
      for (const c of n.get(a + o + "|" + (r + d)) || []) {
        if (c[2] === t) continue;
        const u = (c[0] - e[0]) * 111320,
          g = (c[1] - e[1]) * 111320 * s,
          m = Math.hypot(g, u);
        m < l && ((l = m), (i = c[2]));
      }
  return i && KR.byId.get(i) ? KR.byId.get(i).n : null;
}
function krdTussen(e) {
  if (KRD.tussen.has(e.id)) return KRD.tussen.get(e.id);
  const t = [...new Set((e.k || []).map((a) => krdBuur(a, e.sid || KR.deel)).filter(Boolean))],
    n = t.length >= 2 ? "tussen " + t[0] + " en " + t[1] : t.length === 1 ? "vanaf " + t[0] : "";
  return (KRD.tussen.set(e.id, n), n);
}
function krdStat(e) {
  const t = krAll()[e.sid],
    n = t || krDelen()[e.id];
  return n ? (n.status === "reserved" ? "r" : "d") : "t";
}
{
  const e = krCard;
  krCard = function () {
    const t = e.apply(this, arguments);
    try {
      krdKaart();
    } catch (n) {
      console.error(n);
    }
    return t;
  };
}
function krdKaart() {
  const e = KR.host && KR.host.querySelector("#krCard");
  if (!e) return;
  let t = e.querySelector("#krDl");
  t || ((t = document.createElement("div")), (t.id = "krDl"), (t.className = "krd"), e.insertBefore(t, e.querySelector(".kr-seg")));
  const n = e.querySelector("#krDeel");
  if (e.hidden || KR.ss.size > 1) {
    t.hidden = !0;
    return;
  }
  const a = KR.deel || KR.sel,
    r = a ? KR_DELEN.get(a) || [] : [];
  if (r.length < 2) {
    t.hidden = !0;
    return;
  }
  if (!KR.deel) {
    ((t.hidden = !0), n && !n.hidden && /Slechts een deel/.test(n.textContent) && (n.textContent = "Enkel een deel van de straat kiezen"));
    return;
  }
  if (((t.hidden = !1), !KR.deel)) {
    t.innerHTML = `<div class="krd-l">Stukken</div><div class="krd-c">${r.map((d) => `<button type="button" class="krd-n s-${krdStat(d)}" data-krd="${esc(d.id)}" title="${esc(["Stuk " + d.nr, krdTussen(d), "± " + d.a + " adressen"].filter(Boolean).join(" · "))}"${canWrite ? "" : " disabled"}>${d.nr}</button>`).join("")}</div>`;
    return;
  }
  const s = krGroepen(a),
    i = (d) => d.ids.every((c) => KR.dsel.has(c)),
    l = s.filter(i);
  t.innerHTML = `<div class="krd-k"><span class="krd-l">Kies de stukken</span><span class="grow"></span><button type="button" class="kr-link" data-krd="alle">Alles</button><button type="button" class="kr-link" data-krd="geen">Niets</button></div>
    <div class="krd-lst">${s
      .map((d) => {
        const c = i(d),
          u = krdStat(d.lead);
        return `<button type="button" class="krd-r${c ? " on" : ""}" data-krd="${esc(d.id)}" aria-pressed="${c}"><span class="krd-n s-${u}">${d.n}</span><span class="krd-t"><b>${esc(krdTussen(d) || "Stuk " + d.n)}</b><small>± ${d.a} ${d.a === 1 ? "adres" : "adressen"}${u === "t" ? "" : u === "r" ? " · gereserveerd" : " · gedaan"}</small></span><span class="krd-v" aria-hidden="true">${c ? "✓" : ""}</span></button>`;
      })
      .join("")}</div>${ROL === "admin" ? krVbRij(a, s) : ""}`;
  const o = e.querySelector("#krCardM");
  o &&
    (o.textContent = l.length
      ? `${l.length} van ${s.length} stukken gekozen · ± ${krAdr(l.reduce((d, c) => d + c.a, 0))}`
      : "Tik een stuk aan in de lijst of op de kaart.");
}
function krdGroepZet(e) {
  const t = e.ids.every((n) => KR.dsel.has(n));
  for (const n of e.ids) t ? KR.dsel.delete(n) : KR.dsel.add(n);
}
document.addEventListener(
  "click",
  (e) => {
    const t = e.target.closest("[data-krd]");
    if (!t || !KR.host || !KR.host.contains(t) || !KR.deel) return;
    e.stopPropagation();
    const n = t.dataset.krd,
      a = krGroepen(KR.deel);
    if (n === "alle") KR.dsel = new Set(a.flatMap((r) => r.ids));
    else if (n === "geen") KR.dsel = new Set();
    else {
      const r = a.find((s) => s.id === n);
      r && krdGroepZet(r);
    }
    (KR.map && krStyleAll(), krCard());
  },
  !0,
);
function krdTeken(e, t, n) {
  const a = KR.lines.get(KR.deel);
  a && a.setStyle({ opacity: 0.2 });
  const r = e[KR.deel];
  for (const s of krGroepen(KR.deel)) {
    const i = r || t[s.ids[0]],
      l = s.ids.every((o) => KR.dsel.has(o));
    (L.polyline(s.g, { renderer: KR.renderer, weight: 30, opacity: 0, interactive: !0 })
      .on("click", (o) => {
        (L.DomEvent.stopPropagation(o), krdGroepZet(s), krStyleAll(), krCard());
      })
      .addTo(KR.segLayer),
      L.polyline(s.g, {
        renderer: KR.renderer,
        interactive: !1,
        weight: n.w[1] + 1,
        color: l ? n.sel : i ? (i.status === "reserved" ? n.rs : n.dn) : krVar("--muted"),
        lineCap: "round",
        lineJoin: "round",
        opacity: 1,
      }).addTo(KR.segLayer),
      KR.segLayer.addLayer(
        L.tooltip({ permanent: !0, direction: "center", className: "krd-mk" + (l ? " on" : ""), interactive: !1 })
          .setLatLng(krGroepMidden(s.g))
          .setContent(String(s.n)),
      ));
  }
}
{
  const e = document.createElement("style");
  ((e.textContent = `.krd{display:flex;flex-direction:column;gap:8px}.krd[hidden]{display:none}
.krd-l{font-size:12px;font-weight:600;color:var(--muted);text-transform:uppercase;letter-spacing:.04em}.krd-c{display:flex;flex-wrap:wrap;gap:6px}
.krd-n{min-width:28px;height:28px;padding:0 6px;border-radius:999px;border:2px solid var(--line-strong);background:var(--surface);font:600 13px/1 var(--f-body);color:var(--ink);display:inline-grid;place-items:center;cursor:pointer;flex:none}
.krd-n.s-d{background:var(--good);border-color:var(--good);color:#fff}.krd-n.s-r{background:var(--info);border-color:var(--info);color:#fff}
.krd-k{display:flex;align-items:center;gap:12px}.krd-lst{display:flex;flex-direction:column;max-height:34vh;overflow:auto;border:1px solid var(--line);border-radius:8px}
.krd-r{display:grid;grid-template-columns:28px minmax(0,1fr) 18px;gap:10px;align-items:center;padding:7px 10px;border:0;border-top:1px solid var(--line);background:none;text-align:left;font:inherit;color:inherit;cursor:pointer}
.krd-r:first-child{border-top:0}.krd-r.on{background:color-mix(in srgb,var(--accent) 10%,transparent)}.krd-r .krd-n{pointer-events:none}.krd-t{display:flex;flex-direction:column;min-width:0}
.krd-t b{font-weight:500;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.krd-t small{color:var(--muted);font-size:12px}.krd-v{color:var(--accent);font-weight:700}@media(max-width:760px){.krd-lst{max-height:24vh}.krd-r{padding:5px 8px}.krd-t small{font-size:11px}}
.leaflet-tooltip.krd-mk{background:var(--surface);border:2px solid var(--ink);border-radius:999px;box-shadow:0 1px 4px rgba(0,0,0,.3);padding:0;width:24px;height:24px;line-height:20px;text-align:center;font:700 12px/20px var(--f-body);color:var(--ink)}
.leaflet-tooltip.krd-mk.on{background:var(--accent);border-color:var(--accent);color:#fff}.leaflet-tooltip.krd-mk::before{display:none}`),
    document.head.appendChild(e));
}
const KR_LIJN = (() => {
    let e = null;
    return {
      get(t) {
        if (!e) {
          e = new Map();
          const n = document.getElementById("krLijn"),
            a = (r) => {
              const s = [];
              let i = 0,
                l = 0,
                o = 0;
              for (; i < r.length; ) {
                for (let d = 0; d < 2; d++) {
                  let c = 0,
                    u = 0,
                    g;
                  do ((g = r.charCodeAt(i++) - 63), (c |= (g & 31) << u), (u += 5));
                  while (g >= 32);
                  const m = c & 1 ? ~(c >> 1) : c >> 1;
                  d === 0 ? (l += m) : (o += m);
                }
                s.push([l / 1e5, o / 1e5]);
              }
              return s;
            };
          if (n)
            for (const r of n.textContent.split(`
`)) {
              const s = r.trim().split(" ");
              s.length > 1 && e.set(s[0], s.slice(1).map(a));
            }
        }
        return e.get(t);
      },
    };
  })(),
  KRE = {
    m: (e) => [e[0] * 111320, e[1] * 111320 * Math.cos((e[0] * Math.PI) / 180)],
    terug: (e) => {
      const t = e[0] / 111320;
      return [t, e[1] / (111320 * Math.cos((t * Math.PI) / 180))];
    },
  };
((KRE.dicht8 = (e) => {
  const t = [e[0]];
  for (let n = 1; n < e.length; n++) {
    const a = e[n - 1],
      r = e[n],
      s = Math.hypot(r[0] - a[0], r[1] - a[1]),
      i = Math.max(1, Math.ceil(s / 8));
    for (let l = 1; l <= i; l++) t.push([a[0] + ((r[0] - a[0]) * l) / i, a[1] + ((r[1] - a[1]) * l) / i]);
  }
  return t;
}),
  (KRE.proj = (e, t, n) => {
    const a = n[0] - t[0],
      r = n[1] - t[1],
      s = a || r ? Math.max(0, Math.min(1, ((e[0] - t[0]) * a + (e[1] - t[1]) * r) / (a * a + r * r))) : 0,
      i = [t[0] + s * a, t[1] + s * r];
    return { x: i, d: Math.hypot(e[0] - i[0], e[1] - i[1]) };
  }),
  (KRE.afst = (e, t) => {
    let n = { d: 1 / 0, x: null };
    for (let a = 1; a < t.length; a++) {
      const r = KRE.proj(e, t[a - 1], t[a]);
      r.d < n.d && (n = r);
    }
    return n;
  }),
  (KRE.lengte = (e) => {
    let t = 0;
    for (let n = 1; n < e.length; n++) t += Math.hypot(e[n][0] - e[n - 1][0], e[n][1] - e[n - 1][1]);
    return t;
  }),
  (KRE.delen = (e) => (!Array.isArray(e) || !e.length ? [] : Array.isArray(e[0][0]) ? e : [e])));
function krEnkel(e) {
  let t = KRE.delen(e);
  if (t.length < 2) return e;
  // een keerlus (gesloten ring, bv. op het einde van een doodlopende straat) ongemoeid laten:
  // anders valt de ene helft weg als "dubbele rijbaan" en komt er een rechte lijn door het midden
  const ring = (i) => {
      if (i.length < 4) return !1;
      const l = KRE.m(i[0]),
        o = KRE.m(i[i.length - 1]);
      return Math.hypot(l[0] - o[0], l[1] - o[1]) < 3;
    },
    R = t.filter(ring);
  if (R.length) {
    t = t.filter((i) => !ring(i));
    if (!t.length) return e;
    if (t.length < 2) return [...t, ...R];
    return [...krEnkel(t), ...R];
  }
  const n = t
      .map((i) => {
        const l = i.map(KRE.m);
        return { part: i, q: l, l: KRE.lengte(l), d: KRE.dicht8(l), lat: i[0][0] };
      })
      .sort((i, l) => l.l - i.l),
    a = [];
  for (const i of n) {
    if (!a.length || i.q.length < 2) {
      a.push({ part: i.part, q: i.q });
      continue;
    }
    const l = i.d.map((c) => !a.some((u) => KRE.afst(c, u.q).d < 30));
    if (l.every(Boolean)) {
      a.push({ part: i.part, q: i.q });
      continue;
    }
    let o = [];
    const d = () => {
      (o.length > 1 && KRE.lengte(o) >= 20 && a.push({ part: o.map((c) => KRE.terug(c, i.lat)), q: o }), (o = []));
    };
    (i.d.forEach((c, u) => {
      l[u] ? (!o.length && u > 0 && o.push(i.d[u - 1]), o.push(c)) : o.length && (o.push(c), d());
    }),
      d());
  }
  const r = a.map((i) => i.part),
    s = [];
  if (a.length > 1)
    for (const i of a)
      for (const l of [i.q[0], i.q[i.q.length - 1]]) {
        const o = i.part[0][0];
        if (a.some((c) => c !== i && KRE.afst(l, c.q).d < 3) || s.some((c) => KRE.afst(l, c).d < 3)) continue;
        let d = null;
        for (const c of a) {
          if (c === i) continue;
          const u = KRE.afst(l, c.q);
          u.d < 50 && (!d || u.d < d.d) && (d = u);
        }
        d && (r.push([KRE.terug(l, o), KRE.terug(d.x, o)]), s.push([l, d.x]));
      }
  return r;
}
const KRG = new Map();
function krGroepen(e) {
  if (KRG.has(e)) return KRG.get(e);
  const t = (KR_DELEN.get(e) || [])
      .map((s) => {
        const i = KRE.delen(s.g).map((l) => l.map(KRE.m));
        return { x: s, qs: i, l: i.reduce((l, o) => l + KRE.lengte(o), 0), d: i.flatMap(KRE.dicht8) };
      })
      .sort((s, i) => i.l - s.l),
    n = [];
  for (const s of t) {
    let i = null,
      l = 0;
    if (s.d.length)
      for (const o of n) {
        let d = 0;
        for (const c of s.d) o.qs.some((u) => KRE.afst(c, u).d < 30) && d++;
        d > l && ((l = d), (i = o));
      }
    i && l / s.d.length >= 0.85
      ? (i.ids.push(s.x.id), (i.a += s.x.a), i.xs.push(s.x))
      : n.push({ lead: s.x, ids: [s.x.id], a: s.x.a, xs: [s.x], qs: s.qs });
  }
  (n.sort((s, i) => s.lead.nr - i.lead.nr),
    n.forEach((s, i) => {
      ((s.n = i + 1), (s.id = s.lead.id), (s.g = krEnkel(s.lead.g).map((l) => l.slice())), (s.k = s.xs.flatMap((l) => l.k || [])));
    }));
  const a = KR_LIJN.get(e);
  if (a && n.length > 1) {
    const s = t.map((l) => ({ id: l.x.id, qs: l.qs })),
      i = new Map();
    (n.forEach((l) => l.ids.forEach((o) => i.set(o, l))), n.forEach((l) => (l.g = [])));
    for (const l of a) {
      const o = KRE.dicht8(l.map(KRE.m)),
        d = l[0][0];
      let c = [],
        u = null;
      const g = () => {
        (u && c.length > 1 && u.g.push(c.map((m) => KRE.terug(m, d))), (c = []));
      };
      for (const m of o) {
        let h = null,
          x = 1 / 0;
        for (const p of s)
          for (const f of p.qs) {
            const k = KRE.afst(m, f).d;
            k < x && ((x = k), (h = p.id));
          }
        const b = i.get(h);
        if (b !== u) {
          const p = c[c.length - 1];
          (g(), (u = b), p && c.push(p));
        }
        c.push(m);
      }
      g();
    }
    return (
      n.forEach((l) => {
        l.g.length || (l.g = krEnkel(l.lead.g).map((o) => o.slice()));
      }),
      KRG.set(e, n),
      n
    );
  }
  const r = n.map((s) => s.g.map((i) => i.map(KRE.m)));
  return (
    n.forEach((s, i) => {
      const l = s.g.length;
      for (let o = 0; o < l; o++) {
        const d = s.g[o];
        if (!(d.length < 2))
          for (const c of [d[0], d[d.length - 1]]) {
            const u = KRE.m(c);
            let g = null,
              m = !1;
            (r.forEach((h, x) => {
              if (x !== i)
                for (const b of h) {
                  const p = KRE.afst(u, b);
                  (p.d < 2.5 && (m = !0), p.d < 30 && (!g || p.d < g.d) && (g = p));
                }
            }),
              !m && g && s.g.push([c, KRE.terug(g.x, c[0])]));
          }
      }
    }),
    KRG.set(e, n),
    n
  );
}
function krGroepMidden(e) {
  const t = KRE.delen(e);
  let n = t[0] || [],
    a = -1;
  for (const l of t) {
    const o = KRE.lengte(l.map(KRE.m));
    o > a && ((a = o), (n = l));
  }
  const r = n.map(KRE.m);
  let i = KRE.lengte(r) / 2;
  for (let l = 1; l < r.length; l++) {
    const o = Math.hypot(r[l][0] - r[l - 1][0], r[l][1] - r[l - 1][1]);
    if (i <= o) {
      const d = o ? i / o : 0;
      return [n[l - 1][0] + (n[l][0] - n[l - 1][0]) * d, n[l - 1][1] + (n[l][1] - n[l - 1][1]) * d];
    }
    i -= o;
  }
  return n[0];
}
const KR_KOPPEL = [{ sid: "ouden-dendermondse-steenweg", a: [50.95108, 4.04656], b: [50.9513, 4.04709] }];
function krGeo(e) {
  if (!KRE.geo) {
    const t = Date.now(),
      n = Math.cos((50.94 * Math.PI) / 180),
      a = (c) => [c[0] * 111320, c[1] * 111320 * n],
      r = (c) => [c[0] / 111320, c[1] / (111320 * n)],
      s = new Map(),
      i = new Map(),
      l = 40,
      o = (c, u) => Math.floor(c / l) + "|" + Math.floor(u / l);
    for (const c of KR_STREETS) {
      const u = (KR_LIJN.get(c.id) || krEnkel(c.g)).map((g) => g.slice());
      (s.set(c.id, u),
        u.forEach((g, m) => {
          const h = g.map(a);
          for (let x = 1; x < h.length; x++) {
            const b = h[x - 1],
              p = h[x],
              f = { a: b, b: p, sid: c.id, pi: m },
              k = Math.min(b[0], p[0]),
              v = Math.max(b[0], p[0]),
              y = Math.min(b[1], p[1]),
              A = Math.max(b[1], p[1]);
            for (let M = Math.floor(k / l); M <= Math.floor(v / l); M++)
              for (let w = Math.floor(y / l); w <= Math.floor(A / l); w++) {
                const z = M + "|" + w;
                let E = i.get(z);
                (E || i.set(z, (E = [])), E.push(f));
              }
          }
        }));
    }
    const d = (c, u, g, m) => {
      let h = null;
      const x = Math.floor(c[0] / l),
        b = Math.floor(c[1] / l);
      for (let p = -2; p <= 2; p++)
        for (let f = -2; f <= 2; f++)
          for (const k of i.get(x + p + "|" + (b + f)) || []) {
            if (k.sid === u && k.pi === g) continue;
            const v = KRE.proj(c, k.a, k.b);
            v.d < m && (!h || v.d < h.d) && (h = v);
          }
      return h;
    };
    for (const c of KR_STREETS) {
      const u = s.get(c.id),
        g = u.length;
      for (let m = 0; m < g; m++) {
        const h = u[m];
        // keerlus (gesloten ring): het begin/einde is geen los uiteinde, dus niets aan vastknopen
        const ring = h.length > 3 && Math.hypot(...[0, 1].map((R) => a(h[0])[R] - a(h[h.length - 1])[R])) < 3;
        if (!(h.length < 2) && !ring)
          for (const [x, b] of [
            [h[0], h[1]],
            [h[h.length - 1], h[h.length - 2]],
          ]) {
            const p = a(x);
            if (
              d(p, c.id, m, 2.5) ||
              (typeof KR_NOSNAP < "u" && KR_NOSNAP.some((B) => B.sid === c.id && Math.hypot(p[0] - B.m[0], p[1] - B.m[1]) < 6))
            )
              continue;
            let k = null;
            for (let B = 0; B < g; B++)
              if (!(B === m || u[B].length < 2))
                for (const T of [u[B][0], u[B][u[B].length - 1]]) {
                  const D = Math.hypot(...[0, 1].map((R) => a(T)[R] - p[R]));
                  D < 45 && (!k || D < k.d) && (k = { d: D, o: T });
                }
            if (k) {
              u.push([x, k.o.slice()]);
              continue;
            }
            const v = d(p, c.id, m, 35);
            if (!v) continue;
            const y = a(b),
              A = p[0] - y[0],
              M = p[1] - y[1],
              w = v.x[0] - p[0],
              z = v.x[1] - p[1],
              E = Math.hypot(A, M),
              I = Math.hypot(w, z);
            (I < 15 || (E > 0 && (A * w + M * z) / (E * I) > 0.7)) && u.push([x, r(v.x)]);
          }
      }
    }
    for (const c of KR_KOPPEL) {
      const u = s.get(c.sid);
      u && u.push([c.a.slice(), c.b.slice()]);
    }
    ((KRE.geo = s), (KRE.ms = Date.now() - t));
  }
  return KRE.geo.get(e) || [];
}
function krTegels(e) {
  if (KR.tegels) return;
  const t =
      "https://geo.api.vlaanderen.be/GRB/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&STYLE=&FORMAT=image/png&TILEMATRIXSET=GoogleMapsVL&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&LAYER=",
    n = "GRB © Digitaal Vlaanderen",
    a = "/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}",
    r =
      'Achtergrond © Esri, © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>-bijdragers',
    s = [
      { url: "https://server.arcgisonline.com" + a, attr: r, max: 16, cls: "kr-esri" },
      { url: "https://services.arcgisonline.com" + a, attr: r, max: 16, cls: "kr-esri" },
    ];
  let i = 0;
  const l = () => {
    const o = s[i];
    KR.tegels && e.removeLayer(KR.tegels);
    let d = 0,
      c = 0;
    const u = L.tileLayer(o.url, {
      maxZoom: 13,
      maxNativeZoom: o.max,
      attribution: o.attr,
      className: "kr-tegels " + o.cls,
      errorTileUrl: "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7",
    });
    (u.on("tileload", () => {
      d++;
    }),
      u.on("tileerror", () => {
        (c++, !d && c >= 4 && i < s.length - 1 && (i++, l()));
      }),
      u.addTo(e),
      (KR.tegels = u));
  };
  l();
}
function krCasing() {
  if (!KR.map) return;
  const e = krDikte(KR.map.getZoom());
  if (!KR.casing) {
    KR.map.getPane("krCase") || (KR.map.createPane("krCase").style.zIndex = 395);
    const n = L.canvas({ pane: "krCase", padding: 0.3 });
    KR.casing = L.layerGroup();
    for (const a of KR_STREETS)
      KR.casing.addLayer(
        L.polyline(krGeo(a.id), {
          renderer: n,
          pane: "krCase",
          interactive: !1,
          color: (typeof krVar == "function" && krVar("--kr-halo")) || "#ffffff",
          lineCap: "round",
          lineJoin: "round",
          opacity: 0.95,
        }),
      );
    KR.casing.addTo(KR.map);
  }
  const t = e[0] + 4;
  KR.casingW !== t && ((KR.casingW = t), KR.casing.eachLayer((n) => n.setStyle({ weight: t })));
}
{
  const e = document.createElement("style");
  ((e.textContent = `.leaflet-pane,.leaflet-tile,.leaflet-tile-container,.leaflet-layer{position:absolute;left:0;top:0}.leaflet-tile-pane{z-index:200}.leaflet-tile{visibility:hidden;border:0;max-width:none!important;max-height:none!important;user-select:none;-webkit-user-drag:none}.leaflet-tile-loaded{visibility:inherit}.leaflet-zoom-animated{transform-origin:0 0}
.kr-tegels{filter:saturate(.2) contrast(.95) brightness(1.04)}.kr-tegels.kr-esri,.kr-tegels.kr-carto{filter:none}.kr-tegels.kr-grijs{filter:grayscale(1) contrast(.9) brightness(1.08)}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .kr-tegels{filter:grayscale(1) invert(.9) contrast(.85) brightness(.9)}}:root[data-theme="dark"] .kr-tegels{filter:grayscale(1) invert(.9) contrast(.85) brightness(.9)}`),
    document.head.appendChild(e));
}
{
  const e = krStyleAll;
  krStyleAll = function () {
    const t = e.apply(this, arguments);
    try {
      krCasing();
    } catch {}
    return t;
  };
}
const krGroepenRuw = krGroepen;
{
  const e = krGroepen,
    t = new Map();
  krGroepen = function (n) {
    if (t.has(n)) return t.get(n);
    const a = e(n).filter((r) => r.a > 0);
    return (a.forEach((r, s) => (r.n = s + 1)), t.set(n, a), a);
  };
}
function krDeelLijn(e) {
  try {
    const t = krGroepenRuw(e.sid) || [],
      n = t.find((a) => a.ids && a.ids.includes(e.id));
    if (n && n.g && n.g.length) return n.g;
  } catch {}
  return krEnkel(e.g);
}
let KR_VERB = new Set(),
  KR_VERB_SIG = null;
const KR_GV = new Map(),
  krLijnSl = (e, t) =>
    e +
    "@" +
    [t[0], t[t.length - 1]]
      .map((n) => (+n[0]).toFixed(5) + "," + (+n[1]).toFixed(5))
      .sort()
      .join(">");
var KR_NOSNAP = [];
function krLijnenVerbergen(e) {
  const t = new Map(),
    n = new Map(),
    a = new Map(),
    r = new Map();
  KR_NOSNAP = [];
  for (const g of e) {
    let m = g.indexOf("+");
    if (m > 0) {
      const h = g.slice(0, m),
        x = g
          .slice(m + 1)
          .split(">")
          .map((b) => b.split(",").map(Number));
      x.length === 2 && x.flat().every(isFinite) && (r.has(h) || r.set(h, []), r.get(h).push(x));
      continue;
    }
    if (((m = g.indexOf("%")), m > 0)) {
      const h = g.slice(0, m);
      (a.has(h) || a.set(h, new Set()), a.get(h).add(g.slice(m + 1)));
      continue;
    }
    if (((m = g.indexOf("@")), m > 0)) {
      const h = g.slice(0, m);
      (t.has(h) || t.set(h, new Set()), t.get(h).add(g));
      continue;
    }
    if (((m = g.indexOf("!")), m > 0)) {
      const [h, x] = g
        .slice(m + 1)
        .split(",")
        .map(Number);
      isFinite(h) && isFinite(x) && KR_NOSNAP.push({ sid: g.slice(0, m), m: [h * 111320, x * 111320 * Math.cos((50.94 * Math.PI) / 180)] });
      continue;
    }
    if (((m = g.indexOf("#")), m > 0)) {
      const h = g.slice(0, m),
        [x, b, p] = g
          .slice(m + 1)
          .split(",")
          .map(Number);
      isFinite(x) && isFinite(b) && (n.has(h) || n.set(h, []), n.get(h).push([x, b, p || 8]));
    }
  }
  const s = (g, m) => {
      const h = n.get(g);
      if (!h) return m;
      const x = (p) => h.some((f) => Math.hypot((p[0] - f[0]) * 111320, (p[1] - f[1]) * 111320 * Math.cos((f[0] * Math.PI) / 180)) < f[2]),
        b = m.filter((p) => !x(p));
      return b.length >= 2 && b.length < m.length ? b : m;
    },
    i = Math.cos((50.94 * Math.PI) / 180),
    l = (g) => [g[0] * 111320, g[1] * 111320 * i],
    o = new Map();
  for (const [g, m] of a)
    o.set(
      g,
      [...m].map((h) => h.split(">").map((x) => l(x.split(",").map(Number)))),
    );
  const d = (g, m) =>
      m.some(([h, x]) => {
        const b = x[0] - h[0],
          p = x[1] - h[1],
          f = b * b + p * p || 1,
          k = ((g[0] - h[0]) * b + (g[1] - h[1]) * p) / f;
        if (k < -0.02 || k > 1.02) return !1;
        const v = h[0] + k * b,
          y = h[1] + k * p;
        return Math.hypot(g[0] - v, g[1] - y) < 4;
      }),
    c = (g, m) => {
      const h = o.get(g);
      if (!h || !m || m.length < 2) return [m];
      const x = [m[0]];
      for (let f = 1; f < m.length; f++) {
        const k = l(m[f - 1]),
          v = l(m[f]),
          y = Math.min(200, Math.ceil(Math.hypot(v[0] - k[0], v[1] - k[1]) / 2));
        for (let A = 1; A < y; A++)
          x.push([m[f - 1][0] + ((m[f][0] - m[f - 1][0]) * A) / y, m[f - 1][1] + ((m[f][1] - m[f - 1][1]) * A) / y]);
        x.push(m[f]);
      }
      if (!x.some((f) => d(l(f), h))) return [m];
      const b = [];
      let p = [];
      for (const f of x) d(l(f), h) ? (p.length >= 2 && b.push(p), (p = [])) : p.push(f);
      return (p.length >= 2 && b.push(p), b);
    };
  if (!t.size && !n.size && !a.size && !r.size) {
    KRE.geo = null;
    return;
  }
  for (const [g, m] of r) {
    const h = KR_LIJN.get(g),
      x = KR_ALLE.find((p) => p.id === g),
      b = KR_DELEN.get(g) || [];
    for (const p of m) {
      (Array.isArray(h) && h.push(p.map((v) => [...v])), x && x.g && (x.g = [...KRE.delen(x.g), p.map((v) => [...v])]));
      let f = null,
        k = 1e9;
      for (const v of b)
        for (const y of KRE.delen(v.g))
          for (const A of [y[0], y[y.length - 1]])
            for (const M of p) {
              const w = Math.hypot(A[0] - M[0], (A[1] - M[1]) * 0.63);
              w < k && ((k = w), (f = v));
            }
      f && (f.g = [...KRE.delen(f.g), p.map((v) => [...v])]);
    }
  }
  const u = new Set([...t.keys(), ...n.keys(), ...a.keys()]);
  for (const g of u) {
    const m = t.get(g) || new Set(),
      h = (p) => !m.has(krLijnSl(g, p)),
      x = KR_LIJN.get(g);
    if (Array.isArray(x))
      for (let p = x.length - 1; p >= 0; p--)
        if (!h(x[p])) x.splice(p, 1);
        else {
          const f = c(g, s(g, x[p]));
          x.splice(p, 1, ...f);
        }
    const b = KR_ALLE.find((p) => p.id === g);
    if (b && b.g) {
      const p = KRE.delen(b.g),
        f = p.filter(h).flatMap((k) => c(g, s(g, k)));
      f.length && (b.g = f);
    }
    for (const p of KR_DELEN.get(g) || []) {
      const f = KRE.delen(p.g),
        k = f.filter(h).flatMap((v) => c(g, s(g, v)));
      (k.length || (a.has(g) && f.length)) && (p.g = k);
    }
  }
  ((KRE.geo = null), KRG.clear());
  try {
    KRGAT.clear();
  } catch {}
}
function krVerbergToepassen(e) {
  const t = new Set((e || []).map(String));
  ((KR_VERB = t), KR_GV.clear(), krLijnenVerbergen(t));
  for (let n = KR_STREETS.length - 1; n >= 0; n--) {
    const a = KR_STREETS[n];
    if (t.has(a.id)) {
      KR_STREETS.splice(n, 1);
      try {
        KR.byId.delete(a.id);
      } catch {}
    }
  }
  if (t.size)
    for (const n of KR_STREETS) {
      const a = krGroepenBasis(n.id) || [];
      let r = 0;
      for (const s of a) s.ids.some((i) => t.has(i)) && (r += s.a);
      r && n.a0 == null && ((n.a0 = n.a), (n.a = Math.max(0, n.a - r)));
    }
}
let krGroepenBasis = krGroepen;
{
  const e = krGroepen;
  ((krGroepenBasis = e),
    (krGroepen = function (t) {
      if (!KR_VERB.size) return e(t);
      if (KR_GV.has(t)) return KR_GV.get(t);
      const n = e(t).filter((a) => !a.ids.some((r) => KR_VERB.has(r)));
      return (n.forEach((a, r) => (a.n = r + 1)), KR_GV.set(t, n), n);
    }));
}
{
  const e = krGeo;
  krGeo = function (t) {
    if (KR_VERB.size) {
      const n = krGroepenRuw(t) || [];
      if (n.some((a) => a.ids.some((r) => KR_VERB.has(r)))) return n.filter((a) => !a.ids.some((r) => KR_VERB.has(r))).flatMap((a) => a.g);
    }
    return e(t);
  };
}
function krVerbergApp() {
  const e = (S.config.get("kaart") || {}).verborgen || [],
    t = JSON.stringify(e);
  KR_VERB_SIG === null ? ((KR_VERB_SIG = t), krVerbergToepassen(e)) : t !== KR_VERB_SIG && route() === "ronde" && location.reload();
}
{
  const e = VIEWS.ronde,
    t = function () {
      return (krVerbergApp(), e.apply(this, arguments));
    };
  (Object.assign(t, e), (VIEWS.ronde = t));
}
function krVbRij(e, t) {
  return `<div class="krd-vb"><span class="krd-l">Verbergen</span>${t.map((n) => `<button type="button" class="krd-n" data-krv="${esc(n.id)}" title="Stuk ${n.n} verbergen (geen woonstraat)">${n.n}</button>`).join("")}<button type="button" class="kr-link" data-krv="${esc(e)}" data-heel="1">Hele straat</button></div>`;
}
async function krVbZet(e) {
  const t = S.config.get("kaart") || {};
  (await write("config", "kaart", { ...stripId(t), verborgen: e }, { merge: !0 }),
    S.config.set("kaart", { ...t, id: "kaart", verborgen: e }),
    location.reload());
}
document.addEventListener(
  "click",
  (e) => {
    const t = e.target.closest("[data-krv],[data-krvt]");
    if (!t || ROL !== "admin") return;
    (e.preventDefault(), e.stopPropagation());
    const n = [...((S.config.get("kaart") || {}).verborgen || [])];
    if (t.dataset.krvt) {
      const s = t.dataset.krvt;
      confirmBox(`<b>${esc(krVbNaam(s))}</b> terug tonen op de kaart?`, "Terug tonen", () => krVbZet(n.filter((i) => i !== s)));
      return;
    }
    const a = t.dataset.krv,
      r = !!t.dataset.heel;
    confirmBox(
      r
        ? `De hele straat <b>${esc(krVbNaam(a))}</b> van de kaart halen? Ze telt dan niet meer mee.`
        : `<b>${esc(krVbNaam(a))}</b> van de kaart halen (geen woonstraat)? Dit stuk telt dan niet meer mee.`,
      "Verbergen",
      () => krVbZet([...new Set([...n, a])]),
    );
  },
  !0,
);
function krVbNaam(e) {
  if (/[+]/.test(String(e))) {
    const l = String(e).split("+")[0],
      o = (typeof KR_ALLE < "u" ? KR_ALLE : []).find((d) => d.id === l);
    return (o ? o.n : l) + " – toegevoegd stukje straat";
  }
  if (/[@#%]/.test(String(e))) {
    const l = String(e).split(/[@#%]/)[0],
      o = (typeof KR_ALLE < "u" ? KR_ALLE : []).find((d) => d.id === l);
    return (o ? o.n : l) + " – lijnstuk (oprit, ventweg of lus)";
  }
  const [t, n] = String(e).split("~"),
    a = (typeof KR_ALLE < "u" ? KR_ALLE : []).find((l) => l.id === t),
    r = a ? a.n + (a.w && a.w !== "Centrum" ? " (" + a.w + ")" : "") : t;
  if (n == null) return r;
  const s = (krGroepenBasis(t) || []).find((l) => l.ids.includes(e)),
    i = s && typeof krdTussen == "function" ? krdTussen(s) : "";
  return r + " – " + (i || "stuk " + (Number(n) + 1));
}
{
  const e = kaInst;
  kaInst = function () {
    e.apply(this, arguments);
    const t = $("#modal .modal-b");
    if (!t || ROL !== "admin") return;
    const n = (S.config.get("kaart") || {}).verborgen || [],
      a = (l) =>
        `<div class="krd-vr"><span>${esc(krVbNaam(l))}</span><button type="button" class="kr-link" data-krvt="${esc(l)}">Terug tonen</button></div>`,
      r = new Map();
    for (const l of n) {
      const o = String(l).split(/[~@#!%+]/)[0];
      (r.has(o) || r.set(o, []), r.get(o).push(l));
    }
    const s = (l) => {
        const o = (typeof KR_ALLE < "u" ? KR_ALLE : []).find((d) => d.id === l);
        return o ? o.n : l;
      },
      i = [...r]
        .sort((l, o) => s(l[0]).localeCompare(s(o[0]), "nl"))
        .map(([l, o]) =>
          o.length === 1
            ? a(o[0])
            : `<details class="krd-vg"><summary>${esc(s(l))} <small class="muted">${o.length} stukken</small></summary>${o.map(a).join("")}</details>`,
        )
        .join("");
    t.insertAdjacentHTML(
      "beforeend",
      `<details class="krd-vbl"><summary>Verborgen op de kaart <small class="muted">${n.length}</small></summary>${n.length ? i : '<p class="muted small">Niets verborgen. Verberg een stuk via "Straat in stukken verdelen".</p>'}</details>`,
    );
  };
}
{
  const e = document.createElement("style");
  ((e.textContent = `.krd-vb{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin-top:8px;padding-top:8px;border-top:1px dashed var(--line)}.krd-vb .krd-l{margin-right:4px}.krd-vb .krd-n{border-style:dashed;color:var(--muted)}.krd-vb .krd-n:hover{border-color:var(--accent);color:var(--accent)}
.krd-vbl{margin-top:16px;border-top:1px solid var(--line);padding-top:12px}.krd-vbl>summary{cursor:pointer;font-weight:600;font-size:13.5px;padding:4px 0}.krd-vbl[open]>summary{margin-bottom:6px}.krd-vg>summary{cursor:pointer;padding:6px 0;font-size:13.5px;border-bottom:1px solid var(--line)}.krd-vg[open]>summary{font-weight:600}.krd-vg .krd-vr{padding-left:16px}.krd-vr{display:flex;justify-content:space-between;gap:10px;padding:5px 0;border-bottom:1px solid var(--line);font-size:13.5px}`),
    document.head.appendChild(e));
}
function krNulStand(e) {
  const t = {},
    n = new Set();
  for (const a in e) {
    const r = KR_DEEL.get(a);
    r && n.add(r.sid);
  }
  for (const a of n) {
    const r = KR_DELEN.get(a) || [],
      s = (d) => e[d] || t[d],
      i = r.map((d) => ({ x: d, q: KRE.delen(d.g).flatMap((c) => c.map(KRE.m)) }));
    let l = !0,
      o = 0;
    for (; l && o++ < 12; ) {
      l = !1;
      for (const d of i) {
        if (d.x.a > 0 || s(d.x.id)) continue;
        const c = KRE.delen(d.x.g)
            .flatMap((g) => [g[0], g[g.length - 1]])
            .map(KRE.m),
          u = new Set();
        for (const g of i) {
          if (g === d) continue;
          const m = s(g.x.id);
          m && c.some((h) => g.q.some((x) => Math.hypot(x[0] - h[0], x[1] - h[1]) < 12)) && u.add(m);
        }
        u.size && ((t[d.x.id] = u.has("r") ? "r" : "d"), (l = !0));
      }
    }
  }
  return t;
}
function krNulVul(e) {
  const t = {};
  for (const a in e) t[a] = e[a].status === "reserved" ? "r" : "d";
  const n = krNulStand(t);
  for (const a in n) e[a] || (e[a] = { status: n[a] === "r" ? "reserved" : "done", afgeleid: !0 });
  return e;
}
const KRGAT = new Map();
function krGaten(e) {
  if (KRGAT.has(e)) return KRGAT.get(e);
  const t = [];
  try {
    const n = krGroepenRuw(e) || [];
    if (n.length) {
      const a = n.map((s) => (s.g || []).map((i) => i.map(KRE.m))),
        r = (s) => {
          let i = 1e9,
            l = -1;
          return (
            a.forEach((o, d) => {
              for (const c of o) {
                if (c.length < 2) continue;
                const u = KRE.afst(s, c).d;
                u < i && ((i = u), (l = d));
              }
            }),
            { d: i, i: l }
          );
        };
      for (const s of krGeo(e)) {
        if (s.length < 2) continue;
        const i = s[0][0],
          l = KRE.dicht8(s.map(KRE.m));
        let o = [],
          d = null;
        const c = (u) => {
          if (o.length) {
            const g = d,
              m = u,
              h = new Set();
            (g && g.i >= 0 && n[g.i].ids.forEach((b) => h.add(b)), m && m.i >= 0 && n[m.i].ids.forEach((b) => h.add(b)));
            const x = [...(g ? [g.p] : []), ...o, ...(m ? [m.p] : [])];
            x.length > 1 &&
              h.size &&
              o.length <= 12 &&
              t.push({ g: [x.map((b) => KRE.terug(b, i))], a: g && g.i >= 0 ? n[g.i].ids : [], b: m && m.i >= 0 ? n[m.i].ids : [] });
          }
          o = [];
        };
        for (const u of l) {
          const g = r(u);
          g.d > 3 ? o.push(u) : (c({ ...g, p: u }), (d = { ...g, p: u }));
        }
        c(null);
      }
    }
  } catch {}
  return (KRGAT.set(e, t), t);
}
function krGatenTeken(e, t, n) {
  const a = new Set();
  for (const s in t) {
    const i = KR_DEEL.get(s);
    i && KR.deel !== i.sid && !e[i.sid] && a.add(i.sid);
  }
  const r = (s) => (t[s] ? (t[s].status === "reserved" ? "r" : "d") : "");
  for (const s of a)
    for (const i of krGaten(s)) {
      const l = i.a.map(r).find(Boolean),
        o = i.b.map(r).find(Boolean),
        d = i.a.length && i.b.length ? (l && o ? (l === "r" || o === "r" ? "r" : "d") : "") : l || o;
      d &&
        L.polyline(i.g, {
          renderer: KR.renderer,
          interactive: !1,
          weight: n.w[1],
          color: d === "r" ? n.rs : n.dn,
          lineCap: "round",
          opacity: 1,
        }).addTo(KR.segLayer);
    }
}
{
  const e = krGrens;
  krGrens = function (t) {
    const n = e.apply(this, arguments);
    try {
      if (!KR.bg || !KR.bg.mask) return n;
      KR.bg.mask.setStyle({ fillOpacity: 0.5 });
      const a = KR_GRENS;
      if (a && a.length && !KR.bg.binnen) {
        t.getPane("krIn") || (t.createPane("krIn").style.zIndex = 250);
        const s = L.canvas({ pane: "krIn", padding: 0.5 });
        KR.bg.binnen = L.polygon(
          a.map((i) => [i]),
          {
            renderer: s,
            pane: "krIn",
            interactive: !1,
            stroke: !1,
            fillOpacity: 1,
            fillColor: getComputedStyle(document.documentElement).getPropertyValue("--kr-map").trim() || "#ECEEF1",
          },
        ).addTo(t);
      }
      typeof krTegels == "function" && krTegels(t);
      const r = t.getPane("tilePane");
      r && (r.style.zIndex = 200);
    } catch (a) {
      console.warn(a);
    }
    return n;
  };
}
function kaGeomVan(e) {
  try {
    const t = typeof KR_DEEL < "u" && KR_DEEL.get(e),
      n = t ? t.sid : e,
      a = KR.byId.get(n);
    if (!a) return null;
    let r = a.g;
    if (t) {
      const s = (KR_DELEN.get(n) || []).find((i) => i.id === e);
      s && (r = s.g);
    }
    return { naam: a.n, qs: KRE.delen(r).map((s) => s.map(KRE.m)) };
  } catch {
    return null;
  }
}
function kaBijStraat(e, t) {
  if (e.lat == null || e.lng == null || !t || !norm(e.adres || "").includes(norm(t.naam))) return !1;
  const n = KRE.m([e.lat, e.lng]);
  return t.qs.some((a) => a.length && KRE.afst(n, a).d < 60);
}
let KA_AUTO_BEZIG = !1;
async function kaAutoGebust() {
  if (KA_AUTO_BEZIG || !canWrite || typeof KR > "u" || !KR.byId || !KR.byId.size || !S.kalenderaanvragen) return;
  const e = [...S.kalenderaanvragen.values()].filter((a) => Number(a.jaar) === JAAR && a.status !== "gedaan");
  if (!e.length) return;
  const t = [...S.ronde.values()].filter((a) => Number(a.jaar) === JAAR && a.status === "done" && a.straat);
  if (!t.length) return;
  KA_AUTO_BEZIG = !0;
  let n = 0;
  try {
    for (const a of t) {
      const r = kaGeomVan(a.straat);
      if (r)
        for (const s of e) {
          if (s.status === "gedaan" || s.tochNiet || (a.at && s.aangemeld && String(s.aangemeld) > String(a.at)) || !kaBijStraat(s, r))
            continue;
          const { id: i, ...l } = s,
            o = { ...l, status: "gedaan", nieuw: !1, gedaanOp: new Date().toISOString(), gedaanDoor: "automatisch (straat bedeeld)" };
          ((s.status = "gedaan"), S.kalenderaanvragen.set(i, { ...o, id: i }));
          try {
            (await write("kalenderaanvragen", i, o), n++);
          } catch {}
        }
    }
  } finally {
    KA_AUTO_BEZIG = !1;
  }
  if (n) {
    toast(`${n} ${n === 1 ? "kalender aan huis" : "kalenders aan huis"} als gebust aangeduid (straat bedeeld).`);
    try {
      kaTeken();
    } catch {}
    ((dirty = !0), renderBody());
  }
}
{
  const e = write;
  write = function (t, n, a) {
    const r = e.apply(this, arguments);
    return (t === "ronde" && a && a.status === "done" && setTimeout(kaAutoGebust, 400), r);
  };
}
{
  let e = 0;
  appInterval(() => {
    e++ < 2 || (typeof loaded < "u" && loaded.has && loaded.has("kalenderaanvragen") && loaded.has("ronde") && kaAutoGebust());
  }, 15e3);
}
(function () {
  const e = document.createElement("style");
  ((e.textContent = `.kr-card.rij .kr-card-h{align-items:center}.kr-card.rij .kr-card-t{flex-direction:row;flex-wrap:wrap;align-items:baseline;column-gap:10px;row-gap:2px}.kr-card.rij .kr-card-t>span{min-height:0}.kr-card .kr-card-t>span b{color:var(--ink);font-weight:600}.kr-card [hidden]{display:none!important}.kr-seg #krTodo[aria-pressed="true"]{background:var(--surface);color:var(--ink);cursor:pointer}.kr-seg #krResBtn:hover{background:var(--info);color:#fff}.kr-seg #krDone:hover{background:var(--good);color:#fff}.krd-terug{flex:none;width:30px;height:30px;border-radius:999px;border:0;background:var(--accent);color:#fff;display:grid;place-items:center;cursor:pointer;margin-top:-2px}.krd-terug:hover{filter:brightness(.92)}.krd-terug svg{width:18px;height:18px;stroke:currentColor;fill:none;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}.kr-card .kr-ml>li{display:flex;align-items:center;gap:8px}.kr-card .kr-ml .kr-ml-n{flex:1;min-width:0}.kr-card .krd-sc{width:30px;flex:none;display:grid;place-items:center}.kr-card .krd-ic2{border:0;background:none;padding:4px;cursor:pointer;color:var(--accent);display:grid;place-items:center;border-radius:6px}.kr-card .krd-ic2:hover{background:var(--sunken)}.kr-card .krd-ic2 svg{width:18px;height:18px;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round}.krd-weg{color:var(--muted,#8a8a8f)!important}.krd-weg:hover{color:var(--bad,#c0392b)!important;background:var(--bad-soft,#fdeceb)!important}.kr-card .kr-ml .kr-ml-a{min-width:40px;text-align:right;flex:none}
.kr-card .kr-lt{color:var(--accent);padding:4px;margin:0 -4px 0 -6px;min-height:0;min-width:0;border:0;background:none;cursor:pointer;display:grid;place-items:center}.kr-card .kr-lt svg{width:20px;height:20px;stroke:currentColor;fill:none;stroke-width:2;transition:transform .15s}.kr-card .kr-lt[aria-expanded="true"] svg{transform:rotate(180deg)}`),
    document.head.appendChild(e),
    document.addEventListener("click", (n) => {
      const a = n.target.closest("[data-krwegb]");
      if (!a) return;
      n.stopPropagation();
      const r = a.dataset.krwegb;
      (KR.ss.delete(r), KR.sel === r && (KR.sel = KR.ss.size ? [...KR.ss].pop() : null), KR.map && krStyleAll(), krCard());
    }),
    document.addEventListener("click", (n) => {
      const a = n.target.closest("[data-krdeelb]");
      if (!a) return;
      n.stopPropagation();
      const r = a.dataset.krdeelb;
      krSelect(r);
      const s = KR.host && KR.host.querySelector("#krDeel");
      s && !KR.deel && s.click();
    }));
  const t = krCard;
  krCard = function () {
    const n = t.apply(this, arguments),
      a = KR.host && KR.host.querySelector("#krCard");
    if (!a) return n;
    let r = a.querySelector("#krCardL");
    if (KR.ss.size > 1 && a.classList.contains("multi") && !a.hidden) {
      const i = [...KR.ss].filter((h) => KR.byId.has(h)),
        l = i.reduce((h, x) => h + (KR.byId.get(x).a || 0), 0),
        o = jaarCfg(JAAR).perDoos || 100,
        d = Math.ceil(l / o);
      ((a.querySelector("#krCardT").textContent = `${krNum(d)} ${d === 1 ? "doos" : "dozen"}`),
        (a.querySelector("#krCardM").innerHTML = `<b>${i.length}</b> straten · <b>${krNum(l)}</b> adressen`),
        a.classList.add("rij"));
      const c = a.querySelector("#krMulti"),
        u = c && c.querySelector(".kr-sum");
      (u && u.remove(),
        c &&
          [...c.querySelectorAll(".kr-ml>li")].forEach((h, x) => {
            const b = i[x];
            if (!b || h.querySelector(".krd-sc")) return;
            const p = document.createElement("span");
            p.className = "krd-sc";
            const f = document.createElement("span");
            ((f.className = "krd-sc"),
              (f.innerHTML = `<button type="button" class="krd-ic2 krd-weg" data-krwegb="${esc(b)}" title="${esc(KR.byId.get(b).n)} uit de selectie halen" aria-label="${esc(KR.byId.get(b).n)} uit de selectie halen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg></button>`));
            {
              const v = h.querySelector(".kr-ml-a");
              v ? v.before(f) : h.appendChild(f);
            }
            canWrite &&
              (KR_DELEN.get(b) || []).length > 1 &&
              (p.innerHTML = `<button type="button" class="krd-ic2" data-krdeelb="${esc(b)}" title="Enkel een deel van ${esc(KR.byId.get(b).n)} aanduiden" aria-label="Enkel een deel aanduiden"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4L8.1 15.9M14.5 14.5L20 20M8.1 8.1L12 12"/></svg></button>`);
            const k = h.querySelector(".kr-ml-a");
            k ? k.before(p) : h.appendChild(p);
          }));
      const g = KR.lijstOpen ?? !matchMedia("(max-width:640px)").matches,
        m = c && c.querySelector(".kr-ml");
      (m && (m.hidden = !g),
        r ||
          ((r = document.createElement("button")),
          (r.type = "button"),
          (r.id = "krCardL"),
          (r.className = "kr-lt"),
          (r.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>'),
          (r.onclick = (h) => {
            (h.stopPropagation(), (KR.lijstOpen = !(KR.lijstOpen ?? !matchMedia("(max-width:640px)").matches)), krCard());
          }),
          a.querySelector(".kr-card-t").before(r)),
        (r.hidden = !1),
        r.setAttribute("aria-expanded", String(g)),
        (r.title = g ? "Straten verbergen" : "Straten tonen"),
        r.setAttribute("aria-label", r.title));
    } else (a.classList.remove("rij"), r && (r.hidden = !0));
    const s = a.querySelector("#krDeel");
    if (s) {
      let i = a.querySelector("#krDlS"),
        l = a.querySelector("#krDlB");
      (i ||
        ((i = document.createElement("button")),
        (i.type = "button"),
        (i.id = "krDlS"),
        (i.className = "krd-ic2"),
        (i.innerHTML =
          '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4L8.1 15.9M14.5 14.5L20 20M8.1 8.1L12 12"/></svg>'),
        (i.onclick = (d) => {
          (d.stopPropagation(), s.click());
        }),
        a.querySelector("#krCardX").before(i)),
        l ||
          ((l = document.createElement("button")),
          (l.type = "button"),
          (l.id = "krDlB"),
          (l.className = "krd-terug"),
          (l.title = "Terug naar de hele straat"),
          l.setAttribute("aria-label", l.title),
          (l.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>'),
          (l.onclick = (d) => {
            (d.stopPropagation(), s.click());
          }),
          a.querySelector(".kr-card-t").before(l)));
      const o = !s.hidden && !(KR.ss.size > 1 && a.classList.contains("multi"));
      ((s.hidden = !0),
        (i.hidden = !(o && !KR.deel)),
        (l.hidden = !(o && KR.deel)),
        i.hidden || ((i.title = s.textContent), i.setAttribute("aria-label", s.textContent)));
    }
    return n;
  };
})();
let KR_SORT = { k: "t", d: -1 };
const krTh = (e, t, n = "") => {
  const a = KR_SORT.k === e;
  return `<th class="${n} sortable${a ? " sorted" : ""}" data-kr-sort="${e}" aria-sort="${a ? (KR_SORT.d > 0 ? "ascending" : "descending") : "none"}">${t}<span class="arr">${a ? (KR_SORT.d > 0 ? "▲" : "▼") : ""}</span></th>`;
};
function krHistSort(e) {
  const t = (r) => {
      const s = KR_DEEL.get(r.straat),
        i = KR.byId.get(s ? s.sid : r.straat) || {};
      return {
        n: (i.n || "") + (s ? " " + String(s.nr).padStart(3, "0") : ""),
        s: r.status === "reserved" ? "Gereserveerd" : "Gedaan",
        w: i.w || "",
        a: s ? s.a : i.a || 0,
        d: krWie(r) || "",
        t: r.at || "",
      };
    },
    n = KR_SORT.k,
    a = KR_SORT.d;
  return e
    .map((r) => [r, t(r)])
    .sort((r, s) => {
      const i = r[1][n],
        l = s[1][n],
        o = typeof i == "number" ? i - l : String(i).localeCompare(String(l), "nl", { numeric: !0 });
      return (o || s[1].t.localeCompare(r[1].t)) * (o ? a : 1);
    })
    .map((r) => r[0]);
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-kr-sort]");
  if (!t) return;
  const n = t.dataset.krSort;
  ((KR_SORT = KR_SORT.k === n ? { k: n, d: -KR_SORT.d } : { k: n, d: n === "t" || n === "a" ? -1 : 1 }), renderBody());
});
{
  const e = VIEWS.ronde,
    t = function () {
      const n = e.apply(this, arguments),
        a = (S.config.get("kaart") || {}).aan !== !1;
      return (
        (n.actions =
          `<a class="btn" href="/kaart" target="_blank" rel="noopener" title="Openbare kaart openen (${a ? "actief" : "niet actief"})"><span class="spi-dot ${a ? "open" : "dicht"}" aria-hidden="true"></span>Openbare kaart</a>` +
          String(n.actions || "").replace(/<a class="btn" href="\/kaart"[^>]*>[\s\S]*?Kaart openen<\/a>/, "")),
        n
      );
    };
  (Object.assign(t, e), (VIEWS.ronde = t));
}
{
  const e = kaInst;
  kaInst = function () {
    e.apply(this, arguments);
    const t = $("#modal .modal-b");
    if (!t || !canWrite) return;
    const n = (S.config.get("kaart") || {}).aan !== !1;
    (t.insertAdjacentHTML(
      "afterbegin",
      `<div class="pi-sec"><label class="spi-sw" for="kaartAanSw"><input type="checkbox" id="kaartAanSw" role="switch"${n ? " checked" : ""}><span class="spi-sw-t" aria-hidden="true"></span><b>Openbare kaart actief</b></label></div>`,
    ),
      ($("#kaartAanSw").onchange = async (a) => {
        const r = a.target.checked;
        try {
          (await write("config", "kaart", { aan: r, op: new Date().toISOString(), door: ME_NAME || "" }, { merge: !0 }),
            toast(r ? "De openbare kaart is actief." : "De openbare kaart is niet actief."),
            renderBody());
        } catch (s) {
          ((a.target.checked = !r), toast(s.message, !0));
        }
      }));
  };
}
(function () {
  const e = "album-kalender2027";
  let t = !1;
  async function n() {
    if (!(t || ROL !== "admin" || route() !== "fotos" || !S.fotoalbums || !S.fotoalbums.size || S.fotoalbums.has(e))) {
      try {
        if (localStorage.getItem("vbha-kalalbum27")) return;
      } catch {}
      t = !0;
      try {
        try {
          localStorage.setItem("vbha-kalalbum27", "1");
        } catch {}
        const r = [
            "januari",
            "februari",
            "maart",
            "april",
            "mei",
            "juni",
            "juli",
            "augustus",
            "september",
            "oktober",
            "november",
            "december",
          ],
          s = r.map((d, c) => "Social/kalender2027-" + String(c + 1).padStart(2, "0") + ".jpg");
        toast("Fotoalbum Brandweerkalender 2027 wordt gemaakt…");
        const i = [];
        for (let d = 0; d < 12; d++) {
          const { data: c, error: u } = await SB.storage.from(DOC_BUCKET).download(s[d]);
          u ||
            !c ||
            i.push(
              new File([c], String(d + 1).padStart(2, "0") + " " + r[d] + " 2027.jpg", {
                type: "image/jpeg",
                lastModified: Date.UTC(2027, d, 1),
              }),
            );
        }
        if (!i.length) {
          toast("De kalenderfoto's werden niet gevonden.", !0);
          return;
        }
        const o = {
          soort: "eigen",
          opslag: (await faR2Aan()) ? "r2" : "supabase",
          titel: "Brandweerkalender 2027",
          datum: "2026-11-18",
          jaar: 2026,
          fotograaf: "",
          omschrijving: "De twaalf maandfoto's uit onze brandweerkalender 2027.",
          fotos: [],
          watermerk: null,
          status: "concept",
          aangemaakt: new Date().toISOString(),
          door: ME_NAME || "",
        };
        (await write("fotoalbums", e, o), S.fotoalbums.set(e, { id: e, ...o }), faOpen(e), await faOpladen(i));
      } catch (r) {
        (console.error(r), toast("Album maken lukte niet: " + (r.message || r), !0));
      } finally {
        t = !1;
      }
    }
  }
  const a = () => setTimeout(n, 1200);
  (addEventListener("hashchange", a),
    a(),
    setInterval(() => {
      route() === "fotos" && n();
    }, 5e3));
})();
const SYS_CAT = "Automatische mails";
ML_CATS.includes(SYS_CAT) || ML_CATS.push(SYS_CAT);
let SYS_GEZAAID = !1;
async function sysLaad() {
  const { data: e } = await SB.from("templates").select("id,data").like("id", "sys-%");
  for (const t of e || []) S.templates.set(t.id, { id: t.id, ...(t.data || {}) });
}
async function sysZaai(e) {
  const t = await api("/api/mail?f=sysSjablonen", { method: "POST", body: JSON.stringify(e ? { herstel: e } : {}) });
  return (await sysLaad(), t);
}
const sysTpl = (e) => (e && e.tplId && String(e.tplId).startsWith("sys-") ? S.templates.get(e.tplId) : null);
function sysVul(e, t) {
  let n = String(e || "");
  const a = (r) => r == null || r === !1 || r === "" || r === 0;
  for (let r = 0; r < 3; r++)
    n = n
      .replace(/\{als:(\w+)\}([\s\S]*?)\{\/als:\1\}/g, (s, i, l) => (a(t[i]) ? "" : l))
      .replace(/\{niet:(\w+)\}([\s\S]*?)\{\/niet:\1\}/g, (s, i, l) => (a(t[i]) ? l : ""));
  return (
    (n = n.replace(/<(p|div)(\s[^>]*)?>\s*(?:<br\s*\/?>\s*)*\{(\w+)\}\s*(?:<br\s*\/?>\s*)*<\/\1>/gi, (r, s, i, l) =>
      l in t ? (a(t[l]) ? "" : String(t[l])) : r,
    )),
    (n = n.replace(/\{(\w+)\}/g, (r, s) => (s in t ? (a(t[s]) ? "" : String(t[s])) : r))),
    n.replace(/<p(\s[^>]*)?>\s*(<br\s*\/?>)?\s*<\/p>/gi, "")
  );
}
function sysVoorbeeld(e) {
  const t = { ...(e.voorbeeld || {}) };
  for (const [n, a] of e.velden || [])
    if (!(n in t)) {
      const r =
        /^(gegevens|betaling|betalen|factuur|aanmaning|overschrijving|knop_|lijst|straten|details|antwoord|qr_codes|bestelling|cadeau|kinderen|nieuwe_punten|aanwezigheid|volgende$|bijbetaling|cadeaus|levering|info|opmerking|boodschap|korting|samen|wijzigen|extra_tekst)/.test(
          n,
        );
      t[n] =
        sysVbBlok(n, a, t, e) ||
        (r
          ? `<div style="margin:6px 0 16px;padding:12px 14px;border:1.5px dashed #c8c9cc;border-radius:8px;background:#fafafa;color:#686b71;font-size:13.5px">${esc(a)}</div>`
          : `[${esc(a)}]`);
    }
  return t;
}
{
  const e = mlVanTpl;
  mlVanTpl = function (t) {
    const n = e.apply(this, arguments);
    return (t && t.sys && ((n.sys = t.sys), (n.categorie = SYS_CAT)), n);
  };
}
{
  const e = mlEditor;
  mlEditor = function (t) {
    const n = sysTpl(t);
    if (!n) return e.apply(this, arguments);
    const a = ML_VELDEN.splice(0, ML_VELDEN.length);
    ML_VELDEN.push(["Velden van deze mail", (n.velden || []).map(([r, s]) => [r, s])]);
    try {
      return e.apply(this, arguments).replace(/<span class="help">[\s\S]*?<\/span>\s*$/, "");
    } finally {
      ML_VELDEN.splice(0, ML_VELDEN.length, ...a);
    }
  };
}
{
  const e = mailPreview;
  mailPreview = function () {
    const t = mailState(),
      n = sysTpl(t);
    if (!n) return e.apply(this, arguments);
    const a = $("#mlFrame"),
      r = $("#mHead");
    if (!a) return;
    const s = $("#mlEd"),
      i = s ? s.innerHTML : t.body,
      l = sysVoorbeeld(n);
    r.innerHTML = `<div class="ml-meta"><div><span>Aan</span><b class="trunc">Voorbeeld</b></div><div><span>Onderwerp</span><b class="trunc">${esc(
      sysVul(t.onderwerp, l)
        .replace(/<[^>]+>/g, "")
        .replace(/&amp;/g, "&"),
    )}</b></div></div>`;
    const o = mlKader(sysKop(n.sys || String(t.tplId).slice(4), l) + mlStijl(mlModern(sysVul(i, l)))).replace(
      "<head>",
      '<head><base target="_blank">',
    );
    ((a.onload = () => {
      try {
        const d = a.contentDocument.documentElement;
        a.style.height = Math.max(320, d.scrollHeight + 4) + "px";
      } catch {}
    }),
      (a.srcdoc = o));
  };
}
{
  const e = mlBewaar;
  mlBewaar = async function (t) {
    const n = MAIL,
      a = sysTpl(n);
    if (!a || t) return e.apply(this, arguments);
    const r = $("#mlEd");
    (r && (n.body = r.innerHTML),
      await write("templates", n.tplId, {
        ...stripId(a),
        onderwerp: n.onderwerp,
        body: n.body,
        opmaak: "huisstijl",
        isHtml: !0,
        categorie: SYS_CAT,
        gewijzigd: new Date().toISOString(),
        door: ME_NAME || "",
      }),
      (n.dirty = !1),
      toast("Sjabloon bewaard. De automatische mail gebruikt vanaf nu deze tekst."),
      render(!0));
  };
}
{
  const e = VIEWS.mails,
    t = function () {
      const n = e.apply(this, arguments);
      return (
        !SYS_GEZAAID &&
          canWrite &&
          ((SYS_GEZAAID = !0),
          sysZaai()
            .then((a) => {
              route() === "mails" && a && a.aangemaakt && renderBody();
            })
            .catch((a) => console.warn("sjablonen", a))),
        n
      );
    };
  (Object.assign(t, e), (VIEWS.mails = t));
}
{
  const e = moOpstel;
  moOpstel = function (t) {
    const n = sysTpl(t);
    if (!n) return e.apply(this, arguments);
    const a = canWrite ? "" : " disabled",
      r = `<div class="mo-bk">${canWrite ? '<button class="btn primary" data-act="mlSave">Bewaren</button><button class="btn" data-act="sysHerstel">Standaardtekst terugzetten</button>' : ""}<span class="grow"></span><span class="ml-dirty" id="mlDirty">${t.dirty ? "Niet bewaard" : ""}</span></div>`,
      s = `<div class="mo-vl"><div class="mo-r"><span class="mo-l">Mail</span><span class="mo-v"><b>${esc(n.naam || "")}</b></span></div>
    <div class="mo-r"><span class="mo-l">Wanneer</span><span class="mo-v muted">${esc(n.wanneer || "Deze mail vertrekt automatisch.")}${n.gewijzigd ? ` · aangepast op ${esc(fmtDate(String(n.gewijzigd).slice(0, 10)))}${n.door ? " door " + esc(n.door) : ""}` : ""}</span></div>
    <div class="mo-r"><label class="mo-l" for="mOnd">Onderwerp</label><input id="mOnd" class="mo-v mo-ond" data-mlv="onderwerp" value="${esc(t.onderwerp)}"${a}></div></div>`;
    return `<div class="mo-op met-pv"><div class="panel mo-ed">${r}${s}<div class="mo-inh">${mlEditor(t)}</div></div>
    <div class="panel mo-pv"><div class="panel-h"><h2>Voorbeeld</h2></div><div class="panel-b stack" style="gap:10px"><div class="ml-head" id="mHead"></div><div class="ml-prev"><iframe id="mlFrame" title="Voorbeeld van de mail" sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox"></iframe></div></div></div></div>`;
  };
}
(document.addEventListener(
  "click",
  (e) => {
    if (!e.target.closest('[data-act="sysHerstel"]')) return;
    e.stopPropagation();
    const n = MAIL,
      a = sysTpl(n);
    a &&
      confirmBox(
        `De tekst van <b>${esc(a.naam)}</b> terugzetten naar de standaardtekst? Je aanpassingen gaan verloren.`,
        "Terugzetten",
        async () => {
          try {
            (await sysZaai(a.sys), (MAIL = mlVanTpl(S.templates.get(n.tplId))), toast("Standaardtekst teruggezet."), render(!0));
          } catch (r) {
            toast("Terugzetten lukte niet: " + (r.message || r), !0);
          }
        },
      );
  },
  !0,
),
  (moSjablonen = function (e) {
    const t = mlTpls(),
      n = [...new Set([...ML_CATS, ...t.map((r) => r.categorie || "Algemeen")])].filter((r) =>
        t.some((s) => (s.categorie || "Algemeen") === r),
      ),
      a = new Set(Array.isArray(UI.moDicht) ? UI.moDicht : [SYS_CAT]);
    return n
      .map((r) => {
        const s = t.filter((l) => (l.categorie || "Algemeen") === r),
          i = !a.has(r) || s.some((l) => l.id === e.tplId);
        return `<button type="button" class="mo-sc mo-sck" data-mosc="${esc(r)}" aria-expanded="${i}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>${esc(r)}<small>${s.length}</small></button><div class="mo-scl"${i ? "" : " hidden"}>${s.map((l) => `<button type="button" class="mo-si${MO.view === "nieuw" && l.id === e.tplId ? " on" : ""}" data-mo="tpl" data-id="${esc(l.id)}" title="${esc(l.onderwerp || "")}">${esc(l.naam || "Zonder naam")}</button>`).join("")}</div>`;
      })
      .join("");
  }),
  document.addEventListener(
    "click",
    (e) => {
      const t = e.target.closest("[data-mosc]");
      if (!t) return;
      (e.preventDefault(), e.stopPropagation());
      const n = t.dataset.mosc,
        a = new Set(Array.isArray(UI.moDicht) ? UI.moDicht : [SYS_CAT]),
        r = t.getAttribute("aria-expanded") === "true";
      (r ? a.add(n) : a.delete(n), (UI.moDicht = [...a]), saveUI(), t.setAttribute("aria-expanded", String(!r)));
      const s = t.nextElementSibling;
      s && (s.hidden = r);
    },
    !0,
  ));
{
  const e = document.createElement("style");
  ((e.textContent =
    '.mo-sck{display:flex;align-items:center;gap:6px;width:100%;border:0;background:none;cursor:pointer;text-align:left;font:inherit;font-size:11.5px;color:var(--muted);padding:8px 10px 4px;border-radius:6px}.mo-sck:hover{color:var(--ink)}.mo-sck svg{width:12px;height:12px;stroke:currentColor;fill:none;stroke-width:2.4;flex:none;transition:transform .15s}.mo-sck[aria-expanded="true"] svg{transform:rotate(90deg)}.mo-sck small{margin-left:auto;font-size:11px;opacity:.8}.mo-scl[hidden]{display:none!important}'),
    document.head.appendChild(e));
}
const SYS_KOP = {
  "banket-bevestiging": ["Bevestiging", "Banket {jaar}"],
  "banket-inschrijven": ["Inschrijving", "Banket {jaar}"],
  "herinnering-banket": ["Herinnering", "Banket {jaar}"],
  "banket-bijbetaling": ["Nog te betalen", "Banket {jaar}"],
  "lid-bevestiging": ["Welkom", "Lidmaatschap {jaar}"],
  "herinnering-lidgeld": ["Herinnering", "Lidgeld {jaar}"],
  "betaling-ontvangen": ["Betaling", "Betaling ontvangen"],
  "kinderfeest-bevestiging": ["Bevestiging", "Kinderfeest {jaar}"],
  "kinderfeest-cadeaukeuze": ["Kinderfeest {jaar}", "Cadeaukeuze ontvangen"],
  "kinderfeest-cadeau-online": ["Kinderfeest {jaar}", "Kies het cadeau"],
  "kinderfeest-voorraad": ["Kinderfeest", "Cadeau niet meer op voorraad"],
  "kinderfeest-invullink": ["Kinderfeest {jaar}", "Inschrijving"],
  "familiedag-bevestiging": ["Bevestiging", "{titel}"],
  "pontoise-uitnodiging": ["Uitnodiging", "Pontoise {jaar}"],
  "pontoise-bevestiging": ["Kandidatuur", "Pontoise {jaar}"],
  "pontoise-melding": ["Nieuwe kandidaat", "Pontoise {jaar}"],
  "uitnodiging-banket": ["Uitnodiging", "Banket {jaar}"],
  "uitnodiging-kinderfeest": ["Uitnodiging", "Kinderfeest {jaar}"],
  "uitnodiging-familiedag": ["Uitnodiging", "{titel}"],
  "visite-invitation": ["Invitation", "Visite à Alost {jaar}"],
  "visite-confirmation": ["Confirmation", "Visite à Alost {jaar}"],
  "visite-melding": ["Pontoise", "Bezoek {jaar}"],
  "fuif-tickets": ["Tickets", "{fuif}"],
  "fuif-sponsoruitnodiging": ["Uitnodiging", "{fuif}"],
  "fuif-genodigde": ["Uitnodiging", "{fuif}"],
  factuur: ["Factuur", "Factuur {nr}"],
  "factuur-herinnering": ["Herinnering", "Factuur {nr}"],
  "factuur-aanmaning": ["Aanmaning", "Factuur {nr}"],
  "factuur-betaald": ["Betaling ontvangen", "Factuur {nr}"],
  creditnota: ["Creditnota", "Creditnota {nr}"],
  "sponsor-bevestiging": ["Sponsoring", "Kalender {kalenderjaar}"],
  "sponsor-melding": ["Sponsoring", "Nieuwe sponsor"],
  "sponsor-betaald": ["Sponsoring", "Betaling ontvangen"],
  sponsorbevestiging: ["Sponsoring", "Sponsorbevestiging {nr}"],
  goudstatus: ["Puntensysteem", "Proficiat met je goudstatus"],
  punten: ["Puntensysteem", "Jouw punten in {jaar}"],
  "ronde-reservatie": ["Kalenderronde", "Reservatie bevestigd"],
  "ronde-reservatie-herinnering": ["Herinnering", "Kalenderronde {jaar}"],
  "kalender-herinnering": ["Herinnering", "Kalenders {jaar}"],
  "huur-login": ["Huurwinkel", "Jouw persoonlijke link"],
  "huur-tebetalen": ["Nog te betalen", "Materiaalverhuur"],
  "huur-melding": ["Nieuwe reservatie", "Materiaalverhuur"],
  "huur-geannuleerd": ["Geannuleerd", "Materiaalverhuur"],
  "huur-betaald": ["Reservatie bevestigd", "Materiaalverhuur"],
  "huur-betaalherinnering": ["Herinnering", "Materiaalverhuur"],
  "huur-herinnering": ["Herinnering", "Materiaalverhuur"],
  "huur-afgerond": ["Bedankt", "Materiaalverhuur"],
  "album-nieuw": ["Nieuw fotoalbum", "{titel}"],
  "albums-login": ["Persoonlijke link", "Fotoalbums"],
  "shop-bevestiging": ["Webshop", "Bevestiging bestelling"],
  "shop-verzonden": ["Webshop", "Bestelling verzonden"],
  "shop-klaar": ["Webshop", "Bestelling ligt klaar"],
  "vergadering-herinnering": ["Vergadering", "{titel}"],
  "vergadering-verslag": ["Verslag", "{titel}"],
  toegang: ["Beheeromgeving", "Toegang tot VBHA Beheer"],
  "onkosten-link": ["Onkosten", "Onkosten terugvragen"],
  "terugbetaling-iban": ["Terugbetaling", "Rekeningnummer opvragen"],
  "onkosten-boekhouding": ["Boekhouding", "Nieuwe onkostennota"],
  betaalwacht: ["Boekhouding", "Te verwerken betalingen"],
  "factuur-vervalt": ["Boekhouding", "Facturen die binnenkort vervallen"],
};
function sysKop(e, t) {
  const n = SYS_KOP[e];
  if (!n) return "";
  const a = (s) =>
      String(s || "")
        .replace(/<[^>]+>/g, "")
        .replace(/\{[\w:\/]+\}/g, "")
        .replace(/\[[^\]]*\]/g, "")
        .replace(/\s+/g, " ")
        .trim(),
    r = a(sysVul(n[1], t)) || a(n[1].replace(/\{[^}]*\}/g, ""));
  return mlKopHtml(a(sysVul(n[0], t)), r.charAt(0).toUpperCase() + r.slice(1));
}
const SYS_VB = {
  gegevens: `<table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;color:#18191C;line-height:1.45;border-collapse:collapse"><tr><td class="vb-l" style="padding:8px 14px 8px 0;border-top:1px solid #E6E4E1;color:#6F7278;vertical-align:top;white-space:nowrap;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45">Wanneer</td><td style="padding:8px 0;border-top:1px solid #E6E4E1;vertical-align:top;text-align:right;word-break:break-word;overflow-wrap:anywhere;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45;color:#18191C">Zaterdag 12 december 2026 om 19u00</td></tr><tr><td class="vb-l" style="padding:8px 14px 8px 0;border-top:1px solid #E6E4E1;color:#6F7278;vertical-align:top;white-space:nowrap;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45">Waar</td><td style="padding:8px 0;border-top:1px solid #E6E4E1;vertical-align:top;text-align:right;word-break:break-word;overflow-wrap:anywhere;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45;color:#18191C">Feestzaal De Snip, Moorsel</td></tr><tr><td class="vb-l" style="padding:8px 14px 8px 0;border-top:1px solid #E6E4E1;color:#6F7278;vertical-align:top;white-space:nowrap;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45">Op naam van</td><td style="padding:8px 0;border-top:1px solid #E6E4E1;vertical-align:top;text-align:right;word-break:break-word;overflow-wrap:anywhere;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45;color:#18191C">Peeters Jan</td></tr><tr><td class="vb-l" style="padding:8px 14px 8px 0;border-top:1px solid #E6E4E1;color:#6F7278;vertical-align:top;white-space:nowrap;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45">Personen</td><td style="padding:8px 0;border-top:1px solid #E6E4E1;vertical-align:top;text-align:right;word-break:break-word;overflow-wrap:anywhere;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45;color:#18191C">2</td></tr><tr><td class="vb-l" style="padding:8px 14px 8px 0;border-top:1px solid #E6E4E1;color:#6F7278;vertical-align:top;white-space:nowrap;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45">Bedrag</td><td style="padding:8px 0;border-top:1px solid #E6E4E1;vertical-align:top;text-align:right;word-break:break-word;overflow-wrap:anywhere;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45;color:#18191C"><b>€65,00</b></td></tr></table>`,
  bestelling: `<table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;color:#18191C;line-height:1.45;border-collapse:collapse"><tr><td class="vb-l" style="padding:8px 14px 8px 0;border-top:1px solid #E6E4E1;color:#6F7278;vertical-align:top;white-space:nowrap;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45">2 × VBHA-mok</td><td style="padding:8px 0;border-top:1px solid #E6E4E1;vertical-align:top;text-align:right;word-break:break-word;overflow-wrap:anywhere;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45;color:#18191C">€20,00</td></tr><tr><td class="vb-l" style="padding:8px 14px 8px 0;border-top:1px solid #E6E4E1;color:#6F7278;vertical-align:top;white-space:nowrap;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45">1 × Brandweerkalender 2027</td><td style="padding:8px 0;border-top:1px solid #E6E4E1;vertical-align:top;text-align:right;word-break:break-word;overflow-wrap:anywhere;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45;color:#18191C">€10,00</td></tr><tr><td class="vb-l" style="padding:8px 14px 8px 0;border-top:1px solid #E6E4E1;color:#6F7278;vertical-align:top;white-space:nowrap;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45">Totaal</td><td style="padding:8px 0;border-top:1px solid #E6E4E1;vertical-align:top;text-align:right;word-break:break-word;overflow-wrap:anywhere;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45;color:#18191C"><b>€30,00</b></td></tr></table>`,
  lijst: `<table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;color:#18191C;line-height:1.45;border-collapse:collapse"><tr><td class="vb-l" style="padding:8px 14px 8px 0;border-top:1px solid #E6E4E1;color:#6F7278;vertical-align:top;white-space:nowrap;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45">Bakkerij Peeters</td><td style="padding:8px 0;border-top:1px solid #E6E4E1;vertical-align:top;text-align:right;word-break:break-word;overflow-wrap:anywhere;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45;color:#18191C">€250,00</td></tr><tr><td class="vb-l" style="padding:8px 14px 8px 0;border-top:1px solid #E6E4E1;color:#6F7278;vertical-align:top;white-space:nowrap;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45">Garage Van Damme</td><td style="padding:8px 0;border-top:1px solid #E6E4E1;vertical-align:top;text-align:right;word-break:break-word;overflow-wrap:anywhere;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45;color:#18191C">€500,00</td></tr><tr><td class="vb-l" style="padding:8px 14px 8px 0;border-top:1px solid #E6E4E1;color:#6F7278;vertical-align:top;white-space:nowrap;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45">Totaal</td><td style="padding:8px 0;border-top:1px solid #E6E4E1;vertical-align:top;text-align:right;word-break:break-word;overflow-wrap:anywhere;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45;color:#18191C"><b>€750,00</b></td></tr></table>`,
  betaling: `<table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="margin:6px 0 20px;border-collapse:separate"><tr><td class="vb-k" bgcolor="#F3F3F2" style="padding:14px 16px 10px;border:1px solid #E6E4E1;border-radius:12px;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:15px;color:#18191C;line-height:1.55"><h2 style="font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;color:#18191C;font-size:17px;line-height:1.25;font-weight:bold;margin:0 0 8px;padding:1px 0 1px 10px;border-left:3px solid #C0161F">Nog te betalen</h2><table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;color:#18191C;line-height:1.45;border-collapse:collapse"><tr><td class="vb-l" style="padding:8px 14px 8px 0;border-top:1px solid #E6E4E1;color:#6F7278;vertical-align:top;white-space:nowrap;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45">Bedrag</td><td style="padding:8px 0;border-top:1px solid #E6E4E1;vertical-align:top;text-align:right;word-break:break-word;overflow-wrap:anywhere;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45;color:#18191C"><b>€65,00</b></td></tr><tr><td class="vb-l" style="padding:8px 14px 8px 0;border-top:1px solid #E6E4E1;color:#6F7278;vertical-align:top;white-space:nowrap;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45">Rekening</td><td style="padding:8px 0;border-top:1px solid #E6E4E1;vertical-align:top;text-align:right;word-break:break-word;overflow-wrap:anywhere;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45;color:#18191C"><b>BE00 0000 0000 0000</b></td></tr><tr><td class="vb-l" style="padding:8px 14px 8px 0;border-top:1px solid #E6E4E1;color:#6F7278;vertical-align:top;white-space:nowrap;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45">Begunstigde</td><td style="padding:8px 0;border-top:1px solid #E6E4E1;vertical-align:top;text-align:right;word-break:break-word;overflow-wrap:anywhere;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45;color:#18191C">Vriendenkring Brandweer Hoofdpost Aalst</td></tr><tr><td class="vb-l" style="padding:8px 14px 8px 0;border-top:1px solid #E6E4E1;color:#6F7278;vertical-align:top;white-space:nowrap;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45">Mededeling</td><td style="padding:8px 0;border-top:1px solid #E6E4E1;vertical-align:top;text-align:right;word-break:break-word;overflow-wrap:anywhere;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45;color:#18191C"><b>Peeters Jan Banket 2026</b></td></tr><tr><td class="vb-l" style="padding:8px 14px 8px 0;border-top:1px solid #E6E4E1;color:#6F7278;vertical-align:top;white-space:nowrap;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45">Te betalen vóór</td><td style="padding:8px 0;border-top:1px solid #E6E4E1;vertical-align:top;text-align:right;word-break:break-word;overflow-wrap:anywhere;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45;color:#18191C"><b>Dinsdag 1 december 2026</b></td></tr></table></td></tr></table><table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="margin:6px 0 20px"><tr><td align="center" bgcolor="#C0161F" style="border-radius:10px"><!--[if mso]><v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" href="#" style="height:46px;v-text-anchor:middle;width:540px" arcsize="22%" stroke="f" fillcolor="#C0161F"><w:anchorlock/><center style="color:#ffffff;font-family:Arial,sans-serif;font-size:16px;font-weight:bold">Liever online betalen met Bancontact</center></v:roundrect><![endif]--><!--[if !mso]><!--><a href="#" target="_blank" style="font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;display:block;padding:13px 16px;font-size:16px;font-weight:bold;line-height:20px;color:#ffffff;text-align:center;text-decoration:none;border-radius:10px;background:#C0161F">Liever online betalen met Bancontact</a><!--<![endif]--></td></tr></table>`,
  betaald: `<table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="margin:6px 0 20px;border-collapse:separate"><tr><td class="vb-k" bgcolor="#F3F3F2" style="padding:14px 16px 10px;border:1px solid #E6E4E1;border-radius:12px;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:15px;color:#18191C;line-height:1.55"><h2 style="font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;color:#18191C;font-size:17px;line-height:1.25;font-weight:bold;margin:0 0 8px;padding:1px 0 1px 10px;border-left:3px solid #168447">Betaling ontvangen</h2><table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;color:#18191C;line-height:1.45;border-collapse:collapse"><tr><td class="vb-l" style="padding:8px 14px 8px 0;border-top:1px solid #E6E4E1;color:#6F7278;vertical-align:top;white-space:nowrap;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45">Bedrag</td><td style="padding:8px 0;border-top:1px solid #E6E4E1;vertical-align:top;text-align:right;word-break:break-word;overflow-wrap:anywhere;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45;color:#18191C"><b>€65,00</b></td></tr><tr><td class="vb-l" style="padding:8px 14px 8px 0;border-top:1px solid #E6E4E1;color:#6F7278;vertical-align:top;white-space:nowrap;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45">Betaald via</td><td style="padding:8px 0;border-top:1px solid #E6E4E1;vertical-align:top;text-align:right;word-break:break-word;overflow-wrap:anywhere;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45;color:#18191C">Bancontact</td></tr><tr><td class="vb-l" style="padding:8px 14px 8px 0;border-top:1px solid #E6E4E1;color:#6F7278;vertical-align:top;white-space:nowrap;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45">Betaald op</td><td style="padding:8px 0;border-top:1px solid #E6E4E1;vertical-align:top;text-align:right;word-break:break-word;overflow-wrap:anywhere;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45;color:#18191C">Zaterdag 7 november 2026</td></tr></table><p style="margin:10px 0 0;font-size:13.5px;color:#666666">Je hoeft niets meer te doen.</p></td></tr></table>`,
  knop: `<table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="margin:6px 0 20px"><tr><td align="center" bgcolor="#C0161F" style="border-radius:10px"><!--[if mso]><v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" href="#" style="height:46px;v-text-anchor:middle;width:540px" arcsize="22%" stroke="f" fillcolor="#C0161F"><w:anchorlock/><center style="color:#ffffff;font-family:Arial,sans-serif;font-size:16px;font-weight:bold">@@LABEL@@</center></v:roundrect><![endif]--><!--[if !mso]><!--><a href="#" target="_blank" style="font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;display:block;padding:13px 16px;font-size:16px;font-weight:bold;line-height:20px;color:#ffffff;text-align:center;text-decoration:none;border-radius:10px;background:#C0161F">@@LABEL@@</a><!--<![endif]--></td></tr></table>`,
  aanwezigheid: `<table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;color:#18191C;line-height:1.45;border-collapse:collapse"><tr><td class="vb-l" style="padding:8px 14px 8px 0;border-top:1px solid #E6E4E1;color:#6F7278;vertical-align:top;white-space:nowrap;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45">Aanwezig</td><td style="padding:8px 0;border-top:1px solid #E6E4E1;vertical-align:top;text-align:right;word-break:break-word;overflow-wrap:anywhere;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45;color:#18191C">Jan, Piet, An, Tom</td></tr><tr><td class="vb-l" style="padding:8px 14px 8px 0;border-top:1px solid #E6E4E1;color:#6F7278;vertical-align:top;white-space:nowrap;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45">Verontschuldigd</td><td style="padding:8px 0;border-top:1px solid #E6E4E1;vertical-align:top;text-align:right;word-break:break-word;overflow-wrap:anywhere;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45;color:#18191C">Els</td></tr></table>`,
  details: `<table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;color:#18191C;line-height:1.45;border-collapse:collapse"><tr><td class="vb-l" style="padding:8px 14px 8px 0;border-top:1px solid #E6E4E1;color:#6F7278;vertical-align:top;white-space:nowrap;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45">Wanneer</td><td style="padding:8px 0;border-top:1px solid #E6E4E1;vertical-align:top;text-align:right;word-break:break-word;overflow-wrap:anywhere;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45;color:#18191C">Maandag 7 december 2026 om 20u00</td></tr><tr><td class="vb-l" style="padding:8px 14px 8px 0;border-top:1px solid #E6E4E1;color:#6F7278;vertical-align:top;white-space:nowrap;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45">Waar</td><td style="padding:8px 0;border-top:1px solid #E6E4E1;vertical-align:top;text-align:right;word-break:break-word;overflow-wrap:anywhere;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45;color:#18191C">Kazerne Aalst, vergaderzaal</td></tr></table>`,
  g_kinderfeest: `<table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;color:#18191C;line-height:1.45;border-collapse:collapse"><tr><td class="vb-l" style="padding:8px 14px 8px 0;border-top:1px solid #E6E4E1;color:#6F7278;vertical-align:top;white-space:nowrap;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45">Wanneer</td><td style="padding:8px 0;border-top:1px solid #E6E4E1;vertical-align:top;text-align:right;word-break:break-word;overflow-wrap:anywhere;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45;color:#18191C">Zaterdag 19 december 2026 om 14u30</td></tr><tr><td class="vb-l" style="padding:8px 14px 8px 0;border-top:1px solid #E6E4E1;color:#6F7278;vertical-align:top;white-space:nowrap;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45">Waar</td><td style="padding:8px 0;border-top:1px solid #E6E4E1;vertical-align:top;text-align:right;word-break:break-word;overflow-wrap:anywhere;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45;color:#18191C">VTI Aalst</td></tr><tr><td class="vb-l" style="padding:8px 14px 8px 0;border-top:1px solid #E6E4E1;color:#6F7278;vertical-align:top;white-space:nowrap;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45">Kinderen</td><td style="padding:8px 0;border-top:1px solid #E6E4E1;vertical-align:top;text-align:right;word-break:break-word;overflow-wrap:anywhere;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45;color:#18191C">Lotte (6 j), Wout (4 j)</td></tr></table>`,
  g_sponsor: `<table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;color:#18191C;line-height:1.45;border-collapse:collapse"><tr><td class="vb-l" style="padding:8px 14px 8px 0;border-top:1px solid #E6E4E1;color:#6F7278;vertical-align:top;white-space:nowrap;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45">Bedrijf</td><td style="padding:8px 0;border-top:1px solid #E6E4E1;vertical-align:top;text-align:right;word-break:break-word;overflow-wrap:anywhere;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45;color:#18191C">Bakkerij Peeters</td></tr><tr><td class="vb-l" style="padding:8px 14px 8px 0;border-top:1px solid #E6E4E1;color:#6F7278;vertical-align:top;white-space:nowrap;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45">Formule</td><td style="padding:8px 0;border-top:1px solid #E6E4E1;vertical-align:top;text-align:right;word-break:break-word;overflow-wrap:anywhere;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45;color:#18191C">Logo op de kalender</td></tr><tr><td class="vb-l" style="padding:8px 14px 8px 0;border-top:1px solid #E6E4E1;color:#6F7278;vertical-align:top;white-space:nowrap;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45">Bedrag</td><td style="padding:8px 0;border-top:1px solid #E6E4E1;vertical-align:top;text-align:right;word-break:break-word;overflow-wrap:anywhere;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45;color:#18191C"><b>€250,00</b></td></tr></table>`,
  g_fuif: `<table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;color:#18191C;line-height:1.45;border-collapse:collapse"><tr><td class="vb-l" style="padding:8px 14px 8px 0;border-top:1px solid #E6E4E1;color:#6F7278;vertical-align:top;white-space:nowrap;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45">Tickets</td><td style="padding:8px 0;border-top:1px solid #E6E4E1;vertical-align:top;text-align:right;word-break:break-word;overflow-wrap:anywhere;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45;color:#18191C">2 × Inkom</td></tr><tr><td class="vb-l" style="padding:8px 14px 8px 0;border-top:1px solid #E6E4E1;color:#6F7278;vertical-align:top;white-space:nowrap;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45">Drankkaarten</td><td style="padding:8px 0;border-top:1px solid #E6E4E1;vertical-align:top;text-align:right;word-break:break-word;overflow-wrap:anywhere;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45;color:#18191C">1 × €20</td></tr><tr><td class="vb-l" style="padding:8px 14px 8px 0;border-top:1px solid #E6E4E1;color:#6F7278;vertical-align:top;white-space:nowrap;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45">Totaal</td><td style="padding:8px 0;border-top:1px solid #E6E4E1;vertical-align:top;text-align:right;word-break:break-word;overflow-wrap:anywhere;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45;color:#18191C"><b>€30,00</b></td></tr></table>`,
  g_lid: `<table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;color:#18191C;line-height:1.45;border-collapse:collapse"><tr><td class="vb-l" style="padding:8px 14px 8px 0;border-top:1px solid #E6E4E1;color:#6F7278;vertical-align:top;white-space:nowrap;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45">Naam</td><td style="padding:8px 0;border-top:1px solid #E6E4E1;vertical-align:top;text-align:right;word-break:break-word;overflow-wrap:anywhere;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45;color:#18191C">Peeters Jan</td></tr><tr><td class="vb-l" style="padding:8px 14px 8px 0;border-top:1px solid #E6E4E1;color:#6F7278;vertical-align:top;white-space:nowrap;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45">Categorie</td><td style="padding:8px 0;border-top:1px solid #E6E4E1;vertical-align:top;text-align:right;word-break:break-word;overflow-wrap:anywhere;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45;color:#18191C">Vrijwilligers</td></tr><tr><td class="vb-l" style="padding:8px 14px 8px 0;border-top:1px solid #E6E4E1;color:#6F7278;vertical-align:top;white-space:nowrap;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45">Lidgeld</td><td style="padding:8px 0;border-top:1px solid #E6E4E1;vertical-align:top;text-align:right;word-break:break-word;overflow-wrap:anywhere;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45;color:#18191C"><b>€30,00</b></td></tr></table>`,
  g_onkosten: `<table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;color:#18191C;line-height:1.45;border-collapse:collapse"><tr><td class="vb-l" style="padding:8px 14px 8px 0;border-top:1px solid #E6E4E1;color:#6F7278;vertical-align:top;white-space:nowrap;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45">Naam</td><td style="padding:8px 0;border-top:1px solid #E6E4E1;vertical-align:top;text-align:right;word-break:break-word;overflow-wrap:anywhere;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45;color:#18191C">Peeters Jan</td></tr><tr><td class="vb-l" style="padding:8px 14px 8px 0;border-top:1px solid #E6E4E1;color:#6F7278;vertical-align:top;white-space:nowrap;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45">Reden</td><td style="padding:8px 0;border-top:1px solid #E6E4E1;vertical-align:top;text-align:right;word-break:break-word;overflow-wrap:anywhere;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45;color:#18191C">Drank banket</td></tr><tr><td class="vb-l" style="padding:8px 14px 8px 0;border-top:1px solid #E6E4E1;color:#6F7278;vertical-align:top;white-space:nowrap;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45">Bedrag</td><td style="padding:8px 0;border-top:1px solid #E6E4E1;vertical-align:top;text-align:right;word-break:break-word;overflow-wrap:anywhere;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45;color:#18191C"><b>€45,00</b></td></tr></table>`,
  g_familiedag: `<table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;color:#18191C;line-height:1.45;border-collapse:collapse"><tr><td class="vb-l" style="padding:8px 14px 8px 0;border-top:1px solid #E6E4E1;color:#6F7278;vertical-align:top;white-space:nowrap;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45">Wanneer</td><td style="padding:8px 0;border-top:1px solid #E6E4E1;vertical-align:top;text-align:right;word-break:break-word;overflow-wrap:anywhere;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45;color:#18191C">Zondag 6 september 2026</td></tr><tr><td class="vb-l" style="padding:8px 14px 8px 0;border-top:1px solid #E6E4E1;color:#6F7278;vertical-align:top;white-space:nowrap;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45">Op naam van</td><td style="padding:8px 0;border-top:1px solid #E6E4E1;vertical-align:top;text-align:right;word-break:break-word;overflow-wrap:anywhere;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45;color:#18191C">Peeters Jan</td></tr><tr><td class="vb-l" style="padding:8px 14px 8px 0;border-top:1px solid #E6E4E1;color:#6F7278;vertical-align:top;white-space:nowrap;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45">Personen</td><td style="padding:8px 0;border-top:1px solid #E6E4E1;vertical-align:top;text-align:right;word-break:break-word;overflow-wrap:anywhere;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45;color:#18191C">4</td></tr></table>`,
  overschrijving: `<table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;color:#18191C;line-height:1.45;border-collapse:collapse"><tr><td class="vb-l" style="padding:8px 14px 8px 0;border-top:1px solid #E6E4E1;color:#6F7278;vertical-align:top;white-space:nowrap;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45">Bedrag</td><td style="padding:8px 0;border-top:1px solid #E6E4E1;vertical-align:top;text-align:right;word-break:break-word;overflow-wrap:anywhere;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45;color:#18191C"><b>€65,00</b></td></tr><tr><td class="vb-l" style="padding:8px 14px 8px 0;border-top:1px solid #E6E4E1;color:#6F7278;vertical-align:top;white-space:nowrap;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45">Rekening</td><td style="padding:8px 0;border-top:1px solid #E6E4E1;vertical-align:top;text-align:right;word-break:break-word;overflow-wrap:anywhere;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45;color:#18191C"><b>BE00 0000 0000 0000</b></td></tr><tr><td class="vb-l" style="padding:8px 14px 8px 0;border-top:1px solid #E6E4E1;color:#6F7278;vertical-align:top;white-space:nowrap;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45">Begunstigde</td><td style="padding:8px 0;border-top:1px solid #E6E4E1;vertical-align:top;text-align:right;word-break:break-word;overflow-wrap:anywhere;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45;color:#18191C">Vriendenkring Brandweer Hoofdpost Aalst</td></tr><tr><td class="vb-l" style="padding:8px 14px 8px 0;border-top:1px solid #E6E4E1;color:#6F7278;vertical-align:top;white-space:nowrap;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45">Mededeling</td><td style="padding:8px 0;border-top:1px solid #E6E4E1;vertical-align:top;text-align:right;word-break:break-word;overflow-wrap:anywhere;font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.45;color:#18191C"><b>Peeters Jan Banket 2026</b></td></tr></table>`,
};
function sysVbBlok(e, t, n, a) {
  const r = sysVbBlok0(e, t, n, a);
  if (!r) return r;
  let s = r;
  return (
    n.bedrag && (s = s.split("€65,00").join(String(n.bedrag))),
    n.mededeling && (s = s.split("Peeters Jan Banket 2026").join(String(n.mededeling))),
    s
  );
}
function sysVbBlok0(e, t, n, a) {
  const r = String((a && a.sys) || "");
  if (/^knop_/.test(e))
    return SYS_VB.knop.replace(
      /@@LABEL@@/g,
      esc(((s) => s.charAt(0).toUpperCase() + s.slice(1))(String(t).replace(/^Knop[:\s-]*/i, "") || "Openen")),
    );
  if (/^overschrijving/.test(e)) return SYS_VB.overschrijving;
  if (/^(betaling|betalen)/.test(e)) return n.betaald ? SYS_VB.betaald : SYS_VB.betaling;
  if (/^bestelling/.test(e)) return SYS_VB.bestelling;
  if (/^lijst/.test(e)) return SYS_VB.lijst;
  if (/^aanwezigheid/.test(e)) return SYS_VB.aanwezigheid;
  if (/^details/.test(e)) return SYS_VB.details;
  if (/^gegevens/.test(e)) {
    const s = /kinderfeest/.test(r)
      ? "g_kinderfeest"
      : /sponsor/.test(r)
        ? "g_sponsor"
        : /fuif/.test(r)
          ? "g_fuif"
          : /^lid-/.test(r)
            ? "g_lid"
            : /onkosten|terugbetaling/.test(r)
              ? "g_onkosten"
              : /familiedag/.test(r)
                ? "g_familiedag"
                : "gegevens";
    return SYS_VB[s];
  }
  return /^(levering|info|opmerking|boodschap|extra_tekst|samen|wijzigen)/.test(e)
    ? `<p style="margin:0 0 16px;color:#6F7278;font-style:italic">${esc(t)}</p>`
    : "";
}
{
  const e = VIEWS.kalfin;
  VIEWS.kalfin = function () {
    const t = e.apply(this, arguments);
    return (
      (ROL_ECHT === "admin" || (canWrite && typeof kfFinMag == "function" && kfFinMag())) &&
        (t.actions =
          (t.actions || "") +
          '<button class="btn iconbtn" data-act="kalInst" title="Instellingen kalenders" aria-label="Instellingen kalenders">' +
          ic("instellingen") +
          "</button>"),
      t
    );
  };
  for (const t in e) VIEWS.kalfin[t] = e[t];
}
document.addEventListener(
  "click",
  (e) => {
    !e.target.closest('[data-act="kalInst"]') || !/^#kalfin/.test(location.hash || "") || (e.stopPropagation(), kalFinInst());
  },
  !0,
);
function kalFinMag() {
  return ROL_ECHT === "admin" || (canWrite && typeof kfFinMag == "function" && kfFinMag());
}
function kalFinInst() {
  const e = kalSz(),
    t = ROL_ECHT === "admin";
  (modal(
    "Instellingen kalenders",
    `<form id="kiForm" class="form">
      <div class="fld"><label for="kiVan">Kalenderseizoen vanaf (dd/mm)</label><input class="inp" id="kiVan" value="${esc(vwDM(e.van))}" inputmode="numeric"${t ? "" : " disabled"}></div>
      <div class="fld"><label for="kiTot">Kalenderseizoen tot (dd/mm, volgend jaar)</label><input class="inp" id="kiTot" value="${esc(vwDM(e.tot))}" inputmode="numeric"${t ? "" : " disabled"}></div>
</form>
    <div class="pi-sec" style="margin-top:18px"><h4>Bancontact-export</h4><label class="btn" style="cursor:pointer;align-self:flex-start">${ic("upload")}<span id="kiBcL">CSV opladen</span><input type="file" id="kiBc" accept=".csv,text/csv" hidden></label></div>`,
    t
      ? '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" type="submit" form="kiForm">Bewaren</button>'
      : '<button class="btn" data-act="closeModal">Sluiten</button>',
  ),
    ($("#kiBc").onchange = async (n) => {
      const a = n.target.files && n.target.files[0];
      if (!a) return;
      const r = $("#kiBcL");
      r.textContent = "Bezig…";
      try {
        const s = bcCsv(await a.text()).filter((l) => l.id);
        if (!s.length) throw new Error("Geen Bancontact-betalingen gevonden in dit bestand.");
        const i = await api("/api/mail?f=bcsplit", { method: "POST", body: JSON.stringify({ actie: "export", rijen: s }) });
        (toast(
          `${i.opgeslagen} betalingen ingelezen · ${i.gesplitst || 0} ${i.gesplitst === 1 ? "storting" : "stortingen"} opgesplitst` +
            (i.overgeslagen && i.overgeslagen.length ? ` · ${i.overgeslagen.length} niet (bedrag klopt niet)` : ""),
          !!(i.overgeslagen && i.overgeslagen.length),
        ),
          (r.textContent = "CSV opladen"),
          typeof KF < "u" && (KF.jaar = null));
      } catch (s) {
        ((r.textContent = "CSV opladen"), toast(s.message, !0));
      }
      n.target.value = "";
    }));
}
document.addEventListener("submit", async (e) => {
  if (e.target.id !== "kiForm") return;
  e.preventDefault();
  const t = vwMD($("#kiVan").value),
    n = vwMD($("#kiTot").value);
  if (!t || !n) return toast("Geef de datums in als dd/mm.", !0);
  try {
    (await write("config", "algemeen", { kalSeizoen: { van: t, tot: n } }, { merge: !0 }),
      typeof KF < "u" && (KF.jaar = null),
      closeModal(),
      toast("Bewaard."),
      renderBody());
  } catch (a) {
    toast(a.message, !0);
  }
});
const TF = { sel: null, t: null },
  TF_SLOT_TOE =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg>',
  TF_SLOT_OPEN =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 7.6-1.7"/></svg>',
  tfId = () => "tafels_" + JAAR,
  TF_MAX_TAFELS = 16,
  TF_MIN_CAP = 6,
  TF_MAX_CAP = 12,
  tfCfg = () => {
    const e = S.config.get(tfId()) || {};
    return {
      types: Array.isArray(e.types) && e.types.length ? e.types : [{ aantal: 10, cap: 10 }],
      tafels: Array.isArray(e.tafels) ? e.tafels : [],
      plaats: e.plaats && typeof e.plaats == "object" ? e.plaats : {},
    };
  },
  tfCat = (e) => {
    if (e.groep) return "Gasten";
    const t = (e.lidId && S.leden.get(e.lidId)) || bkLid(e);
    return (t && t.categorie) || "Andere";
  },
  tfOpm = (e) => {
    const t = String(e.opmerking1 != null ? e.opmerking1 : e.personen === 2 && !e.groep ? "" : e.opmerking || "").trim(),
      n = String(e.personen === 2 && !e.groep ? (e.opmerking2 != null ? e.opmerking2 : e.opmerking || "") : "").trim();
    return [t ? (e.personen === 2 ? "lid: " : "") + t : "", n ? "partner: " + n : ""].filter(Boolean).join(" · ");
  },
  tfO12 = (e) => [
    String(e.opmerking1 != null ? e.opmerking1 : e.personen === 2 && !e.groep ? "" : e.opmerking || "").trim(),
    String(e.personen === 2 && !e.groep ? (e.opmerking2 != null ? e.opmerking2 : e.opmerking || "") : "").trim(),
  ],
  TF_BLAD =
    '<svg class="tfi veg" viewBox="0 0 24 24" aria-label="vegetarisch"><path d="M5 19c0-8 5-14 15-14 0 10-6 15-14 15"/><path d="M5 19c3-4 6-7 10-9"/></svg>',
  TF_LET = '<svg class="tfi opm" viewBox="0 0 24 24" aria-label="opmerking"><path d="M12 3 2 21h20z"/><path d="M12 10v5M12 18v.5"/></svg>',
  tfUnits = () =>
    bkLijst()
      .map((e) => {
        const [t, n] = tfO12(e);
        return {
          id: e.id,
          r: e,
          g: !!e.groep,
          n: bkN(e),
          cat: tfCat(e),
          veg: e.groep ? bkGroepVeg(e) : [e.menu1, e.personen === 2 ? e.menu2 : null].filter((a) => a === "Vegetarisch").length,
          v1: !e.groep && e.menu1 === "Vegetarisch",
          v2: e.personen === 2 && e.menu2 === "Vegetarisch",
          o1: t,
          o2: n,
          opm: tfOpm(e),
        };
      })
      .sort((e, t) => String(e.r.naam || "").localeCompare(String(t.r.naam || ""), "nl"));
function tfMaakTafels(e) {
  const t = [];
  let n = 1;
  for (const a of e)
    for (let r = 0; r < (Number(a.aantal) || 0); r++)
      (t.push({ id: "t" + n, naam: "Tafel " + n, cap: Number(a.cap) || 8, ...(Number(a.cap) > TF_MAX_CAP ? { vorm: "ovaal" } : {}) }), n++);
  return t;
}
const TF_DIENST_CAP = 8,
  TF_VAST = [6, 8, 10, 12];
function tfDienst(e) {
  const t = (e || []).find((n) => n.dienst) || (e || []).find((n) => n.id === "t1");
  return {
    ...(t || {}),
    id: t ? t.id : "t1",
    naam: t && t.naam && !/^Tafel \d+$/.test(t.naam) ? t.naam : "Tafel 1",
    cap: t && t.slot ? t.cap : TF_DIENST_CAP,
    dienst: !0,
  };
}
const tfTypesVan = (e) => {
    const t = new Map();
    for (const n of e) t.set(n.cap, (t.get(n.cap) || 0) + 1);
    return [...t].sort((n, a) => a[0] - n[0]).map(([n, a]) => ({ aantal: a, cap: n }));
  },
  TF_OVAAL_MAX = 2,
  TF_ROND_MET_OVAAL = 11,
  TF_OVAAL = [14, 16, 18, 20, 22, 24],
  tfOvaal = (e) => !!e && (e.vorm === "ovaal" || Number(e.cap) > TF_MAX_CAP);
function tfPlan(e, t, n, a) {
  const r = !!a,
    s = tfDienst(e.tafels),
    i = [s, ...e.tafels.filter((E) => E.slot && !E.dienst && E.id !== s.id)],
    l = i.filter(tfOvaal).length,
    o = i.length - l;
  if (!r && l) return null;
  let d = r ? Math.max(0, TF_OVAAL_MAX - l) : 0;
  const c = Math.max(0, (r ? TF_ROND_MET_OVAAL : TF_MAX_TAFELS) - o),
    u = t.filter((E) => !n[E.id]),
    g = new Map(),
    m = (E) => E.reduce((I, B) => I + B.n, 0),
    h = (E, I) => {
      const B = Array.from({ length: I }, () => ({ L: [], n: 0 }));
      for (const T of [...E].sort((D, R) => R.n - D.n)) {
        const D = B.reduce((R, O) => (O.n < R.n ? O : R));
        (D.L.push(T), (D.n += T.n));
      }
      return B;
    },
    x = [],
    b = [];
  for (const E of u) {
    if (E.g) {
      const I = { L: [E], n: E.n, cats: [E.cat], groep: !0 };
      E.n > TF_MAX_CAP ? d > 0 && (d--, b.push(I)) : x.push(I);
      continue;
    }
    (g.has(E.cat) || g.set(E.cat, []), g.get(E.cat).push(E));
  }
  let p = [];
  for (const [E, I] of [...g].sort((B, T) => m(T[1]) - m(B[1]))) {
    let B = I,
      T = m(B),
      D = Math.min((a && a[E]) || 0, d);
    if (D > 0 && T > TF_MAX_CAP) {
      d -= D;
      const O = Math.min(T, 24 * D),
        K = [];
      let V = [],
        N = 0;
      for (const _ of [...B].sort((H, P) => P.n - H.n)) N + _.n <= O ? (V.push(_), (N += _.n)) : K.push(_);
      for (const _ of h(V, D)) b.push({ ..._, cats: [E] });
      if (((B = K), (T = m(B)), !T)) continue;
    }
    if (T < TF_MIN_CAP) {
      p.push({ L: B, n: T, cats: [E] });
      continue;
    }
    let R = Math.ceil(T / TF_MAX_CAP);
    for (; R < T && h(B, R).some((O) => O.n > TF_MAX_CAP); ) R++;
    for (const O of h(B, R)) p.push({ ...O, cats: [E] });
  }
  const f = Math.max(0, c - x.length);
  for (; p.length > f && p.length; ) {
    p.sort((I, B) => I.n - B.n);
    const E = p.shift();
    for (const I of [...E.L].sort((B, T) => T.n - B.n)) {
      const T = [...p.filter((D) => D.n + I.n <= TF_MAX_CAP), ...b.filter((D) => !D.groep && D.n + I.n <= 24)].sort(
        (D, R) => (R.cats.includes(I.cat) ? 1 : 0) - (D.cats.includes(I.cat) ? 1 : 0) || D.n - R.n,
      )[0];
      T && (T.L.push(I), (T.n += I.n), T.cats.includes(I.cat) || T.cats.push(I.cat));
    }
    if (!p.length) break;
  }
  (p.sort((E, I) => String(E.cats[0]).localeCompare(String(I.cats[0]), "nl") || I.n - E.n), p.push(...x.slice(0, c)));
  const k = [...b.map((E) => ({ ...E, ov: !0 })), ...p],
    v = new Set([...Object.keys(n), ...k.flatMap((E) => E.L.map((I) => I.id))]),
    y = u.filter((E) => !v.has(E.id)).reduce((E, I) => E + I.n, 0),
    A = new Map();
  for (const E of k) for (const I of E.cats) A.set(I, (A.get(I) || 0) + 1);
  const M = [...A.values()].reduce((E, I) => E + I - 1, 0),
    w = k.reduce((E, I) => E + I.cats.length - 1, 0),
    z = k.reduce((E, I) => (I.cats.length === 1 ? Math.max(E, I.n) : E), 0);
  return { blijf: i, alleT: k, nLos: y, los: u, score: y * 1e3 + M * 30 + w * 25 - b.length * 8 - z * 0.1 };
}
function tfAutoTafels(e, t, n) {
  const a = t.filter((f) => !n[f.id] && !f.g),
    r = new Map();
  for (const f of a) r.set(f.cat, (r.get(f.cat) || 0) + f.n);
  const s = [...r].filter(([, f]) => f > TF_MAX_CAP).map(([f]) => f),
    i = [!1, {}];
  for (const f of s) {
    i.push({ [f]: 1 }, { [f]: 2 });
    for (const k of s) f < k && i.push({ [f]: 1, [k]: 1 });
  }
  const l = i
      .map((f) => tfPlan(e, t, n, f))
      .filter(Boolean)
      .sort((f, k) => f.score - k.score)[0],
    { blijf: o, alleT: d, nLos: c } = l,
    u = new Set(o.map((f) => f.naam)),
    g = new Set(o.map((f) => f.id));
  let m = 1,
    h = 1;
  const x = d.map((f) => {
      for (; u.has("Tafel " + m); ) m++;
      for (; g.has("t" + h); ) h++;
      const k = {
        id: "t" + h,
        naam: "Tafel " + m,
        cap: f.ov ? TF_OVAAL.find((v) => v >= f.n) || 24 : TF_VAST.find((v) => v >= f.n) || TF_MAX_CAP,
        ...(f.ov ? { vorm: "ovaal" } : {}),
      };
      return (u.add(k.naam), g.add(k.id), { x: k, t: f });
    }),
    b = { ...n };
  for (const { x: f, t: k } of x) for (const v of k.L) b[v.id] = f.id;
  return {
    tafels: [...o, ...x.map((f) => f.x)].sort(
      (f, k) =>
        (f.dienst ? -1 : k.dienst ? 1 : 0) || (+String(f.naam).replace(/\D/g, "") || 99) - (+String(k.naam).replace(/\D/g, "") || 99),
    ),
    plaats: b,
    nieuw: x.length,
    los: c,
    ovaal: x.filter((f) => f.x.vorm === "ovaal").length,
  };
}
async function tfBewaar(e) {
  await write("config", tfId(), { types: e.types, tafels: e.tafels, plaats: e.plaats });
}
function tfLater(e) {
  (S.config.set(tfId(), { id: tfId(), ...(S.config.get(tfId()) || {}), ...e }),
    clearTimeout(TF.t),
    (TF.t = setTimeout(() => tfBewaar(e).catch((t) => toast(t.message, !0)), 500)));
}
function tfChip(e) {
  const t = TF.sel === e.id,
    n = (a) => (a ? TF_BLAD : "");
  return `<div class="tf-p${t ? " on" : ""}" draggable="${canWrite}" data-tfp="${esc(e.id)}" title="${esc(e.cat)}${canWrite ? " · dubbelklik: terug naar de wachtzone" : ""}"><span class="tf-pp"><b>${esc(e.r.naam || "")}</b>${n(e.v1, e.o1)}</span>${e.g ? `<span class="tf-pp"><span class="tf-plus">groep · ${e.n} personen${e.veg ? " · " + e.veg + " veg." : ""}</span></span>` : e.n === 2 ? `<span class="tf-pp"><span class="tf-plus">+ partner</span>${n(e.v2, e.o2)}</span>` : ""}</div>`;
}
function tfBody() {
  const e = tfCfg(),
    t = tfUnits();
  e.tafels.length || (e.tafels = tfMaakTafels(e.types));
  const n = new Map(e.tafels.map((o) => [o.id, []])),
    a = [];
  for (const o of t) {
    const d = e.plaats[o.id];
    d && n.has(d) ? n.get(d).push(o) : a.push(o);
  }
  const r = t.reduce((o, d) => o + d.n, 0),
    s = e.tafels.reduce((o, d) => o + d.cap, 0),
    i = r - a.reduce((o, d) => o + d.n, 0),
    l = (o) => {
      const d = n.get(o.id) || [],
        c = d.reduce((g, m) => g + m.n, 0),
        u = [...new Set(d.map((g) => g.cat))];
      return `<div class="tf-t${c > o.cap ? " vol" : ""}${o.slot ? " slot" : ""}" data-tft="${esc(o.id)}"><div class="tf-h"${canWrite ? ` draggable="true" data-tfh="${esc(o.id)}" title="Versleep om de tafel van plaats te veranderen"` : ""}><b>${esc(o.naam)}${tfOvaal(o) ? ' <small class="tf-ov">ovaal</small>' : ""}</b>${canWrite && !o.slot ? `<button type="button" class="tf-cap${c > o.cap ? " tf-over" : ""}" data-act="tfCap" data-id="${esc(o.id)}" title="Aantal plaatsen aan deze tafel wijzigen">${c}/${o.cap}</button>` : `<span class="${c > o.cap ? "tf-over" : ""}">${c}/${o.cap}</span>`}${canWrite ? `<button type="button" class="tf-lk${o.slot ? " on" : ""}" data-act="tfSlot" data-id="${esc(o.id)}" title="${o.slot ? "Geblokkeerd: klik om de tafel weer vrij te geven" : "Tafel blokkeren: de bezetting blijft vast, ook bij automatisch indelen"}" aria-label="${o.slot ? "Tafel vrijgeven" : "Tafel blokkeren"}" aria-pressed="${o.slot ? "true" : "false"}">${o.slot ? TF_SLOT_TOE : TF_SLOT_OPEN}</button>` : o.slot ? `<span class="tf-lk on" title="Geblokkeerd">${TF_SLOT_TOE}</span>` : ""}</div>${o.dienst ? `<div class="tf-c" style="color:var(--accent);font-weight:600">Ploeg op dienst${u.length ? " · " + esc(u.join(" · ")) : ""}</div>` : u.length ? `<div class="tf-c">${esc(u.join(" · "))}</div>` : ""}<div class="tf-l">${d.map(tfChip).join("") || '<div class="tf-e">Sleep hier personen naartoe</div>'}</div></div>`;
    };
  return `<div class="tiles"><div class="tile hero"><span class="lbl">Personen</span><span class="val">${r}</span></div><div class="tile"><span class="lbl">Geplaatst</span><span class="val">${i}</span></div><div class="tile"><span class="lbl">Plaatsen</span><span class="val"${s < r ? ' style="color:var(--accent)"' : ""}>${s}</span></div><div class="tile"><span class="lbl">Tafels</span><span class="val">${e.tafels.length}</span></div></div>
  <div class="panel tf-los" data-tft=""><div class="panel-h"><h2>Wachtzone</h2>${a.length ? `<span class="pill warn">${a.reduce((o, d) => o + d.n, 0)}</span>` : ""}</div><div class="tf-l">${a.map(tfChip).join("") || '<div class="tf-e" style="flex:1">Sleep hier personen naartoe om ze even van een tafel te halen</div>'}</div></div>
  <div class="tf-g">${e.tafels.map(l).join("")}</div>
  ${(() => {
    const o = t.filter((g) => g.opm);
    if (!o.length) return "";
    const d = (g) => {
        const m = e.tafels.find((h) => h.id === e.plaats[g]);
        return m ? m.naam : "niet geplaatst";
      },
      c = [];
    for (const g of o) (g.o1 && c.push({ u: g, wie: "", o: g.o1 }), g.o2 && c.push({ u: g, wie: "partner", o: g.o2 }));
    const u = new Map();
    for (const g of c.sort(
      (m, h) =>
        d(m.u.id).localeCompare(d(h.u.id), "nl", { numeric: !0 }) ||
        String(m.u.r.naam).localeCompare(String(h.u.r.naam), "nl") ||
        (m.wie ? 1 : -1),
    )) {
      const m = d(g.u.id);
      (u.has(m) || u.set(m, []), u.get(m).push(g));
    }
    return `<div class="panel" style="margin-top:14px"><div class="panel-h"><h2>Opmerkingen</h2><span class="pill neutral">${c.length}</span></div><div class="tf-ol">${[...u].map(([g, m]) => `<div class="tf-og"><div class="tf-ot">${esc(g)}</div><div class="tf-or">${m.map((h) => `<div class="tf-oi"><div class="tf-on"><b>${esc(h.u.r.naam || "")}</b>${h.wie ? '<span class="tf-pw">partner</span>' : ""}</div><div class="tf-ox">${TF_LET}<span>${esc(h.o)}</span></div></div>`).join("")}</div></div>`).join("")}</div></div>`;
  })()}`;
}
{
  const e = VIEWS.banket;
  VIEWS.banket = function () {
    const t = e.apply(this, arguments),
      n = t.body,
      a = UI.bkTab === "tafels" ? "tafels" : "lijst",
      r = `<nav class="tabs" aria-label="Onderdelen banket"><a href="#banket" data-act="bkTab" data-v="lijst" class="${a === "lijst" ? "on" : ""}">Inschrijvingen</a><a href="#banket" data-act="bkTab" data-v="tafels" class="${a === "tafels" ? "on" : ""}">Tafelschikking</a></nav>`;
    return (
      (t.body = function () {
        return r + (a === "tafels" ? tfBody() : n.apply(this, arguments));
      }),
      a === "tafels" &&
        (t.actions =
          `<button class="btn" data-act="tfPdf">${ic("download")}Afdrukken</button>` +
          (canWrite ? '<button class="btn primary" data-act="tfAuto">Automatisch indelen</button>' : "") +
          (canWrite
            ? `<button class="btn iconbtn" data-act="tfInst" aria-label="Tafels instellen" title="Tafels instellen">${ic("instellingen")}</button>`
            : "")),
      t
    );
  };
  for (const t in e) VIEWS.banket[t] = e[t];
}
(document.addEventListener(
  "click",
  async (e) => {
    const t = e.target.closest("[data-act]");
    if (!t) return;
    const n = t.dataset.act;
    if (n === "bkTab") {
      (e.preventDefault(), e.stopPropagation(), (UI.bkTab = t.dataset.v), saveUI(), (TF.sel = null), render(!0));
      return;
    }
    if (n === "tfAuto") {
      e.stopPropagation();
      const a = tfCfg();
      a.tafels.length || (a.tafels = tfMaakTafels(a.types));
      const r = new Set(a.tafels.filter((o) => o.slot).map((o) => o.id)),
        s = tfUnits(),
        i = {};
      for (const o of s) r.has(a.plaats[o.id]) && (i[o.id] = a.plaats[o.id]);
      const l = () => {
        const o = tfAutoTafels(a, s, i);
        ((a.tafels = o.tafels),
          (a.plaats = o.plaats),
          (a.types = tfTypesVan(o.tafels)),
          tfLater(a),
          (TF.sel = null),
          renderBody(),
          toast(
            `${o.nieuw} ${o.nieuw === 1 ? "tafel" : "tafels"} voorzien${o.ovaal ? ` (waarvan ${o.ovaal} ovaal)` : ""} en ingedeeld per categorie${r.size ? `; ${r.size} ${r.size === 1 ? "geblokkeerde tafel bleef" : "geblokkeerde tafels bleven"} staan` : ""}.${o.los ? ` ${o.los} ${o.los === 1 ? "persoon past" : "personen passen"} niet meer in de zaal (wachtzone).` : ""}`,
            !!o.los,
          ));
      };
      Object.keys(a.plaats).some((o) => !i[o])
        ? confirmBox(
            `De tafels${r.size ? " zonder slotje" : ""} opnieuw voorzien en indelen? Wat je met de hand verschoof${r.size ? " (buiten de geblokkeerde tafels)" : ""}, gaat verloren. Tafel 1 blijft vrij voor de ploeg op dienst.`,
            "Opnieuw indelen",
            l,
          )
        : l();
      return;
    }
    if (n === "tfCap") {
      (e.preventDefault(), e.stopPropagation());
      const a = tfCfg();
      a.tafels.length || (a.tafels = tfMaakTafels(a.types));
      const r = a.tafels.find((i) => i.id === t.dataset.id);
      if (!r) return;
      const s = tfUnits()
        .filter((i) => a.plaats[i.id] === r.id)
        .reduce((i, l) => i + l.n, 0);
      (modal(
        `${esc(r.naam)}: aantal plaatsen`,
        `<p class="muted" style="margin:0 0 14px">Nu ${s} ${s === 1 ? "persoon" : "personen"} aan deze tafel.</p><div class="tf-lbl">Ronde tafel</div><div class="tf-capk">${TF_VAST.map((i) => `<button type="button" class="btn${+i == +r.cap && !tfOvaal(r) ? " on" : ""}" data-tfk="${i}">${i}</button>`).join("")}</div>
      ${r.dienst ? "" : `<div class="tf-lbl">Ovale tafel <small>(max. 2; dan nog max. 11 ronde)</small></div><div class="tf-capk tf-capk6">${TF_OVAAL.map((i) => `<button type="button" class="btn${+i == +r.cap && tfOvaal(r) ? " on" : ""}" data-tfk="${i}" data-ov="1">${i}</button>`).join("")}</div>`}`,
        '<button class="btn" data-act="closeModal">Annuleren</button>',
      ),
        $$("[data-tfk]").forEach(
          (i) =>
            (i.onclick = () => {
              const l = +i.dataset.tfk,
                o = !!i.dataset.ov,
                d = a.tafels.map((g) => (g.id === r.id ? { ...g, cap: l, vorm: o ? "ovaal" : void 0 } : g)),
                c = d.filter(tfOvaal).length,
                u = d.length - c;
              if (c > TF_OVAAL_MAX) {
                toast(`Er passen maximaal ${TF_OVAAL_MAX} ovale tafels in de zaal.`, !0);
                return;
              }
              if (c && u > TF_ROND_MET_OVAAL) {
                toast(`Met ovale tafels passen er nog maximaal ${TF_ROND_MET_OVAAL} ronde tafels (nu ${u}).`, !0);
                return;
              }
              ((a.tafels = d.map((g) => {
                if (g.vorm === void 0) {
                  const { vorm: m, ...h } = g;
                  return h;
                }
                return g;
              })),
                (a.types = tfTypesVan(a.tafels)),
                tfLater(a),
                closeModal(),
                renderBody(),
                s > l && toast(`${r.naam} heeft nu ${l} plaatsen voor ${s} personen: verplaats er ${s - l}.`, !0));
            }),
        ));
      return;
    }
    if (n === "tfSlot") {
      (e.preventDefault(), e.stopPropagation());
      const a = tfCfg();
      a.tafels.length || (a.tafels = tfMaakTafels(a.types));
      const r = a.tafels.find((s) => s.id === t.dataset.id);
      if (!r) return;
      ((a.tafels = a.tafels.map((s) => (s.id === r.id ? { ...s, slot: !r.slot } : s))),
        tfLater(a),
        (TF.sel = null),
        renderBody(),
        toast(r.slot ? `${r.naam} is weer vrij.` : `${r.naam} is geblokkeerd: de bezetting verandert niet meer.`));
      return;
    }
    if (n === "tfInst") {
      (e.stopPropagation(), tfInst());
      return;
    }
    if (n === "tfPdf") {
      (e.stopPropagation(), tfPdf());
      return;
    }
  },
  !0,
),
  document.addEventListener("dragstart", (e) => {
    const t = e.target.closest && e.target.closest("[data-tfh]");
    !t ||
      !canWrite ||
      e.target.closest("[data-tfp]") ||
      (e.dataTransfer.setData("text/plain", "TAFEL:" + t.dataset.tfh),
      (e.dataTransfer.effectAllowed = "move"),
      t.closest(".tf-t").classList.add("sleep"));
  }),
  document.addEventListener("dragstart", (e) => {
    const t = e.target.closest && e.target.closest("[data-tfp]");
    !t ||
      !canWrite ||
      (e.dataTransfer.setData("text/plain", t.dataset.tfp), (e.dataTransfer.effectAllowed = "move"), t.classList.add("sleep"));
  }),
  document.addEventListener("dragend", (e) => {
    const t = e.target.closest && e.target.closest("[data-tfp]");
    (t && t.classList.remove("sleep"),
      $$(".tf-t.sleep").forEach((n) => n.classList.remove("sleep")),
      $$(".tf-t.over,.tf-los.over").forEach((n) => n.classList.remove("over")));
  }),
  document.addEventListener("dragover", (e) => {
    const t = e.target.closest && e.target.closest("[data-tft]");
    t &&
      (e.preventDefault(),
      (e.dataTransfer.dropEffect = "move"),
      $$(".tf-t.over,.tf-los.over").forEach((n) => n !== t && n.classList.remove("over")),
      t.classList.add("over"));
  }),
  document.addEventListener("drop", (e) => {
    const t = e.target.closest && e.target.closest("[data-tft]");
    if (!t) return;
    e.preventDefault();
    const n = e.dataTransfer.getData("text/plain");
    if (n.startsWith("TAFEL:")) {
      const a = n.slice(6),
        r = t.dataset.tft;
      if (!r || a === r) return;
      const s = tfCfg();
      s.tafels.length || (s.tafels = tfMaakTafels(s.types));
      const i = s.tafels.slice(),
        l = i.findIndex((c) => c.id === a),
        o = i.findIndex((c) => c.id === r);
      if (l < 0 || o < 0) return;
      const [d] = i.splice(l, 1);
      (i.splice(o, 0, d),
        i.forEach((c, u) => {
          (!c.naam || /^Tafel \d+$/.test(c.naam)) && (i[u] = { ...c, naam: "Tafel " + (u + 1) });
        }),
        (s.tafels = i),
        tfLater(s),
        renderBody());
      return;
    }
    tfZet(n, t.dataset.tft);
  }),
  document.addEventListener("click", (e) => {
    if (route() !== "banket" || UI.bkTab !== "tafels" || !canWrite) return;
    const t = e.target.closest("[data-tfp]");
    if (t) {
      (e.stopPropagation(),
        (TF.sel = TF.sel === t.dataset.tfp ? null : t.dataset.tfp),
        $$("[data-tfp]").forEach((a) => a.classList.toggle("on", a.dataset.tfp === TF.sel)));
      return;
    }
    const n = e.target.closest("[data-tft]");
    n && TF.sel && (tfZet(TF.sel, n.dataset.tft), (TF.sel = null));
  }));
function tfZet(e, t) {
  if (!e) return;
  const n = tfCfg();
  n.tafels.length || (n.tafels = tfMaakTafels(n.types));
  {
    const a = n.tafels.find((s) => s.id === n.plaats[e]),
      r = t && n.tafels.find((s) => s.id === t);
    if (a && a.slot && n.plaats[e] !== t) {
      toast(`${a.naam} is geblokkeerd. Klik eerst op het slotje om iemand te verplaatsen.`, !0);
      return;
    }
    if (r && r.slot && n.plaats[e] !== t) {
      toast(`${r.naam} is geblokkeerd. Klik eerst op het slotje om er iemand bij te zetten.`, !0);
      return;
    }
  }
  if (t && n.plaats[e] !== t) {
    const a = tfUnits(),
      r = a.find((i) => i.id === e),
      s = n.tafels.find((i) => i.id === t);
    if (r && s) {
      const i = a.filter((l) => n.plaats[l.id] === t).reduce((l, o) => l + o.n, 0);
      if (i + r.n > s.cap) {
        toast(`${s.naam} is vol (${i}/${s.cap})${r.n > 1 ? `: er is geen plaats voor ${r.n} personen` : ""}.`, !0);
        return;
      }
    }
  }
  (t ? (n.plaats[e] = t) : delete n.plaats[e], tfLater(n), renderBody());
}
function tfInst() {
  const e = tfCfg(),
    t = (u, g, m, h, x, b) =>
      `<div class="tfi-st"><button type="button" class="tfi-b" data-tfs="${u}:${g}:-1" aria-label="${b} minder">−</button><input class="tfi-n" type="number" min="${h}" max="${x}" value="${m}" data-tf${u}="${g}" aria-label="${b}"><button type="button" class="tfi-b" data-tfs="${u}:${g}:1" aria-label="${b} meer">+</button></div>`,
    n = (u, g) =>
      `<div class="tfi-r">${t("a", g, Number(u.aantal) || 0, 0, TF_MAX_TAFELS, "Aantal tafels")}<span class="tfi-x">×</span>${t("c", g, Math.min(24, Math.max(TF_MIN_CAP, Number(u.cap) || 8)), TF_MIN_CAP, 24, "Personen per tafel")}<span class="tfi-t" data-tft2="${g}"></span><button type="button" class="tfi-w" data-tfw="${g}" aria-label="Rij verwijderen" title="Rij verwijderen">${ic("x")}</button></div>`,
    a = (u) =>
      `<p class="muted small" style="margin:0 0 10px">De zaal heeft plaats voor maximaal ${TF_MAX_TAFELS} ronde tafels (${TF_MIN_CAP} tot ${TF_MAX_CAP} personen), of ${TF_ROND_MET_OVAAL} ronde en ${TF_OVAAL_MAX} ovale tafels (13 tot 24 personen). Meer dan 12 personen = een ovale tafel.</p><div class="tfi-h"><span>Tafels</span><span></span><span>Personen</span><span>Plaatsen</span><span></span></div><div id="tfIr">${u.map(n).join("")}</div><button type="button" class="btn sm" id="tfAdd">${ic("plus")}Soort tafel toevoegen</button><div class="tfi-som" id="tfSom"></div>`;
  let r = e.types.map((u) => ({ ...u }));
  modal(
    "Tafels",
    `<div id="tfIb">${a(r)}</div>`,
    `${Object.keys(e.plaats || {}).length ? `<button class="btn ghost danger" id="tfLeeg" style="margin-right:auto">${ic("x")}Tafelschikking leegmaken</button>` : ""}<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="tfIOk">Bewaren</button>`,
  );
  const s = () => {
      r = [...$$("[data-tfa]")].map((u) => ({
        aantal: Math.max(0, Math.round(+u.value || 0)),
        cap: Math.min(24, Math.max(TF_MIN_CAP, Math.round(+($(`[data-tfc="${u.dataset.tfa}"]`) || {}).value || 8))),
      }));
    },
    i = () => {
      const u = r.reduce((m, h) => m + (h.cap > TF_MAX_CAP ? h.aantal : 0), 0),
        g = r.reduce((m, h) => m + (h.cap > TF_MAX_CAP ? 0 : h.aantal), 0);
      return {
        ov: u,
        rd: g,
        fout:
          u > TF_OVAAL_MAX
            ? `max. ${TF_OVAAL_MAX} ovale tafels`
            : u && g > TF_ROND_MET_OVAAL
              ? `met ovale tafels max. ${TF_ROND_MET_OVAAL} ronde`
              : !u && g > TF_MAX_TAFELS
                ? `max. ${TF_MAX_TAFELS} ronde tafels`
                : "",
      };
    },
    l = () => {
      s();
      const u = r.reduce((b, p) => b + p.aantal, 0),
        g = r.reduce((b, p) => b + p.aantal * p.cap, 0),
        m = tfUnits().reduce((b, p) => b + p.n, 0),
        h = g < m;
      r.forEach((b, p) => {
        const f = $(`[data-tft2="${p}"]`);
        f && (f.textContent = b.aantal * b.cap);
      });
      const x = i();
      $("#tfSom").innerHTML =
        `<div class="${x.fout ? "kort" : ""}"><span>Tafels</span><b>${u}</b><small>${x.fout || (x.ov ? `${x.rd} rond + ${x.ov} ovaal` : `van max. ${TF_MAX_TAFELS}`)}</small></div><div><span>Plaatsen</span><b>${g}</b></div><div class="${h ? "kort" : "ok"}"><span>Ingeschreven</span><b>${m}</b><small>${h ? `${m - g} plaatsen te weinig` : `${g - m} plaatsen vrij`}</small></div>`;
    },
    o = () => {
      (($("#tfIb").innerHTML = a(r)), d(), l());
    },
    d = () => {
      (($("#tfAdd").onclick = () => {
        (s(), r.push({ aantal: 1, cap: 8 }), o());
      }),
        $$("[data-tfw]").forEach(
          (u) =>
            (u.onclick = () => {
              (s(), r.splice(+u.dataset.tfw, 1), o());
            }),
        ),
        $$("#tfIr input").forEach((u) => (u.oninput = l)),
        $$("[data-tfs]").forEach(
          (u) =>
            (u.onclick = () => {
              const [g, m, h] = u.dataset.tfs.split(":"),
                x = $(`[data-tf${g}="${m}"]`);
              x && ((x.value = Math.max(+x.min, Math.min(+x.max, (+x.value || 0) + +h))), l());
            }),
        ));
    };
  (d(), l());
  const c = $("#tfLeeg");
  (c &&
    (c.onclick = () => {
      (closeModal(),
        confirmBox(
          "Alles leegmaken? Alle personen gaan terug naar de wachtzone en de tafels verdwijnen, behalve tafel 1 (ploeg op dienst) en de geblokkeerde tafels. Automatisch indelen voorziet daarna opnieuw de nodige tafels.",
          "Leegmaken",
          async () => {
            const u = new Set(e.tafels.filter((h) => h.slot).map((h) => h.id)),
              g = [tfDienst(e.tafels), ...e.tafels.filter((h) => h.slot && !h.dienst)],
              m = { types: tfTypesVan(g), tafels: g, plaats: Object.fromEntries(Object.entries(e.plaats).filter(([h, x]) => u.has(x))) };
            (S.config.set(tfId(), { id: tfId(), ...m }),
              await tfBewaar(m),
              (TF.sel = null),
              renderBody(),
              toast(u.size ? "Tafelschikking leeggemaakt; de geblokkeerde tafels bleven staan." : "Tafelschikking leeggemaakt."));
          },
        ));
    }),
    ($("#tfIOk").onclick = async () => {
      if ((s(), (r = r.filter((b) => b.aantal > 0)), !r.length)) return toast("Voeg minstens één tafel toe.", !0);
      {
        const b = i();
        if (b.fout) return toast("Dat past niet in de zaal: " + b.fout + ".", !0);
      }
      const u = tfMaakTafels(r),
        g = new Set(u.map((b) => b.id)),
        m = new Map(e.tafels.map((b) => [b.id, b]));
      for (const b of u) {
        const p = m.get(b.id);
        (p && p.naam && !/^Tafel \d+$/.test(p.naam) && (b.naam = p.naam), p && p.slot && (b.slot = !0), p && p.dienst && (b.dienst = !0));
      }
      const h = Object.fromEntries(Object.entries(e.plaats).filter(([b, p]) => g.has(p)));
      closeModal();
      const x = { types: r, tafels: u, plaats: h };
      (S.config.set(tfId(), { id: tfId(), ...x }), await tfBewaar(x), renderBody(), toast("Tafels bewaard."));
    }));
}
function tfPdf() {
  const e = tfCfg(),
    t = tfUnits();
  e.tafels.length || (e.tafels = tfMaakTafels(e.types));
  const n = bkCfg(),
    a = new Map(e.tafels.map((v) => [v.id, []]));
  for (const v of t) {
    const y = e.plaats[v.id];
    y && a.has(y) && a.get(y).push(v);
  }
  const r = e.tafels.length > 4 ? 3 : 2,
    s = t.reduce((v, y) => v + y.n, 0),
    i = t.reduce((v, y) => v + y.veg, 0),
    l = '<svg class="ic veg" viewBox="0 0 24 24"><path d="M5 19c0-8 5-14 15-14 0 10-6 15-14 15"/><path d="M5 19c3-4 6-7 10-9"/></svg>',
    o = '<svg class="ic opm" viewBox="0 0 24 24"><path d="M12 3 2 21h20z"/><path d="M12 10v5M12 18v.5"/></svg>',
    d = (v) => v.slice().sort((y, A) => y.cat.localeCompare(A.cat, "nl") || String(y.r.naam).localeCompare(String(A.r.naam), "nl"));
  let c = 0;
  const u = new Map();
  for (const v of e.tafels) for (const y of d(a.get(v.id) || [])) (y.o1 && u.set(y.id + "|1", ++c), y.o2 && u.set(y.id + "|2", ++c));
  const g = (v) => {
      const y = d(a.get(v.id) || []),
        A = y.reduce((z, E) => z + E.n, 0),
        M = y.reduce((z, E) => z + E.veg, 0),
        w = y.reduce((z, E) => z + (E.o1 ? 1 : 0) + (E.o2 ? 1 : 0), 0);
      return `<section class="k"><header><b>${esc(v.naam)}${tfOvaal(v) ? ' <small style="font-weight:600;color:#555;font-size:9pt">ovaal</small>' : ""}${v.dienst ? ' <small style="font-weight:600;color:#c0161f;font-size:9pt">ploeg op dienst</small>' : ""}</b><span>${M ? `${l}${M}` : ""}${M && w ? " · " : ""}${w ? `${o}${w}` : ""}</span><i>${A}</i></header>${v.dienst || (!e.tafels.some((z) => z.dienst) && v.id === "t1") ? '<p class="geen-alc">Geen alcoholhoudende dranken</p>' : ""}<ol>${y.map((z) => `<li><div class="n">${esc(z.r.naam || "")}${z.v1 ? " " + l : ""}${z.o1 ? ` ${o}<sup>${u.get(z.id + "|1")}</sup>` : ""}</div>${z.g ? `<div class="pa">${z.n} personen${z.veg ? ` · ${l} ${z.veg}` : ""}${(z.r.namen || []).length ? ": " + z.r.namen.map(esc).join(", ") : ""}</div>` : z.n === 2 ? `<div class="pa">partner${z.v2 ? " " + l : ""}${z.o2 ? ` ${o}<sup>${u.get(z.id + "|2")}</sup>` : ""}</div>` : ""}</li>`).join("") || '<li class="leeg">Nog niemand</li>'}</ol></section>`;
    },
    m = e.tafels
      .map((v) => {
        const y = d(a.get(v.id) || []).filter((A) => A.opm);
        return y.length
          ? `<section class="k"><header><b>${esc(v.naam)}</b><span></span><i>${y.reduce((A, M) => A + (M.o1 ? 1 : 0) + (M.o2 ? 1 : 0), 0)}</i></header><ol>${y.flatMap((A) => [A.o1 ? `<li class="or"><sup>${u.get(A.id + "|1")}</sup><div class="wie">${esc(A.r.naam || "")}</div><div class="wat">${esc(A.o1)}</div></li>` : "", A.o2 ? `<li class="or"><sup>${u.get(A.id + "|2")}</sup><div class="wie">${esc(A.r.naam || "")} <small>partner</small></div><div class="wat">${esc(A.o2)}</div></li>` : ""]).join("")}</ol></section>`
          : "";
      })
      .join(""),
    h = n.datum ? fmtDate(n.datum) : "",
    x = (EMBLEM.match(/src="([^"]+)"/) || [])[1] || "",
    b = esc([h, n.uur, n.locatie].filter(Boolean).join(" · ")),
    p = (v) =>
      `<div class="kop">${x ? `<img src="${x}" alt="VBHA">` : ""}<div class="t"><h1>${v}</h1><p>${b}</p></div><div class="tot"><b>${s}</b> personen${i ? ` · ${i} vegetarisch` : ""} · ${e.tafels.length} tafels</div></div><div class="rood"></div>`,
    f = `<!doctype html><html lang="nl"><head><meta charset="utf-8"><title>Tafelschikking banket ${JAAR}</title><link rel="stylesheet" href="${location.origin}/fonts/inter.css"><style>
@page{size:A4 portrait;margin:10mm 12mm}.geen-alc{margin:4px 0 6px;padding:3px 8px;border:1.5px solid #c0161f;color:#c0161f;font-weight:700;font-size:9pt;border-radius:4px;text-align:center}*{box-sizing:border-box}body{margin:0;font:11pt/1.35 "Inter",system-ui,Arial,sans-serif;color:#1a1b1e;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.kop{display:flex;align-items:center;gap:14px;padding:0 2px 8px}.kop img{height:46px}.kop .t{flex:1}.kop h1{margin:0;font-size:17pt;font-weight:700}.kop p{margin:2px 0 0;color:#686b71;font-size:10pt}.kop .tot{font-size:9.5pt;color:#686b71;text-align:right}.kop .tot b{color:#1a1b1e}
.rood{height:3px;background:#c0161f;margin-bottom:12px}
.grid{display:grid;grid-template-columns:repeat(${r},1fr);gap:8px;align-items:start}
.rij{break-inside:avoid;page-break-inside:avoid;margin-bottom:8px}.k{page-break-inside:avoid}
.k{border:1px solid #d9dadd;border-radius:8px;overflow:hidden;break-inside:avoid}.k header{display:flex;align-items:center;gap:8px;background:#f5f5f6;padding:7px 10px;border-bottom:2px solid #c0161f}
.k header b{font-size:12pt}.k header span{color:#686b71;font-size:9.5pt;flex:1;display:flex;align-items:center;gap:3px}.k header i{font-style:normal;font-weight:700;font-size:9.5pt}
ol{list-style:none;margin:0;padding:0}li{padding:5px 10px;border-bottom:1px solid #eee;min-height:24px}li:last-child{border-bottom:0}.n{font-weight:600}li.leeg{color:#9a9ca1;font-style:italic}
.pa{position:relative;padding-left:16px;margin-top:1px;color:#686b71;font-size:9.5pt}.pa::before{content:"";position:absolute;left:4px;top:-2px;height:.85em;width:8px;border-left:1.5px solid #b5b7bb;border-bottom:1.5px solid #b5b7bb;border-bottom-left-radius:2px}
.ic{width:12px;height:12px;vertical-align:-1px;fill:none;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}.ic.veg{stroke:#1a7f45}.ic.opm{stroke:#c0161f}
sup{font-size:7.5pt;font-weight:700;color:#c0161f;vertical-align:3px;margin-left:1px}
.voet{margin-top:8px;font-size:8.5pt;color:#9a9ca1;display:flex;gap:16px;align-items:center}
.om{break-before:page;page-break-before:always}.om .grid{grid-template-columns:1fr}
li.or{display:grid;grid-template-columns:22px 210px 1fr;gap:8px;align-items:baseline}li.or sup{vertical-align:0;font-size:9pt}.wie{font-weight:600}.wie small{font-weight:400;color:#686b71;font-size:9pt}
@media print{.blad{padding:0}}@media screen{body{background:#eee;padding:20px}.blad{background:#fff;width:210mm;margin:0 auto 20px;padding:10mm;box-shadow:0 4px 20px rgba(0,0,0,.15)}}</style></head><body>
<div class="blad">${p(`Tafelschikking banket ${JAAR}`)}${(() => {
      const v = [];
      for (let y = 0; y < e.tafels.length; y += r)
        v.push(
          `<div class="grid rij">${e.tafels
            .slice(y, y + r)
            .map(g)
            .join("")}</div>`,
        );
      return v.join("");
    })()}<div class="voet"><span>${l} vegetarisch menu</span><span>${o} opmerking (allergie, dieet, …), zie de lijst</span></div></div>
${m ? `<div class="blad om">${p("Opmerkingen per tafel")}<div class="grid">${m}</div></div>` : ""}
<script>onload=()=>setTimeout(()=>print(),400)<\/script></body></html>`,
    k = window.open("", "_blank");
  if (!k) {
    toast("Je browser blokkeerde het nieuwe venster.", !0);
    return;
  }
  (k.document.open(), k.document.write(f), k.document.close());
}
{
  const e = document.createElement("style");
  ((e.textContent = `.tfi-h,.tfi-r{display:grid;grid-template-columns:132px 18px 132px 1fr 34px;align-items:center;gap:8px}.tfi-h{font-size:11.5px;color:var(--muted);font-weight:600;text-transform:uppercase;letter-spacing:.03em;padding:0 2px 6px}.tfi-h span:nth-child(4){text-align:right}
.tfi-r{background:var(--soft,#f4f4f5);border-radius:12px;padding:8px 10px;margin-bottom:8px}.tfi-st{display:flex;align-items:stretch;border:1px solid var(--line);border-radius:10px;overflow:hidden;background:var(--card,#fff);height:38px}.tfi-b{width:36px;border:0;background:none;font-size:18px;cursor:pointer;color:var(--ink)}.tfi-b:hover{background:var(--soft,#f4f4f5)}.tfi-n{width:56px;border:0;border-left:1px solid var(--line);border-right:1px solid var(--line);text-align:center;font:inherit;font-size:16px;font-weight:600;-moz-appearance:textfield;background:none;color:var(--ink)}.tfi-n::-webkit-inner-spin-button,.tfi-n::-webkit-outer-spin-button{-webkit-appearance:none;margin:0}
.tfi-x{text-align:center;color:var(--muted);font-size:16px}.tfi-t{text-align:right;font-weight:700;font-size:16px}.tfi-w{width:32px;height:32px;border:0;border-radius:8px;background:none;cursor:pointer;color:var(--muted);display:flex;align-items:center;justify-content:center}.tfi-w:hover{background:#fde8e8;color:var(--accent)}.tfi-w svg{width:15px;height:15px;stroke:currentColor;fill:none;stroke-width:2.2}
.tfi-som{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:14px}.tfi-som>div{border:1px solid var(--line);border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;gap:2px}.tfi-som span{font-size:12px;color:var(--muted)}.tfi-som b{font-size:20px}.tfi-som small{font-size:12px}.tfi-som .ok small{color:#1a7f45}.tfi-som .kort{border-color:#f5b5b8;background:#fff5f5}.tfi-som .kort small{color:var(--accent);font-weight:600}
@media(max-width:520px){.tfi-h{display:none}.tfi-r{grid-template-columns:1fr 14px 1fr 30px;row-gap:6px}.tfi-t{grid-column:1/4;text-align:left;font-size:13px;font-weight:600;color:var(--muted)}.tfi-t::after{content:" plaatsen"}.tfi-st{height:36px}.tfi-n{width:100%;flex:1}.tfi-som b{font-size:17px}}`),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent = `.tf-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px}
.tf-t{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:6px;min-height:120px;transition:border-color .12s,box-shadow .12s}
.tf-t.vol{border-color:var(--accent)}.tf-t.slot{background:var(--sunken,#f6f6f7);border-style:dashed}.tf-t.slot .tf-p{cursor:default}
.tf-h{gap:4px}.tf-h[draggable="true"]{cursor:grab}.tf-t.sleep{opacity:.45}.tf-cap{font:inherit;font-size:inherit;border:1px solid var(--line);background:var(--surface,#fff);border-radius:7px;padding:1px 8px;cursor:pointer;color:inherit}.tf-cap:hover{border-color:var(--ink)}.tf-cap.tf-over{color:var(--accent);border-color:var(--accent)}.tf-capk{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.tf-capk .btn{justify-content:center;font-size:17px;font-weight:700}.tf-lbl{font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:.04em;color:var(--muted);margin:12px 0 6px}.tf-lbl small{text-transform:none;letter-spacing:0;font-weight:500}.tf-capk6{grid-template-columns:repeat(6,1fr)}.tf-ov{font-size:11px;font-weight:600;color:var(--muted);border:1px solid var(--line);border-radius:5px;padding:0 5px;margin-left:4px}.tf-capk .btn.on{background:var(--accent);border-color:var(--accent);color:#fff}.tf-h>b{margin-right:auto}.tf-lk{margin-left:6px;width:26px;height:26px;border:0;border-radius:7px;background:none;color:var(--muted);cursor:pointer;display:inline-flex;align-items:center;justify-content:center;align-self:center}.tf-lk:hover{background:var(--soft,#f0f0f1);color:var(--ink)}.tf-lk.on{color:var(--accent)}
.tf-lk svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.tf-t.slot .tf-h b::after{content:" · geblokkeerd";font-weight:500;font-size:11.5px;color:var(--muted)}.tf-t.over,.tf-los.over{border-color:var(--info,#2f6fe4);box-shadow:0 0 0 3px rgba(47,111,228,.15)}
.tf-h{display:flex;justify-content:space-between;align-items:baseline}.tf-h span{font-size:13px;color:var(--muted)}.tf-h .tf-over{color:var(--accent);font-weight:700}
.tf-c{font-size:11.5px;color:var(--muted);margin-top:-4px}.tf-l{display:flex;flex-direction:column;gap:5px}.tf-los .tf-l{flex-direction:row;flex-wrap:wrap;padding:10px 14px 14px}
.tf-p{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 6px;padding:5px 9px;border:1px solid var(--line);border-radius:8px;background:var(--sunken,#f6f6f7);font-size:13.5px;cursor:grab;user-select:none}
.tf-p small{margin-left:auto;font-size:11px;color:var(--muted);white-space:nowrap}.tf-p.on{border-color:var(--info,#2f6fe4);background:#eef3fd}.tf-p.sleep{opacity:.4}
.tf-plus{font-size:11.5px;color:var(--muted)}.tf-v{font-size:10.5px;font-weight:700;color:#1a7f45;border:1px solid #bfe3cc;border-radius:5px;padding:0 4px}
.tf-e{font-size:12.5px;color:var(--muted);padding:10px 0;text-align:center;border:1.5px dashed var(--line);border-radius:8px}
.tf-pp{display:inline-flex;align-items:baseline;gap:5px;flex-wrap:wrap}.tf-o{font-size:12px;color:var(--accent);line-height:1.3}
.tfi{width:13px;height:13px;flex:none;align-self:center;fill:none;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}.tfi.veg{stroke:#1a7f45}.tfi.opm{stroke:var(--accent)}
.tf-ol{padding:4px 0}.tf-og{display:grid;grid-template-columns:110px 1fr;border-top:1px solid var(--line,#eee)}.tf-og:first-child{border-top:0}.tf-ot{padding:12px 16px;font-weight:600;font-size:13px;color:var(--accent)}.tf-or{display:flex;flex-direction:column}.tf-oi{display:grid;grid-template-columns:minmax(180px,280px) 1fr;gap:12px;padding:10px 16px 10px 0;align-items:baseline}.tf-oi+.tf-oi{border-top:1px dashed var(--line,#eee)}.tf-on{display:flex;align-items:baseline;gap:6px;flex-wrap:wrap}.tf-on b{font-size:13.5px}.tf-pw{font-size:11px;color:var(--muted);background:var(--sunken,#f1f1f2);border-radius:999px;padding:1px 7px}.tf-ox{display:flex;gap:7px;align-items:flex-start;font-size:13.5px;line-height:1.4}.tf-ox .tfi{margin-top:3px}@media(max-width:700px){.tf-og{grid-template-columns:1fr}.tf-ot{padding:10px 16px 0}.tf-oi{grid-template-columns:1fr;gap:3px;padding:8px 16px}}
.tf-ir{display:flex;align-items:center;gap:8px;margin-bottom:8px}.tf-ir .inp{width:72px}`),
    document.head.appendChild(e));
}
document.addEventListener("dblclick", (e) => {
  if (route() !== "banket" || UI.bkTab !== "tafels" || !canWrite) return;
  const t = e.target.closest("[data-tfp]");
  !t || t.closest(".tf-los") || (e.preventDefault(), (TF.sel = null), !tfCfg().plaats[t.dataset.tfp]) || tfZet(t.dataset.tfp, "");
});
{
  let e = null,
    t = 0,
    n = !1;
  const a = 90,
    r = () => {
      let l = document.querySelector(".tf-g");
      for (; l && l !== document.body; ) {
        const o = getComputedStyle(l);
        if (/(auto|scroll)/.test(o.overflowY) && l.scrollHeight > l.clientHeight + 2) return l;
        l = l.parentElement;
      }
      return null;
    },
    s = () => {
      if (!n) {
        t = 0;
        return;
      }
      if (e != null) {
        const l = window.innerHeight;
        let o = 0;
        if ((e > l - a ? (o = Math.ceil(((e - (l - a)) / a) * 22)) : e < a && (o = -Math.ceil(((a - e) / a) * 22)), o)) {
          const d = r();
          d ? (d.scrollTop += o) : window.scrollBy(0, o);
        }
      }
      t = requestAnimationFrame(s);
    };
  (document.addEventListener("dragstart", (l) => {
    l.target.closest && l.target.closest("[data-tfp],[data-tfh]") && ((n = !0), (e = null), t || (t = requestAnimationFrame(s)));
  }),
    document.addEventListener("dragover", (l) => {
      n && (e = l.clientY);
    }));
  const i = () => {
    ((n = !1), (e = null));
  };
  (document.addEventListener("dragend", i), document.addEventListener("drop", i));
}
let ET_VORIG = null;
function etReset() {
  try {
    if ((UI.bkTab && UI.bkTab !== "lijst" && ((UI.bkTab = "lijst"), saveUI()), typeof KA_UI < "u" && KA_UI.tab))
      for (const e in KA_UI.tab) delete KA_UI.tab[e];
    (typeof BG < "u" && (BG.tab = null),
      typeof SHF < "u" && (SHF.weerg = "bord"),
      typeof SH < "u" && (SH.tab = "best"),
      typeof AG < "u" && (AG.oud = !1),
      typeof TF < "u" && (TF.sel = null));
  } catch (e) {
    console.warn("eerste tab", e);
  }
}
(etReset(),
  (ET_VORIG = route()),
  window.addEventListener(
    "hashchange",
    () => {
      const e = route();
      (e !== ET_VORIG && etReset(), (ET_VORIG = e));
    },
    !0,
  ));
{
  const e = document.createElement("style");
  ((e.textContent = ".nav a.on,.nav .navdd.on{font-weight:500}"), document.head.appendChild(e));
}
const FR_LEEG = {
    leden: { ledenQ: "", ledenCat: "", ledenF: "alle", ledenStF: "", oudLeden: !1 },
    boekingen: { boekQ: "", boekCat: "", boekRek: "", boekDir: "", boekMaand: "", boekPage: 0 },
  },
  frSnap = (e) => JSON.stringify(Object.keys(FR_LEEG[e]).map((t) => UI[t]));
let FR_KLIK = 0;
const FR_S = {};
function frReset(e) {
  Object.assign(UI, FR_LEEG[e]);
  try {
    saveUI();
  } catch {}
}
for (const e in FR_LEEG) (frReset(e), (FR_S[e] = frSnap(e)));
document.addEventListener(
  "click",
  () => {
    FR_KLIK = Date.now();
  },
  !0,
);
{
  let e = route();
  window.addEventListener(
    "hashchange",
    () => {
      const t = route();
      FR_LEEG[t] && t !== e && ((frSnap(t) !== FR_S[t] && Date.now() - FR_KLIK < 1500) || frReset(t));
      for (const n in FR_LEEG) FR_S[n] = frSnap(n);
      e = t;
    },
    !0,
  );
}
(document.addEventListener("click", (e) => {
  const t = e.target.closest('a[href="#leden"],a[href="#boekingen"]');
  if (!t || t.dataset.act || t.closest(".panel,.tiles,.modal")) return;
  const n = t.getAttribute("href").slice(1);
  route() === n && (frReset(n), (FR_S[n] = frSnap(n)), render(!0));
}),
  document.addEventListener(
    "click",
    (e) => {
      const t = e.target.closest('a[href="#kalenders"]');
      !t ||
        !t.closest("#nav,#navmenu,.navdd") ||
        t.closest(".tabs,[role=tablist]") ||
        (typeof kfFinMag == "function" && kfFinMag() && !e.ctrlKey && !e.metaKey && (e.preventDefault(), (location.hash = "#kalfin")));
    },
    !0,
  ));
const JD_DELEN = {
    rekening: [
      ["Staat van ontvangsten en uitgaven"],
      ["Detail per activiteit en rubriek"],
      ["Staat van het vermogen op", "Staat van het vermogen"],
      ["Verloop van de liquide middelen"],
      ["Openstaande facturen op", "Openstaande facturen"],
      ["Begroting", "Begroting volgend jaar"],
      ["Toelichting"],
      ["Goedkeuring"],
    ],
    verslag: [
      ["Inleiding"],
      ["Leden"],
      ["Activiteiten"],
      ["Enkele cijfers"],
      ["Financieel resultaat per activiteit"],
      ["Vergaderingen"],
      ["Financiële toestand"],
      ["Vooruitblik op", "Vooruitblik volgend jaar"],
      ["Goedkeuring"],
    ],
  },
  jdSleutel = (e) =>
    String(e || "")
      .replace(/\d{1,2}\/\d{1,2}\/\d{4}/g, "")
      .replace(/\b\d{4}\b/g, "")
      .trim(),
  jdUit = (e) => {
    const t = S.config.get("jaardoc") || {};
    return new Set((t.uit || {})[e] || []);
  };
{
  const e = jdRekening,
    t = jdVerslag,
    n = (a, r) => {
      const s = jdUit(r);
      return (s.size && a && Array.isArray(a.secties) && (a.secties = a.secties.filter((i) => !s.has(jdSleutel(i.kop)))), a);
    };
  ((jdRekening = function () {
    return n(e.apply(this, arguments), "rekening");
  }),
    (jdVerslag = function () {
      return n(t.apply(this, arguments), "verslag");
    }));
}
{
  const e = VIEWS.jaardocumenten,
    t = function () {
      const n = e.apply(this, arguments);
      return (
        recht("jaardocumenten") !== "geen" &&
          canWrite &&
          (n.actions =
            (n.actions || "") +
            `<button class="btn iconbtn" data-act="jdInst" aria-label="Instellingen jaardocumenten" title="Instellingen">${ic("instellingen")}</button>`),
        n
      );
    };
  (Object.assign(t, e), (VIEWS.jaardocumenten = t));
}
function jdInst() {
  const e = (t, n) => {
    const a = jdUit(t);
    return `<div class="jdi-k"><h3>${n}</h3>${JD_DELEN[t].map(([r, s]) => `<label class="jdi-r"><input type="checkbox" data-jdi="${t}" value="${esc(r)}"${a.has(r) ? "" : " checked"}><span>${esc(s || r)}</span></label>`).join("")}</div>`;
  };
  (modal(
    "Jaardocumenten",
    `<div class="jdi">${e("rekening", "Jaarrekening")}${e("verslag", "Jaarverslag")}</div>`,
    '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="jdiOk">Bewaren</button>',
  ),
    ($("#jdiOk").onclick = async () => {
      const t = { rekening: [], verslag: [] };
      $$("[data-jdi]").forEach((a) => {
        a.checked || t[a.dataset.jdi].push(a.value);
      });
      const n = { ...stripId(S.config.get("jaardoc") || {}), uit: t };
      (S.config.set("jaardoc", { id: "jaardoc", ...n }), await write("config", "jaardoc", n), closeModal(), toast("Instellingen bewaard."));
    }));
}
document.addEventListener(
  "click",
  (e) => {
    e.target.closest('[data-act="jdInst"]') && (e.preventDefault(), e.stopPropagation(), jdInst());
  },
  !0,
);
{
  const e = document.createElement("style");
  ((e.textContent =
    ".jdi{display:grid;grid-template-columns:1fr 1fr;gap:20px}.jdi h3{font-size:13px;margin:0 0 8px;color:var(--muted);font-weight:600}.jdi-r{display:flex;align-items:center;gap:8px;padding:5px 0;font-size:14px;cursor:pointer}.jdi-r input{width:16px;height:16px;accent-color:var(--accent)}@media(max-width:560px){.jdi{grid-template-columns:1fr}}"),
    document.head.appendChild(e));
}
{
  const e = spKoppel;
  spKoppel = function (t) {
    const n = e.apply(this, arguments);
    return ((n.los = n.los.filter((a) => !(a.werkjaar && Number(a.werkjaar) < Number(JAAR)))), n);
  };
}
RTAB.financien.some((e) => e[0] === "verrekening") || RTAB.financien.push(["verrekening", "Verrekeningen"]);
const RTV = {
  banket: {
    route: "banket",
    tabs: [
      ["lijst", "Inschrijvingen"],
      ["tafels", "Tafelschikking"],
    ],
    nu: () => (UI.bkTab === "tafels" ? "tafels" : "lijst"),
    zet: (e) => {
      ((UI.bkTab = e), saveUI());
    },
    sel: (e) => `[data-act="bkTab"][data-v="${e}"]`,
  },
  webshop: {
    route: "webshop",
    tabs: [
      ["best", "Bestellingen"],
      ["art", "Artikelen"],
    ],
    nu: () => (SH.tab === "art" ? "art" : "best"),
    zet: (e) => {
      SH.tab = e;
    },
    sel: (e) => `[data-sh="tab"][data-v="${e}"]`,
  },
};
function rtvRecht(e, t) {
  const n = RTV[e],
    a = recht(n.route);
  if (typeof ROL > "u" || ROL === "admin") return a;
  const r = rtR();
  if (!r) return a;
  const s = r[e + ":" + t] || a;
  return RN[s] < RN[a] ? s : a;
}
function rtvKies(e) {
  const t = RTV[e];
  if (rtvRecht(e, t.nu()) !== "geen") return;
  const n = t.tabs.find((a) => rtvRecht(e, a[0]) !== "geen");
  n && t.zet(n[0]);
}
{
  const e = magSchrijven;
  magSchrijven = function (t) {
    const n = e.apply(this, arguments);
    t = t || route();
    for (const a in RTV) if (RTV[a].route === t) return n && rtvRecht(a, RTV[a].nu()) === "bewerken";
    return n;
  };
}
function rtvFilter(e, t) {
  if (typeof t != "string" || typeof ROL > "u" || ROL === "admin") return t;
  const n = RTV[e];
  for (const [a] of n.tabs)
    if (rtvRecht(e, a) === "geen") {
      const r = n.sel(a).match(/\[([a-z-]+)="([^"]*)"\]\[data-v="([^"]*)"\]/);
      if (!r) continue;
      t = t.replace(new RegExp(`<(a|button)\\b[^>]*${r[1]}="${r[2]}"[^>]*data-v="${r[3]}"[^>]*>[\\s\\S]*?<\\/\\1>`, "g"), "");
    }
  return (
    n.tabs.filter(([a]) => rtvRecht(e, a) !== "geen").length < 2 &&
      e === "banket" &&
      (t = t.replace(/<nav class="tabs" aria-label="Onderdelen banket">[\s\S]*?<\/nav>/, "")),
    t
  );
}
for (const e in RTV) {
  const t = RTV[e].route,
    n = VIEWS[t];
  if (!n) continue;
  const a = function () {
    (rtvKies(e), typeof canWriteConfirmed < "u" && canWriteConfirmed && ((canWrite = magSchrijven(t)), applyRO()));
    const r = n.apply(this, arguments);
    if (r && typeof r.body == "function") {
      const s = r.body;
      r.body = function () {
        return rtvFilter(e, s.apply(this, arguments));
      };
    } else r && typeof r.body == "string" && (r.body = rtvFilter(e, r.body));
    return r;
  };
  (Object.assign(a, n), (VIEWS[t] = a));
}
function rtvVerberg() {
  if (typeof ROL > "u" || ROL === "admin") return;
  const e = route();
  for (const t in RTV) {
    const n = RTV[t];
    if (n.route === e)
      for (const [a] of n.tabs) rtvRecht(t, a) === "geen" && document.querySelectorAll("#body " + n.sel(a)).forEach((r) => r.remove());
  }
}
{
  const e = document.getElementById("body");
  e && new MutationObserver(rtvVerberg).observe(e, { childList: !0 });
}
{
  const e = rgHtml;
  rgHtml = function (t) {
    let n = e.apply(this, arguments);
    const a = t.rechten || rechtenVanProfiel(t.rol === "admin" ? "lezer" : t.rol);
    for (const r in RTV) {
      const s = a[r] || "geen",
        i = RTV[r].tabs
          .map(([o, d]) => {
            const c = a[r + ":" + o] || s;
            return `<div class="rg-r rg-sub rg-tabr" data-rgt="${r}"><span>${esc(d)}</span><div class="seg rg-seg" role="radiogroup" aria-label="${esc(d)}">${["geen", "lezen", "bewerken"].map((u) => `<button type="button" role="radio" data-rgf="${r}:${o}" data-v="${u}" aria-checked="${c === u}" class="${c === u ? "on" : ""}">${RECHT_LBL[u]}</button>`).join("")}</div></div>`;
          })
          .join(""),
        l = n.match(
          new RegExp(
            `<div class="rg-r[^"]*"><span>[^<]*</span><div class="seg rg-seg"[^>]*>(?:<button[^>]*data-rgf="${r}"[^>]*>[^<]*</button>)+</div></div>`,
          ),
        );
      l && (n = n.replace(l[0], l[0] + i));
    }
    return n;
  };
}
{
  const e = rgLees;
  rgLees = function () {
    const t = e.apply(this, arguments);
    if (!t) return t;
    const n = $("#rgWrap");
    for (const a in RTV)
      for (const [r] of RTV[a].tabs) {
        const s = n.querySelector(`[data-rgf="${a}:${r}"].on`);
        s && (t[a + ":" + r] = RN[s.dataset.v] > RN[t[a]] ? t[a] : s.dataset.v);
      }
    return t;
  };
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-rgf]");
  if (!t || !RTV[t.dataset.rgf]) return;
  const n = $("#rgWrap");
  if (!n) return;
  const a = t.dataset.v;
  n.querySelectorAll(`[data-rgt="${t.dataset.rgf}"]`).forEach((r) =>
    r.querySelectorAll("[data-rgf]").forEach((s) => {
      const i = s.dataset.v === a;
      (s.classList.toggle("on", i), s.setAttribute("aria-checked", i));
    }),
  );
});
const kpR = (e) => Math.round((Number(e) || 0) * 4) / 4;
function kpJlId(e, t) {
  return JAAR + "_" + (e || "x-" + slug(t || "onbekend"));
}
async function kpZet(e, t, n, a) {
  if (((a = kpR(a)), !(a > 0))) return;
  const r = kpJlId(e, t),
    s = S.jaarleden.get(r);
  if (s) {
    await setJLid(r, { kal: !0, kalToegevoegd: !0, [n]: kpR((Number(s[n]) || 0) + a) });
    return;
  }
  const i = {
    jaar: JAAR,
    lidId: e || null,
    naam: e ? "" : t || "",
    kal: !0,
    kalToegevoegd: !0,
    kalOpgehaald: 0,
    kalUitgevoerd: 0,
    kalLog: [],
    [n]: a,
  };
  (S.jaarleden.set(r, { ...i, id: r }), await write("jaarleden", r, i));
}
{
  const e = rmKeurGroep;
  rmKeurGroep = async function (t, n) {
    const a = n && t.soort === "done" ? rdVoorstel(t) : null,
      r = await e.apply(this, arguments);
    if (!n || !canWrite) return r;
    const s = t.ms[0] || {},
      i = s.toon || s.naam || t.toon;
    try {
      if (t.soort !== "done") {
        const l = rmInfo(t.straten).dozen,
          o = S.jaarleden.get(kpJlId(s.lidId, i)) || {},
          d = Number(o.kalOpgehaald) || 0,
          c = kpR(Math.max(0, l - d)),
          u = Number(o.kalMeeTeGeven) || 0;
        c > u
          ? (await kpZet(s.lidId, i, "kalMeeTeGeven", c - u),
            toast(`${kalDoos(c)} klaargezet als nog mee te geven aan ${i}${d ? ` (heeft er al ${kalFmt(d)} in handen)` : ""}.`))
          : c > 0
            ? toast(`${kalDoos(u)} staat al klaar als nog mee te geven aan ${i}.`)
            : l > 0 && toast(`${i} heeft al ${kalDoos(d)} in handen: genoeg voor deze straten.`);
      } else if (a) {
        const l = a.d,
          o = [];
        {
          const d = S.jaarleden.get(kpJlId(s.lidId, i)),
            c = [...S.ronde.values()].some(
              (u) => u && u.jaar === JAAR && u.status === "reserved" && (s.lidId ? u.lidId === s.lidId : norm(u.by || "") === norm(i)),
            );
          d &&
            (Number(d.kalMeeTeGeven) || 0) > 0 &&
            l.nodig !== !0 &&
            (!c || l.nodig === !1) &&
            (await setJLid(d.id, { kalMeeTeGeven: 0 }), o.push("nog mee te geven vervallen"));
        }
        (l.over === !0 &&
          Number(l.rest) > 0 &&
          (await kpZet(s.lidId, i, "kalTerugTeBrengen", l.rest), o.push(`${kalDoos(kpR(l.rest))} terug te brengen`)),
          l.nodig === !0 &&
            Number(l.nodigN) > 0 &&
            (await kpZet(s.lidId, i, "kalMeeTeGeven", l.nodigN), o.push(`${kalDoos(kpR(l.nodigN))} nog mee te geven`)),
          o.length && toast(`${i}: ${o.join(" en ")} (zie Verdeling).`));
      }
    } catch (l) {
      toast("Dozen niet klaargezet: " + (l.message || l), !0);
    }
    return (renderBody(), r);
  };
}
{
  const e = rdToepassen;
  rdToepassen = function (t, n) {
    return (t && t.d && t.d.nodig === !0 && Number(t.d.nodigN) > 0 && (t = { ...t, d: { ...t.d, nodig: null } }), e.call(this, t, n));
  };
}
{
  const e = kalBeweeg;
  kalBeweeg = function (t, n, a) {
    const r = S.jaarleden.get(t),
      s = (r && Number(r.kalMeeTeGeven)) || 0,
      i = (r && Number(r.kalTerugTeBrengen)) || 0,
      l = e.apply(this, arguments);
    return (
      r && n === "mee" && a > 0 && s > 0 && setJLid(t, { kalMeeTeGeven: Math.max(0, kpR(s - a)) }),
      r && n === "terug" && i > 0 && setJLid(t, { kalTerugTeBrengen: Math.max(0, kpR(i - a)) }),
      l
    );
  };
}
function kpPills(e) {
  if (!canWrite) return "";
  const t = Number(e.kalMeeTeGeven) || 0,
    n = Number(e.kalTerugTeBrengen) || 0;
  return t > 0
    ? `<button type="button" class="kp-p kp-mee" data-kpmee="${esc(e.id)}" title="Bevestigen dat de dozen meegegeven zijn">${ic("plus")}${kalFmt(t)} mee te geven</button>`
    : "";
}
{
  const e = kalTable;
  kalTable = function () {
    let t = e.apply(this, arguments);
    for (const n of S.jaarleden.values()) {
      if (Number(n.jaar) !== JAAR || !((n.kalMeeTeGeven || 0) > 0 || (n.kalTerugTeBrengen || 0) > 0)) continue;
      const a = kpPills(n);
      if (!a) continue;
      const r = esc(n.id);
      {
        const s = t.indexOf(`data-act="kalLog" data-id="${r}" title="Geschiedenis en correctie"`);
        if (s >= 0) {
          const i = t.indexOf("</div></td></tr>", s);
          if (i > 0) {
            let l = t.slice(s, i);
            const o = [...a.matchAll(/<button[\s\S]*?<\/button>/g)].map((u) => u[0]),
              d = o.find((u) => u.includes("data-kpmee")),
              c = o.find((u) => u.includes("data-kpterug"));
            if (c) {
              const u = l.match(/<button class="btn sm" data-kal-terug="[^"]*"[\s\S]*?<\/button>/);
              l = u ? l.replace(u[0], c.replace('class="kp-p', 'class="btn sm kp-p')) : l + c.replace('class="kp-p', 'class="btn sm kp-p');
            }
            if (d) {
              const u = d.replace('class="kp-p', 'class="btn sm kp-p'),
                g = l.match(/<button class="btn sm" data-act="kalOphalen"[^>]*>[\s\S]*?<\/button>/);
              l = g ? l.replace(g[0], u) : l + u;
            }
            t = t.slice(0, s) + l + t.slice(i);
          }
        }
      }
      t = t.replace(
        new RegExp(
          `(data-act="kalOpen" data-id="${r.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"[^>]*>\\s*<span class="ml-m"><span class="ml-n"><b>[^<]*</b>)`,
        ),
        `$1<span class="kp-w">${a.replace(/<button type="button"/g, '<span role="button" tabindex="0"').replace(/<\/button>/g, "</span>")}</span>`,
      );
    }
    return t;
  };
}
const kpVul = (e) =>
  setTimeout(() => {
    const t = $("#kalN");
    t && ((t.value = e), t.dispatchEvent(new Event("input", { bubbles: !0 })));
  }, 30);
document.addEventListener(
  "click",
  (e) => {
    const t = e.target.closest("[data-kpmee]"),
      n = e.target.closest("[data-kpterug]");
    if (!(!t && !n) && (e.preventDefault(), e.stopPropagation(), !!canWrite))
      if (t) {
        const a = S.jaarleden.get(t.dataset.kpmee);
        if (!a) return;
        kalMee(a.id);
        const r = Math.max(0, Math.floor((Number(kalStats(ctx()).stock) || 0) * 4) / 4);
        (r > 0 && kpVul(Math.min(Number(a.kalMeeTeGeven) || 0, r)), kpNegeerLink(a));
      } else {
        const a = S.jaarleden.get(n.dataset.kpterug);
        if (!a) return;
        (kalTerug(a.id), kpVul(Math.min(a.kalTerugTeBrengen, a.kalOpgehaald || 0)));
      }
  },
  !0,
);
{
  const e = document.createElement("style");
  ((e.textContent = `.kp-w{display:inline-flex;gap:6px;flex-wrap:wrap;margin-left:8px;vertical-align:middle}.kp-p{display:inline-flex;align-items:center;gap:4px;font:inherit;font-size:12px;font-weight:600;border-radius:999px;padding:2px 9px;cursor:pointer;border:1px solid}.kp-p svg{width:12px;height:12px;fill:none;stroke:currentColor;stroke-width:2.2}
.kp-mee{color:#b45309;background:#fff7ed;border-color:#fdba74}.kp-mee:hover{background:#ffedd5}.kp-terug{color:#6d28d9;background:#f5f3ff;border-color:#c4b5fd}.kp-terug:hover{background:#ede9fe}.ml-n .kp-w{margin-left:6px}.kal-ag .kp-p{justify-content:center;min-width:112px;border-radius:8px}`),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent =
    ".btn.sm.kp-p{font:600 13px/1.2 var(--f-body);padding:4px 10px;border-radius:6px;gap:7px}.btn.sm.kp-p svg{width:16px;height:16px;stroke-width:1.9}"),
    document.head.appendChild(e));
}
{
  const e = kalTable;
  kalTable = function () {
    let t = e.apply(this, arguments);
    try {
      const n = [...S.jaarleden.values()].filter((l) => l.jaar === JAAR && l.kal).reduce((l, o) => l + (Number(o.kalMeeTeGeven) || 0), 0);
      if (!(n > 0)) return t;
      const a = kalStats(ctx()).stock,
        r = n > a,
        s = `<th class="kp-th"><div class="kal-ag"><span class="kp-tot${r ? " te" : ""}" title="${r ? `Niet genoeg stock: nog ${kalFmt(a)} in stock` : `Stock volstaat: nog ${kalFmt(a)} in stock`}">${kalFmt(n)} mee te geven</span><span></span><span></span></div></th>`,
        i = t.indexOf("<th></th></tr></thead>");
      i >= 0 && (t = t.slice(0, i) + s + t.slice(i + 9));
    } catch (n) {
      console.warn(n);
    }
    return t;
  };
}
{
  const e = document.createElement("style");
  ((e.textContent =
    ".kp-th{text-align:left}.kp-tot{display:inline-block;font-size:12.5px;font-weight:600;color:#b45309;background:#fff7ed;border:1px solid #fdba74;border-radius:6px;padding:2px 8px;text-transform:none;letter-spacing:0}.kp-tot.te{color:#b91c1c;background:#fef2f2;border-color:#fca5a5}"),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent =
    ".kp-th .kp-tot{display:flex;align-items:center;justify-content:center;box-sizing:border-box;width:100%;min-height:28px;white-space:nowrap}"),
    document.head.appendChild(e));
}
function kpNegeerLink(e) {
  setTimeout(() => {
    const t = $("#modal .modal-f");
    if (!t || t.querySelector(".kp-neg")) return;
    const n = document.createElement("a");
    ((n.href = "#"),
      (n.className = "kp-neg"),
      (n.dataset.kpneg = e.id),
      (n.textContent = `${kalFmt(Number(e.kalMeeTeGeven) || 0)} mee te geven negeren`),
      (n.title = "Het openstaande aantal wegnemen zonder dozen mee te geven"),
      t.prepend(n));
  }, 40);
}
document.addEventListener("click", async (e) => {
  const t = e.target.closest("[data-kpneg]");
  if (!t || (e.preventDefault(), !canWrite)) return;
  const n = S.jaarleden.get(t.dataset.kpneg);
  if (!n) return;
  const a = Number(n.kalMeeTeGeven) || 0,
    r = typeof kalNaam == "function" ? kalNaam(n) : n.naam || "";
  try {
    (await setJLid(n.id, { kalMeeTeGeven: 0 }),
      closeModal(),
      toast(`${kalDoos(kpR(a))} mee te geven${r ? ` aan ${r}` : ""} genegeerd.`),
      renderBody());
  } catch (s) {
    toast("Lukt niet: " + (s.message || s), !0);
  }
});
{
  const e = document.createElement("style");
  ((e.textContent =
    "#modal .modal-f .kp-neg{margin-right:auto;align-self:center;font-size:13.5px;color:var(--text-secondary,var(--muted));text-decoration:underline;text-underline-offset:2px;cursor:pointer}#modal .modal-f .kp-neg:hover{color:var(--text-primary,var(--ink))}"),
    document.head.appendChild(e));
}
{
  const e = kalBeweeg;
  kalBeweeg = function (t, n, a, r) {
    if (n === "mee" && Number(a) > 0 && !(r && r.reden)) {
      const s = Math.max(0, Math.floor((Number(kalStats(ctx()).stock) || 0) * 4) / 4);
      if (Number(a) > s + 1e-9) {
        toast(
          s > 0
            ? `Er zijn nog maar ${kalDoos(s)} in stock: meer meegeven kan niet.`
            : "Er zijn geen dozen meer in stock: meegeven kan niet.",
          !0,
        );
        return;
      }
    }
    return e.apply(this, arguments);
  };
}
const ksAan = () => ((S.config.get("algemeen") || {}).kalSnel || {}).aan !== !1;
function ksMag() {
  return ROL === "admin" || recht("kalenders") === "bewerken" || (typeof rechtRuw == "function" && rechtRuw("kalverdeling") === "bewerken");
}
ICON.ksdoos = '<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/><path d="M7.5 5.2 16.5 9.8"/>';
const KS_DEEL = [
  [0.25, "¼"],
  [0.5, "½"],
  [0.75, "¾"],
];
function ksOpen() {
  if (!ksMag()) return;
  const e = ctx(),
    t = kalStats(e),
    n = e.leden.map((f) => ({ id: f.id, n: naamVol(f).trim(), z: norm(f.voornaam + " " + f.naam + " " + f.naam + " " + f.voornaam) }));
  for (const f of t.rows) !f.lidId && f.naam && n.push({ id: null, n: f.naam, z: norm(f.naam), jl: f.id });
  n.sort((f, k) => f.n.localeCompare(k.n, "nl"));
  let a = "mee",
    r = null,
    s = 1,
    i = 0,
    l = -1,
    o = [];
  modal(
    "Kalenders",
    `<div class="stack ks-dlg">
    <div class="seg ks-soort" role="radiogroup" aria-label="Wat wil je doen?"><button type="button" class="on" data-kss="mee">Meegeven</button><button type="button" data-kss="terug">Terugbrengen</button></div>
    <div class="form ks-form"><div class="fld full kal-ac"><label for="ksWie">Naam</label><input id="ksWie" autocomplete="off" placeholder="Begin te typen…" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="ksSug"><div class="kal-sug" id="ksSug" role="listbox" hidden></div><span class="help" id="ksInfo" hidden></span></div></div>
    <div id="ksDoz"></div><div class="err" id="ksErr"></div></div>`,
    '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="ksOk" disabled>Bevestigen</button>',
  );
  const d = $("#ksWie"),
    c = $("#ksSug"),
    u = () => (r ? S.jaarleden.get(r.jl || kpJlId(r.id, r.n)) : null),
    g = () => {
      const f = u();
      return (f && Number(f.kalOpgehaald)) || 0;
    },
    m = () => {
      const f = g(),
        k = u(),
        v = (k && Number(k.kalMeeTeGeven)) || 0,
        y = r
          ? [f > 0 ? `${esc(r.n)} heeft al <b>${kalDoos(f)}</b> in handen` : "", v > 0 ? `nog <b>${kalFmt(v)}</b> mee te geven` : ""]
              .filter(Boolean)
              .join(" · ")
          : "";
      if ((($("#ksInfo").hidden = !y), ($("#ksInfo").innerHTML = y ? y.charAt(0).toUpperCase() + y.slice(1) + "." : ""), a === "terug")) {
        const E = Math.floor(f + 1e-9);
        s > E && (s = E);
      }
      const A = a === "terug" ? Math.floor(f + 1e-9) : 99,
        M = a === "mee" ? "Begonnen doos" : "Begonnen doos terug · hoeveel zit er nog in?";
      $("#ksDoz").innerHTML =
        `<div class="ks-r"><span>Volle dozen</span><div class="ks-st"><button type="button" data-ksv="-1"${s <= 0 ? " disabled" : ""} aria-label="Eén minder">−</button><b>${s}</b><button type="button" data-ksv="1"${s >= A ? " disabled" : ""} aria-label="Eén meer">+</button></div></div>
      <div class="ks-r ks-r2"><span>${M}</span><div class="seg ks-deel">${[[0, "Geen"], ...KS_DEEL].map(([E, I]) => `<button type="button" data-ksd="${E}" class="${i === E ? "on" : ""}"${a === "terug" && E && s + 1 > f + 1e-9 ? " disabled" : ""}>${I}</button>`).join("")}</div></div>`;
      const w = a === "mee" ? s + i : s + (i ? 1 : 0),
        z = $("#ksOk");
      ((z.disabled = !d.value.trim() || !(w > 0) || (a === "terug" && !r)),
        (z.textContent = w > 0 ? (a === "mee" ? `${kalDoos(s + i)} meegeven` : `${kalDoos(w)} terugbrengen`) : "Bevestigen"));
    },
    h = () => {
      const f = norm(d.value);
      ((o = f ? n.filter((k) => f.split(/\s+/).every((v) => k.z.includes(v))).slice(0, 6) : []),
        (l = o.length ? 0 : -1),
        (c.innerHTML = o
          .map((k, v) => `<button type="button" role="option" data-i="${v}" class="${v === l ? "on" : ""}">${esc(k.n)}</button>`)
          .join("")),
        (c.hidden = !o.length),
        d.setAttribute("aria-expanded", String(!!o.length)));
    },
    x = () => {
      a !== "terug" || !r || ((s = Math.floor(g() + 1e-9)), (i = 0));
    },
    b = () => {
      const f = u(),
        k = f ? Math.round((Number(f.kalMeeTeGeven) || 0) * 4) / 4 : 0;
      if (a !== "mee" || !(k > 0)) return;
      s = Math.floor(k + 1e-9);
      const v = Math.round((k - s) * 4) / 4;
      i = [0.25, 0.5, 0.75].includes(v) ? v : 0;
    },
    p = (f) => {
      ((r = f), (d.value = f.n), (c.hidden = !0), b(), x(), m());
    };
  (d.addEventListener("input", () => {
    ((r = null), h(), m());
  }),
    d.addEventListener("keydown", (f) => {
      f.key === "Enter" && l >= 0 && !c.hidden && (f.preventDefault(), p(o[l]));
    }),
    c.addEventListener("mousedown", (f) => {
      const k = f.target.closest("[data-i]");
      k && (f.preventDefault(), p(o[+k.dataset.i]));
    }),
    d.addEventListener("blur", () =>
      setTimeout(() => {
        if (((c.hidden = !0), !r)) {
          const f = norm(d.value).split(/\s+/).sort().join(" "),
            k = n.find((v) => norm(v.n).split(/\s+/).sort().join(" ") === f);
          k && ((r = k), b(), x(), m());
        }
      }, 150),
    ),
    $(".ks-dlg").addEventListener("click", (f) => {
      const k = f.target.closest("[data-kss]"),
        v = f.target.closest("[data-ksv]"),
        y = f.target.closest("[data-ksd]");
      k
        ? ((a = k.dataset.kss),
          document.querySelectorAll("[data-kss]").forEach((A) => A.classList.toggle("on", A === k)),
          a === "terug" ? ((s = Math.min(s, Math.floor(g() + 1e-9))), (i = 0), x()) : (!s && !i && (s = 1), b()),
          m())
        : v
          ? ((s = Math.max(0, s + Number(v.dataset.ksv))), m())
          : y && !y.disabled && ((i = Number(y.dataset.ksd)), m());
    }),
    m(),
    setTimeout(() => d.focus(), 40),
    ($("#ksOk").onclick = async () => {
      const f = d.value.trim();
      if (!f) return;
      if (!r) {
        const y = norm(f).split(/\s+/).sort().join(" ");
        r = n.find((A) => norm(A.n).split(/\s+/).sort().join(" ") === y) || null;
      }
      if (a === "terug") {
        const y = u();
        if (!y || !(g() > 0)) {
          $("#ksErr").textContent = "Deze persoon heeft volgens de lijst geen dozen in handen.";
          return;
        }
        (closeModal(), s > 0 && (await kalBeweeg(y.id, "terug", s, { rest: 1 })), i && (await kalBeweeg(y.id, "terug", 1, { rest: i })));
        return;
      }
      const k = Math.round((s + i) * 4) / 4;
      if (!(k > 0)) return;
      const v = r && r.jl ? r.jl : JAAR + "_" + (r && r.id ? r.id : "x-" + slug(f));
      if (!S.jaarleden.get(v)) {
        const y = (r && r.id) || null;
        await write("jaarleden", v, {
          jaar: JAAR,
          lidId: y,
          naam: y ? "" : f,
          kal: !0,
          kalToegevoegd: !0,
          kalOpgehaald: 0,
          kalUitgevoerd: 0,
          kalLog: [],
        });
      }
      (closeModal(), kalBeweeg(v, "mee", k));
    }));
}
document.addEventListener("click", (e) => {
  e.target.closest("[data-ks-open]") && (e.preventDefault(), ksOpen());
});
{
  const e = VIEWS.dashboard,
    t = function () {
      const n = e.apply(this, arguments),
        a = n.body;
      return (
        (n.body = function () {
          const r = a.apply(this, arguments);
          return !ksMag() || !ksAan()
            ? r
            : `<button type="button" class="btn ks-knop" data-ks-open>${ic("ksdoos")}Kalenders meegeven / terugbrengen</button>` + r;
        }),
        n
      );
    };
  (Object.assign(t, e), (VIEWS.dashboard = t));
}
{
  const e = document.createElement("style");
  ((e.textContent = `.ks-knop{display:none}
@media(max-width:760px){.ks-knop{display:flex;width:100%;justify-content:center;gap:8px;margin:0 0 12px;padding:10px 12px;font-size:14.5px;font-weight:500;background:color-mix(in srgb,var(--good,#18794A) 8%,var(--surface));border:1px solid color-mix(in srgb,var(--good,#18794A) 35%,transparent);color:var(--good,#18794A)}.ks-knop svg{width:18px;height:18px;stroke:currentColor}}
.ks-dlg{gap:18px}.ks-soort{display:grid;grid-template-columns:1fr 1fr}.ks-soort button{padding:10px 8px}.ks-form{margin:0}.ks-form .fld{gap:6px}.ks-form label{margin-bottom:2px}#ksDoz{display:flex;flex-direction:column;gap:14px;padding-top:2px}
.ks-r{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:40px}.ks-r>span{font-weight:600;font-size:14px}
.ks-st{display:inline-flex;align-items:center;gap:8px}.ks-st button{width:36px;height:36px;padding:0;border:1px solid var(--line-strong);border-radius:9px;background:var(--surface);font-size:18px;line-height:1;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;color:inherit}
.ks-st button:disabled{opacity:.35;cursor:default}.ks-st b{min-width:22px;text-align:center;font-size:16px}
.ks-r2{flex-direction:column;align-items:stretch;gap:8px}.ks-deel{display:grid;grid-template-columns:repeat(4,1fr)}.ks-deel button{padding:8px 6px}.ks-deel button:disabled{opacity:.35}
#ksInfo{display:block;margin-top:2px}#ksInfo[hidden]{display:none}.ks-form .kal-sug{top:calc(100% + 4px)}`),
    document.head.appendChild(e));
}
{
  const e = modal;
  modal = function (t) {
    const n = e.apply(this, arguments);
    try {
      if (/^Instellingen kalenders \d{4}$/.test(String(t || "")) && ksMag() && !document.getElementById("ksSw")) {
        const a = document.querySelector(".modal .modal-b") || document.querySelector(".modal");
        a &&
          a.insertAdjacentHTML(
            "beforeend",
            `<div class="pi-sec" style="margin-top:14px"><label class="ws-row"><span class="ws-sw"><input type="checkbox" id="ksSw"${ksAan() ? " checked" : ""}><i></i></span><span><b>Knop "Kalenders meegeven / terugbrengen" op het dashboard</b></span></label></div>`,
          );
      }
    } catch {}
    return n;
  };
}
document.addEventListener("change", async (e) => {
  if (e.target.id !== "ksSw") return;
  const t = S.config.get("algemeen") || {};
  try {
    (await write("config", "algemeen", { ...stripId(t), kalSnel: { aan: e.target.checked } }),
      toast(e.target.checked ? "De knop op het dashboard staat aan." : "De knop op het dashboard staat uit."));
  } catch (n) {
    ((e.target.checked = !e.target.checked), toast(n.message, !0));
  }
});
const KK = { aan: !1, laag: null, sel: new Map(), terug: new Map(), r: null },
  KK_IC =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.12 15.88M14.47 14.48 20 20M8.12 8.12 12 12"/></svg>';
function kkKnop(e) {
  if (ROL !== "admin") return;
  const t = e && e.querySelector(".kr-zoom");
  if (!t || t.querySelector(".kk-b")) return;
  const n = document.createElement("button");
  ((n.type = "button"),
    (n.className = "kk-b"),
    (n.innerHTML = KK_IC),
    (n.title = "Lijnstukken verwijderen"),
    n.setAttribute("aria-label", "Lijnstukken verwijderen"),
    n.setAttribute("aria-pressed", "false"),
    (n.onclick = () => kkZet(!KK.aan)),
    t.appendChild(n));
}
{
  const e = krHost;
  krHost = function () {
    const t = e.apply(this, arguments);
    try {
      kkKnop(t);
    } catch (n) {
      console.warn(n);
    }
    return t;
  };
}
const kkSk = (e, t) =>
  [e, t]
    .map((n) => (+n[0]).toFixed(5) + "," + (+n[1]).toFixed(5))
    .sort()
    .join(">");
function kkStukken() {
  const e = KR.map.getBounds().pad(0.15),
    t = new Map();
  for (const n of KR_ALLE) {
    if (KR_VERB.has(n.id)) continue;
    const a = [
      ...(n.g ? KRE.delen(n.g) : []),
      ...(KR_LIJN.get(n.id) || []).filter(Array.isArray),
      ...(KR_DELEN.get(n.id) || []).flatMap((r) => (r.g ? KRE.delen(r.g) : [])),
    ];
    for (const r of a)
      if (!(!r || r.length < 2))
        for (let s = 1; s < r.length; s++) {
          const i = r[s - 1],
            l = r[s];
          if (!e.contains(i) && !e.contains(l)) continue;
          const o = n.id + "%" + kkSk(i, l);
          t.has(o) || t.set(o, { k: o, sid: n.id, n: n.n, p: [i, l] });
        }
  }
  return [...t.values()];
}
function kkVerborgen() {
  const e = KR.map.getBounds().pad(0.15),
    t = [],
    n = (S.config.get("kaart") || {}).verborgen || [],
    a = (s) => {
      const i = KR_ALLE.find((l) => l.id === s);
      return i ? i.n : s;
    },
    r = (s) => s.split(",").map(Number);
  for (const s of n) {
    const i = String(s).match(/^(.+?)([@%#])(.+)$/);
    if (!i) continue;
    const [, l, o, d] = i;
    if (o === "#") {
      const [u, g, m] = r(d);
      isFinite(u) && e.contains([u, g]) && t.push({ k: s, n: a(l), c: [u, g], r: m || 8 });
      continue;
    }
    const c = d.split(">").map(r);
    c.length === 2 && c.every((u) => isFinite(u[0]) && isFinite(u[1])) && c.some((u) => e.contains(u)) && t.push({ k: s, n: a(l), p: c });
  }
  return t;
}
function kkTeken() {
  if (!KK.aan || !KR.map) return;
  (KK.laag && KK.laag.remove(), (KK.laag = L.layerGroup().addTo(KR.map)));
  const e = KR.host && KR.host.querySelector(".kk-bar");
  if (KR.map.getZoom() < 16) {
    kkBar();
    const t = KR.host && KR.host.querySelector(".kk-bar .kk-t");
    t && (t.textContent = "Zoom verder in om de lijnstukken te zien.");
    return;
  }
  KK.r || (KK.r = L.canvas({ tolerance: 9, pane: "markerPane" }));
  for (const t of kkStukken()) {
    const n = KK.sel.has(t.k),
      a = L.polyline(t.p, {
        renderer: KK.r,
        color: n ? "#d6242c" : "#3b3f46",
        weight: n ? 6 : 3,
        opacity: n ? 0.95 : 0.75,
        dashArray: n ? null : "6 5",
        interactive: !0,
      }).addTo(KK.laag);
    (a.on("mouseover", () => {
      KK.sel.has(t.k) || a.setStyle({ color: "#d6242c", opacity: 0.6, weight: 5 });
    }),
      a.on("mouseout", () => {
        KK.sel.has(t.k) || a.setStyle({ color: "#3b3f46", opacity: 0.75, weight: 3 });
      }),
      a.on("click", (r) => {
        (L.DomEvent.stop(r), KK.sel.has(t.k) ? KK.sel.delete(t.k) : KK.sel.set(t.k, t), kkTeken());
      }),
      a.bindTooltip(esc(t.n), { sticky: !0, direction: "top", opacity: 0.9 }));
  }
  for (const t of kkVerborgen()) {
    const n = KK.terug.has(t.k),
      a = {
        renderer: KK.r,
        color: n ? "#15803d" : "#e8890c",
        weight: n ? 6 : 4,
        opacity: 0.9,
        dashArray: n ? null : "2 6",
        interactive: !0,
      },
      r = t.c ? L.circle(t.c, { ...a, radius: t.r, fill: !1 }) : L.polyline(t.p, a);
    (r.addTo(KK.laag),
      r.on("click", (s) => {
        (L.DomEvent.stop(s), KK.terug.has(t.k) ? KK.terug.delete(t.k) : KK.terug.set(t.k, t), kkTeken());
      }),
      r.bindTooltip(esc(t.n) + " – verborgen, tik om terug te tonen", { sticky: !0, direction: "top", opacity: 0.9 }));
  }
  kkBar();
}
function kkBar() {
  const e = KR.host;
  if (!e) return;
  let t = e.querySelector(".kk-bar");
  if (!KK.aan) {
    t && t.remove();
    return;
  }
  t || ((t = document.createElement("div")), (t.className = "kk-bar"), e.appendChild(t));
  const n = KK.sel.size,
    a = KK.terug.size,
    r = [n ? `<b>${n}</b> weg` : "", a ? `<b>${a}</b> terug tonen` : ""].filter(Boolean).join(" · ");
  t.innerHTML = `<span class="kk-t">${r || 'Tik een lijnstukje aan om het weg te halen, of een <span class="kk-or">oranje</span> stukje om het terug te tonen.'}</span>
    <button type="button" class="btn sm" data-kk="stop">Stoppen</button><button type="button" class="btn sm primary" data-kk="weg"${n || a ? "" : " disabled"}>Opslaan</button>`;
}
function kkZet(e) {
  KK.aan = e;
  const t = KR.host && KR.host.querySelector(".kk-b");
  if ((t && (t.setAttribute("aria-pressed", String(e)), t.classList.toggle("on", e)), !e)) {
    (KK.sel.clear(), KK.terug.clear(), KK.laag && (KK.laag.remove(), (KK.laag = null)), kkBar());
    return;
  }
  (KR.map._kkMove ||
    ((KR.map._kkMove = !0),
    KR.map.on("moveend zoomend", () => {
      KK.aan && kkTeken();
    })),
    kkTeken());
}
(document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-kk]");
  if (!t) return;
  if (t.dataset.kk === "stop") {
    kkZet(!1);
    return;
  }
  const n = [...((S.config.get("kaart") || {}).verborgen || [])],
    a = [...KK.sel.keys()],
    r = new Set(KK.terug.keys()),
    s = [
      a.length ? `${a.length} ${a.length === 1 ? "lijnstukje" : "lijnstukjes"} van de kaart halen` : "",
      r.size ? `${r.size} ${r.size === 1 ? "stukje" : "stukjes"} terug tonen` : "",
    ]
      .filter(Boolean)
      .join(" en ");
  confirmBox(s.charAt(0).toUpperCase() + s.slice(1) + "?", "Opslaan", () => krVbZet([...new Set([...n.filter((i) => !r.has(i)), ...a])]));
}),
  window.addEventListener("hashchange", () => {
    KK.aan && route() !== "ronde" && kkZet(!1);
  }));
{
  const e = document.createElement("style");
  ((e.textContent = `.kr-zoom .kk-b svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.kr-zoom .kk-b.on{background:#d6242c!important;color:#fff!important}
.kk-bar{position:absolute;left:50%;bottom:16px;transform:translateX(-50%);z-index:1000;display:flex;align-items:center;gap:10px;background:var(--surface,#fff);border:1px solid var(--line);border-radius:12px;box-shadow:0 6px 20px rgba(0,0,0,.15);padding:8px 10px 8px 14px;font-size:13.5px;max-width:calc(100% - 32px);flex-wrap:wrap}
.kk-bar .kk-t{flex:1;min-width:0}.kk-or{color:#c2410c;font-weight:600}`),
    document.head.appendChild(e));
}
(function () {
  const e = document.createElement("style");
  ((e.textContent = `
#app .kr-card{border-radius:16px}
#app .kr-card #krCardT{border-left:3px solid var(--accent);padding-left:10px}
#app .kr-card.uni .kr-card-h{align-items:flex-start}
#app .kr-card.uni .kr-card-t{flex-direction:column;align-items:stretch;gap:0}
#app .kr-card.uni #krCardM{display:flex;flex-direction:column;gap:1px;margin-top:8px;font-size:13px;color:var(--muted)}
#app .kr-card.uni #krCardM b{font-size:15px;font-weight:600;color:var(--ink)}
#app .kr-card.uni #krCardM small{font-size:12px;color:var(--muted)}
#app .kr-card.uni .kr-lt{margin:24px -2px 0 0}
#app .kr-card .kr-ml{border:0;border-top:1px solid var(--line);border-bottom:1px solid var(--line);border-radius:0}
#app .kr-card .kr-ml li{padding:9px 0}
#app .kr-card .kr-ml-a{color:var(--ink);font-size:14px}
#app .kr-card .kr-wis{display:inline-flex;align-items:center;gap:6px;margin-top:10px;padding:0;border:0;background:none;color:var(--muted);font-size:14px;cursor:pointer;text-decoration:underline;text-underline-offset:3px;text-decoration-color:var(--line-strong)}
#app .kr-card .kr-wis:hover{color:var(--ink)}
#app .kr-card .kr-wis svg{width:15px;height:15px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#app .kr-card .kr-seg{gap:3px;padding:3px;border:1px solid var(--line);border-radius:12px;background:var(--sunken);overflow:visible}
#app .kr-card .kr-seg button,#app .kr-card .kr-seg button+button{border:0;border-radius:9px;background:transparent;color:var(--ink);font-weight:500;min-height:40px;box-shadow:none;cursor:pointer}
#app .kr-card .kr-seg button:hover,#app .kr-card .kr-seg #krResBtn:hover,#app .kr-card .kr-seg #krDone:hover,#app .kr-card .kr-seg #krTodo:hover{background:var(--surface);color:var(--ink);box-shadow:0 1px 2px rgba(0,0,0,.08)}
#app .kr-card .kr-seg button[aria-pressed="true"],#app .kr-card .kr-seg button[aria-pressed="true"]:hover{background:var(--ink);color:var(--surface);box-shadow:0 1px 2px rgba(0,0,0,.14);cursor:default}
#app .kr-card .kr-seg svg{display:none}
#app .kr-card .kr-seg{border-radius:11px}
#app .kr-card .kr-seg button,#app .kr-card .kr-seg button+button{min-height:36px;height:36px;padding:0 10px;border-radius:8px;font-size:14.5px;font-weight:400}`),
    document.head.appendChild(e));
  const t = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v6M14 11v6"/></svg>',
    n = krCard;
  krCard = function () {
    const a = n.apply(this, arguments),
      r = KR.host && KR.host.querySelector("#krCard");
    if (!r) return a;
    const s = r.querySelector("#krDone");
    s && s.textContent !== "Bedeeld" && (s.textContent = "Bedeeld");
    const i = KR.ss.size > 1 && r.classList.contains("multi") && !r.hidden,
      l = r.querySelector("#krMulti"),
      o = r.querySelector("#krCardL"),
      d = r.querySelector("#krCardX");
    let c = r.querySelector(".kr-wis");
    if (i) {
      const u = [...KR.ss].filter((b) => KR.byId.has(b)),
        g = u.reduce((b, p) => b + (KR.byId.get(p).a || 0), 0),
        m = jaarCfg(JAAR).perDoos || 100,
        h = Math.ceil(g / m);
      if (
        (r.classList.remove("rij"),
        r.classList.add("uni"),
        (r.querySelector("#krCardT").textContent = "Selectie"),
        (r.querySelector("#krCardM").innerHTML =
          `<b>${u.length} straten · ${krNum(g)} adressen</b><small>Geschatte hoeveelheid: ${krNum(h)} ${h === 1 ? "doos" : "dozen"}</small>`),
        o)
      ) {
        const b = r.querySelector(".kr-card-t");
        o.previousElementSibling !== b && b.after(o);
      }
      (d && (d.hidden = !0),
        l &&
          l.querySelectorAll(".kr-ml-n small").forEach((b) => {
            b.textContent === "gedaan" && (b.textContent = "bedeeld");
          }));
      const x = !(l && l.querySelector(".kr-ml") && l.querySelector(".kr-ml").hidden);
      c && c.remove();
    } else {
      (r.classList.remove("uni"), d && (d.hidden = !1), c && (c.hidden = !0));
      const u = r.querySelector("#krCardM");
      u && / · gedaan door /.test(u.textContent) && (u.textContent = u.textContent.replace(" · gedaan door ", " · bedeeld door "));
    }
    return a;
  };
})();
{
  const e = krHistory;
  krHistory = function (t) {
    let n = e.apply(this, arguments);
    return (
      (n = n.replace(/<div class="ml-row kr-mr"[\s\S]*?<\/div>(?=<div class="ml-row kr-mr"|<\/div>$|<\/div><div class="tw)/g, (a) => {
        const r = a.match(/data-act="krWis" data-id="([^"]*)"/);
        return a
          .replace(/\s*<button type="button" class="iconbtn2 kr-x"[^>]*>[\s\S]*?<\/button>/, "")
          .replace(/data-act="krToon" data-id="[^"]*"/, r ? `data-kr-lijst="${r[1]}"` : "$&");
      })),
      (n = n.replace(/<tr>[\s\S]*?<\/tr>/g, (a) => {
        const r = a.match(/data-act="krWis" data-id="([^"]*)"/);
        return r
          ? a
              .replace(
                /<td class="num"><button type="button" class="btn sm ghost danger" data-w data-act="krWis"[\s\S]*?<\/button><\/td>/,
                "",
              )
              .replace(/data-act="krToon" data-id="[^"]*" title="Toon op de kaart"/, `data-kr-lijst="${r[1]}" title="Openen"`)
          : a;
      })),
      n
        .replace(/<span class="pill ok">Gedaan<\/span>/g, '<span class="pill ok">Bedeeld</span>')
        .replace('<col style="width:52px">', "")
        .replace("<th></th></tr></thead>", "</tr></thead>")
    );
  };
}
function krLijstPop(e) {
  const t = { ...krAll(), ...krDelen() },
    n = t[e];
  if (!n) return;
  const a = KR_DEEL.get(e),
    r = KR.byId.get(a ? a.sid : e);
  if (!r) return;
  const s = n.status === "reserved";
  modal(
    esc(r.n) + (a ? " · deel " + a.nr : ""),
    `<div class="kr-lp"><p style="margin:0 0 6px"><span class="pill ${s ? "info" : "ok"}">${s ? "Gereserveerd" : "Bedeeld"}</span></p>
    <p style="margin:0;color:var(--muted)">${esc(r.w)} · ${a ? "± " + a.a : r.a} adressen<br>${s ? "Gereserveerd" : "Bedeeld"} door ${esc(krWie(n))} · ${esc(krDT(n.at))}</p></div>`,
    `${canWrite ? '<button type="button" class="btn danger" id="krLpWis">Verwijderen</button><span class="grow"></span>' : ""}<button type="button" class="btn" id="krLpKaart">Toon op de kaart</button>`,
  );
  const i = $("#krLpKaart");
  i &&
    (i.onclick = () => {
      (closeModal(), krGoto(r.id));
    });
  const l = $("#krLpWis");
  l &&
    (l.onclick = () => {
      (closeModal(), krZet("todo", e), toast(r.n + (a ? " (deel " + a.nr + ")" : "") + " staat terug op te doen."));
    });
}
document.addEventListener(
  "click",
  (e) => {
    const t = e.target.closest("[data-kr-lijst]");
    t && (e.preventDefault(), e.stopPropagation(), krLijstPop(t.dataset.krLijst));
  },
  !0,
);
{
  const e = kaPanel;
  kaPanel = function () {
    let t = e.apply(this, arguments);
    return (
      (t = t.replace(/(<h2>Kalender aan huis gevraagd<\/h2>)<span class="cnt">\d+<\/span>/, "$1")),
      t
        .replace(
          /<td class="num">(?:<button type="button" class="btn sm ghost danger" data-ka="wis"[\s\S]*?<\/button>)?<\/td><\/tr>/g,
          "</tr>",
        )
        .replace(/<button type="button" class="btn sm ghost danger" data-ka="wis"[^>]*>[\s\S]*?<\/button>/g, "")
        .replace(
          '<col style="width:58%"><col style="width:24%"><col style="width:14%"><col style="width:52px">',
          '<col style="width:60%"><col style="width:24%"><col style="width:16%">',
        )
        .replace("<th></th><th></th></tr></thead>", "<th></th></tr></thead>")
        .replace(
          /(data-ka="toon" data-id="[^"]*") disabled title="Adres niet gevonden op de kaart"/g,
          '$1 title="Adres niet gevonden op de kaart"',
        )
    );
  };
}
{
  const e = kaPopup;
  kaPopup = function (t) {
    const n = e.apply(this, arguments);
    return !canWrite || !t
      ? n
      : n.replace(
          /<\/div>$/,
          `<button type="button" class="btn sm ghost danger ka-wis2" data-ka-wis2="${esc(t.id)}">Verwijderen</button></div>`,
        );
  };
}
{
  const e = kaToon;
  kaToon = function (t) {
    const n = S.kalenderaanvragen.get(t);
    if (n && n.lat == null) {
      modal(
        esc(n.adres),
        `<p style="margin:0;color:var(--muted)">Dit adres werd niet gevonden op de kaart.<br>Gevraagd op ${esc(kaDT(n.aangemeld))}${n.status === "gedaan" ? " · ✓ kalender gebust" : ""}</p>`,
        `${canWrite ? `<button type="button" class="btn danger" data-ka-wis2="${esc(t)}">Verwijderen</button><span class="grow"></span>` : ""}<button type="button" class="btn" data-act="closeModal">Sluiten</button>`,
      );
      return;
    }
    return e.apply(this, arguments);
  };
}
document.addEventListener(
  "click",
  (e) => {
    const t = e.target.closest("[data-ka-wis2]");
    if (!t || !canWrite) return;
    (e.preventDefault(), e.stopPropagation());
    const n = t.dataset.kaWis2,
      a = S.kalenderaanvragen.get(n);
    try {
      KR.map && KR.map.closePopup();
    } catch {}
    confirmBox(`Aanvraag voor <b>${esc(a ? a.adres : "")}</b> verwijderen?`, "Verwijderen", async () => {
      (await write("kalenderaanvragen", n, null, { del: !0 }), toast("Aanvraag verwijderd."));
    });
  },
  !0,
);
{
  const e = document.createElement("style");
  ((e.textContent = ".ka-pop .ka-wis2{margin-left:6px}"), document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent = `
#app .kr-card .kr-seg.kiest button[aria-pressed="true"]:not(.kies){background:transparent;color:var(--ink);box-shadow:none}
#app .kr-card .kr-seg button.kies,#app .kr-card .kr-seg button.kies:hover{background:var(--ink)!important;color:var(--surface)!important;box-shadow:0 1px 2px rgba(0,0,0,.14)!important}
.kr-dz{display:flex;flex-direction:column;gap:10px;margin-top:4px;padding-top:12px;border-top:1px solid var(--line)}
.kr-dq{display:grid;grid-template-columns:1fr 176px;align-items:center;gap:12px}
.kr-dl{font-size:14px;font-weight:600;line-height:1.25}.kr-dl small{display:block;font-weight:400;font-size:12px;color:var(--muted);margin-top:2px}
.kr-dzs{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:3px;padding:3px;border:1px solid var(--line);border-radius:11px;background:var(--sunken)}
.kr-dzs button{height:36px;border:0;border-radius:8px;background:transparent;color:var(--ink);font:500 14.5px/1 inherit;font-family:inherit;cursor:pointer}
.kr-dzs button:hover:not(:disabled){background:var(--surface);box-shadow:0 1px 2px rgba(0,0,0,.08)}
.kr-dzs button.on,.kr-dzs button.on:hover{background:var(--ink);color:var(--surface);box-shadow:0 1px 2px rgba(0,0,0,.14)}
.kr-dzs button:disabled{opacity:.35;cursor:not-allowed}
.kr-qty{display:grid;grid-template-columns:44px 1fr 44px;align-items:center;height:44px;border:1px solid var(--line);border-radius:11px;background:var(--surface)}
.kr-qty button{height:36px;border:0;background:none;font-size:20px;color:var(--ink);cursor:pointer;border-radius:8px}.kr-qty button:disabled{opacity:.3;cursor:not-allowed}
.kr-qty b{text-align:center;font-size:17px}
.kr-dzi{margin:0;font-size:13px;color:var(--muted)}
.kr-dzsum{margin:0;font-size:13px;color:var(--muted)}
@media (max-width:480px){.kr-dq{grid-template-columns:1fr 150px}}`),
    document.head.appendChild(e));
}
function krKiesMark(e) {
  const t = KR.host && KR.host.querySelector("#krCard");
  if (!t) return;
  const n = t.querySelector(".kr-seg");
  if (!n) return;
  n.querySelectorAll(".kies").forEach((i) => i.classList.remove("kies"));
  const a = t.querySelector(e === "reserved" ? "#krResBtn" : "#krDone");
  if (!a) return;
  (a.classList.add("kies"), n.classList.add("kiest"));
  const r = $("#modal");
  if (!r) return;
  const s = new MutationObserver(() => {
    if (!r.querySelector("#krWieIn")) {
      s.disconnect();
      const i = KR.host && KR.host.querySelector("#krCard");
      if (i) {
        i.querySelectorAll(".kies").forEach((o) => o.classList.remove("kies"));
        const l = i.querySelector(".kr-seg");
        l && l.classList.remove("kiest");
      }
    }
  });
  s.observe(r, { childList: !0, subtree: !0 });
}
let KR_DZ_IDS = [];
function krDozenVragen() {
  if (!canWrite || $("#krDz")) return;
  const e = $("#krWieErr"),
    t = $("#krWieOk"),
    n = $("#krWieIn");
  if (!e || !t || !n) return;
  e.insertAdjacentHTML("beforebegin", '<div class="kr-dz" id="krDz"></div>');
  const a = $("#krDz"),
    r = ["", "¼", "½", "¾"],
    s = (w) => {
      const z = Math.floor(w + 1e-9),
        E = Math.round((w - z) * 4);
      return (z || "") + (E ? r[E] : "") || "0";
    },
    i = (w) => s(w) + " " + (w > 1 || w === 0 ? "dozen" : "doos"),
    l = KR_DZ_IDS.reduce((w, z) => {
      try {
        return w + (Number((KR.byId.get(z) || KR_DEEL.get(z) || {}).a) || 0);
      } catch {
        return w;
      }
    }, 0),
    o = jaarCfg(JAAR).perDoos || 100,
    d = Math.max(0.25, Math.ceil((l / o) * 4 - 1e-9) / 4),
    c = { voor: null, op: 0, gebr: d, nodig: null, nodigN: 1, skip: !1, perOpen: !1, per: [] },
    u = () => Math.round((c.op - c.gebr) * 4) / 4,
    g = (() => {
      const w = new Map();
      for (const z of KR_DZ_IDS) {
        const E = String(z).split("~")[0],
          I = Number((KR.byId.get(z) || KR_DEEL.get(z) || {}).a) || 0,
          B = w.get(E) || { sid: E, n: (KR.byId.get(E) || {}).n || E, a: 0 };
        ((B.a += I), w.set(E, B));
      }
      return [...w.values()];
    })(),
    m = (w) => {
      const z = Math.round(w * 4),
        E = g.reduce((T, D) => T + D.a, 0),
        I = g.map((T, D) => {
          const R = E ? (z * T.a) / E : z / g.length;
          return { i: D, b: Math.floor(R), f: R - Math.floor(R) };
        });
      let B = z - I.reduce((T, D) => T + D.b, 0);
      return (
        I.slice()
          .sort((T, D) => D.f - T.f)
          .forEach((T) => {
            B > 0 && (T.b++, B--);
          }),
        I.map((T) => T.b / 4)
      );
    },
    h = () => Math.round(c.per.reduce((w, z) => w + (z || 0), 0) * 4) / 4,
    x = () => {
      const w = n.value.trim(),
        z = w ? krLidVanNaam(w) : null;
      return { by: w, l: z, naam: z ? naamVol(z).trim() : w };
    },
    b = (w, z, E, I) => `<button type="button" data-dz="${w}" data-v="${z}" class="${I ? "on" : ""}">${E}</button>`,
    p = (w, z, E, I, B) =>
      `<div class="kr-qty" role="group" aria-label="${B}"><button type="button" data-dz="${w}-" aria-label="Minder"${z <= E ? " disabled" : ""}>−</button><b>${w === "n" ? z : s(z)}</b><button type="button" data-dz="${w}+" aria-label="Meer"${z >= I ? " disabled" : ""}>+</button></div>`,
    f = (w, z) => `<div class="kr-dq"><span class="kr-dl">${w}</span>${z}</div>`;
  function k() {
    const w = x();
    if (!w.by) {
      a.innerHTML = "";
      return;
    }
    const z = S.jaarleden.get(kpJlId(w.l ? w.l.id : null, w.naam)),
      E = Math.max(0, Math.round((Number(z && z.kalOpgehaald) || 0) * 4) / 4);
    if (
      (c.voor !== w.naam && Object.assign(c, { voor: w.naam, gebr: d, nodig: null, nodigN: 1, skip: !1, perOpen: !1, per: [] }),
      (c.op = E),
      c.skip)
    ) {
      a.innerHTML =
        '<p class="kr-dzi">Vragen overgeslagen: er wordt niets aan de dozen gewijzigd. <button type="button" class="kr-dzskip" data-dz="skip" data-v="0">Toch invullen</button></p>';
      return;
    }
    const I = g.length > 1;
    let B = f("Dozen gebruikt", c.perOpen ? `<b class="kr-dztot">${s(c.gebr)}</b>` : p("g", c.gebr, 0.25, 50, "Dozen gebruikt"));
    I && c.perOpen && (B += `<div class="kr-dzper">${g.map((D, R) => f(esc(D.n), p("p" + R, c.per[R] || 0, 0, 50, D.n))).join("")}</div>`);
    const T = u();
    ((B += `<div class="kr-dzsub">${I && !c.perOpen ? '<button type="button" class="kr-dzlk" data-dz="per">Per straat</button>' : "<span></span>"}<span class="kr-dzh${T < 0 ? " kr-dzbov" : ""}">${T >= 0 ? `Nog ${i(T)} in handen` : "Meer dan volgens de lijst"}</span></div>`),
      T <= 0 &&
        ((B += f(
          "Nog dozen nodig?",
          `<div class="kr-dzs">${b("nodig", "1", "Ja", c.nodig === !0)}${b("nodig", "0", "Nee", c.nodig === !1)}</div>`,
        )),
        c.nodig && (B += f("Hoeveel?", p("n", c.nodigN, 1, 50, "Hoeveel dozen nodig")))),
      (B += '<button type="button" class="kr-dzskip" data-dz="skip" data-v="1">Vragen overslaan</button>'),
      (a.innerHTML = B));
  }
  const v = () => !x().by || c.skip || (c.gebr > 0 && (u() > 0 || c.nodig != null));
  a.addEventListener("click", (w) => {
    const z = w.target.closest("[data-dz]");
    if (!z || z.disabled) return;
    w.preventDefault();
    const E = z.dataset.dz,
      I = z.dataset.v;
    if (((e.hidden = !0), E === "skip")) c.skip = I === "1";
    else if (E === "per") ((c.per = m(c.gebr)), (c.perOpen = !0));
    else if (/^p\d+[+-]$/.test(E)) {
      const B = parseInt(E.slice(1));
      ((c.per[B] = Math.max(0, Math.min(50, Math.round(((c.per[B] || 0) + (E.endsWith("+") ? 0.25 : -0.25)) * 4) / 4))), (c.gebr = h()));
    } else
      E === "g+" || E === "g-"
        ? (c.gebr = Math.max(0.25, Math.min(50, Math.round((c.gebr + (E === "g+" ? 0.25 : -0.25)) * 4) / 4)))
        : E === "nodig"
          ? (c.nodig = I === "1")
          : E === "n+"
            ? (c.nodigN = Math.min(50, c.nodigN + 1))
            : E === "n-" && (c.nodigN = Math.max(1, c.nodigN - 1));
    (u() > 0 && (c.nodig = null), k());
  });
  let y = null;
  const A = () => {
    const w = x().naam;
    w !== y && ((y = w), k());
  };
  (n.addEventListener("input", A),
    n.addEventListener("change", A),
    A(),
    n.addEventListener(
      "keydown",
      (w) => {
        w.key === "Enter" && (w.preventDefault(), w.stopImmediatePropagation(), t.click());
      },
      !0,
    ));
  const M = t.onclick;
  t.onclick = async function (w) {
    const z = x();
    if (z.by && !v()) {
      ((e.textContent = c.gebr > 0 ? "Duid aan of er nog dozen nodig zijn." : "Geef het aantal dozen."), (e.hidden = !1));
      return;
    }
    const E = g.length > 1 ? (c.perOpen ? c.per : m(c.gebr)) : null,
      I = E ? ": " + g.map((O, K) => O.n + " " + s(E[K] || 0)).join(", ") + (c.perOpen ? "" : " (volgens de adressen)") : "",
      B = c.skip ? 0 : c.gebr,
      T = !c.skip && u() <= 0 ? c.nodig : null,
      D = T ? c.nodigN : 0,
      R = M && M.call(this, w);
    if (!z.by || c.skip) return R;
    try {
      await R;
    } catch {}
    if (document.body.contains(t) && !t.closest("[hidden]")) return R;
    try {
      const O = S.jaarleden.get(kpJlId(z.l ? z.l.id : null, z.naam)),
        K = [];
      if (O && B > 0) {
        const V = Number(O.kalOpgehaald) || 0,
          N = Math.round(Math.min(B, V) * 100) / 100;
        N > 0 && (kalBeweeg(O.id, "klaar", N, { reden: "bedeeld gezet op de kaart (app)" + I }), K.push(`${i(N)} afgeboekt`));
      }
      (T === !1 && O && (Number(O.kalMeeTeGeven) || 0) > 0 && (await setJLid(O.id, { kalMeeTeGeven: 0 })),
        K.length && setTimeout(() => toast(`${z.naam}: ${K.join(", ")} in de verdeling.`), 400),
        D > 0 &&
          O &&
          typeof kalMee == "function" &&
          setTimeout(() => {
            kalMee(O.id);
            const V = $("#kalN");
            V && ((V.value = D), V.dispatchEvent(new Event("input", { bubbles: !0 })));
          }, 600));
    } catch (O) {
      toast("Dozen niet bijgewerkt: " + (O.message || O), !0);
    }
    return R;
  };
}
krDozenNa = async () => {};
{
  const e = document.createElement("style");
  ((e.textContent = `#modal .kr-dz .kr-dq{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:44px}#modal .kr-dz .kr-dl{font-weight:600}
#modal .kr-dz .kr-qty{display:grid;grid-template-columns:40px 56px 40px;align-items:center;background:var(--soft,#f2f2f3);border-radius:10px;padding:2px}#modal .kr-dz .kr-qty button{height:36px;border:0;background:none;font-size:20px;cursor:pointer;border-radius:8px}#modal .kr-dz .kr-qty button:disabled{opacity:.3}#modal .kr-dz .kr-qty b{text-align:center;font-size:16px}
#modal .kr-dz .kr-dzsub{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:-6px;font-size:13px}#modal .kr-dz .kr-dzh{text-align:right;color:var(--muted)}
#modal .kr-dz .kr-dzlk{border:0;background:none;padding:4px 0;color:var(--muted);font:inherit;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
#modal .kr-dz .kr-dztot{font-size:16px;padding-right:44px}#modal .kr-dz .kr-dzper{display:flex;flex-direction:column;gap:4px;padding-left:12px;border-left:3px solid var(--soft,#f2f2f3)}#modal .kr-dz .kr-dzper .kr-dl{font-weight:500}#modal .kr-dz .kr-dzbov{color:#b45309;font-weight:600}`),
    document.head.appendChild(e));
}
{
  const e = krKiesPersoon;
  krKiesPersoon = function (t, n) {
    KR_DZ_IDS = [t];
    const a = e.apply(this, arguments);
    return (krKiesMark(n), n !== "reserved" && krDozenVragen(), a);
  };
}
{
  const e = krKiesPersoonMeer;
  krKiesPersoonMeer = function (t, n) {
    KR_DZ_IDS = [...t];
    const a = e.apply(this, arguments);
    return (krKiesMark(n), n !== "reserved" && krDozenVragen(), a);
  };
}
{
  const e = document.createElement("style");
  ((e.textContent = ".ka-panel table.kr-fix td:last-child,.ka-panel table.kr-fix th:last-child{text-align:right}"),
    document.head.appendChild(e));
}
document.addEventListener(
  "click",
  (e) => {
    const t = e.target.closest('[data-ka="status"]');
    if (!t || !canWrite) return;
    if (t.dataset.kaOk) {
      delete t.dataset.kaOk;
      return;
    }
    (e.preventDefault(), e.stopPropagation(), e.stopImmediatePropagation());
    const n = S.kalenderaanvragen.get(t.dataset.id);
    if (!n) return;
    const a = n.status === "gedaan";
    confirmBox(
      a ? `<b>${esc(n.adres)}</b> terug op open zetten?` : `Kalender bij <b>${esc(n.adres)}</b> als gebust aanduiden?`,
      a ? "Terug op open" : "Gebust",
      () => {
        ((t.dataset.kaOk = "1"), t.click());
      },
    );
  },
  !0,
);
{
  const e = document.createElement("style");
  ((e.textContent =
    "#app button.kp-p.kp-mee,#app button.kp-p.kp-mee *{color:#b45309!important}#app button.kp-p.kp-terug,#app button.kp-p.kp-terug *{color:#6d28d9!important}#app button.kp-p svg{stroke:currentColor}"),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent =
    ".kr-dzskip{background:none;border:0;padding:4px 0;margin-top:6px;font:inherit;font-size:13px;color:var(--text-secondary,#6b6b70);text-decoration:underline;cursor:pointer}.kr-dzi .kr-dzskip{margin-left:6px}"),
    document.head.appendChild(e));
}
let KR_HQ = "",
  KR_HALL = !1; // gsm: alle aangeduide straten tonen (anders de eerste 5)
{
  const e = krHistory;
  krHistory = function (t) {
    const n = norm(KR_HQ || "").trim();
    let a = t;
    if (n) {
      a = {};
      for (const [i, l] of Object.entries(t || {})) {
        const o = KR_DEEL.get(l.straat),
          d = KR.byId.get(o ? o.sid : l.straat) || {},
          c = norm([d.n, d.w, krWie(l), l.by, o ? "deel " + o.nr : ""].filter(Boolean).join(" "));
        n.split(/\s+/).every((u) => c.includes(u)) && (a[i] = l);
      }
    }
    let r = e.call(this, a);
    const m = Object.keys(a).length;
    // op gsm de lijst kort houden, zodat "Kalender aan huis" eronder snel in beeld komt
    !n &&
      !KR_HALL &&
      m > 5 &&
      (r = r.replace('<div class="mlist" role="list">', '<div class="mlist kr-kort" role="list">').replace(
        /<div class="tw dsk-only"/,
        `<div class="kr-meer"><button type="button" class="btn sm" data-act="krHalle">Toon alle ${m} straten</button></div><div class="tw dsk-only"`,
      ));
    const s = n && !Object.keys(a).length ? `<div class="empty">Niets gevonden voor “${esc(KR_HQ)}”.</div>` : "";
    return (
      `<div class="kr-hq"><label class="search-field"><span class="sr-only">Zoek op straat of bedeler</span>${ic("search")}<input type="search" id="krHq" placeholder="Zoek op straat of bedeler" value="${esc(KR_HQ)}" autocomplete="off"></label></div>` +
      (s || r)
    );
  };
}
{
  let e = 0;
  document.addEventListener("input", (t) => {
    t.target.id === "krHq" &&
      ((KR_HQ = t.target.value),
      clearTimeout(e),
      (e = setTimeout(() => {
        const n = t.target.selectionStart;
        renderBody();
        setTimeout(() => {
          const a = document.getElementById("krHq");
          if (a) {
            a.focus();
            try {
              a.setSelectionRange(n, n);
            } catch {}
          }
        });
      }, 180)));
  });
}
{
  const e = document.createElement("style");
  ((e.textContent =
    ".kr-hq{padding:10px 16px 8px}.kr-hq .search-field{max-width:420px}.kr-kort>.kr-mr:nth-child(n+6){display:none}.kr-meer{display:none}@media (max-width:760px){.kr-meer{display:block;padding:8px 16px 14px}.kr-meer .btn{width:100%;justify-content:center}}"),
    document.head.appendChild(e));
  document.addEventListener("click", (t) => {
    t.target.closest('[data-act="krHalle"]') && ((KR_HALL = !0), renderBody());
  });
}
const EW = { laag: null, toon: !0, bezig: !1, klaar: !1 },
  ewLijst = () => [...S.leden.values()].filter((e) => e.categorie === "Erewacht" && !e.lidTot);
function ewGebust(e, t) {
  const n = e.geo;
  for (const a of t) {
    const r = kaGeomVan(a.straat);
    if (r && kaBijStraat({ lat: n.lat, lng: n.lng, adres: e.adres }, r)) return !0;
  }
  return !1;
}
function ewTeken() {
  if (!KR.map || !window.L || (EW.laag || (EW.laag = L.layerGroup().addTo(KR.map)), EW.laag.clearLayers(), !EW.toon)) return;
  const e = [...S.ronde.values()].filter((t) => Number(t.jaar) === JAAR && t.status === "done" && t.straat);
  for (const t of ewLijst()) {
    const n = t.geo;
    if (
      !n ||
      !n.binnen ||
      n.lat == null ||
      n.adres !== String(t.adres || "").trim() ||
      (S.jaarleden.get(JAAR + "_" + t.id) || {}).ewGebust ||
      ewGebust(t, e)
    )
      continue;
    const r = !1,
      s = L.marker([n.lat, n.lng], {
        icon: L.divIcon({ className: "ew-dot" + (r ? " ok" : ""), iconSize: [10, 10], iconAnchor: [5, 5] }),
        title: naamVol(t).trim() + (r ? " (gebust)" : ""),
        keyboard: !0,
        zIndexOffset: r ? 0 : 900,
        riseOnHover: !0,
      });
    (s.bindPopup(
      `<div class="ka-pop"><b>${esc(naamVol(t).trim())}</b><div class="ka-meta">Erewacht · ${esc(t.adres || "")}${n.exact === !1 ? " (huisnummer niet gevonden)" : ""}</div>${canWrite ? `<button type="button" class="btn sm primary" data-ew-gebust="${esc(t.id)}">✓ Kalender gebust</button>` : ""}</div>`,
      { className: "ka-popup", maxWidth: 280, offset: [0, -4] },
    ),
      s.on("click", (i) => L.DomEvent.stopPropagation(i)),
      s.addTo(EW.laag));
  }
  ewZoek();
}
async function ewZoek() {
  if (EW.bezig || EW.klaar || !canWrite) return;
  const e = new Date(Date.now() - 36e5).toISOString();
  if (
    !ewLijst().some(
      (n) =>
        String(n.adres || "").trim() &&
        (!n.geo || n.geo.adres !== String(n.adres).trim() || (n.geo.lat == null && String(n.geo.op || "") < e)),
    )
  ) {
    EW.klaar = !0;
    return;
  }
  EW.bezig = !0;
  try {
    const n = await api("/api/mail?f=erewachtgeo", { method: "POST", body: "{}" });
    EW.klaar = !0;
    for (const [a, r] of Object.entries(n.geo || {})) {
      const s = S.leden.get(a);
      s && r && S.leden.set(a, { ...s, geo: r });
    }
    ewTeken();
  } catch (n) {
    (console.warn("erewacht", n), (EW.klaar = !0));
  } finally {
    EW.bezig = !1;
  }
}
{
  const e = kaTeken;
  kaTeken = function () {
    const t = e.apply(this, arguments);
    try {
      ewTeken();
    } catch (n) {
      console.warn(n);
    }
    return t;
  };
}
{
  const e = kaPanel;
  kaPanel = function () {
    const t = e.apply(this, arguments);
    return ewLijst().length
      ? t.replace(
          /(<label class="ka-sw small"><input type="checkbox" data-ka="laag"[^>]*> Stippen op de kaart<\/label>)/,
          `$1<label class="ka-sw small"><input type="checkbox" data-ew="laag"${EW.toon ? " checked" : ""}> <span class="ew-k"></span>Erewacht</label>`,
        )
      : t;
  };
}
document.addEventListener("change", (e) => {
  e.target.matches('[data-ew="laag"]') && ((EW.toon = e.target.checked), ewTeken());
});
{
  const e = document.createElement("style");
  ((e.textContent =
    ".leaflet-marker-icon.ew-dot{box-sizing:border-box;border-radius:50%;background:#d4a017;border:1.5px solid #fff;box-shadow:0 0 0 1px rgba(160,120,10,.45);opacity:.95;cursor:pointer}.leaflet-marker-icon.ew-dot.ok{background:#94a3b8;box-shadow:none;opacity:.6}.ew-k{display:inline-block;width:8px;height:8px;border-radius:50%;background:#d4a017;margin-right:4px;vertical-align:-1px}"),
    document.head.appendChild(e));
}
{
  const e = write;
  write = function (t, n, a) {
    const r = e.apply(this, arguments);
    return (
      t === "ronde" &&
        setTimeout(() => {
          try {
            EW.laag && ewTeken();
          } catch {}
        }, 500),
      r
    );
  };
}
document.addEventListener("click", async (e) => {
  const t = e.target.closest("[data-ew-gebust]");
  if (!t || !canWrite) return;
  e.preventDefault();
  const n = t.dataset.ewGebust;
  t.disabled = !0;
  try {
    (await setJL(n, { ewGebust: { op: new Date().toISOString(), door: ME_NAME || "" } }),
      KR.map && KR.map.closePopup(),
      ewTeken(),
      toast("Kalender als gebust aangeduid."));
  } catch (a) {
    ((t.disabled = !1), toast("Lukt niet: " + (a.message || a), !0));
  }
});
function ewKnoppen(e) {
  const t = e && e.querySelector(".kr-zoom");
  if (!t || t.querySelector(".ew-kb")) return;
  const n = (s, i, l, o) => {
      const d = document.createElement("button");
      return (
        (d.type = "button"),
        (d.className = "ew-kb " + s + (l ? " on" : "")),
        (d.title = i),
        d.setAttribute("aria-label", i),
        d.setAttribute("aria-pressed", String(l)),
        (d.innerHTML = "<i></i>"),
        (d.onclick = () => {
          const c = o();
          (d.classList.toggle("on", c), d.setAttribute("aria-pressed", String(c)));
        }),
        d
      );
    },
    a = n("ka", "Kalender aan huis tonen of verbergen", KA.toon, () => ((KA.toon = !KA.toon), kaTeken(), KA.toon)),
    r = t.querySelector(".kk-b");
  if ((r ? t.insertBefore(a, r) : t.appendChild(a), ewLijst().length)) {
    const s = n("ew", "Erewacht tonen of verbergen", EW.toon, () => ((EW.toon = !EW.toon), ewTeken(), EW.toon));
    a.after(s);
  }
}
{
  const e = krHost;
  krHost = function () {
    const t = e.apply(this, arguments);
    try {
      ewKnoppen(t);
    } catch (n) {
      console.warn(n);
    }
    return t;
  };
}
{
  const e = kaPanel;
  kaPanel = function () {
    return String(e.apply(this, arguments))
      .replace(/<label class="ka-sw small"><input type="checkbox" data-ka="laag"[^>]*> Stippen op de kaart<\/label>/, "")
      .replace(/<label class="ka-sw small"><input type="checkbox" data-ew="laag"[^>]*>.*?Erewacht<\/label>/, "");
  };
}
{
  const e = document.createElement("style");
  ((e.textContent =
    ".kr-zoom .ew-kb i{display:block;width:12px;height:12px;border-radius:50%;border:2px solid currentColor;opacity:.45}.kr-zoom .ew-kb.ka i{color:#d0021b}.kr-zoom .ew-kb.ew i{color:#d4a017}.kr-zoom .ew-kb.on i{background:currentColor;opacity:1;border-color:#fff;box-shadow:0 0 0 1px currentColor}"),
    document.head.appendChild(e));
}
const REG27 = {
  start: 2027,
  gewichten: { kaarten: 5, kalenders: 20, shifts: 50, vergaderingen: 20 },
  drempels: { brons: 10, zilver: 65, goud: 100 },
  tegoedPerPunt: 0.1,
  tegoedStart: 2027,
  kalDeadline: "12-10",
  kfPct: { GOUD: 100, ZILVER: 80, BRONS: 50, GEEN: 0 },
  sponsor: [
    [1e3, 100],
    [500, 75],
    [250, 50],
    [150, 35],
  ],
};
function r27Aan() {
  return !!((S.config && S.config.get("algemeen")) || {}).reglement2027;
}
function reg27Cfg(e, t) {
  if (!r27Aan() || Number(e) < REG27.start) return t;
  const n = (S.jaren && S.jaren.get(String(e))) || {},
    a = n.r27 || {};
  return {
    ...t,
    nieuw: !0,
    jaar: Number(e),
    tegoedPerPunt: a.tegoedPerPunt != null ? Number(a.tegoedPerPunt) : REG27.tegoedPerPunt,
    kfPct: { ...REG27.kfPct, ...(a.kfPct || {}) },
    gewichten: { ...REG27.gewichten, ...(a.gewichten || {}) },
    drempels: { ...REG27.drempels, ...(a.drempels || {}) },
    kalDeadline: /^\d{2}-\d{2}$/.test(n.kalDeadline || "") ? n.kalDeadline : REG27.kalDeadline,
  };
}
function r27Act(e) {
  const t = Array.isArray(e.shiftLijst) ? e.shiftLijst : [],
    n = new Set();
  for (const r of t) (Number(r.n) || 0) > 0 && n.add(r.act || (r.t || "") + "|" + (r.d || ""));
  const a = t.reduce((r, s) => r + (Number(s.n) || 0), 0);
  return n.size + Math.max(0, (Number(e.shifts) || 0) - a);
}
function r27NaDeadline(e, t) {
  if (!t || !t.nieuw) return 0;
  const n = `${t.jaar}-${t.kalDeadline || REG27.kalDeadline}T23:59:59`;
  return (Array.isArray(e.kalLog) ? e.kalLog : [])
    .filter((a) => a && a.t === "klaar" && a.at && String(a.at) > n)
    .reduce((a, r) => a + (Number(r.n) || 0), 0);
}
function ptDelen(e, t, n) {
  e = e || {};
  const a = t.gewichten;
  return t.nieuw
    ? {
        kaarten: (e.kaarten || 0) * a.kaarten,
        kalenders: Math.max(0, (e.kalUitgevoerd || 0) - r27NaDeadline(e, t)) * a.kalenders,
        shifts: r27Act(e) * a.shifts + (Number(e.shiftPt) || 0),
        vergaderingen: !n || n.bestuur ? (e.vergaderingen || 0) * a.vergaderingen : 0,
        extra: e.extraPunten || 0,
      }
    : {
        kaarten: (e.kaarten || 0) * a.kaarten,
        kalenders: (e.kalUitgevoerd || 0) * a.kalenders,
        shifts: (e.shifts || 0) * a.shifts + (Number(e.shiftPt) || 0),
        vergaderingen: (e.vergaderingen || 0) * a.vergaderingen,
        extra: e.extraPunten || 0,
      };
}
function ptTot(e, t, n) {
  const a = ptDelen(e, t, n);
  return a.kaarten + a.kalenders + a.shifts + a.vergaderingen + a.extra;
}
const stUit = (e, t) => (e < (t.brons || 0) ? "GEEN" : e < t.zilver ? "BRONS" : e < t.goud ? "ZILVER" : "GOUD"),
  ST_RANG = { GEEN: 0, BRONS: 1, ZILVER: 2, GOUD: 3 };
function stEigen(e, t) {
  if (!e) return "GEEN";
  if (e.categorie === "Erewacht" || (typeof isEreVoorzitter == "function" && isEreVoorzitter(e))) return "GOUD";
  const n = t - 1,
    a = jaarCfg(n);
  if (n < PUNTEN_START()) return "GOUD";
  if (a.nieuw && Number(e.lidSinds) === Number(t)) return "BRONS";
  const r = S.jaarleden.get(n + "_" + e.id) || {};
  return r.vrijstelling ? (a.nieuw ? stEigen(e, n) : "GOUD") : stUit(ptTot(r, a, e), a.drempels);
}
function stMetPartner(e, t) {
  let n = stEigen(e, t);
  const a = jaarCfg(t);
  if (r27Aan() && e && e.partnerId) {
    const r = S.leden.get(e.partnerId);
    if (r && !r.geenLid) {
      const s = stEigen(r, t);
      ST_RANG[s] > ST_RANG[n] && (n = s);
    }
  }
  return n;
}
stNuVan = function (e, t, n, a) {
  return !t || !t.ok ? "niet actief" : stMetPartner(e, n);
};
function stVolgend(e, t, n, a, r) {
  return e.categorie === "Erewacht" ? "GOUD" : t && t.vrijstelling ? (r.nieuw ? stEigen(e, a) : "GOUD") : stUit(n, r.drempels);
}
function r27Tegoed(e, t) {
  if (!r27Aan() || Number(t) < REG27.tegoedStart || !e || e.categorie === "Erewacht") return 0;
  const n = t - 1,
    a = jaarCfg(n);
  if (n < PUNTEN_START()) return 0;
  const r = S.jaarleden.get(n + "_" + e.id) || {};
  if (r.vrijstelling) return 0;
  const s = ptTot(r, a, e);
  return s >= a.drempels.goud ? Math.round((s - a.drempels.goud) * (a.tegoedPerPunt ?? REG27.tegoedPerPunt) * 100) / 100 : 0;
}
function r27TegoedGebruikt(e, t) {
  let n = 0;
  for (const r of ["banket", "familiedag", "kinderfeest"])
    for (const s of (S[r] || new Map()).values())
      if (Number(s.jaar) === Number(t) && Array.isArray(s.tegoed))
        for (const i of s.tegoed) i && i.lidId === e && (n += Number(i.bedrag) || 0);
  const a = S.jaarleden.get(t + "_" + e) || {};
  for (const r of Array.isArray(a.tegoedCorr) ? a.tegoedCorr : []) n += Number(r.bedrag) || 0;
  return Math.round(n * 100) / 100;
}

function r27Panel() {
  if (ROL !== "admin") return "";
  const e = r27Aan(),
    t = S.config.get("algemeen") || {};
  return `<div class="panel r27-p"><div class="panel-h"><h2>Reglement puntensysteem 2027</h2><span class="grow"></span><label class="sw r27-sw"><input type="checkbox" data-r27="aan"${e ? " checked" : ""}${canWrite ? "" : " disabled"}><span>${e ? "Actief" : "Uit"}</span></label></div>
</div>`;
}
document.addEventListener("change", async (e) => {
  const t = e.target.closest("[data-r27gm]");
  if (!t || !canWrite) return;
  const n = S.config.get("banket") || {};
  try {
    (await write("config", "banket", { ...stripId(n), goudMelding: t.checked }),
      toast(t.checked ? "Melding startjaar staat aan." : "Melding startjaar staat uit."));
  } catch {
    ((t.checked = !t.checked), toast("Bewaren lukte niet.", !0));
  }
});
{
  const e = VIEWS.instellingen;
  ((VIEWS.instellingen = function () {
    const t = e.apply(this, arguments),
      n = t.body;
    return (
      (t.body = function () {
        const a = String(n.apply(this, arguments)),
          r = a.indexOf('<div class="panel"><div class="panel-h"><h2>Actief boekjaar');
        if (r < 0) return a + r27Panel();
        const s = a.indexOf("</div></div>", a.indexOf("panel-b", r)) + 12;
        return a.slice(0, s) + r27Panel() + a.slice(s);
      }),
      t
    );
  }),
    Object.assign(VIEWS.instellingen, e));
}
document.addEventListener("change", (e) => {
  const t = e.target.closest('[data-r27="aan"]');
  if (!t || !canWrite) return;
  const n = t.checked;
  ((t.checked = !n),
    confirmBox(
      n
        ? 'Het nieuwe reglement puntensysteem (versie 2027) <b>activeren</b>?<br><span class="muted small">Het goudtegoed geldt meteen; de nieuwe puntenregels gelden voor de punten vanaf 2027.</span>'
        : "Het reglement 2027 terug <b>uitschakelen</b>? Alles werkt dan weer volgens het vorige reglement.",
      n ? "Activeren" : "Uitschakelen",
      async () => {
        const a = S.config.get("algemeen") || {};
        (await write("config", "algemeen", {
          ...stripId(a),
          reglement2027: n,
          ...(n ? { reglement2027Op: new Date().toISOString() } : {}),
        }),
          toast(n ? "Reglement 2027 is actief." : "Reglement 2027 staat uit."),
          render(!0));
      },
    ));
});
{
  const e = document.createElement("style");
  ((e.textContent =
    ".r27-l{margin:0;padding-left:18px;display:grid;gap:4px;color:var(--muted)}.r27-l b{color:var(--ink)}.r27-sw{display:inline-flex;align-items:center;gap:8px;font-weight:600;cursor:pointer}.r27-sw input{width:18px;height:18px}"),
    document.head.appendChild(e));
}
let R27_PW = !1;
{
  const e = write;
  write = async function (t, n, a, r) {
    const s = t === "leden" && !R27_PW ? S.leden.get(n) : null,
      i = await e.apply(this, arguments);
    if (t === "leden" && !R27_PW && a && !(r && r.del) && "partnerId" in a) {
      const l = a.partnerId || null,
        o = (s && s.partnerId) || null;
      if (l !== o) {
        R27_PW = !0;
        try {
          if (o) {
            const d = S.leden.get(o);
            d && d.partnerId === n && (await e("leden", o, { ...stripId(d), partnerId: null }));
          }
          if (l) {
            const d = S.leden.get(l);
            if (d && d.partnerId !== n) {
              if (d.partnerId && d.partnerId !== n) {
                const c = S.leden.get(d.partnerId);
                c && c.partnerId === l && (await e("leden", d.partnerId, { ...stripId(c), partnerId: null }));
              }
              await e("leden", l, { ...stripId(d), partnerId: n });
            }
          }
        } catch (d) {
          console.warn("partner", d);
        } finally {
          R27_PW = !1;
        }
      }
    }
    return i;
  };
}
{
  const e = ptExtraBulk;
  ptExtraBulk = function () {
    const t = e.apply(this, arguments);
    try {
      if (r27Aan() && jaarCfg(JAAR).nieuw) {
        const n = $("#peTw");
        if (n && !$(".r27-pre")) {
          const a = document.createElement("div");
          ((a.className = "r27-pre full"),
            (a.innerHTML = `<span class="muted small">Snelkeuze:</span>${[
              ["Ontwerp kalender", 50],
              ["Ontwerp affiche en toegangskaarten", 50],
            ]
              .map(([r, s]) => `<button type="button" class="btn sm" data-r27pre="${esc(r)}" data-p="${s}">${esc(r)} · ${s} pt</button>`)
              .join("")}`),
            n.after(a));
        }
      }
    } catch {}
    return t;
  };
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-r27pre]");
  if (!t) return;
  const n = $("#peT"),
    a = $("#peP");
  (n && ((n.value = t.dataset.r27pre), n.dispatchEvent(new Event("input", { bubbles: !0 }))),
    a && ((a.value = t.dataset.p), a.dispatchEvent(new Event("input", { bubbles: !0 }))));
});
const r27SpPunten = (e) => {
  e = Number(e) || 0;
  for (const [t, n] of REG27.sponsor) if (e >= t) return n;
  return Math.floor(e / 10);
};
{
  const e = sponsorForm;
  sponsorForm = function (t, n) {
    const a = e.apply(this, arguments);
    try {
      if (!r27Aan()) return a;
      t = t || {};
      const r = $("#spErr");
      if (!r) return a;
      const s = [...S.leden.values()]
          .filter((o) => !o.geenLid && o.categorie !== "Erewacht")
          .sort((o, d) => (o.naam || "").localeCompare(d.naam || "", "nl") || (o.voornaam || "").localeCompare(d.voornaam || "", "nl")),
        i = t.aanbrengPt,
        l = document.createElement("div");
      ((l.className = "fld full"),
        (l.innerHTML = `<label for="sAb">Nieuwe sponsor aangebracht door</label><select id="sAb" name="aanbreng"${canWrite && !i ? "" : " disabled"}><option value="">—</option>${s.map((o) => `<option value="${esc(o.id)}"${o.id === t.aanbreng ? " selected" : ""}>${esc((o.naam || "") + " " + (o.voornaam || ""))}</option>`).join("")}</select>
   <span class="help">${
     i
       ? `${esc(i.punten)} punten toegekend in ${esc(i.jaar)}.`
       : `Enkel voor een nieuwe sponsor (geen sponsor in de twee vorige jaren). Het lid krijgt de punten zodra de eerste betaling binnen is: ${REG27.sponsor
           .slice()
           .reverse()
           .map(([o, d]) => `€ ${o} = ${d} pt`)
           .join(", ")}; lager: 1 pt per € 10.`
   }</span>`),
        r.before(l));
    } catch (r) {
      console.warn(r);
    }
    return a;
  };
}
let R27_SP = !1;
async function r27Sponsors() {
  if (!(R27_SP || !canWrite || !r27Aan() || !jaarCfg(JAAR).nieuw || !S.sponsors || !S.sponsors.size)) {
    R27_SP = !0;
    try {
      const e = ctx(),
        t = spKoppel(e);
      for (const n of S.sponsors.values()) {
        if (!n.aanbreng || n.aanbrengPt) continue;
        const a = S.leden.get(n.aanbreng);
        if (!a) continue;
        const r = t.per.get(n.id),
          s = r && r.som > 0 ? r.som : (n.naturaJaren || []).map(Number).includes(JAAR) ? num(n.bedrag) : 0;
        if (!(s > 0)) continue;
        const i = r27SpPunten(num(n.bedrag) || s);
        if (!(i > 0)) continue;
        const l = S.jaarleden.get(JAAR + "_" + a.id) || {},
          o = extraLijnen(l).filter((d) => (d.tekst || "").trim() || +d.punten);
        (o.some((d) => d.sponsor === n.id) ||
          (await saveExtras(a.id, [...o, { tekst: "Nieuwe sponsor: " + spNaam(n), punten: i, sponsor: n.id }])),
          await write("sponsors", n.id, {
            ...stripId(n),
            aanbrengPt: { jaar: JAAR, lidId: a.id, punten: i, op: new Date().toISOString() },
          }));
      }
    } catch (e) {
      console.warn("sponsorpunten", e);
    } finally {
      R27_SP = !1;
    }
  }
}
{
  let e = 0;
  appInterval(() => {
    e++ < 3 ||
      (typeof loaded < "u" && loaded.has && loaded.has("sponsors") && loaded.has("boekingen") && loaded.has("jaarleden") && r27Sponsors());
  }, 2e4);
}
{
  const e = document.createElement("style");
  ((e.textContent = ".r27-pre{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:-4px 0 4px}"), document.head.appendChild(e));
}
function r27TegoedPanel() {
  if (!r27Aan() || JAAR < REG27.tegoedStart) return "";
  const e = [...S.leden.values()]
    .filter((a) => !a.geenLid)
    .map((a) => {
      const r = r27Tegoed(a, JAAR);
      if (!(r > 0)) return null;
      const s = r27TegoedGebruikt(a.id, JAAR);
      return { l: a, t: r, g: s, s: Math.max(0, Math.round((r - s) * 100) / 100) };
    })
    .filter(Boolean)
    .sort((a, r) => r.t - a.t);
  if (!e.length)
    return `<div class="panel"><div class="panel-h"><h2>Goudtegoed ${JAAR}</h2></div><div class="panel-b muted small">Niemand heeft een goudtegoed in ${JAAR} (€ 0,10 per punt boven ${jaarCfg(JAAR - 1).drempels.goud} in ${JAAR - 1}).</div></div>`;
  const t = e.reduce((a, r) => a + r.t, 0),
    n = e.reduce((a, r) => a + r.g, 0);
  return `<div class="panel r27-tg"><div class="panel-h"><h2>Goudtegoed ${JAAR}</h2><span class="grow"></span><span class="muted small">${e.length} leden · ${eur(t)} toegekend · ${eur(n)} gebruikt</span></div>
   <div class="panel-b"><div class="r27-tl">${e.map((a) => `<div class="r27-tr"><span><b>${esc(a.l.naam || "")}</b> ${esc(a.l.voornaam || "")}</span><span class="muted small">${eur(a.t)}${a.g ? ` − ${eur(a.g)}` : ""}</span><b>${eur(a.s)}</b>${canWrite ? `<button type="button" class="btn sm ghost" data-r27corr="${esc(a.l.id)}" title="Manueel tegoed afboeken of terugzetten">±</button>` : ""}</div>`).join("")}</div>
   <p class="muted small" style="margin:8px 0 0">Geldig tot en met 31/12/${JAAR}. Leden gebruiken het zelf bij de online inschrijving (banket, familiedag, cadeau kinderfeest). Met ± boek je manueel af (positief bedrag) of zet je terug (negatief).</p></div></div>`;
}
{
  const e = VIEWS.punten;
  ((VIEWS.punten = function () {
    const t = e.apply(this, arguments),
      n = t.body;
    return (
      (t.body = function () {
        return String(n.apply(this, arguments)) + r27TegoedPanel();
      }),
      t
    );
  }),
    Object.assign(VIEWS.punten, e));
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-r27corr]");
  if (!t || !canWrite) return;
  const n = S.leden.get(t.dataset.r27corr);
  n &&
    (modal(
      "Goudtegoed " + esc(naamVol(n)),
      '<div class="form"><div class="fld"><label for="r27cB">Bedrag (€)</label><input id="r27cB" type="number" step="0.01" inputmode="decimal" placeholder="bv. 5 (afboeken) of -5 (terugzetten)"></div><div class="fld full"><label for="r27cR">Reden</label><input id="r27cR" placeholder="bv. gebruikt bij inschrijving familiedag (manueel)"></div></div>',
      '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="r27cOk">Bewaren</button>',
    ),
    ($("#r27cOk").onclick = async () => {
      const a = Math.round(num($("#r27cB").value) * 100) / 100;
      if (!a) {
        toast("Vul een bedrag in.", !0);
        return;
      }
      const r = JAAR + "_" + n.id,
        s = S.jaarleden.get(r) || { jaar: JAAR, lidId: n.id },
        i = [
          ...(Array.isArray(s.tegoedCorr) ? s.tegoedCorr : []),
          { bedrag: a, reden: $("#r27cR").value.trim(), op: new Date().toISOString(), door: ME_NAME || "" },
        ];
      (closeModal(), await setJL(n.id, { tegoedCorr: i }), toast("Goudtegoed bijgewerkt."), render(!0));
    }));
});
{
  const e = document.createElement("style");
  ((e.textContent =
    ".r27-tl{display:grid;gap:4px}.r27-tr{display:grid;grid-template-columns:1fr auto 80px auto;gap:10px;align-items:center;padding:4px 0;border-bottom:1px solid var(--line)}.r27-tr>b{text-align:right;color:#8a6a12}"),
    document.head.appendChild(e));
}
{
  const e = kfcBudget;
  kfcBudget = function (t, n) {
    const a = e.call(this, t);
    if (n && n.pct != null && a && a.bedrag != null && !a.vbha) {
      const r = Number(n.pct);
      if (r <= 0) return { ...a, bedrag: 0, attentie: !0 };
      if (r < 100) return { ...a, bedrag: Math.round(a.bedrag * r) / 100, pct: r };
    }
    return a;
  };
}
const R27_JAAR = () => Math.max(JAAR, REG27.start);
{
  const e = puntInst;
  puntInst = function () {
    const t = e.apply(this, arguments);
    try {
      if (!r27Aan()) return t;
      const n = R27_JAAR(),
        a = jaarCfg(n),
        r = a.gewichten,
        s = a.drempels,
        i = a.korting || {},
        l = canWrite ? "" : " disabled",
        o = $$("#modal .pi-sec");
      if (o.length < 2) return t;
      const d = $("#modal .modal-h h3,#modal .modal-h h2");
      d && (d.textContent = "Instellingen puntensysteem " + n);
      const c = (b, p, f, k) =>
          `<div class="fld"><label for="${b}">${p}</label><div class="sfx"><input id="${b}" type="number" min="0" step="1" inputmode="numeric" value="${f}"${l}><span>${k}</span></div></div>`,
        u = a.kalDeadline || REG27.kalDeadline;
      o[0].innerHTML = `<h4>Punten per onderdeel</h4><div class="form">${c("piD", "Kalenders bussen (per doos)", r.kalenders, "pt")}${c("piK", "Verkoop kaart fuif (per stuk)", r.kaarten, "pt")}${c("piS", "Hulp bij activiteit (per activiteit)", r.shifts, "pt")}${c("piV", "Vergadering (bestuur)", r.vergaderingen, "pt")}
    <div class="fld"><label for="piDl">Kalenders bedeeld tegen</label><input id="piDl" type="date" value="${n}-${u}"${l}></div></div>
`;
      const g = a.kfPct || REG27.kfPct,
        m = (b, p, f, k) =>
          `<span>${b === "GEEN" ? medal("GEEN").replace(/GEEN STATUS/, "BASIS") : medal(b)}</span>${p}<div class="sfx"><input id="${f}" type="number" min="0" max="100" inputmode="numeric" value="${k}" aria-label="Korting ${b.toLowerCase()}"${l}><span>%</span></div><div class="sfx"><input id="piKf${b}" type="number" min="0" max="100" inputmode="numeric" value="${g[b] ?? 0}" aria-label="Cadeaubudget kinderfeest ${b.toLowerCase()}"${l}><span>%</span></div>`,
        h = (b, p, f) =>
          `<div class="sfx"><input id="${b}" type="number" min="0" inputmode="numeric" value="${p}" aria-label="${f} vanaf"${l}><span>pt</span></div>`;
      o[1].innerHTML = `<h4>Status en voordelen</h4><div class="pi-grid pi-g4"><span></span><span class="pi-c">Vanaf</span><span class="pi-c">Korting</span><span class="pi-c">Kinderfeest</span>
    ${m("GEEN", '<div class="sfx pi-ro"><input value="0" disabled aria-label="Basis vanaf"><span>pt</span></div>', "piKgeen", Number(i.geen) || 0)}
    ${m("BRONS", h("piB", s.brons || 0, "Brons"), "piKb", i.brons)}
    ${m("ZILVER", h("piZ", s.zilver, "Zilver"), "piKz", i.zilver)}
    ${m("GOUD", h("piG", s.goud, "Goud"), "piKg", i.goud)}
    <span class="pi-lbl">Goudtegoed per punt boven goud</span><div class="sfx"><span class="pi-pre">€</span><input id="piTg" type="text" inputmode="decimal" value="${Number(
      a.tegoedPerPunt ?? REG27.tegoedPerPunt,
    )
      .toFixed(2)
      .replace(".", ",")}" aria-label="Goudtegoed per punt"${l}></div></div>`;
      const x = $("#piOk");
      x &&
        (x.onclick = async () => {
          const b = (A) => Math.max(0, Math.round(num($("#" + A).value))),
            p = b("piB"),
            f = b("piZ"),
            k = b("piG");
          if (f <= p) {
            toast("Zilver moet hoger liggen dan brons.", !0);
            return;
          }
          if (k <= f) {
            toast("Goud moet hoger liggen dan zilver.", !0);
            return;
          }
          const v = $("#piDl").value,
            y = stripId(S.jaren.get(String(n)) || { jaar: n });
          (await write("jaren", String(n), {
            ...y,
            jaar: n,
            r27: {
              ...(y.r27 || {}),
              tegoedPerPunt: Math.max(0, Math.round(num($("#piTg").value) * 100) / 100),
              kfPct: Object.fromEntries(["GOUD", "ZILVER", "BRONS", "GEEN"].map((A) => [A, Math.min(100, b("piKf" + A))])),
              gewichten: { kaarten: b("piK"), kalenders: b("piD"), shifts: b("piS"), vergaderingen: b("piV") },
              drempels: { brons: p, zilver: f, goud: k },
            },
            korting: {
              ...(y.korting || {}),
              geen: Math.min(100, b("piKgeen")),
              brons: Math.min(100, b("piKb")),
              zilver: Math.min(100, b("piKz")),
              goud: Math.min(100, b("piKg")),
            },
            ...(/^\d{4}-\d{2}-\d{2}$/.test(v) ? { kalDeadline: v.slice(5) } : {}),
          }),
            closeModal(),
            toast("Puntensysteem " + n + " bewaard."),
            render(!0));
        });
    } catch (n) {
      console.warn(n);
    }
    return t;
  };
}
{
  const e = document.createElement("style");
  ((e.textContent = `
#modal .sfx{background:var(--bg-subtle);border-color:transparent;border-radius:10px;min-height:40px}
#modal .sfx:hover{border-color:var(--border-strong)}
#modal .sfx:focus-within{background:var(--bg-surface);border-color:var(--info)}
#modal .sfx input{background:none!important;border:0!important}
#modal .pi-grid{grid-template-columns:96px minmax(0,1fr) minmax(0,1fr);gap:8px 12px}
#modal .pi-grid .pi-c{font-size:12.5px;color:var(--text-secondary);font-weight:500}
#modal .pi-grid>span:not(.pi-c){display:flex;align-items:center}
#modal .pi-ro{opacity:.7}#modal .pi-ro:hover{border-color:transparent}
#modal .pi-uit{opacity:.45}#modal .pi-uit:hover{border-color:transparent}
#modal .pi-g4{grid-template-columns:84px repeat(3,minmax(0,1fr))!important}#modal .pi-g4 .pi-lbl{grid-column:1/4;font-size:14px;color:var(--text-primary);padding-top:10px}#modal .pi-g4 .pi-lbl+.sfx{margin-top:10px}#modal .sfx .pi-pre{padding:0 0 0 12px;color:var(--text-secondary)}#modal .pi-tab{display:grid;margin-top:14px;border-top:1px solid var(--border-subtle)}#modal .pi-tr{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:8px 0;border-bottom:1px solid var(--border-subtle);font-size:14px}#modal .pi-tr b{font-weight:600;font-variant-numeric:tabular-nums;display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:flex-end}#modal .pi-th>span:first-child{font-weight:600}
#modal .pi-sec+.pi-sec{margin-top:22px;padding-top:20px}
@media (max-width:480px){#modal .pi-grid{grid-template-columns:76px minmax(0,1fr) minmax(0,1fr)}}`),
    document.head.appendChild(e));
}
function tsBalk() {
  if (!window.IS_TEST) return;
  const e = document.getElementById("acct");
  if (!e) return;
  let t = document.getElementById("testBar");
  t || ((t = document.createElement("button")), (t.type = "button"), (t.id = "testBar"), (t.className = "test-chip"), e.before(t));
  const n = ROL_ECHT === "admin";
  ((t.textContent = "Testomgeving"),
    (t.title =
      "Wijzigingen hier raken de echte gegevens niet. Mails, sms, betalingen en sociale media staan uit." +
      (n ? " Klik om de testgegevens te vernieuwen." : "")),
    n ? (t.dataset.ts = "vernieuw") : (delete t.dataset.ts, (t.disabled = !0)));
}
(document.addEventListener("click", (e) => {
  e.target.closest('[data-ts="vernieuw"]') &&
    (e.preventDefault(),
    modal(
      "Testomgeving",
      `<div class="ts-m"><div class="ts-b"><b>Tijdelijke leeslink</b><span class="muted small">Iemand kan 24 uur alles bekijken in de testomgeving, zonder iets te wijzigen. Geen toegang tot de echte gegevens.</span><div class="ts-r" id="tsLink"></div><div class="ts-k"><button type="button" class="btn primary" data-ts="gastmaak">Link maken</button><button type="button" class="btn" data-ts="gastweg">Alle links intrekken</button></div></div>
    <div class="ts-b"><b>Testgegevens vernieuwen</b><span class="muted small">Verse kopie van de echte gegevens; alles wat je hier wijzigde, gaat verloren.</span><div class="ts-k"><button type="button" class="btn" data-ts="vernieuwnu">Vernieuwen</button></div></div></div>`,
    ));
}),
  document.addEventListener("click", async (e) => {
    const t = e.target.closest('[data-ts="gastmaak"],[data-ts="gastweg"],[data-tscp]');
    if (t) {
      if (t.dataset.tscp) {
        try {
          (await navigator.clipboard.writeText(t.dataset.tscp), toast("Link gekopieerd."));
        } catch {
          toast("Kopiëren lukte niet.", !0);
        }
        return;
      }
      t.disabled = !0;
      try {
        if (t.dataset.ts === "gastweg")
          (await api("/api/config?f=gast", { method: "POST", body: JSON.stringify({ actie: "intrekken" }) }),
            toast("Alle testlinks zijn ingetrokken."),
            ($("#tsLink").innerHTML = ""));
        else {
          const n = await api("/api/config?f=gast", { method: "POST", body: JSON.stringify({ actie: "maak" }) }),
            a = new Date(n.tot).toLocaleString("nl-BE", {
              weekday: "short",
              day: "numeric",
              month: "short",
              hour: "2-digit",
              minute: "2-digit",
            });
          $("#tsLink").innerHTML =
            `<input class="ts-in" readonly value="${esc(n.link)}" onclick="this.select()"><button type="button" class="btn" data-tscp="${esc(n.link)}">Kopiëren</button><span class="muted small ts-tot">Geldig tot ${esc(a)}</span>`;
        }
      } catch (n) {
        toast(n.message || "Lukt niet.", !0);
      } finally {
        t.disabled = !1;
      }
    }
  }),
  document.addEventListener("click", (e) => {
    const t = e.target.closest('[data-ts="vernieuwnu"]');
    t &&
      confirmBox(
        '<b>Testomgeving</b><br><span class="muted small">Wijzigingen hier raken de echte gegevens niet. Mails, sms, betalingen en sociale media staan uit.</span><br><br>De testgegevens vervangen door een verse kopie van de echte gegevens?<br><span class="muted small">Alles wat je in de testomgeving wijzigde, gaat verloren.</span>',
        "Vernieuwen",
        async () => {
          t.disabled = !0;
          try {
            const { error: n } = await SB.rpc("vernieuw");
            if (n) throw n;
            (toast("Testgegevens vernieuwd. De app laadt opnieuw…"), setTimeout(() => location.reload(), 800));
          } catch (n) {
            ((t.disabled = !1), toast("Vernieuwen lukte niet: " + (n.message || n), !0));
          }
        },
      );
  }));
{
  let e = 0;
  const t = setInterval(() => {
    (++e > 60 && clearInterval(t),
      typeof ROL_ECHT < "u" && ROL_ECHT ? (tsBalk(), clearInterval(t)) : window.IS_TEST && e === 3 && tsBalk());
  }, 500);
}
{
  const e = document.createElement("style");
  ((e.textContent =
    ".test-chip{flex:none;font:600 12px/1 var(--f-body,inherit);letter-spacing:.04em;text-transform:uppercase;color:#f59e0b;background:rgba(245,158,11,.12);border:1.5px solid #f59e0b;border-radius:6px;padding:6px 9px;cursor:pointer;white-space:nowrap}.test-chip:hover{background:rgba(245,158,11,.22)}.test-chip:disabled{cursor:default;opacity:1}.test-chip:focus-visible{outline:2px solid #f59e0b;outline-offset:2px}@media (max-width:380px){.test-chip{font-size:11px;padding:5px 7px}}"),
    document.head.appendChild(e));
}
(document.addEventListener("click", async (e) => {
  const t = e.target.closest("[data-lidlinks]");
  if (t) {
    (e.preventDefault(), (t.disabled = !0));
    try {
      const n = encodeURIComponent(t.dataset.lidlinks),
        [a, r, s] = await Promise.all([
          api("/api/mail?f=statuslink&soort=1&id=" + n),
          t.dataset.st ? api("/api/mail?f=statuslink&id=" + n).catch(() => null) : null,
          api("/api/mail?f=huur", { method: "POST", body: JSON.stringify({ actie: "link", lidId: t.dataset.lidlinks }) }).catch(() => null),
        ]),
        i = { ...(a.links || {}), ...(r && r.link ? { status: r.link } : {}), ...(s && s.link ? { huur: s.link } : {}) },
        l = S.leden.get(t.dataset.lidlinks) || {},
        o = (d, c) =>
          i[d]
            ? `<div class="ll-r"><b>${c}</b><button type="button" class="btn sm" data-llcp="${esc(i[d])}">${ic("copy")}Kopiëren</button><a class="btn sm" href="${esc(i[d])}" target="_blank" rel="noopener">Openen</a></div>`
            : "";
      modal(
        "Persoonlijke pagina's " + esc(naamVol(l)),
        `<p class="muted small" style="margin:0 0 10px">Persoonlijke links zoals in de mails: naam vast en de keuzes van vorig jaar ingevuld.${window.IS_TEST ? " Deze links openen de testomgeving." : ""}</p><div class="ll">${o("status", "Statuspagina")}${o("banket", "Banket")}${o("kinderfeest", "Kinderfeest")}${o("familiedag", "Familiedag")}${o("kaart", "Kalenderkaart")}${o("pontoise", "Pontoise")}${o("huur", "Huurwinkel")}${o("albums", "Fotoalbums")}</div>`,
      );
    } catch (n) {
      toast(n.message || "Lukt niet.", !0);
    } finally {
      t.disabled = !1;
    }
  }
}),
  document.addEventListener("click", async (e) => {
    const t = e.target.closest("[data-llcp]");
    if (t)
      try {
        (await navigator.clipboard.writeText(t.dataset.llcp), toast("Link gekopieerd."));
      } catch {
        toast("Kopiëren lukte niet.", !0);
      }
  }));
{
  const e = document.createElement("style");
  ((e.textContent = ".ll{display:grid;gap:8px}.ll-r{display:flex;align-items:center;gap:8px}.ll-r b{flex:1}"),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent =
    ".ts-m{display:grid;gap:14px}.ts-b{display:flex;flex-direction:column;gap:6px;padding:14px 16px;border:1px solid var(--border-subtle,var(--line));border-radius:12px}.ts-k{display:flex;gap:8px;flex-wrap:wrap;margin-top:6px}.ts-r:empty{display:none}.ts-r{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center;margin-top:6px}.ts-in{width:100%;font-size:13px}.ts-tot{grid-column:1/-1}"),
    document.head.appendChild(e));
}
{
  const e = new URLSearchParams(location.search).get("gast");
  if (e) {
    const t = document.createElement("div");
    ((t.style.cssText =
      "position:fixed;inset:0;z-index:99999;display:grid;place-items:center;background:var(--bg-page,#f4f4f5);font:15px system-ui,sans-serif;color:#333;padding:24px;text-align:center"),
      (t.textContent = "Aanmelden in de testomgeving…"),
      (document.body || document.documentElement).append(t),
      (async () => {
        try {
          const n = await (await fetch("/api/config")).json(),
            a = await fetch("/api/config?f=gast", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ actie: "gebruik", token: e }),
            }),
            r = await a.json().catch(() => ({}));
          if (!a.ok) throw new Error(r.error || "Deze link werkt niet.");
          const s = "sb-" + new URL(n.supabaseUrl).hostname.split(".")[0] + "-auth-token";
          (localStorage.setItem(s, JSON.stringify(r.sessie)), location.replace(location.pathname));
        } catch (n) {
          t.textContent = n.message || "Deze link werkt niet.";
        }
      })());
  }
}
((KAL_T.over = "Overgedragen"), (KAL_T.overin = "Overgenomen"));
{
  const e = kalLogForm;
  kalLogForm = function (t) {
    const n = e.apply(this, arguments);
    try {
      const a = S.jaarleden.get(t),
        r = $("#kalWeg") || $("#kalUndoB");
      ROL === "admin" &&
        a &&
        ((a.kalOpgehaald || 0) > 0 || (a.kalUitgevoerd || 0) > 0) &&
        r &&
        !$("#kalOver") &&
        r.insertAdjacentHTML("beforebegin", `<button class="btn" id="kalOver" type="button">${ic("leden")}Dozen overdragen</button>`);
      const s = $("#kalOver");
      s && (s.onclick = () => kalOverdragen(t));
      const i = document.querySelector("#modal .modal-b > .stack"),
        l = [$("#kalOver"), $("#kalUndoB")].filter(Boolean);
      if (i && l.length) {
        const d = document.createElement("div");
        ((d.className = "kal-acts"),
          l.forEach((c) => {
            ((c.style.marginRight = ""), c.classList.remove("ghost"), d.appendChild(c));
          }),
          i.appendChild(d));
      }
      const o = $("#kalWeg");
      o && ((o.style.marginRight = "auto"), o.classList.add("sm"));
    } catch (a) {
      console.error(a);
    }
    return n;
  };
}
function kalOverdragen(e) {
  const t = S.jaarleden.get(e);
  if (!t || ROL !== "admin") return;
  const n = kalNaam(t),
    a = t.kalOpgehaald || 0,
    r = t.kalUitgevoerd || 0;
  if (!(a > 0) && !(r > 0)) return;
  let s = a > 0 ? "h" : "u",
    i = s === "h" ? a : r;
  const l = ctx(),
    o = new Map(kalStats(l).rows.map((p) => [p.lidId || p.id, p])),
    d = l.leden
      .filter((p) => JAAR + "_" + p.id !== e)
      .map((p) => ({
        id: p.id,
        n: naamVol(p).trim(),
        al: o.has(p.id),
        z: norm(p.voornaam + " " + p.naam + " " + p.naam + " " + p.voornaam),
      }))
      .sort((p, f) => p.n.localeCompare(f.n, "nl"));
  (modal(
    "Dozen overdragen",
    `<div class="stack kal-dlg"><p style="margin:0"><b>${esc(n)}</b> heeft ${[a > 0 ? kalDoos(a) + " in handen" : "", r > 0 ? kalDoos(r) + " bedeeld" : ""].filter(Boolean).join(" en ")}.</p>
    ${a > 0 && r > 0 ? '<div class="seg ko-seg" role="group" aria-label="Welke dozen"><button type="button" data-ko="h" class="on">In handen</button><button type="button" data-ko="u">Bedeeld</button></div>' : ""}
    <p class="muted small" id="koUitleg" style="margin:0">${s === "u" ? "Bedeelde dozen overdragen verdeelt de punten, bv. als twee mensen samen straten bussen." : ""}</p>
    <div class="fld kal-ac"><label for="koWie">Naar</label><input id="koWie" autocomplete="off" placeholder="Begin te typen…"><div class="kal-sug" id="koSug" hidden></div><span class="help" id="koHelp"></span></div>
    <div class="fld" id="koAantal"><span class="lbl">Aantal dozen</span>${kalAantal("kalN", Math.min(1, i) || i, i)}</div><div class="err" id="koErr"></div></div>`,
    '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="koOk">Overdragen</button>',
  ),
    document.querySelectorAll("[data-ko]").forEach(
      (p) =>
        (p.onclick = () => {
          ((s = p.dataset.ko),
            (i = s === "h" ? a : r),
            document.querySelectorAll("[data-ko]").forEach((f) => f.classList.toggle("on", f === p)),
            ($("#koAantal").innerHTML = `<span class="lbl">Aantal dozen</span>${kalAantal("kalN", Math.min(1, i) || i, i)}`),
            ($("#koUitleg").textContent =
              s === "u" ? "Bedeelde dozen overdragen verdeelt de punten, bv. als twee mensen samen straten bussen." : ""));
        }),
    ));
  let c = null,
    u = [],
    g = -1;
  const m = $("#koWie"),
    h = $("#koSug"),
    x = () => {
      const p = norm(m.value);
      ((u = p ? d.filter((f) => p.split(/\s+/).every((k) => f.z.includes(k))).slice(0, 8) : []),
        (g = u.length ? 0 : -1),
        (h.innerHTML =
          u
            .map(
              (f, k) =>
                `<button type="button" data-i="${k}" class="${k === g ? "on" : ""}">${esc(f.n)}${f.al ? ' <small class="muted">(staat al in de lijst)</small>' : ""}</button>`,
            )
            .join("") +
          (p && !u.length
            ? `<div class="kal-sug-n">Geen lid gevonden: <b>${esc(m.value.trim())}</b> wordt toegevoegd als niet-lid.</div>`
            : "")),
        (h.hidden = !p));
    },
    b = (p) => {
      ((c = p),
        (m.value = p.n),
        (h.hidden = !0),
        ($("#koHelp").textContent = p.al
          ? "Staat al in de lijst: de dozen worden bij hem of haar opgeteld."
          : "Staat nog niet in de lijst en wordt toegevoegd."));
    };
  (m.addEventListener("input", () => {
    ((c = null), ($("#koHelp").textContent = ""), x());
  }),
    m.addEventListener("keydown", (p) => {
      h.hidden ||
        !u.length ||
        (p.key === "ArrowDown" || p.key === "ArrowUp"
          ? (p.preventDefault(),
            (g = (g + (p.key === "ArrowDown" ? 1 : -1) + u.length) % u.length),
            h.querySelectorAll("[data-i]").forEach((f, k) => f.classList.toggle("on", k === g)))
          : p.key === "Enter" && (p.preventDefault(), g >= 0 && b(u[g])));
    }),
    h.addEventListener("mousedown", (p) => {
      const f = p.target.closest("[data-i]");
      f && (p.preventDefault(), b(u[+f.dataset.i]));
    }),
    m.addEventListener("blur", () =>
      setTimeout(() => {
        h.hidden = !0;
      }, 120),
    ),
    setTimeout(() => m.focus(), 40),
    ($("#koOk").onclick = async () => {
      const p = m.value.trim(),
        f = kalLees("kalN", i);
      if (!p) {
        (($("#koErr").textContent = "Kies aan wie."), m.focus());
        return;
      }
      if (!f) {
        $("#koErr").textContent = "Kies een aantal.";
        return;
      }
      if (!c) {
        const I = norm(p).split(/\s+/).sort().join(" ");
        c = d.find((B) => norm(B.n).split(/\s+/).sort().join(" ") === I) || null;
      }
      const k = c ? c.id : null,
        v = JAAR + "_" + (k || "x-" + slug(p)),
        y = k ? c.n : p;
      if (v === e) {
        $("#koErr").textContent = "Kies een andere persoon.";
        return;
      }
      const A = S.jaarleden.get(v) || {},
        M = new Date().toISOString(),
        w = ME_NAME || "";
      closeModal();
      const z = { op: t.kalOpgehaald || 0, ui: t.kalUitgevoerd || 0, rs: t.kalTerugRest || 0 },
        E = { op: A.kalOpgehaald || 0, ui: A.kalUitgevoerd || 0, rs: A.kalTerugRest || 0 };
      try {
        (await writeMany(
          [
            [
              "jaarleden",
              e,
              {
                ...stripId(t),
                ...(s === "u"
                  ? {
                      kalUitgevoerd: Math.max(0, z.ui - f),
                      ...(t.kalAfExact != null ? { kalAfExact: Math.max(0, Math.round((Number(t.kalAfExact) - f) * 100) / 100) } : {}),
                    }
                  : { kalOpgehaald: Math.max(0, z.op - f) }),
                kalLog: [
                  ...(t.kalLog || []),
                  { t: "over", n: f, at: M, door: w, van: z, reden: (s === "u" ? "bedeeld, " : "") + "naar " + y },
                ].slice(-200),
              },
            ],
            [
              "jaarleden",
              v,
              {
                ...stripId(A),
                jaar: JAAR,
                lidId: k,
                naam: k ? "" : p,
                kal: !0,
                kalToegevoegd: !0,
                kalOpgehaald: s === "u" ? E.op : E.op + f,
                kalUitgevoerd: s === "u" ? E.ui + f : E.ui,
                ...(s === "u" && A.kalAfExact != null ? { kalAfExact: Math.round((Number(A.kalAfExact) + f) * 100) / 100 } : {}),
                kalLog: [
                  ...(A.kalLog || []),
                  { t: "overin", n: f, at: M, door: w, van: E, reden: (s === "u" ? "bedeeld, " : "") + "van " + n },
                ].slice(-200),
              },
            ],
          ],
          () => {},
        ),
          toast(`${kalDoos(f)} ${s === "u" ? "bedeeld " : ""}overgedragen van ${n} naar ${y}.`));
      } catch (I) {
        handleWriteError(I);
      }
      renderBody();
    }));
}
{
  const e = document.createElement("style");
  ((e.textContent =
    ".kal-acts{display:flex;flex-wrap:wrap;gap:8px;padding-top:12px;border-top:1px solid var(--line)}.kal-acts .btn{flex:1 1 180px;justify-content:center}.ko-seg{display:flex}.ko-seg button{flex:1}.kal-lt.over,.kal-lt.overin{background:var(--info-soft,#e8efff);color:var(--info,#2f5bd3)}"),
    document.head.appendChild(e));
}
const KR_KW = ["", "¼", "½", "¾"],
  krFd = (e) => {
    const t = Math.floor(e + 1e-9),
      n = Math.round((e - t) * 4);
    return ((t || "") + (n ? (t ? " " : "") + KR_KW[n] : "") || "0") + " " + (e > 1 || e === 0 ? "dozen" : "doos");
  };
async function krDozenNa(e) {
  for (const [t, n] of e) {
    const a = [...S.jaarleden.values()].find((c) => Number(c.jaar) === JAAR && c.lidId === t);
    if (!a) continue;
    const r = Number(a.kalOpgehaald) || 0;
    if (!(r > 0)) continue;
    const s = S.leden.get(t),
      i = s ? naamVol(s).trim() : "dit lid",
      l = n.reduce((c, u) => {
        try {
          return c + (krInfo(u).a || 0);
        } catch {
          return c;
        }
      }, 0),
      o = [...S.jaarleden.values()]
        .filter((c) => Number(c.jaar) === JAAR && c.lidId && c.lidId !== t)
        .map((c) => ({ id: c.id, n: kalNaam(c) }))
        .sort((c, u) => c.n.localeCompare(u.n, "nl")),
      d = { over: null, rest: 0, nodig: null, nodigN: 1, sam: !1, samId: "", samN: 0 };
    await new Promise((c) => {
      const u = (f, k, v) =>
          `<button type="button" class="btn sm${d[f] === k ? " primary" : ""}" data-krdz="${f}" data-v="${k}">${v}</button>`,
        g = (f, k, v, y) =>
          `<div class="kr-dzst"><button type="button" class="btn sm" data-krst="${f}" data-d="-0.25"${d[f] <= k ? " disabled" : ""}>−</button><b>${krFd(d[f])}</b><button type="button" class="btn sm" data-krst="${f}" data-d="0.25"${d[f] >= v ? " disabled" : ""}>+</button>${y ? `<span class="small muted">${y}</span>` : ""}</div>`,
        m = () => (d.over === !1 ? d.nodig != null : d.over === !0 ? d.rest > 0 && d.rest < r : !1),
        h = () => (d.over === !0 ? Math.round((r - d.rest) * 100) / 100 : r),
        x = () => {
          const f = $("#krDzBody");
          if (!f) return;
          let k = `<p style="margin:0">${esc(i)} heeft volgens de verdeling <b>${krFd(r)}</b> in handen · ${n.length === 1 ? "1 straat" : n.length + " straten"} · ± ${l.toLocaleString("nl-BE")} adressen.</p>`;
          ((k += `<div class="kr-dzv"><span>Kalenders over?</span><div class="kr-dzb">${u("over", !0, "Ja")}${u("over", !1, "Nee, alles bedeeld")}</div></div>`),
            d.over === !0 &&
              (k += `<div class="kr-dzv"><span>Hoeveel dozen zijn er nog over?</span>${g("rest", 0.25, Math.max(0.25, r - 0.25))}</div>`),
            d.over === !1 &&
              ((k += `<div class="kr-dzv"><span>Nog dozen nodig?</span><div class="kr-dzb">${u("nodig", !0, "Ja")}${u("nodig", !1, "Nee")}</div></div>`),
              d.nodig === !0 && (k += `<div class="kr-dzv"><span>Hoeveel dozen?</span>${g("nodigN", 1, 50)}</div>`)),
            (k += `<label class="kr-dzc"><input type="checkbox" id="krDzSam"${d.sam ? " checked" : ""}> Samen bedeeld met iemand anders</label>`),
            d.sam &&
              (k += `<div class="kr-dzv"><span>Met wie?</span><select id="krDzSamL"><option value="">Kies een lid…</option>${o.map((y) => `<option value="${esc(y.id)}"${y.id === d.samId ? " selected" : ""}>${esc(y.n)}</option>`).join("")}</select></div>
          <div class="kr-dzv"><span>Dozen voor dat lid</span>${g("samN", 0, Math.max(0, h()), "van de " + krFd(h()))}</div>`),
            m() &&
              (k += `<p class="small muted" style="margin:0">In de verdeling: in handen ${krFd(r)} → ${krFd(Math.round((r - h()) * 100) / 100)}, bedeeld +${krFd(h())}.</p>`),
            (f.innerHTML = k));
          const v = $("#krDzOk");
          v && (v.disabled = !m() || (d.sam && (!d.samId || !(d.samN > 0) || d.samN > h())));
        };
      (modal(
        "Bedeling: dozen",
        '<div id="krDzBody" class="kr-dz"></div>',
        '<button class="btn" id="krDzNee">Overslaan</button><button class="btn primary" id="krDzOk" disabled>Bevestigen</button>',
      ),
        x());
      const b = $("#krDzBody");
      (b.addEventListener("click", (f) => {
        const k = f.target.closest("[data-krdz]");
        if (k) {
          ((d[k.dataset.krdz] = k.dataset.v === "true"),
            k.dataset.krdz === "over" && d.over && !(d.rest > 0) && (d.rest = Math.min(1, Math.max(0.25, r - 0.25))),
            x());
          return;
        }
        const v = f.target.closest("[data-krst]");
        if (v) {
          const y = v.dataset.krst;
          ((d[y] = Math.max(0, Math.round((d[y] + Number(v.dataset.d)) * 100) / 100)), x());
        }
      }),
        b.addEventListener("change", (f) => {
          (f.target.id === "krDzSam" && ((d.sam = f.target.checked), x()), f.target.id === "krDzSamL" && ((d.samId = f.target.value), x()));
        }));
      const p = () => {
        (closeModal(), c());
      };
      (($("#krDzNee").onclick = p),
        ($("#krDzOk").onclick = () => {
          if (!m()) return;
          const f = h();
          try {
            let k = f;
            if (d.sam && d.samId && d.samN > 0) {
              const M = S.jaarleden.get(d.samId),
                w = { reden: `samen bedeeld (${i} en ${M ? kalNaam(M) : ""})` };
              (kalBeweeg(a.id, "mee", -d.samN, w),
                kalBeweeg(d.samId, "mee", d.samN, w),
                kalBeweeg(d.samId, "klaar", d.samN, w),
                (k = Math.round((f - d.samN) * 100) / 100));
            }
            const v = S.jaarleden.get(a.id),
              y = (v && Number(v.kalOpgehaald)) || 0,
              A = Math.round(Math.min(k, y) * 100) / 100;
            (A > 0 && kalBeweeg(a.id, "klaar", A, { reden: "bedeeld gezet op de kaart (app)" }),
              toast(`${krFd(f)} afgeboekt in de verdeling.`));
          } catch (k) {
            toast("Dozen niet bijgewerkt: " + k.message, !0);
          }
          (closeModal(),
            d.over === !1 && d.nodig === !0 && typeof kalMee == "function"
              ? setTimeout(() => {
                  kalMee(a.id);
                  const k = $("#kalN");
                  (k && ((k.value = d.nodigN), k.dispatchEvent(new Event("input", { bubbles: !0 }))), c());
                }, 250)
              : c());
        }));
    });
  }
}
{
  const e = document.createElement("style");
  ((e.textContent =
    ".kr-dz{display:flex;flex-direction:column;gap:14px}.kr-dzv{display:flex;flex-direction:column;gap:6px}.kr-dzv>span{font-weight:600;font-size:14px}.kr-dzb{display:flex;gap:8px;flex-wrap:wrap}.kr-dzst{display:flex;align-items:center;gap:10px}.kr-dzst b{min-width:84px;text-align:center}.kr-dzc{display:flex;align-items:center;gap:8px;font-size:14px}.kr-dzc input{width:18px;height:18px;margin:0}"),
    document.head.appendChild(e));
}

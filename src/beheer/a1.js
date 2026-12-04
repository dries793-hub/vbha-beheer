const BC_PARTIJ = /bancontact|payconiq|segregated account|banksys/i;
function appInterval(e, t) {
  return setInterval(() => {
    document.hidden || e();
  }, t);
}
const $ = (e, t = document) => t.querySelector(e),
  $$ = (e, t = document) => [...t.querySelectorAll(e)],
  esc = (e) => String(e ?? "").replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]),
  fmtEur = new Intl.NumberFormat("nl-BE", { style: "currency", currency: "EUR" }),
  eur = (e) => fmtEur.format(Math.round((e || 0) * 100) / 100),
  norm = (e) =>
    String(e ?? "")
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim(),
  slug = (e) =>
    norm(e)
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "x",
  num = (e) => {
    if (typeof e == "number") return e;
    const t = String(e ?? "")
      .trim()
      .replace(/\s/g, "");
    if (!t) return 0;
    const n = t.includes(",") ? t.replace(/\./g, "").replace(",", ".") : t,
      a = parseFloat(n);
    return isNaN(a) ? 0 : a;
  },
  r2 = (e) => Math.round(e * 100) / 100;
let SIM_DAG = (() => {
  try {
    const e = sessionStorage.getItem("vbhaSimDag");
    return /^\d{4}-\d{2}-\d{2}$/.test(e || "") ? e : null;
  } catch {
    return null;
  }
})();
const todayISO = () => {
    if (SIM_DAG) return SIM_DAG;
    const e = new Date();
    return e.getFullYear() + "-" + String(e.getMonth() + 1).padStart(2, "0") + "-" + String(e.getDate()).padStart(2, "0");
  },
  fmtDate = (e) => (e ? e.slice(8, 10) + "/" + e.slice(5, 7) + "/" + e.slice(0, 4) : ""),
  ls = {
    get(e, t) {
      try {
        const n = localStorage.getItem("vbha:" + e);
        return n == null ? t : JSON.parse(n);
      } catch {
        return t;
      }
    },
    set(e, t) {
      try {
        localStorage.setItem("vbha:" + e, JSON.stringify(t));
      } catch {}
    },
  },
  ICON = {
    dashboard: '<path d="M3 13h8V3H3zM13 21h8V11h-8zM3 21h8v-6H3zM13 3v6h8V3z"/>',
    leden:
      '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.3-6 6.5-6s5.9 2.4 6.5 6"/><path d="M16 4.5a3.3 3.3 0 0 1 0 6.6M18.5 14.4c1.7.9 2.8 2.9 3 5.6"/>',
    boekhouding: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 14h3M8 17h6"/>',
    punten: '<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/>',
    kalenders: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    sponsors: '<path d="M3 21V8l9-5 9 5v13"/><path d="M9 21v-6h6v6"/>',
    mails: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    instellingen:
      '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',
    download: '<path d="M12 4v12M7 11l5 5 5-5M4 20h16"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    historiek: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
    banket: '<path d="M7 3v7a3 3 0 0 0 3 3v8M7 3v4M10 3v4M4 3v4a3 3 0 0 0 3 3"/><path d="M17 21V3c-2 1.5-3 4-3 7v4h3"/>',
    administratie:
      '<path d="M4 6.5h16v3.25a2.25 2.25 0 0 0 0 4.5v3.25H4v-3.25a2.25 2.25 0 0 0 0-4.5z"/><path d="M14.5 6.5v2M14.5 11v2M14.5 15.5v2"/>',
    boekingen: '<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
    verwerken: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5h13L22 12v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6z"/>',
    regels:
      '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    bank: '<path d="M3 10l9-6 9 6"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 21h18"/>',
    reglement: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
    kaart: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    communicatie: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3"/>',
    deel: '<path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
  },
  ic = (e) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICON[e] + "</svg>",
  NAV = [
    {
      id: "leden",
      label: "Leden",
      items: [
        ["leden", "Ledenlijst"],
        ["punten", "Puntensysteem"],
      ],
    },
    {
      id: "boekhouding",
      label: "Financiën",
      items: [
        ["boekhouding", "Overzicht"],
        ["boekingen", "Transacties"],
        ["verwerken", "Te verwerken"],
        ["historiek", "Historiek"],
      ],
    },
    {
      id: "administratie",
      label: "Activiteiten",
      items: [
        ["kalenders", "Kalenders"],
        ["banket", "Banket"],
      ],
    },
    {
      id: "communicatie",
      label: "Administratie",
      items: [
        ["sponsors", "Sponsors"],
        ["mails", "Mails"],
      ],
    },
  ],
  ROUTES = [
    ["logboek", "Logboek"],
    ["boekingen", "Transacties"],
    ["verwerken", "Te verwerken"],
    ["regels", "Regels"],
    ["bank", "Bankimport"],
    ["dashboard", "Dashboard"],
    ["leden", "Leden"],
    ["boekhouding", "Boekhouding"],
    ["punten", "Puntensysteem"],
    ["kalenders", "Kalenders"],
    ["ronde", "Kaart"],
    ["sponsors", "Sponsors"],
    ["banket", "Banket"],
    ["historiek", "Historiek"],
    ["mails", "Mails"],
    ["instellingen", "Instellingen"],
  ],
  DEF_CONFIG = {
    vereniging: "Vriendenkring Brandweer Hoofdpost Aalst",
    rekeningnummer: "",
    boekCategorieen: [
      "Lidgeld",
      "Banket",
      "Kalenders",
      "Jaarmarkt",
      "Fuif",
      "Sponsoring",
      "Pontoise",
      "Kinderfeest",
      "Paasmaandagwandeling",
      "Andere kosten",
      "Andere opbrengsten",
    ],
    ledenCategorieen: ["Administratie", "Vrijwilligers", "Erewacht", "Ploeg 1", "Ploeg 2", "Ploeg 3", "Ploeg 4", "Officieren"],
  },
  DEF_JAAR = {
    beginKas: 0,
    beginRekening: 0,
    gewichten: { kaarten: 1, kalenders: 25, shifts: 35, vergaderingen: 20 },
    drempels: { brons: 0, zilver: 65, goud: 100 },
    korting: { brons: 20, zilver: 35, goud: 50 },
    lidgeld: { gewoon: 30, erewacht: 20 },
    kalenderStock: 200,
    perDoos: 100,
  },
  JUBILEA = [10, 20, 25, 30, 40, 50, 60],
  COLS = [
    "leden",
    "boekingen",
    "jaarleden",
    "sponsors",
    "jaren",
    "templates",
    "config",
    "archief",
    "regels",
    "imports",
    "ronde",
    "banket",
    "kinderfeest",
    "activiteiten",
    "vergaderingen",
    "documenten",
    "fotoalbums",
    "mailings",
  ],
  S = {
    leden: new Map(),
    boekingen: new Map(),
    jaarleden: new Map(),
    sponsors: new Map(),
    jaren: new Map(),
    templates: new Map(),
    config: new Map(),
    archief: new Map(),
    regels: new Map(),
    imports: new Map(),
    ronde: new Map(),
    banket: new Map(),
    kinderfeest: new Map(),
    activiteiten: new Map(),
    vergaderingen: new Map(),
    documenten: new Map(),
    fotoalbums: new Map(),
    mailings: new Map(),
  },
  loaded = new Set();
let db = null,
  canWrite = !0,
  JAAR = ls.get("jaar", null);
const UI = Object.assign(
  {
    ledenQ: "",
    ledenCat: "",
    ledenF: "alle",
    oudLeden: !1,
    boekQ: "",
    boekCat: "",
    boekRek: "",
    puntQ: "",
    puntSort: "naam",
    kalQ: "",
    spQ: "",
    mailGroep: "alle",
    mailTpl: "",
    histJaar: null,
    histQ: "",
    boekDir: "",
    boekMaand: "",
    boekSort: { k: "datum", d: -1 },
    boekPage: 0,
  },
  ls.get("ui", {}),
);
(UI.puntSort === "voornaam" && (UI.puntSort = "naam"), (UI.ledenSort = { k: "naam", d: 1 }));
const saveUI = () => {
    const { ledenQ: e, boekQ: t, puntQ: n, kalQ: a, spQ: i, histQ: s, ...l } = UI;
    ls.set("ui", l);
  },
  cfg = () => Object.assign({}, DEF_CONFIG, S.config.get("algemeen") || {}),
  jaarCfg = (e) => reg27Cfg(e, jaarCfg0(e)),
  jaarCfg0 = (e) => {
    const t = S.jaren.get(String(e)) || {};
    return {
      ...DEF_JAAR,
      ...t,
      ...(typeof jbAuto == "function" ? jbAuto(e) : {}),
      gewichten: { ...DEF_JAAR.gewichten, ...(t.gewichten || {}) },
      drempels: { ...DEF_JAAR.drempels, ...(t.drempels || {}) },
      korting: { ...DEF_JAAR.korting, ...(t.korting || {}) },
      lidgeld: { ...DEF_JAAR.lidgeld, ...(t.lidgeld || {}) },
    };
  },
  jaren = () => [...S.jaren.keys()].map(Number).sort((e, t) => e - t),
  naamVol = (e) => (e.voornaam || "") + " " + (e.naam || ""),
  isEreVoorzitter = (e) => norm(e.info).includes("ere-voorzitter");
let CTX = null,
  CTXKEY = -1,
  dirty = !0;
function ctx() {
  if (!dirty && CTX && CTXKEY === JAAR) return CTX;
  const e = JAAR,
    t = jaarCfg(e),
    n = [...S.boekingen.values()].filter((p) => p.jaar === e).map((p) => ({ ...p, _m: norm(p.mededeling), _p: norm(p.partij) }));
  n.sort((p, m) => (p.datum || "").localeCompare(m.datum || "") || (p.nr || 0) - (m.nr || 0));
  let a = t.beginKas,
    i = t.beginRekening,
    s = 0,
    l = 0;
  const r = {},
    o = [];
  for (const p of n) {
    const m = p.richting === "uit" ? -p.bedrag : p.bedrag;
    (p.rekening === "Kas" ? (a += m) : (i += m),
      (p._kas = r2(a)),
      (p._rek = r2(i)),
      p.richting === "uit" ? (l += p.bedrag) : (s += p.bedrag));
    const f = catKey(p, e);
    ((r[f] = r[f] || { in: 0, uit: 0, n: 0 }), (r[f][p.richting === "uit" ? "uit" : "in"] += p.bedrag), r[f].n++, o.push([p.datum, a + i]));
  }
  const d = [...S.boekingen.values()]
      .filter((p) => p.richting !== "uit" && (p.lidgeldJaar ? Number(p.lidgeldJaar) === e : p.jaar === e))
      .map((p) => ({ ...p, _m: norm(p.mededeling), _p: norm(p.partij) }))
      .filter((p) => p._m.includes("lidgeld") || p.lidId),
    c = [...S.leden.values()].filter((p) => !p.geenLid && (!p.lidSinds || p.lidSinds <= e) && (!p.lidTot || p.lidTot >= e)),
    b = [...S.leden.values()].filter((p) => !c.includes(p) && !(p.lidSinds > e)),
    g = new Map();
  for (const p of [...c, ...b]) {
    const m = S.jaarleden.get(e + "_" + p.id) || {};
    let f;
    if (isEreVoorzitter(p)) f = { ok: !0, bron: "Ere-voorzitter" };
    else if (m.lidgeld === "OK") f = { ok: !0, bron: m.lidgeldBron || "Manueel op betaald gezet" };
    else if (m.lidgeld === "NOK") f = { ok: !1, bron: "Manueel op niet betaald gezet" };
    else {
      const y = norm(p.naam),
        x = norm(p.voornaam),
        T = (w) => String(w || "").replace(/[^a-z0-9]/g, ""),
        A = T(y),
        z = T(x),
        v = d.find(
          (w) =>
            w.lidId === p.id ||
            (y &&
              x &&
              w._m.includes("lidgeld") &&
              ((w._m.includes(y) && w._m.includes(x)) || (A && z && T(w._m).includes(A) && T(w._m).includes(z)))),
        );
      f = v ? { ok: !0, bron: "Betaling", boeking: v } : { ok: !1, bron: "" };
    }
    const h = ptDelen(m, t, p);
    h.totaal = h.kaarten + h.kalenders + h.shifts + h.vergaderingen + h.extra;
    const k = f.ok ? stVolgend(p, m, h.totaal, e, t) : "niet actief",
      j = p.categorie === "Erewacht" ? t.lidgeld.erewacht : t.lidgeld.gewoon,
      E = stNuVan(p, f, e, t);
    g.set(p.id, {
      lid: p,
      jl: m,
      lg: f,
      p: h,
      status: k,
      statusNu: E,
      bedrag: j,
      huidig: c.includes(p),
      jaren: p.lidSinds ? e - p.lidSinds : null,
    });
  }
  const u = (p, m) => (p.naam || "").localeCompare(m.naam || "", "nl") || (p.voornaam || "").localeCompare(m.voornaam || "", "nl");
  return (
    c.sort(u),
    b.sort(u),
    wjLabels(r, e),
    (CTX = { Y: e, c: t, boek: n, kas: r2(a), rek: r2(i), tin: s, tuit: l, perCat: r, reeks: o, leden: c, oud: b, rows: g }),
    (CTXKEY = e),
    (dirty = !1),
    CTX
  );
}
const LOG_COLS = new Set(["leden", "jaarleden", "boekingen"]);
let ME_NAME = "";
const LOGS = { rows: [], loaded: !1, done: !1, err: null, busy: !1 },
  LOG_SKIP = new Set([
    "id",
    "jaar",
    "lidId",
    "extras",
    "betaalToken",
    "aangemeld",
    "bron",
    "bancontactId",
    "regelNaam",
    "bankRef",
    "dubbelVan",
    "lidgeldBedrag",
  ]),
  LOG_ID = ["naam", "voornaam", "lidId", "jaar", "nr", "datum", "bedrag", "partij", "richting", "mededeling"];
function logDiff(e, t) {
  ((e = e || {}), (t = t || {}));
  const n = [];
  for (const a of new Set([...Object.keys(e), ...Object.keys(t)]))
    LOG_SKIP.has(a) || a.startsWith("_") || (JSON.stringify(logN(e[a])) !== JSON.stringify(logN(t[a])) && n.push(a));
  return n;
}
const logN = (e) => (e == null || e === "" || e === 0 || e === !1 || (Array.isArray(e) && !e.length) ? null : e);
function logEntry(e, t, n, a) {
  if (!LOG_COLS.has(e)) return null;
  ((n = n ? stripId(n) : null), (a = a ? stripId(a) : null));
  const i = n ? (a ? "gewijzigd" : "verwijderd") : "nieuw",
    s = logDiff(n, a);
  if (!s.length && i === "gewijzigd") return null;
  const l = (r) => {
    if (!r) return null;
    const o = {};
    for (const d of [...s, ...LOG_ID]) r[d] !== void 0 && (o[d] = r[d]);
    return o;
  };
  return { ts: new Date().toISOString(), wie: ME_NAME || "Onbekend", tabel: e, doc_id: t, actie: i, oud: l(n), nieuw: l(a) };
}
function logWrite(e) {
  if (!(!LOG_CLIENT || !db))
    for (const t of e) {
      if (!t) continue;
      const n = t.ts.replace(/\D/g, "").slice(0, 17) + "-" + Math.random().toString(36).slice(2, 8);
      db.collection("logboek")
        .doc(n)
        .set(t)
        .catch(() => {});
    }
}
const LOG_FL = {
  naam: "Naam",
  voornaam: "Voornaam",
  adres: "Adres",
  email: "E-mail",
  telefoon: "Telefoon",
  categorie: "Categorie",
  lidSinds: "Lid sinds",
  lidTot: "Lid tot",
  info: "Info",
  nieuw: "Nieuw via formulier",
  personen: "Personen",
  menu1: "Menu",
  menu2: "Menu partner",
  opmerking: "Opmerking",
  betaald: "Betaald",
  lid: "Lid",
  kinderen: "Kinderen",
  straat: "Straat",
  by: "Door",
  kaarten: "Kaarten",
  shifts: "Shifts",
  vergaderingen: "Vergaderingen",
  kalOpgehaald: "Kalenderdozen opgehaald",
  kalUitgevoerd: "Kalenderdozen uitgevoerd",
  kal: "Kalenderlijst",
  extraTekst: "Extra inspanning",
  extraPunten: "Extra punten",
  lidgeld: "Lidgeldstatus",
  lidgeldBron: "Lidgeld",
  betaling: "Online betaling",
  datum: "Datum",
  bedrag: "Bedrag",
  mededeling: "Mededeling",
  partij: "Tegenpartij",
  iban: "Rekening tegenpartij",
  rekening: "Rekening/Kas",
  richting: "Richting",
  status: "Status",
  nr: "Nr",
};
function logVal(e, t) {
  if (t == null || t === "") return '<i class="muted">leeg</i>';
  if (e === "lidgeld") return t === "OK" ? "manueel betaald" : t === "NOK" ? "manueel niet betaald" : esc(String(t));
  if (e === "bedrag" && typeof t == "number") return eur(t);
  if (e === "richting") return t === "uit" ? "uitgave" : "ontvangst";
  if (e === "datum") return fmtDate(t);
  if (e === "betaling" && typeof t == "object") return esc(t.status || "") + (t.bedrag ? " · " + eur(t.bedrag) : "");
  if (typeof t == "boolean") return t ? "ja" : "nee";
  if (typeof t == "object") return esc(JSON.stringify(t).slice(0, 60));
  const n = String(t);
  return esc(n.length > 70 ? n.slice(0, 70) + "…" : n);
}
function logOnderwerp(e) {
  const t = e.nieuw || e.oud || {};
  if (e.tabel === "leden") {
    const n = S.leden.get(e.doc_id);
    return esc([t.naam || (n && n.naam), t.voornaam || (n && n.voornaam)].filter(Boolean).join(" ") || e.doc_id);
  }
  if (e.tabel === "jaarleden") {
    const n = t.lidId || String(e.doc_id).replace(/^\d{4}_/, ""),
      a = S.leden.get(n),
      i = t.jaar || String(e.doc_id).slice(0, 4);
    return esc(a ? naamVol(a) : t.naam || n.replace(/^x-/, "").replace(/-/g, " ")) + ` <span class="muted">· ${esc(String(i))}</span>`;
  }
  if (e.tabel === "boekingen") {
    const n = S.boekingen.get(e.doc_id) || {},
      a = t.nr ?? n.nr,
      i = t.partij || n.partij || t.mededeling || n.mededeling || "";
    return (
      (a != null ? "#" + esc(String(a)) + " " : "") +
      esc(i.slice(0, 40)) +
      (t.bedrag != null || n.bedrag != null ? ` <span class="muted">· ${eur(t.bedrag ?? n.bedrag)}</span>` : "")
    );
  }
  if (e.tabel === "banket" || e.tabel === "kinderfeest") {
    const n = (S[e.tabel] && S[e.tabel].get(e.doc_id)) || {};
    return esc(t.naam || t.lid || n.naam || n.lid || e.doc_id);
  }
  if (e.tabel === "fotoalbums") {
    const n = S.fotoalbums.get(e.doc_id) || {};
    return esc(t.titel || n.titel || e.doc_id);
  }
  if (e.tabel === "documenten") {
    const n = S.documenten.get(e.doc_id) || {};
    return esc(t.naam || n.naam || e.doc_id);
  }
  if (e.tabel === "activiteiten" || e.tabel === "vergaderingen") {
    const n = (S[e.tabel] && S[e.tabel].get(e.doc_id)) || {},
      a = t.titel || n.titel || t.soort || n.soort || "",
      i = t.datum || n.datum || "";
    return esc(a) + (i ? ` <span class="muted">· ${fmtDate(i)}</span>` : "");
  }
  if (e.tabel === "ronde") {
    const n = String(t.straat || String(e.doc_id).replace(/^\d{4}_/, "")),
      a = typeof KR_DEEL < "u" && KR_DEEL.get(n),
      i = typeof KR < "u" && KR.byId && KR.byId.get(a ? a.sid : n);
    return esc((i ? i.n : n.replace(/~\d+$/, "").replace(/--/g, " · ").replace(/-/g, " ")) + (a ? " (deel " + a.nr + ")" : ""));
  }
  return e.tabel === "mailings" || e.tabel === "mails" ? esc(t.onderwerp || "(geen onderwerp)") : esc(e.info || e.doc_id || "");
}
const LOG_TYPE = {
  mailings: "Mail",
  mails: "Mail",
  leden: "Lid",
  jaarleden: "Punten",
  boekingen: "Transactie",
  ronde: "Kalenderronde",
  banket: "Banket",
  kinderfeest: "Kinderfeest",
  activiteiten: "Activiteit",
  vergaderingen: "Vergadering",
  documenten: "Document",
  fotoalbums: "Fotoalbum",
};
function logRegels(e) {
  if (e.actie === "bulk") return esc(e.info || "");
  if (e.tabel === "mails") {
    const i = e.nieuw || {};
    return `<div class="lg-ch"><span>Aan</span>${esc(i.aanNaam ? i.aanNaam + " <" + i.aan + ">" : i.aan || "")}</div><div class="lg-ch"><span>Resultaat</span>${i.ok ? "verstuurd" : `<span class="out">niet verstuurd${i.fout ? " · " + esc(String(i.fout).slice(0, 80)) : ""}</span>`}${i.bijlagen ? ` <span class="muted">· ${i.bijlagen} bijlage(n)</span>` : ""}</div>`;
  }
  if (e.tabel === "mailings") {
    const i = e.nieuw || e.oud || {},
      s = Number(i.aantal) || 0;
    return [
      ["Verzonden naar", esc(i.groep || "") + (s ? ` <span class="muted">· ${s} ${s === 1 ? "ontvanger" : "ontvangers"}</span>` : "")],
      ["Sjabloon", esc(i.sjabloon || "")],
      [
        "Resultaat",
        i.bezig
          ? "wordt verstuurd (wachtrij)"
          : (i.ok != null ? esc(String(i.ok)) + " verstuurd" : "") +
            (i.fout && String(i.fout).length ? ` <span class="out">· ${esc(String(i.fout).slice(0, 80))}</span>` : ""),
      ],
    ]
      .filter((l) => l[1])
      .map(([l, r]) => `<div class="lg-ch"><span>${l}</span>${r}</div>`)
      .join("");
  }
  const t = e.oud || {},
    n = e.nieuw || {};
  let a = logDiff(t, n);
  return (
    e.actie === "nieuw" && (a = a.filter((i) => n[i] != null && n[i] !== "" && n[i] !== 0 && n[i] !== !1)),
    e.tabel === "jaarleden" && a.includes("extraTekst") && a.includes("extraPunten"),
    a
      .slice(0, 8)
      .map(
        (i) =>
          `<div class="lg-ch"><span>${esc(LOG_FL[i] || i)}</span>${e.actie === "nieuw" ? logVal(i, n[i]) : e.actie === "verwijderd" ? logVal(i, t[i]) : logVal(i, t[i]) + ' <span class="arr">→</span> ' + logVal(i, n[i])}</div>`,
      )
      .join("") + (a.length > 8 ? `<div class="muted" style="font-size:12px">+${a.length - 8} meer</div>` : "")
  );
}
const LOG_CLIENT = !1;
async function logStart(e) {
  if (LOGS.busy || (LOGS.loaded && !e)) return;
  LOGS.busy = !0;
  const t = LOGS.rows.length,
    { data: n, error: a } = await SB.from("logboek")
      .select("id,ts,wie,tabel,doc_id,actie,oud,nieuw")
      .order("ts", { ascending: !1 })
      .order("id", { ascending: !1 })
      .range(t, t + 299);
  ((LOGS.busy = !1),
    a
      ? ((LOGS.err = a.message), (LOGS.loaded = !0))
      : (LOGS.rows.push(...n), (LOGS.done = n.length < 300), (LOGS.loaded = !0), (LOGS.err = null)),
    route() === "logboek" && renderBody());
}
function logMeer() {
  const e = (UI.logN || 100) + 200;
  ((UI.logN = e), !LOGS.done && LOGS.rows.length < e ? logStart(!0) : renderBody());
}
const queues = new Map();
function write(e, t, n, { merge: a = !1, del: i = !1, oud: s } = {}) {
  if (e === "leden" && n && !i && n.categorie === "Erewacht" && !n.erewachtSinds) {
    const b = S.leden && S.leden.get(t);
    (!b || b.categorie !== "Erewacht") && (n = { ...n, erewachtSinds: new Date().getFullYear() });
  }
  if (e === "leden" && n && !i && typeof n.telefoon == "string") {
    const b = telNet(n.telefoon);
    b !== n.telefoon && (n = { ...n, telefoon: b });
  }
  if (!db) return (toast("Geen verbinding met de gegevens.", !0), Promise.reject());
  const l = s !== void 0 ? s : (S[e] && S[e].get(t)) || null;
  let r = i ? null : n;
  const o = e + "/" + t,
    c = (queues.get(o) || Promise.resolve())
      .catch(() => {})
      .then(() => {
        const b = db.collection(e).doc(t);
        if (i) return b.delete();
        if (a) {
          const g = S[e].get(t),
            { id: u, ...p } = g || {};
          return ((r = { ...p, ...n }), b.set(r));
        }
        return b.set(n);
      })
      .then((b) => (LOG_CLIENT && LOG_COLS.has(e) && logWrite([logEntry(e, t, l, r)]), b))
      .catch((b) => {
        throw (handleWriteError(b), b);
      });
  return (queues.set(o, c), c);
}
function handleWriteError(e) {
  if (e && (e.code === "permission_denied" || e.code === "42501")) {
    toast("Je hebt alleen leesrechten. Vraag een bewerker om dit aan te passen.", !0);
    return;
  }
  if (e && e.code === "23505") {
    toast("Deze transactie bestaat al (zelfde bankreferentie).", !0);
    return;
  }
  if (e && e.code === "quota_exceeded") {
    toast("De opslag is vol. Verwijder oude gegevens of vraag hulp.", !0);
    return;
  }
  toast("Opslaan mislukt" + (e && e.message ? ": " + e.message : "") + ". Probeer opnieuw.", !0);
}
let canWriteConfirmed = !1;
const newId = (e) => db.collection(e).doc().id;
function applyRO() {
  document.body.classList.toggle("ro", !canWrite);
}
let SB = null,
  ME = null;
function sbErr(e) {
  const t = new Error((e && e.message) || "Onbekende fout");
  return ((t.code = e && e.code === "42501" ? "permission_denied" : (e && e.code) || "error"), t);
}
function makeDb() {
  const e = new Map(),
    t = SB.channel("vbha-gegevens");
  let n = !1;
  const a = new Map(),
    i = new Set();
  async function s(d) {
    const c = [];
    for (let b = 0; ; b += 1e3) {
      const { data: g, error: u } = await d()
        .order("id")
        .range(b, b + 999);
      if (u) throw u;
      if ((c.push(...g), g.length < 1e3)) break;
    }
    return c;
  }
  async function l(d) {
    let c;
    if (!i.has(d))
      try {
        c = await s(() => SB.from(d).select("id,data,updated_at"));
      } catch (g) {
        if (g && g.code === "42703") i.add(d);
        else throw sbErr(g);
      }
    if (!c)
      try {
        c = await s(() => SB.from(d).select("id,data"));
      } catch (g) {
        throw sbErr(g);
      }
    let b = 0;
    for (const g of c) {
      const u = g.updated_at ? Date.parse(g.updated_at) : 0;
      u > b && (b = u);
    }
    return (a.set(d, b), c);
  }
  async function r(d, c) {
    const b = a.get(d);
    if (i.has(d) || !b) {
      const k = await l(d),
        j = new Map();
      for (const E of k) j.set(E.id, E.data || {});
      ((c.cache = j), (c.loaded = !0), o(d));
      return;
    }
    const g = new Date(b - 12e4).toISOString();
    let u = b,
      p = !1;
    const m = await s(() => SB.from(d).select("id,data,updated_at").gt("updated_at", g)).catch((k) => {
      throw sbErr(k);
    });
    for (const k of m) {
      const j = k.data || {},
        E = c.cache.get(k.id);
      (!E || JSON.stringify(E) !== JSON.stringify(j)) && (c.cache.set(k.id, j), (p = !0));
      const y = Date.parse(k.updated_at || "") || 0;
      y > u && (u = y);
    }
    a.set(d, u);
    const { count: f, error: h } = await SB.from(d).select("id", { count: "exact", head: !0 });
    if (h) throw sbErr(h);
    if (f !== c.cache.size) {
      const k = new Set(
        (
          await s(() => SB.from(d).select("id")).catch((j) => {
            throw sbErr(j);
          })
        ).map((j) => j.id),
      );
      for (const j of [...c.cache.keys()]) k.has(j) || (c.cache.delete(j), (p = !0));
      for (const j of k) if (!c.cache.has(j)) return (a.set(d, 0), r(d, c));
    }
    ((c.loaded = !0), p && o(d));
  }
  function o(d) {
    const c = e.get(d);
    !c ||
      c.t ||
      !c.loaded ||
      (c.t = setTimeout(() => {
        c.t = 0;
        const b = [...c.cache.entries()].map(([g, u]) => ({ id: g, data: () => u }));
        for (const g of c.cbs) g.next({ docs: b, metadata: { fromCache: !1 } });
      }, 40));
  }
  return {
    collection(d) {
      return {
        onSnapshot(c, b) {
          let g = e.get(d);
          if (
            !g &&
            ((g = { cache: new Map(), cbs: [], t: 0, loaded: !1 }),
            e.set(d, g),
            t.on("postgres_changes", { event: "*", schema: window.DBS || "public", table: d }, (u) => {
              (u.eventType === "DELETE"
                ? u.old && u.old.id && g.cache.delete(u.old.id)
                : u.new && u.new.id && g.cache.set(u.new.id, u.new.data || {}),
                o(d));
            }),
            (g.her = () =>
              g.bezig ||
              (g.bezig = r(d, g).finally(() => {
                g.bezig = null;
              }))),
            l(d)
              .then((u) => {
                for (const p of u) g.cache.set(p.id, p.data || {});
                ((g.loaded = !0), o(d));
              })
              .catch((u) => {
                for (const p of g.cbs) p.err && p.err(u);
              }),
            !n)
          ) {
            ((n = !0),
              setTimeout(
                () =>
                  t.subscribe((m) => {
                    if (m === "SUBSCRIBED" && window.__vbSub) for (const f of e.values()) f.loaded && f.her && f.her().catch(() => {});
                    m === "SUBSCRIBED" && (window.__vbSub = 1);
                  }),
                0,
              ));
            let u = Date.now();
            const p = (m) => {
              if (!(Date.now() - u < m)) {
                u = Date.now();
                for (const f of e.values()) f.loaded && f.her && f.her().catch(() => {});
              }
            };
            (document.addEventListener("visibilitychange", () => {
              document.visibilityState === "visible" && p(5e3);
            }),
              window.addEventListener("focus", () => p(5e3)),
              setInterval(() => {
                if (document.visibilityState === "visible") {
                  u = 0;
                  for (const m of ["ronde", "rondemeldingen", "kalenderaanvragen"]) {
                    const f = e.get(m);
                    f && f.loaded && f.her && f.her().catch(() => {});
                  }
                }
              }, 6e4));
          }
          return (g.cbs.push({ next: c, err: b }), () => {});
        },
        doc(c) {
          return (
            (c = c || (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2))),
            {
              id: c,
              async set(b) {
                const { error: g } = await SB.from(d).upsert({ id: c, data: b });
                if (g) throw sbErr(g);
                const u = e.get(d);
                u && (u.cache.set(c, b), o(d));
              },
              async delete() {
                const { error: b } = await SB.from(d).delete().eq("id", c);
                if (b) throw sbErr(b);
                const g = e.get(d);
                g && (g.cache.delete(c), o(d));
              },
            }
          );
        },
      };
    },
    async bulkSet(d, c, b) {
      for (let u = 0; u < c.length; u += 400) {
        const p = c.slice(u, u + 400).map((f) => {
            const { id: h, ...k } = f;
            return { id: String(h), data: k };
          }),
          { error: m } = await SB.from(d).upsert(p);
        if (m) throw sbErr(m);
        b && b(Math.min(u + 400, c.length));
      }
      const g = e.get(d);
      if (g) {
        for (const u of c) {
          const { id: p, ...m } = u;
          g.cache.set(String(p), m);
        }
        o(d);
      }
    },
  };
}
async function vbLokaalAf(e) {
  try {
    await SB.auth.signOut({ scope: "local" });
  } catch {}
  try {
    Object.keys(localStorage)
      .filter((t) => /^sb-.*-auth-token/.test(t))
      .forEach((t) => localStorage.removeItem(t));
  } catch {}
}
const vbSessieWeg = (e) =>
  !!e &&
  (e.status === 401 ||
    e.status === 403 ||
    /session[_ ]not[_ ]found|invalid (jwt|refresh)|refresh token/i.test(String(e.code || "") + " " + String(e.message || "")));
async function api(e, t = {}, n) {
  const {
      data: { session: a },
    } = await SB.auth.getSession(),
    i = await fetch(e, {
      ...t,
      headers: { "Content-Type": "application/json", ...(t.headers || {}), Authorization: "Bearer " + (a ? a.access_token : "") },
    });
  if (i.status === 401 && !n) {
    const { error: l } = await SB.auth.refreshSession().catch((o) => ({ error: o }));
    if (!l) return api(e, t, !0);
    (await vbLokaalAf(!1), showLogin("Je sessie is verlopen. Meld opnieuw aan."));
    const r = new Error("Je sessie is verlopen. Meld opnieuw aan.");
    throw ((r.status = 401), r);
  }
  const s = await i.json().catch(() => ({}));
  if (!i.ok) {
    const l = new Error(s.error || "Fout " + i.status);
    throw ((l.status = i.status), l);
  }
  return s;
}
function authCard(e) {
  (document.body.classList.add("anon"),
    ($("#nav").innerHTML = ""),
    ($("#main").innerHTML = `<div class="auth"><div class="panel auth-card"><div class="panel-b stack">${EMBLEM}${e}</div></div></div>`));
}
function showLogin(e) {
  (authCard(`<h1>Aanmelden</h1>
  <form id="fLogin" class="stack"><div class="fld"><label for="lEmail">E-mailadres</label><input id="lEmail" name="email" type="email" autocomplete="username" required></div>
  <div class="fld"><label for="lPw">Wachtwoord</label><input id="lPw" name="pw" type="password" autocomplete="current-password" required></div>
  <div class="err" id="lErr">${esc(e || "")}</div><div class="muted small" id="lMsg"></div><button class="btn solid" type="submit">Aanmelden</button></form>`),
    setTimeout(() => {
      const t = $("#lEmail");
      t && t.focus();
    }, 30));
}
function showSetPassword(e) {
  authCard(`<h1>${e === "invite" ? "Welkom! Kies je wachtwoord" : e === "eerste" ? "Kies je eigen wachtwoord" : "Kies een nieuw wachtwoord"}</h1><p class="muted" style="margin:0">${e === "eerste" ? "Je meldde je aan met een tijdelijk wachtwoord. " : ""}Minstens 8 tekens. Je gebruikt het samen met je e-mailadres om aan te melden.</p>
  <form id="fPw" class="stack"><div class="fld"><label for="pw1">Nieuw wachtwoord</label><input id="pw1" name="pw1" type="password" autocomplete="new-password" minlength="8" required></div>
  <div class="fld"><label for="pw2">Herhaal wachtwoord</label><input id="pw2" name="pw2" type="password" autocomplete="new-password" minlength="8" required></div>
  <div class="err" id="pwErr"></div><button class="btn solid" type="submit">Wachtwoord bewaren</button></form>`);
}
async function doLogin(e) {
  const t = formData(e);
  $("#lErr").textContent = "";
  const n = e.querySelector("button[type=submit]");
  n.disabled = !0;
  const { data: a, error: i } = await SB.auth.signInWithPassword({ email: t.email.trim(), password: t.pw });
  if (((n.disabled = !1), i)) {
    const s = String(i.message || "");
    $("#lErr").textContent = /invalid login credentials/i.test(s)
      ? "E-mailadres of wachtwoord klopt niet."
      : /api key|jwt|apikey/i.test(s)
        ? "De sleutel van Supabase klopt niet (" + s + "). Gebruik de legacy anon key in Vercel (zie README)."
        : /not confirmed/i.test(s)
          ? 'Dit e-mailadres is nog niet bevestigd. Vink in Supabase "Auto Confirm User" aan of bevestig de gebruiker.'
          : "Aanmelden lukte niet: " + s;
    return;
  }
  startApp(a.session);
}
async function doSetPassword(e) {
  const t = formData(e),
    n = $("#pwErr");
  if (t.pw1.length < 8) {
    n.textContent = "Gebruik minstens 8 tekens.";
    return;
  }
  if (t.pw1 !== t.pw2) {
    n.textContent = "De twee wachtwoorden zijn niet gelijk.";
    return;
  }
  const { data: a, error: i } = await SB.auth.updateUser({ password: t.pw1, data: { tijdelijk: !1 } });
  if (i) {
    n.textContent = i.message;
    return;
  }
  PW_NIEUW = !0;
  const {
    data: { session: s },
  } = await SB.auth.getSession();
  (toast("Wachtwoord bewaard."), startApp(s));
}
(async function () {
  const t = new URLSearchParams(location.hash.slice(1)),
    n = t.get("type"),
    a = t.get("error_description");
  let i = null;
  try {
    const r = JSON.parse(localStorage.getItem("vbha-conf") || "null");
    r && r.supabaseUrl && r.supabaseAnonKey && (i = r);
  } catch {}
  const s = fetch("/api/config").then(async (r) => {
    const o = await r.json();
    if (!r.ok || !o.supabaseUrl) throw 0;
    try {
      localStorage.setItem(
        "vbha-conf",
        JSON.stringify({ supabaseUrl: o.supabaseUrl, supabaseAnonKey: o.supabaseAnonKey, schema: o.schema || "public", test: !!o.test }),
      );
    } catch {}
    return o;
  });
  if (i)
    s.then((r) => {
      (r.supabaseUrl !== i.supabaseUrl || r.supabaseAnonKey !== i.supabaseAnonKey || (r.schema || "public") !== (i.schema || "public")) &&
        location.reload();
    }).catch(() => {});
  else
    try {
      i = await s;
    } catch {
      $("#main").innerHTML =
        '<div class="loading"><b>De app is nog niet ingesteld.</b><span>Vul SUPABASE_URL en SUPABASE_ANON_KEY in bij Vercel en publiceer opnieuw. Zie README.md.</span></div>';
      return;
    }
  if (
    ((window.DBS = i.schema || "public"),
    (window.IS_TEST = !!i.test || window.DBS !== "public"),
    (SB = supabase.createClient(i.supabaseUrl, i.supabaseAnonKey, {
      auth: { persistSession: !0, autoRefreshToken: !0, detectSessionInUrl: !0 },
      db: { schema: window.DBS },
    })),
    window.IS_TEST)
  ) {
    const r = SB.storage.from.bind(SB.storage);
    SB.storage.from = (o) => {
      const d = r(o);
      return ((d.remove = async () => ({ data: [], error: null })), (d.move = async () => ({ data: null, error: null })), d);
    };
  }
  let {
    data: { session: l },
  } = await SB.auth.getSession();
  if (l)
    try {
      const { error: r } = await SB.auth.getUser();
      vbSessieWeg(r) && (await vbLokaalAf(!1), (l = null));
    } catch {}
  if (
    ((t.get("access_token") || a) && history.replaceState(null, "", location.pathname + "#dashboard"),
    SB.auth.onAuthStateChange((r) => {
      r === "PASSWORD_RECOVERY" && showSetPassword("recovery");
    }),
    l && (n === "invite" || n === "recovery"))
  )
    return showSetPassword(n);
  if (!l) return showLogin(a ? "De link is verlopen of al gebruikt. Vraag een nieuwe uitnodiging aan een bestuurslid." : "");
  startApp(l);
})();
function telNet(e) {
  const t = String(e || "")
    .replace(/[^\d+]/g, "")
    .replace(/^(\+32|0032)/, "0");
  return /^04\d{8}$/.test(t)
    ? t.slice(0, 4) + " " + t.slice(4, 6) + " " + t.slice(6, 8) + " " + t.slice(8)
    : /^0[1-9]\d{7}$/.test(t)
      ? t.slice(0, 3) + " " + t.slice(3, 5) + " " + t.slice(5, 7) + " " + t.slice(7)
      : String(e || "").trim();
}
let STARTED = !1,
  PW_NIEUW = !1,
  PRE_DB = null,
  BOOT_TIMER = 0;
const NIET_WACHTEN = new Set(["archief", "fotoalbums", "mailings", "templates"]);
function bootLaad(e) {
  for (const t of COLS)
    e.collection(t).onSnapshot(
      (n) => {
        let a = new Map();
        for (const i of n.docs) a.set(i.id, { ...i.data(), id: i.id });
        (t === "leden" && ((TL_RAW = a), (a = tlFilter(a))),
          (S[t] = a),
          t === "config" && TL_RAW && (S.leden = tlFilter(TL_RAW)),
          loaded.add(t),
          (dirty = !0),
          loaded.size === COLS.length && clearTimeout(BOOT_TIMER),
          STARTED && schedule());
      },
      (n) => {
        (loaded.add(t),
          clearTimeout(BOOT_TIMER),
          t !== "facturen" && toast("Gegevens (" + t + ") konden niet geladen worden: " + ((n && n.message) || ""), !0),
          STARTED && schedule());
      },
    );
}
async function startApp(e) {
  if (STARTED || !e) return;
  ((ME = { email: e.user.email, id: e.user.id }), PRE_DB || ((PRE_DB = makeDb()), bootLaad(PRE_DB)));
  const { data: t, error: n } = await SB.from("bestuur").select("rol,naam,rechten").eq("user_id", ME.id).maybeSingle();
  if (n || !t) {
    authCard(
      `<h1>Geen toegang</h1><p style="margin:0">Je bent aangemeld als <b>${esc(ME.email)}</b>, maar dit adres staat niet in de lijst van bestuursleden.</p><button class="btn" data-act="logout">Afmelden</button>`,
    );
    return;
  }
  if (
    ((ROL = t.rol === "bewerker" ? "admin" : t.rol),
    (RECHTEN = t.rechten && typeof t.rechten == "object" && ROL !== "admin" ? t.rechten : null),
    e.user.user_metadata && e.user.user_metadata.tijdelijk && !PW_NIEUW)
  )
    return showSetPassword("eerste");
  ((STARTED = !0),
    document.body.classList.remove("anon"),
    (canWrite = magSchrijven()),
    (canWriteConfirmed = !0),
    applyRO(),
    (ME_NAME = t.naam || ME.email));
  const a = $("#acctName");
  a && ((a.textContent = t.naam || ME.email), (a.title = ME.email));
  const i = $("#who");
  (i && ((i.textContent = ROL === "admin" ? "Administrator" : "Rechten per functie"), i.classList.toggle("ro", ROL === "lezer")),
    (ROL_ECHT = ROL),
    gbMenu(),
    gbSimStart(),
    ($("#main").innerHTML =
      '<div class="loading" id="boot"><b>Gegevens laden…</b><span>Leden, boekhouding en punten worden opgehaald.</span></div>'));
  const s = new URLSearchParams(location.search);
  if (s.get("bank")) {
    const r = s.get("bank") === "ok";
    (setTimeout(
      () =>
        toast(
          r ? "De bankrekening is gekoppeld." : "Koppelen met de bank is niet gelukt" + (s.get("reden") ? ": " + s.get("reden") : "") + ".",
          !r,
        ),
      400,
    ),
      history.replaceState(null, "", location.pathname + "#bank"));
  }
  const l = setTimeout(() => {
    if (loaded.size < COLS.length) {
      const r = $("#boot");
      r &&
        (r.innerHTML =
          "<b>De gegevens zijn nog niet bereikbaar.</b><span>Controleer je internetverbinding. De pagina blijft het proberen.</span>");
    }
  }, 1e4);
  ((BOOT_TIMER = l),
    loaded.size >= COLS.length && clearTimeout(l),
    (db = PRE_DB),
    setTimeout(() => {
      ((BOOT_LAAT = !0), schedule());
    }, 4e3),
    (dirty = !0),
    schedule());
}
async function restoreBackup(e) {
  let t;
  try {
    t = JSON.parse(
      /\.gz$/i.test(e.name) ? await new Response(e.stream().pipeThrough(new DecompressionStream("gzip"))).text() : await e.text(),
    );
  } catch {
    toast("Dit is geen geldig back-upbestand.", !0);
    return;
  }
  const n = COLS.filter((i) => Array.isArray(t[i]) && t[i].length);
  if (!n.length) {
    toast("Er staan geen gegevens in dit bestand.", !0);
    return;
  }
  const a = n.reduce((i, s) => i + t[s].length, 0);
  confirmBox(
    `<b>${a}</b> records terugzetten uit <b>${esc(e.name)}</b>?<br><span class="muted small">${n.map((i) => i + ": " + t[i].length).join(" · ")}</span><br><br>Bestaande records met dezelfde sleutel worden overschreven. Andere records blijven staan.`,
    "Terugzetten",
    async () => {
      IMPORTING = !0;
      let i = 0;
      try {
        for (const s of n)
          (await db.bulkSet(
            s,
            t[s].filter((l) => l && l.id != null),
            (l) => {
              toast("Bezig met terugzetten: " + (i + l) + " / " + a);
            },
          ),
            (i += t[s].length));
        toast("Back-up teruggezet: " + a + " records.");
      } catch (s) {
        handleWriteError(s);
      } finally {
        ((IMPORTING = !1), (dirty = !0), render(!0));
      }
    },
  );
}
let pending = !1,
  rafId = 0,
  PTR = !1,
  DEFER = !1;
document.addEventListener(
  "pointerdown",
  () => {
    PTR = !0;
  },
  !0,
);
const ptrEnd = () => {
  ((PTR = !1),
    DEFER &&
      ((DEFER = !1),
      setTimeout(() => {
        const e = document.activeElement;
        if (e && $("#main").contains(e) && e.dataset && e.dataset.live !== void 0) {
          pending = !0;
          return;
        }
        render();
      }, 0)));
};
(document.addEventListener("pointerup", ptrEnd, !0), document.addEventListener("pointercancel", ptrEnd, !0));
function schedule() {
  if (IMPORTING) {
    pending = !0;
    return;
  }
  rafId ||
    (rafId = requestAnimationFrame(() => {
      if (((rafId = 0), PTR)) {
        DEFER = !0;
        return;
      }
      const e = document.activeElement;
      if (e && $("#main").contains(e) && /INPUT|TEXTAREA|SELECT/.test(e.tagName) && e.dataset.live !== void 0) {
        pending = !0;
        return;
      }
      render();
    }));
}
(document.addEventListener("focusout", () => {
  pending &&
    ((pending = !1),
    setTimeout(() => {
      const e = document.activeElement;
      e && $("#main").contains(e) && e.dataset.live !== void 0 ? (pending = !0) : PTR ? (DEFER = !0) : render();
    }, 0));
}),
  window.addEventListener("hashchange", () => {
    (closeNavMenu(), render(!0));
  }));
function openNavMenu(e) {
  const t = NAV.find((s) => s.id === e.dataset.id),
    n = $("#navmenu");
  if (!t) return;
  if (!n.hidden && n.dataset.for === t.id) {
    closeNavMenu();
    return;
  }
  ((n.innerHTML = t.items
    .map(([s, l]) => '<a role="menuitem" href="#' + s + '" class="' + (s === route() ? "on" : "") + '">' + ic(s) + esc(l) + "</a>")
    .join("")),
    (n.dataset.for = t.id),
    (n.hidden = !1));
  const a = e.getBoundingClientRect();
  ((n.style.left = Math.max(8, Math.min(a.left, window.innerWidth - n.offsetWidth - 8)) + "px"),
    (n.style.top = a.bottom + 6 + "px"),
    e.setAttribute("aria-expanded", "true"));
  const i = n.querySelector("a");
  i && e_kbd && i.focus();
}
let e_kbd = !1;
(document.addEventListener(
  "keydown",
  (e) => {
    ((e_kbd = e.key === "Enter" || e.key === " "), e.key === "Escape" && closeNavMenu());
  },
  !0,
),
  document.addEventListener(
    "pointerdown",
    () => {
      e_kbd = !1;
    },
    !0,
  ));
function closeNavMenu() {
  const e = $("#navmenu");
  !e || e.hidden || ((e.hidden = !0), $$(".navdd").forEach((t) => t.setAttribute("aria-expanded", "false")));
}
const HOVER = !!(window.matchMedia && window.matchMedia("(hover:hover) and (pointer:fine)").matches);
let navTimer = 0;
(document.addEventListener("mouseover", (e) => {
  if (!HOVER) return;
  const t = e.target.closest(".navdd"),
    n = e.target.closest("#navmenu");
  if (((t || n) && clearTimeout(navTimer), t)) {
    const a = $("#navmenu");
    (a.hidden || a.dataset.for !== t.dataset.id) && openNavMenu(t);
  }
}),
  document.addEventListener("mouseout", (e) => {
    !HOVER ||
      !e.target.closest(".navdd,#navmenu") ||
      (e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest(".navdd,#navmenu")) ||
      (clearTimeout(navTimer), (navTimer = setTimeout(closeNavMenu, 200)));
  }),
  window.addEventListener("resize", closeNavMenu),
  window.addEventListener("scroll", closeNavMenu, { passive: !0 }),
  $("#nav").addEventListener("scroll", closeNavMenu, { passive: !0 }));
const KORT = { boekhouding: "Financiën", administratie: "Activiteiten", communicatie: "Admin" };
function navGroups() {
  return [
    { id: "dashboard", label: "Dashboard", items: [["dashboard", "Dashboard"]] },
    ...NAV.map((e) => (Array.isArray(e) ? { id: e[0], label: e[1], items: [e] } : e)),
  ];
}
function renderTabbar(e) {
  const t = $("#tabbar");
  t &&
    (t.innerHTML = navGroups()
      .map((n) => {
        const a = n.items.some((s) => s[0] === ((typeof NAV_ALIAS < "u" && NAV_ALIAS[e]) || e));
        return n.items.length === 1
          ? `<a href="#${n.items[0][0]}" class="${a ? "on" : ""}">${ic(n.id === "dashboard" ? "dashboard" : n.id)}<span>${esc(KORT[n.id] || n.label)}</span></a>`
          : `<button type="button" class="${a ? "on" : ""}" data-act="sheetOpen" data-id="${n.id}" aria-haspopup="true" aria-label="${esc(n.label)}">${ic(n.id)}<span>${esc(KORT[n.id] || n.label)}</span></button>`;
      })
      .join(""));
}
function openSheet(e) {
  const t = navGroups().find((a) => a.id === e);
  if (!t) return;
  const n = route();
  (($("#sheetT").textContent = t.label),
    ($("#sheetL").innerHTML = t.items
      .map(
        ([a, i]) =>
          `<a href="#${a}" class="${a === n || (typeof NAV_ALIAS < "u" && NAV_ALIAS[n] === a) ? "on" : ""}">${ic(a)}<span>${esc(i)}</span><svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></a>`,
      )
      .join("")),
    ($("#sheet").hidden = !1));
}
function closeSheet() {
  const e = $("#sheet");
  e && (e.hidden = !0);
}
function labelTables(e) {
  for (const t of (e || document).querySelectorAll("table.rcards:not([data-lab])")) {
    const n = [...t.querySelectorAll("thead th")].map((i) => i.textContent.replace(/[▲▼]/g, "").trim()),
      a = +(t.dataset.main || 0);
    for (const i of t.querySelectorAll("tbody tr"))
      [...i.children].forEach((s, l) => {
        if (s.colSpan > 1) {
          s.classList.add("c-full");
          return;
        }
        ((s.dataset.label = n[l] || ""), l === a && s.classList.add("c-main"));
      });
    t.dataset.lab = "1";
  }
}
(new MutationObserver(() => {
  labelTables.q ||
    ((labelTables.q = 1),
    queueMicrotask(() => {
      ((labelTables.q = 0), labelTables(document));
    }));
}).observe(document.body, { childList: !0, subtree: !0 }),
  window.addEventListener("hashchange", closeSheet));
function navTitel(e) {
  for (const t of NAV)
    if (t.items) {
      for (const [n, a] of t.items) if (n === e) return a;
    }
  return null;
}
function closeAcct() {
  const e = $("#acctMenu");
  if (e && !e.hidden) {
    e.hidden = !0;
    const t = $("#gear");
    t && t.setAttribute("aria-expanded", "false");
  }
}
(document.addEventListener("keydown", (e) => {
  e.key === "Escape" && closeAcct();
}),
  window.addEventListener("hashchange", closeAcct));
let lastRoute = "",
  BOOT_LAAT = !1;
function route() {
  const e = location.hash.replace("#", "");
  return ROUTES.some((t) => t[0] === e) ? e : "dashboard";
}
let FILE_OPEN = 0,
  FILE_PEND = !1;
document.addEventListener(
  "click",
  (e) => {
    const t = e.target,
      n =
        t &&
        t.closest &&
        (t.closest('input[type="file"]') || (t.closest("label[for]") && document.getElementById(t.closest("label[for]").htmlFor)));
    n && n.type === "file" && (FILE_OPEN = Date.now());
  },
  !0,
);
const fileKlaar = () =>
  setTimeout(() => {
    FILE_OPEN && ((FILE_OPEN = 0), FILE_PEND && ((FILE_PEND = !1), render(!0)));
  }, 1500);
(window.addEventListener("focus", fileKlaar),
  document.addEventListener(
    "change",
    (e) => {
      e.target && e.target.type === "file" && fileKlaar();
    },
    !0,
  ));
const fileBezig = () => FILE_OPEN && Date.now() - FILE_OPEN < 600 * 1e3;
function render(e) {
  if (fileBezig()) {
    FILE_PEND = !0;
    return;
  }
  if (!db || (!BOOT_LAAT && COLS.some((c) => !loaded.has(c) && !NIET_WACHTEN.has(c)))) return;
  const t = jaren(),
    n = Number(cfg().actiefJaar) || 0;
  t.length ? (JAAR = t.includes(n) ? n : t[t.length - 1]) : (JAAR = new Date().getFullYear());
  const a = route(),
    i = a === "ronde" ? "kalenders" : a;
  (canWriteConfirmed && ((canWrite = magSchrijven(a)), applyRO()),
    renderTabbar(i),
    ($("#nav").innerHTML = NAV.map((c) =>
      Array.isArray(c)
        ? '<a href="#' + c[0] + '" class="' + (c[0] === i ? "on" : "") + '">' + ic(c[0]) + esc(c[1]) + "</a>"
        : '<button type="button" class="navdd' +
          (c.items.some((b) => b[0] === ((typeof NAV_ALIAS < "u" && NAV_ALIAS[i]) || i)) ? " on" : "") +
          '" data-act="navdd" data-id="' +
          c.id +
          '" aria-haspopup="true" aria-expanded="false">' +
          ic(c.id) +
          esc(c.label) +
          '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>',
    ).join("")),
    ($("#brandLbl").textContent = cfg().vereniging || ""));
  const s = $("#gear");
  s && s.classList.toggle("on", INST_IDS.includes(a));
  const l = window.scrollY,
    r = [...document.querySelectorAll("#body .tw")].map((c) => c.scrollTop),
    o = VIEWS[a](),
    d = t.length
      ? '<div class="yearpick"><label for="jaarSel">Boekjaar</label><select id="jaarSel" data-change="jaar">' +
        t.map((c) => "<option" + (c === JAAR ? " selected" : "") + ">" + c + "</option>").join("") +
        "</select></div>"
      : "";
  (($("#main").innerHTML =
    '<div class="top">' +
    EMBLEM +
    "<div><h1>" +
    esc(navTitel(a) || o.title) +
    '</h1></div><div class="grow"></div>' +
    (o.actions || "") +
    "</div>" +
    (S.leden.size === 0 && S.jaren.size === 0 ? emptyState() : "") +
    '<div id="body" style="display:flex;flex-direction:column;gap:18px">' +
    o.body() +
    "</div>"),
    VIEWS[a].after && VIEWS[a].after(),
    a !== lastRoute && (window.scrollTo(0, 0), (document.documentElement.scrollTop = 0), (document.body.scrollTop = 0)),
    a === lastRoute &&
      !e &&
      (window.scrollTo(0, l),
      [...document.querySelectorAll("#body .tw")].forEach((c, b) => {
        r[b] && (c.scrollTop = r[b]);
      })),
    (lastRoute = a));
}
function renderBody() {
  if (typeof fileBezig == "function" && fileBezig()) {
    FILE_PEND = !0;
    return;
  }
  const e = route(),
    t = VIEWS[e](),
    n = [...$("#body").querySelectorAll(".tw")].map((a) => a.scrollTop);
  (($("#body").innerHTML = t.body()),
    [...$("#body").querySelectorAll(".tw")].forEach((a, i) => {
      n[i] && (a.scrollTop = n[i]);
    }),
    VIEWS[e].after && VIEWS[e].after());
}
function emptyState() {
  return (
    '<div class="panel"><div class="empty" style="display:flex;flex-direction:column;gap:12px;align-items:center"><b style="font-size:17px;color:var(--ink)">Nog geen gegevens</b><span>Lees je bestaande Excel-bestanden in (VBHA_2025.xlsm, daarna VBHA_2026.xlsm), of start met een leeg boekjaar in Instellingen.</span><button class="btn primary" data-w data-act="importExcel">' +
    ic("upload") +
    "Excel-bestand importeren</button></div></div>"
  );
}
const VIEWS = {},
  CLIP_IC =
    '<span class="clip-ic" title="Factuur gekoppeld" aria-label="Factuur gekoppeld"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.5l-7.8 7.8a5 5 0 0 1-7.1-7.1l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7l-8.5 8.5a1.7 1.7 0 0 1-2.4-2.4l7.8-7.8"/></svg></span>',
  BST_IC =
    '<span class="bst-ic" title="Bestuurslid" aria-label="Bestuurslid"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z"/></svg></span>',
  EMBLEM =
    '<img class="emblem emblem-l" alt="" width="47" height="52" src="data:image/png;base64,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"><img class="emblem emblem-d" alt="" width="47" height="52" src="data:image/png;base64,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">';
function nieuweInschr() {
  return [...S.banket.values(), ...S.kinderfeest.values()].filter((e) => e.nieuw && Number(e.jaar) === JAAR);
}
function inschrMelding() {
  const e = nieuweInschr();
  if (!e.length) return "";
  const t = e.filter((s) => S.banket.has(s.id)).length,
    n = e.filter((s) => S.kinderfeest.has(s.id)).length,
    a = (s) =>
      e
        .filter((l) => S[s].has(l.id))
        .map((l) => l.id)
        .sort()
        .join(","),
    i = (s, l, r) =>
      l
        ? `<a class="nm-i" href="#${s}" data-id="${esc(a(s))}"><b>${r}</b><span>${l} ${l === 1 ? "nieuwe inschrijving" : "nieuwe inschrijvingen"}</span></a>`
        : "";
  return `<div class="nmeld" role="status"><span class="nm-ic">${ic("inschrijving")}</span><div class="nm-body"><b data-t0="${e.length === 1 ? "Er is een nieuwe inschrijving" : e.length + " nieuwe inschrijvingen"} binnengekomen">Meldingen</b>
  <div class="nm-l">${i("banket", t, "Banket")}${i("kinderfeest", n, "Kinderfeest")}</div></div>${canWrite ? `<button type="button" class="nm-x" data-act="inschrGezien" aria-label="Melding sluiten" title="Melding sluiten">${ic("x")}</button>` : ""}</div>`;
}
function nieuweLeden() {
  return [...S.leden.values()].filter((e) => e.nieuw).sort((e, t) => String(t.aangemeld || "").localeCompare(String(e.aangemeld || "")));
}
function nieuwMelding() {
  const e = nieuweLeden();
  if (!e.length) return "";
  const t = (n) => {
    const a = new Date(n);
    return isNaN(a) ? "" : a.toLocaleDateString("nl-BE", { day: "numeric", month: "short" });
  };
  return `<div class="nmeld nl-m" role="status"><span class="nm-ic">${ic("lidplus")}</span><div class="nm-body"><b>${e.length === 1 ? "Nieuw lid" : "Nieuwe leden"}</b>
  <div class="nm-l">${e
    .slice(0, 8)
    .map(
      (n) =>
        `<button type="button" class="nm-i" data-act="toonLid" data-id="${esc(n.id)}"><b>${esc(n.categorie || "Nieuw lid")}</b><span>${esc([n.naam, n.voornaam].filter(Boolean).join(" "))}</span>${n.dubbelVan ? '<span class="pill warn">mogelijk al lid</span>' : ""}</button>`,
    )
    .join(
      "",
    )}${e.length > 8 ? `<span class="nm-more">+${e.length - 8} meer</span>` : ""}</div></div>${canWrite ? `<button type="button" class="nm-x" data-act="nieuwGezien" aria-label="Melding sluiten" title="Melding sluiten">${ic("x")}</button>` : ""}</div>`;
}
VIEWS.dashboard = () => ({
  title: "Dashboard",
  emblem: !0,
  body() {
    const e = ctx(),
      t = e.leden.map((h) => e.rows.get(h.id)),
      n = t.filter((h) => h.lg.ok).length,
      a = t.length - n,
      i = { GOUD: 0, ZILVER: 0, BRONS: 0, GEEN: 0, "niet actief": 0 };
    t.forEach((h) => i[h.statusNu || h.status]++);
    const s = i.GOUD + i.ZILVER + i.BRONS + i.GEEN,
      l = t.filter((h) => h.lid.lidSinds === JAAR).length,
      r = t
        .filter((h) => h.jaren === 25 || (h.lid.categorie === "Erewacht" && +h.lid.erewachtSinds === JAAR))
        .sort((h, k) => (k.jaren === 25) - (h.jaren === 25) || (h.lid.naam || "").localeCompare(k.lid.naam || "", "nl")),
      o = Object.entries(e.perCat)
        .map(([h, k]) => ({ k: h, net: k.in - k.uit, ...k }))
        .sort((h, k) => k.net - h.net),
      d = (h) => {
        const k = String(h.k).match(/\b(19|20)\d{2}\b/g);
        return !!k && !k.includes(String(JAAR));
      },
      c = o.filter((h) => !d(h)),
      b = Math.max(1, ...c.map((h) => Math.abs(h.net)));
    let g = !0;
    try {
      g = localStorage.getItem("vbha_mp_bestuur") !== "0";
    } catch {}
    const u = t
        .filter((h) => h.lg.ok && h.lid.categorie !== "Erewacht" && h.p.totaal > 0 && (g || !h.lid.bestuur))
        .sort((h, k) => k.p.totaal - h.p.totaal)
        .slice(0, 80),
      p = e.boek.slice(-6).reverse(),
      m = (h) => (h >= 0 ? "+" : "−") + eur(Math.abs(h)),
      f = (h, k, j, E) =>
        `<div class="dsec-h"><span class="dsec-ic">${ic(h)}</span><h2>${k}</h2><span class="grow"></span><a class="btn sm ghost" href="#${j}">${E} ›</a></div>`;
    return (
      nieuwMelding() +
      inschrMelding() +
      agendaSectie() +
      `<section class="dsec" aria-label="Leden">${f("leden", "Leden", "leden", "Naar ledenlijst")}
  <div class="tiles two">
    <a class="tile" href="#leden" data-act="toonAlleLeden"><span class="lbl">Leden in orde</span><span class="val">${n}<small style="font-size:16px;color:var(--muted)"> / ${t.length}</small></span></a>
    <a class="tile" href="#leden" data-act="toonNietBetaald"><span class="lbl">Niet betaald</span><span class="val" style="color:${a ? "var(--bad)" : "var(--good)"}">${a}</span></a>
  </div>
  <div class="grid g2 eq">
    <div class="stackcol">
      <div class="panel"><div class="panel-h"><h2>Status leden</h2></div><div class="panel-b">${stDonut(i, s)}</div></div>
      <div class="panel"><div class="panel-h"><h2>Huldigingen</h2></div><div class="panel-b"><div class="list">
        ${r.length ? r.map((h) => `<div class="li"><span class="grow trunc"><b>${esc(naamVol(h.lid))}</b></span>${h.jaren === 25 ? '<span class="pill warn">25 jaar lid</span>' : ""}${h.lid.categorie === "Erewacht" && +h.lid.erewachtSinds === JAAR ? '<span class="pill info">Toetreden erewacht</span>' : ""}</div>`).join("") : '<div class="empty" style="padding:8px 0">Geen jubilarissen dit jaar.</div>'}
      </div></div></div>
    </div>
    <div class="panel mp-panel"><div class="panel-h"><h2>Meeste punten</h2><span class="grow"></span><label class="mp-b small"><input type="checkbox" id="mpBestuur"${g ? " checked" : ""}> Bestuursleden</label></div><div class="panel-b ag-top"><div class="list">
      ${u.length ? u.map((h, k) => `<div class="li${k >= 5 ? " top-x" : ""}"><span class="rank">${k + 1}</span><span class="grow trunc"><b>${esc(naamVol(h.lid))}</b></span>${medal(h.status)}<b style="width:48px;text-align:right">${h.p.totaal}</b></div>`).join("") : '<div class="empty">Nog geen punten ingevoerd.</div>'}
    </div></div></div>
  </div></section>
<section class="dsec" aria-label="Financieel">${f("boekhouding", "Financieel", "boekhouding", "Naar boekhouding")}
  <div class="tiles three">
    <div class="tile hero"><span class="lbl">Totaal saldo</span><span class="val">${eur(r2(e.kas + rekToon(e).v))}</span></div>
    <a class="tile" href="#boekingen" data-act="filterRek" data-v="Rekening"><span class="lbl">Rekening</span><span class="val">${eur(rekToon(e).v)}</span>${rekToon(e).sub}</a>
    <a class="tile" href="#boekingen" data-act="filterRek" data-v="Kas"><span class="lbl">Kas</span><span class="val">${eur(e.kas)}</span></a>
  </div>
  <div class="grid g2 eq">
    <div class="panel"><div class="panel-h"><h2>Saldo</h2><div class="seg sp-per" role="radiogroup" aria-label="Periode">${SALDO_PERS.map(([h, k]) => `<button type="button" class="${saldoPer() === h ? "on" : ""}" data-saldo-per="${h}" aria-pressed="${saldoPer() === h}">${k}</button>`).join("")}</div></div><div class="panel-b">${((window.DASH_NCAT = c.length), saldoChart(e))}</div></div>
    <div class="panel bk-cats"><div class="panel-h"><h2>Resultaat per categorie</h2></div><div class="panel-b">
      ${
        c.length
          ? `<div class="dcats">${c.map((h) => (h.andere ? `<div class="dcat" title="${esc(h.andere.join(", "))}"><span class="trunc muted">Andere jaren (${h.andere.length})</span><span class="dtrack"><span style="width:${Math.max(1.5, (Math.abs(h.net) / b) * 100)}%;background:var(--line-strong)"></span></span><b class="${h.net >= 0 ? "in" : "out"}">${m(h.net)}</b></div>` : `<a class="dcat" href="#boekingen" data-act="filterCat" data-v="${esc(h.k)}"><span class="trunc">${esc(h.k)}</span><span class="dtrack"><span style="width:${Math.max(1.5, (Math.abs(h.net) / b) * 100)}%;background:var(--${h.net >= 0 ? "good" : "bad"})"></span></span><b class="${h.net >= 0 ? "in" : "out"}">${m(h.net)}</b></a>`)).join("")}
      <div class="dcat tot"><span>Resultaat ${JAAR}</span><span></span><b class="${e.tin - e.tuit >= 0 ? "in" : "out"}">${m(e.tin - e.tuit)}</b></div></div>`
          : '<div class="empty">Nog geen transacties in ' + JAAR + ".</div>"
      }
    </div></div>
  </div>
  </section>`
    );
  },
});
let SALDO = null;
function saldoHover(e) {
  const t = e.target.closest && e.target.closest(".dchart-wrap");
  if (!t || !SALDO) return;
  const n = t.querySelector("svg"),
    a = n.querySelector(".hov"),
    i = t.querySelector(".dtip"),
    s = n.getBoundingClientRect(),
    l = SALDO,
    r = ((e.clientX - s.left) / s.width) * l.W;
  if (r < l.P - 4 || r > l.W - l.R + 4) {
    ((a.style.display = "none"), (i.hidden = !0));
    return;
  }
  const o = l.tS + ((r - l.P) / (l.W - l.P - l.R)) * (l.tE - l.tS);
  let d = 0,
    c = l.pts.length - 1;
  for (; c - d > 1; ) {
    const j = (d + c) >> 1;
    l.pts[j][0] < o ? (d = j) : (c = j);
  }
  const b = Math.abs(l.pts[d][0] - o) < Math.abs(l.pts[c][0] - o) ? l.pts[d] : l.pts[c],
    g = l.P + ((b[0] - l.tS) / (l.tE - l.tS)) * (l.W - l.P - l.R),
    u = l.T + ((l.hi - b[2]) / (l.hi - l.lo2)) * (l.H - l.T - l.B);
  ((a.style.display = ""), a.querySelector("line").setAttribute("x1", g), a.querySelector("line").setAttribute("x2", g));
  const p = a.querySelector("circle");
  (p.setAttribute("cx", g),
    p.setAttribute("cy", u),
    (i.innerHTML = `<span>${new Date(b[0]).toLocaleDateString("nl-BE", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })}</span><b>${eur(b[2])}</b>`),
    (i.hidden = !1));
  const m = (g / l.W) * s.width,
    f = (u / l.H) * s.height,
    h = i.offsetWidth;
  let k = m - h / 2;
  ((k = Math.max(0, Math.min(s.width - h, k))), (i.style.left = k + "px"), (i.style.top = Math.max(0, f - i.offsetHeight - 12) + "px"));
}
(document.addEventListener("pointermove", (e) => {
  e.target.closest && e.target.closest(".dchart-wrap") && saldoHover(e);
}),
  document.addEventListener("pointerdown", (e) => {
    e.target.closest && e.target.closest(".dchart-wrap") && saldoHover(e);
  }),
  document.addEventListener("pointerout", (e) => {
    const t = e.target.closest && e.target.closest(".dchart-wrap");
    if (t && !t.contains(e.relatedTarget)) {
      const n = t.querySelector(".hov");
      n && (n.style.display = "none");
      const a = t.querySelector(".dtip");
      a && (a.hidden = !0);
    }
  }));
const SALDO_PERS = [
  ["1M", "1M"],
  ["3M", "3M"],
  ["6M", "6M"],
  ["1J", "1J"],
  ["2J", "2J"],
  ["YTD", "YTD"],
  ["ALL", "ALL"],
];
function saldoPer() {
  try {
    const e = localStorage.getItem("vbhaSaldoPer");
    return SALDO_PERS.some((t) => t[0] === e) ? e : "1J";
  } catch {
    return "1J";
  }
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-saldo-per]");
  if (t) {
    try {
      localStorage.setItem("vbhaSaldoPer", t.dataset.saldoPer);
    } catch {}
    renderBody();
  }
});
function saldoReeks() {
  const e = jaren();
  if (!e.length) return null;
  const t = todayISO(),
    n = +t.slice(0, 4),
    a = JAAR >= n ? t : JAAR + "-12-31",
    i = 864e5,
    s = Date.parse(a + "T00:00:00Z"),
    l = saldoPer(),
    r =
      l === "YTD"
        ? Math.min(s - 7 * i, Date.parse(a.slice(0, 4) + "-01-01T00:00:00Z"))
        : l === "ALL"
          ? Math.min(s - 7 * i, Date.parse(Math.min(...e.map(Number)) + "-01-01T00:00:00Z"))
          : s - ({ "1M": 30, "3M": 91, "6M": 182, "2J": 730 }[l] || 365) * i,
    o = {},
    d = new Set();
  for (let p = r; p <= s; p += i) d.add(+new Date(p).toISOString().slice(0, 4));
  for (const p of d) {
    if (!S.jaren.has(String(p))) continue;
    const m = jaarCfg(p),
      f = [...S.boekingen.values()]
        .filter((h) => h.jaar === p && h.datum)
        .map((h) => [h.datum, (h.richting === "uit" ? -1 : 1) * (+h.bedrag || 0)])
        .sort((h, k) => (h[0] < k[0] ? -1 : h[0] > k[0] ? 1 : 0));
    o[p] = { begin: (+m.beginKas || 0) + (+m.beginRekening || 0), ev: f };
  }
  const c = Object.keys(o)
    .map(Number)
    .sort((p, m) => p - m);
  if (!c.length) return null;
  const b = [],
    g = {},
    u = {};
  for (let p = r; p <= s; p += i) {
    const m = new Date(p).toISOString().slice(0, 10),
      f = +m.slice(0, 4);
    let h;
    if (o[f]) {
      const k = o[f];
      for (u[f] == null && ((u[f] = k.begin), (g[f] = 0)); g[f] < k.ev.length && k.ev[g[f]][0] <= m; ) ((u[f] += k.ev[g[f]][1]), g[f]++);
      h = u[f];
    } else {
      const k = c.find((j) => j > f);
      h = k != null ? o[k].begin : null;
    }
    b.push([p, m, h == null ? null : r2(h)]);
  }
  return { pts: b.filter((p) => p[2] != null), tS: r, tE: s };
}
function saldoChart(e) {
  const t = saldoReeks();
  if (!t || t.pts.length < 2) return '<div class="empty">Nog geen transacties.</div>';
  const { pts: n, tS: a, tE: i } = t,
    s = window.innerWidth < 640,
    l = s ? 360 : 640,
    r = s ? 230 : Math.max(300, Math.min(600, 130 + (window.DASH_NCAT || 5) * 34)),
    o = s ? 38 : 54,
    d = s ? 8 : 14,
    c = 22,
    b = 26,
    g = n.map((B) => B[2]),
    u = Math.max(1, ...g),
    p = Math.min(0, ...g),
    m = [500, 1e3, 2e3, 2500, 5e3, 1e4, 2e4, 25e3, 5e4].find((B) => (u - p) / B <= 5) || 1e5,
    f = Math.ceil(u / m) * m,
    h = Math.floor(p / m) * m,
    k = (B) => o + ((B - a) / (i - a)) * (l - o - d),
    j = (B) => c + ((f - B) / (f - h)) * (r - c - b);
  let E = "";
  n.forEach((B, C) => {
    E += (C ? "L" : "M") + k(B[0]).toFixed(1) + " " + j(B[2]).toFixed(1);
  });
  const y = n[0],
    x = n[n.length - 1],
    T = k(x[0]),
    A = j(x[2]),
    z = E + "L" + T.toFixed(1) + " " + j(h) + "L" + k(y[0]).toFixed(1) + " " + j(h) + "Z",
    v = [];
  for (let B = h; B <= f + 1; B += m) v.push(B);
  const w = (B) => (B === 0 ? "0" : (B / 1e3).toLocaleString("nl-BE") + "k"),
    M = [];
  {
    const B = new Date(a);
    let C = B.getUTCFullYear(),
      O = B.getUTCMonth();
    if (i - a < 75 * 864e5)
      for (let N = a; N <= i; N += (i - a < 35 * 864e5 ? 7 : 14) * 864e5) {
        const R = new Date(N);
        M.push([R.getUTCDate() + " " + MAANDEN[R.getUTCMonth()], k(N), N, 1]);
      }
    else if (i - a > 420 * 864e5) {
      const N = i - a > 9504e7;
      for (let R = 0; R < 400; R++) {
        const K = Date.UTC(C, O, 1);
        if (K > i) break;
        (K >= a && (N ? O === 0 : O % 3 === 0) && M.push([N ? String(C) : MAANDEN[O] + " " + String(C).slice(2), k(K), K, 1]),
          O++,
          O > 11 && ((O = 0), C++));
      }
    } else
      for (let N = 0; N < 14; N++) {
        const R = Date.UTC(C, O, 1),
          K = Date.UTC(C, O + 1, 1);
        if (R > i) break;
        const P = Math.max(R, a),
          V = Math.min(K, i),
          H = (P + V) / 2;
        (V - P > 12 * 864e5 && M.push([MAANDEN[O], k(H), R]), O++, O > 11 && ((O = 0), C++));
      }
  }
  const D = M.filter((B) => !B[3] && new Date(B[2]).getUTCMonth() === 0).map((B) => [k(B[2]), new Date(B[2]).getUTCFullYear()]),
    I = T < l - 150;
  return (
    (SALDO = { pts: n, tS: a, tE: i, P: o, R: d, W: l, H: r, T: c, B: b, hi: f, lo2: h }),
    `<div class="dchart-wrap"><svg viewBox="0 0 ${l} ${r}" class="dchart" role="img" aria-label="Verloop van het totale saldo, dag per dag">
    ${v.map((B) => `<line x1="${o}" x2="${l - d}" y1="${j(B)}" y2="${j(B)}" stroke="var(--line)"/><text x="${o - 10}" y="${j(B) + 4}" text-anchor="end" font-size="12" fill="var(--muted)">${w(B)}</text>`).join("")}
    ${D.map(([B, C]) => `<line x1="${B}" x2="${B}" y1="${c - 6}" y2="${j(h)}" stroke="var(--line-strong)" stroke-dasharray="2 3"/><text x="${B + 4}" y="${c - 8}" font-size="11" fill="var(--muted)">${C}</text>`).join("")}
    ${M.filter((B, C) => !s || C % 2 === 0)
      .map(([B, C]) => `<text x="${C}" y="${r - 8}" text-anchor="middle" font-size="12" fill="var(--muted)">${B}</text>`)
      .join("")}
    <path d="${z}" fill="var(--accent)" fill-opacity=".09"/><path d="${E}" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="${T}" cy="${A}" r="5" fill="var(--surface)" stroke="var(--accent)" stroke-width="2.5"/>
    <text x="${I && !s ? T + 10 : T - 10}" y="${A - 10}" text-anchor="${I && !s ? "start" : "end"}" font-size="13" font-weight="600" fill="var(--ink)">${eur(x[2])}</text>
    <g class="hov" style="display:none"><line x1="0" x2="0" y1="${c - 6}" y2="${j(h)}" stroke="var(--ink)" stroke-opacity=".35"/><circle r="4.5" fill="var(--accent)" stroke="var(--surface)" stroke-width="2"/></g>
    <rect x="${o}" y="0" width="${l - o - d}" height="${r}" fill="transparent" class="hov-hit"/>
  </svg><div class="dtip" hidden></div></div>`
  );
}
function medal(e) {
  return e === "GEEN"
    ? '<span class="medal geen"><i></i>' +
        (typeof r27Aan == "function" && r27Aan() && (jaarCfg(JAAR).nieuw || jaarCfg(JAAR - 1).nieuw) ? "BASIS" : "GEEN STATUS") +
        "</span>"
    : e === "niet actief"
      ? '<span class="medal na"><i></i>NIET ACTIEF</span>'
      : '<span class="medal ' + e + '"><i></i>' + e + "</span>";
}
((VIEWS.leden = () => ({
  title: "Leden",
  sub: "Ledenadministratie en lidgeld " + JAAR,
  actions:
    '<a class="btn btn--secondary" href="/inschrijven" target="_blank" rel="noopener" title="Openbare inschrijfpagina voor nieuwe leden (opent in een nieuw tabblad)">' +
    ic("extern") +
    'Inschrijfpagina</a><button class="btn btn--primary" data-w data-act="nieuwLid">' +
    ic("plus") +
    'Nieuw lid</button><button class="btn btn--secondary" data-act="ledenInst" title="Instellingen ledenlijst">' +
    ic("instellingen") +
    "Instellingen</button>",
  body() {
    const e = ctx(),
      t = cfg();
    return `<div class="data-panel"><div class="toolbar filter-toolbar" role="search" aria-label="Leden zoeken en filteren">
    <label class="search-field"><span class="sr-only">Zoek op naam, adres, e-mail of telefoon</span>${ic("search")}<input id="ledenQ" type="search" data-live data-input="ledenQ" placeholder="Zoek op naam, adres, e-mail of telefoon" value="${esc(UI.ledenQ)}" autocomplete="off"></label>
    <label class="select-filter"><span class="sr-only">Categorie</span><select class="sel" id="ledenCat" data-change="ledenCat"><option value="">Alle categorieën</option>${t.ledenCategorieen.map((n) => `<option${UI.ledenCat === n ? " selected" : ""}>${esc(n)}</option>`).join("")}</select></label>
    ${stFiltSel()}
    <div class="seg segmented-filter" role="group" aria-label="Lidgeld">${[
      ["alle", "Alle"],
      ["ok", "Betaald"],
      ["nok", "Niet betaald"],
    ]
      .map(
        ([n, a]) =>
          `<button type="button" data-act="ledenF" data-v="${n}" class="${UI.ledenF === n ? "on" : ""}" aria-pressed="${UI.ledenF === n}">${a}</button>`,
      )
      .join("")}</div>
    ${stJaarSeg()}
    <label class="select-filter only-sm"><span class="sr-only">Sorteren</span><select class="sel" data-change="ledenSortSel">${selOpts(
      [
        ["lidnr", "Sorteren: lidnummer"],
        ["naam", "Sorteren: achternaam"],
        ["voornaam", "Sorteren: voornaam"],
        ["status", "Sorteren: status"],
        ["lidgeld", "Sorteren: lidgeld"],
        ["categorie", "Sorteren: categorie"],
        ["lidSinds", "Sorteren: lid sinds"],
        ["email", "Sorteren: e-mail"],
      ],
      ledenSort().k,
    )}</select></label></div>
    <div id="ledenList">${ledenTable()}</div></div>`;
  },
})),
  (VIEWS.leden.after = null));
function ledenSort() {
  const e = UI.ledenSort;
  return e && e.k ? e : { k: "naam", d: 1 };
}
function ledenTable() {
  const e = ctx(),
    t = norm(UI.ledenQ);
  let n = (t ? [...e.leden, ...e.oud] : e.leden).map((u) => e.rows.get(u.id));
  if (
    (UI.ledenCat && (n = n.filter((u) => u.lid.categorie === UI.ledenCat)),
    UI.ledenStF && (n = n.filter((u) => u.huidig && stL(u) === UI.ledenStF)),
    UI.ledenF === "ok" && (n = n.filter((u) => u.lg.ok)),
    UI.ledenF === "nok" && (n = n.filter((u) => !u.lg.ok && u.huidig)),
    t)
  ) {
    const u = t.replace(/-/g, " ");
    n = n.filter((p) => {
      const m = norm(
        [
          p.lid.naam,
          p.lid.voornaam,
          p.lid.adres,
          p.lid.email,
          p.lid.telefoon,
          p.lid.info,
          p.lid.categorie,
          p.huidig ? (typeof stL == "function" ? stL(p) : "") : "oud lid oudlid geen lid",
        ].join(" "),
      );
      return m.includes(t) || m.replace(/-/g, " ").includes(u);
    });
  }
  const a = ledenSort(),
    i = a.k === "voornaam",
    s = { GOUD: 3, ZILVER: 2, BRONS: 1, GEEN: 0.5 },
    l = {
      naam: (u) => [u.lid.naam, u.lid.voornaam],
      voornaam: (u) => [u.lid.voornaam, u.lid.naam],
      status: (u) => [u.huidig ? s[stL(u)] || 0 : -1],
      lidgeld: (u) => [u.huidig ? (u.lg.ok ? 1 : 0) : -1],
      categorie: (u) => [u.lid.categorie || ""],
      lidSinds: (u) => [+u.lid.lidSinds || 9999],
      lidnr: (u) => [u.lid.lidnr != null ? +u.lid.lidnr : 99999],
      email: (u) => [
        String(u.lid.email || "").trim() ? 0 : 1,
        String(u.lid.email || "")
          .trim()
          .toLowerCase(),
      ],
    }[a.k],
    r = (u, p) => {
      const m = l(u),
        f = l(p);
      for (let h = 0; h < m.length; h++) {
        const k = typeof m[h] == "number" ? m[h] - f[h] : String(m[h] || "").localeCompare(String(f[h] || ""), "nl");
        if (k) return k * a.d;
      }
      return (u.lid.naam || "").localeCompare(p.lid.naam || "", "nl") || (u.lid.voornaam || "").localeCompare(p.lid.voornaam || "", "nl");
    };
  n.sort(r);
  const o = (u, p, m = "") => {
      const f = a.k === u || (u === "naam" && i);
      return `<th scope="col"${m ? ` class="${m}"` : ""} aria-sort="${f ? (a.d > 0 ? "ascending" : "descending") : "none"}"><button type="button" class="thsort${f ? " on" : ""}" data-act="ledenSort" data-v="${u}" title="${u === "naam" ? (a.k === "naam" ? "Klik om te sorteren op voornaam" : "Sorteren op achternaam") : "Sorteren op " + p.toLowerCase()}">${u === "naam" && i ? "Voornaam" : p} <span>${f ? (a.d > 0 ? "▲" : "▼") : ""}</span></button></th>`;
    },
    d = !!(t || UI.ledenCat || UI.ledenStF || (UI.ledenF && UI.ledenF !== "alle"));
  if (!n.length)
    return `<div class="empty-state" role="status"><b>Geen leden gevonden${t ? " voor “" + esc(UI.ledenQ) + "”" : ""}</b><span>Pas je zoekterm of filters aan.</span>${d ? '<button type="button" class="btn btn--secondary" data-act="ledenReset">Filters wissen</button>' : ""}</div>`;
  const c = d
      ? `<div class="filter-summary" role="status"><span>${n.length} ${n.length === 1 ? "lid" : "leden"} gevonden</span><button type="button" class="btn btn--tertiary" data-act="ledenReset">Filters wissen</button></div>`
      : "",
    b = (u) =>
      u.lg.ok
        ? `<span class="badge badge--success" title="${esc(u.lg.bron)}">Betaald</span>`
        : '<span class="badge badge--danger">Niet betaald</span>',
    g = `<div class="mlist" role="list">${n
      .map((u) => {
        const p = i ? `<b>${esc(u.lid.voornaam)}</b> ${esc(u.lid.naam)}` : `<b>${esc(u.lid.naam)}</b> ${esc(u.lid.voornaam)}`,
          m = [
            u.huidig && stL(u) !== "niet actief"
              ? `<span class="ml-st ${stL(u)}"><i></i>${esc(stL(u).charAt(0) + stL(u).slice(1).toLowerCase())}</span>`
              : "",
            esc(u.lid.categorie || ""),
          ]
            .filter(Boolean)
            .join('<span class="ml-dot">·</span>');
        return `<button type="button" class="ml-row" role="listitem" data-act="toonLid" data-id="${esc(u.lid.id)}"><span class="ml-av ${u.huidig ? (u.lg.ok ? "ok" : "nok") : "oud"}" aria-hidden="true">${esc(((i ? u.lid.voornaam : u.lid.naam) || "?").charAt(0).toUpperCase())}</span>
      <span class="ml-m"><span class="ml-n">${p}${u.lid.bestuur ? BST_IC : ""}${u.lid.nieuw ? ' <span class="nw-tag">Nieuw</span>' : ""}</span><span class="ml-s">${m}</span></span>
      <span class="ml-r">${u.huidig ? (u.lg.ok ? '<span class="badge badge--success">Betaald</span>' : '<span class="badge badge--danger">Open</span>') : '<span class="badge badge--neutral">Oud lid</span>'}</span><span class="ml-chev" aria-hidden="true">›</span></button>`;
      })
      .join("")}</div>`;
  return (
    c +
    g +
    `<div class="tw dsk-only"><table class="data-table leden-table"><thead><tr>${o("naam", "Naam")}${o("status", "Status " + (UI.ledenStJ === "volgend" ? JAAR + 1 : JAAR))}${o("lidgeld", "Lidgeld " + JAAR)}${o("categorie", "Categorie")}${o("lidSinds", "Lid sinds", "num dt-col-md")}${o("email", "E-mail")}<th scope="col" class="dt-col-lg">Telefoon</th></tr></thead><tbody>
  ${n
    .map(
      (
        u,
      ) => `<tr class="click" data-act="toonLid" data-id="${esc(u.lid.id)}"><td class="nm"><span class="dt-id">${i ? `${esc(u.lid.voornaam)} ${esc(u.lid.naam)}` : `${esc(u.lid.naam)} ${esc(u.lid.voornaam)}`}</span>${u.lid.bestuur ? BST_IC : ""}${u.huidig ? "" : ' <span class="badge badge--neutral">Oud lid</span>'}${u.lid.nieuw ? ' <span class="nw-tag">Nieuw</span>' : ""}</td>
    <td>${u.huidig && stL(u) !== "niet actief" ? dsStatusBadge(stL(u)) : ""}</td><td>${u.huidig ? b(u) : ""}</td><td class="dt-muted">${esc(u.lid.categorie)}</td><td class="num dt-col-md">${esc(u.lid.lidSinds || "")}</td>
    <td class="dt-trunc dt-muted"${u.lid.email ? ` title="${esc(u.lid.email)}"` : ""}>${esc(u.lid.email)}</td><td class="nowrap dt-muted dt-col-lg">${esc(u.lid.telefoon)}</td></tr>`,
    )
    .join("")}
  </tbody></table></div>`
  );
}
function lgPill(e) {
  return e.lg.ok ? '<span class="pill ok" title="' + esc(e.lg.bron) + '">✓ Betaald</span>' : '<span class="pill nok">Niet betaald</span>';
}
const BOEK_TABS = [
    ["boekhouding", "Overzicht"],
    ["boekingen", "Transacties"],
    ["verwerken", "Te verwerken"],
    ["historiek", "Historiek"],
  ],
  INST_TABS = [
    ["instellingen", "Algemeen"],
    ["herinneringen", "Herinneringen"],
    ["regels", "Automatische regels"],
    ["bank", "Bankimport"],
    ["logboek", "Logboek"],
  ],
  INST_IDS = INST_TABS.map((e) => e[0]);
function instTabs(e) {
  return `<nav class="tabs" aria-label="Onderdelen instellingen">${INST_TABS.map(([t, n]) => `<a href="#${t}" class="${t === e ? "on" : ""}">${esc(n)}</a>`).join("")}</nav>`;
}
const MAANDEN = ["jan", "feb", "mrt", "apr", "mei", "jun", "jul", "aug", "sep", "okt", "nov", "dec"],
  MAANDEN_VOL = [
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
  PAGE = 50,
  SEL = new Set(),
  VELD = { mededeling: "Mededeling", partij: "Tegenpartij", iban: "Rekening tegenpartij", alles: "Mededeling of tegenpartij" },
  OPS = { bevat: "bevat", begint: "begint met", gelijk: "is gelijk aan", leeg: "is leeg" },
  RICHTING = { beide: "In en uit", in: "Alleen ontvangsten", uit: "Alleen uitgaven" },
  signed = (e) => (e.richting === "uit" ? -e.bedrag : e.bedrag),
  kfmt = (e) => (Math.abs(e) >= 1e3 ? (Math.round(e / 100) / 10).toString().replace(".", ",") + "k" : String(Math.round(e)));
function teVerwerken(e) {
  return e.boek.filter((t) => !t.categorie || t.status === "controle");
}
function boekTabs(e) {
  return "";
}
function catList(e) {
  return [...new Set([...cfg().boekCategorieen, ...(e ? e.boek.map((t) => t.categorie).filter(Boolean) : [])])];
}
function bedragCel(e) {
  return `<span class="amt ${e.richting === "uit" ? "out" : "in"}">${e.richting === "uit" ? "−" : "+"}${eur(e.bedrag)}</span>`;
}
function catCell(e) {
  return e.categorie
    ? `<span class="cat">${esc(e.categorie)}</span>${wjPill(e)}${e.status === "controle" ? ' <span class="pill warn" title="Automatisch voorgesteld, nog niet bevestigd">controleren</span>' : ""}`
    : '<span class="pill warn">Te verwerken</span>';
}
function bronLabel(e) {
  return e.bron === "api" ? "Bankkoppeling" : e.bron === "bank" ? "Bankbestand" : e.bron === "excel" ? "Excel-import" : "Manueel";
}
const boekActions = () =>
    '<button class="btn primary" data-w data-act="nieuweBoeking" title="Een transactie met de hand toevoegen, bv. een kasverrichting">' +
    ic("plus") +
    "Manuele transactie</button>",
  byVolg = (e, t) => (e.volgorde || 0) - (t.volgorde || 0) || String(e.id).localeCompare(String(t.id));
function actieveRegels() {
  return [...S.regels.values()].filter((e) => e.actief !== !1).sort(byVolg);
}
function matchRegel(e, t) {
  const n = String(e.waarde || "");
  if ((!n.trim() && e.op !== "leeg") || (e.richting && e.richting !== "beide" && e.richting !== (t.richting === "uit" ? "uit" : "in")))
    return !1;
  if (e.op === "leeg")
    return (
      e.veld === "partij" ? [t.partij] : e.veld === "iban" ? [t.iban] : e.veld === "alles" ? [t.mededeling, t.partij] : [t.mededeling]
    ).every((r) => !norm(r));
  const a = e.veld === "iban",
    i = a ? norm(n).replace(/\s/g, "") : norm(n);
  return (e.veld === "partij" ? [t.partij] : a ? [t.iban] : e.veld === "alles" ? [t.mededeling, t.partij] : [t.mededeling]).some((l) => {
    let r = norm(l);
    return (a && (r = r.replace(/\s/g, "")), r ? (e.op === "begint" ? r.startsWith(i) : e.op === "gelijk" ? r === i : r.includes(i)) : !1);
  });
}
let PIDX = null,
  PIDXKEY = null;
function partijIndex() {
  const e = S.boekingen;
  if (PIDX && PIDXKEY === e) return PIDX;
  const t = new Map();
  for (const n of S.boekingen.values()) {
    if (!n.categorie || n.status === "controle") continue;
    const a = norm(n.partij);
    if (a.length < 4) continue;
    t.has(a) || t.set(a, new Map());
    const i = t.get(a);
    i.set(n.categorie, (i.get(n.categorie) || 0) + 1);
  }
  return ((PIDX = t), (PIDXKEY = e), t);
}
function suggest(e) {
  for (const n of actieveRegels())
    if (matchRegel(n, e))
      return { categorie: n.categorie, regel: n.id, naam: "Regel: " + (n.naam || OPS[n.op] + " “" + n.waarde + "”"), zeker: !0 };
  const t = partijIndex().get(norm(e.partij));
  if (t && t.size === 1) {
    const [n, a] = [...t.entries()][0];
    if (a >= 2) return { categorie: n, naam: "Zelfde tegenpartij als " + a + " eerdere transacties", zeker: !1 };
  }
  return null;
}
function findLid(e) {
  const t = norm((e.mededeling || "") + " " + (e.partij || "")),
    n = ctx().leden.filter((a) => {
      const i = norm(a.naam),
        s = norm(a.voornaam);
      return i && s && t.includes(i) && t.includes(s);
    });
  return n.length === 1 ? n[0].id : null;
}
function regelText(e) {
  return e.op === "leeg"
    ? `${esc(VELD[e.veld] || "Mededeling")} <b>is leeg</b>`
    : `${esc(VELD[e.veld] || "Mededeling")} ${esc(OPS[e.op] || "bevat")} <b>“${esc(e.waarde)}”</b>`;
}
VIEWS.boekhouding = () => ({
  title: "Boekhouding",
  sub: "Overzicht boekjaar " + JAAR,
  actions:
    boekActions() +
    '<button class="btn iconbtn" data-act="finInst" aria-label="Financiële instellingen" title="Financiële instellingen">' +
    ic("instellingen") +
    "</button>",
  body() {
    const e = ctx(),
      t = teVerwerken(e).length,
      n = e.tin - e.tuit,
      a = Object.entries(e.perCat)
        .map(([l, r]) => ({ k: l, ...r, net: r.in - r.uit }))
        .sort((l, r) => r.in + r.uit - (l.in + l.uit)),
      i = Math.max(1, ...a.map((l) => Math.max(l.in, l.uit))),
      s = e.boek.slice(-60).reverse();
    return (
      boekTabs("boekhouding") +
      `<div class="tiles six">
    <div class="tile hero"><span class="lbl">Totaal saldo</span><span class="val">${eur(r2(e.kas + rekToon(e).v))}</span></div>
    <div class="tile"><span class="lbl">Rekening</span><span class="val">${eur(rekToon(e).v)}</span>${rekToon(e).sub}</div>
    <div class="tile"><span class="lbl">Kas</span><span class="val">${eur(e.kas)}</span></div>
    <div class="tile"><span class="lbl">Inkomsten</span><span class="val in">${eur(e.tin)}</span></div>
    <div class="tile"><span class="lbl">Uitgaven</span><span class="val out">${eur(e.tuit)}</span></div>
    <div class="tile"><span class="lbl">Resultaat</span><span class="val ${n >= 0 ? "in" : "out"}">${n >= 0 ? "+" : "−"}${eur(Math.abs(n))}</span></div>
  </div>
  <div class="panel"><div class="panel-h"><h2>Inkomsten en uitgaven per maand</h2><span class="grow"></span><span class="legend"><i style="background:var(--good)"></i>In <i style="background:var(--bad)"></i>Uit</span></div><div class="panel-b">${maandChart(e)}</div></div>
  <div class="grid g2" style="align-items:start">
    <div class="panel bk-cats"><div class="panel-h"><h2>Resultaat per categorie</h2></div><div class="mlist" role="list">${a.map((l) => `<button type="button" class="ml-row" role="listitem" data-act="filterCat" data-v="${esc(l.k)}"><span class="ml-m"><span class="ml-n"><b>${esc(l.k)}</b></span><span class="ml-s">${l.in ? `<span class="in">in ${eur(l.in)}</span>` : ""}${l.in && l.uit ? '<span class="ml-dot">·</span>' : ""}${l.uit ? `<span class="out">uit ${eur(l.uit)}</span>` : ""}</span><span class="ml-bar"><span style="width:${(l.in / i) * 100}%;background:var(--good)"></span><span style="width:${(l.uit / i) * 100}%;background:var(--bad)"></span></span></span><span class="ml-r ml-amt ${l.net >= 0 ? "in" : "out"}">${l.net >= 0 ? "+" : "−"}${eur(Math.abs(l.net))}</span><span class="ml-chev" aria-hidden="true">›</span></button>`).join("") || '<div class="empty">Nog geen transacties in ' + JAAR + ".</div>"}
      <div class="ml-row ml-tot"><span class="ml-m"><span class="ml-n"><b>Totaal</b></span><span class="ml-s"><span class="in">in ${eur(e.tin)}</span><span class="ml-dot">·</span><span class="out">uit ${eur(e.tuit)}</span></span></span><span class="ml-r ml-amt ${n >= 0 ? "in" : "out"}">${n >= 0 ? "+" : "−"}${eur(Math.abs(n))}</span></div></div>
      <div class="tw dsk-only"><table class="rcards"><thead><tr><th>Categorie</th><th class="num">In</th><th class="num">Uit</th><th class="num">Netto</th><th style="width:24%"></th></tr></thead><tbody>
      ${
        a
          .map(
            (
              l,
            ) => `<tr class="click" data-act="filterCat" data-v="${esc(l.k)}" title="Toon de transacties van ${esc(l.k)}"><td><span class="cat">${esc(l.k)}</span></td><td class="num in">${l.in ? eur(l.in) : ""}</td><td class="num out">${l.uit ? eur(l.uit) : ""}</td><td class="num"><b class="${l.net >= 0 ? "in" : "out"}">${l.net >= 0 ? "+" : "−"}${eur(Math.abs(l.net))}</b></td>
        <td><div class="track2"><span style="width:${(l.in / i) * 100}%;background:var(--good)"></span><span style="width:${(l.uit / i) * 100}%;background:var(--bad)"></span></div></td></tr>`,
          )
          .join("") || '<tr><td colspan="5" class="empty">Nog geen transacties in ' + JAAR + ".</td></tr>"
      }
      </tbody><tfoot><tr><td>Totaal</td><td class="num in">${eur(e.tin)}</td><td class="num out">${eur(e.tuit)}</td><td class="num ${n >= 0 ? "in" : "out"}">${n >= 0 ? "+" : "−"}${eur(Math.abs(n))}</td><td></td></tr></tfoot></table></div></div>
    <div class="panel bk-recent"><div class="panel-h"><h2>Laatste transacties</h2><span class="grow"></span><a class="btn sm" href="#boekingen">Alle transacties</a></div><div class="list" style="padding:4px 20px">
      ${s.map((l) => `<div class="li click" data-act="toonBoeking" data-id="${esc(l.id)}"><span class="muted nowrap" style="width:84px">${fmtDate(l.datum)}</span><span class="grow trunc">${esc(l.partij || l.mededeling)}<br><span class="muted small">${l.categorie ? esc(l.categorie) : "Te verwerken"}</span></span>${bedragCel(l)}</div>`).join("") || '<div class="empty">Nog geen transacties.</div>'}
    </div></div>
  </div>${wjPaneel()}`
    );
  },
});
function maandChart(e) {
  const t = Array.from({ length: 12 }, () => ({ in: 0, uit: 0 }));
  for (const p of e.boek) {
    const m = +String(p.datum || "").slice(5, 7) - 1;
    m >= 0 && m < 12 && (t[m][p.richting === "uit" ? "uit" : "in"] += p.bedrag);
  }
  const n = window.innerWidth < 640,
    a = n ? 400 : 900,
    i = n ? 220 : 240,
    s = n ? 34 : 46,
    l = 26,
    r = Math.max(1, ...t.map((p) => Math.max(p.in, p.uit))),
    o = [100, 200, 250, 500, 1e3, 2e3, 2500, 5e3, 1e4, 2e4, 5e4].find((p) => r / p <= 4) || 1e5,
    d = Math.ceil(r / o) * o,
    c = (a - s - 8) / 12,
    b = Math.min(24, c * 0.32),
    g = (p) => 10 + ((d - p) / d) * (i - l - 10),
    u = [];
  for (let p = 0; p <= d; p += o) u.push(p);
  return `<div class="tw"><svg viewBox="0 0 ${a} ${i}" style="width:100%;height:auto;display:block" role="img" aria-label="Inkomsten en uitgaven per maand">
  ${u.map((p) => `<line x1="${s}" x2="${a - 6}" y1="${g(p)}" y2="${g(p)}" stroke="var(--line)"/><text x="${s - 8}" y="${g(p) + 4}" text-anchor="end" font-size="11" fill="var(--muted)">${kfmt(p)}</text>`).join("")}
  ${t
    .map((p, m) => {
      const f = s + m * c + (c - 2 * b - 3) / 2;
      return `<g class="mbar" data-act="filterMaand" data-v="${String(m + 1).padStart(2, "0")}" style="cursor:pointer"><title>${MAANDEN_VOL[m]}: in ${eur(p.in)}, uit ${eur(p.uit)}</title><rect x="${s + m * c}" y="6" width="${c}" height="${i - l - 6}" fill="transparent"/>
    <rect x="${f}" y="${g(p.in)}" width="${b}" height="${Math.max(0, g(0) - g(p.in))}" fill="var(--good)" rx="2"/><rect x="${f + b + 3}" y="${g(p.uit)}" width="${b}" height="${Math.max(0, g(0) - g(p.uit))}" fill="var(--bad)" rx="2"/>
    <text x="${s + m * c + c / 2}" y="${i - 7}" text-anchor="middle" font-size="${n ? 10 : 11.5}" fill="var(--muted)">${n ? MAANDEN[m].slice(0, 1).toUpperCase() : MAANDEN[m]}</text></g>`;
    })
    .join("")}
  </svg></div>`;
}
VIEWS.boekingen = () => ({
  title: "Transacties",
  sub: "Journaal boekjaar " + JAAR,
  actions: '<button class="btn" data-act="exportBoek">' + ic("download") + "Exporteren</button>" + boekActions(),
  body() {
    const e = ctx();
    return (
      boekTabs("boekingen") +
      `<div class="bar">
   <div class="search">${ic("search")}<input id="boekQ" data-live data-input="boekQ" placeholder="Zoek op naam, mededeling, bedrag of nummer" value="${esc(UI.boekQ)}"></div>
   <select class="sel" id="boekMaand" data-change="boekMaand" aria-label="Maand"><option value="">Hele jaar</option>${MAANDEN_VOL.map(
     (t, n) => {
       const a = String(n + 1).padStart(2, "0");
       return `<option value="${a}"${UI.boekMaand === a ? " selected" : ""}>${t}</option>`;
     },
   ).join("")}</select>
   <select class="sel" id="boekCat" data-change="boekCat" aria-label="Categorie"><option value="">Alle categorieën</option>${[
     ...new Set([
       ...catList(e),
       ...Object.keys(e.perCat)
         .filter((t) => / \d{4}$/.test(t))
         .sort(),
       "(geen categorie)",
     ]),
   ]
     .map((t) => `<option${UI.boekCat === t ? " selected" : ""}>${esc(t)}</option>`)
     .join("")}</select>
   <div class="seg" role="group" aria-label="Rekening of kas">${[
     ["", "Alles"],
     ["Rekening", "Rekening"],
     ["Kas", "Kas"],
   ]
     .map(([t, n]) => `<button data-act="boekRek" data-v="${t}" class="${UI.boekRek === t ? "on" : ""}">${n}</button>`)
     .join("")}</div>
   <div class="seg" role="group" aria-label="In of uit">${[
     ["", "In en uit"],
     ["in", "In"],
     ["uit", "Uit"],
   ]
     .map(([t, n]) => `<button data-act="boekDir" data-v="${t}" class="${UI.boekDir === t ? "on" : ""}">${n}</button>`)
     .join("")}</div>
   ${UI.boekQ || UI.boekMaand || UI.boekCat || UI.boekRek || UI.boekDir ? '<button class="btn ghost sm" data-act="filtersWis">Filters wissen</button>' : ""}
  </div><div id="boekList">${journal()}</div>`
    );
  },
});
function journalList() {
  const e = ctx(),
    t = norm(UI.boekQ);
  let n = e.boek;
  (UI.boekMaand && (n = n.filter((s) => String(s.datum || "").slice(5, 7) === UI.boekMaand)),
    UI.boekCat && (n = n.filter((s) => catMatch(s, UI.boekCat))),
    UI.boekRek && (n = n.filter((s) => s.rekening === UI.boekRek)),
    UI.boekDir && (n = n.filter((s) => (s.richting === "uit" ? "uit" : "in") === UI.boekDir)),
    t &&
      (n = n.filter((s) =>
        (
          s._m +
          " " +
          s._p +
          " " +
          norm(s.categorie) +
          " " +
          String(s.bedrag).replace(".", ",") +
          " " +
          (s.nr ?? "") +
          " " +
          norm(s.iban)
        ).includes(t),
      )));
  const a = UI.boekSort || { k: "datum", d: -1 },
    i =
      {
        datum: (s) => (s.datum || "") + String(s.nr || 0).padStart(7, "0"),
        nr: (s) => s.nr || 0,
        bedrag: (s) => signed(s),
        categorie: (s) => norm(s.categorie) || "~",
        partij: (s) => norm(s.partij || s.mededeling),
      }[a.k] || ((s) => s.datum || "");
  return n.slice().sort((s, l) => {
    const r = i(s),
      o = i(l);
    return (r < o ? -1 : r > o ? 1 : 0) * a.d;
  });
}
function journal() {
  const e = journalList();
  for (const c of SEL) S.boekingen.has(c) || SEL.delete(c);
  const t = e.reduce((c, b) => c + (b.richting !== "uit" ? b.bedrag : 0), 0),
    n = e.reduce((c, b) => c + (b.richting === "uit" ? b.bedrag : 0), 0),
    a = Math.max(1, Math.ceil(e.length / PAGE));
  UI.boekPage = Math.max(0, Math.min(UI.boekPage || 0, a - 1));
  const i = UI.boekPage * PAGE,
    s = e.slice(i, i + PAGE),
    l = s.length > 0 && s.every((c) => SEL.has(c.id)),
    r = UI.boekSort || { k: "datum", d: -1 },
    o = (c, b, g = "") =>
      `<th class="${g} sortable${r.k === c ? " sorted" : ""}" data-act="boekSort" data-v="${c}" aria-sort="${r.k === c ? (r.d > 0 ? "ascending" : "descending") : "none"}">${b}<span class="arr">${r.k === c ? (r.d > 0 ? "▲" : "▼") : ""}</span></th>`;
  return `${SEL.size ? `<div class="bulkbar" data-w><b>${SEL.size} geselecteerd</b><select class="sel" id="bulkCat" aria-label="Categorie voor selectie"><option value="">Categorie kiezen…</option>${selOpts(catList(ctx()), "")}</select><button class="btn sm solid" data-act="bulkCat">Toekennen</button><button class="btn sm" data-act="bulkOk">Markeren als gecontroleerd</button><button class="btn sm danger" data-act="bulkDel">Verwijderen</button><span class="grow"></span><button class="btn sm ghost" data-act="selClear">Selectie wissen</button></div>` : ""}<div class="panel"><div class="sumbar"><span><b>${e.length}</b> transacties</span><span>In <b class="in">${eur(t)}</b></span><span>Uit <b class="out">${eur(n)}</b></span><span>Saldo <b class="${t - n >= 0 ? "in" : "out"}">${t - n >= 0 ? "+" : "−"}${eur(Math.abs(t - n))}</b></span></div>
  <div class="tw"><table class="journal jl"><thead><tr><th class="chk"><input type="checkbox" data-selall aria-label="Alles op deze pagina selecteren"${l ? " checked" : ""}${canWrite ? "" : " disabled"}></th>${o("nr", "Nr", "num")}${o("datum", "Datum")}${o("partij", "Omschrijving")}${o("categorie", "Categorie")}<th>Rekening</th>${o("bedrag", "Bedrag", "num")}<th class="num">Saldo na</th></tr></thead><tbody>
  ${
    s
      .map(
        (
          c,
        ) => `<tr class="click${SEL.has(c.id) ? " selrow" : ""}" data-act="toonBoeking" data-id="${esc(c.id)}"><td class="chk c-chk"><input type="checkbox" data-sel="${esc(c.id)}" aria-label="Selecteer transactie ${esc(c.nr ?? "")}"${SEL.has(c.id) ? " checked" : ""}${canWrite ? "" : " disabled"}></td>
   <td class="num muted c-nr">${esc(c.nr ?? "")}</td><td class="nowrap c-date">${fmtDate(c.datum)}</td>
   <td class="desc c-desc"><div class="d1">${esc(c.partij || c.mededeling || "—")}${c.documentId ? CLIP_IC : ""}</div>${c.partij && c.mededeling ? `<div class="d2">${esc(c.mededeling)}</div>` : ""}</td>
   <td class="c-cat">${catCell(c)}</td><td class="nowrap c-acct"><span class="acct${c.rekening === "Kas" ? " kas" : ""}">${esc(c.rekening)}</span>${c.bron === "bank" || c.bron === "api" ? ' <span class="muted small" title="' + esc(bronLabel(c)) + '">' + ic("bank") + "</span>" : ""}</td>
   <td class="num c-amt">${bedragCel(c)}</td><td class="num muted c-saldo">${eur(c.rekening === "Kas" ? c._kas : c._rek)}</td></tr>`,
      )
      .join("") || '<tr><td colspan="8" class="empty">Geen transacties gevonden met deze filters.</td></tr>'
  }
  </tbody></table></div>
  ${a > 1 ? `<div class="pager"><span class="muted">${i + 1}–${Math.min(i + PAGE, e.length)} van ${e.length}</span><span class="grow"></span><button class="btn sm" data-act="page" data-v="-1"${UI.boekPage === 0 ? " disabled" : ""}>Vorige</button><span class="muted small">Pagina ${UI.boekPage + 1} van ${a}</span><button class="btn sm" data-act="page" data-v="1"${UI.boekPage >= a - 1 ? " disabled" : ""}>Volgende</button></div>` : ""}</div>`;
}
function refreshJournal() {
  const e = $("#boekList");
  e && (e.innerHTML = journal());
}
((VIEWS.verwerken = () => ({
  title: "Te verwerken",
  sub: "Transacties zonder categorie, of met een voorstel dat je nog moet bevestigen",
  actions: boekActions(),
  body() {
    const e = ctx(),
      t = teVerwerken(e)
        .slice()
        .sort((a, i) => (i.datum || "").localeCompare(a.datum || "")),
      n = catList(e);
    return t.length
      ? boekTabs("verwerken") +
          `<div class="bar vw-bar"><span class="muted vw-n">${t.length} ${t.length === 1 ? "transactie" : "transacties"} te verwerken</span><span class="grow"></span><button class="btn" data-w data-act="regelsToepassen">Regels toepassen</button><button class="btn primary" data-w data-act="alleBevestigen">Alles bevestigen</button></div>
  <div class="panel"><div class="tw"><table class="journal rcards vw-t" data-main="1"><colgroup><col style="width:104px"><col><col style="width:120px"><col style="width:240px"><col style="width:168px"></colgroup><thead><tr><th>Datum</th><th>Omschrijving</th><th class="num">Bedrag</th><th>Categorie</th><th></th></tr></thead><tbody>
  ${t
    .map((a) => {
      const i = a.categorie ? null : suggest(a),
        s = a.categorie || (i && i.categorie) || "",
        l = a.categorie ? a.regelNaam || "Automatisch voorgesteld" : i ? i.naam : "Geen passende regel";
      return `<tr><td class="nowrap">${fmtDate(a.datum)}</td><td class="desc"><div class="d1">${esc(a.partij || a.mededeling || "—")}</div>${a.partij && a.mededeling ? `<div class="d2">${esc(a.mededeling)}</div>` : ""}</td><td class="num">${bedragCel(a)}</td>
    <td><select class="sel sm" data-vcat="${esc(a.id)}" aria-label="Categorie"${canWrite ? "" : " disabled"}><option value="">Kies…</option>${selOpts(n, s)}</select><div class="vw-why">${esc(l)}</div></td>
    <td class="nowrap" style="text-align:right"><button class="btn sm solid" data-w data-act="vOk" data-id="${esc(a.id)}">Bevestigen</button> <button class="btn sm iconbtn" data-w data-act="regelVan" data-id="${esc(a.id)}" title="Regel maken voor gelijkaardige transacties" aria-label="Regel maken">${ic("regels")}</button></td></tr>`;
    })
    .join("")}
  </tbody></table></div></div>`
      : boekTabs("verwerken") + '<div class="panel"><div class="empty"><b style="color:var(--ink)">Alles is verwerkt.</b></div></div>';
  },
})),
  (VIEWS.regels = () => ({
    title: "Automatische regels",
    sub: "Zo krijgen nieuwe bankregels vanzelf de juiste categorie",
    actions: '<button class="btn primary" data-w data-act="nieuweRegel">' + ic("plus") + "Nieuwe regel</button>",
    body() {
      const e = ctx(),
        t = [...S.regels.values()].sort(byVolg),
        n = t.filter((s) => s.actief !== !1);
      let a = 0,
        i = 0;
      for (const s of e.boek) {
        const l = n.find((r) => matchRegel(r, s));
        l && (a++, l.categorie === s.categorie && i++);
      }
      return (
        instTabs("regels") +
        `<div class="note info">Bij elke import loopt de app de regels van boven naar onder af. De eerste regel die past, bepaalt de categorie. Past er geen, dan kijkt de app naar eerdere transacties van dezelfde tegenpartij en zet ze de transactie bij <a href="#verwerken">Te verwerken</a> om te bevestigen.</div>
  <div class="tiles"><div class="tile"><span class="lbl">Actieve regels</span><span class="val">${n.length}</span><span class="hint">${t.length - n.length} uitgeschakeld</span></div>
   <div class="tile"><span class="lbl">Dekking ${JAAR}</span><span class="val">${e.boek.length ? Math.round((a / e.boek.length) * 100) : 0}%</span><span class="hint">${a} van ${e.boek.length} transacties krijgen een regel</span></div>
   <div class="tile"><span class="lbl">Juistheid</span><span class="val">${a ? Math.round((i / a) * 100) : 0}%</span><span class="hint">Zelfde categorie als nu geboekt</span></div></div>
  <div class="panel"><div class="tw"><table class="rcards" data-main="2"><thead><tr><th style="width:84px">Volgorde</th><th>Aan</th><th>Als</th><th>Geldt voor</th><th>Dan categorie</th><th class="num">Treffers ${JAAR}</th><th class="num">Klopt</th><th></th></tr></thead><tbody>
  ${
    t
      .map((s, l) => {
        const r = e.boek.filter((d) => matchRegel(s, d)),
          o = r.filter((d) => d.categorie === s.categorie).length;
        return `<tr${s.actief === !1 ? ' class="dim"' : ""}><td class="nowrap"><span class="muted" style="display:inline-block;width:20px">${l + 1}</span><button class="btn sm ghost" data-w data-act="regelUp" data-id="${esc(s.id)}" aria-label="Hoger"${l === 0 ? " disabled" : ""}>▲</button><button class="btn sm ghost" data-w data-act="regelDown" data-id="${esc(s.id)}" aria-label="Lager"${l === t.length - 1 ? " disabled" : ""}>▼</button></td>
    <td><input type="checkbox" data-ractief="${esc(s.id)}"${s.actief !== !1 ? " checked" : ""} aria-label="Regel aan of uit"${canWrite ? "" : " disabled"}></td><td>${regelText(s)}${s.naam ? `<div class="muted small">${esc(s.naam)}</div>` : ""}</td><td class="muted small">${esc(RICHTING[s.richting || "beide"])}</td><td><span class="cat">${esc(s.categorie)}</span></td>
    <td class="num">${r.length}</td><td class="num">${r.length ? Math.round((o / r.length) * 100) + "%" : "–"}</td><td style="text-align:right"><button class="btn sm" data-w data-act="regelEdit" data-id="${esc(s.id)}">Wijzigen</button></td></tr>`;
      })
      .join("") || '<tr><td colspan="8" class="empty">Nog geen regels. Maak er een met “Nieuwe regel”.</td></tr>'
  }
  </tbody></table></div></div>`
      );
    },
  })));
function regelForm(e, t) {
  const n = ctx(),
    a = [...S.regels.values()].length;
  (modal(
    t ? "Regel wijzigen" : "Nieuwe regel",
    `<form id="fRegel" class="form">
   ${fld("rVeld", "Kijk naar", `<select id="rVeld" name="veld" data-rf>${selOpts(Object.entries(VELD), e.veld || "mededeling")}</select>`)}
   ${fld("rOp", "Voorwaarde", `<select id="rOp" name="op" data-rf>${selOpts(Object.entries(OPS), e.op || "bevat")}</select>`)}
   ${fld("rWaarde", "Tekst *", inp("rWaarde", e.waarde, 'name="waarde" data-rf placeholder="bv. lidgeld, banket, SumUp"'), "full")}
   ${fld("rRich", "Geldt voor", `<select id="rRich" name="richting" data-rf>${selOpts(Object.entries(RICHTING), e.richting || "beide")}</select>`)}
   ${fld("rCat", "Dan categorie *", `<select id="rCat" name="categorie" data-rf><option value="">Kies…</option>${selOpts(catList(n), e.categorie)}</select>`)}
   ${fld("rNaam", "Omschrijving (optioneel)", inp("rNaam", e.naam, 'name="naam" placeholder="bv. Bankkosten Argenta"'), "full")}
   <div class="full" id="rPrev"></div><div class="err full" id="rErr"></div></form>`,
    `${t ? '<button class="btn ghost danger" id="rDel">Verwijderen</button><span class="grow"></span>' : ""}<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="rOk">Bewaren</button>`,
  ),
    regelPreview(),
    ($("#rOk").onclick = async () => {
      const i = formData($("#fRegel"));
      if (!i.waarde.trim() && i.op !== "leeg") {
        $("#rErr").textContent = "Vul de tekst in waarop de regel moet letten.";
        return;
      }
      if (!i.categorie) {
        $("#rErr").textContent = "Kies een categorie.";
        return;
      }
      const s = Math.max(0, ...[...S.regels.values()].map((r) => r.volgorde || 0)),
        l = {
          ...stripId(e),
          veld: i.veld,
          op: i.op,
          waarde: i.waarde.trim(),
          richting: i.richting,
          categorie: i.categorie,
          naam: i.naam.trim(),
          actief: e.actief !== !1,
          volgorde: e.volgorde ?? s + 10,
        };
      (closeModal(), await write("regels", t || newId("regels"), l), toast("Regel bewaard."));
    }),
    t &&
      ($("#rDel").onclick = () =>
        confirmBox("Deze regel verwijderen?", "Verwijderen", async () => {
          (await write("regels", t, null, { del: !0 }), toast("Regel verwijderd."));
        })));
}
function regelPreview() {
  const e = $("#rPrev");
  if (!e) return;
  const t = formData($("#fRegel")),
    n = { ...t },
    a = ctx();
  if (!String(t.waarde || "").trim() && t.op !== "leeg") {
    e.innerHTML = '<div class="note info">Vul een tekst in om te zien welke transacties van ' + JAAR + " deze regel zou vinden.</div>";
    return;
  }
  const i = a.boek.filter((l) => matchRegel(n, l)),
    s = i.filter((l) => t.categorie && l.categorie !== t.categorie);
  e.innerHTML = `<div class="note info"><b>${i.length}</b> transacties in ${JAAR} passen bij deze regel${t.categorie ? `, waarvan <b>${s.length}</b> nu een andere categorie hebben` : ""}.${
    i.length
      ? '<div class="small" style="margin-top:6px">' +
        i
          .slice(-4)
          .reverse()
          .map((l) => `${fmtDate(l.datum)} · ${esc(l.partij || l.mededeling)} · ${esc(l.categorie || "geen categorie")}`)
          .join("<br>") +
        "</div>"
      : ""
  }</div>`;
}
function regelVan(e) {
  const t = String(e.partij || "").trim();
  regelForm(
    t && t.length > 3
      ? { veld: "partij", op: "bevat", waarde: t, categorie: e.categorie || (suggest(e) || {}).categorie || "" }
      : {
          veld: "mededeling",
          op: "bevat",
          waarde: String(e.mededeling || "")
            .split(/\s+/)
            .slice(0, 3)
            .join(" "),
          categorie: e.categorie || "",
        },
    null,
  );
}
((VIEWS.bank = () => ({
  title: "Bankimport",
  sub: "Rekeninguittreksels van Argenta inlezen",
  body() {
    const e = [...S.imports.values()].sort((t, n) => String(n.tijd || "").localeCompare(String(t.tijd || "")));
    return (
      instTabs("bank") +
      `  <div class="panel" id="bankKop"><div class="panel-h"><h2>Rechtstreekse koppeling met de bank</h2></div><div class="panel-b"><span class="laad k" role="status" aria-label="Laden"><span class="lader-c"></span></span></div></div>
  <details class="panel imp-gs"><summary class="panel-h"><h2>Importgeschiedenis</h2><span class="muted small">${e.length}</span></summary><div class="tw"><table class="rcards"><thead><tr><th>Wanneer</th><th class="num">Nieuw</th><th class="num">Overgeslagen</th><th class="num">Te verwerken</th></tr></thead><tbody>
  ${
    e
      .map(
        (t) =>
          `<tr><td class="nowrap">${(() => {
            const n = new Date(t.tijd || "");
            if (isNaN(n)) return esc(String(t.tijd || ""));
            const a = new Intl.DateTimeFormat("sv-SE", {
              timeZone: "Europe/Brussels",
              year: "numeric",
              month: "2-digit",
              day: "2-digit",
              hour: "2-digit",
              minute: "2-digit",
            }).format(n);
            return fmtDate(a.slice(0, 10)) + " " + esc(a.slice(11, 16));
          })()}</td><td class="num">${t.nieuw || 0}</td><td class="num">${t.dubbel || 0}</td><td class="num">${t.open || 0}</td></tr>`,
      )
      .join("") || '<tr><td colspan="4" class="empty">Nog geen imports.</td></tr>'
  }
  </tbody></table></div></details>`
    );
  },
})),
  (VIEWS.punten = () => ({
    title: "Puntensysteem",
    actions:
      '<a class="btn" href="/reglement" target="_blank" rel="noopener" title="Reglement puntensysteem openen">' +
      ic("reglement") +
      'Reglement</a><button class="btn iconbtn" data-w data-act="puntInst" aria-label="Instellingen puntensysteem" title="Instellingen puntensysteem">' +
      ic("instellingen") +
      "</button>",
    body() {
      const e = ctx(),
        t = e.c.gewichten,
        n = (d, c) => `<div class="pt-c"><span>${c}</span><b>${d}</b></div>`,
        a = e.c.drempels,
        i = e.c.korting,
        s = e.leden
          .filter((d) => d.categorie !== "Erewacht")
          .map((d) => e.rows.get(d.id))
          .filter((d) => d && d.lg.ok),
        l = s.length,
        r = (d) => s.filter((c) => c.status === d).length,
        o = (d, c) => {
          const b = r(d);
          return `<div class="pt-c">${medal(d)}<b>${c}</b>${l ? `<small class="pt-pct" title="${b} van ${l} leden in het puntensysteem">${Math.round((b / l) * 100)}% · ${b} ${b === 1 ? "lid" : "leden"}</small>` : ""}</div>`;
        };
      return `<div class="ptiles"><div class="ptile"><div class="pt-h">Punten per</div><div class="pt-row">${n(t.kalenders, "kalenderdoos")}${n(t.kaarten, "kaart")}${n(t.shifts, "shift")}${n(t.vergaderingen, "vergadering")}${n("vrij", "extra")}</div></div>
  <div class="ptile"><div class="pt-h">Status</div><div class="pt-row">${a.brons > 0 ? o("GEEN", "0–" + (a.brons - 1)) : ""}${o("BRONS", (a.brons || 0) + "–" + (a.zilver - 1))}${o("ZILVER", a.zilver + "–" + (a.goud - 1))}${o("GOUD", a.goud + "+")}</div></div></div>
  <div class="data-panel"><div class="toolbar filter-toolbar" role="search" aria-label="Leden zoeken"><label class="search-field"><span class="sr-only">Zoek op naam</span>${ic("search")}<input id="puntQ" type="search" data-live data-input="puntQ" placeholder="Zoek op naam" value="${esc(UI.puntQ)}" autocomplete="off"></label>${(typeof stFiltSel ==
  "function"
    ? stFiltSel()
    : ""
  )
    .replace('id="ledenStF"', 'id="puntStF"')
    .replace(/ selected/g, "")
    .replace(
      new RegExp('value="' + (UI.puntStF || "") + '"'),
      'value="' + (UI.puntStF || "") + '" selected',
    )}${typeof ptSortSel == "function" ? ptSortSel() : ""}</div>
  <div id="puntList">${puntTable()}</div></div>`;
    },
  })));
function stepper(e, t, n, a, i) {
  const s = canWrite ? "" : " disabled";
  return `<span class="step" role="group" aria-label="${esc(i)}"><button type="button" data-act="step" data-k="${e}" data-f="${t}" data-id="${esc(n)}" data-d="-1" aria-label="Min"${s || (a <= 0 ? " disabled" : "")}>−</button><b>${a}</b><button type="button" data-act="step" data-k="${e}" data-f="${t}" data-id="${esc(n)}" data-d="1" aria-label="Plus"${s}>+</button></span>`;
}
function extraLijnen(e) {
  return Array.isArray(e.extras)
    ? e.extras
    : e.extraTekst || e.extraPunten
      ? [{ tekst: e.extraTekst || "", punten: e.extraPunten || 0 }]
      : [];
}
function extraHtml(e, t) {
  const n = extraLijnen(e.jl),
    a = n.length ? n : [{ tekst: "", punten: 0 }],
    i = esc(e.lid.id),
    s = esc(naamVol(e.lid));
  return `<div class="xlist">${a.map((l, r) => `<div class="xl"><input class="cellin wide" data-live data-jl="_x" data-xf="tekst" data-xi="${r}" data-id="${i}" value="${esc(l.tekst || "")}" placeholder="Omschrijving" aria-label="Extra inspanning ${r + 1} ${s}"${t}><input class="cellin xp" type="number" min="0" step="1" inputmode="numeric" data-live data-jl="_x" data-xf="punten" data-xi="${r}" data-id="${i}" value="${l.punten || ""}" placeholder="ptn" aria-label="Punten extra inspanning ${r + 1} ${s}"${t}>${canWrite ? (r === 0 ? `<button type="button" class="xbtn xadd" data-act="xAdd" data-id="${i}" aria-label="Lijn toevoegen" title="Lijn toevoegen">+</button>` : `<button type="button" class="xbtn xdel" data-act="xDel" data-id="${i}" data-i="${r}" aria-label="Lijn verwijderen" title="Lijn verwijderen">×</button>`) : ""}</div>`).join("")}</div>`;
}
function saveExtras(e, t) {
  const n = t
      .map((i) => (i.tekst || "").trim())
      .filter(Boolean)
      .join("; "),
    a = t.reduce((i, s) => i + (+s.punten || 0), 0);
  return setJL(e, { extras: t, extraTekst: n, extraPunten: a });
}
function catEditor(e, t, n, a) {
  const i = canWrite ? "" : " disabled";
  return (
    (a = a || []),
    `<div class="cated" id="${e}" data-fixed="${esc(a.join("|"))}"><div class="cat-l">${t.map((s) => catRow(s, a, i)).join("")}</div>
  ${canWrite ? `<div class="cat-add"><input type="text" class="cat-in" placeholder="Nieuwe categorie" maxlength="60" aria-label="Nieuwe categorie"><button type="button" class="btn" data-catadd>${ic("plus")}Toevoegen</button></div>` : ""}
  ${
    n
      ? `<input type="hidden" name="${n}" value="${esc(
          t.join(`
`),
        )}">`
      : ""
  }</div>`
  );
}
function catRow(e, t, n) {
  return `<span class="cat-r"><span class="cat-n">${esc(e)}</span>${t.includes(e) || n ? "" : `<button type="button" class="cat-x" data-catdel aria-label="${esc(e)} verwijderen" title="Verwijderen">${ic("x")}</button>`}</span>`;
}
function catVals(e) {
  return [...e.querySelectorAll(".cat-n")].map((t) => t.textContent);
}
function catSync(e) {
  const t = e.querySelector("input[type=hidden]");
  t &&
    (t.value = catVals(e).join(`
`));
}
function catAdd(e) {
  const t = e.querySelector(".cat-in"),
    n = t.value.replace(/\s+/g, " ").trim();
  if (n) {
    if (catVals(e).some((a) => norm(a) === norm(n))) {
      (toast("Die categorie bestaat al.", !0), t.select());
      return;
    }
    (e.querySelector(".cat-l").insertAdjacentHTML("beforeend", catRow(n, [], "")), (t.value = ""), t.focus(), catSync(e));
  }
}
(document.addEventListener(
  "click",
  (e) => {
    const t = e.target.closest("[data-catadd]");
    if (t) {
      (e.preventDefault(), catAdd(t.closest(".cated")));
      return;
    }
    const n = e.target.closest("[data-catdel]");
    if (n) {
      e.preventDefault();
      const a = n.closest(".cated");
      (n.closest(".cat-r").remove(), catSync(a));
    }
  },
  !0,
),
  document.addEventListener(
    "keydown",
    (e) => {
      e.key === "Enter" &&
        e.target.classList &&
        e.target.classList.contains("cat-in") &&
        (e.preventDefault(), catAdd(e.target.closest(".cated")));
    },
    !0,
  ));
function ledenInst() {
  const e = cfg();
  modal(
    "Instellingen ledenlijst",
    `<div class="pi-sec"><h4>Categorieën leden</h4>${catEditor("liCat", e.ledenCategorieen, null, ["Erewacht"])}</div>`,
    `<button class="btn" data-act="closeModal">${canWrite ? "Annuleren" : "Sluiten"}</button>${canWrite ? '<button class="btn primary" id="liOk">Bewaren</button>' : ""}`,
  );
  const t = $("#liOk");
  t &&
    (t.onclick = async () => {
      const n = catVals($("#liCat"));
      if (!n.length) {
        toast("Geef minstens één categorie op.", !0);
        return;
      }
      (await write("config", "algemeen", { ...stripId(S.config.get("algemeen") || {}), ledenCategorieen: n }),
        closeModal(),
        toast("Categorieën leden bewaard."));
    });
}
function finInst() {
  const e = jaarCfg(JAAR),
    t = cfg(),
    n = canWrite ? "" : " disabled",
    a = (s, l, r, o, d) =>
      `<div class="fld"><label for="${s}">${l}</label><div class="sfx"><input id="${s}" type="number" step="0.01" inputmode="decimal" value="${r}"${n}><span>${o}</span></div>${d ? `<span class="help">${d}</span>` : ""}</div>`;
  modal(
    "Financiële instellingen",
    `<div class="pi-sec"><h4>Beginsaldo boekjaar ${JAAR}</h4><div class="form">${jbIsAuto(JAAR) ? `<div class="fld"><label>Kas</label><div class="jb-v">${eur(e.beginKas)}</div></div><div class="fld"><label>Rekening</label><div class="jb-v">${eur(e.beginRekening)}</div></div><input type="hidden" id="fiKas" value="${e.beginKas}"><input type="hidden" id="fiRek" value="${e.beginRekening}"><p class="pi-note full" style="margin:0">Automatisch het eindsaldo van ${JAAR - 1}.</p>` : a("fiKas", "Kas", e.beginKas, "€") + a("fiRek", "Rekening", e.beginRekening, "€")}</div></div>
  <div class="pi-sec"><h4>Lidgeld ${JAAR}</h4><div class="form">${a("fiLg", "Gewoon lid", e.lidgeld.gewoon, "€")}${a("fiLe", "Erewacht", e.lidgeld.erewacht, "€")}</div></div>
  <div class="pi-sec"><h4>Rekening</h4><div class="form"><div class="fld full"><label for="fiIban">Rekeningnummer</label><input id="fiIban" class="jb-ro" value="${esc(t.rekeningnummer)}" readonly tabindex="-1"></div></div></div>
  <div class="pi-sec"><h4>Categorieën</h4><div class="form"><div class="fld full"><span class="lbl">Categorieën boekhouding</span>${catEditor("fiCat", t.boekCategorieen)}<span class="help">Een categorie verwijderen verandert niets aan bestaande transacties.</span></div></div></div>
  ${wjInstHtml(t)}
`,
    `<button class="btn" data-act="closeModal">${canWrite ? "Annuleren" : "Sluiten"}</button>${canWrite ? '<button class="btn primary" id="fiOk">Bewaren</button>' : ""}`,
  );
  const i = $("#fiOk");
  i &&
    (i.onclick = async () => {
      const s = (o) => r2(num($("#" + o).value)),
        l = catVals($("#fiCat"));
      if (!l.length) {
        toast("Geef minstens één categorie op.", !0);
        return;
      }
      const r = stripId(S.jaren.get(String(JAAR)) || { jaar: JAAR });
      (await write("jaren", String(JAAR), {
        ...r,
        jaar: JAAR,
        beginKas: s("fiKas"),
        beginRekening: s("fiRek"),
        lidgeld: { ...(r.lidgeld || {}), gewoon: s("fiLg"), erewacht: s("fiLe") },
      }),
        await write("config", "algemeen", {
          ...stripId(S.config.get("algemeen") || {}),
          rekeningnummer: $("#fiIban").value.trim(),
          boekCategorieen: l,
          ...(wjInstVals() ? { overlopend: wjInstVals() } : {}),
        }),
        closeModal(),
        toast("Financiële instellingen bewaard."));
    });
}
function puntInst() {
  const e = jaarCfg(JAAR),
    t = e.gewichten,
    n = e.drempels,
    a = e.korting,
    i = (s, l, r, o) =>
      `<div class="fld"><label for="${s}">${l}</label><div class="sfx"><input id="${s}" type="number" min="0" step="1" inputmode="numeric" value="${r}"><span>${o}</span></div></div>`;
  (modal(
    "Instellingen puntensysteem " + JAAR,
    `<div class="pi-sec"><h4>Punten per onderdeel</h4><div class="form">${i("piD", "Kalenders bussen (per doos)", t.kalenders, "pt")}${i("piK", "Verkoop kaart fuif (per stuk)", t.kaarten, "pt")}${i("piS", "Hulp bij activiteit (per shift)", t.shifts, "pt")}${i("piV", "Vergadering (bestuur)", t.vergaderingen, "pt")}</div></div>
  <div class="pi-sec"><h4>Status en korting</h4><div class="pi-grid"><span></span><span class="pi-c">Vanaf</span><span class="pi-c">Korting</span>
  <span>${medal("BRONS")}</span><div class="sfx"><input id="piB" type="number" min="0" inputmode="numeric" value="${n.brons || 0}" aria-label="Brons vanaf"><span>pt</span></div><div class="sfx"><input id="piKb" type="number" min="0" max="100" inputmode="numeric" value="${a.brons}" aria-label="Korting brons"><span>%</span></div>
  <span>${medal("ZILVER")}</span><div class="sfx"><input id="piZ" type="number" min="0" inputmode="numeric" value="${n.zilver}" aria-label="Zilver vanaf"><span>pt</span></div><div class="sfx"><input id="piKz" type="number" min="0" max="100" inputmode="numeric" value="${a.zilver}" aria-label="Korting zilver"><span>%</span></div>
  <span>${medal("GOUD")}</span><div class="sfx"><input id="piG" type="number" min="0" inputmode="numeric" value="${n.goud}" aria-label="Goud vanaf"><span>pt</span></div><div class="sfx"><input id="piKg" type="number" min="0" max="100" inputmode="numeric" value="${a.goud}" aria-label="Korting goud"><span>%</span></div></div></div>
  `,
    '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="piOk">Bewaren</button>',
  ),
    ($("#piOk").onclick = async () => {
      const s = (c) => Math.max(0, Math.round(num($("#" + c).value))),
        l = s("piB"),
        r = s("piZ"),
        o = s("piG");
      if (r <= l) {
        toast("Zilver moet hoger liggen dan brons.", !0);
        return;
      }
      if (o <= r) {
        toast("Goud moet hoger liggen dan zilver.", !0);
        return;
      }
      const d = stripId(S.jaren.get(String(JAAR)) || { jaar: JAAR });
      (await write("jaren", String(JAAR), {
        ...d,
        jaar: JAAR,
        gewichten: { kaarten: s("piK"), kalenders: s("piD"), shifts: s("piS"), vergaderingen: s("piV") },
        drempels: { brons: l, zilver: r, goud: o },
        korting: { brons: Math.min(100, s("piKb")), zilver: Math.min(100, s("piKz")), goud: Math.min(100, s("piKg")) },
      }),
        closeModal(),
        toast("Puntensysteem " + JAAR + " bewaard."));
    }));
}
function toonReglement() {
  const e = jaarCfg(JAAR),
    t = e.gewichten,
    n = e.drempels,
    a = e.korting;
  modal(
    "Reglement puntensysteem",
    `<div class="regl">
  <h4>1. Doelstellingen</h4><ul><li>Leden stimuleren om actief deel te nemen.</li><li>Extra inzet belonen met tastbare voordelen.</li></ul>
  <h4>2. Basisprincipes</h4><ul><li>Elk lid betaalt het standaard lidgeld.</li><li>Leden verdienen punten voor hun inzet.</li><li>De punten die je verzamelt in werkjaar (X) gelden voor het daaropvolgende inzetjaar (X+1).</li><li>Maximale korting per activiteit: ${a.goud}% van de kostprijs.</li><li>Geldigheid: 1 jaar. Punten worden jaarlijks op 1 januari op 0 gezet (geen overdracht).</li><li>Erewachters betalen wel hun lidgeld, maar genieten steeds de maximale korting van ${a.goud}% en nemen niet deel aan het puntensysteem.</li></ul>
  <h4>3. Toekenning van punten</h4><p>Elke taak of activiteit krijgt een specifieke puntenwaarde. Na elke activiteit registreert het bestuur de punten van de deelnemers in de VBHA Beheer-applicatie. Via je persoonlijke statuspagina kan je je puntensaldo op elk moment raadplegen. Het blijft de verantwoordelijkheid van elk lid om dit saldo regelmatig te controleren.</p>
  <table class="rtab"><thead><tr><th>Activiteit</th><th>Punten</th></tr></thead><tbody><tr><td>Verkoop kaarten fuif (per stuk)</td><td>${t.kaarten}</td></tr><tr><td>Bussen kalenders (per doos)</td><td>${t.kalenders}</td></tr><tr><td>Hulp bij activiteit (shift/opbouw/afbraak)</td><td>${t.shifts}</td></tr><tr><td>Extra inspanning (ontwerp kalender, aanbrengen sponsor, …)</td><td>50</td></tr><tr><td>Aanwezigheid op vergaderingen (bestuur)</td><td>${t.vergaderingen}</td></tr></tbody></table>
  <h4>4. Omzetting van punten in korting</h4><p>De verzamelde punten worden omgezet in een korting op de kostprijs van betalende activiteiten (bv. banket).</p>
  <table class="rtab"><thead><tr><th>Punten per jaar</th><th>Voordeel</th><th>Type lid</th></tr></thead><tbody>${n.brons > 0 ? `<tr><td>0–${n.brons - 1}</td><td>geen korting</td><td>${medal("GEEN")}</td></tr>` : ""}<tr><td>${n.brons || 0}–${n.zilver - 1}</td><td>${a.brons}% korting</td><td>${medal("BRONS")}</td></tr><tr><td>${n.zilver}–${n.goud - 1}</td><td>${a.zilver}% korting</td><td>${medal("ZILVER")}</td></tr><tr><td>${n.goud} of meer</td><td>${a.goud}% korting</td><td>${medal("GOUD")}</td></tr></tbody></table>
  <h4>5. Regels rond gebruik</h4><ul><li>Punten zijn strikt persoonsgebonden en kunnen onder geen enkele voorwaarde verkocht, overgedragen of gedeeld worden met andere leden. Ze dienen uitsluitend ter beloning van de individuele inzet van het lid.</li><li>Punten die tijdens een werkjaar worden verzameld, zijn geldig voor het daaropvolgende inzetjaar. Ze kunnen enkel tijdens dat inzetjaar ingezet worden en vervallen bij de jaarlijkse reset. Punten doorschuiven naar een volgend werkjaar kan niet. Zo start elk lid elk jaar opnieuw met gelijke kansen.</li><li>Inzet wordt gewaardeerd op basis van vastgelegde categorieën. Het bestuur kan bij bijzondere inspanningen bijkomende punten toekennen.</li><li>Enkel leden die hun jaarlijkse lidgeld betaald hebben, kunnen punten verzamelen en inruilen. Is het lidgeld niet betaald, dan vervallen alle rechten op deelname aan het puntensysteem.</li><li>Punten geven recht op een korting van maximum ${a.goud}% van de kostprijs van een betalende activiteit. Volledig gratis deelnemen aan een activiteit is dus niet mogelijk.</li><li>Meent een lid te weinig punten ontvangen te hebben, dan kan dit binnen een redelijke termijn gemeld worden bij het bestuur. Het bestuur bekijkt de melding en neemt een definitieve, bindende beslissing.</li><li>Er is geen maximumaantal punten dat een lid kan verzamelen. Enkel de korting per activiteit is begrensd.</li><li>Enkel leden van de vriendenkring komen in aanmerking om punten te verzamelen. Brengt een lid een extern persoon (bv. partner) mee om te helpen, dan krijgt dat lid hiervoor extra punten.</li><li>Het bestuur kan tijdens het jaar extra afspraken maken voor activiteiten die spontaan tot stand komen en niet in dit reglement vermeld staan.</li></ul>
  <div class="regl-end"><b>Afsluitende opmerking</b><br>Het systeem is bedoeld om inzet zichtbaar en belonend te maken, niet om leden uit te melken of te rangschikken.</div></div>`,
    `<button class="btn" data-act="reglPrint">${ic("download")}Afdrukken / PDF</button><button class="btn primary" data-act="closeModal">Sluiten</button>`,
  );
}
const PT_OPEN = new Set(),
  ptSter = (e) => (e && e.bestuur && !e.geenLid ? '<span class="sz-st" title="Bestuurslid" aria-label="bestuurslid">★</span>' : "");
function puntTable() {
  const e = ctx(),
    t = e.c.gewichten,
    n = norm(UI.puntQ);
  let a = e.leden
    .filter((o) => o.categorie !== "Erewacht")
    .map((o) => e.rows.get(o.id))
    .filter((o) => o && o.lg.ok);
  (n && (a = a.filter((o) => norm(naamVol(o.lid)).includes(n))), UI.puntStF && (a = a.filter((o) => (o.status || "GEEN") === UI.puntStF)));
  const i = UI.puntSort === "voornaam";
  if (UI.puntSort === "totaal") a.sort((o, d) => d.p.totaal - o.p.totaal);
  else if (String(UI.puntSort).startsWith("k:")) {
    const o = UI.puntSort.slice(2),
      d = UI.puntDir || -1,
      c = { GOUD: 3, ZILVER: 2, BRONS: 1 },
      b = (g) => (o === "totaal" ? g.p.totaal : o === "extra" ? g.p.extra : o === "status" ? c[g.status] || 0 : Number(g.jl[o]) || 0);
    a.sort((g, u) => d * (b(g) - b(u)) || (g.lid.naam || "").localeCompare(u.lid.naam || "", "nl"));
  } else
    i &&
      a.sort(
        (o, d) =>
          (o.lid.voornaam || "").localeCompare(d.lid.voornaam || "", "nl") || (o.lid.naam || "").localeCompare(d.lid.naam || "", "nl"),
      );
  const s = canWrite ? "" : " disabled",
    l = (o, d) =>
      d === "shifts" || d === "vergaderingen" || d === "kaarten"
        ? ptVast(o, d)
        : stepper("jl", d, o.lid.id, o.jl[d] || 0, d + " " + naamVol(o.lid));
  return (
    `<div class="mlist" role="list">${
      a
        .map((o) => {
          const d = o.lid.id,
            c = PT_OPEN.has(d),
            g =
              (i ? `<b>${esc(o.lid.voornaam)}</b> ${esc(o.lid.naam)}` : `<b>${esc(o.lid.naam)}</b> ${esc(o.lid.voornaam)}`) + ptSter(o.lid),
            u = [
              ["Kaarten", "kaarten"],
              ["Shifts", "shifts"],
              ["Vergaderingen", "vergaderingen"],
            ];
          return `<div class="pm${c ? " open" : ""}" role="listitem"><button type="button" class="ml-row" data-act="ptOpen" data-id="${esc(d)}" aria-expanded="${c}">
      <span class="ml-m"><span class="ml-n">${g}</span><span class="ml-s">${medal(o.status)}</span></span><span class="pm-tot"><b>${o.p.totaal}</b><small>punten</small></span><span class="ml-chev" aria-hidden="true">›</span></button>
      ${
        c
          ? `<div class="pm-d"><div class="pm-g"><div class="pm-c"><span>Kalenderdozen</span><b class="pm-v">${o.jl.kalUitgevoerd || 0}</b></div>${u.map(([p, m]) => `<div class="pm-c"><span>${p}</span>${l(o, m)}</div>`).join("")}</div>
        <div class="pm-x"><span>Extra inspanningen</span>${extraHtml(o, s)}</div></div>`
          : ""
      }</div>`;
        })
        .join("") || '<div class="empty">Geen actieve leden gevonden.</div>'
    }</div>` +
    `<div class="tw dsk-only"><table class="rcards ptab"><thead><tr><th><button type="button" class="thsort" data-act="puntNaam" title="Klik om te sorteren op ${i ? "achternaam" : "voornaam"}">${i ? "Voornaam" : "Naam"} <span>${UI.puntSort === "naam" || UI.puntSort === "voornaam" ? "▲" : ""}</span></button></th>${[
      ["kalUitgevoerd", "Kalenderdozen"],
      ["shifts", "Shifts"],
      ["vergaderingen", "Vergaderingen"],
      ["kaarten", "Kaarten"],
      ["extra", "Extra inspanningen"],
      ["totaal", "Totaal", "num"],
      ["status", "Status " + (JAAR + 1)],
    ]
      .map(
        ([o, d, c]) =>
          `<th${c ? ` class="${c}"` : ""}><button type="button" class="thsort" data-act="puntKol" data-k="${o}">${d} <span>${UI.puntSort === "k:" + o ? (UI.puntDir > 0 ? "▲" : "▼") : ""}</span></button></th>`,
      )
      .join("")}</tr></thead><tbody>
  ${
    a
      .map(
        (
          o,
        ) => `<tr><td class="nm" style="white-space:nowrap"><button type="button" class="pt-lid" data-act="toonLid" data-id="${esc(o.lid.id)}" title="Gegevens van dit lid">${i ? `<b>${esc(o.lid.voornaam)}</b> ${esc(o.lid.naam)}` : `<b>${esc(o.lid.naam)}</b> ${esc(o.lid.voornaam)}`}${ptSter(o.lid)}</button></td><td class="num"><span class="pt-vast">${o.jl.kalUitgevoerd || 0}</span></td><td class="num">${l(o, "shifts")}</td><td class="num">${l(o, "vergaderingen")}</td><td class="num">${l(o, "kaarten")}</td>
  <td class="xcell">${extraHtml(o, s)}</td><td class="num"><b>${o.p.totaal}</b></td><td>${medal(o.status)}</td></tr>`,
      )
      .join("") || '<tr><td colspan="8" class="empty">Geen actieve leden gevonden.</td></tr>'
  }
  </tbody></table></div>`
  );
}
function kalStats(e) {
  const t = [...S.jaarleden.values()].filter(
      (s) => s.jaar === e.Y && s.kal && ((s.kalOpgehaald || 0) > 0 || (s.kalUitgevoerd || 0) > 0 || s.kalToegevoegd),
    ),
    n = t.reduce((s, l) => s + (l.kalOpgehaald || 0), 0),
    a = t.reduce((s, l) => s + (l.kalUitgevoerd || 0), 0),
    i = t.reduce((s, l) => s + (l.kalTerugRest || 0), 0);
  return { rows: t, omloop: n, uit: a, terugRest: i, stock: Math.round((e.c.kalenderStock - n - a + i) * 100) / 100 };
}
VIEWS.kalenders = () => ({
  title: "Kalenders " + JAAR,
  sub: "Verdeling en verkoop van de kalenderdozen",
  actions: '<button class="btn primary" data-w data-act="kalToevoegen">' + ic("plus") + "Persoon toevoegen</button>",
  body() {
    const e = ctx(),
      t = kalStats(e),
      n = new Set(t.rows.map((i) => i.lidId).filter(Boolean)),
      a = e.leden.filter((i) => i.categorie !== "Erewacht" && e.rows.get(i.id).lg.ok && !n.has(i.id));
    return (
      kalTabs("kalenders") +
      `<div class="tiles"><div class="tile"><span class="lbl">Nog in stock</span><span class="val">${t.stock}</span></div>
    <div class="tile"><span class="lbl">In omloop</span><span class="val">${t.omloop}</span></div>
    <div class="tile"><span class="lbl">Uitgevoerd</span><span class="val">${Math.round((t.uit - t.terugRest) * 100) / 100}</span></div>
    <div class="tile"><span class="lbl">Personen in lijst</span><span class="val">${t.rows.length}</span></div></div>
  <div class="bar"><div class="search">${ic("search")}<input id="kalQ" data-live data-input="kalQ" placeholder="Zoek persoon" value="${esc(UI.kalQ)}"></div></div>
  <div class="panel" id="kalList">${kalTable()}</div>`
    );
  },
});
function kalNaam(e) {
  if (e.lidId) {
    const t = S.leden.get(e.lidId);
    return t ? naamVol(t) : e.lidId;
  }
  return e.naam || "?";
}
const KAL_OPEN = new Set(),
  KR_WIJKEN = ["Centrum", "Gijzegem", "Hofstade", "Nieuwerkerken"],
  KR_LABEL_ZOOM = 16,
  KR_START = { at: [50.9413, 4.0341], zoom: 14 },
  KR_DIKTE = { 12: [1, 1.5, 4], 13: [1.2, 2, 4.5], 14: [1.6, 2.5, 5], 15: [2, 3, 6], 16: [2.8, 4, 7], 17: [3.5, 5, 8], 18: [4, 6, 9] },
  krDikte = (e) => KR_DIKTE[Math.max(12, Math.min(18, Math.round(e)))],
  KR_CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  krSlug = (e) =>
    e
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
function krDecode(e) {
  const t = [];
  let n = 0,
    a = 0,
    i = 0;
  for (; n < e.length; ) {
    for (let s = 0; s < 2; s++) {
      let l = 0,
        r = 0,
        o;
      do ((o = e.charCodeAt(n++) - 63), (l |= (o & 31) << r), (r += 5));
      while (o >= 32);
      const d = l & 1 ? ~(l >> 1) : l >> 1;
      s === 0 ? (a += d) : (i += d);
    }
    t.push([a / 1e5, i / 1e5]);
  }
  return t;
}
function krLui(e, t) {
  let n;
  const a = () => n || (n = e());
  return new Proxy(t, {
    get(i, s) {
      const l = a(),
        r = Reflect.get(l, s, l);
      return typeof r == "function" ? r.bind(l) : r;
    },
    has(i, s) {
      return s in a();
    },
    ownKeys() {
      return Reflect.ownKeys(a());
    },
    getOwnPropertyDescriptor(i, s) {
      const l = Reflect.getOwnPropertyDescriptor(a(), s);
      return (l && (l.configurable = !0), l);
    },
  });
}
const KR_GRENS = krLui(() => {
    const e = document.getElementById("krGrens");
    return e
      ? e.textContent
          .trim()
          .split(
            `
`,
          )
          .map((t) =>
            t
              .slice(t.indexOf(" ") + 1)
              .trim()
              .split(" ")
              .map(krDecode),
          )
          .flat()
      : [];
  }, []),
  krInRing = (e, t) => {
    let n = !1;
    for (let a = 0, i = t.length - 1; a < t.length; i = a++) {
      const s = t[a][0],
        l = t[a][1],
        r = t[i][0],
        o = t[i][1];
      s > e[0] != r > e[0] && e[1] < ((o - l) * (e[0] - s)) / (r - s) + l && (n = !n);
    }
    return n;
  },
  krBinnen = (e) => !KR_GRENS.length || KR_GRENS.some((t) => krInRing(e, t)),
  KR_ALLE = krLui(() => {
    const e = document.getElementById("krData");
    if (!e) return [];
    let t = 0;
    const n = [],
      a = new Map();
    for (const i of e.textContent.trim().split(`
`)) {
      const s = i.match(/^#gen (\d+)/);
      if (s) {
        t = +s[1];
        continue;
      }
      const l = i.match(/^(.*) ([0-3]) (\d+) ([^0-9]*)$/);
      if (!l) continue;
      const r = l[1],
        o = KR_WIJKEN[+l[2]],
        d = o === "Centrum" ? krSlug(r) : krSlug(r) + "--" + krSlug(o),
        c = l[4]
          .trim()
          .split(" ")
          .map(krDecode)
          .filter((u) => u.filter(krBinnen).length * 2 >= u.length),
        b = a.get(d);
      if (b) {
        (b.g.push(...c), b.pg.push(...c.map(() => t)), (b.a += +l[3]));
        continue;
      }
      const g = { id: d, n: r, w: o, a: +l[3], gen: t, g: c, pg: c.map(() => t) };
      (a.set(d, g), n.push(g));
    }
    return krTelStraat(n.filter((i) => i.g.length));
  }, []),
  KR_VERBORGEN = ["Den Haring", "Villalaan", "Frans Blanckaertdreef", "Utopiaplein", "Hoveniersplein", "Apostelstraat"],
  KR_STREETS = krLui(() => KR_ALLE.filter((e) => !KR_VERBORGEN.includes(e.n)), []),
  KR = {
    ss: new Set(),
    map: null,
    host: null,
    sp: null,
    lines: new Map(),
    labels: null,
    labelAt: null,
    sel: null,
    busy: !1,
    byId: krLui(() => new Map(KR_STREETS.map((e) => [e.id, e])), new Map()),
  },
  krNaam = () => ls.get("rondeNaam", ""),
  krVar = (e) => getComputedStyle(document.documentElement).getPropertyValue(e).trim(),
  krAdr = (e) => (e === 1 ? "1 adres" : e + " adressen"),
  krNum = (e) => e.toLocaleString("nl-BE"),
  krDT = (e) => {
    try {
      return new Date(e).toLocaleString("nl-BE", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
    } catch {
      return "";
    }
  };
function krAll() {
  const e = {};
  for (const t of S.ronde.values()) t.jaar === JAAR && KR.byId.has(t.straat) && (e[t.straat] = t);
  return e;
}
function krMarks() {
  const e = krAll(),
    t = {};
  for (const n in e) e[n].status !== "reserved" && (t[n] = e[n]);
  return t;
}
function krRes() {
  const e = krAll(),
    t = {};
  for (const n in e) e[n].status === "reserved" && (t[n] = e[n]);
  return t;
}
function krTel() {
  return typeof window < "u" && window.KR_TELLING && window.KR_TELLING.seg ? window.KR_TELLING : null;
}
function krTelStraat(e) {
  const t = krTel();
  if (t) for (const n of e) (n.sch == null && (n.sch = n.a), (n.a = +t.str[n.id] || 0));
  return e;
}
const KR_ADR = (() => {
    const e = new Map(),
      t = typeof document < "u" && document.getElementById("krAdr");
    if (t)
      for (const n of t.textContent.trim().split(`
`)) {
        const a = n.trim().split(" ");
        a.length === 2 && e.set(a[0], +a[1]);
      }
    return e;
  })(),
  KR_KNIP = new Set(["alfred-nichelsstraat"]);
function krMaakDelen(e) {
  const t = (o) => o[0].toFixed(5) + "," + o[1].toFixed(5),
    n = new Map(),
    a = (o, d) => (o.pg ? o.pg[d] : o.gen || 0),
    i = (o) => {
      if (!n.has(o)) {
        const d = new Map();
        for (const c of e) {
          const b = new Set();
          c.g.forEach((g, u) => {
            if (!(a(c, u) > o))
              for (const p of g) {
                const m = t(p);
                b.has(m) || (b.add(m), d.set(m, (d.get(m) || 0) + 1));
              }
          });
        }
        n.set(o, d);
      }
      return n.get(o);
    },
    s = (o, d) => {
      const c = (o[0] - d[0]) * 111320,
        b = (o[1] - d[1]) * 111320 * Math.cos((o[0] * Math.PI) / 180);
      return Math.hypot(b, c);
    },
    l = (o) => {
      let d = 0;
      for (let c = 1; c < o.length; c++) d += s(o[c - 1], o[c]);
      return d;
    },
    r = new Map();
  for (const o of e) {
    const d = [...new Set(o.g.map((u, p) => a(o, p)))].sort((u, p) => u - p),
      c = [];
    for (const u of d) {
      const p = o.g.filter((w, M) => a(o, M) === u),
        m = i(u),
        f = [];
      for (const w of p) {
        let M = [w[0]];
        for (let D = 1; D < w.length; D++) (M.push(w[D]), D < w.length - 1 && m.get(t(w[D])) > 1 && (f.push(M), (M = [w[D]])));
        M.length > 1 && f.push(M);
      }
      const h = [],
        k = (w) => {
          for (let M = 0; M < h.length; M++) if (s(h[M], w) < 40) return M;
          return (h.push(w), h.length - 1);
        };
      let j = [];
      const E = new Map();
      for (const w of f) {
        const M = k(w[0]),
          D = k(w[w.length - 1]),
          I = Math.min(M, D) + "-" + Math.max(M, D);
        if (!E.has(I)) {
          const B = { a: Math.min(M, D), b: Math.max(M, D), g: [] };
          (E.set(I, B), j.push(B));
        }
        E.get(I).g.push(w);
      }
      const y = (w) => Math.max(...w.g.map(l));
      for (let w = 0; w < j.length && j.length > 1; ) {
        const M = j[w];
        if (M.a === M.b || y(M) < 50) {
          ((j.find((I) => I !== M && (I.a === M.a || I.b === M.a || I.a === M.b || I.b === M.b)) || j.find((I) => I !== M)).g.push(...M.g),
            j.splice(w, 1),
            (w = 0));
          continue;
        }
        w++;
      }
      const x = p.flat(),
        T = x[0],
        A = x.reduce((w, M) => (s(T, M) > s(T, w) ? M : w), T),
        z = [A[0] - T[0], A[1] - T[1]],
        v = (w) => {
          const M = w.g.flat(),
            D = M[Math.floor(M.length / 2)];
          return (D[0] - T[0]) * z[0] + (D[1] - T[1]) * z[1];
        };
      j = j
        .map((w) => ({ gr: w, v: v(w) }))
        .sort((w, M) => w.v - M.v)
        .map((w) => w.gr);
      for (const w of j) c.push({ g: w.g, k: [h[w.a], h[w.b]] });
    }
    if (KR_KNIP.has(o.id)) {
      const u = o.g.map((x) => x.slice()),
        p = u.map((x, T) => T),
        m = (x) => (p[x] === x ? x : (p[x] = m(p[x])));
      for (let x = 0; x < u.length; x++)
        for (let T = x + 1; T < u.length; T++) {
          const A = u[x],
            z = u[T];
          [A[0], A[A.length - 1]].some((v) => [z[0], z[z.length - 1]].some((w) => s(v, w) < 8)) && (p[m(x)] = m(T));
        }
      const f = new Map();
      u.forEach((x, T) => {
        const A = m(T);
        (f.has(A) || f.set(A, []), f.get(A).push(x));
      });
      const h = o.g.flat(),
        k = h[0],
        j = h.reduce((x, T) => (s(k, T) > s(k, x) ? T : x), k),
        E = [j[0] - k[0], j[1] - k[1]],
        y = (x) => {
          const T = x.flat(),
            A = T[Math.floor(T.length / 2)];
          return (A[0] - k[0]) * E[0] + (A[1] - k[1]) * E[1];
        };
      c.length = 0;
      for (const x of [...f.values()].sort((T, A) => y(T) - y(A))) {
        const T = x.flat();
        c.push({ g: x, k: [T[0], T[T.length - 1]] });
      }
    }
    const b = c.map((u) => u.g.reduce((p, m) => p + l(m), 0)),
      g = b.reduce((u, p) => u + p, 0) || 1;
    r.set(
      o.id,
      c
        .map((u, p) => ({
          id: o.id + "~" + p,
          sid: o.id,
          nr: p + 1,
          g: u.g,
          k: u.k,
          len: b[p],
          sch: KR_ADR.has(o.id + "~" + p)
            ? KR_ADR.get(o.id + "~" + p)
            : Math.max(c.length > 1 ? 1 : 0, Math.round(((o.sch ?? o.a) * b[p]) / g)),
        }))
        .map((u) => ((u.a = krTel() ? +krTel().seg[u.id] || 0 : u.sch), u)),
    );
  }
  return r;
}
const KR_DELEN = krLui(() => krMaakDelen(KR_ALLE), new Map()),
  KR_DEEL = krLui(() => new Map([...KR_DELEN.values()].flat().map((e) => [e.id, e])), new Map());
function krDelen() {
  const e = {};
  for (const t of S.ronde.values()) t.jaar === JAAR && KR_DEEL.has(t.straat) && (e[t.straat] = t);
  return e;
}
function krDeelVan(e) {
  const t = krDelen();
  return (KR_DELEN.get(e) || []).filter((n) => t[n.id]).map((n) => ({ ...n, m: t[n.id] }));
}
function krAdrGedaan(e, t, n) {
  if (t[e.id]) return e.a;
  let a = 0;
  for (const i of KR_DELEN.get(e.id) || []) {
    const s = n[i.id];
    s && s.status !== "reserved" && (a += i.a);
  }
  return Math.min(a, e.a);
}
const krInfo = (e) => {
  const t = KR_DEEL.get(e);
  if (t) {
    const a = KR.byId.get(t.sid);
    return { n: a.n + " (deel " + t.nr + ")", a: t.a, deel: !0, s: a };
  }
  const n = KR.byId.get(e);
  return { n: n.n, a: n.a, s: n };
};
function krSegWeg(e) {
  const t = [];
  for (const n of e) for (const a of krDeelVan(n)) (S.ronde.delete(JAAR + "_" + a.id), t.push(["ronde", JAAR + "_" + a.id, null]));
  return t;
}
const KAL_TABS = [
  ["kalenders", "Verdeling"],
  ["ronde", "Kaart"],
];
function kalTabs(e) {
  return `<nav class="tabs" aria-label="Onderdelen kalenders">${KAL_TABS.map(([t, n]) => `<a href="#${t}" class="${t === e ? "on" : ""}">${esc(n)}</a>`).join("")}</nav>`;
}
((VIEWS.ronde = () => ({
  title: "Kalenderronde",
  actions: `<a class="btn" href="/kaart" target="_blank" rel="noopener" title="Kaart zonder aanmelden, om te delen">${ic("kaart")}Kaart openen</a>`,
  body() {
    const e = krMarks(),
      t = krDelen(),
      n = krRes(),
      a = Object.keys(n).length,
      i = KR_STREETS.length,
      s = Object.keys(e).length,
      l = i ? (s / i) * 100 : 0,
      r = KR_STREETS.reduce((u, p) => u + p.a, 0),
      o = KR_STREETS.reduce((u, p) => u + krAdrGedaan(p, e, t), 0),
      d = r ? (o / r) * 100 : 0,
      c = KR_WIJKEN.map((u) => {
        const p = KR_STREETS.filter((f) => f.w === u),
          m = p.filter((f) => e[f.id]);
        return { w: u, n: p.length, d: m.length, an: p.reduce((f, h) => f + h.a, 0), ad: p.reduce((f, h) => f + krAdrGedaan(h, e, t), 0) };
      }),
      b = (u, p, m) => `<div class="tile${m ? " " + m : ""}"><span class="lbl">${u}</span><span class="val">${p}</span></div>`,
      g = i - s - a;
    return (
      kalTabs("ronde") +
      `<div class="kr-tg"><div class="tiles kr-t5"><div class="tile kr-pct"><span class="lbl">Bedeeld</span><span class="val">${Math.round(d)}%</span><span class="kr-track" style="margin-top:8px" aria-hidden="true"><span style="width:${d}%"></span></span></div>${b("Bedeelde straten", krNum(s))}${b("Gereserveerd", krNum(a))}${b("Nog te doen", krNum(Math.max(0, g)))}</div></div>
  <div class="panel"><div class="kr-slot" id="krSlot"></div></div>
  <div class="panel"><div class="panel-h"><h2>Aangeduide straten</h2>${a ? `<span class="pill info">${a} gereserveerd</span>` : ""}<span class="grow"></span></div>${krHistory({ ...krAll(), ...krDelen() })}</div>`
    );
  },
})),
  (VIEWS.ronde.after = krAfter));
function krHistory(e) {
  const t = krHistSort(Object.values(e));
  return t.length
    ? `<div class="mlist" role="list">${t
        .map((a) => {
          const i = KR_DEEL.get(a.straat),
            s = KR.byId.get(i ? i.sid : a.straat);
          return `<div class="ml-row kr-mr" role="listitem"><button type="button" class="kr-mn" data-act="krToon" data-id="${esc(s.id)}"><span class="ml-m"><span class="ml-n"><b>${esc(s.n)}</b>${i ? ` <span class="pill neutral">deel ${i.nr}</span>` : ""}</span>
      <span class="ml-s">${esc(s.w)}<span class="ml-dot">·</span>${i ? "± " + i.a : s.a} adressen</span><span class="ml-s">${esc(krWie(a))}<span class="ml-dot">·</span>${esc(krDT(a.at))}</span></span>
      <span class="ml-r">${a.status === "reserved" ? '<span class="pill info">Gereserveerd</span>' : '<span class="pill ok">Gedaan</span>'}</span></button>
      ${canWrite ? `<button type="button" class="iconbtn2 kr-x" data-act="krWis" data-id="${esc(a.straat)}" aria-label="${esc(s.n)} terug op te doen zetten">${ic("x")}</button>` : ""}</div>`;
        })
        .join("")}</div>` +
        `<div class="tw dsk-only" style="max-height:440px"><table class="rcards kr-fix" data-main="0"><colgroup><col style="width:27%"><col style="width:11%"><col style="width:12%"><col style="width:8%"><col style="width:24%"><col style="width:14%"><col style="width:52px"></colgroup><thead><tr>${krTh("n", "Straat")}${krTh("s", "Status")}${krTh("w", "Deelgemeente")}${krTh("a", "Adressen", "num")}${krTh("d", "Door")}${krTh("t", "Wanneer")}<th></th></tr></thead><tbody>${t
          .map((a) => {
            const i = KR_DEEL.get(a.straat),
              s = KR.byId.get(i ? i.sid : a.straat);
            return `<tr><td><button type="button" class="kr-link" data-act="krToon" data-id="${esc(s.id)}" title="Toon op de kaart">${esc(s.n)}</button>${i ? ` <span class="pill neutral">deel ${i.nr}</span>` : ""}</td><td>${a.status === "reserved" ? '<span class="pill info">Gereserveerd</span>' : '<span class="pill ok">Gedaan</span>'}</td><td class="muted">${esc(s.w)}</td><td class="num">${i ? "± " + i.a : s.a}</td><td>${esc(krWie(a))}</td><td class="nowrap muted">${esc(krDT(a.at))}</td><td class="num"><button type="button" class="btn sm ghost danger" data-w data-act="krWis" data-id="${esc(a.straat)}" title="Terug op Te doen zetten" aria-label="${esc(s.n)} wissen">${ic("x")}</button></td></tr>`;
          })
          .join("")}</tbody></table></div>`
    : '<div class="empty">Nog geen straten aangeduid voor ' +
        JAAR +
        ". Tik een straat aan op de kaart en zet ze op Reserveren of Gedaan.</div>";
}
function krHost() {
  if (KR.host) return KR.host;
  const e = document.createElement("div");
  return (
    (e.className = "kr-host"),
    (e.innerHTML = `<div class="kr-map" id="krMap" role="application" aria-label="Kaart van de straten van Aalst-centrum, Gijzegem, Hofstade en Nieuwerkerken"></div>
  <div class="kr-search kr-si">${ic("search")}<input id="krQ" type="search" placeholder="Zoek een straat…" autocomplete="off" enterkeyhint="go" aria-label="Zoek een straat"><ul class="kr-sug" id="krSug" hidden></ul></div>
  <div class="kr-zoom"><button type="button" id="krZin" aria-label="Inzoomen">+</button><button type="button" id="krZout" aria-label="Uitzoomen">−</button><button type="button" id="krFit" aria-label="Hele kaart tonen" title="Hele kaart tonen">${ic("kaart")}</button></div>
  <section class="kr-card" id="krCard" hidden aria-labelledby="krCardT"><div class="kr-card-h"><div class="kr-card-t"><h3 id="krCardT"></h3><span id="krCardM"></span><button type="button" class="kr-link kr-wie" id="krWie" data-w hidden>Naam wijzigen</button><button type="button" class="kr-link kr-wie" id="krDeel" data-w hidden>Slechts een deel aanduiden</button></div><button type="button" class="btn ghost sm" id="krCardX" aria-label="Sluiten">${ic("x")}</button></div>
  <div class="kr-multi" id="krMulti" hidden></div>
  <div class="kr-seg" data-w role="group" aria-label="Status van de straat"><button type="button" id="krTodo" aria-pressed="true">Te doen</button><button type="button" id="krResBtn" aria-pressed="false">Reserveren</button><button type="button" id="krDone" aria-pressed="false">${KR_CHECK}Gedaan</button></div></section>`),
    krSugInit(e, (t) => {
      const n = krAll()[t.id];
      return n
        ? `<em class="${n.status === "reserved" ? "res" : "ok"}">${n.status === "reserved" ? "gereserveerd" + (n.by ? " · " + esc(n.by) : "") : "gedaan"}</em>`
        : "";
    }),
    (e.querySelector("#krZin").onclick = () => KR.map && KR.map.zoomIn()),
    (e.querySelector("#krZout").onclick = () => KR.map && KR.map.zoomOut()),
    (e.querySelector("#krFit").onclick = () => KR.map && KR.map.fitBounds(KR.bounds, { padding: [20, 20] })),
    (e.querySelector("#krCardX").onclick = () => krSelect(null)),
    e.querySelector("#krCard").addEventListener("click", (t) => {
      const n = t.target.closest("[data-krx]");
      n && (t.stopPropagation(), krToggle(n.dataset.krx));
    }),
    (e.querySelector("#krWie").onclick = () => {
      const t = KR.sel && krAll()[KR.sel];
      t && krKiesPersoon(KR.sel, t.status === "reserved" ? "reserved" : "done");
    }),
    (e.querySelector("#krDeel").onclick = () => {
      (KR.deel ? ((KR.deel = null), (KR.dsel = new Set())) : KR.sel && ((KR.deel = KR.sel), (KR.dsel = new Set()), krZoomTo(KR.sel)),
        KR.map && krStyleAll(),
        krCard());
    }),
    (e.querySelector("#krDone").onclick = () => krZet("done")),
    (e.querySelector("#krResBtn").onclick = () => krZet("reserved")),
    (e.querySelector("#krTodo").onclick = () => krZet("todo")),
    (KR.host = e),
    e
  );
}
function krInit() {
  const e = krHost();
  if (KR.map) return;
  if (!window.L) {
    e.querySelector("#krMap").innerHTML =
      '<div class="empty">De kaart kon niet laden. Controleer je internetverbinding en herlaad de pagina.</div>';
    return;
  }
  const t = L.map(e.querySelector("#krMap"), { zoomControl: !1, preferCanvas: !0, minZoom: 12, maxZoom: 19 });
  KR.map = t;
  const n = L.canvas({ tolerance: 10 });
  ((KR.renderer = n),
    (KR.bounds = L.latLngBounds(KR_STREETS.flatMap((i) => i.g.flat()))),
    t.setMaxBounds(KR.bounds.pad(0.3)),
    t.fitBounds(KR.bounds, { padding: [16, 16] }),
    setTimeout(() => {
      try {
        (t.invalidateSize(), t.fitBounds(KR.bounds, { padding: [16, 16] }));
      } catch {}
    }, 250),
    t.on("zoomend", () => krStyleAll()),
    t.attributionControl.setPrefix(!1),
    t.attributionControl.setPosition("bottomleft"));
  {
    const i = t.attributionControl.getContainer();
    (i.classList.add("kr-attr"),
      (i.title = "Bronnen van de kaart"),
      i.addEventListener("click", (s) => {
        s.target.closest("a") || i.classList.toggle("open");
      }));
  }
  t.attributionControl.addAttribution(
    '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>-bijdragers',
  );
  for (const i of KR_STREETS) {
    const s = L.polyline(krGeo(i.id), { renderer: n, weight: 4, lineCap: "round", lineJoin: "round" })
      .on("click", (l) => {
        (L.DomEvent.stopPropagation(l), krToggle(i.id));
      })
      .addTo(t);
    KR.lines.set(i.id, s);
  }
  ((KR.labelAt = new Map(
    KR_STREETS.map((i) => {
      let s = null,
        l = -1;
      for (const g of KR_VERB.size ? krGeo(i.id) : i.g)
        for (let u = 1; u < g.length; u++) {
          const p = t.project(g[u - 1], KR_LABEL_ZOOM),
            m = t.project(g[u], KR_LABEL_ZOOM),
            f = p.distanceTo(m);
          f > l && ((l = f), (s = [g[u - 1], g[u], p, m]));
        }
      if (!s) {
        const g = i.g[0][0];
        return [i.id, { at: g, angle: 0 }];
      }
      const [r, o, d, c] = s;
      let b = (Math.atan2(c.y - d.y, c.x - d.x) * 180) / Math.PI;
      return (b > 90 && (b -= 180), b < -90 && (b += 180), [i.id, { at: [(r[0] + o[0]) / 2, (r[1] + o[1]) / 2], angle: b, len: l }]);
    }),
  )),
    (KR.labels = L.layerGroup().addTo(t)),
    t.on("zoomend moveend", krLabels),
    krBg());
  const a = () => {
    KR.map && (krStyleAll(), krBgStyle());
  };
  (matchMedia("(prefers-color-scheme: dark)").addEventListener("change", a),
    new MutationObserver(a).observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }));
}
function krLabels() {
  !KR.labels ||
    KR.lblRaf ||
    (KR.lblRaf = requestAnimationFrame(() => {
      ((KR.lblRaf = 0), krLabelsNu());
    }));
}
function krLabelsNu() {
  if (!KR.labels) return;
  const e = KR.map,
    t = KR.lblM || (KR.lblM = new Map()),
    n = e.getZoom();
  if (KR.lblZ !== n) {
    for (const i of t.values()) KR.labels.removeLayer(i);
    (t.clear(), (KR.lblZ = n));
  }
  const a = new Map();
  if (n >= KR_LABEL_ZOOM) {
    const i = e.getBounds().pad(0.25),
      s = n >= 18 ? 11.5 : n >= 17 ? 10.5 : 9.5,
      l = s * 1.3,
      r = s * 0.58,
      o = Math.ceil(l * 2),
      d = new Map(),
      c = (l + 3) * (l + 3),
      b = (p) => {
        for (const m of p) {
          const f = Math.floor(m[0] / o),
            h = Math.floor(m[1] / o);
          for (let k = -1; k <= 1; k++)
            for (let j = -1; j <= 1; j++) {
              const E = d.get(f + k + "," + (h + j));
              if (E)
                for (const y of E) {
                  const x = m[0] - y[0],
                    T = m[1] - y[1];
                  if (x * x + T * T < c) return !1;
                }
            }
        }
        return !0;
      },
      g = (p) => {
        for (const m of p) {
          const f = Math.floor(m[0] / o) + "," + Math.floor(m[1] / o);
          let h = d.get(f);
          (h || d.set(f, (h = [])), h.push(m));
        }
      },
      u = [];
    for (const p of KR_STREETS) {
      const m = KR.labelAt.get(p.id);
      !m || !i.contains(m.at) || (typeof KR_VERB < "u" && KR_VERB.size && !krGeo(p.id).some((f) => f && f.length > 1)) || u.push([p, m]);
    }
    u.sort((p, m) => t.has(m[0].id) - t.has(p[0].id) || (m[1].len || 0) - (p[1].len || 0));
    for (const [p, m] of u) {
      const f = e.latLngToContainerPoint(m.at),
        h = p.n.length * r,
        k = (m.angle * Math.PI) / 180,
        j = Math.cos(k),
        E = Math.sin(k),
        y = Math.max(1, Math.round(h / l)),
        x = [];
      for (let T = 0; T <= y; T++) {
        const A = -h / 2 + (h * T) / y;
        x.push([f.x + j * A, f.y + E * A]);
      }
      b(x) && (g(x), a.set(p.id, s));
    }
  }
  for (const [i, s] of t) a.has(i) || (KR.labels.removeLayer(s), t.delete(i));
  for (const [i, s] of a) {
    if (t.has(i)) continue;
    const l = KR.byId.get(i),
      r = KR.labelAt.get(i);
    if (!l || !r) continue;
    const o = document.createElement("span");
    ((o.textContent = l.n), (o.style.transform = `rotate(${r.angle.toFixed(1)}deg)`), (o.style.fontSize = s + "px"));
    const d = L.tooltip({ permanent: !0, direction: "center", className: "kr-lbl", interactive: !1 }).setLatLng(r.at).setContent(o);
    (KR.labels.addLayer(d), t.set(i, d));
  }
}
function krStyleAll() {
  const e = krAll(),
    t = krVar("--kr-todo"),
    n = krVar("--good"),
    a = krVar("--info"),
    i = krVar("--accent"),
    s = krDikte(KR.map ? KR.map.getZoom() : 15);
  for (const [l, r] of KR.lines) {
    const o = KR.ss.has(l),
      d = e[l],
      c = d && d.status === "reserved",
      b = d && !c;
    r.setStyle({ color: b ? n : c ? a : o ? i : t, weight: d || o ? s[1] : s[0], opacity: 1 });
  }
  for (const l in e) {
    const r = KR.lines.get(l);
    r && r.bringToFront();
  }
  for (const l of KR.ss) {
    const r = KR.lines.get(l);
    r && r.bringToFront();
  }
  krSegTeken(e, { todo: t, dn: n, rs: a, sel: i, w: s });
}
function krSegTeken(e, t) {
  if (!KR.map) return;
  (KR.segLayer || (KR.segLayer = L.layerGroup().addTo(KR.map)), KR.segLayer.clearLayers());
  const n = krNulVul({ ...krDelen() });
  if (typeof KR_VERB < "u") for (const a in n) KR_VERB.has(a) && delete n[a];
  for (const a in n) {
    const i = KR_DEEL.get(a);
    !i ||
      KR.deel === i.sid ||
      e[i.sid] ||
      L.polyline(krDeelLijn(i), {
        renderer: KR.renderer,
        interactive: !1,
        weight: t.w[1],
        color: n[a].status === "reserved" ? t.rs : t.dn,
        lineCap: "round",
        opacity: 1,
      }).addTo(KR.segLayer);
  }
  try {
    krGatenTeken(e, n, t);
  } catch {}
  KR.deel && krdTeken(e, n, t);
}
function krCard() {
  const e = KR.host && KR.host.querySelector("#krCard");
  if (!e) return;
  const t = e.querySelector("#krMulti");
  if (KR.ss.size > 1) {
    const o = krAll(),
      d = [...KR.ss].filter((f) => KR.byId.has(f)),
      c = d.map((f) => KR.byId.get(f)),
      b = c.reduce((f, h) => f + h.a, 0),
      g = jaarCfg(JAAR).perDoos || 100,
      u = Math.ceil(b / g),
      p = d.map((f) => (o[f] ? (o[f].status === "reserved" ? "r" : "d") : "t")),
      m = (f) => p.every((h) => h === f);
    ((e.hidden = !1),
      e.classList.add("multi"),
      (e.querySelector("#krCardT").textContent = d.length + " straten geselecteerd"),
      (e.querySelector("#krCardM").textContent = "Tik een straat aan om ze toe te voegen, nog eens om ze weg te halen."),
      (e.querySelector("#krWie").hidden = !0),
      (t.hidden = !1),
      (t.innerHTML = `<div class="kr-sum"><div><b>${krNum(b)}</b><span>adressen</span></div><div><b>${krNum(u)}</b><span>${u === 1 ? "doos" : "dozen"}</span></div></div>
      <ul class="kr-ml">${c.map((f, h) => `<li><span class="kr-ml-n">${esc(f.n)}${o[f.id] ? `<small>${o[f.id].status === "reserved" ? "gereserveerd" : "gedaan"}</small>` : ""}</span><span class="kr-ml-a">${krNum(f.a)}</span></li>`).join("")}</ul>`),
      e.querySelector("#krDone").setAttribute("aria-pressed", String(m("d"))),
      e.querySelector("#krResBtn").setAttribute("aria-pressed", String(m("r"))),
      e.querySelector("#krTodo").setAttribute("aria-pressed", String(m("t"))));
    return;
  }
  (e.classList.remove("multi"), (t.hidden = !0), (t.innerHTML = ""));
  const n = e.querySelector("#krDeel");
  if (((n.hidden = !0), KR.deel && KR.byId.has(KR.deel))) {
    const o = KR.byId.get(KR.deel),
      d = KR_DELEN.get(o.id) || [],
      c = krDelen(),
      b = krAll()[o.id],
      g = d.filter((m) => KR.dsel.has(m.id)),
      u = g.map((m) => {
        const f = b || c[m.id];
        return f ? (f.status === "reserved" ? "r" : "d") : "t";
      }),
      p = (m) => g.length && u.every((f) => f === m);
    ((e.hidden = !1),
      (e.querySelector("#krCardT").textContent = o.n + " · deel aanduiden"),
      (e.querySelector("#krCardM").textContent = g.length
        ? `${g.length} van ${d.length} stukken gekozen · ± ${krAdr(g.reduce((m, f) => m + f.a, 0))}`
        : `Tik de stukken aan die je wil aanduiden. De straat is opgedeeld in ${d.length} stukken, van kruispunt tot kruispunt.`),
      (e.querySelector("#krWie").hidden = !0),
      (n.hidden = !1),
      (n.textContent = "Terug naar de hele straat"),
      e.querySelector("#krDone").setAttribute("aria-pressed", String(!!p("d"))),
      e.querySelector("#krResBtn").setAttribute("aria-pressed", String(!!p("r"))),
      e.querySelector("#krTodo").setAttribute("aria-pressed", String(!!p("t"))));
    return;
  }
  if (!KR.sel || !KR.byId.has(KR.sel)) {
    e.hidden = !0;
    return;
  }
  const a = KR.byId.get(KR.sel),
    i = krAll()[KR.sel],
    s = i && i.status === "reserved";
  ((e.hidden = !1),
    (e.querySelector("#krCardT").textContent = a.n),
    (e.querySelector("#krCardM").textContent =
      a.w + " · " + krAdr(a.a) + (i ? ` · ${s ? "gereserveerd" : "gedaan"} door ${krWie(i)} · ${krDT(i.at)}` : "")));
  const l = krDeelVan(KR.sel),
    r = (KR_DELEN.get(KR.sel) || []).length;
  if (!i && l.length) {
    const o = l.filter((b) => b.m.status !== "reserved").length,
      d = l.length - o,
      c = (b) => {
        const g = new Map();
        for (const u of l)
          if ((u.m.status === "reserved") == (b === "r")) {
            const p = krWie(u.m);
            g.set(p, (g.get(p) || 0) + 1);
          }
        return g.size === 1 ? " door " + [...g.keys()][0] : g.size ? " (" + [...g].map(([u, p]) => u + " " + p).join(", ") + ")" : "";
      };
    e.querySelector("#krCardM").textContent =
      a.w +
      " · " +
      krAdr(a.a) +
      ` · deels: ${[o ? o + " van " + r + " stukken gedaan" + c("d") : "", d ? d + " gereserveerd" + c("r") : ""].filter(Boolean).join(", ")}`;
  }
  (canWrite && r > 1 && ((n.hidden = !1), (n.textContent = l.length && !i ? "Delen bekijken of wijzigen" : "Slechts een deel aanduiden")),
    (e.querySelector("#krWie").hidden = !i),
    e.querySelector("#krDone").setAttribute("aria-pressed", String(!!i && !s)),
    e.querySelector("#krResBtn").setAttribute("aria-pressed", String(!!s)),
    e.querySelector("#krTodo").setAttribute("aria-pressed", String(!i)));
}
function krSelect(e) {
  (KR.deel && KR.deel !== e && ((KR.deel = null), (KR.dsel = new Set())),
    (KR.ss = new Set(e ? [e] : [])),
    (KR.sel = e || null),
    KR.map && krStyleAll(),
    krCard());
}
function krToggle(e) {
  (KR.deel && ((KR.deel = null), (KR.dsel = new Set()), (KR.ss = new Set())),
    KR.ss.has(e) ? KR.ss.delete(e) : KR.ss.add(e),
    (KR.sel = KR.ss.size === 1 ? [...KR.ss][0] : KR.ss.size ? e : null),
    KR.map && krStyleAll(),
    krCard());
}
function krZoomTo(e) {
  const t = KR.lines.get(e);
  t && KR.map && KR.map.fitBounds(t.getBounds(), { maxZoom: 17, paddingTopLeft: [40, 80], paddingBottomRight: [70, 200] });
}
function krAfter() {
  const e = $("#krSlot");
  if (
    e &&
    (e.appendChild(krHost()),
    KR.map ? KR.map.invalidateSize({ pan: !1 }) : krInit(),
    KR.map && (krStyleAll(), krLabels()),
    krCard(),
    KR.pending)
  ) {
    const t = KR.pending;
    ((KR.pending = null), krZoomTo(t), krSelect(t));
  }
}
function krGoto(e) {
  if (route() !== "ronde") {
    ((KR.pending = e), (location.hash = "ronde"));
    return;
  }
  ($("#krSlot").scrollIntoView({ block: "center", behavior: "smooth" }), krZoomTo(e), krSelect(e));
}
async function krZet(e, t = KR.sel) {
  if (KR.deel && t === KR.sel) return krZetDeel(e);
  if (t && KR_DEEL.has(t)) {
    if (e !== "todo" || !canWrite || KR.busy) return;
    ((KR.busy = !0), S.ronde.delete(JAAR + "_" + t), KR.map && krStyleAll(), krCard());
    try {
      await write("ronde", JAAR + "_" + t, null, { del: !0 });
    } catch {
    } finally {
      KR.busy = !1;
    }
    (KR.map && krStyleAll(), krCard());
    return;
  }
  if (KR.ss.size > 1) return krZetMeer(e);
  if (!t || !canWrite || KR.busy) return;
  const n = krAll()[t];
  if (e === "todo") {
    const a = krSegWeg([t]);
    if (!n && !a.length) return;
    ((KR.busy = !0), n && (S.ronde.delete(JAAR + "_" + t), a.push(["ronde", JAAR + "_" + t, null])), KR.map && krStyleAll(), krCard());
    try {
      await writeMany(a, () => {});
    } catch (i) {
      handleWriteError(i);
    } finally {
      KR.busy = !1;
    }
    (KR.map && krStyleAll(), krCard());
    return;
  }
  (n && (n.status === "reserved") == (e === "reserved")) || krKiesPersoon(t, e);
}
async function krZetMeer(e) {
  if (!canWrite || KR.busy) return;
  const t = [...KR.ss].filter((a) => KR.byId.has(a)),
    n = krAll();
  if (e === "todo") {
    const a = t.filter((s) => n[s]),
      i = krSegWeg(t);
    if (!a.length && !i.length) return;
    ((KR.busy = !0), a.forEach((s) => S.ronde.delete(JAAR + "_" + s)), KR.map && krStyleAll(), krCard());
    try {
      await writeMany([...a.map((s) => ["ronde", JAAR + "_" + s, null]), ...i], () => {});
    } catch (s) {
      handleWriteError(s);
    } finally {
      KR.busy = !1;
    }
    (KR.map && krStyleAll(), krCard());
    return;
  }
  krKiesPersoon(t, e);
}
function krLidVanNaam(e) {
  const t = norm(e);
  if (!t) return null;
  for (const n of S.leden.values())
    if (norm((n.voornaam || "") + " " + (n.naam || "")) === t || norm((n.naam || "") + " " + (n.voornaam || "")) === t) return n;
  return null;
}
function krKiesPersoon(e, t) {
  if (Array.isArray(e)) return krKiesPersoonMeer(e, t);
  const n = KR.byId.get(e);
  if (!n) return;
  const a = krAll()[e],
    i = t === "reserved",
    s = [
      ...new Set([
        ...ctx()
          .leden.filter((c) => c.categorie !== "Erewacht")
          .map((c) => naamVol(c).trim()),
        ...[...S.ronde.values()].map((c) => c.by).filter(Boolean),
      ]),
    ].sort((c, b) => c.localeCompare(b, "nl")),
    l = a && a.by ? a.by : ls.get("rondeWie", "") || krNaam();
  modal(
    n.n + (i ? " reserveren" : " bedeeld"),
    `<div class="fld"><label for="krWieIn">${i ? "Gereserveerd door" : "Bedeeld door"}</label><input id="krWieIn" list="krWieLijst" maxlength="60" autocomplete="off" placeholder="Begin te typen…" value="${esc(l)}"><datalist id="krWieLijst">${s.map((c) => `<option value="${esc(c)}"></option>`).join("")}</datalist></div>${krMeeVeld(a && a.mee)}<p class="err" id="krWieErr" hidden></p>`,
    `<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="krWieOk">${i ? "Reserveren" : "Op bedeeld zetten"}</button>`,
  );
  const r = $("#krWieIn"),
    o = $("#krWieErr");
  (krMeeInit(),
    setTimeout(() => {
      (r.focus(), r.select());
    }, 40));
  const d = async () => {
    const c = r.value.trim();
    if (!c) {
      ((o.textContent = "Geef een naam op."), (o.hidden = !1), r.focus());
      return;
    }
    const b = krLidVanNaam(c),
      g = krMeeWaarde(b ? naamVol(b) : c);
    (ls.set("rondeWie", c), closeModal(), (KR.busy = !0));
    const u = a && (a.status === "reserved") === i,
      p = {
        jaar: JAAR,
        straat: e,
        status: i ? "reserved" : "done",
        by: b ? naamVol(b).trim() : c,
        lidId: b ? b.id : null,
        ...(g && g.length ? { mee: g } : {}),
        at: u ? a.at : new Date().toISOString(),
        ...(u ? { gewijzigd: new Date().toISOString() } : {}),
      };
    (S.ronde.set(JAAR + "_" + e, { ...p, id: JAAR + "_" + e }), KR.map && krStyleAll(), krCard());
    let m = !1;
    try {
      (await write("ronde", JAAR + "_" + e, p), (m = !0));
      const f = krSegWeg([e]);
      f.length && (await writeMany(f, () => {}));
    } catch {
    } finally {
      KR.busy = !1;
    }
    (m && !i && p.lidId && typeof krDozenNa == "function" && setTimeout(() => krDozenNa([[p.lidId, [e]]]), 200),
      m && KR.sel === e && !KR.deel && ((KR.ss = new Set()), (KR.sel = null)),
      KR.map && krStyleAll(),
      krCard());
  };
  (($("#krWieOk").onclick = d),
    r.addEventListener("keydown", (c) => {
      c.key === "Enter" && (c.preventDefault(), d());
    }));
}
async function krZetDeel(e) {
  if (!canWrite || KR.busy) return;
  const t = KR.deel,
    n = [...KR.dsel];
  if (!n.length) {
    toast("Tik eerst een of meer stukken van de straat aan.", !0);
    return;
  }
  const a = krAll()[t],
    i = krDelen(),
    s = [];
  if (a) {
    for (const l of KR_DELEN.get(t) || [])
      if (!KR.dsel.has(l.id)) {
        const r = { ...stripId(a), straat: l.id, deel: !0 };
        (S.ronde.set(JAAR + "_" + l.id, { ...r, id: JAAR + "_" + l.id }), s.push(["ronde", JAAR + "_" + l.id, r]));
      }
    (S.ronde.delete(JAAR + "_" + t), s.push(["ronde", JAAR + "_" + t, null]));
  }
  if (e === "todo") {
    for (const l of n) i[l] && (S.ronde.delete(JAAR + "_" + l), s.push(["ronde", JAAR + "_" + l, null]));
    if (!s.length) return;
    ((KR.busy = !0), (KR.dsel = new Set()), KR.map && krStyleAll(), krCard());
    try {
      await writeMany(s, () => {});
    } catch (l) {
      handleWriteError(l);
    } finally {
      KR.busy = !1;
    }
    (KR.map && krStyleAll(), krCard());
    return;
  }
  krKiesPersoonMeer(n, e, s);
}
function krKiesPersoonMeer(e, t, n) {
  n = n || [];
  const a = t === "reserved",
    i = { ...krAll(), ...krDelen() },
    s = e.every((m) => KR_DEEL.has(m)),
    l = [
      ...new Set([
        ...ctx()
          .leden.filter((m) => m.categorie !== "Erewacht")
          .map((m) => naamVol(m).trim()),
        ...[...S.ronde.values()].map((m) => m.by).filter(Boolean),
      ]),
    ].sort((m, f) => m.localeCompare(f, "nl")),
    r = e.reduce((m, f) => m + krInfo(f).a, 0),
    o = a ? [] : [...new Set(e.map((m) => (i[m] && i[m].status === "reserved" ? i[m].by : "")).filter(Boolean))],
    d = !a && o.length > 1,
    c = a || e.some((m) => !(i[m] && i[m].status === "reserved" && i[m].by)),
    b = o.length === 1 ? o[0] : d ? "" : ls.get("rondeWie", "") || krNaam();
  modal(
    (s ? krInfo(e[0]).s.n + ": " + e.length + (e.length === 1 ? " stuk " : " stukken ") : e.length + " straten ") +
      (a ? "reserveren" : "bedeeld"),
    `<p style="margin:0;color:var(--muted)">${s ? "± " + krNum(r) + " adressen" : e.map((m) => esc(krInfo(m).n)).join(", ") + " · " + krNum(r) + " adressen"}</p><div class="fld"><label for="krWieIn">${a ? "Gereserveerd door" : "Bedeeld door"}</label><input id="krWieIn" list="krWieLijst" maxlength="60" autocomplete="off" placeholder="${d ? "Wie de straat reserveerde" : "Begin te typen…"}" value="${esc(b)}"><datalist id="krWieLijst">${l.map((m) => `<option value="${esc(m)}"></option>`).join("")}</datalist>${d ? `<span class="help">Gereserveerd door ${esc(o.join(", "))}. Laat leeg: elke straat krijgt de naam van wie ze reserveerde.</span>` : ""}</div>${krMeeVeld(
      (() => {
        const m = e.map((f) => JSON.stringify((i[f] && i[f].mee) || []));
        return m.every((f) => f === m[0]) ? JSON.parse(m[0]) : [];
      })(),
    )}<p class="err" id="krWieErr" hidden></p>`,
    `<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="krWieOk">${a ? "Reserveren" : "Op bedeeld zetten"}</button>`,
  );
  const g = $("#krWieIn"),
    u = $("#krWieErr");
  (krMeeInit(),
    setTimeout(() => {
      (g.focus(), g.select());
    }, 40));
  const p = async () => {
    const m = g.value.trim();
    if (!m && c) {
      ((u.textContent = "Geef een naam op."), (u.hidden = !1), g.focus());
      return;
    }
    const f = m ? krLidVanNaam(m) : null,
      h = krMeeWaarde(f ? naamVol(f) : m);
    (m && ls.set("rondeWie", m), closeModal(), (KR.busy = !0));
    const k = new Date().toISOString(),
      j = [
        ...n,
        ...krSegWeg(e.filter((E) => !KR_DEEL.has(E))),
        ...e.map((E) => {
          const y = i[E],
            x = y && (y.status === "reserved") === a,
            T = !m && y && y.status === "reserved" ? y : null,
            A = {
              jaar: JAAR,
              straat: E,
              status: a ? "reserved" : "done",
              by: T ? T.by : f ? naamVol(f).trim() : m,
              lidId: T ? T.lidId || null : f ? f.id : null,
              ...(() => {
                const z = h && h.length ? h : (T && T.mee) || [];
                return z.length ? { mee: z } : {};
              })(),
              at: x ? y.at : k,
              ...(x ? { gewijzigd: k } : {}),
              ...(KR_DEEL.has(E) ? { deel: !0 } : {}),
            };
          return (S.ronde.set(JAAR + "_" + E, { ...A, id: JAAR + "_" + E }), ["ronde", JAAR + "_" + E, A]);
        }),
      ];
    (s && (KR.dsel = new Set()), KR.map && krStyleAll(), krCard());
    try {
      if (
        (await writeMany(j, () => {}),
        toast(
          (s ? e.length + (e.length === 1 ? " stuk " : " stukken ") : e.length + " straten ") +
            (a ? "gereserveerd" : "op bedeeld gezet") +
            ".",
        ),
        !a && typeof krDozenNa == "function")
      ) {
        const E = new Map();
        for (const y of j) {
          const x = y[2];
          x && x.status === "done" && x.lidId && e.includes(x.straat) && (E.get(x.lidId) || E.set(x.lidId, []).get(x.lidId)).push(x.straat);
        }
        E.size && setTimeout(() => krDozenNa([...E.entries()]), 200);
      }
      s || ((KR.ss = new Set()), (KR.sel = null));
    } catch (E) {
      handleWriteError(E);
    } finally {
      KR.busy = !1;
    }
    (KR.map && krStyleAll(), krCard());
  };
  (($("#krWieOk").onclick = p),
    g.addEventListener("keydown", (m) => {
      m.key === "Enter" && (m.preventDefault(), p());
    }));
}
function krVraagNaam(e) {
  modal(
    "Wie ben je?",
    `<p style="margin:0;color:var(--muted)">Je naam staat bij de straten die je afwerkt. Zo weten de anderen wie waar liep. Hij wordt op dit toestel onthouden.</p>
  <div class="fld"><label for="krNaamIn">Naam</label><input id="krNaamIn" maxlength="40" placeholder="Bv. Jan of Ploeg 2" autocomplete="name" value="${esc(krNaam())}"></div>`,
    '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="krNaamOk">Opslaan</button>',
  );
  const t = $("#krNaamIn"),
    n = () => {
      const a = t.value.trim();
      if (!a) {
        t.focus();
        return;
      }
      (ls.set("rondeNaam", a), closeModal(), render(), e && e());
    };
  (($("#krNaamOk").onclick = n),
    t.addEventListener("keydown", (a) => {
      a.key === "Enter" && (a.preventDefault(), n());
    }));
}
const krFold = (e) => e.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(),
  KR_SORTED = krLui(() => [...KR_STREETS].sort((e, t) => e.n.localeCompare(t.n, "nl") || e.w.localeCompare(t.w, "nl")), []);
function krCloseSearch() {
  KR.sp && (KR.sp.querySelector("#krSpIn").blur(), (KR.sp.hidden = !0));
}
function krPick(e) {
  (krCloseSearch(), krZoomTo(e.id), krSelect(e.id));
}
function krWijk(e) {
  const t = KR_STREETS.filter((n) => n.w === e);
  !t.length ||
    !KR.map ||
    (KR.map.fitBounds(L.latLngBounds(t.flatMap((n) => n.g.flat())), { padding: [30, 30] }),
    $("#krSlot").scrollIntoView({ block: "center", behavior: "smooth" }));
}
function krWisAlles() {
  const e = { ...krAll(), ...krDelen() },
    t = Object.keys(e);
  t.length &&
    confirmBox(
      `Alle <b>${t.length}</b> aangeduide straten van ${JAAR} terug op Te doen zetten, voor iedereen? Dit kan je niet ongedaan maken.`,
      "Alles wissen",
      async () => {
        try {
          (await writeMany(
            t.map((n) => ["ronde", JAAR + "_" + n, null]),
            () => {},
          ),
            (KR.sel = null),
            KR.ss.clear(),
            toast(t.length + " straten gewist."));
        } catch (n) {
          handleWriteError(n);
        }
      },
    );
}
function krBgLaag(e, t) {
  const n = (g, u) => {
      const p = Math.max(-0.9999, Math.min(0.9999, Math.sin((g * Math.PI) / 180)));
      return [((u + 180) / 360) * 256, (0.5 - Math.log((1 + p) / (1 - p)) / (4 * Math.PI)) * 256];
    },
    a = (g) => {
      let u = 0;
      for (let p = 0, m = g.length - 2; p < g.length; m = p, p += 2) u += (g[m] - g[p]) * (g[m + 1] + g[p + 1]);
      return u;
    },
    s = {};
  for (const [g] of KR_BG_ORDER) {
    const u = new Map();
    for (const p of (e.L && e.L[g]) || []) {
      let m = 1e9,
        f = 1e9,
        h = -1e9,
        k = -1e9;
      const j = (Array.isArray(p) ? p : [p]).map((y, x) => {
        const T = krDecode(y),
          A = new Float64Array(T.length * 2);
        if (
          (T.forEach((z, v) => {
            const w = n(z[0], z[1]);
            ((A[v * 2] = w[0]),
              (A[v * 2 + 1] = w[1]),
              w[0] < m && (m = w[0]),
              w[0] > h && (h = w[0]),
              w[1] < f && (f = w[1]),
              w[1] > k && (k = w[1]));
          }),
          a(A) > 0 != (x === 0))
        ) {
          const z = new Float64Array(A.length);
          for (let v = 0; v < A.length; v += 2) ((z[v] = A[A.length - 2 - v]), (z[v + 1] = A[A.length - 1 - v]));
          return z;
        }
        return A;
      });
      if (!j.length) continue;
      const E = { b: [m, f, h, k], r: j, t: 0 };
      for (let y = Math.floor(m * 16); y <= Math.floor(h * 16); y++)
        for (let x = Math.floor(f * 16); x <= Math.floor(k * 16); x++) {
          const T = y * 65536 + x;
          let A = u.get(T);
          (A || u.set(T, (A = [])), A.push(E));
        }
    }
    s[g] = u;
  }
  let l = 0;
  const r = [];
  let o = !1;
  const d = () => {
      const g = r.shift();
      if (!g) {
        o = !1;
        return;
      }
      try {
        g();
      } catch {}
      setTimeout(d, 0);
    },
    c = L.GridLayer.extend({
      createTile(g, u) {
        const p = Math.min(2, window.devicePixelRatio || 1),
          m = document.createElement("canvas");
        return (
          (m.width = m.height = 256 * p),
          r.push(() => {
            const f = this._tiles && this._tiles[this._tileCoordsToKey(g)];
            if (!f || f.el !== m) {
              u(null, m);
              return;
            }
            (this._teken(m, g, p), u(null, m));
          }),
          o || ((o = !0), setTimeout(d, 0)),
          m
        );
      },
      _teken(g, u, p) {
        const m = g.getContext("2d"),
          f = Math.pow(2, u.z),
          h = u.x * 256,
          k = u.y * 256,
          j = this.kleur || {};
        m.setTransform(p, 0, 0, p, 0, 0);
        const E = (u.x * 256) / f,
          y = (u.y * 256) / f,
          x = ((u.x + 1) * 256) / f,
          T = ((u.y + 1) * 256) / f,
          A = Math.floor(E * 16),
          z = Math.floor(x * 16 - 1e-12),
          v = Math.floor(y * 16),
          w = Math.floor(T * 16 - 1e-12);
        for (const [M] of KR_BG_ORDER) {
          if (M === "bld" && u.z < KR_BLD_ZOOM) continue;
          const D = s[M];
          if (!D || !D.size) continue;
          const I = ++l;
          m.beginPath();
          let B = 0;
          for (let C = A; C <= z; C++)
            for (let O = v; O <= w; O++) {
              const N = D.get(C * 65536 + O);
              if (N)
                for (const R of N) {
                  if (R.t === I) continue;
                  R.t = I;
                  const K = R.b;
                  if (!(K[2] < E || K[0] > x || K[3] < y || K[1] > T)) {
                    B++;
                    for (const P of R.r) {
                      m.moveTo(P[0] * f - h, P[1] * f - k);
                      for (let V = 2; V < P.length; V += 2) m.lineTo(P[V] * f - h, P[V + 1] * f - k);
                      m.closePath();
                    }
                  }
                }
            }
          B && ((m.fillStyle = j[M] || "#ddd"), m.fill());
        }
      },
    });
  return new c({ pane: t, tileSize: 256, updateWhenZooming: !1, keepBuffer: 3, maxZoom: 20 });
}
const KR_BLD_ZOOM = 15,
  KR_BG_ORDER = [
    ["green", "--krb-green"],
    ["water", "--krb-water"],
    ["road", "--krb-road"],
    ["rail", "--krb-rail"],
    ["bld", "--krb-bld"],
  ];
function krBg() {
  KR.bgLoading ||
    KR.bg ||
    !KR.map ||
    ((KR.bgLoading = !0),
    fetch("kaart.json?v=0a915802ec")
      .then((e) => {
        if (!e.ok) throw new Error(e.status);
        return e.json();
      })
      .then((e) => {
        const t = KR.map;
        ((t.createPane("krBg").style.zIndex = 300),
          (t.createPane("krBld").style.zIndex = 310),
          (KR.bg = { groups: {}, src: e.src || "", laag: krBgLaag(e, "krBg") }),
          krBgStyle(!0),
          KR.bg.laag.addTo(t),
          t.attributionControl.addAttribution("GRB © Digitaal Vlaanderen"),
          krGrens(t),
          t.on("zoomend", krBgZoom),
          krBgStyle());
      })
      .catch(() => {
        KR.bgLoading = !1;
      }));
}
function krGrens(e) {
  if (!document.getElementById("krGrens")) return;
  const n = KR_GRENS;
  if (!n.length) return;
  e.createPane("krMask").style.zIndex = 330;
  const a = L.canvas({ pane: "krMask", padding: 0.5 }),
    i = [
      [52.5, 2],
      [52.5, 6.5],
      [49.5, 6.5],
      [49.5, 2],
    ];
  ((KR.bg.mask = L.polygon([i, ...n], { renderer: a, pane: "krMask", interactive: !1, stroke: !1, fillOpacity: 1 }).addTo(e)),
    (KR.bg.grens = L.polyline(
      n.map((s) => s.concat([s[0]])),
      { renderer: a, pane: "krMask", interactive: !1, weight: 1.5, dashArray: "6 5", opacity: 1 },
    ).addTo(e)));
}
function krBgZoom() {}
function krBgStyle(e) {
  if (KR.bg) {
    if (KR.bg.laag) {
      const t = {};
      for (const [n, a] of KR_BG_ORDER) t[n] = krVar(a);
      ((KR.bg.laag.kleur = t), !e && KR.bg.laag._map && KR.bg.laag.redraw());
    }
    (KR.bg.mask && KR.bg.mask.setStyle({ fillColor: krVar("--kr-out") }),
      KR.bg.grens && KR.bg.grens.setStyle({ color: krVar("--kr-grens") }));
  }
}
const SP_STOP = new Set([
    "bvba",
    "sprl",
    "groep",
    "group",
    "cafe",
    "bierhuis",
    "brouwerij",
    "services",
    "kantoor",
    "renovatie",
    "renovaties",
    "advocaat",
    "advocatenkantoor",
    "hotel",
    "aalst",
    "sponsoring",
    "sponsering",
    "kalender",
    "brandweer",
    "boomkwekerijen",
    "zakenkantoor",
    "dakwerken",
    "onderdelen",
    "auto",
  ]),
  SP_DOM = new Set([
    "gmail",
    "hotmail",
    "outlook",
    "live",
    "telenet",
    "skynet",
    "yahoo",
    "icloud",
    "proximus",
    "zonezuidoost",
    "msn",
    "scarlet",
  ]),
  spNaam = (e) => (e && (e.weergave || e.bedrijf)) || "";
function spToks(e) {
  const t = [],
    n = (l) =>
      norm(l)
        .replace(/[^a-z0-9]+/g, " ")
        .trim();
  for (const l of [e.bedrijf, e.weergave])
    for (const r of n(l).split(" ")) r.length >= 4 && !SP_STOP.has(r) && t.push({ t: r, g: r.length });
  for (const l of [e.bedrijf, e.weergave]) {
    const r = n(l)
      .replace(/\b(bv|nv|bvba|vzw|comm\.?v)\b/g, "")
      .trim();
    r.split(" ").length > 1 && r.length >= 6 && t.push({ t: r, g: r.length + 4 });
  }
  const a = n((e.voornaam || "") + " " + (e.naam || ""));
  a.split(" ").length > 1 && t.push({ t: a, g: a.length + 4 });
  const i = n(e.naam);
  i.length >= 4 && i.split(" ").length > 1 && t.push({ t: i, g: i.length });
  const s = (/@([^.@\s]+)\./.exec(String(e.email || "")) || [])[1];
  return (s && s.length >= 5 && !SP_DOM.has(s.toLowerCase()) && t.push({ t: s.toLowerCase(), g: s.length, dom: !0 }), t);
}
function spScore(e, t, n, a) {
  let i = 0;
  for (const s of e) {
    if (s.dom) {
      a.includes(s.t) && (i += s.g);
      continue;
    }
    (s.t.includes(" ") ? (" " + t + " ").includes(" " + s.t + " ") : n.some((l) => l === s.t || (s.t.length >= 6 && l.startsWith(s.t)))) &&
      (i += s.g);
  }
  return i;
}
function spKoppel(e) {
  const t = [...S.sponsors.values()].map((s) => ({ s, T: spToks(s) })),
    n = new Map(),
    a = [],
    i = (s, l, r) => {
      const o = n.get(s.id) || { som: 0, L: [] };
      ((o.som += l.bedrag), o.L.push({ ...l, _hoe: r }), n.set(s.id, o));
    };
  for (const s of e.boek) {
    if (s.sponsorId) {
      s.sponsorId !== "-" && S.sponsors.has(s.sponsorId) && s.richting !== "uit" && i(S.sponsors.get(s.sponsorId), s, "manueel");
      continue;
    }
    if (s.categorie !== "Sponsoring" || s.richting === "uit" || String(s.datum || "") < JAAR + "-06-01") continue;
    const l = (s._m + " " + s._p).replace(/[^a-z0-9]+/g, " ").trim(),
      r = l.split(" "),
      o = l.replace(/ /g, "");
    let d = null,
      c = 0,
      b = !1;
    for (const g of t) {
      let u = spScore(g.T, l, r, o);
      u && (Math.abs(num(g.s.bedrag) - s.bedrag) < 0.01 && (u += 3), u > c ? ((d = g), (c = u), (b = !1)) : u === c && (b = !0));
    }
    d && !b ? i(d.s, s, "automatisch") : a.push(s);
  }
  return { per: n, los: a };
}
function sponsorOntvangen(e, t) {
  const n = (t._spk = t._spk || spKoppel(t)).per.get(e.id);
  return n ? n.som : 0;
}
VIEWS.sponsors = () => ({
  title: "Sponsors",
  sub: "Sponsorbeheer",
  actions: '<button class="btn primary" data-w data-act="nieuweSponsor">' + ic("plus") + "Nieuwe sponsor</button>",
  body() {
    const e = ctx();
    e._spk = spKoppel(e);
    const t = norm(UI.spQ),
      n = UI.spSort || { k: "bedrijf", d: 1 },
      a = (p) => ((p.naturaJaren || []).includes(JAAR) ? Math.max(sponsorOntvangen(p, e), num(p.bedrag)) + 0.001 : sponsorOntvangen(p, e));
    let i = [...S.sponsors.values()].sort(
      (p, m) =>
        (n.k === "bedrag" ? num(p.bedrag) - num(m.bedrag) : n.k === "ontv" ? a(p) - a(m) : 0) * n.d ||
        (n.k === "bedrijf" ? n.d : 1) * spNaam(p).localeCompare(spNaam(m), "nl"),
    );
    const s = (p, m, f = "") =>
      `<th class="${f} sortable${n.k === p ? " sorted" : ""}" data-act="spSort" data-v="${p}" aria-sort="${n.k === p ? (n.d > 0 ? "ascending" : "descending") : "none"}">${m}<span class="arr">${n.k === p ? (n.d > 0 ? "▲" : "▼") : ""}</span></th>`;
    t && (i = i.filter((p) => norm(Object.values(p).join(" ")).includes(t)));
    const l = [...S.sponsors.values()].filter((p) => !spStop(p)).reduce((p, m) => p + num(m.bedrag), 0),
      r = (e._spk = spKoppel(e)),
      o = [...r.per.values()].reduce((p, m) => p + m.som, 0),
      d = r.los.reduce((p, m) => p + m.bedrag, 0),
      b = [...S.sponsors.values()]
        .filter((p) => !r.per.has(p.id) && !(p.naturaJaren || []).includes(JAAR) && !spStop(p))
        .reduce((p, m) => p + num(m.bedrag), 0),
      g = (p, m, f) =>
        spStop(p)
          ? `<span class="badge badge--neutral" title="Geen sponsor in ${JAAR}">Gestopt</span>`
          : f
            ? '<span class="badge badge--neutral" title="Voldaan in natura">In natura</span>'
            : m && m >= num(p.bedrag) - 0.01
              ? '<span class="badge badge--success" title="Ontvangen: ' + eur(m) + '">Betaald</span>'
              : m
                ? '<span class="badge badge--info" title="Ontvangen: ' + eur(m) + " van " + eur(num(p.bedrag)) + '">Deels</span>'
                : '<span class="badge badge--danger" title="Nog niets ontvangen">Open</span>',
      u = '<span class="dt-leeg" aria-label="niet ingevuld">—</span>';
    return `<div class="stat-grid"><div class="stat-card"><span class="stat-card__label">Sponsors</span><span class="stat-card__value">${[...S.sponsors.values()].filter((p) => !spStop(p)).length}</span></div><div class="stat-card"><span class="stat-card__label">Afgesproken bedragen</span><span class="stat-card__value">${eur(l)}</span></div><div class="stat-card stat-card--positive"><span class="stat-card__label">Ontvangen</span><span class="stat-card__value">${eur(o)}</span></div></div>
  <div class="data-panel"><div class="toolbar"><label class="search-field"><span class="sr-only">Zoek op sponsor of contactpersoon</span>${ic("search")}<input id="spQ" type="search" data-live data-input="spQ" placeholder="Zoek op sponsor of contactpersoon" value="${esc(UI.spQ)}" autocomplete="off"></label></div>
  <div class="mlist" role="list">${
    i
      .map((p) => {
        const m = sponsorOntvangen(p, e),
          f = (p.naturaJaren || []).includes(JAAR),
          h = [p.voornaam, p.naam].filter(Boolean).join(" ");
        return `<button type="button" class="ml-row" role="listitem" data-act="toonSponsor" data-id="${esc(p.id)}"><span class="ml-m"><span class="ml-n"><b${spStop(p) ? ' class="muted"' : ""}>${esc(spNaam(p))}</b></span><span class="ml-s">${num(p.bedrag) ? eur(num(p.bedrag)) : "geen bedrag"}${h ? '<span class="ml-dot">·</span>' + esc(h) : ""}</span></span>
      <span class="ml-r">${g(p, m, f)}</span><span class="ml-chev" aria-hidden="true">›</span></button>`;
      })
      .join("") || '<div class="empty">Geen sponsors.</div>'
  }</div>
  <div class="tw dsk-only"><table class="data-table sp-table"><thead><tr>${s("bedrijf", "Bedrijf")}<th>Contactpersoon</th><th>E-mail</th><th>Telefoon</th><th>KBO-nr.</th>${s("bedrag", "Bedrag", "num")}${s("ontv", "Status")}</tr></thead><tbody>
  ${
    i
      .map((p) => {
        const m = sponsorOntvangen(p, e),
          f = [p.voornaam, p.naam].filter(Boolean).join(" ");
        return `<tr class="click" data-act="toonSponsor" data-id="${esc(p.id)}"><td><span class="dt-id">${esc(spNaam(p))}</span>${p.weergave && p.bedrijf && norm(p.weergave) !== norm(p.bedrijf) ? `<span class="dt-sub">${esc(p.bedrijf)}</span>` : ""}</td><td>${f ? esc(f) : u}</td><td class="dt-trunc dt-muted"${p.email ? ` title="${esc(p.email)}"` : ""}>${p.email ? esc(p.email) : u}</td><td class="nowrap dt-muted">${p.telefoon ? esc(p.telefoon) : u}</td><td class="muted">${p.kbo ? esc(p.kbo) : u}</td><td class="num">${eur(num(p.bedrag))}</td><td>${g(p, m, (p.naturaJaren || []).includes(JAAR))}</td></tr>`;
      })
      .join("") || '<tr><td colspan="7" class="empty">Geen sponsors.</td></tr>'
  }
  </tbody></table></div></div>
  ${
    r.los.length
      ? `<div class="panel"><div class="panel-h"><h2>Sponsorbetalingen zonder sponsor in de lijst</h2><span class="grow"></span><span class="muted small">${r.los.length} · ${eur(d)}</span></div>
   <div class="panel-b" style="padding-bottom:0"><p class="muted small" style="margin:0">Transacties met categorie Sponsoring sinds 1 juni ${JAAR} die niet automatisch aan een sponsor gekoppeld konden worden. Wijs ze toe aan een sponsor, voeg de sponsor toe, of duid aan dat het geen sponsorbetaling is.</p></div>
   <div class="tw"><table class="rcards" data-main="1"><thead><tr><th>Datum</th><th>Van</th><th>Mededeling</th><th class="num">Bedrag</th><th></th></tr></thead><tbody>
   ${r.los
     .map(
       (
         p,
       ) => `<tr><td class="nowrap">${fmtDate(p.datum)}</td><td><b>${esc(p.partij || "")}</b></td><td class="trunc">${esc(p.mededeling || "")}</td><td class="num in nowrap">${eur(p.bedrag)}</td>
    <td class="nowrap" style="text-align:right"><button class="btn sm" data-act="toonBoeking" data-id="${esc(p.id)}">Transactie</button>${canWrite ? ` <button class="btn sm primary" data-act="spToewijzen" data-id="${esc(p.id)}">Toewijzen</button> <button class="btn sm" data-act="spVanBoeking" data-id="${esc(p.id)}">${ic("plus")}Sponsor</button>` : ""}</td></tr>`,
     )
     .join("")}</tbody></table></div></div>`
      : ""
  }`;
  },
});
const BK_PUBLIEK = "/banket",
  BK_FORM = "https://docs.google.com/forms/d/1L-eZqLg67w6InWQzEeV6x0EhRRF8_Ro-pPCKOS8CTyo/edit#responses",
  bkCfg = () =>
    Object.assign(
      { prijs: 65, deadline: "1 december", datum: JAAR + "-12-12", uur: "19u00", locatie: "Feestzaal De Snip, Beugemstraat 9, Moorsel" },
      S.config.get("banket") || {},
    ),
  bkMenu = (e) => (norm(e).includes("veg") ? "Vegetarisch" : "Vlees en vis"),
  bkDue = (e) =>
    r2(
      (e.personen === 2 ? 2 : 1) * (e.prijsPP != null && e.prijsPP !== "" ? num(e.prijsPP) : num(bkCfg().prijs)) -
        (Array.isArray(e.tegoed) ? e.tegoed.reduce((t, n) => t + num(n.bedrag), 0) : 0),
    ),
  bkToks = (e) =>
    norm(e)
      .split(/[^a-z0-9]+/)
      .filter((t) => t.length >= 3);
function bkLijst() {
  return [...S.banket.values()].filter((e) => Number(e.jaar) === JAAR);
}
function bkBetaling(e, t) {
  const n = bkDue(e);
  if (e.betaald === "OK") return { ok: !0, bedrag: n, bron: "Manueel op betaald gezet" };
  if (e.betaald === "NOK") return { ok: !1, bedrag: 0, bron: "Manueel op niet betaald gezet" };
  const a = [...(Array.isArray(e.betalingen) ? e.betalingen : []), e.betaling].filter((r) => r && r.status === "SUCCEEDED");
  if (a.length) {
    const r = a.reduce((u, p) => u + (Number(p.bedrag) > 0 ? Number(p.bedrag) : n), 0),
      o = String(a[a.length - 1].betaaldOp || "").slice(0, 10),
      d = "Online betaald met Bancontact" + (a.length > 1 ? " (" + a.length + " betalingen)" : "") + (o ? " op " + fmtDate(o) : "");
    if (r >= n - 0.01) return { ok: !0, bedrag: n, bron: d };
    const c = bkToks(e.naam),
      b = c.length
        ? t.boek.filter(
            (u) =>
              u.richting !== "uit" &&
              !u.bulkVan &&
              !u.bulk &&
              String(u.datum || "") >= o &&
              (u.categorie === "Banket" || u._m.includes("banket")) &&
              c.every((p) => (u._m + " " + u._p).includes(p)),
          )
        : [],
      g = r2(r + b.reduce((u, p) => u + p.bedrag, 0));
    return {
      ok: g >= n - 0.01,
      deel: g < n - 0.01,
      bedrag: g,
      boekingen: b,
      bron:
        d + (b.length ? " + overschrijving " + b.map((u) => fmtDate(u.datum)).join(", ") : "") + (g < n - 0.01 ? " (" + eur(r) + ")" : ""),
    };
  }
  const i = bkToks(e.naam);
  if (!i.length) return { ok: !1, bedrag: 0, bron: "" };
  const s = t.boek.filter(
      (r) =>
        r.richting !== "uit" && (r.categorie === "Banket" || r._m.includes("banket")) && i.every((o) => (r._m + " " + r._p).includes(o)),
    ),
    l = r2(s.reduce((r, o) => r + o.bedrag, 0));
  return {
    ok: l > 0 && l >= n - 0.01,
    deel: l > 0 && l < n - 0.01,
    bedrag: l,
    boekingen: s,
    bron: s.length ? "Betaling " + s.map((r) => fmtDate(r.datum)).join(", ") : "",
  };
}
function bkLid(e) {
  const t = bkToks(e.naam);
  return (
    (t.length &&
      [...S.leden.values()].find((n) => {
        const a = bkToks(naamVol(n));
        return a.length && a.every((i) => t.includes(i));
      })) ||
    null
  );
}
function bkEpc(e, t) {
  const n = cfg(),
    a = (n.rekeningnummer || "BE43 9730 6810 0401").replace(/\s/g, "").toUpperCase(),
    i =
      String(e || "")
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .replace(/[^A-Za-z0-9 .,'\-\/]/g, " ")
        .replace(/\s+/g, " ")
        .trim() +
      " Banket " +
      JAAR,
    s = [
      "BCD",
      "002",
      "1",
      "SCT",
      "",
      (n.vereniging || "Vriendenkring Brandweer Hoofdpost Aalst").slice(0, 70),
      a,
      "EUR" + Number(t).toFixed(2),
      "",
      "",
      i.slice(0, 140),
      "",
    ].join(`
`);
  let l = "";
  if (window.qrcode) {
    const r = qrcode(0, "M");
    (r.addData(s), r.make(), (l = r.createSvgTag({ cellSize: 4, margin: 2, scalable: !0 })));
  }
  return { iban: a, med: i, svg: l };
}
function bkRows() {
  const e = ctx();
  return bkLijst()
    .map((t) => ({ r: t, p: bkBetaling(t, e), due: bkDue(t), lid: bkLid(t) }))
    .sort((t, n) => (t.r.naam || "").localeCompare(n.r.naam || "", "nl"));
}
function bkTable() {
  const e = norm(UI.bkQ || ""),
    t = UI.bkF || "alle";
  let n = bkRows();
  (e && (n = n.filter((s) => norm([s.r.naam, s.r.opmerking, s.r.menu1, s.r.menu2].join(" ")).includes(e))),
    t === "open"
      ? (n = n.filter((s) => !s.p.ok))
      : t === "ok"
        ? (n = n.filter((s) => s.p.ok))
        : t === "veg" && (n = n.filter((s) => s.r.menu1 === "Vegetarisch" || (s.r.personen === 2 && s.r.menu2 === "Vegetarisch"))));
  const a = n.reduce((s, l) => s + (l.r.personen === 2 ? 2 : 1), 0);
  UI.bkSort === "cat" &&
    (n = [...n].sort(
      (s, l) =>
        String((s.lid && s.lid.categorie) || "~").localeCompare(String((l.lid && l.lid.categorie) || "~"), "nl") ||
        (s.r.naam || "").localeCompare(l.r.naam || "", "nl"),
    ));
  const i = (s, l) =>
    `<th><button type="button" class="thsort" data-bksort="${s}" title="Sorteren op ${l.toLowerCase()}">${l} <span>${(UI.bkSort || "naam") === s ? "▲" : ""}</span></button></th>`;
  return `<div class="tw"><table class="rcards"><thead><tr>${i("naam", "Naam")}<th>Formule</th>${i("cat", "Categorie")}<th>Menu</th><th>Opmerking</th><th class="num">Bedrag</th><th>Betaling</th></tr></thead><tbody>
  ${
    n
      .map((s) => {
        const l = s.r,
          r = l.personen === 2 ? esc(l.menu1) + " + " + esc(l.menu2 || "?") : esc(l.menu1),
          o = s.p.ok
            ? `<span class="pill ok" title="${esc(s.p.bron)}">Betaald</span>`
            : s.p.deel
              ? `<span class="pill warn" title="${esc(s.p.bron)}">Deels: ${eur(s.p.bedrag)}</span>`
              : '<span class="pill nok">Open</span>';
        return `<tr class="click" data-act="bkToon" data-id="${esc(l.id)}"><td><b>${esc(l.naam)}</b>${s.lid ? "" : '<div class="small muted">niet gevonden in ledenlijst</div>'}</td><td class="nowrap">${l.personen === 2 ? "Met partner" : "Alleen"}</td><td class="nowrap">${s.lid && s.lid.categorie ? esc(s.lid.categorie) : '<span class="muted">–</span>'}</td><td>${r}</td><td class="trunc">${esc(l.opmerking || "")}</td><td class="num">${eur(s.due)}</td><td>${o}</td></tr>`;
      })
      .join("") ||
    '<tr><td colspan="7" class="empty">Nog geen inschrijvingen' + (e || t !== "alle" ? " voor deze filter" : "") + ".</td></tr>"
  }
  </tbody></table></div>`;
}
VIEWS.banket = () => ({
  title: "Banket " + JAAR,
  sub: "Inschrijvingen en betalingen",
  actions: `<a class="btn" href="${BK_PUBLIEK}" target="_blank" rel="noopener" title="Openbare inschrijfpagina, om te delen met de leden (${esc(insStatus(bkCfg(), JAAR + "-12-01").label)})">${ic("link")}Inschrijfpagina${insPill(insStatus(bkCfg(), JAAR + "-12-01"))}</a><button class="btn primary" data-w data-act="bkNieuw">${ic("plus")}Nieuwe inschrijving</button><button class="btn iconbtn" data-act="bkInst" aria-label="Instellingen banket" title="Instellingen banket">${ic("instellingen")}</button>`,
  body() {
    const e = bkRows(),
      t = bkCfg(),
      n = e.reduce((c, b) => c + bkN(b.r), 0);
    let a = 0,
      i = 0;
    for (const { r: c } of e) (c.menu1 === "Vegetarisch" ? i++ : a++, c.personen === 2 && (c.menu2 === "Vegetarisch" ? i++ : a++));
    const s = e.reduce((c, b) => c + b.due, 0),
      l = e.reduce((c, b) => c + Math.min(b.p.bedrag || 0, b.due), 0),
      r = e.filter((c) => !c.p.ok).length,
      o = ctx()
        .boek.filter((c) => c.categorie === "Banket" && c.richting !== "uit")
        .reduce((c, b) => c + b.bedrag, 0),
      d = UI.bkF || "alle";
    return `<div class="tiles"><div class="tile hero"><span class="lbl">Personen</span><span class="val">${n}</span></div>
   <div class="tile"><span class="lbl">Nog open</span><span class="val" style="color:var(--accent)">${eur(Math.max(0, s - l))}</span></div>
   <div class="tile"><span class="lbl">Te ontvangen</span><span class="val">${eur(s)}</span></div>
   <div class="tile"><span class="lbl">Betaald</span><span class="val in">${eur(l)}</span></div></div>
  
  <div class="bar"><div class="search">${ic("search")}<input id="bkQ" data-live data-input="bkQ" placeholder="Zoek op naam of opmerking" value="${esc(UI.bkQ || "")}"></div>
   <div class="seg">${[
     ["alle", "Alle"],
     ["open", "Open"],
     ["ok", "Betaald"],
   ]
     .map(([c, b]) => `<button type="button" data-act="bkF" data-v="${c}" class="${d === c ? "on" : ""}">${b}</button>`)
     .join("")}</div></div>
  <div class="panel" id="bkList">${bkTable()}</div>`;
  },
});
const INS_MAAND = [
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
  insTot = (e, t) => (/^\d{4}-\d{2}-\d{2}$/.test(String(e.inschrijvenTot || "")) ? e.inschrijvenTot : t),
  insTekst = (e) => {
    const [t, n, a] = e.split("-").map(Number);
    return a + " " + INS_MAAND[n - 1];
  };
function insStatus(e, t) {
  const n = insTot(e, t),
    a = e.open !== !1 && todayISO() <= n;
  return { open: a, tot: n, label: a ? "open t.e.m. " + insTekst(n) : e.open === !1 ? "gesloten" : "afgesloten sinds " + insTekst(n) };
}
const insPill = (e) => {
  const t = e.open ? "open" : /^gesloten/.test(e.label) ? "dicht" : "verlopen";
  return `<span class="spi-dot ${t}" title="Inschrijvingen ${e.label}">${t === "open" ? "Open" : t === "dicht" ? "Gesloten" : "Afgelopen"}</span>`;
};
function insVelden(e, t, n) {
  const a = insTot(e, t),
    i = spiStatus(e.open !== !1, a, "Leden");
  return `<div class="full spi-st" id="insSt" data-k="${i.k}"><div class="spi-st-r"><label class="spi-sw" for="insOpen"><input type="checkbox" id="insOpen" role="switch"${e.open !== !1 ? " checked" : ""}${n}><span class="spi-sw-t" aria-hidden="true"></span><b>Inschrijfpagina open</b></label>
   <div class="spi-st-d"><label for="insTot">Open tot en met</label><input id="insTot" type="date" value="${esc(a)}"${n}></div></div><div class="spi-st-i" id="insStI">${i.html}</div></div>`;
}
const insLees = () => ({ inschrijvenTot: $("#insTot").value, open: $("#insOpen").checked });
function bkInst() {
  const e = bkCfg(),
    t = canWrite ? "" : " disabled",
    n = ctx()
      .boek.filter((i) => i.categorie === "Banket" && i.richting !== "uit")
      .reduce((i, s) => i + s.bedrag, 0);
  modal(
    "Instellingen banket",
    `<form id="fBkI2" class="form">${insVelden(e, JAAR + "-12-01", t)}${fld("bkP", "Deelnameprijs per persoon (€)", inp("bkP", e.prijs, 'inputmode="decimal"' + t))}${fld("bkDt", "Datum banket", `<input id="bkDt" type="date" value="${esc(e.datum || "")}"${t}>`)}</form>`,
    `<button class="btn" data-act="closeModal">${canWrite ? "Annuleren" : "Sluiten"}</button>${canWrite ? '<button class="btn primary" id="bkIOk">Bewaren</button>' : ""}`,
  );
  const a = $("#bkIOk");
  a &&
    (a.onclick = async () => {
      const i = insLees(),
        s = {
          prijs: num($("#bkP").value) || 65,
          deadline: /^\d{4}-\d{2}-\d{2}$/.test(i.inschrijvenTot) ? insTekst(i.inschrijvenTot) : e.deadline,
          datum: $("#bkDt").value,
        };
      (closeModal(),
        await write("config", "banket", {
          ...stripId(S.config.get("banket") || {}),
          prijs: s.prijs,
          deadline: s.deadline,
          open: i.open,
          ...(/^\d{4}-\d{2}-\d{2}$/.test(i.inschrijvenTot) ? { inschrijvenTot: i.inschrijvenTot } : {}),
          ...(/^\d{4}-\d{2}-\d{2}$/.test(s.datum) ? { datum: s.datum } : {}),
        }),
        toast("Instellingen banket bewaard."));
    });
}
function bkForm(e, t) {
  const n = t ? bkBetaling(e, ctx()) : null,
    a = bkDue(e),
    i = t ? bkEpc(e.naam, a) : null;
  (modal(
    t ? e.naam : "Nieuwe inschrijving",
    `<form id="fBkI" class="form">
   ${fld("biN", "Naam *", inp("biN", e.naam, 'name="naam" list="biLeden" autocomplete="off"'), "full")}<datalist id="biLeden">${[
     ...new Set([...S.leden.values()].map((s) => ((s.naam || "") + " " + (s.voornaam || "")).trim()).filter(Boolean)),
   ]
     .sort((s, l) => s.localeCompare(l, "nl"))
     .map((s) => `<option value="${esc(s)}">`)
     .join("")}</datalist>
   ${fld(
     "biP",
     "Formule",
     `<select id="biP" name="personen">${selOpts(
       [
         ["1", "Alleen (1 persoon)"],
         ["2", "Met partner (2 personen)"],
       ],
       e.personen === 2 ? "2" : "1",
     )}</select>`,
   )}
   ${fld(
     "biB",
     "Betaling",
     `<select id="biB" name="betaald">${selOpts(
       [
         ["", "Automatisch uit transacties"],
         ["OK", "Betaald (manueel)"],
         ["NOK", "Niet betaald (manueel)"],
       ],
       e.betaald || "",
     )}</select>`,
   )}
   ${fld("biM1", "Menu lid", `<select id="biM1" name="menu1">${selOpts(["Vlees en vis", "Vegetarisch"], /veg/i.test(e.menu1 || "") ? "Vegetarisch" : "Vlees en vis")}</select>`)}
   ${fld("biM2", "Menu partner", `<select id="biM2" name="menu2">${selOpts([["", "—"], "Vlees en vis", "Vegetarisch"], e.menu2 ? (/veg/i.test(e.menu2) ? "Vegetarisch" : "Vlees en vis") : "")}</select>`)}
   ${fld("biO1", "Allergieën / opmerkingen lid", `<textarea id="biO1" name="opmerking1" style="min-height:60px">${esc(e.opmerking1 != null ? e.opmerking1 : e.personen === 2 ? "" : e.opmerking || "")}</textarea>`, "full")}${fld("biO2", "Allergieën / opmerkingen partner", `<textarea id="biO2" name="opmerking2" style="min-height:60px">${esc(e.opmerking2 != null ? e.opmerking2 : (e.personen === 2 && e.opmerking) || "")}</textarea>`, "full")}<div class="err full" id="biErr"></div></form>
   ${t && n.ok ? `<div class="pill ok" style="align-self:flex-start">${ic("check")}Betaald — ${esc(n.bron || "")}</div>` : ""}${t && !n.ok ? `<div class="note info" style="display:grid;grid-template-columns:${i.svg ? "130px " : ""}minmax(0,1fr);gap:14px;align-items:center">${i.svg ? `<div style="background:#fff;border-radius:6px;padding:4px">${i.svg}</div>` : ""}<div><b>${eur(a)}</b> op ${esc(i.iban.replace(/(.{4})/g, "$1 ").trim())}<br>Mededeling: <b>${esc(i.med)}</b><br><span class="muted small">${n.ok ? "Betaald — " + esc(n.bron) : n.deel ? "Deels betaald (" + eur(n.bedrag) + "), nog " + eur(r2(a - n.bedrag)) + " te betalen" : "Nog geen betaling gevonden."}</span>${canWrite && a > 0 ? `<div style="margin-top:10px"><button type="button" class="btn sm" id="biMail">${ic("mail")}Betalingsmail sturen</button><button type="button" class="btn sm ghost" id="biMailT" style="margin-left:6px">Test naar mij</button>${(e.betaalHerinneringen || []).length ? `<span class="muted small" style="margin-left:8px">Laatste mail: ${esc(fmtDate(String(e.betaalHerinneringen[e.betaalHerinneringen.length - 1].op).slice(0, 10)))}</span>` : ""}</div>` : ""}</div></div>` : ""}`,
    `${t ? '<button class="btn ghost danger" data-w id="biDel">Verwijderen</button><span class="grow"></span>' : ""}<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" data-w id="biOk">Bewaren</button>`,
  ),
    canWrite || $$("#fBkI input,#fBkI select,#fBkI textarea").forEach((s) => (s.disabled = !0)));
  {
    const s = $("#biMailT");
    s &&
      (s.onclick = async () => {
        s.disabled = !0;
        try {
          const l = await api("/api/mail?f=betaalherinnering", {
            method: "POST",
            body: JSON.stringify({ actie: "banket", id: t, test: !0 }),
          });
          toast("Testmail verstuurd naar " + l.aan + ".");
        } catch (l) {
          toast(l.message, !0);
        } finally {
          s.disabled = !1;
        }
      });
  }
  {
    const s = $("#biMail");
    s &&
      (s.onclick = async () => {
        s.disabled = !0;
        try {
          const l = await api("/api/mail?f=betaalherinnering", {
            method: "POST",
            body: JSON.stringify({ actie: "banket", id: t, voorbeeld: !0 }),
          });
          confirmBox(
            `Betalingsmail sturen naar <b>${esc(l.aan)}</b>?<br><span class="muted small">${l.al > 0 ? `Al betaald ${eur(l.al)} · nog te betalen <b>${eur(l.bedrag)}</b>` : `Te betalen <b>${eur(l.bedrag)}</b>`} · onderwerp: ${esc(l.onderwerp)}</span>`,
            "Versturen",
            async () => {
              try {
                (await api("/api/mail?f=betaalherinnering", { method: "POST", body: JSON.stringify({ actie: "banket", id: t }) }),
                  toast("Betalingsmail verstuurd."));
              } catch (r) {
                toast(r.message, !0);
              }
            },
          );
        } catch (l) {
          toast(l.message, !0);
        } finally {
          s.disabled = !1;
        }
      });
  }
  (($("#biOk").onclick = async () => {
    const s = formData($("#fBkI"));
    if (!s.naam.trim()) {
      $("#biErr").textContent = "Vul een naam in.";
      return;
    }
    const l = s.personen === "2" ? 2 : 1,
      r = {
        ...(t ? stripId(e) : { jaar: JAAR, bron: "manueel", ingediend: fmtDate(todayISO()) }),
        naam: s.naam.trim(),
        personen: l,
        menu1: s.menu1,
        menu2: l === 2 ? s.menu2 || "Vlees en vis" : "",
        opmerking1: (s.opmerking1 || "").trim(),
        opmerking2: l === 2 ? (s.opmerking2 || "").trim() : "",
        opmerking: [
          (s.opmerking1 || "").trim() ? (l === 2 ? "Lid: " : "") + (s.opmerking1 || "").trim() : "",
          l === 2 && (s.opmerking2 || "").trim() ? "Partner: " + (s.opmerking2 || "").trim() : "",
        ]
          .filter(Boolean)
          .join(" · "),
        betaald: s.betaald || null,
      };
    if ((closeModal(), !r.lidId && typeof bkLid == "function")) {
      const o = bkLid(r);
      o && o.id && (r.lidId = o.id);
    }
    (typeof bkKortingVoor == "function" && (await bkKortingVoor(r)),
      await write("banket", t || newId("banket"), r),
      toast("Inschrijving bewaard."));
  }),
    t &&
      ($("#biDel").onclick = () =>
        confirmBox("Inschrijving van <b>" + esc(e.naam) + "</b> verwijderen?", "Verwijderen", async () => {
          (await write("banket", t, null, { del: !0 }), toast("Inschrijving verwijderd."));
        })));
}
function bkImportDialog() {
  modal(
    "Antwoorden importeren",
    `<p style="margin:0">Open het <a href="${BK_FORM}" target="_blank" rel="noopener">Google-formulier</a>, ga naar <b>Antwoorden</b> › <b>⋮</b> › <b>Antwoorden downloaden (.csv)</b> en kies hier het gedownloade bestand (.zip of .csv). Inschrijvingen die al in de lijst staan, worden overgeslagen.</p>
   <label class="btn primary" for="bkFile" style="align-self:flex-start;cursor:pointer">${ic("upload")}Bestand kiezen</label><input type="file" id="bkFile" accept=".zip,.csv,.xlsx" hidden><div id="bkArea"></div>`,
    "",
  );
}
async function bkRead(e) {
  const t = $("#bkArea");
  t.innerHTML = '<div class="note info">Bestand lezen…</div>';
  let n;
  try {
    let u;
    if (/\.zip$/i.test(e.name)) {
      const p = await JSZip.loadAsync(await e.arrayBuffer()),
        m = Object.values(p.files).find((f) => /\.csv$/i.test(f.name));
      if (!m) throw new Error("Geen .csv gevonden in het zip-bestand.");
      u = XLSX.read(await m.async("string"), { type: "string", raw: !0 });
    } else
      /\.csv$/i.test(e.name)
        ? (u = XLSX.read(await e.text(), { type: "string", raw: !0 }))
        : (u = XLSX.read(new Uint8Array(await e.arrayBuffer()), { type: "array" }));
    n = XLSX.utils.sheet_to_json(u.Sheets[u.SheetNames[0]], { header: 1, raw: !1, defval: "" });
  } catch (u) {
    t.innerHTML = '<div class="err">' + esc(u.message || "Het bestand kon niet gelezen worden.") + "</div>";
    return;
  }
  const a = (n[0] || []).map(norm),
    i = (u) => a.findIndex(u),
    s = i((u) => u.includes("tijdstempel") || u.includes("timestamp")),
    l = i((u) => u.includes("naam")),
    r = i((u) => u.includes("aanwezig")),
    o = i((u) => u.includes("menu") && u.includes("jezelf")),
    d = i((u) => u.includes("menu") && u.includes("partner")),
    c = i((u) => u.includes("allergie") || u.includes("opmerk"));
  if (l < 0 || r < 0) {
    t.innerHTML = '<div class="err">Dit lijkt geen export van het bankformulier: de kolommen "Naam lid" en "Aanwezigheid" ontbreken.</div>';
    return;
  }
  const b = [];
  for (const u of n.slice(1)) {
    const p = String(u[l] || "").trim();
    if (!p) continue;
    const m = s >= 0 ? String(u[s] || "").trim() : "",
      f = norm(u[r]).includes("met partner") ? 2 : 1;
    b.push({
      id: "gf-" + slug(m + "-" + p),
      d: {
        jaar: JAAR,
        bron: "formulier",
        ingediend: m,
        naam: p,
        personen: f,
        menu1: bkMenu(o >= 0 ? u[o] : ""),
        menu2: f === 2 ? bkMenu(d >= 0 ? u[d] : "") : "",
        opmerking: c >= 0 ? String(u[c] || "").trim() : "",
      },
    });
  }
  const g = b.filter((u) => !S.banket.has(u.id));
  ((t.innerHTML = `<div class="note info"><b>${b.length}</b> antwoorden gelezen: <b>${g.length}</b> nieuw, ${b.length - g.length} stonden er al. Ze komen bij het banket van <b>${JAAR}</b>.</div>
   <div class="bar" style="justify-content:flex-end"><span id="bkProg" class="muted"></span><button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="bkGo"${g.length ? "" : " disabled"}>Importeren</button></div>`),
    ($("#bkGo").onclick = async () => {
      try {
        await writeMany(
          g.map((u) => ["banket", u.id, u.d]),
          (u) => {
            const p = $("#bkProg");
            p && (p.textContent = "Bezig: " + u + " / " + g.length);
          },
        );
      } catch (u) {
        handleWriteError(u);
        return;
      }
      (closeModal(), toast(g.length + " inschrijvingen geïmporteerd."));
    }));
}
function bkSheet() {
  return bkRows().map((e) => ({
    Naam: e.r.naam,
    Formule: e.r.personen === 2 ? "Met partner" : "Alleen",
    Personen: e.r.personen === 2 ? 2 : 1,
    "Menu lid": bkMenu(e.r.menu1),
    "Menu partner": e.r.personen === 2 ? bkMenu(e.r.menu2) : "",
    Opmerking: e.r.opmerking || "",
    Bedrag: e.due,
    Betaald: e.p.ok ? "Ja" : e.p.deel ? "Deels (" + e.p.bedrag + ")" : "Nee",
    Ingeschreven: e.r.ingediend || "",
  }));
}
function bkExport() {
  const e = XLSX.utils.book_new();
  (XLSX.utils.book_append_sheet(e, XLSX.utils.json_to_sheet(bkSheet()), "Banket " + JAAR),
    save("VBHA_Banket_" + JAAR + ".xlsx", XLSX.write(e, { type: "array", bookType: "xlsx" })));
}
function alleJaren() {
  const e = new Map();
  for (const n of S.archief.values()) {
    const a = (n.rijen || []).map((i) => ({
      nr: i[0],
      datum: i[1],
      categorie: i[2],
      mededeling: i[3],
      partij: i[4],
      rekening: i[5],
      bedrag: i[6],
      richting: i[7],
    }));
    e.set(n.jaar, { jaar: n.jaar, bron: "archief", beginKas: n.beginKas, beginRekening: n.beginRekening, rows: a });
  }
  for (const n of jaren()) {
    const a = jaarCfg(n),
      i = [...S.boekingen.values()].filter((s) => s.jaar === n);
    e.set(n, { jaar: n, bron: "actief", beginKas: a.beginKas, beginRekening: a.beginRekening, rows: i });
  }
  const t = [...e.values()].sort((n, a) => n.jaar - a.jaar);
  for (const n of t) {
    let a = n.beginKas,
      i = n.beginRekening,
      s = 0,
      l = 0;
    const r = {};
    n.rows.sort((o, d) => (o.datum || "").localeCompare(d.datum || "") || (o.nr || 0) - (d.nr || 0));
    for (const o of n.rows) {
      const d = o.richting === "uit" ? -o.bedrag : o.bedrag;
      (o.rekening === "Kas" ? (a += d) : o.rekening === "Rekening" && (i += d), o.richting === "uit" ? (l += o.bedrag) : (s += o.bedrag));
      const c = catKey(o, n.jaar);
      ((r[c] = r[c] || { in: 0, uit: 0, n: 0 }),
        (r[c][o.richting === "uit" ? "uit" : "in"] += o.bedrag),
        r[c].n++,
        (o._kas = r2(a)),
        (o._rek = r2(i)));
    }
    (wjLabels(r, n.jaar), Object.assign(n, { eindKas: r2(a), eindRek: r2(i), tin: r2(s), tuit: r2(l), perCat: r }));
  }
  return (
    t.forEach((n, a) => {
      const i = t[a - 1];
      ((n.gat = i && i.jaar === n.jaar - 1 ? r2(n.beginKas + n.beginRekening - (i.eindKas + i.eindRek)) : 0),
        (n.gatKas = i && i.jaar === n.jaar - 1 ? r2(n.beginKas - i.eindKas) : 0),
        (n.gatRek = i && i.jaar === n.jaar - 1 ? r2(n.beginRekening - i.eindRek) : 0));
    }),
    t
  );
}
VIEWS.historiek = () => ({
  title: "Historiek",
  sub: "Boekhouding over alle jaren",
  actions: '<button class="btn" data-act="exportHist">' + ic("download") + "Exporteren</button>",
  body() {
    const e = alleJaren();
    if (!e.length) return '<div class="panel"><div class="empty">Nog geen boekjaren.</div></div>';
    const t = e.find((a) => a.jaar === UI.histJaar) || e[e.length - 1],
      n = e.reduce((a, i) => a + i.rows.length, 0);
    return (
      boekTabs("historiek") +
      `<div class="bar"><div class="search">${ic("search")}<input id="histQ" data-live data-input="histQ" placeholder="Zoek in alle jaren, bv. een naam, banket of een leverancier" value="${esc(UI.histQ)}"></div></div>
  <div class="panel"><div class="panel-h hc-h"><h2>${{ in: "Inkomsten per jaar", uit: "Uitgaven per jaar", res: "Verschil per jaar" }[UI.histMode] || "Saldo op 31 december"}</h2><span class="grow"></span><div class="seg segmented-filter hc-seg" role="group" aria-label="Grafiek">${[
    ["saldo", "Saldo"],
    ["in", "Inkomsten"],
    ["uit", "Uitgaven"],
    ["res", "Verschil"],
  ]
    .map(
      ([a, i]) =>
        `<button type="button" data-act="histMode" data-v="${a}" class="${(UI.histMode || "saldo") === a ? "on" : ""}" aria-pressed="${(UI.histMode || "saldo") === a}">${i}</button>`,
    )
    .join(
      "",
    )}</div></div><div class="panel-b">${UI.histMode && UI.histMode !== "saldo" ? histChart2(e, UI.histMode) : histChart(e)}</div></div>
  <div class="panel"><div class="panel-h"><h2>Overzicht per jaar</h2></div><div class="tw"><table class="rcards"><thead><tr><th>Jaar</th><th class="num">Begin totaal</th><th class="num">Inkomsten</th><th class="num">Uitgaven</th><th class="num">Resultaat</th><th class="num">Eind kas</th><th class="num">Eind rekening</th><th class="num">Eind totaal</th><th class="num">Transacties</th></tr></thead><tbody>
  ${e
    .slice()
    .reverse()
    .map((a) => {
      const i = a.tin - a.tuit;
      return `<tr class="click" data-act="histJaar" data-v="${a.jaar}"${a.jaar === t.jaar ? ' style="outline:2px solid var(--accent);outline-offset:-2px"' : ""}><td style="white-space:nowrap"><b>${a.jaar}</b></td><td class="num">${eur(a.beginKas + a.beginRekening)}</td><td class="num in">${eur(a.tin)}</td><td class="num out">${eur(a.tuit)}</td><td class="num ${i >= 0 ? "in" : "out"}"><b>${i >= 0 ? "+" : "−"}${eur(Math.abs(i))}</b></td><td class="num">${eur(a.eindKas)}</td><td class="num">${eur(a.eindRek)}</td><td class="num"><b>${eur(a.eindKas + a.eindRek)}</b></td><td class="num">${a.rows.length}</td>
</tr>`;
    })
    .join("")}
  </tbody></table></div></div>
  <div id="histList">${histDetail(e, t)}</div>`
    );
  },
});
function histDetail(e, t) {
  const n = norm(UI.histQ);
  if (n) {
    const r = [];
    for (const c of e) for (const b of c.rows) norm(b.mededeling + " " + b.partij + " " + b.categorie).includes(n) && r.push(b);
    const o = r.reduce((c, b) => c + (b.richting !== "uit" ? b.bedrag : 0), 0),
      d = r.reduce((c, b) => c + (b.richting === "uit" ? b.bedrag : 0), 0);
    return `<div class="panel"><div class="panel-h"><h2>Zoekresultaat</h2><span class="grow"></span><span style="font-size:13px;color:var(--muted)">${r.length} transacties · in ${eur(o)} · uit ${eur(d)}</span></div>${histRows(r.slice().reverse().slice(0, 500), !0)}${r.length > 500 ? '<div class="empty">Eerste 500 getoond. Verfijn je zoekopdracht.</div>' : ""}</div>`;
  }
  const a = Object.entries(t.perCat).sort((r, o) => o[1].in - o[1].uit - (r[1].in - r[1].uit)),
    i = Math.max(1, ...a.map(([, r]) => Math.max(r.in, r.uit))),
    s = (r) => (r >= 0 ? "+" : "−") + eur(Math.abs(r)),
    l = t.tin - t.tuit;
  return `<div class="grid g2 hgrid"><div class="panel"><div class="panel-h"><h2>Categorieën ${t.jaar}</h2><span class="grow"></span><span class="hleg"><i class="o"></i>uit<i class="g"></i>in</span></div><div class="panel-b hcats">
    ${a.map(([r, o]) => `<div class="hcat" title="${esc(r)}: in ${eur(o.in)}, uit ${eur(o.uit)}"><span class="hcat-n">${esc(r)}</span><div class="hcat-b"><span class="l"><i style="width:${((o.uit / i) * 100).toFixed(1)}%"></i></span><span class="r"><i style="width:${((o.in / i) * 100).toFixed(1)}%"></i></span></div><b class="hcat-v ${o.in - o.uit >= 0 ? "in" : "out"}">${s(o.in - o.uit)}</b></div>`).join("") || '<div class="empty">Geen transacties.</div>'}</div></div>
  <div class="panel"><div class="panel-h"><h2>Kerncijfers ${t.jaar}</h2>${t.jaar === JAAR ? `<span class="grow"></span><button class="btn sm" data-act="naarBoekjaar" data-v="${t.jaar}">Open in Boekhouding</button>` : ""}</div><div class="panel-b">
    <div class="hkc"><div><span>Inkomsten</span><b class="in">${eur(t.tin)}</b></div><div><span>Uitgaven</span><b class="out">${eur(t.tuit)}</b></div><div><span>Resultaat</span><b class="${l >= 0 ? "in" : "out"}">${s(l)}</b></div></div>
    <table class="hsal"><thead><tr><th></th><th>Kas</th><th>Rekening</th><th>Totaal</th></tr></thead><tbody>
    <tr><th>Begin</th><td>${eur(t.beginKas)}</td><td>${eur(t.beginRekening)}</td><td>${eur(t.beginKas + t.beginRekening)}</td></tr>
    <tr><th>Einde</th><td>${eur(t.eindKas)}</td><td>${eur(t.eindRek)}</td><td><b>${eur(t.eindKas + t.eindRek)}</b></td></tr></tbody></table></div></div></div>
  <div class="panel"><div class="panel-h hq-h"><h2>Transacties ${t.jaar}</h2><span class="grow"></span><span id="histN" style="font-size:13px;color:var(--muted)">${histTel(t.rows)}</span></div><div class="hq-b"><label class="search-field"><span class="sr-only">Zoek in de transacties</span>${ic("search")}<input id="histTQ" type="search" placeholder="Zoek op nummer, datum, categorie, mededeling, naam of bedrag" value="${esc(UI.histTQ || "")}" autocomplete="off"></label></div><div id="histTW">${((HIST_SEL = t), histRows(histFilter(t.rows).slice().reverse(), !1))}</div></div>`;
}
function histRows(e, t) {
  const n = e.some((i) => String(i.partij || "").trim()),
    a = [
      ["Nr", "num", "58px"],
      ...(t ? [["Jaar", "", "58px"]] : []),
      ["Datum", "", "96px"],
      ["Categorie", "", "18%"],
      ["Mededeling", "", ""],
      ...(n ? [["Betaald aan / ontvangen van", "", "16%"]] : []),
      ["Rek./kas", "", "86px"],
      ["In", "num", "104px"],
      ["Uit", "num", "104px"],
      ...(t
        ? []
        : [
            ["Saldo kas", "num", "112px"],
            ["Saldo rekening", "num", "124px"],
          ]),
    ];
  return `<div class="tw htw"><table class="rcards htab" data-main="${t ? 4 : 3}"><colgroup>${a.map((i) => `<col${i[2] ? ` style="width:${i[2]}"` : ""}>`).join("")}</colgroup><thead><tr>${a.map((i) => `<th${i[1] ? ` class="${i[1]}"` : ""}>${i[0]}</th>`).join("")}</tr></thead><tbody>
  ${
    e
      .map(
        (
          i,
        ) => `<tr><td class="num muted">${i.nr ?? ""}</td>${t ? `<td>${esc(String(i.datum || "").slice(0, 4))}</td>` : ""}<td class="nowrap">${fmtDate(i.datum)}</td><td class="ell" title="${esc(i.categorie)}">${esc(i.categorie)}</td><td class="ell" title="${esc(i.mededeling)}">${esc(i.mededeling)}</td>${n ? `<td class="ell" title="${esc(i.partij || "")}">${esc(i.partij || "")}</td>` : ""}<td>${esc(i.rekening)}</td>
  <td class="num in nowrap">${i.richting !== "uit" ? eur(i.bedrag) : ""}</td><td class="num out nowrap">${i.richting === "uit" ? eur(i.bedrag) : ""}</td>${t ? "" : `<td class="num nowrap${i.rekening === "Kas" ? " hsel" : " muted"}">${eur(i._kas)}</td><td class="num nowrap${i.rekening !== "Kas" ? " hsel" : " muted"}">${eur(i._rek)}</td>`}</tr>`,
      )
      .join("") || `<tr><td colspan="${a.length}" class="empty">Geen transacties gevonden.</td></tr>`
  }</tbody></table></div>`;
}
try {
  UI.histMode = localStorage.getItem("vbhaHistMode") || "saldo";
} catch {}
function histChart2(e, t) {
  const n = matchMedia("(max-width:640px)").matches,
    a = n ? 360 : 900,
    i = n ? 200 : 230,
    s = n ? 34 : 52,
    l = 26,
    r = e.length,
    o = e.map((y) => (t === "in" ? y.tin : t === "uit" ? y.tuit : r2(y.tin - y.tuit))),
    d = Math.max(0, ...o),
    c = Math.min(0, ...o),
    b = Math.max(1, d - c),
    g = d + b * 0.12,
    u = c < 0 ? c - b * 0.08 : 0,
    p = (a - s - 10) / r,
    m = Math.min(46, p * 0.62),
    f = (y) => 14 + ((g - y) / (g - u)) * (i - l - 14),
    h = (y) => (y < 0 ? "−" : "") + (Math.round(Math.abs(y) / 100) / 10).toLocaleString("nl-BE") + "k",
    k = t === "in" ? "var(--ok,#15803d)" : t === "uit" ? "var(--accent)" : null,
    j = (y) => {
      const x = Math.pow(10, Math.floor(Math.log10(Math.max(1, Math.abs(y)))));
      return Math.round(y / x) * x;
    },
    E = [...new Set([0, j(d), c < 0 ? j(c) : null, d > 0 ? j(d / 2) : null].filter((y) => y != null))];
  return `<div class="tw"><svg viewBox="0 0 ${a} ${i}" style="width:100%;height:auto;display:block" role="img" aria-label="${t === "in" ? "Inkomsten" : t === "uit" ? "Uitgaven" : "Verschil"} per jaar">
  ${E.map((y) => `<line x1="${s}" x2="${a - 6}" y1="${f(y)}" y2="${f(y)}" stroke="var(--line)"${y === 0 ? ' stroke-width="1.4"' : ""}/><text x="${s - 6}" y="${f(y) + 4}" text-anchor="end" font-size="${n ? 10 : 11}" fill="var(--muted)">${h(y).replace(",0k", "k")}</text>`).join("")}
  ${e
    .map((y, x) => {
      const T = s + x * p + (p - m) / 2,
        A = o[x],
        z = y.jaar === UI.histJaar || (!UI.histJaar && x === r - 1),
        v = z ? 1 : 0.5,
        w = k || (A >= 0 ? "var(--ok,#15803d)" : "var(--accent)"),
        M = Math.min(f(A), f(0)),
        D = Math.max(1, Math.abs(f(A) - f(0)));
      return `<g data-act="histJaar" data-v="${y.jaar}" style="cursor:pointer"><title>${y.jaar}: inkomsten ${eur(y.tin)}, uitgaven ${eur(y.tuit)}, verschil ${y.tin - y.tuit >= 0 ? "+" : "−"}${eur(Math.abs(y.tin - y.tuit))}</title>
    <rect x="${T}" y="${M}" width="${m}" height="${D}" fill="${w}" fill-opacity="${v}" rx="2"/>
    <text x="${T + m / 2}" y="${i - 8}" text-anchor="middle" font-size="${n ? 10 : 11.5}" fill="${z ? "var(--ink)" : "var(--muted)"}" font-weight="${z ? 700 : 400}">${n ? "'" + String(y.jaar).slice(2) : y.jaar}</text>
    ${!n || z ? `<text x="${T + m / 2}" y="${A >= 0 ? f(A) - 6 : f(A) + 13}" text-anchor="middle" font-size="10.5" fill="var(--ink)" font-weight="${z ? 700 : 400}">${(t === "res" && A > 0 ? "+" : "") + h(A)}</text>` : ""}</g>`;
    })
    .join("")}
  </svg></div>${t === "res" ? '<div class="hk-leg"><span><i style="background:var(--ok,#15803d)"></i>Winst</span><span><i style="background:var(--accent)"></i>Verlies</span></div>' : ""}`;
}
function histChart(e) {
  const t = matchMedia("(max-width:640px)").matches,
    n = t ? 360 : 900,
    a = t ? 200 : 230,
    i = t ? 30 : 46,
    s = 26,
    l = e.length,
    r = e.map((p) => p.eindKas + p.eindRek),
    o = Math.max(1, ...r) * 1.12,
    d = (n - i - 10) / l,
    c = Math.min(46, d * 0.62),
    b = (p) => 12 + ((o - p) / o) * (a - s - 12),
    g = [0, o / 2 / 1.12, o / 1.12].map((p) => Math.round(p / 1e3) * 1e3),
    u = (p) => (Math.round(p / 100) / 10).toLocaleString("nl-BE") + "k";
  return `<div class="tw"><svg viewBox="0 0 ${n} ${a}" style="width:100%;height:auto;display:block" role="img" aria-label="Saldo op 31 december per jaar, kas en rekening">
  ${g.map((p) => `<line x1="${i}" x2="${n - 6}" y1="${b(p)}" y2="${b(p)}" stroke="var(--line)"/><text x="${i - 6}" y="${b(p) + 4}" text-anchor="end" font-size="${t ? 10 : 11}" fill="var(--muted)">${Math.round(p / 1e3)}k</text>`).join("")}
  ${e
    .map((p, m) => {
      const f = i + m * d + (d - c) / 2,
        h = r[m],
        k = Math.max(0, p.eindKas),
        j = Math.max(0, p.eindRek),
        E = p.jaar === UI.histJaar || (!UI.histJaar && m === l - 1),
        y = E ? 1 : 0.5;
      return `<g data-act="histJaar" data-v="${p.jaar}" style="cursor:pointer"><title>${p.jaar}: kas ${eur(p.eindKas)}, rekening ${eur(p.eindRek)}, totaal ${eur(h)}</title>
    <rect x="${f}" y="${b(k)}" width="${c}" height="${Math.max(0, b(0) - b(k))}" fill="var(--hk-kas)" fill-opacity="${y}"/>
    <rect x="${f}" y="${b(k + j)}" width="${c}" height="${Math.max(1, b(k) - b(k + j))}" fill="var(--accent)" fill-opacity="${y}"/>
    <text x="${f + c / 2}" y="${a - 8}" text-anchor="middle" font-size="${t ? 10 : 11.5}" fill="${E ? "var(--ink)" : "var(--muted)"}" font-weight="${E ? 700 : 400}">${t ? "'" + String(p.jaar).slice(2) : p.jaar}</text>
    ${!t || E ? `<text x="${f + c / 2}" y="${b(h) - 6}" text-anchor="middle" font-size="10.5" fill="var(--ink)" font-weight="${E ? 700 : 400}">${u(h)}</text>` : ""}</g>`;
    })
    .join("")}
  </svg></div><div class="hk-leg"><span><i style="background:var(--accent)"></i>Rekening</span><span><i style="background:var(--hk-kas)"></i>Kas</span></div>`;
}
function exportHist() {
  const e = alleJaren(),
    t = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(
    t,
    XLSX.utils.json_to_sheet(
      e.map((n) => ({
        Jaar: n.jaar,
        "Begin kas": n.beginKas,
        "Begin rekening": n.beginRekening,
        Inkomsten: n.tin,
        Uitgaven: n.tuit,
        Resultaat: r2(n.tin - n.tuit),
        "Eind kas": n.eindKas,
        "Eind rekening": n.eindRek,
        "Eind totaal": r2(n.eindKas + n.eindRek),
        Transacties: n.rows.length,
      })),
    ),
    "Overzicht",
  );
  for (const n of e.slice().reverse())
    XLSX.utils.book_append_sheet(
      t,
      XLSX.utils.json_to_sheet(
        n.rows.map((a) => ({
          Nr: a.nr,
          Datum: fmtDate(a.datum),
          Categorie: a.categorie,
          Mededeling: a.mededeling,
          "Betaald aan/Ontvangen van": a.partij,
          "Rekening/Kas": a.rekening,
          Bedrag: a.bedrag,
          "IN/UIT": a.richting,
          "Cumul kas": a._kas,
          "Cumul rekening": a._rek,
        })),
      ),
      String(n.jaar),
    );
  save("VBHA_historiek.xlsx", XLSX.write(t, { type: "array", bookType: "xlsx" }));
}
let BANK = null;
VIEWS.bank.after = () => {
  loadBank();
};
async function loadBank(e) {
  const t = $("#bankKop");
  if (!t) return;
  if (BANK && !e) {
    t.innerHTML = bankHtml(BANK);
    return;
  }
  try {
    BANK = await api("/api/bank/status");
  } catch (a) {
    BANK = { fout: a.message };
  }
  const n = $("#bankKop");
  n && (n.innerHTML = bankHtml(BANK));
}
function bankHtml(e) {
  const t = (i) => `<div class="panel-h"><h2>Rechtstreekse koppeling met de bank</h2><span class="grow"></span>${i}</div>`;
  if (e.fout)
    return (
      t('<span class="pill nok">Niet bereikbaar</span>') +
      `<div class="panel-b"><p style="margin:0">De status kon niet opgehaald worden: ${esc(e.fout)}</p></div>`
    );
  if (!e.configured)
    return (
      t('<span class="pill neutral">Nog niet ingesteld</span>') +
      '<div class="panel-b stack"><p style="margin:0">De koppeling loopt via Enable Banking, een erkende dienst voor rekeninginformatie (PSD2). Vul bij Vercel <span class="kbd">ENABLE_BANKING_APP_ID</span> en <span class="kbd">ENABLE_BANKING_PRIVATE_KEY</span> in en publiceer opnieuw. De stappen staan in README.md.</p></div>'
    );
  const n = e.koppelingen || [],
    a = n
      .map((i) => {
        const s = i.valid_until ? new Date(i.valid_until) : null,
          l = s ? Math.round((s - Date.now()) / 864e5) : null;
        return `<div class="li" style="align-items:flex-start"><span class="grow"><b>${esc(i.aspsp || "Bank")}</b>${(i.accounts || []).map((r) => `<div class="small">${esc(r.naam || "Rekening")} · <span class="kbd">${esc(r.iban || "")}</span></div>`).join("")}
      <div class="muted small">Toestemming geldig tot ${s ? fmtDate(s.toISOString().slice(0, 10)) : "?"}${l != null && l < 21 ? ` <span class="pill warn">nog ${Math.max(0, l)} dagen</span>` : ""} · laatst opgehaald ${i.laatste_sync ? fmtDate(i.laatste_sync.slice(0, 10)) + " " + i.laatste_sync.slice(11, 16) : "nog nooit"}</div></span>
      <span class="nowrap" data-w><button class="btn sm solid" data-act="bankSync">Nu ophalen</button> <button class="btn sm ghost danger" data-act="bankOntkoppel" data-id="${esc(i.id)}">Ontkoppelen</button></span></div>`;
      })
      .join("");
  return (
    t(n.length ? '<span class="pill ok">Gekoppeld</span>' : '<span class="pill neutral">Niet gekoppeld</span>') +
    `<div class="panel-b stack">
    ${n.length ? `<div class="list">${a}</div><p class="muted small" style="margin:0">Nieuwe verrichtingen worden automatisch opgehaald om 13u en lopen langs de regels. Wat geen regel heeft, komt bij Te verwerken. De bank vraagt periodiek om de toestemming te vernieuwen: koppel dan opnieuw.</p>` : '<p style="margin:0">Koppel de rekening van de vriendenkring. Je wordt doorgestuurd naar je bank om toestemming te geven. Daarna haalt de app elke dag om 13u de nieuwe verrichtingen op.</p>'}
    <div class="form" data-w><div class="fld"><label for="ebBank">Bank</label><select id="ebBank"><option value="">Banken laden…</option></select></div>
    <div class="fld"><label for="ebType">Soort rekening</label><select id="ebType"><option value="business">Zakelijk (vzw)</option><option value="personal">Particulier</option></select></div>
    <div class="full"><button class="btn primary" data-act="bankKoppel">${n.length ? "Nog een rekening koppelen" : "Rekening koppelen"}</button></div></div></div>`
  );
}
let ASPSPS = null;
async function fillBanks() {
  const e = $("#ebBank");
  if (e)
    try {
      ASPSPS || (ASPSPS = (await api("/api/bank/aspsps")).aspsps || []);
      const t = ASPSPS.slice().sort((n, a) => n.name.localeCompare(a.name));
      e.innerHTML =
        t.map((n) => `<option value="${esc(n.name)}"${/argenta/i.test(n.name) ? " selected" : ""}>${esc(n.name)}</option>`).join("") ||
        '<option value="">Geen banken gevonden</option>';
    } catch {
      e.innerHTML = '<option value="">Lijst niet beschikbaar</option>';
    }
}
const _bankHtml = bankHtml;
bankHtml = function (e) {
  return (setTimeout(fillBanks, 0), _bankHtml(e));
};
async function bankKoppel() {
  const e = $("#ebBank").value;
  if (!e) {
    toast("Kies eerst een bank.", !0);
    return;
  }
  const t = (ASPSPS || []).find((n) => n.name === e) || {};
  try {
    const n = await api("/api/bank/start", {
      method: "POST",
      body: JSON.stringify({ aspsp: e, psuType: $("#ebType").value, maxSeconds: t.maximum_consent_validity || null }),
    });
    location.href = n.url;
  } catch (n) {
    toast("Koppelen starten lukte niet: " + n.message, !0);
  }
}
async function bankSync(e) {
  ((e.disabled = !0), (e.textContent = "Bezig…"));
  try {
    const t = await api("/api/bank/sync", { method: "POST", body: "{}" });
    (toast(`${t.nieuw || 0} nieuwe verrichtingen, ${t.dubbel || 0} al geboekt${t.open ? ", " + t.open + " te verwerken" : ""}.`),
      await loadBank(!0),
      t.open && (location.hash = "verwerken"));
  } catch (t) {
    (toast("Ophalen lukte niet: " + t.message, !0), (e.disabled = !1), (e.textContent = "Nu ophalen"));
  }
}
function bankOntkoppel(e) {
  confirmBox("De koppeling met de bank verwijderen? De transacties die al opgehaald zijn, blijven staan.", "Ontkoppelen", async () => {
    try {
      (await api("/api/bank/unlink", { method: "POST", body: JSON.stringify({ id: e }) }),
        toast("Koppeling verwijderd."),
        await loadBank(!0));
    } catch (t) {
      toast(t.message, !0);
    }
  });
}
const textToHtml = (e) =>
    '<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.5;color:#111">' +
    String(e)
      .split(/\n{2,}/)
      .map((t) => "<p>" + esc(t).replace(/\n/g, "<br>") + "</p>")
      .join("") +
    "</div>",
  htmlToText = (e) => {
    const t = new DOMParser().parseFromString(e, "text/html");
    return (
      t.querySelectorAll("br").forEach((n) =>
        n.replaceWith(`
`),
      ),
      t.querySelectorAll("p,div,tr,h1,h2,h3,li").forEach((n) =>
        n.append(`
`),
      ),
      (t.body.textContent || "")
        .replace(
          /\n{3,}/g,
          `

`,
        )
        .trim()
    );
  };
let MAIL = null;
((VIEWS.mails = () => ({
  title: "Mails aan leden",
  sub: "Gepersonaliseerde mails voor een doelgroep",
  body() {
    const e = mailState(),
      t = groepen(),
      n = t.find((l) => l.id === UI.mailGroep) || t[0],
      a = [...S.templates.values()].sort((l, r) => (l.naam || "").localeCompare(r.naam || "", "nl")),
      i = n.list.filter((l) => l.email),
      s = n.list.filter((l) => !l.email);
    return `<div class="grid g2" style="align-items:start">
  <div class="panel"><div class="panel-h"><h2>1 · Doelgroep</h2></div><div class="panel-b" style="display:flex;flex-direction:column;gap:10px">
    <select class="sel" id="mailGroep" data-change="mailGroep">${t.map((l) => `<option value="${esc(l.id)}"${l.id === n.id ? " selected" : ""}>${esc(l.label)} (${l.list.filter((r) => r.email).length})</option>`).join("")}</select>
    <div style="font-size:14px;color:var(--muted)">${i.length} ontvangers met e-mailadres${s.length ? `, ${s.length} zonder: ${s.map((l) => esc(l.label)).join(", ")}` : ""}.</div>
  </div>
  <div class="panel-h" style="border-top:1px solid var(--line)"><h2>2 · Bericht</h2><span class="grow"></span>
    <select class="sel" id="mailTpl" data-change="mailTpl" aria-label="Sjabloon"><option value="">Nieuw sjabloon…</option>${a.map((l) => `<option value="${esc(l.id)}"${l.id === e.tplId ? " selected" : ""}>${esc(l.naam)}</option>`).join("")}</select></div>
  <div class="panel-b"><div class="form">
    <div class="fld"><label for="mNaam">Naam sjabloon</label><input id="mNaam" data-live data-mail="naam" value="${esc(e.naam)}" placeholder="bv. Uitnodiging banket"></div>
    <div class="fld"><label for="mOnd">Onderwerp</label><input id="mOnd" data-live data-mail="onderwerp" value="${esc(e.onderwerp)}"></div>
    <div class="fld full"><label for="mBody">Tekst ${e.isHtml ? '<span class="pill neutral">HTML-sjabloon</span>' : ""}</label>
      <div class="chips" style="margin-bottom:4px">${["voornaam", "naam", "bedrag", "jaar", "mededeling", "rekeningnummer", "bedrijf"].map((l) => `<button class="chip" data-act="mailChip" data-v="{${l}}">{${l}}</button>`).join("")}</div>
      <textarea id="mBody" data-live data-mail="body" spellcheck="true">${esc(e.body)}</textarea>
      <span class="help">Velden tussen accolades worden per persoon ingevuld. Oude HTML-bestanden met <span class="kbd">xnaamx</span> en <span class="kbd">xx euro</span> werken ook.</span></div>
    <div class="full bar"><button class="btn" data-w data-act="mailSave">Sjabloon bewaren</button><label class="btn ghost" for="mailFile" style="cursor:pointer">${ic("upload")}HTML-bestand laden</label><input type="file" id="mailFile" accept=".html,.htm,text/html" hidden>
      ${e.tplId ? '<button class="btn ghost danger" data-w data-act="mailDel">Sjabloon verwijderen</button>' : ""}${e.isHtml ? '<button class="btn ghost" data-act="mailToText">Omzetten naar gewone tekst</button>' : ""}</div>
  </div></div></div>
  <div style="display:flex;flex-direction:column;gap:16px;min-width:0">
  <div class="panel"><div class="panel-h"><h2>Voorbeeld</h2><span class="grow"></span><button class="btn sm" data-act="mailPrev" aria-label="Vorige">‹</button><span id="mIdx" style="font-size:13px;color:var(--muted)"></span><button class="btn sm" data-act="mailNext" aria-label="Volgende">›</button></div>
    <div class="panel-b" style="display:flex;flex-direction:column;gap:10px"><div class="mailhead" id="mHead"></div><div class="preview" id="mPrev"></div></div></div>
  <div class="panel"><div class="panel-h"><h2>3 · Versturen</h2></div><div class="panel-b" style="display:flex;flex-direction:column;gap:12px">
    ${
      MAILSMTP === null
        ? (mailSmtpLaad(), '<span class="laad k" role="status" aria-label="Laden"><span class="lader-c"></span></span>')
        : MAILSMTP.ingesteld
          ? `<button class="btn primary" data-w data-act="mailSend"${i.length ? "" : " disabled"}>${ic("mails")}${i.length} ${i.length === 1 ? "mail" : "mails"} versturen</button>
    <button class="btn" data-w data-act="mailTest"${i.length ? "" : " disabled"}>Testmail naar mezelf (${esc(ME ? ME.email : "")})</button>
    <div style="font-size:13.5px;color:var(--muted)">Elke ontvanger krijgt een eigen mail met de juiste naam en het juiste bedrag, verstuurd vanaf <b>${esc(MAILSMTP.van.email)}</b>.</div><div id="mailProg"></div>`
          : '<div class="note">Rechtstreeks versturen is nog niet ingesteld. Vul in Vercel <span class="kbd">SMTP_HOST</span>, <span class="kbd">SMTP_PORT</span>, <span class="kbd">SMTP_USER</span> en <span class="kbd">SMTP_PASS</span> in.</div>'
    }
    <details><summary style="cursor:pointer;font-weight:600">Andere manieren</summary><div style="display:flex;flex-direction:column;gap:10px;margin-top:10px">
    <button class="btn" data-act="mailZip"${i.length ? "" : " disabled"}>${ic("download")}${i.length} mails downloaden als concepten (.zip)</button>
    <div style="font-size:13.5px;color:var(--muted)">Pak het zip-bestand uit en dubbelklik een mail: ze opent in Outlook als klaar-te-versturen concept, met de juiste naam en het juiste bedrag.</div>
    <button class="btn" data-act="mailCopy"${i.length ? "" : " disabled"}>${ic("copy")}Alle adressen kopiëren (voor BCC)</button>
    <div style="font-size:13.5px;color:var(--muted)">Voor één algemene mail: plak de adressen in het BCC-veld. Velden zoals {voornaam} worden dan niet ingevuld.</div>
    <details><summary style="cursor:pointer;font-weight:600">Eén voor één openen in je mailprogramma</summary><div class="list" style="margin-top:6px;max-height:320px;overflow:auto">
      ${i.map((l, r) => `<div class="li"><span class="grow trunc">${esc(l.label)} <span style="color:var(--muted)">${esc(l.email)}</span></span><a class="btn sm" href="${esc(mailto(l, e))}" target="_blank" rel="noopener">Open</a></div>`).join("")}
    </div></details></div></details>
  </div></div></div></div>`;
  },
})),
  (VIEWS.mails.after = () => {
    mailPreview();
  }));
let MAILSMTP = null,
  MAILBUSY = !1;
async function mailSmtpLaad() {
  try {
    MAILSMTP = await api("/api/mail");
  } catch {
    MAILSMTP = { ingesteld: !1, van: {} };
  }
  route() === "mails" && render(!0);
}
function mailto(e, t) {
  const n = t.isHtml ? htmlToText(vul(t.body, e)) : vul(t.body, e);
  let a =
    "mailto:" + encodeURIComponent(e.email) + "?subject=" + encodeURIComponent(vul(t.onderwerp, e)) + "&body=" + encodeURIComponent(n);
  return a.length > 1900 ? "mailto:" + encodeURIComponent(e.email) + "?subject=" + encodeURIComponent(vul(t.onderwerp, e)) : a;
}
function b64(e) {
  const t = new TextEncoder().encode(e);
  let n = "";
  for (let a = 0; a < t.length; a += 32768) n += String.fromCharCode.apply(null, t.subarray(a, a + 32768));
  return btoa(n);
}
function eml(e, t) {
  const n = "=?UTF-8?B?" + b64(vul(t.onderwerp, e)) + "?=",
    a = mailHtml(e, t),
    i = /<html/i.test(a) ? a : '<!DOCTYPE html><html><head><meta charset="utf-8"></head><body>' + a + "</body></html>";
  return [
    "To: " + e.email,
    "Subject: " + n,
    "X-Unsent: 1",
    "MIME-Version: 1.0",
    "Content-Type: text/html; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    b64(i).replace(
      /.{76}/g,
      `$&\r
`,
    ),
  ].join(`\r
`);
}
((VIEWS.logboek = () => ({
  title: "Logboek",
  actions: LOG_CLIENT ? "" : '<button class="btn" data-act="logVernieuw">Vernieuwen</button>',
  body() {
    if ((logStart(), !LOGS.loaded))
      return instTabs("logboek") + '<div class="laad" role="status"><span class="lader-c"></span><span class="sr">Laden</span></div>';
    if (LOGS.err)
      return (
        instTabs("logboek") +
        `<div class="note">Het logboek kon niet geladen worden${typeof LOGS.err == "string" ? ": " + esc(LOGS.err) : ""}.${LOG_CLIENT ? "" : " Voer eerst het bestand <b>supabase/logboek.sql</b> uit in de SQL Editor van Supabase."}</div>`
      );
    const e = norm(UI.logQ || ""),
      t = UI.logT || "",
      n = UI.logW || "",
      a = [...new Set(LOGS.rows.map((o) => o.wie).filter(Boolean))].sort();
    let i = LOGS.rows;
    (t && (i = i.filter((o) => o.tabel === t)),
      n && (i = i.filter((o) => o.wie === n)),
      e &&
        (i = i.filter((o) =>
          norm(
            logOnderwerp(o).replace(/<[^>]+>/g, " ") +
              " " +
              (o.wie || "") +
              " " +
              JSON.stringify(o.nieuw || {}) +
              JSON.stringify(o.oud || {}),
          ).includes(e),
        )));
    const s = UI.logN || 100,
      l = (o) => {
        const d = new Date(o);
        return isNaN(d)
          ? ""
          : d.toLocaleDateString("nl-BE", { day: "numeric", month: "short", year: "numeric" }) +
              " " +
              d.toLocaleTimeString("nl-BE", { hour: "2-digit", minute: "2-digit" });
      },
      r = { nieuw: ["ok", "Toegevoegd"], gewijzigd: ["info", "Gewijzigd"], verwijderd: ["nok", "Verwijderd"], bulk: ["neutral", "Import"] };
    return (
      instTabs("logboek") +
      `<div class="bar"><div class="search">${ic("search")}<input id="logQ" data-live data-input="logQ" placeholder="Zoek op naam, wie of inhoud" value="${esc(UI.logQ || "")}"></div>
  <select class="sel" data-change="logT" aria-label="Soort">${selOpts(
    [
      ["", "Alles"],
      ["leden", "Ledenlijst"],
      ["jaarleden", "Punten en kalenders"],
      ["boekingen", "Transacties en betalingen"],
    ],
    t,
  )}</select>
  <select class="sel" data-change="logW" aria-label="Wie">${selOpts([["", "Iedereen"], ...a.map((o) => [o, o])], n)}</select></div>
  <div class="panel"><div class="tw"><table class="rcards logt" data-main="2"><thead><tr><th>Wanneer</th><th>Wie</th><th>Over</th><th>Wat</th><th>Wijziging</th></tr></thead><tbody>
  ${
    i
      .slice(0, s)
      .map((o) => {
        const [d, c] = o.tabel === "mailings" || o.tabel === "mails" ? ["info", "Verstuurd"] : r[o.actie] || ["neutral", o.actie];
        return `<tr><td class="nowrap muted">${l(o.ts)}</td><td class="trunc">${esc(o.wie || "")}</td><td><span class="lg-t">${LOG_TYPE[o.tabel] || esc(o.tabel || "")}</span> ${logOnderwerp(o)}</td><td><span class="pill ${d}">${c}</span></td><td>${logRegels(o)}</td></tr>`;
      })
      .join("") ||
    '<tr><td colspan="5" class="empty">' +
      (LOGS.rows.length
        ? "Niets gevonden met deze filters."
        : "Nog geen wijzigingen gelogd. Vanaf nu wordt elke aanpassing aan leden, punten en transacties hier bijgehouden.") +
      "</td></tr>"
  }
  </tbody></table></div>${i.length > s || !LOGS.done ? `<div style="padding:12px 16px;border-top:1px solid var(--line);display:flex;gap:10px;align-items:center"><span class="muted" style="font-size:13px">${Math.min(s, i.length)} van ${i.length}${LOGS.done ? "" : "+"} getoond</span><span class="grow"></span><button class="btn sm" data-act="logMeer">Meer tonen</button></div>` : ""}</div>`
    );
  },
})),
  (VIEWS.instellingen = () => ({
    title: "Instellingen",
    sub: "Boekjaren, puntensysteem, lijsten en back-ups",
    body() {
      const e = ctx(),
        t = cfg(),
        n = e.c,
        a = jaren(),
        i = a[a.length - 1],
        s = canWrite ? "" : " disabled";
      return (
        instTabs("instellingen") +
        `<div class="panel"><div class="panel-h"><h2>Actief boekjaar</h2></div><div class="panel-b bar"><select class="sel" id="actiefJaar" data-change="actiefJaar" aria-label="Actief boekjaar"${s}>${a.map((l) => `<option${l === JAAR ? " selected" : ""}>${l}</option>`).join("")}</select><span style="color:var(--muted);font-size:13.5px;flex:1 1 260px">Dit is het jaar dat iedereen ziet in het dashboard, de leden, de boekhouding, de punten en de kalenders. Oudere jaren bekijk je via Financiën › Historiek.</span></div></div>
  <div class="grid g2" style="align-items:start">
  <form class="panel" id="fJaar"><div class="panel-h"><h2>Punten en kalenders ${JAAR}</h2></div><div class="panel-b"><div class="form">
    <div class="fld"><label for="jW1">Punten per kaart</label><input id="jW1" name="w_kaarten" inputmode="numeric" value="${n.gewichten.kaarten}"${s}></div>
    <div class="fld"><label for="jW2">Punten per kalenderdoos</label><input id="jW2" name="w_kalenders" inputmode="numeric" value="${n.gewichten.kalenders}"${s}></div>
    <div class="fld"><label for="jW3">Punten per shift</label><input id="jW3" name="w_shifts" inputmode="numeric" value="${n.gewichten.shifts}"${s}></div>
    <div class="fld"><label for="jW4">Punten per vergadering</label><input id="jW4" name="w_vergaderingen" inputmode="numeric" value="${n.gewichten.vergaderingen}"${s}></div>
    <div class="fld"><label for="jZ">Zilver vanaf (punten)</label><input id="jZ" name="d_zilver" inputmode="numeric" value="${n.drempels.zilver}"${s}></div>
    <div class="fld"><label for="jG">Goud vanaf (punten)</label><input id="jG" name="d_goud" inputmode="numeric" value="${n.drempels.goud}"${s}></div>
    <div class="fld"><label for="jStock">Kalenderdozen dit jaar</label><input id="jStock" name="kalenderStock" inputmode="numeric" value="${n.kalenderStock}"${s}></div>
    <div class="fld"><label for="jPerDoos">Kalenders per doos</label><input id="jPerDoos" name="perDoos" inputmode="numeric" value="${n.perDoos}"${s}></div>
    <div class="full bar" data-w><button class="btn primary" type="submit">Boekjaar bewaren</button></div></div></div></form>
  <div style="display:flex;flex-direction:column;gap:16px;min-width:0">
  <div class="panel" data-w><div class="panel-h"><h2>Nieuw boekjaar</h2></div><div class="panel-b" style="display:flex;flex-direction:column;gap:10px">
    ${a.length ? `<p style="margin:0">Open ${i + 1} met de eindsaldi van ${i} als beginsaldo. Leden, sponsors en instellingen gaan mee; punten, kalenders en lidgeld starten op nul.</p><button class="btn primary" data-act="nieuwJaar" style="align-self:flex-start">Boekjaar ${i + 1} openen</button>` : `<p style="margin:0">Er is nog geen boekjaar.</p><button class="btn primary" data-act="eersteJaar" style="align-self:flex-start">Boekjaar ${new Date().getFullYear()} starten</button>`}
  </div></div>
  <div class="panel"><div class="panel-h"><h2>Exporteren en importeren</h2></div><div class="panel-b" style="display:flex;flex-direction:column;gap:10px">
    <button class="btn" data-act="exportXlsx" style="align-self:flex-start">${ic("download")}Boekjaar ${JAAR} als Excel</button>
    <button class="btn" data-act="exportJson" style="align-self:flex-start">${ic("download")}Volledige back-up (.json)</button>
    <label class="btn" data-w for="restoreFile" style="align-self:flex-start;cursor:pointer">${ic("upload")}Back-up terugzetten</label><input type="file" id="restoreFile" accept=".json,.gz,application/gzip,application/json" hidden>
    <span style="font-size:13px;color:var(--muted)">Maak af en toe een back-up en bewaar die op een veilige plaats.</span></div></div>
  </div></div>
  <div class="note info" style="margin:0">Beginsaldi, lidgeld, rekeningnummer en de categorieën van de boekhouding stel je in via het tandwiel op de pagina <a href="#boekhouding">Boekhouding</a>. De categorieën van de leden vind je onder het tandwiel op de <a href="#leden">Ledenlijst</a>.</div>
  <form class="panel" id="fCfg"><div class="panel-h"><h2>Algemeen</h2></div><div class="panel-b"><div class="form">
    <div class="fld"><label for="cNaam">Naam vereniging</label><input id="cNaam" name="vereniging" value="${esc(t.vereniging)}"${s}></div>
    <div class="full bar" data-w><button class="btn primary" type="submit">Bewaren</button></div></div></div></form>
  <div class="panel"><div class="panel-h"><h2>Inschrijfformulier voor nieuwe leden</h2></div><div class="panel-b" style="display:flex;flex-direction:column;gap:10px"><span style="font-size:14px;color:var(--muted)">Deel deze link met wie lid wil worden. Iedereen kan het formulier invullen zonder aan te melden. Nieuwe leden komen meteen in de ledenlijst en je krijgt een melding op het dashboard.</span><div class="bar" style="margin:0"><input class="sel" style="flex:1;min-width:0" readonly value="${esc("https://vbha.be/inschrijven")}" aria-label="Link naar het inschrijfformulier" onclick="this.select()"><button class="btn" data-act="kopieerLink" data-v="${esc("https://vbha.be/inschrijven")}">${ic("copy")}Kopiëren</button><a class="btn" href="/inschrijven" target="_blank" rel="noopener">Openen</a></div></div></div>
  <div class="note info">Toegang geven: nodig een bestuurslid uit in Supabase via Authentication › Users › Invite user. Na het kiezen van een wachtwoord kan die persoon alles bekijken en bewerken. Voor alleen-lezen zet je de rol in de tabel <span class="kbd">bestuur</span> op <span class="kbd">lezer</span>. Je bent aangemeld als <b>${esc(ME ? ME.email : "")}</b>.</div>`
      );
    },
  })));
function modal(e, t, n, { wide: a = !1, onClose: i } = {}) {
  (($("#modal").innerHTML =
    `<div class="modal-bg" data-act="closeModalBg"><div class="modal${a ? " wide" : ""}" role="dialog" aria-modal="true" aria-label="${esc(e)}"><div class="modal-h"><h3>${esc(e)}</h3><button class="btn ghost sm" data-act="closeModal" aria-label="Sluiten">${ic("x")}</button></div><div class="modal-b">${t}</div>${n ? `<div class="modal-f">${n}</div>` : ""}</div></div>`),
    (MODAL_CLOSE = i || null),
    (MODAL_VUIL = !1),
    (MODAL_VUIL_OK = !1));
  const s = $("#modal input:not([type=hidden]):not([disabled]),#modal select,#modal textarea");
  s && !window.matchMedia("(max-width:760px)").matches && setTimeout(() => s.focus(), 30);
}
let MODAL_CLOSE = null,
  MODAL_DOWN = null,
  MODAL_VUIL = !1,
  MODAL_VUIL_OK = !1;
(document.addEventListener(
  "input",
  (e) => {
    e.target && e.target.closest && e.target.closest("#modal") && (MODAL_VUIL = !0);
  },
  !0,
),
  document.addEventListener(
    "pointerdown",
    (e) => {
      MODAL_DOWN = e.target;
    },
    !0,
  ));
function closeModal() {
  if ((($("#modal").innerHTML = ""), MODAL_CLOSE)) {
    const e = MODAL_CLOSE;
    ((MODAL_CLOSE = null), e());
  }
}
function confirmBox(e, t, n) {
  (modal(
    "Bevestigen",
    `<p style="margin:0">${e}</p>`,
    `<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="cfOk">${esc(t)}</button>`,
  ),
    ($("#cfOk").onclick = () => {
      (closeModal(), n());
    }));
}
function toast(e, t) {
  const n = $("#toast");
  ((n.className = "toast" + (t ? " bad" : "")),
    (n.textContent = e),
    (n.hidden = !1),
    clearTimeout(toast.t),
    (toast.t = setTimeout(
      () => {
        n.hidden = !0;
      },
      t ? 5e3 : 2600,
    )));
}
const fld = (e, t, n, a = "") => `<div class="fld ${a}"><label for="${e}">${t}</label>${n}</div>`,
  inp = (e, t, n = "") => `<input id="${e}"${/(^|\s)name=/.test(n) ? "" : ` name="${e}"`} value="${esc(t ?? "")}" ${n}>`,
  selOpts = (e, t) =>
    e
      .map((n) => {
        const [a, i] = Array.isArray(n) ? n : [n, n];
        return `<option value="${esc(a)}"${String(t) === String(a) ? " selected" : ""}>${esc(i)}</option>`;
      })
      .join(""),
  formData = (e) => Object.fromEntries(new FormData(e).entries());
function lidForm(e = {}) {
  const t = cfg();
  return `<form id="fLid" class="form">
  ${fld("voornaam", "Voornaam *", inp("voornaam", e.voornaam, 'required autocomplete="off"'))}${fld("naam", "Naam *", inp("naam", e.naam, 'required autocomplete="off"'))}
  ${fld("adres", "Adres", inp("adres", e.adres, 'placeholder="Straat nr, postcode gemeente"'), "full")}
  ${fld("email", "E-mail", inp("email", e.email, 'type="email"'))}${fld("telefoon", "Telefoon", inp("telefoon", e.telefoon, 'type="tel"'))}
  ${fld("categorie", "Categorie *", `<select id="categorie" name="categorie" required><option value="">Kies…</option>${selOpts(t.ledenCategorieen, e.categorie)}</select>`)}
  ${fld("lidSinds", "Lid sinds (jaar)", inp("lidSinds", e.lidSinds ?? JAAR, 'inputmode="numeric"'))}
  ${fld("info", "Info", inp("info", e.info, 'placeholder="bv. Ere-voorzitter, via William"'))}
  ${fld("lidTot", "Lid tot en met (jaar)", inp("lidTot", e.lidTot, 'inputmode="numeric" placeholder="leeg = nog lid"'))}
  ${fld(
    "partnerId",
    "Partner (ook lid)",
    `<select id="partnerId" name="partnerId"><option value="">Geen</option>${[...S.leden.values()]
      .filter((n) => n.id !== e.id && !n.geenLid)
      .sort((n, a) => (n.naam || "").localeCompare(a.naam || "", "nl") || (n.voornaam || "").localeCompare(a.voornaam || "", "nl"))
      .map(
        (n) =>
          `<option value="${esc(n.id)}"${n.id === e.partnerId ? " selected" : ""}>${esc((n.naam || "") + " " + (n.voornaam || ""))}</option>`,
      )
      .join("")}</select>`,
    "full",
  )}
  <label class="sp-nat full" for="bestuurLid"><input type="checkbox" id="bestuurLid"${e.bestuur ? " checked" : ""}><span><b>Bestuurslid</b></span></label>
  <label class="sp-nat full" for="geenLid"><input type="checkbox" id="geenLid"${e.geenLid || (e.lidTot && e.lidTot < JAAR) ? " checked" : ""}><span><b>Oud lid</b></span></label>
  <div class="err full" id="lidErr"></div></form>`;
}
function readLid() {
  const e = formData($("#fLid")),
    t = $("#lidErr");
  if (!e.naam.trim() || !e.voornaam.trim()) return ((t.textContent = "Vul naam en voornaam in."), null);
  if (!e.categorie) return ((t.textContent = "Kies een categorie."), null);
  const n = parseInt(e.lidSinds, 10),
    a = parseInt(e.lidTot, 10);
  return {
    naam: e.naam.trim(),
    voornaam: e.voornaam.trim(),
    adres: e.adres.trim(),
    email: e.email.trim(),
    telefoon: e.telefoon.trim(),
    categorie: e.categorie,
    lidSinds: isNaN(n) ? null : n,
    info: e.info.trim(),
    lidTot: isNaN(a) ? null : a,
    geenLid: !!($("#geenLid") && $("#geenLid").checked),
    bestuur: !!($("#bestuurLid") && $("#bestuurLid").checked),
    partnerId: e.partnerId || null,
  };
}
function nieuwLid() {
  (modal(
    "Nieuw lid",
    lidForm(),
    '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="lidOk">Lid toevoegen</button>',
  ),
    ($("#lidOk").onclick = async () => {
      const e = readLid();
      if (!e) return;
      let t = slug(e.naam + "-" + e.voornaam);
      if (S.leden.has(t)) {
        $("#lidErr").textContent = "Er bestaat al een lid met deze naam.";
        return;
      }
      (closeModal(), await write("leden", t, e), toast(naamVol(e) + " is toegevoegd."));
    }));
}
function toonLid(e) {
  const t = ctx(),
    n = t.rows.get(e);
  if (!n) return;
  const a = n.lid,
    i = n.lg.boeking,
    s =
      `<div class="grid g2"><dl class="kv">${a.lidnr != null ? `<dt>Lidnummer</dt><dd><b>${lidNr(a)}</b></dd>` : ""}<dt>Adres</dt><dd>${esc(a.adres) || "–"}</dd><dt>E-mail</dt><dd>${esc(a.email) || "–"}</dd><dt>Telefoon</dt><dd>${esc(a.telefoon) || "–"}</dd><dt>Categorie</dt><dd>${esc(a.categorie)}</dd><dt>Lid sinds</dt><dd>${esc(a.lidSinds || "–")}${n.jaren != null ? " (" + n.jaren + " jaar)" : ""}</dd>${a.info ? `<dt>Info</dt><dd>${esc(a.info)}</dd>` : ""}${a.lidTot ? `<dt>Lid tot</dt><dd>${a.lidTot}</dd>` : ""}${a.bestuur ? '<dt>Rol</dt><dd><span class="pill info">Bestuurslid</span></dd>' : ""}${a.geenLid ? '<dt>Status</dt><dd><span class="pill neutral">Oud lid</span></dd>' : ""}</dl>
   <div style="display:flex;flex-direction:column;gap:10px"><div><b>Lidgeld ${JAAR}</b> &nbsp;${lgPill(n)} <span style="color:var(--muted)">${eur(n.bedrag)}</span></div>

   <div class="fld" data-w><label for="lgOv">Lidgeldstatus</label><select id="lgOv" data-lgov="${esc(e)}">${selOpts(
     [
       ["", "Automatisch (uit de boekhouding)"],
       ["OK", "Manueel: betaald"],
       ["NOK", "Manueel: niet betaald"],
     ],
     n.jl.lidgeld || "",
   )}</select></div>
   ${n.lg.ok ? "" : `<button class="btn primary" data-w data-act="lidgeldBetaald" data-id="${esc(e)}" style="align-self:flex-start">Lidgeld ontvangen boeken</button>`}
   ${a.categorie !== "Erewacht" ? `<div><b>Punten ${JAAR}</b>: ${n.p.totaal} &nbsp;${medal(n.status)}${n.jl && n.jl.vrijstelling ? ` <span class="pill info" title="${esc(n.jl.vrijstelling.reden || "")}">vrijgesteld</span>` : ""}</div>${vrijHtml(a, e, n)}` : ""}</div></div>` +
      lidgeldHistHtml(a, n);
  (modal(
    naamVol(a),
    s,
    `<span class="grow"></span>${ROL === "admin" ? `<button class="btn" data-lidlinks="${esc(a.id)}" data-st="${a.categorie !== "Erewacht" ? 1 : ""}">${ic("link")}Persoonlijke pagina's</button>` : ""}<button class="btn primary" data-w id="lidEdit">Gegevens wijzigen</button>`,
    { wide: !0 },
  ),
    ($("#lidEdit").onclick = () => {
      (modal(
        "Lid wijzigen",
        lidForm(a),
        '<button class="btn ghost danger" data-w id="lidDel">Verwijderen</button><span class="grow"></span><button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="lidOk">Bewaren</button>',
      ),
        ($("#lidDel").onclick = () =>
          confirmBox(
            `<b>${esc(naamVol(a))}</b> definitief verwijderen? Wil je iemand enkel niet meer als lid tonen, vul dan beter "Lid tot en met" in.`,
            "Verwijderen",
            async () => {
              (await write("leden", e, null, { del: !0 }), toast("Lid verwijderd."));
            },
          )),
        ($("#lidOk").onclick = async () => {
          const l = readLid();
          l &&
            (!l.geenLid &&
              (a.geenLid || (a.lidTot && a.lidTot < JAAR)) &&
              l.lidTot &&
              l.lidTot < JAAR &&
              l.lidTot === a.lidTot &&
              (l.lidTot = null),
            l.geenLid && !a.geenLid && a.lidTot && a.lidTot < JAAR && (l.geenLid = !1),
            closeModal(),
            await write("leden", e, { ...stripId(S.leden.get(e) || a), ...l }),
            toast(l.geenLid && !a.geenLid ? naamVol(l) + " is nu oud lid." : "Gegevens bewaard."));
        }));
    }));
}
function lidgeldHist(e) {
  const t = norm(e.naam),
    n = norm(e.voornaam),
    a = alleJaren();
  if (!a.length || !t || !n) return [];
  const i = new Map();
  for (const o of a)
    for (const d of o.rows) {
      if (d.richting === "uit") continue;
      const c = norm(d.mededeling),
        b = c + " " + norm(d.partij);
      if (!(d.lidId === e.id || ((c.includes("lidgeld") || norm(d.categorie).startsWith("lidgeld")) && b.includes(t) && b.includes(n))))
        continue;
      const u = c.match(/lidgeld.{0,40}?\b(20\d\d)\b/);
      let p = o.jaar;
      if (d.lidgeldJaar) p = Number(d.lidgeldJaar);
      else if (u) {
        const m = +u[1];
        m >= o.jaar - 2 && m <= o.jaar + 1 && (p = m);
      }
      (i.has(p) || i.set(p, []), i.get(p).push({ ...d, _jaar: o.jaar }));
    }
  const s = Math.max(e.lidSinds || 0, a[0].jaar),
    l = i.has(JAAR + 1) ? JAAR + 1 : Math.min(JAAR, e.lidTot || JAAR),
    r = [];
  for (let o = l; o >= s; o--) {
    const d = S.jaarleden.get(o + "_" + e.id);
    r.push({ y: o, bet: i.get(o) || [], ov: d && d.lidgeld, jl: d });
  }
  return r;
}
const LG_VRIJ = { 2021: "Vrijgesteld" },
  LG_REG = 2025;
function lidgeldHistHtml(e, t) {
  const n = lidgeldHist(e);
  if (!n.length) return "";
  const a = isEreVoorzitter(e);
  let i = 0;
  const s = n
      .map((d) => {
        const c = d.y !== JAAR && LG_VRIJ[d.y] && !d.bet.length && d.ov !== "NOK",
          b = !c && d.y < LG_REG && !d.bet.length && !d.ov && !a,
          g = d.y === JAAR ? t.lg.ok : d.ov === "OK" || c || b || (d.ov !== "NOK" && (d.bet.length > 0 || a));
        g && i++;
        const u = d.bet[0],
          p = c
            ? `<span class="pill neutral" title="Geen lidgeld gevraagd dit jaar">${esc(LG_VRIJ[d.y])}</span>`
            : b
              ? '<span class="pill ok" title="Lidgelden van voor ' + LG_REG + ' zijn geregulariseerd als betaald">✓ Geregulariseerd</span>'
              : a && !d.bet.length
                ? '<span class="pill neutral">vrijgesteld</span>'
                : g
                  ? '<span class="pill ok">✓ Betaald</span>'
                  : '<span class="pill nok">Niet gevonden</span>';
        return `<tr><td><b>${d.y}</b></td><td>${p}</td><td style="white-space:nowrap">${u ? fmtDate(u.datum) : d.jl && d.jl.lidgeldOp && d.y !== JAAR ? fmtDate(d.jl.lidgeldOp) : ""}</td><td class="num">${u ? eur(d.bet.reduce((m, f) => m + f.bedrag, 0)) : d.jl && d.jl.lidgeldBedrag && d.y !== JAAR ? eur(d.jl.lidgeldBedrag) : ""}</td><td class="trunc" style="max-width:340px" title="${esc(u ? u.mededeling : "")}">${!u && d.jl && d.jl.lidgeldMededeling && d.y !== JAAR ? esc(d.jl.lidgeldMededeling) : ""}${u ? esc(u.mededeling) + (u._jaar !== d.y ? ` <span style="color:var(--muted)">(geboekt in ${u._jaar})</span>` : "") : ""}${d.bet.length > 1 ? ` <span class="pill neutral">${d.bet.length} betalingen</span>` : ""}${d.y > JAAR && u ? ' <span class="pill neutral">vooruitbetaald</span>' : ""}</td></tr>`;
      })
      .join(""),
    l = n.find((d) => d.y === JAAR),
    r = l && l.bet.length > 1 ? l.bet.filter((d) => d.id).sort((d, c) => (d.datum || "").localeCompare(c.datum || "")) : [];
  return (
    (r.length > 1
      ? `<div class="note info" style="margin:0 0 10px;display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px"><span style="flex:1 1 260px"><b>${r.length} lidgeldbetalingen in ${JAAR}.</b> Werd er dubbel betaald? Laat één betaling meetellen als lidgeld voor ${JAAR + 1}.</span>${r
          .slice(1)
          .map(
            (d) =>
              `<button class="btn sm" style="white-space:normal;text-align:left;max-width:100%" data-w data-act="lgNaarVolgend" data-id="${esc(d.id)}">Betaling van ${fmtDate(d.datum)} (${eur(d.bedrag)}) gebruiken voor ${JAAR + 1}</button>`,
          )
          .join("")}</div>`
      : "") +
    `<div><div style="display:flex;align-items:baseline;gap:10px;margin:6px 0 8px"><b>Lidgeld per jaar</b><span style="color:var(--muted);font-size:13px">${i} van ${n.length} jaar in orde</span></div>
  <div class="tw" style="max-height:300px;border:1px solid var(--line);border-radius:8px"><table class="rcards"><thead><tr><th>Jaar</th><th>Status</th><th>Datum</th><th class="num">Bedrag</th><th>Mededeling</th></tr></thead><tbody>${s}</tbody></table></div>
  </div>`
  );
}
function lidgeldBetaald(e) {
  const t = ctx(),
    n = t.rows.get(e),
    a = n.lid;
  boekingForm(
    {
      datum: todayISO().startsWith(String(JAAR)) ? todayISO() : JAAR + "-12-31",
      categorie: "Lidgeld",
      mededeling: `${a.naam} ${a.voornaam} lidgeld ${JAAR}`,
      partij: naamVol(a),
      rekening: "Kas",
      bedrag: n.bedrag,
      richting: "in",
      lidId: e,
    },
    null,
    "Lidgeld ontvangen",
  );
}
function boekingForm(e, t, n) {
  const a = cfg(),
    i = ctx(),
    s = [["", "— geen —"], ...i.leden.map((r) => [r.id, r.naam + " " + r.voornaam])],
    l = t
      ? `<div class="full muted small">Bron: ${esc(bronLabel(e))}${e.bankRef ? " · Bankreferentie " + esc(e.bankRef) : ""}${e.regelNaam ? " · " + esc(e.regelNaam) : ""}${e.status === "controle" ? ' · <span class="pill warn">nog te controleren</span>' : ""}</div>`
      : "";
  (modal(
    n || (t ? "Transactie " + (e.nr ?? "") + " wijzigen" : "Nieuwe transactie"),
    `<form id="fBoek" class="form">
    ${fld("bDatum", "Datum *", `<input id="bDatum" name="datum" type="date" value="${esc(e.datum || todayISO())}" required>`)}
    ${fld("bCat", "Categorie *", `<select id="bCat" name="categorie"><option value="">Kies…</option>${selOpts(catList(i), e.categorie)}</select>`)}
    ${fld("bPartij", "Tegenpartij (betaald aan / ontvangen van)", inp("bPartij", e.partij, 'name="partij"'), "full")}
    ${fld("bMed", "Mededeling *", inp("bMed", e.mededeling, 'name="mededeling"'), "full")}
    ${fld("bBedrag", "Bedrag (€) *", inp("bBedrag", e.bedrag != null ? String(e.bedrag).replace(".", ",") : "", 'name="bedrag" inputmode="decimal" placeholder="0,00"'))}
    ${fld(
      "bRich",
      "In of uit *",
      `<select id="bRich" name="richting">${selOpts(
        [
          ["in", "In (ontvangst)"],
          ["uit", "Uit (uitgave)"],
        ],
        e.richting || "in",
      )}</select>`,
    )}
    ${fld("bRek", "Rekening of kas *", `<select id="bRek" name="rekening">${selOpts(["Kas", "Rekening"], e.rekening || "Kas")}</select>`)}
    ${fld("bIban", "Rekening tegenpartij", inp("bIban", e.iban, 'name="iban" placeholder="BE.. .... .... ...."'))}
    ${fld("bLgJ", "Lidgeld voor jaar", `<select id="bLgJ" name="lidgeldJaar">${selOpts([["", "Boekjaar van de transactie"], ...[JAAR - 1, JAAR + 1].map((r) => [String(r), "Lidgeld " + r + (r > JAAR ? " (vooruitbetaald)" : "")])], e.lidgeldJaar ? String(e.lidgeldJaar) : "")}</select>`)}${fld("bWj", "Hoort bij werkjaar", `<select id="bWj" name="werkjaar">${selOpts([["", "Automatisch (datum en categorie)"], ...[JAAR - 1, JAAR, JAAR + 1].map((r) => [String(r), "Werkjaar " + r])], e.werkjaar ? String(e.werkjaar) : "")}</select>`)}${fld("bLid", "Gekoppeld lid (lidgeld)", `<select id="bLid" name="lidId">${selOpts(s, e.lidId || "")}</select>`, "full")}
    ${l}<div class="err full" id="boekErr"></div></form>`,
    `${t ? '<button class="btn ghost danger" id="bDel">Verwijderen</button><button class="btn ghost" id="bRegel">Regel maken</button><span class="grow"></span>' : ""}<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="bOk">${t ? "Bewaren" : "Toevoegen"}</button>`,
    { wide: !1 },
  ),
    ($("#bOk").onclick = async () => {
      const r = formData($("#fBoek")),
        o = $("#boekErr"),
        d = r2(Math.abs(num(r.bedrag)));
      if (!r.datum) {
        o.textContent = "Kies een datum.";
        return;
      }
      if (Number(r.datum.slice(0, 4)) !== JAAR) {
        o.textContent = `De datum valt buiten boekjaar ${JAAR}. Kies eerst het juiste boekjaar in Instellingen.`;
        return;
      }
      if (!r.categorie) {
        o.textContent = "Kies een categorie.";
        return;
      }
      if (!r.mededeling.trim() && !r.partij.trim()) {
        o.textContent = "Vul een mededeling of tegenpartij in.";
        return;
      }
      if (!d) {
        o.textContent = "Vul een bedrag in.";
        return;
      }
      const c = t ? e.nr : nextNr(),
        g = {
          ...(t ? stripId(S.boekingen.get(t) || e) : { bron: "manueel" }),
          jaar: JAAR,
          nr: c,
          datum: r.datum,
          categorie: r.categorie,
          mededeling: r.mededeling.trim(),
          partij: r.partij.trim(),
          iban: r.iban.trim(),
          rekening: r.rekening,
          bedrag: d,
          richting: r.richting,
          lidId: r.lidId || null,
          lidgeldJaar: r.lidgeldJaar ? Number(r.lidgeldJaar) : null,
          werkjaar: r.werkjaar ? Number(r.werkjaar) : null,
          status: null,
        };
      (closeModal(),
        await write("boekingen", t || newId("boekingen"), g),
        toast(t ? "Transactie bewaard." : "Transactie " + c + " toegevoegd."));
    }),
    t &&
      (($("#bDel").onclick = () =>
        confirmBox(
          "Transactie " + esc(e.nr ?? "") + " (“" + esc(e.mededeling || e.partij) + "”, " + eur(e.bedrag) + ") verwijderen?",
          "Verwijderen",
          async () => {
            (await write("boekingen", t, null, { del: !0 }), toast("Transactie verwijderd."));
          },
        )),
      ($("#bRegel").onclick = () => {
        const r = S.boekingen.get(t) || e;
        (closeModal(), regelVan(r));
      })));
}
function nextNr() {
  let e = 0;
  for (const t of S.boekingen.values()) t.jaar === JAAR && t.nr > e && (e = t.nr);
  return e + 1;
}
async function patchBoekingen(e, t, n) {
  const a = [];
  for (const i of e) {
    const s = S.boekingen.get(i);
    if (!s) continue;
    const l = t(s);
    l && a.push(["boekingen", i, { ...stripId(s), ...l }]);
  }
  if (!a.length) return (toast("Er was niets te wijzigen."), 0);
  try {
    await writeMany(a, () => {});
  } catch (i) {
    return (handleWriteError(i), 0);
  }
  return (toast(n.replace("{n}", a.length)), a.length);
}
function exportBoek() {
  const e = journalList(),
    t = XLSX.utils.book_new();
  (XLSX.utils.book_append_sheet(
    t,
    XLSX.utils.json_to_sheet(
      e.map((n) => ({
        Nr: n.nr,
        Datum: fmtDate(n.datum),
        Categorie: n.categorie,
        Tegenpartij: n.partij,
        "Rekening tegenpartij": n.iban || "",
        Mededeling: n.mededeling,
        "Rekening/Kas": n.rekening,
        In: n.richting !== "uit" ? n.bedrag : "",
        Uit: n.richting === "uit" ? n.bedrag : "",
        Bron: bronLabel(n),
        Bankreferentie: n.bankRef || "",
      })),
    ),
    "Transacties " + JAAR,
  ),
    save(
      "VBHA_boekingen_" + JAAR + (UI.boekMaand ? "_" + UI.boekMaand : "") + ".xlsx",
      XLSX.write(t, { type: "array", bookType: "xlsx" }),
    ));
}
let IMP = null;
function parseDatum(e) {
  if (e instanceof Date && !isNaN(e))
    return e.getFullYear() + "-" + String(e.getMonth() + 1).padStart(2, "0") + "-" + String(e.getDate()).padStart(2, "0");
  if (typeof e == "number" && e > 2e4 && e < 8e4) {
    const a = XLSX.SSF.parse_date_code(e);
    return a.y + "-" + String(a.m).padStart(2, "0") + "-" + String(a.d).padStart(2, "0");
  }
  const t = String(e ?? "").trim();
  let n = t.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})/);
  if (n) {
    let a = +n[3];
    return (a < 100 && (a += 2e3), a + "-" + n[2].padStart(2, "0") + "-" + n[1].padStart(2, "0"));
  }
  return ((n = t.match(/^(\d{4})-(\d{2})-(\d{2})/)), n ? n[0] : "");
}
function importBank() {
  modal(
    "Bankafschrift importeren",
    `<p style="margin:0">Kies het bestand met verrichtingen dat je in Argenta downloadde (CSV of Excel). Alles komt op <b>Rekening</b> in boekjaar <b>${JAAR}</b>.</p>
   <div><label class="btn primary" for="bankFile" style="cursor:pointer">${ic("upload")}Bestand kiezen</label><input type="file" id="bankFile" accept=".csv,.xlsx,.xls" hidden></div><div id="impArea"></div>`,
    "",
    { wide: !0 },
  );
}
function readBankFile(e) {
  const t = new FileReader();
  ((t.onload = () => {
    try {
      const n = XLSX.read(new Uint8Array(t.result), { type: "array", cellDates: !0 }),
        a = n.Sheets[n.SheetNames[0]],
        i = XLSX.utils.sheet_to_json(a, { header: 1, raw: !0, defval: "" });
      let s = i.findIndex((o) => o.some((d) => /datum/i.test(String(d))));
      s < 0 && (s = 0);
      const l = i[s].map((o) => String(o).trim()),
        r = (o, d) => {
          const c = l.findIndex((b) => o.test(b));
          return c >= 0 ? c : d;
        };
      ((IMP = {
        bestand: e.name,
        head: l,
        rows: i.slice(s + 1).filter((o) => o.some((d) => d !== "")),
        map: {
          datum: r(/^boek(ings)?datum/i, r(/datum/i, 1)),
          bedrag: r(/bedrag/i, 5),
          partij: r(/naam/i, 9),
          mededeling: r(/mededeling|omschrijving/i, 10),
          iban: r(/rekening.*tegen|tegenrekening|iban/i, -1),
          ref: r(/referentie|^ref/i, -1),
        },
      }),
        buildImp());
    } catch {
      $("#impArea").innerHTML = '<div class="err">Dit bestand kon niet gelezen worden. Kies het CSV- of Excel-bestand van de bank.</div>';
    }
  }),
    t.readAsArrayBuffer(e));
}
function bankDocId(e, t) {
  return e ? "bk-" + t + "-" + slug(e).slice(0, 120) : null;
}
function buildImp() {
  const { head: e, rows: t, map: n } = IMP,
    a = ctx(),
    i = catList(a),
    s = [...S.boekingen.values()],
    l = new Set();
  IMP.items = t
    .map((g) => {
      const u = (v) => (n[v] >= 0 ? g[n[v]] : ""),
        p = parseDatum(u("datum")),
        m = num(u("bedrag")),
        f = String(u("partij") ?? "").trim(),
        h = String(u("mededeling") ?? "").trim(),
        k = String(u("iban") ?? "")
          .replace(/\s+/g, " ")
          .trim(),
        j = String(u("ref") ?? "").trim(),
        E = { datum: p, bedrag: r2(Math.abs(m)), richting: m < 0 ? "uit" : "in", partij: f, mededeling: h, iban: k, bankRef: j },
        y = bankDocId(j, JAAR),
        x = p + "|" + E.bedrag + "|" + norm(f) + "|" + E.richting,
        T =
          (y && S.boekingen.has(y)) ||
          s.some(
            (v) =>
              (j && v.bankRef === j) ||
              (v.datum === p && r2(v.bedrag) === E.bedrag && norm(v.partij) === norm(f) && (v.richting || "in") === E.richting),
          ) ||
          l.has(y || x);
      l.add(y || x);
      const A = !!p && Number(p.slice(0, 4)) !== JAAR,
        z = suggest(E);
      return { ...E, docId: y, sug: z, categorie: z ? z.categorie : "", dub: T, buiten: A, ok: !!p && !!E.bedrag && !T && !A };
    })
    .filter((g) => g.datum || g.bedrag);
  const r = (g, u, p) =>
      `<div class="fld"><label for="map_${g}">${u}</label><select id="map_${g}" data-map="${g}">${p ? '<option value="-1">(geen)</option>' : ""}${e.map((m, f) => `<option value="${f}"${f === n[g] ? " selected" : ""}>${String.fromCharCode(65 + f)}: ${esc(m || "(leeg)")}</option>`).join("")}</select></div>`,
    o = IMP.items.filter((g) => g.ok).length,
    d = IMP.items.filter((g) => g.dub).length,
    c = IMP.items.filter((g) => g.buiten).length,
    b = IMP.items.filter((g) => g.ok && g.sug && g.sug.zeker).length;
  (($("#impArea").innerHTML =
    `<details class="mapping"><summary>Kolommen controleren</summary><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr));margin-top:10px">${r("datum", "Datum")}${r("bedrag", "Bedrag")}${r("partij", "Naam tegenpartij")}${r("mededeling", "Mededeling")}${r("iban", "Rekening tegenpartij", 1)}${r("ref", "Bankreferentie", 1)}</div></details>
   <div class="sumbar boxed"><span><b>${IMP.items.length}</b> regels gelezen</span><span><b>${o}</b> nieuw</span><span><b>${b}</b> met regel</span><span><b>${o - b}</b> naar Te verwerken</span>${d ? `<span>${d} al geboekt</span>` : ""}${c ? `<span class="out">${c} buiten ${JAAR}</span>` : ""}</div>
   <div class="tw" style="max-height:50vh;border:1px solid var(--line);border-radius:8px"><table class="journal"><thead><tr><th class="chk"><input type="checkbox" id="impAll" aria-label="Alles selecteren"${o ? " checked" : ""}></th><th>Datum</th><th>Omschrijving</th><th class="num">Bedrag</th><th>Categorie</th><th>Status</th></tr></thead><tbody>
   ${IMP.items
     .map(
       (
         g,
         u,
       ) => `<tr${g.ok ? "" : ' class="dim"'}><td class="chk"><input type="checkbox" data-impok="${u}"${g.ok ? " checked" : ""} aria-label="Regel ${u + 1} importeren"></td><td class="nowrap">${fmtDate(g.datum) || '<span class="err">?</span>'}</td>
   <td class="desc"><div class="d1">${esc(g.partij || "—")}${g.iban ? ` <span class="muted small">${esc(g.iban)}</span>` : ""}</div><div class="d2">${esc(g.mededeling)}</div></td><td class="num">${bedragCel(g)}</td>
   <td><select class="sel sm" data-impcat="${u}" aria-label="Categorie regel ${u + 1}"><option value="">Te verwerken</option>${selOpts(i, g.categorie)}</select></td>
   <td class="small">${g.dub ? '<span class="pill neutral">al geboekt</span>' : g.buiten ? '<span class="pill warn">ander jaar</span>' : g.sug ? `<span class="${g.sug.zeker ? "in" : "muted"}" title="${esc(g.sug.naam)}">${g.sug.zeker ? "✓ regel" : "voorstel"}</span>` : '<span class="muted">geen regel</span>'}</td></tr>`,
     )
     .join("")}</tbody></table></div>
   <div class="bar" style="justify-content:flex-end"><span id="impProg" class="muted"></span><button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="impGo">Geselecteerde regels importeren</button></div>`),
    ($("#impGo").onclick = doImport));
}
async function doImport() {
  const e = IMP.items.filter((s) => s.ok && s.datum && s.bedrag);
  if (!e.length) {
    toast("Er is niets geselecteerd.", !0);
    return;
  }
  if (e.some((s) => Number(s.datum.slice(0, 4)) !== JAAR)) {
    toast("Sommige geselecteerde regels vallen buiten boekjaar " + JAAR + ".", !0);
    return;
  }
  (($("#impGo").disabled = !0), e.sort((s, l) => s.datum.localeCompare(l.datum)));
  let t = nextNr();
  const n = [];
  let a = 0;
  for (const s of e) {
    const l = s.sug && s.sug.zeker && s.categorie === s.sug.categorie,
      r = s.categorie ? (l ? null : s.sug && s.categorie === s.sug.categorie ? "controle" : null) : null;
    (!s.categorie || r === "controle") && a++;
    const o = {
      jaar: JAAR,
      nr: t++,
      datum: s.datum,
      categorie: s.categorie,
      mededeling: s.mededeling,
      partij: s.partij,
      iban: s.iban,
      bankRef: s.bankRef || "",
      rekening: "Rekening",
      bedrag: s.bedrag,
      richting: s.richting,
      lidId: s.categorie === "Lidgeld" ? findLid(s) : null,
      bron: "bank",
      status: r,
      regelNaam: s.sug && s.categorie === s.sug.categorie ? s.sug.naam : "",
    };
    n.push(["boekingen", s.docId || newId("boekingen"), o]);
  }
  const i = $("#impProg");
  try {
    await writeMany(n, (s) => {
      i && (i.textContent = s + " / " + n.length);
    });
  } catch (s) {
    (handleWriteError(s), ($("#impGo").disabled = !1));
    return;
  }
  try {
    await write("imports", newId("imports"), {
      tijd: new Date().toISOString(),
      bestand: IMP.bestand || "",
      bron: "bestand",
      jaar: JAAR,
      nieuw: n.length,
      dubbel: IMP.items.filter((s) => s.dub).length,
      open: a,
    });
  } catch {}
  (closeModal(),
    toast(n.length + " transacties geïmporteerd" + (a ? ", " + a + " te verwerken." : ".")),
    a && (location.hash = "verwerken"));
}
function sponsorForm(e, t) {
  (modal(
    t ? spNaam(e) : "Nieuwe sponsor",
    `<form id="fSp" class="form">
   ${fld("sW", "Weergavenaam", inp("sW", e.weergave, 'name="weergave" placeholder="Zoals we de sponsor kennen, bv. Hubo"'))}${fld("sB", "Bedrijfsnaam (officieel) *", inp("sB", e.bedrijf, 'name="bedrijf" placeholder="bv. Jasam"'))}${fld("sV", "Voornaam contact", inp("sV", e.voornaam, 'name="voornaam"'))}${fld("sN", "Naam contact", inp("sN", e.naam, 'name="naam"'))}
   ${fld("sA", "Adres", inp("sA", e.adres, 'name="adres"'), "full")}${fld("sE", "E-mail", inp("sE", e.email, 'name="email" type="email"'))}${fld("sT", "Telefoon", inp("sT", e.telefoon, 'name="telefoon"'))}
   ${fld("sK", "KBO-nummer", inp("sK", e.kbo, 'name="kbo"'))}${fld("sBd", "Bedrag (€)", inp("sBd", e.bedrag, 'name="bedrag" inputmode="decimal"'))}
   <label class="full sp-nat"><input type="checkbox" id="sNat"${(e.naturaJaren || []).includes(JAAR) ? " checked" : ""}><span><b>Voldaan in ${JAAR}</b></span></label>${t ? spBetHtml(t) : ""}<div class="err full" id="spErr"></div></form>`,
    `${t ? '<button class="btn ghost danger" data-w id="spDel">Verwijderen</button><span class="grow"></span>' : ""}<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" data-w id="spOk">Bewaren</button>`,
  ),
    canWrite || $$("#fSp input").forEach((n) => (n.disabled = !0)),
    e || (e = {}),
    ($("#spOk").onclick = async () => {
      const n = formData($("#fSp"));
      if (!n.bedrijf.trim()) {
        $("#spErr").textContent = "Vul de naam van het bedrijf in.";
        return;
      }
      const a = new Set((e.naturaJaren || []).map(Number));
      $("#sNat").checked ? a.add(JAAR) : a.delete(JAAR);
      const i = {
        ...stripId((t && S.sponsors.get(t)) || e),
        ...n,
        bedrijf: n.bedrijf.trim(),
        weergave: String(n.weergave || "").trim(),
        bedrag: num(n.bedrag),
        naturaJaren: [...a].sort(),
      };
      (closeModal(), await write("sponsors", t || newId("sponsors"), i), toast("Sponsor bewaard."));
    }),
    t && spBetBind(t),
    t &&
      ($("#spDel").onclick = () =>
        confirmBox("Sponsor <b>" + esc(spNaam(e)) + "</b> verwijderen?", "Verwijderen", async () => {
          (await write("sponsors", t, null, { del: !0 }), toast("Sponsor verwijderd."));
        })));
}
const stripId = (e) => {
  const { id: t, ...n } = e || {};
  return n;
};
function setJL(e, t) {
  const n = JAAR + "_" + e,
    a = S.jaarleden.get(n) || null,
    s = { ...stripId(a || { jaar: JAAR, lidId: e }), jaar: JAAR, lidId: e, ...t };
  return (S.jaarleden.set(n, { ...s, id: n }), (dirty = !0), write("jaarleden", n, s, { oud: a }));
}
function setJLid(e, t) {
  const n = S.jaarleden.get(e);
  if (!n) return;
  const a = { ...stripId(n), ...t };
  return (S.jaarleden.set(e, { ...a, id: e }), (dirty = !0), write("jaarleden", e, a, { oud: n }));
}
async function saveJaar(e) {
  const t = jaarCfg(JAAR),
    n = (i, s) => (e[i] === void 0 ? s : num(e[i])),
    a = {
      jaar: JAAR,
      beginKas: r2(n("beginKas", t.beginKas)),
      beginRekening: r2(n("beginRekening", t.beginRekening)),
      lidgeld: { gewoon: n("lg_gewoon", t.lidgeld.gewoon), erewacht: n("lg_erewacht", t.lidgeld.erewacht) },
      gewichten: { kaarten: n("w_kaarten"), kalenders: n("w_kalenders"), shifts: n("w_shifts"), vergaderingen: n("w_vergaderingen") },
      drempels: { brons: t.drempels.brons || 0, zilver: n("d_zilver"), goud: n("d_goud") },
      kalenderStock: n("kalenderStock"),
      perDoos: Math.max(1, n("perDoos") || 100),
      kaartUrl: String(e.kaartUrl || "").trim(),
    };
  (await write("jaren", String(JAAR), { ...stripId(S.jaren.get(String(JAAR))), ...a }), toast("Boekjaar " + JAAR + " bewaard."));
}
async function nieuwJaar() {
  const e = jaren(),
    t = e[e.length - 1],
    n = JAAR;
  ((JAAR = t), (dirty = !0));
  const a = ctx(),
    i = a.c;
  ((JAAR = n),
    (dirty = !0),
    confirmBox(`Boekjaar <b>${t + 1}</b> openen met beginsaldo kas ${eur(a.kas)} en rekening ${eur(a.rek)}?`, "Openen", async () => {
      (await write("jaren", String(t + 1), {
        jaar: t + 1,
        beginKas: a.kas,
        beginRekening: a.rek,
        gewichten: i.gewichten,
        drempels: i.drempels,
        korting: i.korting,
        lidgeld: i.lidgeld,
        kalenderStock: i.kalenderStock,
        perDoos: i.perDoos,
      }),
        await write("config", "algemeen", { ...stripId(S.config.get("algemeen")), actiefJaar: t + 1 }),
        (JAAR = t + 1),
        ls.set("jaar", JAAR),
        (dirty = !0),
        toast("Boekjaar " + JAAR + " is geopend."),
        render(!0));
    }));
}
async function save(e, t) {
  try {
    const n = /\.json$/i.test(e)
        ? "application/json"
        : /\.zip$/i.test(e)
          ? "application/zip"
          : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      a = t instanceof Blob ? t : new Blob([t], { type: n }),
      i = document.createElement("a");
    ((i.href = URL.createObjectURL(a)),
      (i.download = e),
      document.body.appendChild(i),
      i.click(),
      setTimeout(() => {
        (URL.revokeObjectURL(i.href), i.remove());
      }, 1500));
  } catch {
    toast("Downloaden lukte niet.", !0);
  }
}
function exportXlsx() {
  const e = ctx(),
    t = XLSX.utils.book_new(),
    n = [...e.leden, ...e.oud].map((a) => e.rows.get(a.id)).filter((a) => a.huidig);
  (XLSX.utils.book_append_sheet(
    t,
    XLSX.utils.json_to_sheet(
      n.map((a) => ({
        Naam: a.lid.naam,
        Voornaam: a.lid.voornaam,
        Status: a.status,
        Adres: a.lid.adres,
        Email: a.lid.email,
        Telefoon: a.lid.telefoon,
        Categorie: a.lid.categorie,
        "Lid sinds": a.lid.lidSinds,
        Lidgeld: a.lg.ok ? "OK" : "NOK",
        Info: a.lid.info,
      })),
    ),
    "Ledenadministratie",
  ),
    XLSX.utils.book_append_sheet(
      t,
      XLSX.utils.json_to_sheet(
        n
          .filter((a) => a.lid.categorie !== "Erewacht")
          .map((a) => ({
            Naam: a.lid.naam,
            Voornaam: a.lid.voornaam,
            Kaarten: a.jl.kaarten || 0,
            Kalenderdozen: a.jl.kalUitgevoerd || 0,
            Shifts: a.jl.shifts || 0,
            Vergaderingen: a.jl.vergaderingen || 0,
            "Extra inspanningen": a.jl.extraTekst || "",
            "Extra punten": a.jl.extraPunten || 0,
            "Totaal punten": a.p.totaal,
            Status: a.status,
          })),
      ),
      "Puntensysteem",
    ),
    XLSX.utils.book_append_sheet(
      t,
      XLSX.utils.json_to_sheet([
        {
          Nr: "",
          Datum: "",
          Categorie: "",
          Mededeling: "Overdracht kas",
          "Betaald aan/Ontvangen van": "",
          "Rekening/Kas": "Kas",
          Bedrag: e.c.beginKas,
          "IN/UIT": "in",
        },
        {
          Nr: "",
          Datum: "",
          Categorie: "",
          Mededeling: "Overdracht rekening",
          "Betaald aan/Ontvangen van": "",
          "Rekening/Kas": "Rekening",
          Bedrag: e.c.beginRekening,
          "IN/UIT": "in",
        },
        ...e.boek.map((a) => ({
          Nr: a.nr,
          Datum: fmtDate(a.datum),
          Categorie: a.categorie,
          Mededeling: a.mededeling,
          "Betaald aan/Ontvangen van": a.partij,
          "Rekening/Kas": a.rekening,
          Bedrag: a.bedrag,
          "IN/UIT": a.richting,
          "Cumul kas": a._kas,
          "Cumul rekening": a._rek,
          SALDO: r2(a._kas + a._rek),
        })),
      ]),
      "Boekhouding",
    ),
    XLSX.utils.book_append_sheet(
      t,
      XLSX.utils.json_to_sheet(
        kalStats(e).rows.map((a) => ({
          Persoon: kalNaam(a),
          Opgehaald: a.kalOpgehaald || 0,
          Uitgevoerd: a.kalUitgevoerd || 0,
          Punten: (a.kalUitgevoerd || 0) * e.c.gewichten.kalenders,
        })),
      ),
      "Kalenders",
    ),
    XLSX.utils.book_append_sheet(
      t,
      XLSX.utils.json_to_sheet(
        [...S.sponsors.values()].map((a) => ({
          Bedrijf: a.bedrijf,
          Naam: a.naam,
          Voornaam: a.voornaam,
          Adres: a.adres,
          Email: a.email,
          Telefoon: a.telefoon,
          "KBO nr.": a.kbo,
          Bedrag: num(a.bedrag),
        })),
      ),
      "Sponsorbeheer",
    ),
    save("VBHA_" + JAAR + ".xlsx", XLSX.write(t, { type: "array", bookType: "xlsx" })));
}
function exportJson() {
  const e = {};
  for (const t of COLS) e[t] = [...S[t].values()];
  save("VBHA_backup_" + todayISO() + ".json", JSON.stringify(e, null, 1));
}
function parseVBHA(e, t) {
  const n = XLSX.utils,
    a = (v) => e.Sheets[v];
  if (!a("Ledenadministratie") || !a("Boekhouding"))
    throw new Error("Dit is geen VBHA-bestand: de tabbladen Ledenadministratie en Boekhouding ontbreken.");
  const i = (v, w) => {
      const M = a(v) && a(v)[w];
      return M || null;
    },
    s = (v, w, M) => {
      const D = a(v)[n.encode_cell({ r: w - 1, c: M })];
      return D ? D.v : null;
    },
    l = (v, w, M) => {
      const D = a(v)[n.encode_cell({ r: w - 1, c: M })];
      return D && D.f ? String(D.f) : "";
    },
    r = (v) => n.decode_range(a(v)["!ref"]).e.r + 1,
    o = (v) => (v == null ? "" : String(v).trim()),
    d = (v) => (typeof v == "number" ? v : v == null || v === "" ? 0 : num(v));
  let c = null;
  const b = i("Dashboard", "A6");
  if (b) {
    const v = String(b.v).match(/20\d\d/);
    v && (c = +v[0]);
  }
  if (!c) {
    const v = o(s("Boekhouding", 8, 3)).match(/20\d\d/);
    v && (c = +v[0] + 1);
  }
  if (!c) {
    const v = String(t || "").match(/20\d\d/);
    v && (c = +v[0]);
  }
  if (!c) throw new Error("Het boekjaar van dit bestand kon niet bepaald worden.");
  const g = [];
  for (let v = 7; v <= r("Ledenadministratie"); v++) {
    const w = o(s("Ledenadministratie", v, 0));
    if (!w) continue;
    const M = s("Ledenadministratie", v, 7);
    g.push({
      id: slug(w + "-" + o(s("Ledenadministratie", v, 1))),
      naam: w,
      voornaam: o(s("Ledenadministratie", v, 1)),
      adres: o(s("Ledenadministratie", v, 3)),
      email: o(s("Ledenadministratie", v, 4)),
      telefoon: o(s("Ledenadministratie", v, 5)),
      categorie: o(s("Ledenadministratie", v, 6)),
      lidSinds: typeof M == "number" ? M : parseInt(M, 10) || null,
      info: o(s("Ledenadministratie", v, 9)),
    });
  }
  const u = { jaar: c, ...JSON.parse(JSON.stringify(DEF_JAAR)) },
    m = [...l("Ledenadministratie", 7, 2).matchAll(/<(\d+)/g)].map((v) => +v[1]);
  m.length >= 2 && (u.drempels = { zilver: m[0], goud: m[1] });
  const f = "Puntensysteem",
    h = new Map(),
    k = new Map(g.map((v) => [norm(v.naam) + "|" + norm(v.voornaam), v.id])),
    j = new Map(g.map((v) => [norm(v.voornaam + " " + v.naam), v.id])),
    E = !!a("Kalenders");
  if (a(f)) {
    for (let v = 7; v <= r(f); v++) {
      const w = (M) => l(f, v, M).match(/\*\s*([\d.]+)/);
      if (w(3) && w(5) && w(7) && w(9)) {
        u.gewichten = { kaarten: +w(3)[1], kalenders: +w(5)[1], shifts: +w(7)[1], vergaderingen: +w(9)[1] };
        break;
      }
    }
    for (let v = 7; v <= r(f); v++) {
      const w = o(s(f, v, 0));
      if (!w) continue;
      const M = k.get(norm(w) + "|" + norm(s(f, v, 1)));
      if (!M) continue;
      const D = {
        jaar: c,
        lidId: M,
        kaarten: d(s(f, v, 2)),
        shifts: d(s(f, v, 6)),
        vergaderingen: d(s(f, v, 8)),
        extraTekst: o(s(f, v, 10)),
        extraPunten: d(s(f, v, 11)),
      };
      (!E && d(s(f, v, 4)) && ((D.kalUitgevoerd = d(s(f, v, 4))), (D.kal = !0)),
        (D.kaarten || D.shifts || D.vergaderingen || D.extraTekst || D.extraPunten || D.kal) && h.set(c + "_" + M, D));
    }
  }
  if (E) {
    const v = "Kalenders",
      w = l(v, 3, 1).match(/^=?\s*(\d+)/);
    w && (u.kalenderStock = +w[1]);
    const M = s(v, 6, 1);
    typeof M == "number" && (u.gewichten.kalenders = M);
    for (let D = 9; D <= r(v); D++) {
      const I = o(s(v, D, 0));
      if (!I) continue;
      const B = j.get(norm(I)) || null,
        C = c + "_" + (B || "x-" + slug(I)),
        O = h.get(C) || { jaar: c, lidId: B };
      (Object.assign(O, { naam: B ? "" : I, kal: !0, kalOpgehaald: d(s(v, D, 1)), kalUitgevoerd: d(s(v, D, 2)) }), h.set(C, O));
    }
  }
  const y = "Boekhouding",
    x = [];
  for (let v = 8; v <= 9; v++) {
    const w = o(s(y, v, 5)),
      M = d(s(y, v, 6));
    /kas/i.test(w) ? (u.beginKas = M) : /rek/i.test(w) && (u.beginRekening = M);
  }
  let T = 0;
  for (let v = 10; v <= r(y); v++) {
    const w = s(y, v, 6);
    if (typeof w != "number") continue;
    const M = s(y, v, 1);
    let D = "";
    if (typeof M == "number") {
      const O = XLSX.SSF.parse_date_code(M);
      D = O.y + "-" + String(O.m).padStart(2, "0") + "-" + String(O.d).padStart(2, "0");
    } else D = parseDatum(M);
    const I = s(y, v, 0),
      B = typeof I == "number" ? I : null;
    T++;
    const C = o(s(y, v, 5));
    x.push({
      id: c + "-" + (B ?? "r" + T),
      jaar: c,
      nr: B ?? T,
      datum: D,
      categorie: o(s(y, v, 2)),
      mededeling: o(s(y, v, 3)),
      partij: o(s(y, v, 4)),
      rekening: /kas/i.test(C) ? "Kas" : "Rekening",
      bedrag: r2(Math.abs(w)),
      richting: /uit/i.test(o(s(y, v, 7))) !== w < 0 ? "uit" : "in",
      lidId: null,
    });
  }
  const A = new Set();
  for (const v of x) {
    for (; A.has(v.id); ) v.id += "b";
    A.add(v.id);
  }
  const z = [];
  if (a("Sponsorbeheer"))
    for (let v = 7; v <= r("Sponsorbeheer"); v++) {
      const w = o(s("Sponsorbeheer", v, 0));
      w &&
        z.push({
          id: slug(w),
          bedrijf: w,
          naam: o(s("Sponsorbeheer", v, 1)),
          voornaam: o(s("Sponsorbeheer", v, 2)),
          adres: o(s("Sponsorbeheer", v, 3)),
          email: o(s("Sponsorbeheer", v, 4)),
          telefoon: o(s("Sponsorbeheer", v, 5)),
          kbo: o(s("Sponsorbeheer", v, 6)),
          bedrag: d(s("Sponsorbeheer", v, 7)),
        });
    }
  return { Y: c, jaar: u, leden: g, jaarleden: [...h.entries()].map(([v, w]) => ({ id: v, ...w })), boekingen: x, sponsors: z };
}
const DEF_TEMPLATES = [
  {
    id: "uitnodiging-lidgeld",
    naam: "Uitnodiging lidgeld",
    groep: "lidgeld",
    onderwerp: "Uitnodiging verlenging lidmaatschap {jaar}",
    body: `Dag {voornaam}!

Ook in {jaar} rekenen we graag op jou als lid van onze vriendenkring. Het lidgeld bedraagt {bedrag} euro.

Wil je dit overschrijven op rekeningnummer {rekeningnummer} met als mededeling:
{mededeling}

Alvast bedankt voor je steun!

Met vriendelijke groeten,
Het bestuur van de vriendenkring`,
  },
  {
    id: "herinnering-lidgeld",
    naam: "Herinnering lidgeld",
    groep: "herinnering",
    onderwerp: "Herinnering verlenging lidmaatschap {jaar}",
    body: `Dag {voornaam}!

Volgens onze gegevens hebben we je lidgeld voor {jaar} nog niet ontvangen. Het bedrag is {bedrag} euro.

Je kan het overschrijven op rekeningnummer {rekeningnummer} met als mededeling:
{mededeling}

Heb je intussen al betaald? Dan mag je deze mail negeren.

Met vriendelijke groeten,
Het bestuur van de vriendenkring`,
  },
  {
    id: "nieuws",
    naam: "Nieuws van de vriendenkring",
    groep: "alle",
    onderwerp: "Nieuws van de vriendenkring",
    body: `Dag {voornaam}!



Met vriendelijke groeten,
Het bestuur van de vriendenkring`,
  },
];
let IMPORTING = !1;
async function writeMany(e, t) {
  let n = 0,
    a = 0,
    i = [];
  if (LOG_CLIENT) {
    const l = e.filter((r) => LOG_COLS.has(r[0]));
    if (l.length && l.length <= 50) i = l.map((r) => logEntry(r[0], r[1], (S[r[0]] && S[r[0]].get(r[1])) || null, r[2]));
    else if (l.length) {
      const r = {};
      l.forEach((d) => (r[d[0]] = (r[d[0]] || 0) + 1));
      const o = Object.entries(r).sort((d, c) => c[1] - d[1])[0][0];
      i = [
        {
          ts: new Date().toISOString(),
          wie: ME_NAME || "Onbekend",
          tabel: o,
          doc_id: "",
          actie: "bulk",
          info:
            Object.entries(r)
              .map(([d, c]) => c + " " + ({ leden: "leden", jaarleden: "punten/kalenderregels", boekingen: "transacties" }[d] || d))
              .join(", ") + " in één keer aangepast (import of bulkactie)",
          oud: null,
          nieuw: null,
        },
      ];
    }
  }
  const s = async () => {
    for (; n < e.length; ) {
      const l = e[n++];
      for (let r = 0; ; r++)
        try {
          const o = db.collection(l[0]).doc(l[1]);
          await (l[2] === null ? o.delete() : o.set(l[2]));
          break;
        } catch (o) {
          if (r < 5 && o && (o.code === "resource_exhausted" || o.code === "unavailable")) {
            await new Promise((d) => setTimeout(d, 600 * (r + 1) + Math.random() * 500));
            continue;
          }
          throw o;
        }
      t(++a);
    }
  };
  (await Promise.all([s(), s(), s(), s()]), logWrite(i));
}
function importExcelDialog() {
  modal(
    "Importeren uit Excel",
    `<p style="margin:0">Kies een VBHA-bestand (bv. <span class="kbd">VBHA_2025.xlsm</span>). Leden, boekhouding, punten, kalenders en sponsors van dat jaar worden ingelezen. Heb je meerdere jaren, importeer ze dan één voor één, het oudste eerst.</p>
    <label class="btn primary" for="xlsFile" style="align-self:flex-start;cursor:pointer">${ic("upload")}Excel-bestand kiezen</label><input type="file" id="xlsFile" accept=".xlsm,.xlsx" hidden><div id="xlsArea"></div>`,
    "",
  );
}
async function readVBHA(e) {
  const t = $("#xlsArea");
  t.innerHTML = '<div class="note info">Bestand lezen…</div>';
  let n;
  try {
    const s = XLSX.read(new Uint8Array(await e.arrayBuffer()), { type: "array" });
    n = parseVBHA(s, e.name);
  } catch (s) {
    t.innerHTML = '<div class="err">' + esc(s.message || "Het bestand kon niet gelezen worden.") + "</div>";
    return;
  }
  const a = [...S.boekingen.values()].filter((s) => s.jaar === n.Y).length,
    i = n.boekingen.reduce((s, l) => s + (l.richting === "uit" ? -1 : 1) * l.bedrag, 0);
  ((t.innerHTML = `<div class="note info"><b>Boekjaar ${n.Y}</b>: ${n.leden.length} leden, ${n.boekingen.length} transacties, ${n.jaarleden.length} punten- en kalenderregels, ${n.sponsors.length} sponsors. Beginsaldo kas ${eur(n.jaar.beginKas)}, rekening ${eur(n.jaar.beginRekening)}.</div>
   ${a ? `<div class="note">Boekjaar ${n.Y} bevat al ${a} transacties. Die worden vervangen door de transacties uit dit bestand, net als de punten en kalenders van ${n.Y}.</div>` : ""}
   <div class="bar" style="justify-content:flex-end"><span id="xlsProg" style="color:var(--muted)"></span><button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="xlsGo">Importeren</button></div>`),
    ($("#xlsGo").onclick = () => runImport(n)));
}
async function runImport(e) {
  (($("#xlsGo").disabled = !0), (IMPORTING = !0));
  const t = [],
    n = e.Y;
  for (const d of S.boekingen.values()) d.jaar === n && t.push(["boekingen", d.id, null]);
  for (const d of S.jaarleden.values()) d.jaar === n && t.push(["jaarleden", d.id, null]);
  const a = new Set(t.map((d) => d[0] + "/" + d[1])),
    i = (d, c, b) => {
      if (a.has(d + "/" + c)) {
        const g = t.findIndex((u) => u[0] === d && u[1] === c && u[2] === null);
        g >= 0 && t.splice(g, 1);
      }
      t.push([d, c, b]);
    },
    s = jaren(),
    l = Math.max(n, ...s),
    r = new Set(e.leden.map((d) => d.id));
  for (const d of e.leden) {
    const c = S.leden.get(d.id),
      { id: b, ...g } = d;
    if (c && n < Math.max(...s, 0)) {
      const u = {};
      (c.lidSinds == null && g.lidSinds && (u.lidSinds = g.lidSinds), Object.keys(u).length && i("leden", b, { ...stripId(c), ...u }));
      continue;
    }
    i("leden", b, { ...stripId(c), ...g, lidTot: c && c.lidTot && c.lidTot >= n ? c.lidTot : n >= l ? null : n });
  }
  if (n >= l)
    for (const d of S.leden.values())
      !r.has(d.id) && !d.lidTot && (!d.lidSinds || d.lidSinds < n) && i("leden", d.id, { ...stripId(d), lidTot: n - 1 });
  i("jaren", String(n), e.jaar);
  for (const d of e.boekingen) {
    const { id: c, ...b } = d;
    i("boekingen", c, b);
  }
  for (const d of e.jaarleden) {
    const { id: c, ...b } = d;
    i("jaarleden", c, b);
  }
  for (const d of e.sponsors) {
    const { id: c, ...b } = d;
    i("sponsors", c, { ...stripId(S.sponsors.get(c)), ...b });
  }
  if (!S.templates.size)
    for (const d of DEF_TEMPLATES) {
      const { id: c, ...b } = d;
      i("templates", c, b);
    }
  const o = $("#xlsProg");
  try {
    await writeMany(t, (d) => {
      o && (o.textContent = "Bezig: " + d + " / " + t.length);
    });
  } catch (d) {
    ((IMPORTING = !1),
      toast("Importeren onderbroken (" + ((d && d.code) || "fout") + "). Je kan het bestand opnieuw importeren.", !0),
      render());
    return;
  }
  ((IMPORTING = !1), (JAAR = n), ls.set("jaar", n), (dirty = !0), closeModal(), toast("Boekjaar " + n + " is geïmporteerd."), render(!0));
}
(document.addEventListener("click", async (e) => {
  if ((e.target.closest("#navmenu,.navdd") || closeNavMenu(), e.target.closest("#acct") || closeAcct(), e.target.closest("td.chk"))) return;
  const t = e.target.closest("[data-act]");
  if (!t) return;
  const n = t.dataset.act,
    a = t.dataset.id;
  if (n === "closeModalBg") {
    if (e.target !== t || MODAL_DOWN !== t) return;
    if (MODAL_VUIL && !MODAL_VUIL_OK) {
      ((MODAL_VUIL_OK = !0),
        toast("Je hebt iets gewijzigd dat nog niet bewaard is. Klik nog eens naast het venster om te sluiten zonder bewaren."),
        setTimeout(() => {
          MODAL_VUIL_OK = !1;
        }, 4e3));
      return;
    }
    closeModal();
    return;
  }
  switch (n) {
    case "closeModal":
      closeModal();
      break;
    case "logout":
      (await vbLokaalAf(!0), (location.href = "/"));
      break;
    case "pwVergeten": {
      const i = ($("#lEmail") || {}).value || "";
      if (!i.trim()) {
        $("#lErr").textContent = "Vul eerst je e-mailadres in.";
        break;
      }
      const { error: s } = await SB.auth.resetPasswordForEmail(i.trim(), { redirectTo: location.origin + "/" });
      (($("#lErr").textContent = ""),
        ($("#lMsg").textContent = s
          ? "Versturen lukte niet: " + s.message
          : "Als dit adres toegang heeft, krijg je zo een mail om een nieuw wachtwoord te kiezen."));
      break;
    }
    case "bankKoppel":
      bankKoppel();
      break;
    case "bankSync":
      bankSync(t);
      break;
    case "bankOntkoppel":
      bankOntkoppel(a);
      break;
    case "kopieerLink": {
      try {
        (await navigator.clipboard.writeText(t.dataset.v), toast("Link gekopieerd."));
      } catch {
        toast("Kopiëren lukte niet. Selecteer de link en kopieer hem zelf.", !0);
      }
      break;
    }
    case "acctMenu": {
      const i = $("#acctMenu"),
        s = i.hidden;
      ((i.hidden = !s), t.setAttribute("aria-expanded", String(s)));
      break;
    }
    case "acctClose":
      closeAcct();
      break;
    case "step": {
      if (!canWrite) break;
      const i = t.dataset.f,
        s = +t.dataset.d;
      if (t.dataset.k === "kal") {
        const l = S.jaarleden.get(a);
        if (!l) break;
        const r = Math.max(0, (l[i] || 0) + s);
        await setJLid(a, { [i]: r });
      } else {
        const l = S.jaarleden.get(JAAR + "_" + a) || {},
          r = Math.max(0, (l[i] || 0) + s);
        await setJL(a, { [i]: r });
      }
      renderBody();
      break;
    }
    case "xAdd": {
      const i = extraLijnen(S.jaarleden.get(JAAR + "_" + a) || {}).map((l) => ({ ...l }));
      (i.length || i.push({ tekst: "", punten: 0 }), i.push({ tekst: "", punten: 0 }), await saveExtras(a, i), renderBody());
      const s = document.querySelectorAll(`[data-xf="tekst"][data-id="${CSS.escape(a)}"]`);
      s.length && s[s.length - 1].focus();
      break;
    }
    case "xDel": {
      const i = extraLijnen(S.jaarleden.get(JAAR + "_" + a) || {}).map((s) => ({ ...s }));
      (i.splice(+t.dataset.i, 1), await saveExtras(a, i), renderBody());
      break;
    }
    case "sheetOpen":
      openSheet(a);
      break;
    case "sheetClose":
      closeSheet();
      break;
    case "sheetBg":
      e.target === t && closeSheet();
      break;
    case "navdd": {
      const i = $("#navmenu");
      if (HOVER && !i.hidden && i.dataset.for === t.dataset.id) break;
      openNavMenu(t);
      break;
    }
    case "toonNietBetaald":
      ((UI.ledenF = "nok"), (UI.ledenStF = ""), (UI.ledenCat = ""), (UI.ledenQ = ""), saveUI());
      break;
    case "toonAlleLeden":
      ((UI.ledenF = "alle"), (UI.ledenStF = ""), (UI.ledenCat = ""), (UI.ledenQ = ""), saveUI());
      break;
    case "ledenReset":
      ((UI.ledenF = "alle"), (UI.ledenStF = ""), (UI.ledenCat = ""), (UI.ledenQ = ""), saveUI(), render(!0));
      {
        const i = $("#ledenQ");
        i && i.focus();
      }
      break;
    case "filterRek":
      (Object.assign(UI, { boekRek: t.dataset.v, boekQ: "", boekMaand: "", boekCat: "", boekDir: "", boekPage: 0 }), saveUI());
      break;
    case "ledenF":
      ((UI.ledenF = t.dataset.v),
        saveUI(),
        $$(".seg button[data-act=ledenF]").forEach((i) => {
          (i.classList.toggle("on", i === t), i.setAttribute("aria-pressed", i === t));
        }),
        ($("#ledenList").innerHTML = ledenTable()));
      break;
    case "boekRek":
      ((UI.boekRek = t.dataset.v), (UI.boekPage = 0), saveUI(), renderBody());
      break;
    case "boekDir":
      ((UI.boekDir = t.dataset.v), (UI.boekPage = 0), saveUI(), renderBody());
      break;
    case "filtersWis":
      (Object.assign(UI, { boekQ: "", boekMaand: "", boekCat: "", boekRek: "", boekDir: "", boekPage: 0 }), saveUI(), renderBody());
      break;
    case "boekSort": {
      const i = t.dataset.v,
        s = UI.boekSort || { k: "datum", d: -1 };
      ((UI.boekSort = s.k === i ? { k: i, d: -s.d } : { k: i, d: i === "datum" || i === "bedrag" || i === "nr" ? -1 : 1 }),
        (UI.boekPage = 0),
        saveUI(),
        refreshJournal());
      break;
    }
    case "page":
      ((UI.boekPage = (UI.boekPage || 0) + +t.dataset.v), refreshJournal());
      {
        const i = $("#boekList");
        i && i.scrollIntoView({ block: "start" });
      }
      break;
    case "filterCat":
      (Object.assign(UI, { boekCat: t.dataset.v, boekMaand: "", boekQ: "", boekRek: "", boekDir: "", boekPage: 0 }),
        saveUI(),
        (location.hash = "boekingen"));
      break;
    case "filterMaand":
      (Object.assign(UI, { boekMaand: t.dataset.v, boekCat: "", boekQ: "", boekPage: 0 }), saveUI(), (location.hash = "boekingen"));
      break;
    case "selClear":
      (SEL.clear(), refreshJournal());
      break;
    case "bulkCat": {
      const i = $("#bulkCat").value;
      if (!i) {
        toast("Kies eerst een categorie.", !0);
        break;
      }
      (await patchBoekingen(
        [...SEL],
        (l) => ({ categorie: i, status: null, lidId: i === "Lidgeld" ? l.lidId || findLid(l) : l.lidId || null }),
        "Categorie toegekend aan {n} transacties.",
      )) && (SEL.clear(), refreshJournal());
      break;
    }
    case "bulkOk": {
      (await patchBoekingen(
        [...SEL],
        (s) => (s.categorie && s.status === "controle" ? { status: null } : null),
        "{n} transacties gemarkeerd als gecontroleerd.",
      )) && (SEL.clear(), refreshJournal());
      break;
    }
    case "bulkDel": {
      const i = [...SEL];
      confirmBox("<b>" + i.length + " transacties</b> definitief verwijderen?", "Verwijderen", async () => {
        try {
          (await writeMany(
            i.map((s) => ["boekingen", s, null]),
            () => {},
          ),
            SEL.clear(),
            toast(i.length + " transacties verwijderd."));
        } catch (s) {
          handleWriteError(s);
        }
      });
      break;
    }
    case "vOk": {
      const i = $('[data-vcat="' + CSS.escape(a) + '"]'),
        s = i && i.value;
      if (!s) {
        toast("Kies eerst een categorie.", !0);
        break;
      }
      await patchBoekingen(
        [a],
        (l) => ({ categorie: s, status: null, lidId: s === "Lidgeld" ? l.lidId || findLid(l) : l.lidId || null }),
        "Transactie bevestigd.",
      );
      break;
    }
    case "alleBevestigen": {
      const i = new Map();
      for (const s of teVerwerken(ctx())) {
        const l = $('[data-vcat="' + CSS.escape(s.id) + '"]');
        l && l.value && i.set(s.id, l.value);
      }
      if (!i.size) {
        toast("Er zijn geen voorstellen om te bevestigen.", !0);
        break;
      }
      await patchBoekingen(
        [...i.keys()],
        (s) => ({ categorie: i.get(s.id), status: null, lidId: i.get(s.id) === "Lidgeld" ? s.lidId || findLid(s) : s.lidId || null }),
        "{n} transacties bevestigd.",
      );
      break;
    }
    case "regelsToepassen":
      await patchBoekingen(
        teVerwerken(ctx()).map((i) => i.id),
        (i) => {
          const s = suggest(i);
          return !s || (i.categorie === s.categorie && !(s.zeker && i.status === "controle"))
            ? null
            : {
                categorie: s.categorie,
                status: s.zeker ? null : "controle",
                regelNaam: s.naam,
                lidId: s.categorie === "Lidgeld" ? i.lidId || findLid(i) : i.lidId || null,
              };
        },
        "Regels toegepast op {n} transacties.",
      );
      break;
    case "regelVan": {
      const i = S.boekingen.get(a);
      i && regelVan(i);
      break;
    }
    case "nieuweRegel":
      regelForm({}, null);
      break;
    case "regelEdit": {
      const i = S.regels.get(a);
      i && regelForm(i, a);
      break;
    }
    case "regelUp":
    case "regelDown": {
      const i = [...S.regels.values()].sort(byVolg),
        s = i.findIndex((o) => o.id === a),
        l = n === "regelUp" ? s - 1 : s + 1;
      if (s < 0 || l < 0 || l >= i.length) break;
      const r = i
        .map((o, d) => [o, ((d === s ? l : d === l ? s : d) + 1) * 10])
        .filter(([o, d]) => o.volgorde !== d)
        .map(([o, d]) => ["regels", o.id, { ...stripId(o), volgorde: d }]);
      try {
        await writeMany(r, () => {});
      } catch (o) {
        handleWriteError(o);
      }
      break;
    }
    case "exportBoek":
      exportBoek();
      break;
    case "reglement":
      toonReglement();
      break;
    case "reglPrint": {
      const i = $("#modal .regl");
      if (!i) break;
      const s = window.open("", "_blank");
      if (!s) {
        toast("Je browser blokkeerde het afdrukvenster.", !0);
        break;
      }
      (s.document.write(
        `<!doctype html><html lang="nl"><head><meta charset="utf-8"><title>Reglement puntensysteem VBHA</title><style>body{font:14px/1.5 system-ui,sans-serif;max-width:720px;margin:32px auto;padding:0 16px;color:#111}h1{font-size:22px;text-align:center}h4{margin:20px 0 6px;font-size:15px}table{border-collapse:collapse;width:100%;margin:8px 0}th,td{border:1px solid #999;padding:4px 8px;text-align:left}th{background:#eee}.medal i{display:none}.regl-end{border:1px solid #999;background:#eee;padding:8px 10px;margin-top:20px}</style></head><body><h1>Reglement PUNTENSYSTEEM</h1>${i.innerHTML}</body></html>`,
      ),
        s.document.close(),
        s.focus(),
        setTimeout(() => s.print(), 200));
      break;
    }
    case "puntInst":
      puntInst();
      break;
    case "finInst":
      finInst();
      break;
    case "ledenInst":
      ledenInst();
      break;
    case "lidStatusLink": {
      const i = window.open("about:blank", "_blank");
      try {
        const s = await api("/api/mail?f=statuslink&id=" + encodeURIComponent(t.dataset.id));
        i ? ((i.opener = null), (i.location.href = s.link)) : (location.href = s.link);
      } catch (s) {
        (i && i.close(), toast(s.message || "Link ophalen mislukt."));
      }
      break;
    }
    case "ledenSort": {
      const i = t.dataset.v,
        s = ledenSort();
      let l;
      (i === "naam"
        ? (l = s.k === "naam" ? { k: "voornaam", d: 1 } : { k: "naam", d: 1 })
        : (l = s.k === i ? { k: i, d: -s.d } : { k: i, d: i === "status" || i === "lidgeld" ? -1 : 1 }),
        (UI.ledenSort = l),
        saveUI(),
        ($("#ledenList").innerHTML = ledenTable()));
      break;
    }
    case "inschrGezien": {
      const i = nieuweInschr();
      for (const s of i) {
        const l = S.banket.has(s.id) ? "banket" : S.huur && S.huur.has(s.id) ? "huur" : "kinderfeest";
        await writeVers(l, s.id, { nieuw: !1 });
      }
      toast("Melding afgevinkt.");
      break;
    }
    case "nieuwGezien": {
      const i = nieuweLeden();
      for (const s of i) await writeVers("leden", s.id, { nieuw: !1 });
      toast(i.length === 1 ? "Melding afgevinkt." : i.length + " meldingen afgevinkt.");
      break;
    }
    case "logMeer":
      logMeer();
      break;
    case "logVernieuw":
      ((LOGS.rows = []), (LOGS.loaded = !1), (LOGS.done = !1), (UI.logN = 100), renderBody());
      break;
    case "puntNaam":
      ((UI.puntSort = UI.puntSort === "naam" ? "voornaam" : "naam"), saveUI(), renderBody());
      break;
    case "puntKol": {
      const i = "k:" + t.dataset.k;
      (UI.puntSort === i ? (UI.puntDir = -(UI.puntDir || -1)) : ((UI.puntSort = i), (UI.puntDir = -1)), saveUI(), renderBody());
      break;
    }
    case "puntSort": {
      let i = t.dataset.v;
      (i === "naam" && UI.puntSort === "naam" && (i = "voornaam"), (UI.puntSort = i), saveUI(), renderBody());
      break;
    }
    case "nieuwLid":
      nieuwLid();
      break;
    case "toonLid":
      toonLid(a);
      break;
    case "kalOpen": {
      KAL_OPEN.has(a) ? KAL_OPEN.delete(a) : KAL_OPEN.add(a);
      const i = $("#kalList");
      i && (i.innerHTML = kalTable());
      break;
    }
    case "ptOpen": {
      PT_OPEN.has(a) ? PT_OPEN.delete(a) : PT_OPEN.add(a);
      const i = $("#puntList");
      i && (i.innerHTML = puntTable());
      break;
    }
    case "lidgeldBetaald":
      (closeModal(), lidgeldBetaald(a));
      break;
    case "lgNaarVolgend": {
      const i = S.boekingen.get(a);
      if (!i) break;
      const s = i.lidId ? S.leden.get(i.lidId) : null;
      confirmBox(
        `Transactie ${esc(i.nr ?? "")} (${fmtDate(i.datum)}, ${eur(i.bedrag)}) telt dan als lidgeld voor <b>${JAAR + 1}</b> in plaats van ${JAAR}. Het lidgeld van ${JAAR} blijft in orde door de andere betaling.`,
        "Overdragen naar " + (JAAR + 1),
        async () => {
          const l =
            i.lidId ||
            [...S.leden.values()].find(
              (r) =>
                norm(i.mededeling + " " + i.partij).includes(norm(r.naam)) &&
                norm(i.mededeling + " " + i.partij).includes(norm(r.voornaam)),
            )?.id ||
            null;
          (await write("boekingen", a, {
            ...Object.fromEntries(Object.entries(stripId(i)).filter(([r]) => !r.startsWith("_"))),
            lidId: l,
            lidgeldJaar: JAAR + 1,
          }),
            toast("Betaling telt nu als lidgeld " + (JAAR + 1) + "."),
            closeModal(),
            l && toonLid(l));
        },
      );
      break;
    }
    case "nieuweBoeking":
      boekingForm({}, null);
      break;
    case "toonBoeking": {
      const i = S.boekingen.get(a);
      i && (canWrite ? boekingForm(i, a) : toast("Je hebt alleen leesrechten."));
      break;
    }
    case "importBank":
      importBank();
      break;
    case "nieuweSponsor":
      sponsorForm({}, null);
      break;
    case "spVanBoeking": {
      const i = S.boekingen.get(a);
      if (i) {
        const s = String(i.partij || "")
          .replace(/\b(bv|bvba|nv|vzw|sprl|srl)\b\.?/gi, "")
          .replace(/\s+/g, " ")
          .trim();
        sponsorForm({ bedrijf: s.toLowerCase().replace(/(^|[\s'(-])\p{L}/gu, (l) => l.toUpperCase()), bedrag: i.bedrag }, null);
      }
      break;
    }
    case "spSort": {
      const i = t.dataset.v,
        s = UI.spSort || { k: "bedrijf", d: 1 };
      ((UI.spSort = s.k === i ? { k: i, d: -s.d } : { k: i, d: i === "bedrijf" ? 1 : -1 }), render(!0));
      break;
    }
    case "toonSponsor":
      sponsorForm(S.sponsors.get(a), a);
      break;
    case "spToewijzen":
      spToewijzen(a);
      break;
    case "bkNieuw":
      bkForm({ personen: 1, menu1: "Vlees en vis" }, null);
      break;
    case "bkToon": {
      const i = S.banket.get(a);
      i && bkForm(i, a);
      break;
    }
    case "bkImport":
      bkImportDialog();
      break;
    case "bkInst":
      bkInst();
      break;
    case "bkExport":
      bkExport();
      break;
    case "bkF":
      ((UI.bkF = t.dataset.v),
        saveUI(),
        $$(".seg button[data-act=bkF]").forEach((i) => i.classList.toggle("on", i === t)),
        ($("#bkList").innerHTML = bkTable()));
      break;
    case "kalToevoegen":
      kalToevoegen();
      break;
    case "krNaam":
      krVraagNaam();
      break;
    case "krToon":
      krGoto(a);
      break;
    case "krWis":
      krZet("todo", a);
      break;
    case "krWijk":
      krWijk(a);
      break;
    case "krWisAlles":
      krWisAlles();
      break;
    case "kalOphalen":
      kalMee(a);
      break;
    case "kalKlaar":
      kalKlaarForm(a);
      break;
    case "mailChip": {
      const i = $("#mBody"),
        s = t.dataset.v,
        l = i.selectionStart ?? i.value.length;
      ((i.value = i.value.slice(0, l) + s + i.value.slice(i.selectionEnd ?? l)),
        i.focus(),
        (i.selectionStart = i.selectionEnd = l + s.length),
        (MAIL.body = i.value),
        (MAIL.touched = !0),
        mailPreview());
      break;
    }
    case "mailPrev":
      (MAIL.idx--, mailPreview());
      break;
    case "mailNext":
      (MAIL.idx++, mailPreview());
      break;
    case "mailToText":
      ((MAIL.body = htmlToText(MAIL.body)), (MAIL.isHtml = !1), render());
      break;
    case "mailSave": {
      const i = MAIL;
      if (!i.naam.trim()) {
        (toast("Geef het sjabloon eerst een naam.", !0), $("#mNaam").focus());
        break;
      }
      const s = i.tplId || newId("templates");
      (await write("templates", s, { naam: i.naam.trim(), onderwerp: i.onderwerp, body: i.body, isHtml: i.isHtml, groep: UI.mailGroep }),
        (i.tplId = s),
        (UI.mailTpl = s),
        saveUI(),
        toast("Sjabloon bewaard."));
      break;
    }
    case "mailDel":
      confirmBox("Sjabloon <b>" + esc(MAIL.naam) + "</b> verwijderen?", "Verwijderen", async () => {
        (await write("templates", MAIL.tplId, null, { del: !0 }), (MAIL = null), (UI.mailTpl = ""), saveUI(), render());
      });
      break;
    case "mailCopy": {
      const i = mailRecips()
        .map((s) => s.email)
        .join("; ");
      try {
        (await navigator.clipboard.writeText(i), toast(mailRecips().length + " adressen gekopieerd."));
      } catch {
        (modal(
          "Adressen",
          `<textarea style="width:100%;min-height:200px" readonly id="adrTa">${esc(i)}</textarea><span style="color:var(--muted)">Selecteer alles en kopieer.</span>`,
          "",
        ),
          setTimeout(() => {
            const l = $("#adrTa");
            l && l.select();
          }, 50));
      }
      break;
    }
    case "mailTest": {
      const i = mailRecips();
      if (!i.length || !ME) break;
      await mailVerstuur(
        [{ ...mailBericht(i[0], MAIL, ME.email), onderwerp: "[TEST] " + vul(MAIL.onderwerp, i[0]) }],
        "testmail naar " + ME.email,
      );
      break;
    }
    case "mailSend": {
      const i = mailRecips();
      if (!i.length) break;
      const s = i.length,
        l = s === 1 ? "mail" : "mails";
      (modal(
        "Mails versturen",
        `<div class="stack" style="gap:12px"><p style="margin:0">Je staat op het punt om <b>${s} ${l}</b> te versturen. Dit kan niet ongedaan gemaakt worden.</p>
       <dl class="kv"><dt>Van</dt><dd>${esc((MAILSMTP && MAILSMTP.van.naam ? MAILSMTP.van.naam + " " : "") + "<" + ((MAILSMTP && MAILSMTP.van.email) || "") + ">")}</dd><dt>Onderwerp</dt><dd>${esc(vul(MAIL.onderwerp, i[0]))}</dd><dt>Eerste ontvangers</dt><dd>${i
         .slice(0, 3)
         .map((r) => esc(r.label || r.email))
         .join(", ")}${s > 3 ? " en nog " + (s - 3) : ""}</dd></dl>
       <label class="sp-nat"><input type="checkbox" id="msOk"><span><b>Ja, verstuur ${s} ${l}</b><small>Stuur bij twijfel eerst een testmail naar jezelf.</small></span></label></div>`,
        '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="msGo" disabled>Versturen</button>',
      ),
        ($("#msOk").onchange = (r) => {
          $("#msGo").disabled = !r.target.checked;
        }),
        ($("#msGo").onclick = () => {
          $("#msOk").checked && (closeModal(), mailVerstuur(i.map((r) => mailBericht(r, MAIL))));
        }));
      break;
    }
    case "mailZip": {
      const i = mailRecips(),
        s = new JSZip();
      i.forEach((r, o) =>
        s.file(String(o + 1).padStart(3, "0") + " " + (r.label || r.email).replace(/[\\/:*?"<>|]/g, "") + ".eml", eml(r, MAIL)),
      );
      const l = await s.generateAsync({ type: "blob" });
      await save("VBHA mails " + slug(MAIL.naam || MAIL.onderwerp || "bericht") + ".zip", l);
      break;
    }
    case "nieuwJaar":
      nieuwJaar();
      break;
    case "eersteJaar": {
      const i = new Date().getFullYear();
      (await write("jaren", String(i), { jaar: i, ...DEF_JAAR }),
        await write("config", "algemeen", { ...stripId(S.config.get("algemeen")), actiefJaar: i }),
        (JAAR = i),
        ls.set("jaar", i));
      break;
    }
    case "exportXlsx":
      exportXlsx();
      break;
    case "exportJson":
      exportJson();
      break;
    case "exportHist":
      exportHist();
      break;
    case "histMode":
      UI.histMode = t.dataset.v;
      try {
        localStorage.setItem("vbhaHistMode", UI.histMode);
      } catch {}
      renderBody();
      break;
    case "histJaar":
      ((UI.histJaar = +t.dataset.v), (UI.histQ = ""), saveUI(), renderBody());
      break;
    case "naarBoekjaar":
      ((JAAR = +t.dataset.v), ls.set("jaar", JAAR), (dirty = !0), (location.hash = "boekhouding"));
      break;
    case "importExcel":
      importExcelDialog();
      break;
  }
}),
  document.addEventListener("input", (e) => {
    const t = e.target;
    if (t.dataset.input) {
      UI[t.dataset.input] = t.value;
      const n = {
        ledenQ: ["#ledenList", ledenTable],
        boekQ: ["#boekList", () => ((UI.boekPage = 0), journal())],
        puntQ: ["#puntList", puntTable],
        kalQ: ["#kalList", kalTable],
        histQ: [
          "#histList",
          () => {
            const a = alleJaren();
            return histDetail(a, a.find((i) => i.jaar === UI.histJaar) || a[a.length - 1]);
          },
        ],
      }[t.dataset.input];
      if (n) {
        const a = $(n[0]);
        a && (a.innerHTML = n[1]());
      } else if (t.dataset.input === "bkQ") {
        const a = $("#bkList");
        a && (a.innerHTML = bkTable());
      } else if (t.dataset.input === "spQ" || t.dataset.input === "logQ") {
        const a = "#" + t.dataset.input;
        (t.dataset.input === "logQ" && (UI.logN = 100),
          clearTimeout(input.t),
          (input.t = setTimeout(() => {
            renderBody();
            const i = $(a);
            i && (i.focus(), (i.selectionStart = i.selectionEnd = i.value.length));
          }, 250)));
      }
    }
    (t.dataset.mail && ((MAIL[t.dataset.mail] = t.value), (MAIL.touched = !0), mailPreview()), t.dataset.rf !== void 0 && regelPreview());
  }));
const input = {};
(document.addEventListener("change", async (e) => {
  const t = e.target;
  if (t.id === "mailFile" && t.files[0]) {
    const a = new FileReader();
    ((a.onload = () => {
      ((MAIL.body = String(a.result)), (MAIL.isHtml = !0), MAIL.naam || (MAIL.naam = t.files[0].name.replace(/\.html?$/i, "")), render());
    }),
      a.readAsText(t.files[0]));
    return;
  }
  if (t.id === "bankFile" && t.files[0]) {
    readBankFile(t.files[0]);
    return;
  }
  if (t.id === "xlsFile" && t.files[0]) {
    readVBHA(t.files[0]);
    return;
  }
  if (t.id === "restoreFile" && t.files[0]) {
    (restoreBackup(t.files[0]), (t.value = ""));
    return;
  }
  if (t.id === "bkFile" && t.files[0]) {
    bkRead(t.files[0]);
    return;
  }
  if (t.dataset.map !== void 0) {
    ((IMP.map[t.dataset.map] = +t.value), buildImp());
    return;
  }
  if (t.dataset.impok !== void 0) {
    IMP.items[+t.dataset.impok].ok = t.checked;
    return;
  }
  if (t.dataset.sel !== void 0) {
    (t.checked ? SEL.add(t.dataset.sel) : SEL.delete(t.dataset.sel), refreshJournal());
    return;
  }
  if (t.dataset.selall !== void 0) {
    const a = journalList(),
      i = (UI.boekPage || 0) * PAGE;
    (a.slice(i, i + PAGE).forEach((s) => (t.checked ? SEL.add(s.id) : SEL.delete(s.id))), refreshJournal());
    return;
  }
  if (t.dataset.ractief) {
    const a = S.regels.get(t.dataset.ractief);
    a && (await write("regels", a.id, { ...stripId(a), actief: t.checked }));
    return;
  }
  if (t.dataset.rf !== void 0) {
    regelPreview();
    return;
  }
  if (t.dataset.vcat !== void 0) return;
  if (t.id === "impAll") {
    IMP.items.forEach((a, i) => {
      a.ok = t.checked && !!a.datum && !a.buiten && !a.dub;
      const s = $(`[data-impok="${i}"]`);
      s && (s.checked = a.ok);
    });
    return;
  }
  if (t.dataset.impcat !== void 0) {
    IMP.items[+t.dataset.impcat].categorie = t.value;
    return;
  }
  if (t.dataset.lgov) {
    const a = t.dataset.lgov;
    (await setJL(a, { lidgeld: t.value || null, lidgeldOp: t.value === "OK" ? new Date().toISOString() : null }),
      toast("Lidgeldstatus bewaard."),
      closeModal(),
      toonLid(a));
    return;
  }
  if (t.dataset.jl || t.dataset.kal) {
    if (t.dataset.jl === "_x") {
      const i = t.dataset.id,
        s = +t.dataset.xi,
        l = extraLijnen(S.jaarleden.get(JAAR + "_" + i) || {}).map((r) => ({ ...r }));
      (l[s] || (l[s] = { tekst: "", punten: 0 }),
        (l[s][t.dataset.xf] = t.dataset.xf === "punten" ? Math.max(0, Math.round(num(t.value))) : t.value.trim()),
        !l[s].tekst && !l[s].punten && l.length > 1 && l.splice(s, 1),
        await saveExtras(i, l));
    } else if (t.dataset.jl) {
      const i = t.dataset.jl,
        s = i === "extraTekst" ? t.value.trim() : Math.max(0, num(t.value));
      await setJL(t.dataset.id, { [i]: s });
    } else {
      const i = Math.max(0, Math.round(num(t.value)));
      await setJLid(t.dataset.id, { [t.dataset.kal]: i });
    }
    const a = document.activeElement;
    a && a.dataset && (a.dataset.jl || a.dataset.kal) && a !== t
      ? (pending = !0)
      : PTR
        ? ((pending = !1), (DEFER = !0))
        : ((pending = !1), renderBody());
    return;
  }
  const n = t.dataset.change;
  if (n) {
    if (n === "ledenSortSel") {
      const a = t.value;
      ((UI.ledenSort = { k: a, d: a === "status" || a === "lidgeld" ? -1 : 1 }), saveUI(), ($("#ledenList").innerHTML = ledenTable()));
      return;
    }
    if (n === "logT" || n === "logW") {
      ((UI[n] = t.value), (UI.logN = 100), renderBody());
      return;
    }
    if (n === "actiefJaar") {
      (await write("config", "algemeen", { ...stripId(S.config.get("algemeen")), actiefJaar: +t.value }),
        toast("Actief boekjaar is nu " + t.value + "."));
      return;
    }
    if (n === "jaar") {
      ((JAAR = +t.value), ls.set("jaar", JAAR), (dirty = !0), render(!0));
      return;
    }
    if (n === "oudLeden") {
      ((UI.oudLeden = t.checked), saveUI(), ($("#ledenList").innerHTML = ledenTable()));
      return;
    }
    if (n === "ledenCat" || n === "boekCat") {
      ((UI[n] = t.value), saveUI(), n === "ledenCat" ? ($("#ledenList").innerHTML = ledenTable()) : ((UI.boekPage = 0), renderBody()));
      return;
    }
    if (n === "boekMaand") {
      ((UI.boekMaand = t.value), (UI.boekPage = 0), saveUI(), renderBody());
      return;
    }
    if (n === "mailGroep") {
      ((UI.mailGroep = t.value), saveUI(), (MAIL.idx = 0), renderBody());
      return;
    }
    if (n === "mailTpl") {
      ((UI.mailTpl = t.value), saveUI());
      const a = S.templates.get(t.value);
      ((MAIL = a
        ? { tplId: a.id, naam: a.naam, onderwerp: a.onderwerp, body: a.body, isHtml: !!a.isHtml, idx: 0 }
        : {
            tplId: "",
            naam: "",
            onderwerp: "Nieuws van de vriendenkring",
            body: `Dag {voornaam}!

`,
            isHtml: !1,
            idx: 0,
          }),
        a && a.groep && ((UI.mailGroep = a.groep), saveUI()),
        renderBody());
      return;
    }
  }
}),
  document.addEventListener("submit", async (e) => {
    e.preventDefault();
    const t = e.target;
    if (t.id === "fLogin") {
      doLogin(t);
      return;
    }
    if (t.id === "fPw") {
      doSetPassword(t);
      return;
    }
    if (t.id === "fJaar") {
      await saveJaar(formData(t));
      return;
    }
    if (t.id === "fBk") {
      const n = formData(t);
      (await write("config", "banket", {
        ...stripId(S.config.get("banket")),
        prijs: num(n.prijs) || 65,
        deadline: String(n.deadline || "").trim(),
        ...(/^\d{4}-\d{2}-\d{2}$/.test(n.datum || "") ? { datum: n.datum } : {}),
      }),
        toast("Instellingen banket bewaard."));
      return;
    }
    if (t.id === "fCfg") {
      const n = formData(t),
        a = (i) =>
          String(i)
            .split(
              `
`,
            )
            .map((s) => s.trim())
            .filter(Boolean);
      (await write("config", "algemeen", { ...stripId(S.config.get("algemeen")), vereniging: n.vereniging.trim() }),
        toast("Instellingen bewaard."));
    }
  }),
  document.addEventListener("keydown", (e) => {
    e.key === "Escape" && $("#modal").innerHTML && closeModal();
  }),
  document.addEventListener("focusout", (e) => {
    const t = e.target;
    t.dataset &&
      (t.dataset.kal || t.dataset.jl) &&
      setTimeout(() => {
        const n = document.activeElement;
        !(n && n.dataset && (n.dataset.kal || n.dataset.jl)) && pending && ((pending = !1), PTR ? (DEFER = !0) : renderBody());
      }, 0);
  }));
function viewHook(e, { voor: t, na: n } = {}) {
  const a = VIEWS[e];
  if (!a) return;
  const i = function () {
    const s = a.apply(this, arguments),
      l = s.body;
    return (
      (s.body = function () {
        const r = t ? String(t.apply(this, arguments) || "") : "",
          o = String(l.apply(this, arguments)),
          d = n ? String(n.apply(this, arguments) || "") : "";
        return r + o + d;
      }),
      s
    );
  };
  (Object.assign(i, a), (VIEWS[e] = i));
}
ICON.kinderfeest =
  '<path d="M4 11h16v10H4zM2.5 7.5h19V11h-19zM12 7.5V21"/><path d="M12 7.5C10.5 4 7 3.5 7 5.8 7 7.5 12 7.5 12 7.5zM12 7.5c1.5-3.5 5-4 5-1.7 0 1.7-5 1.7-5 1.7z"/>';
{
  const e = NAV.find((t) => t.id === "administratie");
  e && !e.items.some((t) => t[0] === "kinderfeest") && e.items.push(["kinderfeest", "Kinderfeest"]);
}
(ROUTES.some((e) => e[0] === "kinderfeest") || ROUTES.push(["kinderfeest", "Kinderfeest"]), (S.kinderfeest = S.kinderfeest || new Map()));
const KF_PUBLIEK = "/kinderfeest",
  KF_FORM = "https://docs.google.com/forms/d/1nSPBTS3L0th1wRGPxII_8p30y5pv4ZaSZ8lQMhA2-TM/edit#responses",
  kfCfg = () =>
    Object.assign(
      { datum: JAAR + "-12-19", tijd: "14u30", locatie: "VTI - Sinte Annalaan 99b, Aalst", leeftijd: 11, formUrl: KF_PUBLIEK },
      S.config.get("kf_" + JAAR) || {},
    );
let KFQ = "";
function kfLeeftijd(e, t) {
  if (!e || !/^\d{4}-\d{2}-\d{2}$/.test(e)) return null;
  const [n, a, i] = e.split("-").map(Number),
    [s, l, r] = t.split("-").map(Number);
  let o = s - n;
  return ((l < a || (l === a && r < i)) && o--, o);
}
function kfLidVan(e) {
  const t = norm(e);
  if (!t) return null;
  for (const n of S.leden.values()) {
    const a = norm((n.voornaam || "") + " " + (n.naam || "")),
      i = norm((n.naam || "") + " " + (n.voornaam || ""));
    if (t === a || t === i) return n;
  }
  return null;
}
function kfLijst() {
  return [...S.kinderfeest.values()]
    .filter((e) => e.jaar === JAAR)
    .sort((e, t) => String(t.aangemeld || "").localeCompare(String(e.aangemeld || "")));
}
function kfStats() {
  const e = kfCfg(),
    t = kfLijst(),
    n = new Map();
  let a = 0,
    i = 0,
    s = 0,
    l = 0;
  for (const r of t)
    for (const o of r.kinderen || []) {
      a++;
      const d = kfLeeftijd(o.geb, e.datum);
      if (d == null) {
        (l++, i++);
        continue;
      }
      if (d > e.leeftijd) {
        s++;
        continue;
      }
      i++;
      const c = Math.max(0, d);
      n.set(c, (n.get(c) || 0) + 1);
    }
  return { c: e, L: t, kids: a, cadeau: i, ouder: s, onbekend: l, per: n };
}
function kfDubbel(e) {
  const t = {};
  for (const n of e) {
    const a = norm(n.email);
    a && (t[a] = (t[a] || 0) + 1);
  }
  return t;
}
VIEWS.kinderfeest = () => ({
  title: "Kinderfeest",
  sub: "Inschrijvingen kinderfeest",
  actions: `<a class="btn" href="${KF_PUBLIEK}" target="_blank" rel="noopener" title="Openbare inschrijfpagina, om te delen met de leden (${esc(insStatus(kfCfg(), JAAR + "-12-07").label)})">${ic("link")}Inschrijfpagina${insPill(insStatus(kfCfg(), JAAR + "-12-07"))}</a><button class="btn primary" data-w data-act="kfNieuw">${ic("plus")}Nieuwe inschrijving</button><button class="btn iconbtn" data-w data-act="kfInst" title="Instellingen kinderfeest" aria-label="Instellingen kinderfeest">${ic("instellingen")}</button>`,
  body() {
    const e = kfStats(),
      t = e.c,
      n = norm(KFQ),
      a = kfDubbel(e.L),
      i = n ? e.L.filter((r) => norm([r.lid, r.email, r.opmerking, ...(r.kinderen || []).map((o) => o.naam)].join(" ")).includes(n)) : e.L,
      s = Math.max(1, ...e.per.values()),
      l = [];
    for (let r = 0; r <= t.leeftijd; r++) e.per.get(r) && l.push(r);
    return `
    <div class="tiles"><div class="tile"><span class="lbl">Ingeschreven kinderen</span><span class="val">${e.kids}</span></div>
      </div>
    <div class="panel"><div class="panel-h"><h2>Cadeautjes per leeftijd</h2></div><div class="panel-b"><div class="kf-ages">
      ${l
        .map((r) => {
          const o = e.per.get(r) || 0;
          return `<div class="kf-age${o ? "" : " zero"}"><b>${o}</b><i><em style="width:${Math.round((o / s) * 100)}%"></em></i><span>${r === 0 ? "&lt; 1" : r}<small> jaar</small></span></div>`;
        })
        .join("")}
      ${e.onbekend ? `<div class="kf-age"><b>${e.onbekend}</b><i><em style="width:0"></em></i><span>onbekend</span></div>` : ""}
    </div></div></div>
    <div class="bar"><div class="search">${ic("search")}<input id="kfQ" data-kfq data-live placeholder="Zoek op naam of kind" value="${esc(KFQ)}"></div></div>
    <div class="panel"><div class="tw" id="kfList">${kfTable(i, a, t)}</div></div>`;
  },
});
function kfTable(e, t, n) {
  return (
    `<div class="mlist" role="list">${
      e
        .map((i) => {
          const s = kfLidVan(i.lid),
            l = i.kinderen || [];
          return `<button type="button" class="ml-row" role="listitem" data-act="kfToon" data-id="${esc(i.id)}"><span class="ml-m"><span class="ml-n"><b>${esc(i.lid)}</b>${s ? "" : ' <span class="pill warn">niet in ledenlijst</span>'}${t[norm(i.email)] > 1 ? ' <span class="pill warn">dubbel?</span>' : ""}</span>
      <span class="ml-s kf-ms">${
        l
          .map((r) => {
            const o = kfLeeftijd(r.geb, n.datum);
            return `<span class="kf-k${o != null && o > n.leeftijd ? " oud" : ""}">${esc(r.naam)}<span>${o == null ? "?" : o + " j"}</span></span>`;
          })
          .join("") || "geen kinderen"
      }</span></span>
      <span class="pm-tot"><b>${l.length}</b><small>${l.length === 1 ? "kind" : "kinderen"}</small></span><span class="ml-chev" aria-hidden="true">›</span></button>`;
        })
        .join("") || `<div class="empty">${KFQ ? "Geen inschrijvingen gevonden." : "Nog geen inschrijvingen voor " + JAAR + "."}</div>`
    }</div>` +
    `<table class="rcards dsk-only"><thead><tr><th>Lid</th><th>E-mail</th><th>Kinderen</th><th class="num">Aantal</th><th>Ingeschreven</th><th>Bron</th></tr></thead><tbody>
  ${
    e
      .map((i) => {
        const s = kfLidVan(i.lid),
          l = i.kinderen || [];
        return `<tr class="click" data-act="kfToon" data-id="${esc(i.id)}"><td><b>${esc(i.lid)}</b>${s ? "" : ' <span class="pill warn">niet in ledenlijst</span>'}${t[norm(i.email)] > 1 ? ' <span class="pill warn">mogelijk dubbel</span>' : ""}${i.opmerking ? `<div class="muted small">${esc(i.opmerking)}</div>` : ""}</td>
    <td class="trunc">${esc(i.email)}</td>
    <td><div class="kf-kl">${l
      .map((r) => {
        const o = kfLeeftijd(r.geb, n.datum);
        return `<span class="kf-k${o != null && o > n.leeftijd ? " oud" : ""}">${esc(r.naam)}<span>${o == null ? "?" : o + " j"}</span></span>`;
      })
      .join("")}</div></td>
    <td class="num">${l.length}</td><td class="nowrap">${i.aangemeld ? esc(fmtDate(String(i.aangemeld).slice(0, 10))) : ""}</td>
    <td>${i.bron === "formulier" ? '<span class="pill info">Formulier</span>' : '<span class="pill neutral">Manueel</span>'}</td></tr>`;
      })
      .join("") ||
    `<tr><td colspan="6" class="empty">${KFQ ? "Geen inschrijvingen gevonden." : "Nog geen inschrijvingen voor " + JAAR + "."}</td></tr>`
  }
  </tbody></table>`
  );
}
function kfKidRow(e, t) {
  return `<div class="kf-kid" data-ki="${e.ki ?? ""}"><span class="kf-n">Kind ${t + 1}</span><input class="kf-naam" data-kfk="naam" placeholder="Naam kind" aria-label="Naam kind ${t + 1}" value="${esc(e.naam || "")}"><input class="kf-geb" data-kfk="geb" type="date" aria-label="Geboortedatum kind ${t + 1}" value="${esc(e.geb || "")}"><button type="button" class="kf-del" data-kfdel title="Kind verwijderen" aria-label="Kind ${t + 1} verwijderen">${ic("x")}</button></div>`;
}
function kfKidsRead() {
  return $$("#kfKids .kf-kid").map((e) => ({
    ki: e.dataset.ki === void 0 || e.dataset.ki === "" ? null : +e.dataset.ki,
    naam: e.querySelector("[data-kfk=naam]").value.trim(),
    geb: e.querySelector("[data-kfk=geb]").value,
  }));
}
async function kfVers(e) {
  try {
    const { data: t, error: n } = await SB.from("kinderfeest").select("data").eq("id", String(e)).maybeSingle();
    if (!n && t && t.data) return { ...t.data, id: e };
  } catch {}
  return S.kinderfeest.get(e) || null;
}
function kfKidsDraw(e) {
  const t = $("#kfKids");
  t.innerHTML = e.map(kfKidRow).join("");
  const n = $$("#kfKids .kf-del");
  (n.length === 1 && (n[0].disabled = !0), canWrite || $$("#kfKids input,#kfKids button").forEach((a) => (a.disabled = !0)));
}
function kfForm(e, t) {
  const n = [...S.leden.values()]
    .map(naamVol)
    .map((a) => a.trim())
    .filter(Boolean)
    .sort((a, i) => a.localeCompare(i, "nl"));
  (modal(
    t ? e.lid : "Nieuwe inschrijving kinderfeest",
    `<form id="fKf" class="form" autocomplete="off">
    ${fld("kfL", "Naam lid *", inp("kfL", e.lid, 'name="lid" list="kfLeden"'))}${fld("kfE", "E-mailadres", inp("kfE", e.email, 'name="email" type="email"'))}
    <datalist id="kfLeden">${n.map((a) => `<option value="${esc(a)}">`).join("")}</datalist>
    <div class="fld full"><label>Kinderen *</label><div class="kf-kids" id="kfKids"></div>${canWrite ? `<button type="button" class="kf-add" data-kfadd>${ic("plus")}Kind toevoegen</button>` : ""}</div>
    ${fld("kfO", "Opmerking", inp("kfO", e.opmerking, 'name="opmerking"'), "full")}
    <div class="err full" id="kfErr"></div></form>`,
    `${t ? '<button class="btn ghost danger" data-w id="kfDel">Verwijderen</button><span class="grow"></span>' : ""}<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" data-w id="kfOk">Bewaren</button>`,
  ),
    kfKidsDraw(e.kinderen && e.kinderen.length ? e.kinderen.map((a, i) => ({ naam: a.naam, geb: a.geb, ki: i })) : [{ naam: "", geb: "" }]),
    canWrite || $$("#fKf input").forEach((a) => (a.disabled = !0)),
    ($("#kfOk").onclick = async () => {
      const a = { lid: $("#kfL").value, email: $("#kfE").value, opmerking: $("#kfO").value };
      let i = kfKidsRead().filter((d) => d.naam || d.geb);
      if (!a.lid.trim()) {
        (($("#kfErr").textContent = "Vul de naam van het lid in."), $("#kfL").focus());
        return;
      }
      if (!i.length) {
        $("#kfErr").textContent = "Voeg minstens één kind toe.";
        return;
      }
      {
        const d = kfCfg(),
          c = i.find((b) => {
            const g = kfLeeftijd(b.geb, d.datum);
            return g != null && g > Number(d.leeftijd);
          });
        if (c) {
          $("#kfErr").textContent =
            `${c.naam || "Dit kind"} is op het feest al ${kfLeeftijd(c.geb, d.datum)} jaar en kan niet meer ingeschreven worden.`;
          return;
        }
      }
      if (i.some((d) => !d.naam)) {
        $("#kfErr").textContent = "Elk kind heeft een naam nodig.";
        return;
      }
      const s = kfLidVan(a.lid),
        l = (t && (await kfVers(t))) || e,
        r = l.kinderen || [];
      i = i.map((d) => {
        const c = d.ki != null ? r[d.ki] : r.find((u) => u.naam === d.naam),
          { ki: b, ...g } = d;
        return c ? { ...c, naam: g.naam, geb: g.geb } : g;
      });
      const o = {
        ...stripId(l),
        jaar: e.jaar || JAAR,
        lid: a.lid.trim(),
        lidId: s ? s.id : null,
        email: a.email.trim() || (s && s.email) || "",
        opmerking: a.opmerking.trim(),
        kinderen: i,
        bron: e.bron || "manueel",
        aangemeld: e.aangemeld || new Date().toISOString(),
      };
      (closeModal(), await write("kinderfeest", t || newId("kinderfeest"), o), toast("Inschrijving bewaard."));
    }),
    t &&
      ($("#kfDel").onclick = () =>
        confirmBox("Inschrijving van <b>" + esc(e.lid) + "</b> verwijderen?", "Verwijderen", async () => {
          (await write("kinderfeest", t, null, { del: !0 }), toast("Inschrijving verwijderd."));
        })));
}
function kfInst() {
  const e = kfCfg();
  (modal(
    "Kinderfeest " + JAAR,
    `<form id="fKfI" class="form">${insVelden(e, JAAR + "-12-07", "")}
    ${fld("kiD", "Datum feest", inp("kiD", e.datum, 'name="datum" type="date"'))}${fld("kiT", "Uur", inp("kiT", e.tijd, 'name="tijd"'))}
    ${fld("kiL", "Locatie", inp("kiL", e.locatie, 'name="locatie"'), "full")}
</form>`,
    '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" data-w id="kiOk">Bewaren</button>',
  ),
    ($("#kiOk").onclick = async () => {
      const t = { datum: $("#kiD").value, tijd: $("#kiT").value, locatie: $("#kiL").value, leeftijd: kfCfg().leeftijd },
        n = insLees();
      (closeModal(),
        await write("config", "kf_" + JAAR, {
          ...stripId(S.config.get("kf_" + JAAR) || {}),
          open: n.open,
          ...(/^\d{4}-\d{2}-\d{2}$/.test(n.inschrijvenTot) ? { inschrijvenTot: n.inschrijvenTot } : {}),
          datum: t.datum,
          tijd: t.tijd.trim(),
          locatie: t.locatie.trim(),
          leeftijd: Math.max(0, Math.round(num(t.leeftijd))) || 12,
        }),
        toast("Instellingen kinderfeest bewaard."));
    }));
}
let KFIMP = null;
function kfDatum(e) {
  if (e == null || e === "") return "";
  if (e instanceof Date && !isNaN(e))
    return e.getFullYear() + "-" + String(e.getMonth() + 1).padStart(2, "0") + "-" + String(e.getDate()).padStart(2, "0");
  if (typeof e == "number") {
    const a = XLSX.SSF.parse_date_code(e);
    return a ? a.y + "-" + String(a.m).padStart(2, "0") + "-" + String(a.d).padStart(2, "0") : "";
  }
  const t = String(e).trim();
  let n = t.match(/^(\d{4})[\-\/.](\d{1,2})[\-\/.](\d{1,2})/);
  return n
    ? n[1] + "-" + n[2].padStart(2, "0") + "-" + n[3].padStart(2, "0")
    : ((n = t.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})/)),
      n ? (n[3].length === 2 ? "20" + n[3] : n[3]) + "-" + n[2].padStart(2, "0") + "-" + n[1].padStart(2, "0") : "");
}
function kfTijd(e) {
  const t = kfDatum(e);
  if (!t) return "";
  if (e instanceof Date) return e.toISOString();
  const n = String(e).match(/(\d{1,2}):(\d{2})(?::(\d{2}))?/);
  return t + "T" + (n ? n[1].padStart(2, "0") + ":" + n[2] + ":" + (n[3] || "00") : "12:00:00");
}
function kfParse(e) {
  if (!e.length) throw new Error("Het bestand is leeg.");
  const t = e[0].map((o) => norm(o)),
    n = (o) => t.findIndex((d) => o.test(d)),
    a = n(/tijdstempel|timestamp/),
    i = n(/naam lid|^lid$|naam van het lid/),
    s = n(/e-?mail/);
  if (i < 0) throw new Error("Kolom 'Naam lid' niet gevonden. Gebruik het antwoordenblad van het formulier Kinderfeest.");
  const l = [];
  t.forEach((o, d) => {
    if (d !== i && /^naam/.test(o) && !/lid/.test(o)) {
      let c = -1;
      for (let b = d + 1; b < Math.min(t.length, d + 3); b++)
        if (/geboorte/.test(t[b])) {
          c = b;
          break;
        }
      l.push([d, c]);
    }
  });
  const r = [];
  for (const o of e.slice(1)) {
    const d = String(o[i] ?? "").trim();
    if (!d) continue;
    const c = l.map(([p, m]) => ({ naam: String(o[p] ?? "").trim(), geb: m >= 0 ? kfDatum(o[m]) : "" })).filter((p) => p.naam),
      b = a >= 0 ? kfTijd(o[a]) : "",
      g = s >= 0 ? String(o[s] ?? "").trim() : "",
      u = "gf-" + slug(g || d) + "-" + (b.replace(/\D/g, "").slice(0, 14) || slug(c.map((p) => p.naam).join("-")));
    r.push({ key: u, lid: d, email: g, kinderen: c, aangemeld: b || new Date().toISOString() });
  }
  return r;
}
function kfImport() {
  ((KFIMP = null),
    modal(
      "Google Forms importeren",
      `<p style="margin:0">Open het <a href="${KF_FORM}" target="_blank" rel="noopener">Google-formulier</a>, ga naar <b>Antwoorden</b> › <b>⋮</b> › <b>Antwoorden downloaden (.csv)</b> en kies hier het gedownloade bestand (.zip, .csv of .xlsx). Inschrijvingen die al geïmporteerd zijn, worden bijgewerkt in plaats van dubbel toegevoegd.</p>
    <div><label class="btn primary" for="kfFile" style="cursor:pointer">${ic("upload")}Bestand kiezen</label><input type="file" id="kfFile" accept=".zip,.csv,.xlsx,.xls" hidden></div><div id="kfImpArea"></div>`,
      "",
      { wide: !0 },
    ));
}
async function kfReadFile(e) {
  if (/\.zip$/i.test(e.name)) {
    try {
      const a = await JSZip.loadAsync(await e.arrayBuffer()),
        i = Object.values(a.files).find((s) => /\.csv$/i.test(s.name));
      if (!i) throw new Error("Geen .csv gevonden in het zip-bestand.");
      kfRows(XLSX.read(await i.async("string"), { type: "string", raw: !0 }));
    } catch (a) {
      $("#kfImpArea").innerHTML = `<div class="note">${esc(a.message || "Dit bestand kon niet gelezen worden.")}</div>`;
    }
    return;
  }
  const t = new FileReader(),
    n = /\.csv$/i.test(e.name);
  ((t.onload = () => {
    try {
      kfRows(
        n
          ? XLSX.read(String(t.result), { type: "string", raw: !0 })
          : XLSX.read(new Uint8Array(t.result), { type: "array", cellDates: !0 }),
      );
    } catch (a) {
      $("#kfImpArea").innerHTML = `<div class="note">${esc(a.message || "Dit bestand kon niet gelezen worden.")}</div>`;
    }
  }),
    n ? t.readAsText(e) : t.readAsArrayBuffer(e));
}
function kfRows(e) {
  const t = e.Sheets[e.SheetNames[0]],
    n = XLSX.utils.sheet_to_json(t, { header: 1, raw: !0, defval: "" }),
    a = kfParse(n),
    i = new Map([...S.kinderfeest.values()].filter((s) => s.gfKey).map((s) => [s.gfKey, s]));
  ((KFIMP = a.map((s) => ({ ...s, bestaat: i.get(s.key) || null }))), kfImpDraw());
}
function kfImpDraw() {
  const e = KFIMP || [],
    t = e.filter((i) => !i.bestaat).length,
    n = kfCfg();
  $("#kfImpArea").innerHTML = e.length
    ? `<div class="sumbar boxed"><span><b>${e.length}</b> inschrijvingen</span><span><b>${e.reduce((i, s) => i + s.kinderen.length, 0)}</b> kinderen</span><span><b class="in">${t}</b> nieuw</span><span><b>${e.length - t}</b> al geïmporteerd (wordt bijgewerkt)</span><span>Boekjaar <b>${JAAR}</b></span></div>
    <div class="tw" style="max-height:340px"><table><thead><tr><th>Lid</th><th>E-mail</th><th>Kinderen</th><th>Ingeschreven</th><th></th></tr></thead><tbody>${e
      .map(
        (i) =>
          `<tr><td><b>${esc(i.lid)}</b></td><td class="trunc">${esc(i.email)}</td><td><div class="kf-kl">${i.kinderen
            .map((s) => {
              const l = kfLeeftijd(s.geb, n.datum);
              return `<span class="kf-k">${esc(s.naam)}<span>${l == null ? "?" : l + " j"}</span></span>`;
            })
            .join(
              "",
            )}</div></td><td class="nowrap">${esc(fmtDate(i.aangemeld.slice(0, 10)))}</td><td>${i.bestaat ? '<span class="pill neutral">bestaat</span>' : '<span class="pill ok">nieuw</span>'}</td></tr>`,
      )
      .join("")}</tbody></table></div>
    <div style="display:flex;justify-content:flex-end"><button class="btn primary" data-w id="kfImpGo">${e.length} inschrijvingen importeren</button></div>`
    : '<div class="note">Geen inschrijvingen gevonden in dit bestand.</div>';
  const a = $("#kfImpGo");
  a &&
    (a.onclick = async () => {
      ((a.disabled = !0), (IMPORTING = !0));
      const i = e.map((s) => {
        const l = s.bestaat,
          r = kfLidVan(s.lid);
        return [
          "kinderfeest",
          l ? l.id : s.key,
          {
            ...(l ? stripId(l) : {}),
            jaar: l ? l.jaar : JAAR,
            lid: s.lid,
            lidId: r ? r.id : null,
            email: s.email,
            kinderen: s.kinderen,
            opmerking: (l && l.opmerking) || "",
            bron: "formulier",
            aangemeld: s.aangemeld,
            gfKey: s.key,
          },
        ];
      });
      try {
        await writeMany(i, () => {});
      } catch (s) {
        ((IMPORTING = !1), handleWriteError(s), render());
        return;
      }
      ((IMPORTING = !1), closeModal(), toast(e.length + " inschrijvingen geïmporteerd."), render(!0));
    });
}
async function kfExport() {
  const e = kfStats(),
    t = e.c,
    n = XLSX.utils.book_new(),
    a = [];
  for (const l of e.L)
    for (const r of l.kinderen || []) {
      const o = kfLeeftijd(r.geb, t.datum);
      a.push({
        Kind: r.naam,
        Geboortedatum: fmtDate(r.geb),
        "Leeftijd op feest": o ?? "",
        Cadeautje: o == null || o <= t.leeftijd ? "ja" : "nee",
        Lid: l.lid,
        "E-mail": l.email,
      });
    }
  (a.sort(
    (l, r) =>
      (l["Leeftijd op feest"] === "" ? 99 : l["Leeftijd op feest"]) - (r["Leeftijd op feest"] === "" ? 99 : r["Leeftijd op feest"]) ||
      String(l.Kind).localeCompare(String(r.Kind), "nl"),
  ),
    XLSX.utils.book_append_sheet(n, XLSX.utils.json_to_sheet(a), "Kinderen"),
    XLSX.utils.book_append_sheet(
      n,
      XLSX.utils.json_to_sheet(
        e.L.map((l) => ({
          Lid: l.lid,
          "E-mail": l.email,
          "Aantal kinderen": (l.kinderen || []).length,
          Kinderen: (l.kinderen || []).map((r) => r.naam).join(", "),
          Ingeschreven: fmtDate(String(l.aangemeld || "").slice(0, 10)),
          Bron: l.bron === "formulier" ? "Formulier" : "Manueel",
          Opmerking: l.opmerking || "",
        })),
      ),
      "Inschrijvingen",
    ));
  const i = [];
  for (let l = 0; l <= t.leeftijd; l++) i.push({ Leeftijd: l, "Aantal cadeautjes": e.per.get(l) || 0 });
  (e.onbekend && i.push({ Leeftijd: "onbekend", "Aantal cadeautjes": e.onbekend }),
    XLSX.utils.book_append_sheet(n, XLSX.utils.json_to_sheet(i), "Cadeautjes"));
  const s = XLSX.write(n, { bookType: "xlsx", type: "array" });
  await save("Kinderfeest " + JAAR + ".xlsx", new Blob([s], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
}
(document.addEventListener("click", (e) => {
  if (e.target.closest("[data-kfadd]")) {
    const a = kfKidsRead();
    (a.push({ naam: "", geb: "" }), kfKidsDraw(a));
    const i = $$("#kfKids [data-kfk=naam]");
    i[i.length - 1].focus();
    return;
  }
  const t = e.target.closest("[data-kfdel]");
  if (t) {
    const i = $$("#kfKids .kf-kid").indexOf(t.closest(".kf-kid")),
      s = kfKidsRead();
    (s.splice(i, 1), kfKidsDraw(s.length ? s : [{ naam: "", geb: "" }]));
    return;
  }
  const n = e.target.closest("[data-act]");
  if (n)
    switch (n.dataset.act) {
      case "kfNieuw":
        kfForm({}, null);
        break;
      case "kfToon": {
        const a = S.kinderfeest.get(n.dataset.id);
        a && kfForm(a, a.id);
        break;
      }
      case "kfInst":
        kfInst();
        break;
      case "kfImport":
        kfImport();
        break;
      case "kfExport":
        kfExport();
        break;
    }
}),
  document.addEventListener("input", (e) => {
    if (e.target.dataset && e.target.dataset.kfq !== void 0) {
      KFQ = e.target.value;
      const t = kfStats(),
        n = norm(KFQ),
        a = n
          ? t.L.filter((s) => norm([s.lid, s.email, s.opmerking, ...(s.kinderen || []).map((l) => l.naam)].join(" ")).includes(n))
          : t.L,
        i = $("#kfList");
      i && (i.innerHTML = kfTable(a, kfDubbel(t.L), t.c));
    }
  }),
  document.addEventListener("change", (e) => {
    e.target.id === "kfFile" && e.target.files[0] && kfReadFile(e.target.files[0]);
  }));
{
  const e = NAV.find((t) => t.id === "communicatie");
  e && !e.items.some((t) => t[0] === "agenda") && e.items.unshift(["agenda", "Agenda"]);
}
(ROUTES.some((e) => e[0] === "agenda") || ROUTES.push(["agenda", "Agenda"]),
  (ICON.verslagen = '<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5M9.5 12.5h6M9.5 16.5h6"/>'),
  (ICON.agenda =
    '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M7.5 14h2M11 14h2M14.5 14h2M7.5 17.5h2M11 17.5h2"/>'));
const VG_SOORT = ["Bestuursvergadering", "Algemene vergadering", "Werkgroep", "Andere"],
  AG = { m: null, dag: null, oud: !1, q: "" },
  agId = (e) => e + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6),
  agD = (e) => {
    const [t, n, a] = String(e || "")
      .split("-")
      .map(Number);
    return new Date(t, (n || 1) - 1, a || 1, 12);
  },
  agLang = (e) => agD(e).toLocaleDateString("nl-BE", { weekday: "long", day: "numeric", month: "long", year: "numeric" }),
  agKort = (e) => agD(e).toLocaleDateString("nl-BE", { weekday: "short", day: "numeric", month: "short" }),
  agDagen = (e) => Math.round((agD(e) - agD(todayISO())) / 864e5),
  agWanneer = (e) => {
    const t = agDagen(e);
    return t === 0
      ? "vandaag"
      : t === 1
        ? "morgen"
        : t === -1
          ? "gisteren"
          : t > 1 && t <= 13
            ? "over " + t + " dagen"
            : t > 13 && t < 70
              ? "over " + Math.round(t / 7) + " weken"
              : t < 0
                ? Math.abs(t) + " dagen geleden"
                : "";
  },
  vgBestuur = (e) => /bestuur/i.test((e && e.soort) || ""),
  vgInMail = (e) => (vgBestuur(e) ? !1 : typeof e.inMail == "boolean" ? e.inMail : /algemene/i.test(e.soort || "")),
  agVoorbij = (e) => !!e && e < new Date().toLocaleDateString("sv-SE"),
  agMailVink = (e, t, n) => (
    (t = t && !agVoorbij(n)),
    `<label class="sp-nat full" for="${e}"><input type="checkbox" id="${e}"${t ? " checked" : ""}${canWrite ? "" : " disabled"}><span><b>Opnemen in de activiteitenmail</b></span></label>`
  );
function agKassa(e) {
  if (!e || e.metKassa === !1) return "";
  const t = norm(e.titel || "");
  return /jaarmarkt/.test(t)
    ? "jaarmarkt"
    : /vier en vlam|fuif/.test(t)
      ? "fuif"
      : /kinderfeest/.test(t)
        ? "kinderfeest"
        : e.metKassa === !0 && e.id
          ? "a-" + e.id
          : "";
}
function agAutoExtra(e) {
  const t = S.activiteiten && S.activiteiten.get("auto-" + e + "-" + JAAR);
  return {
    kassa: t ? agKassa(t) : e === "kinderfeest" ? "kinderfeest" : "",
    shift: !!(t && (t.metShiften === !0 || (t.metShiften === void 0 && (t.shiften || []).length))),
  };
}
function agItems() {
  const e = [];
  for (const n of S.activiteiten.values())
    n.datum &&
      !n.bron &&
      e.push({
        id: n.id,
        t: "act",
        datum: n.datum,
        uur: n.uur || "",
        titel: n.titel || "Activiteit",
        locatie: n.locatie || "",
        info: n.info || "",
        inMail: n.inMail !== !1,
        shift: n.metShiften === !0 || (n.metShiften === void 0 && (n.shiften || []).length > 0),
        kassa: agKassa(n),
        foto: n.foto || null,
      });
  for (const n of S.vergaderingen.values())
    n.datum &&
      e.push({
        id: n.id,
        t: "verg",
        datum: n.datum,
        uur: n.uur || "",
        titel: n.titel || n.soort || "Vergadering",
        locatie: n.locatie || "",
        inMail: vgInMail(n),
      });
  try {
    const n = kfCfg();
    n.datum &&
      e.push({
        id: "kf",
        t: "auto",
        href: "kinderfeest",
        datum: n.datum,
        uur: n.tijd || "",
        titel: "Kinderfeest",
        locatie: n.locatie || "",
        info: n.info || "",
        inMail: n.inMail !== !1,
        foto: n.foto || null,
        ...agAutoExtra("kinderfeest"),
      });
  } catch {}
  const t = bkCfg();
  t.datum &&
    e.push({
      id: "bk",
      t: "auto",
      href: "banket",
      datum: t.datum,
      uur: t.uur || "",
      titel: "Banket",
      locatie: t.locatie || "",
      info: t.info || "",
      inMail: t.inMail !== !1,
      foto: t.foto || null,
      ...agAutoExtra("banket"),
    });
  for (const n of e) agVoorbij(n.datum) && (n.inMail = !1);
  return e.sort((n, a) => (n.datum + n.uur).localeCompare(a.datum + a.uur));
}
const agSoort = (e) => (e.t === "verg" ? ["verg", "Vergadering"] : ["act", "Activiteit"]),
  agAttr = (e) => `data-act="${e.t === "verg" ? "vgToon" : e.t === "auto" ? "agAuto" : "agToon"}" data-id="${esc(e.id)}"`;
function agRij(e) {
  const t = agD(e.datum),
    [n, a] = agSoort(e),
    i = agWanneer(e.datum);
  return `<a class="ag-r" ${agAttr(e)}><span class="ag-dt ${n}"><b>${t.getDate()}</b><span>${t.toLocaleDateString("nl-BE", { month: "short" }).replace(".", "")}</span></span>
  <span class="ag-m"><b class="trunc">${esc(e.titel)}${e.inMail ? `<span class="ag-mail" title="Komt in de activiteitenmail" aria-label="Komt in de activiteitenmail">${ic("mails")}</span>` : ""}${e.shift ? `<span class="ag-mail" title="Gebruikt in shiften" aria-label="Gebruikt in shiften">${ic("shiften")}</span>` : ""}</b><span class="trunc">${esc([agKort(e.datum), e.uur, e.locatie].filter(Boolean).join(" · "))}</span></span></a>`;
}
function agMaand(e) {
  const t = todayISO(),
    n = AG.m || t.slice(0, 7),
    [a, i] = n.split("-").map(Number),
    s = new Date(a, i - 1, 1),
    l = (s.getDay() + 6) % 7,
    r = new Date(a, i, 0).getDate(),
    o = {};
  for (const b of e) b.datum.slice(0, 7) === n && (o[b.datum] = o[b.datum] || []).push(b);
  let d = "";
  for (let b = 0; b < l; b++) d += "<span></span>";
  for (let b = 1; b <= r; b++) {
    const g = n + "-" + String(b).padStart(2, "0"),
      u = o[g] || [];
    d += `<button type="button" class="agc-d${g === t ? " nu" : ""}${u.length ? " ev" : ""}${AG.dag === g ? " sel" : ""}" data-act="agDag" data-v="${g}" aria-label="${esc(agLang(g))}${u.length ? ": " + esc(u.map((p) => p.titel).join(", ")) : ""}">${b}${
      u.length
        ? `<i>${u
            .slice(0, 3)
            .map((p) => `<em class="${agSoort(p)[0]}"></em>`)
            .join("")}</i>`
        : ""
    }</button>`;
  }
  return `<div class="agc"><div class="agc-h"><button type="button" class="btn sm ghost" data-act="agMaand" data-v="-1" aria-label="Vorige maand">‹</button><b>${s.toLocaleDateString("nl-BE", { month: "long", year: "numeric" })}</b><button type="button" class="btn sm ghost" data-act="agMaand" data-v="1" aria-label="Volgende maand">›</button></div>
  <div class="agc-g">${["ma", "di", "wo", "do", "vr", "za", "zo"].map((b) => `<span class="agc-w">${b}</span>`).join("")}${d}</div></div>`;
}
function agBinnenkort(e) {
  const t = todayISO();
  let n;
  return AG.dag
    ? ((n = e.filter((a) => a.datum === AG.dag)),
      `<div class="ag-sub"><span>${esc(agLang(AG.dag))}</span><button type="button" class="btn sm ghost" data-act="agDag" data-v="">Binnenkort tonen</button></div>` +
        (n.length ? n.map(agRij).join("") : '<div class="empty" style="padding:10px 0">Niets gepland op deze dag.</div>'))
    : ((n = e.filter((a) => agKomt(a, t)).slice(0, 4)),
      '<div class="ag-sub"><span>Binnenkort</span></div>' +
        (n.length ? n.map(agRij).join("") : '<div class="empty" style="padding:10px 0">Er staat niets gepland.</div>'));
}
const agAf = (e) => (e && e.t === "verg" ? !!(S.vergaderingen.get(e.id) || {}).afgerond : !!(e && e.afgerond)),
  agKomt = (e, t) => e.datum >= t && !agAf(e);
function agendaSectie() {
  const e = todayISO(),
    t = agItems()
      .filter((n) => agKomt(n, e))
      .slice(0, 5);
  return `<section class="dsec" aria-label="Activiteiten"><div class="dsec-h"><span class="dsec-ic">${ic("agenda")}</span><h2>Agenda</h2><span class="grow"></span><a class="btn sm ghost" href="#agenda">Naar agenda ›</a></div>
  <div class="panel"><div class="ag-list big">${
    t.length
      ? t
          .map((n) => {
            const [a, i] = agSoort(n);
            return agRij(n).replace("</a>", `<span class="pill ${a === "verg" ? "info" : "warn"}">${esc(i)}</span></a>`);
          })
          .join("")
      : `<div class="empty">Er staat niets gepland.${canWrite ? ' <a href="#agenda">Activiteit toevoegen</a>' : ""}</div>`
  }</div></div></section>`;
}
function agDashRefresh() {
  const e = $("#agDash");
  if (!e) return;
  const t = agItems();
  e.innerHTML = agMaand(t) + `<div class="ag-list" id="agList">${agBinnenkort(t)}</div>`;
}
VIEWS.agenda = () => ({
  title: "Agenda",
  actions: '<button class="btn primary" data-w data-act="agNieuw">' + ic("plus") + "Toevoegen</button>",
  body() {
    const e = todayISO(),
      t = agItems(),
      n = AG.oud ? t.filter((i) => !agKomt(i, e)).reverse() : t.filter((i) => agKomt(i, e)),
      a = new Map();
    for (const i of n) {
      const s = i.datum.slice(0, 7);
      (a.has(s) || a.set(s, []), a.get(s).push(i));
    }
    return `<div class="ka-tabs" role="tablist"><button type="button" role="tab" data-act="agOud" data-v="0" class="${AG.oud ? "" : "on"}">Komend</button><button type="button" role="tab" data-act="agOud" data-v="1" class="${AG.oud ? "on" : ""}">Voorbij</button></div>
  ${
    a.size
      ? [...a]
          .map(
            ([i, s]) =>
              `<div class="panel"><div class="panel-h"><h2 style="text-transform:capitalize">${agD(i + "-01").toLocaleDateString("nl-BE", { month: "long", year: "numeric" })}</h2><span class="grow"></span><span class="muted small">${s.length} ${s.length === 1 ? "item" : "items"}</span></div><div class="ag-list big">${s
                .map((l) => {
                  const [r, o] = agSoort(l);
                  return agRij(l).replace("</a>", `<span class="pill ${r === "verg" ? "info" : "warn"}">${esc(o)}</span></a>`);
                })
                .join("")}</div></div>`,
          )
          .join("")
      : `<div class="panel"><div class="empty">${AG.oud ? "Nog geen voorbije activiteiten." : "Er staat nog niets gepland."}${canWrite && !AG.oud ? `<div style="margin-top:12px"><button class="btn primary" data-act="agNieuw">${ic("plus")}Activiteit toevoegen</button></div>` : ""}</div></div>`
  }`;
  },
});
const agTypeSel = (e) =>
  `<div class="fld full"><span class="lbl">Wat voeg je toe?</span><div class="seg ag-type"><button type="button" data-act="agType" data-v="act" class="${e === "act" ? "on" : ""}">Activiteit</button><button type="button" data-act="agType" data-v="verg" class="${e === "verg" ? "on" : ""}">Vergadering</button></div></div>`;
function agForm(e, t) {
  const n = canWrite ? "" : " disabled";
  if (
    ((e = e || {}),
    modal(
      t ? "Activiteit wijzigen" : "Toevoegen aan de agenda",
      `<form id="fAg" class="form">${t ? "" : agTypeSel("act")}
   ${fld("agT", "Wat", inp("agT", e.titel, 'maxlength="120" placeholder="bv. Jaarmarkt, Paasmaandagwandeling"' + n), "full")}
   ${fld("agD", "Datum", `<input id="agD" type="date" value="${esc(e.datum || AG.dag || todayISO())}"${n}>`)}${uurVeld("agU", e.uur, n)}
   ${fld("agL", "Waar", inp("agL", e.locatie, 'maxlength="160"' + n), "full")}
   ${fld("agI", "Meer info", `<textarea id="agI" class="ag-info" rows="3" maxlength="2000"${n}>${esc(e.info || "")}</textarea>`, "full")}${agMailVink("agM", e.inMail !== !1, e.datum)}<label class="sp-nat full" for="agS"><input type="checkbox" id="agS"${e.metShiften === !0 || (e.metShiften === void 0 && (e.shiften || []).length) ? " checked" : ""}${canWrite ? "" : " disabled"}><span><b>Gebruiken in shiften</b></span></label><label class="sp-nat full" for="agKa"><input type="checkbox" id="agKa"${agKassa({ ...e, id: t || "x" }) ? " checked" : ""}${canWrite ? "" : " disabled"}><span><b>Kassa gebruiken</b></span></label><div class="err full" id="agErr"></div></form>`,
      `${t && canWrite ? '<button class="btn danger" id="agDel" style="margin-right:auto">Verwijderen</button>' : ""}<button class="btn" data-act="closeModal">${canWrite ? "Annuleren" : "Sluiten"}</button>${canWrite ? '<button class="btn primary" id="agOk">Bewaren</button>' : ""}`,
    ),
    !canWrite)
  )
    return;
  $("#agOk").onclick = async () => {
    const i = {
      titel: $("#agT").value.trim(),
      datum: $("#agD").value,
      uur: $("#agU").value.trim(),
      locatie: $("#agL").value.trim(),
      info: $("#agI").value.trim(),
      inMail: $("#agM").checked,
      metShiften: $("#agS").checked,
      metKassa: $("#agKa").checked,
    };
    if (!i.titel) {
      $("#agErr").textContent = "Vul in wat er te doen is.";
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(i.datum)) {
      $("#agErr").textContent = "Kies een datum.";
      return;
    }
    closeModal();
    const s = { ...(t ? stripId(S.activiteiten.get(t) || {}) : {}), ...i };
    (delete s.kassa, await write("activiteiten", t || agId("act"), s), toast("Activiteit bewaard."));
  };
  const a = $("#agDel");
  a &&
    (a.onclick = () =>
      confirmBox(`<b>${esc(e.titel || "Deze activiteit")}</b> verwijderen?`, "Verwijderen", async () => {
        (await write("activiteiten", t, null, { del: !0 }), toast("Activiteit verwijderd."));
      }));
}
function agAutoForm(e) {
  const t = e === "bk",
    n = t ? bkCfg() : kfCfg(),
    a = canWrite ? "" : " disabled",
    i = t ? "Banket" : "Kinderfeest";
  (modal(
    i,
    `<form id="fAa" class="form">
   ${fld("aaD", "Datum", `<input id="aaD" type="date" value="${esc(n.datum || "")}"${a}>`)}${uurVeld("aaU", t ? n.uur : n.tijd, a)}
   ${fld("aaL", "Waar", inp("aaL", n.locatie, 'maxlength="160"' + a), "full")}
   ${fld("aaI", "Meer info", `<textarea id="aaI" class="ag-info" rows="3" maxlength="2000" placeholder="Komt in de activiteitenmail onder datum, uur en plaats"${a}>${esc(n.info || "")}</textarea>`, "full")}
   ${agMailVink("aaM", n.inMail !== !1, n.datum)}
   <div class="err full" id="aaErr"></div></form>`,
    `<span style="margin-right:auto"></span><button class="btn" data-act="closeModal">${canWrite ? "Annuleren" : "Sluiten"}</button>${canWrite ? '<button class="btn primary" id="aaOk">Bewaren</button>' : ""}`,
  ),
    canWrite &&
      ($("#aaOk").onclick = async () => {
        const s = { datum: $("#aaD").value, locatie: $("#aaL").value.trim(), info: $("#aaI").value.trim(), inMail: $("#aaM").checked },
          l = $("#aaU").value.trim();
        if (!/^\d{4}-\d{2}-\d{2}$/.test(s.datum)) {
          $("#aaErr").textContent = "Kies een datum.";
          return;
        }
        const r = t ? "banket" : "kf_" + JAAR;
        (closeModal(),
          await write("config", r, { ...stripId(S.config.get(r) || {}), ...s, ...(t ? { uur: l } : { tijd: l }) }),
          toast(i + " bewaard."));
      }));
}
VIEWS.verslagen = () => ({
  title: "Verslagen vergaderingen",
  actions: '<button class="btn primary" data-w data-act="vgNieuw">' + ic("plus") + "Nieuwe vergadering</button>",
  body() {
    const e = todayISO(),
      t = norm(AG.q);
    let n = [...S.vergaderingen.values()].filter((l) => l.datum);
    t && (n = n.filter((l) => norm([l.titel, l.soort, l.locatie, l.agenda, l.verslag, l.aanwezig].join(" ")).includes(t)));
    const a = n.filter((l) => l.datum >= e && !l.afgerond).sort((l, r) => l.datum.localeCompare(r.datum)),
      i = n.filter((l) => l.datum < e || l.afgerond).sort((l, r) => r.datum.localeCompare(l.datum)),
      s = (l) => {
        const r = String(l.verslag || "").trim(),
          o = agD(l.datum);
        return `<a class="ag-r" data-act="vgToon" data-id="${esc(l.id)}"><span class="ag-dt verg"><b>${o.getDate()}</b><span>${o.toLocaleDateString("nl-BE", { month: "short" }).replace(".", "")}</span></span>
    <span class="ag-m"><b class="trunc">${esc(l.titel || l.soort || "Vergadering")}</b><span class="trunc">${esc([agLang(l.datum), l.uur, l.locatie].filter(Boolean).join(" · "))}</span></span>
    ${l.afgerond ? '<span class="pill ok">afgerond</span>' : l.datum >= e ? '<span class="pill info">gepland</span>' : r ? '<span class="pill ok">verslag</span>' : '<span class="pill warn">nog geen verslag</span>'}</a>`;
      };
    return `<div class="bar"><div class="search">${ic("search")}<input id="vgQ" data-vgq placeholder="Zoek in agenda's en verslagen" value="${esc(AG.q)}"></div></div><div id="vgList">
  ${a.length ? `<div class="panel"><div class="panel-h"><h2>Gepland</h2></div><div class="ag-list big">${a.map(s).join("")}</div></div>` : ""}
  <div class="panel"><div class="panel-h"><h2>Voorbije vergaderingen</h2><span class="grow"></span><span class="muted small">${i.length}</span></div><div class="ag-list big">${i.map(s).join("") || `<div class="empty">${t ? "Niets gevonden." : "Nog geen vergaderingen."}</div>`}</div></div></div>`;
  },
});
function vgForm(e, t) {
  const n = canWrite ? "" : " disabled";
  e = e || { soort: "Bestuursvergadering", datum: AG.dag || todayISO(), uur: "20u00" };
  const a = (l, r, o, d) =>
    fld("vg_" + l, r, `<textarea id="vg_${l}" style="min-height:${d}px" placeholder="${o}"${n}>${esc(e[l] || "")}</textarea>`, "full");
  modal(
    t ? (e.titel || e.soort || "Vergadering") + " · " + fmtDate(e.datum) : AG.fromKal ? "Toevoegen aan de agenda" : "Nieuwe vergadering",
    `<form id="fVg" class="form">${t || !AG.fromKal ? "" : agTypeSel("verg")}
   ${fld("vg_soort", "Soort", `<select id="vg_soort" class="sel"${n}>${selOpts(VG_SOORT, e.soort || "Bestuursvergadering")}</select>`)}${fld("vg_titel", "Titel (optioneel)", inp("vg_titel", e.titel, 'maxlength="120" placeholder="bv. Voorbereiding banket"' + n))}
   ${fld("vg_datum", "Datum", `<input id="vg_datum" type="date" value="${esc(e.datum || "")}"${n}>`)}${uurVeld("vg_uur", e.uur, n)}
   ${fld("vg_locatie", "Waar", inp("vg_locatie", e.locatie, 'maxlength="160" placeholder="bv. Kazerne, refter"' + n), "full")}
   ${a("agenda", "Agenda", "Eén punt per regel", 110)}
   <div class="full" id="vgMailW"${vgBestuur(e.soort ? e : { soort: VG_SOORT[0] }) ? " hidden" : ""}>${agMailVink("vg_mail", vgInMail(e), e.datum)}</div>
<div class="err full" id="vgErr"></div></form>`,
    `${t && canWrite ? '<button class="btn danger" id="vgDel" style="margin-right:auto">Verwijderen</button>' : ""}<button class="btn" data-act="closeModal">${canWrite ? "Annuleren" : "Sluiten"}</button>${canWrite ? '<button class="btn primary" id="vgOk">Bewaren</button>' : ""}`,
    {},
  );
  const i = $("#vgPrint");
  if ((i && (i.onclick = () => vgPrint(S.vergaderingen.get(t) || e)), !canWrite)) return;
  $("#vgOk").onclick = async () => {
    const l = (o) => $("#vg_" + o).value.trim(),
      r = {
        soort: $("#vg_soort").value,
        titel: l("titel"),
        datum: $("#vg_datum").value,
        uur: l("uur"),
        locatie: l("locatie"),
        agenda: l("agenda"),
        inMail: $("#vg_mail").checked,
      };
    if ((vgBestuur(r) && (r.inMail = !1), !/^\d{4}-\d{2}-\d{2}$/.test(r.datum))) {
      $("#vgErr").textContent = "Kies een datum.";
      return;
    }
    (closeModal(),
      await write("vergaderingen", t || agId("verg"), { ...(t ? stripId(S.vergaderingen.get(t) || {}) : {}), ...r }),
      toast("Vergadering bewaard."));
  };
  const s = $("#vgDel");
  s &&
    (s.onclick = () =>
      confirmBox(`De vergadering van <b>${esc(fmtDate(e.datum))}</b> en het verslag verwijderen?`, "Verwijderen", async () => {
        (await write("vergaderingen", t, null, { del: !0 }), toast("Vergadering verwijderd."));
      }));
}
function vgPrint(e) {
  const t = window.open("", "_blank");
  if (!t) {
    toast("Je browser blokkeerde het afdrukvenster.", !0);
    return;
  }
  const n = (a, i) => (String(i || "").trim() ? `<h2>${a}</h2><div class="t">${esc(i)}</div>` : "");
  (t.document
    .write(`<!doctype html><html lang="nl"><head><meta charset="utf-8"><title>${esc((e.titel || e.soort || "Vergadering") + " " + fmtDate(e.datum))}</title><style>body{font:14px/1.55 system-ui,sans-serif;max-width:720px;margin:32px auto;padding:0 20px;color:#111}h1{font-size:22px;margin:0 0 4px}.m{color:#555;margin:0 0 22px}h2{font-size:13px;text-transform:uppercase;letter-spacing:.05em;color:#555;margin:22px 0 6px;border-bottom:1px solid #ddd;padding-bottom:4px}.t{white-space:pre-wrap}.v{color:#777;font-size:12px;margin-bottom:6px}</style></head><body>
  <div class="v">${esc(cfg().vereniging || "")}</div><h1>${esc(e.titel || e.soort || "Vergadering")}</h1><p class="m">${esc([e.titel ? e.soort : "", agLang(e.datum), e.uur, e.locatie].filter(Boolean).join(" · "))}</p>
  ${n("Aanwezig", e.aanwezig)}${n("Verontschuldigd", e.verontschuldigd)}${n("Agenda", e.agenda)}${n("Verslag", e.verslag)}<script>setTimeout(()=>print(),300)<\/script></body></html>`),
    t.document.close());
}
(document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-act]");
  if (t)
    switch (t.dataset.act) {
      case "agMaand": {
        e.preventDefault();
        const n = (AG.m || todayISO().slice(0, 7)).split("-").map(Number),
          a = new Date(n[0], n[1] - 1 + Number(t.dataset.v), 1);
        ((AG.m = a.getFullYear() + "-" + String(a.getMonth() + 1).padStart(2, "0")), (AG.dag = null), agDashRefresh());
        break;
      }
      case "agDag":
        (e.preventDefault(), (AG.dag = t.dataset.v && AG.dag !== t.dataset.v ? t.dataset.v : null), agDashRefresh());
        break;
      case "agOud":
        ((AG.oud = t.dataset.v === "1"), render(!0));
        break;
      case "agNieuw":
        ((AG.fromKal = !0), agForm(null, null));
        break;
      case "agType": {
        e.preventDefault();
        const n = (a) => {
          const i = $("#" + a);
          return i ? i.value : "";
        };
        if (t.dataset.v === "verg" && $("#fAg")) {
          const a = {
            soort: "Bestuursvergadering",
            titel: n("agT"),
            datum: n("agD"),
            uur: n("agU") || "20u00",
            locatie: n("agL"),
            agenda: n("agI"),
          };
          ((AG.fromKal = !0), vgForm(a, null));
        } else
          t.dataset.v === "act" &&
            $("#fVg") &&
            agForm({ titel: n("vg_titel"), datum: n("vg_datum"), uur: n("vg_uur"), locatie: n("vg_locatie"), info: n("vg_agenda") }, null);
        break;
      }
      case "agAuto":
        (e.preventDefault(), agAutoForm(t.dataset.id));
        break;
      case "agToon": {
        e.preventDefault();
        const n = S.activiteiten.get(t.dataset.id);
        n && agForm(n, n.id);
        break;
      }
      case "vgNieuw":
        ((AG.fromKal = !1), vgForm(null, null));
        break;
      case "vgToon": {
        e.preventDefault();
        const n = S.vergaderingen.get(t.dataset.id);
        n && vgForm(n, n.id);
        break;
      }
    }
}),
  document.addEventListener("input", (e) => {
    if (e.target.dataset && e.target.dataset.vgq !== void 0) {
      AG.q = e.target.value;
      const t = e.target.selectionStart;
      render(!0);
      const n = $("#vgQ");
      if (n) {
        n.focus();
        try {
          n.setSelectionRange(t, t);
        } catch {}
      }
    }
  }),
  document.addEventListener("change", (e) => {
    if (e.target.id !== "vg_soort") return;
    const t = $("#vgMailW");
    if (!t) return;
    const n = vgBestuur({ soort: e.target.value });
    ((t.hidden = n), n && $("#vg_mail") && ($("#vg_mail").checked = !1));
  }));
function uurNet(e) {
  const t = String(e || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/[.hu,]/g, ":")
    .replace(/:$/, "");
  if (!t) return "";
  const n = t.match(/^(\d{1,2})(?::(\d{1,2}))?$/) || t.match(/^(\d{1,2})(\d{2})$/);
  if (!n) return null;
  const a = +n[1],
    i = +(n[2] || 0);
  return a > 23 || i > 59 ? null : String(a).padStart(2, "0") + ":" + String(i).padStart(2, "0");
}
function uurDelen(e) {
  const t = [...String(e || "").matchAll(/(\d{1,2})(?:\s*[u:h.]\s*(\d{2}))?/gi)]
    .map((n) => uurNet(n[1] + (n[2] ? ":" + n[2] : "")))
    .filter(Boolean);
  return [t[0] || "", t[1] || ""];
}
function uurVeld(e, t, n) {
  const [a, i] = uurDelen(t);
  return `<div class="fld"><label for="${e}_v">Uur</label><div class="uur-2"><input id="${e}_v" class="uur-i" inputmode="numeric" maxlength="5" placeholder="Begin" value="${esc(a)}" data-uur="${e}"${n}><span class="uur-s">–</span><input id="${e}_t" class="uur-i" inputmode="numeric" maxlength="5" placeholder="Einde" value="${esc(i)}" data-uur="${e}"${n}></div><input type="hidden" id="${e}" value="${esc(a ? a + (i ? "–" + i : "") : "")}"></div>`;
}
function uurSync(e) {
  const t = $("#" + e + "_v"),
    n = $("#" + e + "_t"),
    a = $("#" + e);
  if (!t || !a) return;
  const i = uurNet(t.value),
    s = uurNet(n.value);
  a.value = i ? i + (s ? "–" + s : "") : "";
}
const uurZet = (e) => {
  const t = uurNet(e.value);
  (t != null && (e.value = t), uurSync(e.dataset.uur));
};
(document.addEventListener("input", (e) => {
  const t = e.target;
  t && t.dataset && t.dataset.uur && uurSync(t.dataset.uur);
}),
  document.addEventListener(
    "focusout",
    (e) => {
      const t = e.target;
      t && t.dataset && t.dataset.uur && uurZet(t);
    },
    !0,
  ),
  document.addEventListener(
    "keydown",
    (e) => {
      const t = e.target;
      t && t.dataset && t.dataset.uur && e.key === "Enter" && uurZet(t);
    },
    !0,
  ));
const DOC_BUCKET = "documenten",
  DOC_MAPPEN = ["Draaiboeken", "Verslagen", "Brieven", "Reglementen", "Andere"],
  DOC = { map: "", q: "", busy: !1 };
{
  const e = NAV.find((t) => t.id === "communicatie");
  if (e && !e.items.some((t) => t[0] === "documenten")) {
    const t = e.items.findIndex((n) => n[0] === "mails");
    e.items.splice(t < 0 ? e.items.length : t, 0, ["documenten", "Documenten"]);
  }
}
(ROUTES.some((e) => e[0] === "documenten") || ROUTES.push(["documenten", "Documenten"]),
  (ICON.link =
    '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
  (ICON.documenten = '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'));
const docKB = (e) =>
    e < 1024
      ? e + " B"
      : e < 1048576
        ? Math.round(e / 1024) + " kB"
        : (e / 1048576).toLocaleString("nl-BE", { maximumFractionDigits: 1 }) + " MB",
  docExt = (e) => {
    const t = String(e || "").match(/\.([a-z0-9]{1,5})$/i);
    return t ? t[1].toLowerCase() : "";
  },
  docKleur = (e) =>
    /^(pdf)$/.test(e)
      ? "pdf"
      : /^(docx?|odt|rtf|txt)$/.test(e)
        ? "doc"
        : /^(xlsx?|xlsm|ods|csv)$/.test(e)
          ? "xls"
          : /^(pptx?|odp)$/.test(e)
            ? "ppt"
            : /^(jpe?g|png|gif|webp|heic|svg)$/.test(e)
              ? "img"
              : "oth",
  docVeilig = (e) =>
    String(e)
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^A-Za-z0-9._-]+/g, "_")
      .replace(/_+/g, "_")
      .slice(-90) || "bestand",
  docPad = (e) => e.map || "Andere",
  DOC_VAST = ["Sponsors/Logo's"],
  docEigen = () => ((S.config && S.config.get("documenten")) || {}).mappen || [];
function docMappen() {
  const e = new Set([...DOC_MAPPEN, ...DOC_VAST]);
  for (const t of docEigen()) e.add(t);
  for (const t of S.documenten.values()) e.add(docPad(t));
  for (const t of [...e]) {
    const n = t.split("/");
    for (let a = 1; a < n.length; a++) e.add(n.slice(0, a).join("/"));
  }
  return [...e].sort(docSort);
}
function docSort(e, t) {
  const n = e.split("/"),
    a = t.split("/");
  for (let i = 0; i < Math.min(n.length, a.length); i++)
    if (n[i] !== a[i]) {
      if (i === 0) {
        const s = (l) => (l === "Andere" ? 999 : DOC_MAPPEN.includes(l) ? DOC_MAPPEN.indexOf(l) : 500);
        if (s(n[0]) !== s(a[0])) return s(n[0]) - s(a[0]);
      }
      return /^\d{4}$/.test(n[i]) && /^\d{4}$/.test(a[i]) ? a[i].localeCompare(n[i]) : n[i].localeCompare(a[i], "nl", { numeric: !0 });
    }
  return n.length - a.length;
}
const DOC_CODE = ["Kastickets", "Verslagen", "Verslagen/Bijlagen", "Inkomende facturen", "Logo", "Sponsors"],
  docVastPad = (e) => DOC_MAPPEN.includes(e) || DOC_CODE.includes(e) || DOC_VAST.some((t) => t === e || t.startsWith(e + "/")),
  docNamen = () => ((S.config && S.config.get("documenten")) || {}).namen || {},
  docNaamVan = (e) => docNamen()[e] || e.split("/").pop(),
  docKind = (e) => docMappen().filter((t) => (e ? t.startsWith(e + "/") && !t.slice(e.length + 1).includes("/") : !t.includes("/"))),
  docIn = (e, t) =>
    [...S.documenten.values()].filter((n) => {
      const a = docPad(n);
      return a === e || (t && a.startsWith(e + "/"));
    }),
  docLabel = (e) => {
    const t = e.split("/");
    return t.map((n, a) => docNaamVan(t.slice(0, a + 1).join("/"))).join(" › ");
  };
function docLijst() {
  const e = norm(DOC.q);
  let t = [...S.documenten.values()];
  return (
    e
      ? (t = t.filter(
          (n) =>
            norm([n.naam, docPad(n), n.omschrijving, n.door].join(" ")).includes(e) &&
            (DOC.overal !== !1 || !DOC.map || docPad(n) === DOC.map || String(docPad(n)).startsWith(DOC.map + "/")),
        ))
      : (t = t.filter((n) => docPad(n) === DOC.map)),
    t.sort((n, a) => String(a.op || "").localeCompare(String(n.op || "")))
  );
}
function docMapGrid() {
  const e = docKind(DOC.map);
  return e.length
    ? `<div class="doc-fold-g">${e
        .map((t) => {
          const n = docIn(t, !0).length,
            a = docKind(t).length;
          return `<div class="doc-fold" data-map="${esc(t)}"><button type="button" class="doc-fold-b" data-act="docMapF" data-v="${esc(t)}">${ic("documenten")}<span><b>${esc(docNaamVan(t))}</b><small>${n ? n + " document" + (n === 1 ? "" : "en") : "leeg"}${a ? " · " + a + " map" + (a === 1 ? "" : "pen") : ""}</small></span></button>
    ${canWrite && !0 ? `<button type="button" class="doc-fold-e" data-act="docMapEdit" data-v="${esc(t)}" aria-label="Map ${esc(docNaamVan(t))} wijzigen" title="Map wijzigen">${ic("potlood")}</button>` : ""}</div>`;
        })
        .join("")}</div>`
    : "";
}
function docKruim() {
  const e = DOC.map ? DOC.map.split("/") : [];
  return `<nav class="doc-kr" aria-label="Map">${e.length ? '<button type="button" data-act="docMapF" data-v="">Alle mappen</button>' : "<b>Alle mappen</b>"}${e
    .map((t, n) => {
      const a = e.slice(0, n + 1).join("/");
      return `<span class="muted">›</span>${n === e.length - 1 ? `<b>${esc(docNaamVan(a))}</b>` : `<button type="button" data-act="docMapF" data-v="${esc(a)}">${esc(docNaamVan(a))}</button>`}`;
    })
    .join("")}</nav>`;
}
function docTabel() {
  const e = docLijst(),
    t = !!DOC.q,
    n = (s) => {
      const l = new Date(s);
      return isNaN(l) ? "" : l.toLocaleDateString("nl-BE", { day: "numeric", month: "short", year: "numeric" });
    };
  if (!DOC.q && !DOC.map) return "";
  const a = DOC.q
    ? "Geen documenten gevonden."
    : docKind(DOC.map).length
      ? ""
      : "Deze map is nog leeg." + (canWrite ? " Sleep bestanden hierboven of klik op kies bestanden." : "");
  return e.length
    ? '<div class="panel">' +
        `<div class="mlist" role="list">${e
          .map((s) => {
            const l = docExt(s.naam);
            return `<div class="ml-row doc-mr" role="listitem"><a class="doc-n" data-act="docOpen" data-id="${esc(s.id)}" href="#documenten"><span class="doc-ic ${docKleur(l)}">${esc((l || "?").slice(0, 4).toUpperCase())}</span>
    <span class="ml-m"><span class="ml-n"><b>${esc(s.naam)}</b></span><span class="ml-s">${t ? esc(docLabel(docPad(s))) + '<span class="ml-dot">·</span>' : ""}${docKB(s.grootte || 0)}<span class="ml-dot">·</span>${n(s.op)}</span>${s.omschrijving && !docVgLink(s) ? `<span class="ml-s">${esc(s.omschrijving)}</span>` : ""}${docVgLink(s)}</span></a>
    <span class="doc-ma"><button type="button" class="iconbtn2" data-act="docDown" data-id="${esc(s.id)}" aria-label="${esc(s.naam)} downloaden">${ic("download")}</button>${canWrite ? `<button type="button" class="iconbtn2" data-act="docDeelDoc" data-id="${esc(s.id)}" aria-label="${esc(s.naam)} delen">${ic("delen")}</button><button type="button" class="iconbtn2" data-act="docVerpl" data-id="${esc(s.id)}" aria-label="${esc(s.naam)} verplaatsen">${ic("verplaats")}</button><button type="button" class="iconbtn2" data-act="docEdit" data-id="${esc(s.id)}" aria-label="${esc(s.naam)} wijzigen">${ic("potlood")}</button>` : ""}</span></div>`;
          })
          .join("")}</div>` +
        `<div class="tw dsk-only"><table class="rcards doct" data-main="0"><thead><tr><th>Naam</th>${t ? "<th>Map</th>" : ""}<th class="num">Grootte</th><th>Toegevoegd</th><th></th></tr></thead><tbody>
  ${e
    .map((s) => {
      const l = docExt(s.naam);
      return `<tr${canWrite ? ` draggable="true" data-docsleep="${esc(s.id)}"` : ""}><td><a class="doc-n" data-act="docOpen" data-id="${esc(s.id)}" href="#documenten"><span class="doc-ic ${docKleur(l)}">${esc((l || "?").slice(0, 4).toUpperCase())}</span><span class="doc-t"><b>${esc(s.naam)}</b>${s.omschrijving && !docVgLink(s) ? `<span>${esc(s.omschrijving)}</span>` : ""}${docVgLink(s)}</span></a></td>
   ${t ? `<td><button type="button" class="pill neutral doc-pm" data-act="docMapF" data-v="${esc(docPad(s))}">${esc(docLabel(docPad(s)))}</button></td>` : ""}<td class="num nowrap muted">${docKB(s.grootte || 0)}</td><td class="nowrap muted">${n(s.op)}${s.door ? `<div class="small">${esc(s.door)}</div>` : ""}</td>
   <td class="nowrap doc-a"><button type="button" class="btn sm" data-act="docDown" data-id="${esc(s.id)}" title="Downloaden" aria-label="${esc(s.naam)} downloaden">${ic("download")}</button>${canWrite ? `<button type="button" class="btn sm" data-act="docDeelDoc" data-id="${esc(s.id)}" title="Extern delen via een link" aria-label="${esc(s.naam)} delen">${ic("delen")}</button><button type="button" class="btn sm" data-act="docVerpl" data-id="${esc(s.id)}" title="Naar een andere map verplaatsen" aria-label="${esc(s.naam)} verplaatsen">${ic("verplaats")}</button><button type="button" class="btn sm" data-act="docEdit" data-id="${esc(s.id)}" title="Wijzigen" aria-label="${esc(s.naam)} wijzigen">${ic("potlood")}</button>` : ""}</td></tr>`;
    })
    .join("")}
  </tbody></table></div></div>`
    : a
      ? `<div class="panel"><div class="empty">${a}</div></div>`
      : "";
}
function docInhoud() {
  return DOC.q ? docTabel() : docMapGrid() + docTabel();
}
function docVgLink(e) {
  const t = e.vergaderingId && S.vergaderingen.get(e.vergaderingId);
  return t
    ? `<span class="doc-rol doc-vg" role="link" tabindex="0" data-va="agenda" data-id="${esc(t.id)}">${ic("agenda")}Bekijk in de agenda</span>`
    : "";
}
VIEWS.documenten = () => ({
  title: "Documenten",
  actions: canWrite
    ? `${DOC.map ? `<button type="button" class="btn" data-act="docDeel">${ic("delen")}Delen</button>` : ""}<button type="button" class="btn primary" data-act="docMapNieuw">${ic("plus")}Nieuwe map</button>`
    : "",
  body() {
    return (
      DOC.map && !docMappen().includes(DOC.map) && (DOC.map = ""),
      `${canWrite ? `<div class="doc-up"><div class="doc-drop" id="docDrop"><span class="doc-drop-ic">${ic("upload")}</span><span class="doc-drop-t"><span><b>Sleep bestanden hierheen</b> of <label for="docFile" class="doc-lnk">kies bestanden</label></span><small>Daarna kies je in welke map ze komen · tot 50 MB per bestand</small></span></div><label for="docFile" class="btn primary doc-mup">${ic("upload")}Bestand opladen</label><div id="docProg"></div></div>` : ""}
  <div class="bar doc-bar">${docKruim()}<div class="search">${ic("search")}<input id="docQ" data-docq placeholder="Zoeken" value="${esc(DOC.q)}"></div>${DOC.map ? `<div class="seg"><button type="button" class="${DOC.overal === !1 ? "on" : ""}" data-docbereik="map">In deze map</button><button type="button" class="${DOC.overal === !1 ? "" : "on"}" data-docbereik="overal">Overal</button></div>` : ""}</div>
  <div id="docList">${docInhoud()}</div>`
    );
  },
});
function docMapOpties(e) {
  return docMappen()
    .map((t) => {
      const n = t.split("/").length - 1;
      return `<label class="doc-kr-o${t === e ? " on" : ""}" style="--d:${n}"><input type="radio" name="dkM" value="${esc(t)}"${t === e ? " checked" : ""}>${ic("documenten")}<span>${esc(docNaamVan(t))}</span><small class="muted">${docIn(t, !1).length || ""}</small></label>`;
    })
    .join("");
}
function docKiesMap(e, t) {
  if (((e = [...e].filter((r) => r && r.size >= 0)), !canWrite || !e.length)) return;
  const n = t || DOC.map || "",
    a = e.reduce((r, o) => r + o.size, 0);
  modal(
    e.length === 1 ? "Bestand opladen" : e.length + " bestanden opladen",
    `<div class="doc-up-l">${e
      .slice(0, 8)
      .map((r) => {
        const o = docExt(r.name);
        return `<div class="doc-up-f"><span class="doc-ic ${docKleur(o)}">${esc((o || "?").slice(0, 4).toUpperCase())}</span><span>${esc(r.name)}</span><small class="muted">${docKB(r.size)}</small></div>`;
      })
      .join("")}${e.length > 8 ? `<div class="muted small">en nog ${e.length - 8} andere (${docKB(a)} in totaal)</div>` : ""}</div>
   <div class="doc-up-k"><div class="doc-up-h"><b>In welke map?</b><button type="button" class="btn sm ghost" id="dkNieuw">${ic("plus")}Nieuwe map</button></div>
   <div id="dkNw" class="doc-up-nw" hidden><input id="dkNwN" maxlength="60" placeholder="Naam van de nieuwe map"><span class="muted small" id="dkNwIn"></span><button type="button" class="btn sm primary" id="dkNwOk">Maken</button></div>
   <div class="doc-kr-l" id="dkL" role="radiogroup" aria-label="Map">${docMapOpties(n)}</div><div class="err" id="dkErr"></div></div>`,
    `<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="dkOk"${n ? "" : " disabled"}>${ic("upload")}Opladen</button>`,
  );
  const i = () => {
    const r = document.querySelector('input[name="dkM"]:checked');
    return (
      ($("#dkOk").disabled = !r),
      document.querySelectorAll(".doc-kr-o").forEach((o) => o.classList.toggle("on", !!o.querySelector("input:checked"))),
      ($("#dkNwIn").textContent = r ? "in " + docLabel(r.value) : "als hoofdmap"),
      r && r.value
    );
  };
  $("#dkL").addEventListener("change", i);
  const s = $("#dkL .on");
  (s && s.scrollIntoView({ block: "nearest" }),
    ($("#dkNieuw").onclick = () => {
      (($("#dkNw").hidden = !1), i(), $("#dkNwN").focus());
    }));
  const l = async () => {
    const r = $("#dkNwN").value.trim(),
      o = i() || "",
      d = $("#dkErr");
    d.textContent = "";
    const c = docMapGeldig(r, o);
    if (c.fout) {
      d.textContent = c.fout;
      return;
    }
    try {
      await docMapBewaar([...docEigen(), c.pad]);
    } catch (g) {
      d.textContent = g.message;
      return;
    }
    (($("#dkL").innerHTML = docMapOpties(c.pad)), ($("#dkNw").hidden = !0), ($("#dkNwN").value = ""), i());
    const b = $("#dkL .on");
    b && b.scrollIntoView({ block: "nearest" });
  };
  (($("#dkNwOk").onclick = l),
    ($("#dkNwN").onkeydown = (r) => {
      r.key === "Enter" && (r.preventDefault(), l());
    }),
    ($("#dkOk").onclick = () => {
      const r = i();
      r && (closeModal(), (DOC.map = r), (DOC.q = ""), render(!0), docUpload(e, r));
    }));
}
function docMapGeldig(e, t) {
  if (
    ((e = String(e || "")
      .replace(/\s+/g, " ")
      .trim()),
    !e)
  )
    return { fout: "Geef de map een naam." };
  if (/[\/\\]/.test(e)) return { fout: "Een mapnaam mag geen / bevatten." };
  const n = t ? t + "/" + e : e;
  return docMappen().some((a) => norm(a) === norm(n)) ? { fout: "Die map bestaat al." } : { pad: n };
}
async function docMapBewaar(e) {
  const t = (S.config && S.config.get("documenten")) || {},
    n = { ...stripId(t), mappen: [...new Set(e)].sort(docSort) };
  (S.config.set("documenten", { ...n, id: "documenten" }), await write("config", "documenten", n));
}
function docMapNieuw() {
  const e = DOC.map || "";
  modal(
    "Nieuwe map",
    `<form id="fDm" class="form">${fld("dmN", "Naam", inp("dmN", "", 'maxlength="60" placeholder="bv. 2026 of Kinderfeest"'), "full")}<div class="full muted small">${e ? "Wordt aangemaakt in <b>" + esc(docLabel(e)) + "</b>." : "Wordt aangemaakt als hoofdmap."}</div><div class="err full" id="dmErr"></div></form>`,
    '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="dmOk">Maken</button>',
  );
  const t = async (n) => {
    n && n.preventDefault();
    const a = docMapGeldig($("#dmN").value, e);
    if (a.fout) {
      $("#dmErr").textContent = a.fout;
      return;
    }
    try {
      (await docMapBewaar([...docEigen(), a.pad]), closeModal(), (DOC.map = a.pad), render(!0), toast("Map gemaakt."));
    } catch (i) {
      $("#dmErr").textContent = i.message;
    }
  };
  (($("#dmOk").onclick = t), ($("#fDm").onsubmit = t), setTimeout(() => $("#dmN") && $("#dmN").focus(), 50));
}
function docMapEdit(e) {
  const t = e.split("/"),
    n = t.slice(0, -1).join("/"),
    a = docIn(e, !0).length;
  if (docVastPad(e)) {
    modal(
      "Map wijzigen",
      `<form id="fDm" class="form">${fld("dmN", "Naam", inp("dmN", docNaamVan(e), 'maxlength="60"'), "full")}<div class="full muted small">De app bewaart zelf documenten in deze map. Je wijzigt de naam die je ziet; alles blijft gewoon werken.${docNamen()[e] ? " Oorspronkelijke naam: <b>" + esc(t[t.length - 1]) + "</b> (maak het veld leeg om die terug te zetten)." : ""}</div><div class="err full" id="dmErr"></div></form>`,
      '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="dmOk">Bewaren</button>',
    );
    const s = async (l) => {
      l && l.preventDefault();
      const r = $("#dmN").value.trim().replace(/[\/]/g, "-").slice(0, 60),
        o = (S.config && S.config.get("documenten")) || {},
        d = { ...(o.namen || {}) };
      !r || r === t[t.length - 1] ? delete d[e] : (d[e] = r);
      try {
        const c = { ...stripId(o), namen: d };
        (S.config.set("documenten", { ...c, id: "documenten" }),
          await write("config", "documenten", c),
          closeModal(),
          render(!0),
          toast("Naam gewijzigd."));
      } catch (c) {
        $("#dmErr").textContent = c.message;
      }
    };
    (($("#dmOk").onclick = s), ($("#fDm").onsubmit = s));
    return;
  }
  modal(
    "Map wijzigen",
    `<form id="fDm" class="form">${fld("dmN", "Naam", inp("dmN", t[t.length - 1], 'maxlength="60"'), "full")}<div class="full muted small">${n ? "In " + esc(docLabel(n)) + " · " : ""}${a ? a + " document" + (a === 1 ? "" : "en") : "Lege map"}</div><div class="err full" id="dmErr"></div></form>`,
    `<button class="btn danger" id="dmDel" style="margin-right:auto"${a ? ' disabled title="Enkel een lege map kan verwijderd worden"' : ""}>Verwijderen</button><button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="dmOk">Bewaren</button>`,
  );
  const i = async (s) => {
    s && s.preventDefault();
    const l = $("#dmN").value.trim();
    if (l === t[t.length - 1]) {
      closeModal();
      return;
    }
    const r = docMapGeldig(l, n);
    if (r.fout) {
      $("#dmErr").textContent = r.fout;
      return;
    }
    const o = r.pad,
      d = (c) => (c === e ? o : c.startsWith(e + "/") ? o + c.slice(e.length) : c);
    $("#dmOk").disabled = !0;
    try {
      for (const c of docIn(e, !0)) await write("documenten", c.id, { ...stripId(c), map: d(docPad(c)) });
      (await docMapBewaar(docEigen().map(d).concat(o)),
        (DOC.map === e || DOC.map.startsWith(e + "/")) && (DOC.map = d(DOC.map)),
        closeModal(),
        render(!0),
        toast("Map hernoemd."));
    } catch (c) {
      (($("#dmErr").textContent = c.message), ($("#dmOk").disabled = !1));
    }
  };
  (($("#dmOk").onclick = i),
    ($("#fDm").onsubmit = i),
    ($("#dmDel").onclick = () => {
      a ||
        confirmBox(`Map <b>${esc(docLabel(e))}</b> verwijderen?`, "Verwijderen", async () => {
          (await docMapBewaar(docEigen().filter((s) => s !== e && !s.startsWith(e + "/"))),
            (DOC.map === e || DOC.map.startsWith(e + "/")) && (DOC.map = n),
            render(!0),
            toast("Map verwijderd."));
        });
    }));
}
async function docUpload(e, t) {
  if (!canWrite || !e || !e.length) return;
  t = t || "Andere";
  const n = $("#docProg");
  let a = 0,
    i = [];
  DOC.busy = !0;
  for (const l of e) {
    if (l.size > 50 * 1048576) {
      i.push(l.name + " (groter dan 50 MB)");
      continue;
    }
    n &&
      (n.innerHTML = `<div class="note info">Bezig met opladen naar <b>${esc(docLabel(t))}</b>: <b>${esc(l.name)}</b> (${a + i.length + 1} van ${e.length})…</div>`);
    const r = agId("doc"),
      o = `${docVeilig(t.split("/")[0])}/${r}-${docVeilig(l.name)}`;
    try {
      const { error: d } = await SB.storage
        .from(DOC_BUCKET)
        .upload(o, l, { contentType: l.type || "application/octet-stream", upsert: !1 });
      if (d) throw d;
      (await write("documenten", r, {
        naam: l.name,
        pad: o,
        map: t,
        grootte: l.size,
        type: l.type || "",
        omschrijving: "",
        door: ME_NAME || "",
        op: new Date().toISOString(),
      }),
        a++);
    } catch (d) {
      i.push(l.name + (d && d.message ? " (" + d.message + ")" : ""));
    }
  }
  DOC.busy = !1;
  const s = $("#docProg");
  (s && (s.innerHTML = i.length ? `<div class="note">Niet gelukt: ${i.map(esc).join(", ")}</div>` : ""),
    a && toast((a === 1 ? "Document opgeladen" : a + " documenten opgeladen") + " in " + docLabel(t) + "."),
    render(!0));
}
async function docUrl(e, t) {
  const { data: n, error: a } = await SB.storage.from(DOC_BUCKET).createSignedUrl(e.pad, 120, t ? { download: e.naam } : void 0);
  if (a) throw a;
  return n.signedUrl;
}
async function docOpen(e, t) {
  const n = t ? null : window.open("", "_blank");
  try {
    const a = await docUrl(e, t);
    if (n) n.location.href = a;
    else {
      const i = document.createElement("a");
      ((i.href = a), (i.rel = "noopener"), document.body.append(i), i.click(), i.remove());
    }
  } catch (a) {
    (n && n.close(), toast("Het document kon niet geopend worden" + (a && a.message ? ": " + a.message : "") + ".", !0));
  }
}
function docEdit(e) {
  (modal(
    "Document",
    `<form id="fDoc" class="form">${fld("dcN", "Naam", inp("dcN", e.naam, 'maxlength="160"'), "full")}${fld(
      "dcM",
      "Map",
      `<select id="dcM" class="sel">${docMappen()
        .map(
          (t) =>
            `<option value="${esc(t)}"${t === docPad(e) ? " selected" : ""}>${"  ".repeat(t.split("/").length - 1) + esc(docNaamVan(t))}</option>`,
        )
        .join("")}</select>`,
    )}${fld("dcG", "Grootte", `<input id="dcG" value="${esc(docKB(e.grootte || 0))}" disabled>`)}
  ${fld("dcO", "Omschrijving", `<textarea id="dcO" maxlength="400" placeholder="Optioneel, bv. voor welk jaar of welke activiteit">${esc(e.omschrijving || "")}</textarea>`, "full")}</form>`,
    `${e.map === "Inkomende facturen" ? '<span style="margin-right:auto"></span>' : '<button class="btn danger" id="dcDel" style="margin-right:auto">Verwijderen</button>'}<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="dcOk">Bewaren</button>`,
  ),
    ($("#dcOk").onclick = async () => {
      const t = { naam: $("#dcN").value.trim() || e.naam, map: $("#dcM").value, omschrijving: $("#dcO").value.trim() };
      (closeModal(), await write("documenten", e.id, { ...stripId(e), ...t }), toast("Document bewaard."));
    }),
    $("#dcDel") &&
      ($("#dcDel").onclick = () =>
        confirmBox(`<b>${esc(e.naam)}</b> definitief verwijderen?`, "Verwijderen", async () => {
          try {
            const { error: t } = await SB.storage.from(DOC_BUCKET).remove([e.pad]);
            if (t) throw t;
          } catch (t) {
            toast("Het bestand kon niet verwijderd worden: " + ((t && t.message) || ""), !0);
            return;
          }
          (await write("documenten", e.id, null, { del: !0 }), toast("Document verwijderd."));
        })));
}
const DOC_ROLLEN = [
    ["", "Niet gekoppeld"],
    ["sponsordossier", "Knop Sponsordossier (Sponsors)"],
    ["reglement", "Knop Reglement (Puntensysteem)"],
  ],
  DOC_ROL_ZOEK = { sponsordossier: /sponsor\s*dossier|sponsordossier/i, reglement: /reglement/i };
function docVoorRol(e) {
  const t = [...S.documenten.values()].sort((n, a) => String(a.op || "").localeCompare(String(n.op || "")));
  return t.find((n) => n.rol === e) || t.find((n) => !n.rol && DOC_ROL_ZOEK[e] && DOC_ROL_ZOEK[e].test(n.naam || "")) || null;
}
(document.addEventListener("click", (e) => {
  const t = e.target.closest('[data-act="docRol"]');
  if (!t) return;
  const n = docVoorRol(t.dataset.v);
  if (n) {
    docOpen(n, !1);
    return;
  }
  if (t.dataset.v === "reglement" && typeof toonReglement == "function") {
    toonReglement();
    return;
  }
  toast("Er is nog geen sponsordossier. Laad het op bij Administratie › Documenten en koppel het via het tandwieltje.", !0);
}),
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-act]");
    if (!t) return;
    const n = S.documenten.get(t.dataset.id);
    switch (t.dataset.act) {
      case "docMapF":
        ((DOC.map = t.dataset.v), (DOC.q = ""), render(!0), window.scrollTo({ top: 0 }));
        break;
      case "docOpen":
        (e.preventDefault(), n && docOpen(n, !1));
        break;
      case "docDown":
        n && docOpen(n, !0);
        break;
      case "docEdit":
        n && docEdit(n);
        break;
      case "docMapNieuw":
        docMapNieuw();
        break;
      case "docMapEdit":
        docMapEdit(t.dataset.v);
        break;
      case "docDeel":
        docDeel(DOC.map);
        break;
      case "docDeelDoc":
        n && docDeel(docPad(n), n);
        break;
    }
  }),
  document.addEventListener("change", (e) => {
    if (e.target.id === "docFile") {
      const t = [...e.target.files];
      ((e.target.value = ""), docKiesMap(t));
    }
  }),
  document.addEventListener("input", (e) => {
    if (e.target.dataset && e.target.dataset.docq !== void 0) {
      DOC.q = e.target.value;
      const t = $("#docList");
      t && (t.innerHTML = docInhoud());
    }
  }),
  ["dragenter", "dragover"].forEach((e) =>
    document.addEventListener(e, (t) => {
      const n = t.target.closest && t.target.closest("#docDrop,.doc-fold");
      !n || !canWrite || (t.preventDefault(), n.classList.add("on"));
    }),
  ),
  ["dragleave", "drop"].forEach((e) =>
    document.addEventListener(e, (t) => {
      const n = t.target.closest && t.target.closest("#docDrop,.doc-fold");
      n &&
        (t.preventDefault(),
        !(e === "dragleave" && n.contains(t.relatedTarget)) &&
          (n.classList.remove("on"),
          e === "drop" && t.dataTransfer && t.dataTransfer.files.length && docKiesMap([...t.dataTransfer.files], n.dataset.map || "")));
    }),
  ));
const deelToken = () => {
    const e = new Uint8Array(24);
    return (
      crypto.getRandomValues(e),
      btoa(String.fromCharCode(...e))
        .replace(/\+/g, "-")
        .replace(/\//g, "_")
        .replace(/=+$/, "")
    );
  },
  deelUrl = (e) => "https://vbha.be/deel?t=" + e,
  deelDag = (e) => {
    const [t, n, a] = String(e || "").split("-");
    return a ? a + "/" + n + "/" + t : "";
  },
  deelPlus = (e) => {
    const t = new Date();
    return (t.setDate(t.getDate() + e), t.toLocaleDateString("sv-SE"));
  };
async function deelLijst(e, t) {
  const { data: n, error: a } = await (t
    ? SB.from("deellinks").select("id,data").eq("data->>doc", t)
    : SB.from("deellinks").select("id,data").eq("data->>map", e));
  if (a) throw sbErr(a);
  const i = new Date().toLocaleDateString("sv-SE");
  return (n || [])
    .map((s) => ({ id: s.id, ...s.data, verlopen: !!(s.data.tot && i > s.data.tot) }))
    .filter((s) => !s.ingetrokken && (t ? s.doc === t : !s.doc))
    .sort((s, l) => String(l.op || "").localeCompare(String(s.op || "")));
}
async function docDeel(e, t) {
  if (!canWrite || !e) return;
  const n = t ? t.id : "";
  modal(
    t ? "Document delen" : "Map delen",
    `<div class="dd-w"><p class="muted small" style="margin:0 0 12px">${t ? `Iedereen met de link kan het document <b>${esc(t.naam || "")}</b> bekijken en downloaden, zonder aan te melden. De andere documenten en de rest van de app blijven afgeschermd.` : `Iedereen met de link kan de bestanden in <b>${esc(docLabel(e))}</b> bekijken en downloaden, zonder aan te melden. Andere mappen en de rest van de app blijven afgeschermd.`} Je kan een link op elk moment intrekken.</p>
   <div id="ddL"><div class="laad" role="status"><span class="lader-c"></span><span class="sr">Laden</span></div></div>
   <form id="fDd" class="form dd-n"><div class="full"><b>Nieuwe link</b></div>
    ${fld("ddV", "Voor wie (optioneel)", inp("ddV", "", 'maxlength="80" placeholder="bv. drukkerij De Peer"'))}
    ${fld("ddT", "Geldig tot", '<select id="ddT" class="sel"><option value="7">1 week</option><option value="30" selected>1 maand</option><option value="90">3 maanden</option><option value="365">1 jaar</option><option value="0">Geen einddatum</option></select>')}
    ${t ? "" : '<label class="full dd-c"><input type="checkbox" id="ddS" checked> Ook de submappen delen</label>'}
    <div class="err full" id="ddErr"></div></form></div>`,
    `<button class="btn" data-act="closeModal">Sluiten</button><button class="btn primary" id="ddOk">${ic("delen")}Link maken</button>`,
  );
  const a = async (s) => {
    const l = $("#ddL");
    if (l)
      try {
        const r = await deelLijst(e, n);
        ((l.innerHTML = r.length
          ? `<div class="dd-l">${r
              .map(
                (
                  o,
                ) => `<div class="dd-i${o.id === s ? " nw" : ""}${o.verlopen ? " vl" : ""}"><div class="dd-t"><b>${esc(o.voor || "Deellink")}</b><small class="muted">${o.verlopen ? "Verlopen op " + deelDag(o.tot) : o.tot ? "Geldig t.e.m. " + deelDag(o.tot) : "Geen einddatum"}${o.submappen ? " · met submappen" : ""} · ${o.geopend ? o.geopend + "× geopend" : "nog niet geopend"}</small></div>
      <div class="dd-r"><input class="sel" readonly value="${esc(deelUrl(o.id))}" onclick="this.select()" aria-label="Deellink"><button type="button" class="btn sm" data-act="kopieerLink" data-v="${esc(deelUrl(o.id))}">${ic("copy")}Kopiëren</button><button type="button" class="btn sm danger" data-dd-in="${esc(o.id)}">Intrekken</button></div></div>`,
              )
              .join("")}</div>`
          : `<p class="muted small" style="margin:0 0 4px">${t ? "Dit document" : "Deze map"} is nog niet gedeeld.</p>`),
          l.querySelectorAll("[data-dd-in]").forEach(
            (o) =>
              (o.onclick = () =>
                confirmBox(
                  `Deze link intrekken? Wie hem heeft, kan ${t ? "het document" : "de map"} daarna niet meer openen.`,
                  "Intrekken",
                  async () => {
                    const d = o.dataset.ddIn,
                      { data: c } = await SB.from("deellinks").select("data").eq("id", d).maybeSingle(),
                      { error: b } = await SB.from("deellinks")
                        .update({ data: { ...((c && c.data) || {}), ingetrokken: !0, ingetrokkenOp: new Date().toISOString() } })
                        .eq("id", d);
                    if (b) {
                      toast(sbErr(b).message, !0);
                      return;
                    }
                    (toast("Link ingetrokken."), $("#ddL") && a());
                  },
                )),
          ));
      } catch (r) {
        l.innerHTML = `<p class="err">${esc(r.message)}</p>`;
      }
  };
  a();
  const i = async (s) => {
    s && s.preventDefault();
    const l = $("#ddOk");
    ((l.disabled = !0), ($("#ddErr").textContent = ""));
    try {
      const r = +$("#ddT").value,
        o = deelToken(),
        d = {
          map: e,
          ...(t ? { doc: n } : {}),
          submappen: t ? !1 : $("#ddS").checked,
          tot: r ? deelPlus(r) : "",
          voor: $("#ddV").value.trim(),
          door: (ME && ME.email) || "",
          op: new Date().toISOString(),
          geopend: 0,
        },
        { error: c } = await SB.from("deellinks").insert({ id: o, data: d });
      if (c) throw sbErr(c);
      try {
        (await navigator.clipboard.writeText(deelUrl(o)), toast("Link gemaakt en gekopieerd."));
      } catch {
        toast("Link gemaakt.");
      }
      (($("#ddV").value = ""), await a(o));
    } catch (r) {
      $("#ddErr").textContent = r.message;
    } finally {
      l.disabled = !1;
    }
  };
  (($("#ddOk").onclick = i), ($("#fDd").onsubmit = i));
}
ICON.verplaats =
  '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M10 13h6M13.5 10.5 16 13l-2.5 2.5"/>';
async function docVerplaats(e, t) {
  !e ||
    !t ||
    docPad(e) === t ||
    (await write("documenten", e.id, { ...stripId(e), map: t }), toast(`"${e.naam}" staat nu in ${docLabel(t)}.`));
}
function docVerplKies(e) {
  const t = docPad(e);
  (modal(
    "Verplaatsen naar…",
    `<p class="muted small" style="margin:0 0 10px">Kies de map voor <b>${esc(e.naam)}</b>.</p><div class="doc-vk">${docMappen()
      .map(
        (n) =>
          `<button type="button" class="doc-vk-i${n === t ? " on" : ""}" data-vk="${esc(n)}"${n === t ? " disabled" : ""} style="padding-left:${12 + 18 * (n.split("/").length - 1)}px">${ic("documenten")}<span>${esc(docNaamVan(n))}</span>${n === t ? "<small>huidige map</small>" : ""}</button>`,
      )
      .join("")}</div>`,
    '<button class="btn" data-act="closeModal">Annuleren</button>',
  ),
    document.querySelectorAll("[data-vk]").forEach(
      (n) =>
        (n.onclick = async () => {
          (closeModal(), await docVerplaats(e, n.dataset.vk));
        }),
    ));
}
(document.addEventListener("click", (e) => {
  const t = e.target.closest('[data-act="docVerpl"]');
  if (!t || !canWrite) return;
  e.preventDefault();
  const n = S.documenten.get(t.dataset.id);
  n && docVerplKies(n);
}),
  document.addEventListener("dragstart", (e) => {
    const t = e.target.closest && e.target.closest("[data-docsleep]");
    t &&
      (e.dataTransfer.setData("text/vbha-doc", t.dataset.docsleep),
      (e.dataTransfer.effectAllowed = "move"),
      document.body.classList.add("doc-sleept"));
  }),
  document.addEventListener("dragend", () => {
    (document.body.classList.remove("doc-sleept"), document.querySelectorAll(".doc-fold.over").forEach((e) => e.classList.remove("over")));
  }));
const docDoel = (e) => e.target.closest && e.target.closest(".doc-fold[data-map]");
(document.addEventListener("dragover", (e) => {
  const t = docDoel(e);
  !t || !document.body.classList.contains("doc-sleept") || (e.preventDefault(), t.classList.add("over"));
}),
  document.addEventListener("dragleave", (e) => {
    const t = docDoel(e);
    t && t.classList.remove("over");
  }),
  document.addEventListener(
    "drop",
    (e) => {
      const t = docDoel(e),
        n = e.dataTransfer && e.dataTransfer.getData("text/vbha-doc");
      !t || !n || (e.preventDefault(), e.stopPropagation(), t.classList.remove("over"), docVerplaats(S.documenten.get(n), t.dataset.map));
    },
    !0,
  ));
{
  const e = document.createElement("style");
  ((e.textContent = `.doc-vk{display:flex;flex-direction:column;gap:4px;max-height:60vh;overflow:auto}
.doc-vk-i{display:flex;align-items:center;gap:10px;width:100%;text-align:left;padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:var(--surface);font:inherit;color:var(--ink);cursor:pointer}
.doc-vk-i:hover:not(:disabled){border-color:var(--ink)}.doc-vk-i svg{width:18px;height:18px;flex:none;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;color:var(--muted)}.doc-vk-i span{flex:1}.doc-vk-i small{color:var(--muted)}.doc-vk-i:disabled{opacity:.6;cursor:default}
tr[data-docsleep]{cursor:grab}.doc-fold.over{outline:2px dashed var(--accent);outline-offset:2px}`),
    document.head.appendChild(e));
}
{
  const e = document.createElement("input");
  ((e.type = "file"), (e.id = "docFile"), (e.multiple = !0), (e.hidden = !0), (document.body || document.documentElement).appendChild(e));
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-docbereik]");
  if (!t) return;
  ((DOC.overal = t.dataset.docbereik !== "map"),
    t.parentElement.querySelectorAll("button").forEach((a) => a.classList.toggle("on", a === t)));
  const n = $("#docList");
  n && (n.innerHTML = docInhoud());
});
{
  const e = NAV.find((t) => t.id === "administratie");
  e && !e.items.some((t) => t[0] === "fotos") && e.items.push(["fotos", "Foto's"]);
}
(ROUTES.some((e) => e[0] === "fotos") || ROUTES.push(["fotos", "Foto's"]),
  (ICON.fotos = '<rect x="3" y="6" width="18" height="14" rx="2.5"/><path d="M8.5 6l1.5-2h4l1.5 2"/><circle cx="12" cy="13" r="3.6"/>'));
const FT = { q: "" },
  ftLink = (e) => (/^https?:\/\//i.test(String(e || "").trim()) ? String(e).trim() : ""),
  ftHost = (e) => {
    try {
      return new URL(e).hostname.replace(/^www\./, "");
    } catch {
      return "";
    }
  };
function ftLijst() {
  const e = norm(FT.q);
  let t = [...S.fotoalbums.values()];
  return (
    e && (t = t.filter((n) => norm([n.titel, n.jaar, n.fotograaf, n.omschrijving].join(" ")).includes(e))),
    t.sort(
      (n, a) =>
        String(a.datum || a.jaar || "").localeCompare(String(n.datum || n.jaar || "")) ||
        String(n.titel || "").localeCompare(String(a.titel || ""), "nl"),
    )
  );
}
function ftKaarten() {
  const e = ftLijst();
  return e.length
    ? `<div class="ft-grid">${e
        .map((t) => {
          const n = ftLink(t.link),
            a = ftLink(t.cover),
            i = [t.datum ? fmtDate(t.datum) : t.jaar, t.fotograaf].filter(Boolean).join(" · ");
          return `<div class="ft-card">${n ? `<a class="ft-hit" href="${esc(n)}" target="_blank" rel="noopener" aria-label="${esc(t.titel || "Album")} openen"></a>` : ""}<div class="ft-img${a ? "" : " leeg"}" >${a ? `<img src="${esc(a)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : `<span>${ic("fotos")}</span>`}</div>
      <div class="ft-b"><div class="ft-t"><b>${esc(t.titel || "Album")}</b>${i ? `<span>${esc(i)}</span>` : ""}${t.omschrijving ? `<span class="ft-o">${esc(t.omschrijving)}</span>` : ""}</div>
      ${canWrite ? `<button type="button" class="btn sm iconbtn ft-edit" data-act="ftEdit" data-id="${esc(t.id)}" aria-label="Album wijzigen" title="Wijzigen">${ic("potlood")}</button>` : ""}
      ${n ? `<div class="ft-h">${esc(ftHost(n))}</div>` : ""}</div></div>`;
        })
        .join("")}</div>`
    : `<div class="panel"><div class="empty">${FT.q ? "Geen albums gevonden." : "Nog geen fotoalbums."}${canWrite && !FT.q ? `<div style="margin-top:12px"><button class="btn primary" data-act="ftNieuw">${ic("plus")}Album toevoegen</button></div>` : ""}</div></div>`;
}
VIEWS.fotos = () => ({
  title: "Foto's",
  actions: '<button class="btn primary" data-w data-act="ftNieuw">' + ic("plus") + "Album toevoegen</button>",
  body() {
    return `<div class="bar"><div class="search">${ic("search")}<input id="ftQ" data-ftq placeholder="Zoek album, jaar of fotograaf" value="${esc(FT.q)}"></div></div><div id="ftList">${ftKaarten()}</div>`;
  },
});
function ftForm(e, t) {
  ((e = e || { jaar: JAAR }),
    modal(
      t ? "Album wijzigen" : "Fotoalbum toevoegen",
      `<form id="fFt" class="form">
   ${fld("ftT", "Titel", inp("ftT", e.titel, 'maxlength="120" placeholder="bv. Banket 2025"'), "full")}
   ${fld("ftL", "Link naar het album", inp("ftL", e.link, 'type="url" maxlength="400" placeholder="https://…"'), "full")}
   ${fld("ftJ", "Jaar", inp("ftJ", e.jaar, 'inputmode="numeric" maxlength="4"'))}${fld("ftD", "Datum (optioneel)", `<input id="ftD" type="date" value="${esc(e.datum || "")}">`)}
   ${fld("ftF", "Fotograaf", inp("ftF", e.fotograaf, 'maxlength="120"'), "full")}
   ${fld("ftC", "Coverfoto (link naar een afbeelding, optioneel)", inp("ftC", e.cover, 'type="url" maxlength="600" placeholder="Rechtermuisklik op een foto › Afbeeldingsadres kopiëren"'), "full")}
   ${fld("ftO", "Omschrijving", `<textarea id="ftO" maxlength="400">${esc(e.omschrijving || "")}</textarea>`, "full")}<div class="err full" id="ftErr"></div></form>`,
      `${t ? '<button class="btn danger" id="ftDel" style="margin-right:auto">Verwijderen</button>' : ""}<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="ftOk">Bewaren</button>`,
    ),
    ($("#ftOk").onclick = async () => {
      const a = {
        titel: $("#ftT").value.trim(),
        link: $("#ftL").value.trim(),
        jaar: parseInt($("#ftJ").value, 10) || null,
        datum: $("#ftD").value,
        fotograaf: $("#ftF").value.trim(),
        cover: $("#ftC").value.trim(),
        omschrijving: $("#ftO").value.trim(),
      };
      if (!a.titel) {
        $("#ftErr").textContent = "Geef het album een titel.";
        return;
      }
      if (!ftLink(a.link)) {
        $("#ftErr").textContent = "Vul de link naar het album in (begint met https://).";
        return;
      }
      (a.datum && !a.jaar && (a.jaar = Number(a.datum.slice(0, 4))),
        closeModal(),
        await write("fotoalbums", t || agId("album"), { ...(t ? stripId(S.fotoalbums.get(t) || {}) : {}), ...a }),
        toast("Album bewaard."));
    }));
  const n = $("#ftDel");
  n &&
    (n.onclick = () =>
      confirmBox(
        `Album <b>${esc(e.titel || "")}</b> verwijderen? De foto's zelf blijven gewoon in de externe galerij staan.`,
        "Verwijderen",
        async () => {
          (await write("fotoalbums", t, null, { del: !0 }), toast("Album verwijderd."));
        },
      ));
}
(document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-act]");
  if (t) {
    if (t.dataset.act === "ftNieuw") ftForm(null, null);
    else if (t.dataset.act === "ftEdit") {
      const n = S.fotoalbums.get(t.dataset.id);
      n && ftForm(n, n.id);
    }
  }
}),
  document.addEventListener("input", (e) => {
    if (e.target.dataset && e.target.dataset.ftq !== void 0) {
      FT.q = e.target.value;
      const t = $("#ftList");
      t && (t.innerHTML = ftKaarten());
    }
  }));
const mlGsm = () => (UI.mlDev ? UI.mlDev === "gsm" : innerWidth < 760);
{
  const e = NAV.find((t) => t.id === "communicatie");
  if (e) {
    const t = e.items.findIndex((n) => n[0] === "mails");
    if (t >= 0) {
      const [n] = e.items.splice(t, 1),
        a = e.items.findIndex((i) => i[0] === "agenda");
      e.items.splice(a + 1, 0, n);
    }
  }
}
const ML_CATS = ["Lidgeld", "Activiteiten", "Kalenders", "Banket", "Kinderfeest", "Sponsors", "Algemeen"],
  ML_LOGO = "https://impro.usercontent.one/appid/oneComWsb/domain/vbha.be/media/vbha.be/onewebmedia/logo%20VBHA%201.png",
  ML_FONT = "font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;",
  ML_VELDEN = [
    [
      "Persoon",
      [
        ["voornaam", "Voornaam"],
        ["naam", "Volledige naam"],
        ["bedrag", "Bedrag"],
        ["mededeling", "Mededeling"],
        ["bedrijf", "Bedrijf (sponsors)"],
      ],
    ],
    [
      "Vereniging",
      [
        ["jaar", "Jaar"],
        ["volgend_jaar", "Volgend jaar"],
        ["rekeningnummer", "Rekeningnummer"],
      ],
    ],
    [
      "Banket",
      [
        ["banket_datum", "Datum"],
        ["banket_uur", "Uur"],
        ["banket_locatie", "Locatie"],
        ["banket_prijs", "Prijs per persoon"],
        ["banket_tot", "Inschrijven tot"],
      ],
    ],
    [
      "Kinderfeest",
      [
        ["kinderfeest_datum", "Datum"],
        ["kinderfeest_uur", "Uur"],
        ["kinderfeest_locatie", "Locatie"],
        ["kinderfeest_tot", "Inschrijven tot"],
      ],
    ],
    [
      "Links",
      [
        ["link_banket", "Inschrijven banket (persoonlijk)"],
        ["link_kinderfeest", "Inschrijven kinderfeest (persoonlijk)"],
        ["link_familiedag", "Inschrijven familiedag (persoonlijk)"],
        ["link_lidgeld", "Lidgeld betalen (persoonlijk)"],
        ["link_status", "Mijn status en punten (persoonlijk)"],
        ["link_agenda", "Activiteiten in je gsm-agenda (persoonlijk)"],
        ["link_reglement", "Reglement puntensysteem"],
        ["link_inschrijven", "Lid worden"],
        ["link_kaart", "Kaart kalenderronde"],
      ],
    ],
  ],
  ML_LINKS = [
    ["{link_lidgeld}", "Lidgeld betalen (Bancontact of QR)"],
    ["{link_status}", "Mijn status en punten"],
    ["{link_agenda}", "Activiteiten in je gsm-agenda"],
    ["{link_reglement}", "Reglement puntensysteem"],
    ["{link_banket}", "Inschrijfpagina banket"],
    ["{link_kinderfeest}", "Inschrijfpagina kinderfeest"],
    ["{link_familiedag}", "Inschrijfpagina familiedag"],
    ["{link_inschrijven}", "Lid worden"],
    ["{link_kaart}", "Kaart kalenderronde"],
  ],
  ML_NIEUW = "<p>Dag {voornaam}!</p><p><br></p><p>Met vriendelijke groeten,<br><strong>Het bestuur</strong></p>",
  mlId = () => "m-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6),
  mlLang = (e) => {
    const [t, n, a] = String(e || "")
      .split("-")
      .map(Number);
    if (!t) return "";
    const i = new Date(t, n - 1, a, 12).toLocaleDateString("nl-BE", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    return i.charAt(0).toUpperCase() + i.slice(1);
  },
  mlKort = (e) => {
    const [t, n, a] = String(e || "")
      .split("-")
      .map(Number);
    return t ? a + " " + INS_MAAND[n - 1] + " " + t : "";
  };
let ML_RANGE = null,
  ML_LAST = "";
function groepen() {
  const e = ctx(),
    t = e.leden.map((d) => e.rows.get(d.id)),
    n = (d) => ({
      lidId: d.lid.id,
      email: d.lid.email,
      voornaam: d.lid.voornaam,
      naam: naamVol(d.lid),
      bedrag: d.bedrag,
      mededeling: `${d.lid.naam} ${d.lid.voornaam} lidgeld ${JAAR}`,
      label: naamVol(d.lid),
    }),
    a = mlGeblok(),
    i = [],
    s = (d, c, b, g) => {
      const u = new Set(),
        p = [];
      i.push({
        sect: d,
        id: c,
        label: b,
        geblokt: p,
        list: g.filter((m) => {
          const f = String(m.email || "")
            .trim()
            .toLowerCase();
          return f ? (u.has(f) ? !1 : (u.add(f), a[f] ? (p.push(m), !1) : !0)) : !0;
        }),
      });
    };
  (s("Leden", "alle", "Alle leden", t.map(n)),
    s("Leden", "lidgeld", "Uitnodiging lidgeld (zonder ere-voorzitters)", t.filter((d) => !isEreVoorzitter(d.lid)).map(n)),
    s("Leden", "herinnering", "Lidgeld nog niet betaald", t.filter((d) => !d.lg.ok && !isEreVoorzitter(d.lid)).map(n)),
    s("Leden", "betaald", "Actieve leden (lidgeld in orde)", t.filter((d) => d.lg.ok).map(n)),
    s("Leden", "betaald-niet-ere", "Actieve leden zonder erewacht", t.filter((d) => d.lg.ok && d.lid.categorie !== "Erewacht").map(n)),
    s("Leden", "erewacht", "Erewacht", t.filter((d) => d.lid.categorie === "Erewacht").map(n)));
  for (const d of cfg().ledenCategorieen.filter((c) => c !== "Erewacht" && t.some((b) => b.lid.categorie === c)))
    s("Leden", "cat:" + d, "Categorie: " + d, t.filter((c) => c.lid.categorie === d).map(n));
  const l = bkRows().map((d) => {
      const c = (d.r.lidId && S.leden.get(d.r.lidId)) || d.lid;
      return { ...d, l: c };
    }),
    r = (d, c) => ({
      email: (d.l && d.l.email) || d.r.email || "",
      voornaam: d.l
        ? d.l.voornaam
        : String(d.r.naam || "")
            .split(" ")
            .slice(1)
            .join(" "),
      naam: d.r.naam || "",
      bedrag: c ? r2(Math.max(0, d.due - (d.p.bedrag || 0))) : d.due,
      mededeling: `${d.r.naam} Banket ${JAAR}`,
      label: d.r.naam || (d.l ? naamVol(d.l) : ""),
    });
  (s(
    "Banket",
    "bk-alle",
    "Ingeschreven voor het banket",
    l.map((d) => r(d, !1)),
  ),
    s(
      "Banket",
      "bk-open",
      "Ingeschreven, betaling nog niet ontvangen",
      l.filter((d) => !d.p.ok).map((d) => r(d, !0)),
    ));
  const o = new Set(l.map((d) => d.l && d.l.id).filter(Boolean));
  return (
    s("Banket", "bk-niet", "Actieve leden die nog niet ingeschreven zijn", t.filter((d) => d.lg.ok && !o.has(d.lid.id)).map(n)),
    typeof kfLijst == "function" &&
      s(
        "Kinderfeest",
        "kf",
        "Ingeschreven voor het kinderfeest",
        kfLijst().map((d) => {
          const c = d.lidId && S.leden.get(d.lidId);
          return {
            email: d.email || (c && c.email) || "",
            voornaam: c ? c.voornaam : "",
            naam: c ? naamVol(c) : d.lid || "",
            bedrag: "",
            mededeling: "",
            label: c ? naamVol(c) : d.lid || d.email || "",
          };
        }),
      ),
    s(
      "Andere",
      "sponsors",
      "Alle sponsors",
      [...S.sponsors.values()].map((d) => ({
        email: d.email,
        voornaam: d.voornaam || "",
        naam: d.naam || "",
        bedrijf: spNaam(d),
        bedrag: num(d.bedrag),
        mededeling: "",
        label: spNaam(d) || d.naam || "",
      })),
    ),
    s(
      "Andere",
      "los",
      "Losse e-mailadressen",
      mlLos().map((d) => {
        const c = [...S.leden.values()].find(
            (g) =>
              String(g.email || "")
                .trim()
                .toLowerCase() === d,
          ),
          b = c && e.rows.get(c.id);
        if (b) return { ...n(b), email: d, label: naamVol(c) + " (" + d + ")" };
        if (c) {
          const g = e.c,
            u = c.categorie === "Erewacht" ? g.lidgeld.erewacht : g.lidgeld.gewoon;
          return {
            lidId: c.id,
            email: d,
            voornaam: c.voornaam || "",
            naam: naamVol(c),
            bedrag: u,
            mededeling: `${c.naam} ${c.voornaam} lidgeld ${JAAR}`,
            label: naamVol(c) + " (" + d + ")",
          };
        }
        return { email: d, voornaam: "", naam: "", bedrag: "", mededeling: "", label: d };
      }),
    ),
    i
  );
}
const mlGeblok = () => (S.config.get("mail") || {}).geblokkeerd || {};
async function mlGeblokZet(e, t, n) {
  const a = { ...mlGeblok() };
  for (const i of e) {
    const s = String(i).trim().toLowerCase();
    s && (n ? delete a[s] : (a[s] = { reden: t || "", datum: todayISO() }));
  }
  await write("config", "mail", { ...stripId(S.config.get("mail") || {}), geblokkeerd: a });
}
function mlLos() {
  return [
    ...new Set(
      String(UI.mailLos || "")
        .split(/[\s,;]+/)
        .map((e) => e.trim().toLowerCase())
        .filter((e) => /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(e)),
    ),
  ];
}
function mlGroep() {
  const e = groepen();
  return e.find((t) => t.id === UI.mailGroep) || e[0];
}
function mailRecips() {
  const t = mailState().uit || new Set();
  return mlGroep().list.filter((n) => n.email && !t.has(String(n.email).toLowerCase()));
}
function mlMap(e) {
  const t = cfg(),
    n = bkCfg();
  let a = {};
  try {
    a = kfCfg();
  } catch {}
  const i = insTot(n, JAAR + "-12-01"),
    s = insTot(a, JAAR + "-12-07"),
    l = /^beheer\.vbha\.be$/.test(location.hostname) ? "https://vbha.be" : location.origin;
  return {
    voornaam: e.voornaam || "",
    naam: e.naam || "",
    bedrag: e.bedrag === "" || e.bedrag == null ? "" : fmtBedrag(e.bedrag),
    jaar: String(JAAR),
    volgend_jaar: String(JAAR + 1),
    mededeling: e.mededeling || "",
    bedrijf: e.bedrijf || "",
    rekeningnummer: t.rekeningnummer || "BE43 9730 6810 0401",
    vereniging: t.vereniging || "Vriendenkring Brandweer Hoofdpost Aalst",
    banket_datum: mlLang(n.datum),
    banket_uur: n.uur || "",
    banket_locatie: n.locatie || "",
    banket_prijs: fmtBedrag(num(n.prijs)) + " euro",
    banket_tot: mlKort(i),
    kinderfeest_datum: mlLang(a.datum),
    kinderfeest_uur: a.tijd || "",
    kinderfeest_locatie: a.locatie || "",
    kinderfeest_tot: mlKort(s),
    link_lidgeld:
      e.lidId && Number(e.bedrag) > 0
        ? `${l}/lidgeld?l=${encodeURIComponent(e.lidId)}&j=${JAAR}&b=${Number(e.bedrag)}&t=@@SIG@@`
        : l + "/inschrijven",
    link_agenda: e.lidId ? `${l}/agenda?l=${encodeURIComponent(e.lidId)}&t=@@SIG@@` : l + "/",
    link_status: e.lidId ? `${l}/status?l=${encodeURIComponent(e.lidId)}&j=${JAAR}&t=@@SIG@@` : l + "/reglement",
    link_reglement: e.lidId ? `${l}/reglement?l=${encodeURIComponent(e.lidId)}&j=${JAAR}&t=@@SIG@@` : l + "/reglement",
    link_banket: e.lidId ? `${l}/banket?v=${encodeURIComponent(e.lidId)}&j=${JAAR}&t=@@SIG@@` : l + "/banket",
    link_kinderfeest: e.lidId ? `${l}/kinderfeest?v=${encodeURIComponent(e.lidId)}&j=${JAAR}&t=@@SIG@@` : l + "/kinderfeest",
    link_familiedag: e.lidId ? `${l}/familiedag?v=${encodeURIComponent(e.lidId)}&j=${JAAR}&t=@@SIG@@` : l + "/familiedag",
    link_inschrijven: l + "/inschrijven",
    link_kaart: e.lidId ? `${l}/kaart?k=${encodeURIComponent(e.lidId)}&j=${JAAR}&t=@@SIG@@` : l + "/kaart",
  };
}
const fmtBedrag = (e) => {
    const t = Number(e);
    return isFinite(t) ? (Number.isInteger(t) ? String(t) : t.toFixed(2).replace(".", ",")) : String(e ?? "");
  },
  mlLegacy = (e) =>
    String(e)
      .split("Beste xnaamx,")
      .join("Dag {voornaam}!")
      .split(/xnaamx xvoornaamx lidgeld \d{4}/)
      .join("{mededeling}")
      .split("xx euro")
      .join("{bedrag} euro")
      .split("xnaamx")
      .join("{voornaam}");
function vul(e, t, n) {
  let a = String(e || "");
  const i = mlMap(t);
  a = mlLegacy(a);
  {
    const s = t && t.lidId && S.leden.get(t.lidId);
    s &&
      s.categorie === "Erewacht" &&
      (a = n
        ? a.replace(/<p\b[^>]*>(?:(?!<\/p>)[\s\S])*\{link_status\}[\s\S]*?<\/p>/g, "")
        : a.split(/\n/).filter((l) => !l.includes("{link_status}")).join(`
`));
  }
  return (
    n &&
      (a = a.replace(/<p>\s*\{agenda\}\s*<\/p>/g, "{agenda}").replace(/\{agenda\}/g, () =>
        mlAgendaHtml() + (a.includes("{link_agenda}") || !mlAgendaItems().length ? "" : ML_AGENDA_LINK),
      )),
    (a = a.replace(/\{(\w+)\}/g, (s, l) => (l in i ? (n ? esc(i[l]) : i[l]) : s))),
    a.replace(/Dag\s+!/g, "Hallo!")
  );
}
/* onder de activiteiten in elke mail: link naar de gsm-agenda (tenzij het sjabloon die zelf al bevat) */
const ML_AGENDA_LINK = '<p><a href="{link_agenda}">Zet al onze activiteiten in de agenda van je gsm</a>: nieuwe of gewijzigde activiteiten komen er dan vanzelf bij.</p>';
function mlAgendaItems() {
  const e = todayISO();
  return agItems().filter((t) => t.datum >= e && t.inMail);
}
function mlAgendaHtml() {
  const e = mlAgendaItems();
  if (!e.length) return "<p><em>Er staan momenteel geen activiteiten gepland.</em></p>";
  const t = "font-family:'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;",
    n = ["jan", "feb", "mrt", "apr", "mei", "jun", "jul", "aug", "sep", "okt", "nov", "dec"];
  return `<div style="margin:6px 0 18px">${e
    .map((i) => {
      const [s, l, r] = String(i.datum).split("-").map(Number),
        o = new Date(s, l - 1, r, 12).toLocaleDateString("nl-BE", { weekday: "long", day: "numeric", month: "long" }),
        d = [o.charAt(0).toUpperCase() + o.slice(1), i.uur].filter(Boolean).join(" · ");
      let c = i.info
        ? `<div style="${t}font-size:14px;line-height:1.5;color:#3D4046;margin-top:8px">${esc(i.info).replace(/\n/g, "<br>")}</div>`
        : "";
      if (i.id === "bk" || i.id === "kf") {
        const b = i.id === "bk" ? bkCfg() : kfCfg(),
          g = insStatus(b, JAAR + (i.id === "bk" ? "-12-01" : "-12-07"));
        g.open &&
          (c += `<div style="${t}font-size:13.5px;color:#6F7278;margin-top:8px">Inschrijven kan tot en met ${esc(mlKort(g.tot))}.</div><div style="margin-top:10px"><a href="https://vbha.be/${i.id === "bk" ? "banket" : "kinderfeest"}" style="${t}display:inline-block;background:#C0161F;color:#FFFFFF;font-size:14px;font-weight:600;text-decoration:none;padding:9px 16px;border-radius:8px">Inschrijven ${i.id === "bk" ? "banket" : "kinderfeest"}</a></div>`);
      }
      return `<table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="margin:0 0 12px;border:1px solid #E6E4E1;border-radius:12px;border-collapse:separate;background:#FFFFFF">${i.foto && typeof mfUrl == "function" ? `<tr><td colspan="2" style="padding:0;line-height:0;font-size:0"><img src="${esc(mfUrl(i.foto))}" width="598" alt="${esc(i.titel)}" style="display:block;width:100%;max-width:598px;height:auto;border:0;border-radius:12px 12px 0 0"></td></tr>` : ""}<tr>
<td width="62" valign="top" style="padding:14px 0 14px 14px"><table role="presentation" width="56" border="0" cellspacing="0" cellpadding="0" style="background:#F3F2F0;border-radius:10px;border-collapse:separate"><tr><td align="center" style="${t}padding:9px 0 7px;line-height:1"><div style="font-size:22px;font-weight:700;color:#18191C">${r}</div><div style="font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#C0161F;margin-top:4px">${n[l - 1]}</div></td></tr></table></td>
<td valign="top" style="${t}padding:14px 16px 14px 14px;color:#18191C"><div style="font-size:16px;font-weight:700;line-height:1.3">${esc(i.titel)}</div><div style="font-size:14px;line-height:1.45;color:#6F7278;margin-top:3px">${esc(d)}</div>${i.locatie ? `<div style="font-size:14px;line-height:1.45;color:#6F7278">${esc(i.locatie)}</div>` : ""}${c}</td></tr></table>`;
    })
    .join("")}</div>`;
}
const ML_INK = "#18191C",
  ML_MUTED = "#6F7278",
  ML_ROOD = "#C0161F",
  ML_ZACHT = "#F3F3F2",
  ML_LIJN = "#E6E4E1",
  ML_PAGINA = "#FAF9F7",
  ML_LOGO_W = () => (/^test\./.test(location.hostname) ? location.origin : "https://vbha.be") + "/mail/logo-mail.png";
function mlKnop(e, t) {
  return `<table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="margin:6px 0 20px 0"><tr><td align="center" bgcolor="${ML_ROOD}" style="border-radius:10px"><!--[if mso]><v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" href="${esc(t)}" style="height:46px;v-text-anchor:middle;width:540px" arcsize="22%" stroke="f" fillcolor="${ML_ROOD}"><w:anchorlock/><center style="color:#ffffff;font-family:Arial,sans-serif;font-size:16px;font-weight:bold">${esc(e)}</center></v:roundrect><![endif]--><!--[if !mso]><!--><a href="${esc(t)}" target="_blank" style="${ML_FONT}display:block;padding:13px 16px;font-size:16px;font-weight:bold;line-height:20px;color:#ffffff;text-align:center;text-decoration:none;border-radius:10px;background:${ML_ROOD}">${esc(e)}</a><!--<![endif]--></td></tr></table>`;
}
function mlStijl(e) {
  const t = new DOMParser().parseFromString("<div id=r>" + e + "</div>", "text/html"),
    n = t.getElementById("r");
  (n.querySelectorAll("script,style,iframe,object,embed,link,meta,form,input,button").forEach((s) => s.remove()),
    n.querySelectorAll("*").forEach((s) => {
      for (const l of [...s.attributes]) /^on/i.test(l.name) && s.removeAttribute(l.name);
    }));
  const a = (s, l) => n.querySelectorAll(s).forEach((r) => r.setAttribute("style", l + (r.getAttribute("style") || "")));
  a("a", `color:${ML_ROOD};text-decoration:underline;`);
  const i = [];
  return (
    n.querySelectorAll('[data-blok="knop"]').forEach((s) => {
      const l = s.querySelector("a"),
        r = l ? l.getAttribute("href") : "#",
        o = (l || s).textContent.trim(),
        d = t.createElement("div");
      (d.setAttribute("data-knop", String(i.length)), i.push(mlKnop(o, r)), s.replaceWith(d));
    }),
    n.querySelectorAll('[data-blok="kader"]').forEach((s) => {
      const l = [...s.children].filter((c) => c.tagName !== "H2");
      if (
        !l.length ||
        !l.every(
          (c) =>
            c.tagName === "P" &&
            /^\s*(•|&bull;)?\s*$/.test(c.firstChild && c.firstChild.nodeType === 3 ? c.firstChild.textContent : "") &&
            c.querySelector("strong,b") &&
            /:\s*$/.test(c.querySelector("strong,b").textContent),
        )
      )
        return;
      const r = s.querySelector("h2"),
        o = l
          .map((c) => {
            const b = c.querySelector("strong,b"),
              g = b.textContent.replace(/:\s*$/, "").trim();
            b.remove();
            const u = c.innerHTML.replace(/^\s*(•|&bull;)\s*/, "").trim();
            return `<tr><td class="vb-l" style="padding:8px 14px 8px 0;border-top:1px solid ${ML_LIJN};color:${ML_MUTED};vertical-align:top;white-space:nowrap;${ML_FONT}font-size:14.5px;line-height:1.45">${esc(g)}</td><td style="padding:8px 0;border-top:1px solid ${ML_LIJN};vertical-align:top;text-align:right;${ML_FONT}font-size:14.5px;line-height:1.45;color:${ML_INK}"><b>${u}</b></td></tr>`;
          })
          .join(""),
        d = t.createElement("div");
      ((d.innerHTML = `<table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="margin:6px 0 20px;border-collapse:separate"><tr><td class="vb-k" bgcolor="${ML_ZACHT}" style="padding:14px 16px 10px;border:1px solid ${ML_LIJN};border-radius:12px;${ML_FONT}font-size:15px;color:${ML_INK};line-height:1.55">${r ? `<h2 style="${ML_FONT}color:${ML_INK};font-size:17px;line-height:1.25;font-weight:bold;margin:0 0 8px;padding:1px 0 1px 10px;border-left:3px solid ${ML_ROOD}">${r.innerHTML}</h2>` : ""}<table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="border-collapse:collapse">${o}</table></td></tr></table>`),
        s.replaceWith(d.firstChild));
    }),
    n.querySelectorAll('[data-blok="kader"]').forEach((s) => {
      (s
        .querySelectorAll("h2")
        .forEach((o) =>
          o.setAttribute(
            "style",
            `${ML_FONT}color:${ML_INK};font-size:17px;line-height:1.25;font-weight:bold;margin:0 0 8px 0;padding:1px 0 1px 10px;border-left:3px solid ${ML_ROOD};`,
          ),
        ),
        s.querySelectorAll("p").forEach((o) => {
          o.closest("table") || o.setAttribute("style", "margin:0 0 6px 0;");
        }));
      const l = t.createElement("div");
      l.innerHTML = `<table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="margin:22px 0 20px 0;border-collapse:separate"><tr><td class="vb-s" style="padding:0;${ML_FONT}font-size:15px;color:${ML_INK};line-height:1.55"></td></tr></table>`;
      const r = l.querySelector("td");
      for (; s.firstChild; ) r.appendChild(s.firstChild);
      s.replaceWith(l.firstChild);
    }),
    a(
      "h3",
      `${ML_FONT}color:${ML_INK};font-size:17px;line-height:1.3;font-weight:bold;margin:26px 0 10px 0;padding:1px 0 1px 10px;border-left:3px solid ${ML_ROOD};`,
    ),
    a("h2:not([style])", `${ML_FONT}color:${ML_INK};font-size:20px;line-height:1.3;font-weight:bold;margin:24px 0 12px 0;`),
    n.querySelectorAll("p:not([style])").forEach((s) => s.setAttribute("style", "margin:0 0 16px 0;")),
    a("ul,ol", "margin:0 0 16px 0;padding-left:22px;"),
    a("li", "margin:0 0 6px 0;"),
    n.innerHTML.replace(/<div data-knop="(\d+)"><\/div>/g, (s, l) => i[Number(l)])
  );
}
function mlKader(e) {
  const t = cfg(),
    n = esc(t.vereniging || "Vriendenkring Brandweer Hoofdpost Aalst");
  return `<!DOCTYPE html><html lang="nl" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="x-apple-disable-message-reformatting"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${n}</title>
<!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript><style>td,p,a,h1,h2,h3,li,span{font-family:'Segoe UI',Arial,sans-serif!important}</style><![endif]-->
<style>@media only screen and (max-width:520px){.vb-in{padding:24px 18px 20px!important}.vb-hl{padding:0 18px!important}.vb-k{padding:12px 14px!important}}</style></head><body style="margin:0;padding:0;background:${ML_PAGINA};-webkit-text-size-adjust:100%">
<table role="presentation" border="0" width="100%" cellspacing="0" cellpadding="0" bgcolor="${ML_PAGINA}" style="margin:0;padding:0"><tr><td align="center" valign="top" style="padding:0">
<table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" bgcolor="${ML_INK}"><tr><td align="center" style="padding:14px 0">
<!--[if mso]><table role="presentation" width="600" border="0" cellspacing="0" cellpadding="0" align="center"><tr><td><![endif]-->
<table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="width:100%;max-width:600px"><tr><td class="vb-hl" style="padding:0 24px"><a href="https://vbha.be" target="_blank" style="text-decoration:none"><img src="${ML_LOGO_W()}" alt="VBHA" width="106" height="32" style="display:block;color:#ffffff;font-weight:bold;font-size:20px;width:106px;height:32px;border:0;outline:none;text-decoration:none"></a></td></tr></table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr></table>
<!--[if mso]><table role="presentation" width="600" border="0" cellspacing="0" cellpadding="0" align="center"><tr><td><![endif]-->
<table role="presentation" border="0" width="100%" cellspacing="0" cellpadding="0" style="width:100%;max-width:600px">
<tr><td class="vb-in" style="${ML_FONT}font-size:15px;color:${ML_INK};line-height:1.6;padding:30px 24px 24px">${/<h1[\s>]/i.test(e) ? "" : `<img src="${ML_LOGO_W().replace(/\/mail\/[^/]*$/, "/mail/embleem.png")}" alt="" width="40" height="45" align="right" style="float:right;width:40px;height:45px;border:0;margin:0 0 10px 14px">`}${e}</td></tr>
<tr><td style="padding:16px 24px 6px;border-top:1px solid ${ML_LIJN};${ML_FONT}font-size:12px;color:${ML_MUTED};line-height:1.6">${n} &middot; <a href="https://vbha.be" style="color:${ML_ROOD};text-decoration:none">vbha.be</a></td></tr>
<tr><td style="padding:6px 20px 28px"><!--vb-social--><table role="presentation" border="0" cellspacing="0" cellpadding="0" align="left" style="margin:0"><tr>${[
    ["fb", "https://www.facebook.com/vbha.aalst", "Facebook"],
    ["ig", "https://www.instagram.com/vbha.aalst", "Instagram"],
    ["mail", "mailto:info@vbha.be", "Mail"],
  ]
    .map(
      ([a, i, s]) =>
        `<td style="padding:0 4px"><a href="${i}" target="_blank" style="text-decoration:none"><img src="https://vbha.be/mail/${a}.png" width="26" height="26" alt="${s}" style="display:block;width:26px;height:26px;border:0"></a></td>`,
    )
    .join("")}</tr></table></td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr></table></body></html>`;
}
function mlModern(e) {
  const t = (a) =>
      `<h2 style="${ML_FONT}color:${ML_INK};font-size:17px;line-height:1.25;font-weight:bold;margin:0 0 8px;padding:1px 0 1px 10px;border-left:3px solid ${ML_ROOD}">${a}</h2>`,
    n = (a) =>
      /^#(1a7f45|168447)$/i.test(a)
        ? `<td class="vb-k" bgcolor="${ML_ZACHT}" style="padding:14px 16px 10px;border:1px solid ${ML_LIJN};border-radius:12px;${ML_FONT}font-size:15px;color:${ML_INK};line-height:1.55">`
        : /^#(b30000|c0161f)$/i.test(a)
          ? `<td class="vb-k" bgcolor="${ML_ZACHT}" style="padding:14px 16px 10px;border:1px solid ${ML_LIJN};border-radius:12px;${ML_FONT}font-size:15px;color:${ML_INK};line-height:1.55">`
          : `<td class="vb-s" style="padding:0;${ML_FONT}font-size:15px;color:${ML_INK};line-height:1.55">`;
  return String(e)
    .replace(
      /<td\b[^>]*?border-left:5px solid (#[0-9a-fA-F]{6})[^>]*>\s*<h2\b[^>]*>([\s\S]*?)<\/h2>/g,
      (a, i, s) =>
        n(i) +
        (/^#(1a7f45|168447)$/i.test(i)
          ? `<h2 style="${ML_FONT}color:${ML_INK};font-size:17px;line-height:1.25;font-weight:bold;margin:0 0 8px;padding:1px 0 1px 10px;border-left:3px solid #168447">${String(s).replace(/^\s*(&#10003;|✓)\s*/, "")}</h2>`
          : t(s)),
    )
    .replace(
      /<td\b[^>]*?border-left:5px solid #[0-9a-fA-F]{6}[^>]*>/g,
      `<td class="vb-k" bgcolor="${ML_ZACHT}" style="padding:14px 16px;border:1px solid ${ML_LIJN};border-radius:12px;${ML_FONT}font-size:15px;color:${ML_INK};line-height:1.55">`,
    )
    .replace(
      /<td class="vb-l" style="padding:4px 16px 4px 0;/g,
      `<td class="vb-l" style="padding:8px 14px 8px 0;border-top:1px solid ${ML_LIJN};white-space:nowrap;`,
    )
    .replace(
      /<a href="([^"]*)" target="_blank" style="[^"]*border:1\.5px solid #b30000[^"]*">([\s\S]*?)(?: &rarr;)?<\/a>/gi,
      (a, i, s) =>
        `<a href="${i}" target="_blank" style="${ML_FONT}display:inline-block;padding:12px 20px;font-size:16px;font-weight:bold;line-height:20px;color:#ffffff;text-decoration:none;border-radius:10px;background:${ML_ROOD}">${s}</a>`,
    )
    .replace(/#b30000/gi, ML_ROOD);
}
function mlKopHtml(e, t) {
  if (!e && !t) return "";
  const n = ML_LOGO_W().replace(/\/mail\/[^/]*$/, "/mail/embleem.png");
  return `<table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="margin:0 0 20px;border-bottom:1px solid ${ML_LIJN}"><tr><td valign="top" style="padding:0 0 16px">${e ? `<table role="presentation" border="0" cellspacing="0" cellpadding="0" style="margin:0 0 6px"><tr><td style="${ML_FONT}font-size:11.5px;line-height:18px;font-weight:bold;letter-spacing:.7px;text-transform:uppercase;color:${ML_ROOD}">${esc(e)}</td></tr></table>` : ""}${t ? `<h1 class="vb-h1" style="${ML_FONT}margin:0;padding:0;font-size:26px;line-height:1.15;font-weight:800;letter-spacing:-.57px;color:${ML_INK}">${esc(t)}</h1>` : ""}</td><td valign="top" align="right" width="56" style="padding:0 0 12px 12px;width:56px"><img src="${n}" alt="" width="44" height="49" style="display:block;width:44px;height:49px;border:0"></td></tr></table>`;
}
function mlKop(e, t) {
  const n = (i) =>
      String(i || "")
        .replace(/<[^>]+>/g, "")
        .replace(/\{[\w:\/]+\}/g, "")
        .replace(/&amp;/g, "&")
        .replace(/\s+/g, " ")
        .trim(),
    a = n(vul(e.titel || "", t));
  return mlKopHtml(n(vul(e.boven || "", t)), a.charAt(0).toUpperCase() + a.slice(1));
}
function mailHtml(e, t) {
  return t.opmaak === "huisstijl"
    ? mlKader((typeof mfBoven == "function" ? mfBoven(t) : "") + mlKop(t, e) + mlStijl(mlModern(vul(t.body, e, !0))))
    : t.isHtml
      ? vul(t.body, e, !0)
      : mlKader(
          mlKop(t, e) +
            mlStijl(
              String(vul(t.body, e))
                .split(/\n{2,}/)
                .map((n) => "<p>" + esc(n).replace(/\n/g, "<br>") + "</p>")
                .join(""),
            ),
        );
}
function mlVanTpl(e) {
  return e
    ? {
        tplId: e.id,
        naam: e.naam || "",
        categorie: e.categorie || "Algemeen",
        groep: e.groep || "",
        onderwerp: e.onderwerp || "",
        body: e.body || "",
        boven: e.boven || "",
        titel: e.titel || "",
        opmaak: e.opmaak || "",
        isHtml: !!e.isHtml,
        idx: 0,
        dirty: !1,
        bron: !1,
        uit: new Set(),
      }
    : {
        tplId: "",
        naam: "",
        categorie: "Algemeen",
        groep: "",
        onderwerp: "Nieuws van de vriendenkring",
        boven: "Nieuws",
        titel: "",
        body: ML_NIEUW,
        opmaak: "huisstijl",
        isHtml: !0,
        idx: 0,
        dirty: !1,
        bron: !1,
        uit: new Set(),
        nieuw: !0,
      };
}
function mailState() {
  if ((MAIL && !MAIL.uit && (MAIL = null), MAIL && !MAIL.dirty && !MAIL.tplId && !MAIL.nieuw && S.templates.size && (MAIL = null), !MAIL)) {
    const e = S.templates.get(UI.mailTpl) || mlTpls()[0] || null;
    ((MAIL = mlVanTpl(e)), e && e.groep && !UI.mailGroep && (UI.mailGroep = e.groep));
  }
  return MAIL;
}
function mlTpls() {
  const e = (t) => {
    const n = ML_CATS.indexOf(t || "Algemeen");
    return n < 0 ? 99 : n;
  };
  return [...S.templates.values()].sort((t, n) => e(t.categorie) - e(n.categorie) || (t.naam || "").localeCompare(n.naam || "", "nl"));
}
function mlKies(e) {
  const t = S.templates.get(e);
  ((MAIL = mlVanTpl(t || null)),
    (UI.mailTpl = t ? t.id : ""),
    t && t.groep && groepen().some((n) => n.id === t.groep) && (UI.mailGroep = t.groep),
    saveUI(),
    render(!0));
}
function mlWissel(e) {
  MAIL && MAIL.dirty
    ? confirmBox("Je hebt niet-bewaarde wijzigingen in <b>" + esc(MAIL.naam || "dit bericht") + "</b>. Toch verdergaan?", "Verdergaan", e)
    : e();
}
VIEWS.mails = () => ({
  title: "Mail en sms",
  actions: '<button class="btn" data-w data-act="mlNieuw">' + ic("plus") + "Nieuw sjabloon</button>",
  body() {
    const e = mailState(),
      t = groepen(),
      n = t.find((g) => g.id === UI.mailGroep) || t[0];
    n.id !== UI.mailGroep && (UI.mailGroep = n.id);
    const a = mlTpls(),
      i = [...new Set([...ML_CATS, ...a.map((g) => g.categorie || "Algemeen")])],
      s = e.uit,
      l = n.list.filter((g) => g.email),
      r = n.list.filter((g) => !g.email),
      o = l.filter((g) => !s.has(String(g.email).toLowerCase())),
      d = [...new Set(t.map((g) => g.sect))],
      c = e.groep && t.find((g) => g.id === e.groep),
      b = canWrite ? "" : " disabled";
    return `<div class="ml-grid">
  <div class="ml-main">
  <div class="panel ml-ed-p"><div class="panel-h"><h2>Bericht</h2><span class="grow"></span>
    <select class="sel ml-tpl" data-change="mlTpl" aria-label="Sjabloon">${e.tplId ? "" : `<option value="" selected>${esc(e.naam || "Nieuw sjabloon")}</option>`}${i
      .filter((g) => a.some((u) => (u.categorie || "Algemeen") === g))
      .map(
        (g) =>
          `<optgroup label="${esc(g)}">${a
            .filter((u) => (u.categorie || "Algemeen") === g)
            .map((u) => `<option value="${esc(u.id)}"${u.id === e.tplId ? " selected" : ""}>${esc(u.naam || "Zonder naam")}</option>`)
            .join("")}</optgroup>`,
      )
      .join("")}</select></div>
  <div class="panel-b"><div class="form">
    <div class="fld"><label for="mNaam">Naam sjabloon</label><input id="mNaam" data-mlv="naam" value="${esc(e.naam)}" placeholder="bv. Uitnodiging banket"${b}></div>
    <div class="fld"><label for="mCat">Categorie</label><select id="mCat" class="sel" data-mlv="categorie"${b}>${i.map((g) => `<option${g === e.categorie ? " selected" : ""}>${esc(g)}</option>`).join("")}</select></div>
    <div class="fld full"><label for="mOnd">Onderwerp</label><input id="mOnd" data-mlv="onderwerp" value="${esc(e.onderwerp)}"${b}></div>
    ${
      e.sys
        ? ""
        : `<div class="fld"><label for="mBov">Bovenschrift <span class="muted">(rood, bovenaan)</span></label><input id="mBov" data-mlv="boven" value="${esc(e.boven || "")}" placeholder="bv. Banket" maxlength="40"${b}></div>
    <div class="fld"><label for="mTit">Titel</label><input id="mTit" data-mlv="titel" value="${esc(e.titel || "")}" placeholder="bv. Banket {jaar}" maxlength="80"${b}></div>`
    }
    <div class="fld full"><span class="lbl">Inhoud</span>${
      e.opmaak === "huisstijl"
        ? mlEditor(e)
        : `<textarea id="mlRaw" data-mlv="body" spellcheck="${e.isHtml ? "false" : "true"}" class="ml-raw"${b}>${esc(e.body)}</textarea>
      <div class="note" style="margin-top:8px">${e.isHtml ? "Dit is een volledig HTML-bestand." : "Dit is een sjabloon in gewone tekst."} <button class="btn sm" data-act="mlNaarHuisstijl"${b}>Omzetten naar huisstijl</button></div>`
    }</div>
    <div class="full bar ml-acts">${
      canWrite
        ? `<button class="btn primary" data-act="mlSave">${e.tplId ? "Bewaren" : "Sjabloon bewaren"}</button>${e.tplId ? '<button class="btn" data-act="mlKopie">Kopie maken</button>' : ""}
      <label class="btn ghost" for="mlFile" style="cursor:pointer">${ic("upload")}HTML laden</label><input type="file" id="mlFile" accept=".html,.htm,text/html" hidden>
      <span class="grow"></span>${e.tplId ? '<button class="btn ghost danger" data-act="mlDel">Verwijderen</button>' : ""}`
        : ""
    }<span class="ml-dirty" id="mlDirty">${e.dirty ? "Niet bewaard" : ""}</span></div>
  </div></div></div>
  <div class="panel"><div class="panel-h"><h2>Voorbeeld</h2><span class="grow"></span>
    <div class="seg" role="group" aria-label="Weergave"><button class="${mlGsm() ? "" : "on"}" data-act="mlDev" data-v="pc">Computer</button><button class="${mlGsm() ? "on" : ""}" data-act="mlDev" data-v="gsm">Gsm</button></div></div>
    <div class="panel-b stack" style="gap:10px"><div class="ml-head" id="mHead"></div><div class="ml-prev${mlGsm() ? " gsm" : ""}"><iframe id="mlFrame" title="Voorbeeld van de mail" sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox"></iframe></div></div></div>
  </div>
  <div class="ml-side">
  <div class="panel"><div class="panel-h"><h2>Ontvangers</h2><span class="grow"></span><span class="pill ${o.length ? "info" : "neutral"}">${o.length}</span></div><div class="panel-b stack" style="gap:10px">
    <select class="sel" data-change="mlGroep" aria-label="Doelgroep">${d
      .map(
        (g) =>
          `<optgroup label="${esc(g)}">${t
            .filter((u) => u.sect === g)
            .map(
              (u) =>
                `<option value="${esc(u.id)}"${u.id === n.id ? " selected" : ""}>${esc(u.label)} (${u.list.filter((p) => p.email).length})</option>`,
            )
            .join("")}</optgroup>`,
      )
      .join("")}</select>
    ${n.id === "los" ? `<textarea id="mlLos" class="ml-los" placeholder="Plak hier e-mailadressen, gescheiden door een komma of een nieuwe regel">${esc(UI.mailLos || "")}</textarea>` : ""}
    ${c && c.id !== n.id ? `<div class="ml-tip">Dit sjabloon is bedoeld voor <b>${esc(c.label)}</b>. <button class="linkbtn" data-act="mlGroepTpl">Kiezen</button></div>` : ""}
    <div class="muted small">${o.length} ${o.length === 1 ? "ontvanger" : "ontvangers"}${s.size && l.length > o.length ? ` (${l.length - o.length} uitgezonderd)` : ""}${r.length ? ` · ${r.length} zonder e-mailadres` : ""}</div>
    ${
      l.length
        ? `<details class="ml-lijst"><summary>Ontvangers bekijken of uitzonderen</summary><div class="ml-rl">${l
            .map((g) => {
              const u = String(g.email).toLowerCase();
              return `<label><input type="checkbox" data-mluit="${esc(u)}"${s.has(u) ? "" : " checked"}><span class="trunc"><b>${esc(g.label)}</b> ${esc(g.email)}</span></label>`;
            })
            .join("")}</div></details>`
        : ""
    }
    ${mlBlokUI(n)}
  </div></div>
  <div class="panel"><div class="panel-h"><h2>Versturen</h2></div><div class="panel-b stack" style="gap:10px">
    ${
      MAILSMTP === null
        ? (mailSmtpLaad(), '<span class="laad k" role="status" aria-label="Laden"><span class="lader-c"></span></span>')
        : MAILSMTP.ingesteld
          ? `
    <button class="btn primary" data-act="mlSend"${o.length && canWrite ? "" : " disabled"}>${ic("mails")}${o.length} ${o.length === 1 ? "mail" : "mails"} versturen</button>
    <div class="ml-test"><input id="mlTestAan" type="email" value="${esc(UI.mlTestAan || (ME ? ME.email : ""))}" aria-label="Testmail naar"><button class="btn" data-act="mlTest"${o.length && canWrite ? "" : " disabled"}>Testmail</button></div>
<div id="mailProg">${ML_LAST}</div>`
          : '<div class="note">Rechtstreeks versturen is nog niet ingesteld (SMTP-gegevens in Vercel).</div>'
    }
    <details><summary style="cursor:pointer;font-weight:600;font-size:14px">Andere manieren</summary><div class="stack" style="gap:8px;margin-top:10px">
      <button class="btn" data-act="mailZip"${o.length ? "" : " disabled"}>${ic("download")}Concepten downloaden (.zip)</button>
      <button class="btn" data-act="mailCopy"${o.length ? "" : " disabled"}>${ic("copy")}Adressen kopiëren (voor BCC)</button></div></details>
  </div></div>
  ${mlNastuurUI()}
  ${mlHistoriek()}
  </div></div>`;
  },
});
function mlBlokUI(e) {
  const t = mlGeblok(),
    n = Object.keys(t).sort(),
    a = new Set(e.geblokt.map((i) => String(i.email).toLowerCase()));
  return `<details class="ml-lijst"><summary>Geen mails meer sturen (${n.length})${a.size ? ` · ${a.size} in deze groep` : ""}</summary><div class="ml-rl">
    <div class="muted small" style="margin:2px 0 6px">Afgemelde of foute adressen krijgen nooit meer een mail, in geen enkele groep. Zo blijft je afzender betrouwbaar voor spamfilters.</div>
    ${n.map((i) => `<div class="ml-bl"><span class="trunc"><b>${esc(i)}</b> ${esc(t[i].reden || "")}${t[i].datum ? " · " + esc(fmtDate(t[i].datum)) : ""}</span>${canWrite ? `<button class="btn sm ghost" data-act="mlDeblok" data-v="${esc(i)}">Terugzetten</button>` : ""}</div>`).join("") || '<div class="muted small">Nog geen adressen.</div>'}
    ${canWrite ? '<div class="ml-bladd"><input id="mlBlokIn" placeholder="e-mailadres dat zich afmeldde"><button class="btn sm" data-act="mlBlokAdd">Toevoegen</button></div>' : ""}</div></details>`;
}
function mlEditor(e) {
  const t = !canWrite,
    n = (a, i, s, l = "") =>
      `<button type="button" class="ml-tb-b" data-mltb="${a}" title="${esc(s)}" aria-label="${esc(s)}"${l}${t ? " disabled" : ""}>${i}</button>`;
  return `<div class="ml-tb" role="toolbar" aria-label="Opmaak">
    ${n("bold", "<b>B</b>", "Vet")}${n("italic", "<i>I</i>", "Cursief")}${n("h3", "Kop", "Tussentitel")}${n("ul", "&bull; Lijst", "Opsomming")}${n("link", "Link", "Link")}<span class="ml-sep"></span>
    ${n("kader", "Kader", "Kader in huisstijl")}${n("knop", "Knop", "Rode knop met link")}${n("agenda", "Agenda", "Komende activiteiten uit de agenda")}<span class="ml-sep"></span>
    <span class="ml-dd">${n("velden", "Veld &#9662;", "Veld invoegen", ' aria-haspopup="true"')}<div class="ml-ddm" id="mlDdm" hidden>${ML_VELDEN.map(([a, i]) => `<div class="ml-dds">${esc(a)}</div>` + i.map(([s, l]) => `<button type="button" data-mlveld="${s}"><span>${esc(l)}</span><code>{${s}}</code></button>`).join("")).join("")}</div></span>
    <span class="grow"></span>${n("bron", e.bron ? "Opmaak" : "HTML", e.bron ? "Terug naar opmaak" : "HTML-code bekijken")}</div>
  ${e.bron ? `<textarea id="mlRaw" data-mlv="body" class="ml-raw" spellcheck="false"${t ? " disabled" : ""}>${esc(e.body)}</textarea>` : `<div id="mlEd" class="ml-ed" contenteditable="${t ? "false" : "true"}" spellcheck="true">${e.body}</div>`}
  <span class="help">Velden zoals <span class="kbd">{voornaam}</span> worden per ontvanger ingevuld. <span class="kbd">{agenda}</span> wordt de lijst met komende activiteiten die in de agenda aangevinkt staan voor de mail. Logo, rode balken en lettertype komen er bij het versturen vanzelf bij.</span>`;
}
function mlHistoriek() {
  const e = [...(S.mailings || new Map()).values()].sort((i, s) => String(s.datum || "").localeCompare(String(i.datum || "")));
  if (!e.length) return "";
  const t = UI.mlHistN || 5,
    n = (i) => {
      const s = new Date(i);
      return isNaN(s)
        ? ""
        : s.toLocaleDateString("nl-BE", { day: "numeric", month: "short", year: "numeric" }) +
            " " +
            s.toLocaleTimeString("nl-BE", { hour: "2-digit", minute: "2-digit" });
    },
    a = (i) => {
      const s = (i.fout || []).length,
        l = Number(i.aantal) || 0,
        r = Number(i.ok) || 0;
      return i.bezig
        ? `<span class="pill info" title="Wordt gespreid verstuurd">bezig · ${l}</span>`
        : s
          ? `<span class="pill warn" title="${esc(s + " niet gelukt: " + (i.fout || []).slice(0, 20).join(", "))}">${r} / ${l}</span>`
          : `<span class="pill ok" title="Alles verstuurd">✓ ${r || l}</span>`;
    };
  return `<div class="panel ml-hist"><div class="panel-h"><h2>Verzonden</h2></div><div class="ml-hl">${e
    .slice(0, t)
    .map(
      (i) => `<div class="ml-h"><div class="ml-hm"><b class="trunc">${esc(i.onderwerp || "")}</b>
    <span class="muted small trunc">${esc(n(i.datum))} · ${esc(i.groep || "")}</span></div>${a(i)}</div>`,
    )
    .join("")}</div>
    ${e.length > t ? '<div style="padding:10px 16px;border-top:1px solid var(--line)"><button class="btn sm" data-act="mlHistMeer">Meer tonen</button></div>' : ""}</div>`;
}
VIEWS.mails.after = () => {
  mailPreview();
  const e = $("#mlEd");
  e && !e.dataset.init && (e.dataset.init = 1);
};
let ML_T = null;
function mailPreview() {
  const e = mailState(),
    t = mailRecips(),
    n = $("#mlFrame"),
    a = $("#mHead");
  if (!n) return;
  const i = {
    email: "",
    voornaam: "Voornaam",
    naam: "Naam Voornaam",
    bedrag: 30,
    mededeling: "Naam Voornaam " + (/^bk/.test(UI.mailGroep || "") ? "Banket" : "lidgeld") + " " + JAAR,
    label: "(geen ontvangers)",
  };
  e.idx = Math.max(0, Math.min(e.idx || 0, Math.max(0, t.length - 1)));
  const s = t[e.idx] || i;
  a.innerHTML = `<div class="ml-nav"><button class="btn sm" data-act="mlPrev" aria-label="Vorige"${e.idx > 0 ? "" : " disabled"}>‹</button><span>${t.length ? e.idx + 1 + " / " + t.length : "geen ontvangers"}</span><button class="btn sm" data-act="mlNext" aria-label="Volgende"${e.idx < t.length - 1 ? "" : " disabled"}>›</button>${t.length > 1 ? `<input type="text" class="ml-zk" id="mlZk" placeholder="Zoek op naam…" autocomplete="off" aria-label="Voorbeeld zoeken op naam" value="${esc(e.zoek || "")}">` : ""}</div>
    <div class="ml-meta"><div><span>Aan</span><b class="trunc">${esc(s.label)}${s.email && String(s.label).toLowerCase() !== String(s.email).toLowerCase() ? ` <small>&lt;${esc(s.email)}&gt;</small>` : ""}</b></div><div><span>Onderwerp</span><b class="trunc">${esc(vul(e.onderwerp, s))}</b></div></div>`;
  const l = mailHtml(s, e).replace("<head>", '<head><base target="_blank">');
  ((n.onload = () => {
    try {
      const r = n.contentDocument.documentElement;
      n.style.height = Math.max(320, r.scrollHeight + 4) + "px";
    } catch {}
  }),
    (n.srcdoc = l));
}
document.addEventListener("input", (e) => {
  if (e.target.id !== "mlZk") return;
  const t = mailState(),
    n = norm(e.target.value);
  if (((t.zoek = e.target.value), !n)) return;
  const a = mailRecips(),
    i = a.findIndex((r) => norm([r.label, r.voornaam, r.naam, r.email, r.bedrijf].join(" ")).includes(n));
  if (i < 0 || i === t.idx) return;
  t.idx = i;
  const s = e.target.selectionStart;
  mailPreview();
  const l = $("#mlZk");
  if (l) {
    l.focus();
    try {
      l.setSelectionRange(s, s);
    } catch {}
  }
});
const mlPrevLater = () => {
  (clearTimeout(ML_T), (ML_T = setTimeout(mailPreview, 250)));
};
function mlDirty() {
  MAIL.dirty = !0;
  const e = $("#mlDirty");
  e && (e.textContent = "Niet bewaard");
}
function mlSaveRange() {
  const e = getSelection(),
    t = $("#mlEd");
  t && e.rangeCount && t.contains(e.anchorNode) && (ML_RANGE = e.getRangeAt(0).cloneRange());
}
function mlRestore() {
  const e = $("#mlEd");
  if (!e) return;
  e.focus();
  const t = getSelection();
  if (ML_RANGE && e.contains(ML_RANGE.startContainer)) (t.removeAllRanges(), t.addRange(ML_RANGE));
  else {
    const n = document.createRange();
    (n.selectNodeContents(e), n.collapse(!1), t.removeAllRanges(), t.addRange(n));
  }
}
function mlSync() {
  const e = $("#mlEd");
  e && ((MAIL.body = e.innerHTML), mlDirty(), mlPrevLater());
}
function mlIns(e) {
  (mlRestore(), document.execCommand("insertHTML", !1, e), mlSync());
}
function mlInsBlok(e) {
  const t = $("#mlEd");
  mlRestore();
  let n = getSelection().anchorNode;
  for (; n && n.parentNode !== t; ) n = n.parentNode;
  const a = document.createElement("div");
  a.innerHTML = e;
  const i = [...a.childNodes],
    s = n && n.nodeType === 1 && n.tagName === "P" && !n.textContent.trim() && !n.dataset.blok;
  if (!n) i.forEach((d) => t.appendChild(d));
  else {
    let d = n;
    for (const c of i) (d.after(c), (d = c));
    s && n.remove();
  }
  const l = i[i.length - 1];
  if (!l.nextSibling) {
    const d = document.createElement("p");
    ((d.innerHTML = "<br>"), l.after(d));
  }
  const r = document.createRange();
  (r.selectNodeContents(l.nextSibling), r.collapse(!0));
  const o = getSelection();
  (o.removeAllRanges(), o.addRange(r), mlSync());
}
function mlTb(e) {
  const t = $("#mlEd");
  if (e === "bron") {
    (!MAIL.bron && t && (MAIL.body = t.innerHTML), (MAIL.bron = !MAIL.bron), renderBody());
    return;
  }
  if (t) {
    if (e === "velden") {
      const n = $("#mlDdm");
      n.hidden = !n.hidden;
      return;
    }
    if (e === "bold" || e === "italic") {
      (mlRestore(), document.execCommand(e), mlSync());
      return;
    }
    if (e === "ul") {
      (mlRestore(), document.execCommand("insertUnorderedList"), mlSync());
      return;
    }
    if (e === "h3") {
      mlRestore();
      const n = document.queryCommandValue("formatBlock");
      (document.execCommand("formatBlock", !1, /h3/i.test(n) ? "p" : "h3"), mlSync());
      return;
    }
    if (e === "agenda") {
      mlInsBlok("<p>{agenda}</p>");
      return;
    }
    if (e === "kader") {
      mlInsBlok(
        '<div data-blok="kader"><h2>Titel</h2><p>&bull; <strong>Datum:</strong> </p><p>&bull; <strong>Tijd:</strong> </p><p>&bull; <strong>Locatie:</strong> </p></div>',
      );
      return;
    }
    if (e === "link" || e === "knop") {
      const n = String(getSelection()).trim(),
        a = e === "knop";
      modal(
        a ? "Knop invoegen" : "Link invoegen",
        `<div class="form">
      ${fld("mlLt", a ? "Tekst op de knop" : "Tekst", `<input id="mlLt" value="${esc(n)}" placeholder="${a ? "bv. Inschrijven voor het banket" : "bv. klik hier"}">`, "full")}
      ${fld("mlLs", "Waarheen", `<select id="mlLs" class="sel">${ML_LINKS.map(([s, l]) => `<option value="${s}">${esc(l)}</option>`).join("")}<option value="">Ander webadres…</option></select>`, "full")}
      ${fld("mlLu", "Webadres", '<input id="mlLu" placeholder="https://…">', "full ml-lu")}</div>`,
        '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="mlLok">Invoegen</button>',
      );
      const i = () => {
        $(".ml-lu").style.display = $("#mlLs").value ? "none" : "";
      };
      (($("#mlLs").onchange = i),
        i(),
        ($("#mlLok").onclick = () => {
          const s = $("#mlLt").value.trim();
          let l = $("#mlLs").value || $("#mlLu").value.trim();
          if (!s || !l) {
            toast("Vul een tekst en een bestemming in.", !0);
            return;
          }
          (!$("#mlLs").value && !/^(https?:|mailto:|\{)/i.test(l) && (l = /@/.test(l) ? "mailto:" + l : "https://" + l),
            closeModal(),
            a ? mlInsBlok(`<p data-blok="knop"><a href="${esc(l)}">${esc(s)}</a></p>`) : mlIns(`<a href="${esc(l)}">${esc(s)}</a>&nbsp;`));
        }));
      return;
    }
  }
}
(document.addEventListener("mousedown", (e) => {
  e.target.closest("[data-mltb],[data-mlveld]") && (mlSaveRange(), e.preventDefault());
}),
  document.addEventListener("selectionchange", () => {
    document.activeElement && document.activeElement.id === "mlEd" && mlSaveRange();
  }),
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-mltb]");
    if (t) {
      mlTb(t.dataset.mltb);
      return;
    }
    const n = e.target.closest("[data-mlveld]");
    if (n) {
      (($("#mlDdm").hidden = !0), mlRestore(), document.execCommand("insertText", !1, "{" + n.dataset.mlveld + "}"), mlSync());
      return;
    }
    if (!e.target.closest(".ml-dd")) {
      const s = $("#mlDdm");
      s && (s.hidden = !0);
    }
    const a = e.target.closest("[data-act]");
    if (!a) return;
    const i = a.dataset.act;
    i.startsWith("ml") &&
      {
        mlNieuw: () =>
          mlWissel(() => {
            ((MAIL = mlVanTpl(null)),
              (UI.mailTpl = ""),
              saveUI(),
              render(!0),
              setTimeout(() => {
                const s = $("#mNaam");
                s && s.focus();
              }, 30));
          }),
        mlPrev: () => {
          (MAIL.idx--, mailPreview());
        },
        mlNext: () => {
          (MAIL.idx++, mailPreview());
        },
        mlDev: () => {
          ((UI.mlDev = a.dataset.v), saveUI(), renderBody());
        },
        mlGroepTpl: () => {
          ((UI.mailGroep = MAIL.groep), (MAIL.uit = new Set()), (MAIL.idx = 0), saveUI(), renderBody());
        },
        mlHistMeer: () => {
          ((UI.mlHistN = (UI.mlHistN || 5) + 20), renderBody());
        },
        mlNaarHuisstijl: () => {
          const s = MAIL;
          let l = s.body;
          if (s.isHtml) {
            const r = new DOMParser().parseFromString(l, "text/html"),
              o = [...r.querySelectorAll("td")].filter((d) => !d.querySelector("td") && d.querySelector("p,h2"));
            l = o.length
              ? o.map((d) => (d.querySelector("h2") ? '<div data-blok="kader">' + d.innerHTML + "</div>" : d.innerHTML)).join("")
              : r.body.innerHTML;
          } else
            l = String(l)
              .split(/\n{2,}/)
              .map((r) => "<p>" + esc(r).replace(/\n/g, "<br>") + "</p>")
              .join("");
          ((s.body = mlLegacy(l.replace(/\s(style|class|bgcolor|align|width|height)="[^"]*"/g, "").replace(/<!--.*?-->/gs, ""))),
            (s.opmaak = "huisstijl"),
            (s.isHtml = !0),
            mlDirty(),
            renderBody());
        },
        mlSave: () => mlBewaar(!1),
        mlKopie: () => mlBewaar(!0),
        mlDel: () =>
          confirmBox("Sjabloon <b>" + esc(MAIL.naam) + "</b> verwijderen?", "Verwijderen", async () => {
            (await write("templates", MAIL.tplId, null, { del: !0 }), (MAIL = null), (UI.mailTpl = ""), saveUI(), render(!0));
          }),
        mlTest: () => mlTest(),
        mlDeblok: () => mlGeblokZet([a.dataset.v], "", !0).then(() => toast("Adres teruggezet.")),
        mlBlokAdd: () => {
          const s = String(($("#mlBlokIn") || {}).value || "")
            .trim()
            .toLowerCase();
          if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(s)) {
            toast("Vul een geldig e-mailadres in.", !0);
            return;
          }
          mlGeblokZet([s], "afgemeld").then(() => toast(s + " krijgt geen mails meer."));
        },
        mlFoutBlok: () => {
          const s = ML_FOUT.filter((l) => /SMTP: 5\d\d/.test(l.fout));
          mlGeblokZet(
            s.map((l) => l.aan),
            "geweigerd door de server",
          ).then(() => {
            ((ML_LAST = ""), toast(s.length + " adressen worden niet meer gemaild."));
          });
        },
        mlSend: () => mlSend(),
      }[i]?.();
  }),
  document.addEventListener("input", (e) => {
    const t = e.target;
    if (MAIL) {
      if (t.id === "mlEd") {
        mlSync();
        return;
      }
      if (t.dataset && t.dataset.mlv) {
        ((MAIL[t.dataset.mlv] = t.value), mlDirty(), mlPrevLater());
        return;
      }
      t.id === "mlLos" &&
        ((UI.mailLos = t.value),
        saveUI(),
        clearTimeout(ML_T),
        (ML_T = setTimeout(() => {
          const n = t.selectionStart;
          renderBody();
          const a = $("#mlLos");
          if (a) {
            a.focus();
            try {
              a.setSelectionRange(n, n);
            } catch {}
          }
        }, 700)));
    }
  }),
  document.addEventListener("change", (e) => {
    const t = e.target;
    if (t.dataset && t.dataset.mluit !== void 0) {
      const n = t.dataset.mluit;
      (t.checked ? MAIL.uit.delete(n) : MAIL.uit.add(n), renderBody());
      return;
    }
    if (t.dataset && t.dataset.mlv === "categorie") {
      ((MAIL.categorie = t.value), mlDirty());
      return;
    }
    if (t.dataset && t.dataset.change === "mlGroep") {
      ((UI.mailGroep = t.value), saveUI(), (MAIL.idx = 0), (MAIL.uit = new Set()), renderBody());
      return;
    }
    if (t.dataset && t.dataset.change === "mlTpl") {
      const n = t.value;
      ((t.value = MAIL.tplId || ""), mlWissel(() => mlKies(n)));
      return;
    }
    if (t.id === "mlFile" && t.files[0]) {
      const n = t.files[0],
        a = new FileReader();
      ((a.onload = () => {
        ((MAIL = mlVanTpl(null)),
          (MAIL.nieuw = !0),
          (MAIL.body = String(a.result)),
          (MAIL.opmaak = ""),
          (MAIL.isHtml = !0),
          (MAIL.naam = n.name.replace(/\.html?$/i, "").replace(/[_-]+/g, " ")),
          (MAIL.dirty = !0),
          (UI.mailTpl = ""),
          render(!0));
      }),
        a.readAsText(n),
        (t.value = ""));
    }
  }),
  document.addEventListener("paste", (e) => {
    if (e.target.closest && e.target.closest("#mlEd")) {
      e.preventDefault();
      const t = (e.clipboardData || window.clipboardData).getData("text/plain");
      (document.execCommand(
        "insertHTML",
        !1,
        t
          .split(/\r?\n\r?\n/)
          .map((n) => esc(n).replace(/\r?\n/g, "<br>"))
          .join("</p><p>"),
      ),
        mlSync());
    }
  }),
  document.addEventListener("keydown", (e) => {
    (e.ctrlKey || e.metaKey) && e.key === "s" && route() === "mails" && canWrite && (e.preventDefault(), mlBewaar(!1));
  }));
async function mlBewaar(e) {
  const t = MAIL,
    n = $("#mlEd");
  if ((n && (t.body = n.innerHTML), !t.naam.trim())) {
    toast("Geef het sjabloon eerst een naam.", !0);
    const s = $("#mNaam");
    s && s.focus();
    return;
  }
  const a = e || !t.tplId ? "tpl-" + mlId() : t.tplId,
    i = e ? t.naam.trim() + " (kopie)" : t.naam.trim();
  (await write("templates", a, {
    naam: i,
    categorie: t.categorie || "Algemeen",
    groep: UI.mailGroep || t.groep || "",
    onderwerp: t.onderwerp,
    boven: t.boven || "",
    titel: t.titel || "",
    body: t.body,
    opmaak: t.opmaak || "",
    isHtml: !!t.isHtml,
  }),
    (t.tplId = a),
    (t.naam = i),
    (t.groep = UI.mailGroep || t.groep),
    (t.dirty = !1),
    (t.nieuw = !1),
    (UI.mailTpl = a),
    saveUI(),
    toast(e ? "Kopie gemaakt." : "Sjabloon bewaard."),
    render(!0));
}
const mlWacht = (e) => new Promise((t) => setTimeout(t, e));
let ML_FOUT = [];
const ML_TRAAG = ["zonezuidoost.be"],
  ML_TRAAG_MS = 2e4,
  mlDom = (e) =>
    String(e || "")
      .split("@")[1]
      ?.toLowerCase() || "",
  mlTraag = (e) => ML_TRAAG.some((t) => e === t || e.endsWith("." + t));
function mlDuur(e, t) {
  const n = e.filter((a) => mlTraag(mlDom(a.aan || a.email))).length;
  return Math.max(Math.ceil((e.length - n) / 10) * t, n * ML_TRAAG_MS);
}
async function mailVerstuur(e, t, n) {
  if (e.length > 3) return mlNaarWachtrij(e, t, n || {});
  if (MAILBUSY) return { ok: 0, fout: ["bezig"] };
  MAILBUSY = !0;
  const a = () => $("#mailProg");
  let i = 0,
    s = 0;
  const l = [],
    r = e.length > 200 ? 13e3 : e.length > 10 ? 4e3 : 0,
    o = Date.now(),
    d = o + mlDuur(e, r),
    c = (m) => {
      const f = a();
      if (!f) return;
      const h = Math.max(0, (d - Date.now()) / 1e3);
      f.innerHTML = `<div class="ml-prog"><div style="width:${Math.round((s / e.length) * 100)}%"></div></div><div class="muted small">${m || `Bezig: ${s} van ${e.length} verstuurd${h > 20 ? ` · nog ongeveer ${Math.ceil(h / 60)} min` : ""}…`} Laat dit venster open.</div>`;
    },
    b = async (m) => {
      try {
        const f = await api("/api/mail", { method: "POST", body: JSON.stringify({ berichten: m }) });
        return m.map((h, k) => {
          const j = (f.resultaten || [])[k] || {};
          return { m: h, ok: !!j.ok, fout: j.fout || "mislukt" };
        });
      } catch (f) {
        return m.map((h) => ({ m: h, ok: !1, fout: f.message, net: !0 }));
      }
    },
    g = (m) => m.net || /SMTP: 4\d\d|time-out|ECONN|socket/i.test(m.fout);
  try {
    let m = e.map((j) => ({ m: j, d: mlDom(j.aan), poging: 0 }));
    const f = new Map(),
      h = new Map();
    let k = !0;
    for (; m.length; ) {
      const j = Date.now(),
        E = new Map(),
        y = [];
      for (const A of m) {
        if (y.length >= 10) break;
        if ((f.get(A.d) || 0) > j) continue;
        const z = mlTraag(A.d) ? 1 : 3;
        (E.get(A.d) || 0) >= z || (E.set(A.d, (E.get(A.d) || 0) + 1), y.push(A));
      }
      if (!y.length) {
        const A = Math.min(...m.map((z) => f.get(z.d) || j)) - j;
        (c(), await mlWacht(Math.max(500, A)));
        continue;
      }
      (!k && r && (await mlWacht(r)), (k = !1), (m = m.filter((A) => !y.includes(A))), c());
      const x = Date.now();
      for (const A of new Set(y.map((z) => z.d))) mlTraag(A) && f.set(A, x + (h.get(A) || ML_TRAAG_MS));
      (await b(y.map((A) => A.m))).forEach((A, z) => {
        const v = y[z];
        if (A.ok) {
          (i++, s++);
          return;
        }
        if (g(A) && v.poging < 2) {
          if ((v.poging++, mlTraag(v.d))) {
            const M = Math.min(12e4, (h.get(v.d) || ML_TRAAG_MS) * 2);
            (h.set(v.d, M), f.set(v.d, Date.now() + M * 2));
          } else f.set(v.d, Date.now() + 6e4 * v.poging);
          (m.push(v), c(`Een mail naar ${esc(v.d)} werd tijdelijk geweigerd; we wachten even en proberen opnieuw…`));
          return;
        }
        (s++, l.push({ aan: v.m.aan, fout: A.fout }));
      });
    }
  } finally {
    MAILBUSY = !1;
  }
  ML_FOUT = l;
  const u = l.filter((m) => /SMTP: 5\d\d/.test(m.fout));
  ML_LAST = `<div class="note ${l.length ? "" : "info"}"><b>${i}</b> ${i === 1 ? "mail" : "mails"} verstuurd${t ? " (" + esc(t) + ")" : ""}.${l.length ? `<br>Niet gelukt (${l.length}): ${l.map((m) => esc(m.aan + " (" + m.fout.replace(/^SMTP:\s*/, "") + ")")).join(", ")}` : ""}
    ${u.length && canWrite ? `<div style="margin-top:8px"><button class="btn sm" data-act="mlFoutBlok">${u.length} ${u.length === 1 ? "fout adres" : "foute adressen"} niet meer mailen</button></div>` : ""}</div>`;
  const p = a();
  return (
    p && (p.innerHTML = ML_LAST),
    toast(l.length ? i + " verstuurd, " + l.length + " niet gelukt." : i + " " + (i === 1 ? "mail" : "mails") + " verstuurd.", !!l.length),
    { ok: i, fout: l.map((m) => m.aan + " (" + m.fout + ")") }
  );
}
function mailBericht(e, t, n) {
  return { aan: n || e.email, aanNaam: e.label || "", onderwerp: vul(t.onderwerp, e), html: mailHtml(e, t) };
}
async function mlTest() {
  const e = mailRecips();
  if (!e.length) return;
  const t = e[Math.min(MAIL.idx || 0, e.length - 1)],
    n = String(($("#mlTestAan") || {}).value || (ME && ME.email) || "").trim();
  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(n)) {
    toast("Vul een geldig e-mailadres in voor de testmail.", !0);
    return;
  }
  ((UI.mlTestAan = n === (ME && ME.email) ? "" : n),
    saveUI(),
    await mailVerstuur(
      [{ ...mailBericht(t, MAIL, n), aanNaam: "", onderwerp: "[TEST] " + vul(MAIL.onderwerp, t) }],
      "testmail naar " + n + " met de gegevens van " + t.label,
    ));
}
function mlSend() {
  const e = mailRecips();
  if (!e.length) return;
  const t = e.length,
    n = t === 1 ? "mail" : "mails",
    a = mlGroep(),
    i = MAIL;
  (/\{\w+\}/.test(vul(i.onderwerp, e[0]) + mlStijl(vul(i.body, e[0], !0)).replace(/<[^>]+>/g, "")) &&
    toast("Er staat nog een onbekend veld tussen accolades in het bericht.", !0),
    modal(
      "Mails versturen",
      `<div class="stack" style="gap:12px"><p style="margin:0">Je staat op het punt om <b>${t} ${n}</b> te versturen. Dit kan niet ongedaan gemaakt worden.</p>
    <dl class="kv"><dt>Van</dt><dd>${esc((MAILSMTP && MAILSMTP.van.naam ? MAILSMTP.van.naam + " " : "") + "<" + ((MAILSMTP && MAILSMTP.van.email) || "") + ">")}</dd><dt>Aan</dt><dd>${esc(a.label)} (${t})</dd><dt>Onderwerp</dt><dd>${esc(vul(i.onderwerp, e[0]))}</dd></dl>
    ${(() => {
      const r = mlMislukt(i);
      return r.length
        ? `<label class="sp-nat"><input type="checkbox" id="msMis"><span><b>Enkel naar de ${r.length} adressen waarvoor het vorige versturen van deze mail mislukte</b><small>Op ${esc(fmtDate(String(r.datum).slice(0, 10)))} lukte het niet voor ${r.length} ${r.length === 1 ? "adres" : "adressen"} (bv. omdat one.com te veel mails tegelijk weigerde). Wie de mail toen wel kreeg, krijgt ze niet opnieuw.</small></span></label>`
        : "";
    })()}
    ${t > 3 ? `<div class="note info" id="msDuur">${mlDuurTekst(t)}</div>` : ""}
    ${i.dirty ? '<div class="note">Het sjabloon heeft niet-bewaarde wijzigingen. Die worden wel zo verstuurd.</div>' : ""}
    <label class="sp-nat"><input type="checkbox" id="msOk"><span><b>Ja, verstuur ${t} ${n}</b><small>Stuur bij twijfel eerst een testmail naar jezelf.</small></span></label></div>`,
      '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="msGo" disabled>Versturen</button>',
    ),
    ($("#msOk").onchange = (r) => {
      $("#msGo").disabled = !r.target.checked;
    }));
  const s = mlMislukt(i),
    l = () => ($("#msMis") && $("#msMis").checked ? e.filter((r) => s.includes(String(r.email || "").toLowerCase())) : e);
  ($("#msMis") &&
    ($("#msMis").onchange = () => {
      const r = l().length;
      $("#msOk").nextElementSibling.querySelector("b").textContent = `Ja, verstuur ${r} ${r === 1 ? "mail" : "mails"}`;
      const o = $("#msDuur");
      o && (o.innerHTML = mlDuurTekst(r));
    }),
    ($("#msGo").onclick = async () => {
      if (!$("#msOk").checked) return;
      const r = l();
      if (!r.length) {
        toast("Geen adressen om te mailen.", !0);
        return;
      }
      closeModal();
      const o = mlId(),
        d = await mailVerstuur(
          r.map((c) => mailBericht(c, i)),
          "",
          { mid: o },
        );
      try {
        await write("mailings", o, {
          datum: new Date().toISOString(),
          onderwerp: vul(i.onderwerp, {}),
          sjabloon: i.naam || "",
          sjabloonId: i.tplId || "",
          groep: a.label + ($("#msMis") && r.length !== t ? " (enkel mislukte)" : ""),
          aantal: r.length,
          ok: d.ok,
          fout: d.fout.slice(0, 200),
          ...(d.wachtrij ? { wachtrij: d.wachtrij, bezig: !0 } : {}),
          door: ME ? ME.email : "",
        });
      } catch {}
    }));
}
const ML_PER_MIN = 3.4;
function mlDuurTekst(e) {
  const t = Math.ceil(e / ML_PER_MIN);
  return `one.com laat maar 25 mails per 5 minuten toe. De mails gaan daarom gespreid de deur uit${t > 2 ? `: dit duurt ongeveer <b>${t < 90 ? t + " minuten" : Math.round(t / 6) / 10 + " uur"}</b>` : ""}. <b>Je mag dit venster gerust sluiten</b>; de server verstuurt ze verder.`;
}
function mlMislukt(e) {
  const n = [...(S.mailings || new Map()).values()]
    .filter((i) => (e.tplId && i.sjabloonId === e.tplId) || (!e.tplId && i.onderwerp === vul(e.onderwerp, {})))
    .sort((i, s) => String(s.datum || "").localeCompare(String(i.datum || "")))[0];
  if (!n || !(n.fout || []).length) return Object.assign([], { datum: "" });
  const a = [...new Set(n.fout.map((i) => String(i).split(" (")[0].trim().toLowerCase()).filter(Boolean))];
  return Object.assign(a, { datum: n.datum });
}
let ML_VOLG = null;
async function mlNaarWachtrij(e, t, n) {
  const a = "b-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  let i = 0;
  const s = () => $("#mailProg");
  try {
    for (let l = 0; l < e.length; l += 20) {
      const r = s();
      r &&
        (r.innerHTML = `<div class="ml-prog"><div style="width:${Math.round((l / e.length) * 100)}%"></div></div><div class="muted small">Mails klaarzetten: ${l} van ${e.length}…</div>`);
      const o = await api("/api/mail", {
        method: "POST",
        body: JSON.stringify({ wachtrij: a, label: t || "", berichten: e.slice(l, l + 20) }),
      });
      i += o.aantal || 0;
    }
  } catch (l) {
    toast("Klaarzetten lukte niet helemaal: " + (l.message || l) + (i ? ` (${i} staan wel in de wachtrij)` : ""), !0);
  }
  return (
    i && (toast(`${i} mails staan in de wachtrij en worden gespreid verstuurd. Je mag het venster sluiten.`), mlVolg(a, n.mid)),
    { ok: 0, fout: [], wachtrij: i ? a : null, aantal: i }
  );
}
async function mlVolg(e, t) {
  ((ML_VOLG = { batch: e, mid: t }), clearTimeout(mlVolg.t));
  let n = [];
  try {
    const { data: u, error: p } = await SB.from("mail_wachtrij").select("status,fout,aan:data->>aan").eq("batch", e).limit(2e3);
    if (p) throw p;
    n = u || [];
  } catch {
    mlVolg.t = setTimeout(() => mlVolg(e, t), 2e4);
    return;
  }
  const a = (u) => n.filter((p) => p.status === u).length,
    i = n.length,
    s = a("ok"),
    l = a("fout"),
    r = a("wacht") + a("bezig"),
    o = a("geannuleerd"),
    d = n.filter((u) => u.status === "fout").map((u) => ({ aan: u.aan, fout: u.fout || "mislukt" }));
  if (r) {
    const u = Math.ceil(r / ML_PER_MIN);
    ML_LAST = `<div class="note info ml-wr"><div class="ml-prog"><div style="width:${Math.round(((s + l) / Math.max(1, i)) * 100)}%"></div></div>
      <div><b>${s} van ${i}</b> verstuurd · ${r} in de wachtrij${l ? ` · <span class="out">${l} mislukt</span>` : ""} · nog ongeveer ${u} min. <span class="muted">Je mag dit venster sluiten; de server verstuurt de rest.</span></div>
      <div style="margin-top:8px"><button class="btn sm" data-act="mlStop" data-b="${esc(e)}">Rest niet meer versturen</button></div></div>`;
    const p = $("#mailProg");
    (p && (p.innerHTML = ML_LAST), (mlVolg.t = setTimeout(() => mlVolg(e, t), 15e3)));
    return;
  }
  ML_FOUT = d;
  const c = d.filter((u) => /SMTP: 5\d\d/.test(u.fout));
  ML_LAST = `<div class="note ${d.length ? "" : "info"}"><b>${s}</b> ${s === 1 ? "mail" : "mails"} verstuurd${o ? ` · ${o} niet meer verstuurd (gestopt)` : ""}.${d.length ? `<br>Niet gelukt (${d.length}): ${d.map((u) => esc(u.aan + " (" + String(u.fout).replace(/^SMTP:\s*/, "") + ")")).join(", ")}` : ""}
    ${c.length && canWrite ? `<div style="margin-top:8px"><button class="btn sm" data-act="mlFoutBlok">${c.length} ${c.length === 1 ? "fout adres" : "foute adressen"} niet meer mailen</button></div>` : ""}</div>`;
  const b = $("#mailProg");
  (b && (b.innerHTML = ML_LAST), (ML_VOLG = null));
  const g = (t && S.mailings && S.mailings.get(t)) || [...(S.mailings || new Map()).values()].find((u) => u.wachtrij === e);
  if (g && g.bezig)
    try {
      await write("mailings", g.id, { ...stripId(g), ok: s, fout: d.map((u) => u.aan + " (" + u.fout + ")").slice(0, 200), bezig: !1 });
    } catch {}
  toast(d.length ? `Wachtrij klaar: ${s} verstuurd, ${d.length} niet gelukt.` : `Wachtrij klaar: ${s} mails verstuurd.`, !!d.length);
}
async function mlZoekLopend() {
  if (!(ML_VOLG || !canWrite))
    try {
      const { data: e } = await SB.from("mail_wachtrij").select("batch").in("status", ["wacht", "bezig"]).like("batch", "b-%").limit(1);
      e && e[0] && !ML_VOLG && mlVolg(e[0].batch);
    } catch {}
}
{
  const e = VIEWS.mails,
    t = function () {
      const n = e.apply(this, arguments);
      return (setTimeout(mlZoekLopend, 300), n);
    };
  (Object.assign(t, e), (VIEWS.mails = t));
}
document.addEventListener(
  "click",
  async (e) => {
    const t = e.target.closest('[data-act="mlStop"]');
    if (!t) return;
    e.stopImmediatePropagation();
    const n = t.dataset.b;
    confirmBox("De mails die nog in de wachtrij staan <b>niet</b> meer versturen?", "Stoppen", async () => {
      try {
        const { error: a } = await SB.from("mail_wachtrij").update({ status: "geannuleerd" }).eq("batch", n).eq("status", "wacht");
        if (a) throw a;
        (toast("Wachtrij gestopt."), mlVolg(n, ML_VOLG && ML_VOLG.mid));
      } catch (a) {
        toast(a.message, !0);
      }
    });
  },
  !0,
);

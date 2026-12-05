function bcCsv(e) {
  const t = [];
  let n = [],
    a = "",
    r = !1;
  e = String(e).replace(/^﻿/, "");
  for (let s = 0; s < e.length; s++) {
    const l = e[s];
    r
      ? l === '"'
        ? e[s + 1] === '"'
          ? ((a += '"'), s++)
          : (r = !1)
        : (a += l)
      : l === '"'
        ? (r = !0)
        : l === ";" || (l === "," && !e.includes(";"))
          ? (n.push(a), (a = ""))
          : l ===
                `
` || l === "\r"
            ? (l === "\r" &&
                e[s + 1] ===
                  `
` &&
                s++,
              n.push(a),
              (a = ""),
              n.some((d) => d !== "") && t.push(n),
              (n = []))
            : (a += l);
  }
  if ((n.push(a), n.some((s) => s !== "") && t.push(n), !t.length)) return [];
  const o = t[0].map((s) => s.trim());
  return t.slice(1).map((s) => Object.fromEntries(o.map((l, d) => [l, (s[d] || "").trim()])));
}
{
  const e = finInst;
  finInst = function () {
    if ((e.apply(this, arguments), !["boekingen", "verwerken"].includes(route()) || !canWrite)) return;
    const t = $("#modal .modal-b");
    !t ||
      $("#bcExp") ||
      (t.insertAdjacentHTML(
        "beforeend",
        `<div class="pi-sec"><h4>Bancontact-export</h4><label class="btn" style="cursor:pointer;align-self:flex-start">${ic("upload")}<span id="bcExpL">CSV opladen</span><input type="file" id="bcExp" accept=".csv,text/csv" hidden></label></div>`,
      ),
      ($("#bcExp").onchange = async (n) => {
        const a = n.target.files && n.target.files[0];
        if (!a) return;
        const r = $("#bcExpL");
        r.textContent = "Bezig…";
        try {
          const o = bcCsv(await a.text()).filter((l) => l.id);
          if (!o.length) throw new Error("Geen Bancontact-betalingen gevonden in dit bestand.");
          const s = await api("/api/mail?f=bcsplit", { method: "POST", body: JSON.stringify({ actie: "export", rijen: o }) });
          (toast(
            `${s.opgeslagen} betalingen ingelezen · ${s.gesplitst || 0} ${s.gesplitst === 1 ? "storting" : "stortingen"} opgesplitst` +
              (s.overgeslagen && s.overgeslagen.length ? ` · ${s.overgeslagen.length} niet (bedrag klopt niet)` : ""),
            !!(s.overgeslagen && s.overgeslagen.length),
          ),
            (r.textContent = "CSV opladen"));
        } catch (o) {
          ((r.textContent = "CSV opladen"), toast(o.message, !0));
        }
        n.target.value = "";
      }));
  };
}
(function () {
  const e = document.getElementById("main"),
    t = document.getElementById("lader");
  if (!e || !t) return;
  const n = document.getElementById("tabbar");
  try {
    const p = localStorage.getItem("vbha.tabbar");
    n && !n.children.length && p && (n.innerHTML = p);
  } catch {}
  const a = () => {
      try {
        n && n.children.length && !document.body.classList.contains("anon") && localStorage.setItem("vbha.tabbar", n.innerHTML);
      } catch {}
    },
    r = Date.now();
  let o = 0,
    s = !1;
  const l = () => {
      s || ((s = !0), setTimeout(a, 50), c.disconnect(), clearTimeout(o), t.classList.add("weg"), setTimeout(() => t.remove(), 250));
    },
    d = () => {
      if (!s) {
        if ((clearTimeout(o), Date.now() - r > 8e3)) return l();
        if (document.getElementById("boot") || !e.children.length) {
          o = setTimeout(d, 200);
          return;
        }
        o = setTimeout(l, 150);
      }
    },
    c = new MutationObserver(d);
  (c.observe(e, { childList: !0, subtree: !0, characterData: !0 }), setTimeout(l, 8e3));
  const i = authCard;
  ((authCard = function () {
    const p = i.apply(this, arguments);
    return (l(), p);
  }),
    d());
})();
{
  const e = document.createElement("style");
  ((e.id = "ds-fase1"),
    (e.textContent = `
:root{
  --vbha-black:#18191C;--vbha-red:#C0161F;--vbha-red-deep:#9E1219;
  --bg-page:#F6F7F9;--bg-surface:#FFFFFF;--bg-subtle:#F3F4F5;--bg-hover:#FAFAFB;
  --text-primary:#18191C;--text-secondary:#6F7278;--text-muted:#92959B;
  --border-subtle:#E2E3E5;--border-strong:#CDD0D4;
  --silver:#4B5563;--silver-soft:#EEF0F3;--bronze:#8A4B1F;--bronze-soft:#F6ECE3;--success:#168447;--success-soft:#E7F4EC;--warning:#9A6700;--warning-soft:#FFF4D6;--danger:#C0161F;--danger-soft:#FCEBEC;--info:#2457B8;--info-soft:#EAF0FB;--gold:#B08400;--gold-soft:#FBF3DC;
  --radius-sm:6px;--radius-md:8px;--radius-lg:10px;
  --space-1:4px;--space-2:8px;--space-3:12px;--space-4:16px;--space-5:24px;--space-6:32px;--space-7:40px;
  --ctl-h:40px;--ctl-h-sm:32px;--admin-w:1360px;
  --t-fast:150ms ease;--focus-ring:0 0 0 3px rgba(36,87,184,.28);
  --shadow-xs:0 1px 2px rgba(17,18,20,.04);
  --fs-title:28px;--fs-h2:19px;--fs-body:14.5px;--fs-label:13px;--fs-table:14px;--fs-kpi:26px}
@media (prefers-color-scheme:dark){:root{--bg-page:#111214;--bg-surface:#1A1B1E;--bg-subtle:#202226;--bg-hover:#1F2024;--text-primary:#ECEDEF;--text-secondary:#A2A5AB;--text-muted:#7E8188;--border-subtle:#2A2C30;--border-strong:#3C3F45;
  --success:#3FB57A;--success-soft:#12301F;--warning:#E2B93B;--warning-soft:#33290F;--danger:#F0454E;--danger-soft:#3A1416;--info:#7AA5F0;--info-soft:#16233D;--gold:#E2B93B;--gold-soft:#33290F;--silver:#C3C8D0;--silver-soft:#2A2D33;--bronze:#E0A274;--bronze-soft:#36241A;--focus-ring:0 0 0 3px rgba(122,165,240,.35)}}
@media (prefers-reduced-motion:reduce){:root{--t-fast:0ms linear}}

/* ---- app shell ---- */
.inner{max-width:var(--admin-w)}
@media (min-width:1024px){.inner{padding-left:max(28px,env(safe-area-inset-left,0px));padding-right:max(28px,env(safe-area-inset-right,0px))}}
.hdr .brand-lbl{font-size:14px;font-weight:500;color:rgba(255,255,255,.88);letter-spacing:.005em}
.hdr .hdr-btn{transition:background var(--t-fast),border-color var(--t-fast)}
.hdr .hdr-btn:focus-visible{outline:none;box-shadow:0 0 0 3px rgba(255,255,255,.35)}
.navbar{box-shadow:none;border-bottom:1px solid var(--border-subtle)}
.nav{gap:2px}
#nav a,#nav .navdd{padding:14px 12px 12px;font-size:14.5px;font-weight:500;color:var(--text-secondary);border-bottom:2px solid transparent;transition:color var(--t-fast),border-color var(--t-fast)}
#nav a svg,#nav .navdd svg{color:currentColor;stroke-width:1.7}
#nav a:hover,#nav .navdd:hover,#nav .navdd[aria-expanded="true"]{color:var(--vbha-red);background:none}
#nav a:hover svg,#nav .navdd:hover svg,#nav .navdd[aria-expanded="true"] svg{color:var(--vbha-red)}
#nav a.on,#nav .navdd.on{color:var(--vbha-red);border-bottom-color:var(--vbha-red);font-weight:600}
#nav a.on svg,#nav .navdd.on svg{color:var(--vbha-red)}
#nav a:focus-visible,#nav .navdd:focus-visible{outline:none;box-shadow:inset var(--focus-ring);border-radius:var(--radius-sm)}


/* ---- paginakop ---- */
.top.page-header{align-items:center;gap:var(--space-3) var(--space-4);padding-bottom:var(--space-5);border-bottom:0}
.page-header h1{font:700 var(--fs-title)/1.15 var(--f-display);letter-spacing:-.015em}
.page-header__desc{margin:4px 0 0;font-size:15px;color:var(--text-secondary);line-height:1.4}
.page-header .btn{min-height:var(--ctl-h)}

@media (max-width:768px){.page-header h1{font-size:24px}.page-header__desc{font-size:14px}.top.page-header{padding-bottom:var(--space-4)}}

/* ---- knoppen ---- */
.btn{transition:background var(--t-fast),border-color var(--t-fast),color var(--t-fast),box-shadow var(--t-fast)}
.btn:focus-visible{outline:none;box-shadow:var(--focus-ring)}
.btn--primary,.btn.btn--primary{background:var(--vbha-red);border-color:var(--vbha-red);color:#fff;font-weight:600;border-radius:var(--radius-md)}
.btn--primary:hover,.btn.btn--primary:hover{background:var(--vbha-red-deep);border-color:var(--vbha-red-deep);color:#fff}
.btn--primary:active{transform:translateY(.5px)}
.btn--primary svg{color:#fff}
.btn--secondary,.btn.btn--secondary{background:var(--bg-surface);border:1px solid var(--border-strong);color:var(--text-primary);font-weight:500;border-radius:var(--radius-md)}
.btn--secondary:hover{background:var(--bg-subtle);border-color:var(--text-muted)}
.btn--icon{width:var(--ctl-h);height:var(--ctl-h);padding:0;justify-content:center}
.btn--danger{background:var(--bg-surface);border-color:var(--danger);color:var(--danger)}
.btn--danger:hover{background:var(--danger-soft)}
.btn:disabled,.btn[aria-disabled="true"]{opacity:.5;cursor:default}

/* ---- kerncijfers ---- */
.stat-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--space-4)}
.stat-card{background:var(--bg-surface);border:1px solid var(--border-subtle);border-radius:var(--radius-lg);padding:var(--space-4) var(--space-5);display:flex;flex-direction:column;gap:6px;min-width:0;box-shadow:none}
.stat-card__label{font-size:14px;color:var(--text-secondary);font-weight:500}
.stat-card__value{font:700 var(--fs-kpi)/1.15 var(--f-display);letter-spacing:-.01em;font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--text-primary)}
.stat-card--positive .stat-card__value{color:var(--success)}
@media (max-width:900px){.stat-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.stat-grid>.stat-card:first-child{grid-column:1/-1}}
@media (max-width:430px){.stat-grid{gap:var(--space-3)}.stat-card{padding:var(--space-3) var(--space-4)}.stat-card__value{font-size:20px}}

/* ---- toolbar en zoekveld ---- */
.toolbar{display:flex;align-items:center;gap:var(--space-3);flex-wrap:wrap;padding:var(--space-4);border-bottom:1px solid var(--border-subtle)}
.search-field{position:relative;flex:1 1 280px;min-width:0}
.search-field svg{position:absolute;left:12px;top:50%;transform:translateY(-50%);width:18px;height:18px;color:var(--text-muted);stroke:currentColor;fill:none;stroke-width:1.8;pointer-events:none;z-index:1}
.search-field input{width:100%;height:var(--ctl-h);padding:0 12px 0 40px;border:1px solid var(--border-strong);border-radius:var(--radius-md);background:var(--bg-surface);font-size:14.5px;color:var(--text-primary);transition:border-color var(--t-fast),box-shadow var(--t-fast)}
.search-field input::placeholder{color:var(--text-secondary)}
.search-field input:focus{outline:none;border-color:var(--info);box-shadow:var(--focus-ring)}
@media (max-width:768px){.search-field input{font-size:16px}}

/* ---- datatabel ---- */
.data-panel{background:var(--bg-surface);border:1px solid var(--border-subtle);border-radius:var(--radius-lg);box-shadow:none;overflow:hidden;overflow:clip}
.data-panel .tw{max-height:none}
.data-table{width:100%;border-collapse:separate;border-spacing:0;font-size:var(--fs-table)}
.data-table th{position:sticky;top:0;z-index:1;background:var(--bg-subtle);color:var(--text-secondary);font-size:13px;font-weight:600;text-align:left;padding:11px 16px;border-bottom:1px solid var(--border-subtle);white-space:nowrap}
.data-table th.num,.data-table td.num{text-align:right}
.data-table th.sortable{cursor:pointer;transition:color var(--t-fast)}.data-table th.sortable:hover{color:var(--text-primary)}
.data-table th .arr{font-size:9px;margin-left:4px;color:var(--text-muted)}
.data-table td{padding:11px 16px;border-bottom:1px solid var(--border-subtle);vertical-align:middle;color:var(--text-primary);background:var(--bg-surface);transition:background var(--t-fast)}
.data-table tbody tr:last-child td{border-bottom:0}
.data-table tbody tr.click{cursor:pointer}
.data-table tbody tr.click:hover td{background:var(--bg-hover)}
.data-table tbody tr.click:focus-visible td{background:var(--bg-hover);box-shadow:inset 0 0 0 9999px rgba(36,87,184,.04)}
.data-table td.num{font-variant-numeric:tabular-nums;white-space:nowrap}
.data-table .dt-id{font-weight:600}
.data-table .dt-sub{display:block;font-size:13px;color:var(--text-secondary);font-weight:400;margin-top:1px}
.data-table .dt-muted{color:var(--text-secondary)}
.data-table .dt-trunc{max-width:240px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.data-table .dt-leeg{color:var(--text-muted)}
.data-table td .badge+.badge{margin-left:4px}
.sp-table td:first-child{min-width:190px}
.sp-table td:nth-child(2){white-space:nowrap}
@media (max-width:1279px){.sp-table .dt-trunc{max-width:200px}.data-table th,.data-table td{padding-left:12px;padding-right:12px}}

/* ---- statuslabels ---- */
.badge{display:inline-flex;align-items:center;gap:4px;padding:2px 10px;border-radius:999px;font-size:12.5px;font-weight:600;line-height:1.5;white-space:nowrap;background:var(--bg-subtle);color:var(--text-primary);border:0;box-shadow:none}
.badge--success{background:var(--success-soft);color:var(--success)}
.badge--warning{background:var(--warning-soft);color:var(--warning)}
.badge--danger{background:var(--danger-soft);color:var(--danger)}
.badge--info{background:var(--info-soft);color:var(--info)}
.badge--neutral{background:var(--bg-subtle);color:var(--text-secondary);box-shadow:inset 0 0 0 1px var(--border-subtle)}
.badge--gold{background:var(--gold-soft);color:var(--gold)}
.badge--silver{background:var(--silver-soft);color:var(--silver)}
.badge--bronze{background:var(--bronze-soft);color:var(--bronze)}

/* ---- knop tertiair (tekstknop, bv. "Filters wissen") ---- */
.btn--tertiary,.btn.btn--tertiary{background:none;border-color:transparent;color:var(--text-primary);font-weight:500;padding:0 6px;min-height:0;height:auto;text-decoration:underline;text-decoration-color:var(--border-strong);text-underline-offset:3px}
.btn--tertiary:hover{text-decoration-color:currentColor;background:none}

/* ---- filterbalk: zoekveld + keuzelijsten + segmentfilters, allemaal even hoog ---- */
.filter-toolbar{gap:var(--space-2) var(--space-2)}
.filter-toolbar .search-field{flex:1 1 280px}
.select-filter{position:relative;display:inline-flex;flex:0 0 auto;min-width:0}
.select-filter select,.select-filter .sel{height:var(--ctl-h);min-width:0;max-width:100%;padding:0 34px 0 12px;-webkit-appearance:none;appearance:none;border:1px solid var(--border-strong);border-radius:var(--radius-md);background:var(--bg-surface) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2392959B' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E") no-repeat right 10px center/16px;font:500 14.5px/1 inherit;color:var(--text-primary);cursor:pointer;transition:border-color var(--t-fast),box-shadow var(--t-fast)}
.select-filter select:hover{border-color:var(--text-muted)}
.select-filter select:focus-visible{outline:none;border-color:var(--info);box-shadow:var(--focus-ring)}
.select-filter select:disabled{opacity:.5;cursor:default}
.select-filter select:not(:has(option[value=""]:checked)){border-color:var(--text-primary);box-shadow:inset 0 0 0 1px var(--text-primary)}
.select-filter.only-sm{display:none}
@media (max-width:760px){.select-filter.only-sm{display:inline-flex}}
.select-filter.only-sm select:not(:has(option[value=""]:checked)){border-color:var(--border-strong);box-shadow:none}
.seg.segmented-filter,.segmented-filter{display:inline-flex;align-items:stretch;flex:0 0 auto;height:var(--ctl-h);padding:3px;gap:2px;background:var(--bg-subtle);border:1px solid var(--border-subtle);border-radius:var(--radius-md);overflow:visible;max-width:100%}
.seg.segmented-filter button,.segmented-filter button{border:0;border-radius:calc(var(--radius-md) - 2px);background:transparent;color:var(--text-secondary);padding:0 12px;font:500 14px/1 inherit;white-space:nowrap;cursor:pointer;transition:background var(--t-fast),color var(--t-fast)}
.seg.segmented-filter button:hover,.segmented-filter button:hover{color:var(--text-primary);background:var(--bg-surface)}
.seg.segmented-filter button.on,.segmented-filter button[aria-pressed="true"]{background:var(--vbha-black);color:#fff}
.segmented-filter button:focus-visible{outline:none;box-shadow:var(--focus-ring)}
@media (prefers-color-scheme:dark){.seg.segmented-filter button.on,.segmented-filter button[aria-pressed="true"]{background:var(--text-primary);color:var(--bg-page)}}
@media (max-width:1100px){.filter-toolbar .search-field{flex-basis:100%}}
@media (max-width:760px){.filter-toolbar>.select-filter{flex:1 1 calc(50% - 4px)}.filter-toolbar>.select-filter select{width:100%}
  .filter-toolbar>.segmented-filter{flex:1 1 100%}.filter-toolbar>.segmented-filter button{flex:1 1 0;padding:0 8px}}

/* ---- resultaat van filteren en lege lijst ---- */
.filter-summary{display:flex;align-items:center;gap:var(--space-2);padding:8px 16px;font-size:13px;color:var(--text-secondary);border-bottom:1px solid var(--border-subtle);font-variant-numeric:tabular-nums}
.empty-state{display:flex;flex-direction:column;align-items:center;gap:6px;padding:var(--space-7) var(--space-4);text-align:center;color:var(--text-secondary)}
.empty-state b{color:var(--text-primary);font-size:15px;font-weight:600}
.empty-state .btn{margin-top:var(--space-2)}

/* ---- datatabel: kolommen met lagere prioriteit op smallere schermen verbergen (info blijft in de fiche) ---- */
@media (max-width:1179px){.data-table .dt-col-lg{display:none}}
@media (max-width:999px){.data-table .dt-col-md{display:none}}
.data-table th .thsort{all:unset;cursor:pointer;display:inline-flex;gap:4px;align-items:center;border-radius:4px}
.data-table th .thsort span{font-size:9px;color:var(--text-muted)}
.data-table th .thsort.on,.data-table th .thsort:hover{color:var(--text-primary)}
.data-table th .thsort:focus-visible{box-shadow:var(--focus-ring)}
.data-table th.num .thsort{justify-content:flex-end}
.data-table td.nm .bst-ic{margin-left:6px}
.data-table td.nm .badge{margin-left:6px}
.leden-table .dt-trunc{max-width:260px}
.sr-only{position:absolute!important;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
.data-panel .mlist .badge{font-size:12px}
@media (max-width:760px){.data-panel .toolbar{padding:var(--space-3)}}
/* lange lijsten: kop blijft staan onder de navigatiebalk (alleen waar de tabel niet horizontaal hoeft te scrollen) */
@media (min-width:1180px){.data-panel .tw{overflow:visible}.data-panel .data-table th{top:var(--ds-sticky,0px)}}
`),
    document.head.appendChild(e));
}
ICON.extern =
  '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v4.5A1.5 1.5 0 0 1 16.5 20h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10"/>';
{
  const e = () => {
    const t = document.querySelector(".navbar");
    let n = 0;
    (t && getComputedStyle(t).position === "sticky" && (n = t.getBoundingClientRect().height + (parseFloat(getComputedStyle(t).top) || 0)),
      document.documentElement.style.setProperty("--ds-sticky", Math.round(n) + "px"));
  };
  (addEventListener("resize", e, { passive: !0 }), setTimeout(e, 300), setTimeout(e, 2e3));
}
const DS_DESC = { sponsors: "Beheer sponsors, afspraken en betalingen.", leden: "Beheer leden, lidmaatschappen en lidgeld." };
function dsStatusBadge(e) {
  const n = {
    GOUD: ["gold", "Goud"],
    ZILVER: ["silver", "Zilver"],
    BRONS: ["bronze", "Brons"],
    GEEN: [
      "neutral",
      typeof r27Aan == "function" && r27Aan() && (jaarCfg(JAAR).nieuw || jaarCfg(JAAR - 1).nieuw) ? "Basis" : "Geen status",
    ],
  }[e];
  return n ? `<span class="badge badge--${n[0]}">${n[1]}</span>` : "";
}
{
  const e = render;
  render = function () {
    const t = e.apply(this, arguments);
    try {
      const n = document.querySelector("#main>.top");
      if (n) {
        n.classList.add("page-header");
        const a = route();
        let r = DS_DESC[a];
        typeof r == "function" && (r = r());
        const o = n.querySelector("h1");
        o && r && !n.querySelector(".page-header__desc") && o.insertAdjacentHTML("afterend", `<p class="page-header__desc">${esc(r)}</p>`);
      }
    } catch (n) {
      console.warn(n);
    }
    return t;
  };
}
{
  const e = document.createElement("style");
  ((e.id = "ds-fase3"),
    (e.textContent = `
/* ---- oude tokens wijzen naar de designsysteem-tokens ---- */
:root{--line:var(--border-subtle);--line-strong:var(--border-strong);--muted:var(--text-secondary);--ink:var(--text-primary);--sunken:var(--bg-subtle);
  --good:var(--success);--good-soft:var(--success-soft);--warn:var(--warning);--warn-soft:var(--warning-soft);--bad:var(--danger);--bad-soft:var(--danger-soft);
  --r:var(--radius-md);--shadow:none;
  --chart-primary:#3D5A80;--chart-primary-soft:rgba(61,90,128,.10);--chart-positive:var(--success);--chart-negative:var(--danger);--chart-grid:var(--border-subtle);--chart-text:var(--text-secondary)}
@media (prefers-color-scheme:dark){:root{--chart-primary:#8FB0DA;--chart-primary-soft:rgba(143,176,218,.12)}}

/* ---- accentkleur: rood is voortaan enkel de hoofdactie (--vbha-red) en gevaar (--danger);
        alle "gekozen/actief"-toestanden in oude modules (onderlijnen, chips, tellers) worden antraciet ---- */
:root{--vbha-red:#C0161F;--vbha-red-deep:#9E1219}
/* begroting: gekozen chips blijven antraciet (op vraag) */
.bg-pp.on span,.bg-pp input:checked+span{background:var(--bg-subtle)!important;border-color:var(--vbha-black)!important;color:var(--vbha-black)!important}.bg-chipt{background:var(--bg-subtle)!important;color:var(--text-primary)!important}

/* ---- paginatabs: .tabs, nav.tabs en .ka-tabs zijn één patroon ---- */
.tabs,nav.tabs,.ka-tabs{gap:var(--space-1);border-bottom:1px solid var(--border-subtle)}
.tabs a,nav.tabs a,.ka-tabs button,.ka-tabs a{border-bottom:2px solid transparent!important;border-radius:0;padding:10px 12px;font:500 14.5px/1.2 var(--f-body);color:var(--text-secondary);background:none;transition:color var(--t-fast),border-color var(--t-fast)}
.tabs a:hover,nav.tabs a:hover,.ka-tabs button:hover,.ka-tabs a:hover{color:var(--text-primary);background:none}
.tabs a.on,nav.tabs a.on,.tabs a[aria-current="page"],nav.tabs a[aria-current="page"],.ka-tabs button.on,.ka-tabs a.on,.ka-tabs [aria-selected="true"]{color:var(--text-primary);font-weight:600;border-bottom:2px solid var(--vbha-red)!important}
.tabs a:focus-visible,.ka-tabs button:focus-visible,.ka-tabs a:focus-visible{outline:none;box-shadow:inset var(--focus-ring)}
.ka-tabs .cnt,.ka-tabs .bt-n,.tabs .cnt{background:var(--vbha-red);color:#fff}


/* ---- één VBHA-balk op elke pagina (beheer en publiek): logo · scheidingslijn · naam op één regel, ook op gsm ---- */
.hdr .brand{min-width:0;gap:14px}
.hdr .brand .logo{height:30px;width:auto}
.hdr .brand-lbl{display:block!important;min-width:0;font-size:14px;font-weight:500;line-height:20px;color:#fff;padding-left:14px;border-left:1px solid rgba(255,255,255,.28);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
@media (max-width:560px){.hdr .brand .logo{height:28px}.hdr .brand-lbl{display:none!important}}

/* ---- knoppen ---- */
.btn{border-radius:var(--radius-md);border-color:var(--border-strong);color:var(--text-primary);font-weight:500;min-height:36px;padding:0 14px;transition:background var(--t-fast),border-color var(--t-fast),color var(--t-fast),box-shadow var(--t-fast)}
.btn:hover{background:var(--bg-subtle)}
.btn.sm{min-height:30px;padding:0 10px;border-radius:var(--radius-sm)}
.btn.ghost{border-color:transparent;background:transparent}
.btn.iconbtn{min-height:36px;width:36px;padding:0}
.btn.primary{border-color:var(--border-strong);color:var(--text-primary);background:var(--bg-surface);font-weight:600}
.btn.primary:hover{background:var(--bg-subtle);border-color:var(--text-muted)}
.btn.primary svg{color:currentColor}
.modal-f .btn.primary,.btn.solid,.top .btn.primary{background:var(--vbha-red);border-color:var(--vbha-red);color:#fff;filter:none}
.modal-f .btn.primary:hover,.btn.solid:hover,.top .btn.primary:hover{background:var(--vbha-red-deep);border-color:var(--vbha-red-deep);color:#fff}
.btn.danger,.btn.btn--danger{background:var(--bg-surface);border-color:var(--danger);color:var(--danger)}
.btn.danger:hover,.btn.btn--danger:hover{background:var(--danger-soft)}
.btn[aria-busy="true"]{opacity:.7;cursor:progress}
.page-header .btn{min-height:var(--ctl-h)}

/* ---- kerncijfers: .tile = stat-card ---- */
.tiles{gap:var(--space-4)}
.tile{border:1px solid var(--border-subtle);border-radius:var(--radius-lg);padding:var(--space-4) var(--space-5);gap:6px;box-shadow:none;background:var(--bg-surface)}
a.tile{transition:border-color var(--t-fast)}a.tile:hover{border-color:var(--border-strong)}
.tile .lbl{font-size:14px;color:var(--text-secondary);font-weight:500}
.tile .val{font:700 clamp(19px,1.8vw,var(--fs-kpi))/1.15 var(--f-display);letter-spacing:-.01em;font-variant-numeric:tabular-nums}
.tile .hint{font-size:13px;color:var(--text-secondary)}
.tile.hero{background:var(--bg-surface);color:var(--text-primary);border-color:var(--border-subtle)}
.tile.hero .lbl,.tile.hero .hint{color:var(--text-secondary)}
@media (max-width:640px){.tile{padding:var(--space-3) var(--space-4)}.tile .val{font-size:20px}}

/* ---- panelen (ook grafiekpanelen) ---- */
.panel{border:1px solid var(--border-subtle);border-radius:var(--radius-lg);box-shadow:none}
.panel-h{padding:14px 20px;min-height:54px;border-bottom:1px solid var(--border-subtle);gap:var(--space-3)}
.panel-h h2{font:600 16px/1.3 var(--f-display);letter-spacing:-.005em}
.panel-b{padding:var(--space-5)}
.dsec-h h2{font:700 var(--fs-h2)/1.2 var(--f-display)}

/* ---- tabellen: zelfde basis als .data-table ---- */
table{font-size:var(--fs-table);font-variant-numeric:tabular-nums}
th{background:var(--bg-subtle);color:var(--text-secondary);font-size:13px;font-weight:600;padding:10px 14px;border-bottom:1px solid var(--border-subtle);letter-spacing:0;text-transform:none}
td{padding:10px 14px;border-bottom-color:var(--border-subtle)}
tbody tr:last-child>td{border-bottom:0}
tr.click{cursor:pointer}tr.click>td{transition:background var(--t-fast)}
tr.click:hover>td{background:var(--bg-hover)}
th .thsort{border-radius:4px}th .thsort:focus-visible{box-shadow:var(--focus-ring)}
th .thsort span,th .arr{color:var(--text-muted)}

/* ---- statuslabels: .pill = badge ---- */
.pill{display:inline-flex;align-items:center;gap:4px;padding:2px 10px;border-radius:999px;font-size:12.5px;font-weight:600;line-height:1.5;white-space:nowrap;box-shadow:none}
.pill.ok{background:var(--success-soft);color:var(--success)}
.pill.warn{background:var(--warning-soft);color:var(--warning)}
.pill.nok{background:var(--danger-soft);color:var(--danger)}
.pill.info{background:var(--info-soft);color:var(--info)}
.pill.neutral{background:var(--bg-subtle);color:var(--text-secondary);box-shadow:inset 0 0 0 1px var(--border-subtle)}
.pill.gold{background:var(--gold-soft);color:var(--gold)}
.medal{display:inline-block;padding:2px 10px;border-radius:999px;font-size:12.5px;font-weight:600;letter-spacing:0;line-height:1.5;white-space:nowrap;text-transform:lowercase;background:var(--bg-subtle);color:var(--text-secondary)}
.medal::first-letter{text-transform:uppercase}
.medal i{display:none}
.medal.GOUD{background:var(--gold-soft);color:var(--gold)}.medal.ZILVER{background:var(--silver-soft);color:var(--silver)}.medal.BRONS{background:var(--bronze-soft);color:var(--bronze)}
.medal.na{background:none;color:var(--text-muted);box-shadow:inset 0 0 0 1px var(--border-subtle)}

/* ---- segmentfilters: elke .seg ---- */
.seg{display:inline-flex;align-items:stretch;height:var(--ctl-h);padding:3px;gap:2px;background:var(--bg-subtle);border:1px solid var(--border-subtle);border-radius:var(--radius-md);overflow:visible;max-width:100%}
.seg button,.seg a{border:0;border-radius:calc(var(--radius-md) - 2px);background:transparent;color:var(--text-secondary);padding:0 12px;font:500 14px/1 var(--f-body);white-space:nowrap;cursor:pointer;display:inline-flex;align-items:center;gap:6px;text-decoration:none;transition:background var(--t-fast),color var(--t-fast)}
.seg button:hover,.seg a:hover{color:var(--text-primary);background:var(--bg-surface)}
.seg button.on,.seg a.on,.seg button[aria-pressed="true"],.seg button[aria-checked="true"]{background:var(--vbha-black);color:#fff}
.seg button:focus-visible,.seg a:focus-visible{outline:none;box-shadow:var(--focus-ring)}
@media (prefers-color-scheme:dark){.seg button.on,.seg a.on,.seg button[aria-pressed="true"]{background:var(--text-primary);color:var(--bg-page)}}
@media (max-width:760px){.seg{overflow-x:auto}}

/* ---- formuliervelden en filterbalken ---- */
.sel,.bar select,.fld input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=color]),.fld select{min-height:var(--ctl-h);border:1px solid var(--border-strong);border-radius:var(--radius-md);background-color:var(--bg-surface);color:var(--text-primary);font-size:14.5px;transition:border-color var(--t-fast),box-shadow var(--t-fast)}
.fld textarea,.modal-b textarea{border:1px solid var(--border-strong);border-radius:var(--radius-md);background:var(--bg-surface);color:var(--text-primary)}
.sel,.bar select{padding:0 32px 0 12px;-webkit-appearance:none;appearance:none;background:var(--bg-surface) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2392959B' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E") no-repeat right 10px center/16px;font-weight:500;cursor:pointer}
.sel:hover,.bar select:hover{border-color:var(--text-muted)}
.sel:focus-visible,.bar select:focus-visible,.fld input:focus,.fld select:focus,.fld textarea:focus,.modal-b textarea:focus{outline:none;border-color:var(--info);box-shadow:var(--focus-ring)}
.fld label{font-size:13px;font-weight:500;color:var(--text-primary)}
.fld .help{font-size:12.5px;color:var(--text-secondary)}
.fld input:disabled,.fld select:disabled,.fld textarea:disabled,.sel:disabled{background:var(--bg-subtle);color:var(--text-muted);cursor:not-allowed}
.fld input[readonly],.fld textarea[readonly]{background:var(--bg-subtle)}
.fld input[aria-invalid="true"],.fld select[aria-invalid="true"],.fld textarea[aria-invalid="true"],.fld input:user-invalid{border-color:var(--danger)}
.err{color:var(--danger);font-size:13px}
.fld input[type=checkbox],.fld input[type=radio],.modal input[type=checkbox],.modal input[type=radio],.panel input[type=checkbox]{accent-color:var(--vbha-red)}
.bar{gap:var(--space-2)}
.search input{min-height:var(--ctl-h);padding-left:40px;border:1px solid var(--border-strong);border-radius:var(--radius-md);font-size:14.5px;transition:border-color var(--t-fast),box-shadow var(--t-fast)}
.search input::placeholder{color:var(--text-secondary)}
.search input:focus{outline:none;border-color:var(--info);box-shadow:var(--focus-ring)}
.search svg{left:12px;width:18px;height:18px;stroke:var(--text-muted);stroke-width:1.8}

/* ---- leeg ---- */
.empty{color:var(--text-secondary);font-size:14px}

/* ---- dialogen ---- */
.modal-bg{background:rgba(17,18,20,.45)}
.modal{border-radius:var(--radius-lg);border:1px solid var(--border-subtle);box-shadow:0 12px 32px rgba(17,18,20,.16)}
.modal-h{padding:14px 14px 14px 22px;border-bottom:1px solid var(--border-subtle)}
.modal-h h3{font:600 18px/1.3 var(--f-display);letter-spacing:-.005em}
.modal-h [data-act="closeModal"]{width:36px;height:36px;min-height:36px;padding:0;justify-content:center;border-radius:var(--radius-md)}
.modal-h [data-act="closeModal"]:focus-visible{box-shadow:var(--focus-ring)}
.modal-f{background:var(--bg-surface);border-top:1px solid var(--border-subtle);padding:14px 22px}
/* instellingen: zijpaneel rechts (zelfde inhoud, zelfde knoppen) */
.modal-bg.ds-drawer{justify-content:flex-end;align-items:stretch;padding:0}
.ds-drawer .modal{width:min(600px,100%);margin:0;height:100%;max-height:100dvh;border-radius:0;border-width:0 0 0 1px;display:flex;flex-direction:column;animation:ds-in .16s ease-out}
.ds-drawer .modal.wide{width:min(860px,100%)}
.ds-drawer .modal-b{flex:1;overflow:auto}
.ds-drawer .modal-f{position:sticky;bottom:0}
@keyframes ds-in{from{transform:translateX(24px);opacity:.6}to{transform:none;opacity:1}}
@media (prefers-reduced-motion:reduce){.ds-drawer .modal{animation:none}}
/* instellingensecties */
.pi-sec h4{font:600 15px/1.3 var(--f-display);margin:0 0 4px;color:var(--text-primary)}
.pi-sec+.pi-sec{border-top:1px solid var(--border-subtle);padding-top:var(--space-4)}

/* ---- grafieken: centrale kleuren ---- */
svg [stroke="var(--line)"]{stroke:var(--chart-grid)}
svg text[fill="var(--muted)"]{fill:var(--chart-text)}
.dtip{border-radius:var(--radius-md);border:1px solid var(--border-subtle);box-shadow:0 4px 12px rgba(17,18,20,.10);font-variant-numeric:tabular-nums}
`),
    document.head.appendChild(e));
}
const DS_STATUS = [
  ["nok", /^(\d+\s+)?open$|^niet betaald$/i],
  ["warn", /^deels$|^nog te\b|mee te geven$|^te verwerken$|^te koppelen$/i],
  ["gold", /^\d+ jaar lid$/i],
  ["info", /^vergadering$|^toetreden erewacht$|^bezig$|^nieuw$/i],
  ["neutral", /^gestopt$|^in natura$|^oud lid$|^concept$/i],
];
function dsStatus(e) {
  if (!e || e.dataset.dss) return;
  e.dataset.dss = "1";
  const t = e.textContent.replace(/^[✓✔·\s]+/, "").trim();
  for (const [n, a] of DS_STATUS)
    if (a.test(t)) {
      (e.classList.remove("ok", "nok", "warn", "info", "neutral", "gold"), e.classList.add(n));
      return;
    }
}
{
  let e = null;
  const t = () => {
    ((e = null), document.querySelectorAll(".pill:not([data-dss])").forEach(dsStatus));
  };
  new MutationObserver(() => {
    e || (e = requestAnimationFrame(t));
  }).observe(document.documentElement, { childList: !0, subtree: !0 });
}
Object.assign(DS_DESC, {
  boekhouding: "Saldo, inkomsten en uitgaven van het boekjaar.",
  boekingen: "Alle transacties van rekening en kas.",
  verwerken: "Transacties die nog een categorie of koppeling nodig hebben.",
  historiek: "Cijfers van vorige boekjaren.",
  begroting: "Begrote en werkelijke kosten en opbrengsten per activiteit.",
  facturen: "Uitgaande en inkomende facturen.",
  inkomend: "Inkomende facturen koppelen en betalen.",
  verrekening: "Verrekeningen tussen activiteiten en rekeningen.",
  terug: "Terugbetalingen van onkosten.",
  kassa: "Kassa per activiteit: verkopen, Bancontact en cash.",
  jaarmarkt: "Kassa en verkoop op de jaarmarkt.",
  webshop: "Producten en bestellingen van de webshop.",
  jaardocumenten: "Jaarrekening, jaarverslag en kerncijfers.",
  banket: "Inschrijvingen, betalingen en tafelschikking.",
  kinderfeest: "Inschrijvingen, cadeaus en betalingen.",
  familiedag: "Inschrijvingen en betalingen.",
  pontoise: "Kandidaten en selectie voor het weekend.",
  fuif: "Organisatie, kassa en cijfers.",
  shiften: "Shiften per activiteit en wie ze opneemt.",
  agenda: "Activiteiten en vergaderingen.",
  kalenders: "Verdeling, opvolging en betalingen van de kalenders.",
  ronde: "Straten en verdeling op de kaart.",
  kalcontrole: "Controle van de kalenderronde per persoon.",
  kalfin: "Opbrengst en kosten van de kalenders.",
  punten: "Punten per lid en de status die eruit volgt.",
  mails: "Mails naar leden, sponsors en lijsten.",
  sms: "Sms-berichten naar leden.",
  social: "Berichten voor de sociale media.",
  website: "Inhoud van de publieke website.",
  documenten: "Documenten en mappen van de vereniging.",
  fotos: "Fotoalbums.",
  verslagen: "Verslagen van vergaderingen.",
  gebruikers: "Bestuursleden met toegang en hun rechten.",
  herinneringen: "Algemene instellingen en instellingen per onderdeel.",
  meldingen: "Meldingen in de app.",
  logboek: "Algemene instellingen en instellingen per onderdeel.",
  regels: "Algemene instellingen en instellingen per onderdeel.",
  bank: "Algemene instellingen en instellingen per onderdeel.",
  instellingen: "Algemene instellingen en instellingen per onderdeel.",
  gegevens: "Algemene instellingen en instellingen per onderdeel.",
  kliks: "Wie klikte op welke knop in een mail.",
  statistieken: "Bezoeken van de website.",
});
function dsTop() {
  const e = document.querySelector("#main>.top");
  if (!e || e.dataset.dsn) return;
  e.dataset.dsn = "1";
  const t = "M19.4 15a1.7 1.7 0 0 0 .3 1.8";
  (e.querySelectorAll(".btn.iconbtn").forEach((a) => {
    const r = a.getAttribute("aria-label") || a.title || "";
    (/instellingen/i.test(r) || (t && a.innerHTML.includes(t))) &&
      !a.textContent.trim() &&
      (a.getAttribute("aria-label") || a.setAttribute("aria-label", r || "Instellingen"),
      a.classList.add("btn--secondary", "ds-gear"),
      (a.title = a.title || "Instellingen"));
  }),
    e.querySelectorAll(".btn").forEach((a) => {
      a.innerHTML.includes(t) &&
        /^\s*instellingen\s*$/i.test(a.textContent) &&
        ([...a.childNodes].forEach((r) => {
          (r.nodeType === 3 || (r.tagName === "SPAN" && /instellingen/i.test(r.textContent))) && r.remove();
        }),
        a.setAttribute("aria-label", "Instellingen"),
        (a.title = "Instellingen"),
        a.classList.add("iconbtn", "ds-gear"));
    }));
  {
    const a = e.querySelector(":scope>.grow"),
      r = a ? [...e.children].slice([...e.children].indexOf(a) + 1) : [];
    if (r.length) {
      const o = document.createElement("div");
      ((o.className = "ds-acties"), a.after(o), r.forEach((s) => o.append(s)));
    }
  }
  const n = [...e.querySelectorAll(".btn.primary,.btn.btn--primary")];
  if (n.length > 1) {
    const a = n.find((r) => /nieuw|toevoeg|manuele|plus/i.test((r.dataset.act || "") + " " + r.textContent)) || n[n.length - 1];
    n.forEach((r) => {
      r !== a && (r.classList.remove("primary", "btn--primary"), r.classList.add("btn--secondary"));
    });
  }
  e.querySelectorAll(".btn:not(.primary):not(.btn--primary):not(.btn--secondary)").forEach((a) => a.classList.add("btn--secondary"));
}
{
  const e = render;
  render = function () {
    const t = e.apply(this, arguments);
    try {
      dsTop();
    } catch (n) {
      console.warn(n);
    }
    return t;
  };
}
{
  const e = () =>
    document.querySelectorAll(".modal-bg:not(.ds-drawer)").forEach((t) => {
      const n = t.querySelector(".modal-h h3,.modal-h h2");
      n && /instellingen/i.test(n.textContent) && t.classList.add("ds-drawer");
    });
  new MutationObserver(e).observe(document.getElementById("modal") || document.body, { childList: !0, subtree: !1 });
}
{
  const e = confirmBox;
  confirmBox = function (t, n) {
    const a = e.apply(this, arguments);
    try {
      if (/verwijder|wissen|schrappen|annuleer|stopzetten|ongedaan|leegmaken/i.test(String(n || ""))) {
        const r = document.querySelector("#cfOk");
        r && (r.classList.remove("primary"), r.classList.add("btn--danger"));
      }
    } catch {}
    return a;
  };
}
document.addEventListener("click", (e) => {
  const t = e.target.closest(".modal-f .btn.primary,.modal-f .btn--primary");
  !t ||
    t.disabled ||
    setTimeout(() => {
      if (!t.isConnected) return;
      const n = t.innerHTML,
        a = t.textContent.trim();
      /^(opslaan|bewaren|toevoegen|aanmaken|versturen|verzenden|boeken|registreren)\b/i.test(a) &&
        ((t.disabled = !0),
        t.setAttribute("aria-busy", "true"),
        /^(opslaan|bewaren)$/i.test(a) &&
          (t.lastChild && t.lastChild.nodeType === 3 ? (t.lastChild.textContent = a + "…") : t.insertAdjacentText("beforeend", "…")),
        setTimeout(() => {
          t.isConnected && ((t.disabled = !1), t.removeAttribute("aria-busy"), (t.innerHTML = n));
        }, 1500));
    }, 0);
});
{
  const e = document.createElement("style");
  ((e.textContent = ".tabbar .on{color:var(--vbha-red)}"), document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent = `.top.page-header{flex-wrap:wrap}
.top>.ds-acties{display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end;align-items:center;margin-left:auto}
.top .ds-gear{width:var(--ctl-h,34px);min-width:34px;padding:0!important;justify-content:center}
@media (max-width:760px){.top>.ds-acties{flex:1 1 100%;margin-left:0}.top>.ds-acties>.btn{flex:1 1 40%;justify-content:center}.top.page-header{position:relative}.top>.ds-acties>.ds-gear{position:absolute;top:0;right:0;width:40px;flex:none}.top.page-header:has(.ds-gear)>div:not(.grow):not(.ds-acties){padding-right:48px}}`),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.id = "ds-extra"),
    (e.textContent = `
/* laadskelet */
.laad:not(.k){display:block;padding:24px 4px}
.laad:not(.k) .lader-c{display:none}
.laad:not(.k)::before,.laad:not(.k)::after{content:"";display:block;height:14px;border-radius:6px;background:var(--bg-subtle);margin:0 0 14px;animation:ds-puls 1.2s ease-in-out infinite}
.laad:not(.k)::before{width:55%;box-shadow:0 30px 0 0 var(--bg-subtle),0 60px 0 0 var(--bg-subtle)}
.laad:not(.k)::after{width:35%;margin-top:70px}
@keyframes ds-puls{0%,100%{opacity:1}50%{opacity:.45}}
@media (prefers-reduced-motion:reduce){.laad:not(.k)::before,.laad:not(.k)::after{animation:none}}
/* klikbare kerncijfers */
.ds-tlink{cursor:pointer;transition:border-color var(--t-fast)}
.ds-tlink:hover{border-color:var(--border-strong)}
.ds-tlink:focus-visible{outline:none;box-shadow:var(--focus-ring)}
.ds-tlink .lbl::after,.ds-tlink .stat-card__label::after{content:" ›";color:var(--text-muted)}
/* ongedaan maken in de melding onderaan */
.toast .ds-undo{margin-left:12px;padding:4px 10px;border-radius:6px;border:1px solid rgba(255,255,255,.35);background:none;color:inherit;font:600 13.5px var(--f-body);cursor:pointer}
.toast .ds-undo:hover{background:rgba(255,255,255,.12)}
/* iconen: één lijndikte */
.btn svg,.nav svg,.navdd svg,.tabs svg,.ka-tabs svg,.tile svg,.dsec-ic svg,.ml-row svg,.search svg,.search-field svg,.modal-h svg,.tabbar svg{stroke-width:1.8}
/* beheervensters: zachte velden */
.modal .fld input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=color]),.modal .fld select,.modal .fld textarea{background-color:var(--bg-subtle);border-color:transparent}
.modal .fld input:not([type=checkbox]):not([type=radio]):hover,.modal .fld select:hover,.modal .fld textarea:hover{border-color:var(--border-strong)}
.modal .fld input:focus,.modal .fld select:focus,.modal .fld textarea:focus{background-color:var(--bg-surface)}
.modal .fld input[readonly]{background-color:var(--bg-subtle);border-color:transparent}
/* lege lijsten: rustig en duidelijk */
.empty{padding:32px 16px;font-size:14.5px}
`),
    document.head.appendChild(e));
}
function dsTegels() {
  const e = [...document.querySelectorAll("#body .seg button, #body .seg a")];
  e.length &&
    document.querySelectorAll("#body .tile:not(a):not(.ds-tlink), #body .stat-card:not(a):not(.ds-tlink)").forEach((t) => {
      const n = (t.querySelector(".lbl,.stat-card__label") || {}).textContent;
      if (!n) return;
      const a = n.trim().toLowerCase(),
        r = e.find((o) => {
          const s = o.textContent.trim().toLowerCase();
          return s && s !== "alle" && s !== "alles" && (a === s || a.endsWith(" " + s));
        });
      r &&
        (t.classList.add("ds-tlink"),
        (t.tabIndex = 0),
        t.setAttribute("role", "button"),
        t.setAttribute("aria-label", n.trim() + ": toon de lijst"),
        (t._dsb = r));
    });
}
(document.addEventListener("click", (e) => {
  const t = e.target.closest(".ds-tlink");
  if (!t || !t._dsb || !t._dsb.isConnected) return;
  t._dsb.click();
  const n = t._dsb.closest(".seg");
  n &&
    setTimeout(
      () => n.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" }),
      60,
    );
}),
  document.addEventListener("keydown", (e) => {
    (e.key === "Enter" || e.key === " ") &&
      e.target.classList &&
      e.target.classList.contains("ds-tlink") &&
      (e.preventDefault(), e.target.click());
  }));
{
  const e = render;
  render = function () {
    const t = e.apply(this, arguments);
    try {
      dsTegels();
    } catch {}
    return t;
  };
}
const DS_UNDO_OK = new Set([
  "leden",
  "sponsors",
  "banket",
  "kinderfeest",
  "activiteiten",
  "vergaderingen",
  "regels",
  "templates",
  "mailings",
  "jaarleden",
]);
{
  const e = write;
  write = function (t, n, a, r) {
    const o = r && r.del && DS_UNDO_OK.has(t) && S[t] && S[t].get(n) ? JSON.parse(JSON.stringify(S[t].get(n))) : null,
      s = e.apply(this, arguments);
    return (
      o &&
        s &&
        typeof s.then == "function" &&
        s
          .then(() =>
            setTimeout(() => {
              const l = document.getElementById("toast");
              if (!l) return;
              l.hidden && toast("Verwijderd.");
              const d = document.createElement("button");
              ((d.type = "button"),
                (d.className = "ds-undo"),
                (d.textContent = "Ongedaan maken"),
                l.append(d),
                clearTimeout(toast.t),
                (toast.t = setTimeout(() => {
                  l.hidden = !0;
                }, 6500)),
                (d.onclick = async () => {
                  d.disabled = !0;
                  try {
                    (await e(t, n, stripId(o)), toast("Hersteld."));
                  } catch {
                    toast("Herstellen lukte niet.", !0);
                  }
                }));
            }, 0),
          )
          .catch(() => {}),
      s
    );
  };
}
document.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const t = document.activeElement;
  if (!(t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) && !document.querySelector("#modal .modal")) {
    if (e.key === "/") {
      const n = [...document.querySelectorAll("#body input[type=search],#body .search input,#body .search-field input")].find(
        (a) => a.offsetParent,
      );
      n && (e.preventDefault(), n.focus(), n.select && n.select());
    } else if (e.key === "n" || e.key === "N") {
      const n = document.querySelector("#main>.top .btn--primary,#main>.top .btn.primary");
      n && !n.disabled && n.offsetParent && (e.preventDefault(), n.click());
    }
  }
});
{
  const e = document.createElement("style");
  ((e.textContent = "@media (prefers-color-scheme:dark){.ik-b.on{color:var(--bg-page)!important}.fc-chip.on{color:var(--bg-page)}}"),
    document.head.appendChild(e));
}

{
  const e = render;
  render = function () {
    const t = e.apply(this, arguments);
    try {
    } catch {}
    return t;
  };
}
{
  const e = document.createElement("style");
  ((e.textContent = ".ds-leeg-b{margin-top:12px}"), document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.id = "ds-schaal"),
    (e.textContent = `
/* enkel op computer en tablet: op gsm blijven de gewone (grotere) maten, beter leesbaar en makkelijker aan te tikken */
@media (min-width:769px){
:root{--fs-title:23px;--fs-h2:16.5px;--fs-kpi:21px;--fs-table:13.5px;}
.page-header h1{font-size:var(--fs-title);font-weight:650}
.page-header__desc{font-size:13.5px;margin-top:2px}
.top.page-header{padding-bottom:var(--space-4)}
.stat-card,.tile{padding:12px 16px;gap:4px}
.stat-card__label,.tile .lbl{font-size:12.5px}
.stat-card__value,.tile .val{font-size:clamp(17px,1.55vw,var(--fs-kpi))!important;font-weight:650}
.stat-card__value--text{font-size:16px!important}
.stat-card__value small{font-size:13px}
.panel-h{padding:11px 16px;min-height:46px}.panel-h h2{font-size:14.5px}
.panel-b{padding:16px}
.dsec-h h2{font-size:var(--fs-h2)}
#nav a,#nav .navdd{font-size:13.5px;padding:12px 11px 10px}
.btn{font-size:13.5px;min-height:32px}.btn.sm{font-size:12.5px}.page-header .btn{min-height:34px}
.btn svg{width:15px;height:15px}
th,.data-table th{font-size:12px;padding-top:9px;padding-bottom:9px}
td,.data-table td{padding-top:9px;padding-bottom:9px}
.badge,.pill{font-size:11.5px;padding:1px 8px}
.tabs a,nav.tabs a,.ka-tabs button,.ka-tabs a{font-size:13.5px;padding:8px 11px}
.seg button,.seg a{font-size:13px;padding:0 10px}
.search-field input,.search input,.sel,.select-filter select{font-size:13.5px}
.modal-h h3{font-size:16px}
.filter-summary{font-size:12.5px}
}
`),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent = `:root{--geen:#9CA3AF}@media (prefers-color-scheme:dark){:root{--geen:#7E8188}}
.st-leg .st-r{background:var(--bg-subtle)!important;color:var(--text-primary)}.st-leg .st-rt b{color:var(--text-primary)}`),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent = `@media (max-width:640px){.tiles.three .tile,.tiles.six .tile{padding:10px 10px 11px}
.tiles.three .tile .lbl,.tiles.six .tile .lbl{font-size:11.5px}
.tiles.three .tile .val,.tiles.six .tile .val{font-size:clamp(13px,3.45vw,17px)!important;letter-spacing:-.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}}
@media (max-width:640px){.tile .val{overflow:hidden;text-overflow:ellipsis}}`),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent =
    "@media (max-width:359px){.tiles.three{grid-template-columns:repeat(2,minmax(0,1fr))!important}.tiles.three>.tile:first-child{grid-column:1/-1!important}.tiles.three .tile .val{font-size:16px!important}}"),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent = `.seg button,.seg a{justify-content:center;text-align:center}
@media (max-width:640px){.gb-li .pill.gb-rp{display:none}}
@media (max-width:860px){.mo-w{grid-template-columns:minmax(0,1fr)!important}.mo-w>*,.mo-zb>*,.mo-op>*{min-width:0;max-width:100%}.mo-zb{max-width:100%}.mo-mp{flex-wrap:wrap}.mo-ed [class*="tool"],.mo-ed .tb{flex-wrap:wrap}}`),
    document.head.appendChild(e));
}
const DS_UITLEG = [
  "Bij welke activiteit hielp dit lid",
  "Persoonlijke links zoals in de mails",
  "Elke activiteit is een tabblad",
  "Voeg zelf een blok toe",
  "Tik op ★ om de hoofdafbeelding",
  "Een helper die geen lid is",
  "Tik op een naam: je sms-app",
  "Deze tekst krijgt elke helper",
  "Elke aangevinkte sponsor krijgt",
  "Nodig bevriende vriendenkringen",
  "De naam van de vereniging en het rekeningnummer stel je in",
  "Transacties met categorie Sponsoring sinds",
  "Nieuwe verrichtingen worden automatisch opgehaald",
  "Kies de map voor",
  "Na het weghalen kan de ouder",
  "Vul het aantal personen in",
  "Een categorie verwijderen verandert niets",
  "Velden tussen accolades",
  "Velden zoals",
  "Of vul de gegevens hieronder zelf in",
  "Kies de transactie waarmee al betaald werd",
  "{termijn} wordt de betaaltermijn",
  "Je kan {naam}",
  "Boven dit bedrag wordt de betaal-QR-code",
  "Je kan er meerdere kiezen",
  "Eén regel per groep",
  "Voor de groep waarvoor de vriendenkring",
  "JPG of PNG",
  "Link naar een andere site",
  "van de breedte van de foto",
  "Velden: {voornaam}",
  "Duid aan wie er was",
  "Enkel voor een nieuwe sponsor",
  "Wie nog niet betaald heeft, krijgt automatisch",
  "Leden die het lidgeld van het gekozen werkjaar",
  "Duid alle shiften aan waarop",
  "Iedereen met de link kan de bestanden",
];
function dsUitleg(e) {
  (e || document).querySelectorAll("#main p.muted.small,#main .help,#modal p.muted.small,#modal .help,#modal p.muted").forEach((t) => {
    if (t.dataset.dsu) return;
    const n = t.textContent.trim();
    n && DS_UITLEG.some((a) => n.startsWith(a)) && ((t.dataset.dsu = "1"), (t.hidden = !0), (t.style.display = "none"));
  });
}
{
  const e = render;
  render = function () {
    const t = e.apply(this, arguments);
    try {
      dsUitleg();
    } catch {}
    return t;
  };
}
{
  const e = new MutationObserver(() => {
      try {
        dsUitleg(document.getElementById("modal"));
      } catch {}
    }),
    t = () => {
      const n = document.getElementById("modal");
      n ? e.observe(n, { childList: !0, subtree: !0 }) : setTimeout(t, 500);
    };
  t();
}
function dsBoekLijst() {
  if (route() !== "boekingen") return;
  const e = document.querySelector("#body>.bar"),
    t = document.getElementById("boekList");
  if (!e || !t || e.parentElement.classList.contains("data-panel")) return;
  const n = document.createElement("div");
  ((n.className = "data-panel ds-boek"), e.before(n), e.classList.add("toolbar", "filter-toolbar"), n.append(e, t));
}
{
  const e = render;
  render = function () {
    const t = e.apply(this, arguments);
    try {
      dsBoekLijst();
    } catch {}
    return t;
  };
}
{
  const e = document.createElement("style");
  ((e.textContent = `.ds-boek>.bar{margin:0}
.ds-boek #boekList>.panel{border:0;border-radius:0;box-shadow:none;margin:0;background:none}
.ds-boek #boekList>.panel>:first-child{border-top:1px solid var(--border-subtle,var(--line))}
#boekList th.chk,#boekList td.chk,#boekList .c-chk{display:none!important}`),
    document.head.appendChild(e));
}
function dsFacLijst() {
  const e = document.querySelector("#body>.bar.fc-bar");
  if (!e || e.parentElement.classList.contains("data-panel")) return;
  const t = e.nextElementSibling;
  if (!t || !(t.classList.contains("panel") || t.id === "inkL")) return;
  const n = document.createElement("div");
  ((n.className = "data-panel ds-boek ds-fac"), e.before(n), e.classList.add("toolbar", "filter-toolbar"), n.append(e, t));
}
{
  const e = render;
  render = function () {
    const t = e.apply(this, arguments);
    try {
      dsFacLijst();
    } catch {}
    return t;
  };
}
{
  const e = renderBody;
  renderBody = function () {
    const t = e.apply(this, arguments);
    try {
      (dsFacLijst(), dsBoekLijst());
    } catch {}
    return t;
  };
}
{
  const e = document.createElement("style");
  ((e.textContent = `.ds-fac>.panel{border:0!important;border-radius:0!important;box-shadow:none!important;margin:0!important;border-top:1px solid var(--border-subtle,var(--line))!important}
.ds-fac>#inkL{padding:12px 16px 16px;border-top:1px solid var(--border-subtle,var(--line))}`),
    document.head.appendChild(e));
}
function dsLijsten() {
  if (route() === "historiek") {
    const e = document.querySelector("#body .bar");
    if (e && !e.closest(".panel,.data-panel") && e.querySelector("#histQ")) {
      const t = [...document.querySelectorAll("#body .panel")].find((n) => {
        const a = n.querySelector(":scope>.panel-h>h2");
        return a && /Overzicht per jaar/.test(a.textContent);
      });
      if ((e.classList.add("toolbar", "filter-toolbar", "hist-zoek"), t)) t.querySelector(":scope>.panel-h").after(e);
      else {
        const n = document.createElement("div");
        ((n.className = "data-panel ds-lijst ds-zoek"), e.before(n), n.append(e));
      }
    }
    return;
  }
  document.querySelectorAll("#body .bar").forEach((e) => {
    if (e.closest(".data-panel,.modal,.ds-lijst") || !e.querySelector(".search input,input[type=search]")) return;
    const t = e.nextElementSibling;
    if (
      !t ||
      !(
        t.classList.contains("panel") ||
        (/List$/.test(t.id || "") &&
          ((t.firstElementChild && t.firstElementChild.classList.contains("panel")) || t.classList.contains("panel")))
      )
    )
      return;
    const a = document.createElement("div");
    ((a.className = "data-panel ds-lijst"), e.before(a), e.classList.add("toolbar", "filter-toolbar"), a.append(e, t));
  });
}
{
  const e = render;
  render = function () {
    const t = e.apply(this, arguments);
    try {
      dsLijsten();
    } catch {}
    return t;
  };
}
{
  const e = renderBody;
  renderBody = function () {
    const t = e.apply(this, arguments);
    try {
      dsLijsten();
    } catch {}
    return t;
  };
}
{
  const e = document.createElement("style");
  ((e.textContent = `.ds-lijst>.bar{margin:0}
.ds-lijst>.panel,.ds-lijst>[id]>.panel:first-child{border:0!important;border-radius:0!important;box-shadow:none!important;margin:0!important;background:none}
.ds-lijst>.panel,.ds-lijst>[id]{border-top:1px solid var(--border-subtle,var(--line))}
.ds-lijst>[id].panel{border-top:1px solid var(--border-subtle,var(--line))!important}
.ds-lijst .empty{padding:28px 16px}`),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent = `@media (max-width:760px){
.modal-f:not(:has(.btn:nth-of-type(3))){flex-wrap:nowrap}
.modal-f:not(:has(.btn:nth-of-type(3))) .btn{flex:1 1 0;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding-left:10px;padding-right:10px}
.modal-f:not(:has(.btn:nth-of-type(3))) .grow{display:none}}`),
    document.head.appendChild(e));
}
(function () {
  if (!("ontouchstart" in window)) return;
  const e = matchMedia("(max-width:760px)");
  let t = 0,
    n = 0,
    a = 0,
    r = 0,
    o = 0,
    s = 0,
    l = !1;
  addEventListener("hashchange", () => {
    if (a) {
      a--;
      return;
    }
    (t++, (n = t));
  });
  const d = (i) => {
      for (let p = i; p && p !== document.body; p = p.parentElement) {
        if (p.matches("input,textarea,select,[contenteditable],.leaflet-container,[data-noswipe],.kr-host,canvas")) return !0;
        const u = getComputedStyle(p);
        if ((u.overflowX === "auto" || u.overflowX === "scroll") && p.scrollWidth > p.clientWidth + 4) return !0;
      }
      return !1;
    },
    c = () => {
      const i = document.getElementById("modal");
      return (i && i.innerHTML.trim()) || document.querySelector(".nav-sheet.open,.sheet.open,.acct.open,[aria-modal=true]");
    };
  (addEventListener(
    "touchstart",
    (i) => {
      if (((l = !1), !e.matches || i.touches.length !== 1 || c())) return;
      const p = i.touches[0];
      p.clientX < 24 || p.clientX > innerWidth - 24 || d(i.target) || ((r = p.clientX), (o = p.clientY), (s = Date.now()), (l = !0));
    },
    { passive: !0 },
  ),
    addEventListener(
      "touchend",
      (i) => {
        if (!l) return;
        l = !1;
        const p = i.changedTouches[0],
          u = p.clientX - r,
          m = p.clientY - o;
        Date.now() - s > 650 ||
          Math.abs(u) < 90 ||
          Math.abs(u) < 2.2 * Math.abs(m) ||
          (u > 0 && t > 0 ? (t--, a++, history.back()) : u < 0 && t < n && (t++, a++, history.forward()));
      },
      { passive: !0 },
    ));
})();
{
  const e = document.createElement("style");
  ((e.textContent = `.modal .seg{display:flex;width:100%;box-sizing:border-box}
.modal .seg>button{flex:1 1 0;min-width:0;justify-content:center;text-align:center}
.seg.ks-soort,.seg.ks-deel{display:grid!important;width:100%;height:auto;min-height:var(--ctl-h)}
.seg.ks-soort{grid-template-columns:1fr 1fr}.seg.ks-deel{grid-template-columns:repeat(4,1fr)}`),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.id = "ds-maten"),
    (e.textContent = `

@media (max-width:768px){:root{}}
.btn,.page-header .btn{min-height:var(--ctl-h)!important}
.btn.sm{min-height:var(--ctl-sm)!important}
.seg{box-sizing:border-box}
.seg.ks-deel,.seg.ks-soort{height:var(--ctl-h)!important}
input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]):not([type=file]),select{min-height:var(--ctl-h)!important;box-sizing:border-box}
input.sm,select.sm{min-height:var(--ctl-sm)!important}`),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent = "@media (max-width:768px){#main.wrap.inner,.wrap.inner{}.main{padding-bottom:0!important}}"),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent =
    "@media (max-width:768px){.kr-t5{gap:8px!important}.kr-t5 .tile:not(.kr-pct){padding:10px 12px!important;min-width:0}.kr-t5 .tile:not(.kr-pct) .lbl{font-size:12.5px!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.kr-t5 .tile:not(.kr-pct) .val{font-size:20px!important;margin-top:2px}}"),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.id = "ds-meld"),
    (e.textContent = `
.panel.tbd{margin-top:0!important;margin-bottom:0!important}
.nmeld,.nmeld.dm-v{display:grid!important;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;column-gap:8px!important;row-gap:0!important;padding:0!important;overflow:hidden;background:var(--bg-surface,#fff)!important;border:2px solid var(--nm-c)!important;color:var(--text-primary,#18191C)!important;box-shadow:none!important;margin:0!important}


.nmeld::before{content:"";grid-column:1/-1;grid-row:1;align-self:stretch;background:var(--nm-h)}
.nmeld>*,.nmeld>.nm-body>*{position:relative;z-index:1}
.nmeld>.nm-ic{grid-column:1;grid-row:1;margin:10px 0 10px 14px;width:28px!important;height:28px!important;border-radius:8px!important;background:var(--nm-c)!important;color:#fff!important}
.nmeld>.nm-ic svg{width:16px!important;height:16px!important}
.nmeld>.nm-body{display:contents!important}
.nmeld>.nm-body>b{grid-column:2;grid-row:1;padding:12px 0;line-height:1.3;color:var(--nm-t)!important;font-size:15px!important;font-weight:650!important}
.nmeld>.nm-x{position:static!important;grid-column:3;grid-row:1;margin-right:8px;color:var(--nm-t)!important}
.nmeld:not(:has(>.nm-x))>.nm-body>b{grid-column:2/4;padding-right:14px}
.nmeld>.nm-body>:not(b){grid-column:1/-1;padding:0 16px;margin:0!important}
.nmeld>.nm-body>b+*{border-top:1px solid var(--border-subtle,#E2E3E5);padding-top:10px}
.nmeld>.nm-body>:not(b):last-child{padding-bottom:12px}
.nmeld>.nm-body>:not(b)+:not(b){padding-top:6px}
.nmeld .nm-i{background:var(--bg-surface,#fff)!important;border:1px solid var(--border-subtle,#E2E3E5)!important;color:var(--text-primary,#18191C)!important}
.nmeld .nm-i:hover{border-color:var(--nm-c)!important}
.nmeld .nm-i>span:not(.pill),.nmeld .nm-more,.nmeld .ns-s{color:var(--text-secondary,#6F7278)!important;opacity:1!important}
.nmeld+.nmeld{margin-top:0!important}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .nmeld{--nm-h:#2E2510;--nm-t:#F5DFA6}:root:not([data-theme="light"]) .nmeld.dm-v{--nm-h:#16233E;--nm-t:#A9C2F2}:root:not([data-theme="light"]) .nmeld.gd-m{--nm-h:#2E2710;--nm-t:#E3BE55}}
.btn.ks-knop{background:var(--bg-surface,#fff)!important;border:1px solid var(--border-subtle,#E2E3E5)!important;color:var(--text-primary,#18191C)!important;font-weight:600!important;box-shadow:none!important}
.btn.ks-knop svg{color:#168447!important;stroke:#168447!important}`),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent = `@media (max-width:768px){
.ink-pay{gap:12px!important}
.ink-pay .form{display:grid!important;grid-template-columns:1fr;gap:8px!important}
.ink-pay .form>.fld,.ink-pay .form>div{margin:0!important;min-width:0;grid-column:1/-1}
.ink-pay .form label{font-size:12.5px!important;margin:0 0 3px!important;color:var(--text-secondary,#6F7278)}
.ink-pay .ink-qr{gap:6px!important}
.ink-pay .ink-qc{width:120px!important;height:120px!important;min-height:0!important;padding:6px!important;box-sizing:border-box}
.ink-pay .ink-qc svg{width:100%!important;height:100%!important;display:block}
.ink-pay .ink-qc:has(.ink-qr-leeg){width:auto!important;height:auto!important;border:0!important;background:none!important;padding:0!important}
.ink-pay .ink-qr p{margin:0!important;font-size:12.5px}}`),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent = `@media (max-width:768px){
body{padding-bottom:calc(58px + env(safe-area-inset-bottom,0px))!important}
#main.wrap.inner,.wrap.inner{padding-bottom:12px!important}
.modal .ink-pay .form input:not([type=checkbox]):not([type=radio]){min-height:40px!important;height:40px!important;font-size:15px!important}}
/* dashboard: kopje van Te verwerken betalingen even hoog als dat van de meldingen */
.panel.tbd>.panel-h{padding:10px 14px!important;min-height:0!important}
.panel.tbd>.panel-h h2{font-size:15px!important;line-height:1.3;margin:0}
.panel.tbd .tbd-ic{width:28px!important;height:28px!important}`),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.id = "ds-tokens"),
    (e.textContent = `
:root{--bg-page:var(--vb-page)!important;--bg:var(--vb-page)!important;--bg-surface:var(--vb-surface)!important;--surface:var(--vb-surface)!important;
--bg-subtle:var(--vb-subtle)!important;--sunken:var(--vb-subtle)!important;--bg-hover:var(--vb-hover)!important;
--border-subtle:var(--vb-line)!important;--line:var(--vb-line)!important;--border-strong:var(--vb-line-strong)!important;--line-strong:var(--vb-line-strong)!important;
--text-primary:var(--vb-ink)!important;--ink:var(--vb-ink)!important;--text-secondary:var(--vb-sec)!important;--muted:var(--vb-sec)!important;--text-muted:var(--vb-muted)!important;
--vbha-red:var(--vb-red)!important;--vbha-red-deep:var(--vb-red-d)!important;--vbha-black:var(--vb-ink)!important;
--success:var(--vb-ok)!important;--success-soft:var(--vb-ok-soft)!important;--good:var(--vb-ok)!important;--good-soft:var(--vb-ok-soft)!important;
--warning:var(--vb-warn-ink)!important;--warning-soft:var(--vb-warn-soft)!important;--warn:var(--vb-warn-ink)!important;--warn-soft:var(--vb-warn-soft)!important;
--danger:var(--vb-err)!important;--danger-soft:var(--vb-err-soft)!important;--bad:var(--vb-err)!important;--bad-soft:var(--vb-err-soft)!important;
--info:var(--vb-info)!important;--info-soft:var(--vb-info-soft)!important;
--gold:var(--vb-goud)!important;--gold-soft:var(--vb-goud-soft)!important;--goud:var(--vb-goud)!important;
--silver:var(--vb-zilver)!important;--silver-soft:var(--vb-zilver-soft)!important;--zilver:var(--vb-zilver)!important;--bronze:var(--vb-brons)!important;--bronze-soft:var(--vb-brons-soft)!important;--brons:var(--vb-brons)!important;
--radius-sm:var(--vb-r-sm)!important;--radius-md:8px!important;--radius-lg:var(--vb-r)!important;--r:var(--vb-r-lg)!important;
--space-1:var(--vb-sp1)!important;--space-2:var(--vb-sp2)!important;--space-3:var(--vb-sp3)!important;--space-4:var(--vb-sp4)!important;--space-5:var(--vb-sp5)!important;--space-6:var(--vb-sp6)!important;
--ctl-h:var(--vb-ctl)!important;--ctl-h-sm:var(--vb-ctl-sm)!important;--ctl-sm:var(--vb-ctl-sm)!important;--t-fast:var(--vb-t)!important}
html,body{background:var(--vb-page)!important}
/* meldingen: zelfde component als .vb-melding */
.nmeld,.nmeld.dm-v{--nm-c:var(--vb-warn)!important;--nm-h:var(--vb-warn-soft)!important;--nm-t:var(--vb-warn-ink)!important;border-radius:var(--vb-r-lg)!important}
.nmeld.dm-v{--nm-c:var(--vb-info)!important;--nm-h:var(--vb-info-soft)!important;--nm-t:var(--vb-info-ink)!important}
.nmeld.gd-m{--nm-c:var(--vb-goud-line)!important;--nm-h:var(--vb-goud-soft)!important;--nm-t:var(--vb-goud)!important}
/* keuzeknoppen: zelfde component als .vb-keuze */
.seg{border:1px solid var(--vb-line)!important;background:var(--vb-subtle)!important;border-radius:11px!important;padding:var(--vb-seg-pad)!important;height:var(--vb-ctl)!important;min-height:var(--vb-ctl)!important;gap:3px!important}
.seg>button{border-radius:8px!important;color:var(--vb-ink)}
.seg>button.on,.seg>button[aria-pressed="true"],.seg>button[aria-checked="true"]{background:var(--vb-ink)!important;color:var(--vb-on-ink)!important;border-color:transparent!important}
/* statuslabels: zelfde component als .vb-status */
.badge--gold,.pill.goud,.st-goud{background:var(--vb-goud-soft)!important;color:var(--vb-goud)!important}
.badge--silver,.pill.zilver,.st-zilver{background:var(--vb-zilver-soft)!important;color:var(--vb-zilver)!important}
.badge--bronze,.pill.brons,.st-brons{background:var(--vb-brons-soft)!important;color:var(--vb-brons)!important}
.badge--success,.pill.good{background:var(--vb-ok-soft)!important;color:var(--vb-ok)!important}
.badge--warning,.pill.warn{background:var(--vb-warn-soft)!important;color:var(--vb-warn-ink)!important}
.badge--danger,.pill.bad{background:var(--vb-err-soft)!important;color:var(--vb-err-ink)!important}
.badge--info,.pill.info{background:var(--vb-info-soft)!important;color:var(--vb-info-ink)!important}`),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent = "#main .nmeld+.nmeld,#main .panel.tbd+.nmeld{margin-top:0!important}"), document.head.appendChild(e));
}
{
  const e = INST_TABS.findIndex((t) => t[0] === "regels");
  e >= 0 && INST_TABS.splice(e, 1);
}
(typeof NAV_ALIAS < "u" && (NAV_ALIAS.regels = "boekingen"),
  document.addEventListener(
    "click",
    (e) => {
      !e.target.closest('[data-act="finInst"]') ||
        route() !== "verwerken" ||
        (e.preventDefault(), e.stopImmediatePropagation(), (location.hash = "#regels"));
    },
    !0,
  ));
{
  const e = VIEWS.regels;
  e &&
    (VIEWS.regels = function () {
      const t = e.apply(this, arguments),
        n = t.body;
      return (
        (t.actions = '<a class="btn" href="#verwerken">← Te verwerken</a>' + (t.actions || "")),
        (t.body = function () {
          let a = String(n.apply(this, arguments));
          try {
            a = a.replace(instTabs("regels"), "");
          } catch {}
          return (typeof bkTabs == "function" ? bkTabs("verwerken") : "") + a;
        }),
        t
      );
    });
}
{
  const e = document.createElement("style");
  ((e.textContent = ".ik-p .ik-l,.ik-p .ik-l+.ik-g{display:none!important}"), document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent =
    "@media (max-width:768px){#main.wrap.inner,.wrap.inner{padding-bottom:4px!important}#main>:last-child,#main>div>:last-child,#main .dsec:last-child{margin-bottom:0!important}}"),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent = `@media (max-width:768px){
.modal .seg:not(.ks-deel):has(>button:nth-of-type(4)){display:grid!important;grid-template-columns:1fr 1fr;height:auto!important;row-gap:3px}
.modal .seg:not(.ks-deel):has(>button:nth-of-type(4))>button{min-height:calc(var(--vb-ctl) - 8px);white-space:nowrap}}`),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent = `@media (max-width:768px){
:has(>.seg[aria-label="Rekening of kas"]){display:flex!important;flex-wrap:wrap;gap:8px}
:has(>.seg[aria-label="Rekening of kas"])>select{flex:1 1 calc(50% - 4px);min-width:0;width:auto!important}
:has(>.seg[aria-label="Rekening of kas"])>:not(.seg):not(select){flex:1 1 100%}
.seg[aria-label="Rekening of kas"],.seg[aria-label="In of uit"]{display:inline-flex!important;width:auto!important;flex:1 1 auto;min-width:0;margin:0!important}
.seg[aria-label="Rekening of kas"]>button,.seg[aria-label="In of uit"]>button{flex:1 1 auto;min-width:0;padding:0 7px!important;font-size:13px!important;white-space:nowrap}}`),
    document.head.appendChild(e));
}
function kalTeller() {
  try {
    const e = jaarCfg(JAAR),
      t = Number(e.perDoos) || 100,
      n = Number(e.kalenderStock) || 0;
    if (!(n > 0)) return "";
    let a = 0,
      r = 0;
    for (const i of S.jaarleden.values())
      Number(i.jaar) === Number(JAAR) &&
        ((a += (Number(i.kalUitgevoerd) || 0) - (Number(i.kalTerugRest) || 0)), (r += Math.max(0, Number(i.kalOpgehaald) || 0)));
    const o = Number((S.config.get("kaart") || {}).openbaarMax) || 0;
    let s = Math.max(0, Math.round(a * t)),
      l = Math.round(n * t);
    (o > 0 && o < l && (l = o), (s = Math.max(0, Math.min(s, l - Math.round(r * t)))));
    const d = Math.min(100, (s / l) * 100),
      c = (i) => i.toLocaleString("nl-BE");
    return `<div class="panel kt-p"><div class="panel-b"><div class="kt-r"><span><b>${c(s)}</b> / ${c(l)} bedeeld</span><span class="kt-pc">${Math.round(d)}%</span></div><span class="kt-bar" aria-hidden="true"><i style="width:${d}%"></i></span></div></div>`;
  } catch {
    return "";
  }
}
{
  const e = VIEWS.kalfin;
  e &&
    (VIEWS.kalfin = function () {
      const t = e.apply(this, arguments),
        n = t.body;
      return (
        (t.body = function () {
          const a = String(n.apply(this, arguments)),
            r = kalTabs("kalfin"),
            o = a.indexOf(r);
          return o >= 0 ? a.slice(0, o + r.length) + kalTeller() + a.slice(o + r.length) : kalTeller() + a;
        }),
        t
      );
    });
}
{
  const e = document.createElement("style");
  ((e.textContent = `.kt-p{margin-bottom:var(--space-4,16px)}.kt-p .panel-b{padding:12px 16px!important}.kt-r{display:flex;justify-content:space-between;align-items:baseline;gap:12px;font-size:14px;color:var(--text-secondary)}
.kt-r b{font-size:20px;font-weight:700;color:var(--text-primary);font-variant-numeric:tabular-nums}.kt-pc{font-weight:600;color:var(--text-primary)}
.kt-bar{display:block;height:6px;border-radius:99px;background:var(--bg-subtle);margin-top:8px;overflow:hidden}.kt-bar i{display:block;height:100%;border-radius:99px;background:var(--vb-ok)}`),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent = "#main :has(>.ks-knop){gap:16px!important}#main :has(>.ks-knop)>*{margin-top:0!important;margin-bottom:0!important}"),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent = "#main :has(>.kt-p){gap:12px!important}#main :has(>.kt-p)>:not(nav){margin-top:0!important;margin-bottom:0!important}"),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent = ".kr-t5 .tile.kr-pct{display:none!important}.kr-t5{grid-template-columns:repeat(3,minmax(0,1fr))!important}"),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent =
    "#main :has(>.kr-tg){gap:12px!important}#main :has(>.kr-tg)>:not(nav){margin-top:0!important;margin-bottom:0!important}.kr-tg .tiles{margin:0!important}"),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent = `
.nmeld>.nm-body>.nm-l{display:flex!important;flex-direction:column!important;gap:0!important;padding:0!important}
.nmeld>.nm-body>b+.nm-l{border-top:1px solid var(--vb-line)}
.nmeld .nm-l>.nm-i{position:relative;display:block!important;width:100%;box-sizing:border-box;padding:10px 60px 10px 16px!important;margin:0!important;border:0!important;border-radius:0!important;background:none!important;color:var(--vb-ink)!important;text-align:left;font:400 14.5px/1.35 inherit;font-family:inherit;text-decoration:none;cursor:pointer}
.nmeld .nm-l>.nm-i+.nm-i{border-top:1px solid var(--vb-line)!important}
.nmeld .nm-l>.nm-i>b{font-weight:650}
.nmeld .nm-l>.nm-i>span:not(.pill){display:block;margin-top:1px;font-size:12.5px!important;color:var(--vb-sec)!important;white-space:normal}
.nmeld .nm-l>.nm-i::after{content:"";position:absolute;right:14px;top:50%;transform:translateY(-50%);width:var(--vb-ctl-sm);height:var(--vb-ctl-sm);box-sizing:border-box;border:1px solid var(--vb-line-strong);border-radius:8px;background:var(--vb-surface) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2318191C' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M9.5 6l6 6-6 6'/%3E%3C/svg%3E") center/18px no-repeat;transition:border-color var(--vb-t)}
.nmeld .nm-l>.nm-i:hover::after{border-color:var(--vb-ink)}
.nmeld .nm-l>.nm-i:focus-visible{outline:2px solid var(--vb-ink);outline-offset:-2px}
.nmeld .nm-l>.nm-more{padding:8px 16px;border-top:1px solid var(--vb-line)}
.nmeld>.nm-body>.nm-l:last-child{padding-bottom:0!important}`),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent = `.tbd-r .btn svg{display:none!important}
.tbd-r .btn{min-height:var(--vb-ctl-sm)!important;height:var(--vb-ctl-sm);padding:0 12px!important;border:1px solid var(--vb-line-strong)!important;border-radius:8px!important;background:var(--vb-surface)!important;font-size:13.5px!important;font-weight:500!important;color:var(--vb-ink)!important;gap:0!important}
.tbd-r .btn:hover{border-color:var(--vb-ink)!important}
/* betalen: subtiel knopje met enkel het icoon (zoals het pijltje bij de meldingen) */
.tbd-r .btn.tbd-ico{width:var(--vb-ctl-sm);padding:0!important;justify-content:center}.tbd-r .btn.tbd-ico svg{display:block!important;width:18px;height:18px;margin:0!important}.tbd-r .btn.tbd-ico>span{display:none}`),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent =
    ".ds-lijst.ds-zoek{margin-bottom:16px}.ds-lijst.ds-zoek>.bar{border-bottom:0!important}.panel>.bar.hist-zoek{margin:0!important;padding:12px 16px!important;border-bottom:1px solid var(--vb-line)!important;background:none!important}.panel>.bar.hist-zoek .search{flex:1 1 auto}"),
    document.head.appendChild(e));
}
UI.kfTab = UI.kfTab || "ins";
function kfTabsZet() {
  if (route() !== "kinderfeest") {
    document.body.removeAttribute("data-kft");
    return;
  }
  const e = document.getElementById("body");
  if (!e) return;
  if (!!!e.querySelector(".kcd")) {
    (document.body.removeAttribute("data-kft"), e.querySelector(".kf-tabs")?.remove());
    return;
  }
  (e.querySelector(".kf-tabs") ||
    e.insertAdjacentHTML(
      "afterbegin",
      '<nav class="tabs kf-tabs" aria-label="Kinderfeest"><a href="#kinderfeest" data-kft="ins">Inschrijvingen</a><a href="#kinderfeest" data-kft="cad">Cadeaus</a></nav>',
    ),
    e.querySelectorAll(".kf-tabs a").forEach((a) => {
      (a.classList.toggle("on", a.dataset.kft === UI.kfTab), a.setAttribute("aria-current", a.dataset.kft === UI.kfTab ? "page" : "false"));
    }),
    document.body.setAttribute("data-kft", UI.kfTab));
  const n = e.querySelector(".kcd");
  if (n && !n.dataset.kfo) {
    n.dataset.kfo = "1";
    const a = n.querySelector(":scope>.panel-h"),
      r = n.querySelector(":scope>.panel-b"),
      o = r && r.querySelector(":scope>.kcd-t"),
      s = e.querySelector(".kf-tabs");
    if (a) {
      const l = document.createElement("div");
      ((l.className = "kf-act"), a.querySelectorAll(".btn,.pill").forEach((i) => l.append(i)));
      const d =
        l.querySelector('[data-kfc="bestel"],[data-kfc="lijst"]') ||
        [...l.querySelectorAll(".btn")].find((i) => /Bestellijst/.test(i.textContent));
      (d && (d.classList.add("primary", "btn--primary"), l.append(d)), (a.hidden = !0));
      const c = document.querySelector("#main .ds-acties");
      (document.querySelectorAll("#main .ds-acties>.kf-act").forEach((i) => i.remove()), c ? c.prepend(l) : s && s.after(l));
    }
    if (r && o) {
      const l = document.createElement("div");
      ((l.className = "data-panel kcd-lijst"), [...r.children].filter((d) => d !== o).forEach((d) => l.append(d)), r.append(l));
    }
  }
}
function kfTegelBreed() {
  document.querySelectorAll("#body .tiles").forEach((e) => {
    const t = [...e.children].filter((n) => n.offsetParent);
    e.classList.toggle("kf-een", t.length === 1);
  });
}
document.addEventListener("click", (e) => {
  const t = e.target.closest(".kf-tabs a[data-kft]");
  t && (e.preventDefault(), (UI.kfTab = t.dataset.kft), kfTabsZet(), kfTegelBreed());
});
{
  const e = render;
  render = function () {
    const t = e.apply(this, arguments);
    try {
      (kfTabsZet(), kfTegelBreed());
    } catch {}
    return t;
  };
}
{
  const e = renderBody;
  renderBody = function () {
    const t = e.apply(this, arguments);
    try {
      (kfTabsZet(), kfTegelBreed());
    } catch {}
    return t;
  };
}
addEventListener("hashchange", () => {
  try {
    kfTabsZet();
  } catch {}
});
{
  const e = document.createElement("style");
  ((e.textContent = `
body[data-kft="ins"] #body>:not(.kf-tabs):has(.kcd),body[data-kft="ins"] #body>.kcd{display:none!important}
body[data-kft="cad"] #body>:not(.kf-tabs):not(.kf-act):not(.kcd):not(:has(.kcd)){display:none!important}`),
    document.head.appendChild(e));
}
{
  const e = kfTable;
  kfTable = function (t, n, a) {
    const r = ctx(),
      o = typeof kfcPaneel == "function" && !!kfcPaneel(),
      s = (k) => (k == null ? "" : eur(k).replace(",00", "")),
      l = (k) => {
        try {
          return kfcBudget(k.geb, k);
        } catch {
          return { bedrag: null };
        }
      },
      d = () => (typeof kfVbKost == "function" ? kfVbKost() : null),
      c = { GOUD: 4, ZILVER: 3, BRONS: 2, BASIS: 1, GEEN: 0 },
      i = (k) => {
        const z = kfLidVan(k.lid),
          w = k.kinderen || [],
          N = z && r.rows && r.rows.get(z.id),
          q = N ? N.statusNu : null;
        let F = 0,
          C = !1;
        const K = w
          .map((P) => {
            const W = kfLeeftijd(P.geb, a.datum),
              R = l(P),
              Y = R.vbha ? (R.bedrag != null ? Number(R.bedrag) : d()) : null;
            return (
              R.vbha ? ((C = !0), Y != null && (F += Y)) : R.bedrag != null && (F += Number(R.bedrag) || 0),
              `<span class="kf-k${W != null && W > a.leeftijd ? " oud" : ""}">${esc(P.naam)}<span>${W == null ? "?" : W + " j"}</span>${R.vbha ? `<span class="kf-b">VBHA${Y != null ? " " + s(Y) : ""}</span>` : R.bedrag != null ? `<span class="kf-b">${s(R.bedrag)}</span>` : ""}</span>`
            );
          })
          .join("");
        return { l: z, kids: w, st: q, tot: F, vb: C, kh: K };
      },
      p = UI.kfSort || { k: "naam", d: 1 },
      u = new Map(t.map((k) => [k, i(k)])),
      m = (k) => (p.k === "status" ? (c[String(u.get(k).st || "").toUpperCase()] ?? -1) : p.k === "budget" ? u.get(k).tot : norm(k.lid));
    t = t.slice().sort((k, z) => {
      const w = m(k),
        N = m(z);
      return (w < N ? -1 : w > N ? 1 : 0) * p.d || norm(k.lid).localeCompare(norm(z.lid));
    });
    const h = (k, z, w) =>
        `<th${w ? ` class="${w}"` : ""}><button type="button" class="kf-sort${p.k === k ? " on" : ""}" data-kfs="${k}" aria-label="Sorteren op ${z.toLowerCase()}">${z}<span aria-hidden="true">${p.k === k ? (p.d > 0 ? "▲" : "▼") : "↕"}</span></button></th>`,
      f = KFQ ? "Geen inschrijvingen gevonden." : "Nog geen inschrijvingen voor " + JAAR + ".",
      g = (k) =>
        `${u.get(k).l ? "" : ' <span class="pill warn">niet in ledenlijst</span>'}${n[norm(k.email)] > 1 ? ' <span class="pill warn">mogelijk dubbel</span>' : ""}`;
    return (
      `<div class="mlist" role="list">${
        t
          .map((k) => {
            const z = u.get(k);
            return `<div class="ml-row kfc-row" role="listitem"><button type="button" class="kfc-open" data-act="kfToon" data-id="${esc(k.id)}"><span class="ml-m"><span class="ml-n"><b>${esc(k.lid)}</b>${g(k)}</span>
      <span class="ml-s kf-ms">${z.kh || "geen kinderen"}</span></span><span class="pm-tot"><b>${z.tot ? s(z.tot) : z.vb ? "VBHA" : "–"}</b>${z.st && typeof medal == "function" ? `<small>${medal(z.st)}</small>` : ""}</span></button>${o ? "" : typeof kfcVink == "function" ? kfcVink(k) : ""}</div>`;
          })
          .join("") || `<div class="empty">${f}</div>`
      }</div>` +
      `<table class="rcards dsk-only kf-tab"><thead><tr>${h("naam", "Naam")}${h("status", "Status")}<th>Kinderen en budget</th>${h("budget", "Budget", "num")}${o ? "" : "<th>Cadeaus</th>"}</tr></thead><tbody>
    ${
      t
        .map((k) => {
          const z = u.get(k);
          return `<tr class="click" data-act="kfToon" data-id="${esc(k.id)}"><td><b>${esc(k.lid)}</b>${g(k)}</td>
      <td>${z.st && typeof medal == "function" ? medal(z.st) : ""}</td><td><div class="kf-kl">${z.kh}</div></td>
      <td class="num nowrap"><b>${z.tot ? s(z.tot) : z.vb ? "VBHA" : "–"}</b></td>${o ? "" : `<td>${typeof kfcVink == "function" ? kfcVink(k) : ""}</td>`}</tr>`;
        })
        .join("") || `<tr><td colspan="5" class="empty">${f}</td></tr>`
    }</tbody></table>`
    );
  };
}
document.addEventListener(
  "click",
  (e) => {
    const t = e.target.closest("[data-kfs]");
    if (!t) return;
    (e.preventDefault(), e.stopPropagation());
    const n = t.dataset.kfs,
      a = UI.kfSort || { k: "naam", d: 1 };
    ((UI.kfSort = { k: n, d: a.k === n ? -a.d : n === "naam" ? 1 : -1 }), renderBody());
  },
  !0,
);
{
  const e = document.createElement("style");
  ((e.textContent =
    ".kf-sort{all:unset;cursor:pointer;display:inline-flex;align-items:center;gap:4px;font:inherit;color:inherit}.kf-sort span{font-size:10px;opacity:.45}.kf-sort.on span{opacity:1}.kf-sort:focus-visible{outline:2px solid var(--vb-ink);outline-offset:2px;border-radius:4px}th.num .kf-sort{flex-direction:row}.kfc-row .pm-tot small .medal{font-size:11px}"),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent =
    ".kf-k .kf-b{margin-left:6px;padding-left:6px;border-left:1px solid var(--vb-line);color:var(--vb-ink);font-weight:600;font-variant-numeric:tabular-nums}.kf-tab td .medal{white-space:nowrap}"),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent = `.kf-tabs{display:flex;align-items:flex-end}.kf-tabs .kf-act{margin-left:auto;display:flex;gap:8px;align-items:center;padding-bottom:6px}
body:not([data-kft="cad"]) .kf-tabs .kf-act{display:none}
.panel.kcd{background:none!important;border:0!important;box-shadow:none!important;overflow:visible!important}.panel.kcd>.panel-b{padding:0!important}
.panel.kcd .kcd-t{margin:0 0 12px!important}.kcd-lijst{background:var(--vb-surface);border:1px solid var(--vb-line);border-radius:var(--vb-r-lg);overflow:hidden;padding:12px 16px 0}
.kf-k>.kf-b{all:unset;margin-left:6px;padding-left:6px;border-left:1px solid var(--vb-line);font-size:12.5px;font-weight:600;color:var(--vb-ink);font-variant-numeric:tabular-nums}
@media (max-width:768px){.kf-tabs{flex-wrap:wrap}.kf-tabs .kf-act{width:100%;margin:6px 0 0;padding-bottom:8px}.kf-tabs .kf-act .btn{flex:1}}`),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent =
    ".kcd-lijst{padding:0!important}.kcd-lijst>.kc-zb{padding:12px 16px!important;margin:0!important}.kcd-lijst>.kc-l{border:0!important;border-radius:0!important;margin:0!important;border-top:1px solid var(--vb-line)!important}"),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent =
    "@media (max-width:768px){.kf-tabs{flex-wrap:wrap!important;overflow:visible!important}.kf-tabs .kf-act{flex:1 1 100%;order:2}}"),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent = `#body>.kf-act{display:flex;justify-content:flex-end;gap:8px;margin:-48px 0 14px auto;width:max-content;max-width:100%;position:relative;z-index:1}
body:not([data-kft="cad"]) #body>.kf-act{display:none!important}
@media (max-width:768px){#body>.kf-act{margin:0 0 12px;width:auto}#body>.kf-act .btn{flex:1 1 0;min-width:0}}`),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent = `.ds-acties>.kf-act{display:contents}
body[data-kft="cad"] .ds-acties>:not(.kf-act):not(.iconbtn){display:none!important}
body:not([data-kft="cad"]) .ds-acties>.kf-act{display:none!important}`),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent = `/* audit: sectiekop op smalle schermen, klikdoel ≥24px */
.dsec-h>.btn{flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dsec-h>h2{min-width:0}
.sh-tm{min-width:24px;min-height:24px}`),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent = `/* status leden op gsm: compacte rijen (naam · aantal · %) */
@media (max-width:640px){.st-donut .st-leg{gap:6px!important}
.st-leg .st-r{flex-direction:row!important;align-items:center!important;justify-content:space-between;gap:8px!important;padding:6px 10px!important;min-height:36px!important}
.st-leg .st-rt{justify-content:flex-start!important;gap:6px;font-size:13px!important}.st-leg .st-rt b{font-size:14.5px!important}
.st-leg .st-rb{gap:0!important}.st-leg .st-rb i{display:none!important}.st-leg .st-rb small{width:auto!important;font-size:11.5px!important}
.st-donut svg{width:128px!important;height:128px!important}}`),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent = `
.nmeld .nm-l>.nm-i.has-go::after{display:none!important}.nmeld .nm-l>.nm-i.has-go{min-height:calc(var(--vb-ctl-sm) + 20px);display:flex!important;flex-direction:column;justify-content:center;align-items:flex-start!important;text-align:left!important}
.nmeld .nm-l>.nm-i>.nm-go{position:absolute;right:16px;top:50%;transform:translateY(-50%);display:flex!important;align-items:center;justify-content:center;width:var(--vb-ctl-sm);height:var(--vb-ctl-sm);box-sizing:border-box;margin:0!important;padding:0!important;line-height:0;border:1px solid var(--vb-line-strong);border-radius:8px;background:var(--vb-surface);color:var(--vb-ink);transition:border-color var(--vb-t)}
.nmeld .nm-l>.nm-i:hover>.nm-go{border-color:var(--vb-ink)}
.nmeld .nm-l>.nm-i>.nm-go svg{width:18px!important;height:18px!important;margin:0!important;display:block!important;fill:none!important;stroke:currentColor!important;stroke-width:1.8!important;stroke-linecap:round;stroke-linejoin:round}.nmeld .nm-l>.nm-i>.nm-go svg *{fill:none!important;stroke:currentColor!important;stroke-width:1.8!important}
.tbd-r .btn.tbd-ico{margin-right:0!important}`),
    document.head.appendChild(e));
  const t = () =>
    document.querySelectorAll(".nmeld").forEach((n) => {
      const a = n.querySelector(".nm-ic svg");
      a &&
        n.querySelectorAll(".nm-l>.nm-i:not(.has-go)").forEach((r) => {
          const o = document.createElement("span");
          ((o.className = "nm-go"),
            o.setAttribute("aria-hidden", "true"),
            o.appendChild(a.cloneNode(!0)),
            r.appendChild(o),
            r.classList.add("has-go"));
        });
    });
  (new MutationObserver(() => t()).observe(document.documentElement, { childList: !0, subtree: !0 }), t());
}
{
  const e = document.createElement("style");
  ((e.textContent = `
.nmeld .nm-l>.nm-i.has-go{min-height:0!important;padding:10px 60px 10px 16px!important;gap:0!important}
.nmeld .nm-l>.nm-i>b{margin:0!important;font-size:14.5px!important;font-weight:650!important;line-height:22px!important}
.nmeld .nm-l>.nm-i>span:not(.nm-go):not(.pill){margin:0!important;font-size:12.5px!important;line-height:1.5!important}
.nmeld .nm-l>.nm-i.has-go:not(:has(>span:not(.nm-go):not(.pill))){min-height:54px!important}
.tbd-r .btn.tbd-ico svg,.tbd-r .btn.tbd-ico svg *{stroke-width:1.5!important}
.nmeld .nm-l>.nm-i>.nm-go svg,.nmeld .nm-l>.nm-i>.nm-go svg *{stroke-width:1.6!important}`),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent = `
.tbd-r .tbd-n>b,.nmeld .nm-l>.nm-i>b{line-height:18px!important;margin:0!important}
.tbd-r .tbd-n>span,.nmeld .nm-l>.nm-i>span:not(.nm-go):not(.pill){line-height:16px!important;margin:0!important}
.tbd-r .tbd-n{gap:0!important}
.tbd-r,.nmeld .nm-l>.nm-i.has-go{padding-top:9px!important;padding-bottom:9px!important}`),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent = `
.nmeld .nm-l>.nm-i>span.nm-go{color:var(--vb-ink)!important;border:1px solid var(--vb-line-strong)!important;background:var(--vb-surface)!important;font-size:0!important}
.tbd-r .btn.tbd-ico{color:var(--vb-ink)!important;border:1px solid var(--vb-line-strong)!important;background:var(--vb-surface)!important}`),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent = `@media (max-width:760px){
#main .ds-acties{flex-wrap:wrap!important}
#main .ds-acties>.btn:not(.iconbtn){flex:1 1 140px!important;width:auto!important;min-width:0!important;padding-inline:10px!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}}`),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent =
    "@media (max-width:360px){#main .ds-acties>.btn:not(.iconbtn){font-size:13.5px!important;padding-inline:6px!important;gap:5px!important}#main .ds-acties>.btn:not(.iconbtn)>svg{display:none!important}}"),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent = `
.kr-search{padding:0 12px!important;height:var(--vb-ctl)!important;min-height:0!important;box-sizing:border-box!important;border-radius:var(--vb-r)!important}
.kr-search input{height:100%!important;min-height:0!important;padding:0!important;border:0!important;background:transparent!important;box-shadow:none!important;outline:none!important;font-size:inherit}`),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent = `
.kfk-r{padding:8px 16px!important;gap:10px!important}
.kfk-r>div{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}
.kfk-r>div>b{display:inline!important;font-size:14.5px}
.kfk-r>div>small{display:inline!important;margin:0!important;font-size:13px}
#main .tiles>.tile:only-child,#main .tiles.kf-een>.tile{grid-column:1/-1;flex:1 1 100%;max-width:none}`),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent = `@media (max-width:760px){
.kcd-sh{flex-wrap:wrap}.kcd-sh>h4{flex:1 1 100%}
.kcd-shb{display:flex!important;flex:1 1 100%;gap:8px;flex-wrap:nowrap!important}
.kcd-shb>.btn,.kcd-shb>button,.kcd-shb>span{flex:1 1 0!important;min-width:0!important;width:auto!important;justify-content:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding-inline:8px!important}
#main .ds-acties>.kf-act{display:flex!important;flex:1 1 100%!important;gap:8px}
#main .ds-acties>.kf-act>.btn{flex:1 1 0!important;min-width:0!important;justify-content:center}}`),
    document.head.appendChild(e));
}
function bkMenuTxt(e) {
  return /veg/i.test(String(e || "")) ? "Vegetarisch" : e ? "Vlees en vis" : "";
}
function bkMenuDuo(e) {
  if (e.groep) {
    const a = bkN(e),
      r = bkGroepVeg(e);
    return [a - r ? "Vlees en vis ×" + (a - r) : "", r ? "Vegetarisch ×" + r : ""].filter(Boolean).join(" + ");
  }
  const t = bkMenuTxt(e.menu1) || "?";
  if (e.personen !== 2) return t;
  const n = e.menu2 ? bkMenuTxt(e.menu2) : "?";
  return t === n ? t + " ×2" : t + " + " + n;
}
{
  const e = { GOUD: 4, ZILVER: 3, BRONS: 2, BASIS: 1, GEEN: 0 };
  ((bkTable = function () {
    const t = norm(UI.bkQ || ""),
      n = UI.bkF || "alle",
      a = ctx();
    let r = bkRows();
    (t && (r = r.filter((i) => norm([i.r.naam, i.r.opmerking, i.r.menu1, i.r.menu2].join(" ")).includes(t))),
      n === "open"
        ? (r = r.filter((i) => !i.p.ok))
        : n === "ok"
          ? (r = r.filter((i) => i.p.ok))
          : n === "veg" && (r = r.filter((i) => i.r.menu1 === "Vegetarisch" || (i.r.personen === 2 && i.r.menu2 === "Vegetarisch"))),
      r.forEach((i) => {
        const p = i.lid && a.rows && a.rows.get(i.lid.id);
        ((i.st = i.r.status || (p ? p.statusNu : null)),
          (i.teg = (Array.isArray(i.r.tegoed) ? i.r.tegoed : []).reduce((u, m) => u + (Number(m.bedrag) || 0), 0)));
      }));
    const o = UI.bkSort || "naam",
      s = UI.bkDir || 1,
      l = (i, p) => (i.r.naam || "").localeCompare(p.r.naam || "", "nl");
    o === "cat"
      ? (r = [...r].sort(
          (i, p) => String((i.lid && i.lid.categorie) || "~").localeCompare(String((p.lid && p.lid.categorie) || "~"), "nl") * s || l(i, p),
        ))
      : o === "status"
        ? (r = [...r].sort(
            (i, p) => ((e[String(i.st || "").toUpperCase()] ?? -1) - (e[String(p.st || "").toUpperCase()] ?? -1)) * -s || l(i, p),
          ))
        : o === "bedrag"
          ? (r = [...r].sort((i, p) => (i.due - p.due) * -s || l(i, p)))
          : (r = [...r].sort((i, p) => l(i, p) * s));
    const d = (i, p, u) =>
      `<th${u ? ` class="${u}"` : ""}><button type="button" class="thsort" data-bksort="${i}" title="Sorteren op ${p.toLowerCase()}">${p} <span>${o === i ? (s > 0 ? "▲" : "▼") : ""}</span></button></th>`;
    return (
      `<div class="mlist bk-ml" role="list">${
        r
          .map((i) => {
            const p = i.r,
              u = p.personen === 2,
              m = p.groep
                ? '<span class="pill neutral">Vriendenkring</span>'
                : i.p.ok
                  ? '<span class="pill ok">Betaald</span>'
                  : i.p.deel
                    ? '<span class="pill warn">Deels</span>'
                    : '<span class="pill nok">Open</span>';
            return `<button type="button" class="ml-row bk-row" role="listitem" data-act="bkToon" data-id="${esc(p.id)}"><span class="ml-m">
      <span class="ml-n"><b>${esc(p.naam)}</b>${i.lid || p.groep ? "" : ' <span class="pill warn">niet in ledenlijst</span>'}</span>
      <span class="ml-s">${p.groep ? bkN(p) + " personen" : u ? "Met partner" : "Alleen"}${i.lid && i.lid.categorie ? " · " + esc(i.lid.categorie) : ""} · ${esc(bkMenuDuo(p))}</span>
      ${p.opmerking ? `<span class="bk-opm">${esc(p.opmerking)}</span>` : ""}</span>
      <span class="ml-r bk-r"><b>${eur(i.due)}</b>${m}</span></button>`;
          })
          .join("") || '<div class="empty">Nog geen inschrijvingen.</div>'
      }</div>` +
      `<div class="tw dsk-only"><table class="rcards bk-tab"><thead><tr>${d("naam", "Naam")}${d("status", "Status")}<th>Formule</th>${d("cat", "Categorie")}<th>Menu</th><th>Opmerking</th>${d("bedrag", "Bedrag", "num")}<th>Betaling</th></tr></thead><tbody>
  ${
    r
      .map((i) => {
        const p = i.r,
          u = esc(bkMenuDuo(p)),
          m = p.groep
            ? '<span class="pill neutral" title="Kosten ten laste van de vriendenkring">Vriendenkring</span>'
            : i.p.ok
              ? `<span class="pill ok" title="${esc(i.p.bron)}">Betaald</span>`
              : i.p.deel
                ? `<span class="pill warn" title="${esc(i.p.bron)}">Deels: ${eur(i.p.bedrag)}</span>`
                : '<span class="pill nok">Open</span>',
          h = p.korting > 0 && p.prijsPP != null && p.prijsPP !== "" && num(p.prijsPP) < num(bkCfg().prijs) - 0.005,
          f = [i.teg > 0 ? `${eur(i.teg)} tegoed ingewisseld` : ""].filter(Boolean).join(" · ");
        return `<tr class="click" data-act="bkToon" data-id="${esc(p.id)}"><td><b>${esc(p.naam)}</b>${i.lid || p.groep ? "" : '<div class="small muted">niet gevonden in ledenlijst</div>'}</td><td class="nowrap">${i.st && typeof medal == "function" ? medal(i.st) : '<span class="muted">–</span>'}</td><td class="nowrap">${p.groep ? bkN(p) + " personen" : p.personen === 2 ? "Met partner" : "Alleen"}</td><td class="nowrap">${p.groep ? "Gasten" : i.lid && i.lid.categorie ? esc(i.lid.categorie) : '<span class="muted">–</span>'}</td><td>${u}</td><td class="trunc">${esc(p.opmerking || "")}</td><td class="num nowrap">${eur(i.due)}${f ? `<div class="small muted bk-sub">${f}</div>` : ""}</td><td>${m}</td></tr>`;
      })
      .join("") ||
    '<tr><td colspan="8" class="empty">Nog geen inschrijvingen' + (t || n !== "alle" ? " voor deze filter" : "") + ".</td></tr>"
  }
  </tbody></table></div>`
    );
  }),
    document.addEventListener(
      "click",
      (t) => {
        const n = t.target.closest("[data-bksort]");
        if (!n) return;
        const a = n.dataset.bksort,
          r = UI.bkSort || "naam";
        UI.bkDir = r === a ? -(UI.bkDir || 1) : 1;
      },
      !0,
    ));
}
{
  const e = document.createElement("style");
  ((e.textContent = `
.modal .vga-r>.seg.vga-s{flex:0 0 auto!important;width:auto!important;display:inline-grid!important;grid-auto-flow:column;grid-auto-columns:1fr}
.modal .vga-r>.seg.vga-s>button{padding:0 12px!important;white-space:nowrap}
.modal .vga-r .vga-n{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
@media (max-width:520px){.modal .vga-r{flex-wrap:wrap}.modal .vga-r .vga-n{flex:1 1 100%}.modal .vga-r>.seg.vga-s{flex:1 1 100%!important;width:100%!important}}`),
    document.head.appendChild(e));
}
for (const e of ["kalfin", "kalcontrole"]) {
  const t = VIEWS[e];
  if (!t) continue;
  const n = function () {
    const a = t.apply(this, arguments),
      r = (S.config.get("kaart") || {}).aan !== !1;
    return (
      /href="\/kaart"/.test(String(a.actions || "")) ||
        (a.actions =
          `<a class="btn" href="/kaart" target="_blank" rel="noopener" title="Openbare kaart openen (${r ? "actief" : "niet actief"})"><span class="spi-dot ${r ? "open" : "dicht"}" aria-hidden="true"></span>Openbare kaart</a>` +
          String(a.actions || "")),
      a
    );
  };
  (Object.assign(n, t), (VIEWS[e] = n));
}
{
  const e = document.createElement("style");
  ((e.textContent = ".nmeld.nl-m{--nm-c:var(--vb-ok)!important;--nm-h:var(--vb-ok-soft)!important;--nm-t:var(--vb-ok)!important}"),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent =
    ".hdr .inner{height:54px!important}.navbar{top:calc(env(safe-area-inset-top,0px) + 55px)!important}.hdr .brand-lbl{font-size:13.5px!important;font-weight:400!important;color:#A4A7AD!important;border-left-color:#3a3c40!important}"),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent = 'body[data-kft="ins"] #main .kf-act{display:none!important}'), document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent =
    ".ka-tabs .cnt,.ka-tabs .bt-n,nav.tabs .cnt{display:inline-flex!important;align-items:center;justify-content:center;box-sizing:border-box;min-width:19px;height:19px;padding:0 5px!important;border-radius:99px;font-size:11px!important;font-weight:700;line-height:1!important;font-variant-numeric:tabular-nums;vertical-align:middle!important;text-align:center}"),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent = `@media (min-width:761px) and (max-width:1100px){.filter-toolbar .search-field{flex:1 1 200px!important;min-width:170px}.filter-toolbar>.select-filter{flex:0 0 auto}.filter-toolbar>.segmented-filter{flex:0 0 auto}}
@media (min-width:761px){.filter-toolbar:has(#puntQ){flex-wrap:nowrap}.filter-toolbar:has(#puntQ)>.select-filter{flex:0 0 auto}}`),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent =
    "@media (min-width:761px){.filter-toolbar>select.sel,.filter-toolbar>.select-filter select{max-width:170px;text-overflow:ellipsis}.filter-toolbar>.search{flex:1 1 200px!important;min-width:170px}}"),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent =
    "@media (max-width:640px){.modal-f .btn>svg{display:none!important}.modal-f .btn{padding-left:10px;padding-right:10px;white-space:nowrap}}"),
    document.head.appendChild(e));
}
DS_DESC.dashboard = () => {
  const e = new Date().getHours(),
    t = e < 12 ? "Goedemorgen" : e < 18 ? "Goedemiddag" : "Goedenavond",
    n = String((typeof ME_NAME < "u" && ME_NAME) || "").split(/[\s@]/)[0];
  return `${t}${n ? ", " + n : ""}`;
};
{
  const e = document.createElement("style");
  ((e.textContent = `
.stat-grid--4{grid-template-columns:minmax(0,1.5fr) repeat(3,minmax(0,1fr))}
@media (max-width:1100px){.stat-grid--4{grid-template-columns:repeat(3,minmax(0,1fr))}.stat-grid--4>.stat-card:first-child{grid-column:1/-1}}
@media (max-width:640px){.stat-grid--4{grid-template-columns:repeat(2,minmax(0,1fr))}.stat-grid--4>.stat-card:last-child{grid-column:1/-1}}
.stat-card--link{text-decoration:none;color:inherit;transition:border-color var(--t-fast)}
.stat-card--link:hover{border-color:var(--border-strong)}
.stat-card--link:focus-visible{outline:none;box-shadow:var(--focus-ring)}
.stat-card__value small{font-size:16px;font-weight:500;color:var(--text-secondary)}
.stat-card__value--text{font-size:20px;white-space:normal;overflow:visible;line-height:1.25}
.stat-card__sub{font-size:13px;color:var(--text-secondary)}
.stat-card--warning .stat-card__value{color:var(--danger)}
.dash-kpi{margin-bottom:var(--space-6)}
.dash-snel{margin:calc(-1 * var(--space-4)) 0 var(--space-5)}
.dash-snel .ks-knop{margin:0}
.dash-attn{margin-bottom:var(--space-6)}
.btn.ks-knop{background:color-mix(in srgb,var(--good,#18794A) 8%,var(--surface));border-color:color-mix(in srgb,var(--good,#18794A) 35%,transparent);color:var(--good,#18794A);min-height:0}.btn.ks-knop:hover{background:color-mix(in srgb,var(--good,#18794A) 14%,var(--surface))}
@media (max-width:760px){.btn.ks-knop{min-height:42px;padding:8px 14px;margin:0!important;font-size:15px;font-weight:600;border-radius:10px;gap:9px}.btn.ks-knop svg{width:18px;height:18px}
.top.page-header{padding-bottom:12px}.ks-knop+.nmeld,.nmeld+.nmeld{margin-top:-6px!important}}
.dsec-h .btn.ghost{color:var(--text-secondary);font-weight:500}.dsec-h .btn.ghost:hover{color:var(--text-primary);background:none}
`),
    document.head.appendChild(e));
}
Object.assign(DS_DESC, {
  leden: "Beheer leden en lidgeld.",
  punten: "Punten en status per lid.",
  gebruikers: "Bestuursleden met toegang en rechten.",
  begroting: "Begrote kosten en opbrengsten per activiteit.",
  sponsors: "Beheer sponsors en betalingen.",
  kalenders: "Verdeling en opvolging van de kalenders.",
  kalfin: "Opbrengst en omzet van de kalenders.",
  kinderfeest: "Inschrijvingen, cadeaus en bestelling.",
  shiften: "Shiften en planning per activiteit.",
  website: "Inhoud van de website.",
  statistieken: "Bezoeken van de website en social media.",
  fotos: "Foto’s van activiteiten en kalenders.",
});
for (const e of Object.keys(DS_DESC)) e !== "dashboard" && delete DS_DESC[e];
function bjExportPanel() {
  return `<div class="panel"><div class="panel-h"><h2>Exporteren en importeren</h2></div><div class="panel-b" style="display:flex;flex-direction:column;gap:10px">
    <button class="btn" data-act="exportXlsx" style="align-self:flex-start">${ic("download")}Boekjaar ${JAAR} als Excel</button>
    <button class="btn" data-act="exportJson" style="align-self:flex-start">${ic("download")}Volledige back-up (.json)</button>
    ${canWrite ? `<label class="btn" for="restoreFile" style="align-self:flex-start;cursor:pointer">${ic("upload")}Back-up terugzetten</label><input type="file" id="restoreFile" accept=".json,.gz,application/gzip,application/json" hidden>` : ""}
    <span style="font-size:13px;color:var(--muted)">Maak af en toe een back-up en bewaar die op een veilige plaats.</span></div></div>`;
}
{
  const e = VIEWS.instellingen;
  ((VIEWS.instellingen = function () {
    const t = e.apply(this, arguments),
      n = t.body;
    return (
      (t.body = function () {
        let a = String(n.apply(this, arguments));
        try {
          ((a = a.replace(/<div class="panel r27-p">[\s\S]*?<\/label><\/div>\s*<\/div>/, "")),
            (a = a.replace(
              /<div class="panel"><div class="panel-h"><h2>Exporteren en importeren<\/h2>[\s\S]*?<\/span><\/div><\/div>/,
              "",
            )));
          let r = "",
            o = "";
          ((a = a.replace(
            /<div class="panel" data-w><div class="panel-h"><h2>Nieuw boekjaar<\/h2><\/div><div class="panel-b"[^>]*>([\s\S]*?)<\/div><\/div>/,
            (s, l) => {
              const d = l.match(/<p[^>]*>([\s\S]*?)<\/p>/),
                c = l.match(/<button[\s\S]*?<\/button>/);
              return ((r = d ? d[1] : ""), (o = c ? c[0].replace(/ style="[^"]*"/, "") : ""), "");
            },
          )),
            (a = a.replace(
              /<div class="grid g2[^"]*"[^>]*>\s*<div style="display:(?:contents|flex;flex-direction:column;gap:16px;min-width:0)">\s*<\/div><\/div>/,
              "",
            )),
            (a = a.replace(
              /<div class="panel"><div class="panel-h"><h2>Actief boekjaar<\/h2><\/div><div class="panel-b bar">(<select[\s\S]*?<\/select>)<span[^>]*>([\s\S]*?)<\/span><\/div><\/div>/,
              (s, l, d) => `<div class="panel bj-p"><div class="panel-h"><h2>Boekjaar</h2></div><div class="panel-b">
        <div class="bj-r"><div class="bj-l"><b>Actief boekjaar</b><span>${d}</span></div><div class="bj-c">${l}</div></div>
        ${o ? `<div class="bj-r" data-w><div class="bj-l"><b>Nieuw boekjaar</b><span>${r}</span></div><div class="bj-c">${o}</div></div>` : ""}
      </div></div>`,
            )));
        } catch (r) {
          console.warn("boekjaar", r);
        }
        return a;
      }),
      t
    );
  }),
    Object.assign(VIEWS.instellingen, e));
}
{
  const e = VIEWS.gegevens;
  ((VIEWS.gegevens = function () {
    const t = e.apply(this, arguments),
      n = t.body;
    return (
      (t.body = function () {
        const a = String(n.apply(this, arguments));
        if (ROL !== "admin" && ROL !== "boekhouder") return a;
        const r = a.indexOf("</nav>");
        return r < 0 ? a + bjExportPanel() : a.slice(0, r + 6) + bjExportPanel() + a.slice(r + 6);
      }),
      t
    );
  }),
    Object.assign(VIEWS.gegevens, e));
}
{
  const e = document.createElement("style");
  ((e.textContent = `.bj-p .panel-b{display:flex;flex-direction:column;padding-top:4px;padding-bottom:4px}
.bj-r{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:14px 0}.bj-r+.bj-r{border-top:1px solid var(--border-subtle,var(--line))}
.bj-l{display:flex;flex-direction:column;gap:3px;min-width:0;flex:1 1 auto}.bj-l b{font-weight:600;font-size:14px}.bj-l span{font-size:13.5px;color:var(--muted);line-height:1.45}
.bj-c{flex:none}
@media (max-width:640px){.bj-r{flex-direction:column;align-items:flex-start;gap:10px}}`),
    document.head.appendChild(e));
}
{
  const e = puntInst;
  puntInst = function () {
    const t = e.apply(this, arguments);
    try {
      if (ROL === "admin" && typeof r27Aan == "function") {
        const n = $("#modal .pi-sec");
        if (n && !$("#modal .pi-r27")) {
          const a = r27Aan(),
            r = document.createElement("div");
          ((r.className = "pi-sec pi-r27"),
            (r.innerHTML = `<h4>Reglement</h4><label class="ws-row"><span class="ws-sw"><input type="checkbox" data-r27pi${a ? " checked" : ""}${canWrite ? "" : " disabled"}><i></i></span><span class="bj-sw"><b>Reglement puntensysteem 2027</b><span class="muted small">${a ? "Actief: punten, status en voordelen volgen het reglement 2027." : "Uit: alles werkt volgens het vorige reglement."}</span></span></label>`),
            n.before(r));
        }
      }
    } catch (n) {
      console.warn(n);
    }
    return t;
  };
}
document.addEventListener("change", (e) => {
  const t = e.target.closest("[data-r27pi]");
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
          render(!0),
          setTimeout(() => {
            try {
              puntInst();
            } catch {}
          }, 60));
      },
    ));
});
{
  const e = document.createElement("style");
  ((e.textContent = ".bj-sw{display:flex;flex-direction:column;gap:2px}"), document.head.appendChild(e));
}
{
  const e = INST_TABS.find((t) => t[0] === "instellingen");
  e && (e[1] = "Boekjaar");
}
let HIST_SEL = null;
function histFilter(e) {
  const t = norm(UI.histTQ || "").trim();
  if (!t) return e;
  const n = t.split(/\s+/).filter(Boolean);
  return e.filter((a) => {
    const r = norm(
      [a.nr, fmtDate(a.datum), a.datum, a.categorie, a.mededeling, a.partij, a.rekening, eur(a.bedrag), String(a.bedrag).replace(".", ",")]
        .map((o) => (o == null ? "" : String(o)))
        .join(" "),
    );
    return n.every((o) => r.includes(o));
  });
}
function histTel(e) {
  const t = e.length;
  return (UI.histTQ || "").trim() ? `${histFilter(e).length} van ${t} transacties` : `${t} transacties`;
}
document.addEventListener("input", (e) => {
  const t = e.target;
  !t ||
    t.id !== "histTQ" ||
    ((UI.histTQ = t.value),
    clearTimeout(histFilter.t),
    (histFilter.t = setTimeout(() => {
      if (!HIST_SEL) return;
      const n = $("#histTW");
      n && (n.innerHTML = histRows(histFilter(HIST_SEL.rows).slice().reverse(), !1));
      const a = $("#histN");
      a && (a.textContent = histTel(HIST_SEL.rows));
    }, 120)));
});
{
  const e = document.createElement("style");
  ((e.textContent =
    ".hq-b{padding:12px 16px 4px}.hq-b .search-field{max-width:460px}@media (max-width:640px){.hq-b{padding:10px 12px 2px}.hq-b .search-field{max-width:none}}"),
    document.head.appendChild(e));
}
const SPK = { laag: null, toon: !0, bezig: !1, klaar: !1, auto: !1 },
  spkLijst = () =>
    [...((S.sponsors && S.sponsors.values()) || [])].filter(
      (e) => !(typeof spStop == "function" && spStop(e)) && String(e.adres || "").trim(),
    ),
  spkNaam = (e) => String(e.bedrijf || e.weergave || [e.voornaam, e.naam].filter(Boolean).join(" ") || "Sponsor").trim(),
  spkGeo = (e) => {
    const t = e.geo;
    return t && t.binnen && t.lat != null && t.adres === String(e.adres || "").trim() ? t : null;
  },
  spkKal = (e) => !!((e.geschenk || {})[JAAR] || {}).kalender;
function spkTeken() {
  if (!(typeof KR > "u" || !KR.map || !window.L)) {
    (SPK.laag || (SPK.laag = L.layerGroup().addTo(KR.map)), SPK.laag.clearLayers());
    try {
      spkKnop(KR.map.getContainer().closest(".kr-host") || document);
    } catch {}
    if (SPK.toon) {
      for (const e of spkLijst()) {
        const t = spkGeo(e);
        if (!t || spkKal(e)) continue;
        const n = L.marker([t.lat, t.lng], {
          icon: L.divIcon({ className: "spk-dot", iconSize: [10, 10], iconAnchor: [5, 5] }),
          title: spkNaam(e),
          keyboard: !0,
          zIndexOffset: 850,
          riseOnHover: !0,
        });
        (n.bindPopup(
          `<div class="ka-pop"><b>${esc(spkNaam(e))}</b><div class="ka-meta">Sponsor · ${esc(e.adres || "")}${t.exact === !1 ? " (huisnummer niet gevonden)" : ""}</div>${canWrite ? `<button type="button" class="btn sm primary" data-spk-gebust="${esc(e.id)}">✓ Kalender gebust</button>` : ""}</div>`,
          { className: "ka-popup", maxWidth: 280, offset: [0, -4] },
        ),
          n.on("click", (a) => L.DomEvent.stopPropagation(a)),
          n.addTo(SPK.laag));
      }
      spkZoek();
    }
  }
}
async function spkZoek() {
  if (SPK.bezig || SPK.klaar || !canWrite) return;
  const e = new Date(Date.now() - 36e5).toISOString();
  if (
    !spkLijst().some((n) => {
      const a = String(n.adres || "").trim();
      return !n.geo || n.geo.adres !== a || (n.geo.lat == null && String(n.geo.op || "") < e);
    })
  ) {
    SPK.klaar = !0;
    return;
  }
  SPK.bezig = !0;
  try {
    const n = await api("/api/mail?f=sponsorgeo", { method: "POST", body: "{}" });
    SPK.klaar = !0;
    for (const [a, r] of Object.entries(n.geo || {})) {
      const o = S.sponsors.get(a);
      o && r && S.sponsors.set(a, { ...o, geo: r });
    }
    (spkTeken(), spkAuto());
  } catch (n) {
    (console.warn("sponsors kaart", n), (SPK.klaar = !0));
  } finally {
    SPK.bezig = !1;
  }
}
{
  const e = sgZet;
  sgZet = function (t, n) {
    return (n && "kalender" in n && (n = { ...n, kalAutoUit: n.kalender ? null : !0 }), e.call(this, t, n));
  };
}
async function spkAuto() {
  if (SPK.auto || !canWrite || typeof KR > "u" || !KR.byId || !KR.byId.size || !S.sponsors || typeof kaGeomVan != "function") return;
  const e = spkLijst().filter((a) => spkGeo(a) && !spkKal(a) && !((a.geschenk || {})[JAAR] || {}).kalAutoUit);
  if (!e.length) return;
  const t = [...S.ronde.values()].filter((a) => Number(a.jaar) === JAAR && a.status === "done" && a.straat);
  if (!t.length) return;
  SPK.auto = !0;
  let n = 0;
  try {
    for (const a of t) {
      const r = kaGeomVan(a.straat);
      if (r)
        for (const o of e) {
          if (spkKal(o)) continue;
          const s = spkGeo(o);
          if (kaBijStraat({ lat: s.lat, lng: s.lng, adres: o.adres }, r))
            try {
              const l = new Date().toISOString();
              await sgZet(o.id, { kalender: { op: l, door: "automatisch (straat bedeeld)" } });
              const d = { ...(o.geschenk || {}) };
              ((d[JAAR] = { ...(d[JAAR] || {}), kalender: { op: l, door: "automatisch (straat bedeeld)" } }),
                S.sponsors.set(o.id, { ...o, geschenk: d }),
                n++);
            } catch (l) {
              console.warn(l);
            }
        }
    }
  } finally {
    SPK.auto = !1;
  }
  if (n) {
    toast(`${n} ${n === 1 ? "sponsor" : "sponsors"}: kalender als ontvangen aangeduid (straat bedeeld).`);
    try {
      spkTeken();
    } catch {}
  }
}
{
  const e = kaTeken;
  kaTeken = function () {
    const t = e.apply(this, arguments);
    try {
      spkTeken();
    } catch (n) {
      console.warn(n);
    }
    return t;
  };
}
{
  const e = write;
  write = function (t, n, a) {
    const r = e.apply(this, arguments);
    return (
      t === "ronde" &&
        a &&
        a.status === "done" &&
        setTimeout(() => {
          spkAuto();
          try {
            SPK.laag && spkTeken();
          } catch {}
        }, 700),
      r
    );
  };
}
{
  let e = 0;
  appInterval(() => {
    e++ < 2 || (typeof loaded < "u" && loaded.has && loaded.has("sponsors") && loaded.has("ronde") && spkAuto());
  }, 15e3);
}
document.addEventListener("click", async (e) => {
  const t = e.target.closest("[data-spk-gebust]");
  if (!t || !canWrite) return;
  e.preventDefault();
  const n = t.dataset.spkGebust;
  t.disabled = !0;
  try {
    (await sgZet(n, { kalender: { op: new Date().toISOString(), door: ME_NAME || "" } }),
      KR.map && KR.map.closePopup(),
      setTimeout(spkTeken, 300),
      toast("Sponsor: kalender als ontvangen aangeduid."));
  } catch (a) {
    ((t.disabled = !1), toast("Lukt niet: " + (a.message || a), !0));
  }
});
function spkKnop(e) {
  const t = (e || document).querySelector(".kr-zoom");
  if (t && !t.querySelector(".ew-kb.spk") && spkLijst().length) {
    const n = document.createElement("button");
    ((n.type = "button"),
      (n.className = "ew-kb spk" + (SPK.toon ? " on" : "")),
      (n.title = "Sponsors tonen of verbergen"),
      n.setAttribute("aria-label", n.title),
      n.setAttribute("aria-pressed", String(SPK.toon)),
      (n.innerHTML = "<i></i>"),
      (n.onclick = () => {
        ((SPK.toon = !SPK.toon), n.classList.toggle("on", SPK.toon), n.setAttribute("aria-pressed", String(SPK.toon)), spkTeken());
      }));
    const a = t.querySelector(".ew-kb.ew") || t.querySelector(".ew-kb.ka");
    a ? a.after(n) : t.appendChild(n);
  }
}
{
  const e = krHost;
  krHost = function () {
    const t = e.apply(this, arguments);
    try {
      spkKnop(t);
    } catch (n) {
      console.warn(n);
    }
    return t;
  };
}
{
  const e = document.createElement("style");
  ((e.textContent =
    ".leaflet-marker-icon.spk-dot{box-sizing:border-box;border-radius:50%;background:#9333ea;border:1.5px solid #fff;box-shadow:0 0 0 1px rgba(107,33,168,.45);opacity:.95;cursor:pointer}.kr-zoom .ew-kb.spk i{color:#9333ea}"),
    document.head.appendChild(e));
}
(COLS.includes("pontoise") || COLS.push("pontoise"), (S.pontoise = S.pontoise || new Map()));
{
  const e = NAV.find((t) => t.id === "administratie");
  if (e && !e.items.some((t) => t[0] === "pontoise")) {
    const t = e.items.findIndex((n) => n[0] === "familiedag");
    e.items.splice(t >= 0 ? t + 1 : e.items.length, 0, ["pontoise", "Pontoise"]);
  }
}
if (
  (ROUTES.some((e) => e[0] === "pontoise") || ROUTES.push(["pontoise", "Pontoise"]),
  typeof FUNC < "u" && !FUNC.some((e) => e[0] === "pontoise"))
) {
  const e = FUNC.findIndex((t) => t[0] === "familiedag");
  (FUNC.splice(e >= 0 ? e + 1 : FUNC.length, 0, ["pontoise", "Pontoise", ["pontoise"], "Activiteiten"]),
    typeof FUNC_VAN < "u" && (FUNC_VAN.pontoise = "pontoise"));
}
ICON.pontoise = '<path d="M3 20h18"/><path d="M5 20V9l7-5 7 5v11"/><path d="M9 20v-5h6v5"/><path d="M12 4V2"/><path d="M12 2l3 1-3 1"/>';
const PT_BONUS = { GOUD: 50, ZILVER: 30, BRONS: 15, GEEN: 0 },
  ptCfg = () => {
    const e = S.config.get("pontoise") || {},
      t = { jaar: Number(JAAR) + 1, titel: "", datum: "", datumTot: "", info: "", meldAan: "", ...e };
    return (
      (t.max = Math.max(1, Number(e.max) || 10)),
      (t.malusKeer = e.malusKeer != null && e.malusKeer !== "" ? Number(e.malusKeer) : 40),
      (t.malusVorig = e.malusVorig != null && e.malusVorig !== "" ? Number(e.malusVorig) : 60),
      (t.bonusVerbr = e.bonusVerbr != null && e.bonusVerbr !== "" ? Number(e.bonusVerbr) : 40),
      t
    );
  },
  ptJaar = () => Number(UI.ptJaar) || Number(ptCfg().jaar),
  ptRij = (e) => [...S.pontoise.values()].filter((t) => Number(t.jaar) === Number(e)),
  ptNm = (e) => {
    const t = e.lidId && S.leden.get(e.lidId);
    return t ? String(naamVol(t)).trim() : e.naam || "";
  },
  ptStNaam = { GOUD: "Goud", ZILVER: "Zilver", BRONS: "Brons", GEEN: "Basis" },
  ptStPill = (e) => `<span class="pt-st pt-st-${String(e || "GEEN").toLowerCase()}">${ptStNaam[e] || "Basis"}</span>`;
function ptPunten(e, t) {
  try {
    const n = t - 1,
      a = S.jaarleden.get(n + "_" + e.id) || {};
    return typeof ptTot == "function" ? Math.round(ptTot(a, jaarCfg(n), e)) : 0;
  } catch {
    return 0;
  }
}
function ptStatus(e, t) {
  try {
    return typeof stMetPartner == "function" ? stMetPartner(e, t) : typeof stEigen == "function" ? stEigen(e, t) : "GEEN";
  } catch {
    return "GEEN";
  }
}
function ptGeweest(e, t) {
  const n = new Set();
  for (const a of S.pontoise.values())
    a.lidId === e && Number(a.jaar) < t && (a.keuze === "mee" || (a.rol === "begeleider" && a.keuze !== "niet")) && n.add(Number(a.jaar));
  return [...n].sort((a, r) => r - a);
}
function ptRangschik(e) {
  const t = ptCfg(),
    n = ptRij(e).map((o) => {
      const s = o.lidId && S.leden.get(o.lidId),
        l = s ? ptPunten(s, e) : 0,
        d = s ? ptStatus(s, e) : "GEEN",
        c = o.lidId ? ptGeweest(o.lidId, e) : [],
        i = c.filter((h) => h >= e - 5),
        p = c.includes(e - 1),
        u = !!o.verbroedering,
        m = l + (PT_BONUS[d] || 0) + (u ? t.bonusVerbr : 0) - t.malusKeer * i.length - (p ? t.malusVorig : 0);
      return { r: o, P: l, st: d, G: c, recent: i, vorig: p, score: m, vb: u, beg: o.rol === "begeleider" };
    });
  n.sort(
    (o, s) =>
      s.beg - o.beg ||
      s.score - o.score ||
      String(o.r.aangemeld || "").localeCompare(String(s.r.aangemeld || "")) ||
      ptNm(o.r).localeCompare(ptNm(s.r), "nl"),
  );
  let a = t.max;
  for (const o of n) o.r.keuze !== "niet" && (o.beg || o.r.keuze === "mee") && ((o.plek = "mee"), a--);
  for (const o of n)
    if (!o.plek) {
      if (o.r.keuze === "niet") {
        o.plek = "niet";
        continue;
      }
      if (o.r.keuze === "reserve") {
        o.plek = "reserve";
        continue;
      }
      ((o.plek = a > 0 ? "mee" : "reserve"), o.plek === "mee" && a--, (o.auto = !0));
    }
  let r = 0;
  for (const o of n) o.rang = o.plek === "niet" ? "" : ++r;
  return { L: n, vrij: Math.max(0, a), te: a < 0 ? -a : 0 };
}
const ptPlekPill = (e) =>
  e.plek === "mee"
    ? `<span class="pill ok">${e.beg ? "begeleider" : "gaat mee"}</span>${e.auto || e.beg ? "" : ' <span class="muted small">manueel</span>'}`
    : e.plek === "reserve"
      ? `<span class="pill warn">reserve</span>${e.auto ? "" : ' <span class="muted small">manueel</span>'}`
      : '<span class="pill nok">gaat niet mee</span>';
let PTQ = "";
VIEWS.pontoise = () => ({
  title: "Pontoise",
  sub: "Uitwisseling met de brandweer van Pontoise (Frankrijk)",
  actions: `<a class="btn" href="/pontoise" target="_blank" rel="noopener" title="Openbare pagina om je kandidaat te stellen">${ic("link")}Inschrijfpagina${typeof insPill == "function" && typeof insStatus == "function" ? insPill(insStatus(ptCfg(), ptCfg().datum || ptCfg().jaar + "-01-01")) : ""}</a>${canWrite ? `<button class="btn" data-act="ptUitnod">${ic("mails")}Leden uitnodigen</button><button class="btn primary" data-act="ptNieuw">${ic("plus")}Lid toevoegen</button>` : ""}<button class="btn iconbtn" data-w data-act="ptInst" title="Instellingen Pontoise" aria-label="Instellingen Pontoise">${ic("instellingen")}</button>`,
  body() {
    const e = ptCfg(),
      t = ptJaar(),
      n = ptRangschik(t),
      a = n.L,
      r = t === Number(e.jaar),
      o = a.filter((m) => m.plek === "mee").length,
      s = a.filter((m) => m.beg && m.plek === "mee").length,
      l = a.filter((m) => !m.beg).length,
      d = a.filter((m) => m.plek === "reserve").length,
      c = [
        ...new Set([
          ...[...S.pontoise.values()].map((m) => Number(m.jaar)),
          Number(e.jaar),
          Number(e.jaar) - 1,
          Number(e.jaar) - 2,
          Number(e.jaar) - 3,
        ]),
      ]
        .filter(Boolean)
        .sort((m, h) => h - m),
      i = norm(PTQ),
      p = i ? a.filter((m) => norm([ptNm(m.r), m.r.email, m.r.opmerking].join(" ")).includes(i)) : a,
      u = (e.uitgenodigd || {})[t];
    return `${r && !e.datum ? '<div class="note">Stel eerst de datum van het weekend in via het tandwiel. Daarna kan je de leden uitnodigen en de inschrijfpagina delen.</div>' : ""}
    <div class="bar pt-bar"><label class="pt-ed"><span>Editie</span><select class="sel" data-change="ptJaar" aria-label="Editie">${c.map((m) => `<option value="${m}"${m === t ? " selected" : ""}>${m}${m === Number(e.jaar) ? " (komende)" : ""}</option>`).join("")}</select></label>
      ${r && e.datum ? `<span class="muted small">Weekend ${esc(fmtDate(e.datum))}${e.datumTot && e.datumTot !== e.datum ? " – " + esc(fmtDate(e.datumTot)) : ""}${u ? ` · uitnodiging verstuurd op ${esc(fmtDate(String(u.op).slice(0, 10)))} (${u.aantal})` : ""}</span>` : ""}</div>
    <div class="tiles"><div class="tile hero"><span class="lbl">${r ? "Gaan mee (voorstel)" : "Gingen mee"}</span><span class="val">${o} / ${e.max}</span><span class="hint">${s} ${s === 1 ? "begeleider" : "begeleiders"}${n.te ? ` · ${n.te} te veel aangeduid` : n.vrij && r ? ` · nog ${n.vrij} ${n.vrij === 1 ? "plaats" : "plaatsen"} vrij` : ""}</span></div>
      <div class="tile"><span class="lbl">Kandidaten</span><span class="val">${l}</span><span class="hint">${d} op de reservelijst</span></div></div>
    <div class="bar"><div class="search">${ic("search")}<input data-ptq placeholder="Zoek op naam" value="${esc(PTQ)}"></div></div>
    <div class="panel"><div class="tw">${
      p.length
        ? `<div class="pt-mob">${p
            .map(
              (
                m,
              ) => `<button type="button" class="pt-k" data-act="ptToon" data-id="${esc(m.r.id)}"><span class="pt-k-r">${m.rang || "–"}</span><span class="pt-k-m"><span class="pt-k-n"><b>${esc(ptNm(m.r))}</b>${ptPlekPill(m)}</span>
        <span class="pt-k-i">${ptStPill(m.st)}${m.vb ? '<span class="pill pt-vb">verbroedering</span>' : ""}<span>${m.P} pt</span><span>${m.G.length ? "mee in " + esc(m.G.join(", ")) : "nog nooit mee"}</span>${m.beg ? "" : `<span>score ${Math.round(m.score)}</span>`}</span>${m.r.opmerking ? `<span class="muted small">${esc(m.r.opmerking)}</span>` : ""}</span></button>`,
            )
            .join(
              "",
            )}</div><table class="rcards pt-t"><thead><tr><th class="num">#</th><th>Naam</th><th>Status ${t}</th><th class="num">Punten ${t - 1}</th><th>Eerder mee</th><th class="num">Score</th><th>Plaats</th><th>Ingeschreven</th></tr></thead><tbody>
      ${p
        .map(
          (
            m,
          ) => `<tr class="click" data-act="ptToon" data-id="${esc(m.r.id)}"><td class="num">${m.rang || "–"}</td><td><b>${esc(ptNm(m.r))}</b>${m.beg ? ' <span class="pill neutral">begeleider</span>' : ""}${m.vb ? ` <span class="pill pt-vb" title="${esc(m.r.verbroederingNota || "Betrokken bij de verbroedering")}">verbroedering</span>` : ""}${m.r.opmerking ? `<div class="muted small">${esc(m.r.opmerking)}</div>` : ""}</td>
        <td>${ptStPill(m.st)}</td><td class="num">${m.P}</td><td>${m.G.length ? esc(m.G.join(", ")) : '<span class="muted">nog nooit</span>'}</td><td class="num">${m.beg ? "–" : Math.round(m.score)}</td><td>${ptPlekPill(m)}</td><td class="nowrap">${m.r.aangemeld ? esc(fmtDate(String(m.r.aangemeld).slice(0, 10))) : ""}${m.r.bron === "beheer" ? ' <span class="muted small">(beheer)</span>' : ""}</td></tr>`,
        )
        .join("")}</tbody></table>`
        : `<div class="empty">${PTQ ? "Niemand gevonden." : "Nog geen kandidaten voor " + t + "."}</div>`
    }</div></div>
    <details class="panel pt-uitleg"><summary class="panel-h"><h2>Hoe wordt de volgorde bepaald?</h2></summary><div class="panel-b"><ul>
      <li><b>Begeleiders</b> gaan altijd mee en tellen mee voor de ${e.max} plaatsen.</li>
      <li>Score = <b>punten van ${t - 1}</b> + bonus volgens de <b>status voor ${t}</b> (goud +${PT_BONUS.GOUD}, zilver +${PT_BONUS.ZILVER}, brons +${PT_BONUS.BRONS}, basis 0).</li>
      <li><b>Betrokken bij de verbroedering</b> (bv. meegeholpen toen Pontoise bij ons op bezoek was): <b>+${e.bonusVerbr}</b>. Duid dit aan door op de naam te klikken.</li>
      <li>Per keer mee in de laatste 5 edities: <b>−${e.malusKeer}</b>. Was iemand de vorige editie (${t - 1}) mee: nog eens <b>−${e.malusVorig}</b>.</li>
      <li>Bij een gelijke score gaat wie eerst inschreef voor. De vrije plaatsen gaan naar de hoogste scores, de rest staat op de reservelijst.</li>
      <li>Klik op een naam om iemand manueel <b>zeker mee</b> te laten gaan, op de <b>reservelijst</b> te zetten of als <b>begeleider</b> aan te duiden. Dat gaat voor op de score.</li>
      <li>Deelnemers van vroegere jaren tellen mee voor de malus: kies die editie bovenaan en voeg ze toe met <b>Lid toevoegen</b> (plaats “gaat mee”).</li></ul></div></details>`;
  },
});
function ptToon(e) {
  const t = S.pontoise.get(e);
  if (!t) return;
  const n = ptRangschik(Number(t.jaar)).L.find((s) => s.r.id === e) || {},
    a = canWrite ? "" : " disabled";
  modal(
    ptNm(t),
    `<form id="fPt" class="form">
    <dl class="kv full"><dt>Status ${t.jaar}</dt><dd>${ptStPill(n.st)}</dd><dt>Punten ${t.jaar - 1}</dt><dd>${n.P ?? "–"}</dd><dt>Eerder mee</dt><dd>${n.G && n.G.length ? esc(n.G.join(", ")) : "nog nooit"}</dd>${n.beg ? "" : `<dt>Score</dt><dd>${Math.round(n.score || 0)}${n.vb ? ` <span class="muted small">(incl. +${ptCfg().bonusVerbr} verbroedering)</span>` : ""}</dd>`}<dt>E-mail</dt><dd>${esc(t.email || (S.leden.get(t.lidId) || {}).email || "–")}</dd>
      <dt>Ingeschreven</dt><dd>${t.aangemeld ? esc(fmtDate(String(t.aangemeld).slice(0, 10))) : "–"}${t.bron === "beheer" ? " (toegevoegd in de beheerapp)" : t.bron === "formulier" ? " (via de inschrijfpagina)" : ""}</dd></dl>
    ${fld("ptRol", "Rol", `<select id="ptRol"${a}><option value="kandidaat"${t.rol !== "begeleider" ? " selected" : ""}>Kandidaat</option><option value="begeleider"${t.rol === "begeleider" ? " selected" : ""}>Begeleider (gaat altijd mee)</option></select>`)}
    ${fld("ptKeuze", "Plaats", `<select id="ptKeuze"${a}><option value=""${t.keuze ? "" : " selected"}>Automatisch, volgens de score</option><option value="mee"${t.keuze === "mee" ? " selected" : ""}>Gaat (zeker) mee</option><option value="reserve"${t.keuze === "reserve" ? " selected" : ""}>Reservelijst</option><option value="niet"${t.keuze === "niet" ? " selected" : ""}>Gaat niet mee</option></select>`)}
    <label class="un-c full"><input type="checkbox" id="ptVb"${t.verbroedering ? " checked" : ""}${a}><b>Betrokken bij de verbroedering</b><span class="muted small">(+${ptCfg().bonusVerbr} op de score)</span></label>
    <div class="fld full" id="ptVbW"${t.verbroedering ? "" : " hidden"}><label for="ptVbN">Toelichting</label><input id="ptVbN" maxlength="200" value="${esc(t.verbroederingNota || "")}" placeholder="bv. hielp mee bij het bezoek van Pontoise in 2026"${a}></div>
    ${fld("ptGsm", "Gsm", inp("ptGsm", t.gsm || "", 'maxlength="30"' + a))}
    ${fld("ptOpm", "Opmerking", `<textarea id="ptOpm" rows="2" maxlength="400"${a}>${esc(t.opmerking || "")}</textarea>`, "full")}</form>`,
    `${canWrite ? '<button class="btn danger" id="ptDel" style="margin-right:auto">Verwijderen</button>' : ""}<button class="btn" data-act="closeModal">${canWrite ? "Annuleren" : "Sluiten"}</button>${canWrite ? '<button class="btn primary" id="ptOk">Bewaren</button>' : ""}`,
  );
  const r = $("#ptOk");
  {
    const s = $("#ptVb");
    s &&
      (s.onchange = () => {
        $("#ptVbW").hidden = !s.checked;
      });
  }
  r &&
    (r.onclick = async () => {
      const { id: s, ...l } = t,
        d = {
          ...l,
          verbroedering: $("#ptVb").checked,
          verbroederingNota: $("#ptVb").checked ? $("#ptVbN").value.trim() : "",
          rol: $("#ptRol").value,
          keuze: $("#ptKeuze").value || null,
          gsm: $("#ptGsm").value.trim(),
          opmerking: $("#ptOpm").value.trim(),
          nieuw: !1,
        };
      (closeModal(), await write("pontoise", e, d), toast("Bewaard."));
    });
  const o = $("#ptDel");
  (o &&
    (o.onclick = () =>
      confirmBox(`<b>${esc(ptNm(t))}</b> van de lijst voor Pontoise ${t.jaar} halen?`, "Verwijderen", async () => {
        (closeModal(), await write("pontoise", e, null, { del: !0 }), toast("Verwijderd."));
      })),
    t.nieuw && canWrite && writeVers("pontoise", e, { nieuw: !1 }).catch(() => {}));
}
function ptNieuw() {
  const e = ptJaar(),
    t = new Set(ptRij(e).map((l) => l.lidId)),
    n = [...S.leden.values()]
      .filter((l) => l.naam && !l.dubbelVan && !l.overleden && !t.has(l.id))
      .sort((l, d) => String(naamVol(l)).localeCompare(String(naamVol(d)), "nl"));
  modal(
    "Lid toevoegen · Pontoise " + e,
    `<form id="fPtN" class="form">
    ${fld("ptLid", "Lid", '<input id="ptLid" placeholder="Typ een naam (voornaam of familienaam)" autocomplete="off"><div id="ptSug" class="pt-sug"></div>', "full")}
    ${fld("ptRolN", "Rol", '<select id="ptRolN"><option value="kandidaat">Kandidaat</option><option value="begeleider">Begeleider (gaat altijd mee)</option></select>')}
    ${fld("ptKeuzeN", "Plaats", `<select id="ptKeuzeN"><option value=""${e >= Number(ptCfg().jaar) ? " selected" : ""}>Automatisch, volgens de score</option><option value="mee"${e < Number(ptCfg().jaar) ? " selected" : ""}>Gaat (ging) mee</option><option value="reserve">Reservelijst</option><option value="niet">Gaat niet mee</option></select>`)}
    <p class="help full">${e < Number(ptCfg().jaar) ? `Je voegt iemand toe aan een vroegere editie (${e}). Met “ging mee” telt die deelname mee voor de rangschikking van de volgende jaren.` : "Het lid krijgt geen mail; hij of zij staat meteen op de lijst."}</p>
    <div class="err full" id="ptErr"></div></form>`,
    '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="ptNOk">Toevoegen</button>',
  );
  let a = null;
  const r = (l) => String(naamVol(l)).trim().replace(/\s+/g, " "),
    o = (l) => {
      const d = norm(l).split(" ").filter(Boolean);
      return d.length
        ? n.filter((c) => {
            const i = norm(r(c));
            return d.every((p) => i.includes(p));
          })
        : [];
    },
    s = () => {
      const l = $("#ptLid"),
        d = $("#ptSug");
      if (!l || !d) return;
      const c = l.value.trim();
      if (a && c === r(a)) {
        d.innerHTML = "";
        return;
      }
      a = null;
      const i = c.length >= 2 ? o(c).slice(0, 8) : [];
      d.innerHTML =
        i
          .map(
            (p) =>
              `<button type="button" class="pt-sug-i" data-ptk="${esc(p.id)}">${esc(r(p))}${p.categorie ? ` <small>${esc(p.categorie)}</small>` : ""}</button>`,
          )
          .join("") || (c.length >= 2 ? '<div class="muted small" style="padding:6px 2px">Geen lid gevonden.</div>' : "");
    };
  (setTimeout(() => {
    const l = $("#ptLid");
    l && (l.focus(), l.addEventListener("input", s));
  }, 50),
    $("#ptSug").addEventListener("click", (l) => {
      const d = l.target.closest("[data-ptk]");
      d && ((a = S.leden.get(d.dataset.ptk)), ($("#ptLid").value = r(a)), ($("#ptSug").innerHTML = ""), ($("#ptErr").textContent = ""));
    }),
    ($("#ptNOk").onclick = async () => {
      let l = a;
      if (!l) {
        const i = o($("#ptLid").value.trim());
        i.length === 1 && (l = i[0]);
      }
      if (!l) {
        $("#ptErr").textContent = $("#ptLid").value.trim()
          ? "Kies het juiste lid uit de suggesties onder het naamveld."
          : "Typ een naam en kies het lid uit de suggesties.";
        return;
      }
      const d = {
          jaar: e,
          lidId: l.id,
          naam: `${l.naam} ${l.voornaam || ""}`.trim(),
          email: String(l.email || "").trim(),
          gsm: String(l.gsm || l.telefoon || "").trim(),
          opmerking: "",
          rol: $("#ptRolN").value,
          keuze: $("#ptKeuzeN").value || null,
          bron: "beheer",
          aangemeld: new Date().toISOString(),
          door: ME_NAME || "",
        },
        c = "pt-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6);
      closeModal();
      try {
        (await write("pontoise", c, d), toast(`${r(l)} toegevoegd${d.rol === "begeleider" ? " als begeleider" : ""}.`));
      } catch {}
    }));
}
function ptInst() {
  const e = ptCfg(),
    t = canWrite ? "" : " disabled";
  modal(
    "Instellingen Pontoise",
    `<form id="fPtI" class="form">${typeof insVelden == "function" ? insVelden(e, e.datum || e.jaar + "-01-01", "") : ""}
    ${fld("ptiJ", "Editie (jaar van het weekend)", `<input id="ptiJ" type="number" min="2015" max="2100" value="${esc(e.jaar)}"${t}>`)}
    ${fld("ptiM", "Aantal plaatsen (incl. begeleiders)", `<input id="ptiM" type="number" min="1" max="60" value="${esc(e.max)}"${t}>`)}
    ${fld("ptiD", "Vertrek", `<input id="ptiD" type="date" value="${esc(e.datum || "")}"${t}>`)}${fld("ptiD2", "Terug", `<input id="ptiD2" type="date" value="${esc(e.datumTot || "")}"${t}>`)}
    ${fld("ptiT", "Titel", inp("ptiT", e.titel, 'maxlength="80" placeholder="Uitwisseling Pontoise ' + esc(e.jaar) + '"' + t), "full")}
    ${fld("ptiI", "Info op de inschrijfpagina", `<textarea id="ptiI" rows="3" maxlength="800"${t}>${esc(e.info || "")}</textarea>`, "full")}
    ${fld("ptiA", "Melding nieuwe kandidaat naar", `<input id="ptiA" type="email" value="${esc(e.meldAan || "")}" placeholder="info@vbha.be"${t}>`, "full")}
    <span class="help full" style="margin-top:-6px">Bij elke nieuwe kandidaat gaat er een mailtje naar dit adres, bijvoorbeeld het adres van de begeleider. Leeg = info@vbha.be.</span>
    ${fld("ptiK", "Malus per keer mee (laatste 5 edities)", `<input id="ptiK" type="number" min="0" max="1000" value="${esc(e.malusKeer)}"${t}>`)}
    ${fld("ptiV", "Extra malus als vorig jaar mee", `<input id="ptiV" type="number" min="0" max="1000" value="${esc(e.malusVorig)}"${t}>`)}
    ${fld("ptiB", "Bonus betrokken bij de verbroedering", `<input id="ptiB" type="number" min="0" max="1000" value="${esc(e.bonusVerbr)}"${t}>`)}
    <span class="help full">Score = punten van het jaar vóór het weekend + statusbonus (goud +${PT_BONUS.GOUD}, zilver +${PT_BONUS.ZILVER}, brons +${PT_BONUS.BRONS}) + bonus verbroedering − de malus voor eerdere deelnames.</span>
    <div class="err full" id="ptiErr"></div></form>`,
    `<button class="btn" data-act="closeModal">Annuleren</button>${canWrite ? '<button class="btn primary" id="ptiOk">Bewaren</button>' : ""}`,
    { wide: !0 },
  );
  const n = $("#ptiOk");
  (n &&
    (n.onclick = async () => {
      const a = Number($("#ptiJ").value),
        r = $("#ptiD").value,
        o = $("#ptiD2").value,
        s = $("#ptiA").value.trim(),
        l = typeof insLees == "function" ? insLees() : {};
      if (!(a >= 2015 && a <= 2100)) {
        $("#ptiErr").textContent = "Vul een geldig jaar in.";
        return;
      }
      if (o && r && o < r) {
        $("#ptiErr").textContent = "De terugkeer ligt vóór het vertrek.";
        return;
      }
      if (s && !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(s)) {
        $("#ptiErr").textContent = "Vul een geldig e-mailadres in.";
        return;
      }
      const d = {
        ...stripId(S.config.get("pontoise") || {}),
        jaar: a,
        max: Math.max(1, Number($("#ptiM").value) || 10),
        datum: r,
        datumTot: o,
        titel: $("#ptiT").value.trim(),
        info: $("#ptiI").value.trim(),
        meldAan: s,
        malusKeer: Math.max(0, Number($("#ptiK").value) || 0),
        malusVorig: Math.max(0, Number($("#ptiV").value) || 0),
        bonusVerbr: Math.max(0, Number($("#ptiB").value) || 0),
        ...(l.open !== void 0 ? { open: l.open } : {}),
        ...(/^\d{4}-\d{2}-\d{2}$/.test(l.inschrijvenTot || "") ? { inschrijvenTot: l.inschrijvenTot } : {}),
      };
      (closeModal(), (UI.ptJaar = a), await write("config", "pontoise", d), toast("Instellingen Pontoise bewaard."));
    }),
    typeof voetExport == "function" && voetExport("ptExport", "Exporteren"));
}
async function ptUitnod() {
  const e = Number(ptCfg().jaar);
  let t;
  try {
    t = await api("/api/mail?f=pontoise", { method: "POST", body: JSON.stringify({ actie: "aantal" }) });
  } catch (a) {
    toast("Lukt niet: " + (a.message || a), !0);
    return;
  }
  const n =
    () => `<p>Elk actief lid (lidgeld in orde) dat nog niet op de lijst staat, krijgt een <b>persoonlijke uitnodiging</b> met een knop om zich meteen kandidaat te stellen voor Pontoise ${e}. Naam en e-mailadres staan dan al ingevuld.</p>
    <div class="note" id="ptuN"><b>${t.aantal}</b> ${t.aantal === 1 ? "lid krijgt" : "leden krijgen"} een uitnodiging${t.al ? ` · ${t.al} ${t.al === 1 ? "staat" : "staan"} al op de lijst` : ""}.</div>
    ${t.vorige ? `<div class="note warn">Er werd al een uitnodiging verstuurd op ${esc(fmtDate(String(t.vorige.op).slice(0, 10)))} (${t.vorige.aantal} leden). Wie intussen al kandidaat is, krijgt geen nieuwe mail.</div>` : ""}
    ${t.open ? "" : '<div class="note warn">Kandidaat stellen staat nog niet open. Zet de inschrijvingen open in de instellingen (tandwiel) voor je de uitnodiging verstuurt.</div>'}
    <label class="sp-nat"><input type="checkbox" id="ptuE"><span><b>Ook de erewacht uitnodigen</b><small>Standaard krijgt de erewacht geen uitnodiging.</small></span></label>
    <p class="muted small">De tekst pas je aan in Mails › sjablonen › Automatische mails › “Pontoise: uitnodiging om je kandidaat te stellen”.</p>`;
  (modal(
    "Leden uitnodigen · Pontoise " + e,
    n(),
    `<button class="btn" data-act="closeModal">Annuleren</button><button class="btn" id="ptuT">${ic("mails")}Voorbeeld naar mij</button><button class="btn primary" id="ptuOk"${t.open && t.smtp ? "" : " disabled"}>Uitnodiging versturen</button>`,
  ),
    ($("#ptuE").onchange = async (a) => {
      try {
        const r = await api("/api/mail?f=pontoise", {
          method: "POST",
          body: JSON.stringify({ actie: "aantal", erewacht: a.target.checked }),
        });
        ((t.aantal = r.aantal),
          ($("#ptuN").innerHTML =
            `<b>${r.aantal}</b> ${r.aantal === 1 ? "lid krijgt" : "leden krijgen"} een uitnodiging${r.al ? ` · ${r.al} ${r.al === 1 ? "staat" : "staan"} al op de lijst` : ""}.`));
      } catch {}
    }),
    ($("#ptuT").onclick = async (a) => {
      a.target.disabled = !0;
      try {
        const r = await api("/api/mail?f=pontoise", { method: "POST", body: JSON.stringify({ actie: "test" }) });
        toast("Voorbeeld verstuurd naar " + r.naar + ".");
      } catch (r) {
        toast("Lukt niet: " + (r.message || r), !0);
      }
      a.target.disabled = !1;
    }),
    ($("#ptuOk").onclick = () =>
      confirmBox(`De uitnodiging voor Pontoise ${e} naar <b>${t.aantal}</b> leden versturen?`, "Versturen", async () => {
        try {
          const a = await api("/api/mail?f=pontoise", {
            method: "POST",
            body: JSON.stringify({ actie: "uitnodigen", erewacht: $("#ptuE") ? $("#ptuE").checked : !1 }),
          });
          (closeModal(), toast(`${a.aantal} uitnodigingen staan klaar en worden de komende minuten verstuurd.`));
        } catch (a) {
          toast("Lukt niet: " + (a.message || a), !0);
        }
      })));
}
(document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-act]");
  if (!t) return;
  const n = t.dataset.act;
  if (n === "ptInst") ptInst();
  else if (n === "ptToon") ptToon(t.dataset.id);
  else if (n === "ptNieuw") ptNieuw();
  else if (n === "ptUitnod") ptUitnod();
  else if (n === "ptExport") {
    const a = ptJaar(),
      o = ptRangschik(a).L.map((l) => ({
        Rang: l.rang || "",
        Naam: ptNm(l.r),
        Rol: l.beg ? "begeleider" : "kandidaat",
        Status: ptStNaam[l.st] || "Basis",
        ["Punten " + (a - 1)]: l.P,
        "Eerder mee": l.G.join(", "),
        Verbroedering: l.vb ? l.r.verbroederingNota || "ja" : "",
        Score: l.beg ? "" : Math.round(l.score),
        Plaats: l.plek === "mee" ? "gaat mee" : l.plek === "reserve" ? "reserve" : "gaat niet mee",
        Manueel: l.auto ? "" : "ja",
        "E-mail": l.r.email || "",
        Gsm: l.r.gsm || "",
        Opmerking: l.r.opmerking || "",
      })),
      s = XLSX.utils.book_new();
    (XLSX.utils.book_append_sheet(s, XLSX.utils.json_to_sheet(o), "Pontoise " + a), XLSX.writeFile(s, `Pontoise_${a}.xlsx`));
  }
}),
  document.addEventListener("change", (e) => {
    const t = e.target;
    if (t.dataset && t.dataset.change === "ptJaar") {
      UI.ptJaar = Number(t.value);
      try {
        saveUI();
      } catch {}
      renderBody();
    }
  }),
  document.addEventListener("input", (e) => {
    if (e.target.dataset && e.target.dataset.ptq !== void 0) {
      ((PTQ = e.target.value), renderBody());
      const t = $("[data-ptq]");
      t && (t.focus(), t.setSelectionRange(t.value.length, t.value.length));
    }
  }));
try {
  const e = ML_VELDEN.find((t) => t[0] === "Links");
  (e && !e[1].some((t) => t[0] === "link_pontoise") && e[1].splice(3, 0, ["link_pontoise", "Kandidaat stellen Pontoise (persoonlijk)"]),
    ML_LINKS.some((t) => t[0] === "{link_pontoise}") || ML_LINKS.splice(6, 0, ["{link_pontoise}", "Kandidaat stellen Pontoise"]));
} catch {}
{
  const e = mlMap;
  mlMap = function (t) {
    const n = e.apply(this, arguments),
      a = /^beheer\.vbha\.be$/.test(location.hostname) ? "https://vbha.be" : location.origin,
      r = Number(ptCfg().jaar);
    return ((n.link_pontoise = t && t.lidId ? `${a}/pontoise?v=${encodeURIComponent(t.lidId)}&j=${r}&t=@@SIG@@` : a + "/pontoise"), n);
  };
}
{
  const e = groepen;
  groepen = function () {
    const t = e.apply(this, arguments),
      n = t.find((s) => s.id === "betaald");
    if (!n || t.some((s) => s.id === "pt-niet")) return t;
    const a = Number(ptCfg().jaar),
      r = new Set(ptRij(a).map((s) => s.lidId)),
      o = t.indexOf(n);
    return (
      t.splice(
        o + 1,
        0,
        {
          sect: "Activiteiten",
          id: "pt-niet",
          label: `Pontoise ${a}: actieve leden die nog niet kandidaat zijn`,
          geblokt: [],
          list: n.list.filter((s) => s.lidId && !r.has(s.lidId)),
        },
        {
          sect: "Activiteiten",
          id: "pt-kand",
          label: `Pontoise ${a}: kandidaten en begeleiders`,
          geblokt: [],
          list: ptRangschik(a)
            .L.filter((s) => s.plek !== "niet")
            .map((s) => {
              const l = S.leden.get(s.r.lidId) || {};
              return {
                lidId: s.r.lidId,
                email: s.r.email || l.email,
                voornaam: l.voornaam || "",
                naam: ptNm(s.r),
                bedrag: "",
                mededeling: "",
                label: ptNm(s.r),
              };
            }),
        },
      ),
      t
    );
  };
}
{
  const e = document.createElement("style");
  ((e.textContent = `.pt-st{display:inline-block;padding:2px 9px;border-radius:99px;font-size:12px;font-weight:600;border:1px solid transparent}
.pt-st-goud{background:#FBF3DC;color:#7A5A0C;border-color:#E7D29A}.pt-st-zilver{background:#EEF0F3;color:#46505C;border-color:#D5DAE0}.pt-st-brons{background:#F7E9DD;color:#7E4419;border-color:#E6C7AE}.pt-st-geen{background:var(--sunken,#f1f1f2);color:var(--muted)}
.pt-vb{background:#EEF2FF;color:#3730A3;border:1px solid #C7D2FE}
.pt-sug{display:flex;flex-direction:column;gap:2px;margin-top:6px}.pt-sug-i{text-align:left;padding:8px 10px;border:1px solid var(--line);border-radius:8px;background:var(--surface,#fff);cursor:pointer;font:inherit;font-size:14px}.pt-sug-i:hover,.pt-sug-i:focus-visible{border-color:var(--accent,#c0161f)}.pt-sug-i small{color:var(--muted);margin-left:6px}
.pt-mob{display:none}
@media (max-width:760px){table.rcards.pt-t,.pt-t{display:none!important}.pt-mob{display:flex;flex-direction:column}
.pt-k{display:flex;gap:12px;align-items:flex-start;text-align:left;width:100%;padding:12px 14px;border:0;border-bottom:1px solid var(--line);background:none;font:inherit;color:inherit;cursor:pointer}.pt-k:last-child{border-bottom:0}
.pt-k-r{flex:none;width:22px;font-weight:700;color:var(--muted);padding-top:1px;font-variant-numeric:tabular-nums}.pt-k-m{flex:1;min-width:0;display:flex;flex-direction:column;gap:5px}
.pt-k-n{display:flex;justify-content:space-between;align-items:center;gap:8px}.pt-k-n b{font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pt-k-n .pill{flex:none}
.pt-k-i{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;font-size:13px;color:var(--muted)}}
.pt-bar{align-items:center;gap:14px;flex-wrap:wrap}.pt-ed{display:inline-flex;align-items:center;gap:8px;font-size:14px;font-weight:500}.pt-uitleg summary{cursor:pointer;list-style:none}.pt-uitleg summary::-webkit-details-marker{display:none}.pt-uitleg ul{margin:0;padding-left:20px;display:grid;gap:6px;font-size:14px;line-height:1.5}
@media (prefers-color-scheme:dark){.pt-st-goud{background:#3a2f10;color:#F0D98F;border-color:#5a4a1c}.pt-st-zilver{background:#2a2e34;color:#C9D0D8;border-color:#3d434b}.pt-st-brons{background:#3a2516;color:#E7B58F;border-color:#5a3a22}}`),
    document.head.appendChild(e));
}

async function uitnod(e) {
  const t = { soort: e, doel: "actief", overslaan: !0, erewacht: !1 },
    n = (u) => api("/api/mail?f=uitnodiging", { method: "POST", body: JSON.stringify({ ...u, actie: "aantal" }) });
  let a, r;
  try {
    [a, r] = await Promise.all([n(t), n({ ...t, doel: "alle" })]);
  } catch (u) {
    toast("Lukt niet: " + (u.message || u), !0);
    return;
  }
  let o = a;
  const s = () => `<div class="lbl" style="font-weight:600;margin:0 0 8px">Naar wie?</div>
    <div class="un-l">${[
      ["actief", "Alle actieve leden", `Lidgeld ${JAAR} in orde · ${a.totaal} leden`],
      ["alle", "Alle leden", `Ook wie het lidgeld nog niet betaalde · ${r.totaal} leden`],
    ]
      .map(
        ([u, m, h]) =>
          `<label class="un-o${t.doel === u ? " on" : ""}"><input type="radio" name="unDoel" value="${u}"${t.doel === u ? " checked" : ""}><span><b>${m}</b><small>${h}</small></span></label>`,
      )
      .join("")}</div>
    <label class="un-c"><input type="checkbox" id="unOver"${t.overslaan ? " checked" : ""}><b>Wie al ingeschreven is overslaan</b></label>
    <label class="un-c"><input type="checkbox" id="unEre"${t.erewacht ? " checked" : ""}><b>Ook de erewacht</b></label>
    <div id="unInfo"></div>`,
    l =
      () => `<div class="note un-n"><b>${o.aantal}</b> ${o.aantal === 1 ? "lid krijgt" : "leden krijgen"} een uitnodiging.${o.zonder ? ` <span class="muted small">(${o.zonder} zonder e-mailadres)</span>` : ""}</div>
    ${o.vorige ? `<div class="note warn">Er werd al een uitnodiging verstuurd op ${esc(fmtDate(String(o.vorige.op).slice(0, 10)))} (${o.vorige.aantal} leden).</div>` : ""}
    ${o.datum ? (o.open ? "" : '<div class="note warn">De inschrijvingen staan niet open. Zet ze open via het tandwiel voor je de uitnodiging verstuurt.</div>') : '<div class="note warn">Stel eerst de datum in via het tandwiel.</div>'}`;
  modal(
    "Leden uitnodigen · " + esc(a.titel),
    `<div class="un">${s()}</div>`,
    `<button class="btn" data-act="closeModal">Annuleren</button><button class="btn" id="unT"${a.datum && a.smtp ? "" : " disabled"}>${ic("mails")}Voorbeeld naar mij</button><button class="btn primary" id="unOk">Uitnodiging versturen</button>`,
  );
  const d = () => {
      const u = $("#unOk");
      u && (u.disabled = !(o.open && o.smtp && o.aantal > 0));
    },
    c = () => {
      const u = $("#unInfo");
      (u && (u.innerHTML = l()), d());
    };
  c();
  let i = 0;
  const p = async () => {
    const u = ++i;
    try {
      const m = await n(t);
      if (u !== i) return;
      ((o = m), c());
    } catch {}
  };
  ($("#modal .un").addEventListener("change", (u) => {
    const m = u.target;
    (m.name === "unDoel"
      ? ((t.doel = m.value), $$("#modal .un-o").forEach((h) => h.classList.toggle("on", h.querySelector("input").checked)))
      : m.id === "unOver"
        ? (t.overslaan = m.checked)
        : m.id === "unEre" && (t.erewacht = m.checked),
      p());
  }),
    ($("#unT").onclick = async (u) => {
      u.target.disabled = !0;
      try {
        const m = await api("/api/mail?f=uitnodiging", { method: "POST", body: JSON.stringify({ ...t, actie: "test" }) });
        toast("Voorbeeld verstuurd naar " + m.naar + ".");
      } catch (m) {
        toast("Lukt niet: " + (m.message || m), !0);
      }
      u.target.disabled = !1;
    }),
    ($("#unOk").onclick = () =>
      confirmBox(
        `De uitnodiging voor <b>${esc(a.titel)}</b> naar <b>${o.aantal}</b> ${o.aantal === 1 ? "lid" : "leden"} versturen?`,
        "Versturen",
        async () => {
          try {
            const u = await api("/api/mail?f=uitnodiging", { method: "POST", body: JSON.stringify({ ...t, actie: "versturen" }) });
            (closeModal(), toast(`${u.aantal} uitnodigingen staan klaar en worden de komende minuten verstuurd.`));
          } catch (u) {
            toast("Lukt niet: " + (u.message || u), !0);
          }
        },
      )));
}
for (const e of ["banket", "kinderfeest", "familiedag"]) {
  const t = VIEWS[e];
  if (!t) continue;
  const n = function () {
    const a = t.apply(this, arguments);
    if (canWrite && !(e === "banket" && UI.bkTab === "tafels") && !String(a.actions || "").includes('data-uitnod="')) {
      const r = `<button class="btn" data-uitnod="${e}">${ic("mails")}Leden uitnodigen</button>`,
        o = String(a.actions || "");
      let s = o.search(/<(button|a) class="btn primary/);
      (s < 0 && (s = o.lastIndexOf('<button class="btn iconbtn"')), (a.actions = s >= 0 ? o.slice(0, s) + r + o.slice(s) : o + r));
    }
    return a;
  };
  (Object.assign(n, t), (VIEWS[e] = n));
}
((ptUitnod = function () {
  return uitnod("pontoise");
}),
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-uitnod]");
    t && (e.preventDefault(), uitnod(t.dataset.uitnod));
  }));
{
  const e = document.createElement("style");
  ((e.textContent = `.un{display:grid;gap:12px;font-size:14.5px}.un-l{display:grid;gap:10px}
.un-o{display:flex;gap:12px;align-items:flex-start;border:1.5px solid var(--line);border-radius:12px;padding:12px 14px;cursor:pointer}.un-o.on{border-color:var(--accent,#c0161f)}
.un-o input{margin-top:3px;accent-color:var(--accent,#c0161f)}.un-o b{display:block}.un-o small{color:var(--muted);font-size:13px}
.un-c{display:flex;gap:10px;align-items:center;cursor:pointer}.un-c input{accent-color:var(--accent,#c0161f);width:17px;height:17px}.un .note{margin:0}.un .note.un-n{background:var(--info-soft,#E4EDFD);color:var(--info-ink,#173b80);border-color:transparent}`),
    document.head.appendChild(e));
}
function fdNieuw() {
  const e = fdCfg(),
    t = e.prijzen;
  let n = null;
  const a = [...S.leden.values()].filter((c) => c.naam && !c.dubbelVan && !c.overleden && !c.geenLid),
    r = (c) => String(naamVol(c)).trim().replace(/\s+/g, " "),
    o = (c) => {
      const i = norm(c).split(" ").filter(Boolean);
      return i.length
        ? a.filter((p) => {
            const u = norm(r(p));
            return i.every((m) => u.includes(m));
          })
        : [];
    };
  modal(
    "Nieuwe inschrijving · " + esc(e.titel || "Familiedag " + JAAR),
    `<form id="fFdN" class="form">
    <div class="full un-l fdn-wie"><label class="un-o on"><input type="radio" name="fdnWie" value="lid" checked><span><b>Lid</b></span></label><label class="un-o"><input type="radio" name="fdnWie" value="niet"><span><b>Geen lid</b></span></label></div>
    <div class="fld full" id="fdnLidW"><label for="fdnLid">Lid</label><input id="fdnLid" placeholder="Typ een naam (voornaam of familienaam)" autocomplete="off"><div id="fdnSug" class="pt-sug"></div></div>
    <div class="fld full" id="fdnNaamW" hidden><label for="fdnNaam">Naam</label><input id="fdnNaam" maxlength="100"></div>
    ${fld("fdnMail", "E-mailadres", '<input id="fdnMail" type="email" maxlength="160" placeholder="leeg = het adres van het lid">', "full")}
    <div class="fld full"><span class="lbl">Aantal personen</span><div class="fdn-pr">${t.map((c) => `<label class="fdn-r"><span><b>${esc(c.naam)}</b>${c.uitleg ? ` <small>${esc(c.uitleg)}</small>` : ""}<small>${Number(c.prijs) > 0 ? eur(Number(c.prijs)) + (c.lidGratis ? " · gratis voor leden" : "") : "gratis"}</small></span><input type="number" min="0" max="30" value="0" data-fdn="${esc(c.id)}"></label>`).join("")}</div></div>
    ${fld("fdnBedrag", "Te betalen", '<div class="sfx"><span>€</span><input id="fdnBedrag" inputmode="decimal" value="0"></div>')}
    <label class="un-c" style="align-self:end;padding-bottom:10px"><input type="checkbox" id="fdnBetaald"><b>Al betaald</b></label>
    ${fld("fdnOpm", "Opmerking", '<textarea id="fdnOpm" rows="2" maxlength="400"></textarea>', "full")}
    <p class="help full">Er wordt geen mail verstuurd.</p><div class="err full" id="fdnErr"></div></form>`,
    '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="fdnOk">Inschrijven</button>',
  );
  const s = () => $("input[name=fdnWie]:checked").value === "lid";
  let l = !1;
  const d = () => {
    if (l) return;
    let c = 0;
    for (const i of t) {
      const p = Math.max(0, parseInt($(`[data-fdn="${i.id}"]`).value, 10) || 0);
      c += p * (s() && i.lidGratis ? 0 : Number(i.prijs) || 0);
    }
    $("#fdnBedrag").value = String(Math.round(c * 100) / 100).replace(".", ",");
  };
  ($("#fFdN").addEventListener("input", (c) => {
    if ((c.target.id === "fdnBedrag" ? (l = !0) : c.target.dataset.fdn !== void 0 && d(), c.target.id === "fdnLid")) {
      const i = c.target.value.trim();
      if (n && i === r(n)) return;
      n = null;
      const p = i.length >= 2 ? o(i).slice(0, 8) : [];
      $("#fdnSug").innerHTML =
        p.map((u) => `<button type="button" class="pt-sug-i" data-fdk="${esc(u.id)}">${esc(r(u))}</button>`).join("") ||
        (i.length >= 2 ? '<div class="muted small" style="padding:6px 2px">Geen lid gevonden.</div>' : "");
    }
  }),
    $("#fFdN").addEventListener("change", (c) => {
      if (c.target.name === "fdnWie") {
        const i = s();
        (($("#fdnLidW").hidden = !i),
          ($("#fdnNaamW").hidden = i),
          $$("#fFdN .fdn-wie .un-o").forEach((p) => p.classList.toggle("on", p.querySelector("input").checked)),
          ($("#fdnMail").placeholder = i ? "leeg = het adres van het lid" : ""),
          d());
      }
    }),
    $("#fdnSug").addEventListener("click", (c) => {
      const i = c.target.closest("[data-fdk]");
      i && ((n = S.leden.get(i.dataset.fdk)), ($("#fdnLid").value = r(n)), ($("#fdnSug").innerHTML = ""), ($("#fdnErr").textContent = ""));
    }),
    setTimeout(() => {
      const c = $("#fdnLid");
      c && c.focus();
    }, 50),
    ($("#fdnOk").onclick = async () => {
      const c = $("#fdnErr");
      c.textContent = "";
      const i = s();
      let p = n;
      if (i && !p) {
        const w = o($("#fdnLid").value.trim());
        w.length === 1 && (p = w[0]);
      }
      if (i && !p) {
        c.textContent = "Kies het lid uit de suggesties onder het naamveld.";
        return;
      }
      const u = i ? `${p.naam} ${p.voornaam || ""}`.trim() : $("#fdnNaam").value.trim();
      if (!i && u.length < 3) {
        c.textContent = "Vul de naam in.";
        return;
      }
      if (i && fdLijst().some((w) => w.lidId === p.id)) {
        c.textContent = r(p) + " is al ingeschreven.";
        return;
      }
      const m = t
          .map((w) => {
            const N = Math.max(0, Math.min(30, parseInt($(`[data-fdn="${w.id}"]`).value, 10) || 0)),
              q = i && w.lidGratis ? 0 : Number(w.prijs) || 0;
            return N
              ? {
                  id: w.id,
                  naam: w.naam,
                  aantal: N,
                  prijs: q,
                  totaal: Math.round(N * q * 100) / 100,
                  gratis: !!(i && w.lidGratis && Number(w.prijs) > 0),
                }
              : null;
          })
          .filter(Boolean),
        h = m.reduce((w, N) => w + N.aantal, 0);
      if (!h) {
        c.textContent = "Vul in met hoeveel personen.";
        return;
      }
      const f = Math.max(0, Math.round(num($("#fdnBedrag").value) * 100) / 100),
        g = $("#fdnMail").value.trim() || (i ? String(p.email || "").trim() : ""),
        x = $("#fdnBetaald").checked,
        k = "fd-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6),
        z = {
          jaar: JAAR,
          bron: "beheer",
          ingediend: todayISO(),
          aangemeld: new Date().toISOString(),
          naam: u,
          lidId: i ? p.id : null,
          email: g,
          lijnen: m,
          personen: h,
          opmerking: $("#fdnOpm").value.trim(),
          teBetalen: f,
          betaald: f > 0 && x ? "OK" : null,
          ...(f > 0 && x ? { betaaldManueel: new Date().toISOString() } : {}),
          door: ME_NAME || "",
        };
      closeModal();
      try {
        (await write("familiedag", k, z), toast(u + " ingeschreven."));
      } catch {}
    }));
}
{
  const e = VIEWS.familiedag,
    t = function () {
      const n = e.apply(this, arguments);
      if (canWrite && !String(n.actions || "").includes('data-act="fdNieuw"')) {
        const a = `<button class="btn primary" data-act="fdNieuw">${ic("plus")}Nieuwe inschrijving</button>`,
          r = String(n.actions || ""),
          o = r.lastIndexOf('<button class="btn iconbtn"');
        n.actions = o >= 0 ? r.slice(0, o) + a + r.slice(o) : r + a;
      }
      return n;
    };
  (Object.assign(t, e), (VIEWS.familiedag = t));
}
document.addEventListener("click", (e) => {
  e.target.closest('[data-act="fdNieuw"]') && (e.preventDefault(), fdNieuw());
});
{
  const e = document.createElement("style");
  ((e.textContent = `.fdn-wie{grid-template-columns:1fr 1fr}.fdn-wie .un-o{padding:10px 12px;align-items:center}
.fdn-pr{display:grid;gap:8px}.fdn-r{display:flex;align-items:center;justify-content:space-between;gap:12px;border:1px solid var(--line);border-radius:10px;padding:8px 12px}
.fdn-r span{display:flex;flex-direction:column}.fdn-r small{color:var(--muted);font-size:12.5px}.fdn-r input{width:80px;text-align:center}`),
    document.head.appendChild(e));
}
(COLS.includes("pontoise_bezoek") || COLS.push("pontoise_bezoek"), (S.pontoise_bezoek = S.pontoise_bezoek || new Map()));
const pbPlus = (e, t) => {
    const n = new Date(e + "T12:00:00");
    return (n.setDate(n.getDate() + t), n.toISOString().slice(0, 10));
  },
  pbCfg = () => {
    const e = S.config.get("pontoise_bezoek") || {},
      t = (S.config.get("banket") || {}).datum || "",
      n = { ...e };
    return (
      (n.jaar = Number(e.jaar) || Number(String(t).slice(0, 4)) || Number(JAAR)),
      (n.van = /^\d{4}-\d{2}-\d{2}$/.test(e.van || "") ? e.van : t && Number(t.slice(0, 4)) === n.jaar ? pbPlus(t, -1) : ""),
      (n.tot = /^\d{4}-\d{2}-\d{2}$/.test(e.tot || "") ? e.tot : n.van ? pbPlus(n.van, 2) : ""),
      (n.max = Math.max(1, Number(e.max) || 8)),
      (n.contacten = String(e.contacten || "")),
      (n.meldAan = String(e.meldAan || "")),
      (n.info = String(e.info || "")),
      n
    );
  },
  pbRij = (e) =>
    [...S.pontoise_bezoek.values()]
      .filter((t) => Number(t.jaar) === Number(e))
      .sort((t, n) => String(t.aangemeld || "").localeCompare(String(n.aangemeld || ""))),
  pbTabs = (e) =>
    `<nav class="tabs" aria-label="Onderdelen Pontoise"><a href="#pontoise" data-pttab="wij" class="${e !== "bezoek" ? "on" : ""}">Wij naar Pontoise</a><a href="#pontoise" data-pttab="bezoek" class="${e === "bezoek" ? "on" : ""}">Pontoise naar Aalst</a></nav>`;
{
  const e = VIEWS.pontoise,
    t = function () {
      const n = e.apply(this, arguments);
      if (UI.ptTab !== "bezoek") {
        const r = n.body;
        return (
          (n.body = function () {
            return pbTabs("wij") + r.apply(this, arguments);
          }),
          n
        );
      }
      const a = pbCfg();
      return {
        title: "Pontoise",
        sub: "Bezoek van de collega's van Pontoise aan Aalst",
        actions: `<a class="btn" href="/visite" target="_blank" rel="noopener" title="Franstalige inschrijfpagina">${ic("link")}Inschrijfpagina (FR)${typeof insPill == "function" && typeof insStatus == "function" ? insPill(insStatus(a, a.jaar + "-09-30")) : ""}</a>${canWrite ? `<button class="btn" data-pb="uitnod">${ic("mails")}Uitnodiging (FR)</button><button class="btn primary" data-pb="nieuw">${ic("plus")}Nieuwe inschrijving</button>` : ""}<button class="btn iconbtn" data-w data-pb="inst" title="Instellingen bezoek Pontoise" aria-label="Instellingen bezoek Pontoise">${ic("instellingen")}</button>`,
        body() {
          const r = pbCfg(),
            o = pbRij(r.jaar),
            s = o.reduce((c, i) => c + (Number(i.aantal) || 0), 0),
            l = typeof insTot == "function" ? insTot(r, r.jaar + "-09-30") : r.inschrijvenTot,
            d = (r.uitgenodigd || {})[r.jaar];
          return `${pbTabs("bezoek")}${r.van ? "" : '<div class="note">Stel eerst de data van het bezoek in via het tandwiel.</div>'}
      <p class="muted small" style="margin:0 0 12px">Bezoek ${r.van ? esc(fmtDate(r.van)) + (r.tot && r.tot !== r.van ? " – " + esc(fmtDate(r.tot)) : "") : "(data nog in te stellen)"}${l ? ` · doorgeven tot ${esc(fmtDate(l))}` : ""}${d ? ` · uitnodiging verstuurd op ${esc(fmtDate(String(d.op).slice(0, 10)))}` : ""}</p>
      <div class="tiles"><div class="tile hero"><span class="lbl">Personen ${r.jaar}</span><span class="val">${s} / ${r.max}</span><span class="hint">${o.length} ${o.length === 1 ? "inschrijving" : "inschrijvingen"}</span></div></div>
      ${
        o.length
          ? o
              .map(
                (
                  c,
                ) => `<div class="panel pb-k click" data-pb="toon" data-id="${esc(c.id)}"><div class="panel-b"><div class="pb-h"><div><b>${esc((c.contact || {}).naam || "")}</b><div class="muted small">${[(c.contact || {}).email, (c.contact || {}).tel].filter(Boolean).map(esc).join(" · ")}</div></div><span class="pill ok">${c.aantal} ${c.aantal === 1 ? "persoon" : "personen"}</span></div>
        <ol class="pb-n">${(c.personen || []).map((i) => `<li>${esc(i.naam)}</li>`).join("")}</ol>${c.opmerking ? `<p class="muted small" style="margin:8px 0 0">${esc(c.opmerking)}</p>` : ""}
        <p class="muted small" style="margin:8px 0 0">${c.bron === "beheer" ? "Ingevoerd in de beheerapp" : "Via de inschrijfpagina"} op ${esc(fmtDate(String(c.aangemeld || "").slice(0, 10)))}${c.gewijzigd ? `, gewijzigd op ${esc(fmtDate(String(c.gewijzigd).slice(0, 10)))}` : ""}</p></div></div>`,
              )
              .join("")
          : `<div class="panel"><div class="empty">Nog geen inschrijving van Pontoise voor ${r.jaar}.</div></div>`
      }`;
        },
      };
    };
  (Object.assign(t, e), (VIEWS.pontoise = t));
}
function pbInst() {
  const e = pbCfg(),
    t = canWrite ? "" : " disabled";
  modal(
    "Instellingen bezoek Pontoise",
    `<form id="fPb" class="form">${typeof insVelden == "function" ? insVelden(e, e.jaar + "-09-30", "") : ""}
    ${fld("pbJ", "Jaar (weekend van het banket)", `<input id="pbJ" type="number" min="2015" max="2100" value="${esc(e.jaar)}"${t}>`)}
    ${fld("pbM", "Maximum personen", `<input id="pbM" type="number" min="1" max="30" value="${esc(e.max)}"${t}>`)}
    ${fld("pbV", "Aankomst (vrijdag)", `<input id="pbV" type="date" value="${esc(e.van || "")}"${t}>`)}${fld("pbT", "Vertrek (zondag)", `<input id="pbT" type="date" value="${esc(e.tot || "")}"${t}>`)}
    ${fld("pbI", "Info op de inschrijfpagina (in het Frans)", `<textarea id="pbI" rows="3" maxlength="800"${t}>${esc(e.info)}</textarea>`, "full")}
    ${fld("pbC", "E-mailadressen van Pontoise (voor de uitnodiging)", `<textarea id="pbC" rows="2" placeholder="bv. contact@pompiers-pontoise.fr"${t}>${esc(e.contacten)}</textarea>`, "full")}
    ${fld("pbA", "Melding inschrijving naar", `<input id="pbA" type="email" value="${esc(e.meldAan)}" placeholder="info@vbha.be"${t}>`, "full")}
    <span class="help full">Standaard: vrijdag tot en met zondag van het banketweekend, doorgeven tegen 30 september.</span><div class="err full" id="pbErr"></div></form>`,
    `<button class="btn" data-act="closeModal">Annuleren</button>${canWrite ? '<button class="btn primary" id="pbOk">Bewaren</button>' : ""}`,
    { wide: !0 },
  );
  const n = $("#pbOk");
  n &&
    (n.onclick = async () => {
      const a = Number($("#pbJ").value),
        r = $("#pbV").value,
        o = $("#pbT").value,
        s = $("#pbA").value.trim(),
        l = typeof insLees == "function" ? insLees() : {};
      if (!(a >= 2015 && a <= 2100)) {
        $("#pbErr").textContent = "Vul een geldig jaar in.";
        return;
      }
      if (r && o && o < r) {
        $("#pbErr").textContent = "Het vertrek ligt vóór de aankomst.";
        return;
      }
      if (s && !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(s)) {
        $("#pbErr").textContent = "Vul een geldig e-mailadres in.";
        return;
      }
      const d = {
        ...stripId(S.config.get("pontoise_bezoek") || {}),
        jaar: a,
        van: r,
        tot: o,
        max: Math.max(1, Number($("#pbM").value) || 8),
        info: $("#pbI").value.trim(),
        contacten: $("#pbC").value.trim(),
        meldAan: s,
        ...(l.open !== void 0 ? { open: l.open } : {}),
        ...(/^\d{4}-\d{2}-\d{2}$/.test(l.inschrijvenTot || "") ? { inschrijvenTot: l.inschrijvenTot } : {}),
      };
      (closeModal(), await write("config", "pontoise_bezoek", d), toast("Instellingen bewaard."));
    });
}
function pbBewerk(e) {
  const t = pbCfg(),
    n = e ? S.pontoise_bezoek.get(e) : null,
    a = canWrite ? "" : " disabled";
  let r = n ? Math.max(1, Number(n.aantal) || 1) : 1,
    o = n ? (n.personen || []).map((c) => c.naam) : [];
  modal(
    n ? "Inschrijving Pontoise " + t.jaar : "Nieuwe inschrijving · Pontoise " + t.jaar,
    `<form id="fPbE" class="form">
    ${fld("pbeN", "Contactpersoon", inp("pbeN", n ? (n.contact || {}).naam : "", 'maxlength="100"' + a), "full")}
    ${fld("pbeE", "E-mail", inp("pbeE", n ? (n.contact || {}).email : "", 'type="email" maxlength="160"' + a))}${fld("pbeT", "Telefoon", inp("pbeT", n ? (n.contact || {}).tel : "", 'maxlength="40"' + a))}
    ${fld("pbeA", "Aantal personen", `<select id="pbeA"${a}>${Array.from({ length: t.max }, (c, i) => `<option value="${i + 1}"${i + 1 === r ? " selected" : ""}>${i + 1}</option>`).join("")}</select>`)}
    <div class="fld full"><span class="lbl">Namen</span><div id="pbeL" style="display:grid;gap:8px"></div></div>
    ${fld("pbeO", "Opmerking", `<textarea id="pbeO" rows="2" maxlength="600"${a}>${esc((n && n.opmerking) || "")}</textarea>`, "full")}<div class="err full" id="pbeErr"></div></form>`,
    `${n && canWrite ? '<button class="btn danger" id="pbeDel" style="margin-right:auto">Verwijderen</button>' : ""}<button class="btn" data-act="closeModal">${canWrite ? "Annuleren" : "Sluiten"}</button>${canWrite ? '<button class="btn primary" id="pbeOk">Bewaren</button>' : ""}`,
  );
  const s = () => {
    ((o = $$("#pbeL input").length
      ? $$("#pbeL input")
          .map((c) => c.value)
          .concat(o.slice($$("#pbeL input").length))
      : o),
      ($("#pbeL").innerHTML = Array.from(
        { length: r },
        (c, i) => `<input placeholder="Persoon ${i + 1}" maxlength="100" value="${esc(o[i] || "")}"${a}>`,
      ).join("")));
  };
  (s(),
    ($("#pbeA").onchange = (c) => {
      ((r = Number(c.target.value) || 1), s());
    }));
  const l = $("#pbeOk");
  l &&
    (l.onclick = async () => {
      const c = $$("#pbeL input").map((g) => g.value.trim()),
        i = $("#pbeN").value.trim(),
        p = $("#pbeE").value.trim();
      if (i.length < 2) {
        $("#pbeErr").textContent = "Vul de contactpersoon in.";
        return;
      }
      if (c.some((g) => g.length < 2)) {
        $("#pbeErr").textContent = "Vul de naam van elke persoon in.";
        return;
      }
      const u = e || "pb-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6),
        { id: m, ...h } = n || {},
        f = {
          ...h,
          jaar: n ? n.jaar : t.jaar,
          contact: { naam: i, email: p, tel: $("#pbeT").value.trim() },
          aantal: r,
          personen: c.map((g) => ({ naam: g })),
          opmerking: $("#pbeO").value.trim(),
          bron: (n && n.bron) || "beheer",
          aangemeld: n ? n.aangemeld : new Date().toISOString(),
          ...(n ? { gewijzigd: new Date().toISOString() } : {}),
          nieuw: !1,
        };
      closeModal();
      try {
        (await write("pontoise_bezoek", u, f), toast("Bewaard."));
      } catch {}
    });
  const d = $("#pbeDel");
  d &&
    (d.onclick = () =>
      confirmBox("Deze inschrijving van Pontoise verwijderen?", "Verwijderen", async () => {
        (closeModal(), await write("pontoise_bezoek", e, null, { del: !0 }), toast("Verwijderd."));
      }));
}
function pbUitnod() {
  const e = pbCfg();
  (modal(
    "Uitnodiging Pontoise (in het Frans)",
    `<div class="form"><p class="full" style="margin:0">De collega's van Pontoise krijgen een Franstalige mail met een knop naar de inschrijfpagina, om door te geven met hoeveel ze komen (max. ${e.max}) en hun namen${e.van ? ` voor het weekend van ${esc(fmtDate(e.van))}` : ""}.</p>
    ${fld("pbuA", "Naar", `<textarea id="pbuA" rows="2" placeholder="e-mailadressen, gescheiden door een komma">${esc(e.contacten)}</textarea>`, "full")}
    ${(e.uitgenodigd || {})[e.jaar] ? `<div class="note warn full">Er werd al een uitnodiging verstuurd op ${esc(fmtDate(String(e.uitgenodigd[e.jaar].op).slice(0, 10)))}.</div>` : ""}
    <p class="muted small full" style="margin:0">De tekst pas je aan in Mails › Automatische mails › “Pontoise: uitnodiging bezoek (Frans)”.</p></div>`,
    `<button class="btn" data-act="closeModal">Annuleren</button><button class="btn" id="pbuT">${ic("mails")}Voorbeeld naar mij</button><button class="btn primary" id="pbuOk"${e.van ? "" : " disabled"}>Versturen</button>`,
  ),
    ($("#pbuT").onclick = async (t) => {
      t.target.disabled = !0;
      try {
        const n = await api("/api/mail?f=visite", { method: "POST", body: JSON.stringify({ actie: "test" }) });
        toast("Voorbeeld verstuurd naar " + n.naar + ".");
      } catch (n) {
        toast("Lukt niet: " + (n.message || n), !0);
      }
      t.target.disabled = !1;
    }),
    ($("#pbuOk").onclick = async (t) => {
      const n = $("#pbuA").value;
      t.target.disabled = !0;
      try {
        const a = await api("/api/mail?f=visite", { method: "POST", body: JSON.stringify({ actie: "versturen", aan: n }) });
        (closeModal(), toast(`Uitnodiging verstuurd naar ${a.aantal} ${a.aantal === 1 ? "adres" : "adressen"}.`));
      } catch (a) {
        (toast("Lukt niet: " + (a.message || a), !0), (t.target.disabled = !1));
      }
    }));
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-pttab]");
  if (t) {
    (e.preventDefault(), (UI.ptTab = t.dataset.pttab));
    try {
      saveUI();
    } catch {}
    render(!0);
    return;
  }
  const n = e.target.closest("[data-pb]");
  if (!n) return;
  e.preventDefault();
  const a = n.dataset.pb;
  a === "inst" ? pbInst() : a === "nieuw" ? pbBewerk(null) : a === "toon" ? pbBewerk(n.dataset.id) : a === "uitnod" && pbUitnod();
});
{
  const e = document.createElement("style");
  ((e.textContent = `.pb-k .panel-b{display:flex;flex-direction:column}.pb-h{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}
.pb-n{margin:10px 0 0;padding-left:22px;display:grid;gap:3px;font-size:14.5px}.pb-k{cursor:pointer}.pb-k:hover{border-color:var(--line-strong,#ccc)}`),
    document.head.appendChild(e));
}
async function writeVers(e, t, n) {
  let a = null;
  try {
    const { data: s, error: l } = await SB.from(e).select("data").eq("id", t).maybeSingle();
    !l && s && (a = s.data || {});
  } catch {}
  const r = S[e] && S[e].get ? S[e].get(t) : null;
  if (!a && !r) return;
  const o = a || stripId(r);
  return write(e, t, { ...o, ...n });
}
let EW_OUD = null;
const ewWerkMail = (e) => /@zonezuidoost\.be\s*$/i.test(String(e || ""));
{
  const e = lidForm;
  lidForm = function (t) {
    return ((EW_OUD = (t && t.id) || (t && Object.keys(t).length) ? t : null), e.apply(this, arguments));
  };
}
{
  const e = readLid;
  readLid = function () {
    const t = e.apply(this, arguments);
    if (!t) return t;
    if (t.categorie === "Erewacht" && !(EW_OUD && EW_OUD.categorie === "Erewacht")) {
      const n = String(t.email || "").trim(),
        a = $("#lidErr");
      if (!n || ewWerkMail(n)) {
        a &&
          (a.textContent = n
            ? "Een lid van de erewacht heeft geen adres @zonezuidoost.be meer. Vul een ander e-mailadres in (bv. een privéadres)."
            : "Vul een e-mailadres in: een lid van de erewacht heeft een eigen e-mailadres nodig (niet @zonezuidoost.be).");
        const r = $('#fLid [name="email"]') || $("#fLid #email");
        return (r && (r.focus(), r.classList.add("invalid")), null);
      }
    }
    return t;
  };
}
ICON.huur = '<path d="M3 11l9-6 9 6"/><path d="M5 10v10M19 10v10"/><path d="M3 11h18"/><path d="M9 20v-4h6v4"/>';
for (const e of ["huur", "huur_items"]) COLS.includes(e) || (COLS.push(e), (S[e] = S[e] || new Map()));
{
  const e = NAV.find((t) => !Array.isArray(t) && t.id === "vereniging");
  if (e && !e.items.some((t) => t[0] === "huur")) {
    const t = e.items.findIndex((n) => n[0] === "sponsors");
    e.items.splice(t >= 0 ? t + 1 : e.items.length, 0, ["huur", "Materiaalverhuur"]);
  }
}
{
  const e = NAV.find((t) => !Array.isArray(t) && t.id === "vereniging");
  if (e) {
    let t = null;
    for (const a of NAV) {
      if (Array.isArray(a)) continue;
      const r = (a.items || []).findIndex((o) => o[0] === "webshop");
      r >= 0 && a !== e && (t = a.items.splice(r, 1)[0]);
    }
    const n = NAV.findIndex((a) => Array.isArray(a) && a[0] === "webshop");
    if ((n >= 0 && (t = NAV.splice(n, 1)[0]), t && !e.items.some((a) => a[0] === "webshop"))) {
      const a = e.items.findIndex((r) => r[0] === "huur");
      e.items.splice(a >= 0 ? a + 1 : e.items.length, 0, t);
    }
  }
}
if (
  (ROUTES.some((e) => e[0] === "huur") || ROUTES.push(["huur", "Materiaalverhuur"]),
  typeof FUNC < "u" && !FUNC.some((e) => e[0] === "huur"))
) {
  const e = FUNC.findIndex((t) => t[0] === "sponsors");
  (FUNC.splice(e >= 0 ? e + 1 : FUNC.length, 0, ["huur", "Materiaalverhuur", ["huur"], "Vereniging"]),
    typeof FUNC_VAN < "u" && (FUNC_VAN.huur = "huur"));
}
typeof LOG_TYPE < "u" && Object.assign(LOG_TYPE, { huur: "Huur", huur_items: "Huurartikel" });
const huMag = () => canWrite,
  huItems = () =>
    [...S.huur_items.values()].sort(
      (e, t) => (Number(e.volgorde) || 0) - (Number(t.volgorde) || 0) || String(e.naam).localeCompare(String(t.naam), "nl"),
    );
async function huApi(e) {
  return api("/api/mail?f=huur", { method: "POST", body: JSON.stringify(e) });
}
function huBlok(e, t, n) {
  const a = huItems();
  if (!a.length) {
    toast("Voeg eerst een artikel toe.", !0);
    return;
  }
  (setTimeout(() => {
    if (!e) return;
    const r = $("#hbV"),
      o = $("#hbT");
    (r && (r.value = e),
      o && (o.value = n || e),
      t &&
        document.querySelectorAll("[data-hb]").forEach((s) => {
          s.dataset.hb !== t && (s.value = 0);
        }));
  }, 0),
    modal(
      "Data blokkeren (eigen gebruik)",
      `<form id="fHB" class="form" onsubmit="return false"><p class="full muted" style="margin:0">Gebruikt de vriendenkring het materiaal zelf (bv. op een activiteit)? Blokkeer die dagen, dan kunnen leden het dan niet huren.</p>
    ${fld("hbV", "Van", '<input id="hbV" type="date">')}${fld("hbT", "Tot en met", '<input id="hbT" type="date">')}
    <div class="fld full"><span class="lbl">Artikels</span><div class="fdn-pr">${a.map((r) => `<label class="fdn-r"><span><b>${esc(r.naam)}</b><small>${Math.max(1, Number(r.aantal) || 1)} ${Math.max(1, Number(r.aantal) || 1) === 1 ? "stuk" : "stuks"}</small></span><input type="number" min="0" max="${Math.max(1, Number(r.aantal) || 1)}" value="${Math.max(1, Number(r.aantal) || 1)}" data-hb="${esc(r.id)}"></label>`).join("")}</div></div>
    ${fld("hbR", "Waarvoor?", '<input id="hbR" maxlength="300" placeholder="bv. Familiedag">', "full")}<div class="err full" id="hbE"></div></form>`,
      '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="hbOk">Blokkeren</button>',
      { wide: !0 },
    ),
    $("#fHB").addEventListener("change", (r) => {
      r.target.id === "hbV" && !$("#hbT").value && ($("#hbT").value = r.target.value);
    }),
    ($("#hbOk").onclick = async () => {
      const r = $("#hbE"),
        o = $("#hbV").value,
        s = $("#hbT").value || o,
        l = {};
      if (
        ($$("[data-hb]").forEach((c) => {
          const i = parseInt(c.value, 10) || 0;
          i > 0 && (l[c.dataset.hb] = i);
        }),
        !o)
      ) {
        r.textContent = "Kies de data.";
        return;
      }
      if (!Object.keys(l).length) {
        r.textContent = "Kies minstens één artikel.";
        return;
      }
      const d = $("#hbOk");
      d.disabled = !0;
      try {
        (await huApi({ actie: "blokkeer", van: o, tot: s, items: l, reden: $("#hbR").value }), closeModal(), toast("Data geblokkeerd."));
      } catch (c) {
        ((r.textContent = c.message), (d.disabled = !1));
      }
    }));
}
{
  let e = null;
  const t = () => (e ? [...document.querySelectorAll(`.hu-kal td[data-bd][data-it="${CSS.escape(e.it)}"]`)] : []),
    n = () => {
      const [r, o] = [e.van, e.tot].sort();
      for (const s of document.querySelectorAll(".hu-kal td.hk-sel")) s.classList.remove("hk-sel");
      for (const s of t()) s.dataset.bd >= r && s.dataset.bd <= o && s.classList.add("hk-sel");
    };
  (document.addEventListener("pointerdown", (r) => {
    const o = r.target.closest(".hu-kal td[data-bd]");
    !o || r.button > 0 || (r.preventDefault(), (e = { it: o.dataset.it, van: o.dataset.bd, tot: o.dataset.bd, id: r.pointerId }), n());
  }),
    document.addEventListener("pointermove", (r) => {
      if (!e || r.pointerId !== e.id) return;
      const o = document.elementFromPoint(r.clientX, r.clientY),
        s = o && o.closest(".hu-kal td[data-bd]");
      s && s.dataset.it === e.it && s.dataset.bd !== e.tot && ((e.tot = s.dataset.bd), n());
    }));
  const a = (r) => {
    if (!e || r.pointerId !== e.id) return;
    const o = e;
    e = null;
    for (const d of document.querySelectorAll(".hu-kal td.hk-sel")) d.classList.remove("hk-sel");
    if (r.type === "pointercancel") return;
    const [s, l] = [o.van, o.tot].sort();
    huBlok(s, o.it, l);
  };
  (document.addEventListener("pointerup", a), document.addEventListener("pointercancel", a));
}
{
  const e = nieuweInschr;
  nieuweInschr = function () {
    return [...e(), ...[...S.huur.values()].filter((t) => t.nieuw && t.lidId && t.staat !== "geannuleerd")];
  };
}
inschrMelding = function () {
  const e = nieuweInschr();
  if (!e.length) return "";
  const t = (c) => (i) => S[c] && S[c].has(i.id),
    n = e.filter(t("banket")).length,
    a = e.filter(t("kinderfeest")).length,
    r = e.filter(t("huur")).length,
    o = (c) =>
      e
        .filter(t(c))
        .map((i) => i.id)
        .sort()
        .join(","),
    s = (c, i, p, u, m) =>
      i ? `<a class="nm-i" href="#${c}" data-id="${esc(o(c))}"><b>${p}</b><span>${i} ${i === 1 ? u : m}</span></a>` : "",
    l = n + a,
    d =
      r && !l
        ? r === 1
          ? "Er is een nieuwe reservatie"
          : r + " nieuwe reservaties"
        : e.length === 1
          ? "Er is een nieuwe inschrijving"
          : e.length + " nieuwe inschrijvingen en reservaties";
  return `<div class="nmeld" role="status"><span class="nm-ic">${ic("inschrijving")}</span><div class="nm-body"><b data-t0="${d} binnengekomen">Meldingen</b>
  <div class="nm-l">${s("banket", n, "Banket", "nieuwe inschrijving", "nieuwe inschrijvingen")}${s("kinderfeest", a, "Kinderfeest", "nieuwe inschrijving", "nieuwe inschrijvingen")}${s("huur", r, "Materiaalverhuur", "nieuwe reservatie", "nieuwe reservaties")}</div></div>${canWrite ? `<button type="button" class="nm-x" data-act="inschrGezien" aria-label="Melding sluiten" title="Melding sluiten">${ic("x")}</button>` : ""}</div>`;
};
async function huFotosTerug() {
  let e = 0;
  for (const t of huItems()) {
    const n = [...(t.afbeeldingen || [])],
      a = [];
    let r = t.hoofd,
      o = !1;
    for (let s = 0; s < n.length; s++) {
      const l = n[s];
      try {
        const { data: d } = await SB.from("beelden").select("data").eq("id", l).maybeSingle();
        if (!d || !d.data || !d.data.web || !d.data.vierkant) continue;
        const c = await new Promise((Z, ee) => {
            const U = new Image();
            ((U.onload = () => Z(U)), (U.onerror = ee), (U.src = "data:" + (d.data.mime || "image/jpeg") + ";base64," + d.data.web));
          }),
          i = c.naturalWidth,
          p = document.createElement("canvas");
        p.width = p.height = i;
        const u = p.getContext("2d");
        u.drawImage(c, 0, 0);
        const m = u.getImageData(0, 0, i, i).data,
          h = [0, 1, 2].map((Z) => (m[Z] + m[(i - 1) * 4 + Z] + m[i * (i - 1) * 4 + Z] + m[(i * i - 1) * 4 + Z]) / 4),
          f = (Z, ee) => {
            const U = (ee * i + Z) * 4;
            return Math.abs(m[U] - h[0]) < 14 && Math.abs(m[U + 1] - h[1]) < 14 && Math.abs(m[U + 2] - h[2]) < 14;
          },
          g = (Z) => {
            let ee = 0;
            for (let U = 0; U < i; U += 2) f(U, Z) || ee++;
            return ee < (i / 2) * 0.01;
          },
          x = (Z) => {
            let ee = 0;
            for (let U = 0; U < i; U += 2) f(Z, U) || ee++;
            return ee < (i / 2) * 0.01;
          };
        let k = 0;
        for (; k < i / 2 && g(k); ) k++;
        let z = 0;
        for (; z < i / 2 && g(i - 1 - z); ) z++;
        let w = 0;
        for (; w < i / 2 && x(w); ) w++;
        let N = 0;
        for (; N < i / 2 && x(i - 1 - N); ) N++;
        const q = Math.min(k, z),
          F = Math.min(w, N);
        let C = i,
          K = i,
          P = 0,
          W = 0;
        if (q >= F && q > 2) ((W = q + 3), (K = i - 2 * W));
        else if (F > 2) ((P = F + 3), (C = i - 2 * P));
        else continue;
        const R = document.createElement("canvas");
        ((R.width = C), (R.height = K), R.getContext("2d").drawImage(c, P, W, C, K, 0, 0, C, K));
        const Y = R.toDataURL("image/jpeg", 0.9).split(",")[1],
          Q = "huur-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
          { vierkant: X, ...T } = d.data,
          { error: ae } = await SB.from("beelden").upsert({
            id: Q,
            data: { ...T, mime: "image/jpeg", web: Y, op: new Date().toISOString() },
          });
        if (ae) throw ae;
        ((n[s] = Q), r === l && (r = Q), a.push(l), (o = !0), e++);
      } catch (d) {
        toast("Foto van " + t.naam + ": " + (d.message || d), !0);
      }
    }
    if (o) {
      const { id: s, ...l } = t;
      await write("huur_items", s, { ...l, afbeeldingen: n, hoofd: r && n.includes(r) ? r : n[0] || null });
      for (const d of a)
        try {
          await SB.from("beelden").delete().eq("id", d);
        } catch {}
    }
  }
  return (e && toast(`${e} ${e === 1 ? "foto" : "foto's"} teruggezet naar de oorspronkelijke verhouding.`), e);
}
let HU_VK = !1;
setInterval(() => {
  HU_VK ||
    !huMag() ||
    location.hash !== "#huur" ||
    !S.config ||
    !S.huur_items.size ||
    (S.config.get("huur") || {}).fotosTerug ||
    ((HU_VK = !0),
    huFotosTerug()
      .then(() => write("config", "huur", { fotosTerug: new Date().toISOString() }, { merge: !0 }))
      .catch(() => {
        HU_VK = !1;
      }));
}, 2e3);
{
  const e = (a) => {
      if (a.dataset.stp) return;
      a.dataset.stp = "1";
      const r = document.createElement("span");
      ((r.className = "step hu-stp"), r.setAttribute("role", "group"));
      const o = (c, i, p) => {
          const u = document.createElement("button");
          return (
            (u.type = "button"),
            (u.textContent = c),
            u.setAttribute("aria-label", p),
            (u.onclick = (m) => {
              (m.preventDefault(), m.stopPropagation());
              const h = a.min !== "" ? Number(a.min) : -1 / 0,
                f = a.max !== "" ? Number(a.max) : 1 / 0,
                g = Math.min(f, Math.max(h, (Number(a.value) || 0) + i));
              ((a.value = g),
                a.dispatchEvent(new Event("input", { bubbles: !0 })),
                a.dispatchEvent(new Event("change", { bubbles: !0 })),
                d());
            }),
            u
          );
        },
        s = o("−", -1, "Min"),
        l = o("+", 1, "Plus");
      (a.parentNode.insertBefore(r, a), r.append(s, a, l));
      const d = () => {
        const c = Number(a.value) || 0;
        ((s.disabled = a.disabled || (a.min !== "" && c <= Number(a.min))),
          (l.disabled = a.disabled || (a.max !== "" && c >= Number(a.max))));
      };
      (a.addEventListener("input", d), d());
    },
    t = () => document.querySelectorAll(".fdn-r input[type=number]:not([data-stp])").forEach(e);
  new MutationObserver(() => t()).observe(document.body, { childList: !0, subtree: !0 });
  const n = document.createElement("style");
  ((n.textContent = `.hu-stp input{width:44px!important;min-width:0;height:30px;border:0!important;border-left:1px solid var(--line)!important;border-right:1px solid var(--line)!important;border-radius:0!important;box-shadow:none!important;background:none!important;text-align:center;font-size:14px;font-variant-numeric:tabular-nums;padding:0!important;-moz-appearance:textfield;appearance:textfield}
.hu-stp input::-webkit-outer-spin-button,.hu-stp input::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}.fdn-r span.hu-stp,span.hu-stp{display:inline-flex!important;flex-direction:row!important;align-items:center;flex:none}.hu-stp button{width:32px;height:32px}`),
    document.head.appendChild(n));
}
const VO_OPM = [
    ["nakijken", "In VBHA-opmaak zetten, eerst nakijken"],
    ["auto", "In VBHA-opmaak zetten, automatisch"],
    ["rand", "Origineel behouden (enkel VBHA-kader)"],
  ],
  voOpm = () => {
    try {
      const e = localStorage.getItem("vaOpmaak");
      if (VO_OPM.some((t) => t[0] === e)) return e;
    } catch {}
    return "nakijken";
  },
  voZetOpm = (e) => {
    try {
      localStorage.setItem("vaOpmaak", e);
    } catch {}
  };
async function voLijnen(e) {
  VA_PDFJS ||
    (VA_PDFJS = import("/pdfjs/pdf.min.mjs")
      .then((r) => ((r.GlobalWorkerOptions.workerSrc = "/pdfjs/worker-pf.mjs"), r))
      .catch((r) => {
        throw ((VA_PDFJS = null), r);
      }));
  const t = await VA_PDFJS,
    n = await t.getDocument({ data: new Uint8Array(await e.arrayBuffer()) }).promise,
    a = [];
  for (let r = 1; r <= n.numPages; r++) {
    const o = await n.getPage(r);
    try {
      await o.getOperatorList();
    } catch {}
    const s = await o.getTextContent(),
      l = new Map(),
      d = (i) => {
        if (l.has(i)) return l.get(i);
        let p = !1;
        try {
          const u = o.commonObjs.get(i),
            m = String((u && (u.name || u.loadedName)) || "") + " " + String((u && u.fallbackName) || "");
          p = /bold|black|heavy|semibold|demi/i.test(m) || !!(u && u.bold);
        } catch {}
        if (!p) {
          const u = s.styles && s.styles[i];
          u && /bold/i.test(u.fontFamily || "") && (p = !0);
        }
        return (l.set(i, p), p);
      },
      c = [];
    for (const i of s.items) {
      const p = String(i.str || "");
      if (!p.trim()) continue;
      const u = i.transform,
        m = Math.round(Math.hypot(u[2], u[3]) * 10) / 10 || Math.abs(u[3]),
        h = u[4],
        f = u[5];
      let g = c.find((x) => Math.abs(x.y - f) < Math.max(2, m * 0.45));
      (g || ((g = { y: f, items: [] }), c.push(g)), g.items.push({ x: h, w: i.width || 0, s: p, size: m, b: d(i.fontName) }));
    }
    for (const i of c) {
      i.items.sort((f, g) => f.x - g.x);
      let p = "",
        u = null;
      const m = Math.max(...i.items.map((f) => f.size));
      i.segs = 0;
      for (const f of i.items) {
        if (u != null) {
          const g = f.x - u;
          g > m * 2.2 ? ((p += "  –  "), i.segs++) : g > m * 0.18 && !/\s$/.test(p) && !/^\s/.test(f.s) && (p += " ");
        }
        ((p += f.s), (u = f.x + f.w));
      }
      (i.segs++,
        (i.tekst = p
          .replace(/[Ưﬀﬁﬂﬃﬄﬅ]/g, (f) => VO_LIG[f])
          .replace(/\s+/g, " ")
          .trim()),
        (i.x = i.items[0].x),
        (i.size = m));
      const h = i.items.reduce((f, g) => f + g.s.length, 0);
      ((i.b = i.items.reduce((f, g) => f + (g.b ? g.s.length : 0), 0) >= h * 0.6),
        (i.eerste = i.items[0].s.trim()),
        (i.pagina = r),
        (i.ph = o.view[3]));
    }
    (c.sort((i, p) => p.y - i.y || i.x - p.x), a.push(c));
  }
  return a;
}
const VO_BOL = /^[•◦▪‣●○■□►▸–\-*·\ue000-\uf8ff]$/,
  VO_BOLT = /^[•◦▪‣●○■□►▸·*\ue000-\uf8ff]\s*/,
  VO_LIG = { Ư: "ff", ﬀ: "ff", ﬁ: "fi", ﬂ: "fl", ﬃ: "ffi", ﬄ: "ffl", ﬅ: "st" };
function voStructuur(e) {
  const t = e.length,
    n = (f) => norm(f).replace(/\d+/g, "#"),
    a = new Map();
  e.forEach((f) => {
    new Set(f.map((x) => n(x.tekst))).forEach((x) => a.set(x, (a.get(x) || 0) + 1));
  });
  const r = (f) => {
      const g = n(f.tekst);
      return t >= 2 && (a.get(g) || 0) >= Math.max(2, Math.ceil(t * 0.6))
        ? !0
        : /^(page|pagina|blz\.?|p\.)\s*#\s*((of|van|\/)\s*#)?$/.test(g) || /^#\s*(\/|of|van)\s*#$/.test(g) || /^#$/.test(g);
    },
    o = e.flat().filter((f) => f.tekst && !r(f)),
    s = new Map();
  for (const f of new Set(o.map((g) => g.pagina))) {
    const g = new Map();
    for (const x of o.filter((k) => k.pagina === f)) {
      const k = Math.round(x.size * 4) / 4;
      g.set(k, (g.get(k) || 0) + x.tekst.length);
    }
    s.set(f, [...g.entries()].sort((x, k) => k[1] - x[1])[0]?.[0] || 10);
  }
  for (const f of o) ((f.abs = f.size), (f.size = (f.size / (s.get(f.pagina) || 10)) * 10));
  const l = 10,
    d = { titel: "", info: {}, intro: [], secties: [] };
  let c = null,
    i = null,
    p = null,
    u = !1;
  const m = () => (c ? c.blokken : d.intro),
    h = (f, g) => (/[A-Za-zÀ-ÿ]-$/.test(f) && /^[a-zà-ÿ]/.test(g) ? f.slice(0, -1) + g : f + " " + g);
  for (const f of o) {
    let g = f.tekst;
    const x = p && p.pagina === f.pagina ? p.y - f.y <= Math.max(f.abs, p.abs) * 1.9 : !1;
    let k = g.match(/^(aanwezig(?:en)?|verontschuldigd|afwezig)\s*:?\s+(.+)$/i);
    if (k && f.size <= l * 1.2) {
      ((d.info[/^aanw/i.test(k[1]) ? "aanwezig" : "verontschuldigd"] = k[2].replace(/^[\s–\-:]+/, "").trim()), (i = null), (p = f));
      continue;
    }
    if (f.size < l * 0.84 && !VO_BOL.test(f.eerste)) {
      p = f;
      continue;
    }
    if (/^(?:[a-z]+dag\s+)?\d{1,2}\s+[a-z]+\s+\d{4}\s*[·•|\-–]?\s*$/i.test(g)) {
      p = f;
      continue;
    }
    if (f.size >= l * 1.6 && !u && !c) {
      ((d.titel = g), (u = !0), (i = null), (p = f));
      continue;
    }
    const z = g.match(/^(\d{1,2})[.)]\s+(\S.*)$/),
      w = f.size >= l * 1.22 || (z && f.b && g.length < 90 && f.size >= l * 0.98),
      N = !w && (f.b || f.size >= l * 1.08) && g.length < 90 && !/[.;,]$/.test(g) && !VO_BOL.test(f.eerste) && !VO_BOLT.test(g);
    if (w) {
      if (((g = g.replace(/^\d{1,2}[.)]\s+/, "")), i && i.t === "h1" && x && !c.blokken.length)) {
        ((c.titel += " " + g), (p = f));
        continue;
      }
      ((c = { titel: g, blokken: [] }), d.secties.push(c), (i = { t: "h1" }), (p = f));
      continue;
    }
    if (N) {
      if (i && i.t === "h2" && x) {
        ((i.tekst += " " + g), (p = f));
        continue;
      }
      ((i = { t: "h2", tekst: g }), m().push(i), (p = f));
      continue;
    }
    const q = (C, K) => {
      const P = C.cols.map(() => "");
      for (const W of K.items) {
        let R = 0;
        (C.cols.forEach((Y, Q) => {
          W.x >= Y - 4 && (R = Q);
        }),
          (P[R] = (P[R] ? P[R] + " " : "") + W.s.trim()));
      }
      return P.map((W) => W.replace(/\s+/g, " ").trim());
    };
    if (
      i &&
      i.t === "tabel" &&
      p &&
      (p.pagina !== f.pagina || p.y - f.y <= Math.max(f.abs, p.abs) * 4.2) &&
      f.items[0].x >= i.cols[0] - 6 &&
      !VO_BOL.test(f.eerste)
    ) {
      const C = q(i, f),
        K = (P) => norm(P.join(" "));
      if (K(C) === K(i.rijen[0])) {
        p = f;
        continue;
      }
      if (Math.abs(f.items[0].x - i.cols[0]) <= 6 && C[0]) i.rijen.push(C);
      else {
        const P = i.rijen[i.rijen.length - 1];
        C.forEach((W, R) => {
          W && (P[R] = P[R] ? P[R] + " " + W : W);
        });
      }
      p = f;
      continue;
    }
    if (f.segs >= 2 && !VO_BOL.test(f.eerste)) {
      const C = [];
      let K = null;
      for (const P of f.items) ((K == null || P.x - K > f.abs * 2.2) && C.push(P.x), (K = P.x + P.w));
      ((i = { t: "tabel", cols: C, rijen: [] }), i.rijen.push(q(i, f)), m().push(i), (p = f));
      continue;
    }
    let F = !1;
    if (
      (VO_BOL.test(f.eerste) && f.items.length > 1
        ? ((g = g.replace(/^\S+\s*/, "")), (F = !0))
        : VO_BOLT.test(g)
          ? ((g = g.replace(VO_BOLT, "")), (F = !0))
          : /^[-–]\s+\S/.test(g) && f.size <= l * 1.05 && ((g = g.replace(/^[-–]\s+/, "")), (F = !0)),
      F)
    ) {
      const C = f.items.length > 1 && VO_BOL.test(f.eerste) ? f.items[1].x : f.x;
      (i && i.t === "ul" && (x || (p && p.pagina !== f.pagina)) ? i.items.push(g) : ((i = { t: "ul", items: [g] }), m().push(i)),
        (i.tx = C),
        (p = f));
      continue;
    }
    if (i && i.t === "ul" && x && f.x >= i.tx - 3) {
      const C = i.items.length - 1;
      ((i.items[C] = h(i.items[C], g)), (p = f));
      continue;
    }
    if (i && i.t === "p" && (x || (p && p.pagina !== f.pagina && !/[.!?:]$/.test(i.tekst)))) {
      ((i.tekst = h(i.tekst, g)), (p = f));
      continue;
    }
    ((i = { t: "p", tekst: g }), m().push(i), (p = f));
  }
  if (!d.secties.length && d.intro.some((f) => f.t === "h2")) {
    const f = d.intro;
    d.intro = [];
    let g = null;
    for (const x of f) x.t === "h2" ? ((g = { titel: x.tekst, blokken: [] }), d.secties.push(g)) : (g ? g.blokken : d.intro).push(x);
  }
  return d;
}
function voNaarTekst(e) {
  const t = [],
    n = (a) => {
      for (const r of a)
        r.t === "tabel"
          ? (t.push(""), r.rijen.forEach((o) => t.push("| " + o.map((s) => s.replace(/\|/g, "/")).join(" | ") + " |")))
          : r.t === "h2"
            ? t.push("", "## " + r.tekst)
            : r.t === "ul"
              ? (t.push(""), r.items.forEach((o) => t.push("- " + o)))
              : t.push("", r.tekst);
    };
  n(e.intro);
  for (const a of e.secties) (t.push("", "# " + a.titel), n(a.blokken));
  return t
    .join(
      `
`,
    )
    .replace(/^\n+/, "")
    .replace(
      /\n{3,}/g,
      `

`,
    );
}
function voVanTekst(e) {
  const t = { titel: "", info: {}, intro: [], secties: [] };
  let n = null,
    a = null;
  const r = () => (n ? n.blokken : t.intro);
  for (let o of String(e || "").replace(/\r/g, "").split(`
`)) {
    const s = o.trim();
    if (!s) {
      a = null;
      continue;
    }
    let l;
    if ((l = s.match(/^#\s+(.+)$/))) {
      ((n = { titel: l[1].replace(/^\d{1,2}[.)]\s+/, "").trim(), blokken: [] }), t.secties.push(n), (a = null));
      continue;
    }
    if (/^\|.*\|$/.test(s)) {
      const d = s
        .slice(1, -1)
        .split("|")
        .map((c) => c.trim());
      a && a.t === "tabel" ? a.rijen.push(d) : ((a = { t: "tabel", rijen: [d] }), r().push(a));
      continue;
    }
    if ((l = s.match(/^##\s+(.+)$/))) {
      (r().push({ t: "h2", tekst: l[1].trim() }), (a = null));
      continue;
    }
    if ((l = s.match(/^(?:[-•*])\s+(.+)$/))) {
      a && a.t === "ul" ? a.items.push(l[1].trim()) : ((a = { t: "ul", items: [l[1].trim()] }), r().push(a));
      continue;
    }
    if (a && a.t === "ul" && /^\s{2,}/.test(o)) {
      const d = a.items.length - 1;
      a.items[d] += " " + s;
      continue;
    }
    a && a.t === "p" ? (a.tekst += " " + s) : ((a = { t: "p", tekst: s }), r().push(a));
  }
  return t;
}
const voLeeg = (e) => !e || (!e.secties.length && !e.intro.length);
let VO_LOGO = null;
async function voLogo() {
  return (
    VO_LOGO ||
      (VO_LOGO = (async () => {
        const e = [...S.documenten.values()].find((n) => /^vbha_logo_liggend\.png$/i.test(String(n.naam || "").trim()));
        if (e)
          try {
            const n = await fetch(await docUrl(e, !1));
            if (n.ok) return await n.arrayBuffer();
          } catch (n) {
            console.warn("logo", n);
          }
        const t = await fetch("/w/logo-verslag.png");
        if (!t.ok) throw new Error(t.status);
        return t.arrayBuffer();
      })().catch((e) => {
        throw ((VO_LOGO = null), e);
      })),
    VO_LOGO
  );
}
async function voPdf(e, t, n) {
  const a = await vaLib(),
    { PDFDocument: r, StandardFonts: o, rgb: s } = a,
    l = await r.create(),
    d = await l.embedFont(o.Helvetica),
    c = await l.embedFont(o.HelveticaBold);
  let i = null;
  try {
    i = await l.embedPng(await voLogo());
  } catch {
    try {
      i = await l.embedPng(await (await fetch("/favicon.png")).arrayBuffer());
    } catch {}
  }
  const p = 595.28,
    u = 841.89,
    m = 57,
    h = p - 57,
    f = h - m,
    g = s(0.75, 0.07, 0.12),
    x = s(0.12, 0.12, 0.13),
    k = s(0.42, 0.42, 0.45),
    z = s(0.85, 0.85, 0.87),
    w = s(0.955, 0.955, 0.96),
    N = { "→": "->", "←": "<-", "≥": ">=", "≤": "<=", "✓": "v", "✔": "v", " ": " ", " ": " ", "​": "", "‑": "-", "−": "-", "­": "" },
    q = new Map(),
    F = (O) =>
      [...String(O || "")]
        .map((b) => {
          if (q.has(b)) return q.get(b);
          let v = b;
          try {
            (d.widthOfTextAtSize(b, 10), c.widthOfTextAtSize(b, 10));
          } catch {
            v = N[b] != null ? N[b] : b.normalize("NFD").replace(/[̀-ͯ]/g, "") || "?";
            try {
              d.widthOfTextAtSize(v, 10);
            } catch {
              v = "?";
            }
          }
          return (q.set(b, v), v);
        })
        .join(""),
    C = (O, b, v) => b.widthOfTextAtSize(O, v),
    K = (O, b, v, y) => {
      const j = F(O).split(/\s+/).filter(Boolean),
        E = [];
      let M = "";
      for (const H of j) {
        const I = M ? M + " " + H : H;
        C(I, b, v) > y && M ? (E.push(M), (M = H)) : (M = I);
      }
      return (M && E.push(M), E.length ? E : [""]);
    },
    P = (O, b, v, y, j, E, M) => {
      let H = j;
      for (const I of F(O)) (X.drawText(I, { x: H, y: E, size: v, font: b, color: M }), (H += C(I, b, v) + y));
    },
    W = (S.config.get("algemeen") || {}).vereniging || "Vriendenkring Brandweer Hoofdpost Aalst",
    R = t.soort || "Vergadering",
    Y = fmtDate(t.datum),
    Q = [];
  let X, T;
  const ae = () => {
      if (((X = l.addPage([p, u])), Q.push(X), i)) {
        const v = (48 * i.width) / i.height;
        X.drawImage(i, { x: m - 6, y: u - 24 - 48, width: v, height: 48 });
      }
      const O = C(F(W), d, 8);
      (X.drawText(F(W), { x: h - O, y: u - 62, size: 8, font: d, color: k }),
        X.drawLine({ start: { x: m, y: u - 74 }, end: { x: h, y: u - 74 }, thickness: 1.6, color: g }),
        (T = u - 100));
    },
    Z = (O) => {
      T - O < 70 && ae();
    };
  (ae(), P(("Verslag " + R).toUpperCase(), c, 8, 1.1, m, T, g), (T -= 26));
  const ee = agLang(t.datum).replace(/^\S+\s/, "");
  for (const O of K(e.titelKort || "Vergadering " + ee, c, 21, f)) (X.drawText(O, { x: m, y: T, size: 21, font: c, color: x }), (T -= 25));
  T -= 8;
  const U = [
      ["Datum", agLang(t.datum).replace(/^./, (O) => O.toUpperCase()) + (t.uur ? ", " + t.uur.replace(":", ".") + " uur" : "")],
      ["Plaats", t.locatie || ""],
      ["Aanwezig", (n && n.aanwezig) || (e.info && e.info.aanwezig) || ""],
      ["Verontschuldigd", (n && n.verontschuldigd) || (e.info && e.info.verontschuldigd) || ""],
    ].filter((O) => O[1]),
    ne = 118;
  for (const [O, b] of U) {
    const v = K(b, d, 10, f - ne - 20),
      y = Math.max(22, v.length * 13 + 9);
    (Z(y),
      X.drawRectangle({ x: m, y: T - y, width: ne, height: y, color: w, borderColor: z, borderWidth: 0.6 }),
      X.drawRectangle({ x: m + ne, y: T - y, width: f - ne, height: y, borderColor: z, borderWidth: 0.6 }),
      P(O.toUpperCase(), c, 7, 0.9, m + 9, T - 14, k),
      v.forEach((j, E) => X.drawText(j, { x: m + ne + 9, y: T - 14.5 - E * 13, size: 10, font: d, color: x })),
      (T -= y));
  }
  T -= 24;
  const re = (O, { f: b = d, s: v = 10, x: y = m, w: j = f, kl: E = x, lh: M = 14.2 } = {}) => {
      for (const H of K(O, b, v, j)) (Z(M), X.drawText(H, { x: y, y: T, size: v, font: b, color: E }), (T -= M));
    },
    oe = (O) => {
      const b = O.rijen.filter((I) => I.some(Boolean));
      if (!b.length) return;
      const v = Math.max(...b.map((I) => I.length)),
        y = [...Array(v)].map((I, _) => Math.max(4, ...b.map((A) => Math.min(60, String(A[_] || "").length)))),
        j = y.reduce((I, _) => I + _, 0),
        E = y.map((I) => Math.max(60, (f * I) / j)),
        M = f / E.reduce((I, _) => I + _, 0);
      for (let I = 0; I < v; I++) E[I] *= M;
      const H = (I, _) => {
        const A = [...Array(v)].map((V, J) => (_ ? [F(String(I[J] || "").toUpperCase())] : K(String(I[J] || ""), d, 9.5, E[J] - 14))),
          B = Math.max(...A.map((V) => V.length)) * 12.5 + (_ ? 10 : 11);
        Z(B);
        let D = m;
        for (let V = 0; V < v; V++)
          (X.drawRectangle({ x: D, y: T - B, width: E[V], height: B, color: _ ? w : void 0, borderColor: z, borderWidth: 0.6 }),
            _
              ? P(A[V][0], c, 7, 0.8, D + 7, T - 13, k)
              : A[V].forEach((J, G) => X.drawText(J, { x: D + 7, y: T - 14 - G * 12.5, size: 9.5, font: d, color: x })),
            (D += E[V]));
        T -= B;
      };
      ((T -= 2), H(b[0], !0), b.slice(1).forEach((I) => H(I, !1)), (T -= 12));
    },
    ie = (O) => {
      if (O.t === "tabel") return oe(O);
      if (O.t === "h2") (Z(36), (T -= 4), re(O.tekst, { f: c, s: 10.5, lh: 14 }), (T -= 2));
      else if (O.t === "ul") {
        for (const b of O.items) {
          const v = K(b, d, 10, f - 16);
          (Z(14.2), X.drawText("•", { x: m + 3, y: T, size: 10, font: c, color: g }));
          for (const y of v) (Z(14.2), X.drawText(y, { x: m + 16, y: T, size: 10, font: d, color: x }), (T -= 14.2));
          T -= 1.5;
        }
        T -= 5;
      } else (re(O.tekst), (T -= 7));
    };
  return (
    e.intro.forEach(ie),
    e.intro.length && (T -= 4),
    e.secties.forEach((O, b) => {
      (Z(60), (T -= 10));
      const v = `${b + 1}.`,
        y = C(v, c, 13.5) + 7;
      (X.drawText(v, { x: m, y: T, size: 13.5, font: c, color: g }),
        K(O.titel, c, 13.5, f - y).forEach((E, M) => {
          (M && Z(17), X.drawText(E, { x: m + y, y: T, size: 13.5, font: c, color: x }), (T -= 17));
        }),
        (T -= 4),
        O.blokken.forEach(ie),
        (T -= 6));
    }),
    Q.forEach((O, b) => {
      (O.drawLine({ start: { x: m, y: 48 }, end: { x: h, y: 48 }, thickness: 0.6, color: z }),
        O.drawText(F(`VBHA · Verslag ${R.toLowerCase()} ${Y}`), { x: m, y: 34, size: 8, font: d, color: k }));
      const v = `Pagina ${b + 1} / ${Q.length}`;
      O.drawText(v, { x: h - C(v, d, 8), y: 34, size: 8, font: d, color: k });
    }),
    l.setTitle(`Verslag ${R.toLowerCase()} ${Y}`),
    l.setAuthor(/\bvzw\b/i.test(W) ? W : W + " vzw"),
    l.setCreator("VBHA Beheer"),
    new File([await l.save()], vaBestand(t), { type: "application/pdf" })
  );
}
let VO_M = null,
  VO_BRON = null;
function voBlokHtml() {
  const e = voOpm();
  return `<div class="fld full" id="voW"><label for="voOpm">Opmaak van het verslag</label><select id="voOpm" class="sel">${VO_OPM.map(([t, n]) => `<option value="${t}"${t === e ? " selected" : ""}>${n}</option>`).join("")}</select>
    <div id="voNk"></div></div>`;
}
async function voLees(e) {
  const t = $("#voNk");
  if (t) {
    if (((VO_M = null), (VO_BRON = e), !e || voOpm() === "rand")) {
      t.innerHTML = "";
      return;
    }
    if (voOpm() === "auto") {
      t.innerHTML =
        '<span class="help" style="margin:6px 0 0">Het verslag wordt bij het afronden automatisch in de VBHA-opmaak gezet.</span>';
      return;
    }
    t.innerHTML = '<span class="help" style="margin:6px 0 0">Verslag lezen…</span>';
    try {
      let n = e;
      VA_WORD.test(e.name) && (n = await vaWordPdf(e));
      const a = voStructuur(await voLijnen(n));
      if (VO_BRON !== e) return;
      if (voLeeg(a)) {
        t.innerHTML =
          '<span class="help" style="margin:6px 0 0;color:var(--warn,#b45309)">In dit verslag werd geen tekst gevonden (bv. een ingescand document). Het wordt opgeladen zoals het is, met de VBHA-rand.</span>';
        return;
      }
      ((VO_M = a),
        (t.innerHTML = `<span class="help" style="margin:6px 0 6px">Kijk de herkende tekst na en verbeter waar nodig. <b>#</b> = agendapunt, <b>##</b> = tussentitel, <b>-</b> = opsomming, lege regel = nieuwe alinea.</span>
      <textarea id="voTxt" spellcheck="true" style="min-height:260px;font:13px/1.5 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace">${esc(voNaarTekst(a))}</textarea>
      <div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap"><button type="button" class="btn sm" data-vo="voorbeeld">${ic("verslagen")}Voorbeeld bekijken</button>${a.info.aanwezig ? `<span class="muted small" style="align-self:center">Aanwezigen uit het verslag: ${esc(a.info.aanwezig)}</span>` : ""}</div>`));
    } catch (n) {
      (console.warn("verslag lezen", n),
        (t.innerHTML =
          '<span class="help" style="margin:6px 0 0;color:var(--warn,#b45309)">Het verslag kon niet gelezen worden. Het wordt opgeladen met de VBHA-rand.</span>'));
    }
  }
}
{
  const e = vaDialoog;
  vaDialoog = function (t) {
    (e.apply(this, arguments), (VO_M = null), (VO_BRON = null));
    const n = $("#vaDropW");
    n && !$("#voW") && n.closest(".fld").insertAdjacentHTML("afterend", voBlokHtml());
  };
}
{
  const e = vaKiesBestand;
  vaKiesBestand = function (t) {
    (e.apply(this, arguments), VA_FILE === t && voLees(t));
  };
}
document.addEventListener("change", (e) => {
  e.target.id === "voOpm" && (voZetOpm(e.target.value), voLees(VA_FILE));
});
const voAanwHuidig = () => {
  const e = $("#fVa");
  return e && vaBestuur().length ? vaAanwNamen(vaGekozen(e)) : null;
};
document.addEventListener("click", async (e) => {
  const t = e.target.closest('[data-vo="voorbeeld"]');
  if (!t) return;
  e.preventDefault();
  const n = $('[data-va="ok"]') && $('[data-va="ok"]').dataset.id,
    a = n && S.vergaderingen.get(n);
  if (a) {
    t.disabled = !0;
    try {
      const r = await voPdf(voVanTekst($("#voTxt").value), a, voAanwHuidig() || (VO_M && VO_M.info));
      window.open(URL.createObjectURL(r), "_blank");
    } catch (r) {
      toast("Voorbeeld lukt niet: " + (r.message || r), !0);
    }
    t.disabled = !1;
  }
});
{
  const e = vaHuisstijl;
  vaHuisstijl = async function (t, n, a) {
    const r = voOpm();
    if (r === "rand") return e.apply(this, arguments);
    try {
      let o = null;
      const s = $("#voTxt");
      return (
        r === "nakijken" && s && $("#fVa") && (o = voVanTekst(s.value)),
        voLeeg(o) && (o = voStructuur(await voLijnen(t))),
        voLeeg(o) ? e.apply(this, arguments) : await voPdf(o, n, a && (a.aanwezig || a.verontschuldigd) ? a : o.info)
      );
    } catch (o) {
      return (
        console.warn("omzetten", o),
        toast("Omzetten naar de VBHA-opmaak lukte niet; het verslag krijgt de VBHA-rand.", !0),
        e.apply(this, arguments)
      );
    }
  };
}
{
  const e = vaBlok;
  vaBlok = function (t, n) {
    let a = e.apply(this, arguments);
    const r = t && t.afgerond,
      o = r && r.verslagDoc && S.documenten.get(r.verslagDoc);
    return (
      o &&
        canWrite &&
        /\.pdf$/i.test(o.naam || o.pad || "") &&
        (a = a.replace(
          '<button type="button" class="btn sm ghost" data-va="koppel"',
          `<button type="button" class="btn sm ghost" data-vo="herzet" data-id="${esc(n)}" title="Het verslag opnieuw opmaken in de VBHA-stijl">${ic("verslagen")}VBHA-opmaak</button><button type="button" class="btn sm ghost" data-va="koppel"`,
        )),
      a
    );
  };
}
document.addEventListener("click", async (e) => {
  const t = e.target.closest('[data-vo="herzet"],[data-vo="herzetOk"],[data-vo="herzetVb"]');
  if (!t) return;
  e.preventDefault();
  const n = t.dataset.id,
    a = S.vergaderingen.get(n);
  if (!a || !a.afgerond) return;
  const r = S.documenten.get(a.afgerond.verslagDoc);
  if (!r) return;
  const o = a.aanwezig || a.verontschuldigd ? { aanwezig: a.aanwezig || "", verontschuldigd: a.verontschuldigd || "" } : null;
  if (t.dataset.vo === "herzet") {
    t.disabled = !0;
    try {
      const l = await (await fetch(await docUrl(r, !1))).blob(),
        d = voStructuur(await voLijnen(new File([l], r.naam, { type: "application/pdf" })));
      if (voLeeg(d)) {
        (toast("In dit verslag werd geen tekst gevonden (bv. ingescand).", !0), (t.disabled = !1));
        return;
      }
      ((VO_M = d),
        modal(
          "Verslag in VBHA-opmaak",
          `<div class="form"><p class="full muted small" style="margin:0">${esc(a.soort || "Vergadering")} van ${esc(agLang(a.datum))}. Kijk de herkende tekst na: <b>#</b> = agendapunt, <b>##</b> = tussentitel, <b>-</b> = opsomming, lege regel = nieuwe alinea.</p>
        <div class="fld full"><textarea id="voTxt" spellcheck="true" style="min-height:360px;font:13px/1.5 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace">${esc(voNaarTekst(d))}</textarea></div>
        <p class="full muted small" style="margin:0">Het opgemaakte verslag vervangt het huidige verslag bij deze vergadering (zelfde naam in Documenten › Verslagen). Er wordt niets gemaild.</p><div class="err full" id="voErr"></div></div>`,
          `<button class="btn" data-act="closeModal">Annuleren</button><span class="grow"></span><button class="btn" data-vo="herzetVb" data-id="${esc(n)}">Voorbeeld</button><button class="btn primary" data-vo="herzetOk" data-id="${esc(n)}">Bewaren</button>`,
          { wide: !0 },
        ));
    } catch (l) {
      toast("Het verslag kon niet gelezen worden: " + (l.message || l), !0);
    }
    t.disabled = !1;
    return;
  }
  const s = voVanTekst($("#voTxt").value);
  if (voLeeg(s)) {
    $("#voErr").textContent = "Er staat geen tekst in het verslag.";
    return;
  }
  t.disabled = !0;
  try {
    const l = await voPdf(s, a, o || (VO_M && VO_M.info));
    if (t.dataset.vo === "herzetVb") {
      (window.open(URL.createObjectURL(l), "_blank"), (t.disabled = !1));
      return;
    }
    const d = agId("doc"),
      c = `Verslagen/${d}-${docVeilig(l.name)}`,
      { error: i } = await SB.storage.from(DOC_BUCKET).upload(c, l, { contentType: "application/pdf", upsert: !1 });
    if (i) throw i;
    (await write("documenten", d, {
      ...stripId(r),
      naam: l.name,
      pad: c,
      grootte: l.size,
      type: "application/pdf",
      door: ME_NAME || "",
      op: new Date().toISOString(),
      vergaderingId: n,
    }),
      await write("vergaderingen", n, { ...stripId(S.vergaderingen.get(n)), afgerond: { ...a.afgerond, verslagDoc: d } }));
    try {
      (await write("documenten", r.id, null, { del: !0 }), await SB.storage.from(DOC_BUCKET).remove([r.pad]));
    } catch (p) {
      console.warn("oud verslag", p);
    }
    (closeModal(),
      toast("Het verslag staat in de VBHA-opmaak."),
      setTimeout(() => {
        const p = S.vergaderingen.get(n);
        p && vgForm(p, n);
      }, 300));
  } catch (l) {
    t.disabled = !1;
    const d = $("#voErr");
    d && (d.textContent = "Niet gelukt: " + (l.message || l));
  }
});
const VO_MND = ["januari", "februari", "maart", "april", "mei", "juni", "juli", "augustus", "september", "oktober", "november", "december"];
function voVolgende(e, t) {
  e = String(e || "").replace(/\s+/g, " ");
  const n = e.match(/volgende\s+(?:bestuurs)?vergadering.{0,160}/i);
  if (!n) return null;
  const a = n[0].split(/\.\s+(?=[A-Z])/)[0];
  let r = null,
    o,
    s = Number(String(t || todayISO()).slice(0, 4));
  if (
    ((o = a.match(/\b(\d{1,2})[\/.\-](\d{1,2})(?:[\/.\-](\d{2,4}))?\b/))
      ? (r = [o[3] ? Number(o[3].length === 2 ? "20" + o[3] : o[3]) : s, o[2], o[1]])
      : (o = a.match(new RegExp("\\b(\\d{1,2})\\s+(" + VO_MND.join("|") + ")(?:\\s+(\\d{4}))?", "i"))) &&
        (r = [o[3] ? Number(o[3]) : s, VO_MND.indexOf(o[2].toLowerCase()) + 1, o[1]]),
    !r)
  )
    return null;
  let l = `${r[0]}-${String(r[1]).padStart(2, "0")}-${String(r[2]).padStart(2, "0")}`;
  if ((t && l <= t && !(o && o[3]) && (l = `${Number(r[0]) + 1}${l.slice(4)}`), !/^\d{4}-\d{2}-\d{2}$/.test(l) || isNaN(new Date(l))))
    return null;
  let d = "";
  const c = o ? a.replace(o[0], " ") : a;
  for (const u of c.matchAll(/\b(\d{1,2})\s*(u|h|uur|:|\.)\s*(\d{2})?(?![\/.\-]\d)/gi)) {
    if (Number(u[1]) >= 24 || (u[2] === "." && !u[3]) || (/[.:]/.test(u[2]) && !u[3])) continue;
    const m = c.slice(Math.max(0, u.index - 1), u.index);
    if (!/[\/.\-]/.test(m)) {
      d = String(u[1]).padStart(2, "0") + ":" + (u[3] || "00");
      break;
    }
  }
  let i = "";
  const p = a.match(/(?:plaats|locatie)\s*:\s*([^,;]+)/i) || a.match(/\b(?:in|op)\s+(de|het)\s+([^,;]{3,60})/i);
  return (p && (i = (p[2] ? p[1] + " " + p[2] : p[1]).trim()), { datum: l, uur: d, loc: i });
}
function voVulVolgende(e) {
  const t = $('[data-va="ok"]') && $('[data-va="ok"]').dataset.id,
    n = t && S.vergaderingen.get(t);
  if (!n) return;
  const a = voVolgende(e, n.datum);
  if (!a || a.datum <= n.datum) return;
  const r = $("#va_datum");
  if (!r) return;
  if (((r.value = a.datum), r.dispatchEvent(new Event("input", { bubbles: !0 })), a.uur)) {
    const s = $("#va_uur_v");
    s && ((s.value = a.uur), typeof uurSync == "function" && uurSync("va_uur"));
  }
  if (a.loc) {
    const s = $("#va_loc");
    s && (s.value = a.loc.charAt(0).toUpperCase() + a.loc.slice(1));
  }
  const o = r.closest(".fld");
  o &&
    !$("#voVgInfo") &&
    o.insertAdjacentHTML(
      "beforeend",
      `<span class="help" id="voVgInfo" style="margin:4px 0 0">Overgenomen uit het verslag${a.uur ? "" : " (uur niet gevonden)"}.</span>`,
    );
}
{
  const e = voLees;
  voLees = async function (t) {
    const n = e.apply(this, arguments);
    try {
      if (t) {
        let a = t;
        VA_WORD.test(t.name) && (a = await vaWordPdf(t));
        const r = (await voLijnen(a))
          .flat()
          .map((o) => o.tekst)
          .join(" ");
        VA_FILE === t && voVulVolgende(r);
      }
    } catch (a) {
      console.warn("volgende vergadering", a);
    }
    return n;
  };
}
const anLijst = () => ((S.config && S.config.get("annulaties")) || {}).lijst || [];
async function anGezien(e) {
  const t = S.config.get("annulaties") || {},
    n = (t.lijst || []).map((a) => (e.includes(a.id) ? { ...a, gezien: !0 } : a));
  try {
    (await write("config", "annulaties", { ...stripId(t), lijst: n }), renderBody());
  } catch (a) {
    toast(a.message, !0);
  }
}
{
  const e = VIEWS.dashboard,
    t = function () {
      const n = e.apply(this, arguments),
        a = n.body;
      return (
        (n.body = function () {
          const r = anLijst().filter((s) => !s.gezien && Date.now() - Date.parse(s.op) < 2592e6 && recht(s.soort) !== "geen");
          return (
            (r.length
              ? `<div class="nmeld dm-v" role="status"><span class="nm-ic">${ic("x")}</span><div class="nm-body"><b>${r.length === 1 ? "Inschrijving geannuleerd door het lid" : r.length + " inschrijvingen geannuleerd door de leden"}</b><div class="nm-l">${r
                  .slice(0, 6)
                  .map(
                    (s) =>
                      `<a class="nm-i" href="#${esc(s.soort)}"><b>${esc(s.naam)}</b><span>${{ banket: "Banket", familiedag: "Familiedag", kinderfeest: "Kinderfeest" }[s.soort] || esc(s.soort)} ${esc(s.jaar)} · ${fmtDate(String(s.op).slice(0, 10))}${s.betaald > 0 ? " · " + eur(s.betaald) + " terug te betalen" : ""}${s.reden ? " · " + esc(String(s.reden).slice(0, 40)) : ""}</span></a>`,
                  )
                  .join(
                    "",
                  )}</div><div style="margin-top:8px"><button type="button" class="btn sm ghost" data-angezien="${esc(r.map((s) => s.id).join(","))}">Gezien</button></div></div></div>`
              : "") + a.apply(this, arguments)
          );
        }),
        n
      );
    };
  (Object.assign(t, e), (VIEWS.dashboard = t));
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-angezien]");
  t && anGezien(t.dataset.angezien.split(","));
});
for (const e of ["banket", "familiedag", "kinderfeest"]) {
  const t = VIEWS[e];
  t &&
    ((VIEWS[e] = function () {
      const n = t.apply(this, arguments),
        a = n.body;
      return (
        (n.body = function () {
          const r = a.apply(this, arguments),
            o = anLijst().filter((s) => s.soort === e && Number(s.jaar) === Number(JAAR));
          return o.length
            ? r +
                `<details class="panel an-p"><summary class="panel-h"><h2>Geannuleerd door het lid (${o.length})</h2></summary><div class="tw"><table class="rcards"><thead><tr><th>Naam</th><th>Geannuleerd op</th><th class="num">Betaald</th><th>Reden</th></tr></thead><tbody>${o.map((s) => `<tr><td><b>${esc(s.naam)}</b></td><td>${fmtDate(String(s.op).slice(0, 10))}</td><td class="num">${s.betaald > 0 ? eur(s.betaald) + (s.terug ? ' <a href="#terug" class="muted small">terugbetaling</a>' : "") : "–"}</td><td>${esc(s.reden || "")}</td></tr>`).join("")}</tbody></table></div></details>`
            : r;
        }),
        n
      );
    }),
    Object.assign(VIEWS[e], t));
}
{
  const e = document.createElement("style");
  ((e.textContent =
    '.an-p>summary{cursor:pointer;list-style:none}.an-p>summary::-webkit-details-marker{display:none}.an-p>summary h2:after{content:" ▾";color:var(--muted);font-weight:400}'),
    document.head.appendChild(e));
}
function bkN(e) {
  return e && e.groep ? Math.max(1, Math.min(20, Math.round(num(e.personen)) || 1)) : e && e.personen === 2 ? 2 : 1;
}
const bkGroepVeg = (e) => Math.max(0, Math.min(bkN(e), Math.round(num(e.veg)) || 0));
function bkGroepPontoise() {
  if (typeof pbRij != "function") return null;
  const e = pbRij(JAAR);
  if (!e.length) return null;
  const t = e.flatMap((a) => (a.personen || []).map((r) => String(r.naam || "").trim()).filter(Boolean)),
    n = e.reduce((a, r) => a + (Number(r.aantal) || 0), 0);
  return n
    ? {
        aantal: n,
        namen: t,
        opm: e
          .map((a) => String(a.opmerking || "").trim())
          .filter(Boolean)
          .join(" · "),
      }
    : null;
}
function bkGroepForm(e, t) {
  e = e || {};
  const n = bkGroepPontoise(),
    a = t ? bkN(e) : n ? Math.min(12, n.aantal) : 8,
    r = canWrite ? "" : " disabled";
  modal(
    t ? e.naam || "Gastengroep" : "Gastengroep inschrijven",
    `<form id="fBkG" class="form">
   <div class="note info full" style="margin:0">Een groep die samen aan één tafel zit, zoals de delegatie van Pontoise. <b>Geen betaling</b>: de kosten zijn ten laste van de vriendenkring.</div>
   ${fld("bgN", "Naam van de groep *", inp("bgN", e.naam || (t ? "" : "Delegatie Pontoise"), 'maxlength="80"' + r), "full")}
   ${fld("bgA", "Aantal personen", `<input id="bgA" type="number" min="1" max="12" value="${a}"${r}>`)}
   ${fld("bgV", "Waarvan vegetarisch", `<input id="bgV" type="number" min="0" max="12" value="${t ? bkGroepVeg(e) : 0}"${r}>`)}
   ${fld(
     "bgL",
     "Namen (één per lijn, optioneel)",
     `<textarea id="bgL" rows="5" placeholder="Komen op de afdruk van de tafelschikking"${r}>${esc(
       (t ? e.namen || [] : n ? n.namen : []).join(`
`),
     )}</textarea>`,
     "full",
   )}
   ${fld("bgO", "Allergieën / opmerkingen", `<textarea id="bgO" rows="2" style="min-height:60px"${r}>${esc(t ? (e.opmerking1 ?? e.opmerking ?? "") : n ? n.opm : "")}</textarea>`, "full")}
   ${n ? `<div class="full small muted" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><span>Pontoise naar Aalst ${JAAR}: <b>${n.aantal}</b> ${n.aantal === 1 ? "persoon" : "personen"}${n.namen.length ? " (" + n.namen.length + " namen)" : ""}.</span>${t && canWrite ? '<button type="button" class="btn sm" id="bgPt">Overnemen</button>' : ""}</div>` : ""}
   <div class="err full" id="bgErr"></div></form>`,
    `${t && canWrite ? '<button class="btn ghost danger" id="bgDel">Verwijderen</button><span class="grow"></span>' : ""}<button class="btn" data-act="closeModal">${canWrite ? "Annuleren" : "Sluiten"}</button>${canWrite ? '<button class="btn primary" id="bgOk">Bewaren</button>' : ""}`,
  );
  const o = $("#bgPt");
  o &&
    (o.onclick = () => {
      (($("#bgA").value = Math.min(12, n.aantal)),
        ($("#bgL").value = n.namen.join(`
`)),
        n.opm && !$("#bgO").value.trim() && ($("#bgO").value = n.opm));
    });
  const s = $("#bgOk");
  s &&
    (s.onclick = async () => {
      const d = $("#bgN").value.trim(),
        c = Math.round(+$("#bgA").value || 0),
        i = Math.round(+$("#bgV").value || 0),
        p = $("#bgL")
          .value.split(/\n+/)
          .map((f) => f.trim())
          .filter(Boolean)
          .slice(0, 20),
        u = $("#bgO").value.trim(),
        m = $("#bgErr");
      if (!d) {
        m.textContent = "Geef de groep een naam.";
        return;
      }
      if (!(c >= 1 && c <= 12)) {
        m.textContent = "Een groep telt 1 tot 12 personen (één tafel).";
        return;
      }
      if (i < 0 || i > c) {
        m.textContent = "Het aantal vegetariërs kan niet groter zijn dan de groep.";
        return;
      }
      const h = {
        ...(t ? stripId(e) : { jaar: JAAR, bron: "manueel", ingediend: fmtDate(todayISO()) }),
        groep: !0,
        kosten: "vriendenkring",
        naam: d,
        personen: c,
        veg: i,
        namen: p,
        menu1: i >= c ? "Vegetarisch" : "Vlees en vis",
        menu2: "",
        opmerking1: u,
        opmerking2: "",
        opmerking: u,
        betaald: "OK",
        prijsPP: 0,
        teBetalen: 0,
      };
      (delete h.lidId,
        delete h.status,
        delete h.korting,
        delete h.tegoed,
        closeModal(),
        await write("banket", t || newId("banket"), h),
        toast(t ? "Groep bewaard." : "Groep ingeschreven. Je vindt ze in de tafelschikking."));
    });
  const l = $("#bgDel");
  l &&
    (l.onclick = () =>
      confirmBox(`<b>${esc(e.naam || "Deze groep")}</b> van het banket verwijderen?`, "Verwijderen", async () => {
        (await write("banket", t, null, { del: !0 }), toast("Groep verwijderd."));
      }));
}
{
  const e = bkForm;
  bkForm = function (t, n) {
    return t && t.groep ? bkGroepForm(t, n) : e.apply(this, arguments);
  };
}
{
  const e = VIEWS.banket;
  VIEWS.banket = function () {
    const t = e.apply(this, arguments);
    if (canWrite) {
      const n = `<button class="btn" data-w data-act="bkGroep" title="Groep aan één tafel, kosten ten laste van de vriendenkring (bv. delegatie Pontoise)">${ic("plus")}Gastengroep</button>`;
      typeof t.actions == "string" &&
        t.actions.includes('data-act="bkNieuw"') &&
        (t.actions = t.actions.replace(
          /<button class="btn primary" data-w data-act="bkNieuw">/,
          n + '<button class="btn primary" data-w data-act="bkNieuw">',
        ));
    }
    return t;
  };
  for (const t in e) VIEWS.banket[t] = e[t];
}
document.addEventListener(
  "click",
  (e) => {
    e.target.closest('[data-act="bkGroep"]') && (e.stopPropagation(), bkGroepForm(null, null));
  },
  !0,
);
const AV = { res: null, map: null, kies: null },
  AV_KL = [
    "#2F6FE4",
    "#C0161F",
    "#18794A",
    "#B26A00",
    "#7B3FB5",
    "#0E8C8C",
    "#D0457A",
    "#5B6B00",
    "#8A4B2A",
    "#1F4E9C",
    "#E0752D",
    "#3E8E41",
    "#9C2F6E",
    "#4F5D73",
    "#A3880A",
    "#007A99",
  ],
  avCfg = () => ({
    aan: !1,
    mail: !0,
    vorig: !0,
    modus: "gelijk",
    max: 200,
    leden: [],
    wijken: [],
    ...(S.config.get("autoverdeling") || {}),
  }),
  avAan = () => avCfg().aan === !0;
async function avBewaar(e) {
  const t = { ...stripId(S.config.get("autoverdeling") || {}), ...e };
  (S.config.set("autoverdeling", { ...t, id: "autoverdeling" }), await write("config", "autoverdeling", t));
}
const avPd = () => Number(jaarCfg(JAAR).perDoos) || 100,
  avDoos = (e) => Math.ceil((e / avPd()) * 4) / 4,
  avXY = (e) => {
    const t = e.flat();
    if (!t.length) return null;
    let n = 0,
      a = 0;
    for (const r of t) ((n += r[1]), (a += r[0]));
    return ((n /= t.length), (a /= t.length), [n * 111320 * Math.cos((50.94 * Math.PI) / 180), a * 110540]);
  },
  avD = (e, t) => Math.hypot(e[0] - t[0], e[1] - t[1]),
  avPts = (e) => {
    const t = 111320 * Math.cos((50.94 * Math.PI) / 180),
      n = [];
    for (const a of e) for (const r of a) n.push([r[1] * t, r[0] * 110540]);
    return n;
  };
function avLeden() {
  return ctx()
    .leden.filter((e) => e && e.id && e.categorie !== "Erewacht")
    .map((e) => ({ id: e.id, naam: naamVol(e).trim(), cat: e.categorie || "Andere" }))
    .sort((e, t) => e.naam.localeCompare(t.naam, "nl"));
}
function avVorig() {
  const e = new Map();
  for (const t of S.ronde.values())
    if (!(!t || Number(t.jaar) !== JAAR - 1))
      for (const n of [t.lidId, ...(Array.isArray(t.mee) ? t.mee.map((a) => a && a.lidId) : [])].filter(Boolean))
        (e.has(n) || e.set(n, []), e.get(n).push(String(t.straat || "")));
  return e;
}
function avEenheden(e, t) {
  try {
    typeof krVerbergApp == "function" && krVerbergApp();
  } catch {}
  const n = krAll(),
    a = krDelen(),
    r = typeof KR_VERB < "u" ? KR_VERB : new Set(),
    o = [];
  for (const s of KR_STREETS) {
    if ((e.size && !e.has(s.w)) || n[s.id]) continue;
    const l = (KR_DELEN.get(s.id) || []).filter((d) => !r.has(d.id));
    if (!l.some((d) => a[d.id]) && (l.length < 2 || s.a <= t)) {
      if (s.a > 0) {
        const d = avXY(s.g);
        d && o.push({ id: s.id, sid: s.id, n: s.n, w: s.w, a: s.a, c: d, p: avPts(s.g) });
      }
      continue;
    }
    for (const d of l)
      if (!a[d.id] && d.a > 0) {
        const c = avXY(d.g);
        c && o.push({ id: d.id, sid: s.id, n: s.n + " (deel " + d.nr + ")", w: s.w, a: d.a, c, p: avPts(d.g) });
      }
  }
  return o;
}
function avHuidig() {
  const e = { ...krAll(), ...krDelen() },
    t = new Map();
  for (const [n, a] of Object.entries(e)) {
    if (a.status !== "reserved" || !a.lidId) continue;
    const r = krInfo(n),
      o = KR_DEEL.get(n) ? KR_DEEL.get(n).g : (KR.byId.get(n) || {}).g || [];
    (t.has(a.lidId) || t.set(a.lidId, []), t.get(a.lidId).push({ id: n, a: r.a, c: avXY(o) }));
  }
  return t;
}
function avBuren(e) {
  const n = new Map(),
    a = e.map(() => new Set());
  e.forEach((r, o) => {
    const s = new Set();
    for (const l of r.p) {
      const d = Math.floor(l[0] / 30) + "," + Math.floor(l[1] / 30);
      if (s.has(d)) continue;
      s.add(d);
      let c = n.get(d);
      (c || n.set(d, (c = [])), c.push([o, l]));
    }
  });
  for (const [r, o] of n) {
    const [s, l] = r.split(",").map(Number);
    for (let d = -1; d <= 1; d++)
      for (let c = -1; c <= 1; c++) {
        const i = n.get(s + d + "," + (l + c));
        if (i)
          for (const [p, u] of o)
            for (const [m, h] of i) p !== m && Math.abs(u[0] - h[0]) < 30 && Math.abs(u[1] - h[1]) < 30 && (a[p].add(m), a[m].add(p));
      }
  }
  return a;
}
function avSchaaf(e, t, n, a, r, o, s = 1 / 0) {
  const l = (c) => {
    const i = [];
    for (let h = 0; h < e.length; h++) n[h] === c && i.push(h);
    const p = new Set(i),
      u = new Set(),
      m = [];
    for (const h of i) {
      if (u.has(h)) continue;
      const f = [h];
      u.add(h);
      for (let g = 0; g < f.length; g++) for (const x of t[f[g]]) p.has(x) && !u.has(x) && (u.add(x), f.push(x));
      m.push(f);
    }
    return m.sort((h, f) => f.reduce((g, x) => g + e[x].a, 0) - h.reduce((g, x) => g + e[x].a, 0));
  };
  for (let c = 0; c < o; c++) {
    const i = l(c);
    for (const p of i.slice(1)) {
      if (a[c] < r * 0.9) break;
      const u = new Set(p);
      let m = -1;
      for (const h of p) for (const f of t[h]) !u.has(f) && n[f] >= 0 && n[f] !== c && (m < 0 || a[n[f]] < a[m]) && (m = n[f]);
      if (!(m < 0)) for (const h of p) ((n[h] = m), (a[c] -= e[h].a), (a[m] += e[h].a));
    }
  }
  const d = (c, i) => {
    const p = [...t[c]].filter((f) => n[f] === i);
    if (p.length <= 1) return !0;
    let u = 0;
    for (let f = 0; f < e.length; f++) n[f] === i && u++;
    const m = new Set([c, p[0]]),
      h = [p[0]];
    for (; h.length; ) {
      const f = h.pop();
      for (const g of t[f]) n[g] === i && !m.has(g) && (m.add(g), h.push(g));
    }
    return m.size === u;
  };
  for (let c = 0; c < 6e3; c++) {
    const i = [];
    for (let u = 0; u < e.length; u++) {
      const m = n[u];
      if (m < 0) continue;
      const h = e[u].a;
      if (!h) continue;
      let f = -1;
      for (const g of t[u]) {
        const x = n[g];
        x < 0 || x === m || a[x] + h > s * 1.05 || (a[m] - a[x] > h * 1.2 && (f < 0 || a[x] < a[f]) && (f = x));
      }
      f >= 0 && i.push([a[m] - a[f] + (a[m] > r ? r * 0.2 : 0), u, m, f]);
    }
    if (!i.length) break;
    i.sort((u, m) => m[0] - u[0]);
    let p = !1;
    for (const [, u, m, h] of i.slice(0, 60))
      if (d(u, m)) {
        ((n[u] = h), (a[m] -= e[u].a), (a[h] += e[u].a), (p = !0));
        break;
      }
    if (!p) break;
  }
}
function avBereken(e) {
  const t = e.leden,
    n = t.length;
  if (!n) throw new Error("Kies minstens één persoon.");
  const a = avHuidig(),
    r = e.vorig ? avVorig() : new Map(),
    o = new Map(t.map((b) => [b, (a.get(b) || []).reduce((v, y) => v + y.a, 0)])),
    s = avPd(),
    l = new Map(
      t.map((b) => {
        const v = S.jaarleden.get(kpJlId(b, "")) || {};
        return [b, (Number(v.kalOpgehaald) || 0) + (Number(v.kalMeeTeGeven) || 0)];
      }),
    ),
    d = e.stock == null ? 1 / 0 : Math.max(0, Number(e.stock) || 0),
    c = d === 1 / 0 ? 1 / 0 : Math.max(0, d * s + t.reduce((b, v) => b + Math.max(0, l.get(v) * s - o.get(v)), 0) - n * 0.25 * s),
    i = avEenheden(new Set(e.wijken), 1e9),
    p = i.reduce((b, v) => b + v.a, 0),
    u = [...o.values()].reduce((b, v) => b + v, 0),
    m = e.modus === "max" ? Math.max(10, Number(e.max) || 0) : 1 / 0,
    h = e.modus === "max" ? t.reduce((b, v) => b + Math.max(0, m - o.get(v)), 0) : 1 / 0,
    f = Math.min(p, c, h);
  let g = Math.max(10, Math.min(m, (f + u) / n));
  const x = avEenheden(new Set(e.wijken), Math.max(60, (e.modus === "max" ? m : g) * 0.15));
  if (!x.length) throw new Error("Er zijn geen vrije straten meer" + (e.wijken.length ? " in de gekozen deelgemeenten" : "") + ".");
  let k = x,
    z = [];
  if (x.reduce((b, v) => b + v.a, 0) > f + 0.5) {
    const b = ["Nieuwerkerken", "Hofstade", "Gijzegem", "Centrum"],
      v = [...(e.thuis || new Map()).values()],
      y = [];
    let j = 0;
    for (const E of b) {
      const M = x.filter((_) => _.w === E);
      if (!M.length) continue;
      const H = [M.reduce((_, A) => _ + A.c[0], 0) / M.length, M.reduce((_, A) => _ + A.c[1], 0) / M.length],
        I = (_) => (v.length ? Math.min(...v.map((A) => avD(A, _.c))) : avD(H, _.c));
      for (const _ of [...M].sort((A, B) => I(A) - I(B))) j + _.a <= f ? (y.push(_), (j += _.a)) : z.push(_);
    }
    ((k = y), (g = Math.max(10, Math.min(m, (j + u) / n))));
  }
  if (!k.length) throw new Error(c <= 0 ? "Er zijn geen dozen meer in stock om nog straten te verdelen." : "Er is niets om te verdelen.");
  const w = new Map(t.map((b) => [b, Math.max(0, g - o.get(b))])),
    N = new Map(),
    q = new Map(t.map((b) => [b, []]));
  if (e.vorig) {
    const b = new Map();
    for (const y of t)
      for (const j of r.get(y) || []) {
        const E = j.split("~")[0];
        for (const M of [j, E]) (b.has(M) || b.set(M, new Set()), b.get(M).add(y));
      }
    const v = new Map(t.map((y) => [y, w.get(y)]));
    for (const y of [...k].sort((j, E) => E.a - j.a)) {
      const j = [...(b.get(y.id) || b.get(y.sid) || [])];
      if (j.length !== 1) continue;
      const E = j[0];
      v.get(E) - y.a < -g * 0.05 || (v.set(E, v.get(E) - y.a), q.get(E).push(y), N.set(y.id, E));
    }
  }
  const C = k.filter((b) => !N.has(b.id)),
    K = avBuren(C),
    P = new Map(C.map((b, v) => [b.id, v])),
    W = (b) => {
      const v = b.reduce((y, j) => y + (j.a || 1), 0);
      return v ? [b.reduce((y, j) => y + j.c[0] * (j.a || 1), 0) / v, b.reduce((y, j) => y + j.c[1] * (j.a || 1), 0) / v] : null;
    },
    R = t.map((b) => [...(a.get(b) || []).filter((v) => v.c), ...q.get(b)]),
    Y = t.map((b, v) => o.get(b) + q.get(b).reduce((y, j) => y + j.a, 0)),
    Q = e.modus === "max" ? m : 1 / 0;
  let X = 12345;
  const T = () => (X = (X * 1103515245 + 12345) % 2147483648) / 2147483648,
    ae = (b) => {
      const v = new Int32Array(C.length).fill(-1),
        y = Y.slice(),
        j = t.map((A, B) => {
          const D = b[B];
          return [D[0] * 1e-9, D[1] * 1e-9, 1e-9];
        }),
        E = t.map(() => new Set());
      t.forEach((A, B) => {
        const D = e.thuis && e.thuis.get(A);
        if (D) {
          const V = g * 0.5;
          j[B] = [D[0] * V, D[1] * V, V];
        }
      });
      const M = (A, B) => {
          v[B] = A;
          const D = C[B];
          y[A] += D.a;
          const V = D.a || 1;
          ((j[A][0] += D.c[0] * V), (j[A][1] += D.c[1] * V), (j[A][2] += V));
          for (const J of K[B]) v[J] < 0 && E[A].add(J);
        },
        H = (A) => (j[A][2] > 1e-6 ? [j[A][0] / j[A][2], j[A][1] / j[A][2]] : b[A]);
      t.forEach((A, B) => {
        const D = R[B];
        if (D.length) {
          const V = W(D),
            J = D.reduce((G, te) => G + (te.a || 1), 0);
          j[B] = [j[B][0] + V[0] * J, j[B][1] + V[1] * J, j[B][2] + J];
          for (const G of q.get(A)) {
            const te = P.get(G.id);
            if (te != null) for (const se of K[te]) v[se] < 0 && E[B].add(se);
          }
        }
      });
      let I = C.length;
      const _ = new Set(t.map((A, B) => B));
      for (; I > 0 && _.size; ) {
        let A = -1,
          B = 1 / 0;
        for (const G of _) y[G] < B && ((B = y[G]), (A = G));
        if (y[A] >= Q) {
          _.delete(A);
          continue;
        }
        const D = H(A);
        let V = -1,
          J = 1 / 0;
        for (const G of E[A]) {
          if (v[G] >= 0) {
            E[A].delete(G);
            continue;
          }
          const te = avD(C[G].c, D);
          te < J && ((J = te), (V = G));
        }
        if (V < 0) {
          if (y[A] >= g * 0.85) {
            _.delete(A);
            continue;
          }
          for (let G = 0; G < C.length; G++)
            if (v[G] < 0) {
              const te = avD(C[G].c, D);
              te < J && ((J = te), (V = G));
            }
        }
        if (V < 0) break;
        if (y[A] + C[V].a > Q * 1.05 && y[A] > Q * 0.8) {
          _.delete(A);
          continue;
        }
        (M(A, V), E[A].delete(V), I--);
      }
      if (e.modus !== "max")
        for (let A = 0; A < 500; A++) {
          let B = 0;
          for (let D = 0; D < C.length; D++) {
            if (v[D] >= 0) continue;
            let V = -1;
            for (const J of K[D]) v[J] >= 0 && (V < 0 || y[v[J]] < y[V]) && (V = v[J]);
            V >= 0 && (M(V, D), B++);
          }
          if (!B) {
            for (let D = 0; D < C.length; D++)
              if (v[D] < 0) {
                let V = 0,
                  J = 1 / 0;
                for (let G = 0; G < t.length; G++) {
                  const te = avD(C[D].c, H(G));
                  te < J && ((J = te), (V = G));
                }
                M(V, D);
              }
            break;
          }
        }
      return { own: v, L: y, midden: t.map((A, B) => H(B)) };
    },
    Z = (b) => {
      let v = 0;
      for (let y = 0; y < C.length; y++) b.own[y] >= 0 && (v += C[y].a * avD(C[y].c, b.midden[b.own[y]]));
      for (let y = 0; y < t.length; y++) {
        const j = [];
        for (let I = 0; I < C.length; I++) b.own[I] === y && j.push(I);
        if (!j.length) continue;
        const E = new Set(j),
          M = new Set();
        let H = 0;
        for (const I of j) {
          if (M.has(I)) continue;
          H++;
          const _ = [I];
          for (M.add(I); _.length; ) {
            const A = _.pop();
            for (const B of K[A]) E.has(B) && !M.has(B) && (M.add(B), _.push(B));
          }
        }
        v += (H - 1) * g * 400;
      }
      return v;
    },
    ee = () => {
      const b = [];
      t.forEach((v, y) => {
        const j = e.thuis && e.thuis.get(v),
          E = R[y];
        j ? (b[y] = j) : E.length && (b[y] = W(E));
      });
      for (let v = 0; v < t.length; v++) {
        if (b[v]) continue;
        const y = b.filter(Boolean);
        let j = null,
          E = -1;
        for (let M = 0; M < 40; M++) {
          const H = C[Math.floor(T() * C.length)],
            I = y.length ? Math.min(...y.map((_) => avD(_, H.c))) : T();
          I > E && ((E = I), (j = H));
        }
        b[v] = j ? j.c : [0, 0];
      }
      return b;
    };
  let U = null,
    ne = 1 / 0;
  for (let b = 0; b < 6; b++) {
    let v = ee(),
      y = null;
    for (let E = 0; E < 5; E++) ((y = ae(v)), (v = y.midden));
    const j = Z(y);
    j < ne && ((ne = j), (U = y));
  }
  avSchaaf(C, K, U.own, U.L, g, t.length, Q);
  const re = new Map();
  for (let b = 0; b < C.length; b++) U.own[b] >= 0 && re.set(C[b].id, t[U.own[b]]);
  for (const [b, v] of re) N.set(b, v);
  const oe = t.map((b, v) => {
    const y = k.filter((A) => N.get(A.id) === b),
      j = y.reduce((A, B) => A + B.a, 0),
      E = o.get(b),
      M = l.get(b),
      H = avDoos(j + E),
      I = e.thuis && e.thuis.get(b),
      _ = I && y.length ? Math.round(Math.min(...y.map((A) => avD(I, A.c))) / 50) * 50 : null;
    return {
      id: b,
      naam: S.leden.get(b) ? naamVol(S.leden.get(b)).trim() : b,
      kl: AV_KL[v % AV_KL.length],
      L: y,
      adr: j,
      hu: E,
      vorig: q.get(b).length,
      dozen: Math.max(0, Math.ceil((H - M) * 4) / 4),
      hand: M,
      thuis: !!I,
      afst: _,
    };
  });
  let ie = oe.reduce((b, v) => b + v.dozen, 0) - d;
  for (; ie > 0.001; ) {
    const b = [...oe].filter((E) => E.L.length).sort((E, M) => M.adr - E.adr)[0];
    if (!b) break;
    const v = [b.L.reduce((E, M) => E + M.c[0], 0) / b.L.length, b.L.reduce((E, M) => E + M.c[1], 0) / b.L.length],
      y = [...b.L].sort((E, M) => (E.w === "Centrum" ? 0 : 1) - (M.w === "Centrum" ? 0 : 1) || avD(M.c, v) - avD(E.c, v))[0];
    ((b.L = b.L.filter((E) => E !== y)), N.delete(y.id), (b.adr -= y.a), z.push(y));
    const j = Math.max(0, Math.ceil((avDoos(b.adr + b.hu) - b.hand) * 4) / 4);
    ((ie -= b.dozen - j), (b.dozen = j));
  }
  const O = k.filter((b) => !N.has(b.id));
  return { T: g, per: oe, rest: O, dicht: z, U: [...k, ...z], stock: d, budget: c, opts: e };
}
function avTabel(e) {
  return `<div class="tw"><table class="av-t"><thead><tr><th>Persoon</th><th class="num">Straten</th><th class="num">Adressen</th><th class="num">Dozen mee te geven</th></tr></thead><tbody>
  ${e.per.map((t) => `<tr data-avp="${esc(t.id)}"><td><span class="av-dot" style="background:${t.kl}"></span><b>${esc(t.naam)}</b>${t.afst != null ? `<div class="small muted">woont in de regio · dichtste straat ± ${t.afst < 100 ? "100" : krNum(t.afst)} m van huis</div>` : ""}${t.hu ? `<div class="small muted">had al ${krNum(t.hu)} adressen gereserveerd</div>` : ""}${t.vorig ? `<div class="small muted">${t.vorig} van vorig jaar</div>` : ""}</td><td class="num">${t.L.length}</td><td class="num">${krNum(t.adr)}${t.hu ? `<span class="muted small"> (+${krNum(t.hu)})</span>` : ""}</td><td class="num">${t.dozen ? kalFmt(t.dozen) : '<span class="muted">–</span>'}${t.hand ? `<div class="small muted">heeft er al ${kalFmt(t.hand)}</div>` : ""}</td></tr>`).join("")}
  </tbody></table></div>${
    e.dicht.length
      ? `<p class="note warn" style="margin-top:10px"><b>Te weinig dozen:</b> ${e.dicht.length} ${e.dicht.length === 1 ? "straat blijft" : "straten blijven"} open (${krNum(e.dicht.reduce((t, n) => t + n.a, 0))} adressen${(() => {
          const t = [...new Set(e.dicht.map((n) => n.w))];
          return t.length ? ", " + t.join(", ") : "";
        })()}). Eerst Nieuwerkerken, Hofstade en Gijzegem, daarna pas Aalst centrum. Er ${e.stock === 1 ? "is" : "zijn"} ${kalFmt(e.stock)} ${e.stock === 1 ? "doos" : "dozen"} in stock.</p>`
      : ""
  }${e.rest.length ? `<p class="note warn" style="margin-top:10px">${e.rest.length} ${e.rest.length === 1 ? "straat blijft" : "straten blijven"} vrij (${krNum(e.rest.reduce((t, n) => t + n.a, 0))} adressen): het maximum per persoon is bereikt.</p>` : ""}`;
}
function avKaart(e) {
  const t = $("#avMap");
  if (!t || !window.L) return;
  if (AV.map) {
    try {
      AV.map.remove();
    } catch {}
    AV.map = null;
  }
  const n = L.map(t, { zoomControl: !1, preferCanvas: !0, attributionControl: !1, zoomSnap: 0.1 });
  AV.map = n;
  // lagen in de juiste volgorde: achtergrond < lijnen < bolletjes < namen bij hoveren
  ((n.getPane("overlayPane").style.zIndex = 400), (n.getPane("markerPane").style.zIndex = 600), (n.getPane("tooltipPane").style.zIndex = 650));
  // in- en uitzoomen
  {
    const z = document.createElement("div");
    ((z.className = "kr-zoom av-zoom"),
      (z.innerHTML = '<button type="button" aria-label="Inzoomen">+</button><button type="button" aria-label="Uitzoomen">−</button>'),
      L.DomEvent.disableClickPropagation(z),
      (z.children[0].onclick = () => n.zoomIn(1)),
      (z.children[1].onclick = () => n.zoomOut(1)),
      t.appendChild(z));
  }
  const a = L.canvas({ tolerance: 6 }),
    r = (d) => {
      const c = KR_DEEL.get(d);
      return c ? c.g : krGeo(d);
    };
  // achtergrond (gebouwen, wegen, water) zoals op de gewone kaart
  (async () => {
    try {
      const j = AV.bg || (AV.bg = await (await fetch("kaart.json?v=0a915802ec")).json());
      if (AV.map !== n) return;
      ((n.createPane("avBg").style.zIndex = 300), (n.getPane("overlayPane").style.zIndex = 400)); // lijnen boven de achtergrond
      const lg = krBgLaag(j, "avBg"),
        k = {};
      for (const [x, v] of KR_BG_ORDER) k[x] = krVar(v);
      ((lg.kleur = k), lg.addTo(n));
    } catch {}
  })();
  for (const d of KR_STREETS) L.polyline(krGeo(d.id), { renderer: a, weight: 1.5, color: "#c9c5bd", interactive: !1 }).addTo(n);
  const o = { ...krAll(), ...krDelen() };
  for (const [d, c] of Object.entries(o))
    L.polyline(r(d), { renderer: a, weight: 2, color: c.status === "reserved" ? "#9db8f2" : "#9fcfb3", interactive: !1 }).addTo(n);
  const s = [];
  for (const d of e.per)
    for (const c of d.L) {
      const i = r(c.id);
      (s.push(...i.flat()),
        L.polyline(i, { renderer: a, weight: 3, color: d.kl, lineCap: "round" })
          .bindTooltip(`${esc(c.n)} · ${krNum(c.a)} adressen<br><b>${esc(d.naam)}</b>`, { sticky: !0 })
          .addTo(n));
    }
  for (const d of [...e.rest, ...e.dicht])
    L.polyline(r(d.id), { renderer: a, weight: 2.5, color: "#888", dashArray: "4 6" })
      .bindTooltip(esc(d.n) + " · blijft open", { sticky: !0 })
      .addTo(n);
  for (const d of e.per) {
    const c = d.thuis && S.leden.get(d.id) && S.leden.get(d.id).geo;
    c &&
      c.lat &&
      L.circleMarker([c.lat, c.lng], { renderer: a, radius: 6, color: "#fff", weight: 2, fillColor: d.kl, fillOpacity: 1 })
        .bindTooltip("Thuis: " + esc(d.naam), { sticky: !0 })
        .addTo(n);
  }
  const l = () => {
    try {
      (n.invalidateSize(), n.fitBounds(L.latLngBounds(s.length ? s : KR_STREETS.flatMap((d) => d.g.flat())), { padding: [10, 10] }));
    } catch {}
  };
  (l(), setTimeout(l, 150), setTimeout(l, 600));
}
function avOpen() {
  if (ROL !== "admin") return;
  if (!avAan()) {
    toast("Automatisch verdelen staat uit (tandwiel van de Kalenderronde).", !0);
    return;
  }
  const e = avCfg(),
    t = avLeden(),
    n = avVorig(),
    a = [...new Set(t.map((g) => g.cat))].sort((g, x) => g.localeCompare(x, "nl")),
    r = new Set((e.leden || []).filter((g) => S.leden.has(g))),
    o = new Set(t.map((g) => g.id));
  for (const g of [...r]) o.has(g) || r.delete(g);
  if (!r.size) for (const g of n.keys()) o.has(g) && r.add(g);
  ((AV.kies = r), (AV.res = null));
  const s = e.laatste && e.laatste.jaar === JAAR ? e.laatste : null,
    l = new Map(a.map((g) => [g, t.filter((x) => x.cat === g)])),
    d = [...n.keys()].filter((g) => o.has(g)).length,
    c = (g) => {
      const x = (S.leden.get(g) || {}).geo;
      return !!(x && x.binnen);
    },
    i = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/></svg>',
    p = (g, x, k, z = "") =>
      `<div class="av-sh"><span class="av-nr">${g}</span><div class="av-st"><b>${x}</b>${k ? `<small>${k}</small>` : ""}</div>${z}</div>`,
    u = (g, x, k, z) =>
      `<label class="av-sw" for="${g}"><input type="checkbox" id="${g}" role="switch"${x ? " checked" : ""}><span class="spi-sw-t" aria-hidden="true"></span><span><b>${k}</b>${z ? `<small>${z}</small>` : ""}</span></label>`;
  modal(
    "Automatisch verdelen",
    `<div class="av">
   <div class="av-intro"><span>${ic("kaart")}Eén aaneengesloten stuk per persoon</span><span>${i}Dicht bij huis</span><span>${ic("check")}Nooit meer dan de stock</span><span>${ic("check")}Eerst de deelgemeenten, dan het centrum</span></div>
   ${s ? `<div class="av-last"><div><b>Laatste verdeling</b><small>${esc(fmtDate(String(s.op).slice(0, 10)))} · ${esc(s.door || "?")} · ${krNum(s.aantal)} straten onder ${Object.keys(s.leden || {}).length} personen${s.mail ? " · met mail" : ""}</small></div><button type="button" class="btn sm danger" id="avUndo">Ongedaan maken</button></div>` : ""}
   <section class="av-sec">${p(1, "Wie doet mee?", "De erewacht doet niet mee.", '<span class="av-cnt" id="avN"></span>')}
    <div class="av-tb"><div class="search av-zk">${ic("search")}<input id="avQ" placeholder="Zoek een naam" autocomplete="off"></div>
     <div class="av-snel"><button type="button" class="av-f" data-avk="vorig">Vorig jaar <em>${d}</em></button><button type="button" class="av-f" data-avk="alle">Iedereen</button><button type="button" class="av-f" data-avk="geen">Niemand</button></div></div>
    <div class="av-cats">${a.map((g) => `<button type="button" class="av-f av-cf" data-avk="cat" data-v="${esc(g)}" aria-pressed="false">${esc(g)} <em>${l.get(g).length}</em></button>`).join("")}</div>
    <div class="av-l" id="avL">${t.map((g) => `<label class="av-i" data-q="${esc(norm(g.naam))}"><input type="checkbox" value="${esc(g.id)}"${r.has(g.id) ? " checked" : ""}><span class="av-nm">${esc(g.naam)}</span><span class="av-tg">${c(g.id) ? `<i class="av-h1" title="Woont in de verdeelregio">${i}</i>` : ""}${n.has(g.id) ? '<i class="av-vj" title="Deed vorig jaar mee">vj</i>' : ""}<span>${esc(g.cat)}</span></span></label>`).join("")}</div>
    <p class="av-leg">${i} woont in de verdeelregio · <i class="av-vj">vj</i> deed vorig jaar mee</p></section>
   <section class="av-sec">${p(2, "Hoe verdelen?", "")}
    <div class="av-modi">
     <label class="av-mo"><input type="radio" name="avM" value="gelijk"${e.modus !== "max" ? " checked" : ""}><span><b>Alles verdelen</b><small>Iedereen ongeveer evenveel adressen.</small></span></label>
     <label class="av-mo"><input type="radio" name="avM" value="max"${e.modus === "max" ? " checked" : ""}><span><b>Met een maximum</b><small>Hoogstens <input id="avMax" type="number" min="20" max="5000" step="10" value="${esc(e.max)}"> adressen per persoon; de rest blijft vrij.</small></span></label>
    </div>
    <div class="av-lbl">Deelgemeenten</div>
    <div class="av-wk">${KR_WIJKEN.map((g) => `<label class="av-w1"><input type="checkbox" data-avw value="${esc(g)}"${!(e.wijken || []).length || (e.wijken || []).includes(g) ? " checked" : ""}><span>${esc(g)}</span></label>`).join("")}</div>
    <div class="av-sws">${u("avV", e.vorig !== !1, "Straten van vorig jaar eerst terug naar dezelfde persoon", "")}${u("avMail", e.mail !== !1, "Iedereen een mail sturen met zijn straten en kaartje", "")}</div>
   </section>
   <div id="avRes"></div><div class="err" id="avErr"></div></div>`,
    '<button class="btn" data-act="closeModal">Sluiten</button><span class="grow"></span><button class="btn primary" id="avBer">Voorstel berekenen</button><button class="btn primary" id="avOk" disabled>Toepassen</button>',
    {
      wide: !0,
      onClose: () => {
        if (AV.map) {
          try {
            AV.map.remove();
          } catch {}
          AV.map = null;
        }
      },
    },
  );
  const m = () => {
    (($("#avN").textContent = AV.kies.size + (AV.kies.size === 1 ? " persoon" : " personen")),
      $$(".av-cf").forEach((k) => {
        const z = l.get(k.dataset.v) || [],
          w = z.filter((N) => AV.kies.has(N.id)).length;
        k.setAttribute("aria-pressed", w && w === z.length ? "true" : w ? "mixed" : "false");
      }));
    const g = $("#avBer"),
      x = $("#avOk");
    g && x && g.classList.toggle("primary", !AV.res);
  };
  (m(),
    $("#avL").addEventListener("change", (g) => {
      const x = g.target;
      x.type === "checkbox" && (x.checked ? AV.kies.add(x.value) : AV.kies.delete(x.value), m(), avOud());
    }),
    ($("#avQ").oninput = (g) => {
      const x = norm(g.target.value);
      $$("#avL .av-i").forEach((k) => (k.hidden = !!x && !k.dataset.q.includes(x)));
    }),
    $$("[data-avk]").forEach(
      (g) =>
        (g.onclick = () => {
          const x = g.dataset.avk;
          if (x === "geen") AV.kies.clear();
          else if (x === "alle") t.forEach((k) => AV.kies.add(k.id));
          else if (x === "vorig") {
            AV.kies.clear();
            for (const k of n.keys()) o.has(k) && AV.kies.add(k);
          } else {
            const k = l.get(g.dataset.v) || [],
              z = k.every((w) => AV.kies.has(w.id));
            k.forEach((w) => (z ? AV.kies.delete(w.id) : AV.kies.add(w.id)));
          }
          ($$("#avL input").forEach((k) => (k.checked = AV.kies.has(k.value))), m(), avOud());
        }),
    ),
    $$(".av-sec input:not(#avQ)").forEach((g) => {
      g.closest("#avL") || g.addEventListener("change", avOud);
    }),
    $("#avMax").addEventListener("input", avOud),
    $("#avMax").addEventListener("focus", () => {
      const g = $('input[name="avM"][value="max"]');
      g && !g.checked && ((g.checked = !0), avOud());
    }));
  const h = () => ({
    leden: [...AV.kies],
    modus: ($('input[name="avM"]:checked') || {}).value || "gelijk",
    max: Math.round(+$("#avMax").value || 0),
    wijken: $$("[data-avw]")
      .filter((g) => g.checked)
      .map((g) => g.value),
    vorig: $("#avV").checked,
    mail: $("#avMail").checked,
  });
  (($("#avBer").onclick = async () => {
    $("#avErr").textContent = "";
    const g = h();
    if (!g.wijken.length) {
      $("#avErr").textContent = "Kies minstens één deelgemeente.";
      return;
    }
    g.wijken.length === KR_WIJKEN.length && (g.wijken = []);
    const x = $("#avBer");
    x.disabled = !0;
    const k = x.textContent;
    x.textContent = "Adressen opzoeken…";
    try {
      for (let w = 0; w < 4; w++) {
        const N = await api("/api/mail?f=ledengeo", { method: "POST", body: JSON.stringify({ ids: g.leden }) });
        for (const [q, F] of Object.entries(N.geo || {})) {
          const C = S.leden.get(q);
          C && F && S.leden.set(q, { ...C, geo: F });
        }
        if (!(N.nogTeDoen > 0)) break;
      }
    } catch {
    } finally {
      ((x.disabled = !1), (x.textContent = k));
    }
    const z = 111320 * Math.cos((50.94 * Math.PI) / 180);
    g.thuis = new Map(
      g.leden
        .map((w) => {
          const N = (S.leden.get(w) || {}).geo;
          return N && N.binnen && N.lat ? [w, [N.lng * z, N.lat * 110540]] : null;
        })
        .filter(Boolean),
    );
    try {
      g.stock = kalStats(ctx()).stock;
    } catch {
      g.stock = null;
    }
    try {
      const w = avBereken(g);
      AV.res = w;
      const N = w.U.reduce((q, F) => q + F.a, 0);
      (($("#avRes").innerHTML =
        `<section class="av-sec"><div class="av-sh"><span class="av-nr">3</span><div class="av-st"><b>Voorstel</b><small>Kijk het na; pas bij Toepassen worden de straten gereserveerd.</small></div></div><div class="tiles av-tl"><div class="tile"><span class="lbl">Vrije straten</span><span class="val">${krNum(w.U.length)}</span></div><div class="tile"><span class="lbl">Adressen</span><span class="val">${krNum(N)}</span></div><div class="tile"><span class="lbl">Per persoon</span><span class="val">± ${krNum(Math.round(w.T))}</span></div><div class="tile"><span class="lbl">Dozen mee te geven</span><span class="val">${kalFmt(w.per.reduce((q, F) => q + F.dozen, 0))}</span>${w.stock !== 1 / 0 ? `<span class="hint">van ${kalFmt(w.stock)} in stock</span>` : ""}</div></div>
        <div id="avMap" class="av-map"></div><p class="muted small" style="margin:6px 0 10px">Elke kleur is één persoon (wijs een straat aan voor de naam), een bolletje is zijn thuis. Lichtblauw/lichtgroen: al gereserveerd of bedeeld. Grijs gestreept: blijft open.</p>${avTabel(w)}</section>`),
        avKaart(w),
        ($("#avOk").disabled = !1),
        $("#avBer").classList.remove("primary"),
        ($("#avBer").textContent = "Opnieuw berekenen"),
        $("#avRes").scrollIntoView({ behavior: "smooth", block: "start" }));
    } catch (w) {
      (($("#avErr").textContent = w.message), (AV.res = null), ($("#avOk").disabled = !0));
    }
  }),
    ($("#avOk").onclick = () => {
      const g = AV.res;
      if (!g) return;
      const x = g.per.reduce((z, w) => z + w.L.length, 0),
        k = g.opts;
      confirmBox(
        `<b>${krNum(x)} straten</b> reserveren op naam van <b>${g.per.filter((z) => z.L.length).length} personen</b>${k.mail ? " en hen over 15 minuten een mail sturen" : " (zonder mail)"}? De dozen komen bij <i>nog mee te geven</i> in de Verdeling.`,
        "Toepassen",
        () => avToepassen(g),
      );
    }));
  const f = $("#avUndo");
  f && (f.onclick = () => avOngedaan());
}
function avOud() {
  if (!AV.res) return;
  AV.res = null;
  const e = $("#avOk");
  e && (e.disabled = !0);
  {
    const n = $("#avBer");
    n && (n.classList.add("primary"), (n.textContent = "Voorstel berekenen"));
  }
  const t = $("#avRes");
  if ((t && (t.innerHTML = '<p class="muted small" style="margin-top:12px">Gewijzigd: bereken het voorstel opnieuw.</p>'), AV.map)) {
    try {
      AV.map.remove();
    } catch {}
    AV.map = null;
  }
}
async function avToepassen(e) {
  const t = new Date().toISOString(),
    n = "av" + Date.now().toString(36),
    a = e.opts,
    r = { ...krAll(), ...krDelen() },
    o = [],
    s = {};
  for (const l of e.per) {
    const d = S.leden.get(l.id),
      c = d ? naamVol(d).trim() : l.naam;
    let i = 0;
    for (const p of l.L) {
      if (r[p.id] || S.ronde.has(JAAR + "_" + p.id)) continue;
      const u = {
        jaar: JAAR,
        straat: p.id,
        status: "reserved",
        by: c,
        lidId: l.id,
        at: t,
        bron: "auto",
        auto: n,
        ...(p.id.includes("~") ? { deel: !0 } : {}),
        ...(a.mail ? {} : { mailOp: t, mailNiet: "automatische verdeling zonder mail" }),
      };
      (S.ronde.set(JAAR + "_" + p.id, { ...u, id: JAAR + "_" + p.id }), o.push(["ronde", JAAR + "_" + p.id, u]), i++);
    }
    i && (s[l.id] = { naam: c, straten: i, adressen: l.adr, dozen: l.dozen });
  }
  if (!o.length) {
    toast("Er was niets meer vrij om te verdelen.", !0);
    return;
  }
  (closeModal(), toast(`Bezig: ${o.length} straten reserveren…`));
  try {
    await writeMany(o, () => {});
  } catch (l) {
    handleWriteError(l);
    return;
  }
  for (const [l, d] of Object.entries(s))
    if (d.dozen > 0)
      try {
        await kpZet(l, d.naam, "kalMeeTeGeven", d.dozen);
      } catch {}
  if (
    (await avBewaar({
      leden: a.leden,
      modus: a.modus,
      max: a.max,
      wijken: a.wijken,
      vorig: a.vorig,
      mail: a.mail,
      laatste: { id: n, jaar: JAAR, op: t, door: ME_NAME || "", aantal: o.length, mail: !!a.mail, leden: s },
    }),
    toast(`${o.length} straten verdeeld onder ${Object.keys(s).length} personen.${a.mail ? " De mails vertrekken over 15 minuten." : ""}`),
    route() === "ronde")
  ) {
    try {
      KR.map && krStyleAll();
    } catch {}
    renderBody();
  }
}
function avOngedaan() {
  const e = avCfg(),
    t = e.laatste;
  if (!t || !t.id) return;
  const n = [...S.ronde.values()].filter((o) => o && o.auto === t.id),
    a = n.filter((o) => o.status === "reserved"),
    r = n.length - a.length;
  confirmBox(
    `De verdeling van ${esc(fmtDate(String(t.op).slice(0, 10)))} ongedaan maken? <b>${a.length}</b> ${a.length === 1 ? "reservatie verdwijnt" : "reservaties verdwijnen"}${r ? ` (${r} al bedeelde ${r === 1 ? "straat blijft" : "straten blijven"})` : ""} en de klaargezette dozen worden teruggezet.${t.mail ? '<br><span class="muted small">Mails die al vertrokken zijn, kunnen niet teruggehaald worden.</span>' : ""}`,
    "Ongedaan maken",
    async () => {
      closeModal();
      const o = a.map((s) => (S.ronde.delete(s.id), ["ronde", s.id, null]));
      try {
        o.length && (await writeMany(o, () => {}));
      } catch (s) {
        handleWriteError(s);
        return;
      }
      for (const [s, l] of Object.entries(t.leden || {})) {
        const d = S.jaarleden.get(kpJlId(s, l.naam));
        if (d && l.dozen > 0)
          try {
            await setJLid(d.id, { kalMeeTeGeven: Math.max(0, kpR((Number(d.kalMeeTeGeven) || 0) - l.dozen)) });
          } catch {}
      }
      if ((await avBewaar({ laatste: null }), toast(`Verdeling ongedaan gemaakt (${o.length} reservaties weg).`), route() === "ronde")) {
        try {
          KR.map && krStyleAll();
        } catch {}
        renderBody();
      }
    },
  );
}
{
  const e = VIEWS.ronde,
    t = function () {
      const n = e.apply(this, arguments);
      if (ROL === "admin" && avAan()) {
        const a = `<button class="btn primary" data-act="avOpen">${ic("kaart")}Automatisch verdelen</button>`,
          r = String(n.actions || ""),
          o = r.search(/<button[^>]*data-act="kaInst"/);
        n.actions = o < 0 ? r + a : r.slice(0, o) + a + r.slice(o);
      }
      return n;
    };
  (Object.assign(t, e), (VIEWS.ronde = t));
}
document.addEventListener(
  "click",
  (e) => {
    e.target.closest('[data-act="avOpen"]') && (e.preventDefault(), e.stopPropagation(), avOpen());
  },
  !0,
);
{
  const e = kaInst;
  kaInst = function () {
    if ((e.apply(this, arguments), ROL !== "admin")) return;
    const t = document.querySelector(".modal .ka-qrs");
    if (!t) return;
    const n = avAan();
    (t.insertAdjacentHTML(
      "beforebegin",
      `<div class="pi-sec"><h4>Automatisch verdelen</h4><label class="spi-sw" for="avAan"><input type="checkbox" id="avAan" role="switch"${n ? " checked" : ""}><span class="spi-sw-t" aria-hidden="true"></span><b>Knop "Automatisch verdelen" tonen</b></label><p class="pi-note" style="margin:6px 0 0">Verdeel alle vrije straten in één keer onder een groep leden, met de dozen die ze nodig hebben. Uit = de knop verdwijnt; bestaande reservaties blijven.</p></div>`,
    ),
      ($("#avAan").onchange = async (a) => {
        (await avBewaar({ aan: a.target.checked }),
          toast(a.target.checked ? "Automatisch verdelen staat aan." : "Automatisch verdelen staat uit."),
          renderBody());
      }));
  };
}
{
  const e = document.createElement("style");
  ((e.textContent = `
.av{display:flex;flex-direction:column;gap:14px}
.av-intro{display:flex;flex-wrap:wrap;gap:6px 14px;padding:10px 14px;border-radius:12px;background:var(--soft,#f4f4f5);font-size:13px;color:var(--muted)}
.av-intro span{display:inline-flex;align-items:center;gap:6px}.av-intro svg{width:15px;height:15px;stroke:var(--accent);fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.av-last{display:flex;align-items:center;gap:12px;padding:10px 14px;border:1px solid var(--line);border-left:3px solid var(--info,#2f6fe4);border-radius:12px}.av-last>div{flex:1;display:flex;flex-direction:column;gap:2px}.av-last small{color:var(--muted);font-size:12.5px}
.av-sec{border:1px solid var(--line);border-radius:14px;padding:14px 16px 16px;background:var(--surface,#fff)}
.av-sh{display:flex;align-items:center;gap:12px;margin-bottom:12px}.av-nr{width:26px;height:26px;border-radius:50%;background:var(--ink,#18191c);color:#fff;font-weight:700;font-size:13px;display:flex;align-items:center;justify-content:center;flex:none}
.av-st{display:flex;flex-direction:column;flex:1;min-width:0}.av-st b{font-size:15.5px}.av-st small{color:var(--muted);font-size:12.5px}
.av-cnt{font-size:12.5px;font-weight:600;padding:4px 10px;border-radius:999px;background:#eef3fd;color:var(--info,#2f6fe4);white-space:nowrap}
.av-tb{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:8px}.av-zk{flex:1;min-width:200px;margin:0}
.av-snel,.av-cats{display:flex;flex-wrap:wrap;gap:6px}.av-cats{margin-bottom:10px}
.av-f{font:inherit;font-size:13px;padding:6px 12px;border-radius:999px;border:1px solid var(--line);background:var(--surface,#fff);color:var(--ink);cursor:pointer;display:inline-flex;align-items:center;gap:6px;line-height:1.2}
.av-f:hover{border-color:var(--ink)}.av-f em{font-style:normal;font-size:11.5px;color:var(--muted);font-variant-numeric:tabular-nums}
.av-cf[aria-pressed="true"]{background:var(--ink,#18191c);border-color:var(--ink,#18191c);color:#fff}.av-cf[aria-pressed="true"] em{color:rgba(255,255,255,.7)}.av-cf[aria-pressed="mixed"]{border-color:var(--ink);box-shadow:inset 0 -2px 0 var(--ink)}
.av-l{max-height:270px;overflow-y:auto;overflow-x:hidden;border:1px solid var(--line);border-radius:12px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:0}
.av-i{display:flex;align-items:center;gap:10px;padding:8px 12px;cursor:pointer;font-size:14px;border-bottom:1px solid var(--line-soft,#f0f0f1);min-width:0}.av-i:nth-child(odd){border-right:1px solid var(--line-soft,#f0f0f1)}.av-i:hover{background:var(--soft,#f6f6f7)}.av-i[hidden]{display:none}
.av-i input{flex:none;width:17px;height:17px;accent-color:var(--accent)}.av-nm{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.av-tg{display:inline-flex;align-items:center;gap:6px;flex:none;font-size:11.5px;color:var(--muted)}.av-tg>span{max-width:110px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.av-h1 svg,.av-leg svg{width:14px;height:14px;stroke:#18794a;fill:none;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;vertical-align:-2px}.av-h1{display:inline-flex}
.av-vj{font-style:normal;font-size:10.5px;font-weight:700;color:var(--info,#2f6fe4);border:1px solid #c9d8f7;border-radius:5px;padding:0 4px;line-height:15px}
.av-leg{margin:8px 0 0;font-size:12px;color:var(--muted)}
.av-modi{display:grid;grid-template-columns:1fr 1fr;gap:10px}.av-mo{display:flex;gap:10px;align-items:flex-start;padding:12px 14px;border:1.5px solid var(--line);border-radius:12px;cursor:pointer}
.av-mo:has(input:checked){border-color:var(--accent);background:#fff7f7}.av-mo input[type=radio]{margin-top:3px;accent-color:var(--accent)}.av-mo>span{display:flex;flex-direction:column;gap:3px}.av-mo small{color:var(--muted);font-size:13px;line-height:1.45}
.av-mo #avMax{width:78px;padding:3px 6px;border:1px solid var(--line);border-radius:7px;font:inherit;font-size:13px}
.av-lbl{font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:.04em;color:var(--muted);margin:14px 0 6px}
.av-wk{display:flex;flex-wrap:wrap;gap:6px}.av-w1{position:relative;cursor:pointer}.av-w1 input{position:absolute;opacity:0;pointer-events:none}
.av-w1 span{display:inline-block;padding:6px 14px;border-radius:999px;border:1px solid var(--line);font-size:13.5px}.av-w1 input:checked+span{background:var(--ink,#18191c);color:#fff;border-color:var(--ink,#18191c)}.av-w1 input:focus-visible+span{outline:2px solid var(--info,#2f6fe4)}
.av-sws{display:flex;flex-direction:column;gap:10px;margin-top:14px;padding-top:14px;border-top:1px solid var(--line-soft,#f0f0f1)}
.av-sw{display:flex;align-items:center;gap:12px;cursor:pointer;font-size:14px}.av-sw input{position:absolute;opacity:0;width:1px;height:1px}.av-sw>span:last-child{display:flex;flex-direction:column}.av-sw small{color:var(--muted);font-size:12px}
.av-sw input:checked+.spi-sw-t{background:var(--ok,#18794a)}.av-sw input:checked+.spi-sw-t::after{transform:translateX(18px)}
.av-map{height:480px;border:1px solid var(--line);border-radius:12px;overflow:hidden;margin-top:10px;background:#f3f1ec}.av-tl{margin-top:4px}.av-t{width:100%}.av-t td{vertical-align:top}.av-dot{display:inline-block;width:11px;height:11px;border-radius:6px;margin-right:8px;vertical-align:-1px}
@media(max-width:640px){.av-l{grid-template-columns:1fr}.av-i:nth-child(odd){border-right:0}.av-modi{grid-template-columns:1fr}.av-map{height:300px}}`),
    document.head.appendChild(e));
}
const INST_ANDERE =
    /^(Financiële instellingen|Familiedag \d{4}|Kinderfeest \d{4}|Jaardocumenten|Tafels|Kassategels( · .*)?|Activiteiten \d{4}|Link onkostennota)$/,
  INST_NAAM = [
    [/^Financiële instellingen$/, "Instellingen boekhouding"],
    [/^Instellingen kalenders \d{4}$/, "Instellingen kalenders"],
    [/^Familiedag (\d{4})$/, "Instellingen familiedag $1"],
    [/^Kinderfeest (\d{4})$/, "Instellingen kinderfeest $1"],
    [/^Jaardocumenten$/, "Instellingen jaardocumenten"],
    [/^Tafels$/, "Instellingen tafels"],
    [/^Activiteiten (\d{4})$/, "Instellingen begroting $1"],
    [/^Link onkostennota$/, "Instellingen onkostennota's"],
  ],
  INST_INFO = [
    [/ledenlijst/i, "Categorieën van leden en de automatische herinnering voor het lidgeld."],
    [/puntensysteem/i, "Reglement, punten per onderdeel, statussen en de automatische mails."],
    [/^Financiële/, "Beginsaldo, lidgeld, categorieën en de overgang naar een nieuw werkjaar."],
    [/banket/i, "Inschrijvingen, prijs en datum, en de automatische herinneringen."],
    [/^Familiedag/, "Inschrijvingen, praktische info en prijzen van de familiedag."],
    [/^Kinderfeest/, "Inschrijvingen, praktische info en de cadeaus van het kinderfeest."],
    [/^Kassategels/, "Tegels en prijzen die in de kassa verschijnen."],
    [/In Vier en Vlam|fuif/i, "Ticketverkoop, drankkaarten, afbeelding en de ticketpagina."],
    [/kassa$/i, "Actieve kassa, kaartlezer en de toegang voor gasten."],
    [/kalenderronde/i, "De openbare kalenderkaart en het verdelen van de straten."],
    [/kalenders \d{4}/i, "Dozen, de deadline en de herinneringen voor de kalenderverkoop."],
    [/kalenders$/i, "Het kalenderseizoen en de Bancontact-export."],
    [/bezoek Pontoise/i, "Het bezoek van Pontoise aan Aalst."],
    [/Pontoise/i, "Inschrijvingen en de selectie voor de reis naar Pontoise."],
    [/materiaalverhuur/i, "De huurwinkel, voorwaarden, betalen en vrijgeven."],
    [/webshop/i, "De webshop, verzendkosten en de link naar de winkel."],
    [/sponsoring/i, "Inschrijvingen, formules en bedragen voor sponsors."],
    [/facturatie/i, "Gegevens op de factuur, de factuurmail en de herinneringen."],
    [/inkomende facturen/i, "De mailbox waaruit facturen binnenkomen en het betalen."],
    [/shiften/i, "Instellingen voor de shiften."],
    [/verrekeningen/i, "Instellingen voor de verrekeningen."],
    [/^Jaardocumenten/, "Welke delen in de jaarrekening en het jaarverslag komen."],
    [/^Tafels$/, "De tafels in de zaal voor het banket."],
    [/^Activiteiten \d{4}/, "De activiteiten (tabbladen) van de begroting."],
    [/^Link onkostennota/, "De link waarmee leden een onkostennota indienen."],
  ],
  INST_OPEN =
    /^(Inschrijfpagina open|Online ticketverkoop open|Webshop open|Huurwinkel open|Openbare kaart actief|Automatische herinnering|Kaartbetalingen met SumUp)/;
function instIs(e) {
  return ((e = String(e || "")), /^Instellingen\b/.test(e) || INST_ANDERE.test(e));
}
function instOpmaak(e) {
  const t = document.querySelector("#modal .modal");
  if (!t || t.classList.contains("inst")) return;
  t.classList.add("inst", "wide");
  const n = t.closest(".modal-bg");
  n && n.classList.add("ds-drawer");
  const a = t.querySelector(".modal-h h3"),
    r = (INST_INFO.find(([l]) => l.test(e)) || [])[1];
  if (a) {
    const l = document.createElement("div");
    ((l.className = "inst-kop"), a.parentNode.insertBefore(l, a), l.appendChild(a));
    const d = document.createElement("span");
    ((d.className = "inst-ic"), l.insertBefore(d, a));
    try {
      d.innerHTML = icSvg("instellingen");
    } catch {
      d.remove();
    }
    {
      const c = INST_NAAM.find(([i]) => i.test(e));
      c && (a.textContent = e.replace(c[0], c[1]));
    }
    if (r) {
      const c = document.createElement("p");
      ((c.className = "inst-sub"), (c.textContent = r), a.after(c));
    }
  }
  const o = t.querySelector(".modal-b");
  if (o) {
    instKaarten(o);
    let l = 0;
    new MutationObserver(() => {
      l ||
        (l = requestAnimationFrame(() => {
          l = 0;
          try {
            instKaarten(o);
          } catch {}
        }));
    }).observe(o, { childList: !0, subtree: !0 });
  }
  const s = t.querySelector(".modal-f");
  if (s) {
    const l = [...s.children].filter(
      (d) =>
        d.matches("button,a") && (/^(Annuleren|Bewaren|Sluiten|Opslaan)$/.test(d.textContent.trim()) || d.dataset.act === "closeModal"),
    );
    if (l.length) {
      [...s.querySelectorAll(":scope>.grow")].forEach((c) => c.remove());
      const d = document.createElement("span");
      ((d.className = "grow"), s.insertBefore(d, l[0]));
    }
    (s.querySelectorAll("button.primary").forEach((d) => {
      /^Sluiten$/.test(d.textContent.trim()) && d.classList.remove("primary", "btn--primary");
    }),
      s.classList.add("inst-f"));
  }
}
const INST_SUB = ".pi-sec,.fc-sec,.bh-sec";
function instKaarten(e) {
  const t = (a, r) => {
    if (a.dataset.instk || ((a.dataset.instk = 1), a.matches("input[type=hidden],script,style,.err,.inst-wrap"))) return;
    if (a.matches("label") && a.querySelector("input[type=checkbox]")) {
      a.classList.add("inst-open", "inst-top");
      return;
    }
    const o = [...a.children];
    if (a.matches("div:not([class]),div[class='']") && o.length && o.every((l) => l.matches(INST_SUB + ",details,label,p,.note"))) {
      (a.classList.add("inst-wrap"), (a.dataset.instk = 1), o.forEach((l, d) => t(l, r && d === 0)));
      return;
    }
    a.classList.add("inst-k");
    const s = a.firstElementChild;
    r &&
      !(s && (/^H[2-4]$/.test(s.tagName) || s.matches(INST_SUB))) &&
      !a.matches(".jdi,.tb-lk,.tb-sh,p,details") &&
      !a.querySelector(":scope>h4,:scope>h3") &&
      a.insertAdjacentHTML("afterbegin", '<h4 class="inst-auto">Algemeen</h4>');
  };
  let n = !e.querySelector(":scope>.inst-k");
  ([...e.children].forEach((a) => {
    const r = a.dataset.instk;
    (t(a, n && !r), !r && a.classList.contains("inst-k") && (n = !1));
  }),
    e.querySelectorAll("label").forEach((a) => {
      a.querySelector(":scope input[type=checkbox]") &&
        !a.closest(".spi-st-r") &&
        INST_OPEN.test(a.textContent.trim()) &&
        a.classList.add("inst-open");
    }));
}
function icSvg(e) {
  const t = document.createElement("div");
  return ((t.innerHTML = ic(e)), t.innerHTML);
}
{
  const e = modal;
  modal = function (t) {
    const n = e.apply(this, arguments);
    if (instIs(t))
      try {
        instOpmaak(String(t));
      } catch (a) {
        console.error("instOpmaak", a);
      }
    return n;
  };
}
{
  const e = document.createElement("style");
  ((e.textContent = `
#modal .modal.inst{width:min(820px,100%)}
#modal .modal.inst .modal-h{align-items:flex-start;padding:18px 18px 16px 22px}
.inst-kop{display:grid;grid-template-columns:auto 1fr;column-gap:12px;align-items:center;flex:1;min-width:0}
.inst-ic{grid-row:span 2;width:38px;height:38px;border-radius:10px;background:var(--accent-soft,#fcebec);color:var(--accent);display:flex;align-items:center;justify-content:center}
.inst-ic svg{width:20px;height:20px}
.inst-kop h3{margin:0;font-size:18px;line-height:1.25}
.inst-sub{margin:2px 0 0;font-size:13px;color:var(--muted);line-height:1.4}
#modal .modal.inst .modal-b{background:var(--bg,#f5f5f6);gap:14px;padding:18px}
#modal .inst .inst-k{background:var(--surface,#fff);border:1px solid var(--line);border-radius:14px;padding:18px 20px;margin:0!important;box-shadow:0 1px 2px rgba(16,17,20,.04)}
.inst .inst-k>h4:first-child,.inst .inst-k>h3:first-child,.inst .inst-k>.kcd-sh:first-child h4{margin:-2px 0 14px;font-size:15px;font-weight:700;letter-spacing:0;text-transform:none;color:var(--ink);display:flex;align-items:center;gap:8px}
.inst .inst-k>h4:first-child::before,.inst .inst-k>h3:first-child::before{content:"";width:4px;height:16px;border-radius:2px;background:var(--accent);flex:none}
.inst .inst-k .pi-sec,.inst .inst-k .fc-sec{border-top:1px solid var(--line);margin-top:16px!important;padding-top:16px}
.inst .inst-k>.pi-sec:first-child,.inst .inst-k>.fc-sec:first-child{border-top:0;margin-top:0!important;padding-top:0}
.inst .inst-k>.pi-sec:first-child>h4,.inst .inst-k>.fc-sec:first-child>h4{font-size:15px;font-weight:700;letter-spacing:0;text-transform:none;color:var(--ink);display:flex;align-items:center;gap:8px;margin:-2px 0 14px}
.inst .inst-k>.pi-sec:first-child>h4::before,.inst .inst-k>.fc-sec:first-child>h4::before{content:"";width:4px;height:16px;border-radius:2px;background:var(--accent);flex:none}
#modal .inst .inst-k.pi-sec,#modal .inst .inst-k.bh-sec{border-top:1px solid var(--line)!important;margin-top:0!important;padding-top:18px}
.inst .inst-wrap{display:flex;flex-direction:column;gap:14px}
.inst label.inst-open input[type=checkbox]{margin-right:12px!important}
.inst .inst-auto{grid-column:1/-1}
.inst label.inst-top{margin:0}
.inst details.inst-k>summary{cursor:pointer;font-weight:600}
.inst .inst-k .pi-sec h4,.inst .inst-k .fc-sec h4{font-size:12px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--muted);margin:0 0 10px}
.inst .fld .lbl,.inst label>.lbl{font-size:13px;font-weight:600;color:var(--ink)}
.inst .help,.inst .pi-note,.inst small.muted{font-size:12.5px;line-height:1.45}
.inst input[type=text],.inst input[type=number],.inst input[type=email],.inst input[type=password],.inst input[type=date],.inst select{min-height:38px;border-radius:9px}
.inst textarea{border-radius:9px}
/* schakelaars */
.inst input[type=checkbox]:not(.no-sw){-webkit-appearance:none;appearance:none;flex:none;width:38px;height:22px;border-radius:11px;background:var(--line-strong,#cfd1d5);position:relative;cursor:pointer;transition:background .15s;margin:0 10px 0 0;vertical-align:middle;border:0;outline-offset:2px}
.inst input[type=checkbox]:not(.no-sw)::before{content:"";position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.25);transition:transform .15s}
.inst input[type=checkbox]:not(.no-sw):checked{background:var(--good,#18794a)}
.inst input[type=checkbox]:not(.no-sw):checked::before{transform:translateX(16px)}
.inst input[type=checkbox]:disabled{opacity:.5;cursor:default}
.inst .spi-sw input[type=checkbox]{position:absolute;opacity:0;width:1px;height:1px}
.inst label.inst-open{display:flex;align-items:center;gap:0;background:var(--bg,#f5f5f6);border:1px solid var(--line);border-radius:12px;padding:12px 14px;font-weight:600;grid-column:1/-1}
.inst label.inst-open:has(input:checked){background:var(--good-soft,#e3f4ea);border-color:#b9dfc8}
/* link + QR-blok */
.inst .ka-qrs .bar{gap:8px}
/* knoppen onderaan */
.inst .inst-f{justify-content:flex-start;align-items:center;gap:8px}
.inst .inst-f .grow{flex:1}
.inst .inst-f .ft-exp{order:-1}
@media(max-width:640px){#modal .modal.inst .modal-b{padding:12px;gap:10px}.inst .inst-k{padding:14px}.inst-ic{display:none}.inst-kop{grid-template-columns:1fr}}
`),
    document.head.appendChild(e));
}
const INST_GROEPEN = [
  {
    titel: "Instellingen kassa",
    tabs: () => [
      { t: "Algemeen", m: /^Instellingen kassa$/, open: () => kassaInst(null), mag: () => typeof kaAdm == "function" && kaAdm() },
      ...(typeof kaActs == "function"
        ? Object.entries(kaActs())
            .sort((e, t) => (kaDatum(e[0]) || "9999").localeCompare(kaDatum(t[0]) || "9999"))
            .map(([e, t]) => ({
              t: "Tegels " + t,
              m: new RegExp("^Kassategels · " + t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$"),
              open: () => kassaInst(e),
              mag: () => typeof kaAdm == "function" && kaAdm(),
            }))
        : []),
    ],
  },
];
let INST_GR_OPEN = null;
function instGroep(e) {
  for (const t of INST_GROEPEN) {
    let n;
    try {
      n = t.tabs();
    } catch {
      continue;
    }
    const a = n.findIndex((r) => r.m.test(e));
    if (a >= 0)
      return {
        g: t,
        T: n.filter((r) => {
          try {
            return r.mag();
          } catch {
            return !1;
          }
        }),
        act: n[a],
      };
  }
  return null;
}
function instGroepTabs(e) {
  const t = document.querySelector("#modal .modal.inst");
  if (!t || t.querySelector(".inst-tabs")) return;
  const n = instGroep(e);
  if (!n || n.T.length < 2) return;
  const a = t.querySelector(".modal-h h3");
  a && (a.textContent = n.g.titel);
  const r = document.createElement("nav");
  ((r.className = "inst-tabs"),
    r.setAttribute("aria-label", "Onderdelen"),
    n.T.forEach((s, l) => {
      const d = document.createElement("button");
      ((d.type = "button"),
        (d.textContent = s.t),
        (s === n.act || s.t === n.act.t) && ((d.className = "on"), d.setAttribute("aria-current", "page")),
        (d.onclick = () => {
          if (!d.classList.contains("on")) {
            if (MODAL_VUIL && !MODAL_VUIL_OK) {
              ((MODAL_VUIL_OK = !0),
                toast("Je hebt iets gewijzigd dat nog niet bewaard is. Klik nog eens om zonder bewaren verder te gaan."),
                setTimeout(() => {
                  MODAL_VUIL_OK = !1;
                }, 4e3));
              return;
            }
            INST_GR_OPEN = s.t;
            try {
              s.open();
            } catch (c) {
              console.error(c);
            }
          }
        }),
        r.appendChild(d));
    }),
    t.querySelector(".modal-h").after(r));
  const o = t.querySelector("#kaEd");
  o &&
    o.addEventListener("click", (s) => {
      s.target.closest("button") && (MODAL_VUIL = !0);
    });
}
function instMeteen() {
  const e = document.querySelector("#modal .modal.inst");
  if (!e) return;
  const t = e.querySelector(".modal-f");
  if (!t || t.querySelector(".inst-meteen")) return;
  const n = [...t.querySelectorAll("button")].map((a) => a.textContent.trim());
  n.length === 1 &&
    n[0] === "Sluiten" &&
    e.querySelector(".modal-b input[type=checkbox]:not([disabled]),.modal-b input[type=file]") &&
    canWrite &&
    t.insertAdjacentHTML("afterbegin", `<span class="inst-meteen">${ic("check")}Wijzigingen worden meteen bewaard</span>`);
}
{
  const e = modal;
  modal = function (t) {
    const n = e.apply(this, arguments);
    if (instIs(t))
      try {
        (instGroepTabs(String(t)), setTimeout(instMeteen, 0));
      } catch (a) {
        console.error("instGroep", a);
      }
    return n;
  };
}
const VER_VELDEN = [
  ["vgNaam", "Naam vereniging", "algemeen", "vereniging", "", !0],
  ["vgRek", "Rekeningnummer (IBAN)", "algemeen", "rekeningnummer", 'placeholder="BE00 0000 0000 0000"'],
  ["vgBic", "BIC van de bank", "facturen", "bic"],
  ["vgAd", "Adres", "facturen", "adres", "", !0, "ta"],
  ["vgRv", "Rechtsvorm", "facturen", "rechtsvorm", 'placeholder="vzw"'],
  ["vgRpr", "RPR (rechtbank)", "facturen", "rpr"],
  ["vgKbo", "Ondernemingsnummer", "facturen", "kbo", 'placeholder="0123.456.789"'],
  ["vgTel", "Telefoon", "facturen", "telefoon"],
  ["vgMail", "E-mail (antwoorden op facturen komen hier)", "facturen", "email", 'type="email" placeholder="penningmeester@vbha.be"'],
  ["vgWeb", "Website", "facturen", "website"],
];
function verWaarde(e, t) {
  return e === "algemeen"
    ? ((cfg() || {})[t] ?? "")
    : ((typeof fcCfg == "function" ? fcCfg() : S.config.get("facturen") || {})[t] ??
        (t === "rechtsvorm" ? "vzw" : t === "rpr" ? "RPR Gent, afdeling Dendermonde" : ""));
}
function verMag() {
  return canWrite && (ROL === "admin" || ROL === "boekhouder");
}
function verPaneel() {
  const e = verMag() ? "" : " disabled";
  return `<form class="panel ver-p" id="fVer"><div class="panel-h"><h2>Vereniging</h2></div><div class="panel-b"><p class="muted small" style="margin:0 0 12px">Deze gegevens staan op de facturen, de betaalgegevens en de mails. Je past ze enkel hier aan.</p><div class="form">
    ${VER_VELDEN.map(([t, n, a, r, o, s, l]) => (l ? `<div class="fld${s ? " full" : ""}"><label for="${t}">${n}</label><textarea id="${t}" rows="2" style="height:64px;min-height:64px" placeholder="Straat en nummer&#10;Postcode en gemeente"${e}>${esc(verWaarde(a, r))}</textarea></div>` : fld(t, n, inp(t, verWaarde(a, r), (o || "") + e), s ? "full" : ""))).join("")}
    ${verMag() ? '<div class="full bar"><span class="err" id="vgErr" style="margin-right:auto"></span><button class="btn primary" type="submit">Bewaren</button></div>' : ""}</div></div></form>`;
}
{
  const e = VIEWS.instellingen,
    t = function () {
      const n = e.apply(this, arguments),
        a = n.body;
      return (
        (n.body = function () {
          const r = String(a.apply(this, arguments));
          if (ROL !== "admin" && ROL !== "boekhouder") return r;
          let o = "";
          try {
            o = instTabs("instellingen");
          } catch {}
          const s = o ? r.indexOf(o) : -1;
          return s < 0 ? verPaneel() + r : r.slice(0, s + o.length) + verPaneel() + r.slice(s + o.length);
        }),
        n
      );
    };
  (Object.assign(t, e), (VIEWS.instellingen = t));
}
document.addEventListener(
  "submit",
  async (e) => {
    if (e.target.id !== "fVer" || (e.preventDefault(), !verMag())) return;
    const t = (d) => ($("#" + d).value || "").trim(),
      n = $("#vgErr");
    if (((n.textContent = ""), !t("vgNaam"))) {
      n.textContent = "Vul de naam van de vereniging in.";
      return;
    }
    const a = t("vgRek").replace(/\s+/g, "").toUpperCase();
    if (a && !/^[A-Z]{2}\d{2}[A-Z0-9]{8,30}$/.test(a)) {
      n.textContent = "Het rekeningnummer klopt niet.";
      return;
    }
    const r = t("vgMail");
    if (r && !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(r)) {
      n.textContent = "Het e-mailadres klopt niet.";
      return;
    }
    const o = {},
      s = {};
    for (const [d, , c, i] of VER_VELDEN) {
      const p = d === "vgRek" ? a.replace(/(.{4})/g, "$1 ").trim() : d === "vgAd" ? $("#vgAd").value.trim() : t(d);
      (c === "algemeen" ? o : s)[i] = p;
    }
    const l = e.target.querySelector("button[type=submit]");
    l && (l.disabled = !0);
    try {
      (await write("config", "algemeen", { ...stripId(S.config.get("algemeen") || {}), ...o }),
        await write("config", "facturen", { ...stripId(S.config.get("facturen") || {}), ...s }),
        $("#brandLbl") && ($("#brandLbl").textContent = o.vereniging),
        toast("Gegevens van de vereniging bewaard."));
    } catch (d) {
      n.textContent = "Bewaren lukte niet: " + (d.message || "");
    }
    l && (l.disabled = !1);
  },
  !0,
);
const verSamenvatting = () => {
  const e = (t, n) => (n ? `<div><span>${t}</span><b>${esc(n)}</b></div>` : "");
  return `<div class="ver-sam">${e("Naam", verWaarde("algemeen", "vereniging"))}${e("Rekening", verWaarde("algemeen", "rekeningnummer"))}${e("Adres", String(verWaarde("facturen", "adres")).replace(/\n+/g, ", "))}${e("Ondernemingsnr.", verWaarde("facturen", "kbo"))}${e("E-mail", verWaarde("facturen", "email"))}</div>
    <button type="button" class="btn sm" data-vernaar>${ic("instellingen")}Wijzigen in Instellingen › Algemeen</button>`;
};
document.addEventListener("click", (e) => {
  e.target.closest("[data-vernaar]") && (e.preventDefault(), closeModal(), (location.hash = "#instellingen"));
});
{
  const e = fcInstel;
  fcInstel = function () {
    const t = e.apply(this, arguments);
    try {
      const n = $("#modal #fiAd") && $("#modal #fiAd").closest("form").querySelector(".fc-sec");
      (n &&
        (n.querySelector("p") && n.querySelector("p").remove(),
        (n.querySelector("h4").textContent = "Gegevens van de vereniging"),
        n.insertAdjacentHTML("beforeend", verSamenvatting()),
        ["fiAd", "fiRv", "fiRpr", "fiKbo", "fiBic", "fiMail", "fiTel", "fiWeb"].forEach((a) => {
          const r = $("#" + a),
            o = r && r.closest(".fld");
          o && o.classList.add("ver-weg");
        })),
        ["fiKop", "fiBm", "fiOnd", "fiTxt", "fiVd", "fiVt", "fiVw", "fiBtwP"].forEach((a) => {
          const r = $("#" + a),
            o = r && r.closest(".fld");
          o && o.classList.add("ver-weg");
        }),
        $$("#modal .fc-sec").forEach((a) => {
          const r = a.querySelector("h4");
          r && /^(Mail|Gegevens van de vereniging)$/i.test(r.textContent.trim()) && a.classList.add("ver-weg");
        }));
      {
        const a = $("#modal #fiBtwP"),
          r = a && a.closest("label");
        r && r.classList.add("ver-weg");
        const o = $("#modal #fFcI");
        if (o) {
          o.querySelectorAll(":scope>.inst-auto").forEach((l) => l.remove());
          const s = [...o.children].find((l) => !l.classList.contains("ver-weg") && l.offsetParent !== null && !l.matches(".err"));
          s && s.matches(".fc-sec") && s.classList.add("uni-eerste");
        }
      }
    } catch (n) {
      console.warn(n);
    }
    return t;
  };
}
{
  const e = finInst;
  finInst = function () {
    const t = e.apply(this, arguments);
    try {
      if (
        (["fiNaam", "fiIban"].forEach((n) => {
          const a = $("#modal #" + n),
            r = a && a.closest(".pi-sec");
          r && r.classList.add("ver-weg");
        }),
        typeof jbIsAuto == "function" && jbIsAuto(JAAR))
      ) {
        const n = $("#modal #fiKas"),
          a = n && n.closest(".pi-sec");
        a && a.classList.add("ver-weg");
      }
    } catch {}
    return t;
  };
}
{
  const e = document.createElement("style");
  ((e.textContent = `
#modal .ver-weg{display:none!important}
.inst .fc-sec.uni-eerste{border-top:0!important;margin-top:0!important;padding-top:0!important}
.inst .fc-sec.uni-eerste>h4{font-size:15px!important;font-weight:700!important;letter-spacing:0!important;text-transform:none!important;color:var(--ink)!important;display:flex;align-items:center;gap:8px;margin:-2px 0 14px!important}
.inst .fc-sec.uni-eerste>h4::before{content:"";width:4px;height:16px;border-radius:2px;background:var(--accent);flex:none}
.ver-sam{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px 18px;margin:4px 0 12px;padding:12px 14px;border:1px solid var(--line);border-radius:10px;background:var(--bg,#f5f5f6)}
.ver-sam div{display:flex;flex-direction:column;gap:2px;min-width:0}.ver-sam span{font-size:12px;color:var(--muted)}.ver-sam b{font-weight:600;font-size:13.5px;overflow-wrap:anywhere}
.inst-tabs{display:flex;gap:4px;padding:0 18px 0 22px;border-bottom:1px solid var(--line);overflow-x:auto;scrollbar-width:none;flex:none;background:var(--surface,#fff)}
.inst-tabs button{appearance:none;background:none;border:0;border-bottom:2px solid transparent;padding:10px 12px 9px;font:inherit;font-size:14px;color:var(--muted);cursor:pointer;white-space:nowrap;margin-bottom:-1px}
.inst-tabs button:hover{color:var(--ink)}.inst-tabs button.on{color:var(--ink);font-weight:600;border-bottom-color:var(--accent)}
.inst .modal-h:has(+.inst-tabs){border-bottom:0;padding-bottom:10px}
.inst-meteen{display:inline-flex;align-items:center;gap:6px;font-size:13px;color:var(--muted)}.inst-meteen svg{width:15px;height:15px;color:var(--good,#18794a)}
@media(max-width:640px){.inst-tabs{padding:0 10px}}`),
    document.head.appendChild(e));
}
function qrBlok(e, t, n, a) {
  return `<div class="pi-sec ka-qrs"><h4>${esc(e)}</h4>${t ? `<p class="pi-note" style="margin:0 0 8px">${t}</p>` : ""}<div class="bar" style="margin:0"><input class="sel" style="flex:1;min-width:0" readonly value="${esc(n)}" aria-label="Link" onclick="this.select()"><button type="button" class="btn" data-act="kopieerLink" data-v="${esc(n)}">${ic("copy")}Kopiëren</button><a class="btn" href="${esc(n)}" target="_blank" rel="noopener">Openen</a></div>
  <div class="ka-qr"><img alt="QR-code naar ${esc(n)}" src="${kaQr(n, 8)}" width="148" height="148"><div class="ka-qr-b"><span class="muted small">QR-code, bv. voor een affiche, Facebook of de website.</span><button type="button" class="btn sm" data-kaqr="kopie" data-v="${esc(n)}">${ic("copy")}QR kopiëren</button><button type="button" class="btn sm" data-kaqr="png" data-v="${esc(n)}" data-n="${esc(a)}">${ic("download")}QR downloaden</button></div></div></div>`;
}
{
  const e = spiInstel;
  spiInstel = function () {
    const t = e.apply(this, arguments);
    try {
      const n = $("#modal .spi-link"),
        a = $("#modal #fSpi");
      n &&
        a &&
        typeof kaQr == "function" &&
        (n.remove(),
        a.insertAdjacentHTML(
          "afterend",
          qrBlok(
            "Inschrijfpagina en QR-code voor sponsors",
            "Zet deze QR-code naast het intekenformulier op het sponsordossier. Bestaande sponsors kunnen er hun sponsoring vernieuwen.",
            spiUrl(),
            "QR sponsoring",
          ),
        ));
    } catch (n) {
      console.warn(n);
    }
    return t;
  };
}
function instRijen(e) {
  e.querySelectorAll("label.sp-nat,label.ws-row,label.spi-sw").forEach((t) => {
    t.closest(".spi-st-r") || t.classList.contains("inst-open") || t.classList.contains("inst-rij") || t.classList.add("inst-rij");
  });
}
{
  const e = instKaarten;
  instKaarten = function (t) {
    const n = e.apply(this, arguments);
    try {
      (instRijen(t),
        t.querySelectorAll(".ka-seg").forEach((a) => {
          a.classList.add("ver-weg");
          const r = a.parentElement && a.parentElement.querySelector(":scope>h4");
          r && r.textContent === "Actieve kassa" && (r.textContent = "Kassa");
        }));
    } catch {}
    return n;
  };
}
{
  const e = document.createElement("style");
  ((e.textContent = `
.inst .spi-sw-t,.inst .ws-sw>i{display:none!important}
.inst .ws-sw{display:inline-flex!important;width:auto!important;height:auto!important;flex:none}
.inst .spi-sw input[type=checkbox],.inst .ws-sw input[type=checkbox]{position:relative!important;opacity:1!important;inset:auto!important;width:38px!important;height:22px!important;margin:0 12px 0 0!important;pointer-events:auto}
.inst label.inst-rij{display:flex!important;align-items:flex-start!important;gap:0!important;padding:12px 14px!important;border:1px solid var(--line)!important;border-radius:10px!important;background:var(--surface,#fff)!important;margin:0!important;font-weight:400;cursor:pointer;width:100%;box-sizing:border-box;grid-column:1/-1;min-height:0}
.inst label.inst-rij input[type=checkbox]{margin-top:0!important}
.inst label.inst-rij>span:not(.ws-sw){display:flex;flex-direction:column;min-width:0;gap:2px}
.inst label.inst-rij b{font-weight:600;font-size:14px;line-height:22px}
.inst label.inst-rij small,.inst label.inst-rij .muted{display:block;font-size:12.5px;line-height:1.45;color:var(--muted);font-weight:400}
.inst label.inst-rij+label.inst-rij,.inst label.inst-rij+.inst-rij{margin-top:8px!important}
.inst .ka-qrs .ka-qr{flex-wrap:wrap}
@media(max-width:640px){
 #modal .modal.inst .modal-h{padding:14px 14px 12px}
 .inst-sub{font-size:12.5px}
 .inst .ka-qrs .bar{flex-wrap:wrap}.inst .ka-qrs .bar input{flex:1 1 100%!important}.inst .ka-qrs .bar .btn{flex:1}
 .inst .ka-qr{flex-direction:column;align-items:flex-start}
 .inst .inst-f{flex-wrap:nowrap;gap:8px}.inst .inst-f .btn{flex:1 1 auto}
 .inst .inst-f .ft-exp,.inst .inst-f .btn:not([data-act=closeModal]):not(.primary):not([type=submit]){flex:0 0 auto!important}
 .inst .inst-f .ft-exp{width:44px;min-width:44px;padding:0!important;justify-content:center}
 .inst .inst-f .ft-exp svg{display:block!important;width:18px;height:18px;margin:0!important}
 .inst .inst-f .ft-exp span{display:none}
 .inst .inst-f .grow{flex:0 0 0;display:none}
 .inst-tabs button{padding:10px 10px 9px;font-size:13.5px}
 .inst-meteen{font-size:12px}
 .inst .spi-st-r{flex-wrap:wrap;gap:10px}
}`),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent = `
.inst .inst-sub,.inst .help,.inst .pi-note,.inst span.help,.inst .fld>small.muted,.inst .fld>.muted.small,
.inst label.inst-rij small,.inst label.inst-rij .muted,.inst label.inst-open small,.inst label.sp-nat small,.inst .bj-sw>.muted,
.inst .inst-k>p,.inst p.inst-k,.inst form>p.muted,.inst form>p.full,.inst .pi-sec>p,.inst .ka-qr-b>span.muted,
.inst .modal-b p.muted.small,.inst .modal-b div.muted.small:not(:has(*)),.inst .modal-b>.note.info,.inst form>.note.info,
.inst .hu-sub,.inst .fu-ex,.inst .spi-st>p,.inst .spi-st>small{display:none!important}
.ver-p .panel-b>p.muted{display:none}
#modal .inst [hidden]{display:none!important}`),
    document.head.appendChild(e));
}
{
  const e = inkInstel;
  inkInstel = function () {
    const t = e.apply(this, arguments);
    try {
      ["ikA", "ikP", "ikH", "ikPo", "ikM", "ikW", "ikV"].forEach((a) => {
        const r = $("#modal #" + a),
          o = r && r.closest(".fld");
        o && o.classList.add("ver-weg");
      });
      const n = $("#modal #ikF");
      (n && n.closest("label").classList.add("ver-weg"),
        $$("#modal #fInk>.help").forEach((a) => a.classList.add("ver-weg")),
        $$("#modal #fInk .fc-sec").forEach((a) => a.classList.add("ver-weg")));
    } catch {}
    return t;
  };
}
{
  const e = document.createElement("style");
  ((e.textContent = `#modal .inst .tb-lk{display:none!important}
#modal .inst .tb-sh{display:flex!important;flex-direction:column-reverse;gap:16px;margin-top:0;padding:18px 20px!important;border-top:1px solid var(--line)}`),
    document.head.appendChild(e));
}
function kalAlles() {
  const e = typeof ADM != "function" || ADM(),
    t = typeof kalFinMag == "function" && kalFinMag();
  if (!e) {
    t && kalFinInst();
    return;
  }
  const n = (d) => {
      try {
        d();
      } catch (i) {
        return (console.warn(i), []);
      }
      const c = document.querySelector("#modal .modal-b");
      return c ? [...c.children] : [];
    },
    a = n(() => kaInst()),
    r = t ? n(() => kalFinInst()) : [];
  kalInst();
  const o = document.querySelector("#modal .modal-b");
  if (!o) return;
  const s = (d) => {
    const c = document.createElement("h3");
    return ((c.className = "uni-groep"), (c.dataset.instk = 1), (c.textContent = d), c);
  };
  if ((a.length && o.append(s("Kalenderronde"), ...a), r.length)) {
    o.append(s("Seizoen en Bancontact"), ...r);
    const d = o.querySelector("#kiForm");
    d && d.querySelectorAll("button[type=submit]").forEach((c) => c.remove());
  }
  {
    const d =
        /^(Straten van vorig jaar|Reserveren stopzetten|Knop "Kalenders meegeven|Aanvragen van vorige jaren|Knop "Automatisch verdelen")/,
      c = [...o.querySelectorAll("label")].filter((i) => i.querySelector("input[type=checkbox]") && d.test(i.textContent.trim()));
    if (c.length) {
      const i = document.createElement("div");
      ((i.className = "inst-k uni-extra"), (i.dataset.instk = 1), (i.innerHTML = "<h4>Extra functies</h4>"));
      const p = o.querySelector(":scope>.inst-k");
      ((p || o.firstChild) && (p ? p.after(i) : o.prepend(i)),
        c.forEach((m) => {
          const h = m.closest(".inst-k");
          (i.append(m), m.classList.add("inst-rij"), h && h !== i && !h.querySelector("input,textarea,select,button,a,img") && h.remove());
        }));
      const u = () =>
        o.querySelectorAll(":scope>.inst-k").forEach((m) => {
          m !== i &&
            !m.classList.contains("uni-extra") &&
            [...m.children].every((h) => h.matches("h4,h3") || getComputedStyle(h).display === "none") &&
            m.remove();
        });
      (u(),
        setTimeout(u, 60),
        setTimeout(u, 400),
        o.querySelectorAll(":scope>.inst-k").forEach((m) => {
          const h = m.querySelector(":scope>h4");
          h && /^Algemeen$/.test(h.textContent) && m.querySelector("#kiVan") && (h.textContent = "Seizoen");
        }));
    }
  }
  if (typeof apSyncKaart == "function")
    try {
      apSyncKaart(o);
    } catch (d) {
      console.warn(d);
    }
  const l = document.querySelector("#modal #kiOk");
  if (l && l.onclick && o.querySelector("#kiVan")) {
    const d = l.onclick;
    l.onclick = async function (c) {
      if (typeof ROL_ECHT < "u" && ROL_ECHT === "admin") {
        const i = vwMD($("#kiVan").value),
          p = vwMD($("#kiTot").value);
        if (!i || !p) {
          toast("Geef het kalenderseizoen in als dd/mm.", !0);
          return;
        }
        const u = kalSz();
        if (u.van !== i || u.tot !== p)
          try {
            (await write("config", "algemeen", { kalSeizoen: { van: i, tot: p } }, { merge: !0 }), typeof KF < "u" && (KF.jaar = null));
          } catch (m) {
            toast(m.message, !0);
            return;
          }
      }
      return d.call(this, c);
    };
  }
}
addEventListener(
  "click",
  (e) => {
    const t = e.target.closest && e.target.closest('[data-act="kalInst"],[data-act="kaInst"]');
    !t || t.closest("#modal") || (e.preventDefault(), e.stopImmediatePropagation(), kalAlles());
  },
  !0,
);
{
  const e = document.createElement("style");
  ((e.textContent = `#modal .inst .uni-extra label.inst-rij+label.inst-rij{margin-top:8px!important}
#modal .inst .uni-groep{margin:10px 2px 0;font-size:13px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--muted)}`),
    document.head.appendChild(e));
}
const UNI_NAAM = [
    [/^Toevoegen$/, "Nieuwe afspraak", "agenda"],
    [/^Artikel$/, "Nieuw artikel"],
    [/^Album maken$/, "Nieuw album"],
    [/^Punten toevoegen$/, "Nieuwe punten"],
    [/^Lid toevoegen$/, "Nieuwe kandidaat", "pontoise"],
    [/^Persoon toevoegen$/, "Nieuwe persoon"],
    [/^Gebruiker toevoegen$/, "Nieuwe gebruiker"],
    [/^Shift toevoegen$/, "Nieuwe shift"],
    [/^Manuele transactie$/, "Nieuwe transactie"],
  ],
  UNI_UITLEG = [
    /^Stel eerst /,
    /^Bij elke import loopt/,
    /^De koppeling loopt via/,
    /^Maak af en toe een back-up/,
    /^Geen foto: de tekst/,
    /^De knop Bestel je tickets/,
    /^Elk bestuurslid uit de ledenlijst/,
    /^Meerdere adressen scheid/,
    /^Enkel wie meldingen aanzette/,
    /^Vul hier enkel extra/,
    /^Automatisch een mail met datum/,
  ],
  UNI_LEEG = { "Alles is verwerkt.": "Niets te verwerken." },
  uniTekst = (e, t) => {
    const n = [...e.childNodes].reverse().find((a) => a.nodeType === 3 && a.textContent.trim());
    n ? n.textContent.trim() !== t && (n.textContent = t) : e.textContent.trim() !== t && e.append(t);
  };
function uniKop() {
  const e = document.querySelector(".page-header .actions,.page-header .top-a,.page-header>div:last-child"),
    t = document.querySelector(".page-header");
  if (!t) return;
  const n = [...t.querySelectorAll("button,a.btn")].filter((l) => !l.closest(".seg,.tabs,nav"));
  if (!n.length) return;
  const a = route();
  for (const l of n) {
    const d = (l.textContent || "").trim(),
      c = UNI_NAAM.find(([i, , p]) => i.test(d) && (!p || p === a));
    c && uniTekst(l, c[1]);
  }
  const r = n[0].parentElement;
  if (!n.every((l) => l.parentElement === r)) return;
  const o = (l) =>
      l.matches(".ds-gear") || (l.matches(".iconbtn") && /instellingen|instellen/i.test(l.getAttribute("aria-label") || l.title || ""))
        ? 3
        : l.matches(".primary,.btn--primary")
          ? 2
          : (l.tagName === "A" && l.getAttribute("href")) || l.querySelector(".fu-dot,.st-dot,.dot")
            ? 0
            : 1,
    s = n
      .map((l, d) => [o(l), d, l])
      .sort((l, d) => l[0] - d[0] || l[1] - d[1])
      .map((l) => l[2]);
  s.some((l, d) => l !== n[d]) && s.forEach((l) => r.appendChild(l));
}
function uniVeld(e) {
  if (e.dataset.uniPh) return;
  e.dataset.uniPh = 1;
  const t = e.getAttribute("placeholder"),
    n = e.type === "search" || e.closest(".search") || /^Zoek/i.test(t || "");
  if (e.closest(".lk-w")) {
    t !== "Lid toevoegen" && e.setAttribute("placeholder", "Lid toevoegen");
    return;
  }
  if (n) {
    t !== "Zoeken" && e.setAttribute("placeholder", "Zoeken");
    return;
  }
  if (t == null || /^BE00|^dd\/mm|^0,00$|^uu:mm/i.test(t)) return;
  ((e.id && document.querySelector(`label[for="${CSS.escape(e.id)}"]`)) ||
    e.closest("label") ||
    (e.closest(".fld") && e.closest(".fld").querySelector("label,.lbl"))) &&
    e.removeAttribute("placeholder");
}
function uniVerplicht(e) {
  if (!e.required || e.dataset.uniReq) return;
  e.dataset.uniReq = 1;
  const t = e.id && document.querySelector(`label[for="${CSS.escape(e.id)}"]`);
  t && !/\*\s*$/.test(t.textContent) && t.append(" *");
}
function uniBody(e) {
  const t = route();
  if (
    (uniKop(),
    e.querySelectorAll("input,textarea").forEach((n) => {
      n.type === "hidden" || n.type === "checkbox" || n.type === "radio" || (uniVeld(n), uniVerplicht(n));
    }),
    e.querySelectorAll("th").forEach((n) => {
      if (n.dataset.uniTh) return;
      n.dataset.uniTh = 1;
      const a = document.createTreeWalker(n, NodeFilter.SHOW_TEXT);
      let r;
      for (; (r = a.nextNode()); ) {
        const o = r.textContent;
        let s = o.replace(/\s*↕\s*$/, "").replace(/\s*([▲▼])\s*$/, " $1");
        s !== o && (r.textContent = s);
      }
    }),
    e.querySelectorAll("td").forEach((n) => {
      if (n.dataset.uniTd) return;
      if (((n.dataset.uniTd = 1), !n.childElementCount && n.textContent.trim() === "—")) {
        n.textContent = "–";
        return;
      }
      const a = document.createTreeWalker(n, NodeFilter.SHOW_TEXT);
      let r;
      for (; (r = a.nextNode()); ) /€\s?-\s?\d/.test(r.textContent) && (r.textContent = r.textContent.replace(/€\s?-\s?(?=\d)/, "−€ "));
    }),
    e.querySelectorAll("p,span,div,small,.note").forEach((n) => {
      if (n.dataset.uniU) return;
      const a = (n.textContent || "").trim();
      a && n.childElementCount < 4 && UNI_UITLEG.some((r) => r.test(a)) && ((n.dataset.uniU = 1), n.classList.add("uni-weg"));
    }),
    e.querySelectorAll(".empty").forEach((n) => {
      if (n.dataset.uniL || ((n.dataset.uniL = 1), n.querySelector("table,img,.laad"))) return;
      let a = (n.innerText || n.textContent || "").trim().split(/\n+/)[0].trim().replace(/\s+/g, " ");
      if (!a) return;
      a = UNI_LEEG[a] || a;
      const r = a.match(/^.*?[.!?](?=\s|$)/),
        o = UNI_LEEG[r ? r[0] : a] || (r ? r[0] : a);
      (n.textContent.trim() !== o || n.childElementCount) && (n.textContent = o);
    }),
    e.querySelectorAll(".tile").forEach((n) => {
      if (n.dataset.uniT) return;
      ((n.dataset.uniT = 1),
        n.matches("a,button,[role=button]") ||
          n.closest("a,button") ||
          n.querySelector("a,button") ||
          getComputedStyle(n).cursor === "pointer" ||
          [...n.attributes].some((r) => r.name.startsWith("data-") && !r.name.startsWith("data-uni")) ||
          n.querySelectorAll(".lbl").forEach((r) => {
            const o = document.createTreeWalker(r, NodeFilter.SHOW_TEXT);
            let s;
            for (; (s = o.nextNode()); ) /›/.test(s.textContent) && (s.textContent = s.textContent.replace(/\s*›\s*/g, ""));
          }),
        n.querySelectorAll(".hint,small.muted,.sub,div.muted,span.muted").forEach((r) => {
          /t\.o\.v\.|▲|▼|op dezelfde dag|vorig jaar/.test(r.textContent) || r.classList.add("uni-weg");
        }));
    }),
    uniFilterKnop(e),
    uniKlap(e),
    /^(herinneringen|meldingen|instellingen)$/.test(t))
  ) {
    e.classList.add("inst", "uni-inst");
    try {
      instRijen(e);
    } catch {}
    e.querySelectorAll("button,input[type=submit]").forEach((n) => {
      /^Bewaren$/.test((n.textContent || n.value || "").trim()) && n.classList.add("primary");
    });
  } else e.classList.remove("inst", "uni-inst");
}
{
  let e = 0;
  const t = () => {
      e = 0;
      try {
        const a = document.getElementById("body");
        a && uniBody(a);
        const r = document.querySelector("#modal .modal-b");
        r &&
          r.querySelectorAll("input,textarea").forEach((o) => {
            o.type === "hidden" || o.type === "checkbox" || o.type === "radio" || (uniVeld(o), uniVerplicht(o));
          });
      } catch (a) {
        console.warn("uniform", a);
      }
    },
    n = () => {
      (new MutationObserver(() => {
        e || (e = requestAnimationFrame(t));
      }).observe(document.body, { childList: !0, subtree: !0 }),
        t());
    };
  document.body ? n() : document.addEventListener("DOMContentLoaded", n);
}
{
  const e = document.createElement("style");
  ((e.textContent = `
.uni-weg{display:none!important}
/* zoekbalken: zelfde hoogte en vorm */
#body .search{height:40px!important;min-height:40px!important;box-sizing:border-box}
#body .search input{height:100%!important;min-height:0!important}
#body .filter-toolbar>.search,#body .fc-bar>.search,#body .filter-toolbar>.zx-w,#body .panel-b>.search{flex:1 1 260px!important;max-width:none!important}
#body .fc-bar>.grow{display:none}
#body input[placeholder="Zoeken"]{height:40px!important;box-sizing:border-box}
@media(max-width:760px){#body input[placeholder="Zoeken"]{height:44px!important}}
@media(max-width:760px){#body .search{height:44px!important;min-height:44px!important}}
#body .search input{font-size:14px}
/* filterknoppen: één stijl */
#body .seg button.on,#body .seg a.on,#body .seg button[aria-pressed="true"],#body .segmented-filter button.on,#body .hc-seg button.on{background:var(--text-primary,#18181b)!important;color:var(--bg-page,#fff)!important;border-color:transparent!important}
#body .seg{background:var(--bg-subtle,#f3f3f2)!important;border:1px solid var(--border-subtle,var(--line))!important;border-radius:var(--radius-md,10px)!important;padding:3px!important;gap:2px!important}
#body .seg button,#body .seg a{border:0!important;font-size:14px!important;font-weight:500}
#body .bar select,#body .bar .sel,#body .filters select{min-height:var(--ctl-h,38px);height:var(--ctl-h,38px)}
/* tabellen: zelfde koppen */
#body table th{font-size:12px!important;font-weight:600!important;color:var(--text-secondary,var(--muted))!important;text-transform:none!important;letter-spacing:0!important}
#body .ka-t thead th,#body .tbl thead th{background:var(--bg-subtle,#f3f3f2)}
#body .ka-t td,#body .tbl td{font-size:13.5px}
/* uitleg op de pagina's */
#body .help,#body .pi-note{display:none!important}
#body.uni-inst label.sp-nat small,#body.uni-inst label.inst-rij small{display:none!important}
#body.uni-inst .muted.small:not(.err){display:none}
#body.uni-inst input[type=checkbox]:not(.no-sw){width:38px!important;height:22px!important;min-width:38px!important;flex:none!important;border-radius:11px!important}
`),
    document.head.appendChild(e));
}
const UNI_FOPEN = {};
function uniFilterKnop(e) {
  const t = matchMedia("(max-width:760px)").matches;
  e.querySelectorAll(".filter-toolbar").forEach((n) => {
    const a = [...n.children].filter((l) => l.matches("select,.select-filter") || (l.matches("label") && l.querySelector("select")));
    if (a.length < 2) return;
    n.classList.add("uni-fbar");
    const r = (l) => (l.matches("select") ? l : l.querySelector("select")),
      o = a.some((l) => {
        const d = r(l);
        return (
          d && d.selectedIndex > 0 && !/^sort/i.test(d.id || d.name || "") && !/^Sorteren/i.test(d.options[d.selectedIndex]?.text || "")
        );
      });
    let s = n.querySelector(":scope>.uni-fk");
    if (!s) {
      ((s = document.createElement("button")),
        (s.type = "button"),
        (s.className = "btn uni-fk"),
        (s.innerHTML =
          '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5h18l-7 8v6l-4-2v-4z"/></svg><span>Filter</span>'),
        (s.onclick = () => {
          const d = !n.classList.contains("uni-open");
          (n.classList.toggle("uni-open", d), (UNI_FOPEN[route()] = d), s.setAttribute("aria-expanded", d));
        }));
      const l = n.querySelector(":scope>.zx-w,:scope>.search,:scope>.search-field");
      l ? l.after(s) : n.prepend(s);
    }
    (s.classList.toggle("on", o), (s.hidden = !t), UNI_FOPEN[route()] && n.classList.add("uni-open"));
  });
}
const UNI_KLAP = {};
function uniKlap(e) {
  if (!/^(kalenders|historiek)$/.test(route())) return;
  const t = [...e.querySelectorAll('input[placeholder="Zoeken"]')].filter((a) => a.offsetParent);
  if (t.length < 2) return;
  [
    ...new Set(
      t
        .slice(1)
        .map((a) => {
          let r = a.closest(".panel");
          for (; r && r.parentElement && r.parentElement.closest(".panel"); ) r = r.parentElement.closest(".panel");
          return r;
        })
        .filter(Boolean),
    ),
  ].forEach((a, r) => {
    const o = a.querySelector(":scope>.panel-h");
    if (!o) return;
    const s = route() + "|" + r;
    if (!a.classList.contains("uni-klap")) {
      (a.classList.add("uni-klap"),
        o.setAttribute("role", "button"),
        (o.tabIndex = 0),
        o.insertAdjacentHTML("beforeend", '<span class="uni-pijl" aria-hidden="true">▾</span>'));
      const l = () => {
        ((UNI_KLAP[s] = !UNI_KLAP[s]), a.classList.toggle("uni-dicht", !UNI_KLAP[s]));
      };
      (o.addEventListener("click", (d) => {
        d.target.closest("button,a,input,select,label") || l();
      }),
        o.addEventListener("keydown", (d) => {
          (d.key === "Enter" || d.key === " ") && (d.preventDefault(), l());
        }));
    }
    a.classList.toggle("uni-dicht", !UNI_KLAP[s]);
  });
}
{
  const e = document.createElement("style");
  ((e.textContent = `
#body .uni-zoekrij{display:flex!important;gap:10px;flex-wrap:wrap;align-items:center;padding:12px 14px!important;border-bottom:1px solid var(--border-subtle,var(--line))}
#body .uni-zoekrij>.search{flex:1 1 260px!important;min-width:0}
#body .uni-zoekrij>.seg{flex:0 0 auto}
.uni-fk{display:inline-flex;align-items:center;gap:6px;flex:none;height:44px}
.uni-fk.on{border-color:var(--text-primary,#18181b);font-weight:600}
.uni-fk[hidden]{display:none!important}
@media(max-width:760px){.uni-fbar{display:flex!important;flex-wrap:wrap;gap:8px}
 .uni-fbar>.zx-w,.uni-fbar>.search,.uni-fbar>.search-field{flex:1 1 0!important;min-width:0!important;width:auto!important}
 .uni-fbar:not(.uni-open)>select,.uni-fbar:not(.uni-open)>.select-filter,.uni-fbar:not(.uni-open)>label:has(select){display:none!important}
 .uni-fbar>.seg,.uni-fbar>.segmented-filter{flex:1 1 100%}
 .uni-fbar{flex-direction:row!important;align-items:center!important}
 #body .uni-fbar>.uni-fk{flex:0 0 auto!important;width:auto!important;max-width:none!important}
 #body .uni-fbar>.zx-w,#body .uni-fbar>.search,#body .uni-fbar>.search-field{flex:1 1 calc(100% - 120px)!important;max-width:calc(100% - 112px)!important;min-width:0!important;width:auto!important}
 .uni-fbar.uni-open>select,.uni-fbar.uni-open>.select-filter,.uni-fbar.uni-open>label:has(select){flex:1 1 100%!important;width:100%!important;max-width:none!important}}
.uni-klap>.panel-h{cursor:pointer;user-select:none}
.uni-pijl{margin-left:auto;flex:none;color:var(--muted);transition:transform .15s;font-size:14px;padding-left:8px}.uni-klap>.panel-h{min-width:0;overflow:hidden}
.uni-klap.uni-dicht .uni-pijl{transform:rotate(-90deg)}
.uni-klap.uni-dicht>:not(.panel-h){display:none!important}
.uni-klap.uni-dicht>.panel-h{border-bottom:0}
`),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent = '[data-sh="instellingen"]{display:none!important}'), document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent = `@media(max-width:760px){
#body .uni-fbar{display:grid!important;grid-template-columns:minmax(0,1fr) auto;gap:8px!important}
#body .uni-fbar>*{grid-column:1/-1;min-width:0!important;max-width:none!important;width:auto!important;margin:0!important}
#body .uni-fbar>.zx-w,#body .uni-fbar>.search,#body .uni-fbar>.search-field{grid-column:1/2!important;max-width:none!important}
#body .uni-fbar>.uni-fk{grid-column:2/3!important}
#body .uni-fbar>.uni-fk[hidden]{display:none!important}}`),
    document.head.appendChild(e));
}
const AP = { st: new Map(), laag: null, aan: !1, laad: 0, detail: new Map() },
  apMag = () => {
    try {
      return typeof recht != "function" || recht("kalenders") !== "geen";
    } catch {
      return !1;
    }
  },
  apSchrijf = () => {
    try {
      return typeof recht != "function" || recht("kalenders") === "bewerken";
    } catch {
      return !1;
    }
  },
  apAdmin = () => {
    try {
      return typeof ROL > "u" || ROL === "admin";
    } catch {
      return !1;
    }
  },
  apE = (e) => String(e ?? "").replace(/[&<>"]/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[t]),
  apDT = (e) =>
    e
      ? new Date(e).toLocaleString("nl-BE", { day: "numeric", month: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" })
      : "–",
  apD = (e) => (e ? new Date(e).toLocaleDateString("nl-BE", { day: "numeric", month: "short", year: "numeric" }) : "–"),
  AP_KL = { groen: "#15803d", grijs: "#9ca3af", oranje: "#ea8a0c", rood: "#dc2626", blauw: "#2563eb" },
  AP_SOORT = {
    dubbel_adres: "Mogelijk dubbel adres",
    zonder_straat: "Officiële straat niet op de kaart",
    zonder_stuk: "Segmenttoewijzing vereist",
    ver_van_straat: "Ver van de eigen straat",
    grens: "Op de grens van het gebied",
    onbeslist: "Ligging niet te bepalen",
    osm_extra: "Mogelijk ontbrekend adres (enkel in OSM)",
    osm_verschil: "Verschil met OpenStreetMap",
    eenheid_zonder_adres: "Gebouweenheid zonder actief adres",
    eenheid_niet_actief: "Adres op niet-gerealiseerde gebouweenheid",
    correctie_conflict: "Correctie past niet meer bij het register",
  },
  AP_PRIO = { noodzakelijk: "Controle noodzakelijk", aanbevolen: "Controle aanbevolen", info: "Informatief" },
  AP_CORR = {
    bevestigd: "Officieel adres bevestigd",
    ontbrekend: "Vermoedelijk ontbrekend adres",
    bestaat_niet: "Adres bestaat niet meer",
    geen_bedelingspunt: "Geen afzonderlijk bedelingspunt",
    meerdere_punten: "Meerdere bedelingspunten",
    segment: "Foutieve segmenttoewijzing",
    ligging: "Foutieve geografische ligging",
    opmerking: "Andere opmerking",
  },
  AP_CST = { nieuw: "Nieuw", te_controleren: "Te controleren", bevestigd: "Bevestigd", afgewezen: "Afgewezen" },
  AP_OSM = { A: "Gelijk in OSM", B: "Niet in OSM", D: "Verschil met OSM", E: "Dubbel in OSM", F: "Onvoldoende info" };
function apKleur(e) {
  return e.status !== "InGebruik"
    ? AP_KL.grijs
    : e.correcties && e.correcties.includes("bevestigd")
      ? AP_KL.blauw
      : e.afwijking === "noodzakelijk"
        ? AP_KL.rood
        : e.afwijking === "aanbevolen"
          ? AP_KL.oranje
          : e.beoordeeld
            ? AP_KL.blauw
            : e.binnen
              ? AP_KL.groen
              : AP_KL.grijs;
}
const apStuk = (e) => {
  if (!e) return "–";
  try {
    const t = KR_DEEL.get(e);
    return t ? (KR.byId.get(t.sid)?.n || t.sid) + " · stuk " + (t.nr ?? Number(String(e).split("~")[1]) + 1) : e;
  } catch {
    return e;
  }
};
function apMarker(e) {
  const t = L.circleMarker([e.lat, e.lng], {
    radius: e.binnen ? 4.5 : 3.5,
    weight: 1,
    color: "#fff",
    fillColor: apKleur(e),
    fillOpacity: 0.95,
    renderer: KR.renderer,
    interactive: !0,
  });
  return (
    t.bindPopup('<div class="ap-pop"><small>Laden…</small></div>', { maxWidth: 320, minWidth: 240 }),
    t.on("popupopen", (n) => apPopupVul(n.popup, e)),
    t
  );
}
function apExtraMarker(e) {
  const t = e.soort === "correctie",
    n = t ? AP_KL.blauw : e.beoordeling === "afgewezen" ? AP_KL.grijs : AP_KL.oranje,
    a = L.circleMarker([e.lat, e.lng], {
      radius: 5,
      weight: 2,
      color: n,
      fillColor: "#fff",
      fillOpacity: 1,
      renderer: KR.renderer,
      interactive: !0,
      dashArray: t ? null : "2 2",
    });
  return (a.bindPopup(() => apExtraPopup(e), { maxWidth: 320, minWidth: 240 }), a.on("popupopen", (r) => apKnoppenPopup(r.popup)), a);
}
function apKnoppenPopup(e) {
  const t = e.getElement && e.getElement();
  t &&
    (t.querySelectorAll("[data-apcheck]").forEach((n) => (n.onclick = () => apControle(n.dataset.apcheck))),
    t.querySelectorAll("[data-apbeo]").forEach((n) => (n.onclick = () => apBeoordeel(n.dataset.apbeo, n.dataset.v, null))),
    t.querySelectorAll("[data-aposm]").forEach((n) => (n.onclick = () => apOsmBevestig(n.dataset.aposm))),
    t.querySelectorAll("[data-apcorr]").forEach((n) => (n.onclick = () => apCorrLos(n.dataset.apcorr))));
}
function apExtraPopup(e) {
  const t = (n, a) => `<span class="ap-k">${n}</span><span>${apE(a)}</span>`;
  return e.soort === "correctie"
    ? `<div class="ap-pop"><b class="ap-t">${apE(AP_CORR[e.soort2 || "ontbrekend"] || "VBHA-correctie")}</b>${t("Status", AP_CST[e.status] || e.status)}${t("Stuk", apStuk(e.segment))}${e.punten ? t("Bedelingspunten", e.punten) : ""}${e.reden ? t("Reden", e.reden) : ""}${apSchrijf() ? `<button type="button" class="btn sm" data-apcorr="${apE(e.id)}">Aanpassen</button>` : ""}</div>`
    : `<div class="ap-pop"><b class="ap-t">Mogelijk ontbrekend adres</b><small class="ap-sub">Enkel in OpenStreetMap — telt niet mee</small>${t("Straat", e.straat || "–")}${t("Huisnummer", e.huisnummer || "–")}${t("Busnummer", e.bus || "–")}${t("OSM", e.osm_id)}${e.beoordeling ? t("Beoordeling", e.beoordeling) : ""}
    ${apSchrijf() ? `<div class="ap-acts"><button type="button" class="btn sm" data-aposm="${apE(e.osm_id)}" data-v="ok">Bevestigen als ontbrekend</button><button type="button" class="btn sm" data-apbeo="${apE(e.sleutel || "")}" data-v="afgewezen">Afwijzen</button></div>` : ""}<small class="ap-sub">© OpenStreetMap-bijdragers</small></div>`;
}
async function apPopupVul(e, t) {
  let n;
  try {
    ((n = AP.detail.get(t.adres_id) || (await api("/api/mail?f=adressen&adres=" + t.adres_id))), AP.detail.set(t.adres_id, n));
  } catch (p) {
    e.setContent(`<div class="ap-pop">${apE(p.message)}</div>`);
    return;
  }
  const a = n.adres || t,
    r = (p, u) => `<span class="ap-k">${p}</span><span>${apE(u)}</span>`,
    o = { InGebruik: "In gebruik", Gehistoreerd: "Gehistoreerd", Voorgesteld: "Voorgesteld", Afgekeurd: "Afgekeurd" }[a.status] || a.status,
    s =
      { binnen: "Binnen", buiten: "Buiten", grens: "Op de grens (" + (a.binnen ? "binnen" : "buiten") + ")", onbeslist: "Onbeslist" }[
        a.ligging
      ] || (a.binnen ? "Binnen" : "Buiten"),
    l = n.gebouweenheden || [],
    d = n.correcties || [],
    c = n.afwijkingen || [],
    i = [...d.map((p) => p.gewijzigd_op), ...c.map((p) => p.beoordeeld_op)].filter(Boolean).sort().pop();
  (e.setContent(`<div class="ap-pop"><b class="ap-t">${apE((a.straatnaam + " " + a.huisnummer + (a.busnummer ? " bus " + a.busnummer : "")).trim())}</b>
    ${r("Straat", a.straatnaam)}${r("Huisnummer", a.huisnummer)}${r("Busnummer", a.busnummer || "–")}${r("Adres-ID", a.adres_id)}${r("Straatnaam-ID", a.straatnaam_id)}${r("Status", o)}
    ${r("Gebouw-ID", [...new Set(l.map((p) => p.gebouw_id).filter(Boolean))].join(", ") || "–")}${r("Gebouweenheid-ID", l.map((p) => p.gebouweenheid_id + (p.status && p.status !== "Gerealiseerd" && p.status !== "gerealiseerd" ? " (" + p.status + ")" : "")).join(", ") || "–")}
    ${r("OSM", AP_OSM[a.osm_klasse] || "–")}${r("Binnen/buiten", s)}${r("Straatsegment", apStuk(a.segment))}${a.afstand != null ? r("Afstand tot stuk", Math.round(a.afstand) + " m") : ""}
    ${c.length ? r("Afwijkingen", c.map((p) => (AP_SOORT[p.soort] || p.soort) + (p.beoordeling ? " (" + p.beoordeling + ")" : "")).join(" · ")) : ""}
    ${d.length ? r("VBHA-correcties", d.map((p) => (AP_CORR[p.soort] || p.soort) + " (" + (AP_CST[p.status] || p.status) + ")").join(" · ")) : ""}
    ${r("Laatste verificatie", i ? apD(i) : "–")}
    ${apSchrijf() ? `<button type="button" class="btn sm primary ap-ctlb" data-apcheck="${t.adres_id}">Controleer adres</button>` : ""}</div>`),
    apKnoppenPopup(e));
}
function apControle(e) {
  const t = AP.detail.get(+e);
  if (!t || !t.adres) return;
  const n = t.adres,
    a = t.afwijkingen || [],
    r = t.correcties || [],
    o = (() => {
      try {
        const d = n.kr_straat;
        return d ? (KR_DELEN.get(d) || []).map((c) => c.id) : [];
      } catch {
        return [];
      }
    })(),
    s = (d, c) =>
      Object.entries(d)
        .map(([i, p]) => `<option value="${i}"${i === c ? " selected" : ""}>${apE(p)}</option>`)
        .join("");
  modal(
    "Controleer adres",
    `<p class="ap-mt"><b>${apE((n.straatnaam + " " + n.huisnummer + (n.busnummer ? " bus " + n.busnummer : "")).trim())}</b><br><small class="muted">Adres-ID ${n.adres_id}</small></p>
    ${
      a.length
        ? `<h4 class="ap-h">Afwijkingen</h4>${a
            .map(
              (
                d,
              ) => `<div class="ap-afr"><div><b>${apE(AP_SOORT[d.soort] || d.soort)}</b><small class="muted">${apE(AP_PRIO[d.prioriteit] || d.prioriteit)}${d.beoordeling ? " · " + apE(d.beoordeling) : ""}</small></div>
      <div class="ap-acts"><button type="button" class="btn sm${d.beoordeling === "bevestigd" ? " primary" : ""}" data-apbeo="${apE(d.sleutel)}" data-v="bevestigd">Bevestigen</button><button type="button" class="btn sm${d.beoordeling === "afgewezen" ? " primary" : ""}" data-apbeo="${apE(d.sleutel)}" data-v="afgewezen">Afwijzen</button></div></div>`,
            )
            .join("")}`
        : ""
    }
    ${
      r.length
        ? `<h4 class="ap-h">VBHA-correcties</h4>${r
            .map(
              (
                d,
              ) => `<div class="ap-afr"><div><b>${apE(AP_CORR[d.soort] || d.soort)}</b><small class="muted">${apE(AP_CST[d.status] || d.status)} · ${apD(d.datum)}${d.reden ? " · " + apE(d.reden) : ""}${d.controle ? " · <b>" + apE(d.controle) + "</b>" : ""}</small></div>
      <select class="sel" data-apcst="${apE(d.id)}" aria-label="Status">${s(AP_CST, d.status)}</select></div>`,
            )
            .join("")}`
        : ""
    }
    <h4 class="ap-h">Correctie toevoegen</h4>
    <div class="ap-form"><label>Soort<select class="sel" id="apCs">${s(Object.fromEntries(Object.entries(AP_CORR).filter(([d]) => d !== "ontbrekend")), "bevestigd")}</select></label>
      <label id="apCpW" hidden>Aantal bedelingspunten<input class="inp" type="number" id="apCp" min="2" max="50" value="2"></label>
      <label id="apCgW" hidden>Juiste stuk<select class="sel" id="apCg">${o.map((d) => `<option value="${apE(d)}">${apE(apStuk(d))}</option>`).join("")}</select></label>
      <label>Status<select class="sel" id="apCst">${s(AP_CST, "bevestigd")}</select></label>
      <label>Reden<input class="inp" id="apCr" maxlength="500"></label>
      <label>Bron van verificatie<input class="inp" id="apCb" maxlength="200" placeholder=""></label></div>`,
    '<button class="btn" onclick="closeModal()">Sluiten</button><button class="btn primary" id="apCok">Bewaren</button>',
  );
  const l = () => {
    const d = $("#apCs").value;
    (($("#apCpW").hidden = d !== "meerdere_punten"), ($("#apCgW").hidden = d !== "segment"));
  };
  (($("#apCs").onchange = l),
    l(),
    document
      .querySelectorAll("[data-apcst]")
      .forEach(
        (d) =>
          (d.onchange = () =>
            apCorrBewaar(
              {
                id: d.dataset.apcst,
                soort: r.find((c) => c.id === d.dataset.apcst).soort,
                status: d.value,
                reden: r.find((c) => c.id === d.dataset.apcst).reden,
                punten: r.find((c) => c.id === d.dataset.apcst).punten,
                segment: r.find((c) => c.id === d.dataset.apcst).segment,
              },
              n.adres_id,
              !1,
            )),
      ),
    ($("#apCok").onclick = () =>
      apCorrBewaar(
        {
          adresId: n.adres_id,
          soort: $("#apCs").value,
          status: $("#apCst").value,
          reden: $("#apCr").value,
          bron: $("#apCb").value,
          punten: $("#apCs").value === "meerdere_punten" ? +$("#apCp").value : null,
          segment: $("#apCs").value === "segment" ? $("#apCg").value : null,
        },
        n.adres_id,
        !0,
      )));
}
async function apCorrBewaar(e, t, n) {
  try {
    (await api("/api/mail?f=adressen", { method: "POST", body: JSON.stringify({ actie: "correctie", ...e }) }),
      AP.detail.clear(),
      AP.st.clear(),
      toast("Correctie bewaard."),
      n && closeModal(),
      apLaagLaden());
  } catch (a) {
    toast(a.message, !0);
  }
}
function apCorrLos(e) {
  const t = (AP.extra || []).find((n) => n.soort === "correctie" && n.id === e);
  t &&
    (modal(
      "VBHA-correctie",
      `<p class="ap-mt"><b>${apE(AP_CORR[t.soort2] || "Correctie")}</b><br><small class="muted">${apE(apStuk(t.segment))}${t.reden ? " · " + apE(t.reden) : ""}</small></p>
    <div class="ap-form"><label>Status<select class="sel" id="apLs">${Object.entries(AP_CST)
      .map(([n, a]) => `<option value="${n}"${n === t.status ? " selected" : ""}>${a}</option>`)
      .join("")}</select></label></div>`,
      '<button class="btn" onclick="closeModal()">Annuleren</button><button class="btn primary" id="apLok">Bewaren</button>',
    ),
    ($("#apLok").onclick = () =>
      apCorrBewaar(
        {
          id: t.id,
          soort: t.soort2,
          status: $("#apLs").value,
          reden: t.reden,
          segment: t.segment,
          punten: t.punten,
          lat: t.lat,
          lng: t.lng,
        },
        0,
        !0,
      )));
}
async function apBeoordeel(e, t, n) {
  if (e)
    try {
      if (
        (await api("/api/mail?f=adressen", { method: "POST", body: JSON.stringify({ actie: "beoordeel", sleutel: e, beoordeling: t }) }),
        AP.detail.clear(),
        AP.st.clear(),
        toast(t === "afgewezen" ? "Afgewezen." : "Bevestigd."),
        apLaagLaden(),
        n && $("#modal").innerHTML)
      ) {
        const a = await api("/api/mail?f=adressen&adres=" + n);
        (AP.detail.set(+n, a), apControle(n));
      } else
        try {
          KR.map.closePopup();
        } catch {}
    } catch (a) {
      toast(a.message, !0);
    }
}
function apOsmBevestig(e) {
  const t = (AP.extra || []).find((a) => a.osm_id === e);
  if (!t) return;
  const n = [];
  try {
    for (const [a, r] of KR_DELEN)
      for (const o of r) {
        let s = 1e9;
        for (const l of o.g)
          for (const d of l) {
            const c = Math.hypot((d[0] - t.lat) * 111320, (d[1] - t.lng) * 70100);
            c < s && (s = c);
          }
        n.push({ id: o.id, d: s });
      }
  } catch {}
  (n.sort((a, r) => a.d - r.d),
    modal(
      "Mogelijk ontbrekend adres",
      `<p class="ap-mt"><b>${apE([t.straat, t.huisnummer, t.bus ? "bus " + t.bus : ""].filter(Boolean).join(" "))}</b><br><small class="muted">Enkel in OpenStreetMap (${apE(t.osm_id)}) · © OpenStreetMap-bijdragers</small></p>
    <div class="ap-form"><label>Stuk<select class="sel" id="apOg">${n
      .slice(0, 6)
      .map((a) => `<option value="${apE(a.id)}">${apE(apStuk(a.id))} · ${Math.round(a.d)} m</option>`)
      .join("")}</select></label>
    <label>Status<select class="sel" id="apOst"><option value="te_controleren">Te controleren</option><option value="bevestigd">Bevestigd (telt als bedelingspunt)</option></select></label>
    <label>Reden<input class="inp" id="apOr" maxlength="500"></label></div>`,
      '<button class="btn" onclick="closeModal()">Annuleren</button><button class="btn primary" id="apOok">Bewaren</button>',
    ),
    ($("#apOok").onclick = async () => {
      try {
        (await api("/api/mail?f=adressen", {
          method: "POST",
          body: JSON.stringify({
            actie: "correctie",
            soort: "ontbrekend",
            status: $("#apOst").value,
            segment: $("#apOg").value,
            reden: $("#apOr").value,
            bron: "OpenStreetMap " + t.osm_id,
            lat: t.lat,
            lng: t.lng,
            nieuw: { straat: t.straat, huisnummer: t.huisnummer, bus: t.bus },
          }),
        }),
          t.sleutel &&
            (await api("/api/mail?f=adressen", {
              method: "POST",
              body: JSON.stringify({ actie: "beoordeel", sleutel: t.sleutel, beoordeling: "bevestigd" }),
            })),
          toast("Bewaard."),
          closeModal(),
          apLaagLaden());
      } catch (a) {
        toast(a.message, !0);
      }
    }));
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-apcheck]");
  if (t) {
    apControle(t.dataset.apcheck);
    return;
  }
  const n = e.target.closest("[data-apbeo]");
  if (n) {
    const o = e.target.closest(".modal") ? ($("#modal .ap-mt small") || {}).textContent : "";
    apBeoordeel(n.dataset.apbeo, n.dataset.v, (o || "").replace(/\D/g, "") || null);
    return;
  }
  const a = e.target.closest("[data-aposm]");
  if (a) {
    apOsmBevestig(a.dataset.aposm);
    return;
  }
  const r = e.target.closest("[data-apcorr]");
  if (r) {
    apCorrLos(r.dataset.apcorr);
    return;
  }
});
async function apLaagLaden() {
  const e = KR.map;
  if (!e || !AP.aan) return;
  if ((AP.laag || (AP.laag = L.layerGroup().addTo(e)), e.getZoom() < 16)) {
    (AP.laag.clearLayers(), apCtlTekst("Zoom verder in"));
    return;
  }
  const t = e.getBounds(),
    n = [t.getSouth(), t.getWest(), t.getNorth(), t.getEast()].map((r) => r.toFixed(5)).join(","),
    a = ++AP.laad;
  apCtlTekst("Laden…");
  try {
    const r = await api("/api/mail?f=adressen&bbox=" + n);
    if (a !== AP.laad || !AP.aan) return;
    (AP.laag.clearLayers(), (AP.extra = r.extra || []));
    for (const o of r.adressen || []) o.lat != null && apMarker(o).addTo(AP.laag);
    for (const o of AP.extra) o.lat != null && apExtraMarker(o).addTo(AP.laag);
    apCtlTekst((r.adressen || []).length + " adressen");
  } catch (r) {
    (apCtlTekst(""), toast(r.message, !0));
  }
}
function apCtlTekst(e) {
  const t = AP.knop;
  (t && (t.title = t.getAttribute("aria-label") + (e ? " · " + e : "")),
    e === "Zoom verder in" && AP.zoomMelding !== !0 && ((AP.zoomMelding = !0), toast("Zoom verder in om de adrespunten te zien.")));
}
const AP_IC =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="7" r="2"/><circle cx="17" cy="6" r="2"/><circle cx="11" cy="13" r="2"/><circle cx="7" cy="19" r="2"/><circle cx="18" cy="17" r="2"/></svg>';
function apKnop(e) {
  if (!apMag()) return;
  const t = (e || document).querySelector(".kr-zoom");
  if (!t || t.querySelector(".ap-b")) return;
  const n = document.createElement("button");
  ((n.type = "button"),
    (n.className = "ap-b" + (AP.aan ? " on" : "")),
    (n.innerHTML = AP_IC),
    n.setAttribute("aria-label", "Adrescontrole"),
    (n.title = "Adrescontrole"),
    n.setAttribute("aria-pressed", String(AP.aan)),
    (n.onclick = () => apZet(!AP.aan)));
  const a = t.querySelector(".kk-b");
  (a ? t.insertBefore(n, a) : t.appendChild(n), (AP.knop = n));
}
function apZet(e) {
  AP.aan = e;
  const t = AP.knop;
  (t && (t.classList.toggle("on", e), t.setAttribute("aria-pressed", String(e))),
    (AP.zoomMelding = !1),
    e ? apLaagLaden() : (AP.laad++, AP.laag && AP.laag.clearLayers(), apCtlTekst("")));
  try {
    apDetail(!0);
  } catch {}
}
function apCtl() {
  const e = KR.map;
  e &&
    (apKnop(e.getContainer().closest(".kr-wrap") || document),
    AP.ev ||
      ((AP.ev = 1),
      e.on("click", (t) => {
        (t.sourceTarget && t.sourceTarget !== e) ||
          (typeof KK < "u" && KK.aan) ||
          (KR.ss && KR.ss.size && typeof krSelect == "function" && krSelect(null));
      }),
      e.on("moveend", () => {
        AP.aan &&
          (clearTimeout(AP.t),
          (AP.t = setTimeout(() => {
            (e._popup && e.hasLayer(e._popup)) || apLaagLaden();
          }, 250)));
      })));
}
async function apStraat(e) {
  if (AP.st.has(e)) return AP.st.get(e);
  const t = Promise.all([
    api("/api/mail?f=adressen&straat=" + encodeURIComponent(e)),
    api("/api/mail?f=adressen&afwijkingen=1&straat=" + encodeURIComponent(e)),
  ])
    .then(([n, a]) => {
      const r = n.adressen || [],
        o = r.filter((i) => i.status === "InGebruik"),
        s = o.filter((i) => i.kr_straat === e),
        l = a.afwijkingen || [],
        d = (i) => s.filter(i).length,
        c = (i) => l.filter((p) => i.includes(p.soort) && !p.beoordeling).length;
      return {
        L: r,
        reg: s.length,
        bin: d((i) => i.binnen),
        bui: d((i) => !i.binnen && i.ligging !== "onbeslist"),
        onb: d((i) => i.ligging === "onbeslist"),
        uniek: new Set(s.map((i) => (i.postcode || "") + "|" + i.huisnummer)).size,
        bus: d((i) => i.busnummer),
        nt: d((i) => i.binnen && !i.segment),
        osmExtra: c(["osm_extra"]),
        afwijkend: c(["osm_verschil", "ver_van_straat", "dubbel_adres", "grens"]),
        gebouw: c(["eenheid_zonder_adres", "eenheid_niet_actief"]),
        teControleren: l.filter((i) => !i.beoordeling && i.prioriteit !== "info").length,
        corr: r.reduce((i, p) => i + (p.correcties || []).filter((u) => u === "bevestigd").length, 0),
      };
    })
    .catch((n) => {
      throw (AP.st.delete(e), n);
    });
  return (AP.st.set(e, t), t);
}
function apDetail(e) {
  const t = document.getElementById("krCard");
  if (!t) return;
  let n = t.querySelector("#apDet");
  const a = AP.aan && !KR.deel && KR.sel && KR.ss && KR.ss.size <= 1 ? KR.sel : null;
  if (!a || !apMag() || t.hidden) {
    n && n.remove();
    return;
  }
  if (
    (n || ((n = document.createElement("div")), (n.id = "apDet"), (n.className = "ap-det"), (t.querySelector(".kr-card-t") || t).append(n)),
    n.dataset.id === a && !e)
  )
    return;
  ((n.dataset.id = a), (n.innerHTML = '<small class="muted">Laden…</small>'));
  const r = KR.byId.get(a),
    o = window.KR_TELLING || null;
  apStraat(a)
    .then((s) => {
      if (n.dataset.id !== a) return;
      const l = (i, p) => `<span>${i}</span><b>${typeof p == "number" ? krNum(p) : apE(p)}</b>`,
        d = r ? r.a : 0,
        c = r && r.sch != null && !s.bin ? r.sch : 0;
      ((n.innerHTML = `<details class="ap-dd" open><summary>Officiële gegevens</summary><div class="ap-g">${l("Totaal officiële adressen", s.reg)}${l("Binnen verdeelgebied", s.bin)}${l("Buiten verdeelgebied", s.bui)}${s.onb ? l("Onbeslist", s.onb) : ""}${l("Unieke huisnummers", s.uniek)}${l("Busnummers", s.bus)}${l("Niet toegewezen", s.nt)}</div></details>
      <details class="ap-dd"><summary>Kwaliteitscontrole</summary><div class="ap-g">${l("Mogelijke extra OSM-adressen", s.osmExtra)}${l("Afwijkende adresgegevens", s.afwijkend)}${l("Gebouwenregister-afwijkingen", s.gebouw)}${l("Nog te controleren", s.teControleren)}${l("Geverifieerde correcties", s.corr)}</div></details>
      <details class="ap-dd"><summary>Kalenderverdeling</summary><div class="ap-g">${l("Officiële adressen binnen gebied", s.bin)}${l("Bevestigde bedelingscorrecties", s.corr)}${l("Definitieve bedelingspunten", o ? d : "nog niet bepaald")}${c ? l("Geschatte werklast (apart)", "± " + krNum(c)) : ""}</div></details>
      <button type="button" class="kr-link" data-aptoon>Adressen tonen</button>`),
        (n.querySelector("[data-aptoon]").onclick = () => {
          const i = s.L.filter((u) => u.lat != null).map((u) => [u.lat, u.lng]);
          if (!i.length) return;
          const p = L.latLngBounds(i);
          (KR.map.fitBounds(p, { maxZoom: 18, paddingTopLeft: [40, 80], paddingBottomRight: [70, 260] }),
            KR.map.getZoom() < 16 && setTimeout(() => KR.map.setZoom(16), 400));
        }));
    })
    .catch((s) => {
      n.dataset.id === a && (n.innerHTML = `<small>${apE(s.message)}</small>`);
    });
}
{
  const e = krCard;
  krCard = function () {
    const t = e.apply(this, arguments);
    try {
      apDetail();
    } catch (n) {
      console.warn(n);
    }
    return t;
  };
}
{
  const e = krHost;
  krHost = function () {
    const t = e.apply(this, arguments);
    try {
      apKnop(t);
    } catch (n) {
      console.warn(n);
    }
    return t;
  };
}
{
  const e = krInit;
  krInit = function () {
    const t = e.apply(this, arguments);
    try {
      apCtl();
    } catch (n) {
      console.warn(n);
    }
    return t;
  };
}
{
  const e = krAfter;
  ((krAfter = function () {
    const t = e.apply(this, arguments);
    try {
      apCtl();
    } catch (n) {
      console.warn(n);
    }
    return t;
  }),
    typeof VIEWS < "u" && VIEWS.ronde && VIEWS.ronde.after === e && (VIEWS.ronde.after = krAfter));
}
const AP_FASE = {
  adressen: "Adressenregister",
  eenheden: "Gebouweenheden",
  gebouwen: "Gebouwen",
  koppelingen: "Adres–gebouweenheid",
  osm: "OpenStreetMap",
  analyse: "Analyse",
};
async function apSyncKaart(e) {
  if (!e || !apMag() || e.querySelector(".ap-sync")) return;
  const t = document.createElement("div");
  ((t.className = "inst-k ap-sync"),
    (t.dataset.instk = 1),
    (t.innerHTML = '<h4>Adresregister</h4><div class="ap-st"><small>Laden…</small></div>'),
    e.append(t));
  const n = async () => {
    let a;
    try {
      a = await api("/api/mail?f=adressen&sync=1");
    } catch (u) {
      t.querySelector(".ap-st").innerHTML = `<small>${apE(u.message)}</small>`;
      return;
    }
    const r = a.sync || {},
      o = a.telling,
      s = a.datasets || [],
      l = a.afwijkingen || {},
      d = (u, m) => `<div class="ap-r"><span>${u}</span><b>${m}</b></div>`,
      c = s.find((u) => u.status === "actief");
    let i =
      d("Actieve dataset", c ? "#" + c.id + " · " + c.kalenderjaar + " · " + apD(c.peildatum) : o ? "telling " + apD(o.op) : "–") +
      (o ? d("Officiële adressen binnen het gebied", krNum(o.binnen)) + d("Bedelingspunten", krNum(o.punten ?? o.binnenOpStuk)) : "") +
      d(
        "Afwijkingen",
        `<span class="ap-pr r">${krNum(l.noodzakelijk || 0)}</span> <span class="ap-pr o">${krNum(l.aanbevolen || 0)}</span> <span class="ap-pr g">${krNum(l.info || 0)}</span>`,
      );
    (r.run &&
      (i += d(
        "Bezig",
        apE(AP_FASE[r.run.fase] || r.run.fase || "") +
          " · sinds " +
          apDT(r.run.op) +
          (r.run.fout ? ` · <span class="ap-fout">${apE(r.run.fout)}</span>` : ""),
      )),
      apAdmin() &&
        (i += `<div class="ap-knop"><button type="button" class="btn" data-apsync>${r.run ? "Jaarlijkse update verderzetten" : "Adresregister jaarlijks bijwerken"}</button></div>`),
      s.length &&
        (i += `<details class="ap-nk" open><summary>Datasets</summary>${s
          .map((u) => {
            const m = u.rapport || {},
              h = (m.totalen || {}).na || {};
            return `<div class="ap-ds"><div class="ap-r"><span>#${u.id} · ${u.kalenderjaar} · <b class="ap-s ${u.status}">${apE(u.status)}</b><br><small class="muted">peildatum ${apD(u.peildatum)}${u.geactiveerd_op ? " · geactiveerd " + apD(u.geactiveerd_op) : ""}</small></span>
        <span>${h.binnen != null ? krNum(h.binnen) + " adressen · " + krNum(h.punten) + " punten" : ""}</span></div>
        ${
          m.adressen
            ? `<details class="ap-rap"><summary>Rapport</summary><div class="ap-g">${[
                ["Nieuwe adressen", m.adressen.nieuw],
                ["Gewijzigd", m.adressen.gewijzigd],
                ["Verdwenen", m.adressen.verdwenen],
                ["Terug actief", m.adressen.terug],
                ["Nieuwe afwijkingen", (m.afwijkingen || {}).nieuw],
                ["Opgeloste afwijkingen", (m.afwijkingen || {}).opgelost],
                ["Gebouweenheden", m.gebouwen && m.gebouwen.eenheden],
                ["Koppelingen adres–eenheid", m.gebouwen && m.gebouwen.koppelingen],
                ["Niet opgevraagd (fout)", m.gebouwen && m.gebouwen.mislukt],
                ["OSM-adressen", m.osm && m.osm.objecten],
                ["Straten met ander totaal", m.straatImpactAantal],
              ]
                .filter((f) => f[1] != null)
                .map(([f, g]) => `<span>${f}</span><b>${krNum(g)}</b>`)
                .join("")}
          ${m.totalen && m.totalen.voor ? `<span>Binnen gebied (vorige → nieuw)</span><b>${krNum(m.totalen.voor.binnen)} → ${krNum(m.totalen.na.binnen)}</b><span>Bedelingspunten (vorige → nieuw)</span><b>${krNum(m.totalen.voor.punten)} → ${krNum(m.totalen.na.punten)}</b>` : ""}</div>
          ${(m.straatImpact || []).length ? `<div class="ap-imp">${m.straatImpact.map((f) => `<span>${apE(f.naam)}</span><b>${f.voor} → ${f.na}</b>`).join("")}</div>` : ""}</details>`
            : ""
        }
        ${apAdmin() && u.status !== "actief" && u.status !== "mislukt" ? `<button type="button" class="btn sm${u.status === "staging" ? " primary" : ""}" data-apact="${u.id}">${u.status === "staging" ? "Activeren" : "Terugzetten naar deze dataset"}</button>` : ""}</div>`;
          })
          .join("")}</details>`),
      (i += `<details class="ap-nk"><summary>Afwijkingen bekijken</summary><div class="ap-seg">${["noodzakelijk", "aanbevolen", "info"].map((u) => `<button type="button" class="btn sm" data-apafw="${u}">${AP_PRIO[u]} (${krNum(l[u] || 0)})</button>`).join("")}</div><div class="ap-afl"></div></details>`),
      o &&
        o.nietGekoppeld &&
        o.nietGekoppeld.filter((u) => u.binnen).length &&
        (i += `<details class="ap-nk"><summary>Straten zonder kaartstraat (${o.nietGekoppeld.filter((u) => u.binnen).length})</summary>${o.nietGekoppeld
          .filter((u) => u.binnen)
          .map(
            (u) =>
              `<div class="ap-r"><span>${apE(u.naam)} <small>${u.binnen}</small></span>${apSchrijf() ? `<span class="ap-kp"><input list="apKrL" aria-label="Kaartstraat voor ${apE(u.naam)}" data-apid="${u.id}"><button type="button" class="btn sm" data-apkoppel="${u.id}">Koppelen</button></span>` : ""}</div>`,
          )
          .join(
            "",
          )}</details><datalist id="apKrL">${KR_ALLE.map((u) => `<option value="${apE(u.n + " (" + u.w + ")")}">`).join("")}</datalist>`),
      (i +=
        '<p class="ap-bron">Bronnen: Adressenregister en Gebouwenregister © Digitaal Vlaanderen · © OpenStreetMap-bijdragers (ODbL)</p>'),
      (t.querySelector(".ap-st").innerHTML = i));
    const p = t.querySelector("[data-apsync]");
    (p && (p.onclick = () => apSync(p, n)),
      t.querySelectorAll("[data-apact]").forEach(
        (u) =>
          (u.onclick = async () => {
            u.disabled = !0;
            try {
              (await api("/api/mail?f=adressen", { method: "POST", body: JSON.stringify({ actie: "activeer", id: +u.dataset.apact }) }),
                toast("Dataset #" + u.dataset.apact + " is actief. Herlaad de kaart."),
                AP.st.clear(),
                n());
            } catch (m) {
              (toast(m.message, !0), (u.disabled = !1));
            }
          }),
      ),
      t.querySelectorAll("[data-apafw]").forEach(
        (u) =>
          (u.onclick = async () => {
            const m = t.querySelector(".ap-afl");
            m.innerHTML = "<small>Laden…</small>";
            try {
              const h = (await api("/api/mail?f=adressen&afwijkingen=1&prioriteit=" + u.dataset.apafw)).afwijkingen || [];
              ((m.innerHTML = h.length
                ? h
                    .slice(0, 200)
                    .map((f) => {
                      const g = f.detail || {},
                        x = g.straat
                          ? [g.straat, g.nr, g.bus ? "bus " + g.bus : ""].filter(Boolean).join(" ")
                          : g.osm
                            ? [g.osm.straat, g.osm.nr].join(" ")
                            : f.gebouw_id
                              ? "gebouw " + f.gebouw_id
                              : "";
                      return `<div class="ap-r"><span>${apE(AP_SOORT[f.soort] || f.soort)}<br><small class="muted">${apE(x)}${f.beoordeling ? " · " + apE(f.beoordeling) : ""}</small></span>${f.lat != null ? `<button type="button" class="btn sm" data-apnaar="${f.lat},${f.lng}">Toon</button>` : ""}</div>`;
                    })
                    .join("") + (h.length > 200 ? `<small>… en ${h.length - 200} meer</small>` : "")
                : "<small>Geen.</small>"),
                m.querySelectorAll("[data-apnaar]").forEach(
                  (f) =>
                    (f.onclick = () => {
                      const [g, x] = f.dataset.apnaar.split(",").map(Number);
                      (closeModal(), KR.map && (AP.aan || apZet(!0), KR.map.setView([g, x], 18)));
                    }),
                ));
            } catch (h) {
              m.innerHTML = `<small>${apE(h.message)}</small>`;
            }
          }),
      ),
      t.querySelectorAll("[data-apkoppel]").forEach(
        (u) =>
          (u.onclick = async () => {
            const m = t.querySelector(`input[data-apid="${u.dataset.apkoppel}"]`),
              h = m.value.trim(),
              f = KR_ALLE.find((g) => g.n + " (" + g.w + ")" === h || g.id === h);
            if (!f) {
              toast("Kies een straat uit de lijst.", !0);
              return;
            }
            u.disabled = !0;
            try {
              (await api("/api/mail?f=adressen", {
                method: "POST",
                body: JSON.stringify({ actie: "koppel", straatnaamId: +u.dataset.apkoppel, krStraten: [f.id] }),
              }),
                AP.st.clear(),
                toast("Gekoppeld"),
                n());
            } catch (g) {
              (toast(g.message, !0), (u.disabled = !1));
            }
          }),
      ));
  };
  n();
}
async function apSync(e, t) {
  e.disabled = !0;
  const n = e.textContent,
    a = (r) => api("/api/mail?f=adressen", { method: "POST", body: JSON.stringify(r) });
  try {
    ((e.textContent = "Starten…"), await a({ actie: "start" }));
    let r,
      o = 0;
    for (;;) {
      try {
        ((r = await a({ actie: "stap" })), (o = 0));
      } catch (l) {
        if (++o > 4) throw l;
        ((e.textContent = "Opnieuw proberen…"), await new Promise((d) => setTimeout(d, 5e3 * o)));
        continue;
      }
      if (r.klaar) break;
      if (r.bezig) {
        ((e.textContent = "Bezig op de server…"), await new Promise((l) => setTimeout(l, 6e3)));
        continue;
      }
      const s = r.run || {};
      try {
        e.textContent =
          (AP_FASE[s.fase] || s.fase) +
          " · " +
          krNum(
            Number(
              s.fase === "adressen"
                ? s.opgehaald
                : s.fase === "eenheden"
                  ? s.eenheden
                  : s.fase === "gebouwen"
                    ? s.gebouwen
                    : s.fase === "koppelingen"
                      ? s.koppelAdressen
                      : s.fase === "osm"
                        ? s.osm
                        : 0,
            ) || 0,
          );
      } catch {}
    }
    (toast("Nieuwe dataset #" + r.laatste.dataset + " klaar: nakijken en activeren."), t && t());
  } catch (r) {
    toast(r.message, !0);
  } finally {
    ((e.disabled = !1), (e.textContent = n));
  }
}
{
  const e = document.createElement("style");
  ((e.textContent = `.ap-det{margin-top:8px;display:flex;flex-direction:column;gap:2px}
.ap-dd summary{cursor:pointer;font-weight:600;font-size:13px;padding:4px 0}.ap-g{display:grid;grid-template-columns:1fr auto;gap:2px 12px;font-size:13px;padding:2px 0 6px}.ap-g span{color:var(--muted)}
.kr-zoom .ap-b svg{width:18px;height:18px;fill:currentColor;opacity:.55}.kr-zoom .ap-b.on svg{opacity:1;fill:#15803d}.kr-zoom .ap-b.on{box-shadow:inset 0 0 0 2px #15803d}
.ap-pop{display:grid;grid-template-columns:auto 1fr;gap:2px 10px;font-size:12px}.ap-pop .ap-k{color:#666;font-weight:600}.ap-pop .ap-t,.ap-pop .ap-sub,.ap-pop .btn,.ap-pop .ap-acts{grid-column:1/-1}.ap-pop .ap-t{font-size:13px;margin-bottom:4px}.ap-pop .ap-sub{color:#777}.ap-pop .btn{margin-top:6px;justify-self:start}
.ap-acts{display:flex;gap:6px;flex-wrap:wrap}.ap-afr{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--line,#eee)}.ap-afr small{display:block}
.ap-h{margin:14px 0 4px;font-size:14px}.ap-form{display:grid;gap:8px}.ap-form label{display:grid;gap:4px;font-size:13px;font-weight:600}.ap-mt{margin:0 0 6px}
#modal .ap-sync .ap-r{display:flex;justify-content:space-between;gap:12px;padding:6px 0;border-bottom:1px solid var(--line,#eee);font-size:14px;align-items:center}
#modal .ap-sync .ap-knop{margin-top:10px}#modal .ap-sync details{margin-top:10px}#modal .ap-sync summary{cursor:pointer;font-weight:600;font-size:14px}
#modal .ap-sync .ap-kp{display:flex;gap:6px}#modal .ap-sync .ap-kp input{width:180px;max-width:45vw}
.ap-pr{display:inline-block;min-width:22px;padding:1px 6px;border-radius:99px;font-size:12px;text-align:center;color:#fff}.ap-pr.r{background:#dc2626}.ap-pr.o{background:#ea8a0c}.ap-pr.g{background:#9ca3af}
.ap-ds{padding:4px 0 8px;border-bottom:1px solid var(--line,#eee)}.ap-ds .ap-r{border:0!important}.ap-s.actief{color:#15803d}.ap-s.staging{color:#2563eb}.ap-s.archief{color:var(--muted)}.ap-fout{color:#dc2626}
.ap-rap .ap-g{margin-top:4px}.ap-imp{display:grid;grid-template-columns:1fr auto;gap:2px 12px;font-size:12px;max-height:180px;overflow:auto;margin-top:6px}.ap-seg{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}
.ap-afl{max-height:360px;overflow:auto}.ap-bron{font-size:11.5px;color:var(--muted);margin:12px 0 0}`),
    document.head.appendChild(e));
}
try {
  const e = (t) => {
    if (!Array.isArray(t)) return;
    const n = t.findIndex((r) => r[0] === "kalenders"),
      a = t.findIndex((r) => r[0] === "ronde");
    if (n >= 0 && a > n) {
      const r = t.splice(a, 1)[0];
      t.splice(n, 0, r);
    }
  };
  (e(typeof KAL_TABS < "u" ? KAL_TABS : null), typeof RTAB < "u" && e(RTAB.kalenders));
} catch {}
try {
  const e = INST_TABS.findIndex((n) => n[0] === "instellingen"),
    t = INST_TABS.findIndex((n) => n[0] === "bank");
  if (e >= 0 && t > e) {
    const n = INST_TABS[e];
    ((INST_TABS[e] = INST_TABS[t]), (INST_TABS[t] = n));
  }
} catch {}
document.addEventListener(
  "click",
  (e) => {
    const t = e.target.closest('a[href="#instellingen"]');
    !t ||
      t.closest(".tabs, .ik-p") ||
      t.hasAttribute("data-vernaar") ||
      (typeof VIEWS < "u" && !VIEWS.bank) ||
      (typeof ADM == "function" && !ADM()) ||
      (e.preventDefault(), (location.hash = "#bank"));
  },
  !0,
);
function kalVoortgang() {
  try {
    if (typeof KR_STREETS > "u" || !KR_STREETS.length) return "";
    const e = {};
    for (const r of KR_WIJKEN) e[r] = { tot: 0, bed: 0, res: 0 };
    for (const r of KR_STREETS) e[r.w] && (e[r.w].tot += Number(r.a) || 0);
    for (const r of S.ronde.values()) {
      if (r.jaar !== JAAR || !r.straat) continue;
      const o = String(r.straat),
        s = KR.byId.get(o.split("~")[0]);
      if (!s || !e[s.w]) continue;
      const l = o.includes("~") ? Number((KR_DEEL.get(o) || {}).a) || 0 : Number(s.a) || 0;
      r.status === "reserved" ? (e[s.w].res += l) : (e[s.w].bed += l);
    }
    const t = (r) => Math.round(r).toLocaleString("nl-BE"),
      n = (r, o) => (o ? Math.min(100, (r / o) * 100) : 0),
      a = KR_WIJKEN.filter((r) => e[r].tot > 0)
        .map((r) => {
          const o = e[r],
            s = n(o.bed, o.tot),
            l = Math.min(100 - s, n(o.res, o.tot)),
            d = r === "Centrum" ? "Aalst" : r;
          return `<div class="kv-r" title="${t(o.bed)} van ${t(o.tot)} adressen bedeeld${o.res ? `, ${t(o.res)} gereserveerd` : ""}"><div class="kv-k"><b>${esc(d)}</b><span class="kv-pc">${Math.round(s)}%</span></div>
      <span class="kv-bar" role="img" aria-label="${esc(d)}: ${Math.round(s)}% bedeeld, ${Math.round(l)}% gereserveerd"><i class="kv-b" style="width:${s.toFixed(1)}%"></i><i class="kv-g" style="width:${l.toFixed(1)}%"></i></span></div>`;
        })
        .join("");
    return a ? `<div class="kv-l">${a}</div>` : "";
  } catch (e) {
    return (console.warn(e), "");
  }
}
{
  const e = kalTeller;
  kalTeller = function () {
    const t = String(e.apply(this, arguments) || ""),
      n = kalVoortgang();
    if (!n) return t;
    if (!t) return `<div class="panel kt-p"><div class="panel-b">${n}</div></div>`;
    const a = t.lastIndexOf("</div></div>");
    return a < 0 ? t + n : t.slice(0, a) + n + t.slice(a);
  };
}
{
  const e = document.createElement("style");
  ((e.textContent = `.kv-l{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px 24px;margin-top:14px;padding-top:12px;border-top:1px solid var(--line)}
.kv-k{display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-size:14px}.kv-pc{font-weight:600;font-variant-numeric:tabular-nums}
.kv-bar{display:flex;height:8px;border-radius:99px;background:var(--bg-subtle);margin:6px 0 4px;overflow:hidden;gap:0}.kv-bar i{display:block;height:100%}
.kv-b,.kv-lg i.kv-b{background:var(--vb-ok)!important}.kv-g,.kv-lg i.kv-g{opacity:.45;background:var(--vb-info,#3b6fe0);opacity:.45}.kv-r small{font-size:12px;font-variant-numeric:tabular-nums}
.kv-lg{display:flex;align-items:center;gap:6px;font-size:12px;color:var(--text-secondary)}.kv-lg i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-left:8px}`),
    document.head.appendChild(e));
}
const LU_DEF = { aan: !0, datum: "01-03", tpl: "tpl-lidgeld-agenda" },
  LU_BEDRAG = 987654.32,
  luCfg = () => ({ ...LU_DEF, ...(S.config.get("lidgelduitnodiging") || {}) });
function luJaar(e) {
  const t = todayISO(),
    n = +t.slice(0, 4),
    a = /^\d{2}-\d{2}$/.test(e.datum || "") ? e.datum : LU_DEF.datum,
    r = new Date(n + "-" + a + "T12:00");
  return (r.setDate(r.getDate() + 14), !(e.verstuurd || {})[n] && t <= r.toISOString().slice(0, 10) ? n : n + 1);
}
const luDM = (e) => {
    const [t, n] = String(e || LU_DEF.datum).split("-");
    return n + "/" + t;
  },
  luMD = (e) => {
    const t = String(e || "")
      .trim()
      .match(/^(\d{1,2})\/(\d{1,2})$/);
    if (!t) return null;
    const n = +t[1],
      a = +t[2];
    return n >= 1 && n <= 31 && a >= 1 && a <= 12 ? String(a).padStart(2, "0") + "-" + String(n).padStart(2, "0") : null;
  };
function luTpls() {
  return ["tpl-lidgeld-agenda", "tpl-lidgeld"].map((e) => S.templates.get(e)).filter(Boolean);
}
function luRender(e) {
  const t = S.templates.get(e.tpl);
  if (!t || typeof mlVanTpl != "function" || typeof mailHtml != "function") return null;
  const n = luJaar(e),
    a = JAAR,
    r = {
      voornaam: "@@VOORNAAM@@",
      naam: "@@NAAM@@",
      email: "",
      lidId: "@@LIDID@@",
      bedrag: LU_BEDRAG,
      mededeling: "@@MEDEDELING@@",
      label: "",
    };
  try {
    JAAR = n;
    const o = mlVanTpl(t),
      s = {
        ...o,
        body:
          o.isHtml || o.opmaak === "huisstijl"
            ? String(o.body).replace(/<p\b[^>]*>(?:(?!<\/p>)[\s\S])*\{link_status\}[\s\S]*?<\/p>/g, "")
            : String(o.body)
                .split(/\n/)
                .filter((l) => !l.includes("{link_status}")).join(`
`),
      };
    return { jaar: n, naam: o.naam || "", onderwerp: vul(o.onderwerp, r), gewoon: mailHtml(r, o), erewacht: mailHtml(r, s) };
  } finally {
    JAAR = a;
  }
}
function luSec() {
  const e = luCfg(),
    t = canWrite ? "" : " disabled",
    n = luTpls();
  return `<div class="pi-sec lu-sec"><h4>Uitnodiging lidgeld</h4><div class="form">
    <label class="sp-nat full" for="luA"><input type="checkbox" id="luA"${e.aan !== !1 ? " checked" : ""}${t}><span><b>Elk jaar automatisch versturen</b></span></label>
    ${fld("luD", "Datum (dd/mm)", `<input id="luD" class="inp" inputmode="numeric" value="${esc(luDM(e.datum))}" placeholder="03/01"${t}>`)}
    ${fld("luT", "Sjabloon", `<select id="luT" class="sel"${t}>${n.map((a) => `<option value="${esc(a.id)}"${a.id === e.tpl ? " selected" : ""}>${esc(a.naam || a.id)}</option>`).join("")}</select>`)}
    <div class="full"><div id="luInfo" class="muted small">…</div><button type="button" class="btn sm" id="luVb" style="margin-top:8px">${ic("mails")}Voorbeeld naar mij</button></div>
  </div></div>`;
}
function luInit() {
  const e = $("#luInfo");
  if (!e) return;
  const t = (n) => {
    const a = luCfg(),
      r = $("#luA").checked,
      o = luMD($("#luD").value);
    if (!r) {
      e.textContent = "Er wordt geen uitnodiging verstuurd.";
      return;
    }
    if (!o) {
      e.textContent = "Geef de datum in als dd/mm.";
      return;
    }
    const s = luJaar({ ...a, datum: o }),
      l = new Date(s + "-" + o + "T12:00"),
      d = (a.verstuurd || {})[s - 1];
    e.innerHTML =
      `Volgende: <b>${esc(l.toLocaleDateString("nl-BE", { weekday: "long", day: "numeric", month: "long", year: "numeric" }))}</b> om 10u${n && n.aantal != null ? `, naar ${n.aantal} ${n.aantal === 1 ? "lid" : "leden"} die het lidgeld ${s} nog niet betaalden` : ""}.` +
      (n && n.zonder && n.zonder.length ? ` Zonder e-mailadres: ${n.zonder.length}.` : "") +
      (d ? ` Vorig jaar verstuurd naar ${d.aantal} leden.` : "");
  };
  (t(null),
    api("/api/mail?f=lidgelduitnodiging", { method: "POST", body: JSON.stringify({ actie: "stand" }) })
      .then(t)
      .catch(() => {}),
    ["luA", "luD"].forEach((n) => {
      const a = $("#" + n);
      a && (a.addEventListener("change", () => t(null)), a.addEventListener("input", () => t(null)));
    }),
    ($("#luVb").onclick = async (n) => {
      const a = n.currentTarget;
      a.disabled = !0;
      try {
        await luBewaar();
        const r = await api("/api/mail?f=lidgelduitnodiging", { method: "POST", body: JSON.stringify({ actie: "test" }) });
        toast("Voorbeeld verstuurd naar " + r.naar + ".");
      } catch (r) {
        toast("Lukt niet: " + (r.message || r), !0);
      }
      a.disabled = !1;
    }));
}
async function luBewaar() {
  const e = $("#luA");
  if (!e) return;
  const t = luMD($("#luD").value);
  if (!t) throw new Error("Geef de datum van de uitnodiging lidgeld in als dd/mm.");
  const n = stripId(S.config.get("lidgelduitnodiging") || {}),
    a = { ...LU_DEF, ...n, aan: e.checked, datum: t, tpl: $("#luT").value || LU_DEF.tpl },
    r = luRender(a),
    o = {
      ...n,
      aan: a.aan,
      datum: a.datum,
      tpl: a.tpl,
      ...(r ? { render: { ...r, op: new Date().toISOString(), door: ME_NAME || "" } } : {}),
    };
  (await write("config", "lidgelduitnodiging", o), S.config.set("lidgelduitnodiging", { ...o, id: "lidgelduitnodiging" }));
}
{
  const e = ledenInst;
  ledenInst = function () {
    if ((e.apply(this, arguments), !(ROL_ECHT === "admin" || recht("leden") === "bewerken"))) return;
    const t = $("#liCat"),
      n = t && t.closest(".pi-sec") && t.closest(".pi-sec").parentElement,
      a = $("#liOk");
    if (!n || !a) return;
    (n.insertAdjacentHTML("beforeend", luSec()), luInit());
    const r = a.onclick;
    a.onclick = async function (o) {
      try {
        await luBewaar();
      } catch (s) {
        toast(s.message, !0);
        return;
      }
      return r && r.call(this, o);
    };
  };
}
let LU_LAATST = 0,
  LU_BEZIG = !1;
async function luBijwerken() {
  if (LU_BEZIG || ROL_ECHT !== "admin" || !canWrite || Date.now() - LU_LAATST < 6e5) return;
  const e = luCfg();
  if (e.aan === !1 || !S.config.has("lidgelduitnodiging")) return;
  let t;
  try {
    t = luRender(e);
  } catch {
    return;
  }
  if (!t) return;
  const n = e.render || {};
  if (!(n.jaar === t.jaar && n.gewoon === t.gewoon && n.erewacht === t.erewacht && n.onderwerp === t.onderwerp)) {
    ((LU_LAATST = Date.now()), (LU_BEZIG = !0));
    try {
      const a = {
        ...stripId(S.config.get("lidgelduitnodiging") || {}),
        render: { ...t, op: new Date().toISOString(), door: "automatisch" },
      };
      (S.config.set("lidgelduitnodiging", { ...a, id: "lidgelduitnodiging" }), await write("config", "lidgelduitnodiging", a));
    } catch {
    } finally {
      LU_BEZIG = !1;
    }
  }
}
appInterval(() => {
  (typeof loaded < "u" && typeof COLS < "u" && loaded.size < COLS.length) || luBijwerken();
}, 3e4);
function bpHtml() {
  const e = S.config.get("backupproef"),
    t = e && e.op ? `${fmtDate(String(e.op).slice(0, 10))}` : "";
  return `<div class="bp-r"><span><b>Hersteltest</b> <span class="muted small">elk kwartaal</span><br>${!e || !e.op ? '<span class="muted">Nog niet getest.</span>' : e.ok ? `<span class="bp-ok">${ic("check")}Geslaagd</span> <span class="muted small">${esc(t)} · ${Number(e.rijen || 0).toLocaleString("nl-BE")} rijen uit ${e.tabellen} tabellen teruggezet in de testomgeving</span>` : `<span class="bp-nok">Mislukt</span> <span class="muted small">${esc(t)} · ${esc((e.fouten || [])[0] || "")}</span>`}</span><button type="button" class="btn sm" data-bp="1">Nu testen</button></div>`;
}
{
  const e = bwLijstHtml;
  bwLijstHtml = function () {
    return bpHtml() + e.apply(this, arguments);
  };
}
document.addEventListener("click", async (e) => {
  const t = e.target.closest("[data-bp]");
  if (!t) return;
  t.disabled = !0;
  const n = t.textContent;
  t.textContent = "Bezig…";
  try {
    const a = await api("/api/mail?f=backup", { method: "POST", body: JSON.stringify({ actie: "proef" }) });
    (S.config.set("backupproef", { ...a, id: "backupproef" }),
      toast(
        a.ok ? `Hersteltest geslaagd: ${a.rijen.toLocaleString("nl-BE")} rijen teruggezet.` : "Hersteltest mislukt: " + (a.fouten || [])[0],
        !a.ok,
      ));
    const r = $("#bwLijst");
    r && (r.innerHTML = bwLijstHtml());
  } catch (a) {
    toast(a.message, !0);
  } finally {
    ((t.disabled = !1), (t.textContent = n));
  }
});
{
  const e = document.createElement("style");
  ((e.textContent =
    ".bp-r{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:4px 0 10px;margin-bottom:4px;border-bottom:1px solid var(--line)}.bp-ok{color:var(--vb-ok);font-weight:600;display:inline-flex;align-items:center;gap:4px}.bp-ok svg{width:14px;height:14px}.bp-nok{color:var(--vb-bad,#c0161f);font-weight:600}"),
    document.head.appendChild(e));
}
const KEV = { open: "over" };
function kevData() {
  const e = Number(jaarCfg(JAAR).perDoos) || 100,
    t = new Map(),
    n = new Map();
  let a = 0;
  for (const r of S.rondemeldingen.values()) {
    if (!r || Number(r.jaar) !== Number(JAAR) || r.soort !== "done" || r.stand === "geweigerd" || r.controle === "rejected") continue;
    const o = r.dozen || {},
      s = [r.effectief, r.bevestigd, r.gemeld, o.gebruikt].map(Number).find((c) => isFinite(c) && c > 0);
    if (!s || (r.eenheid && r.eenheid !== "dozen")) continue;
    const l = new Map();
    for (const c of r.straten || []) {
      const i = krInfo(c),
        p = String(c).split("~")[0];
      if (!i || !KR.byId.has(p)) continue;
      const u = l.get(p) || { a: 0, deel: !1 };
      ((u.a += Number(i.a) || 0), (u.deel = u.deel || String(c).includes("~")), l.set(p, u));
    }
    const d = [...l.values()].reduce((c, i) => c + i.a, 0);
    if (!(!l.size || !d)) {
      a++;
      for (const [c, i] of l) {
        const p = o.perStraat && o.perStraat[c] != null && o.verdeling !== "auto" ? Number(o.perStraat[c]) : (s * i.a) / d,
          u = t.get(c) || { sid: c, n: KR.byId.get(c).n, w: KR.byId.get(c).w, a: 0, d: 0, m: 0, deel: !1 };
        ((u.a += i.a), (u.d += p), u.m++, (u.deel = u.deel || i.deel), t.set(c, u));
      }
    }
  }
  for (const r of t.values()) {
    ((r.k = r.d * e), (r.r = r.a ? r.k / r.a : 0));
    const o = n.get(r.w) || { w: r.w, a: 0, k: 0, n: 0 };
    ((o.a += r.a), (o.k += r.k), o.n++, n.set(r.w, o));
  }
  return { n: a, pd: e, P: [...t.values()], W: [...n.values()].sort((r, o) => o.a - r.a) };
}
function kevHtml() {
  if ((typeof ROL_ECHT < "u" && ROL_ECHT !== "admin") || !S.rondemeldingen || typeof KR > "u") return "";
  let e;
  try {
    e = kevData();
  } catch (i) {
    return (console.warn(i), "");
  }
  if (!e.n)
    return `<div class="panel"><div class="panel-h"><h2>Evaluatie bedeling ${JAAR}</h2></div><div class="empty">Nog geen gecontroleerde bedelingen.</div></div>`;
  const t = (i) => Math.round(i).toLocaleString("nl-BE"),
    n = (i) => i.toLocaleString("nl-BE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
    a = (i) => (Math.round(i * 4) / 4).toLocaleString("nl-BE"),
    r = (i) => (i > 1.1 ? "kev-over" : i < 0.95 ? "kev-onder" : "kev-ok"),
    o = e.W.map(
      (i) =>
        `<tr><td>${esc(i.w === "Centrum" ? "Aalst" : i.w)}</td><td class="num">${i.n}</td><td class="num">${t(i.a)}</td><td class="num">${t(i.k)}</td><td class="num ${r(i.a ? i.k / i.a : 0)}">${i.a ? n(i.k / i.a) : "–"}</td></tr>`,
    ).join(""),
    s = e.P.filter((i) => i.r > 1.1 && i.k - i.a >= 10).sort((i, p) => p.k - p.a - (i.k - i.a)),
    l = e.P.filter((i) => i.r < 0.95 && i.a - i.k >= 10).sort((i, p) => p.a - p.k - (i.a - i.k)),
    d = KEV.open === "over" ? s : l,
    c = (i) =>
      `<tr><td>${esc(i.n)}${i.deel ? ' <span class="muted small">(deel)</span>' : ""}</td><td class="num">${t(i.a)}</td><td class="num">${a(i.d)}</td><td class="num">${t(i.k)}</td><td class="num ${r(i.r)}">${n(i.r)}</td><td class="num">${a(Math.ceil(i.d * 4 - 1e-9) / 4)}</td></tr>`;
  return `<div class="panel kev"><div class="panel-h"><h2>Evaluatie bedeling ${JAAR}</h2><span class="muted small">${e.n} gecontroleerde bedelingen · ${e.pd} kalenders per doos</span></div>
    <div class="tw"><table class="kev-t"><thead><tr><th>Deelgemeente</th><th class="num">Straten</th><th class="num">Adressen</th><th class="num">Kalenders gebruikt</th><th class="num">Per adres</th></tr></thead><tbody>${o}</tbody></table></div>
    <div class="panel-b"><div class="seg kev-seg" role="tablist"><button type="button" class="${KEV.open === "over" ? "on" : ""}" data-kev="over">Meer kalenders dan adressen (${s.length})</button><button type="button" class="${KEV.open === "onder" ? "on" : ""}" data-kev="onder">Minder kalenders dan adressen (${l.length})</button></div></div>
    ${d.length ? `<div class="tw"><table class="kev-t"><thead><tr><th>Straat</th><th class="num">Adressen</th><th class="num">Dozen gebruikt</th><th class="num">Kalenders</th><th class="num">Per adres</th><th class="num">Advies volgend jaar (dozen)</th></tr></thead><tbody>${d.slice(0, 40).map(c).join("")}</tbody></table></div>` : '<div class="empty">Geen straten met een duidelijk verschil.</div>'}</div>`;
}
{
  const e = VIEWS.kalanalyse;
  VIEWS.kalanalyse = function () {
    const t = e.apply(this, arguments),
      n = t.body;
    return (
      (t.body = function () {
        return String(n.apply(this, arguments)) + kevHtml();
      }),
      t
    );
  };
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-kev]");
  t && ((KEV.open = t.dataset.kev), renderBody());
});
{
  const e = document.createElement("style");
  ((e.textContent =
    ".kev-t th,.kev-t td{white-space:nowrap}.kev-over{color:var(--vb-bad,#c0161f);font-weight:600}.kev-onder{color:#b26a00;font-weight:600}.kev-seg{display:inline-flex}"),
    document.head.appendChild(e));
}
{
  const e = VIEWS.agenda;
  VIEWS.agenda = function () {
    const t = e.apply(this, arguments);
    return ((t.actions = '<button class="btn" data-agfeed>' + ic("agenda") + "In mijn agenda</button>" + (t.actions || "")), t);
  };
}
document.addEventListener("click", async (e) => {
  const t = e.target.closest("[data-agfeed]");
  if (t) {
    t.disabled = !0;
    try {
      const n = await api("/api/mail?f=agendalink");
      window.open(n.link, "_blank", "noopener");
    } catch (n) {
      toast(n.message, !0);
    } finally {
      t.disabled = !1;
    }
  }
});
const LUI_ROUTES = {
    fuif: "fuif",
    jaarmarkt: "kassa",
    kassa: "kassa",
    webshop: "webshop",
    shiften: "shiften",
    social: "social",
    terug: "terugbetaling",
    statistieken: "statistieken",
    huur: "huur",
  },
  LUI_OK = {},
  LUI_P = {};
function luiLaad(e) {
  if (LUI_OK[e]) return Promise.resolve();
  if (LUI_P[e]) return LUI_P[e];
  const t = (window.LUI || {})[e];
  return t
    ? (LUI_P[e] = new Promise((n, a) => {
        const r = document.createElement("script");
        ((r.src = t),
          (r.async = !1),
          (r.onload = () => {
            ((LUI_OK[e] = 1), n());
          }),
          (r.onerror = () => {
            (delete LUI_P[e], r.remove(), a(new Error("Laden mislukt")));
          }),
          document.head.appendChild(r));
      }))
    : ((LUI_OK[e] = 1), Promise.resolve());
}
let LUI_FOUT = 0;
for (const [e, t] of Object.entries(LUI_ROUTES))
  if (!VIEWS[e]) {
    const n = (ROUTES.find((a) => a[0] === e) || [])[1] || "";
    VIEWS[e] = () => ({
      title: n,
      body() {
        return (
          luiLaad(t).then(
            () => {
              route() === e && render(!0);
            },
            () => {
              if (route() !== e) return;
              LUI_FOUT++;
              const a = document.querySelector(".lui-l");
              a &&
                (a.innerHTML =
                  '<p>Deze pagina kon niet geladen worden.</p><button type="button" class="btn" onclick="location.reload()">Opnieuw laden</button>');
            },
          ),
          '<div class="lui-l" role="status" aria-label="Laden"><span class="lader-c"></span></div>'
        );
      },
    });
  }
{
  let e = !1;
  const t = () => {
      if (e || (typeof loaded < "u" && typeof COLS < "u" && loaded.size < COLS.length)) return;
      e = !0;
      const a = [...new Set(Object.values(LUI_ROUTES))],
        r = () => {
          const o = a.shift();
          o &&
            luiLaad(o)
              .catch(() => {})
              .then(() => setTimeout(r, 150));
        };
      (window.requestIdleCallback || ((o) => setTimeout(o, 1)))(r, { timeout: 4e3 });
    },
    n = setInterval(() => {
      (t(), e && clearInterval(n));
    }, 1500);
}
{
  const e = document.createElement("style");
  ((e.textContent =
    ".lui-l{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;min-height:40vh;color:var(--muted)}"),
    document.head.appendChild(e));
}

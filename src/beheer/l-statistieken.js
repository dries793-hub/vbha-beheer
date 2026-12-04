const ST_IC = {
    hart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
    com: '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></svg>',
    deel: '<svg viewBox="0 0 24 24"><path d="M14 5l6 6-6 6M20 11H9a5 5 0 0 0-5 5v2"/></svg>',
  },
  ST_PAD = {
    "/": "Startpagina",
    "/shop": "Webshop",
    "/steun": "Steunen",
    "/kalender": "Kalender",
    "/invierenvlam": "In Vier en Vlam",
    "/fuif": "In Vier en Vlam (oud adres)",
    "/familiedag": "Familiedag",
    "/kinderfeest": "Kinderfeest",
    "/banket": "Banket",
    "/album": "Fotoalbums",
    "/inschrijven": "Inschrijven",
    "/sponsor": "Sponsors",
    "/privacy": "Privacy",
    "/reglement": "Reglement",
    "/lidgeld": "Lidgeld",
    andere: "Andere",
  },
  stN = (e) => (e == null ? "–" : Number(e).toLocaleString("nl-BE")),
  stDag = (e) => new Date(Date.now() - e * 864e5).toLocaleDateString("sv-SE", { timeZone: "Europe/Brussels" });
function stWebsite() {
  const e = ST.data,
    s = ST.per,
    o = stDag(s - 1),
    h = stDag(2 * s - 1),
    u = e.rijen || [],
    d = u.filter((t) => t.dag >= o),
    g = u.filter((t) => t.dag < o && t.dag >= h),
    r = (t, n) => t.reduce((i, l) => i + (l[n] || 0), 0),
    c = r(d, "bezoeken"),
    b = r(d, "weergaven"),
    $ = r(g, "bezoeken"),
    f = r(
      d.filter((t) => t.bron === "Facebook" || t.bron === "Instagram"),
      "bezoeken",
    ),
    w = r(
      d.filter((t) => t.toestel === "gsm"),
      "bezoeken",
    ),
    x = (t) => {
      const n = new Map();
      for (const i of d)
        n.set(
          i[t],
          (n.get(i[t]) || [0, 0]).map((l, S) => l + (S ? i.weergaven : i.bezoeken)),
        );
      return [...n].sort((i, l) => l[1][0] - i[1][0] || l[1][1] - i[1][1]);
    },
    p = s > 60,
    a = new Map();
  if (p)
    for (let t = 11; t >= 0; t--) {
      const n = new Date();
      (n.setDate(1), n.setMonth(n.getMonth() - t), a.set(n.toLocaleDateString("sv-SE").slice(0, 7), 0));
    }
  else for (let t = s - 1; t >= 0; t--) a.set(stDag(t), 0);
  for (const t of d) {
    const n = p ? t.dag.slice(0, 7) : t.dag;
    a.has(n) && a.set(n, a.get(n) + t.bezoeken);
  }
  const m = Math.max(1, ...a.values()),
    v = (t) =>
      p
        ? new Date(t + "-01").toLocaleDateString("nl-BE", { month: "short" })
        : new Date(t).toLocaleDateString("nl-BE", s > 7 ? { day: "numeric" } : { weekday: "short" }),
    z = [...a]
      .map(
        ([t, n]) =>
          `<div class="st-c" title="${esc((p ? new Date(t + "-01").toLocaleDateString("nl-BE", { month: "long", year: "numeric" }) : fmtDate(t)) + ": " + n + (n === 1 ? " bezoek" : " bezoeken"))}"><span class="st-v">${n || ""}</span><span class="st-b" style="height:${Math.round((n / m) * 100)}%"></span><span class="st-l">${esc(v(t))}</span></div>`,
      )
      .join(""),
    k = (t, n, i) =>
      `<div class="st-t"><h3>${t}</h3><table class="tbl"><thead><tr><th></th><th class="num">Bezoeken</th><th class="num">Weergaven</th></tr></thead><tbody>${
        n
          .slice(0, 10)
          .map(([l, [S, y]]) => `<tr><td>${esc((i && i[l]) || l)}</td><td class="num">${stN(S)}</td><td class="num">${stN(y)}</td></tr>`)
          .join("") || '<tr><td colspan="3" class="empty">Nog geen bezoeken.</td></tr>'
      }</tbody></table></div>`;
  return `<div class="panel"><div class="panel-h"><h2>Website</h2></div><div class="panel-b">
    <div class="tiles st-tiles">${tile("Bezoeken", stN(c), "Aantal keer dat iemand de website opende in deze periode (een bezoek kan meerdere pagina's tellen)." + (e.sinds && e.sinds <= h ? " Vorige periode: " + stN($) + "." : ""))}${tile("Paginaweergaven", stN(b), "Aantal bekeken pagina's" + (c ? ", gemiddeld " + (b / c).toLocaleString("nl-BE", { maximumFractionDigits: 1 }) + " per bezoek" : "") + ".")}${tile("Via sociale media", stN(f), "Bezoeken die binnenkwamen via Facebook of Instagram.")}${tile("Op gsm", c ? Math.round((w / c) * 100) + "%" : "–", "Deel van de bezoeken op een gsm.")}</div>
    <div class="st-g${s > 31 ? " st-g12" : ""}${s <= 7 ? " st-g7" : ""}">${z}</div>
    <div class="st-2">${k("Pagina's", x("pad"), ST_PAD)}${k("Bronnen", x("bron"))}</div></div></div>`;
}
function stKanaal(e) {
  const s = e.kanaal === "facebook",
    o = e.metriek || {},
    h = (ST.social.stand || []).filter((a) => a.kanaal === e.kanaal),
    u = ST.per,
    d = stDag(u - 1),
    g = h.find((a) => a.dag >= d),
    r = g && e.volgers != null && g.dag < stDag(0) ? e.volgers - g.volgers : null,
    c = `<div class="panel-h"><h2>${s ? "Facebook" : "Instagram"}</h2><span class="grow"></span>${e.link ? `<a class="btn iconbtn st-so" href="${esc(e.link)}" target="_blank" rel="noopener" aria-label="${s ? "Facebookpagina openen" : "Instagram openen"}" title="${esc(s ? e.naam || "Facebook" : "@" + (e.naam || ""))}">${ic(e.kanaal)}</a>` : ""}</div>`;
  if (e.fout) return `<div class="panel">${c}<div class="panel-b"><div class="muted small">${esc(e.fout)}</div></div></div>`;
  const b = tile(
      "Volgers",
      stN(e.volgers),
      (s ? "Mensen die de Facebookpagina volgen." : "Mensen die het Instagram-account volgen.") +
        (r != null ? " " + (r >= 0 ? "+" : "") + r + " sinds " + fmtDate(g.dag) + "." : ""),
    ),
    $ = {
      Bereik: "Aantal verschillende mensen dat iets van ons zag, de laatste 28 dagen.",
      Weergaven: "Aantal keer dat onze berichten en pagina getoond werden, de laatste 28 dagen.",
      Interacties: "Likes, reacties, commentaren, delen en klikken op onze berichten, de laatste 28 dagen.",
      Paginabezoeken: "Aantal keer dat iemand de Facebookpagina zelf opende, de laatste 28 dagen.",
      Profielbezoeken: "Aantal keer dat iemand het Instagram-profiel opende, de laatste 28 dagen.",
    },
    f = s
      ? [
          ["Bereik", o.bereik],
          ["Weergaven", o.weergaven],
          ["Interacties", o.interacties],
          ["Paginabezoeken", o.bezoeken],
        ]
      : [
          ["Bereik", o.reach],
          ["Interacties", o.total_interactions ?? o.accounts_engaged],
          ["Profielbezoeken", o.profile_views],
        ],
    w = [b, ...f.filter(([, a]) => a != null).map(([a, m]) => tile(a, stN(m), $[a]))],
    x = !f.some(([, a]) => a != null) && e.metriekFout && Object.keys(e.metriekFout).length,
    p = e.posts || [];
  return `<div class="panel">${c}<div class="panel-b"><div class="tiles st-tiles">${w.join("")}</div>${x ? `<div class="muted small st-m">Bereik en interacties: het Meta-token mist het recht ${s ? "read_insights" : "instagram_manage_insights"}.</div>` : ""}
    ${
      p.length
        ? `<div class="st-pp">${p
            .map((a) => {
              const m = a.tekst ? soKop(a.tekst) : a.soort || "Bericht",
                v = (z, k, t) => `<span class="st-n" title="${t}">${z}${stN(k || 0)}</span>`;
              return `<a href="${esc(a.url || "#")}" target="_blank" rel="noopener" class="st-r">${a.foto ? `<img src="${esc(a.foto)}" alt="" loading="lazy">` : '<span class="st-ph"></span>'}<span class="st-tx"><b class="${a.tekst ? "" : "st-ze"}">${esc(m)}</b><span class="muted small">${a.op ? fmtDate(String(a.op).slice(0, 10)) : ""}</span></span><span class="st-ns">${v(ST_IC.hart, a.reacties, s ? "Reacties" : "Likes")}${v(ST_IC.com, a.commentaren, "Commentaren")}${s ? v(ST_IC.deel, a.gedeeld, "Gedeeld") : ""}</span></a>`;
            })
            .join("")}</div>`
        : e.postsFout
          ? `<div class="muted small st-m">Berichten: het Meta-token mist het recht ${/pages_read_user_content/.test(e.postsFout) ? "pages_read_user_content" : esc(e.postsFout)}.</div>`
          : ""
    }</div></div>`;
}
((VIEWS.statistieken = () => ({
  title: "Statistieken",
  sub: "Website en sociale media",
  actions: `<div class="seg st-per" role="group" aria-label="Periode">${[
    [7, "7 dagen"],
    [30, "30 dagen"],
    [365, "12 maanden"],
  ]
    .map(([e, s]) => `<button type="button" data-st="${e}" class="${ST.per === e ? "on" : ""}">${s}</button>`)
    .join("")}</div>`,
  body() {
    if (!ST.data && !ST.fout)
      return (setTimeout(stLaad, 0), '<div class="laad" role="status"><span class="lader-c"></span><span class="sr">Laden</span></div>');
    if (ST.fout && !ST.data) return `<div class="panel"><div class="empty">${esc(ST.fout)}</div></div>`;
    const e = (ST.social && ST.social.kanalen) || [];
    return (
      stWebsite() +
      (e.length
        ? `<div class="st-k">${e.map(stKanaal).join("")}</div>`
        : '<div class="panel"><div class="empty">Facebook en Instagram zijn niet gekoppeld.</div></div>')
    );
  },
})),
  addEventListener("hashchange", () => {
    route() === "statistieken" && ST.op && Date.now() - ST.op > 5 * 6e4 && ((ST.data = null), (ST.social = null), (ST.op = 0));
  }));
{
  const e = document.createElement("style");
  ((e.textContent = `.st-per button{flex:1 1 0;justify-content:center;text-align:center;white-space:nowrap}@media(max-width:700px){.st-per{width:100%}}.st-tiles{grid-template-columns:repeat(auto-fit,minmax(150px,1fr));margin-bottom:18px}
.st-g{display:flex;align-items:flex-end;gap:3px;height:160px;padding:18px 0 22px;margin-bottom:14px;border-bottom:1px solid var(--line)}
.st-c{flex:1;min-width:0;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;position:relative}
.st-b{width:100%;max-width:34px;background:var(--accent);border-radius:4px 4px 0 0;min-height:1px;opacity:.85}
.st-v{font-size:10px;color:var(--muted);line-height:1;margin-bottom:3px}.st-l{position:absolute;bottom:-18px;font-size:10px;color:var(--muted);white-space:nowrap}
.st-g:not(.st-g7):not(.st-g12) .st-v{display:none}.st-g:not(.st-g7):not(.st-g12) .st-c:nth-child(odd) .st-l{visibility:hidden}
.st-so svg{width:18px;height:18px}.st-m{margin:-6px 0 10px}.st-2{display:grid;grid-template-columns:1fr 1fr;gap:18px}.st-t h3{font-size:14px;margin:0 0 6px}
.st-k{display:grid;grid-template-columns:1fr 1fr;gap:16px}.st-k .panel{margin:0}
.st-pp{border-top:1px solid var(--line)}.st-r{display:flex;align-items:center;gap:12px;padding:9px 2px;border-bottom:1px solid var(--line);color:inherit;text-decoration:none}.st-r:hover{background:var(--bg,#f7f7f8)}
.st-r img,.st-ph{width:42px;height:42px;object-fit:cover;border-radius:7px;flex:none;background:var(--line)}
.st-tx{flex:1;min-width:0;display:flex;flex-direction:column}.st-tx b{font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.st-tx b.st-ze{font-style:italic;color:var(--muted)}
.st-ns{display:flex;gap:12px;flex:none;font-size:13px;font-variant-numeric:tabular-nums}.st-n{display:inline-flex;align-items:center;gap:4px;min-width:34px;justify-content:flex-end}
.st-n svg{width:15px;height:15px;fill:none;stroke:var(--muted);stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
@media (max-width:860px){.st-2,.st-k{grid-template-columns:1fr}.st-ns{gap:8px}.st-n{min-width:28px}}`),
    document.head.appendChild(e));
}

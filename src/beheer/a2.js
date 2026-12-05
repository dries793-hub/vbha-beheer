let ROL = "lezer",
  GB = null;
const ROL_LBL = { admin: "Administrator", boekhouder: "Boekhouding", lezer: "Alleen lezen" },
  ROL_UITLEG = {
    admin: "Alles bekijken en wijzigen, ook gebruikers beheren.",
    boekhouder: "Alles bekijken, enkel de boekhouding wijzigen.",
    lezer: "Alles bekijken, niets wijzigen.",
  },
  BOEK_ROUTES = new Set(["boekhouding", "boekingen", "verwerken", "historiek", "bank"]);
function magSchrijven(e) {
  return ((e = e || route()), ROL === "admin" || (ROL === "boekhouder" && BOEK_ROUTES.has(e)));
}
(ROUTES.some((e) => e[0] === "gebruikers") || ROUTES.push(["gebruikers", "Gebruikers"]),
  (ICON.gebruikers =
    '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.9-3 3-4.6 5.5-4.6s4.6 1.6 5.5 4.6"/><circle cx="17" cy="9" r="2.4"/><path d="M15.5 14.6c2.3-.4 4.3.9 5 3.4"/>'),
  (ICON.sleutel = '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3M14 9l2 2"/>'));
function gbMenu() {
  const e = $("#acctMenu");
  if (!e || e.querySelector("[data-gbm]")) return;
  const t = e.querySelector('[data-act="logout"]'),
    n =
      (ROL === "admin"
        ? `<a href="#gebruikers" class="acct-i" role="menuitem" data-act="acctClose" data-gbm>${ic("gebruikers")}Gebruikers</a>`
        : "") +
      (ROL_ECHT === "admin"
        ? `<button type="button" class="acct-i" role="menuitem" data-act="gbSimKies" data-gbm>${ic("leden")}Bekijken als…</button><button type="button" class="acct-i" role="menuitem" data-act="gbDagKies" data-gbm>${ic("agenda")}Fictieve datum…</button>`
        : "") +
      `<button type="button" class="acct-i" role="menuitem" data-act="gbWw" data-gbm>${ic("sleutel")}Wachtwoord wijzigen</button><button type="button" class="acct-i" role="menuitem" data-act="gbVernieuw" data-gbm>${ic("undo")}Vernieuwen</button>`;
  t ? t.insertAdjacentHTML("beforebegin", n) : e.insertAdjacentHTML("beforeend", n);
}
async function gbLaad() {
  try {
    GB = await api("/api/gebruikers");
  } catch (e) {
    GB = { fout: e.message, gebruikers: [] };
  }
  route() === "gebruikers" && renderBody();
}
const gbDt = (e) => {
  if (!e) return "nog nooit";
  const t = new Date(e);
  return (
    t.toLocaleDateString("nl-BE", { day: "numeric", month: "short", year: "numeric" }) +
    " " +
    t.toLocaleTimeString("nl-BE", { hour: "2-digit", minute: "2-digit" })
  );
};
VIEWS.gebruikers = () => ({
  title: "Gebruikers",
  actions: ROL === "admin" ? '<button class="btn primary" data-act="gbNieuw">' + ic("plus") + "Gebruiker toevoegen</button>" : "",
  body() {
    if (ROL !== "admin") return '<div class="panel"><div class="empty">Enkel een administrator kan gebruikers beheren.</div></div>';
    if (!GB) return (gbLaad(), '<div class="laad" role="status"><span class="lader-c"></span><span class="sr">Laden</span></div>');
    if (GB.fout) return `<div class="note">${esc(GB.fout)}</div>`;
    const e = GB.gebruikers;
    return `  <div class="panel"><div class="panel-h"><h2>Wie heeft toegang</h2><span class="grow"></span><span class="muted small">${e.length}</span></div><div class="list">
  ${
    e
      .map(
        (
          t,
        ) => `<div class="li gb-li"><span class="acct-av gb-av">${esc(((t.naam || t.email)[0] || "?").toUpperCase())}</span><div class="grow" style="min-width:0">
    <div class="trunc"><b>${esc(t.naam || t.email)}</b>${t.ik ? ' <span class="muted small">(jij)</span>' : ""}</div><div class="gb-rm">${gbPill(t)}</div>
    <div class="muted small trunc">${t.naam ? esc(t.email) + " · " : ""}laatst gebruikt: ${esc(gbDt(t.laatst))}${t.tijdelijk ? ' · <span class="gb-tmp">tijdelijk wachtwoord</span>' : ""}</div></div>
    ${gbPill(t, "gb-rp")}
    <button class="btn sm" data-act="gbEdit" data-id="${esc(t.id)}">Wijzigen</button></div>`,
      )
      .join("") || '<div class="empty">Nog niemand.</div>'
  }</div></div>`;
  },
});
function gbPill(e, t) {
  if (e.rol === "admin") return `<span class="pill info ${t || ""}">Administrator</span>`;
  if (e.rol === "boekhouder") return `<span class="pill ok ${t || ""}">Boekhouding</span> ` + gbPill({ ...e, rol: "lezer" }, t);
  const n = e.rechten || {},
    a = Object.values(n).filter((s) => s !== "geen").length,
    i = Object.values(n).filter((s) => s === "bewerken").length;
  return `<span class="pill neutral ${t || ""}" title="${a} functies zichtbaar, ${i} met bewerken">Per functie · ${a} zichtbaar${i ? ", " + i + " bewerken" : ""}</span>`;
}
const gbAdmVink = (e) =>
    `<label class="sp-nat full" for="gbAdm"><input type="checkbox" id="gbAdm"${e ? " checked" : ""}><span><b>Administrator</b><small>Alles bekijken en wijzigen, ook gebruikers beheren.</small></span></label>`,
  gbBoekVink = (e, t) =>
    `<label class="sp-nat full" for="gbBoek" id="gbBoekW"${t ? " hidden" : ""}><input type="checkbox" id="gbBoek"${e ? " checked" : ""}><span><b>Boekhouder</b><small>Krijgt de financiële meldingen op het dashboard en via pushberichten.</small></span></label>`,
  gbRol = () => ($("#gbAdm").checked ? "admin" : $("#gbBoek") && $("#gbBoek").checked ? "boekhouder" : "lezer");
function gbToonWw(e, t, n) {
  (modal(
    e,
    `<div class="stack" style="gap:12px">
   <p style="margin:0">${n.gemaild ? `De gegevens werden gemaild naar <b>${esc(t.email)}</b>.` : `Geef deze gegevens door aan <b>${esc(t.naam || t.email)}</b>.`} Bij de eerste aanmelding kiest ${esc((t.naam || "").split(" ")[0] || "de gebruiker")} meteen een eigen wachtwoord.</p>
   <dl class="kv"><dt>Adres</dt><dd>${esc(location.origin.replace(/^https?:\/\//, ""))}</dd><dt>E-mailadres</dt><dd>${esc(t.email)}</dd><dt>Tijdelijk wachtwoord</dt><dd><code class="gb-ww">${esc(n.wachtwoord)}</code></dd></dl>
   <div class="muted small">Dit wachtwoord wordt nergens bewaard en is hier maar één keer te zien.</div></div>`,
    `<button class="btn" id="gbCopy">${ic("copy")}Kopiëren</button><button class="btn primary" data-act="closeModal">Klaar</button>`,
  ),
    ($("#gbCopy").onclick = () => {
      navigator.clipboard
        .writeText(
          `Adres: ${location.origin}
E-mailadres: ${t.email}
Tijdelijk wachtwoord: ${n.wachtwoord}`,
        )
        .then(() => toast("Gekopieerd."));
    }));
}
function gbNieuw() {
  const e = GB && GB.mail;
  (modal(
    "Gebruiker toevoegen",
    `<form id="fGb" class="form">
   ${fld("gbN", "Naam", '<input id="gbN" maxlength="80" placeholder="bv. Jojanneke Lariviere">', "full")}
   ${fld("gbE", "E-mailadres", '<input id="gbE" type="email" maxlength="160" placeholder="naam@voorbeeld.be">', "full")}
   ${gbAdmVink(!1)}${gbBoekVink(!1, !1)}
   ${e ? '<label class="sp-nat full"><input type="checkbox" id="gbM" checked><span><b>Aanmeldgegevens mailen</b><small>Met het adres van de app en een tijdelijk wachtwoord.</small></span></label>' : ""}
   <div class="err full" id="gbErr"></div></form>`,
    '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="gbOk">Toevoegen</button>',
  ),
    ($("#gbOk").onclick = async () => {
      const t = {
        naam: $("#gbN").value.trim(),
        email: $("#gbE").value.trim().toLowerCase(),
        rol: gbRol(),
        ...($("#gbAdm").checked ? {} : { rechten: rgLees() }),
      };
      if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(t.email)) {
        $("#gbErr").textContent = "Vul een geldig e-mailadres in.";
        return;
      }
      $("#gbOk").disabled = !0;
      try {
        const n = await api("/api/gebruikers", {
          method: "POST",
          body: JSON.stringify({ actie: "nieuw", ...t, mail: !!($("#gbM") && $("#gbM").checked) }),
        });
        (closeModal(), gbToonWw("Gebruiker toegevoegd", t, n), gbLaad());
      } catch (n) {
        (($("#gbErr").textContent = n.message), ($("#gbOk").disabled = !1));
      }
    }));
}
function gbEdit(e) {
  const t = GB.gebruikers.find((i) => i.id === e);
  if (!t) return;
  const n = GB.mail;
  (modal(
    t.naam || t.email,
    `<form id="fGb" class="form">
   ${fld("gbN", "Naam", `<input id="gbN" maxlength="80" value="${esc(t.naam)}">`, "full")}
   <div class="fld full"><span class="lbl">E-mailadres</span><div>${esc(t.email)}</div></div>
   ${gbAdmVink(t.rol === "admin")}${gbBoekVink(t.rol === "boekhouder", t.rol === "admin")}
   <div class="fld full"><span class="lbl">Wachtwoord vergeten?</span><div class="bar" style="gap:10px 14px;flex-wrap:wrap;align-items:center"><button type="button" class="btn sm" id="gbReset">${ic("sleutel")}Nieuw tijdelijk wachtwoord</button>${n ? '<label class="cbx muted small"><input type="checkbox" id="gbM" checked>ook mailen</label>' : ""}</div></div>
   <div class="err full" id="gbErr"></div></form>`,
    `${t.ik ? "" : '<button class="btn danger" id="gbDel" style="margin-right:auto">Toegang intrekken</button>'}<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="gbOk">Bewaren</button>`,
  ),
    ($("#gbOk").onclick = async () => {
      const i = { naam: $("#gbN").value.trim(), rol: ($('input[name="gbR"]:checked') || {}).value };
      try {
        (await api("/api/gebruikers", { method: "POST", body: JSON.stringify({ actie: "wijzig", id: e, ...i }) }),
          closeModal(),
          toast("Bewaard."),
          gbLaad());
      } catch (s) {
        $("#gbErr").textContent = s.message;
      }
    }),
    ($("#gbReset").onclick = async () => {
      try {
        const i = await api("/api/gebruikers", {
          method: "POST",
          body: JSON.stringify({ actie: "reset", id: e, mail: !!($("#gbM") && $("#gbM").checked) }),
        });
        (closeModal(), gbToonWw("Nieuw tijdelijk wachtwoord", t, i), gbLaad());
      } catch (i) {
        $("#gbErr").textContent = i.message;
      }
    }));
  const a = $("#gbDel");
  a &&
    (a.onclick = () =>
      confirmBox(`<b>${esc(t.naam || t.email)}</b> kan daarna niet meer aanmelden. Toegang intrekken?`, "Intrekken", async () => {
        try {
          (await api("/api/gebruikers", { method: "POST", body: JSON.stringify({ actie: "verwijder", id: e }) }),
            toast("Toegang ingetrokken."),
            gbLaad());
        } catch (i) {
          toast(i.message, !0);
        }
      }));
}
function gbWw() {
  (modal(
    "Wachtwoord wijzigen",
    `<form id="fWw" class="form">
   ${fld("ww1", "Nieuw wachtwoord", '<input id="ww1" type="password" autocomplete="new-password" minlength="8">', "full")}
   ${fld("ww2", "Herhaal wachtwoord", '<input id="ww2" type="password" autocomplete="new-password" minlength="8">', "full")}<div class="err full" id="wwErr"></div></form>`,
    '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="wwOk">Bewaren</button>',
  ),
    ($("#wwOk").onclick = async () => {
      const e = $("#ww1").value,
        t = $("#ww2").value;
      if (e.length < 8) {
        $("#wwErr").textContent = "Gebruik minstens 8 tekens.";
        return;
      }
      if (e !== t) {
        $("#wwErr").textContent = "De twee wachtwoorden zijn niet gelijk.";
        return;
      }
      const { error: n } = await SB.auth.updateUser({ password: e, data: { tijdelijk: !1 } });
      if (n) {
        $("#wwErr").textContent = n.message;
        return;
      }
      (closeModal(), toast("Wachtwoord gewijzigd."));
    }));
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-act]");
  t &&
    {
      gbNieuw,
      gbEdit: () => gbEdit(t.dataset.id),
      gbWw: () => {
        (closeAcct(), gbWw());
      },
      gbVernieuw: () => {
        (closeAcct(), gbVernieuw());
      },
    }[t.dataset.act]?.();
});
async function gbVernieuw() {
  toast("Vernieuwen…");
  try {
    if (window.caches) {
      const t = await caches.keys();
      await Promise.all(t.map((n) => caches.delete(n)));
    }
  } catch {}
  try {
    if (navigator.serviceWorker) {
      const t = await navigator.serviceWorker.getRegistrations();
      await Promise.all(t.map((n) => n.update().catch(() => {})));
    }
  } catch {}
  try {
    sessionStorage.clear();
  } catch {}
  const e = new URL(location.href);
  (e.searchParams.set("v", Date.now().toString(36)), location.replace(e.toString()));
}
let ROL_ECHT = null;
function gbSimStart() {
  if (ROL_ECHT !== "admin") return;
  let e = null;
  try {
    e = sessionStorage.getItem("vbhaSimRol");
  } catch {}
  e && e !== "admin" && ROL_LBL[e] && gbSim(e, !0);
}
function gbSim(e, t) {
  if (ROL_ECHT !== "admin") return;
  ROL = e || "admin";
  try {
    e && e !== "admin" ? sessionStorage.setItem("vbhaSimRol", e) : sessionStorage.removeItem("vbhaSimRol");
  } catch {}
  ((canWrite = magSchrijven()), applyRO());
  const n = $("#who");
  n &&
    ((n.textContent = (ROL === "admin" ? "Administrator" : "Rechten per functie") + (ROL !== ROL_ECHT ? " (voorvertoning)" : "")),
    n.classList.toggle("ro", ROL === "lezer"));
  const a = $("#acctMenu");
  (a && a.querySelectorAll("[data-gbm]").forEach((i) => i.remove()),
    gbMenu(),
    gbBanner(),
    route() === "gebruikers" && ROL !== "admin" && (location.hash = "dashboard"),
    render(!0),
    t ||
      toast(ROL === ROL_ECHT ? "Je ziet de app terug als administrator." : "Je bekijkt de app nu als " + ROL_LBL[ROL].toLowerCase() + "."));
}
function gbBanner() {
  let e = $("#simBar");
  if (ROL === ROL_ECHT || !ROL_ECHT) {
    (e && e.remove(), document.body.classList.remove("sim"));
    return;
  }
  (e ||
    ((e = document.createElement("div")),
    (e.id = "simBar"),
    (e.className = "sim-bar"),
    e.setAttribute("role", "status"),
    document.body.prepend(e)),
    document.body.classList.add("sim"),
    (e.innerHTML = `${ic("gebruikers")}<span class="sim-t">Je bekijkt de app als <b>${esc(ROL_LBL[ROL])}</b>: ${esc(ROL_UITLEG[ROL])}</span><button type="button" class="btn sm" data-act="gbSimStop">Stoppen</button>`));
}
function gbSimKies() {
  (closeAcct(),
    modal(
      "Bekijken als",
      `<p style="margin:0 0 12px;color:var(--muted)">Zie de app zoals iemand met een ander profiel ze ziet. Je blijft aangemeld als jezelf; dit geldt enkel in dit venster.</p>
  <div class="gb-rkeus">${["admin", "boekhouder", "lezer"].map((e) => `<label class="sp-nat"><input type="radio" name="simR" value="${e}"${e === ROL ? " checked" : ""}><span><b>${ROL_LBL[e]}${e === "admin" ? " (jezelf)" : ""}</b><small>${ROL_UITLEG[e]}</small></span></label>`).join("")}</div>`,
      '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="simOk">Bekijken</button>',
    ),
    ($("#simOk").onclick = () => {
      const e = ($('input[name="simR"]:checked') || {}).value || "admin";
      (closeModal(), gbSim(e));
    }));
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-act]");
  t && { gbSimKies, gbSimStop: () => gbSim("admin") }[t.dataset.act]?.();
});
function gbDagBalk() {
  let e = $("#simDag");
  if (!SIM_DAG || ROL_ECHT !== "admin") {
    (e && e.remove(), document.body.classList.remove("simdag"));
    return;
  }
  (e ||
    ((e = document.createElement("div")),
    (e.id = "simDag"),
    (e.className = "sim-bar sim-dag"),
    e.setAttribute("role", "status"),
    document.body.prepend(e)),
    document.body.classList.add("simdag"),
    (e.innerHTML = `${ic("agenda")}<span class="sim-t">Fictieve datum: de app doet alsof het <b>${esc(fmtDate(SIM_DAG))}</b> is. Pas tijdens de simulatie liefst niets aan.</span><button type="button" class="btn sm" data-act="gbDagKies">Wijzigen</button><button type="button" class="btn sm" data-act="gbDagStop">Stoppen</button>`));
}
function gbDag(e) {
  if (ROL_ECHT === "admin") {
    SIM_DAG = /^\d{4}-\d{2}-\d{2}$/.test(e || "") ? e : null;
    try {
      SIM_DAG ? sessionStorage.setItem("vbhaSimDag", SIM_DAG) : sessionStorage.removeItem("vbhaSimDag");
    } catch {}
    (gbDagBalk(), render(!0), toast(SIM_DAG ? "De app doet nu alsof het " + fmtDate(SIM_DAG) + " is." : "Terug naar de echte datum."));
  }
}
function gbDagKies() {
  (closeAcct && closeAcct(),
    modal(
      "Fictieve datum",
      `<p style="margin:0 0 12px;color:var(--muted)">Bekijk wat de app op een andere dag toont: de activiteit van die dag op het dashboard, vervallen facturen, meldingen… Enkel in dit venster; er wordt niets verstuurd of gewijzigd.</p>
  ${fld("simD", "Datum", `<input id="simD" type="date" value="${esc(SIM_DAG || todayISO())}">`, "full")}`,
      `${SIM_DAG ? '<button class="btn" data-act="gbDagStop" style="margin-right:auto">Echte datum</button>' : ""}<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="simDOk">Toepassen</button>`,
    ),
    ($("#simDOk").onclick = () => {
      const e = $("#simD").value;
      (closeModal(), gbDag(e));
    }));
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-act]");
  t &&
    {
      gbDagKies,
      gbDagStop: () => {
        (closeModal(), gbDag(null));
      },
    }[t.dataset.act]?.();
});
{
  const e = gbSimStart;
  gbSimStart = function () {
    if ((e.apply(this, arguments), ROL_ECHT !== "admin" && SIM_DAG)) {
      SIM_DAG = null;
      try {
        sessionStorage.removeItem("vbhaSimDag");
      } catch {}
    }
    gbDagBalk();
  };
}
const GB_NORM = (e) =>
  String(e || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
function gbKlaar() {
  if (!GB || GB.fout || typeof vaBestuur != "function") return [];
  const e = new Set(GB.gebruikers.map((n) => GB_NORM(n.email))),
    t = new Set(GB.gebruikers.map((n) => GB_NORM(n.naam)));
  return vaBestuur().filter((n) => !(n.email && e.has(GB_NORM(n.email))) && !t.has(GB_NORM(n.voornaam + " " + n.naam)));
}
{
  const e = VIEWS.gebruikers;
  VIEWS.gebruikers = function () {
    const t = e.apply(this, arguments),
      n = t.body;
    return (
      (t.body = function () {
        const a = n.apply(this, arguments);
        if (ROL !== "admin" || !GB || GB.fout) return a;
        const i = gbKlaar();
        return i.length
          ? a +
              `<div class="panel" style="margin-top:16px"><div class="panel-h"><h2>Klaar om te activeren</h2><span class="grow"></span><span class="muted small">${i.length}</span></div><div class="list">
   ${i
     .map(
       (
         s,
       ) => `<div class="li gb-li"><span class="acct-av gb-av" style="opacity:.55">${esc((s.voornaam[0] || "?").toUpperCase())}</span><div class="grow" style="min-width:0"><div class="trunc"><b>${esc(s.voornaam + " " + s.naam)}</b></div>
     <div class="muted small trunc">${s.email ? esc(s.email) : '<span style="color:var(--accent)">geen e-mailadres in de ledenlijst</span>'} · bestuurslid, nog geen account</div></div>
     <button class="btn sm primary" data-gbk="${esc(s.id)}">Activeren</button></div>`,
     )
     .join("")}</div></div>`
          : a;
      }),
      t
    );
  };
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-gbk]");
  if (!t) return;
  e.preventDefault();
  const n = S.leden.get(t.dataset.gbk);
  if (!n) return;
  gbNieuw();
  const a = $("#gbN"),
    i = $("#gbE");
  (a && (a.value = (n.voornaam + " " + n.naam).trim()),
    i &&
      ((i.value = String(n.email || "")
        .trim()
        .toLowerCase()),
      i.value || i.focus()));
});
let KAL_SORT = { k: "n", d: 1 };
const kalTh = (e, t, n = "", a) => {
  const i = KAL_SORT.k === e && !a;
  return `<th class="${n} sortable${i ? " sorted" : ""}" data-kal-sort="${e}" aria-sort="${i ? (KAL_SORT.d > 0 ? "ascending" : "descending") : "none"}">${t}<span class="arr">${i ? (KAL_SORT.d > 0 ? "▲" : "▼") : ""}</span></th>`;
};
(document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-kal-sort]");
  if (!t) return;
  const n = t.dataset.kalSort;
  ((KAL_SORT = KAL_SORT.k === n ? { k: n, d: -KAL_SORT.d } : { k: n, d: n === "n" ? 1 : -1 }), renderBody());
}),
  (ICON.check = '<path d="M5 12.5l4.5 4.5L19 7.5"/>'));
const KAL_T = { mee: "Meegegeven", klaar: "Bedeeld", terug: "Teruggebracht", corr: "Correctie" },
  kalDt = (e) => {
    const t = new Date(e);
    return isNaN(t)
      ? ""
      : t.toLocaleDateString("nl-BE", { day: "numeric", month: "short" }) +
          " " +
          t.toLocaleTimeString("nl-BE", { hour: "2-digit", minute: "2-digit" });
  },
  kalFmt = (e) => Number(e || 0).toLocaleString("nl-BE", { maximumFractionDigits: 2 }),
  kalDoos = (e) => (e === 1 ? "1 doos" : e === 0.5 ? "een halve doos" : kalFmt(e) + " dozen"),
  KAL_REST = [
    [1, "Volle doos"],
    [0.75, "¾ doos"],
    [0.5, "½ doos"],
    [0.25, "¼ doos"],
  ],
  kalRestTxt = (e) => (KAL_REST.find((t) => t[0] === e) || [0, ""])[1].toLowerCase();
function kalLaatste(e) {
  const t = e.kalLog || [];
  return t.length ? t[t.length - 1] : null;
}
function kalTable() {
  const e = ctx(),
    t = kalStats(e),
    n = norm(UI.kalQ),
    a = e.c.gewichten.kalenders,
    i = (d) => {
      const c = d.lidId && S.leden.get(d.lidId);
      return c ? [c.naam, c.voornaam].filter(Boolean).join(" ") : kalNaam(d);
    };
  let s = t.rows.map((d) => ({ j: d, n: i(d) }));
  n && (s = s.filter((d) => norm(d.n).includes(n)));
  {
    const d = KAL_SORT,
      c = (u) => (d.k === "n" ? u.n : d.k === "op" ? u.j.kalOpgehaald || 0 : kalAf(u.j));
    s.sort((u, p) => {
      const m = c(u),
        f = c(p);
      return (
        (typeof m == "string" ? m.localeCompare(f, "nl") : m - f) * d.d ||
        (p.j.kalUitgevoerd || 0) - (u.j.kalUitgevoerd || 0) ||
        (p.j.kalOpgehaald || 0) - (u.j.kalOpgehaald || 0) ||
        u.n.localeCompare(p.n, "nl")
      );
    });
  }
  const r = (d, c) =>
      canWrite
        ? `<button class="btn ${c}" data-act="kalOphalen" data-id="${esc(d.id)}">${ic("plus")}Meegeven</button>${(d.kalOpgehaald || 0) > 0 ? `<button class="btn ${c}" data-kal-terug="${esc(d.id)}" title="Niet bedeelde dozen terugbrengen">${ic("undo")}Terugbrengen</button>` : c === "sm" ? '<span class="kal-leeg"></span>' : ""}${kalBeperkt() ? "" : (d.kalOpgehaald || 0) > 0 ? `<button class="btn ${c} kal-bezig" data-act="kalKlaar" data-id="${esc(d.id)}" title="Nog ${d.kalOpgehaald} ${d.kalOpgehaald === 1 ? "doos" : "dozen"} in handen: tik om af te werken">${ic("shiften")}Bezig</button>` : (d.kalUitgevoerd || 0) > 0 ? `<span class="btn ${c} kal-klaar" aria-disabled="true">${ic("check")}Bedeeld</span>` : c === "sm" ? '<span class="kal-leeg"></span>' : ""}`
        : "",
    o = (d) => {
      const c = kalLaatste(d);
      return c ? `${KAL_T[c.t] || ""} ${c.t === "corr" ? "" : kalDoos(c.n)} · ${kalDt(c.at)}` : "";
    };
  return (
    `<div class="mlist" role="list">${
      s
        .map((d, c) => {
          const u = d.j.id,
            p = KAL_OPEN.has(u),
            m = d.j.kalOpgehaald || 0,
            f = kalAf(d.j);
          return `<div class="pm${p ? " open" : ""}" role="listitem"><button type="button" class="ml-row" data-act="kalOpen" data-id="${esc(u)}" aria-expanded="${p}">
      <span class="ml-m"><span class="ml-n"><b>${esc(d.n)}</b>${d.j.lidId ? "" : ' <span class="pill neutral">geen lid</span>'}</span><span class="ml-s">${kalFmt(m)} in handen<span class="ml-dot">·</span>${kalFmt(f)} bedeeld</span></span>
      <span class="ml-chev" aria-hidden="true">›</span></button>
      ${p ? `<div class="pm-d">${canWrite ? `<div class="pm-a">${r(d.j, "")}</div>` : ""}<button type="button" class="btn ghost sm" data-act="kalLog" data-id="${esc(u)}" style="align-self:flex-start">Geschiedenis en correctie</button></div>` : ""}</div>`;
        })
        .join("") || '<div class="empty">Nog niemand heeft kalenders opgehaald in ' + JAAR + ".</div>"
    }</div>` +
    `<div class="tw dsk-only"><table class="rcards kal-t" data-main="1"><colgroup><col style="width:32%"><col style="width:110px"><col style="width:110px"><col></colgroup><thead><tr>${kalTh("n", "Persoon")}${kalTh("op", "In handen", "c")}${kalTh("ui", "Bedeeld", "c")}<th></th></tr></thead><tbody>
  ${
    s
      .map(
        (
          d,
          c,
        ) => `<tr><td><button type="button" class="kr-link" data-act="kalLog" data-id="${esc(d.j.id)}" title="Geschiedenis en correctie"><b>${esc(d.n)}</b></button>${d.j.lidId ? "" : ' <span class="pill neutral">geen lid</span>'}</td>
  <td class="c"><span class="kal-n${d.j.kalOpgehaald ? " on" : ""}">${kalFmt(d.j.kalOpgehaald)}</span></td><td class="c"><span class="kal-n">${kalFmt(kalAf(d.j))}</span></td>
  <td class="kal-a"><div class="kal-ag">${r(d.j, "sm")}</div></td></tr>`,
      )
      .join("") ||
    '<tr><td colspan="4" class="empty">Nog niemand heeft kalenders opgehaald in ' + JAAR + ". Gebruik <b>Persoon toevoegen</b>.</td></tr>"
  }
  </tbody></table></div>`
  );
}
function kalAantal(e, t, n) {
  return `<div class="kal-pick" data-max="${n ?? ""}"><button type="button" class="kal-pb" data-kp="-1" aria-label="Eén minder">−</button>
  <input id="${e}" class="kal-pn" type="number" inputmode="decimal" step="0.25" min="0.25"${n != null ? ` max="${n}"` : ""} value="${t}" aria-label="Aantal dozen"><button type="button" class="kal-pb" data-kp="1" aria-label="Eén meer">+</button></div>
  <div class="kal-chips">${[
    [0.25, "¼"],
    [0.5, "½"],
    [0.75, "¾"],
  ]
    .filter(([a]) => n == null || a <= n)
    .map(([a, i]) => `<button type="button" class="kal-chip" data-kc="${a}">${i}</button>`)
    .join("")}${[1, 2, 3, 5, 10]
    .filter((a) => n == null || a <= n)
    .map((a) => `<button type="button" class="kal-chip" data-kc="${a}">${a}</button>`)
    .join(
      "",
    )}${n != null && n > 1 && ![1, 2, 3, 5, 10].includes(n) ? `<button type="button" class="kal-chip" data-kc="${n}">alle ${kalFmt(n)}</button>` : ""}</div>`;
}
function kalLees(e, t) {
  let n = Math.round(parseFloat(String(($("#" + e) || {}).value).replace(",", ".")) * 4) / 4;
  return n > 0 ? (t != null && (n = Math.min(n, t)), n) : 0;
}
document.addEventListener("click", (e) => {
  const t = e.target.closest(".kal-pick [data-kp]"),
    n = e.target.closest("[data-kc]");
  if (t) {
    const a = t.closest(".kal-pick"),
      i = a.querySelector("input"),
      s = a.dataset.max === "" ? 1 / 0 : +a.dataset.max;
    ((i.value = Math.max(0.25, Math.min(s, (parseFloat(i.value) || 0) + Number(t.dataset.kp)))),
      i.dispatchEvent(new Event("input", { bubbles: !0 })));
  }
  if (n) {
    const a = document.querySelector(".modal .kal-pn");
    a && ((a.value = n.dataset.kc), a.dispatchEvent(new Event("input", { bubbles: !0 })));
  }
});
function kalAf(e) {
  return e && e.kalAfExact != null ? Number(e.kalAfExact) || 0 : Number(e && e.kalUitgevoerd) || 0;
}
function kalBeweeg(e, t, n, a) {
  const i = S.jaarleden.get(e);
  if (!i) return;
  const s = i.kalOpgehaald || 0,
    r = i.kalUitgevoerd || 0,
    o = i.kalTerugRest || 0,
    l = t === "klaar" || (t === "terug" && a && a.rest != null && a.rest < 1),
    d = l ? Math.ceil(n - 1e-9) : 0,
    c = d - (l ? n : 0),
    u = Math.round((o + (t === "terug" && l ? n * a.rest : 0) + c) * 100) / 100;
  let p =
      t === "mee"
        ? { op: s + n, ui: r }
        : t === "klaar"
          ? { op: s - n, ui: r + d }
          : t === "terug"
            ? { op: s - n, ui: r + d }
            : { op: a.op, ui: a.ui },
    m = u,
    f = t === "mee" ? (i.kalAfExact ?? null) : null;
  if (t === "klaar") {
    const x = i.kalAfExact != null ? Number(i.kalAfExact) : r,
      _ = Math.round((x + n) * 100) / 100,
      A = Math.max(r, Math.ceil(_ - 1e-9));
    ((p = { op: s - n, ui: A }), (m = Math.round((o + A - r - n) * 100) / 100), (f = _));
  }
  const g = [
    ...(i.kalLog || []),
    {
      t,
      n,
      at: new Date().toISOString(),
      door: ME_NAME || "",
      van: { op: s, ui: r, rs: o, e: i.kalAfExact ?? null, mtg: i.kalMeeTeGeven ?? null, ttb: i.kalTerugTeBrengen ?? null },
      ...(t === "corr" ? { naar: { op: a.op, ui: a.ui } } : {}),
      ...(a && a.reden ? { reden: a.reden } : {}),
      ...(t === "terug" && a && a.rest != null && a.rest < 1 ? { rest: a.rest } : {}),
    },
  ].slice(-200);
  setJLid(e, {
    kalOpgehaald: Math.max(0, Math.round(p.op * 100) / 100),
    kalUitgevoerd: Math.max(0, p.ui),
    kalTerugRest: m,
    kalAfExact: f,
    kalLog: g,
  });
  const v = kalNaam(i),
    b =
      t === "mee"
        ? `${kalDoos(n)} meegegeven aan ${v}`
        : t === "klaar"
          ? `${kalDoos(n)} bedeeld door ${v}`
          : t === "terug"
            ? `${kalDoos(n)} van ${v} teruggebracht${a && a.rest < 1 ? " (" + kalRestTxt(a.rest) + " per doos over)" : ""}`
            : `Aantallen van ${v} gecorrigeerd`;
  (kalUndoToast(b, e), renderBody());
}
function kalUndo(e) {
  const t = S.jaarleden.get(e),
    n = [...((t && t.kalLog) || [])],
    a = n.pop();
  !a ||
    !a.van ||
    (setJLid(e, {
      kalOpgehaald: a.van.op,
      kalUitgevoerd: a.van.ui,
      kalTerugRest: a.van.rs != null ? a.van.rs : t.kalTerugRest || 0,
      kalAfExact: a.van.e ?? null,
      kalLog: n,
      ...(a.van.mtg != null ? { kalMeeTeGeven: a.van.mtg } : {}),
      ...(a.van.ttb != null ? { kalTerugTeBrengen: a.van.ttb } : {}),
    }),
    toast("Ongedaan gemaakt."),
    renderBody());
}
function kalUndoToast(e, t) {
  const n = $("#toast");
  ((n.className = "toast"),
    (n.innerHTML = `${esc(e)} <button type="button" class="kal-undo" data-act="kalUndo" data-id="${esc(t)}">Ongedaan maken</button>`),
    (n.hidden = !1),
    clearTimeout(toast.t),
    (toast.t = setTimeout(() => {
      n.hidden = !0;
    }, 8e3)));
}
function kalMee(e) {
  const t = S.jaarleden.get(e);
  if (!t || !canWrite) return;
  const n = ctx(),
    a = kalStats(n),
    i = kalNaam(t),
    s = t.kalOpgehaald || 0,
    r = Math.max(0, Math.floor((Number(a.stock) || 0) * 4) / 4);
  if (!(r > 0)) {
    modal(
      "Dozen meegeven",
      `<p style="margin:0">Er zijn geen dozen meer in stock. Laat eerst dozen terugbrengen of pas de stock aan voor je dozen meegeeft aan <b>${esc(i)}</b>.</p>`,
      '<button class="btn primary" data-act="closeModal">Sluiten</button>',
    );
    return;
  }
  modal(
    "Dozen meegeven",
    `<div class="stack kal-dlg"><p style="margin:0">Hoeveel dozen geef je mee aan <b>${esc(i)}</b>?${r < 10 ? ` <span class="muted small">(nog ${kalFmt(r)} in stock)</span>` : ""}</p>${kalAantal("kalN", Math.min(1, r), r)}
   <div class="kal-voor" id="kalVoor"></div></div>`,
    '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="kalOk">Meegeven</button>',
  );
  const o = () => {
    const l = kalLees("kalN", r);
    (($("#kalVoor").innerHTML = l
      ? `<div><span>${esc(i)} heeft dan</span><b>${kalDoos(s + l)}</b><small>in handen (nu ${kalFmt(s)})</small></div><div><span>Stock</span><b>${kalFmt(a.stock - l)}</b><small>dozen (nu ${kalFmt(a.stock)})</small></div>`
      : ""),
      ($("#kalOk").textContent = l ? `${kalDoos(l)} meegeven` : "Meegeven"),
      ($("#kalOk").disabled = !l));
  };
  ($("#kalN").addEventListener("input", o),
    o(),
    ($("#kalOk").onclick = () => {
      const l = kalLees("kalN", r);
      l && (closeModal(), kalBeweeg(e, "mee", l));
    }));
}
function kalKlaarForm(e) {
  const t = S.jaarleden.get(e);
  if (!t || !canWrite || kalBeperkt()) return;
  const n = kalNaam(t),
    a = t.kalOpgehaald || 0,
    i = t.kalUitgevoerd || 0,
    s = ctx().c.gewichten.kalenders;
  if (!a) return;
  modal(
    "Dozen terugmelden",
    `<div class="stack kal-dlg"><p style="margin:0"><b>${esc(n)}</b> heeft ${kalDoos(a)} in handen.</p>
   <div class="seg kal-soort" role="radiogroup"><button type="button" class="on" data-ks="klaar">Volledig bedeeld</button><button type="button" data-ks="terug">Volle dozen terug</button></div>
   ${kalAantal("kalN", 1, a)}<div class="kal-voor" id="kalVoor"></div></div>`,
    '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="kalOk">Bevestigen</button>',
  );
  let r = "klaar";
  const o = () => {
    const l = kalLees("kalN", a);
    (($("#kalVoor").innerHTML = l
      ? r === "klaar"
        ? `<div><span>Nog in handen</span><b>${kalFmt(a - l)}</b><small>dozen</small></div><div><span>Bedeeld</span><b>${kalFmt(kalUiNa(t, l))}</b><small>dozen · +${(kalUiNa(t, l) - i) * s} punten</small></div>`
        : `<div><span>Nog in handen</span><b>${kalFmt(a - l)}</b><small>dozen</small></div><div><span>Terug in stock</span><b>+${kalFmt(l)}</b><small>geen punten</small></div>`
      : ""),
      ($("#kalOk").textContent = l ? (r === "klaar" ? `${kalDoos(l)} bedeeld` : `${kalDoos(l)} terug in stock`) : "Bevestigen"),
      ($("#kalOk").disabled = !l));
  };
  (document.querySelectorAll("[data-ks]").forEach(
    (l) =>
      (l.onclick = () => {
        ((r = l.dataset.ks), document.querySelectorAll("[data-ks]").forEach((d) => d.classList.toggle("on", d === l)), o());
      }),
  ),
    $("#kalN").addEventListener("input", o),
    o(),
    ($("#kalOk").onclick = () => {
      const l = kalLees("kalN", a);
      l && (closeModal(), kalBeweeg(e, r, l));
    }));
}
function kalLogForm(e) {
  const t = S.jaarleden.get(e);
  if (!t) return;
  const n = kalNaam(t),
    a = [...(t.kalLog || [])].reverse();
  modal(
    n,
    `<div class="stack" style="gap:14px"><div class="kal-voor"><div><span>In handen</span><b>${kalFmt(t.kalOpgehaald)}</b><small>dozen</small></div><div><span>Bedeeld</span><b>${kalFmt(kalAf(t))}</b><small>dozen</small></div></div>
   <div><div class="lbl" style="margin-bottom:6px">Geschiedenis</div>${a.length ? `<div class="kal-log">${a.map((o, l) => `<div><span class="kal-lt ${o.t}">${KAL_T[o.t] || o.t}</span><b>${o.t === "corr" && o.van && o.naar ? `in handen ${kalFmt(o.van.op)}→${kalFmt(o.naar.op)}, bedeeld ${kalFmt(o.van.ui)}→${kalFmt(o.naar.ui)}` : kalDoos(o.n) + (o.t === "terug" && o.rest ? ` (${kalRestTxt(o.rest)} over)` : "")}</b><span class="muted">${esc(kalDt(o.at))}${o.door ? " · " + esc(o.door) : ""}${o.reden ? " · " + esc(o.reden) : ""}</span></div>`).join("")}</div>` : '<div class="muted small">Nog geen bewegingen geregistreerd (aantallen van voor dit systeem).</div>'}</div>
   ${canWrite && !kalBeperkt() ? `<details class="kal-corr"><summary>Aantallen corrigeren</summary><div class="form" style="margin-top:10px">${fld("kcO", "In handen", `<input id="kcO" type="number" min="0" step="0.5" inputmode="numeric" value="${t.kalOpgehaald || 0}">`)}${fld("kcU", "Bedeeld", `<input id="kcU" type="number" min="0" step="1" inputmode="numeric" value="${t.kalUitgevoerd || 0}">`)}${fld("kcR", "Reden", '<input id="kcR" maxlength="120" placeholder="bv. telfout bij het meegeven">', "full")}<div class="full"><button type="button" class="btn" id="kcOk">Correctie bewaren</button></div></div></details>` : ""}</div>`,
    `${canWrite && !kalBeperkt() && a.length && a[0].van ? '<button class="btn" id="kalUndoB" style="margin-right:auto">Laatste ongedaan maken</button>' : ""}${ROL === "admin" ? `<button class="btn ghost danger" id="kalWeg"${t.kalOpgehaald || t.kalUitgevoerd ? ' disabled title="Zet eerst de aantallen op 0 (Aantallen corrigeren)."' : ""}${a.length && a[0].van ? "" : ' style="margin-right:auto"'}>Uit de lijst verwijderen</button>` : ""}<button class="btn primary" data-act="closeModal">Sluiten</button>`,
  );
  const i = $("#kalWeg");
  i &&
    (i.onclick = () =>
      confirmBox(`<b>${esc(n)}</b> uit de kalenderlijst van ${JAAR} verwijderen?`, "Verwijderen", async () => {
        const o = S.jaarleden.get(e);
        if (o) {
          try {
            (o.lidId
              ? await setJLid(e, { kalToegevoegd: !1, kalLog: [] })
              : (await write("jaarleden", e, null, { del: !0 }), S.jaarleden.delete(e)),
              toast(n + " staat niet meer in de lijst."));
          } catch (l) {
            toast("Verwijderen lukte niet: " + (l.message || l), !0);
          }
          ((dirty = !0), renderBody());
        }
      }));
  const s = $("#kalUndoB");
  s &&
    (s.onclick = () => {
      (closeModal(), kalUndo(e));
    });
  const r = $("#kcOk");
  r &&
    (r.onclick = () => {
      const o = Math.max(0, Math.round((parseFloat(String($("#kcO").value).replace(",", ".")) || 0) * 2) / 2),
        l = Math.max(0, Math.ceil((parseFloat(String($("#kcU").value).replace(",", ".")) || 0) - 1e-9)),
        d = $("#kcR").value.trim();
      if (o === (t.kalOpgehaald || 0) && l === (t.kalUitgevoerd || 0)) {
        closeModal();
        return;
      }
      (closeModal(), kalBeweeg(e, "corr", 0, { op: o, ui: l, reden: d }));
    });
}
function kalToevoegen() {
  const e = ctx(),
    t = kalStats(e),
    n = new Set(t.rows.map((u) => u.lidId)),
    a = e.leden
      .map((u) => ({
        id: u.id,
        n: naamVol(u).trim(),
        al: n.has(u.id),
        z: norm(u.voornaam + " " + u.naam + " " + u.naam + " " + u.voornaam),
      }))
      .sort((u, p) => u.n.localeCompare(p.n, "nl"));
  modal(
    "Persoon aan kalenderlijst toevoegen",
    `<div class="form">
   <div class="fld full kal-ac"><label for="kWie">Naam</label><input id="kWie" autocomplete="off" placeholder="Begin te typen…" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="kSug"><div class="kal-sug" id="kSug" role="listbox" hidden></div>
    <span class="help" id="kHelp">Kies een lid uit de lijst. Staat de persoon er niet in, typ dan gewoon de volledige naam.</span></div>
   <div class="fld full"><span class="lbl">Dozen meegeven</span>${kalAantal("kalN", 1, null)}</div><div class="err full" id="kErr"></div></div>`,
    '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="kOk">Toevoegen</button>',
  );
  let i = null,
    s = -1,
    r = [];
  const o = $("#kWie"),
    l = $("#kSug"),
    d = () => {
      const u = norm(o.value);
      ((r = u ? a.filter((p) => u.split(/\s+/).every((m) => p.z.includes(m))).slice(0, 8) : []),
        (s = r.length ? 0 : -1),
        (l.innerHTML =
          r
            .map(
              (p, m) =>
                `<button type="button" role="option" data-i="${m}" class="${m === s ? "on" : ""}">${esc(p.n)}${p.al ? ' <small class="muted">(staat al in de lijst)</small>' : ""}</button>`,
            )
            .join("") +
          (u && !r.some((p) => norm(p.n) === u)
            ? `<div class="kal-sug-n">Geen lid? Dan voeg je <b>${esc(o.value.trim())}</b> toe als niet-lid.</div>`
            : "")),
        (l.hidden = !u),
        o.setAttribute("aria-expanded", String(!!u)));
    },
    c = (u) => {
      ((i = u),
        (o.value = u.n),
        (l.hidden = !0),
        ($("#kHelp").innerHTML = u.al
          ? `<b>${esc(u.n)}</b> staat al in de lijst: de dozen worden bij hem of haar opgeteld.`
          : `Lid gekozen: <b>${esc(u.n)}</b>`));
    };
  (o.addEventListener("input", () => {
    ((i = null),
      ($("#kHelp").textContent = "Kies een lid uit de lijst. Staat de persoon er niet in, typ dan gewoon de volledige naam."),
      d());
  }),
    o.addEventListener("keydown", (u) => {
      if (l.hidden || !r.length) {
        u.key === "Enter" && (u.preventDefault(), $("#kOk").click());
        return;
      }
      u.key === "ArrowDown" || u.key === "ArrowUp"
        ? (u.preventDefault(),
          (s = (s + (u.key === "ArrowDown" ? 1 : -1) + r.length) % r.length),
          l.querySelectorAll("[data-i]").forEach((p, m) => p.classList.toggle("on", m === s)))
        : u.key === "Enter"
          ? (u.preventDefault(), s >= 0 && c(r[s]))
          : u.key === "Escape" && (l.hidden = !0);
    }),
    l.addEventListener("mousedown", (u) => {
      const p = u.target.closest("[data-i]");
      p && (u.preventDefault(), c(r[+p.dataset.i]));
    }),
    o.addEventListener("blur", () =>
      setTimeout(() => {
        l.hidden = !0;
      }, 120),
    ),
    setTimeout(() => o.focus(), 40),
    ($("#kOk").onclick = async () => {
      const u = o.value.trim(),
        p = kalLees("kalN");
      if (!i) {
        const _ = norm(u).split(/\s+/).sort().join(" "),
          A = a.find((P) => norm(P.n).split(/\s+/).sort().join(" ") === _);
        A && (i = A);
      }
      if (!u) {
        (($("#kErr").textContent = "Vul een naam in."), o.focus());
        return;
      }
      const m = i ? i.id : null,
        f = JAAR + "_" + (m || "x-" + slug(u)),
        g = S.jaarleden.get(f) || {};
      closeModal();
      const v = g.kalOpgehaald || 0,
        b = g.kalUitgevoerd || 0,
        x = [
          ...(g.kalLog || []),
          ...(p ? [{ t: "mee", n: p, at: new Date().toISOString(), door: ME_NAME || "", van: { op: v, ui: b } }] : []),
        ];
      (await write("jaarleden", f, {
        ...stripId(g),
        jaar: JAAR,
        lidId: m,
        naam: m ? "" : u,
        kal: !0,
        kalToegevoegd: !0,
        kalOpgehaald: v + p,
        kalUitgevoerd: b,
        kalLog: x,
      }),
        toast((m ? i.n : u) + " toegevoegd" + (p ? " met " + kalDoos(p) : "") + "."));
    }));
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-act]");
  t &&
    {
      kalLog: () => kalLogForm(t.dataset.id),
      kalUndo: () => {
        (($("#toast").hidden = !0), kalUndo(t.dataset.id));
      },
    }[t.dataset.act]?.();
});
{
  const e = document.createElement("style");
  ((e.textContent = `.kal-bezig{color:#1d4ed8!important;border-color:#93c5fd!important;background:#eff6ff!important}.kal-bezig:hover{background:#dbeafe!important}
.kal-klaar{color:#15803d!important;border-color:#86efac!important;background:#f0fdf4!important;cursor:default;pointer-events:none}.kal-bezig svg,.kal-klaar svg{width:15px;height:15px}.kal-bezig,.kal-klaar{min-width:112px;justify-content:center}`),
    document.head.appendChild(e));
}
ICON.undo = ICON.undo || '<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 010 12h-3"/>';
function kalTerug(e) {
  const t = S.jaarleden.get(e);
  if (!t || !canWrite) return;
  const n = kalNaam(t),
    a = t.kalOpgehaald || 0,
    i = t.kalUitgevoerd || 0,
    s = ctx().c.gewichten.kalenders,
    r = kalStats(ctx());
  if (!(a > 0)) return;
  const o = a;
  modal(
    "Dozen terugbrengen",
    `<div class="stack kal-dlg"><p style="margin:0"><b>${esc(n)}</b> heeft ${kalDoos(a)} in handen. Hoeveel dozen brengt ${esc(n.split(" ")[0])} terug?</p>
   ${kalAantal("kalN", a, o)}
   <div><div class="lbl" style="margin:4px 0 6px">Wat zit er nog in ${o > 1 ? "elke doos" : "de doos"}?</div><div class="seg kal-soort" role="radiogroup">${KAL_REST.map(([c, u], p) => `<button type="button" class="${p ? "" : "on"}" data-kr="${c}">${u}</button>`).join("")}</div></div>
   <div class="kal-voor" id="kalVoor"></div></div>`,
    '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="kalOk">Terugbrengen</button>',
  );
  let l = 1;
  const d = () => {
    const c = kalLees("kalN", o),
      u = Math.round(Math.min(c, a) * l * 100) / 100,
      p = l < 1 ? Math.ceil(Math.min(c, a) - 1e-9) : 0;
    (($("#kalVoor").innerHTML = c
      ? `<div><span>Nog in handen</span><b>${kalFmt(Math.max(0, a - c))}</b><small>dozen</small></div><div><span>Terug in stock</span><b>+${kalFmt(u)}</b><small>dozen (nu ${kalFmt(r.stock)})</small></div>${p ? `<div><span>Bedeeld</span><b>${kalFmt(i + p)}</b><small>+${kalFmt(p * s)} punten</small></div>` : ""}`
      : ""),
      ($("#kalOk").textContent = c ? `${kalDoos(c)} terugbrengen` : "Terugbrengen"),
      ($("#kalOk").disabled = !c));
  };
  (document.querySelectorAll("[data-kr]").forEach(
    (c) =>
      (c.onclick = () => {
        ((l = Number(c.dataset.kr)), document.querySelectorAll("[data-kr]").forEach((u) => u.classList.toggle("on", u === c)), d());
      }),
  ),
    $("#kalN").addEventListener("input", d),
    d(),
    ($("#kalOk").onclick = () => {
      const c = kalLees("kalN", o);
      c && (closeModal(), kalBeweeg(e, "terug", Math.min(c, a), { rest: l }));
    }));
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-kal-terug]");
  t && (e.preventDefault(), kalTerug(t.dataset.kalTerug));
});
function kalUiNa(e, t) {
  const n = Number(e.kalUitgevoerd) || 0,
    a = e.kalAfExact != null ? Number(e.kalAfExact) : n;
  return Math.max(n, Math.ceil(Math.round((a + t) * 100) / 100 - 1e-9));
}
{
  const e = modal;
  modal = function () {
    const t = e.apply(this, arguments);
    {
      const n = () => {
        const a = document.activeElement;
        a && a.classList && a.classList.contains("kal-pn") && a.blur();
      };
      (setTimeout(n, 0), setTimeout(n, 120));
    }
    return t;
  };
}
{
  const e = document.createElement("style");
  ((e.textContent =
    ".kal-pick .kal-pn:focus,.kal-pick .kal-pn:focus-visible{outline:none!important;box-shadow:none!important}.kal-pick:focus-within{border-color:var(--ink)}"),
    document.head.appendChild(e));
}
const KAL_TH = { ...KAL_T, over: "Overgedragen", overin: "Overgenomen" };
function kalHistPanel() {
  const e = norm(UI.kalHQ || ""),
    t = UI.kalHN || 25,
    n = [];
  for (const s of S.jaarleden.values()) {
    if (s.jaar !== JAAR || !s.kal) continue;
    const r = (() => {
      const o = s.lidId && S.leden.get(s.lidId);
      return o ? [o.naam, o.voornaam].filter(Boolean).join(" ") : kalNaam(s);
    })();
    for (const o of s.kalLog || []) n.push({ j: s, n: r, l: o });
  }
  n.sort((s, r) => String(r.l.at || "").localeCompare(String(s.l.at || "")));
  const a = e
      ? n.filter((s) =>
          e.split(/\s+/).every((r) => norm([s.n, KAL_TH[s.l.t] || s.l.t, s.l.door, s.l.reden].filter(Boolean).join(" ")).includes(r)),
        )
      : n,
    i = (s) =>
      s.t === "corr" && s.van && s.naar
        ? `in handen ${kalFmt(s.van.op)}→${kalFmt(s.naar.op)}, bedeeld ${kalFmt(s.van.ui)}→${kalFmt(s.naar.ui)}`
        : kalDoos(Number(s.n) || 0) + (s.t === "terug" && s.rest ? ` (${kalRestTxt(s.rest)} over)` : "");
  return `<div class="panel kal-hist"><div class="panel-h"><h2>Historiek</h2><span class="pill neutral">${n.length}</span></div>
   <div class="kal-hq"><label class="search-field"><span class="sr-only">Zoek op lid of beweging</span>${ic("search")}<input type="search" id="kalHQ" placeholder="Zoek op lid of beweging" value="${esc(UI.kalHQ || "")}" autocomplete="off"></label></div>
   <div class="tw"><table class="kal-t kal-ht"><thead><tr><th>Wanneer</th><th>Lid</th><th>Wat</th><th>Dozen</th><th>Door</th></tr></thead><tbody>
   ${
     a
       .slice(0, t)
       .map(
         ({ j: s, n: r, l: o }) =>
           `<tr><td class="muted" style="white-space:nowrap">${esc(kalDt(o.at))}</td><td><button type="button" class="kr-link" data-act="kalLog" data-id="${esc(s.id)}"><b>${esc(r)}</b></button></td><td><span class="kal-lt ${esc(o.t)}">${KAL_TH[o.t] || esc(o.t)}</span></td><td>${i(o)}${o.reden ? `<div class="muted small">${esc(o.reden)}</div>` : ""}</td><td class="muted">${esc(o.door || "")}</td></tr>`,
       )
       .join("") || '<tr><td colspan="5" class="empty">Geen bewegingen gevonden.</td></tr>'
   }
   </tbody></table></div>${a.length > t ? `<div style="padding:12px 16px"><button type="button" class="btn ghost sm" data-kalhn="1">Toon meer (${a.length - t} verborgen)</button></div>` : ""}</div>`;
}
viewHook("kalenders", { na: () => kalHistPanel() });
{
  let e = 0;
  document.addEventListener("input", (t) => {
    t.target.id === "kalHQ" &&
      ((UI.kalHQ = t.target.value),
      (UI.kalHN = 25),
      clearTimeout(e),
      (e = setTimeout(() => {
        const n = t.target.selectionStart;
        renderBody();
        setTimeout(() => {
          const a = document.getElementById("kalHQ");
          if (a) {
            a.focus();
            try {
              a.setSelectionRange(n, n);
            } catch {}
          }
        });
      }, 200)));
  });
}
document.addEventListener("click", (e) => {
  e.target.closest("[data-kalhn]") && ((UI.kalHN = (UI.kalHN || 25) + 100), renderBody());
});
{
  const e = document.createElement("style");
  ((e.textContent = `.kal-hist{margin-top:16px}.kal-hq{padding:10px 16px 8px}.kal-hq .search-field{max-width:420px}.kal-ht td{vertical-align:top}
@media(max-width:640px){.kal-ht thead{display:none}.kal-ht,.kal-ht tbody,.kal-ht tr,.kal-ht td{display:block;width:auto}.kal-ht tr{padding:10px 14px;border-bottom:1px solid var(--line)}.kal-ht td{padding:2px 0!important;border:0!important}}`),
    document.head.appendChild(e));
}
function spBetHtml(e) {
  const t = ctx(),
    n = spKoppel(t),
    a = n.per.get(e),
    i = S.sponsors.get(e) || {},
    s = a ? a.L : [];
  return `<div class="full sp-bet"><div class="sp-bet-h"><b>Betalingen ${JAAR}</b><span class="muted small">${eur(a ? a.som : 0)} van ${eur(num(i.bedrag))}</span></div>
  ${s.length ? `<div class="sp-bet-l">${s.map((r) => `<div class="sp-bet-r"><span class="grow" style="min-width:0"><span class="trunc"><b>${eur(r.bedrag)}</b> · ${fmtDate(r.datum)} · ${esc(r.partij || "")}</span><span class="muted small trunc">${esc(r.mededeling || "")} · <span class="sp-hoe ${r._hoe}">${r._hoe === "manueel" ? "manueel toegewezen" : r._hoe === "online" ? "via de inschrijfpagina" : r._hoe === "factuur" ? "via de factuur" : "automatisch herkend"}</span></span></span>${canWrite && r._hoe !== "online" && r._hoe !== "factuur" ? `<button type="button" class="btn sm ghost" data-spweg="${esc(r.id)}" title="${r._hoe === "manueel" ? "Toewijzing ongedaan maken" : "Hoort niet bij deze sponsor"}">Loskoppelen</button>` : ""}</div>`).join("")}</div>` : '<div class="muted small">Nog geen betaling gevonden.</div>'}
  ${
    canWrite
      ? `<div class="sp-bet-add"><select id="spBetSel" class="sel" aria-label="Transactie toewijzen"><option value="">Transactie toewijzen…</option>${spKandidaten(
          e,
        )
          .map(
            (r) =>
              `<option value="${esc(r.id)}">${esc(fmtDate(r.datum) + " · " + eur(r.bedrag) + " · " + (r.partij || "") + (r.mededeling ? " · " + r.mededeling : "")).slice(0, 110)}</option>`,
          )
          .join("")}</select><button type="button" class="btn sm" id="spBetOk">Toewijzen</button></div>`
      : ""
  }</div>`;
}
function spKandidaten(e) {
  const t = ctx(),
    n = spKoppel(t),
    a = S.sponsors.get(e) || {},
    i = new Set();
  for (const s of n.per.values()) s.L.forEach((r) => i.add(r.id));
  return t.boek
    .filter((s) => s.richting !== "uit" && !i.has(s.id) && s.categorie !== "Lidgeld")
    .sort(
      (s, r) =>
        (r.categorie === "Sponsoring") - (s.categorie === "Sponsoring") ||
        (Math.abs(r.bedrag - num(a.bedrag)) < 0.01) - (Math.abs(s.bedrag - num(a.bedrag)) < 0.01) ||
        String(r.datum).localeCompare(String(s.datum)),
    )
    .slice(0, 150);
}
async function spZetBoeking(e, t) {
  const n = S.boekingen.get(e);
  if (!n) return;
  const a = { ...stripId(n), sponsorId: t };
  (S.boekingen.set(e, { ...a, id: e }), (dirty = !0), await write("boekingen", e, a), (dirty = !0));
}
function spBetVernieuw(e) {
  const t = $(".sp-bet");
  t && ((t.outerHTML = spBetHtml(e)), spBetBind(e));
}
function spBetBind(e) {
  const t = $("#spBetOk");
  (t &&
    (t.onclick = async () => {
      const n = $("#spBetSel").value;
      if (!n) {
        toast("Kies eerst een transactie.", !0);
        return;
      }
      (await spZetBoeking(n, e), toast("Transactie toegewezen aan " + spNaam(S.sponsors.get(e)) + "."), spBetVernieuw(e));
    }),
    $$("[data-spweg]").forEach(
      (n) =>
        (n.onclick = async () => {
          const a = S.boekingen.get(n.dataset.spweg);
          a && (await spZetBoeking(a.id, a.sponsorId && a.sponsorId !== "-" ? "" : "-"), toast("Losgekoppeld."), spBetVernieuw(e));
        }),
    ));
}
function spToewijzen(e) {
  const t = S.boekingen.get(e);
  if (!t) return;
  const n = ctx(),
    a = norm((t.mededeling || "") + " " + (t.partij || "")).replace(/[^a-z0-9]+/g, " "),
    i = a.split(" "),
    s = a.replace(/ /g, ""),
    r = [...S.sponsors.values()]
      .map((o) => ({ s: o, sc: spScore(spToks(o), a, i, s) + (Math.abs(num(o.bedrag) - t.bedrag) < 0.01 ? 3 : 0) }))
      .sort((o, l) => l.sc - o.sc || spNaam(o.s).localeCompare(spNaam(l.s), "nl"));
  (modal(
    "Betaling toewijzen",
    `<div class="stack" style="gap:12px"><div class="kv-b"><b>${eur(t.bedrag)}</b> · ${fmtDate(t.datum)} · ${esc(t.partij || "")}<div class="muted small">${esc(t.mededeling || "")}</div></div>
   <div class="fld"><label for="spTw">Sponsor</label><select id="spTw" class="sel">${r.map((o) => `<option value="${esc(o.s.id)}">${esc(spNaam(o.s))}${o.s.weergave && o.s.bedrijf ? " (" + esc(o.s.bedrijf) + ")" : ""} · ${eur(num(o.s.bedrag))}</option>`).join("")}</select></div>
   <label class="sp-nat"><input type="checkbox" id="spGeen"><span><b>Geen sponsorbetaling</b><small>Deze transactie hoort bij geen enkele sponsor en verschijnt hier niet meer.</small></span></label></div>`,
    '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="spTwOk">Bewaren</button>',
  ),
    ($("#spGeen").onchange = (o) => {
      $("#spTw").disabled = o.target.checked;
    }),
    ($("#spTwOk").onclick = async () => {
      const o = $("#spGeen").checked,
        l = o ? "-" : $("#spTw").value;
      (closeModal(),
        await spZetBoeking(e, l),
        toast(o ? "Aangeduid als geen sponsorbetaling." : "Toegewezen aan " + spNaam(S.sponsors.get(l)) + "."));
    }));
}
ROUTES.some((e) => e[0] === "herinneringen") || ROUTES.push(["herinneringen", "Herinneringen"]);
const HR_DEF = { aan: !0, ontvangers: "", dagen: 5, uur: 8, soorten: [] },
  hrCfg = () => ({ ...HR_DEF, ...(S.config.get("herinneringen") || {}) });
VIEWS.herinneringen = () => ({
  title: "Instellingen",
  sub: "Herinneringen",
  body() {
    const e = hrCfg(),
      t = canWrite ? "" : " disabled",
      n = todayISO(),
      a = [...S.vergaderingen.values()]
        .filter((s) => s.datum && s.datum >= n && (!e.soorten.length || e.soorten.includes(s.soort || "Andere")))
        .sort((s, r) => s.datum.localeCompare(r.datum))
        .slice(0, 5),
      i = (s) => {
        const [r, o, l] = s.datum.split("-").map(Number),
          d = new Date(r, o - 1, l - e.dagen, 12),
          c = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
        return c < n ? "vandaag of morgen" : agLang(c) + " om " + e.uur + "u";
      };
    return (
      instTabs("herinneringen") +
      `<div class="grid g2" style="align-items:start">
  <form class="panel" id="fHr"><div class="panel-h"><h2>Herinnering vergaderingen</h2></div><div class="panel-b"><div class="form">
    <label class="sp-nat full" for="hrAan"><input type="checkbox" id="hrAan"${e.aan ? " checked" : ""}${t}><span><b>Herinneringsmail versturen</b><small>Automatisch een mail met datum, uur, locatie en agenda vóór elke vergadering in de agenda.</small></span></label>
    ${fld("hrAanW", "Extra ontvangers", `<input id="hrAanW" value="${esc(e.ontvangers)}" placeholder="leeg laten = enkel de bestuursleden"${t}>`, "full")}<p class="muted small full" style="margin:-6px 0 0">Elk bestuurslid uit de ledenlijst krijgt de mail op zijn eigen adres, met knoppen om aanwezig of verontschuldigd aan te duiden (ook zonder account). Vul hier enkel extra ontvangers in.</p>
    <span class="help full muted small" style="margin-top:-6px;color:var(--muted)">Meerdere adressen scheid je met een komma.</span>
    ${fld("hrDagen", "Hoeveel dagen vooraf", `<select id="hrDagen" class="sel"${t}>${[1, 2, 3, 4, 5, 6, 7, 10, 14].map((s) => `<option value="${s}"${s === Number(e.dagen) ? " selected" : ""}>${s} ${s === 1 ? "dag" : "dagen"}</option>`).join("")}</select>`)}
    ${fld("hrUur", "Op welk uur", `<select id="hrUur" class="sel"${t}>${[6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20].map((s) => `<option value="${s}"${s === Number(e.uur) ? " selected" : ""}>${s}u00</option>`).join("")}</select>`)}
    <div class="fld full"><span class="lbl">Voor welke vergaderingen</span><div class="hr-soorten">${VG_SOORT.map((s) => `<label><input type="checkbox" name="hrS" value="${esc(s)}"${!e.soorten.length || e.soorten.includes(s) ? " checked" : ""}${t}>${esc(s)}</label>`).join("")}</div></div>
    ${canWrite ? '<div class="full bar"><button class="btn primary" type="button" id="hrOk">Bewaren</button><button class="btn" type="button" id="hrTest">Voorbeeld naar mezelf sturen</button></div>' : ""}
  </div></div></form>
  <div class="panel"><div class="panel-h"><h2>Volgende herinneringen</h2></div>${
    e.aan
      ? a.length
        ? `<div class="list">${a
            .map(
              (
                s,
              ) => `<div class="li" style="display:block;padding:12px 16px"><div><b>${esc(s.titel || s.soort || "Vergadering")}</b> <span class="muted small">${esc(agLang(s.datum))}${s.uur ? " om " + esc(s.uur) : ""}</span></div>
     <div class="muted small">${s.herinnerdVoor === s.datum ? "✓ Herinnering verstuurd" : "Herinnering op " + esc(i(s))}</div></div>`,
            )
            .join("")}</div>`
        : '<div class="empty">Geen komende vergaderingen in de agenda.</div>'
      : '<div class="empty">Herinneringen staan uit.</div>'
  }</div></div>`
    );
  },
});
async function hrBewaar() {
  const e = $("#hrAanW")
      .value.split(/[,;\s]+/)
      .map((i) => i.trim())
      .filter(Boolean),
    t = e.filter((i) => !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(i));
  if (t.length) {
    toast("Geen geldig e-mailadres: " + t.join(", "), !0);
    return;
  }
  const n = $$('input[name="hrS"]'),
    a = n.filter((i) => i.checked).map((i) => i.value);
  if (!a.length) {
    toast("Kies minstens één soort vergadering.", !0);
    return;
  }
  (await write("config", "herinneringen", {
    ...stripId(S.config.get("herinneringen") || {}),
    aan: $("#hrAan").checked,
    ontvangers: e.join(", "),
    dagen: Number($("#hrDagen").value),
    uur: Number($("#hrUur").value),
    soorten: a.length === n.length ? [] : a,
  }),
    toast("Herinneringen bewaard."));
}
async function hrTest(e) {
  e.disabled = !0;
  try {
    const t = await api("/api/mail?f=herinnering-test", { method: "POST", body: "{}" });
    toast("Voorbeeld verstuurd naar " + t.aan + ".");
  } catch (t) {
    toast(t.message, !0);
  } finally {
    e.disabled = !1;
  }
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("#hrOk,#hrTest");
  t && (t.id === "hrOk" ? hrBewaar() : hrTest(t));
});
function paarVoorstel(e, t) {
  if (!(t > 0)) return [];
  const n = (s) => norm(s.partij || "").replace(/[^a-z0-9]/g, ""),
    a = [],
    i = e.filter((s) => s.bedrag > 0 && s.bedrag < t - 0.005);
  for (let s = 0; s < i.length; s++)
    for (let r = s + 1; r < i.length; r++) {
      const o = i[s],
        l = i[r];
      if (Math.abs(o.bedrag + l.bedrag - t) >= 0.005) continue;
      const d = Math.abs(new Date(o.datum + "T12:00") - new Date(l.datum + "T12:00")) / 864e5;
      if (d > 31) continue;
      const c = n(o) && n(o) === n(l);
      a.push({ bs: [o, l].sort((u, p) => String(u.datum).localeCompare(String(p.datum))), zelfde: c, dd: d });
    }
  return a.sort((s, r) => r.zelfde - s.zelfde || s.dd - r.dd).slice(0, 3);
}
(COLS.includes("facturen") || (COLS.push("facturen"), (S.facturen = new Map())),
  ROUTES.some((e) => e[0] === "facturen") || ROUTES.push(["facturen", "Facturen"]));
{
  const e = NAV.find((t) => t.id === "boekhouding");
  if (e && !e.items.some((t) => t[0] === "facturen")) {
    const t = e.items.findIndex((n) => n[0] === "boekingen");
    e.items.splice(t < 0 ? 1 : t + 1, 0, ["facturen", "Facturen"]);
  }
}
(typeof BOEK_ROUTES < "u" && BOEK_ROUTES.add("facturen"),
  (LOG_TYPE.facturen = "Factuur"),
  (ICON.facturen = '<path d="M7 3h8l4 4v14H7z"/><path d="M15 3v4h4M10 11h6M10 14.5h6M10 18h3.5"/>'),
  (ICON.check = ICON.check || '<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  (ICON.tandwiel =
    '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'));
const FC = { f: "alle", q: "", jaar: "alle" },
  FC_DEF = {
    btwPlichtig: !1,
    voorvoegsel: "F",
    creditVoorvoegsel: "C",
    start: {},
    vervaldagen: 30,
    bic: "ARSPBE22",
    adres: "",
    kbo: "",
    email: "",
    telefoon: "",
    website: "vbha.be",
    voettekst: "",
    kopie: "",
    mailOnderwerp: "",
    mailTekst: "",
    herinnering: { aan: !1, dagenNaVerval: 7, interval: 14, max: 2 },
  },
  FC_VW =
    "Betaalbaar binnen {termijn} dagen na factuurdatum, door overschrijving met de vermelde gestructureerde mededeling. Bij niet-betaling op de vervaldag is van rechtswege en zonder voorafgaande ingebrekestelling een verwijlintrest verschuldigd volgens de wet van 2 augustus 2002 betreffende de bestrijding van de betalingsachterstand bij handelstransacties, vermeerderd met een forfaitaire schadevergoeding van € 40. Klachten over deze factuur worden schriftelijk gemeld binnen 8 dagen na ontvangst.",
  fcCfg = () => {
    const e = S.config.get("facturen") || {};
    return { ...FC_DEF, ...e, herinnering: { ...FC_DEF.herinnering, ...(e.herinnering || {}) } };
  },
  fcMag = () => ROL === "admin" || ROL === "boekhouder",
  fcOgm = (e) => (e && e.length === 12 ? `+++${e.slice(0, 3)}/${e.slice(3, 7)}/${e.slice(7)}+++` : "");
function fcTot(e) {
  const t = {};
  let n = 0;
  for (const i of e.lijnen || []) {
    const s = r2(num(i.aantal) * num(i.prijs)),
      r = num(i.btw);
    ((n += s), r && (t[r] = (t[r] || 0) + (s * r) / 100));
  }
  const a = Object.entries(t)
    .map(([i, s]) => ({ tarief: Number(i), bedrag: r2(s) }))
    .sort((i, s) => i.tarief - s.tarief);
  return ((n = r2(n)), { excl: n, btw: a, totaal: r2(n + a.reduce((i, s) => i + s.bedrag, 0)) });
}
function fcHoort(e, t) {
  if (!e || e.richting === "uit") return !1;
  if (e.factuurId) return e.factuurId === t.id;
  if (!t.nr) return !1;
  const n = String(e.mededeling || "");
  if (t.ogm && n.replace(/\D/g, "").includes(t.ogm)) return !0;
  const a = new RegExp(
    "(^|[^A-Z0-9])" +
      String(t.nr)
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, "") +
      "($|[^0-9])",
  );
  return a.test(n.toUpperCase().replace(/\s+/g, "")) || a.test(n.toUpperCase());
}
function fcBetaal(e) {
  const t = r2(fcTot(e).totaal + (e.aanmaning ? num(e.aanmaning.kosten) : 0)),
    n = [...S.boekingen.values()].filter((o) => fcHoort(o, e));
  let a = n.reduce((o, l) => o + num(l.bedrag), 0);
  const i = e.betaling && e.betaling.status === "SUCCEEDED" ? num(e.betaling.bedrag) : 0;
  (i && !n.some((o) => Math.abs(o.bedrag - i) < 0.01) && (a += i), (a = r2(a)));
  const s = !!e.betaaldManueel || (t > 0 && a >= t - 0.005),
    r =
      n
        .map((o) => o.datum)
        .sort()
        .pop() ||
      (e.betaling && e.betaling.betaaldOp ? String(e.betaling.betaaldOp).slice(0, 10) : null) ||
      (e.betaaldManueel && e.betaaldManueel.op) ||
      null;
  return { totaal: t, ontvangen: a, open: r2(Math.max(0, t - a)), betaald: s, laatst: r, L: n, online: i };
}
function fcStatus(e) {
  if (!e.nr) return "concept";
  if (e.type === "credit") return "credit";
  if (e.status === "gecrediteerd") return "gecrediteerd";
  const t = fcBetaal(e);
  return t.betaald ? "betaald" : e.vervaldatum && e.vervaldatum < todayISO() ? "vervallen" : t.ontvangen > 0 ? "deels" : "open";
}
const FC_ST = {
    concept: ["neutral", "Concept"],
    open: ["info", "Open"],
    deels: ["warn", "Deels betaald"],
    vervallen: ["nok", "Vervallen"],
    betaald: ["ok", "✓ Betaald"],
    gecrediteerd: ["neutral", "Gecrediteerd"],
    credit: ["neutral", "Creditnota"],
  },
  fcPill = (e) => `<span class="pill ${FC_ST[e][0]}">${FC_ST[e][1]}</span>`,
  fcLijst = () =>
    [...S.facturen.values()].sort(
      (e, t) =>
        !e.nr - !t.nr ||
        String(t.datum || "").localeCompare(String(e.datum || "")) ||
        (t.seq || 0) - (e.seq || 0) ||
        String(t.aangemaakt || "").localeCompare(String(e.aangemaakt || "")),
    ),
  fcNaam = (e) => (e.klant && e.klant.naam) || "(geen klant)";
VIEWS.facturen = () => ({
  title: "Facturen",
  sub: "Facturen en creditnota's met automatische opvolging van de betalingen",
  actions: fcMag()
    ? `<button class="btn primary" data-fc="nieuw">${ic("plus")}Nieuwe factuur</button><button class="btn iconbtn" data-fc="instel" title="Instellingen facturatie" aria-label="Instellingen facturatie">${ic("instellingen")}</button>`
    : "",
  body() {
    const e = fcLijst(),
      t = new Map(e.map((g) => [g.id, fcStatus(g)])),
      n = [...new Set(e.map((g) => String(g.datum || "").slice(0, 4)).filter(Boolean))].sort().reverse(),
      a = e.filter((g) => g.type !== "credit" && g.nr && t.get(g.id) !== "gecrediteerd"),
      i = a.filter((g) => ["open", "deels", "vervallen"].includes(t.get(g.id))),
      s = i.reduce((g, v) => g + fcBetaal(v).open, 0),
      r = i.filter((g) => t.get(g.id) === "vervallen"),
      o = r.reduce((g, v) => g + fcBetaal(v).open, 0),
      l = String(new Date().getFullYear()),
      d = a.filter((g) => String(g.datum).startsWith(l)).reduce((g, v) => g + fcTot(v).totaal, 0),
      c = e.filter((g) => !g.nr).length,
      u = norm(FC.q);
    let p = e.filter((g) => {
      const v = t.get(g.id);
      return !(
        (FC.f === "concept" && v !== "concept") ||
        (FC.f === "open" && !["open", "deels", "vervallen"].includes(v)) ||
        (FC.f === "vervallen" && v !== "vervallen") ||
        (FC.f === "betaald" && v !== "betaald") ||
        (FC.f === "credit" && !(v === "credit" || v === "gecrediteerd")) ||
        (FC.jaar !== "alle" && !String(g.datum || "").startsWith(FC.jaar)) ||
        (u &&
          !norm(
            [
              g.nr,
              fcOgm(g.ogm),
              g.ogm,
              fcNaam(g),
              g.klant && g.klant.contact,
              g.klant && g.klant.email,
              g.referentie,
              ...(g.lijnen || []).map((b) => b.omschrijving),
              String(fcTot(g).totaal),
            ].join(" "),
          ).includes(u))
      );
    });
    const m = (g, v, b) =>
        `<button type="button" class="fc-chip${FC.f === g ? " on" : ""}" data-fc="filter" data-v="${g}">${v}${b != null ? ` <span>${b}</span>` : ""}</button>`,
      f = (g) => {
        const v = t.get(g.id),
          b = fcTot(g),
          x = g.nr && g.type !== "credit" ? fcBetaal(g) : null;
        return { s: v, T: b, b: x };
      };
    return `<div class="tiles"><div class="tile"><span class="lbl">Openstaand</span><span class="val">${eur(s)}</span></div>
   <div class="tile"><span class="lbl">Vervallen</span><span class="val${o > 0 ? " out" : ""}">${eur(o)}</span></div>
   <div class="tile"><span class="lbl">Gefactureerd ${l}</span><span class="val">${eur(d)}</span></div>
   <div class="tile"><span class="lbl">Concepten</span><span class="val">${c}</span></div></div>
  <div class="bar fc-bar"><div class="search">${ic("search")}<input id="fcQ" placeholder="Zoek op nummer, klant, mededeling of bedrag" value="${esc(FC.q)}" autocomplete="off"></div>
   ${n.length > 1 ? `<select class="sel" id="fcJaar" aria-label="Jaar"><option value="alle">Alle jaren</option>${n.map((g) => `<option${FC.jaar === g ? " selected" : ""}>${g}</option>`).join("")}</select>` : ""}
   <div class="seg" role="group" aria-label="Filter facturen">${[
     ["alle", "Alle"],
     ["open", "Openstaand"],
     ["vervallen", "Vervallen"],
     ["betaald", "Betaald"],
     ["concept", "Concepten"],
     ["credit", "Creditnota's"],
   ]
     .map(([g, v]) => `<button type="button" data-fc="filter" data-v="${g}" class="${FC.f === g ? "on" : ""}">${v}</button>`)
     .join("")}</div></div>
  <div class="panel">${
    p.length
      ? `
   <div class="mlist" role="list">${p
     .map((g) => {
       const { s: v, T: b, b: x } = f(g);
       return `<button type="button" class="ml-row" role="listitem" data-fc="open" data-id="${esc(g.id)}"><span class="ml-m"><span class="ml-n"><b>${esc(fcNaam(g))}</b></span>
     <span class="ml-s">${g.nr ? esc(g.nr) : "concept"}<span class="ml-dot">·</span>${eur(b.totaal)}${g.datum ? '<span class="ml-dot">·</span>' + fmtDate(g.datum) : ""}</span></span><span class="ml-r">${fcPill(v)}</span><span class="ml-chev" aria-hidden="true">›</span></button>`;
     })
     .join("")}</div>
   <div class="tw dsk-only"><table class="rcards fc-tab"><thead><tr><th>Nummer</th><th>Datum</th><th>Klant</th><th>Vervaldatum</th><th class="num">Bedrag</th><th class="num">Open</th><th>Status</th></tr></thead><tbody>
   ${p
     .map((g) => {
       const { s: v, T: b, b: x } = f(g);
       return `<tr class="click" data-fc="open" data-id="${esc(g.id)}"><td class="nowrap"><b>${g.nr ? esc(g.nr) : '<span class="muted">concept</span>'}</b>${g.ogm ? `<div class="muted small mono">${esc(fcOgm(g.ogm))}</div>` : ""}</td>
     <td class="nowrap">${fmtDate(g.datum)}</td><td><b>${esc(fcNaam(g))}</b>${(g.lijnen || [])[0] ? `<div class="muted small trunc">${esc(g.lijnen[0].omschrijving || "")}</div>` : ""}</td>
     <td class="nowrap${v === "vervallen" ? " out" : ""}">${g.type === "credit" ? "" : fmtDate(g.vervaldatum)}</td><td class="num nowrap">${g.type === "credit" ? "−" : ""}${eur(b.totaal)}</td><td class="num nowrap">${x && !x.betaald && v !== "gecrediteerd" ? eur(x.open) : ""}</td><td>${fcPill(v)}</td></tr>`;
     })
     .join("")}</tbody></table></div>`
      : `<div class="empty">${e.length ? "Geen facturen gevonden." : `Nog geen facturen.${fcMag() ? `<div style="margin-top:12px"><button class="btn primary" data-fc="nieuw">${ic("plus")}Eerste factuur maken</button></div>` : ""}`}</div>`
  }</div>`;
  },
});
function fcDetail(e) {
  const t = S.facturen.get(e);
  if (!t) return;
  if (!t.nr) return fcEdit(t);
  const n = fcStatus(t),
    a = fcTot(t),
    i = t.type === "credit" ? null : fcBetaal(t),
    s = t.klant || {},
    r = t.type === "credit",
    o = fcMag(),
    l = r && t.factuurId ? S.facturen.get(t.factuurId) : null,
    d = t.creditId ? S.facturen.get(t.creditId) : null,
    c =
      i && !i.betaald && n !== "gecrediteerd"
        ? [...S.boekingen.values()]
            .filter((p) => p.richting !== "uit" && !p.factuurId && !i.L.includes(p))
            .sort(
              (p, m) =>
                (Math.abs(m.bedrag - i.open) < 0.01) - (Math.abs(p.bedrag - i.open) < 0.01) ||
                String(m.datum).localeCompare(String(p.datum)),
            )
            .slice(0, 400)
        : [],
    u = (t.verzonden || []).slice().reverse();
  modal(
    (r ? "Creditnota " : "Factuur ") + t.nr,
    `<div class="fc-det">
   <div class="fc-dh"><div><div class="fc-dk">${esc(s.naam || "")}</div><div class="muted small">${[s.contact, s.email].filter(Boolean).map(esc).join(" · ")}</div></div><div>${fcPill(n)}</div></div>
   <dl class="kv fc-kv"><dt>${r ? "Datum" : "Factuurdatum"}</dt><dd>${fmtDate(t.datum)}</dd>${r ? "" : `<dt>Vervaldatum</dt><dd class="${n === "vervallen" ? "out" : ""}">${fmtDate(t.vervaldatum)}</dd>`}
    <dt>Bedrag</dt><dd><b>${eur(a.totaal)}</b>${a.btw.length ? ` <span class="muted small">(${eur(a.excl)} excl. btw)</span>` : ""}</dd>
    ${t.ogm ? `<dt>Mededeling</dt><dd><span class="mono">${esc(fcOgm(t.ogm))}</span> <button type="button" class="btn sm ghost" data-fc="kopie" data-v="${esc(fcOgm(t.ogm))}" title="Kopiëren">${ic("copy")}</button></dd>` : ""}
    ${t.categorie ? `<dt>Categorie</dt><dd>${esc(t.categorie)}</dd>` : ""}${t.referentie ? `<dt>Referentie</dt><dd>${esc(t.referentie)}</dd>` : ""}
    ${l ? `<dt>Betreft</dt><dd><a href="#" data-fc="open" data-id="${esc(l.id)}">Factuur ${esc(l.nr)}</a></dd>` : ""}${d ? `<dt>Gecrediteerd</dt><dd><a href="#" data-fc="open" data-id="${esc(d.id)}">Creditnota ${esc(d.nr)}</a></dd>` : ""}</dl>
   <div class="fc-lijnen">${(t.lijnen || []).map((p) => `<div><span>${esc(p.omschrijving || "")}${num(p.aantal) !== 1 ? ` <span class="muted">× ${esc(String(p.aantal).replace(".", ","))}</span>` : ""}</span><b>${eur(r2(num(p.aantal) * num(p.prijs)))}</b></div>`).join("")}</div>
   ${
     i
       ? `<div class="fc-sec"><h4>Betalingen</h4>${
           i.L.length || i.online || t.betaaldManueel
             ? `<div class="fc-bl">${i.L.map((p) => `<div><span><b>${eur(p.bedrag)}</b> · ${fmtDate(p.datum)} · ${esc(p.partij || "")}<span class="muted small"> ${esc(p.mededeling || "")}${p.factuurId ? " · manueel toegewezen" : ""}</span></span>${o && p.factuurId ? `<button type="button" class="btn sm ghost" data-fc="loskoppel" data-id="${esc(p.id)}" data-f="${esc(e)}">Loskoppelen</button>` : ""}</div>`).join("")}
      ${i.online && !i.L.some((p) => Math.abs(p.bedrag - i.online) < 0.01) ? `<div><span><b>${eur(i.online)}</b> · online met Bancontact${t.betaling.betaaldOp ? " op " + fmtDate(String(t.betaling.betaaldOp).slice(0, 10)) : ""}</span></div>` : ""}
      ${t.betaaldManueel ? `<div><span>Manueel als betaald aangeduid op ${fmtDate(t.betaaldManueel.op)}${t.betaaldManueel.opmerking ? " · " + esc(t.betaaldManueel.opmerking) : ""}</span>${o ? `<button type="button" class="btn sm ghost" data-fc="onbetaald" data-id="${esc(e)}">Ongedaan maken</button>` : ""}</div>` : ""}</div>`
             : `<div class="muted small">Nog geen betaling ontvangen. Overschrijvingen met de mededeling ${esc(fcOgm(t.ogm) || t.nr)} worden automatisch herkend bij de bankimport.</div>`
         }
     ${i.ontvangen > 0 && !i.betaald ? `<div class="small" style="margin-top:6px">Nog open: <b>${eur(i.open)}</b></div>` : ""}
     ${
       o && c.length && !c.some((p) => Math.abs(p.bedrag - i.open) < 0.01)
         ? paarVoorstel(c, i.open)
             .filter((p) => p.zelfde)
             .map(
               (p) =>
                 `<div class="note info" style="margin:10px 0 0;display:flex;gap:10px;align-items:center;flex-wrap:wrap"><span class="grow small"><b>In 2 keer betaald?</b> ${p.bs.map((m) => `${eur(m.bedrag)} op ${fmtDate(m.datum)}`).join(" + ")} van ${esc(p.bs[0].partij || "")} = ${eur(i.open)}</span><button type="button" class="btn sm primary" data-fc="toewijzenPaar" data-id="${esc(e)}" data-ids="${esc(p.bs.map((m) => m.id).join(","))}">Samen toewijzen</button></div>`,
             )
             .join("")
         : ""
     }
     ${o && c.length ? `<div class="sp-bet-add" style="margin-top:10px"><select id="fcKand" class="sel" aria-label="Transactie toewijzen"><option value="">Transactie toewijzen…</option>${c.map((p) => `<option value="${esc(p.id)}">${esc((fmtDate(p.datum) + " · " + eur(p.bedrag) + " · " + (p.partij || "") + (p.mededeling ? " · " + p.mededeling : "")).slice(0, 110))}</option>`).join("")}</select><button type="button" class="btn sm" data-fc="toewijzen" data-id="${esc(e)}">Toewijzen</button></div>` : ""}</div>`
       : ""
   }
   <div class="fc-sec"><h4>Verzonden</h4>${u.length ? `<div class="fc-log">${u.map((p) => `<div><span class="pill ${p.ok ? "ok" : "nok"}">${p.ok ? "✓" : "✗"}</span><span>${p.soort === "herinnering" ? "Herinnering" : p.soort === "aanmaning" ? "Aanmaning" : p.soort === "credit" ? "Creditnota" : "Factuur"} naar <b>${esc(p.aan)}</b></span><span class="muted small">${new Date(p.op).toLocaleString("nl-BE", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}${p.fout ? " · " + esc(p.fout) : ""}</span></div>`).join("")}</div>` : t.geimporteerd ? `<div class="muted small">Opgemaakt en verstuurd met het vorige facturatiesysteem${t.geimporteerd.verzondenAan ? (/@/.test(t.geimporteerd.verzondenAan) ? " naar <b>" + esc(t.geimporteerd.verzondenAan) + "</b>" : " (" + esc(t.geimporteerd.verzondenAan) + ")") : ""}${t.geimporteerd.verzondenOp ? " op " + fmtDate(t.geimporteerd.verzondenOp) : ""}.</div>` : '<div class="muted small">Nog niet gemaild.</div>'}</div>
   ${t.opmerking ? `<div class="fc-sec"><h4>Opmerking op de factuur</h4><div class="small">${esc(t.opmerking).replace(/\n/g, "<br>")}</div></div>` : ""}
  </div>`,
    `<button class="btn" data-fc="pdf" data-id="${esc(e)}">${ic("download")}PDF</button>
   ${
     o
       ? `<div class="fc-meer"><button class="btn" data-fc="meer" aria-haspopup="true">Meer…</button><div class="fc-menu" hidden>
     <button type="button" data-fc="mailen" data-id="${esc(e)}">${r ? "Creditnota" : "Factuur"} opnieuw mailen</button>
     ${i && !i.betaald && n !== "gecrediteerd" ? `<button type="button" data-fc="herinnering" data-id="${esc(e)}">Herinnering sturen</button>${t.vervaldatum && t.vervaldatum < todayISO() ? `<button type="button" data-fc="aanmaning" data-id="${esc(e)}">Aanmaning met kosten…</button>` : ""}${t.aanmaning ? `<button type="button" data-fc="kostenWeg" data-id="${esc(e)}">Kosten aanmaning laten vallen</button>` : ""}<button type="button" data-fc="link" data-id="${esc(e)}">Betaallink kopiëren</button><button type="button" data-fc="betaald" data-id="${esc(e)}">Als betaald aanduiden</button>` : ""}
     ${!r && n !== "gecrediteerd" ? `<button type="button" data-fc="credit" data-id="${esc(e)}">Creditnota maken</button>` : ""}
     <button type="button" data-fc="dupliceer" data-id="${esc(e)}">Kopie als nieuw concept</button>

     ${!r && i && !i.betaald ? `<button type="button" data-fc="geenher" data-id="${esc(e)}">${t.geenHerinnering ? "Automatische herinneringen weer aanzetten" : "Geen automatische herinneringen"}</button>` : ""}</div></div>`
       : ""
   }
   <span class="grow"></span><button class="btn primary" data-act="closeModal">Sluiten</button>`,
    { wide: !0 },
  );
}
let FCE = null;
const fcBtw = (e) =>
    `<select class="sel fc-btw" aria-label="Btw">${[0, 6, 12, 21].map((t) => `<option value="${t}"${num(e) === t ? " selected" : ""}>${t}%</option>`).join("")}</select>`,
  fcLijnHtml = (
    e,
    t,
  ) => `<div class="fc-l" data-i="${t}"><textarea class="fc-om" rows="1" placeholder="Omschrijving" aria-label="Omschrijving">${esc(e.omschrijving || "")}</textarea>
  <input class="fc-aa" inputmode="decimal" value="${esc(String(e.aantal ?? 1).replace(".", ","))}" aria-label="Aantal"><input class="fc-pr" inputmode="decimal" value="${e.prijs === "" || e.prijs == null ? "" : esc(String(e.prijs).replace(".", ","))}" placeholder="0,00" aria-label="Prijs per stuk">
  ${fcCfg().btwPlichtig ? fcBtw(e.btw) : '<input type="hidden" class="fc-btw" value="0">'}<span class="fc-lt num">${eur(r2(num(e.aantal) * num(e.prijs)))}</span><button type="button" class="btn sm ghost" data-fc="lijnweg" aria-label="Lijn verwijderen">${ic("x")}</button></div>`,
  fcVaste = () => (fcCfg().klanten || []).slice().sort((e, t) => String(e.naam).localeCompare(String(t.naam), "nl"));
function fcKlanten() {
  const e = [],
    t = new Set();
  for (const a of fcVaste())
    (t.add(norm(a.naam)),
      e.push({
        lbl: a.naam + (a.contact ? " (" + a.contact + ")" : "") + " · klant",
        k: {
          naam: a.naam,
          contact: a.contact || "",
          adres: a.adres || "",
          btw: a.btw || "",
          email: a.email || "",
          sponsorId: a.sponsorId || "",
          lidId: a.lidId || "",
          klantId: a.id,
        },
      }));
  for (const a of S.sponsors.values())
    e.push({
      lbl: spNaam(a) + (a.bedrijf && norm(a.bedrijf) !== norm(spNaam(a)) ? " (" + a.bedrijf + ")" : "") + " · sponsor",
      k: {
        naam: a.bedrijf || spNaam(a),
        contact: [a.voornaam, a.naam].filter(Boolean).join(" "),
        adres: a.adres || "",
        btw: a.kbo || "",
        email: a.email || "",
        sponsorId: a.id,
        lidId: "",
      },
      bedrag: num(a.bedrag),
    });
  for (const a of S.leden.values())
    a.geenLid ||
      e.push({
        lbl: [a.naam, a.voornaam].filter(Boolean).join(" ") + " · lid",
        k: {
          naam: [a.voornaam, a.naam].filter(Boolean).join(" "),
          contact: "",
          adres: a.adres || "",
          btw: "",
          email: a.email || "",
          sponsorId: "",
          lidId: a.id,
        },
      });
  const n = new Set();
  for (const a of fcLijst()) {
    const i = a.klant || {};
    !i.naam ||
      i.sponsorId ||
      i.lidId ||
      t.has(norm(i.naam)) ||
      n.has(norm(i.naam)) ||
      (n.add(norm(i.naam)), e.push({ lbl: i.naam + " · eerdere klant", k: { ...i } }));
  }
  return e;
}
function fcEdit(e, { nieuw: t = !1 } = {}) {
  const n = fcCfg(),
    a = catList(ctx());
  ((e = e
    ? JSON.parse(JSON.stringify(e))
    : {
        type: "factuur",
        klant: {},
        lijnen: [{ omschrijving: "", aantal: 1, prijs: "", btw: 0 }],
        datum: todayISO(),
        categorie: "Sponsoring",
      }),
    (!e.lijnen || !e.lijnen.length) && (e.lijnen = [{ omschrijving: "", aantal: 1, prijs: "", btw: 0 }]),
    (FCE = { f: e, id: e.id || null, K: fcKlanten() }));
  const i = e.klant || {},
    s = e.type === "credit",
    r =
      e.vervaldatum ||
      (() => {
        const o = new Date((e.datum || todayISO()) + "T12:00");
        return (o.setDate(o.getDate() + num(n.vervaldagen || 30)), o.toISOString().slice(0, 10));
      })();
  (modal(
    s ? "Creditnota (concept)" : e.id ? "Factuur (concept)" : "Nieuwe factuur",
    `<form id="fFc" class="form fc-form" autocomplete="off">
   <div class="fld full fc-zoek"><label for="fcKz">Klant zoeken</label><input id="fcKz" list="fcKl" placeholder="Typ een klant, sponsor of lid"><datalist id="fcKl">${FCE.K.map((o) => `<option value="${esc(o.lbl)}"></option>`).join("")}</datalist><span class="help">Of vul de gegevens hieronder zelf in.</span></div>
   ${fld("fcN", "Naam / bedrijf *", inp("fcN", i.naam, 'name="naam"'))}${fld("fcC", "T.a.v.", inp("fcC", i.contact, 'name="contact" placeholder="Contactpersoon"'))}
   <div class="fld full"><label for="fcA">Adres</label><textarea id="fcA" name="adres" rows="2" placeholder="Straat en nummer&#10;Postcode en gemeente">${esc(i.adres || "")}</textarea></div>
   ${fld("fcE", "E-mail (voor verzending)", inp("fcE", i.email, 'name="email" type="email" inputmode="email"'))}${fld("fcB", "Btw- / ondernemingsnr.", inp("fcB", i.btw, 'name="btw"'))}
   <div class="full fc-kbar"><button type="button" class="btn sm" data-fc="klantOpslaan" id="fcKo">${ic("plus")}Opslaan als nieuwe klant</button><span class="muted small" id="fcKst"></span></div>
   ${fld("fcD", s ? "Datum" : "Factuurdatum", inp("fcD", e.datum, 'type="date"'))}${s ? "" : fld("fcV", "Vervaldatum", inp("fcV", r, 'type="date"'))}
   ${fld("fcR", "Uw referentie", inp("fcR", e.referentie, 'placeholder="bv. bestelbon (optioneel)"'))}${s ? "" : fld("fcCat", "Categorie in de boekhouding", `<select id="fcCat" class="sel"><option value="">—</option>${a.map((o) => `<option${o === e.categorie ? " selected" : ""}>${esc(o)}</option>`).join("")}</select>`)}
   <div class="fld full"><span class="lbl">Lijnen</span><div class="fc-lh${fcCfg().btwPlichtig ? "" : " fc-nobtw"}"><span>Omschrijving</span><span>Aantal</span><span>Prijs</span>${fcCfg().btwPlichtig ? "<span>Btw</span>" : ""}<span class="num">Totaal</span><span></span></div>
    <div id="fcL" class="${fcCfg().btwPlichtig ? "" : "fc-nobtw"}">${e.lijnen.map(fcLijnHtml).join("")}</div><button type="button" class="btn sm" data-fc="lijn" style="margin-top:8px">${ic("plus")}Lijn toevoegen</button>
    <div class="fc-tot" id="fcTot"></div></div>
   ${s ? "" : fcTxVeld(e)}
   <div class="fld full"><label for="fcO">Opmerking op de factuur</label><textarea id="fcO" rows="2">${esc(e.opmerking || "")}</textarea></div>
   <div class="err full" id="fcErr"></div></form>`,
    `${e.id ? '<button class="btn ghost danger" data-fc="weg">Verwijderen</button>' : ""}<button class="btn" data-fc="voorbeeld">${ic("download")}Voorbeeld</button><span class="grow"></span>
    <button class="btn" data-fc="bewaar">Bewaren als concept</button><button class="btn primary" data-fc="verstuur">Definitief maken en mailen</button>`,
    { wide: !0 },
  ),
    fcTotaal(),
    fcKlantKnop(),
    $$("#fcL .fc-om").forEach(fcGroei));
}
function fcTxKand(e) {
  return [...S.boekingen.values()]
    .filter((t) => t.richting !== "uit" && num(t.bedrag) > 0 && (!t.factuurId || (e && t.factuurId === e)))
    .sort((t, n) => String(n.datum).localeCompare(String(t.datum)))
    .slice(0, 400);
}
function fcTxVeld(e) {
  const t = e.id || null,
    n = t ? [...S.boekingen.values()].find((i) => i.factuurId === t && i.richting !== "uit") : null;
  return `<div class="fld full"><label for="fcTx">Al betaald?</label><select id="fcTx" class="sel"><option value="">Nog niet betaald: betaalgegevens op de factuur</option>${fcTxKand(
    t,
  )
    .map(
      (i) =>
        `<option value="${esc(i.id)}"${n && n.id === i.id ? " selected" : ""}>${esc(fmtDate(i.datum))} · ${eur(num(i.bedrag))} · ${esc((i.partij || "").slice(0, 40))}${i.mededeling ? " · " + esc(String(i.mededeling).slice(0, 40)) : ""}</option>`,
    )
    .join(
      "",
    )}</select><span class="help">Kies de transactie waarmee al betaald werd. Op de factuur staat dan "Voldaan op" met de datum van die transactie.</span></div>`;
}
async function fcTxKoppel(e) {
  const t = $("#fcTx");
  if (!t) return;
  const n = t.value;
  for (const a of [...S.boekingen.values()].filter((i) => i.factuurId === e && i.id !== n)) await fcBoeking(a.id, { factuurId: void 0 });
  if (n) {
    const a = S.boekingen.get(n);
    a && a.factuurId !== e && (await fcBoeking(n, { factuurId: e }));
  }
}
function fcVastVan() {
  const e = norm(($("#fcN") || {}).value || ""),
    t = (FCE && FCE.f.klant) || {};
  return fcVaste().find((n) => (t.klantId && n.id === t.klantId && norm(n.naam) === e) || norm(n.naam) === e);
}
function fcKlantKnop() {
  const e = $("#fcKo");
  if (!e) return;
  const t = fcVastVan(),
    n = ($("#fcN").value || "").trim();
  ((e.disabled = !n), (e.innerHTML = t ? ic("check") + "Klantgegevens bijwerken" : ic("plus") + "Opslaan als nieuwe klant"));
  const a = $("#fcKst");
  a && (a.textContent = t ? "Staat in je klantenlijst." : "");
}
async function fcKlantOpslaan() {
  const e = (d) => $(d).value.trim(),
    t = e("#fcN");
  if (!t) {
    toast("Vul eerst de naam van de klant in.", !0);
    return;
  }
  const n = e("#fcE");
  if (n && !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(n)) {
    toast("Dit e-mailadres klopt niet.", !0);
    return;
  }
  const a = S.config.get("facturen") || {},
    i = (a.klanten || []).slice(),
    s = fcVastVan(),
    r = FCE.f.klant || {},
    o = {
      id: s ? s.id : "kl-" + Date.now().toString(36),
      naam: t,
      contact: e("#fcC"),
      adres: $("#fcA").value.trim(),
      email: n,
      btw: e("#fcB"),
      sponsorId: r.sponsorId || "",
      lidId: r.lidId || "",
    },
    l = i.findIndex((d) => d.id === o.id);
  l >= 0 ? (i[l] = o) : i.push(o);
  try {
    (await write("config", "facturen", { ...stripId(a), klanten: i }),
      S.config.set("facturen", { ...stripId(a), klanten: i, id: "facturen" }),
      (FCE.f.klant = { ...r, ...o, klantId: o.id }),
      delete FCE.f.klant.id,
      (FCE.K = fcKlanten()));
    const d = $("#fcKl");
    (d && (d.innerHTML = FCE.K.map((c) => `<option value="${esc(c.lbl)}"></option>`).join("")),
      fcKlantKnop(),
      toast(s ? "Klantgegevens bijgewerkt." : t + " staat nu in je klantenlijst."));
  } catch (d) {
    toast("Bewaren lukte niet: " + (d.message || ""), !0);
  }
}
function fcGroei(e) {
  ((e.style.height = "auto"), (e.style.height = Math.min(160, e.scrollHeight + 2) + "px"));
}
function fcLees() {
  const e = FCE.f,
    t = (n) => {
      const a = $(n);
      return a ? a.value.trim() : "";
    };
  return (
    (e.klant = {
      ...(e.klant || {}),
      naam: t("#fcN"),
      contact: t("#fcC"),
      adres: $("#fcA").value.trim(),
      email: t("#fcE"),
      btw: t("#fcB"),
    }),
    (e.datum = t("#fcD") || todayISO()),
    $("#fcV") && (e.vervaldatum = t("#fcV")),
    (e.referentie = t("#fcR")),
    $("#fcCat") && (e.categorie = $("#fcCat").value),
    (e.opmerking = $("#fcO").value.trim()),
    (e.lijnen = $$("#fcL .fc-l")
      .map((n) => ({
        omschrijving: n.querySelector(".fc-om").value.trim(),
        aantal: num(n.querySelector(".fc-aa").value) || 0,
        prijs: r2(num(n.querySelector(".fc-pr").value)),
        btw: num(n.querySelector(".fc-btw").value),
      }))
      .filter((n) => n.omschrijving || n.prijs)),
    e
  );
}
function fcTotaal() {
  const e = $$("#fcL .fc-l").map((a) => {
      const i = {
        aantal: num(a.querySelector(".fc-aa").value),
        prijs: num(a.querySelector(".fc-pr").value),
        btw: num(a.querySelector(".fc-btw").value),
      };
      return ((a.querySelector(".fc-lt").textContent = eur(r2(i.aantal * i.prijs))), i);
    }),
    t = fcTot({ lijnen: e }),
    n = $("#fcTot");
  n &&
    (n.innerHTML =
      (t.btw.length
        ? `<div><span>Totaal excl. btw</span><b>${eur(t.excl)}</b></div>${t.btw.map((a) => `<div><span>Btw ${a.tarief}%</span><b>${eur(a.bedrag)}</b></div>`).join("")}`
        : "") + `<div class="fc-tt"><span>Totaal</span><b>${eur(t.totaal)}</b></div>`);
}
async function fcBewaarConcept(e, t) {
  const n = t || fcLees();
  if (!n.klant.naam && !n.lijnen.length) {
    const s = $("#fcErr");
    return (s && (s.textContent = "Vul minstens een klant of een lijn in."), null);
  }
  const a = FCE.id || "fc-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6),
    i = {
      ...stripId(n),
      type: n.type || "factuur",
      status: "concept",
      aangemaakt: n.aangemaakt || new Date().toISOString(),
      door: n.door || ME_NAME,
      totaal: fcTot(n).totaal,
    };
  return (
    (FCE.id = a),
    (FCE.f = { ...i, id: a }),
    S.facturen.set(a, { ...i, id: a }),
    (dirty = !0),
    await write("facturen", a, i),
    i.type !== "credit" && (await fcTxKoppel(a)),
    e || toast("Concept bewaard."),
    a
  );
}
async function fcVerstuur() {
  const e = fcLees(),
    t = $("#fcErr");
  if (!e.klant.naam) {
    t.textContent = "Vul de naam van de klant in.";
    return;
  }
  if (!e.lijnen.length || !e.lijnen.some((s) => s.prijs)) {
    t.textContent = "Voeg minstens één lijn met een prijs toe.";
    return;
  }
  if (e.type !== "credit" && e.vervaldatum && e.vervaldatum < e.datum) {
    t.textContent = "De vervaldatum ligt vóór de factuurdatum.";
    return;
  }
  const n = e.klant.email;
  if (n && !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(n)) {
    t.textContent = "Dit e-mailadres klopt niet.";
    return;
  }
  const a = fcTot(e).totaal,
    i = e.type === "credit";
  confirmBox(
    `${i ? "Creditnota" : "Factuur"} voor <b>${esc(e.klant.naam)}</b> van <b>${eur(a)}</b> definitief maken?<br><span class="muted small">Ze krijgt een uniek nummer en kan daarna niet meer gewijzigd worden${i ? "" : " (wel crediteren)"}.</span>${n ? `<br><br>De ${i ? "creditnota" : "factuur"} wordt met de PDF in bijlage gemaild naar <b>${esc(n)}</b>${i || ($("#fcTx") && $("#fcTx").value) ? "" : ", met een knop om meteen online te betalen"}.` : `<br><br><b>Er is geen e-mailadres</b>: de ${i ? "creditnota" : "factuur"} wordt enkel definitief gemaakt, je kan de PDF daarna downloaden.`}`,
    n ? "Definitief maken en mailen" : "Definitief maken",
    async () => {
      try {
        const s = await fcBewaarConcept(!0, e);
        if (!s) return;
        toast("Bezig…");
        const r = await api("/api/mail?f=factuur", {
          method: "POST",
          body: JSON.stringify({ actie: n ? "versturen" : "definitief", id: s }),
        });
        (r.data && (S.facturen.set(s, { ...r.data, id: s }), (dirty = !0), renderBody()),
          toast(`${i ? "Creditnota" : "Factuur"} ${r.nr} ${n ? "gemaild naar " + n : "aangemaakt"}.`),
          r.data && fcDetail(s));
      } catch (s) {
        toast(s.message, !0);
        const r = S.facturen.get(FCE && FCE.id);
        r && !r.nr && setTimeout(() => fcEdit(r), 300);
      }
    },
  );
}
async function fcPdf(e, t) {
  t && (t.disabled = !0);
  try {
    const n = await api("/api/mail?f=factuur", { method: "POST", body: JSON.stringify({ actie: "pdf", id: e }) }),
      a = atob(n.pdf),
      i = new Uint8Array(a.length);
    for (let o = 0; o < a.length; o++) i[o] = a.charCodeAt(o);
    const s = URL.createObjectURL(new Blob([i], { type: "application/pdf" })),
      r = document.createElement("a");
    ((r.href = s),
      (r.download = n.naam),
      /iPhone|iPad|Android/i.test(navigator.userAgent) || (r.target = "_blank"),
      document.body.appendChild(r),
      r.click(),
      r.remove(),
      setTimeout(() => URL.revokeObjectURL(s), 6e4));
  } catch (n) {
    toast(n.message, !0);
  } finally {
    t && (t.disabled = !1);
  }
}
function fcKies(e) {
  const t = FCE && FCE.K.find((s) => s.lbl === e);
  if (!t) return;
  const n = t.k;
  (($("#fcN").value = n.naam || ""),
    ($("#fcC").value = n.contact || ""),
    ($("#fcA").value = n.adres || ""),
    ($("#fcE").value = n.email || ""),
    ($("#fcB").value = n.btw || ""),
    ($("#fcKz").value = ""),
    (FCE.f.klant = { ...n }));
  const a = $$("#fcL .fc-l");
  if (a.length === 1 && !a[0].querySelector(".fc-om").value.trim() && !a[0].querySelector(".fc-pr").value.trim() && n.sponsorId) {
    ((a[0].querySelector(".fc-om").value = "Sponsoring " + (JAAR || new Date().getFullYear())),
      t.bedrag && (a[0].querySelector(".fc-pr").value = String(t.bedrag).replace(".", ",")));
    const s = $("#fcCat");
    (s && (s.value = "Sponsoring"), fcTotaal());
  }
  (fcKlantKnop(), n.email || toast("Let op: voor deze klant is geen e-mailadres gekend.", !0));
}
function fcInstel() {
  const e = fcCfg(),
    t = e.herinnering,
    n = new Date().getFullYear(),
    a = e.voorvoegsel || "F",
    i = Math.max(
      0,
      ...[...S.facturen.values()].filter((r) => String(r.nr || "").startsWith(a + n)).map((r) => num(r.seq)),
      ...[...S.boekingen.values()].map((r) => {
        const o = String(r.mededeling || "")
          .replace(/\s+/g, "")
          .toUpperCase()
          .match(new RegExp(a + n + "(\\d{3,6})"));
        return o ? Number(o[1]) : 0;
      }),
    ),
    s = Math.max(num((e.start || {})[a + n]) || 1, i + 1);
  modal(
    "Instellingen facturatie",
    `<form id="fFcI" class="form">
   <div class="fc-sec full"><h4>Gegevens van de vereniging op de factuur</h4><p class="muted small" style="margin:0">De naam van de vereniging en het rekeningnummer stel je in via het tandwiel op de pagina Boekhouding.</p></div>
   <div class="fld full"><label for="fiAd">Adres</label><textarea id="fiAd" rows="2" placeholder="Straat en nummer&#10;Postcode en gemeente">${esc(e.adres)}</textarea></div>
   ${fld("fiRv", "Rechtsvorm", inp("fiRv", e.rechtsvorm ?? "vzw", 'placeholder="vzw"'))}${fld("fiRpr", "RPR (rechtbank)", inp("fiRpr", e.rpr ?? "RPR Gent, afdeling Dendermonde"))}
   ${fld("fiKbo", "Ondernemingsnummer", inp("fiKbo", e.kbo, 'placeholder="0123.456.789"'))}${fld("fiBic", "BIC van de bank", inp("fiBic", e.bic))}
   ${fld("fiMail", "E-mail (antwoorden komen hier)", inp("fiMail", e.email, 'type="email" placeholder="penningmeester@vbha.be"'))}${fld("fiTel", "Telefoon", inp("fiTel", e.telefoon))}
   ${fld("fiWeb", "Website", inp("fiWeb", e.website))}${fld("fiVd", "Betaaltermijn", `<select id="fiVd" class="sel">${[8, 10, 14, 15, 21, 30, 45, 60].map((r) => `<option value="${r}"${r === num(e.vervaldagen) ? " selected" : ""}>${r} dagen</option>`).join("")}</select>`)}
   <div class="fld full"><label class="sp-nat" for="fiBtwP"><input type="checkbox" id="fiBtwP"${e.btwPlichtig ? " checked" : ""}><span><b>De vereniging is btw-plichtig</b><small>Uit (standaard): geen btw op de facturen en automatisch de vermelding "Vereniging niet onderworpen aan de btw."</small></span></label></div>
   <div class="fld full"><label for="fiVt">Extra voettekst</label><textarea id="fiVt" rows="2" placeholder="Optioneel">${esc(e.voettekst)}</textarea></div>
   <div class="fld full"><label for="fiVw">Betalingsvoorwaarden (onderaan elke factuur)</label><textarea id="fiVw" rows="4" style="height:96px">${esc(e.voorwaarden ?? FC_VW)}</textarea><span class="help">{termijn} wordt de betaaltermijn hierboven. Laat leeg om geen voorwaarden af te drukken.</span></div>
   <div class="fc-sec full"><h4>Mail</h4></div>
   ${fld("fiOnd", "Onderwerp", inp("fiOnd", e.mailOnderwerp, 'placeholder="Factuur {nr} - {vereniging}"'), "full")}
   <div class="fld full"><label for="fiTxt">Tekst boven de factuurgegevens</label><textarea id="fiTxt" rows="3" placeholder="Hartelijk dank voor je steun aan de {vereniging}. In bijlage vind je factuur {nr}.">${esc(e.mailTekst)}</textarea><span class="help">Je kan {naam}, {nr}, {bedrag}, {vervaldatum} en {vereniging} gebruiken. De betaalgegevens, de betaalknop en de PDF worden altijd toegevoegd.</span></div>
   ${fld("fiKop", "Kopie van elke mail naar", inp("fiKop", e.kopie, 'placeholder="bv. penningmeester@vbha.be"'), "full")}
   <div class="fc-sec full"><h4>Automatische herinneringen</h4></div>
   <label class="sp-nat full" for="fiHa"><input type="checkbox" id="fiHa"${t.aan ? " checked" : ""}><span><b>Herinnering mailen bij onbetaalde facturen</b><small>Elke ochtend controleert de server de vervallen facturen. Betaalde facturen worden overgeslagen.</small></span></label>
   ${fld("fiHd", "Eerste herinnering", `<select id="fiHd" class="sel">${[1, 3, 5, 7, 10, 14, 21, 30].map((r) => `<option value="${r}"${r === num(t.dagenNaVerval) ? " selected" : ""}>${r} dagen na de vervaldatum</option>`).join("")}</select>`)}
   ${fld("fiHi", "Daarna", `<select id="fiHi" class="sel">${[7, 10, 14, 21, 30].map((r) => `<option value="${r}"${r === num(t.interval) ? " selected" : ""}>om de ${r} dagen</option>`).join("")}</select>`)}
   ${(() => {
     const r = { pct: 10.5, forfait: 40, termijn: 8, ...(e.aanmaning || {}) };
     return `<div class="full lbl" style="margin-top:8px"><b>Aanmaning met kosten</b></div>
   ${fld("fiAp", "Verwijlintrest (% per jaar)", `<input id="fiAp" inputmode="decimal" value="${esc(String(r.pct).replace(".", ","))}">`)}${fld("fiAf", "Forfaitaire schadevergoeding (€)", `<input id="fiAf" inputmode="decimal" value="${esc(String(r.forfait).replace(".", ","))}">`)}${fld("fiAt", "Betaaltermijn aanmaning", `<select id="fiAt" class="sel">${[8, 10, 14, 15, 30].map((o) => `<option value="${o}"${o === num(r.termijn) ? " selected" : ""}>${o} dagen</option>`).join("")}</select>`)}`;
   })()}
   ${fld("fiHm", "Maximum aantal herinneringen", `<select id="fiHm" class="sel">${[1, 2, 3, 4].map((r) => `<option value="${r}"${r === num(t.max) ? " selected" : ""}>${r}</option>`).join("")}</select>`)}
   ${(() => {
     const r = S.config.get("betaalWacht") || {};
     return `<div class="fc-sec full"><h4>Meldingen aan de boekhouding</h4></div>
   ${fld("fiBw", "Mail als een betaling wacht na", `<select id="fiBw" class="sel">${[1, 2, 3, 4, 5, 7, 10, 14, 21, 30].map((o) => `<option value="${o}"${o === (Number(r.dagen) || 10) ? " selected" : ""}>${o} ${o === 1 ? "dag" : "dagen"}</option>`).join("")}</select>`)}${fld("fiBv", "Mail als een inkomende factuur vervalt binnen", `<select id="fiBv" class="sel">${[1, 2, 3, 5, 7, 10, 14].map((o) => `<option value="${o}"${o === Number(r.vervalDagen ?? 5) ? " selected" : ""}>${o} ${o === 1 ? "dag" : "dagen"}</option>`).join("")}</select>`)}
   ${fld("fiBm", "Die mails sturen naar", inp("fiBm", r.mail || "boekhouding@vbha.be", 'type="email"'), "full")}`;
   })()}
   <div class="err full" id="fiErr"></div></form>`,
    `<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" data-fc="instelOk" data-v="${s}">Bewaren</button>`,
    { wide: !0 },
  );
}
async function fcInstelBewaar(e) {
  const t = fcCfg(),
    n = new Date().getFullYear(),
    a = t.voorvoegsel || "F",
    i = (d) => $(d).value.trim(),
    s = i("#fiKop")
      .split(/[,;\s]+/)
      .filter(Boolean);
  if (s.some((d) => !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(d))) {
    $("#fiErr").textContent = "Het kopie-adres klopt niet.";
    return;
  }
  const r = { ...(t.start || {}) },
    o = {
      ...stripId(S.config.get("facturen") || {}),
      adres: $("#fiAd").value.trim(),
      kbo: i("#fiKbo"),
      bic: i("#fiBic"),
      email: i("#fiMail"),
      telefoon: i("#fiTel"),
      website: i("#fiWeb"),
      vervaldagen: num($("#fiVd").value),
      voettekst: $("#fiVt").value.trim(),
      btwPlichtig: !!$("#fiBtwP").checked,
      rechtsvorm: i("#fiRv"),
      rpr: i("#fiRpr"),
      voorwaarden: $("#fiVw").value.trim(),
      start: r,
      mailOnderwerp: i("#fiOnd"),
      mailTekst: $("#fiTxt").value.trim(),
      kopie: s.join(", "),
      herinnering: {
        aan: $("#fiHa").checked,
        dagenNaVerval: num($("#fiHd").value),
        interval: num($("#fiHi").value),
        max: num($("#fiHm").value),
      },
      aanmaning: { pct: num($("#fiAp").value), forfait: num($("#fiAf").value), termijn: num($("#fiAt").value) },
    },
    l = i("#fiBm");
  if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(l)) {
    $("#fiErr").textContent = "Het adres voor de meldingen klopt niet.";
    return;
  }
  try {
    (await write("config", "facturen", o),
      await write("config", "betaalWacht", { dagen: num($("#fiBw").value), vervalDagen: num($("#fiBv").value), mail: l }, { merge: !0 }),
      closeModal(),
      toast("Instellingen bewaard."));
  } catch (d) {
    $("#fiErr").textContent = "Bewaren lukte niet: " + (d.message || "");
  }
}
async function fcActie(e, t, n = {}) {
  try {
    return await api("/api/mail?f=factuur", { method: "POST", body: JSON.stringify({ actie: e, id: t, ...n }) });
  } catch (a) {
    return (toast(a.message, !0), null);
  }
}
async function fcZet(e, t) {
  const n = S.facturen.get(e);
  if (!n) return;
  const a = { ...stripId(n), ...t };
  for (const i in t) t[i] === void 0 && delete a[i];
  (S.facturen.set(e, { ...a, id: e }), (dirty = !0), await write("facturen", e, a));
}
async function fcBoeking(e, t) {
  const n = S.boekingen.get(e);
  if (!n) return;
  const a = { ...stripId(n), ...t };
  for (const i in t) t[i] === void 0 && delete a[i];
  (S.boekingen.set(e, { ...a, id: e }), (dirty = !0), await write("boekingen", e, a), (dirty = !0));
}
function fcMailVraag(e, t) {
  const n = S.facturen.get(e);
  if (!n) return;
  const a = n.klant || {};
  modal(
    t === "herinnering" ? "Herinnering sturen" : "Opnieuw mailen",
    `<div class="form"><p class="full" style="margin:0">${t === "herinnering" ? `Een herinnering voor factuur <b>${esc(n.nr)}</b> (nog open: <b>${eur(fcBetaal(n).open)}</b>) met de PDF en de betaalknop.` : `${n.type === "credit" ? "Creditnota" : "Factuur"} <b>${esc(n.nr)}</b> opnieuw mailen met de PDF in bijlage.`}</p>
   ${fld("fcAan", "Naar", inp("fcAan", a.email, 'type="email"'), "full")}<div class="err full" id="fcAErr"></div></div>`,
    `<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" data-fc="mailOk" data-id="${esc(e)}" data-v="${t}">Versturen</button>`,
  );
}
async function fcMailOk(e) {
  const t = e.dataset.id,
    n = e.dataset.v,
    a = $("#fcAan").value.trim();
  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(a)) {
    $("#fcAErr").textContent = "Vul een geldig e-mailadres in.";
    return;
  }
  e.disabled = !0;
  const i = S.facturen.get(t);
  i && !(i.klant && i.klant.email) && (await fcZet(t, { klant: { ...(i.klant || {}), email: a } }));
  const s = await fcActie(n === "herinnering" ? "herinnering" : "versturen", t, { aan: a });
  ((e.disabled = !1),
    s &&
      (s.data && (S.facturen.set(t, { ...s.data, id: t }), (dirty = !0)),
      closeModal(),
      toast((n === "herinnering" ? "Herinnering" : "Mail") + " verstuurd naar " + a + "."),
      fcDetail(t)));
}
function fcCredit(e) {
  const t = S.facturen.get(e);
  if (!t) return;
  const n = fcBetaal(t);
  confirmBox(
    `Een creditnota maken voor factuur <b>${esc(t.nr)}</b> (${eur(fcTot(t).totaal)})?${n.ontvangen > 0 ? `<br><br><b>Let op:</b> op deze factuur werd al ${eur(n.ontvangen)} ontvangen. Die moet je zelf terugstorten.` : ""}<br><span class="muted small">Je kan de lijnen nog aanpassen (bv. voor een gedeeltelijke creditering) voor je ze definitief maakt.</span>`,
    "Creditnota maken",
    () => {
      fcEdit({
        type: "credit",
        factuurId: e,
        factuurNr: t.nr,
        klant: { ...t.klant },
        lijnen: (t.lijnen || []).map((a) => ({ ...a })),
        datum: todayISO(),
        categorie: t.categorie,
        referentie: t.referentie,
        opmerking: `Creditnota voor factuur ${t.nr} van ${fmtDate(t.datum)}.`,
      });
    },
  );
}
function fcWegDef(e) {
  return toast("Een factuur met een nummer kan je niet verwijderen. Maak een creditnota.", !0);
}
function fcDupliceer(e) {
  const t = S.facturen.get(e);
  t &&
    fcEdit({
      type: "factuur",
      klant: { ...t.klant },
      lijnen: (t.lijnen || []).map((n) => ({ ...n })),
      datum: todayISO(),
      categorie: t.categorie,
      opmerking: t.opmerking,
    });
}
let fcSyncT = 0;
function fcSync() {
  (clearTimeout(fcSyncT),
    (fcSyncT = setTimeout(async () => {
      if (!(!fcMag() || (typeof ROL_ECHT < "u" && ROL_ECHT !== ROL)))
        for (const e of S.facturen.values()) {
          if (!e.nr || e.type === "credit") continue;
          const t = e.klant || {};
          for (const n of [...S.boekingen.values()].filter((a) => fcHoort(a, e))) {
            const a = {};
            if (
              (!n.categorie && e.categorie && (a.categorie = e.categorie),
              t.sponsorId && !n.sponsorId && S.sponsors.has(t.sponsorId) && (a.sponsorId = t.sponsorId),
              Object.keys(a).length)
            )
              try {
                await fcBoeking(n.id, a);
              } catch {}
          }
        }
    }, 1500)));
}
(document.addEventListener("click", async (e) => {
  const t = e.target.closest("[data-fc]");
  if (!t) {
    const i = $(".fc-menu:not([hidden])");
    i && !e.target.closest(".fc-meer") && (i.hidden = !0);
    return;
  }
  const n = t.dataset.fc,
    a = t.dataset.id;
  switch ((t.tagName === "A" && e.preventDefault(), n)) {
    case "nieuw":
      fcEdit(null, { nieuw: !0 });
      break;
    case "instel":
      fcInstel();
      break;
    case "instelOk":
      fcInstelBewaar(num(t.dataset.v));
      break;
    case "filter":
      ((FC.f = t.dataset.v), renderBody());
      break;
    case "open":
      fcDetail(a);
      break;
    case "lijn": {
      const i = $("#fcL"),
        s = i.children.length;
      (i.insertAdjacentHTML(
        "beforeend",
        fcLijnHtml({ omschrijving: "", aantal: 1, prijs: "", btw: (FCE.f.lijnen.slice(-1)[0] || {}).btw || 0 }, s),
      ),
        i.lastElementChild.querySelector(".fc-om").focus(),
        fcTotaal());
      break;
    }
    case "lijnweg": {
      const i = t.closest(".fc-l");
      ($$("#fcL .fc-l").length > 1
        ? i.remove()
        : (i.querySelectorAll("textarea,input").forEach((s) => (s.value = "")), (i.querySelector(".fc-aa").value = "1")),
        fcTotaal());
      break;
    }
    case "bewaar":
      (await fcBewaarConcept()) && closeModal();
      break;
    case "verstuur":
      fcVerstuur();
      break;
    case "voorbeeld": {
      const i = await fcBewaarConcept(!0);
      i && fcPdf(i, t);
      break;
    }
    case "weg":
      confirmBox("Dit concept verwijderen?", "Verwijderen", async () => {
        for (const i of [...S.boekingen.values()].filter((s) => s.factuurId === FCE.id)) await fcBoeking(i.id, { factuurId: void 0 });
        (await write("facturen", FCE.id, null, { del: !0 }), toast("Concept verwijderd."));
      });
      break;
    case "pdf":
      fcPdf(a, t);
      break;
    case "meer": {
      const i = t.nextElementSibling;
      i.hidden = !i.hidden;
      break;
    }
    case "mailen":
      fcMailVraag(a, "factuur");
      break;
    case "herinnering":
      fcMailVraag(a, "herinnering");
      break;
    case "aanmaning":
      fcAanmaning(a);
      break;
    case "kostenWeg":
      confirmBox(
        "De kosten van de aanmaning (intrest en schadevergoeding) laten vallen? Dan is enkel het factuurbedrag nog te betalen.",
        "Laten vallen",
        async () => {
          const i = await fcActie("kostenWeg", a);
          i && i.data && (S.facturen.set(a, { ...i.data, id: a }), (dirty = !0), toast("Kosten van de aanmaning vervallen."), fcDetail(a));
        },
      );
      break;
    case "mailOk":
      fcMailOk(t);
      break;
    case "link": {
      const i = await fcActie("link", a);
      if (i)
        try {
          (await navigator.clipboard.writeText(i.link), toast("Betaallink gekopieerd."));
        } catch {
          prompt("Betaallink", i.link);
        }
      break;
    }
    case "kopie":
      try {
        (await navigator.clipboard.writeText(t.dataset.v), toast("Gekopieerd."));
      } catch {}
      break;
    case "betaald": {
      const i = S.facturen.get(a);
      modal(
        "Als betaald aanduiden",
        `<div class="form"><p class="full" style="margin:0">Gebruik dit enkel als de betaling niet via de rekening binnenkwam (bv. cash) of niet automatisch herkend wordt. Een overschrijving kan je beter <b>toewijzen</b> in de details van de factuur.</p>
       ${fld("fcBo", "Betaald op", inp("fcBo", todayISO(), 'type="date"'))}${fld("fcBm", "Opmerking", inp("fcBm", "", 'placeholder="bv. cash betaald op het banket"'))}</div>`,
        `<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" data-fc="betaaldOk" data-id="${esc(a)}">Als betaald aanduiden</button>`,
      );
      break;
    }
    case "betaaldOk":
      (await fcZet(a, { betaaldManueel: { op: $("#fcBo").value || todayISO(), opmerking: $("#fcBm").value.trim(), door: ME_NAME } }),
        closeModal(),
        toast("Factuur als betaald aangeduid."),
        fcDetail(a));
      break;
    case "onbetaald":
      (await fcZet(a, { betaaldManueel: void 0 }), fcDetail(a));
      break;
    case "toewijzenPaar": {
      for (const i of String(t.dataset.ids || "")
        .split(",")
        .filter(Boolean))
        await fcBoeking(i, { factuurId: a });
      (toast("Beide transacties toegewezen."), fcSync(), fcDetail(a));
      break;
    }
    case "toewijzen": {
      const i = $("#fcKand").value;
      if (!i) {
        toast("Kies eerst een transactie.", !0);
        break;
      }
      (await fcBoeking(i, { factuurId: a }), toast("Transactie toegewezen."), fcSync(), fcDetail(a));
      break;
    }
    case "loskoppel":
      (await fcBoeking(a, { factuurId: void 0 }), toast("Losgekoppeld."), fcDetail(t.dataset.f));
      break;
    case "credit":
      fcCredit(a);
      break;
    case "wegDef":
      fcWegDef(a);
      break;
    case "dupliceer":
      fcDupliceer(a);
      break;
    case "geenher": {
      const i = S.facturen.get(a);
      (await fcZet(a, { geenHerinnering: i.geenHerinnering ? void 0 : !0 }),
        toast(i.geenHerinnering ? "Automatische herinneringen staan weer aan." : "Geen automatische herinneringen voor deze factuur."),
        fcDetail(a));
      break;
    }
    case "klantOpslaan":
      fcKlantOpslaan();
      break;
    case "klantWeg": {
      const i = S.config.get("facturen") || {},
        s = (i.klanten || []).filter((r) => r.id !== a);
      (await write("config", "facturen", { ...stripId(i), klanten: s }),
        S.config.set("facturen", { ...stripId(i), klanten: s, id: "facturen" }),
        t.closest("div").remove(),
        toast("Klant verwijderd uit de lijst."));
      break;
    }
    case "sponsor": {
      if (!S.sponsors.get(a)) break;
      (closeModal(),
        (location.hash = "#facturen"),
        setTimeout(() => {
          fcEdit(null);
          const s = FCE.K.find((r) => r.k.sponsorId === a);
          s && fcKies(s.lbl);
        }, 120));
      break;
    }
  }
}),
  document.addEventListener("input", (e) => {
    const t = e.target;
    if (t.id === "fcQ") {
      ((FC.q = t.value),
        clearTimeout(fcSyncT.q),
        (fcSyncT.q = setTimeout(() => {
          renderBody();
          const n = $("#fcQ");
          n && (n.focus(), (n.selectionStart = n.selectionEnd = n.value.length));
        }, 250)));
      return;
    }
    (t.closest && t.closest("#fcL") && (t.classList.contains("fc-om") && fcGroei(t), fcTotaal()),
      t.id === "fcN" && fcKlantKnop(),
      t.id === "fcKz" && FCE && FCE.K.some((n) => n.lbl === t.value) && fcKies(t.value));
  }),
  document.addEventListener("change", (e) => {
    const t = e.target;
    if (
      (t.id === "fcJaar" && ((FC.jaar = t.value), renderBody()),
      t.classList && t.classList.contains("fc-btw") && fcTotaal(),
      t.id === "fcD" && $("#fcV"))
    ) {
      const n = new Date(t.value + "T12:00");
      isNaN(n) || (n.setDate(n.getDate() + num(fcCfg().vervaldagen || 30)), ($("#fcV").value = n.toISOString().slice(0, 10)));
    }
  }));
{
  const e = sponsorForm;
  sponsorForm = function (t, n) {
    if ((e(t, n), n && fcMag())) {
      const a = $("#spOk");
      a &&
        a.insertAdjacentHTML(
          "beforebegin",
          `<button class="btn" data-fc="sponsor" data-id="${esc(n)}">${ic("facturen")}Factuur maken</button>`,
        );
    }
  };
}
VIEWS.facturen.after = () => fcSync();
async function fcAanmaning(e) {
  const t = S.facturen.get(e);
  if (!t) return;
  const n = await fcActie("aanmaningVoorstel", e);
  if (!n) return;
  const a = n.aanmaning,
    i = (l) => String(l).replace(".", ",");
  modal(
    "Aanmaning met kosten",
    `<div class="form"><p class="full" style="margin:0">Aanmaning voor factuur <b>${esc(t.nr)}</b> aan <b>${esc((t.klant && t.klant.naam) || "")}</b>. De factuur is <b>${a.dagen} dagen</b> vervallen (sinds ${fmtDate(t.vervaldatum)}).</p>
   ${n.klantBtw ? "" : '<div class="note full" style="margin:0">Bij deze klant staat geen btw-nummer. Intrest en de forfaitaire € 40 gelden van rechtswege enkel tussen ondernemingen; voor een particulier gelden andere regels. Pas de kosten zo nodig aan.</div>'}
   ${fld("amO", "Openstaand bedrag", `<input id="amO" value="${eur(a.open)}" disabled>`)}${fld("amP", "Verwijlintrest (% per jaar)", `<input id="amP" inputmode="decimal" value="${i(a.pct)}">`)}
   ${fld("amI", "Intrest (€)", `<input id="amI" inputmode="decimal" value="${i(a.intrest)}">`)}${fld("amF", "Forfaitaire schadevergoeding (€)", `<input id="amF" inputmode="decimal" value="${i(a.forfait)}">`)}
   ${fld("amT", "Nieuwe betaaltermijn", `<select id="amT" class="sel">${[8, 10, 14, 15, 30].map((l) => `<option value="${l}"${l === a.termijn ? " selected" : ""}>${l} dagen</option>`).join("")}</select>`)}${fld("amA", "Naar", `<input id="amA" type="email" value="${esc((t.klant && t.klant.email) || "")}">`)}
   <div class="fld full"><label for="amX">Extra tekst in de mail <span class="muted">(optioneel)</span></label><textarea id="amX" rows="3" maxlength="2000" style="min-height:0;height:96px"></textarea></div>
   <div class="full fc-tt" id="amTot" style="display:flex;justify-content:space-between;font-weight:700;font-size:16px"></div>
   <div class="err full" id="amErr"></div></div>`,
    '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn" id="amPdf">Voorbeeld PDF</button><button class="btn primary" id="amOk">Aanmaning versturen</button>',
    { wide: !0 },
  );
  let s = !1;
  const r = () => ({
      pct: num($("#amP").value),
      intrest: num($("#amI").value),
      forfait: num($("#amF").value),
      termijn: num($("#amT").value),
    }),
    o = () => {
      s || ($("#amI").value = i(r2((((a.open * num($("#amP").value)) / 100) * a.dagen) / 365)));
      const l = r();
      $("#amTot").innerHTML = `<span>Totaal te betalen</span><span>${eur(r2(a.open + l.intrest + l.forfait))}</span>`;
    };
  ($("#amP").addEventListener("input", () => {
    ((s = !1), o());
  }),
    $("#amI").addEventListener("input", () => {
      ((s = !0), o());
    }),
    $("#amF").addEventListener("input", o),
    o(),
    ($("#amPdf").onclick = async () => {
      const l = $("#amPdf");
      l.disabled = !0;
      try {
        const d = await api("/api/mail?f=factuur", { method: "POST", body: JSON.stringify({ actie: "aanmaningPdf", id: e, opties: r() }) }),
          c = atob(d.pdf),
          u = new Uint8Array(c.length);
        for (let f = 0; f < c.length; f++) u[f] = c.charCodeAt(f);
        const p = URL.createObjectURL(new Blob([u], { type: "application/pdf" })),
          m = document.createElement("a");
        ((m.href = p),
          (m.download = d.naam),
          /iPhone|iPad|Android/i.test(navigator.userAgent) || (m.target = "_blank"),
          document.body.appendChild(m),
          m.click(),
          m.remove(),
          setTimeout(() => URL.revokeObjectURL(p), 6e4));
      } catch (d) {
        toast(d.message, !0);
      }
      l.disabled = !1;
    }),
    ($("#amOk").onclick = async () => {
      const l = $("#amA").value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(l)) {
        $("#amErr").textContent = "Vul een geldig e-mailadres in.";
        return;
      }
      const d = $("#amOk");
      ((d.disabled = !0), (d.textContent = "Bezig…"));
      const c = await fcActie("aanmaning", e, { aan: l, opties: r(), tekst: $("#amX").value });
      ((d.disabled = !1),
        (d.textContent = "Aanmaning versturen"),
        c &&
          c.data &&
          (S.facturen.set(e, { ...c.data, id: e }), (dirty = !0), closeModal(), toast("Aanmaning verstuurd naar " + l + "."), fcDetail(e)));
    }));
}
{
  const e = spKoppel;
  spKoppel = function (t) {
    const n = e(t);
    if (!S.facturen || !S.facturen.size) return n;
    const a = new Set();
    for (const s of n.per.values()) for (const r of s.L) a.add(r.id);
    const i = new Set();
    for (const s of S.facturen.values()) {
      const r = s.klant && s.klant.sponsorId;
      if (
        !r ||
        !S.sponsors.has(r) ||
        !s.nr ||
        s.type === "credit" ||
        s.status === "gecrediteerd" ||
        Number(s.jaar || String(s.datum || "").slice(0, 4)) !== Number(JAAR)
      )
        continue;
      const o = fcBetaal(s);
      o.L.forEach((c) => i.add(c.id));
      const l = o.L.filter((c) => a.has(c.id)).reduce((c, u) => c + num(u.bedrag), 0),
        d = r2(o.ontvangen - l);
      if (d > 0.004) {
        const c = n.per.get(r) || { som: 0, L: [] };
        ((c.som = r2(c.som + d)),
          c.L.push({
            id: "factuur-" + s.id,
            datum: o.laatst || s.datum,
            bedrag: d,
            partij: fcNaam(s),
            mededeling: "Factuur " + s.nr + (o.online ? " (online betaald)" : ""),
            richting: "in",
            _hoe: "factuur",
          }),
          n.per.set(r, c));
      }
    }
    return ((n.los = n.los.filter((s) => !i.has(s.id))), n);
  };
}
{
  const e = VIEWS.facturen,
    t = function () {
      const n = e.apply(this, arguments);
      return (
        fcMag() && (n.actions = `<button class="btn" data-fkl="lijst">${ic("leden")}Klantenlijst</button>` + String(n.actions || "")),
        n
      );
    };
  (Object.assign(t, e), (VIEWS.facturen = t));
}
let FKL_Q = "",
  FKL_F = "alle";
function fcKlAlle() {
  const e = fcVaste(),
    t = new Set(e.map((i) => i.sponsorId).filter(Boolean)),
    n = new Set(e.map((i) => norm(i.naam))),
    a = e.map((i) => ({
      soort: "klant",
      id: i.id,
      naam: i.naam,
      contact: i.contact || "",
      email: i.email || "",
      btw: i.btw || "",
      adres: i.adres || "",
      v: i,
    }));
  for (const i of S.sponsors.values())
    t.has(i.id) ||
      n.has(norm(i.bedrijf || spNaam(i))) ||
      a.push({
        soort: "sponsor",
        id: i.id,
        naam: i.bedrijf || spNaam(i),
        contact: [i.voornaam, i.naam].filter(Boolean).join(" "),
        email: i.email || "",
        btw: i.kbo || "",
        adres: i.adres || "",
        s: i,
      });
  return a.sort((i, s) => i.naam.localeCompare(s.naam, "nl"));
}
function fcKlLijst() {
  const e = norm(FKL_Q),
    t = fcKlAlle().filter(
      (a) => (FKL_F === "alle" || a.soort === FKL_F) && (!e || norm([a.naam, a.contact, a.email, a.btw, a.adres].join(" ")).includes(e)),
    ),
    n = (a) =>
      [...S.facturen.values()].filter(
        (i) =>
          i.nr &&
          i.klant &&
          (a.soort === "sponsor" ? i.klant.sponsorId === a.id : i.klant.klantId === a.id || norm(i.klant.naam) === norm(a.naam)),
      ).length;
  return t.length
    ? t
        .map(
          (
            a,
          ) => `<div class="fkl-r"><div class="fkl-m"><b>${esc(a.naam)}${a.soort === "sponsor" ? ' <span class="pill neutral">sponsor</span>' : ""}</b><span class="muted small">${[a.contact, a.email, a.btw].filter(Boolean).map(esc).join(" · ") || "&nbsp;"}</span>${a.adres ? `<span class="muted small">${esc(a.adres).replace(/\n/g, ", ")}</span>` : ""}</div>
    <span class="muted small fkl-n">${n(a)} fact.</span><div class="fkl-a"><button type="button" class="btn sm" data-fkl="factuur" data-soort="${a.soort}" data-id="${esc(a.id)}">${ic("plus")}Factuur</button>${a.soort === "sponsor" ? `<button type="button" class="btn sm ghost" data-fkl="sponsor" data-id="${esc(a.id)}">Fiche</button><span class="fkl-leeg"></span>` : `<button type="button" class="btn sm ghost" data-fkl="bewerk" data-id="${esc(a.id)}">Wijzigen</button><button type="button" class="iconbtn" data-fkl="weg" data-id="${esc(a.id)}" title="Verwijderen" aria-label="Verwijderen">${ic("prul")}</button>`}</div></div>`,
        )
        .join("")
    : `<p class="muted small" style="margin:12px">${e ? "Geen klant gevonden." : "Nog geen klanten."}</p>`;
}
function fcKlModal() {
  (modal(
    "Klantenlijst",
    `<div class="fkl-bar"><div class="search">${ic("search")}<input id="fklQ" placeholder="Zoek een klant" value="${esc(FKL_Q)}" autocomplete="off"></div><div class="seg fkl-f">${[
      ["alle", "Alle"],
      ["klant", "Klanten"],
      ["sponsor", "Sponsors"],
    ]
      .map(([e, t]) => `<button type="button" data-fklf="${e}" class="${FKL_F === e ? "on" : ""}">${t}</button>`)
      .join(
        "",
      )}</div><button type="button" class="btn primary" data-fkl="nieuw">${ic("plus")}Nieuwe klant</button></div><div id="fklL" class="fkl-l">${fcKlLijst()}</div>`,
    '<button class="btn" data-act="closeModal">Sluiten</button>',
    { wide: !0 },
  ),
    $("#fklQ").addEventListener("input", (e) => {
      ((FKL_Q = e.target.value), ($("#fklL").innerHTML = fcKlLijst()));
    }),
    document.querySelectorAll("[data-fklf]").forEach((e) =>
      e.addEventListener("click", () => {
        ((FKL_F = e.dataset.fklf),
          document.querySelectorAll("[data-fklf]").forEach((t) => t.classList.toggle("on", t === e)),
          ($("#fklL").innerHTML = fcKlLijst()));
      }),
    ));
}
function fcKlForm(e) {
  ((e = e || {}),
    modal(
      e.id ? "Klant wijzigen" : "Nieuwe klant",
      `<form id="fFkl" class="form">
   ${fld("fkN", "Naam (bedrijf of persoon)", inp("fkN", e.naam, 'maxlength="120"'), "full")}${fld("fkC", "Contactpersoon", inp("fkC", e.contact, 'maxlength="120"'))}${fld("fkE", "E-mail", inp("fkE", e.email, 'type="email" maxlength="160"'))}
   <div class="fld full"><label for="fkA">Adres</label><textarea id="fkA" rows="2" placeholder="Straat en nummer&#10;Postcode en gemeente">${esc(e.adres || "")}</textarea></div>${fld("fkB", "Btw-nummer", inp("fkB", e.btw, 'maxlength="30" placeholder="BE 0123.456.789"'))}
   <div class="err full" id="fkErr"></div></form>`,
      `<button class="btn" data-fkl="terug">Annuleren</button><button class="btn primary" data-fkl="bewaar" data-id="${esc(e.id || "")}">Bewaren</button>`,
    ));
}
document.addEventListener("click", async (e) => {
  const t = e.target.closest("[data-fkl]");
  if (!t) return;
  e.preventDefault();
  const n = t.dataset.fkl,
    a = t.dataset.id,
    i = S.config.get("facturen") || {},
    s = (i.klanten || []).slice(),
    r = a && s.find((l) => l.id === a),
    o = async (l) => {
      (await write("config", "facturen", { ...stripId(i), klanten: l }),
        S.config.set("facturen", { ...stripId(i), klanten: l, id: "facturen" }));
    };
  if (n === "lijst" || n === "terug") {
    fcKlModal();
    return;
  }
  if (n === "nieuw") {
    fcKlForm(null);
    return;
  }
  if (n === "bewerk" && r) {
    fcKlForm(r);
    return;
  }
  if (n === "factuur" && t.dataset.soort === "sponsor") {
    const l = S.sponsors.get(a);
    if (!l) return;
    (closeModal(),
      fcEdit(
        {
          type: "factuur",
          klant: {
            naam: l.bedrijf || spNaam(l),
            contact: [l.voornaam, l.naam].filter(Boolean).join(" "),
            adres: l.adres || "",
            btw: l.kbo || "",
            email: l.email || "",
            sponsorId: l.id,
            lidId: "",
          },
          lijnen: [{ omschrijving: "Sponsoring", aantal: 1, prijs: num(l.bedrag) || "", btw: 0 }],
          datum: todayISO(),
          categorie: "Sponsoring",
        },
        { nieuw: !0 },
      ));
    return;
  }
  if (n === "sponsor") {
    (closeModal(),
      (location.hash = "#sponsors"),
      setTimeout(() => {
        const l = S.sponsors.get(a);
        l && typeof sponsorForm == "function" && sponsorForm(l, a);
      }, 150));
    return;
  }
  if (n === "factuur" && r) {
    closeModal();
    const l = { ...r, klantId: r.id };
    (delete l.id,
      fcEdit(
        {
          type: "factuur",
          klant: l,
          lijnen: [{ omschrijving: "", aantal: 1, prijs: "", btw: 0 }],
          datum: todayISO(),
          categorie: "Sponsoring",
        },
        { nieuw: !0 },
      ));
    return;
  }
  if (n === "weg" && r) {
    confirmBox(
      `<b>${esc(r.naam)}</b> uit de klantenlijst verwijderen? Bestaande facturen blijven ongewijzigd.`,
      "Verwijderen",
      async () => {
        try {
          (await o(s.filter((l) => l.id !== a)), toast("Klant verwijderd."));
        } catch {
          toast("Verwijderen lukte niet.", !0);
        }
        fcKlModal();
      },
    );
    return;
  }
  if (n === "bewaar") {
    const l = (g) => $(g).value.trim(),
      d = l("#fkN"),
      c = l("#fkE"),
      u = $("#fkErr");
    if (!d) {
      u.textContent = "Vul de naam in.";
      return;
    }
    if (c && !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(c)) {
      u.textContent = "Dit e-mailadres klopt niet.";
      return;
    }
    const p = a && s.find((g) => g.id === a),
      m = {
        ...(p || {}),
        id: p ? p.id : "kl-" + Date.now().toString(36),
        naam: d,
        contact: l("#fkC"),
        email: c,
        adres: $("#fkA").value.trim(),
        btw: l("#fkB"),
      },
      f = s.findIndex((g) => g.id === m.id);
    (f >= 0 ? (s[f] = m) : s.push(m), (t.disabled = !0));
    try {
      (await o(s), toast(p ? "Klant bijgewerkt." : d + " staat in de klantenlijst."), fcKlModal());
    } catch (g) {
      ((u.textContent = "Bewaren lukte niet: " + (g.message || "")), (t.disabled = !1));
    }
  }
});
{
  const e = document.createElement("style");
  ((e.textContent = `.fkl-bar{display:flex;gap:10px;align-items:center;margin-bottom:12px}.fkl-f{flex:none}.fkl-leeg{display:inline-block;width:32px}.fkl-bar .search{flex:1}.fkl-l{max-height:60vh;overflow:auto;border:1px solid var(--line);border-radius:12px}
.fkl-r{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:12px;align-items:center;padding:10px 14px;border-top:1px solid var(--line)}.fkl-r:first-child{border-top:0}
.fkl-m{display:flex;flex-direction:column;min-width:0}.fkl-m span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.fkl-a{display:flex;gap:6px;align-items:center}.fkl-a .iconbtn svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.8}.fkl-n{white-space:nowrap}
@media(max-width:640px){.fkl-r{grid-template-columns:minmax(0,1fr) auto}.fkl-n{display:none}.fkl-bar{flex-wrap:wrap}}`),
    document.head.appendChild(e));
}
const SPI_DEF = [
  { id: "brandweerman", naam: "Brandweerman", bedrag: 150, omschrijving: "1 vak · 1 maand · Toegankelijk instappakket" },
  { id: "sergeant", naam: "Sergeant", bedrag: 250, omschrijving: "Dubbel vak · 1 maand · Meer ruimte voor uw logo" },
  { id: "luitenant", naam: "Luitenant", bedrag: 500, omschrijving: "Dubbel vak · om de 2 maanden · 6 vermeldingen per jaar" },
  { id: "kolonel", naam: "Kolonel", bedrag: 1e3, omschrijving: "Dubbel vak · elke maand · 12 maanden topzichtbaarheid" },
];
function spiCfg() {
  const e = S.config.get("sponsoring") || {},
    t = new Date(),
    n = Number(e.kalenderjaar) || t.getFullYear() + (t.getMonth() >= 8 ? 2 : 1);
  return {
    open: e.open !== !1,
    kalenderjaar: n,
    deadline: e.deadline || n - 1 + "-09-01",
    formules: Array.isArray(e.formules) && e.formules.length ? e.formules : SPI_DEF,
    vrij: { aan: !0, min: 50, ...(e.vrij || {}) },
    melding: e.melding ?? "info@vbha.be",
    logoMail: e.logoMail || "info@vbha.be",
  };
}
const spiUrl = () => "https://vbha.be/sponsor",
  spiMag = () => ROL === "admin";
function spiQr(e, t) {
  if (!window.qrcode) return null;
  const n = qrcode(0, "M");
  return (n.addData(e), n.make(), n);
}
function spiFormRij(e, t) {
  return `<div class="spi-f" data-i="${t}"><input class="spi-n" value="${esc(e.naam || "")}" placeholder="Naam" aria-label="Naam formule"><span class="spi-e"><span>€</span><input class="spi-b" inputmode="decimal" value="${esc(String(e.bedrag ?? "").replace(".", ","))}" aria-label="Bedrag"></span>
  <input class="spi-o" value="${esc(e.omschrijving || "")}" placeholder="bv. Dubbel vak · elke maand" aria-label="Omschrijving"><button type="button" class="btn sm ghost" data-spi="weg" aria-label="Formule verwijderen">${ic("x")}</button></div>`;
}
function spiStatus(e, t, n = "Sponsors") {
  const a = todayISO(),
    i = t ? Math.round((new Date(t + "T12:00") - new Date(a + "T12:00")) / 864e5) : null;
  return e
    ? t && t < a
      ? { k: "verlopen", kort: "Afgelopen", html: '<span class="pill warn">Automatisch gesloten</span>' }
      : { k: "open", kort: "Open", html: '<span class="pill ok">Open</span>' }
    : { k: "dicht", kort: "Gesloten", html: '<span class="pill neutral">Gesloten</span>' };
}
const insStUpd = () => {
  const e = $("#insStI"),
    t = $("#insOpen"),
    n = $("#insTot");
  if (e && t && n && (!n.value || /^\d{4}-\d{2}-\d{2}$/.test(n.value))) {
    const a = spiStatus(t.checked, n.value, "Leden");
    ((e.innerHTML = a.html), ($("#insSt").dataset.k = a.k));
  }
};
(document.addEventListener("change", (e) => {
  (e.target.id === "insOpen" || e.target.id === "insTot") && insStUpd();
}),
  document.addEventListener("input", (e) => {
    (e.target.id === "insTot" || (e.target.closest && e.target.closest("#insSt .dt-w"))) && insStUpd();
  }),
  document.addEventListener("change", (e) => {
    if (e.target.id === "spiOpen" || e.target.id === "spiDl") {
      const t = $("#spiStI"),
        n = $("#spiOpen"),
        a = $("#spiDl");
      if (t && n && a) {
        const i = spiStatus(n.checked, a.value);
        ((t.innerHTML = i.html), ($("#spiSt").dataset.k = i.k));
      }
    }
  }),
  document.addEventListener("input", (e) => {
    if (e.target.id === "spiDl" || (e.target.closest && e.target.closest("#spiSt .dt-w"))) {
      const t = $("#spiStI"),
        n = $("#spiOpen"),
        a = $("#spiDl");
      if (t && n && a && (!a.value || /^\d{4}-\d{2}-\d{2}$/.test(a.value))) {
        const i = spiStatus(n.checked, a.value);
        ((t.innerHTML = i.html), ($("#spiSt").dataset.k = i.k));
      }
    }
  }));
function spiInstel() {
  const e = spiCfg(),
    t = spiUrl(),
    n = spiQr(t),
    a = n ? n.createSvgTag({ cellSize: 4, margin: 2, scalable: !0 }) : "";
  modal(
    "Instellingen sponsoring",
    `<form id="fSpi" class="form">
   <div class="full spi-st" id="spiSt"><div class="spi-st-r"><label class="spi-sw" for="spiOpen"><input type="checkbox" id="spiOpen" role="switch"${e.open ? " checked" : ""}><span class="spi-sw-t" aria-hidden="true"></span><b>Inschrijfpagina open</b></label>
     <div class="spi-st-d"><label for="spiDl">Open tot en met</label><input id="spiDl" type="date" value="${esc(e.deadline)}"></div></div>
     <div class="spi-st-i" id="spiStI">${spiStatus(e.open, e.deadline).html}</div></div>
   <div class="full spi-link"><div class="spi-qr">${a}</div><div style="min-width:0"><b>Inschrijfpagina voor sponsors</b><div class="muted small" style="overflow-wrap:anywhere">${esc(t)}</div>
    <div class="bar" style="margin:8px 0 0;flex-wrap:wrap"><a class="btn sm" href="/sponsor" target="_blank" rel="noopener">${ic("link")}Pagina openen</a><button type="button" class="btn sm" data-spi="kopie">${ic("copy")}Link kopiëren</button><button type="button" class="btn sm" data-spi="png">${ic("download")}QR-code (PNG)</button><button type="button" class="btn sm" data-spi="svg">${ic("download")}QR-code (SVG)</button></div>
    <div class="muted small" style="margin-top:6px">Zet deze QR-code naast het intekenformulier op het sponsordossier. Bestaande sponsors kunnen er hun sponsoring vernieuwen.</div></div></div>
   ${fld("spiKj", "Brandweerkalender", `<input id="spiKj" inputmode="numeric" maxlength="4" value="${e.kalenderjaar}">`)}
   <div class="fld full"><span class="lbl">Formules en bedragen</span><div class="spi-fl" id="spiFl">${e.formules.map(spiFormRij).join("")}</div><button type="button" class="btn sm" data-spi="plus" style="align-self:flex-start;margin-top:6px">${ic("plus")}Formule toevoegen</button></div>
   <label class="sp-nat full" for="spiVrij"><input type="checkbox" id="spiVrij"${e.vrij.aan ? " checked" : ""}><span><b>Vrije bijdrage toelaten</b><small>De sponsor kiest zelf een bedrag.</small></span></label>
   ${fld("spiMin", "Minimum vrije bijdrage (€)", inp("spiMin", e.vrij.min, 'inputmode="decimal"'))}${fld("spiLogo", "Logo's sturen naar", inp("spiLogo", e.logoMail, 'type="email"'))}
   ${fld("spiMeld", "Melding van elke inschrijving naar", inp("spiMeld", e.melding, 'placeholder="bv. info@vbha.be (leeg = geen melding)"'), "full")}
   <p class="full muted small" style="margin:0">Vraagt een sponsor een factuur, dan wordt die automatisch aangemaakt in Financiën › Facturen en met de bevestigingsmail meegestuurd (instellingen van de facturatie gelden). Zonder factuur krijgt de sponsor een betaallink met Bancontact en de gegevens om over te schrijven.</p>
   <div class="err full" id="spiErr"></div></form>`,
    `<button class="btn" data-act="closeModal">Annuleren</button>${spiMag() ? '<button class="btn primary" data-spi="ok">Bewaren</button>' : ""}`,
    { wide: !0 },
  );
  {
    const i = spiStatus(e.open, e.deadline);
    $("#spiSt").dataset.k = i.k;
  }
  spiMag() || $$("#fSpi input,#fSpi button[data-spi=plus],#fSpi button[data-spi=weg]").forEach((i) => (i.disabled = !0));
}
async function spiBewaar() {
  const e = $("#spiErr"),
    t = parseInt($("#spiKj").value, 10),
    n = $("#spiDl").value;
  if (!(t > 2e3 && t < 2100)) {
    e.textContent = "Vul het jaar van de kalender in.";
    return;
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(n)) {
    e.textContent = "Kies de uiterste datum.";
    return;
  }
  const a = $$("#spiFl .spi-f")
    .map((r) => ({
      naam: r.querySelector(".spi-n").value.trim(),
      bedrag: num(r.querySelector(".spi-b").value),
      omschrijving: r.querySelector(".spi-o").value.trim(),
    }))
    .filter((r) => r.naam);
  if (!a.length) {
    e.textContent = "Voeg minstens één formule toe.";
    return;
  }
  if (a.some((r) => !(r.bedrag > 0))) {
    e.textContent = "Elke formule heeft een bedrag nodig.";
    return;
  }
  const i = new Set();
  a.forEach((r) => {
    let o =
        norm(r.naam)
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "") || "formule",
      l = o,
      d = 2;
    for (; i.has(l); ) l = o + "-" + d++;
    (i.add(l), (r.id = l));
  });
  const s = $("#spiMeld")
    .value.split(/[,;\s]+/)
    .filter(Boolean);
  if (s.some((r) => !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(r))) {
    e.textContent = "Het meldingsadres klopt niet.";
    return;
  }
  (await write("config", "sponsoring", {
    ...stripId(S.config.get("sponsoring") || {}),
    open: $("#spiOpen").checked,
    kalenderjaar: t,
    deadline: n,
    formules: a,
    vrij: { aan: $("#spiVrij").checked, min: num($("#spiMin").value) || 0 },
    logoMail: $("#spiLogo").value.trim() || "info@vbha.be",
    melding: s.join(", "),
  }),
    closeModal(),
    toast("Instellingen sponsoring bewaard."));
}
function spiDownload(e) {
  const t = spiQr(spiUrl());
  if (!t) {
    toast("De QR-code kon niet gemaakt worden.", !0);
    return;
  }
  const n = "VBHA sponsor QR";
  if (e === "svg") {
    const l = t.createSvgTag({ cellSize: 10, margin: 4, scalable: !1 });
    save(n + ".svg", new Blob([l], { type: "image/svg+xml" }));
    return;
  }
  const a = t.getModuleCount(),
    i = 24,
    s = 4,
    r = document.createElement("canvas");
  r.width = r.height = (a + s * 2) * i;
  const o = r.getContext("2d");
  ((o.fillStyle = "#fff"), o.fillRect(0, 0, r.width, r.height), (o.fillStyle = "#000"));
  for (let l = 0; l < a; l++) for (let d = 0; d < a; d++) t.isDark(l, d) && o.fillRect((d + s) * i, (l + s) * i, i, i);
  r.toBlob((l) => {
    const d = URL.createObjectURL(l),
      c = document.createElement("a");
    ((c.href = d),
      (c.download = n + ".png"),
      document.body.appendChild(c),
      c.click(),
      c.remove(),
      setTimeout(() => URL.revokeObjectURL(d), 3e4));
  }, "image/png");
}
{
  const e = VIEWS.sponsors,
    t = function () {
      const n = e.apply(this, arguments),
        a = spiCfg(),
        i = spiStatus(a.open, a.deadline);
      ((n.actions =
        String(n.actions || "").replace('class="btn" data-act="docRol"', 'class="btn btn--secondary" data-act="docRol"') +
        `<a class="btn btn--secondary" href="/sponsor" target="_blank" rel="noopener" title="Openbare inschrijfpagina voor sponsors (opent in een nieuw tabblad)">${ic("extern")}Inschrijfpagina<span class="spi-dot ${i.k}" title="${esc(i.kort)}">${esc(i.kort)}</span></a>`),
        (n.actions =
          n.actions.replace(/(<button class="btn) primary(" data-w data-act="nieuweSponsor">[\s\S]*?<\/button>)/, (r, o, l) => "") +
          `<button class="btn btn--primary" data-w data-act="nieuweSponsor">${ic("plus")}Nieuwe sponsor</button><button class="btn btn--secondary" data-spi="open" title="Instellingen sponsoring">${ic("instellingen")}Instellingen</button>`));
      const s = n.body;
      return (
        (n.body = function () {
          return spiNieuwBlok() + s.apply(this, arguments);
        }),
        n
      );
    };
  (Object.assign(t, e), (VIEWS.sponsors = t));
}
function spiNieuwe() {
  return [...S.sponsors.values()]
    .filter((e) => e.nieuw && e.inschrijvingen)
    .map((e) => {
      const t = Object.values(e.inschrijvingen).sort((n, a) => String(a.op).localeCompare(String(n.op)));
      return { s: e, i: t[0] };
    })
    .filter((e) => e.i)
    .sort((e, t) => String(t.i.op).localeCompare(String(e.i.op)));
}
function spiNieuwBlok() {
  const e = spiNieuwe();
  return e.length
    ? `<div class="nmeld dm-b" role="status"><span class="nm-ic">${ic("sponsors")}</span><div class="nm-body"><b>${e.length === 1 ? "Nieuwe sponsorinschrijving" : e.length + " nieuwe sponsorinschrijvingen"}</b>
   <div class="nm-l">${e
     .slice(0, 8)
     .map(
       ({ s: t, i: n }) =>
         `<a class="nm-i" href="#sponsors" data-spi="toon" data-id="${esc(t.id)}"><b>${esc(spNaam(t))}</b><span>${esc(n.formuleNaam)} · ${eur(n.bedrag)}${n.factuurNr ? " · factuur " + esc(n.factuurNr) : ""}${n.nieuw ? "" : " · vernieuwd"}</span></a>`,
     )
     .join("")}</div></div>
   ${canWrite ? `<button type="button" class="nm-x" data-spi="gezien" aria-label="Melding sluiten" title="Gezien">${ic("x")}</button>` : ""}</div>`
    : "";
}
viewHook("dashboard", { voor: () => (ROL === "admin" || ROL === "boekhouder" ? spiNieuwBlok() : "") });
{
  const e = spKoppel;
  spKoppel = function (t) {
    const n = e(t);
    for (const a of S.sponsors.values()) {
      const i = a.betaling;
      if (!i || i.status !== "SUCCEEDED") continue;
      const s = String(i.betaaldOp || i.gestart || "").slice(0, 10);
      if (!s || (Number(s.slice(0, 4)) !== JAAR && !(s >= JAAR + "-06-01"))) continue;
      const r = n.per.get(a.id) || { som: 0, L: [] };
      r.L.some((o) => Math.abs(o.bedrag - Number(i.bedrag)) < 0.01) ||
        ((r.som += Number(i.bedrag) || 0),
        r.L.push({
          id: "online-" + a.id,
          bedrag: Number(i.bedrag) || 0,
          datum: s,
          partij: "Online betaald (Bancontact)",
          mededeling: "Sponsoring " + (i.jaar || ""),
          _hoe: "online",
        }),
        n.per.set(a.id, r));
    }
    return n;
  };
}
{
  const e = sponsorForm;
  sponsorForm = function (t, n) {
    if ((e(t, n), !n || !t || !t.inschrijvingen)) return;
    const i = `<div class="full spi-ins"><b>Inschrijvingen via de website</b>${Object.values(t.inschrijvingen)
        .sort((r, o) => String(o.kj).localeCompare(String(r.kj)))
        .map(
          (r) =>
            `<div><span>Kalender ${esc(r.kj)}: <b>${esc(r.formuleNaam)}</b> · ${eur(r.bedrag)}</span><span class="muted small">${r.op ? new Date(r.op).toLocaleDateString("nl-BE") : ""}${r.factuurNr ? ` · <a href="#facturen" data-spi="fact" data-id="${esc(r.factuurId)}">factuur ${esc(r.factuurNr)}</a>` : r.factuur ? " · factuur gevraagd" : ""}${r.bevestigd === !1 ? " · bevestiging niet verstuurd" : ""}</span></div>`,
        )
        .join("")}</div>`,
      s = $("#spErr");
    s && s.insertAdjacentHTML("beforebegin", i);
  };
}
const SP_LOGO_MAP = "Sponsors/Logo's",
  spLogo = (e, t) =>
    [...S.documenten.values()]
      .filter((n) => n.map === SP_LOGO_MAP && (n.sponsorId === t || (e && e.logoId === n.id)))
      .sort((n, a) => String(a.op || "").localeCompare(String(n.op || "")))[0] || null;
function spLogoHtml(e, t) {
  const n = spLogo(e, t);
  return `<span class="spl-ic">${ic("documenten")}</span><span class="spl-t">${n ? `<b>Logo</b> <a href="#" data-spl="open" data-id="${esc(n.id)}">${esc(n.naam)}</a>` : '<b>Logo</b> <span class="pill warn">nog niet ontvangen</span>'}</span>${canWrite ? `<label class="btn sm" for="splF">${ic("upload")}${n ? "Ander logo" : "Logo opladen"}</label><input type="file" id="splF" data-sid="${esc(t)}" hidden accept=".png,.jpg,.jpeg,.svg,.pdf,.eps,.ai,.webp,.tif,.tiff">` : ""}`;
}
{
  const e = sponsorForm;
  sponsorForm = function (t, n) {
    if ((e(t, n), !n)) return;
    const a = $("#spErr");
    a && a.insertAdjacentHTML("beforebegin", `<div class="full spl" id="splR">${spLogoHtml(t, n)}</div>`);
  };
}
(document.addEventListener("click", async (e) => {
  const t = e.target.closest('[data-spl="open"]');
  if (!t) return;
  e.preventDefault();
  const n = S.documenten.get(t.dataset.id);
  n && docOpen(n, !1);
}),
  document.addEventListener("change", async (e) => {
    if (e.target.id !== "splF") return;
    const t = e.target.files[0],
      n = e.target.dataset.sid;
    if (((e.target.value = ""), !t)) return;
    if (t.size > 50 * 1048576) {
      toast("Het logo is groter dan 50 MB.", !0);
      return;
    }
    const a = S.sponsors.get(n) || {},
      i = spNaam ? spNaam(a) : a.bedrijf || "sponsor",
      s = docExt(t.name) || "bin",
      r = agId("doc"),
      o = `Sponsors/${r}-${docVeilig(norm(i).replace(/\s+/g, "-") + "-logo." + s)}`,
      l = $("#splR");
    l && (l.innerHTML = '<span class="muted small">Logo wordt opgeladen…</span>');
    try {
      const { error: c } = await SB.storage
        .from(DOC_BUCKET)
        .upload(o, t, { contentType: t.type || "application/octet-stream", upsert: !1 });
      if (c) throw c;
      const u = {
        naam: `Logo ${i}.${s}`,
        pad: o,
        map: SP_LOGO_MAP,
        grootte: t.size,
        type: t.type || "",
        omschrijving: `Logo ${i} · origineel: ${t.name}`,
        door: ME_NAME || "",
        op: new Date().toISOString(),
        sponsorId: n,
      };
      (S.documenten.set(r, { ...u, id: r }), await write("documenten", r, u), toast("Logo bewaard in Documenten › Sponsors › Logo's."));
    } catch (c) {
      toast("Opladen lukte niet: " + (c.message || c), !0);
    }
    const d = $("#splR");
    d && (d.innerHTML = spLogoHtml(S.sponsors.get(n), n));
  }),
  document.addEventListener("click", async (e) => {
    const t = e.target.closest("[data-spi]");
    if (!t) return;
    const n = t.dataset.spi;
    if (n === "open") spiInstel();
    else if (n === "ok") spiBewaar();
    else if (n === "png" || n === "svg") spiDownload(n);
    else if (n === "kopie")
      try {
        (await navigator.clipboard.writeText(spiUrl()), toast("Link gekopieerd."));
      } catch {
        prompt("Link", spiUrl());
      }
    else if (n === "plus") {
      const a = $("#spiFl");
      (a.insertAdjacentHTML("beforeend", spiFormRij({ naam: "", bedrag: "", omschrijving: "" }, a.children.length)),
        a.lastElementChild.querySelector(".spi-n").focus());
    } else if (n === "weg") t.closest(".spi-f").remove();
    else if (n === "toon") {
      e.preventDefault();
      const a = S.sponsors.get(t.dataset.id);
      a &&
        (route() !== "sponsors" && (location.hash = "#sponsors"),
        setTimeout(() => sponsorForm(S.sponsors.get(a.id), a.id), route() === "sponsors" ? 0 : 150));
    } else if (n === "gezien") {
      t.disabled = !0;
      for (const { s: a } of spiNieuwe()) {
        const i = { ...stripId(a) };
        (delete i.nieuw, await write("sponsors", a.id, i));
      }
      render(!0);
    } else n === "fact" && (e.preventDefault(), closeModal(), (location.hash = "#facturen"), setTimeout(() => fcDetail(t.dataset.id), 150));
  }));
function spPakket(e) {
  const t = num(e);
  return (t > 0 && (spiCfg().formules || []).find((a) => Math.abs(num(a.bedrag) - t) < 0.005)) || null;
}

function spPakketBlok(e) {
  const t = spPakket(e);
  return t
    ? `<div class="sp-pkb"><div><b>Pakket ${esc(t.naam)}</b><span class="muted small">${eur(num(t.bedrag))}${t.omschrijving ? " · " + esc(t.omschrijving) : ""}</span></div></div>`
    : num(e) > 0
      ? `<div class="sp-pkb"><span class="muted small">Geen vast pakket: eigen bedrag van ${eur(num(e))}.</span></div>`
      : "";
}
{
  const e = sponsorForm;
  sponsorForm = function (t, n) {
    const a = e.apply(this, arguments),
      i = $("#sBd");
    return (
      i &&
        ((i.closest(".fld") || i.parentElement).insertAdjacentHTML("beforeend", `<div id="spPk">${spPakketBlok(i.value)}</div>`),
        i.addEventListener("input", () => {
          const r = $("#spPk");
          r && (r.innerHTML = spPakketBlok(i.value));
        })),
      a
    );
  };
}
{
  const e = document.createElement("style");
  ((e.textContent = `.sp-ins{width:18px;height:18px;flex:none;vertical-align:-4px}.sp-ins.l{width:40px;height:40px}
.sp-pak{display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:700;color:var(--ink);background:var(--soft,#f4f2ee);border-radius:99px;padding:1px 8px;margin-right:4px;white-space:nowrap}
.sp-pkb{display:flex;align-items:center;gap:12px;margin-top:8px;padding:10px 12px;border-radius:12px;background:var(--soft,#f4f2ee)}.sp-pkb b{display:block;font-size:14.5px}`),
    document.head.appendChild(e));
}
const vaOntv = () => String((S.config.get("herinneringen") || {}).ontvangers || ""),
  vaPlus = (e, t) => {
    const n = agD(e);
    return (
      n.setDate(n.getDate() + t),
      n.getFullYear() + "-" + String(n.getMonth() + 1).padStart(2, "0") + "-" + String(n.getDate()).padStart(2, "0")
    );
  };
function vaBlok(e, t) {
  const n = e.afgerond;
  if (n) {
    const a = n.volgendeId && S.vergaderingen.get(n.volgendeId),
      i = n.verslagDoc && S.documenten.get(n.verslagDoc);
    return `<div class="full va-ok"><div class="va-h">${ic("check")}<b>Vergadering afgerond</b><span class="muted small">${n.op ? fmtDate(n.op.slice(0, 10)) : ""}${n.door ? " · " + esc(n.door) : ""}</span></div>
     <div class="va-r" id="vaKopR">${i ? `<button type="button" class="btn sm" data-va="dl" data-id="${esc(i.id)}">${ic("download")}${esc(i.naam)}</button>` : `<span class="muted small">${n.verslagDoc ? "Het gekoppelde verslag bestaat niet meer." : "Geen verslag gekoppeld."}</span>`}
     ${(n.bijlagen || [])
       .map((s) => S.documenten.get(s))
       .filter(Boolean)
       .map(
         (s) =>
           `<button type="button" class="btn sm ghost" data-va="dl" data-id="${esc(s.id)}" title="Extra bijlage">${ic("download")}${esc(s.naam)}</button>`,
       )
       .join("")}
     <button type="button" class="btn sm${i ? " ghost" : ""}" data-va="koppel" data-id="${esc(t)}">${ic("link")}${i ? "Ander verslag" : "Verslag koppelen"}</button>
     ${a ? `<button type="button" class="btn sm ghost" data-va="volg" data-id="${esc(a.id)}">Volgende: ${esc(agKort(a.datum))}${a.uur ? " " + esc(a.uur) : ""}</button>` : ""}</div>
     <div class="muted small">${n.gemaild ? `Gemaild naar ${esc(n.aan || vaOntv())} op ${new Date(n.gemaild).toLocaleString("nl-BE", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}.` : `${n.zonderMail ? "Opgeladen zonder mail." : "Nog niet gemaild."} <a href="#" data-va="mail" data-id="${esc(t)}">Nu mailen</a>`}</div></div>`;
  }
  return e.datum > todayISO()
    ? ""
    : `<div class="full"><button type="button" class="btn primary" data-va="start" data-id="${esc(t)}">${ic("check")}Vergadering afronden</button></div>`;
}
const vaBestaand = (e, t) =>
  [...S.vergaderingen.values()]
    .filter((n) => n.id !== e.id && (n.soort || "") === (e.soort || "") && n.datum > e.datum && (!t || n.datum === t))
    .sort((n, a) => n.datum.localeCompare(a.datum))[0];
let VA_FILE = null,
  VA_BIJ = [];
const VA_MAX = 20 * 1048576,
  VA_WORD = /\.docx$/i,
  VA_OKEXT = /\.(pdf|docx)$/i;
function vaDialoog(e) {
  const t = S.vergaderingen.get(e);
  if (!t) return;
  const n = vaBestaand(t),
    a = n ? n.datum : vaPlus(t.datum > todayISO() ? t.datum : todayISO(), 28);
  ((VA_FILE = null), (VA_BIJ = []));
  const i = vaBestuur(),
    s = new Set(
      t.aanwezigIds ||
        Object.entries(t.antwoorden || {})
          .filter(([, r]) => r && r.s === "aanwezig")
          .map(([r]) => r),
    );
  (modal(
    "Vergadering afronden",
    `<form id="fVa" class="form">
   <p class="full muted small" style="margin:0">${esc(t.titel || t.soort || "Vergadering")} van ${esc(agLang(t.datum))}</p>
   <div class="fld full"><div class="va-aw-h"><span class="lbl" style="margin:0">Aanwezig</span>${i.length ? '<button type="button" class="btn sm ghost" data-va="allen">Iedereen aanwezig</button>' : ""}</div>
    <span class="help" style="margin:0 0 8px">Duid aan wie er was. Wie je niet aanduidt, komt in het verslag op <b>verontschuldigd</b>. Aanwezigen krijgen hun punt in het puntensysteem.</span>
    ${
      i.length
        ? `<div class="va-aw2" role="group" aria-label="Bestuursleden">${i.map((r) => `<label class="va-p"><input type="checkbox" name="vaA" value="${esc(r.id)}"${s.has(r.id) ? " checked" : ""}><span class="va-pc" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><span>${esc(r.voornaam)} ${esc(r.naam)}</span></label>`).join("")}</div>
    <div class="va-sum" id="vaSum">${vaSamenvatting()}</div>`
        : '<div class="muted small">Duid eerst de bestuursleden aan in de ledenlijst (eigenschappen van een lid › Bestuurslid).</div>'
    }</div>
   <div class="fld full"><span class="lbl">Verslag *</span><div id="vaDropW">${vaDropHtml(t)}</div><input type="file" id="vaFile" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" hidden></div>
   <div class="fld full"><span class="lbl">Extra bijlagen <span class="muted small" style="font-weight:400">(optioneel)</span></span><span class="help" style="margin:0 0 8px">Worden samen met het verslag gemaild en bewaard in Documenten › Verslagen › Bijlagen.</span><div id="vaBijW">${vaBijHtml()}</div><input type="file" id="vaBij" multiple hidden></div>
   <div class="fc-sec full"><h4>Volgende vergadering</h4>${n ? `<p class="muted small" style="margin:0">De ${esc(agLang(n.datum))} staat al een ${esc((n.soort || "vergadering").toLowerCase())} in de agenda. Kies je die datum, dan wordt die gebruikt (geen dubbele vergadering).</p>` : ""}</div>
   ${fld("va_soort", "Soort", `<select id="va_soort" class="sel">${selOpts(VG_SOORT, t.soort || "Bestuursvergadering")}</select>`)}${fld("va_datum", "Datum *", `<input id="va_datum" type="date" value="${a}">`)}
   ${uurVeld("va_uur", (n && n.uur) || t.uur || "20:00", "")}${fld("va_loc", "Waar", inp("va_loc", (n && n.locatie) || t.locatie, 'maxlength="160"'))}
   <div class="fld full"><label for="va_ag">Agenda (optioneel)</label><textarea id="va_ag" style="height:80px;min-height:0" placeholder="Eén punt per regel">${esc((n && n.agenda) || "")}</textarea></div>
   <label class="sp-nat full" for="vaMail"><input type="checkbox" id="vaMail" checked><span><b>Mail naar alle bestuursleden${vaOntv() ? " en " + esc(vaOntv()) : ""}</b><small>Met het verslag in bijlage en de datum van de volgende vergadering.</small></span></label>
   <div class="err full" id="vaErr"></div></form>`,
    `<button class="btn" data-va="terug" data-id="${esc(e)}">Annuleren</button><button class="btn primary" data-va="ok" data-id="${esc(e)}">Afronden</button>`,
  ),
    $("#vaSum") && ($("#vaSum").innerHTML = vaSamenvatting()));
}
function vaDropHtml(e) {
  const t = VA_FILE;
  if (!t)
    return `<label class="va-drop" id="vaDrop" for="vaFile"><span class="va-drop-ic">${ic("upload")}</span><span class="va-drop-t"><b>Sleep het verslag hierheen</b> of <u>kies een bestand</u><small>PDF of Word (.docx) · wordt in de VBHA-huisstijl gezet en bewaard als ${esc(vaBestand(e))}</small></span></label>`;
  const n = (t.name.match(/\.([a-z0-9]+)$/i) || [])[1] || "";
  return `<div class="va-drop va-drop-ok" id="vaDrop"><span class="doc-ic ${VA_WORD.test(t.name) ? "doc" : "pdf"}">${esc(n.toUpperCase().slice(0, 4))}</span><span class="va-drop-t"><b>${esc(t.name)}</b><small>${docKB(t.size)}${VA_WORD.test(t.name) ? " · Word wordt omgezet naar PDF in de huisstijl" : " · wordt in de huisstijl gezet"}</small></span><label class="btn sm ghost" for="vaFile">Ander bestand</label><button type="button" class="va-drop-x" data-va="geenFile" aria-label="Bestand verwijderen" title="Verwijderen">×</button></div>`;
}
function vaBijHtml() {
  const e = (n) => ((String(n).match(/\.([a-z0-9]+)$/i) || [])[1] || "").toUpperCase().slice(0, 4),
    t = (n) => (/\.pdf$/i.test(n) ? "pdf" : /\.(docx?|odt|rtf)$/i.test(n) ? "doc" : /\.(xlsx?|csv|ods)$/i.test(n) ? "xls" : "");
  return `<div class="va-bij">${VA_BIJ.map((n, a) => `<div class="va-bij-r"><span class="doc-ic ${t(n.name)}">${esc(e(n.name) || "BEST")}</span><span class="va-bij-n" title="${esc(n.name)}">${esc(n.name)}</span><span class="muted small">${docKB(n.size)}</span><button type="button" class="va-drop-x" data-va="bijX" data-i="${a}" aria-label="Bijlage ${esc(n.name)} verwijderen" title="Verwijderen">×</button></div>`).join("")}
    <label class="btn sm" for="vaBij" style="align-self:flex-start">${ic("plus")}${VA_BIJ.length ? "Nog een bijlage" : "Bijlage toevoegen"}</label></div>`;
}
function vaBijToe(e) {
  const t = $("#vaErr");
  if (!$("#fVa")) return;
  let n = "";
  for (const a of e) {
    if (!a || !a.size || VA_BIJ.some((s) => s.name === a.name && s.size === a.size)) continue;
    if ((VA_FILE ? VA_FILE.size : 0) + VA_BIJ.reduce((s, r) => s + r.size, 0) + a.size > VA_MAX) {
      n = `${a.name} past er niet meer bij: verslag en bijlagen samen mogen maximaal 20 MB zijn om te mailen.`;
      continue;
    }
    VA_BIJ.push(a);
  }
  (t && (t.textContent = n), ($("#vaBijW").innerHTML = vaBijHtml()));
}
(document.addEventListener("change", (e) => {
  if (e.target.id === "vaBij") {
    const t = [...e.target.files];
    ((e.target.value = ""), vaBijToe(t));
  }
}),
  document.addEventListener("click", (e) => {
    const t = e.target.closest('[data-va="bijX"]');
    t && (e.preventDefault(), VA_BIJ.splice(+t.dataset.i, 1), $("#vaBijW") && ($("#vaBijW").innerHTML = vaBijHtml()));
  }));
{
  const e = document.createElement("style");
  ((e.textContent =
    ".va-bij{display:flex;flex-direction:column;gap:8px}.va-bij-r{display:flex;align-items:center;gap:10px;padding:8px 10px;border:1px solid var(--line);border-radius:10px;background:var(--surface,#fff)}.va-bij-n{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px}.va-bij-r .va-drop-x{position:static}"),
    document.head.appendChild(e));
}
function vaAanwNamen(e) {
  const t = vaBestuur(),
    n = new Map();
  t.forEach((l) => n.set(norm(l.voornaam), (n.get(norm(l.voornaam)) || 0) + 1));
  const a = (l) => (n.get(norm(l.voornaam)) > 1 ? `${l.voornaam} ${String(l.naam || "").charAt(0)}.` : l.voornaam),
    i = (l) => (l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " en " + l[l.length - 1]),
    s = new Set(e),
    r = t.filter((l) => s.has(l.id)).map(a),
    o = t.filter((l) => !s.has(l.id)).map(a);
  return {
    aanwezig: i(r),
    verontschuldigd: i(o),
    nA: r.length,
    nV: o.length,
    volA: t.filter((l) => s.has(l.id)).map((l) => l.voornaam + " " + l.naam),
    volV: t.filter((l) => !s.has(l.id)).map((l) => l.voornaam + " " + l.naam),
  };
}
function vaSamenvatting() {
  const e = vaAanwNamen(vaGekozen($("#fVa") || document.createElement("div")));
  return `<span><b>Aanwezig (${e.nA}):</b> ${e.nA ? esc(e.aanwezig) : "<span class=muted>nog niemand aangeduid</span>"}</span><span><b>Verontschuldigd (${e.nV}):</b> ${e.nV ? esc(e.verontschuldigd) : "<span class=muted>niemand</span>"}</span>`;
}
function vaKiesBestand(e) {
  const t = $("#vaErr");
  if (!e || !$("#fVa")) return;
  if (/\.doc$/i.test(e.name)) {
    t.textContent = "Oude Word-bestanden (.doc) kunnen niet gelezen worden. Bewaar het verslag in Word als .docx of als PDF.";
    return;
  }
  if (!VA_OKEXT.test(e.name) && e.type !== "application/pdf") {
    t.textContent = "Het verslag moet een PDF of een Word-bestand (.docx) zijn.";
    return;
  }
  if (e.size > 15 * 1048576) {
    t.textContent = "Het verslag is groter dan 15 MB; dat is te groot om te mailen.";
    return;
  }
  ((t.textContent = ""), (VA_FILE = e));
  const n = S.vergaderingen.get($('[data-va="ok"]').dataset.id);
  $("#vaDropW").innerHTML = vaDropHtml(n || { datum: todayISO() });
}
(document.addEventListener("change", (e) => {
  if (e.target.id === "vaFile") {
    const t = e.target.files[0];
    ((e.target.value = ""), vaKiesBestand(t));
  } else e.target.name === "vaA" && $("#vaSum") && ($("#vaSum").innerHTML = vaSamenvatting());
}),
  document.addEventListener("click", (e) => {
    const t = e.target.closest('[data-va="allen"],[data-va="geenFile"]');
    if (t)
      if ((e.preventDefault(), t.dataset.va === "allen")) {
        const n = $$('#fVa input[name="vaA"]'),
          a = n.every((i) => i.checked);
        (n.forEach((i) => (i.checked = !a)),
          (t.textContent = a ? "Iedereen aanwezig" : "Niemand aanwezig"),
          ($("#vaSum").innerHTML = vaSamenvatting()));
      } else {
        VA_FILE = null;
        const n = S.vergaderingen.get($('[data-va="ok"]').dataset.id);
        $("#vaDropW").innerHTML = vaDropHtml(n || { datum: todayISO() });
      }
  }),
  ["dragenter", "dragover"].forEach((e) =>
    document.addEventListener(e, (t) => {
      const n = t.target.closest && t.target.closest("#vaDrop");
      n && (t.preventDefault(), n.classList.add("on"));
    }),
  ),
  ["dragleave", "drop"].forEach((e) =>
    document.addEventListener(e, (t) => {
      const n = t.target.closest && t.target.closest("#vaDrop");
      n &&
        (t.preventDefault(),
        !(e === "dragleave" && n.contains(t.relatedTarget)) &&
          (n.classList.remove("on"), e === "drop" && t.dataTransfer && t.dataTransfer.files[0] && vaKiesBestand(t.dataTransfer.files[0])));
    }),
  ));
async function vaWordPdf(e, { breed: t = 515.28, hoog: n = 691.89, marge: a = 6 } = {}) {
  if (typeof JSZip > "u") throw new Error("JSZip niet geladen");
  const i = await vaLib(),
    { PDFDocument: s, StandardFonts: r, rgb: o } = i,
    l = await JSZip.loadAsync(await e.arrayBuffer()),
    d = l.file("word/document.xml");
  if (!d) throw new Error("Dit lijkt geen geldig Word-bestand.");
  const c = "http://schemas.openxmlformats.org/wordprocessingml/2006/main",
    u = (h) => new DOMParser().parseFromString(h, "application/xml"),
    p = u(await d.async("string")),
    m = l.file("word/numbering.xml"),
    f = m ? u(await m.async("string")) : null,
    g = l.file("word/styles.xml"),
    v = g ? u(await g.async("string")) : null,
    b = (h, k) => h && (h.getAttributeNS(c, k) || h.getAttribute("w:" + k)),
    x = (h, k) => {
      if (!h) return null;
      for (const w of h.children) if (w.localName === k) return w;
      return null;
    },
    _ = {},
    A = {},
    P = {};
  if (v)
    for (const h of v.getElementsByTagNameNS(c, "style")) {
      const k = b(h, "styleId"),
        w = x(h, "name");
      _[k] = String(b(w, "val") || k || "");
      const E = x(x(h, "pPr"), "numPr");
      E && (A[k] = { id: b(x(E, "numId"), "val"), lv: b(x(E, "ilvl"), "val") });
      const j = x(h, "basedOn");
      j && (P[k] = b(j, "val"));
    }
  const K = (h) => {
      for (let k = 0; h && k < 10; k++, h = P[h]) if (A[h]) return A[h];
      return null;
    },
    T = {};
  if (f) {
    const h = {};
    for (const k of f.getElementsByTagNameNS(c, "abstractNum")) {
      const w = {};
      for (const E of k.getElementsByTagNameNS(c, "lvl")) w[b(E, "ilvl")] = b(x(E, "numFmt"), "val") || "bullet";
      h[b(k, "abstractNumId")] = w;
    }
    for (const k of f.getElementsByTagNameNS(c, "num")) T[b(k, "numId")] = h[b(x(k, "abstractNumId"), "val")] || {};
  }
  const H = (h) => {
    if (!h) return !1;
    const k = b(h, "val");
    return k == null || !/^(0|false|off|none)$/i.test(k);
  };
  function U(h) {
    const k = [],
      w = (E) => {
        for (const j of E.children) {
          const y = j.localName;
          if (!(y === "del" || y === "moveFrom" || y === "pPr" || y === "rPr"))
            if (y === "r") {
              const N = x(j, "rPr"),
                z = H(x(N, "b")),
                O = H(x(N, "i"));
              for (const R of j.children)
                R.localName === "t"
                  ? k.push({ t: R.textContent, b: z, i: O })
                  : R.localName === "tab"
                    ? k.push({ t: "    ", b: z, i: O })
                    : (R.localName === "br" || R.localName === "cr") && k.push({ br: !0 });
            } else w(j);
        }
      };
    return (w(h), k);
  }
  const I = [],
    B = {},
    G = (h) => {
      const k = x(h, "pPr"),
        w = b(x(k, "pStyle"), "val") || "",
        E = (_[w] || w).toLowerCase(),
        j = x(k, "numPr");
      let y = 0;
      const N = E.match(/(?:heading|kop)\s*(\d)/);
      N ? (y = +N[1]) : /^(title|titel)$/.test(E) && (y = 1);
      let z = null;
      const O = K(w);
      if (j || O) {
        const D = (j && b(x(j, "numId"), "val")) || (O && O.id),
          M = +((j && b(x(j, "ilvl"), "val")) || (O && O.lv) || 0);
        if (D && D !== "0") {
          const J = (T[D] || {})[M] || "bullet",
            V = D + "_" + M;
          (Object.keys(B).forEach((Y) => {
            const [ce, ue] = Y.split("_");
            ce === D && +ue > M && delete B[Y];
          }),
            (B[V] = (B[V] || 0) + 1),
            (z = {
              lv: M,
              teken:
                J === "bullet" || J === "none"
                  ? "•"
                  : J === "lowerLetter"
                    ? String.fromCharCode(96 + B[V]) + ")"
                    : J === "upperLetter"
                      ? String.fromCharCode(64 + B[V]) + "."
                      : B[V] + ".",
            }));
        }
      }
      if (!z && /list bullet|lijstopsomming|opsomming/.test(E)) z = { lv: 0, teken: "•" };
      else if (!z && /list number|lijstnummering|nummering/.test(E)) {
        const D = "st_" + E;
        ((B[D] = (B[D] || 0) + 1), (z = { lv: 0, teken: B[D] + "." }));
      }
      z ||
        Object.keys(B)
          .filter((D) => D.startsWith("st_"))
          .forEach((D) => delete B[D]);
      const R = b(x(k, "jc"), "val");
      return { soort: "p", kop: y, lijst: z, runs: U(h), midden: R === "center" };
    },
    Z = p.getElementsByTagNameNS(c, "body")[0],
    q = (h) =>
      [...h.children].flatMap((k) =>
        k.localName === "sdt" ? q(x(k, "sdtContent") || k) : k.localName === "customXml" || k.localName === "smartTag" ? q(k) : [k],
      );
  for (const h of q(Z))
    if (h.localName === "p") I.push(G(h));
    else if (h.localName === "tbl") {
      const k = [];
      for (const w of h.children) {
        if (w.localName !== "tr") continue;
        const E = [];
        for (const j of w.children) j.localName === "tc" && E.push([...j.children].filter((y) => y.localName === "p").map(G));
        k.push(E);
      }
      I.push({ soort: "tbl", rijen: k });
    }
  const W = await s.create(),
    te = {
      "": await W.embedFont(r.Helvetica),
      b: await W.embedFont(r.HelveticaBold),
      i: await W.embedFont(r.HelveticaOblique),
      bi: await W.embedFont(r.HelveticaBoldOblique),
    },
    ie = new Map(),
    oe = (h) =>
      [...String(h)]
        .map((k) => {
          if (ie.has(k)) return ie.get(k);
          let w = k;
          try {
            te[""].widthOfTextAtSize(k, 10);
          } catch {
            w = k === "→" ? "->" : k === "…" ? "..." : /\s/.test(k) ? " " : "?";
          }
          return (ie.set(k, w), w);
        })
        .join(""),
    X = (h) => te[(h.b ? "b" : "") + (h.i ? "i" : "")],
    le = o(0.1, 0.1, 0.1),
    de = o(0.8, 0.8, 0.8);
  let se = null,
    C = 0;
  const re = () => {
    ((se = W.addPage([t, n])), (C = n - a));
  };
  function ne(h, k, w, E) {
    const j = [];
    let y = [],
      N = 0;
    const z = () => {
      (j.push(y), (y = []), (N = 0));
    };
    for (const O of h) {
      if (O.br) {
        z();
        continue;
      }
      const R = oe(O.t).split(/(\s+)/);
      for (const D of R) {
        if (!D) continue;
        const M = { b: O.b || E, i: O.i },
          J = X(M).widthOfTextAtSize(D, k);
        if (/^\s+$/.test(D)) {
          y.length && (y.push({ t: " ", ...M, w: X(M).widthOfTextAtSize(" ", k) }), (N += y[y.length - 1].w));
          continue;
        }
        if (N + J > w && y.length) {
          for (; y.length && y[y.length - 1].t === " "; ) y.pop();
          z();
        }
        let V = D;
        for (; X(M).widthOfTextAtSize(V, k) > w && V.length > 1; ) {
          let Y = V.length;
          for (; Y > 1 && X(M).widthOfTextAtSize(V.slice(0, Y), k) > w; ) Y--;
          (y.push({ t: V.slice(0, Y), ...M, w: X(M).widthOfTextAtSize(V.slice(0, Y), k) }), z(), (V = V.slice(Y)));
        }
        (y.push({ t: V, ...M, w: X(M).widthOfTextAtSize(V, k) }), (N += y[y.length - 1].w));
      }
    }
    return ((y.length || !j.length) && j.push(y), j);
  }
  const ae = (h, k, w, E, j, y) => {
    for (const N of h) {
      (C - E < a && re(), (C -= E));
      let z = k;
      if (y) {
        const O = N.reduce((R, D) => R + D.w, 0);
        z = k + (j - O) / 2;
      }
      for (const O of N) (O.t.trim() && se.drawText(O.t, { x: z, y: C + E * 0.25, size: w, font: X(O), color: le }), (z += O.w));
    }
  };
  re();
  const Q = a,
    F = t - 2 * a;
  let ee = !1;
  for (const h of I)
    if (h.soort === "p") {
      if (!h.runs.some((w) => w.br || String(w.t || "").trim())) {
        (ee || (C -= 7), (ee = !0));
        continue;
      }
      if (((ee = !1), h.kop)) {
        const w = [0, 15, 13, 11.5, 11, 11, 11][h.kop] || 11;
        ((C -= h.kop <= 2 ? 10 : 6), ae(ne(h.runs, w, F, !0), Q, w, w * 1.3, F, h.midden), (C -= 3));
        continue;
      }
      if (h.lijst) {
        const w = 14 + h.lijst.lv * 16,
          E = 10.5,
          j = 14.5,
          y = ne(h.runs, E, F - w - 10, !1);
        (C - j < a && re(),
          se.drawText(oe(h.lijst.teken), { x: Q + w - 12, y: C - j + j * 0.25, size: E, font: te[""], color: le }),
          ae(y, Q + w + 2, E, j, F - w - 10, !1),
          (C -= 2));
        continue;
      }
      (ae(ne(h.runs, 10.5, F, !1), Q, 10.5, 14.5, F, h.midden), (C -= 5));
    } else {
      ee = !1;
      const k = Math.max(...h.rijen.map((N) => N.length)),
        w = F / k,
        E = 9.5,
        j = 12.5,
        y = 4;
      C -= 4;
      for (const N of h.rijen) {
        const z = N.map((M) => M.flatMap((J, V) => (V ? [{ br: !0 }, ...J.runs] : J.runs))),
          O = z.map((M) => ne(M, E, w - 2 * y, !1)),
          R = Math.max(...O.map((M) => M.length)) * j + 2 * y;
        C - R < a && re();
        const D = C;
        O.forEach((M, J) => {
          ((C = D - y), ae(M, Q + J * w + y, E, j, w - 2 * y, !1));
        });
        for (let M = 0; M < k; M++) se.drawRectangle({ x: Q + M * w, y: D - R, width: w, height: R, borderColor: de, borderWidth: 0.6 });
        C = D - R;
      }
      C -= 8;
    }
  return new File([await W.save()], e.name.replace(/\.docx$/i, ".pdf"), { type: "application/pdf" });
}
let VA_LIB = null;
function vaLib() {
  return window.PDFLib
    ? Promise.resolve(window.PDFLib)
    : (VA_LIB ||
        (VA_LIB = new Promise((e, t) => {
          const n = document.createElement("script");
          ((n.src = "/pdf-lib.min.js"),
            (n.onload = () => e(window.PDFLib)),
            (n.onerror = () => {
              ((VA_LIB = null), t(new Error("pdf-lib kon niet geladen worden")));
            }),
            document.head.appendChild(n));
        })),
      VA_LIB);
}
const vaBestand = (e) => `VBHA verslag vergadering ${fmtDate(e.datum).replace(/\//g, "-")}.pdf`;
async function vaHuisstijl(e, t, n) {
  const a = await vaLib(),
    { PDFDocument: i, StandardFonts: s, rgb: r } = a,
    o = await i.load(await e.arrayBuffer(), { ignoreEncryption: !0 }),
    l = await i.create(),
    d = await l.embedFont(s.Helvetica),
    c = await l.embedFont(s.HelveticaBold);
  let u = null;
  try {
    u = await l.embedPng(await (await fetch("/favicon.png")).arrayBuffer());
  } catch {}
  const p = await l.embedPages(o.getPages()),
    m = r(0.702, 0, 0),
    f = r(0.4, 0.4, 0.4),
    g = r(0.87, 0.87, 0.87),
    v = 595.28,
    b = 841.89,
    x = t.soort || "Vergadering",
    _ = "Verslag " + x.toLowerCase(),
    A = agLang(t.datum),
    P = fmtDate(t.datum),
    K = (S.config.get("algemeen") || {}).vereniging || "Vriendenkring Brandweer Hoofdpost Aalst",
    T = /\bvzw\b/i.test(K) ? K : K + " vzw";
  return (
    p.forEach((H, U) => {
      const I = l.addPage([v, b]);
      if ((I.drawRectangle({ x: 0, y: b - 6, width: v, height: 6, color: m }), u)) {
        const C = (44 * u.width) / u.height;
        I.drawImage(u, { x: 40, y: b - 24 - 44, width: C, height: 44 });
      }
      (I.drawText(_, { x: 96, y: b - 42, size: 15, font: c, color: r(0.13, 0.13, 0.13) }),
        I.drawText(A.charAt(0).toUpperCase() + A.slice(1) + (t.locatie ? "  ·  " + t.locatie : ""), {
          x: 96,
          y: b - 59,
          size: 9.5,
          font: d,
          color: f,
        }));
      const B = c.widthOfTextAtSize("VBHA", 15);
      I.drawText("VBHA", { x: v - 40 - B, y: b - 42, size: 15, font: c, color: m });
      const G = d.widthOfTextAtSize(T, 7.5);
      (I.drawText(T, { x: v - 40 - G, y: b - 56, size: 7.5, font: d, color: f }),
        I.drawLine({ start: { x: 40, y: b - 80 }, end: { x: v - 40, y: b - 80 }, thickness: 1.2, color: m }));
      let Z = 40,
        q = 56,
        W = v - 80,
        te = b - 80 - 14 - q;
      if (U === 0 && n && (n.aanwezig || n.verontschuldigd)) {
        const re = W - 24,
          ne = (w) => {
            const E = String(w).split(/\s+/),
              j = [];
            let y = "";
            for (const N of E) {
              const z = y ? y + " " + N : N;
              d.widthOfTextAtSize(z, 9) > re - 90 && y ? (j.push(y), (y = N)) : (y = z);
            }
            return (y && j.push(y), j.length ? j : ["-"]);
          },
          ae = ne(n.aanwezig || "-"),
          Q = ne(n.verontschuldigd || "-"),
          F = (ae.length + Q.length) * 12.5 + 16,
          ee = b - 80 - 12;
        (I.drawRectangle({ x: Z, y: ee - F, width: W, height: F, color: r(0.965, 0.965, 0.965) }),
          I.drawRectangle({ x: Z, y: ee - F, width: 3, height: F, color: m }));
        let h = ee - 8 - 12.5 + 3;
        const k = (w, E) => {
          (I.drawText(w, { x: Z + 12, y: h, size: 9, font: c, color: r(0.13, 0.13, 0.13) }),
            E.forEach((j, y) => {
              (I.drawText(j, { x: Z + 102, y: h, size: 9, font: d, color: r(0.13, 0.13, 0.13) }), (h -= 12.5));
            }));
        };
        (k("Aanwezig", ae), k("Verontschuldigd", Q), (te -= F + 12));
      }
      const ie = Math.min(W / H.width, te / H.height, 1),
        oe = H.width * ie,
        X = H.height * ie;
      (I.drawPage(H, { x: Z + (W - oe) / 2, y: q + te - X, width: oe, height: X }),
        I.drawLine({ start: { x: 40, y: 42 }, end: { x: v - 40, y: 42 }, thickness: 0.6, color: g }),
        I.drawText(`${T}  ·  ${_} ${P}`, { x: 40, y: 28, size: 7.5, font: d, color: f }));
      const le = `Pagina ${U + 1}/${p.length}`,
        de = d.widthOfTextAtSize(le, 7.5);
      (I.drawText(le, { x: v - 40 - de, y: 28, size: 7.5, font: d, color: f }),
        I.drawRectangle({ x: 0, y: 0, width: v, height: 4, color: m }));
    }),
    l.setTitle(`${_} ${P}`),
    l.setAuthor(T),
    l.setCreator("VBHA Beheer"),
    new File([await l.save()], vaBestand(t), { type: "application/pdf" })
  );
}
async function vaOk(e) {
  const t = e.dataset.id,
    n = S.vergaderingen.get(t),
    a = $("#vaErr"),
    i = VA_FILE,
    s = $("#va_datum").value;
  if (!i) {
    a.textContent = "Sleep of kies het verslag (PDF of Word).";
    return;
  }
  if (!VA_OKEXT.test(i.name) && i.type !== "application/pdf") {
    a.textContent = "Het verslag moet een PDF of een Word-bestand (.docx) zijn.";
    return;
  }
  if (i.size > 15 * 1048576) {
    a.textContent = "Het verslag is groter dan 15 MB; dat is te groot om te mailen.";
    return;
  }
  if (i.size + VA_BIJ.reduce((c, u) => c + u.size, 0) > VA_MAX) {
    a.textContent = "Verslag en bijlagen samen zijn groter dan 20 MB; dat is te groot om te mailen. Laat een bijlage weg.";
    return;
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    a.textContent = "Kies de datum van de volgende vergadering.";
    return;
  }
  if (s <= n.datum) {
    a.textContent = "De volgende vergadering moet na deze vergadering vallen.";
    return;
  }
  const r = $("#vaMail").checked,
    o = (c) => $("#va_" + c).value.trim(),
    l = vaAanwNamen(vaGekozen($("#fVa"))),
    d = vaBestuur().length ? l : null;
  ((e.disabled = !0), (e.textContent = "Bezig…"));
  try {
    let c = i;
    if (VA_WORD.test(i.name)) {
      e.textContent = "Word omzetten…";
      try {
        c = await vaWordPdf(i);
      } catch (A) {
        throw (
          console.warn("word", A),
          new Error("Het Word-bestand kon niet omgezet worden (" + (A.message || A) + "). Bewaar het in Word als PDF en probeer opnieuw.")
        );
      }
    }
    e.textContent = "Bezig…";
    let u;
    try {
      u = await vaHuisstijl(c, n, d);
    } catch (A) {
      (console.warn("huisstijl", A),
        (u = new File([c], vaBestand(n), { type: "application/pdf" })),
        toast("De huisstijl kon niet toegepast worden; het verslag wordt opgeladen zoals het is.", !0));
    }
    const p = agId("doc"),
      m = `Verslagen/${p}-${docVeilig(u.name)}`,
      { error: f } = await SB.storage.from(DOC_BUCKET).upload(m, u, { contentType: "application/pdf", upsert: !1 });
    if (f) throw f;
    await write("documenten", p, {
      naam: u.name,
      pad: m,
      map: "Verslagen",
      grootte: u.size,
      type: "application/pdf",
      omschrijving: `Verslag ${(n.titel || n.soort || "vergadering").toLowerCase()} ${fmtDate(n.datum)}`,
      door: ME_NAME || "",
      op: new Date().toISOString(),
      vergaderingId: t,
    });
    const g = [];
    for (const [A, P] of VA_BIJ.entries()) {
      e.textContent = `Bijlage ${A + 1}/${VA_BIJ.length} opladen…`;
      const K = agId("doc"),
        T = `Verslagen/Bijlagen/${K}-${docVeilig(P.name)}`,
        H = P.type || "application/octet-stream",
        U = await SB.storage.from(DOC_BUCKET).upload(T, P, { contentType: H, upsert: !1 });
      if (U.error) throw new Error(P.name + ": " + U.error.message);
      (await write("documenten", K, {
        naam: P.name,
        pad: T,
        map: "Verslagen/Bijlagen",
        grootte: P.size,
        type: H,
        omschrijving: `Bijlage bij het verslag ${(n.titel || n.soort || "vergadering").toLowerCase()} ${fmtDate(n.datum)}`,
        door: ME_NAME || "",
        op: new Date().toISOString(),
        vergaderingId: t,
        bijlageVan: p,
      }),
        g.push(K));
    }
    e.textContent = "Bezig…";
    const v = $("#va_soort").value,
      b = vaBestaand({ ...n, soort: v }, s),
      x = b ? b.id : agId("verg"),
      _ = { ...(b ? stripId(b) : { titel: "" }), soort: v, datum: s, uur: o("uur"), locatie: o("loc"), agenda: o("ag") };
    if (
      (b || (_.inMail = vgInMail(_)),
      await write("vergaderingen", x, _),
      await write("vergaderingen", t, {
        ...stripId(S.vergaderingen.get(t) || n),
        afgerond: { op: new Date().toISOString(), door: ME_NAME || "", volgendeId: x, verslagDoc: p, ...(g.length ? { bijlagen: g } : {}) },
        ...(d ? { aanwezig: l.aanwezig, verontschuldigd: l.verontschuldigd } : {}),
      }),
      r)
    ) {
      const A = await api("/api/mail?f=vergadering-afgerond", { method: "POST", body: JSON.stringify({ id: t }) });
      (closeModal(), toast("Afgerond. Verslag en nieuwe datum gemaild naar " + A.aan.join(", ") + "."));
    } else (closeModal(), toast("Vergadering afgerond en volgende vergadering aangemaakt."));
  } catch (c) {
    ((e.disabled = !1), (e.textContent = "Afronden"), (a.textContent = "Niet gelukt: " + (c.message || c)));
  }
}
{
  const e = vgForm;
  vgForm = function (t, n) {
    if ((e(t, n), !n || !t)) return;
    const a = $("#vgErr");
    a && (canWrite || t.afgerond) && a.insertAdjacentHTML("beforebegin", vaBlok(t, n));
  };
}
(document.addEventListener("change", (e) => {
  if (e.target.id === "vaFile") {
    const t = e.target.files[0],
      n = $("#vaFn");
    n && (n.innerHTML = t ? ic("verslagen") + esc(t.name) : ic("upload") + "Kies het verslag…");
  }
}),
  document.addEventListener("click", async (e) => {
    const t = e.target.closest("[data-va]");
    if (!t) return;
    e.preventDefault();
    const n = t.dataset.id;
    switch (t.dataset.va) {
      case "start":
        vaDialoog(n);
        break;
      case "terug": {
        const a = S.vergaderingen.get(n);
        a && vgForm(a, n);
        break;
      }
      case "ok":
        vaOk(t);
        break;
      case "dl": {
        const a = S.documenten.get(n);
        if (a)
          try {
            window.open(await docUrl(a, !1), "_blank");
          } catch (i) {
            toast(i.message, !0);
          }
        break;
      }
      case "volg": {
        const a = S.vergaderingen.get(n);
        a && vgForm(a, n);
        break;
      }
      case "mail":
        try {
          const a = await api("/api/mail?f=vergadering-afgerond", { method: "POST", body: JSON.stringify({ id: n }) });
          (toast("Gemaild naar " + a.aan.join(", ") + "."),
            S.vergaderingen.get(n) && setTimeout(() => vgForm(S.vergaderingen.get(n), n), 600));
        } catch (a) {
          toast(a.message, !0);
        }
        break;
    }
  }),
  document.addEventListener(
    "click",
    (e) => {
      const t = e.target.closest('[data-va="agenda"]');
      if (!t) return;
      (e.preventDefault(), e.stopPropagation());
      const n = S.vergaderingen.get(t.dataset.id);
      n && ((location.hash = "#agenda"), setTimeout(() => vgForm(S.vergaderingen.get(n.id), n.id), 150));
    },
    !0,
  ));
function vaDatumUitNaam(e) {
  e = String(e || "");
  let t = e.match(/(?:^|\D)(\d{2})[-_. ]?(\d{2})[-_. ]?(20\d{2})(?:\D|$)/);
  return t
    ? dtParse(t[1] + "/" + t[2] + "/" + t[3])
    : ((t = e.match(/(20\d{2})[-_.](\d{2})[-_.](\d{2})/)), t ? dtParse(t[3] + "/" + t[2] + "/" + t[1]) : "");
}
const vaVanDag = (e) =>
  [...S.vergaderingen.values()]
    .filter((t) => t.datum === e)
    .sort((t, n) => (t.soort === "Bestuursvergadering" ? 0 : 1) - (n.soort === "Bestuursvergadering" ? 0 : 1))[0];
let VA_BULK = [];
function vaBulk() {
  ((VA_BULK = []),
    modal(
      "Verslagen opladen",
      `<div class="form"><p class="full muted small" style="margin:0">Kies één of meer verslagen (PDF). De datum wordt uit de bestandsnaam gehaald; pas ze aan als dat nodig is. Elk verslag wordt in de VBHA-huisstijl gezet, bij de vergadering van die dag bewaard (of er wordt een vergadering aangemaakt) en de vergadering wordt afgerond. <b>Er worden geen mails verstuurd.</b></p>
  <label class="va-file full" for="vaBulkF"><span>${ic("upload")}PDF-bestanden kiezen…</span></label><input type="file" id="vaBulkF" accept="application/pdf,.pdf" multiple hidden>
  <div class="full" id="vaBulkL"></div><div class="err full" id="vaBulkErr"></div></div>`,
      '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" data-va="bulkOk" disabled id="vaBulkOk">Opladen</button>',
      { wide: !0 },
    ));
}
function vaBulkLijst() {
  const e = $("#vaBulkL");
  if (!e) return;
  e.innerHTML = VA_BULK.length
    ? `<div class="va-bl">${VA_BULK.map((n, a) => {
        const i = n.datum && vaVanDag(n.datum);
        return `<div class="va-br"><span class="va-bn" title="${esc(n.file.name)}">${ic("verslagen")}${esc(n.file.name)}</span>
    <input type="date" class="va-bd" data-i="${a}" value="${esc(n.datum)}" aria-label="Datum vergadering">
    <span class="va-bm small">${n.datum ? (i ? (i.afgerond && i.afgerond.verslagDoc ? '<span class="out">heeft al een verslag</span>' : "bij " + esc((i.titel || i.soort || "vergadering").toLowerCase())) : "nieuwe bestuursvergadering") : '<span class="out">kies de datum</span>'}</span>
    <button type="button" class="btn sm ghost" data-va="bulkWeg" data-i="${a}" aria-label="Weglaten">${ic("x")}</button></div>`;
      }).join("")}</div>`
    : "";
  const t = $("#vaBulkOk");
  t && (t.disabled = !VA_BULK.length || VA_BULK.some((n) => !n.datum));
}
async function vaBulkOk(e) {
  const t = $("#vaBulkErr");
  if (VA_BULK.some((s) => !s.datum)) {
    t.textContent = "Vul voor elk verslag de datum in.";
    return;
  }
  const n = VA_BULK.filter((s) => {
    const r = vaVanDag(s.datum);
    return r && r.afgerond && r.afgerond.verslagDoc;
  });
  if (n.length && !e.dataset.zeker) {
    ((e.dataset.zeker = "1"),
      (t.textContent = `${n.length === 1 ? "Eén vergadering heeft" : n.length + " vergaderingen hebben"} al een verslag. Klik nog eens op Opladen om het te vervangen (het oude verslag blijft in Documenten staan).`));
    return;
  }
  e.disabled = !0;
  let a = 0;
  const i = [];
  for (const [s, r] of VA_BULK.entries()) {
    e.textContent = `Bezig… ${s + 1}/${VA_BULK.length}`;
    try {
      let o = vaVanDag(r.datum),
        l = o && o.id;
      (o ||
        ((l = agId("verg")),
        (o = { soort: "Bestuursvergadering", titel: "", datum: r.datum, uur: "", locatie: "", agenda: "", inMail: !1 }),
        await write("vergaderingen", l, o)),
        (r.vid = l));
      let d;
      try {
        d = await vaHuisstijl(r.file, o);
      } catch (f) {
        (console.warn(f),
          (d = new File([r.file], vaBestand(o), { type: "application/pdf" })),
          i.push(r.file.name + ": huisstijl niet gelukt, opgeladen zoals het is"));
      }
      const c = agId("doc"),
        u = `Verslagen/${c}-${docVeilig(d.name)}`,
        { error: p } = await SB.storage.from(DOC_BUCKET).upload(u, d, { contentType: "application/pdf", upsert: !1 });
      if (p) throw p;
      await write("documenten", c, {
        naam: d.name,
        pad: u,
        map: "Verslagen",
        grootte: d.size,
        type: "application/pdf",
        omschrijving: `Verslag ${(o.titel || o.soort || "vergadering").toLowerCase()} ${fmtDate(o.datum)}`,
        door: ME_NAME || "",
        op: new Date().toISOString(),
        vergaderingId: l,
      });
      const m = S.vergaderingen.get(l) || o;
      (await write("vergaderingen", l, {
        ...stripId(m),
        afgerond: {
          ...(m.afgerond || {}),
          op: (m.afgerond && m.afgerond.op) || new Date().toISOString(),
          door: ME_NAME || "",
          verslagDoc: c,
          zonderMail: !0,
        },
      }),
        a++);
    } catch (o) {
      i.push(r.file.name + ": " + (o.message || o));
    }
  }
  (closeModal(),
    i.length
      ? modal(
          "Verslagen opladen",
          `<p style="margin:0 0 8px">${a} ${a === 1 ? "verslag" : "verslagen"} opgeladen.</p><div class="note">${i.map(esc).join("<br>")}</div>`,
          '<button class="btn primary" data-act="closeModal">Sluiten</button>',
        )
      : toast(`${a} ${a === 1 ? "verslag" : "verslagen"} opgeladen. Er werden geen mails verstuurd.`),
    (AG.oud = !0),
    render(!0));
}
(document.addEventListener("change", (e) => {
  const t = e.target;
  if (t.id === "vaBulkF") {
    for (const n of t.files)
      VA_BULK.some((a) => a.file.name === n.name && a.file.size === n.size) || VA_BULK.push({ file: n, datum: vaDatumUitNaam(n.name) });
    (VA_BULK.sort((n, a) => String(n.datum).localeCompare(String(a.datum))), (t.value = ""), vaBulkLijst());
  }
  t.classList && t.classList.contains("va-bd") && ((VA_BULK[+t.dataset.i].datum = t.value), vaBulkLijst());
}),
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-va]");
    t &&
      (t.dataset.va === "bulk"
        ? vaBulk()
        : t.dataset.va === "bulkOk"
          ? vaBulkOk(t)
          : t.dataset.va === "bulkWeg" && (VA_BULK.splice(+t.dataset.i, 1), vaBulkLijst()));
  }));
const vaBestuur = () =>
  [...S.leden.values()].filter((e) => e.bestuur && !e.geenLid).sort((e, t) => String(e.voornaam).localeCompare(String(t.voornaam), "nl"));
let VA_PDFJS = null;
(Promise.withResolvers ||
  (Promise.withResolvers = function () {
    let e, t;
    return {
      promise: new this((a, i) => {
        ((e = a), (t = i));
      }),
      resolve: e,
      reject: t,
    };
  }),
  typeof ReadableStream < "u" &&
    !ReadableStream.prototype[Symbol.asyncIterator] &&
    ((ReadableStream.prototype.values = function ({ preventCancel: e = !1 } = {}) {
      const t = this.getReader();
      return {
        async next() {
          try {
            const n = await t.read();
            return (n.done && t.releaseLock(), n);
          } catch (n) {
            throw (t.releaseLock(), n);
          }
        },
        async return(n) {
          if (e) t.releaseLock();
          else {
            const a = t.cancel(n);
            (t.releaseLock(), await a);
          }
          return { done: !0, value: n };
        },
        [Symbol.asyncIterator]() {
          return this;
        },
      };
    }),
    (ReadableStream.prototype[Symbol.asyncIterator] = ReadableStream.prototype.values)));
async function vaTekst(e) {
  VA_PDFJS ||
    (VA_PDFJS = import("/pdfjs/pdf.min.mjs")
      .then((i) => ((i.GlobalWorkerOptions.workerSrc = "/pdfjs/worker-pf.mjs"), i))
      .catch((i) => {
        throw ((VA_PDFJS = null), i);
      }));
  const t = await VA_PDFJS,
    n = await t.getDocument({ data: new Uint8Array(await e.arrayBuffer()) }).promise;
  let a = "";
  for (let i = 1; i <= Math.min(n.numPages, 2); i++) {
    const s = await (await n.getPage(i)).getTextContent();
    a +=
      s.items
        .map(
          (r) =>
            r.str +
            (r.hasEOL
              ? `
`
              : ""),
        )
        .join("") +
      `
`;
  }
  return a;
}
function vaAanwUitTekst(e) {
  const t = String(e || "").match(/aanwezig(?:en)?\s*[:\-–]\s*([\s\S]*?)(?:\n\s*\n|verontschuldigd|afwezig|\n\s*\d+[.)]\s|$)/i);
  if (!t) return null;
  const n = norm(t[1])
      .split(/[^a-z0-9]+/)
      .filter(Boolean),
    a = vaBestuur(),
    i = [];
  for (const s of a) {
    const r = norm(s.voornaam).split(/\s+/)[0],
      o = norm(s.naam).split(/\s+/).pop();
    ((r && n.includes(r)) || (o && o.length > 3 && n.includes(o))) && i.push(s.id);
  }
  return i;
}
async function vaAanwVanBestand(e) {
  try {
    return vaAanwUitTekst(await vaTekst(e));
  } catch (t) {
    return (console.warn("tekst uit pdf", t), null);
  }
}
function vaAanwHtml(e, t) {
  const n = vaBestuur();
  return n.length
    ? `<span class="lbl">Aanwezig (punten in het puntensysteem)</span>${t ? `<span class="help" style="margin:0 0 6px">${esc(t)}</span>` : ""}<div class="hr-soorten va-aw">${n.map((a) => `<label><input type="checkbox" name="vaA" value="${esc(a.id)}"${(e || []).includes(a.id) ? " checked" : ""}>${esc(a.voornaam)} ${esc(a.naam)}</label>`).join("")}</div>`
    : '<span class="lbl">Aanwezig (punten)</span><div class="muted small">Duid eerst de bestuursleden aan in de ledenlijst (eigenschappen van een lid › Bestuurslid).</div>';
}
const vaGekozen = (e) => [...(e || document).querySelectorAll('input[name="vaA"]:checked')].map((t) => t.value);
async function vaPuntenBatch(e) {
  const t = new Map(),
    n = [];
  for (
    let a = 0;
    a < 40 &&
    e.some((i) => {
      const s = S.vergaderingen.get(i.vid);
      return !s || !s.afgerond;
    });
    a++
  )
    await new Promise((i) => setTimeout(i, 100));
  for (const { vid: a, ids: i } of e) {
    const s = S.vergaderingen.get(a);
    if (!s) continue;
    const r = Number(String(s.datum).slice(0, 4)),
      o = new Set(s.puntenIds || []),
      l = new Set(i);
    n.push([a, [...l]]);
    for (const d of new Set([...o, ...l])) {
      const c = (l.has(d) ? 1 : 0) - (o.has(d) ? 1 : 0);
      if (c) {
        const u = r + "_" + d;
        t.set(u, (t.get(u) || 0) + c);
      }
    }
  }
  for (const [a, i] of t) {
    if (!i) continue;
    const [s, ...r] = a.split("_"),
      o = r.join("_"),
      l = S.jaarleden.get(a),
      d = { ...(l ? stripId(l) : { jaar: +s, lidId: o }), jaar: +s, lidId: o };
    ((d.vergaderingen = Math.max(0, (Number(d.vergaderingen) || 0) + i)),
      S.jaarleden.set(a, { ...d, id: a }),
      (dirty = !0),
      await write("jaarleden", a, d, { oud: l || null }));
  }
  for (const [a, i] of n) {
    const s = S.vergaderingen.get(a);
    await write("vergaderingen", a, { ...stripId(s), aanwezigIds: i, puntenIds: i });
  }
}
const vaPuntenZet = (e, t) => vaPuntenBatch([{ vid: e, ids: t }]);
{
  const e = vaOk;
  vaOk = async function (t) {
    const n = t.dataset.id,
      a = vaGekozen($("#fVa"));
    if ((await e(t), !$("#fVa") && (a.length || ((S.vergaderingen.get(n) || {}).puntenIds || []).length)))
      try {
        await vaPuntenZet(n, a);
      } catch (i) {
        toast("Punten niet bijgewerkt: " + (i.message || i), !0);
      }
  };
}
{
  const e = vaBulkLijst;
  vaBulkLijst = function () {
    e();
    const t = new Map(vaBestuur().map((n) => [n.id, n]));
    VA_BULK.forEach((n, a) => {
      n.aanw === void 0 &&
        ((n.aanw = null),
        (n.aanwP = vaAanwVanBestand(n.file).then((r) => {
          ((n.aanw = r || []), (n.aanwKlaar = !0), vaBulkLijst());
        })));
      const i = $$("#vaBulkL .va-br")[a];
      if (!i) return;
      const s = document.createElement("div");
      ((s.className = "va-baw small"),
        (s.textContent = n.aanwKlaar
          ? n.aanw.length
            ? "Aanwezig: " + n.aanw.map((r) => (t.get(r) || {}).voornaam).join(", ")
            : "Geen aanwezigen herkend"
          : "Aanwezigen zoeken…"),
        i.appendChild(s));
    });
  };
}
{
  const e = vaBulkOk;
  vaBulkOk = async function (t) {
    ((t.disabled = !0),
      (t.textContent = "Aanwezigen zoeken…"),
      await Promise.all(VA_BULK.map((i) => i.aanwP).filter(Boolean)),
      (t.disabled = !1));
    const n = VA_BULK.slice();
    await e(t);
    const a = n.filter((i) => i.vid && (i.aanw || []).length).map((i) => ({ vid: i.vid, ids: i.aanw }));
    try {
      await vaPuntenBatch(a);
    } catch (i) {
      toast("Punten niet bijgewerkt: " + (i.message || i), !0);
    }
    render(!0);
  };
}
{
  const e = vgForm;
  vgForm = function (t, n) {
    if ((e(t, n), !n || !t || !t.afgerond)) return;
    const a = $(".va-ok");
    a &&
      (a.insertAdjacentHTML(
        "beforeend",
        `<div class="va-awb">${vaAanwHtml(t.aanwezigIds || [], "")}${canWrite ? `<div><button type="button" class="btn sm" data-va="aanwOk" data-id="${esc(n)}">Aanwezigheid bewaren</button></div>` : ""}</div>`,
      ),
      canWrite || a.querySelectorAll('input[name="vaA"]').forEach((i) => (i.disabled = !0)));
  };
}
document.addEventListener("click", async (e) => {
  const t = e.target.closest('[data-va="aanwOk"]');
  if (t) {
    t.disabled = !0;
    try {
      (await vaPuntenZet(t.dataset.id, vaGekozen(t.closest(".va-awb"))), toast("Aanwezigheid en punten bijgewerkt."));
    } catch (n) {
      toast(n.message, !0);
    } finally {
      t.disabled = !1;
    }
  }
});
function vaVerslagDocs() {
  return [...S.documenten.values()]
    .filter(
      (e) =>
        String(e.map || "").startsWith("Verslagen") &&
        !e.bijlageVan &&
        !/^Verslagen\/Bijlagen/.test(e.map || "") &&
        !/template/i.test(e.map + " " + e.naam),
    )
    .sort((e, t) => String(t.op || "").localeCompare(String(e.op || "")));
}
function vaRaad(e, t) {
  const [n, a, i] = String(e.datum || "").split("-");
  if (!n) return null;
  const s = [`${i}-${a}-${n}`, `${i}.${a}.${n}`, `${i}_${a}_${n}`, `${n}-${a}-${i}`, `${n}${a}${i}`, `${i}${a}${n}`];
  return t.find((r) => s.some((o) => String(r.naam).includes(o))) || null;
}
document.addEventListener(
  "click",
  async (e) => {
    const t = e.target.closest('[data-va="koppel"],[data-va="koppelOk"],[data-va="koppelX"]');
    if (!t) return;
    (e.preventDefault(), e.stopPropagation());
    const n = t.dataset.id,
      a = S.vergaderingen.get(n);
    if (!a) return;
    const i = $("#vaKopR");
    if (t.dataset.va === "koppelX") {
      vgForm(a, n);
      return;
    }
    if (t.dataset.va === "koppel") {
      const r = vaVerslagDocs();
      if (!r.length) {
        toast("Er staan nog geen verslagen in Documenten › Verslagen.", !0);
        return;
      }
      const o = vaRaad(a, r),
        l = a.afgerond && a.afgerond.verslagDoc;
      i.innerHTML = `<div style="display:flex;flex-direction:column;gap:8px;width:100%"><label class="small" for="vaKopS"><b>Verslag uit Documenten › Verslagen</b></label>
      <select id="vaKopS" class="sel">${r.map((d) => `<option value="${esc(d.id)}"${(l ? d.id === l : o && d.id === o.id) ? " selected" : ""}>${esc(d.naam)}${d.map !== "Verslagen" ? " (" + esc(d.map.replace(/^Verslagen\/?/, "")) + ")" : ""}</option>`).join("")}</select>
      ${o && !l ? '<span class="muted small">Voorgesteld op basis van de datum in de bestandsnaam.</span>' : ""}
      <div class="bar" style="gap:8px"><button type="button" class="btn sm primary" data-va="koppelOk" data-id="${esc(n)}">Koppelen</button><button type="button" class="btn sm ghost" data-va="koppelX" data-id="${esc(n)}">Annuleren</button></div></div>`;
      return;
    }
    const s = $("#vaKopS").value;
    if (s) {
      t.disabled = !0;
      try {
        const r = S.vergaderingen.get(n) || a,
          o = r.afgerond || { op: new Date().toISOString(), door: ME_NAME || "", zonderMail: !0 };
        (await write("vergaderingen", n, { afgerond: { ...o, verslagDoc: s } }, { merge: !0 }),
          toast("Verslag gekoppeld aan de vergadering."),
          setTimeout(() => {
            const l = S.vergaderingen.get(n);
            l && vgForm(l, n);
          }, 400));
      } catch {
        (toast("Koppelen lukte niet.", !0), (t.disabled = !1));
      }
    }
  },
  !0,
);
{
  const e = docEdit;
  docEdit = function (t) {
    if (
      (e(t), !t || !String(t.map || "").startsWith("Verslagen") || t.bijlageVan || /template/i.test((t.map || "") + " " + (t.naam || "")))
    )
      return;
    const n = $("#fDoc");
    if (!n) return;
    const a = [...S.vergaderingen.values()].filter((d) => d.datum && d.datum <= todayISO()).sort((d, c) => c.datum.localeCompare(d.datum)),
      i = a.find((d) => d.afgerond && d.afgerond.verslagDoc === t.id),
      s = i ? null : a.find((d) => !(d.afgerond && d.afgerond.verslagDoc) && vaRaad(d, [t])),
      r = (d) =>
        [d.titel || d.soort || "Vergadering", fmtDate(d.datum)].join(" · ") +
        (d.afgerond && d.afgerond.verslagDoc && d.afgerond.verslagDoc !== t.id ? " (heeft al een verslag)" : "");
    n.insertAdjacentHTML(
      "beforeend",
      fld(
        "dcV",
        "Verslag van vergadering",
        `<select id="dcV" class="sel"><option value="">Niet gekoppeld</option>${a
          .slice(0, 80)
          .map((d) => `<option value="${esc(d.id)}"${(i ? d.id === i.id : s && d.id === s.id) ? " selected" : ""}>${esc(r(d))}</option>`)
          .join("")}</select>`,
        "full",
      ),
    );
    const o = $("#dcOk");
    if (!o) return;
    const l = o.onclick;
    o.onclick = async function () {
      const d = ($("#dcV") || {}).value || "",
        c = i ? i.id : "";
      if (d !== c)
        try {
          if (c) {
            const u = S.vergaderingen.get(c);
            if (u && u.afgerond) {
              const p = { ...u.afgerond };
              (delete p.verslagDoc, await write("vergaderingen", c, { ...stripId(u), afgerond: p }));
            }
          }
          if (d) {
            const u = S.vergaderingen.get(d);
            if (u) {
              const p = u.afgerond || { op: new Date().toISOString(), door: ME_NAME || "", zonderMail: !0 };
              await write("vergaderingen", d, { ...stripId(u), afgerond: { ...p, verslagDoc: t.id } });
            }
          }
        } catch {
          toast("Koppelen aan de vergadering lukte niet.", !0);
        }
      return l.apply(this, arguments);
    };
  };
}
const INK_MAP = "Inkomende facturen";
(DOC_MAPPEN.includes(INK_MAP) || DOC_MAPPEN.splice(Math.max(0, DOC_MAPPEN.indexOf("Andere")), 0, INK_MAP),
  ROUTES.some((e) => e[0] === "inkomend") || ROUTES.push(["inkomend", "Inkomende facturen"]));
var NAV_ALIAS = (typeof NAV_ALIAS < "u" && NAV_ALIAS) || {};
NAV_ALIAS.inkomend = "facturen";
{
  const e = NAV.find((t) => t.id === "boekhouding");
  e && (e.items = e.items.filter((t) => t[0] !== "inkomend"));
}
function fcOpenTeller() {
  try {
    return S.facturen ? [...S.facturen.values()].filter((e) => ["open", "deels", "vervallen"].includes(fcStatus(e))).length : 0;
  } catch {
    return 0;
  }
}
function fcTabs(e) {
  const t = typeof fcOpenTeller == "function" ? fcOpenTeller() : 0,
    n = inkMag() ? inkDocs().filter(inkOpen).length : 0;
  return `<nav class="ka-tabs" aria-label="Soort facturen"><a href="#facturen" class="${e === "facturen" ? "on" : ""}"${e === "facturen" ? ' aria-current="page"' : ""}><span class="tl">Uitgaande facturen</span><span class="ts">Uitgaand</span>${t ? `<span class="cnt">${t}</span>` : ""}</a><a href="#inkomend" class="${e === "inkomend" ? "on" : ""}"${e === "inkomend" ? ' aria-current="page"' : ""}><span class="tl">Inkomende facturen</span><span class="ts">Inkomend</span>${n ? `<span class="cnt">${n}</span>` : ""}</a></nav>`;
}
{
  const e = VIEWS.facturen,
    t = function () {
      const n = e.apply(this, arguments),
        a = n.body;
      return (
        (n.sub = "Onze facturen en creditnota's, met automatische opvolging van de betalingen"),
        (n.body = function () {
          return fcTabs("facturen") + a.apply(this, arguments);
        }),
        n
      );
    };
  (Object.assign(t, e), (VIEWS.facturen = t));
}
(typeof BOEK_ROUTES < "u" && BOEK_ROUTES.add("inkomend"),
  (ICON.inkomend = '<path d="M4 13h4l2 3h4l2-3h4"/><path d="M4 13l2.5-7h11L20 13v6H4z"/><path d="M12 3v7m-3-3l3 3 3-3"/>'));
const INK = { f: "open", srv: null, txt: new Map(), bezig: new Set() },
  inkMag = () => ROL === "admin" || ROL === "boekhouder",
  inkDocs = () =>
    [...S.documenten.values()]
      .filter((e) => e.map === INK_MAP && !(e.inkomend && e.inkomend.dubbelVan))
      .sort((e, t) =>
        String((t.inkomend && t.inkomend.ontvangen) || t.op).localeCompare(String((e.inkomend && e.inkomend.ontvangen) || e.op)),
      ),
  inkBoekVan = (e) => [...S.boekingen.values()].filter((t) => t.documentId === e),
  inkVan = (e) => (e.inkomend && (e.inkomend.leverancier || e.inkomend.vanNaam || e.inkomend.van)) || e.door || "",
  inkDatum = (e) => String((e.inkomend && e.inkomend.ontvangen) || e.op || "").slice(0, 10),
  inkSom = (e) => Math.round(inkBoekVan(e).reduce((t, n) => t + (Number(n.bedrag) || 0), 0) * 100) / 100,
  inkTot = (e) => Number(e.inkomend && e.inkomend.totaal) || 0,
  inkOpen = (e) => {
    if (!inkBoekVan(e.id).length) return !0;
    const t = inkTot(e);
    return t > 0 && inkSom(e.id) < t - 0.005;
  };
async function inkLees(e) {
  if (!(INK.txt.has(e.id) || INK.bezig.has(e.id) || !/pdf/i.test(e.type || e.naam))) {
    INK.bezig.add(e.id);
    try {
      const t = await fetch(await docUrl(e, !1)),
        n = new File([await t.blob()], e.naam, { type: "application/pdf" });
      INK.txt.set(
        e.id,
        inkAnalyse(
          await vaTekst(n),
          [e.omschrijving, e.naam && /factuur|invoice/i.test(e.naam) ? e.naam.replace(/\.pdf$/i, "") : ""].filter(Boolean).join(` 
 `),
        ),
      );
    } catch (t) {
      (console.warn("pdf lezen", t),
        INK.txt.set(e.id, { fout: !0, reden: String((t && (t.name || "") + ": " + (t.message || t)) || "onbekend").slice(0, 160) }));
    } finally {
      (INK.bezig.delete(e.id), route() === "inkomend" && inkHerteken(), inkAutoPlan());
    }
  }
}
const inkNrNorm = (e) =>
    String(e || "")
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .replace(/^0+/, ""),
  inkLevNorm = (e) =>
    norm(String(e || "").replace(/\b(bvba|bv|nv|vzw|sa|srl|sprl|company|cvba|commv)\b\.?/gi, "")).replace(/[^a-z0-9]/g, "");
function inkDubbel(e, t, n, a) {
  const i = inkNrNorm(e);
  if (i.length < 3) return null;
  const s = inkLevNorm(t);
  for (const r of S.documenten.values()) {
    if (r.map !== INK_MAP || r.id === a || (r.inkomend && r.inkomend.dubbelVan) || inkNrNorm(inkNrVan(r)) !== i) continue;
    const o = inkLevNorm(inkVan(r)),
      l = INK.txt.get(r.id) || {},
      d = Number(l.totaal || (r.inkomend && (r.inkomend.bedragPdf || r.inkomend.totaal)) || 0);
    if (s && o ? s === o || s.includes(o) || o.includes(s) : !n || !d || Math.abs(d - n) < 0.01) return r;
  }
  return null;
}
function inkNrUit(e) {
  const t =
    /(?:factuur|invoice|facture|rekening)\s*(?:nummer|nr\.?|n°|no\.?|number|num[ée]ro)?\s*[:#.]?\s*([A-Z]{0,4}[-\/]?\d[\dA-Z\-\/.]{2,})/gi;
  let n;
  for (; (n = t.exec(String(e || ""))); ) {
    let a = n[1].replace(/[.\-\/]+$/, "");
    const i = a.match(/^([A-Z]{0,4}[-\/]?\d[\dA-Z\-\/]*?)(?=\d{1,2}[\/.]\d{1,2}[\/.]\d{2,4}|[A-Z][a-z])/);
    if ((i && (a = i[1]), !/^\d{1,2}[\/.\-]\d{1,2}[\/.\-]\d{2,4}/.test(a) && !((a.match(/\d/g) || []).length < 3))) return a.slice(0, 30);
  }
  return "";
}
function inkAnalyse(e, t) {
  const n = String(e || ""),
    a = [],
    i = [],
    s = /(?:€|EUR)?\s*(-?\d{1,3}(?:[.\s ]\d{3})*,\d{2}|-?\d+,\d{2}|-?\d+\.\d{2})(?!\d)/g;
  for (const m of n.split(/\n/)) {
    let f;
    const g = /totaal|te betalen|total|bedrag|saldo|amount due|à payer/i.test(m);
    for (; (f = s.exec(m)); ) {
      const v = f[1].replace(/[\s ]/g, ""),
        b = /,\d{2}$/.test(v) ? Number(v.replace(/\./g, "").replace(",", ".")) : Number(v);
      b > 0 && b < 1e6 && (a.push(b), g && i.push(b));
    }
  }
  const r = (n.match(/\+{3}\s*(\d{3})\s*\/\s*(\d{4})\s*\/\s*(\d{5})\s*\+{3}/) || []).slice(1).join(""),
    o = inkNrUit(t) || inkNrUit(n),
    l = i.length ? Math.max(...i) : a.length ? Math.max(...a) : null,
    d = /(\d{1,2})[\/.\-](\d{1,2})[\/.\-](20\d{2})/,
    c =
      n.match(
        new RegExp("(?:factuur\\s*datum|datum\\s*factuur|invoice\\s*date|date\\s*de\\s*facture|datum)\\s*[:]?\\s*" + d.source, "i"),
      ) || n.match(d);
  let u = "";
  if (c) {
    const m = c.length - 3,
      f = +c[m],
      g = +c[m + 1],
      v = +c[m + 2];
    f >= 1 && f <= 31 && g >= 1 && g <= 12 && (u = `${v}-${String(g).padStart(2, "0")}-${String(f).padStart(2, "0")}`);
  }
  let p = "";
  {
    const m =
      n.match(/(?:^|\n)\s*(?:van|from|leverancier|verkoper|supplier|fournisseur)\s*:?\s*\n\s*([^\n]{3,60})/i) ||
      n.match(/(?:^|\n)\s*(?:leverancier|verkoper|supplier)\s*:\s*([^\n]{3,60})/i);
    if (m) {
      const f = m[1].trim();
      !/vriendenkring|brandweer\s*hoofdpost|vbha|^(aan|to|à|klant|client|factuur)\b/i.test(f) && /[a-z]{3}/i.test(f) && (p = f);
    }
  }
  if (!p) {
    const m = new Map(),
      f =
        /^(vbha|brandweer|gmail|googlemail|hotmail|outlook|live|msn|yahoo|icloud|me|telenet|skynet|proximus|scarlet|pandora|google|apple|microsoft|adobe|fgov|belgium|economie|kbopub|ejustice|europa|w3|schema|sepa|epc|bancontact|payconiq|wero|kbc|belfius|ing|bnpparibasfortis|fortis|argenta|crelan|beobank|axa|bpost)$/i;
    for (const v of n.matchAll(
      /(?:www\.|@|https?:\/\/)([a-z0-9][a-z0-9-]{1,40})\.(?:[a-z0-9-]+\.)*(?:be|com|nl|eu|net|org|de|fr|lu|co\.uk|io|shop)\b/gi,
    )) {
      const b = v[1].toLowerCase();
      f.test(b) || m.set(b, (m.get(b) || 0) + 1);
    }
    const g = [...m].sort((v, b) => b[1] - v[1])[0];
    g &&
      (p = g[0]
        .split("-")
        .map((v) => v.charAt(0).toUpperCase() + v.slice(1))
        .join("-"));
  }
  return { tekst: norm(n), bedragen: [...new Set(a)], totaal: l, ogm: r, nr: o, datum: u, lev: p };
}
let INK_STOP = null;
function inkStop() {
  if (INK_STOP) return INK_STOP;
  const e = norm(((S.config && S.config.get && S.config.get("algemeen")) || {}).vereniging || "Vriendenkring Brandweer Hoofdpost Aalst");
  return (
    (INK_STOP = new Set([
      "bvba",
      "comm",
      "vzw",
      "sprl",
      "nv",
      "bv",
      "srl",
      "company",
      "invoicing",
      "factuur",
      "facturatie",
      "belgie",
      "belgium",
      "aalst",
      "brandweer",
      "vriendenkring",
      "hoofdpost",
      "zone",
      "zuidoost",
      ...e.split(/[^a-z0-9]+/).filter((t) => t.length >= 4),
    ])),
    INK_STOP
  );
}
function inkVoorstel(e) {
  const t = INK.txt.get(e.id);
  if (!t || t.fout) return [];
  const n = inkDatum(e),
    a = new Date(n + "T12:00").getTime(),
    i = norm(inkVan(e)),
    s = inkSom(e.id),
    r = inkTot(e) || t.totaal || 0,
    o = s > 0 && r ? Math.round((r - s) * 100) / 100 : t.totaal,
    l = [...S.boekingen.values()]
      .filter((d) => d.richting === "uit" && !d.documentId)
      .map((d) => {
        let c = 0;
        const u = [];
        o && Math.abs(d.bedrag - o) < 0.005
          ? ((c += 5), u.push(s > 0 ? "resterend bedrag" : "zelfde bedrag"))
          : t.bedragen.some((g) => Math.abs(g - d.bedrag) < 0.005) && ((c += 3), u.push("bedrag in de factuur"));
        const p = String(d.mededeling || "");
        (t.ogm && p.replace(/\D/g, "").includes(t.ogm) && ((c += 6), u.push("gestructureerde mededeling")),
          t.nr &&
            t.nr.length >= 4 &&
            p.toUpperCase().replace(/\s/g, "").includes(t.nr.toUpperCase()) &&
            ((c += 5), u.push("factuurnummer")),
          norm(d.partij || "")
            .split(/[^a-z0-9]+/)
            .filter((g) => g.length >= 4 && !inkStop().has(g))
            .some((g) => t.tekst.includes(g) || i.includes(g)) && ((c += 3), u.push("naam leverancier")));
        const f = Math.abs(new Date(d.datum + "T12:00").getTime() - a) / 864e5;
        return (f > 120 ? (c -= 3) : f <= 30 && (c += 1), { b: d, bs: [d], sc: c, w: u });
      })
      .filter((d) => d.sc >= 3 && d.w.some((c) => c !== "naam leverancier"))
      .sort((d, c) => c.sc - d.sc || Math.abs(new Date(d.b.datum) - a) - Math.abs(new Date(c.b.datum) - a))
      .slice(0, 3);
  if (o && !l.some((d) => d.w.includes("zelfde bedrag") || d.w.includes("resterend bedrag"))) {
    const d = [...S.boekingen.values()].filter(
        (u) => u.richting === "uit" && !u.documentId && Math.abs(new Date(u.datum + "T12:00") - a) / 864e5 <= 120,
      ),
      c = (u) =>
        norm(u.partij || "")
          .split(/[^a-z0-9]+/)
          .filter((p) => p.length >= 4 && !inkStop().has(p));
    for (const u of paarVoorstel(d, o)) {
      const p = u.bs.some((m) => c(m).some((f) => t.tekst.includes(f) || i.includes(f)));
      (!u.zelfde && !p) || l.unshift({ bs: u.bs, sc: 9, w: ["2 betalingen samen = " + eur(o)].concat(p ? ["naam leverancier"] : []) });
    }
  }
  return l.slice(0, 3);
}
function inkRij(e) {
  const t = inkBoekVan(e.id),
    n = e.inkomend && e.inkomend.nieuw && !t.length,
    a = inkMag(),
    i = `<div class="ink-k"><button type="button" class="ink-n" data-ink="pdf" data-id="${esc(e.id)}" title="Openen">${ic("verslagen")}<span><b>${esc(inkVan(e) || e.naam)}</b>${inkDatum(e) ? `<span class="muted small">ontvangen op ${fmtDate(inkDatum(e))}</span>` : ""}</span></button>${n ? '<span class="nw-tag">Nieuw</span>' : ""}${t.length ? '<span class="pill ok">✓ gekoppeld</span>' : ""}${t.length && e.inkomend && e.inkomend.auto ? '<span class="pill info" title="' + esc(e.inkomend.autoWaarom || "") + '">automatisch</span>' : ""}</div>`,
    s = t
      .map(
        (d) =>
          `<div class="ink-t"><span>${fmtDate(d.datum)} · <b>${esc(d.partij || d.mededeling || "")}</b> · ${eur(d.bedrag)}${d.categorie ? ` · <span class="muted">${esc(d.categorie)}</span>` : ""}</span>${a ? `<button type="button" class="btn sm ghost" data-ink="los" data-id="${esc(d.id)}">Ontkoppelen</button>` : ""}</div>`,
      )
      .join("");
  if (t.length && !inkOpen(e))
    return `<div class="ink-r">${i}<div class="ink-b">${t.map((d) => `<div class="ink-t"><span>${fmtDate(d.datum)} · <b>${esc(d.partij || d.mededeling || "")}</b> · ${eur(d.bedrag)}${d.categorie ? ` · <span class="muted">${esc(d.categorie)}</span>` : ""}</span>${a ? `<button type="button" class="btn sm ghost" data-ink="los" data-id="${esc(d.id)}">Ontkoppelen</button>` : ""}</div>`).join("")}</div></div>`;
  const r = INK.txt.get(e.id),
    o = inkVoorstel(e);
  r || inkLees(e);
  const l = [...S.boekingen.values()]
    .filter((d) => d.richting === "uit" && !d.documentId)
    .sort((d, c) => String(c.datum).localeCompare(String(d.datum)))
    .slice(0, 250);
  return `<div class="ink-r">${i}<div class="ink-b">${t.length ? `${s}<div class="small"><span class="pill warn">deels betaald</span> ${eur(inkSom(e.id))} van ${eur(inkTot(e))} · nog <b>${eur(Math.round((inkTot(e) - inkSom(e.id)) * 100) / 100)}</b> te koppelen ${a ? `<button type="button" class="btn sm ghost" data-ink="volledig" data-id="${esc(e.id)}" title="Het bedrag in de factuur werd verkeerd gelezen of de rest wordt niet betaald">Toch volledig</button>` : ""}</div>` : ""}${
    r
      ? r.fout
        ? '<div class="muted small">De tekst van deze factuur kon niet gelezen worden; kies de transactie zelf.' +
          (r.reden ? ' <span style="opacity:.7">(' + esc(r.reden) + ")</span>" : "") +
          "</div>"
        : `<div class="muted small">${r.totaal ? "Bedrag in de factuur: <b>" + eur(r.totaal) + "</b>" : "Geen bedrag gevonden"}${inkNrVan(e) ? " · factuurnr. " + esc(inkNrVan(e)) : ""}${(() => {
            const d = String((e.inkomend || {}).verval || r.verval || "").slice(0, 10);
            if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return "";
            const c = d < new Date().toISOString().slice(0, 10);
            return ` · vervalt <b${c ? ' style="color:var(--accent)"' : ""}>${fmtDate(d)}</b>${c ? " (vervallen)" : ""}`;
          })()}</div>`
      : '<div class="muted small">Factuur wordt gelezen…</div>'
  }
   ${o.map((d) => `<div class="ink-t ink-v"><span>${d.bs.map((c) => `${fmtDate(c.datum)} · <b>${esc(c.partij || c.mededeling || "")}</b> · ${eur(c.bedrag)}`).join(" <b>+</b> ")}<span class="muted small"> · ${esc(d.w.join(", "))}</span></span>${a ? `<button type="button" class="btn sm primary" data-ink="koppel" data-id="${esc(e.id)}" data-b="${esc(d.bs.map((c) => c.id).join(","))}">${d.bs.length > 1 ? "Samen koppelen" : "Koppelen"}</button>` : ""}</div>`).join("")}
   ${
     a
       ? `<div class="ink-kies"><select class="sel" data-ink-sel="${esc(e.id)}" aria-label="Andere transactie"><option value="">Transactie kiezen…</option>${l.map((d) => `<option value="${esc(d.id)}">${esc((fmtDate(d.datum) + " · " + eur(d.bedrag) + " · " + (d.partij || "") + (d.mededeling ? " · " + d.mededeling : "")).slice(0, 100))}</option>`).join("")}</select>
     <button type="button" class="btn sm" data-ink="kies" data-id="${esc(e.id)}">Koppelen</button></div>`
       : ""
   }</div></div>`;
}
function inkLijst() {
  const e = inkDocs(),
    t = e.filter(inkOpen),
    n = norm(INK.q || "");
  let a = INK.f === "open" ? t : INK.f === "gekoppeld" ? e.filter((i) => !inkOpen(i)) : e;
  return (
    n &&
      (a = a.filter((i) =>
        norm(
          [
            inkVan(i),
            i.naam,
            i.omschrijving,
            inkDatum(i),
            inkBoekVan(i.id)
              .map((s) => [s.partij, s.mededeling, s.bedrag].join(" "))
              .join(" "),
          ].join(" "),
        ).includes(n),
      )),
    `<div class="bar fc-bar"><div class="search">${ic("search")}<input id="inkQ" placeholder="Zoek op leverancier, bestandsnaam of bedrag" value="${esc(INK.q || "")}" autocomplete="off"></div>
   <div class="seg" role="group" aria-label="Filter facturen">${[
     ["open", "Te koppelen"],
     ["gekoppeld", "Gekoppeld"],
     ["alle", "Alle"],
   ]
     .map(([i, s]) => `<button type="button" data-ink="f" data-v="${i}" class="${INK.f === i ? "on" : ""}">${s}</button>`)
     .join("")}</div></div>
   <div class="ink-l" id="inkL">${a.length ? a.map(inkRij).join("") : `<div class="panel"><div class="empty">${n ? "Geen facturen gevonden." : INK.f === "open" ? "Alle inkomende facturen zijn gekoppeld." : "Nog geen inkomende facturen."}</div></div>`}</div>`
  );
}
document.addEventListener("input", (e) => {
  e.target.id === "inkQ" && ((INK.q = e.target.value), inkHerteken());
});
function inkHerteken() {
  const e = $("#inkL");
  if (!e) return renderBody();
  const t = document.createElement("div");
  ((t.innerHTML = inkLijst()), e.replaceWith(t.querySelector("#inkL")));
}
function inkUitleg() {
  const e = INK.srv;
  if (!e) return '<div class="laad" role="status"><span class="lader-c"></span><span class="sr">Laden</span></div>';
  const t = e.laatsteKeer
    ? new Date(e.laatsteKeer).toLocaleString("nl-BE", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })
    : "";
  return e.ingesteld && e.fout
    ? `<div class="note ink-u"><div>${ic("inkomend")}</div><div><b>Facturen ophalen uit ${esc(e.adres)} lukte niet</b><div class="small out">${esc(e.fout)}</div></div>${inkMag() ? '<button type="button" class="btn sm" data-ink="haal">Opnieuw proberen</button>' : ""}</div>`
    : "";
}
function inkInstel() {
  const e = INK.srv || {},
    t = e.filter || { aan: !0, woorden: "", afzenders: "" };
  modal(
    "Instellingen inkomende facturen",
    `<form id="fInk" class="form" autocomplete="off">
   <p class="full muted small" style="margin:0">De app kijkt elke 10 minuten in deze mailbox naar nieuwe mails met een PDF-factuur. Ze wijzigt niets in de mailbox: mails blijven ongelezen en worden niet verplaatst of verwijderd.</p>
   ${fld("ikA", "E-mailadres van de mailbox", inp("ikA", e.adres || "boekhouding@vbha.be", 'type="email" inputmode="email"'), "full")}
   ${fld("ikP", "Wachtwoord", `<input id="ikP" type="password" autocomplete="new-password" placeholder="${e.wachtwoordGezet ? "•••••••• (ongewijzigd laten)" : "Wachtwoord van de mailbox"}">`, "full")}
   <div class="help full muted small" style="margin-top:-6px">Het wachtwoord wordt afgeschermd bewaard op de server en kan nergens teruggelezen worden.</div>
   ${fld("ikH", "IMAP-server", inp("ikH", e.host || "imap.telenet.be", 'placeholder="imap.telenet.be"'))}${fld("ikPo", "Poort", inp("ikPo", e.port || 993, 'inputmode="numeric"'))}
   ${fld("ikM", "Map", inp("ikM", e.map || "INBOX", 'placeholder="INBOX"'))}
   <label class="sp-nat full" for="ikF"><input type="checkbox" id="ikF"${t.aan !== !1 ? " checked" : ""}><span><b>Enkel mails die op een factuur lijken</b><small>Een PDF wordt bewaard als het onderwerp of de bestandsnaam een van deze woorden bevat, of als de mail van een vertrouwde afzender komt (bv. doorgestuurd door jou of Jojanneke).</small></span></label>
   ${fld("ikW", "Woorden", inp("ikW", t.woorden || "", 'placeholder="factuur, invoice, rekening, nota"'), "full")}
   <div class="fld full"><label for="ikV">Vertrouwde afzenders (elke PDF wordt bewaard)</label><textarea id="ikV" style="height:60px;min-height:0" placeholder="bv. facturen@leverancier.be, boekhouding@vbha.be">${esc(t.afzenders || "")}</textarea></div>
   <div class="fc-sec full"><h4>Betalen</h4></div>
   ${fld("ikLim", "Daglimiet betalingen bij de bank (€)", `<input id="ikLim" inputmode="decimal" value="${esc(String(fcCfg().betaalLimiet ?? 5e3).replace(".", ","))}">`)}<div class="fld"><span class="help" style="margin-top:26px">Boven dit bedrag wordt de betaal-QR-code over meerdere dagen gesplitst.</span></div>
   <div class="err full" id="ikErr"></div></form>`,
    `${e.ingesteld ? '<button type="button" class="btn" data-ink="haal">Nu ophalen</button>' : ""}<span class="grow"></span><button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" data-ink="instelOk">Bewaren</button>`,
    { wide: !0 },
  );
}
function inkLeesForm() {
  return {
    adres: $("#ikA").value.trim(),
    wachtwoord: $("#ikP").value,
    host: $("#ikH").value.trim(),
    port: Number($("#ikPo").value) || 993,
    map: $("#ikM").value.trim() || "INBOX",
    filter: { aan: $("#ikF").checked, woorden: $("#ikW").value.trim(), afzenders: $("#ikV").value.trim() },
  };
}
const INK_HOSTS = {
  "telenet.be": "imap.telenet.be",
  "vbha.be": "imap.one.com",
  "gmail.com": "imap.gmail.com",
  "outlook.com": "outlook.office365.com",
  "hotmail.com": "outlook.office365.com",
  "skynet.be": "imap.proximus.be",
  "proximus.be": "imap.proximus.be",
};
async function inkSrv() {
  try {
    INK.srv = await api("/api/mail?f=inkomend");
  } catch {
    INK.srv = { ingesteld: !1 };
  }
  route() === "inkomend" && renderBody();
}
VIEWS.inkomend = () => ({
  title: "Facturen",
  sub: "Facturen van leveranciers, gekoppeld aan de transacties",
  actions: inkMag()
    ? `<input type="file" id="inkFile" accept="application/pdf,.pdf,image/*" multiple hidden><label for="inkFile" class="btn">${ic("upload")}Factuur opladen</label><button class="btn iconbtn" data-ink="instel" title="Instellingen inkomende facturen" aria-label="Instellingen inkomende facturen">${ic("instellingen")}</button>`
    : "",
  body() {
    return fcTabs("inkomend") + inkBody();
  },
});
function inkBody() {
  return (
    !INK.srv &&
      !INK.srvBezig &&
      ((INK.srvBezig = !0),
      inkSrv().finally(() => {
        INK.srvBezig = !1;
      })),
    inkUitleg() + inkLijst()
  );
}
async function inkKoppel(e, t) {
  const n = S.documenten.get(e),
    a = String(t || "")
      .split(",")
      .map((l) => S.boekingen.get(l))
      .filter(Boolean);
  if (!a.length || !n) return;
  for (const l of a) {
    const d = { ...stripId(l), documentId: e };
    (S.boekingen.set(l.id, { ...d, id: l.id }), (dirty = !0), await write("boekingen", l.id, d));
  }
  const i = INK.txt.get(e),
    s = { ...(n.inkomend || {}) };
  let r = !1;
  if ((s.nieuw && ((s.nieuw = !1), (r = !0)), !s.totaal && i && i.totaal && ((s.totaal = i.totaal), (r = !0)), r))
    try {
      (S.documenten.set(e, { ...n, inkomend: s }), await write("documenten", e, { ...stripId(n), inkomend: s }));
    } catch {}
  const o = inkTot(S.documenten.get(e) || n) - inkSom(e);
  (toast(
    a.length > 1
      ? "Beide transacties gekoppeld."
      : "Gekoppeld aan de transactie van " + fmtDate(a[0].datum) + "." + (o > 0.005 ? " Nog " + eur(o) + " open." : ""),
  ),
    renderBody());
}
async function inkLos(e) {
  const t = S.boekingen.get(e);
  if (!t) return;
  {
    const a = t.documentId && S.documenten.get(t.documentId);
    if (a && a.inkomend)
      try {
        await write("documenten", a.id, { ...stripId(a), inkomend: { ...a.inkomend, auto: !1, nieuw: !1, geenAuto: !0 } });
      } catch {}
  }
  const n = { ...stripId(t) };
  (delete n.documentId,
    S.boekingen.set(e, { ...n, id: e }),
    (dirty = !0),
    await write("boekingen", e, n),
    toast("Ontkoppeld."),
    route() === "inkomend" && renderBody());
}
let INK_AUTO_T = null,
  INK_AUTO_BEZIG = !1;
function inkAutoPlan() {
  (clearTimeout(INK_AUTO_T), (INK_AUTO_T = setTimeout(inkAuto, 1500)));
}
function inkAutoKies(e) {
  const t = inkVoorstel(e);
  if (!t.length) return null;
  const n = t[0];
  return !n.b || n.sc < 8 || !n.w.includes("zelfde bedrag") || !n.w.some((a) => a !== "zelfde bedrag") || (t[1] && n.sc - t[1].sc < 3)
    ? null
    : n;
}
async function inkAuto() {
  if (
    INK_AUTO_BEZIG ||
    !inkMag() ||
    (typeof ROL_ECHT < "u" && ROL_ECHT && ROL_ECHT !== ROL) ||
    !S.documenten ||
    !S.boekingen ||
    !S.boekingen.size
  )
    return;
  const e = new Date(Date.now() - 200 * 864e5).toISOString().slice(0, 10),
    t = inkDocs().filter((a) => !inkBoekVan(a.id).length && !(a.inkomend && a.inkomend.geenAuto) && inkDatum(a) >= e);
  if (!t.length) return;
  INK_AUTO_BEZIG = !0;
  let n = 0;
  try {
    for (const a of t) {
      if (!INK.txt.has(a.id)) {
        INK.bezig.size < 3 && inkLees(a);
        continue;
      }
      const i = inkAutoKies(a);
      if (!i || t.some((o) => o !== a && INK.txt.has(o.id) && (inkAutoKies(o) || {}).b === i.b)) continue;
      const s = i.b,
        r = { ...stripId(s), documentId: a.id };
      try {
        (S.boekingen.set(s.id, { ...r, id: s.id }), (dirty = !0), await write("boekingen", s.id, r));
        const o = {
          ...(a.inkomend || {}),
          ...(INK.txt.get(a.id) && INK.txt.get(a.id).totaal ? { totaal: INK.txt.get(a.id).totaal } : {}),
          auto: !0,
          nieuw: !0,
          autoOp: new Date().toISOString(),
          autoWaarom: i.w.join(", "),
        };
        (S.documenten.set(a.id, { ...a, inkomend: o }), await write("documenten", a.id, { ...stripId(a), inkomend: o }), n++);
      } catch (o) {
        console.warn("auto koppelen", o);
      }
    }
  } finally {
    INK_AUTO_BEZIG = !1;
  }
  n &&
    (toast(
      n === 1
        ? "Een inkomende factuur werd automatisch aan de transactie gekoppeld."
        : n + " inkomende facturen werden automatisch gekoppeld.",
    ),
    ["dashboard", "inkomend"].includes(route()) && renderBody());
}
{
  let e = "";
  appInterval(() => {
    if (!S.boekingen || !S.documenten) return;
    const t = S.boekingen.size + "|" + S.documenten.size;
    t !== e && ((e = t), inkAutoPlan());
  }, 5e3);
}
async function inkOpladen(e) {
  let t = 0;
  for (const n of e)
    try {
      if (n.size > 25 * 1048576) {
        toast(n.name + " is groter dan 25 MB.", !0);
        continue;
      }
      if (/pdf/i.test(n.type || n.name)) {
        let r = null;
        try {
          r = inkAnalyse(await vaTekst(n), /factuur|invoice/i.test(n.name) ? n.name.replace(/\.pdf$/i, "") : "");
        } catch {}
        const o = r && inkDubbel(r.nr, r.lev, r.totaal, null);
        if (o) {
          toast(
            `${n.name}: deze factuur staat er al (${inkVan(o) || o.naam}, factuurnr. ${inkNrVan(o)}, ontvangen op ${fmtDate(inkDatum(o))}). Niet opnieuw opgeladen.`,
            !0,
          );
          continue;
        }
      }
      const a = agId("doc"),
        i = `${INK_MAP}/${a}-${docVeilig(n.name)}`,
        { error: s } = await SB.storage.from(DOC_BUCKET).upload(i, n, { contentType: n.type || "application/pdf", upsert: !1 });
      if (s) throw s;
      (await write("documenten", a, {
        naam: n.name,
        pad: i,
        map: INK_MAP,
        grootte: n.size,
        type: n.type || "application/pdf",
        omschrijving: "",
        door: ME_NAME || "",
        op: new Date().toISOString(),
        inkomend: { ontvangen: new Date().toISOString(), nieuw: !0, opgeladen: !0 },
      }),
        t++);
    } catch (a) {
      toast(n.name + ": " + (a.message || a), !0);
    }
  t && toast(t === 1 ? "Factuur opgeladen." : t + " facturen opgeladen.");
}
(document.addEventListener("change", (e) => {
  e.target.id === "inkFile" && (inkOpladen([...e.target.files]), (e.target.value = ""));
}),
  document.addEventListener("click", async (e) => {
    const t = e.target.closest("[data-ink]");
    if (!t) return;
    const n = t.dataset.ink,
      a = t.dataset.id;
    if (n === "f") ((INK.f = t.dataset.v), renderBody());
    else if (n === "pdf") {
      const i = S.documenten.get(a);
      if (i)
        try {
          window.open(await docUrl(i, !1), "_blank");
        } catch (s) {
          toast(s.message, !0);
        }
    } else if (n === "koppel") inkKoppel(a, t.dataset.b);
    else if (n === "volledig") {
      const i = S.documenten.get(a);
      if (i) {
        const s = { ...(i.inkomend || {}), totaal: inkSom(a) };
        (S.documenten.set(a, { ...i, inkomend: s }),
          write("documenten", a, { ...stripId(i), inkomend: s }).then(() => {
            (toast("Als volledig gekoppeld aangeduid."), renderBody());
          }));
      }
    } else if (n === "kies") {
      const i = document.querySelector(`[data-ink-sel="${CSS.escape(a)}"]`);
      if (!i || !i.value) {
        toast("Kies eerst een transactie.", !0);
        return;
      }
      inkKoppel(a, i.value);
    } else if (n === "los") inkLos(a);
    else if (n === "autoGezien") {
      t.disabled = !0;
      for (const i of a.split(",")) {
        const s = S.documenten.get(i);
        if (s && s.inkomend) {
          const r = { ...s.inkomend, nieuw: !1 };
          S.documenten.set(i, { ...s, inkomend: r });
          try {
            await write("documenten", i, { ...stripId(s), inkomend: r });
          } catch {}
        }
      }
      renderBody();
    } else {
      if (n === "weg")
        return toast("Inkomende facturen kan je niet verwijderen (boekhoudregels). Is er iets fout, werk dan met een creditnota.", !0);
      if (n === "instel") (INK.srv || (await inkSrv()), inkInstel());
      else if (n === "instelOk") {
        const i = inkLeesForm(),
          s = $("#ikErr");
        if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(i.adres)) {
          s.textContent = "Vul een geldig e-mailadres in.";
          return;
        }
        const r = num($("#ikLim").value);
        if (!(r > 0)) {
          s.textContent = "Vul een geldige daglimiet in.";
          return;
        }
        t.disabled = !0;
        try {
          if (r !== Number(fcCfg().betaalLimiet ?? 5e3)) {
            const o = { ...stripId(S.config.get("facturen") || {}), betaalLimiet: r };
            await write("config", "facturen", o);
          }
          (await api("/api/mail?f=inkomend", { method: "POST", body: JSON.stringify({ actie: "instellingen", ...i }) }),
            closeModal(),
            toast("Instellingen bewaard."),
            inkSrv());
        } catch (o) {
          s.textContent = o.message;
        } finally {
          t.disabled = !1;
        }
      } else if (n === "test") {
        const i = inkLeesForm(),
          s = $("#ikErr");
        ((t.disabled = !0), (s.textContent = ""));
        try {
          await api("/api/mail?f=inkomend", { method: "POST", body: JSON.stringify({ actie: "instellingen", ...i }) });
          const r = await api("/api/mail?f=inkomend", { method: "POST", body: JSON.stringify({ actie: "test" }) });
          (toast(`Verbinding gelukt: ${r.mails} mails in ${i.map}.`),
            (INK.srv = null),
            await inkSrv(),
            $("#ikP") && ($("#ikP").value = ""));
        } catch (r) {
          s.textContent = r.message;
        } finally {
          t.disabled = !1;
        }
      } else if (n === "haal") {
        t.disabled = !0;
        try {
          const i = await api("/api/mail?f=inkomend", { method: "POST", body: "{}" });
          toast(i.nieuw ? `${i.nieuw} nieuwe ${i.nieuw === 1 ? "factuur" : "facturen"} opgehaald.` : "Geen nieuwe facturen in de mailbox.");
        } catch (i) {
          toast(i.message, !0);
        } finally {
          ((t.disabled = !1), inkSrv());
        }
      } else if (n === "boek") {
        const i = S.boekingen.get(a);
        i && (closeModal(), setTimeout(() => boekingForm(i, a), 50));
      }
    }
  }));
{
  const e = boekingForm;
  boekingForm = function (t, n, a) {
    if ((e(t, n, a), !n || !t)) return;
    const i = $("#fBoek");
    if (!i) return;
    const s = t.documentId && S.documenten.get(t.documentId),
      r = s
        ? `<div class="full ink-fb">${ic("verslagen")}<span>Factuur: <a href="#" data-ink="pdf" data-id="${esc(s.id)}">${esc(s.naam)}</a></span>${inkMag() ? `<button type="button" class="btn sm ghost" data-ink="los" data-id="${esc(n)}">Ontkoppelen</button>` : ""}</div>`
        : t.richting === "uit" && inkMag()
          ? inkKiesVoor(t, n)
          : "";
    r && i.insertAdjacentHTML("beforeend", r);
  };
}
{
  const e = VIEWS.dashboard,
    t = function () {
      const n = e.apply(this, arguments),
        a = n.body;
      return (
        (n.body = function () {
          let i = "";
          if (inkMag()) {
            const r = inkDocs().filter((o) => inkOpen(o) && o.inkomend && o.inkomend.nieuw);
            r.length &&
              (i = `<div class="nmeld dm-v" role="status"><span class="nm-ic">${ic("inkomend")}</span><div class="nm-body"><b>${r.length === 1 ? "Een inkomende factuur" : r.length + " inkomende facturen"} te koppelen</b><div class="nm-l">${r
                .slice(0, 5)
                .map((o) => `<a class="nm-i" href="#inkomend"><b>${esc(inkVan(o) || o.naam)}</b><span>${fmtDate(inkDatum(o))}</span></a>`)
                .join("")}</div></div></div>`);
          }
          const s = inkMag()
            ? inkDocs()
                .filter((r) => r.inkomend && r.inkomend.auto && r.inkomend.nieuw)
                .map((r) => ({ d: r, b: inkBoekVan(r.id)[0] }))
                .filter((r) => r.b)
            : [];
          return (
            s.length &&
              (i += `<div class="nmeld dm-b" role="status"><span class="nm-ic">${ic("link")}</span><div class="nm-body"><b>${s.length === 1 ? "Een inkomende factuur" : s.length + " inkomende facturen"} automatisch gekoppeld</b><div class="nm-l">${s
                .slice(0, 5)
                .map(
                  ({ d: r, b: o }) =>
                    `<a class="nm-i" href="#inkomend"><b>${esc(inkVan(r) || r.naam)}</b><span>${eur(o.bedrag)} · transactie ${fmtDate(o.datum)}</span></a>`,
                )
                .join(
                  "",
                )}</div></div><button type="button" class="nm-x" data-ink="autoGezien" data-id="${esc(s.map((r) => r.d.id).join(","))}" title="Gezien" aria-label="Gezien">${ic("x")}</button></div>`),
            i + a.apply(this, arguments)
          );
        }),
        n
      );
    };
  (Object.assign(t, e), (VIEWS.dashboard = t));
}
document.addEventListener("input", (e) => {
  if (e.target.id === "ikA") {
    const t = INK_HOSTS[(e.target.value.split("@")[1] || "").toLowerCase()];
    t && $("#ikH") && ($("#ikH").value = t);
  }
});
const inkStuk = (e) =>
  String(e || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\b(bvba|bv|nv|vzw|comm\.?v|sprl|srl|sa)\b\.?/gi, "")
    .replace(/[^A-Za-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
function inkBedrijf(e, t) {
  const n = e.inkomend || {},
    a = n.leverancier || (t && t.partij) || n.vanNaam || (n.van ? String(n.van).split("@")[1] || n.van : "");
  return inkStuk(String(a).replace(/\.(be|com|nl|eu|net|org)$/i, "")) || "Onbekend";
}
async function inkHernoem(e, t) {
  if (!e || !inkMag()) return;
  const n = INK.txt.get(e.id) || {};
  let a = e.inkomend || {};
  if (
    (n.lev &&
      !t &&
      (!a.leverancier || (a.vanNaam && norm(a.leverancier) === norm(a.vanNaam))) &&
      norm(n.lev) !== norm(a.leverancier || "") &&
      ((a = { ...a, leverancier: n.lev, hernoemd: void 0 }), (e = { ...e, inkomend: a })),
    a.hernoemd === "boeking" || (a.hernoemd && !t))
  )
    return;
  const i = `${inkBedrijf(e, t)}_${inkStuk(n.nr || a.nr || inkNrUit(a.onderwerp || e.omschrijving)) || "zonder-nr"}_${n.datum || inkDatum(e) || "zonder-datum"}.pdf`;
  if (i === e.naam && a.hernoemd) return;
  let s = e.pad;
  const r = `${INK_MAP}/${e.id}-${i}`;
  if (e.pad && e.pad !== r)
    try {
      const { error: l } = await SB.storage.from(DOC_BUCKET).move(e.pad, r);
      l || (s = r);
    } catch {}
  const o = { ...stripId(e), naam: i, pad: s, inkomend: { ...a, hernoemd: t ? "boeking" : "pdf", oudeNaam: a.oudeNaam || e.naam } };
  S.documenten.set(e.id, { ...o, id: e.id });
  try {
    await write("documenten", e.id, o);
  } catch {}
}
{
  const e = inkLees;
  inkLees = async function (t) {
    await e.apply(this, arguments);
    try {
      const n = INK.txt.get(t.id);
      if (n && !n.fout) {
        const a = S.documenten.get(t.id) || t;
        if (inkMag() && !inkBoekVan(a.id).length) {
          const i = inkDubbel(n.nr || inkNrVan(a), n.lev || inkVan(a), n.totaal, a.id);
          if (i && String((i.inkomend && i.inkomend.ontvangen) || i.op) <= String((a.inkomend && a.inkomend.ontvangen) || a.op)) {
            const s = { ...stripId(a), inkomend: { ...(a.inkomend || {}), dubbelVan: i.id, nieuw: !1 } };
            S.documenten.set(a.id, { ...s, id: a.id });
            try {
              await write("documenten", a.id, s);
            } catch {}
            (toast(`Dubbele factuur genegeerd: ${inkVan(i) || i.naam}, factuurnr. ${inkNrVan(i)}.`),
              route() === "inkomend" && renderBody());
            return;
          }
        }
        await inkHernoem(S.documenten.get(t.id) || t, null);
      }
    } catch {}
  };
}
{
  const e = inkKoppel;
  inkKoppel = async function (t, n) {
    const a = await e.apply(this, arguments);
    try {
      const i = S.documenten.get(t),
        s = S.boekingen.get(n);
      i && s && !(i.inkomend && i.inkomend.leverancier) && (await inkHernoem(i, s));
    } catch {}
    return a;
  };
}
function inkKiesVoor(e, t) {
  const n = norm(e.partij || e.mededeling || ""),
    a = n.split(" ").filter((o) => o.length > 2),
    i = (o) => {
      const l = norm(inkVan(o) + " " + o.naam);
      return a.filter((d) => l.includes(d)).length;
    },
    s = inkDocs()
      .map((o) => ({ d: o, s: i(o) }))
      .sort((o, l) => l.s - o.s || inkDatum(l.d).localeCompare(inkDatum(o.d)))
      .slice(0, 60)
      .map((o) => o.d);
  if (!s.length) return "";
  const r = (o) => {
    const l = inkSom(o.id);
    return [inkVan(o) || o.naam, inkDatum(o) ? fmtDate(inkDatum(o)) : "", l ? "al " + eur(l) + " gekoppeld" : ""]
      .filter(Boolean)
      .join(" · ");
  };
  return `<div class="full ink-fb">${ic("verslagen")}<select class="sel" id="inkB" style="flex:1;min-width:0"><option value="">Factuur koppelen…</option>${s.map((o) => `<option value="${esc(o.id)}">${esc(r(o))}</option>`).join("")}</select><button type="button" class="btn sm" data-inkb="${esc(t)}">Koppelen</button></div>`;
}
document.addEventListener("click", async (e) => {
  const t = e.target.closest("[data-inkb]");
  if (!t) return;
  e.preventDefault();
  const n = $("#inkB");
  if (!n || !n.value) {
    toast("Kies eerst een factuur.", !0);
    return;
  }
  t.disabled = !0;
  try {
    (await inkKoppel(n.value, t.dataset.inkb), closeModal());
  } catch (a) {
    ((t.disabled = !1), toast(a.message, !0));
  }
});
const inkIbanOk = (e) => {
    if (
      ((e = String(e || "")
        .replace(/\s+/g, "")
        .toUpperCase()),
      !/^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(e))
    )
      return !1;
    const t = (e.slice(4) + e.slice(0, 4)).replace(/[A-Z]/g, (a) => a.charCodeAt(0) - 55);
    let n = 0;
    for (const a of t) n = (n * 10 + Number(a)) % 97;
    return n === 1;
  },
  inkEigenIban = () =>
    new Set([
      String(cfg().rekeningnummer || "")
        .replace(/\s+/g, "")
        .toUpperCase(),
      "BE43973068100401",
    ]),
  inkIbanFmt = (e) =>
    String(e || "")
      .replace(/\s+/g, "")
      .toUpperCase()
      .replace(/(.{4})/g, "$1 ")
      .trim(),
  inkAscii = (e) =>
    String(e || "")
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^A-Za-z0-9 .,'+\-\/&()]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
{
  const e = inkAnalyse;
  inkAnalyse = function (t) {
    const n = e.apply(this, arguments),
      a = inkEigenIban(),
      i = [];
    for (const s of String(t || "")
      .toUpperCase()
      .matchAll(/\b([A-Z]{2}\d{2}(?:[ ]?[A-Z0-9]{4}){2,7}(?:[ ]?[A-Z0-9]{1,4})?)\b/g)) {
      const r = s[1].replace(/\s+/g, "");
      let o = "";
      for (let l = Math.min(34, r.length); l >= 15; l--)
        if (inkIbanOk(r.slice(0, l))) {
          o = r.slice(0, l);
          break;
        }
      o && !a.has(o) && !i.includes(o) && i.push(o);
    }
    return ((n.ibans = i), n);
  };
}
function inkBetaalData(e) {
  const t = INK.txt.get(e.id) || {},
    n = inkEigenIban(),
    a = inkVan(e) || "",
    i = norm(a);
  let s = (t.ibans || [])[0] || "";
  if (!s && i) {
    const l = [...S.boekingen.values()]
      .filter(
        (d) =>
          d.richting === "uit" &&
          d.iban &&
          !n.has(String(d.iban).replace(/\s+/g, "").toUpperCase()) &&
          norm(d.partij || "").includes(i.split(" ")[0]),
      )
      .sort((d, c) => String(c.datum).localeCompare(String(d.datum)))[0];
    l && (s = String(l.iban).replace(/\s+/g, "").toUpperCase());
  }
  const r = Math.round(((inkTot(e) || t.totaal || 0) - inkSom(e.id)) * 100) / 100,
    o = e.inkomend && e.inkomend.betaalPlan;
  return o && o.totaal && inkSom(e.id) < o.totaal - 0.005
    ? { naam: o.naam || a, iban: o.iban || s, bedrag: o.totaal, med: o.med || "", plan: o }
    : {
        naam: a,
        iban: s,
        bedrag: r > 0 ? r : t.totaal || "",
        med: t.ogm ? `+++${t.ogm.slice(0, 3)}/${t.ogm.slice(3, 7)}/${t.ogm.slice(7)}+++` : inkNrVan(e) || "",
      };
}
function inkNrVan(e) {
  const t = INK.txt.get(e.id) || {},
    n = e.inkomend || {};
  return t.nr || n.nr || inkNrUit(n.onderwerp || e.omschrijving) || "";
}
function inkBetaal(e) {
  const t = S.documenten.get(e);
  if (!t) return;
  const n = inkBetaalData(t);
  let a = null,
    i = null;
  modal(
    "Factuur betalen",
    `<div class="ink-pay"><div class="form">
    ${fld("ipN", "Begunstigde", inp("ipN", n.naam, 'maxlength="70"'), "full")}
    ${fld("ipI", "IBAN", inp("ipI", inkIbanFmt(n.iban), 'maxlength="42" placeholder="BE.. .... .... ...."'), "full")}
    ${fld("ipB", "Bedrag (€)", inp("ipB", n.bedrag ? Number(n.bedrag).toFixed(2).replace(".", ",") : "", 'inputmode="decimal"'))}
    ${fld("ipM", "Mededeling", inp("ipM", n.med, 'maxlength="140" placeholder="+++123/4567/89012+++ of vrije tekst"'))}
    <label class="sp-nat full" for="ipS" id="ipSw" hidden><input type="checkbox" id="ipS" checked><span><b id="ipSt">Splitsen</b><small id="ipSs"></small></span></label></div>
   <div class="ink-qr"><div id="ipQ"></div><p class="muted small" id="ipT"></p></div></div>`,
    `<button type="button" class="btn" data-inkdzet="${esc(e)}">Via domiciliëring</button><button type="button" class="btn primary" data-inkbetaald="${esc(e)}">Betaald</button>`,
    { wide: !0 },
  );
  const s = () => {
    const r = inkAscii($("#ipN").value).slice(0, 70),
      o = $("#ipI").value.replace(/\s+/g, "").toUpperCase(),
      l = Number(String($("#ipB").value).replace(/\s/g, "").replace(",", ".")),
      d = $("#ipM").value.trim(),
      c = $("#ipQ"),
      u = $("#ipT"),
      p = r
        ? inkIbanOk(o)
          ? l > 0 && l < 1e6
            ? ""
            : "Vul een geldig bedrag in."
          : "Dit IBAN-nummer klopt niet."
        : "Vul de begunstigde in.";
    if (p || !window.qrcode) {
      ((c.innerHTML = `<div class="ink-qc"><div class="ink-qr-leeg">${esc(p || "QR-code niet beschikbaar")}</div></div>`),
        (u.textContent = ""),
        ($("#ipSw").hidden = !0),
        $(".ink-pay").classList.remove("split"));
      return;
    }
    const m = d.replace(/\D/g, ""),
      f =
        /^\+{0,3}\s*\d{3}\s*\/?\s*\d{4}\s*\/?\s*\d{5}\s*\+{0,3}$/.test(d) &&
        m.length === 12 &&
        (Number(m.slice(0, 10)) % 97 || 97) === Number(m.slice(10)),
      g = ["BCD", "002", "1", "SCT", "", r, o, "EUR" + l.toFixed(2), "", f ? m : "", f ? "" : inkAscii(d).slice(0, 140)].join(`
`),
      v = Number(fcCfg().betaalLimiet) || 5e3,
      b = Math.ceil(l / v - 1e-9),
      x = $("#ipSw"),
      _ = b > 1 && $("#ipS").checked;
    ((x.hidden = b <= 1),
      b > 1 &&
        (($("#ipSt").textContent = `In ${b} betalingen splitsen`),
        ($("#ipSs").textContent = `Het bedrag is hoger dan de daglimiet van ${eur(v)}. Betaal elk deel op een andere dag.`)));
    const A = [];
    if (_) {
      const I = Math.round(l * 100),
        B = Math.floor(I / b);
      for (let G = 0; G < b; G++) A.push((G < b - 1 ? B : I - B * (b - 1)) / 100);
    } else A.push(l);
    const P = f ? "" : inkAscii(d).slice(0, 140);
    let K = null,
      T = 0;
    if (A.length > 1) {
      const I = (S.documenten.get(e) || t).inkomend || {},
        B = I.betaalPlan;
      ((K =
        B && Math.abs(B.totaal - l) < 0.005 && B.n === A.length
          ? B
          : { totaal: l, n: A.length, start: todayISO(), naam: r, iban: o, med: d }),
        K !== B &&
          (clearTimeout(i),
          (i = setTimeout(() => {
            const q = S.documenten.get(e);
            if (!q) return;
            const W = { ...(q.inkomend || {}), betaalPlan: K };
            (S.documenten.set(e, { ...q, inkomend: W }), write("documenten", e, { ...stripId(q), inkomend: W }).catch(() => {}));
          }, 1200))));
      const G = Math.round((new Date(todayISO() + "T12:00:00") - new Date(K.start + "T12:00:00")) / 864e5),
        Z = inkBoekVan(e).length;
      ((T = Math.min(A.length - 1, Math.max(0, G, Z))), a != null && (T = Math.min(A.length - 1, a)));
    }
    const H = A[T],
      U = qrcode(0, "M");
    (U.addData(
      ["BCD", "002", "1", "SCT", "", r, o, "EUR" + H.toFixed(2), "", f ? m : "", P].join(`
`),
    ),
      U.make(),
      $(".ink-pay").classList.remove("split"),
      (c.innerHTML = `<div class="ink-qd">${A.length > 1 ? `<b>Betaling ${T + 1} van ${A.length}</b><span class="muted small">${eur(H)}</span>` : ""}<div class="ink-qc">${U.createSvgTag({ cellSize: 5, margin: 3, scalable: !0 })}</div></div>`),
      (u.innerHTML =
        A.length > 1
          ? T < A.length - 1
            ? `Scan vandaag deze QR-code. Betaling ${T + 2} (${eur(A[T + 1])}) verschijnt hier morgen. <button type="button" class="lnkb" data-ipnu="${T + 1}">Nu al tonen</button>`
            : `Laatste betaling. Samen is dat <b>${eur(l)}</b> aan <b>${esc(r)}</b>, telkens met dezelfde mededeling.${T ? ` <button type="button" class="lnkb" data-ipnu="${T - 1}">Vorige tonen</button>` : ""}`
          : `Scan met de Argenta-app.${b > 1 ? ` <span style="color:#b91c1c">Let op: hoger dan de daglimiet van ${eur(v)}.</span>` : ""}`));
  };
  (["#ipN", "#ipI", "#ipB", "#ipM"].forEach((r) =>
    $(r).addEventListener("input", () => {
      ((a = null), s());
    }),
  ),
    $("#ipS").addEventListener("change", s),
    $("#ipT").addEventListener("click", (r) => {
      const o = r.target.closest("[data-ipnu]");
      o && ((a = Number(o.dataset.ipnu)), s());
    }),
    s());
}
const INK_DOMI =
  /domicili|direct\s*debit|prelevement|lastschrift|sepa[\s-]*incasso|(automatisch|via\s*uw\s*bank)\s*(van\s*(uw|je)\s*rekening\s*)?(afgehouden|gedebiteerd|afgeschreven|ingehouden|geind|gedomicilieerd)|wordt\s*(automatisch\s*)?(van\s*(uw|je)\s*rekening\s*)?(gedebiteerd|afgehouden|afgeschreven)|niet\s*(zelf\s*)?(te\s*)?(betalen|overschrijven)|u\s*hoeft\s*niets\s*te\s*(doen|betalen)/;
function inkDomi(e, t) {
  const n = e && e.inkomend && e.inkomend.domi;
  if (n === !0 || n === !1) return n;
  const a = INK.txt.get(e.id);
  if (a && !a.fout && INK_DOMI.test(a.tekst || "")) return !0;
  const i = norm(inkVan(e) || "");
  if (!i) return !1;
  if (/bancontact|payconiq/.test(i)) return !0;
  if (t) return !1;
  for (const s of S.documenten.values()) if (s.id !== e.id && s.inkomend && norm(inkVan(s) || "") === i && inkDomi(s, !0)) return !0;
  return !1;
}
{
  const e = inkRij;
  inkRij = function (t) {
    const n = e(t);
    if (!inkMag() || !inkOpen(t)) return n;
    const a = n.indexOf('</div><div class="ink-b">');
    return a < 0
      ? n
      : inkBetaald(t)
        ? n.slice(0, a) +
          `<button type="button" class="pill ink-domi" data-inkonbetaald="${esc(t.id)}" title="Betaald op ${esc(fmtDate(String(t.inkomend.betaald.op || "").slice(0, 10)))}${t.inkomend.betaald.door ? " door " + esc(t.inkomend.betaald.door) : ""}. Klik als dit niet klopt.">Betaald</button>` +
          n.slice(a)
        : inkDomi(t)
          ? n.slice(0, a) +
            `<button type="button" class="pill ink-domi" data-inkdomi="${esc(t.id)}" title="Wordt automatisch van de rekening gehaald (domiciliëring). Klik als dit niet klopt.">Domiciliëring</button>` +
            n.slice(a)
          : n.slice(0, a) +
            `<button type="button" class="btn sm" data-inkbet="${esc(t.id)}" title="QR-code om te betalen met de bankapp">${ic("qr")}Betalen</button>` +
            n.slice(a);
  };
}
(document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-inkdomi]");
  if (!t) return;
  e.preventDefault();
  const n = t.dataset.inkdomi;
  confirmBox("Wordt deze factuur toch niet via domiciliëring betaald? Dan verschijnt de knop Betalen opnieuw.", "Zelf betalen", () => {
    const a = S.documenten.get(n);
    if (!a) return;
    const i = { ...(a.inkomend || {}), domi: !1 };
    (S.documenten.set(n, { ...a, inkomend: i }),
      write("documenten", n, { ...stripId(a), inkomend: i }).catch((s) => toast(s.message, !0)),
      renderBody());
  });
}),
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-inkbet]");
    t && (e.preventDefault(), inkBetaal(t.dataset.inkbet));
  }));
{
  const e = document.createElement("style");
  ((e.textContent = `.ink-pay{display:grid;grid-template-columns:minmax(0,1fr) 240px;gap:20px;align-items:start}.ink-qr{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center}
#ipQ{display:flex;flex-wrap:wrap;gap:16px;justify-content:center}.ink-qd{display:flex;flex-direction:column;align-items:center;gap:2px}.ink-qc{width:220px;height:220px;background:#fff;border:1px solid var(--line);border-radius:12px;padding:6px;display:grid;place-items:center;margin-top:6px}.ink-qc svg{width:100%;height:100%}
.ink-domi{border:0;cursor:pointer;background:var(--sunken,#eef0f3);color:var(--muted,#5f6673);font-weight:600}.ink-qr .lnkb{border:0;background:none;padding:0;font:inherit;color:var(--accent);cursor:pointer;text-decoration:underline}.ink-qr-leeg{font-size:13px;color:var(--muted);padding:12px}
@media(max-width:700px){.ink-pay{grid-template-columns:1fr}}`),
    document.head.appendChild(e));
}
function inkBetWacht() {
  if (!inkMag()) return [];
  const e = new Date(todayISO() + "T12:00:00");
  return inkDocs()
    .map((t) => {
      if (inkBetaald(t)) return null;
      const n = t.inkomend && t.inkomend.betaalPlan;
      if (!n || !n.n || !n.start || inkSom(t.id) >= n.totaal - 0.005) return null;
      const a = Math.round((e - new Date(n.start + "T12:00:00")) / 864e5),
        i = Math.min(n.n - 1, Math.max(0, a, inkBoekVan(t.id).length));
      if (i < 1 || (n.gedaan != null && n.gedaan >= i)) return null;
      const s = Math.round(n.totaal * 100),
        r = Math.floor(s / n.n);
      return { d: t, idx: i, n: n.n, bedrag: (i < n.n - 1 ? r : s - r * (n.n - 1)) / 100 };
    })
    .filter(Boolean);
}
{
  const e = VIEWS.dashboard,
    t = function () {
      const n = e.apply(this, arguments),
        a = n.body;
      return (
        (n.body = function () {
          const i = inkBetWacht();
          return (
            (i.length
              ? `<div class="nmeld dm-v" role="status"><span class="nm-ic">${ic("betaal")}</span><div class="nm-body"><b>${i.length === 1 ? "Een betaling van een factuur staat klaar" : i.length + " betalingen van facturen staan klaar"}</b><div class="nm-l">${i.map((r) => `<a class="nm-i" href="#inkomend" data-inkbet="${esc(r.d.id)}"><b>${esc(inkVan(r.d) || r.d.naam)}</b><span>betaling ${r.idx + 1} van ${r.n} · ${eur(r.bedrag)}</span></a>${canWrite ? `<button type="button" class="btn sm ghost" data-inkbg="${esc(r.d.id)}" data-i="${r.idx}" title="Deze betaling is uitgevoerd">Betaald</button>` : ""}`).join("")}</div></div></div>`
              : "") + a.apply(this, arguments)
          );
        }),
        n
      );
    };
  (Object.assign(t, e), (VIEWS.dashboard = t));
}
(document.addEventListener("click", async (e) => {
  const t = e.target.closest("[data-inkbg]");
  if (!t) return;
  e.preventDefault();
  const n = S.documenten.get(t.dataset.inkbg);
  if (!n || !n.inkomend || !n.inkomend.betaalPlan) return;
  const a = { ...n.inkomend, betaalPlan: { ...n.inkomend.betaalPlan, gedaan: Number(t.dataset.i) } };
  (S.documenten.set(n.id, { ...n, inkomend: a }), renderBody());
  try {
    await write("documenten", n.id, { ...stripId(n), inkomend: a });
  } catch {}
}),
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-inkdzet]");
    if (!t) return;
    e.preventDefault();
    const n = t.dataset.inkdzet,
      a = S.documenten.get(n);
    if (!a) return;
    const i = { ...(a.inkomend || {}), domi: !0 };
    (S.documenten.set(n, { ...a, inkomend: i }),
      write("documenten", n, { ...stripId(a), inkomend: i }).catch((s) => toast(s.message, !0)),
      closeModal(),
      toast("Gemarkeerd: wordt via domiciliëring betaald."),
      renderBody());
  }));
function inkBetaald(e) {
  return !!(e && e.inkomend && e.inkomend.betaald);
}
function inkZetBetaald(e, t) {
  const n = S.documenten.get(e);
  if (!n) return;
  const a = { ...(n.inkomend || {}) };
  (t ? (a.betaald = { op: new Date().toISOString(), door: ME_NAME || "" }) : delete a.betaald,
    S.documenten.set(e, { ...n, inkomend: a }),
    write("documenten", e, { ...stripId(n), inkomend: a }).catch((i) => toast(i.message, !0)),
    (dirty = !0),
    renderBody());
}
(document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-inkbetaald]");
  t && (e.preventDefault(), closeModal(), inkZetBetaald(t.dataset.inkbetaald, !0), toast("Aangeduid als betaald."));
}),
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-inkonbetaald]");
    if (!t) return;
    e.preventDefault();
    const n = t.dataset.inkonbetaald;
    confirmBox("Is deze factuur toch nog niet betaald? Dan verschijnt de knop Betalen opnieuw.", "Niet betaald", () => {
      (closeModal(), inkZetBetaald(n, !1));
    });
  }));
function inkVerval(e) {
  const t = String(e || ""),
    n = {
      jan: 1,
      januari: 1,
      janvier: 1,
      january: 1,
      feb: 2,
      februari: 2,
      février: 2,
      fevrier: 2,
      february: 2,
      mrt: 3,
      maart: 3,
      mars: 3,
      march: 3,
      mar: 3,
      apr: 4,
      april: 4,
      avril: 4,
      mei: 5,
      mai: 5,
      may: 5,
      jun: 6,
      juni: 6,
      juin: 6,
      june: 6,
      jul: 7,
      juli: 7,
      juillet: 7,
      july: 7,
      aug: 8,
      augustus: 8,
      août: 8,
      aout: 8,
      august: 8,
      sep: 9,
      sept: 9,
      september: 9,
      septembre: 9,
      okt: 10,
      oct: 10,
      oktober: 10,
      octobre: 10,
      october: 10,
      nov: 11,
      november: 11,
      novembre: 11,
      dec: 12,
      december: 12,
      décembre: 12,
      decembre: 12,
    },
    a = (c, u, p) => (
      (p = +p),
      p < 100 && (p += 2e3),
      (c = +c),
      (u = +u),
      c >= 1 && c <= 31 && u >= 1 && u <= 12 && p >= 2e3 && p < 2100
        ? `${p}-${String(u).padStart(2, "0")}-${String(c).padStart(2, "0")}`
        : ""
    ),
    i = (c) => {
      let u = c.match(/(?<!\d)(\d{4})-(\d{2})-(\d{2})/);
      return u
        ? a(u[3], u[2], u[1])
        : ((u = c.match(/(?<!\d)(\d{1,2})[./-](\d{1,2})[./-](\d{4}|\d{2})(?!\d)/)),
          u
            ? a(u[1], u[2], u[3])
            : ((u = c.match(/(\d{1,2})\s+([a-zéû]+)\.?\s+(\d{4})/i)),
              u && n[u[2].toLowerCase()] ? a(u[1], n[u[2].toLowerCase()], u[3]) : ""));
    },
    s = t.split(/\n/),
    r =
      /verval|uiterste\s+betaal|uiterlijk|te\s+betalen\s+(vóór|voor|tegen|ten\s+laatste)|betaalbaar\s+(vóór|voor|tegen)|betalen\s+vóór|due\s+date|payment\s+due|échéance|echeance|payable\s+(avant|pour)/i;
  for (let c = 0; c < s.length; c++) {
    if (!r.test(s[c])) continue;
    const u = s[c].search(r),
      p = i(s[c].slice(u)) || i(s[c + 1] || "") || i(s[c]);
    if (p) return p;
  }
  const o = /factuurdatum|datum\s+factuur|invoice\s+date|date\s+(de\s+)?(la\s+)?facture|^\s*datum\b/i;
  let l = "";
  for (let c = 0; c < s.length && !l; c++) o.test(s[c]) && (l = i(s[c]) || i(s[c + 1] || ""));
  const d = t.match(/(\d{1,3})\s*(dagen|jours|days)/i);
  if (l && d && +d[1] > 0 && +d[1] <= 120) {
    const c = new Date(l + "T12:00:00");
    return (c.setDate(c.getDate() + +d[1]), c.toISOString().slice(0, 10));
  }
  return "";
}
{
  const e = inkAnalyse;
  inkAnalyse = function (t) {
    const n = e.apply(this, arguments) || {};
    return ((n.verval = inkVerval(t)), (n.tekstOk = !!String(t || "").trim()), n);
  };
}
const dmBoek = () => ROL === "admin" || ROL === "boekhouder";
function dmVerwerken() {
  if (!dmBoek()) return "";
  const e = teVerwerken(ctx());
  if (!e.length) return "";
  const t = [...S.imports.values()].sort((s, r) => String(r.tijd || "").localeCompare(String(s.tijd || "")))[0],
    n = e
      .map((s) => s.datum)
      .sort()
      .pop(),
    a = e.filter((s) => !s.categorie).length,
    i = e.length - a;
  return `<div class="nmeld dm-v" role="status"><span class="nm-ic">${ic("verwerken")}</span><div class="nm-body"><b>${e.length === 1 ? "Er is 1 transactie" : "Er zijn " + e.length + " transacties"} te verwerken</b>
   <div class="nm-l"><a class="nm-i" href="#verwerken"><b>Te verwerken</b><span>${[a ? a + " zonder categorie" : "", i ? i + " voorstel" + (i === 1 ? "" : "len") + " te bevestigen" : ""].filter(Boolean).join(" · ")}${n ? " · laatste van " + fmtDate(n) : ""}</span></a></div>
   ${t && t.tijd ? `<span class="small" style="opacity:.8">Laatste bankimport: ${new Date(t.tijd).toLocaleString("nl-BE", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>` : ""}</div></div>`;
}
function dmBetaald() {
  if (!dmBoek() || !S.facturen) return "";
  const e = vaPlus(todayISO(), -60),
    t = [...S.facturen.values()]
      .filter((n) => n.nr && n.type !== "credit" && !n.betaaldGezien && n.status !== "gecrediteerd" && fcStatus(n) === "betaald")
      .map((n) => ({ f: n, b: fcBetaal(n) }))
      .filter((n) => !n.b.laatst || n.b.laatst >= e)
      .sort((n, a) => String(a.b.laatst).localeCompare(String(n.b.laatst)));
  return t.length
    ? `<div class="nmeld dm-b" role="status"><span class="nm-ic">${ic("facturen")}</span><div class="nm-body"><b>${t.length === 1 ? "Een factuur werd betaald" : t.length + " facturen werden betaald"}</b>
   <div class="nm-l">${t
     .slice(0, 6)
     .map(
       ({ f: n, b: a }) =>
         `<a class="nm-i" href="#facturen" data-dm="open" data-id="${esc(n.id)}"><b>${esc(n.nr)} · ${esc(fcNaam(n))}</b><span>${eur(a.ontvangen || a.totaal)}${a.laatst ? " ontvangen op " + fmtDate(a.laatst) : ""}${n.betaaldManueel ? " (manueel)" : ""}</span></a>`,
     )
     .join(
       "",
     )}${t.length > 6 ? `<a class="nm-i" href="#facturen"><b>+ ${t.length - 6} andere</b><span>Bekijk alle facturen</span></a>` : ""}</div></div>
   <button type="button" class="nm-x" data-dm="gezien" data-ids="${esc(t.map((n) => n.f.id).join(","))}" aria-label="Melding sluiten" title="Gezien">${ic("x")}</button></div>`
    : "";
}
{
  const e = VIEWS.dashboard,
    t = function () {
      const n = e.apply(this, arguments),
        a = n.body;
      return (
        (n.body = function () {
          return (typeof fcSync == "function" && fcSync(), dmVerwerken() + dmBetaald() + a.apply(this, arguments));
        }),
        n
      );
    };
  (Object.assign(t, e), (VIEWS.dashboard = t));
}
document.addEventListener("click", async (e) => {
  const t = e.target.closest("[data-dm]");
  if (t) {
    if (t.dataset.dm === "open") {
      e.preventDefault();
      const n = t.dataset.id;
      ((location.hash = "#facturen"), setTimeout(() => fcDetail(n), 150));
      return;
    }
    if (t.dataset.dm === "gezien") {
      t.disabled = !0;
      for (const n of t.dataset.ids.split(",")) {
        const a = S.facturen.get(n);
        if (a && !a.betaaldGezien)
          try {
            await fcZet(n, { betaaldGezien: new Date().toISOString() });
          } catch (i) {
            toast(i.message, !0);
            break;
          }
      }
      renderBody();
    }
  }
});
{
  const e = INST_TABS.find((t) => t[0] === "herinneringen");
  e && (e[1] = "Herinneringen en meldingen");
}
ICON.bel = '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>';
const MP = { srv: null, sub: null, bezig: !1 },
  mpKan = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window,
  mpIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1),
  mpThuis = () => window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === !0,
  mpCfg = () => ({ aan: !0, uur: 10, activiteiten: !0, vergaderingen: !0, ...((S.config.get("herinneringen") || {}).push || {}) }),
  mpU8 = (e) => {
    const t = atob(e.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((e.length + 3) % 4));
    return Uint8Array.from(t, (n) => n.charCodeAt(0));
  },
  mpToestel = () => {
    const e = navigator.userAgent;
    return (
      (/iPhone/.test(e)
        ? "iPhone"
        : /iPad/.test(e)
          ? "iPad"
          : /Android/.test(e)
            ? "Android"
            : /Mac/.test(e)
              ? "Mac"
              : /Windows/.test(e)
                ? "Windows"
                : "Toestel") +
      " · " +
      (/Edg\//.test(e)
        ? "Edge"
        : /Chrome\//.test(e)
          ? "Chrome"
          : /Firefox\//.test(e)
            ? "Firefox"
            : /Safari\//.test(e)
              ? "Safari"
              : "browser")
    );
  };
let MP_REG = null;
function mpReg() {
  return mpKan()
    ? (MP_REG ||
        (MP_REG = navigator.serviceWorker
          .register("/sw.js")
          .then(() => navigator.serviceWorker.ready)
          .catch((e) => (console.warn("sw", e), (MP_REG = null), null))),
      MP_REG)
    : Promise.resolve(null);
}
async function mpLaad() {
  try {
    const e = await mpReg();
    ((MP.sub = e ? await e.pushManager.getSubscription() : null),
      (MP.srv = await api("/api/mail?f=push" + (MP.sub ? "&endpoint=" + encodeURIComponent(MP.sub.endpoint) : ""))));
  } catch (e) {
    MP.srv = { fout: e.message };
  }
  if (["herinneringen", "meldingen"].includes(route())) {
    const e = $("#mpToestel");
    e && (e.innerHTML = mpToestelHtml());
  }
}
function mpToestelHtml() {
  if (!mpKan())
    return mpIOS() && !mpThuis()
      ? '<div class="note info">Op een iPhone of iPad werken meldingen enkel als de app op je beginscherm staat: tik in Safari op <b>Deel</b> en dan <b>Zet op beginscherm</b>, open de app van daaruit en kom hier terug.</div>'
      : '<div class="muted small">Deze browser ondersteunt geen pushmeldingen.</div>';
  if (Notification.permission === "denied")
    return '<div class="note">Meldingen zijn geblokkeerd voor deze site. Zet ze terug aan in de instellingen van je browser of toestel (Meldingen › VBHA) en herlaad de app.</div>';
  if (!MP.srv) return '<span class="laad k" role="status" aria-label="Laden"><span class="lader-c"></span></span>';
  const e = !!MP.sub && Notification.permission === "granted",
    t = MP.srv.toestellen || 0;
  return (
    `<div class="mp-st"><span class="mp-dot${e ? " on" : ""}"></span><div><b>${e ? "Meldingen staan aan op dit toestel" : "Meldingen staan uit op dit toestel"}</b><div class="muted small">${esc(mpToestel())}${t ? ` · ${t} ${t === 1 ? "toestel" : "toestellen"} aangemeld op jouw naam` : ""}</div></div></div>
   <div class="bar" style="margin:10px 0 0">${e ? '<button class="btn" type="button" data-mp="uit">Uitzetten op dit toestel</button>' : `<button class="btn primary" type="button" data-mp="aan">${ic("bel")}Meldingen aanzetten op dit toestel</button>`}</div>` +
    (e ? mpVoorkeurHtml() : "")
  );
}
function mpVoorkeurHtml() {
  const e = { uur: 10, dagen: [0], vergaderingen: !0, activiteiten: !0, meldingen: !0, ...((MP.srv && MP.srv.voorkeur) || {}) },
    t = [
      [0, "Zelfde dag"],
      [1, "1 dag vooraf"],
      [3, "3 dagen vooraf"],
      [5, "5 dagen vooraf"],
    ];
  return `<div class="mp-vk"><h4>Wat wil je ontvangen op dit toestel?</h4><div class="form">
   <div class="fld full"><span class="lbl">Herinnering vóór</span><div class="hr-soorten"><label><input type="checkbox" id="mpvVg"${e.vergaderingen ? " checked" : ""}>Vergaderingen</label><label><input type="checkbox" id="mpvAc"${e.activiteiten ? " checked" : ""}>Activiteiten, banket en kinderfeest</label></div></div>
   <div class="fld full"><span class="lbl">Hoeveel op voorhand</span><div class="hr-soorten mp-dg">${t.map(([n, a]) => `<label><input type="checkbox" name="mpvD" value="${n}"${e.dagen.includes(n) ? " checked" : ""}>${a}</label>`).join("")}</div><span class="help">Je kan er meerdere kiezen, bv. 3 dagen vooraf én de dag zelf.</span></div>
   ${fld("mpvU", "Om welk uur", `<select id="mpvU" class="sel">${[6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22].map((n) => `<option value="${n}"${n === Number(e.uur) ? " selected" : ""}>${n}u00</option>`).join("")}</select>`)}
   <label class="sp-nat full" for="mpvM"><input type="checkbox" id="mpvM"${e.meldingen ? " checked" : ""}><span><b>Meldingen van het dashboard meteen doorsturen</b><small>Bv. een nieuwe inschrijving, een nieuw lid, een sponsor, transacties of inkomende facturen te verwerken, een betaalde factuur of een verlopen bankkoppeling. Je krijgt enkel wat je ook op je dashboard ziet.</small></span></label>
   ${(() => {
     const n = (MP.srv && MP.srv.soorten) || [
         ["leden", "Nieuw lid"],
         ["banket", "Inschrijving banket"],
         ["kinderfeest", "Kinderfeest: inschrijvingen en cadeaukeuze"],
         ["fuif", "Fuif: tickets besteld of aangevraagd"],
         ["webshop", "Webshop: nieuwe bestelling"],
         ["kalender", "Kalender aan huis gevraagd"],
         ["sponsors", "Nieuwe sponsor"],
         ["facturen", "Facturen: betaald of inkomend"],
         ["bank", "Bank: transacties te verwerken, koppeling"],
         ["herinneringen", "Betalingsherinneringen verstuurd"],
       ],
       a = new Set(e.uit || []);
     return `<div class="fld full mp-soorten"${e.meldingen ? "" : " hidden"}><span class="lbl">Welke meldingen?</span><div class="hr-soorten mp-sl">${n.map(([i, s]) => `<label><input type="checkbox" name="mpvS" value="${esc(i)}"${a.has(i) ? "" : " checked"}>${esc(s)}</label>`).join("")}</div><span class="help"><button type="button" class="linkbtn" data-mp="sAlle">Alles aan</button> · <button type="button" class="linkbtn" data-mp="sGeen">Alles uit</button></span></div>`;
   })()}
   <div class="full bar"><button class="btn primary" type="button" data-mp="vk">Bewaren voor dit toestel</button></div></div></div>`;
}
async function mpVk(e) {
  const t = $$('input[name="mpvD"]')
      .filter((a) => a.checked)
      .map((a) => Number(a.value)),
    n = {
      uur: Number($("#mpvU").value),
      dagen: t,
      vergaderingen: $("#mpvVg").checked,
      activiteiten: $("#mpvAc").checked,
      meldingen: $("#mpvM").checked,
      uit: $$('input[name="mpvS"]')
        .filter((a) => !a.checked)
        .map((a) => a.value),
    };
  if ((n.vergaderingen || n.activiteiten) && !t.length) {
    toast("Kies hoeveel op voorhand je een herinnering wil.", !0);
    return;
  }
  e.disabled = !0;
  try {
    const a = await api("/api/mail?f=push", {
      method: "POST",
      body: JSON.stringify({ actie: "voorkeur", endpoint: MP.sub && MP.sub.endpoint, voorkeur: n }),
    });
    (MP.srv && (MP.srv.voorkeur = a.voorkeur), toast("Voorkeuren bewaard voor dit toestel."));
  } catch (a) {
    toast(a.message, !0);
  } finally {
    e.disabled = !1;
  }
}
async function mpAan(e) {
  e.disabled = !0;
  try {
    if ((await Notification.requestPermission()) !== "granted") {
      toast("Je gaf geen toestemming voor meldingen.", !0);
      return;
    }
    const n = await mpReg();
    if (!n) throw new Error("De service worker kon niet starten.");
    (!MP.srv || !MP.srv.sleutel) && (MP.srv = await api("/api/mail?f=push"));
    let a = await n.pushManager.getSubscription();
    (a || (a = await n.pushManager.subscribe({ userVisibleOnly: !0, applicationServerKey: mpU8(MP.srv.sleutel) })),
      await api("/api/mail?f=push", {
        method: "POST",
        body: JSON.stringify({ actie: "abonneer", abonnement: a.toJSON(), toestel: mpToestel() }),
      }),
      (MP.sub = a),
      toast("Meldingen staan aan op dit toestel."));
  } catch (t) {
    toast("Aanzetten lukte niet: " + (t.message || t), !0);
  } finally {
    ((e.disabled = !1), mpLaad());
  }
}
async function mpUit(e) {
  e.disabled = !0;
  try {
    const t = MP.sub;
    (t &&
      (await api("/api/mail?f=push", { method: "POST", body: JSON.stringify({ actie: "stop", endpoint: t.endpoint }) }).catch(() => {}),
      await t.unsubscribe()),
      (MP.sub = null),
      toast("Meldingen staan uit op dit toestel."));
  } catch (t) {
    toast(t.message, !0);
  } finally {
    ((e.disabled = !1), mpLaad());
  }
}
async function mpTest(e) {
  e.disabled = !0;
  try {
    const t = await api("/api/mail?f=push", { method: "POST", body: JSON.stringify({ actie: "test" }) });
    toast(`Testmelding verstuurd naar ${t.ok} ${t.ok === 1 ? "toestel" : "toestellen"}.`);
  } catch (t) {
    toast(t.message, !0);
  } finally {
    e.disabled = !1;
  }
}
function mpPanel() {
  const e = mpCfg(),
    t = canWrite ? "" : " disabled";
  return `<div class="grid g2" style="align-items:start;margin-top:16px">
  <form class="panel" id="fMp"><div class="panel-h"><h2>Pushmeldingen</h2></div><div class="panel-b"><div class="form">
   <label class="sp-nat full" for="mpAan"><input type="checkbox" id="mpAan"${e.aan ? " checked" : ""}${t}><span><b>Pushmeldingen versturen</b><small>Herinneringen vóór vergaderingen en activiteiten, en meteen een melding bij nieuwe meldingen op het dashboard. Uitzetten stopt alle pushmeldingen voor iedereen.</small></span></label>
   ${canWrite ? '<div class="full bar"><button class="btn primary" type="button" id="mpOk">Bewaren</button></div>' : ""}
   <p class="full muted small" style="margin:0">Enkel wie meldingen aanzette op zijn eigen toestel krijgt ze. Iedereen kiest zelf, bij "Dit toestel", om welk uur en hoeveel op voorhand.</p>
  </div></div></form>
  <div class="panel"><div class="panel-h"><h2>Dit toestel</h2></div><div class="panel-b" id="mpToestel">${mpToestelHtml()}</div></div></div>`;
}
{
  const e = VIEWS.herinneringen,
    t = function () {
      const n = e.apply(this, arguments),
        a = n.body;
      return (
        (n.body = function () {
          return (
            !MP.srv &&
              !MP.bezig &&
              ((MP.bezig = !0),
              setTimeout(
                () =>
                  mpLaad().finally(() => {
                    MP.bezig = !1;
                  }),
                0,
              )),
            a.apply(this, arguments) + mpPanel()
          );
        }),
        n
      );
    };
  (Object.assign(t, e), (VIEWS.herinneringen = t));
}
async function mpBewaar() {
  const e = stripId(S.config.get("herinneringen") || {});
  (await write("config", "herinneringen", { ...e, push: { ...(e.push || {}), aan: $("#mpAan").checked } }),
    toast("Pushmeldingen bewaard."));
}
{
  const e = gbMenu;
  gbMenu = function () {
    e.apply(this, arguments);
    const t = $("#acctMenu");
    if (!t || t.querySelector("[data-mpm]")) return;
    const n = t.querySelector('[data-act="logout"]'),
      a = `<a href="#meldingen" class="acct-i" role="menuitem" data-act="acctClose" data-mpm>${ic("bel")}Meldingen</a>`;
    n ? n.insertAdjacentHTML("beforebegin", a) : t.insertAdjacentHTML("beforeend", a);
  };
}
(document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-mp],#mpOk");
  if (t) {
    if (t.id === "mpOk") return mpBewaar();
    ({ aan: mpAan, uit: mpUit, test: mpTest, vk: mpVk })[t.dataset.mp](t);
  }
}),
  mpReg(),
  document.addEventListener("change", (e) => {
    if (e.target.id === "mpvM") {
      const t = $(".mp-soorten");
      t && (t.hidden = !e.target.checked);
    }
  }),
  document.addEventListener(
    "click",
    (e) => {
      const t = e.target.closest('[data-mp="sAlle"],[data-mp="sGeen"]');
      if (!t) return;
      (e.preventDefault(), e.stopPropagation());
      const n = t.dataset.mp === "sAlle";
      $$('input[name="mpvS"]').forEach((a) => (a.checked = n));
    },
    !0,
  ));
const DT_D = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
ICON.kalender = ICON.kalender || '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>';
function dtParse(e) {
  const t = String(e || "")
    .trim()
    .match(/^(\d{1,2})[\/.\-\s](\d{1,2})[\/.\-\s](\d{2}|\d{4})$/);
  if (!t) return "";
  let [n, a, i, s] = t;
  s = s.length === 2 ? "20" + s : s;
  const r = new Date(+s, +i - 1, +a);
  return r.getFullYear() !== +s || r.getMonth() !== +i - 1 || r.getDate() !== +a
    ? ""
    : s + "-" + String(i).padStart(2, "0") + "-" + String(a).padStart(2, "0");
}
const dtToon = (e) => (/^\d{4}-\d{2}-\d{2}$/.test(e || "") ? e.slice(8, 10) + "/" + e.slice(5, 7) + "/" + e.slice(0, 4) : "");
function dtUpg(e) {
  if (e._dt || e.closest(".dt-w")) return;
  e._dt = !0;
  const t = document.createElement("input");
  ((t.type = "date"),
    (t.className = "dt-nat"),
    (t.tabIndex = -1),
    t.setAttribute("aria-hidden", "true"),
    e.name && ((t.name = e.name), e.removeAttribute("name")),
    e.min && (t.min = e.min),
    e.max && (t.max = e.max));
  const n = DT_D.get.call(e);
  ((e.type = "text"),
    (e.inputMode = "numeric"),
    e.placeholder || (e.placeholder = "dd/mm/jjjj"),
    (e.maxLength = 10),
    (e.autocomplete = "off"),
    e.classList.add("dt-in"),
    Object.defineProperty(e, "value", {
      configurable: !0,
      get() {
        return t.value;
      },
      set(s) {
        ((s = String(s || "")),
          (t.value = /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : dtParse(s) || ""),
          DT_D.set.call(e, dtToon(t.value)),
          e.classList.remove("dt-err"));
      },
    }),
    (e._nat = t));
  const a = document.createElement("span");
  ((a.className = "dt-w"), e.parentNode.insertBefore(a, e));
  const i = document.createElement("button");
  ((i.type = "button"),
    (i.className = "dt-btn"),
    (i.tabIndex = -1),
    i.setAttribute("aria-label", "Kalender openen"),
    (i.innerHTML = ic("kalender")),
    e.disabled && (i.disabled = !0),
    a.append(e, i, t),
    (e.value = n),
    i.addEventListener("click", () => {
      if (!(e.disabled || e.readOnly)) {
        t.value = t.value || "";
        try {
          t.showPicker();
        } catch {
          (t.focus(), t.click());
        }
      }
    }),
    t.addEventListener("change", () => {
      (DT_D.set.call(e, dtToon(t.value)),
        e.classList.remove("dt-err"),
        e.dispatchEvent(new Event("input", { bubbles: !0 })),
        e.dispatchEvent(new Event("change", { bubbles: !0 })));
    }),
    e.addEventListener(
      "input",
      (s) => {
        let r = DT_D.get.call(e);
        if (s.isTrusted && s.inputType && s.inputType.startsWith("insert")) {
          if (
            ((r = r
              .replace(/[.\-\s]/g, "/")
              .replace(/\/{2,}/g, "/")
              .replace(/^\//, "")),
            /^\d{3,8}$/.test(r))
          ) {
            const o = r;
            r = o.slice(0, 2) + "/" + o.slice(2, 4) + (o.length > 4 ? "/" + o.slice(4) : "");
          } else /^\d{2}$|^\d{1,2}\/\d{2}$/.test(r) && (r += "/");
          r !== DT_D.get.call(e) && DT_D.set.call(e, r);
        }
        ((t.value = dtParse(r) || ""), e.classList.remove("dt-err"));
      },
      !0,
    ),
    e.addEventListener("blur", () => {
      const s = DT_D.get.call(e).trim();
      if (!s) {
        t.value = "";
        return;
      }
      const r = dtParse(s);
      r ? ((t.value = r), DT_D.set.call(e, dtToon(r))) : (e.classList.add("dt-err"), (e.title = "Geen geldige datum (dd/mm/jjjj)"));
    }));
}
function dtScan(e) {
  (e.querySelectorAll ? e : document).querySelectorAll('input[type="date"]:not(.dt-nat)').forEach(dtUpg);
}
(new MutationObserver((e) => {
  for (const t of e)
    for (const n of t.addedNodes)
      n.nodeType === 1 &&
        (n.matches && n.matches('input[type="date"]:not(.dt-nat)')
          ? dtUpg(n)
          : n.querySelector && n.querySelector('input[type="date"]') && dtScan(n));
}).observe(document.documentElement, { childList: !0, subtree: !0 }),
  dtScan(document));
function kfMailDef(e) {
  const t = Number(String(e || "").slice(0, 4)) || JAAR,
    n = agD(e || t + "-12-19");
  return (
    n.setDate(n.getDate() - 10),
    {
      cadeau: !0,
      sites: "www.dreamland.be, www.bol.com",
      tot: n.getFullYear() + "-" + String(n.getMonth() + 1).padStart(2, "0") + "-" + String(n.getDate()).padStart(2, "0"),
      contact: "info@vbha.be",
      kopie: "",
      groepen: `${t - 11}: cadeau voorzien door VBHA
${t - 10}-${t - 6}: 50,00 EUR per kind
${t - 5}-${t}: 35,00 EUR per kind`,
    }
  );
}
function kfMailCfg() {
  const e = kfCfg(),
    t = S.config.get("kf_" + (JAAR - 1)) || {},
    n =
      !(e.mail && String(e.mail.groepen || "").trim()) && t.mail && String(t.mail.groepen || "").trim()
        ? { groepen: String(t.mail.groepen).replace(/\b(19|20)(\d{2})\b/g, (a) => String(Number(a) + 1)) }
        : {};
  return { ...kfMailDef(e.datum), ...n, ...(e.mail || {}), ...n, tot: kfKeuzeTot(e.mail, e.datum) };
}
function kfKeuzeTot(e, t) {
  const n = String((e || {}).keuzeTot || ""),
    a = t || JAAR + "-12-19";
  return /^\d{4}-\d{2}-\d{2}$/.test(n) && n < a ? n : kfMailDef(a).tot;
}
function kfMailHtml() {
  const e = kfMailCfg(),
    t = canWrite ? "" : " disabled",
    n = e.keuze ? "1" : "0";
  return `<input type="hidden" id="kmK" value="${esc(e.kopie ?? "")}"><input type="hidden" id="kmC" value="1">
  <div class="fld full"><label>Cadeaus</label><div class="km-wijze" role="radiogroup" aria-label="Cadeaus">${[
    ["0", "Klassiek", "mails"],
    ["1", "Cadeaukiezer", "cadeau"],
  ]
    .map(
      ([a, i, s]) =>
        `<button type="button" role="radio" aria-checked="${n === a}" data-kmw="${a}" class="km-o${n === a ? " on" : ""}"${t}><span class="km-i">${a === "1" ? '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="8" width="17" height="4" rx="1"/><path d="M5 12v7.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V12M12 8v12.5M12 8c-1.2-2.6-3.2-4-4.6-3.4-1.3.6-1 2.6.6 3.4H12zM12 8c1.2-2.6 3.2-4 4.6-3.4 1.3.6 1 2.6-.6 3.4H12z"/></svg>' : ic(s)}</span><b>${i}</b><small>${a === "0" ? "per mail" : "online kiezen"}</small></button>`,
    )
    .join("")}</div><input type="hidden" id="kmKz" value="${e.keuze ? "1" : ""}"></div>
  <div class="full km-velden" id="kmV"><div class="form" style="padding:0">
   ${fld("kmS", "Websites", inp("kmS", e.sites, 'placeholder="www.dreamland.be, www.bol.com"' + t))}
   <div class="fld full" id="kmMw"${e.keuze ? " hidden" : ""}><label for="kmM">Doorsturen naar</label>${inp("kmM", e.contact, 'type="email" placeholder="e-mailadres"' + t)}</div>
   <div class="fld" id="kmTotw"${e.keuze ? "" : " hidden"}><label for="kmTot">Kiezen kan tot en met</label><input id="kmTot" type="date" value="${esc(e.keuzeTot || e.tot || "")}"${t}><small class="muted">Daarna sluit de cadeaukiezer automatisch en krijgt wie niets koos een bon van bol.com. Leeg = 10 dagen voor het feest.</small></div>
   <div class="fld" id="kmPpw"${e.keuze ? "" : " hidden"}><label for="kmPp">Korting Pluspas bol.com (%)</label><input id="kmPp" type="number" min="0" max="49" step="0.1" value="${esc(String(e.pluspas ?? 5.5))}"${t}></div>
   <label class="sp-nat full" for="kmBb" id="kmBbw"${e.keuze ? "" : " hidden"}><input type="checkbox" id="kmBb"${e.bijbetalen !== !1 ? " checked" : ""}${t}><span><b>Bijbetalen boven het budget</b><small>Met Bancontact, tot € 150 per gezin.</small></span></label>
   <label class="sp-nat full" for="kmHa" id="kmHaw"${e.keuze ? "" : " hidden"}><input type="checkbox" id="kmHa"${e.herinnering !== !1 ? " checked" : ""}${t}><span><b>Herinneringsmail cadeau kiezen</b><small>Naar de ingeschreven ouders die nog niet voor elk kind een cadeau kozen. Wie niets kiest, krijgt een bon van bol.com.</small></span></label>
   <div class="fld" id="kmHdw"${e.keuze ? "" : " hidden"}><label for="kmHd">Herinnering versturen</label><select id="kmHd" class="sel"${t}>${[1, 2, 3, 5, 7, 10, 14].map((a) => `<option value="${a}"${a === (Number(e.herinnerDagen) || 7) ? " selected" : ""}>${a} ${a === 1 ? "dag" : "dagen"} voor het einde van de keuze</option>`).join("")}</select></div>
   <div class="fld full"><label for="kmG">Waarde per geboortejaar</label><textarea id="kmG" style="height:86px;min-height:0;font-family:inherit"${t}>${esc(e.groepen)}</textarea><span class="help">Eén regel per groep, bv. <b>2016-2020: 50,00 EUR per kind</b> of <b>2015: cadeau voorzien door VBHA</b>.</span></div>
  </div></div>
  <div class="full bar" style="margin:0"><button type="button" class="btn sm" data-km="voorbeeld">${ic("mails")}Voorbeeld van de mail</button><button type="button" class="btn sm ghost" data-km="standaard"${t}>Standaardtekst</button></div>`;
}
const kmLees = () => ({
  kopie: $("#kmK").value.trim(),
  cadeau: !!$("#kmC").value,
  sites: $("#kmS").value.trim(),
  keuzeTot: ($("#kmTot") && $("#kmTot").value) || "",
  tot: kfKeuzeTot({ keuzeTot: ($("#kmTot") && $("#kmTot").value) || "" }, ($("#kiD") || {}).value || kfCfg().datum),
  contact: $("#kmM").value.trim(),
  keuze: !!($("#kmKz") && $("#kmKz").value),
  bijbetalen: !!($("#kmBb") && $("#kmBb").checked),
  pluspas: $("#kmPp") && $("#kmPp").value !== "" ? Number(String($("#kmPp").value).replace(",", ".")) : 5.5,
  groepen: $("#kmG").value.trim(),
  herinnering: !$("#kmHa") || $("#kmHa").checked,
  herinnerDagen: Number(($("#kmHd") || {}).value) || 7,
});
{
  const e = kfInst;
  kfInst = function () {
    e.apply(this, arguments);
    const t = $("#fKfI");
    if (!t) return;
    t.insertAdjacentHTML("beforeend", kfMailHtml());
    const n = $("#kiOk");
    if (!n || !n.onclick) return;
    const a = n.onclick;
    n.onclick = async function (i) {
      const s = kmLees();
      if (
        s.kopie &&
        s.kopie
          .split(/[,;\s]+/)
          .filter(Boolean)
          .some((l) => !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(l))
      ) {
        toast("Het adres voor de kopie klopt niet.", !0);
        return;
      }
      if (s.contact && !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(s.contact)) {
        toast("Het adres om het cadeau door te sturen klopt niet.", !0);
        return;
      }
      const r = "kf_" + JAAR,
        o = S.config.get(r) || {};
      return (
        S.config.set(r, {
          ...o,
          id: r,
          mail: { ...(o.mail || {}), ...s, ...(s.keuze && !(o.mail || {}).keuze ? { keuzeSinds: new Date().toISOString() } : {}) },
        }),
        a.call(this, i)
      );
    };
  };
}
document.addEventListener("click", async (e) => {
  const t = e.target.closest("[data-km]");
  if (!t) return;
  if (t.dataset.km === "standaard") {
    const a = kfMailDef(($("#kiD") || {}).value || kfCfg().datum);
    (($("#kmS").value = a.sites), ($("#kmM").value = a.contact), ($("#kmG").value = a.groepen));
    return;
  }
  const n = window.open("", "_blank");
  t.disabled = !0;
  try {
    const a = await api("/api/mail?f=kf-voorbeeld", {
        method: "POST",
        body: JSON.stringify({
          jaar: JAAR,
          cfg: {
            datum: ($("#kiD") || {}).value || void 0,
            tijd: ($("#kiT") || {}).value || void 0,
            locatie: ($("#kiL") || {}).value || void 0,
            mail: kmLees(),
          },
        }),
      }),
      i = URL.createObjectURL(new Blob([a.html], { type: "text/html" }));
    n ? (n.location.href = i) : window.open(i, "_blank");
  } catch (a) {
    (n && n.close(), toast("Voorbeeld lukte niet: " + (a.message || a), !0));
  } finally {
    t.disabled = !1;
  }
});
const KFC = { f: "alle" },
  kfcMag = () => ROL === "admin" || ROL === "boekhouder",
  kfcAan = (e) => !!(e && e.cadeau && e.cadeau.doorgegeven);
function kfcVink(e) {
  const t = kfcAan(e),
    n = t
      ? `Doorgegeven${e.cadeau.op ? " op " + fmtDate(String(e.cadeau.op).slice(0, 10)) : ""}${e.cadeau.door ? " door " + e.cadeau.door : ""}`
      : "Nog niet doorgegeven";
  return `<label class="kfc${t ? " on" : ""}" title="${esc(n)}" data-kfc-w><input type="checkbox" data-kfc="${esc(e.id)}"${t ? " checked" : ""}${kfcMag() ? "" : " disabled"} aria-label="Cadeaus doorgegeven door ${esc(e.lid)}"><span class="kfc-b" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><span class="kfc-t">${t ? "Doorgegeven" : "Niet doorgegeven"}</span></label>`;
}
kfTable = function (e, t, n) {
  ((KFC.f = "alle"), (e = KFC.f === "nog" ? e.filter((r) => !kfcAan(r)) : KFC.f === "ok" ? e.filter(kfcAan) : e));
  const a = `${KFQ || KFC.f !== "alle" ? "Geen inschrijvingen gevonden." : "Nog geen inschrijvingen voor " + JAAR + "."}`,
    i = (r) =>
      (r.kinderen || [])
        .map((o) => {
          const l = kfLeeftijd(o.geb, n.datum);
          return `<span class="kf-k${l != null && l > n.leeftijd ? " oud" : ""}">${esc(o.naam)}<span>${l == null ? "?" : l + " j"}</span></span>`;
        })
        .join("");
  return (
    `<div class="mlist" role="list">${
      e
        .map((r) => {
          const o = kfLidVan(r.lid),
            l = r.kinderen || [];
          return `<div class="ml-row kfc-row" role="listitem"><button type="button" class="kfc-open" data-act="kfToon" data-id="${esc(r.id)}"><span class="ml-m"><span class="ml-n"><b>${esc(r.lid)}</b>${o ? "" : ' <span class="pill warn">niet in ledenlijst</span>'}${t[norm(r.email)] > 1 ? ' <span class="pill warn">dubbel?</span>' : ""}</span>
      <span class="ml-s kf-ms">${i(r) || "geen kinderen"}</span></span><span class="pm-tot"><b>${l.length}</b><small>${l.length === 1 ? "kind" : "kinderen"}</small></span></button>${kfcVink(r)}</div>`;
        })
        .join("") || `<div class="empty">${a}</div>`
    }</div>` +
    `<table class="rcards dsk-only"><thead><tr><th>Lid</th><th>E-mail</th><th>Kinderen</th><th class="num">Aantal</th><th>Cadeaus</th></tr></thead><tbody>
  ${
    e
      .map((r) => {
        const o = kfLidVan(r.lid),
          l = r.kinderen || [];
        return `<tr class="click" data-act="kfToon" data-id="${esc(r.id)}"><td><b>${esc(r.lid)}</b>${o ? "" : ' <span class="pill warn">niet in ledenlijst</span>'}${t[norm(r.email)] > 1 ? ' <span class="pill warn">mogelijk dubbel</span>' : ""}${r.opmerking ? `<div class="muted small">${esc(r.opmerking)}</div>` : ""}</td>
    <td class="trunc">${esc(r.email)}</td><td><div class="kf-kl">${i(r)}</div></td>
    <td class="num">${l.length}</td>
    <td class="nowrap">${kfcVink(r)}</td></tr>`;
      })
      .join("") || `<tr><td colspan="6" class="empty">${a}</td></tr>`
  }
  </tbody></table>`
  );
};
{
  const e = VIEWS.kinderfeest,
    t = function () {
      const n = e.apply(this, arguments),
        a = n.body;
      return (
        (n.body = function () {
          let i = a.apply(this, arguments);
          const s = kfLijst(),
            o = `<div class="tile"><span class="lbl">Cadeaus doorgegeven</span><span class="val">${s.filter(kfcAan).length}<small class="muted" style="font-size:.55em"> / ${s.length}</small></span></div>`,
            l = `<div class="seg" role="group" aria-label="Filter cadeaus">${[
              ["alle", "Alle"],
              ["nog", "Nog niet doorgegeven"],
              ["ok", "Doorgegeven"],
            ]
              .map(([d, c]) => `<button type="button" data-kfcf="${d}" class="${KFC.f === d ? "on" : ""}">${c}</button>`)
              .join("")}</div>`;
          return (
            (i = i.replace(
              /(<span class="hint">[^<]*<\/span><\/div>)(\s*<\/div>\s*<div class="panel"><div class="panel-h"><h2>Cadeautjes)/,
              "$1" + o.replace(/\$/g, "$$$$") + "$2",
            )),
            i
          );
        }),
        n
      );
    };
  (Object.assign(t, e), (VIEWS.kinderfeest = t));
}
(document.addEventListener(
  "click",
  (e) => {
    if (e.target.closest("[data-kfc-w]")) {
      e.stopPropagation();
      return;
    }
    const t = e.target.closest("[data-kfcf]");
    t && ((KFC.f = t.dataset.kfcf), renderBody());
  },
  !0,
),
  document.addEventListener("change", async (e) => {
    const t = e.target.closest && e.target.closest("[data-kfc-w] input[data-kfc]");
    if (!t) return;
    const n = t.dataset.kfc,
      a = t.checked,
      i = S.kinderfeest.get(n);
    if (!i || !kfcMag()) {
      t.checked = !a;
      return;
    }
    t.disabled = !0;
    try {
      const { data: s, error: r } = await SB.rpc("kf_cadeau", { p_id: n, p_aan: a, p_door: ME_NAME || "" });
      if (r) throw r;
      (S.kinderfeest.set(n, { ...(s || i), id: n }), toast(a ? `Cadeaus van ${i.lid} doorgegeven.` : `Vinkje bij ${i.lid} weggehaald.`));
    } catch (s) {
      ((t.checked = !a), toast("Niet gelukt: " + (s.message || s), !0));
    } finally {
      ((t.disabled = !1), renderBody());
    }
  }));
{
  const e = VIEWS.kinderfeest,
    t = function () {
      const n = e.apply(this, arguments);
      return (
        (n.actions = String(n.actions || "").replace(
          '<button class="btn primary" data-w data-act="kfNieuw">',
          '<button class="btn primary" data-w data-act="kfNieuw">',
        )),
        n
      );
    };
  (Object.assign(t, e), (VIEWS.kinderfeest = t));
}
function kfGroepenC(e) {
  return String(e || "")
    .split(/\n+/)
    .map((t) => t.match(/^\s*(\d{4})(?:\s*[-–]\s*(\d{4}))?\s*[:=]\s*(.+?)\s*$/))
    .filter(Boolean)
    .map((t) => ({ van: Math.min(+t[1], +(t[2] || t[1])), tot: Math.max(+t[1], +(t[2] || t[1])), tekst: t[3] }));
}
((kfExport = async function () {
  const e = kfStats(),
    t = e.c,
    n = kfMailCfg(),
    a = kfGroepenC(n.groepen),
    i = XLSX.utils.book_new(),
    s = (p) => {
      const m = Number(String(p || "").slice(0, 4)),
        f = a.find((g) => m >= g.van && m <= g.tot);
      return f ? f.tekst.replace(/\s*per kind\s*$/i, "") : "";
    },
    r = (p) => (kfcAan(p) ? "Ja" : "Nee"),
    o = [];
  for (const p of e.L)
    for (const m of p.kinderen || []) {
      const f = kfLeeftijd(m.geb, t.datum);
      o.push({
        Kind: m.naam,
        Geboortedatum: fmtDate(m.geb),
        "Leeftijd op feest": f ?? "",
        Cadeautje: f == null || f <= t.leeftijd ? "ja" : "nee",
        "Waarde cadeau": n.cadeau ? s(m.geb) : "",
        Lid: p.lid,
        "E-mail": p.email,
        "Cadeaus doorgegeven": r(p),
      });
    }
  o.sort(
    (p, m) =>
      (p["Leeftijd op feest"] === "" ? 99 : p["Leeftijd op feest"]) - (m["Leeftijd op feest"] === "" ? 99 : m["Leeftijd op feest"]) ||
      String(p.Kind).localeCompare(String(m.Kind), "nl"),
  );
  const l = XLSX.utils.json_to_sheet(o);
  ((l["!cols"] = [{ wch: 18 }, { wch: 14 }, { wch: 10 }, { wch: 10 }, { wch: 26 }, { wch: 24 }, { wch: 28 }, { wch: 12 }]),
    XLSX.utils.book_append_sheet(i, l, "Kinderen"));
  const d = XLSX.utils.json_to_sheet(
    e.L.map((p) => ({
      Lid: p.lid,
      "E-mail": p.email,
      "Aantal kinderen": (p.kinderen || []).length,
      Kinderen: (p.kinderen || []).map((m) => m.naam).join(", "),
      "Cadeaus doorgegeven": r(p),
      "Doorgegeven op": kfcAan(p) && p.cadeau.op ? fmtDate(String(p.cadeau.op).slice(0, 10)) : "",
      Ingeschreven: fmtDate(String(p.aangemeld || "").slice(0, 10)),
      Bron: p.bron === "formulier" ? "Website" : "Manueel",
      Opmerking: p.opmerking || "",
    })),
  );
  ((d["!cols"] = [{ wch: 24 }, { wch: 28 }, { wch: 8 }, { wch: 30 }, { wch: 12 }, { wch: 12 }, { wch: 12 }, { wch: 10 }, { wch: 30 }]),
    XLSX.utils.book_append_sheet(i, d, "Inschrijvingen"));
  const c = [];
  for (let p = 0; p <= t.leeftijd; p++) c.push({ Leeftijd: p, "Aantal cadeautjes": e.per.get(p) || 0 });
  (e.onbekend && c.push({ Leeftijd: "onbekend", "Aantal cadeautjes": e.onbekend }),
    XLSX.utils.book_append_sheet(i, XLSX.utils.json_to_sheet(c), "Cadeautjes per leeftijd"));
  const u = XLSX.write(i, { bookType: "xlsx", type: "array" });
  await save(
    "VBHA_Kinderfeest_" + JAAR + ".xlsx",
    new Blob([u], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }),
  );
}),
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-kmw]");
    if (!t || t.disabled) return;
    const n = t.dataset.kmw === "1",
      a = t.dataset.kmw === "geen";
    t.parentElement.querySelectorAll("button").forEach((u) => {
      (u.classList.toggle("on", u === t), u.setAttribute("aria-checked", u === t));
    });
    const i = $("#kmKz");
    i && (i.value = n ? "1" : "");
    const s = $("#kmC");
    s && (s.value = a ? "" : "1");
    const r = $("#kmV");
    r && (r.hidden = a);
    const o = $("#kmMw"),
      l = $("#kmBbw"),
      d = $("#kmPpw"),
      c = $("#kmTotw");
    (o && (o.hidden = n),
      l && (l.hidden = !n),
      d && (d.hidden = !n),
      c && (c.hidden = !n),
      ["kmHaw", "kmHdw"].forEach((u) => {
        const p = $("#" + u);
        p && (p.hidden = !n);
      }));
  }));
{
  const e = document.createElement("style");
  ((e.textContent = `.km-wijze{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.km-o{display:flex;flex-direction:column;align-items:center;gap:4px;padding:12px 8px;border:1.5px solid var(--line-strong);border-radius:12px;background:var(--surface);color:var(--ink);cursor:pointer;font:inherit;text-align:center}
.km-o:hover{border-color:var(--ink)}.km-o b{font-size:14px}.km-o small{font-size:12px;color:var(--muted)}
.km-i{width:34px;height:34px;border-radius:10px;display:grid;place-items:center;background:var(--sunken);color:var(--muted)}.km-i svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.km-o.on{border-color:var(--accent);background:var(--accent-soft,#fcebec)}.km-o.on .km-i{background:var(--accent);color:#fff}.km-o:disabled{cursor:default;opacity:.7}`),
    document.head.appendChild(e));
}
function bkKortingRegel(e) {
  const t = jaarCfg(JAAR).korting,
    n = num(e) || 0,
    a = (i) => eur(Math.round(n * (100 - i)) / 100);
  return `<span>${medal("BRONS")} <b>${a(t.brons)}</b></span><span>${medal("ZILVER")} <b>${a(t.zilver)}</b></span><span>${medal("GOUD")} <b>${a(t.goud)}</b></span>`;
}
{
  const e = bkInst;
  bkInst = function () {
    e.apply(this, arguments);
    const t = $("#bkP");
    if (!t) return;
    const n = bkCfg(),
      a = canWrite ? "" : " disabled";
    t.closest(".fld").insertAdjacentHTML(
      "afterend",
      `<div class="full"><label style="margin-bottom:6px">Prijs volgens het puntensysteem</label><div class="bk-kr" id="bkKr">${bkKortingRegel(n.prijs)}</div></div>`,
    );
    const s = $("#bkIOk");
    if (!s || !s.onclick) return;
    const r = s.onclick,
      o = { aan: !0, prijs: num(n.prijs) };
    s.onclick = async function (l) {
      const c = num($("#bkP").value) || 65,
        u = S.config.get("banket") || {};
      if ((S.config.set("banket", { ...u, id: "banket", kortingAan: !0 }), await r.call(this, l), o.aan !== !0 || c !== o.prijs)) {
        const p = bkOpen();
        p.length &&
          confirmBox(
            `De prijs is gewijzigd. De <b>${p.length}</b> ${p.length === 1 ? "inschrijving die nog niet betaald is" : "inschrijvingen die nog niet betaald zijn"} herberekenen volgens de nieuwe instelling?`,
            "Herberekenen",
            () => bkHerbereken(p),
          );
      }
    };
  };
}
(document.addEventListener("change", (e) => {
  e.target.id === "bkKa" && $("#bkKr") && ($("#bkKr").hidden = !e.target.checked);
}),
  document.addEventListener("input", (e) => {
    e.target.id === "bkP" && $("#bkKr") && ($("#bkKr").innerHTML = bkKortingRegel(e.target.value));
  }));
const bkOpen = () => {
  const e = ctx();
  return bkLijst().filter((t) => t.betaald !== "OK" && !bkBetaling(t, e).ok);
};
async function bkPrijsVan(e) {
  if (!e) return null;
  try {
    const t = await api("/api/banket?her=1&lid=" + encodeURIComponent(e));
    return t && t.prijs != null ? t : null;
  } catch {
    return null;
  }
}
async function bkKortingVoor(e) {
  const t = bkCfg();
  if (e.prijsPP != null && e.prijsPP !== "") return;
  const n = e.lidId || (bkLid(e) || {}).id,
    a = await bkPrijsVan(n);
  (a
    ? ((e.prijsPP = a.prijs), (e.status = a.status || ""), (e.korting = a.korting || 0))
    : ((e.prijsPP = num(t.prijs)), delete e.status, (e.korting = 0)),
    (e.teBetalen = Math.round((e.personen === 2 ? 2 : 1) * e.prijsPP * 100) / 100));
}
async function bkHerbereken(e) {
  const t = bkCfg();
  let n = 0;
  for (const a of e) {
    const i = { ...stripId(a) };
    (delete i.prijsPP,
      await bkKortingVoor(i),
      (i.prijsPP !== a.prijsPP || i.teBetalen !== a.teBetalen) && (await write("banket", a.id, i), n++));
  }
  toast(n ? `${n} ${n === 1 ? "inschrijving" : "inschrijvingen"} herberekend.` : "Alle prijzen waren al juist.");
}
{
  const e = bkForm;
  bkForm = function (t, n) {
    if ((e(t, n), !n || !t || !t.korting)) return;
    const a = $("#biErr");
    a &&
      a.insertAdjacentHTML(
        "beforebegin",
        `<div class="full bk-kr">${medal(t.status || "BRONS")}<span>${t.korting}% korting · <b>${eur(t.prijsPP)}</b> per persoon</span></div>`,
      );
  };
}
function voetExport(e, t) {
  setTimeout(() => {
    const n = document.querySelector("#modal .modal-f");
    !n ||
      n.querySelector("[data-act=" + e + "]") ||
      n.insertAdjacentHTML(
        "afterbegin",
        `<button type="button" class="btn ft-exp" data-act="${e}" aria-label="${t}" title="${t}">${ic("download")}<span>${t}</span></button>`,
      );
  }, 0);
}
{
  const e = bkInst;
  bkInst = function () {
    (e.apply(this, arguments), voetExport("bkExport", "Exporteren"));
  };
}
{
  const e = ledenInst;
  ledenInst = function () {
    (e.apply(this, arguments), (ROL === "admin" || recht("leden") !== "geen") && voetExport("ledenExport", "Exporteren"));
  };
}
async function ledenExport() {
  let e = {};
  try {
    e = (await api("/api/mail?f=terug", { method: "POST", body: JSON.stringify({ actie: "ibanlijst" }) })).ibans || {};
  } catch {}
  let t;
  try {
    t = ctx();
  } catch {
    t = null;
  }
  const a = [...S.leden.values()]
      .filter((r) => !r.dubbelVan)
      .sort((r, o) => (Number(r.lidnr) || 1e9) - (Number(o.lidnr) || 1e9) || naamVol(r).localeCompare(naamVol(o), "nl"))
      .map((r) => {
        const o = t && t.rows.get(r.id);
        return {
          Lidnummer: lidNr(r),
          Naam: r.naam || "",
          Voornaam: r.voornaam || "",
          Categorie: r.categorie || "",
          Bestuur: r.bestuur ? "ja" : "",
          "Geen lid": r.geenLid ? "ja" : "",
          "E-mail": r.email || "",
          Telefoon: r.telefoon || "",
          Adres: r.adres || "",
          "Lid sinds": r.lidSinds || "",
          "Lid tot": r.lidTot || "",
          Rekeningnummer: e[r.id]
            ? String(e[r.id])
                .replace(/(.{4})/g, "$1 ")
                .trim()
            : "",
          ["Lidgeld " + JAAR]: o ? (o.lg && o.lg.ok ? "betaald" : o.huidig ? "open" : "") : "",
          ["Punten " + JAAR]: o && o.p ? o.p.totaal : "",
          Status: o && o.status ? String(o.status) : "",
          Info: r.info || "",
        };
      }),
    i = XLSX.utils.json_to_sheet(a);
  i["!cols"] = Object.keys(a[0] || {}).map((r) => ({
    wch: Math.min(40, Math.max(10, r.length + 2, ...a.map((o) => String(o[r] ?? "").length))),
  }));
  const s = XLSX.utils.book_new();
  (XLSX.utils.book_append_sheet(s, i, "Leden"),
    save(`VBHA_Leden_${new Date().toISOString().slice(0, 10)}.xlsx`, XLSX.write(s, { type: "array", bookType: "xlsx" })),
    toast(a.length + " leden geëxporteerd."));
}
document.addEventListener(
  "click",
  (e) => {
    e.target.closest('[data-act="ledenExport"]') &&
      (e.preventDefault(), e.stopPropagation(), ledenExport().catch((n) => toast(n.message, !0)));
  },
  !0,
);
{
  const e = document.createElement("style");
  ((e.textContent =
    ".modal-f .ft-exp{margin-right:auto}@media(max-width:640px){.modal-f .ft-exp{flex:0 0 auto!important;padding-left:12px;padding-right:12px}.modal-f .ft-exp span{display:none}.modal-f .ft-exp svg{margin:0}}"),
    document.head.appendChild(e));
}
((bkSheet = function () {
  return bkRows().map((e) => ({
    Naam: e.r.naam,
    Formule: e.r.groep ? "Gastengroep (kosten vriendenkring)" : e.r.personen === 2 ? "Met partner" : "Alleen",
    Categorie: e.r.groep ? "Gasten" : (e.lid && e.lid.categorie) || "",
    Personen: bkN(e.r),
    "Menu lid": bkMenu(e.r.menu1),
    "Menu partner": e.r.personen === 2 ? bkMenu(e.r.menu2) : "",
    Opmerking: e.r.opmerking || "",
    Status: e.r.status ? e.r.status.charAt(0) + e.r.status.slice(1).toLowerCase() : "",
    Korting: e.r.korting ? e.r.korting / 100 : "",
    "Prijs per persoon": e.r.prijsPP != null && e.r.prijsPP !== "" ? num(e.r.prijsPP) : num(bkCfg().prijs),
    Bedrag: e.due,
    Betaald: e.p.ok ? "Ja" : e.p.deel ? "Deels (" + e.p.bedrag + ")" : "Nee",
    Ingeschreven: e.r.ingediend || "",
    Bron: e.r.bron === "formulier" ? "Website" : "Manueel",
  }));
}),
  (bkExport = function () {
    const e = XLSX.utils.json_to_sheet(bkSheet()),
      t = XLSX.utils.decode_range(e["!ref"] || "A1"),
      n = (o) => Object.keys(bkSheet()[0] || {}).indexOf(o),
      a = n("Korting"),
      i = n("Prijs per persoon"),
      s = n("Bedrag");
    for (let o = 1; o <= t.e.r; o++)
      for (const [l, d] of [
        [a, "0%"],
        [i, "€ #,##0.00"],
        [s, "€ #,##0.00"],
      ]) {
        if (l < 0) continue;
        const c = XLSX.utils.encode_cell({ r: o, c: l });
        e[c] && typeof e[c].v == "number" && (e[c].z = d);
      }
    e["!cols"] = [
      { wch: 26 },
      { wch: 12 },
      { wch: 9 },
      { wch: 12 },
      { wch: 12 },
      { wch: 30 },
      { wch: 9 },
      { wch: 9 },
      { wch: 15 },
      { wch: 12 },
      { wch: 10 },
      { wch: 13 },
      { wch: 10 },
    ];
    const r = XLSX.utils.book_new();
    (XLSX.utils.book_append_sheet(r, e, "Banket " + JAAR),
      save("VBHA_Banket_" + JAAR + ".xlsx", XLSX.write(r, { type: "array", bookType: "xlsx" })));
  }));
function insTs(e) {
  if (e.aangemeld) {
    const a = Date.parse(e.aangemeld);
    if (!isNaN(a)) return a;
  }
  const t = /^[a-z]+-([0-9a-z]{6,9})-/.exec(String(e.id || ""));
  if (t) {
    const a = parseInt(t[1], 36);
    if (a > 15e11 && a < 4e12) return a;
  }
  const n = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(String(e.ingediend || ""));
  return n ? Date.UTC(+n[3], n[2] - 1, +n[1], 11) : 0;
}
function insCmp(e, t) {
  return insTs(t) - insTs(e) || String(e.naam || e.lid || "").localeCompare(String(t.naam || t.lid || ""), "nl");
}
((bkLijst = function () {
  return [...S.banket.values()].filter((e) => Number(e.jaar) === JAAR).sort(insCmp);
}),
  (kfLijst = function () {
    return [...S.kinderfeest.values()].filter((e) => e.jaar === JAAR).sort(insCmp);
  }));
{
  const e = bkTable;
  bkTable = function () {
    const t = String(e.apply(this, arguments)).replace(
        '<div class="tw"><table class="rcards">',
        '<div class="tw dsk-only"><table class="rcards">',
      ),
      n = norm(UI.bkQ || ""),
      a = UI.bkF || "alle";
    let i = bkRows();
    return (
      n && (i = i.filter((r) => norm([r.r.naam, r.r.opmerking, r.r.menu1, r.r.menu2].join(" ")).includes(n))),
      a === "open"
        ? (i = i.filter((r) => !r.p.ok))
        : a === "ok"
          ? (i = i.filter((r) => r.p.ok))
          : a === "veg" && (i = i.filter((r) => r.r.menu1 === "Vegetarisch" || (r.r.personen === 2 && r.r.menu2 === "Vegetarisch"))),
      `<div class="mlist bk-ml" role="list">${
        i
          .map((r) => {
            const o = r.r,
              l = o.personen === 2,
              d = r.p.ok
                ? '<span class="pill ok">Betaald</span>'
                : r.p.deel
                  ? '<span class="pill warn">Deels</span>'
                  : '<span class="pill nok">Open</span>';
            return `<button type="button" class="ml-row bk-row" role="listitem" data-act="bkToon" data-id="${esc(o.id)}"><span class="ml-m">
      <span class="ml-n"><b>${esc(o.naam)}</b>${r.lid ? "" : ' <span class="pill warn">niet in ledenlijst</span>'}</span>
      <span class="ml-s">${l ? "Met partner" : "Alleen"}${r.lid && r.lid.categorie ? " · " + esc(r.lid.categorie) : ""} · ${esc(o.menu1 || "?")}${l ? " + " + esc(o.menu2 || "?") : ""}</span>
      ${o.opmerking ? `<span class="bk-opm">${esc(o.opmerking)}</span>` : ""}</span>
      <span class="ml-r bk-r"><b>${eur(r.due)}</b>${d}</span></button>`;
          })
          .join("") || '<div class="empty">Nog geen inschrijvingen.</div>'
      }</div>` + t
    );
  };
}
{
  const e = puntInst;
  puntInst = function () {
    (e.apply(this, arguments), voetExport("puntenExport", "Exporteren"));
  };
}
function puntenExport() {
  const e = ctx(),
    t = (e.c && e.c.gewichten) || {},
    a = [...e.rows.values()]
      .filter((r) => r.huidig)
      .sort((r, o) => (o.p ? o.p.totaal : 0) - (r.p ? r.p.totaal : 0) || naamVol(r.lid).localeCompare(naamVol(o.lid), "nl"))
      .map((r) => {
        const o = r.jl || {},
          l = r.p || {};
        return {
          Naam: r.lid.naam || "",
          Voornaam: r.lid.voornaam || "",
          Categorie: r.lid.categorie || "",
          Bestuur: r.lid.bestuur ? "ja" : "",
          "Kaarten fuif": o.kaarten || 0,
          "Punten kaarten": l.kaarten || 0,
          "Kalenders (dozen)": o.kalUitgevoerd || 0,
          "Punten kalenders": l.kalenders || 0,
          Shiften: o.shifts || 0,
          "Punten shiften": l.shifts || 0,
          Vergaderingen: o.vergaderingen || 0,
          "Punten vergaderingen": l.vergaderingen || 0,
          "Extra (omschrijving)": o.extraTekst || "",
          "Extra punten": l.extra || 0,
          Totaal: l.totaal || 0,
          Status: r.status ? String(r.status) : "",
          Vrijstelling: o.vrijstelling ? "ja" : "",
          ["Lidgeld " + JAAR]: r.lg && r.lg.ok ? "betaald" : "open",
        };
      }),
    i = XLSX.utils.json_to_sheet(a);
  i["!cols"] = Object.keys(a[0] || { Naam: "" }).map((r) => ({
    wch: Math.min(36, Math.max(9, r.length + 2, ...a.map((o) => String(o[r] ?? "").length))),
  }));
  const s = XLSX.utils.book_new();
  (XLSX.utils.book_append_sheet(s, i, "Punten " + JAAR),
    save(`VBHA_Punten_${JAAR}.xlsx`, XLSX.write(s, { type: "array", bookType: "xlsx" })),
    toast(a.length + " leden geëxporteerd."));
}
document.addEventListener(
  "click",
  (e) => {
    if (e.target.closest('[data-act="puntenExport"]')) {
      (e.preventDefault(), e.stopPropagation());
      try {
        puntenExport();
      } catch (n) {
        toast(n.message, !0);
      }
    }
  },
  !0,
);
function lidNr(e) {
  const t = e && e.lidnr;
  return t == null || t === "" ? "" : String(t).padStart(4, "0");
}
const KR_VOL_IC = {
  aan: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
  uit: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>',
};
function krVol(e, t) {
  if (!e) return;
  (e.classList.toggle("kr-vol", t), document.documentElement.classList.toggle("kr-vol-aan", t));
  const n = e.querySelector(".kr-vol-b");
  n &&
    ((n.innerHTML = t ? KR_VOL_IC.uit : KR_VOL_IC.aan),
    n.setAttribute("aria-label", t ? "Volledig scherm sluiten" : "Volledig scherm"),
    (n.title = n.getAttribute("aria-label")),
    n.setAttribute("aria-pressed", String(t)));
  try {
    const i = document.documentElement;
    t && i.requestFullscreen && !document.fullscreenElement
      ? i.requestFullscreen({ navigationUI: "hide" }).catch(() => {})
      : !t && document.fullscreenElement && document.exitFullscreen().catch(() => {});
  } catch {}
  const a = typeof KR < "u" && KR.map;
  a && (setTimeout(() => a.invalidateSize({ pan: !1 }), 60), setTimeout(() => a.invalidateSize({ pan: !1 }), 350));
}
function krVolKnop(e) {
  const t = e && e.querySelector(".kr-zoom");
  if (!t || t.querySelector(".kr-vol-b")) return;
  const n = document.createElement("button");
  ((n.type = "button"),
    (n.className = "kr-vol-b"),
    (n.innerHTML = KR_VOL_IC.aan),
    n.setAttribute("aria-label", "Volledig scherm"),
    (n.title = "Volledig scherm"),
    n.setAttribute("aria-pressed", "false"),
    (n.onclick = () => krVol(e, !e.classList.contains("kr-vol"))),
    t.appendChild(n));
}
(document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    const t = document.querySelector(".kr-host.kr-vol");
    t && !document.querySelector(".modal-bg,.kr-sp:not([hidden])") && krVol(t, !1);
  }
}),
  document.addEventListener("fullscreenchange", () => {
    if (!document.fullscreenElement) {
      const e = document.querySelector(".kr-host.kr-vol");
      e && krVol(e, !1);
    }
  }));
{
  const e = krHost;
  krHost = function () {
    const t = e.apply(this, arguments);
    return (krVolKnop(t), t);
  };
}
window.addEventListener("hashchange", () => {
  const e = KR.host;
  e && e.classList.contains("kr-vol") && route() !== "ronde" && krVol(e, !1);
});
{
  const e = sponsorForm;
  sponsorForm = function (t, n) {
    if ((e(t, n), n && fcMag())) {
      const a = $("#spOk");
      a &&
        a.insertAdjacentHTML(
          "beforebegin",
          `<button type="button" class="btn" data-sbv="${esc(n)}">${ic("documenten")}Sponsorbevestiging</button>`,
        );
    }
  };
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-sbv]");
  t && (e.preventDefault(), sbvOpen(t.dataset.sbv));
});
function sbvLaatste() {
  let e = null;
  for (const t of S.sponsors.values()) for (const n of t.bevestigingen || []) (!e || String(n.op) > String(e.op)) && (e = n);
  return e || {};
}
function sbvOpen(e) {
  const t = S.sponsors.get(e);
  if (!t) return;
  const n = sbvLaatste(),
    a = (t.bevestigingen || []).slice().reverse(),
    i = (t.naturaJaren || []).includes(JAAR) || !(num(t.bedrag) > 0);
  modal(
    "Sponsorbevestiging · " + spNaam(t),
    `<form id="fSbv" class="form" onsubmit="return false">
   <p class="muted small full" style="margin:0">Een bewijsstuk voor de boekhouding van de sponsor: wat de vereniging ontving, de waarde en de tegenprestatie (reclame). De sponsor boekt dit als reclamekost. Het is geen fiscaal attest voor giften.</p>
   ${fld("sbS", "Soort", `<select id="sbS" class="sel"><option value="natura"${i ? " selected" : ""}>In natura (goederen, diensten)</option><option value="geld"${i ? "" : " selected"}>In geld</option></select>`)}
   ${fld("sbW", "Waarde / bedrag (€) *", inp("sbW", i ? "" : String(t.bedrag || "").replace(".", ","), 'inputmode="decimal" placeholder="bv. 50"'))}
   ${fld("sbO", "Omschrijving *", inp("sbO", i ? "" : "Sponsoring " + JAAR, 'maxlength="300" placeholder="bv. Biermand voor de tombola van het banket"'), "full")}
   ${fld("sbD", "Ontvangen op", `<input id="sbD" type="date" value="${todayISO()}">`)}
   ${fld("sbE", "Mailen naar", inp("sbE", t.email || "", 'type="email" placeholder="e-mailadres van de sponsor"'))}
   ${fld("sbT", "Tegenprestatie", inp("sbT", n.tegenprestatie || "", 'maxlength="400" placeholder="bv. op de sponsorlijst van het banket ' + JAAR + '"'), "full")}
   ${fld("sbN", "Ondertekend door", inp("sbN", n.ondertekenaar || "Dries Uyttersprot", 'maxlength="80"'))}
   <p class="muted small full" style="margin:-6px 0 0">Ondertekend door Dries Uyttersprot: de bevestiging krijgt automatisch zijn handtekening.</p>
   ${a.length ? `<div class="full sbv-h"><b>Eerder opgemaakt</b>${a.map((d) => `<div><span>${esc(d.nr)}</span><span>${esc(fmtDate(String(d.op || "").slice(0, 10)))}</span><span>${esc(d.omschrijving)} · ${eur(d.waarde)}</span><span class="muted">${d.aan ? (d.ok ? "gemaild naar " + esc(d.aan) : '<span class="nok">mail mislukt</span>') : "gedownload"}</span></div>`).join("")}</div>` : ""}
   <div class="err full" id="sbErr"></div></form>`,
    `<button class="btn" data-act="closeModal">Sluiten</button><span class="grow"></span><button class="btn" id="sbVb">Voorbeeld</button><button class="btn" id="sbDl">${ic("download")}Downloaden</button><button class="btn primary" id="sbMl">Mailen naar sponsor</button>`,
    { wide: !0 },
  );
  const s = () => ({
    sponsorId: e,
    soort: $("#sbS").value,
    waarde: num($("#sbW").value),
    omschrijving: $("#sbO").value.trim(),
    datum: $("#sbD").value,
    tegenprestatie: $("#sbT").value.trim(),
    ondertekenaar: $("#sbN").value.trim(),
    aan: $("#sbE").value.trim(),
  });
  $("#sbS").onchange = () => {
    const d = $("#sbS").value === "geld";
    (d && !$("#sbO").value.trim() && ($("#sbO").value = "Sponsoring " + JAAR),
      d && !$("#sbW").value.trim() && num(t.bedrag) > 0 && ($("#sbW").value = String(t.bedrag).replace(".", ",")));
  };
  const r = {},
    o = (d) => {
      const c = $("#sbErr");
      return (
        (c.textContent = ""),
        d.waarde > 0
          ? d.omschrijving
            ? !d.tegenprestatie && !r.tp
              ? ((r.tp = 1),
                (c.textContent =
                  "Er is geen tegenprestatie ingevuld. Zonder vermelding als sponsor is het fiscaal geen reclame. Klik nogmaals om toch door te gaan."),
                !1)
              : !0
            : ((c.textContent = "Vul in wat je ontvangen hebt."), !1)
          : ((c.textContent = "Vul de waarde of het bedrag in."), !1)
      );
    },
    l = async (d, c) => {
      const u = s();
      if (!o(u)) return;
      if (d === "mail" && !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(u.aan)) {
        $("#sbErr").textContent = "Vul een geldig e-mailadres in.";
        return;
      }
      $$("#sbVb,#sbDl,#sbMl").forEach((m) => (m.disabled = !0));
      const p = c.innerHTML;
      c.textContent = "Bezig…";
      try {
        const m = await api("/api/mail?f=sponsorbev", { method: "POST", body: JSON.stringify({ ...u, actie: d }) });
        if ((d !== "mail" && sbvPdf(m.pdf, m.naam), d !== "voorbeeld")) {
          const f = S.sponsors.get(e);
          (f && m.log && (S.sponsors.set(e, { ...f, bevestigingen: [...(f.bevestigingen || []), m.log] }), (dirty = !0)),
            closeModal(),
            toast(d === "mail" ? `Sponsorbevestiging ${m.nr} gemaild naar ${u.aan}.` : `Sponsorbevestiging ${m.nr} gemaakt.`));
        }
      } catch (m) {
        $("#sbErr").textContent = m.message;
      } finally {
        $("#sbVb") && ($$("#sbVb,#sbDl,#sbMl").forEach((m) => (m.disabled = !1)), (c.innerHTML = p));
      }
    };
  (($("#sbVb").onclick = (d) => l("voorbeeld", d.currentTarget)),
    ($("#sbDl").onclick = (d) => l("pdf", d.currentTarget)),
    ($("#sbMl").onclick = (d) => {
      const c = s();
      o(c) &&
        confirmBox(`Sponsorbevestiging van <b>${eur(c.waarde)}</b> mailen naar <b>${esc(c.aan || "?")}</b>?`, "Mailen", () =>
          sbvOpenMail(e, c),
        );
    }));
}
function sbvPdf(e, t) {
  const n = atob(e),
    a = new Uint8Array(n.length);
  for (let r = 0; r < n.length; r++) a[r] = n.charCodeAt(r);
  const i = URL.createObjectURL(new Blob([a], { type: "application/pdf" })),
    s = document.createElement("a");
  ((s.href = i),
    (s.download = t),
    /iPhone|iPad|Android/i.test(navigator.userAgent) || (s.target = "_blank"),
    document.body.appendChild(s),
    s.click(),
    s.remove(),
    setTimeout(() => URL.revokeObjectURL(i), 6e4));
}
async function sbvOpenMail(e, t) {
  toast("Bezig met versturen…");
  try {
    const n = await api("/api/mail?f=sponsorbev", { method: "POST", body: JSON.stringify({ ...t, actie: "mail" }) }),
      a = S.sponsors.get(e);
    (a && n.log && (S.sponsors.set(e, { ...a, bevestigingen: [...(a.bevestigingen || []), n.log] }), (dirty = !0)),
      toast(`Sponsorbevestiging ${n.nr} gemaild naar ${t.aan}.`));
  } catch (n) {
    toast(n.message, !0);
  }
}
const BH_DEF = {
  uur: 10,
  banket: { aan: !0, basis: "termijn", dagenNaVerval: 3, interval: 7, max: 2 },
  lidgeld: { aan: !0, jaar: null, vervaldatum: "", dagenNaVerval: 7, interval: 14, max: 2 },
};
function bhCfg() {
  const e = S.config.get("betaalherinnering") || {},
    t = todayISO(),
    n = +t.slice(0, 4),
    a = +t.slice(5, 7),
    i = { ...BH_DEF.lidgeld, ...(e.lidgeld || {}) };
  return (
    i.jaar || (i.jaar = a >= 10 ? n + 1 : n),
    i.vervaldatum || (i.vervaldatum = i.jaar + "-01-31"),
    { ...BH_DEF, ...e, banket: { ...BH_DEF.banket, ...(e.banket || {}) }, lidgeld: i }
  );
}
const bhSel = (e, t, n, a, i) =>
    `<select id="${e}" class="sel"${i}>${n.map((s) => `<option value="${s}"${s === Number(t) ? " selected" : ""}>${a(s)}</option>`).join("")}</select>`,
  bhDg = (e) => e + " " + (e === 1 ? "dag" : "dagen");
function bhSec(e) {
  const t = bhCfg(),
    n = canWrite ? "" : " disabled",
    a = t.banket,
    i = t.lidgeld,
    s = e === "banket" ? a : i,
    r = e === "banket" ? "B" : "L",
    o =
      e === "banket"
        ? "Wie nog niet betaald heeft, krijgt automatisch een herinnering met de betaalgegevens: na de inschrijvingstermijn of een aantal dagen na de eigen inschrijving."
        : "Leden die het lidgeld van het gekozen werkjaar na de vervaldatum nog niet betaalden, krijgen automatisch een herinnering met een betaalknop. Nieuwe leden: 14 dagen na hun inschrijving.";
  return `<div class="pi-sec bh-sec" data-bhs="${e}"><h4>Betalingsherinnering</h4><div class="form">
    <label class="sp-nat full" for="bh${r}a"><input type="checkbox" id="bh${r}a"${s.aan ? " checked" : ""}${n}><span><b>Automatisch een herinnering mailen</b></span></label>
    ${
      e === "lidgeld"
        ? fld(
            "bhLj",
            "Werkjaar",
            bhSel(
              "bhLj",
              i.jaar,
              [JAAR - 1, JAAR, JAAR + 1, JAAR + 2].filter((l, d, c) => c.indexOf(l) === d),
              (l) => "Lidgeld " + l,
              n,
            ),
          ) + fld("bhLv", "Te betalen vóór", `<input id="bhLv" type="date" value="${esc(i.vervaldatum)}"${n}>`)
        : ""
    }
    ${e === "banket" ? fld("bhBb", "Rekenen vanaf", `<select id="bhBb" class="sel"${n}><option value="termijn"${a.basis !== "inschrijving" ? " selected" : ""}>de inschrijvingstermijn</option><option value="inschrijving"${a.basis === "inschrijving" ? " selected" : ""}>de dag van inschrijving</option></select>`) : ""}
    ${fld(
      "bh" + r + "d",
      "Eerste herinnering",
      bhSel(
        "bh" + r + "d",
        s.dagenNaVerval,
        e === "banket" ? [1, 2, 3, 5, 7, 10, 14, 21] : [1, 3, 5, 7, 10, 14, 21, 30],
        (l) => bhDg(l) + (e === "banket" && a.basis === "inschrijving" ? " na inschrijving" : " na de termijn"),
        n,
      ),
    )}
    ${fld(
      "bh" + r + "i",
      "Daarna",
      bhSel("bh" + r + "i", s.interval, e === "banket" ? [3, 4, 5, 7, 10, 14] : [7, 10, 14, 21, 30], (l) => "om de " + bhDg(l), n),
    )}
    ${fld(
      "bh" + r + "m",
      "Maximum aantal",
      bhSel("bh" + r + "m", s.max, [1, 2, 3], (l) => l + " herinnering" + (l === 1 ? "" : "en"), n),
    )}
    ${fld(
      "bh" + r + "u",
      "Versturen om",
      bhSel("bh" + r + "u", t.uur, [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20], (l) => l + "u00", n),
    )}

  </div></div>`;
}
async function bhBewaarSec(e) {
  const t = (s) => Number($(s).value),
    n = e === "banket" ? "B" : "L";
  if (!$("#bh" + n + "a")) return;
  if (e === "lidgeld" && !$("#bhLv").value) throw new Error("Vul de betalingstermijn voor het lidgeld in.");
  const a = stripId(S.config.get("betaalherinnering") || {}),
    i = { aan: $("#bh" + n + "a").checked, dagenNaVerval: t("#bh" + n + "d"), interval: t("#bh" + n + "i"), max: t("#bh" + n + "m") };
  (e === "lidgeld" && ((i.jaar = t("#bhLj")), (i.vervaldatum = $("#bhLv").value)),
    e === "banket" && $("#bhBb") && (i.basis = $("#bhBb").value),
    await write("config", "betaalherinnering", { ...a, uur: t("#bh" + n + "u"), [e]: { ...(a[e] || {}), ...i } }));
}
function bhHaak(e, t, n) {
  const a = $("#" + e);
  if (!a) return;
  n.insertAdjacentHTML("beforeend", bhSec(t));
  const i = a.onclick;
  a.onclick = async function (s) {
    try {
      await bhBewaarSec(t);
    } catch (r) {
      toast(r.message, !0);
      return;
    }
    return i && i.call(this, s);
  };
}
{
  const e = bkInst;
  bkInst = function () {
    e.apply(this, arguments);
    const t = $("#fBkI2");
    t && bhHaak("bkIOk", "banket", t.parentElement);
  };
}
{
  const e = ledenInst;
  ledenInst = function () {
    e.apply(this, arguments);
    const t = $("#liCat"),
      n = t && t.closest(".pi-sec") && t.closest(".pi-sec").parentElement;
    n && bhHaak("liOk", "lidgeld", n);
  };
}
async function bhVoorbeeld(e) {
  const t = e.dataset.bhvb,
    n = e.parentElement.querySelector(".bh-res");
  ((e.disabled = !0), (n.innerHTML = '<p class="muted small">Bezig…</p>'));
  try {
    const a = await api("/api/mail?f=betaalherinnering"),
      i = a[t];
    n.innerHTML = i.nu.length
      ? `<div class="bh-l">${i.nu
          .slice(0, 40)
          .map(
            (s) =>
              `<div><b>${esc(s.naam)}</b><span class="muted">${esc(s.aan)}</span><span>${eur(s.bedrag)}${s.n ? ` · ${s.n + 1}e herinnering` : ""}</span></div>`,
          )
          .join(
            "",
          )}${i.nu.length > 40 ? `<div class="muted">+ ${i.nu.length - 40} anderen</div>` : ""}</div><p class="muted small" style="margin:4px 0 0">Bij de volgende ronde (met de instellingen zoals ze nu bewaard zijn).</p>`
      : `<p class="muted small" style="margin:4px 0 0">Bij de volgende ronde krijgt niemand een herinnering${i.open ? `: ${i.open} nog niet betaald${i.zonderMail ? " (waarvan " + i.zonderMail + " zonder e-mailadres)" : ""}, maar de termijn${" (" + esc(fmtDate(i.verval)) + ")"} plus de wachttijd is nog niet voorbij` : ""}.</p>`;
  } catch (a) {
    n.innerHTML = `<p class="err">${esc(a.message)}</p>`;
  } finally {
    e.disabled = !1;
  }
}
(document.addEventListener("change", (e) => {
  if (e.target.id !== "bhBb") return;
  const t = $("#bhBd");
  if (!t) return;
  const n = e.target.value === "inschrijving" ? " na inschrijving" : " na de termijn";
  [...t.options].forEach((a) => {
    a.textContent = bhDg(+a.value) + n;
  });
}),
  document.addEventListener("change", (e) => {
    if (e.target.id === "bhLj") {
      const t = e.target.value,
        n = $("#bhLv");
      n && (!n.value || n.value.slice(0, 4) !== t) && (n.value = t + "-01-31");
    }
  }),
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-bhvb]");
    t && (e.preventDefault(), bhVoorbeeld(t));
  }));
function bhMelding() {
  if (!(ROL === "admin" || ROL === "boekhouder")) return "";
  const e = S.config.get("betaalherinnering") || {},
    t = new Date(Date.now() - 21 * 864e5).toISOString(),
    n = e.gezienTot || "",
    a = (e.log || []).filter((r) => r.op > n && r.op >= t);
  if (!a.length) return "";
  const i = a.filter((r) => r.soort === "banket").length,
    s = a.length - i;
  return `<div class="nmeld dm-v" role="status"><span class="nm-ic">${ic("mails")}</span><div class="nm-body"><b>${a.length === 1 ? "Er werd 1 betalingsherinnering" : "Er werden " + a.length + " betalingsherinneringen"} verstuurd</b>
   <div class="nm-l">${a
     .slice(0, 6)
     .map(
       (r) =>
         `<a class="nm-i" href="#${r.soort === "banket" ? "banket" : "leden"}"><b>${esc(r.naam)}</b><span>${r.soort === "banket" ? "Banket" : "Lidgeld"} ${esc(String(r.jaar || ""))} · ${eur(r.bedrag)}${r.n > 1 ? " · " + r.n + "e herinnering" : ""} · ${esc(fmtDate(String(r.op).slice(0, 10)))}</span></a>`,
     )
     .join(
       "",
     )}${a.length > 6 ? `<a class="nm-i" href="#dashboard"><b>+ ${a.length - 6} anderen</b><span>${[i ? i + " banket" : "", s ? s + " lidgeld" : ""].filter(Boolean).join(" · ")}</span></a>` : ""}</div></div>
   <button type="button" class="nm-x" data-bh="gezien" aria-label="Melding sluiten" title="Gezien">${ic("x")}</button></div>`;
}
(viewHook("dashboard", { voor: () => bhMelding() }),
  document.addEventListener("click", async (e) => {
    const t = e.target.closest('[data-bh="gezien"]');
    if (t) {
      t.disabled = !0;
      try {
        const n = stripId(S.config.get("betaalherinnering") || {});
        (await write("config", "betaalherinnering", { ...n, gezienTot: new Date().toISOString() }), renderBody());
      } catch (n) {
        (toast(n.message, !0), (t.disabled = !1));
      }
    }
  }));
function bhInsSec() {
  const e = S.config.get("betaalherinnering") || {},
    t = { aan: !1, dagenVoor: 7, ...(e.inschrijven || {}) },
    n = canWrite ? "" : " disabled";
  return `<div class="pi-sec bh-sec"><h4>Herinnering om in te schrijven</h4><div class="form">
    <label class="sp-nat full" for="bhIa"><input type="checkbox" id="bhIa"${t.aan ? " checked" : ""}${n}><span><b>Automatisch een herinnering mailen</b></span></label>
    ${fld(
      "bhId",
      "Versturen",
      bhSel("bhId", t.dagenVoor, [1, 2, 3, 4, 5, 7, 10, 14, 21], (a) => bhDg(a) + " vóór de deadline", n),
    )}
    <div class="full"><button type="button" class="btn ghost sm" data-bhins="1">Wie krijgt deze herinnering?</button><div class="bh-res"></div></div>
  </div></div>`;
}
{
  const e = bkInst;
  bkInst = function () {
    e.apply(this, arguments);
    const t = $("#bkIOk"),
      n = document.querySelector('#modal .bh-sec[data-bhs="banket"]');
    if (!t || !n) return;
    n.insertAdjacentHTML("beforebegin", bhInsSec());
    const a = t.onclick;
    t.onclick = async function (i) {
      try {
        if ($("#bhIa")) {
          const s = stripId(S.config.get("betaalherinnering") || {}),
            r = { ...s, inschrijven: { ...(s.inschrijven || {}), aan: $("#bhIa").checked, dagenVoor: Number($("#bhId").value) } };
          (S.config.set("betaalherinnering", { ...r, id: "betaalherinnering" }), await write("config", "betaalherinnering", r));
        }
      } catch (s) {
        toast(s.message, !0);
        return;
      }
      return a && a.call(this, i);
    };
  };
}
document.addEventListener("click", async (e) => {
  const t = e.target.closest("[data-bhins]");
  if (!t) return;
  const n = t.parentElement.querySelector(".bh-res");
  ((t.disabled = !0), (n.innerHTML = '<p class="muted small">Bezig…</p>'));
  try {
    const a = await api("/api/mail?f=betaalherinnering"),
      i = a.inschrijven || {},
      s = Number($("#bhId") && $("#bhId").value) || 7,
      r = i.deadline
        ? (() => {
            const o = new Date(i.deadline + "T12:00:00Z");
            return (o.setUTCDate(o.getUTCDate() - s), o.toISOString().slice(0, 10));
          })()
        : "";
    n.innerHTML =
      (i.open === !1 ? '<p class="muted small" style="margin:6px 0">De inschrijvingen staan gesloten: er wordt niets verstuurd.</p>' : "") +
      ((i.wie || []).length
        ? `<div class="bh-l">${i.wie
            .slice(0, 40)
            .map((o) => `<div><b>${esc(o.naam)}</b></div>`)
            .join("")}${i.wie.length > 40 ? `<div class="muted">+ ${i.wie.length - 40} anderen</div>` : ""}</div>`
        : "");
  } catch (a) {
    n.innerHTML = `<p class="err">${esc(a.message)}</p>`;
  } finally {
    t.disabled = !1;
  }
});
const mlEchteNaam = (e, t) => {
    const n = String(e || "")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, ""),
      a = String(t)
        .split("@")[0]
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");
    return !!n && n !== a;
  },
  mlLijsten = () => (S.config.get("maillijsten") || {}).lijsten || [];
{
  const e = groepen;
  groepen = function () {
    const t = e.apply(this, arguments),
      n = mlGeblok(),
      a = [];
    for (const s of mlLijsten()) {
      const r = new Set(),
        o = [],
        l = [];
      for (const d of s.leden || []) {
        const c = String(d.email || "")
          .trim()
          .toLowerCase();
        if (!c || r.has(c)) continue;
        r.add(c);
        const u = { email: c, voornaam: "", naam: d.naam || "", bedrag: "", mededeling: "", label: mlEchteNaam(d.naam, c) ? d.naam : c };
        if (n[c]) {
          o.push({ ...u, reden: n[c].reden });
          continue;
        }
        l.push(u);
      }
      a.push({ sect: "Mailinglijsten", id: "lijst:" + s.id, label: s.naam, geblokt: o, list: l });
    }
    const i = t.findIndex((s) => s.sect === "Andere");
    return (t.splice(i < 0 ? t.length : i, 0, ...a), t);
  };
}
const mlParse = (e) => {
    const t = [];
    for (const n of String(e || "").split(/\n|;|,(?=(?:[^"]*"[^"]*")*[^"]*$)/)) {
      const a = n.trim();
      if (!a) continue;
      const i = a.match(/^"?([^"<]*?)"?\s*<([^>]+)>$/) || a.match(/^()([^\s]+@[^\s]+)$/);
      if (!i) continue;
      const s = i[2].trim().toLowerCase();
      /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(s) && t.push({ naam: i[1].trim(), email: s });
    }
    if (!t.length || String(e).includes('>"') || />\s+"/.test(e)) {
      const n = [...String(e).matchAll(/"([^"]*)"\s*<([^>]+)>/g)];
      if (n.length > t.length) return n.map((a) => ({ naam: a[1].trim(), email: a[2].trim().toLowerCase() }));
    }
    return t;
  },
  mlTekst = (e) =>
    (e.leden || []).map((t) => (t.naam ? `"${t.naam}" <${t.email}>` : t.email)).join(`
`);
function mlLijstBeheer() {
  const e = mlLijsten();
  (modal(
    "Mailinglijsten",
    `
   <div id="mlL">${e
     .map(
       (
         t,
         n,
       ) => `<div class="pi-sec ml-ls" data-i="${n}"><div class="form"><div class="fld"><label>Naam van de lijst</label><input class="mlN" value="${esc(t.naam)}" maxlength="60"></div><div class="fld" style="align-self:end"><button type="button" class="btn ghost danger sm" data-mll="weg">Lijst verwijderen</button></div>
     <div class="fld full"><label>Adressen <span class="muted small mlC">(${(t.leden || []).length})</span></label><textarea class="mlT" rows="7" style="font-size:13px">${esc(mlTekst(t))}</textarea></div></div></div>`,
     )
     .join("")}</div>
   <button type="button" class="btn sm" data-mll="nieuw">${ic("plus")}Nieuwe lijst</button>`,
    '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="mlOk">Bewaren</button>',
    { wide: !0 },
  ),
    ($("#mlOk").onclick = async () => {
      const t = mlLijsten(),
        n = [];
      for (const a of $$("#mlL .ml-ls")) {
        const i = a.querySelector(".mlN").value.trim(),
          s = mlParse(a.querySelector(".mlT").value);
        if (!i && !s.length) continue;
        if (!i) {
          toast("Geef elke lijst een naam.", !0);
          return;
        }
        const r = a.dataset.i,
          o =
            r !== "" && t[r]
              ? t[r].id
              : (norm(i)
                  .replace(/[^a-z0-9]+/g, "-")
                  .replace(/^-|-$/g, "") || "lijst") +
                "-" +
                Date.now().toString(36);
        n.push({ id: o, naam: i, leden: s });
      }
      (await write("config", "maillijsten", { ...stripId(S.config.get("maillijsten") || {}), lijsten: n }),
        closeModal(),
        toast("Mailinglijsten bewaard."),
        renderBody());
    }));
}
(document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-mll]");
  t &&
    (e.preventDefault(),
    t.dataset.mll === "nieuw"
      ? ($("#mlL").insertAdjacentHTML(
          "beforeend",
          `<div class="pi-sec ml-ls" data-i=""><div class="form"><div class="fld"><label>Naam van de lijst</label><input class="mlN" maxlength="60" placeholder="bv. Persberichten"></div><div class="fld"></div><div class="fld full"><label>Adressen</label><textarea class="mlT" rows="7" style="font-size:13px" placeholder='"Naam" <adres@voorbeeld.be>'></textarea></div></div></div>`,
        ),
        $("#mlL .ml-ls:last-child .mlN").focus())
      : t.dataset.mll === "weg" && t.closest(".ml-ls").remove());
}),
  document.addEventListener("input", (e) => {
    if (e.target.matches(".mlT")) {
      const t = e.target.closest(".ml-ls").querySelector(".mlC");
      t && (t.textContent = "(" + mlParse(e.target.value).length + ")");
    }
  }));
{
  const e = VIEWS.mails,
    t = function () {
      const n = e.apply(this, arguments);
      return (
        canWrite &&
          (n.actions =
            String(n.actions || "") + `<button class="btn" data-act="mlLijstBeheer" type="button">${ic("leden")}Mailinglijsten</button>`),
        n
      );
    };
  (Object.assign(t, e), (VIEWS.mails = t));
}
document.addEventListener(
  "click",
  (e) => {
    e.target.closest('[data-act="mlLijstBeheer"]') && (e.preventDefault(), e.stopPropagation(), mlLijstBeheer());
  },
  !0,
);
let ML_LIJST_OPEN = !1;
async function mlLijstZet(e, t) {
  const n = S.config.get("maillijsten") || {},
    a = (n.lijsten || []).map((i) => (i.id === e ? { ...i, leden: t([...(i.leden || [])]) } : i));
  (await write("config", "maillijsten", { ...stripId(n), lijsten: a }), renderBody());
}
function mlLijstBewerk() {
  const e = mlGroep();
  if (!e || !String(e.id).startsWith("lijst:") || !canWrite) return;
  const t = e.id.slice(6),
    n = [...document.querySelectorAll("details.ml-lijst")].find((i) => /Ontvangers bekijken/.test(i.querySelector("summary").textContent));
  if (
    (n &&
      (ML_LIJST_OPEN && (n.open = !0),
      n.querySelectorAll(".ml-rl label").forEach((i) => {
        const s = i.querySelector("[data-mluit]").dataset.mluit;
        i.querySelector("[data-mlweg]") ||
          i.insertAdjacentHTML(
            "beforeend",
            `<button type="button" class="ml-weg" data-mlweg="${esc(s)}" title="Uit de lijst verwijderen" aria-label="${esc(s)} uit de lijst verwijderen">✕</button>`,
          );
      })),
    document.getElementById("mlAdd"))
  )
    return;
  const a = `<div class="ml-add" id="mlAdd"><input type="email" id="mlAddE" placeholder="nieuw@adres.be" autocomplete="off"><input id="mlAddN" placeholder="Naam (optioneel)" maxlength="80"><button type="button" class="btn sm" data-mladd>${ic("plus")}Toevoegen aan lijst</button></div>`;
  if (n) n.insertAdjacentHTML("beforebegin", a);
  else {
    const i = document.querySelector('[data-change="mlGroep"]');
    i && (i.closest(".fld") || i).insertAdjacentHTML("afterend", a);
  }
}
(document.addEventListener("click", async (e) => {
  const t = e.target.closest("[data-mlweg]");
  if (t) {
    (e.preventDefault(), e.stopPropagation());
    const n = mlGroep(),
      a = t.dataset.mlweg;
    confirmBox(`<b>${esc(a)}</b> uit de lijst "${esc(n.label)}" verwijderen?`, "Verwijderen", async () => {
      (closeModal(),
        await mlLijstZet(n.id.slice(6), (i) => i.filter((s) => String(s.email).toLowerCase() !== a)),
        toast("Adres verwijderd."));
    });
    return;
  }
  if (e.target.closest("[data-mladd]")) {
    const n = mlGroep(),
      a = $("#mlAddE").value.trim().toLowerCase(),
      i = $("#mlAddN").value.trim();
    if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(a)) {
      (toast("Dit e-mailadres klopt niet.", !0), $("#mlAddE").focus());
      return;
    }
    if (((mlLijsten().find((r) => r.id === n.id.slice(6)) || {}).leden || []).some((r) => String(r.email).toLowerCase() === a)) {
      toast("Dit adres staat al in de lijst.", !0);
      return;
    }
    (await mlLijstZet(n.id.slice(6), (r) => [...r, { naam: i, email: a }]),
      toast("Adres toegevoegd."),
      setTimeout(() => {
        const r = $("#mlAddE");
        r && r.focus();
      }, 50));
  }
}),
  document.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.closest && e.target.closest("#mlAdd")) {
      e.preventDefault();
      const t = document.querySelector("[data-mladd]");
      t && t.click();
    }
  }));
{
  const e = VIEWS.mails.after;
  VIEWS.mails.after = function () {
    const t = e && e.apply(this, arguments);
    try {
      mlLijstBewerk();
    } catch (n) {
      console.error(n);
    }
    return t;
  };
}
{
  const e = document.createElement("style");
  ((e.textContent = `.ml-add{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}.ml-add input{flex:1 1 180px;min-width:0;padding:8px 10px;border:1px solid var(--line-strong,#ccc);border-radius:8px;font:inherit}
.ml-rl label{position:relative}.ml-weg{margin-left:auto;flex:none;border:0;background:none;color:var(--muted);cursor:pointer;font-size:14px;padding:2px 6px;border-radius:6px}.ml-weg:hover{background:var(--soft,#eee);color:var(--bad,#b91c1c)}`),
    document.head.appendChild(e));
}
(document.addEventListener(
  "toggle",
  (e) => {
    const t = e.target;
    t.matches &&
      t.matches("details.ml-lijst") &&
      /Ontvangers bekijken/.test(t.querySelector("summary").textContent) &&
      (ML_LIJST_OPEN = t.open);
  },
  !0,
),
  COLS.includes("kalenderaanvragen") || (COLS.push("kalenderaanvragen"), (S.kalenderaanvragen = new Map())));
const KA = { laag: null, toon: !0 },
  kaLijst = () =>
    [...(S.kalenderaanvragen || new Map()).values()]
      .filter((e) => Number(e.jaar) === JAAR)
      .sort(
        (e, t) => (e.status === "gedaan") - (t.status === "gedaan") || String(t.aangemeld || "").localeCompare(String(e.aangemeld || "")),
      ),
  kaDT = (e) => {
    const t = new Date(e);
    return isNaN(t)
      ? ""
      : t.toLocaleDateString("nl-BE", { day: "numeric", month: "short" }) +
          " " +
          t.toLocaleTimeString("nl-BE", { hour: "2-digit", minute: "2-digit" });
  };
function kaPopup(e) {
  return `<div class="ka-pop"><b>${esc(e.adres)}</b>
  <div class="ka-meta">${e.tochNiet ? '<b style="color:var(--accent)">Toch niet ontvangen</b> (straat stond als bedeeld) · ' : ""}Gevraagd op ${esc(kaDT(e.aangemeld))}${e.status === "gedaan" ? " · ✓ kalender gebust" : ""}</div>
  ${canWrite ? `<button type="button" class="btn sm${e.status === "gedaan" ? "" : " primary"}" data-ka="status" data-id="${esc(e.id)}">${e.status === "gedaan" ? "Terug op open" : "✓ Kalender gebust"}</button>` : ""}</div>`;
}
function kaTeken() {
  if (!(!KR.map || !window.L) && (KA.laag || (KA.laag = L.layerGroup().addTo(KR.map)), KA.laag.clearLayers(), !!KA.toon))
    for (const e of kaLijst()) {
      if (e.lat == null || e.lng == null || e.status === "gedaan") continue;
      const t = e.status === "gedaan",
        n = L.marker([e.lat, e.lng], {
          icon: L.divIcon({ className: "ka-dot" + (t ? " ok" : ""), iconSize: [10, 10], iconAnchor: [5, 5] }),
          title: e.adres,
          keyboard: !0,
          zIndexOffset: t ? 0 : 1e3,
          riseOnHover: !0,
        });
      (n.bindPopup(() => kaPopup(S.kalenderaanvragen.get(e.id) || e), { className: "ka-popup", maxWidth: 280, offset: [0, -4] }),
        n.on("click", (a) => L.DomEvent.stopPropagation(a)),
        n.on("popupopen", (a) => {
          const i = a.popup.getElement(),
            s = i && i.querySelector('[data-ka="status"]');
          s &&
            (s.onclick = (r) => {
              (r.preventDefault(), r.stopPropagation(), KR.map.closePopup(), kaStatus(s.dataset.id));
            });
        }),
        (n._kaId = e.id),
        KA.laag.addLayer(n));
    }
}
function kaToon(e) {
  const t = S.kalenderaanvragen.get(e);
  !t ||
    t.lat == null ||
    !KR.map ||
    ($("#krSlot") && $("#krSlot").scrollIntoView({ block: "center", behavior: "smooth" }),
    KR.map.setView([t.lat, t.lng], Math.max(KR.map.getZoom(), 17)),
    setTimeout(() => {
      KA.laag &&
        KA.laag.eachLayer((n) => {
          n._kaId === e && n.openPopup();
        });
    }, 350));
}
async function kaStatus(e) {
  const t = S.kalenderaanvragen.get(e);
  if (!t || !canWrite) return;
  const { id: n, ...a } = t,
    i = {
      ...a,
      status: t.status === "gedaan" ? "open" : "gedaan",
      nieuw: !1,
      ...(t.status === "gedaan" ? { gedaanOp: null, gedaanDoor: null } : { gedaanOp: new Date().toISOString(), gedaanDoor: ME_NAME || "" }),
    };
  (S.kalenderaanvragen.set(e, { ...i, id: e }), (dirty = !0), kaTeken());
  try {
    await write("kalenderaanvragen", e, i);
  } catch {}
  renderBody();
}
function kaPanel() {
  const e = kaLijst(),
    t = e.filter((s) => s.status !== "gedaan").length,
    n = "https://vbha.be/kalender",
    a = (s) => {
      const r = s.status === "gedaan";
      return `<tr class="${r ? "ka-g" : ""}"><td><button type="button" class="kr-link" data-ka="toon" data-id="${esc(s.id)}"${s.lat == null ? " disabled" : ""} title="${s.lat == null ? "Adres niet gevonden op de kaart" : "Toon op de kaart"}"><span class="ka-mini${r ? " ok" : ""}"></span>${esc(s.adres)}</button>${s.lat == null ? ' <span class="pill warn">niet op kaart</span>' : ""}${s.tochNiet ? ' <span class="pill nok" title="De straat stond als bedeeld, maar de bewoner kreeg geen kalender">toch niet ontvangen</span>' : ""}${s.nieuw ? ' <span class="nw-tag">Nieuw</span>' : ""}</td>
    <td class="nowrap small muted">${esc(kaDT(s.aangemeld))}${s.bron === "manueel" ? " · manueel" : ""}</td>
    <td class="nowrap">${canWrite ? `<button type="button" class="btn sm${r ? "" : " primary"}" data-ka="status" data-id="${esc(s.id)}">${r ? "✓ Gebust" : "Gebust?"}</button>` : r ? '<span class="pill ok">Gebust</span>' : '<span class="pill nok">Open</span>'}</td><td class="num">${canWrite ? `<button type="button" class="btn sm ghost danger" data-ka="wis" data-id="${esc(s.id)}" aria-label="Verwijderen" title="Verwijderen">${ic("x")}</button>` : ""}</td></tr>`;
    },
    i = (s) => {
      const r = s.status === "gedaan";
      return `<div class="ml-row ka-mr${r ? " ka-g" : ""}" role="listitem"><button type="button" class="kr-mn" data-ka="toon" data-id="${esc(s.id)}"><span class="ml-m"><span class="ml-n"><span class="ka-mini${r ? " ok" : ""}"></span><b>${esc(s.adres)}</b></span><span class="ml-s">${esc(kaDT(s.aangemeld))}${s.lat == null ? " · niet op kaart" : ""}</span></span></button>
    ${canWrite ? `<button type="button" class="btn sm${r ? "" : " primary"}" data-ka="status" data-id="${esc(s.id)}">${r ? "✓" : "Gebust?"}</button><button type="button" class="btn sm ghost danger" data-ka="wis" data-id="${esc(s.id)}" aria-label="Verwijderen" title="Verwijderen">${ic("x")}</button>` : ""}</div>`;
    };
  return `<div class="panel ka-panel"><div class="panel-h"><h2>Kalender aan huis gevraagd</h2>${e.length ? `<span class="cnt">${e.length}</span>` : ""}${t ? `<span class="pill nok">${t} open</span>` : ""}<span class="grow"></span>
    <label class="ka-sw small"><input type="checkbox" data-ka="laag"${KA.toon ? " checked" : ""}> Stippen op de kaart</label>${canWrite ? `<button type="button" class="btn sm" data-ka="nieuw">${ic("plus")}Adres toevoegen</button>` : ""}</div>
    ${e.length ? `<div class="mlist" role="list">${e.map(i).join("")}</div><div class="tw dsk-only" style="max-height:440px"><table class="rcards kr-fix"><colgroup><col style="width:58%"><col style="width:24%"><col style="width:14%"><col style="width:52px"></colgroup><thead><tr><th>Adres</th><th>Gevraagd</th><th></th><th></th></tr></thead><tbody>${e.map(a).join("")}</tbody></table></div>` : '<div class="empty">Nog niemand vroeg dit jaar een kalender aan huis.</div>'}</div>`;
}
function kaNieuw() {
  (modal(
    "Adres toevoegen",
    `<form id="fKa" class="form" onsubmit="return false">${fld("kaA", "Adres *", '<input id="kaA" data-adres placeholder="Begin te typen: straat en nummer" maxlength="160">', "full")}<div class="err full" id="kaErr"></div></form>`,
    '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="kaOk">Toevoegen</button>',
  ),
    ($("#kaOk").onclick = async () => {
      const e = $("#kaA").value.trim();
      if (!/\d/.test(e)) {
        $("#kaErr").textContent = "Vul het volledige adres in, met huisnummer.";
        return;
      }
      const t = $("#kaOk");
      t.disabled = !0;
      let n = null;
      try {
        const i = await fetch("/api/adres?q=" + encodeURIComponent(e));
        n = ((i.ok ? await i.json() : []) || []).find((r) => r.n && r.la != null) || null;
      } catch {}
      const a = {
        jaar: JAAR,
        adres: n ? `${n.s} ${n.n}, ${n.p} ${n.g}` : e,
        lat: n ? n.la : null,
        lng: n ? n.lo : null,
        gevonden: !!n,
        bron: "manueel",
        aangemeld: new Date().toISOString(),
        status: "open",
        door: ME_NAME || "",
      };
      (closeModal(),
        await write("kalenderaanvragen", newId("kalenderaanvragen"), a),
        toast(n ? "Adres toegevoegd op de kaart." : "Adres toegevoegd, maar niet gevonden op de kaart."));
    }));
}
(document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-ka]");
  if (!t) return;
  const n = t.dataset.ka,
    a = t.dataset.id;
  if (n === "toon") (e.preventDefault(), kaToon(a));
  else if (n === "status") (e.preventDefault(), kaStatus(a));
  else if (n === "nieuw") (e.preventDefault(), kaNieuw());
  else if (n === "wis") {
    e.preventDefault();
    const i = S.kalenderaanvragen.get(a);
    confirmBox(`Aanvraag voor <b>${esc(i ? i.adres : "")}</b> verwijderen?`, "Verwijderen", async () => {
      (await write("kalenderaanvragen", a, null, { del: !0 }), toast("Aanvraag verwijderd."));
    });
  }
}),
  document.addEventListener("change", (e) => {
    e.target.matches('[data-ka="laag"]') && ((KA.toon = e.target.checked), kaTeken());
  }));
{
  const e = VIEWS.ronde,
    t = function () {
      const n = e.apply(this, arguments),
        a = n.body;
      return (
        (n.body = function () {
          return String(a.apply(this, arguments)) + kaPanel();
        }),
        n
      );
    };
  (Object.assign(t, e),
    (t.after = function () {
      if ((e.after && e.after.apply(this, arguments), kaTeken(), canWrite))
        for (const n of kaLijst()) n.nieuw && writeVers("kalenderaanvragen", n.id, { nieuw: !1 }).catch(() => {});
    }),
    (VIEWS.ronde = t));
}
function kaMelding() {
  const e = kaLijst().filter((t) => t.nieuw);
  return e.length
    ? `<div class="nmeld" role="status"><span class="nm-ic">${ic("kalenders")}</span><div class="nm-body"><b>${e.length === 1 ? "Iemand vroeg" : e.length + " mensen vroegen"} een kalender aan huis</b>
   <div class="nm-l">${e
     .slice(0, 6)
     .map((t) => `<a class="nm-i" href="#ronde"><b>${esc(t.adres)}</b><span>${esc(kaDT(t.aangemeld))}</span></a>`)
     .join(
       "",
     )}${e.length > 6 ? `<a class="nm-i" href="#ronde"><b>+ ${e.length - 6} anderen</b><span>Bekijk de lijst</span></a>` : ""}</div></div></div>`
    : "";
}
viewHook("dashboard", { voor: () => kaMelding() });
{
  const e = VIEWS.ronde,
    t = function () {
      const n = e.apply(this, arguments);
      return (
        (typeof ADM != "function" || ADM()) &&
          (n.actions =
            String(n.actions || "") +
            `<button class="btn iconbtn" data-act="kaInst" aria-label="Instellingen kalenderronde" title="Instellingen kalenderronde">${ic("instellingen")}</button>`),
        n
      );
    };
  (Object.assign(t, e), (VIEWS.ronde = t));
}
function kaInst() {
  const e = "https://vbha.be/kalender",
    t = "https://vbha.be/kaart",
    n = (
      a,
      i,
      s,
      r,
    ) => `<div class="pi-sec ka-qrs"><h4>${a}</h4><p class="pi-note" style="margin:0 0 8px">${i}</p><div class="bar" style="margin:0"><input class="sel" style="flex:1;min-width:0" readonly value="${esc(s)}" onclick="this.select()"><button type="button" class="btn" data-act="kopieerLink" data-v="${esc(s)}">${ic("copy")}Kopiëren</button><a class="btn" href="${esc(s)}" target="_blank" rel="noopener">Openen</a></div>
    <div class="ka-qr"><img alt="QR-code naar ${esc(s)}" src="${kaQr(s, 8)}" width="148" height="148"><div class="ka-qr-b"><span class="muted small">QR-code, bv. voor een affiche, Facebook of de website.</span><button type="button" class="btn sm" data-kaqr="kopie" data-v="${esc(s)}">${ic("copy")}QR kopiëren</button><button type="button" class="btn sm" data-kaqr="png" data-v="${esc(s)}" data-n="${esc(r)}">${ic("download")}QR downloaden</button></div></div></div>`;
  modal(
    "Instellingen kalenderronde",
    n(
      "Openbare kalenderkaart",
      "Kaart zonder aanmelden met de stand van de ronde (zonder namen of aangevraagde adressen).",
      t,
      "QR kalenderkaart",
    ),
    '<button class="btn" data-act="closeModal">Sluiten</button>',
  );
}
document.addEventListener(
  "click",
  (e) => {
    e.target.closest('[data-act="kaInst"]') && (e.preventDefault(), e.stopPropagation(), kaInst());
  },
  !0,
);
function kaQrCanvas(e, t) {
  const n = qrcode(0, "M");
  (n.addData(e), n.make());
  const a = n.getModuleCount(),
    i = 4,
    s = t || 16,
    r = document.createElement("canvas");
  r.width = r.height = (a + i * 2) * s;
  const o = r.getContext("2d");
  ((o.fillStyle = "#fff"), o.fillRect(0, 0, r.width, r.height), (o.fillStyle = "#000"));
  for (let l = 0; l < a; l++) for (let d = 0; d < a; d++) n.isDark(l, d) && o.fillRect((d + i) * s, (l + i) * s, s, s);
  return r;
}
function kaQr(e, t) {
  try {
    return kaQrCanvas(e, t).toDataURL("image/png");
  } catch {
    return "";
  }
}
(document.addEventListener("click", async (e) => {
  const t = e.target.closest("[data-kaqr]");
  if (!t) return;
  e.preventDefault();
  const n = kaQrCanvas(t.dataset.v, 20);
  if (t.dataset.kaqr === "png") {
    const a = document.createElement("a");
    ((a.href = n.toDataURL("image/png")), (a.download = (t.dataset.n || "QR") + ".png"), document.body.append(a), a.click(), a.remove());
    return;
  }
  try {
    const a = await new Promise((i) => n.toBlob(i, "image/png"));
    (await navigator.clipboard.write([new ClipboardItem({ "image/png": a })]),
      toast("QR-code gekopieerd. Plak ze in je document of bericht."));
  } catch {
    toast("Kopiëren lukt niet in deze browser. Gebruik QR downloaden.", !0);
  }
}),
  document.addEventListener("gesturestart", (e) => e.preventDefault(), { passive: !1 }),
  document.addEventListener(
    "touchmove",
    (e) => {
      e.scale && e.scale !== 1 && !(e.target.closest && e.target.closest(".leaflet-container")) && e.preventDefault();
    },
    { passive: !1 },
  ));
{
  const e = document.createElement("style");
  ((e.textContent =
    ".leaflet-pane,.leaflet-marker-icon,.leaflet-marker-shadow,.leaflet-zoom-box,.leaflet-image-layer{position:absolute;left:0;top:0}.leaflet-marker-icon{display:block;margin:0;outline:none}.leaflet-marker-icon.ka-dot{box-sizing:border-box}"),
    document.head.appendChild(e));
}
const kaVJ = () => !!(S.config.get("kalaanvraag") || {}).vorigeJaren,
  kaAdrK = (e) => norm(String(e || "")).replace(/[^a-z0-9]/g, "");
let kaOvBezig = !1,
  kaOvKlaar = 0;
async function kaOvernemen(e) {
  if (kaOvBezig || !canWrite || !kaVJ() || !S.kalenderaanvragen) return 0;
  kaOvBezig = !0;
  try {
    const t = [...S.kalenderaanvragen.values()],
      n = new Set(t.filter((s) => Number(s.jaar) === JAAR).map((s) => kaAdrK(s.adres))),
      a = new Map();
    for (const s of t.filter((r) => Number(r.jaar) < JAAR && r.adres).sort((r, o) => Number(o.jaar) - Number(r.jaar))) {
      const r = kaAdrK(s.adres);
      !r || n.has(r) || a.has(r) || a.set(r, s);
    }
    const i = [...a.values()]
      .map((s) => [
        "kalenderaanvragen",
        "kal-" +
          JAAR +
          "-" +
          String(s.id)
            .replace(/^kal-(\d{4}-)?/, "")
            .slice(0, 40),
        {
          jaar: JAAR,
          adres: s.adres,
          lat: s.lat ?? null,
          lng: s.lng ?? null,
          gevonden: !!s.gevonden,
          ...(s.straat ? { straat: s.straat } : {}),
          ...(s.naam ? { naam: s.naam } : {}),
          ...(s.email ? { email: s.email } : {}),
          ...(s.opmerking ? { opmerking: s.opmerking } : {}),
          bron: "vorig jaar",
          vanJaar: Number(s.vanJaar || s.jaar),
          aangemeld: new Date().toISOString(),
          status: "open",
          nieuw: !1,
        },
      ])
      .filter((s) => !S.kalenderaanvragen.has(s[1]));
    return (
      i.length &&
        (await writeMany(i),
        e || toast(i.length === 1 ? "1 adres van vorige jaren opgenomen." : i.length + " adressen van vorige jaren opgenomen.")),
      (kaOvKlaar = Date.now()),
      i.length
    );
  } catch (t) {
    return (toast("Overnemen mislukt: " + (t.message || t), !0), 0);
  } finally {
    kaOvBezig = !1;
  }
}
{
  const e = VIEWS.ronde,
    t = function () {
      const n = e.apply(this, arguments);
      return (
        kaVJ() &&
          canWrite &&
          Date.now() - kaOvKlaar > 6e4 &&
          setTimeout(
            () =>
              kaOvernemen(!0).then((a) => {
                a && renderBody();
              }),
            50,
          ),
        n
      );
    };
  (Object.assign(t, e), (VIEWS.ronde = t));
}
{
  const e = kaPanel;
  kaPanel = function () {
    return String(e.apply(this, arguments)).replace(/(<b>)([^<]*)(<\/b>)/g, (t, n, a, i) => {
      const s = kaLijst().find((r) => r.adres === a.replace(/&amp;/g, "&").replace(/&#39;/g, "'") && r.bron === "vorig jaar");
      return s ? t + ` <span class="pill neutral" title="Overgenomen uit ${s.vanJaar}">uit ${s.vanJaar}</span>` : t;
    });
  };
}
{
  const e = kaInst;
  kaInst = function () {
    e.apply(this, arguments);
    const t = document.querySelector("#modal .ka-qrs");
    t &&
      t.insertAdjacentHTML(
        "beforebegin",
        `<div class="pi-sec"><h4>Vorige jaren</h4><label class="sp-nat" for="kaVJ"><input type="checkbox" id="kaVJ"${kaVJ() ? " checked" : ""}${canWrite ? "" : " disabled"}><span><b>Aanvragen van vorige jaren opnieuw opnemen</b><small>Wie in een vorig jaar een kalender aan huis vroeg, staat ook dit jaar als open aanvraag in de lijst en op de kaart. Cumulatief: ook in de volgende jaren.</small></span></label><p class="muted small" id="kaVJi" style="margin:6px 0 0"></p></div>`,
      );
  };
}
document.addEventListener("change", async (e) => {
  if (e.target.id !== "kaVJ") return;
  const t = e.target.checked,
    n = $("#kaVJi");
  try {
    if ((await write("config", "kalaanvraag", { ...stripId(S.config.get("kalaanvraag") || {}), vorigeJaren: t }), t)) {
      const a = await kaOvernemen(!0);
      (n &&
        (n.textContent = a
          ? `${a} ${a === 1 ? "adres" : "adressen"} van vorige jaren opgenomen.`
          : "Geen nieuwe adressen van vorige jaren."),
        renderBody());
    } else {
      const a = kaLijst().filter((i) => i.bron === "vorig jaar" && i.status !== "gedaan");
      a.length &&
        confirmBox(
          `De <b>${a.length}</b> overgenomen ${a.length === 1 ? "aanvraag die nog open staat" : "aanvragen die nog open staan"} ook weghalen uit de lijst van ${JAAR}?`,
          "Weghalen",
          async () => {
            (await writeMany(a.map((i) => ["kalenderaanvragen", i.id, null, { del: !0 }])),
              toast("Overgenomen aanvragen weggehaald."),
              renderBody());
          },
        );
    }
  } catch (a) {
    toast(a.message || String(a), !0);
  }
});
const bkIban = (e) =>
    String(e || "")
      .replace(/\s+/g, "")
      .replace(/(.{4})/g, "$1 ")
      .trim(),
  bkDagen = (e) => (e && e.valid_until ? Math.floor((new Date(e.valid_until) - Date.now()) / 864e5) : null);
function bkAppSaldo(e) {
  const t = Number(String(e).slice(0, 4));
  if (!S.jaren.has(String(t))) return null;
  const n = jaarCfg(t);
  let a = Number(n.beginRekening) || 0;
  for (const i of S.boekingen.values())
    i.jaar === t && i.rekening !== "Kas" && i.datum && i.datum <= e && (a += (i.richting === "uit" ? -1 : 1) * (Number(i.bedrag) || 0));
  return r2(a);
}
function bkSaldoCheck(e) {
  if (typeof loaded < "u" && loaded.has && !(loaded.has("boekingen") && loaded.has("jaren"))) return null;
  const t = (e || []).flatMap((r) => (r.accounts || []).map((o) => ({ a: o, k: r }))).filter((r) => r.a.saldo && r.a.saldo.bedrag != null);
  if (!t.length) return null;
  const n = todayISO(),
    a = t.map((r) => (r.a.saldo.geboekt && r.a.saldo.datum ? r.a.saldo.datum : n)).sort()[0],
    i = r2(t.reduce((r, o) => r + o.a.saldo.bedrag, 0)),
    s = bkAppSaldo(a);
  return {
    A: t,
    datum: a,
    bank: i,
    app: s,
    verschil: s == null ? null : r2(i - s),
    op: t.map((r) => r.a.saldo.op).sort()[0],
    bankNaam: [...new Set(t.map((r) => r.k.aspsp || "de bank"))].join(" + "),
  };
}
function bkSaldoHtml(e) {
  const t = bkSaldoCheck(e);
  if (!t)
    return (e || []).length
      ? '<div class="bnk-saldo"><b>Saldocontrole</b><p class="muted small" style="margin:4px 0 0">Het saldo van de rekening wordt opgehaald bij de volgende synchronisatie (of klik op Nu ophalen).</p></div>'
      : "";
  const n = t.verschil != null && Math.abs(t.verschil) < 0.01,
    a =
      t.verschil == null
        ? '<span class="pill neutral">Boekjaar niet geopend</span>'
        : n
          ? '<span class="pill ok">&#10003; Klopt</span>'
          : `<span class="pill nok">Verschil ${eur(t.verschil)}</span>`;
  return `<div class="bnk-saldo${n ? "" : " fout"}"><div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><b>Saldocontrole</b><span class="grow"></span>${a}</div>
   <dl class="bnk-st"><div><dt>Saldo bij ${esc(t.bankNaam)}</dt><dd><b>${eur(t.bank)}</b> <small class="muted">op ${fmtDate(t.datum)}</small></dd></div>
   <div><dt>Saldo rekening in de app</dt><dd><b>${t.app == null ? "–" : eur(t.app)}</b> <small class="muted">t/m ${fmtDate(t.datum)}</small></dd></div>
   <div><dt>Opgehaald</dt><dd>${fmtDate(t.op.slice(0, 10))} om ${new Date(t.op).toLocaleTimeString("nl-BE", { hour: "2-digit", minute: "2-digit" })}</dd></div></dl>
</div>`;
}
function bankKoppelForm(e, t) {
  return `<details class="bnk-new"${t ? " open" : ""}><summary>${e.length ? "Andere rekening koppelen" : "Rekening koppelen"}</summary>
  <div class="form" data-w><div class="fld"><label for="ebBank">Bank</label><select id="ebBank"><option value="">Banken laden…</option></select></div>
  <div class="fld"><label for="ebType">Soort rekening</label><select id="ebType"><option value="business">Zakelijk (vzw)</option><option value="personal">Particulier</option></select></div>
  <div class="full"><button class="btn primary" data-act="bankKoppel">${ic("bank")}Koppelen bij de bank</button></div></div>
  <p class="muted small" style="margin:8px 0 0">Je wordt doorgestuurd naar je bank om toestemming te geven (via Enable Banking, een erkende PSD2-dienst). Daarna haalt de app automatisch de nieuwe verrichtingen op.</p></details>`;
}
((bankHtml = function (e) {
  setTimeout(fillBanks, 0);
  const t = (r) => `<div class="panel-h"><h2>Koppeling met de bank</h2><span class="grow"></span>${r}</div>`;
  if (e.fout)
    return (
      t('<span class="pill nok">Niet bereikbaar</span>') +
      `<div class="panel-b"><p style="margin:0">De status kon niet opgehaald worden: ${esc(e.fout)}</p></div>`
    );
  if (!e.configured)
    return (
      t('<span class="pill neutral">Nog niet ingesteld</span>') +
      '<div class="panel-b"><p style="margin:0">De koppeling loopt via Enable Banking (PSD2). Vul bij Vercel <span class="kbd">ENABLE_BANKING_APP_ID</span> en <span class="kbd">ENABLE_BANKING_PRIVATE_KEY</span> in en publiceer opnieuw.</p></div>'
    );
  const n = e.koppelingen || [],
    a = n.filter((r) => {
      const o = bkDagen(r);
      return o != null && o < 0;
    }),
    i = n.length
      ? a.length
        ? '<span class="pill nok">Verlopen</span>'
        : n.some((r) => {
              const o = bkDagen(r);
              return o != null && o < 21;
            })
          ? '<span class="pill warn">Vernieuwen</span>'
          : '<span class="pill ok">Gekoppeld</span>'
      : '<span class="pill neutral">Niet gekoppeld</span>',
    s = (r) => {
      const o = bkDagen(r),
        l = o != null && o < 0,
        d = o != null && o >= 0 && o < 21,
        c = r.laatste_sync;
      return `<div class="bnk-k${l ? " weg" : ""}">
      <div class="bnk-top">${
        /argenta/i.test(r.aspsp || "")
          ? '<img class="bnk-logo" src="/argenta.png" alt="" aria-hidden="true">'
          : `<span class="bnk-logo" aria-hidden="true">${esc(
              String(r.aspsp || "B")
                .slice(0, 1)
                .toUpperCase(),
            )}</span>`
      }
        <div class="bnk-id"><b>${esc(r.aspsp || "Bank")}</b>${(r.accounts || []).map((u) => `<span>${esc(u.naam || "Rekening")}</span><span class="bnk-iban">${esc(bkIban(u.iban))}</span>`).join("")}</div></div>
      ${l ? `<div class="note warn" style="margin:0"><b>De toestemming is verlopen</b> sinds ${fmtDate(r.valid_until.slice(0, 10))}. Er worden geen verrichtingen meer opgehaald tot je opnieuw koppelt.</div>` : ""}
      <dl class="bnk-st"><div><dt>Toestemming tot</dt><dd>${r.valid_until ? fmtDate(r.valid_until.slice(0, 10)) : "?"}${o != null && !l ? ` <small class="${d ? "bnk-w" : "muted"}">nog ${o} ${o === 1 ? "dag" : "dagen"}</small>` : ""}</dd></div>
        <div><dt>Laatst opgehaald</dt><dd>${c ? fmtDate(c.slice(0, 10)) + " om " + new Date(c).toLocaleTimeString("nl-BE", { hour: "2-digit", minute: "2-digit" }) : "nog nooit"}</dd></div>
        <div><dt>Automatisch ophalen</dt><dd>dagelijks om 13u</dd></div></dl>
      <div class="bnk-act" data-w>${l || d ? `<button class="btn primary sm" data-act="bankHerkoppel" data-bank="${esc(r.aspsp || "")}">${ic("bank")}Opnieuw koppelen</button>` : ""}${l ? "" : `<button class="btn${l || d ? "" : " primary"} sm" data-act="bankSync">${ic("download")}Nu ophalen</button>`}<span class="grow"></span><button class="btn sm ghost danger" data-act="bankOntkoppel" data-id="${esc(r.id)}">Ontkoppelen</button></div></div>`;
    };
  return (
    t(i) +
    `<div class="panel-b stack">${n.length ? n.map(s).join("") + bkSaldoHtml(n) + "" : ""}
    ${bankKoppelForm(n, !n.length)}</div>`
  );
}),
  document.addEventListener(
    "click",
    (e) => {
      const t = e.target.closest('[data-act="bankHerkoppel"]');
      if (!t) return;
      (e.preventDefault(), e.stopPropagation());
      const n = $(".bnk-new");
      n && (n.open = !0);
      const a = $("#ebBank"),
        i = t.dataset.bank,
        s = () => (a && i && [...a.options].find((o) => o.value === i) ? ((a.value = i), bankKoppel(), !0) : !1);
      s() ||
        fillBanks().then(() => {
          !s() && n && n.scrollIntoView({ behavior: "smooth", block: "center" });
        });
    },
    !0,
  ));
{
  const e = VIEWS.bank,
    t = function () {
      const n = e.apply(this, arguments),
        a = n.body;
      return (
        (n.body = function () {
          return String(a.apply(this, arguments))
            .replace('<div class="grid g2" style="align-items:start">', '<div class="grid g2 bnk-g" style="align-items:stretch">')
            .replace("<h2>Bestand importeren</h2>", "<h2>Bankbestand importeren</h2>");
        }),
        n
      );
    };
  (Object.assign(t, e), (VIEWS.bank = t));
}
let BANK_DASH = 0;
function bankMelding() {
  if (!(ROL === "admin" || ROL === "boekhouder")) return "";
  !BANK &&
    !BANK_DASH &&
    ((BANK_DASH = 1),
    api("/api/bank/status")
      .then((s) => {
        ((BANK = s), route() === "dashboard" && renderBody());
      })
      .catch(() => {}));
  const e = (BANK && BANK.koppelingen) || [],
    t = e.map((s) => ({ k: s, d: bkDagen(s) })).filter((s) => s.d != null && s.d < 14),
    n = ROL === "admin" ? bkSaldoCheck(e) : null,
    a =
      n && n.verschil != null && Math.abs(n.verschil) >= 0.01
        ? `<div class="nmeld dm-v" role="alert"><span class="nm-ic">${ic("alarm")}</span><div class="nm-body"><b>Het saldo van de rekening klopt niet met de boekhouding</b><div class="nm-l"><a class="nm-i" href="#bank"><b>Verschil ${eur(n.verschil)}</b><span>Bank ${eur(n.bank)} · app ${eur(n.app)} op ${fmtDate(n.datum)} · bekijken</span>${bkVerklaarHtml(bkVerklaar(e, n), !0)}</a></div></div></div>`
        : "";
  if (!t.length) return a;
  const i = t.some((s) => s.d < 0);
  return (
    `<div class="nmeld ${i ? "dm-r" : "dm-v"}" role="alert"><span class="nm-ic">${ic("link")}</span><div class="nm-body"><b>${i ? "De koppeling met de bank is verlopen" : "De koppeling met de bank verloopt binnenkort"}</b>
   <div class="nm-l">${t.map(({ k: s, d: r }) => `<a class="nm-i" href="#bank"><b>${esc(s.aspsp || "Bank")}</b><span>${r < 0 ? "Verlopen op " + fmtDate(s.valid_until.slice(0, 10)) + " · er worden geen verrichtingen meer opgehaald" : "Nog " + r + " " + (r === 1 ? "dag" : "dagen") + " geldig (tot " + fmtDate(s.valid_until.slice(0, 10)) + ")"} · opnieuw koppelen</span></a>`).join("")}</div></div></div>` +
    a
  );
}
viewHook("dashboard", { voor: () => bankMelding() });
function rekToon(e) {
  !BANK &&
    !BANK_DASH &&
    ((BANK_DASH = 1),
    api("/api/bank/status")
      .then((n) => {
        ((BANK = n), ["dashboard", "boekhouding"].includes(route()) && renderBody());
      })
      .catch(() => {}));
  const t = bkSaldoCheck((BANK && BANK.koppelingen) || []);
  return !t || JAAR !== Number(todayISO().slice(0, 4)) ? { v: e.rek, sub: "" } : { v: t.bank, sub: "" };
}
{
  const e = document.createElement("style");
  ((e.textContent = ".tile-sub{display:block;font-size:12px;color:var(--muted);margin-top:2px;font-weight:500}"),
    document.head.appendChild(e));
}
function bkRecentFit() {
  const e = document.querySelector(".bk-cats"),
    t = document.querySelector(".bk-recent");
  if (!e || !t) return;
  const n = [...t.querySelectorAll(".li")];
  if (
    (n.forEach((s, r) => (s.hidden = r >= 8)),
    !(Math.abs(e.getBoundingClientRect().top - t.getBoundingClientRect().top) < 4 && window.innerWidth >= 900))
  )
    return;
  const i = e.offsetHeight;
  n.forEach((s) => (s.hidden = !1));
  for (let s = n.length - 1; s >= 4 && t.offsetHeight > i; s--) n[s].hidden = !0;
}
{
  const e = VIEWS.boekhouding.after;
  VIEWS.boekhouding.after = function () {
    const t = e && e.apply(this, arguments);
    return (bkRecentFit(), t);
  };
}
{
  let e;
  addEventListener("resize", () => {
    (clearTimeout(e),
      (e = setTimeout(() => {
        route() === "boekhouding" && bkRecentFit();
      }, 150)));
  });
}
function bkVerklaar(e, t) {
  if (!t || t.verschil == null || Math.abs(t.verschil) < 0.01) return null;
  const n = (e || []).flatMap((o) => (o.accounts || []).map((l) => l.controle).filter((l) => l && Array.isArray(l.tx))),
    a = Number(String(t.datum).slice(0, 4)),
    i = (o) => (o.r === "uit" ? -1 : 1) * o.b,
    s = (o) => Math.round(o * 100) / 100,
    r = { ontbreekt: [], extra: [], van: null, volledig: !1, kandidaten: [], rest: t.verschil };
  if (n.length) {
    const o = n.map((m) => m.van).sort()[0];
    r.van = o;
    const l = n
        .flatMap((m) => m.tx)
        .filter((m) => m.d >= o && m.d <= t.datum)
        .map((m) => ({ ...m, ok: !1 })),
      d = [...S.boekingen.values()]
        .filter((m) => m.jaar === a && m.rekening !== "Kas" && m.datum && m.datum >= o && m.datum <= t.datum && !m.bulkVan)
        .map((m) => ({
          b: m,
          d: m.datum,
          bedrag: r2(m.bulk && m.bulk.totaal != null ? Number(m.bulk.totaal) : Number(m.bedrag) || 0),
          r: m.richting === "uit" ? "uit" : "in",
          ok: !1,
        }))
        .filter((m) => m.bedrag > 0),
      c = new Map();
    for (const m of d) m.b.bankRef && c.set(m.b.bankRef, m);
    for (const m of l) {
      const f = m.ref && c.get(m.ref);
      f && !f.ok && (f.ok = m.ok = !0);
    }
    const u = (m, f) => Math.abs((new Date(m) - new Date(f)) / 864e5);
    for (const m of l) {
      if (m.ok) continue;
      let f = null;
      for (const g of d) {
        if (g.ok || g.r !== m.r || Math.abs(g.bedrag - m.b) >= 0.005 || (g.b.bankRef && m.ref)) continue;
        const v = u(g.d, m.d);
        v <= 4 && (!f || v < f.d) && (f = { a: g, d: v });
      }
      f && (f.a.ok = m.ok = !0);
    }
    ((r.ontbreekt = l.filter((m) => !m.ok)), (r.extra = d.filter((m) => !m.ok)));
    const p = s(r.ontbreekt.reduce((m, f) => m + i(f), 0) - r.extra.reduce((m, f) => m + i({ r: f.r, b: f.bedrag }), 0));
    ((r.rest = s(t.verschil - p)), (r.volledig = Math.abs(r.rest) < 0.01));
  }
  return r;
}
function bkVerklaarHtml(e, t) {
  if (!e) return "";
  const n = (s, r, o, l, d) =>
      `<li><span class="bv-d">${fmtDate(s)}</span><b class="${o === "uit" ? "neg" : "pos"}">${o === "uit" ? "−" : "+"} ${eur(r)}</b><span class="bv-t">${esc(l || "")}</span>${d || ""}</li>`,
    a = [];
  (e.ontbreekt.length &&
    a.push(
      `<div class="bv-k">Bij de bank, niet in de app</div><ul>${e.ontbreekt
        .slice(0, 8)
        .map((s) => n(s.d, s.b, s.r, [s.p, s.m].filter(Boolean).join(" · ")))
        .join("")}</ul>`,
    ),
    e.extra.length &&
      a.push(
        `<div class="bv-k">In de app, niet bij de bank${e.van ? ` (sinds ${fmtDate(e.van)})` : ""}</div><ul>${e.extra
          .slice(0, 8)
          .map((s) =>
            n(
              s.d,
              s.bedrag,
              s.r,
              [s.b.partij, s.b.mededeling].filter(Boolean).join(" · "),
              `<button type="button" class="btn sm ghost" data-act="toonBoeking" data-id="${esc(s.b.id)}">Bekijken</button>`,
            ),
          )
          .join("")}</ul>`,
      ),
    e.kandidaten.length &&
      a.push(
        `<div class="bv-k">${e.ontbreekt.length || e.extra.length ? "Nog " + eur(e.rest) + " onverklaard. " : ""}Boekingen om na te kijken</div><ul>${e.kandidaten.map((s) => n(s.b.datum, Number(s.b.bedrag) || 0, s.b.richting, [s.b.partij, s.b.mededeling].filter(Boolean).join(" · ") + " — " + s.w, `<button type="button" class="btn sm ghost" data-act="toonBoeking" data-id="${esc(s.b.id)}">Bekijken</button>`)).join("")}</ul>`,
      ));
  const i = e.volledig
    ? "<b>Verklaring gevonden:</b> de verschillen hieronder verklaren samen het volledige verschil."
    : a.length
      ? "<b>Mogelijke oorzaak:</b>"
      : `Geen verklaring gevonden in de verrichtingen${e.van ? " sinds " + fmtDate(e.van) : ""}. Klik op <b>Nu ophalen</b> om tot 3 maanden terug te vergelijken; ligt de fout vroeger, vergelijk dan het beginsaldo en de rekeninguittreksels.`;
  if (t) {
    const s = e.volledig
      ? (e.ontbreekt.length
          ? `${e.ontbreekt.length} ${e.ontbreekt.length === 1 ? "verrichting staat" : "verrichtingen staan"} bij de bank maar niet in de app`
          : "") +
        (e.ontbreekt.length && e.extra.length ? ", " : "") +
        (e.extra.length
          ? `${e.extra.length} ${e.extra.length === 1 ? "boeking staat" : "boekingen staan"} in de app maar niet bij de bank`
          : "")
      : e.kandidaten.length
        ? `na te kijken: ${e.kandidaten
            .slice(0, 2)
            .map((r) => esc(r.b.partij || r.b.mededeling || "") + " " + eur(Number(r.b.bedrag) || 0))
            .join(", ")}`
        : "";
    return s ? `<span class="bv-kort">Voorstel: ${s}</span>` : "";
  }
  return `<div class="bv"><p>${i}</p>${a.join("")}</div>`;
}
{
  const e = bkSaldoHtml;
  bkSaldoHtml = function (t) {
    const n = e.apply(this, arguments),
      a = bkSaldoCheck(t);
    return !a || a.verschil == null || Math.abs(a.verschil) < 0.01
      ? n
      : n.replace(/<\/div>\s*$/, bkVerklaarHtml(bkVerklaar(t, a)) + "</div>");
  };
}
{
  const e = document.createElement("style");
  ((e.textContent =
    ".bv{margin-top:10px;padding-top:10px;border-top:1px dashed var(--line);font-size:13.5px}.bv p{margin:0 0 8px}.bv-k{font-size:12px;font-weight:600;color:var(--muted);margin:10px 0 4px;text-transform:uppercase;letter-spacing:.03em}.bv ul{list-style:none;margin:0;padding:0}.bv li{display:flex;gap:10px;align-items:baseline;padding:5px 0;border-bottom:1px solid var(--line);flex-wrap:wrap}.bv li:last-child{border-bottom:0}.bv-d{color:var(--muted);min-width:78px;font-size:12.5px}.bv li b{min-width:80px}.bv li b.pos{color:#1a7f45}.bv li b.neg{color:var(--accent)}.bv-t{flex:1;min-width:160px;color:var(--ink)}.bv-kort{display:block;margin-top:2px;font-size:12.5px;color:var(--muted)}"),
    document.head.appendChild(e));
}
let BANK_SYNC_OP = 0;
((bankSync = async function (e) {
  const t = Date.now();
  if (BANK_SYNC_OP && t - BANK_SYNC_OP < 12e4) {
    toast("Net opgehaald. Probeer het over een paar minuten opnieuw.", !0);
    return;
  }
  BANK_SYNC_OP = t;
  for (const a of $$('[data-act="bankSync"]')) a.disabled = !0;
  const n = e.innerHTML;
  e.textContent = "Bezig…";
  try {
    const a = await api("/api/bank/sync", { method: "POST", body: "{}" });
    (toast(`${a.nieuw || 0} nieuwe verrichtingen, ${a.dubbel || 0} al geboekt${a.open ? ", " + a.open + " te verwerken" : ""}.`),
      await loadBank(!0),
      a.open && (location.hash = "verwerken"));
  } catch (a) {
    a.status === 429 ? toast(a.message, !0) : (toast("Ophalen lukte niet: " + a.message, !0), (BANK_SYNC_OP = 0));
    for (const i of $$('[data-act="bankSync"]')) i.disabled = !1;
    e.innerHTML = n;
  }
}),
  ROUTES.some((e) => e[0] === "kalcontrole") || ROUTES.push(["kalcontrole", "Controle kalenders"]));
var NAV_ALIAS = (typeof NAV_ALIAS < "u" && NAV_ALIAS) || {};
((NAV_ALIAS.kalcontrole = "kalenders"), (NAV_ALIAS.ronde = NAV_ALIAS.ronde || "kalenders"));
for (const e of NAV) e && e.items && (e.items = e.items.filter((t) => t[0] !== "kalcontrole"));
KAL_TABS.some((e) => e[0] === "kalcontrole") || KAL_TABS.push(["kalcontrole", "Controle"]);
const kcSleutel = (e, t) => (e ? "l:" + e : "n:" + norm(t || "").replace(/[^a-z]/g, ""));
function kcData() {
  const e = ctx(),
    t = Number(jaarCfg(JAAR).perDoos) || 100,
    n = new Map(),
    a = (l, d) => {
      const c = l && S.leden.get(l);
      let u = kcSleutel(l, d);
      if (!l) {
        for (const [p, m] of n)
          if (kcSleutel(null, m.naam) === u) {
            u = p;
            break;
          }
      }
      return (
        n.has(u) ||
          n.set(u, {
            k: u,
            naam: c ? naamVol(c) : d || "?",
            lid: !!c,
            mee: 0,
            uit: 0,
            hand: 0,
            j: null,
            dA: 0,
            dS: 0,
            rA: 0,
            rS: 0,
            laatst: "",
          }),
        n.get(u)
      );
    };
  for (const l of kalStats(e).rows) {
    const d = a(l.lidId, kalNaam(l));
    ((d.j = l),
      (d.uit = Math.round(((l.kalUitgevoerd || 0) - (l.kalTerugRest || 0)) * 100) / 100),
      (d.hand = l.kalOpgehaald || 0),
      (d.mee = d.uit + d.hand));
  }
  const i = krAll(),
    s = krDelen(),
    r = (l, d) => {
      if (l)
        for (const c of [{ lidId: l.lidId, by: l.by }, ...(Array.isArray(l.mee) ? l.mee : [])]) {
          const u = a(c.lidId, c.by || "Onbekend");
          (l.status === "reserved" ? ((u.rA += d), u.rS++) : ((u.dA += d), u.dS++),
            String(l.at || "") > u.laatst && (u.laatst = String(l.at || "")));
        }
    };
  for (const l of KR_STREETS) {
    if (i[l.id]) {
      r(i[l.id], l.a);
      continue;
    }
    for (const d of KR_DELEN.get(l.id) || []) r(s[d.id], d.a);
  }
  const o = [...n.values()].map((l) => {
    const d = l.dA / t;
    let c,
      u = 0;
    !l.mee && !l.dA
      ? (c = l.rA ? "res" : "ok")
      : l.mee
        ? l.dA
          ? d < l.uit - 1
            ? ((c = "minder"), (u = l.uit - d))
            : d > l.mee + 1
              ? ((c = "meer"), (u = d - l.mee))
              : (c = l.hand ? "bezig" : "ok")
          : (c = l.uit ? "geenkaart" : "bezig")
        : (c = "geendoos");
    const p = [l.mee, l.uit, l.hand, l.dA, l.rA].join("|"),
      m = kcAkkoord()[l.k];
    return (KC_ST[c][0] === "warn" && m && kcZelfde(m.sig, p) && (c = "akkoord"), { ...l, dz: d, verschil: u, st: c, sig: p });
  });
  return (
    o.sort(
      (l, d) => (KC_ST[l.st][0] !== "warn") - (KC_ST[d.st][0] !== "warn") || d.verschil - l.verschil || l.naam.localeCompare(d.naam, "nl"),
    ),
    { L: o, pd: t }
  );
}
const kcAkkoord = () => (S.config.get("kalcontrole_" + JAAR) || {}).ok || {},
  KC_ST = {
    akkoord: ["ok", "Klopt (nagekeken)"],
    ok: ["ok", "Klopt"],
    bezig: ["info", "Nog bezig"],
    res: ["info", "Enkel gereserveerd"],
    geenkaart: ["warn", "Bedeeld, niets op de kaart"],
    geendoos: ["warn", "Op de kaart, geen dozen meegegeven"],
    minder: ["warn", "Minder op de kaart dan bedeeld"],
    meer: ["warn", "Meer op de kaart dan meegegeven"],
  },
  kcN = (e) => (Number.isInteger(e) ? String(e) : e.toLocaleString("nl-BE", { maximumFractionDigits: 1 }));
/* Controle: zoeken op naam en sorteren per kolom (standaard: na te kijken bovenaan) */
function kcLijst(e) {
  const q = norm(UI.kcQ || "").trim(),
    so = UI.kcSort;
  let L = q ? e.filter((i) => q.split(/\s+/).every((w) => norm(i.naam || "").includes(w))) : e.slice();
  if (so && so.k) {
    const v = (i) => (so.k === "naam" ? i.naam || "" : so.k === "st" ? (KC_ST[i.st][0] === "warn" ? 0 : KC_ST[i.st][0] === "info" ? 1 : 2) + KC_ST[i.st][1] : Number(i[so.k]) || 0);
    L.sort((a, b) => {
      const x = v(a),
        y = v(b);
      return (typeof x == "string" ? x.localeCompare(y, "nl") : x - y) * so.d || (a.naam || "").localeCompare(b.naam || "", "nl");
    });
  }
  return L;
}
document.addEventListener("click", (t) => {
  const b = t.target.closest('[data-act="kcSort"]');
  if (!b) return;
  const k = b.dataset.v,
    so = UI.kcSort || {};
  ((UI.kcSort = so.k === k ? (so.d === (k === "naam" || k === "st" ? 1 : -1) ? { k, d: -so.d } : null) : { k, d: k === "naam" || k === "st" ? 1 : -1 }), renderBody());
});
{
  let w = 0;
  document.addEventListener("input", (t) => {
    t.target.dataset &&
      t.target.dataset.kcq !== void 0 &&
      ((UI.kcQ = t.target.value),
      clearTimeout(w),
      (w = setTimeout(() => {
        const n = t.target.selectionStart;
        renderBody();
        setTimeout(() => {
          // na het hertekenen (het zoekveld krijgt nog een wisknop errond)
          const a = document.getElementById(t.target.id);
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
VIEWS.kalcontrole = () => ({
  title: "Kalenders " + JAAR,
  sub: "Controle: dozen naast de aanduidingen op de kaart",
  actions: "",
  body() {
    const { L: E, pd: t } = kcData(),
      n = E.filter((i) => KC_ST[i.st][0] === "warn").length,
      a = (i) => E.reduce((s, r) => s + r[i], 0),
      e = kcLijst(E),
      q = norm(UI.kcQ || "").trim(),
      th = (k, l, c = "num") => {
        const so = UI.kcSort || {},
          on = so.k === k;
        return `<th class="${c}" aria-sort="${on ? (so.d > 0 ? "ascending" : "descending") : "none"}"><button type="button" class="thsort${on ? " on" : ""}" data-act="kcSort" data-v="${k}" title="Sorteren op ${esc(l.toLowerCase())}">${l} <span>${on ? (so.d > 0 ? "▲" : "▼") : ""}</span></button></th>`;
      },
      zoek = (id) =>
        `<div class="kc-hq" style="padding:12px 16px;border-bottom:1px solid var(--border-subtle,var(--line))"><label class="search-field"><span class="sr-only">Zoek een persoon</span>${ic("search")}<input type="search" id="${id}" data-kcq placeholder="Zoeken" value="${esc(UI.kcQ || "")}" autocomplete="off"></label></div>`,
      leeg = q && !e.length ? `<div class="empty">Niets gevonden voor “${esc(UI.kcQ)}”.</div>` : "";
    return (
      kalTabs("kalcontrole") +
      `<div class="tiles"><div class="tile"><span class="lbl">Bedeelde dozen</span><span class="val">${a("uit")}</span></div>
    <div class="tile"><span class="lbl">Bedeeld op de kaart</span><span class="val">${krNum(a("dA"))}</span></div>
    <div class="tile"><span class="lbl">Dozen in handen</span><span class="val">${a("hand")}</span></div>
    <div class="tile"><span class="lbl">Na te kijken</span><span class="val">${n}</span></div></div>
    <div class="panel kc-mob">${zoek("kcQm")}${leeg}<div class="mlist" role="list">${
      e
        .map((i, s) => {
          const [r, o] = KC_ST[i.st],
            l = [
              i.mee ? `${i.uit}/${i.mee} bedeeld` : "geen dozen",
              i.dA ? `${kcN(i.dz)} d. op kaart` : "niets op kaart",
              i.rA ? `${kcN(i.rA / t)} d. gereserv.` : "",
            ]
              .filter(Boolean)
              .join(" · ");
          return `<div class="kc-mr" role="listitem"><span class="ml-rank">${s + 1}</span><div class="kc-mm">${i.j && canWrite ? `<button type="button" class="kr-link" data-act="kalLog" data-id="${esc(i.j.id)}">${esc(i.naam)}</button>` : `<span class="kc-nm">${esc(i.naam)}</span>`}
        <small>${l}</small><span class="pill ${r}">${o}${i.verschil && i.st !== "akkoord" ? " · " + kcN(i.verschil) + " d." : ""}</span></div>
        ${ROL === "admin" && r === "warn" ? `<button type="button" class="btn sm kc-ok" data-kcok="${esc(i.k)}" data-sig="${esc(i.sig)}" aria-label="Klopt">${ic("check")}</button>` : ""}</div>`;
        })
        .join("") || (q ? "" : '<div class="empty">Nog geen dozen of aanduidingen dit jaar.</div>')
    }</div></div>
    <div class="panel kc-dsk">${zoek("kcQ")}${leeg}<div class="tw"><table class="rcards kc-t kal-t"><thead><tr><th class="c" style="width:56px">#</th>${th("naam", "Persoon", "")}${th("mee", "Meegegeven")}${th("uit", "Bedeeld")}${th("hand", "In handen")}${th("dA", "Bedeeld op kaart")}${th("dz", "≈ dozen")}${th("rA", "Gereserveerd")}${th("st", "Controle", "")}<th></th></tr></thead><tbody>
    ${
      e
        .map((i, s) => {
          const [r, o] = KC_ST[i.st],
            l = i.verschil ? ` <small class="muted">${kcN(i.verschil)} ${i.verschil < 1.5 ? "doos" : "dozen"} verschil</small>` : "";
          return `<tr><td class="c muted" data-l="#">${s + 1}</td><td data-l="Persoon">${i.j && canWrite ? `<button type="button" class="kr-link" data-act="kalLog" data-id="${esc(i.j.id)}" title="Aantallen bekijken of aanpassen"><b>${esc(i.naam)}</b></button>` : `<span class="kc-nm">${esc(i.naam)}</span>`}${i.lid || !i.j ? "" : ' <span class="pill neutral">geen lid</span>'}${!i.j && (i.dA || i.rA) ? ' <span class="pill neutral">niet in de verdeling</span>' : ""}</td>
      <td class="num" data-l="Meegegeven">${i.mee || "–"}</td><td class="num" data-l="Bedeeld">${i.uit || "–"}</td><td class="num" data-l="In handen">${i.hand || "–"}</td>
      <td class="num" data-l="Bedeeld op kaart">${i.dA ? krNum(i.dA) + ` <small class="muted">${i.dS} ${i.dS === 1 ? "straat" : "str."}</small>` : "–"}</td><td class="num" data-l="≈ dozen">${i.dA ? kcN(i.dz) : "–"}</td>
      <td class="num" data-l="Gereserveerd">${i.rA ? krNum(i.rA) + ` <small class="muted">≈ ${kcN(i.rA / t)} d.</small>` : "–"}</td>
      <td data-l="Controle"><span class="pill ${r}" title="${i.verschil && i.st !== "akkoord" ? esc(kcN(i.verschil) + " " + (i.verschil < 1.5 ? "doos" : "dozen") + " verschil") : ""}">${o}${i.verschil && i.st !== "akkoord" ? " · " + kcN(i.verschil) + " d." : ""}</span></td>
      <td class="kc-a">${ROL === "admin" && r === "warn" ? `<button type="button" class="btn sm kc-ok" data-kcok="${esc(i.k)}" data-sig="${esc(i.sig)}" title="Aanduiden dat dit klopt">${ic("check")}Klopt</button>` : ""}</td></tr>`;
        })
        .join("") || (q ? "" : '<tr><td colspan="10" class="empty">Nog geen dozen of aanduidingen dit jaar.</td></tr>')
    }
    </tbody></table></div></div>`
    );
  },
});
{
  const e = VIEWS.kalenders,
    t = function () {
      const n = e.apply(this, arguments);
      return (
        (typeof ADM != "function" || ADM()) &&
          (n.actions =
            String(n.actions || "") +
            `<button class="btn iconbtn" data-w data-act="kalInst" aria-label="Instellingen kalenders" title="Instellingen kalenders">${ic("instellingen")}</button>`),
        n
      );
    };
  (Object.assign(t, e), (VIEWS.kalenders = t));
}
function kalInst() {
  if (typeof ADM == "function" && !ADM()) return;
  const e = jaarCfg(JAAR),
    t = (n, a, i, s, r) =>
      `<div class="fld"><label for="${n}">${a}</label><div class="sfx"><input id="${n}" type="number" min="1" step="1" inputmode="numeric" value="${i}"><span>${s}</span></div>${r ? `<small class="muted">${r}</small>` : ""}</div>`;
  (modal(
    "Instellingen kalenders " + JAAR,
    `<div class="form">${t("kiS", "Kalenderdozen dit jaar", e.kalenderStock, "dozen")}${t("kiP", "Kalenders per doos", e.perDoos || 100, "stuks")}<div class="fld"><label for="kiT">In de bus tegen</label><input id="kiT" type="date" value="${esc(e.kalTegen || "")}"></div><div class="fld"><label for="kiM">Totaal op de openbare kaart</label><div class="sfx"><input id="kiM" type="number" min="0" step="100" inputmode="numeric" value="${esc(String((S.config.get("kaart") || {}).openbaarMax || ""))}" placeholder="${(Number(e.kalenderStock) || 0) * (Number(e.perDoos) || 100)}"><span>kalenders</span></div><small class="muted">Leeg = alle kalenders uit de stock.</small></div></div><div class="pi-sec" style="margin-top:18px;display:flex;flex-direction:column;gap:10px">${stOpt("kalVorig", "Straten van vorig jaar opnieuw laten reserveren", "")}${kvdStopHtml()}</div>${khHtml()}${rhHtml()}`,
    '<button class="btn" data-act="closeModal">Annuleren</button><button class="btn primary" id="kiOk">Bewaren</button>',
  ),
    khInit(),
    rhInit(),
    ($("#kiOk").onclick = async () => {
      const n = Math.round(num($("#kiS").value)),
        a = Math.round(num($("#kiP").value));
      if (!(n >= 0)) {
        toast("Vul het aantal dozen in.", !0);
        return;
      }
      if (!(a >= 1)) {
        toast("Vul het aantal kalenders per doos in.", !0);
        return;
      }
      const i = $("#kiOk");
      i.disabled = !0;
      try {
        const s = stripId(S.jaren.get(String(JAAR)) || { jaar: JAAR });
        await write("jaren", String(JAAR), {
          ...s,
          jaar: JAAR,
          kalenderStock: n,
          perDoos: a,
          kalTegen: /^\d{4}-\d{2}-\d{2}$/.test($("#kiT").value) ? $("#kiT").value : "",
        });
        {
          const r = Math.round(num($("#kiM").value)) || 0,
            o = S.config.get("kaart") || {};
          (Number(o.openbaarMax) || 0) !== r &&
            (await write("config", "kaart", { openbaarMax: r || null }, { merge: !0 }),
            S.config.set("kaart", { ...o, openbaarMax: r || null }));
        }
        (await khBewaar(), await rhBewaar(), closeModal(), toast("Kalenderinstellingen " + JAAR + " bewaard."), render(!0));
      } catch (s) {
        (toast("Niet gelukt: " + (s.message || s), !0), (i.disabled = !1));
      }
    }));
}
document.addEventListener("click", (e) => {
  e.target.closest('[data-act="kalInst"]') && kalInst();
});
{
  const e = VIEWS.instellingen,
    t = function () {
      const n = e.apply(this, arguments),
        a = n.body;
      return (
        (n.body = function () {
          return String(a.apply(this, arguments))
            .replace(/<form class="panel" id="fJaar">[\s\S]*?<\/form>/, "")
            .replace(/<div class="note info" style="margin:0">Beginsaldi, lidgeld[\s\S]*?<\/div>/, "")
            .replace(/<form class="panel" id="fCfg">[\s\S]*?<\/form>/, "")
            .replace(
              /<div class="panel"><div class="panel-h"><h2>Inschrijfformulier voor nieuwe leden<\/h2>[\s\S]*?Openen<\/a><\/div><\/div><\/div>/,
              "",
            )
            .replace(/<div class="note info">Toegang geven:[\s\S]*?<\/div>/, "")
            .replace('<div class="grid g2" style="align-items:start">', '<div class="grid g2 kc-inst" style="align-items:stretch">')
            .replace('<div style="display:flex;flex-direction:column;gap:16px;min-width:0">', '<div style="display:contents">');
        }),
        n
      );
    };
  (Object.assign(t, e), (VIEWS.instellingen = t));
}
{
  const e = finInst;
  finInst = function () {
    e.apply(this, arguments);
    const t = $("#fiIban"),
      n = t && t.closest(".pi-sec");
    if (!n) return;
    const a = canWrite ? "" : " disabled";
    n.insertAdjacentHTML(
      "beforebegin",
      `<div class="pi-sec"><h4>Vereniging</h4><div class="form"><div class="fld full"><label for="fiNaam">Naam vereniging</label><input id="fiNaam" class="jb-ro" value="${esc(cfg().vereniging || "")}" readonly tabindex="-1"></div></div></div>`,
    );
    const i = $("#fiOk");
    if (!i || !i.onclick) return;
    const s = i.onclick;
    i.onclick = async function (r) {
      const o = $("#fiNaam").value.trim();
      if (!o) {
        toast("Vul de naam van de vereniging in.", !0);
        return;
      }
      const l = S.config.get("algemeen") || {};
      return (S.config.set("algemeen", { ...l, id: "algemeen", vereniging: o }), s.call(this, r));
    };
  };
}
{
  const e = ledenInst;
  ledenInst = function () {
    e.apply(this, arguments);
  };
}
document.addEventListener("click", async (e) => {
  const t = e.target.closest("[data-kcok],[data-kcweg]");
  if (!t || ROL !== "admin") return;
  const n = "kalcontrole_" + JAAR,
    a = S.config.get(n) || {},
    i = { ...(a.ok || {}) };
  t.dataset.kcok
    ? (i[t.dataset.kcok] = { sig: t.dataset.sig, door: ME_NAME || "", op: new Date().toISOString() })
    : delete i[t.dataset.kcweg];
  const s = { ...stripId(a), ok: i };
  (S.config.set(n, { ...s, id: n }), (dirty = !0), renderBody());
  try {
    await write("config", n, s);
  } catch {
    toast("Bewaren lukte niet.", !0);
  }
});
{
  const e = document.createElement("style");
  ((e.textContent = ".kc-ok{margin-left:6px;vertical-align:middle}.kc-ok svg{width:14px;height:14px}"), document.head.appendChild(e));
}
{
  const e = kalLogForm;
  kalLogForm = function (t) {
    const n = e.apply(this, arguments);
    try {
      if (ROL !== "admin") return n;
      const a = S.jaarleden.get(t);
      if (!a) return n;
      const i = kcSleutel(a.lidId, kalNaam(a)),
        s = kcAkkoord()[i];
      if (!s) return n;
      const r = document.querySelector("#modal .modal-f, #modal footer, #modal .mf"),
        o = `<button class="btn ghost" data-kcweg="${esc(i)}" data-act="closeModal" title="Nagekeken op ${esc(new Date(s.op).toLocaleDateString("nl-BE"))}${s.door ? " door " + esc(s.door) : ""}">Controle "klopt" ongedaan maken</button>`;
      r && r.insertAdjacentHTML("afterbegin", o);
    } catch {}
    return n;
  };
}
{
  const e = document.createElement("style");
  ((e.textContent = ".kc-t .kc-nm{font-weight:600}.kc-t .kr-link b{font-weight:600}"), document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent = `.kc-mob{display:none}@media(max-width:760px){.kc-mob{display:block}.kc-dsk{display:none}}
.kc-mr{display:flex;align-items:center;gap:10px;padding:10px 14px;border-top:1px solid var(--line)}.kc-mr:first-child{border-top:0}
.kc-mm{flex:1;min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:3px}.kc-mm .kr-link,.kc-mm .kc-nm{font-weight:600;font-size:15px}.kc-mm small{color:var(--muted);font-size:12.5px}.kc-mm .pill{font-size:11.5px}
.kc-mr .kc-ok{margin:0;flex:none;width:38px;height:38px;padding:0;justify-content:center}.kc-mr .kc-ok svg{width:17px;height:17px}`),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent =
    ".kc-t td.kc-a{white-space:nowrap;text-align:right;width:1%}.kc-t td[data-l=Controle] .pill{white-space:nowrap}.kc-t td.kc-a .kc-ok{margin:0}"),
    document.head.appendChild(e));
}
{
  const e = kalTabs;
  kalTabs = function (t) {
    const n = e.apply(this, arguments);
    return ROL === "admin" ? n : n.replace(/<a href="#kalcontrole"[^>]*>[^<]*<\/a>/, "");
  };
}
{
  const e = VIEWS.kalcontrole;
  VIEWS.kalcontrole = function () {
    return ROL !== "admin"
      ? {
          title: "Kalenders " + JAAR,
          body: () =>
            kalTabs("") + '<div class="panel"><div class="empty">De controle is enkel beschikbaar voor een administrator.</div></div>',
        }
      : e.apply(this, arguments);
  };
}
function kvdStopHtml() {
  return `<label class="ws-row"><span class="ws-sw"><input type="checkbox" id="kvdStop"${(S.config.get("kaart") || {}).reserveerStop === !0 ? " checked" : ""}><i></i></span><span><b>Reserveren stopzetten</b></span></label>`;
}
function kvdPanel() {
  if (typeof ADM == "function" && !ADM()) return "";
  const e = jaarCfg(JAAR) || {},
    t = (n, a, i, s) =>
      `<div class="fld"><label for="${n}">${a}</label><div class="sfx"><input id="${n}" type="number" min="0" step="1" inputmode="numeric" value="${esc(String(i ?? ""))}"><span>${s}</span></div></div>`;
  return `<div class="panel" id="kvdPanel"><div class="panel-h"><h2>Verdeling kalenders ${JAAR}</h2></div><div class="panel-b"><div class="form">
    ${t("kvdS", "Kalenderdozen dit jaar", e.kalenderStock || "", "dozen")}${t("kvdP", "Kalenders per doos", e.perDoos || 100, "stuks")}
    <div class="fld"><label for="kvdT">In de bus tegen</label><input id="kvdT" type="date" value="${esc(e.kalTegen || "")}"></div>
    <div class="full">${stOpt("kalVorig", "Straten van vorig jaar opnieuw laten reserveren", "")}</div>
    <div class="full">${kvdStopHtml()}</div>
    <div class="full bar" data-w><button class="btn primary" type="button" id="kvdOk">Bewaren</button></div></div></div></div>`;
}
(document.addEventListener("click", async (e) => {
  if (!e.target.closest("#kvdOk")) return;
  const t = Math.round(num($("#kvdS").value)),
    n = Math.round(num($("#kvdP").value)),
    a = $("#kvdT").value;
  if (!(t >= 0)) {
    toast("Vul het aantal dozen in.", !0);
    return;
  }
  if (!(n >= 1)) {
    toast("Vul het aantal kalenders per doos in.", !0);
    return;
  }
  const i = $("#kvdOk");
  i.disabled = !0;
  try {
    const s = stripId(S.jaren.get(String(JAAR)) || { jaar: JAAR });
    (await write("jaren", String(JAAR), {
      ...s,
      jaar: JAAR,
      kalenderStock: t,
      perDoos: n,
      kalTegen: /^\d{4}-\d{2}-\d{2}$/.test(a) ? a : "",
    }),
      toast("Verdeling kalenders " + JAAR + " bewaard."),
      render(!0));
  } catch (s) {
    (toast("Niet gelukt: " + (s.message || s), !0), (i.disabled = !1));
  }
}),
  document.addEventListener("change", async (e) => {
    if (!e.target || e.target.id !== "kvdStop") return;
    const t = e.target.checked;
    try {
      await write("config", "kaart", { reserveerStop: t }, { merge: !0 });
      const n = S.config.get("kaart") || {};
      (S.config.set("kaart", { ...n, reserveerStop: t }),
        toast(t ? "Reserveren op de kaart is stopgezet." : "Reserveren op de kaart kan weer."));
    } catch (n) {
      ((e.target.checked = !t), toast("Niet gelukt: " + (n.message || n), !0));
    }
  }));
{
  const e = document.createElement("style");
  ((e.textContent =
    ".kvd-stop .sw-r{display:flex;gap:10px;align-items:flex-start;cursor:pointer;padding:12px 14px;border:1px solid var(--line);border-radius:10px}.kvd-stop .sw-r input{margin-top:3px;accent-color:var(--accent,#c0161f)}.kvd-stop .sw-r small{display:block;margin-top:2px}.kvd-stop .sw-r:has(input:checked){border-color:var(--vb-bad,#c0161f);background:var(--vb-bad-soft,rgba(192,22,31,.06))}"),
    document.head.appendChild(e));
}
function kcZelfde(e, t) {
  if (e === t) return !0;
  const n = String(e || "").split("|"),
    a = String(t || "").split("|");
  if (n.length !== 5 || a.length !== 5 || n[0] !== a[0] || n[1] !== a[1] || n[2] !== a[2]) return !1;
  const i = (Number(jaarCfg(JAAR).perDoos) || 100) / 2;
  return Math.abs(+n[3] - +a[3]) <= i && Math.abs(+n[4] - +a[4]) <= i;
}
const khCfg = () => ({ aan: !0, dagen: 7, ...(S.config.get("kalherinnering") || {}) });
function khHtml() {
  const e = khCfg();
  return `<div class="pi-sec kh" style="margin-top:18px"><h4 style="margin:0 0 10px">Herinneringsmail dozen in handen</h4>
  <label class="spi-sw" for="khA"><input type="checkbox" id="khA" role="switch"${e.aan !== !1 ? " checked" : ""}><span class="spi-sw-t" aria-hidden="true"></span><b>Automatische herinnering</b></label>
  <div class="fld" style="margin-top:12px;max-width:260px"><label for="khD">Versturen</label><div class="sfx"><input id="khD" type="number" min="1" max="60" step="1" inputmode="numeric" value="${esc(String(e.dagen || 7))}"><span>dagen voor de deadline</span></div></div>
  <div id="khInfo" class="muted small" style="margin-top:8px">…</div>
  <button type="button" class="btn sm" id="khT" style="margin-top:10px">${ic("mails")}Voorbeeld naar mij</button></div>`;
}
function khInit() {
  const e = $("#khInfo");
  if (!e) return;
  let t = null;
  const n = () => {
    if (!t) {
      e.textContent = "";
      return;
    }
    const a = $("#khA").checked,
      i = Math.max(1, Math.min(60, parseInt($("#khD").value, 10) || 7)),
      s = ($("#kiT") && $("#kiT").value) || t.deadline;
    if (t.vorige) {
      e.innerHTML = `Verstuurd op ${esc(fmtDate(String(t.vorige.op).slice(0, 10)))} naar ${t.vorige.aantal} ${t.vorige.aantal === 1 ? "lid" : "leden"}.`;
      return;
    }
    if (!a) {
      e.textContent = "Er wordt geen herinnering verstuurd.";
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s || "")) {
      e.textContent = "Vul “In de bus tegen” in om de herinnering in te plannen.";
      return;
    }
    const r = new Date(s + "T12:00");
    r.setDate(r.getDate() - i);
    const o = r.toISOString().slice(0, 10);
    e.innerHTML = `Wordt verstuurd op <b>${esc(fmtDate(o))}</b> om 10u naar wie dan nog dozen in handen heeft (nu ${t.aantal} ${t.aantal === 1 ? "lid" : "leden"}).${t.zonder.length ? ` Zonder e-mailadres: ${esc(t.zonder.join(", "))}.` : ""}`;
  };
  (api("/api/mail?f=kalherinnering", { method: "POST", body: JSON.stringify({ actie: "stand" }) })
    .then((a) => {
      ((t = a), n());
    })
    .catch(() => {
      e.textContent = "";
    }),
    ["khA", "khD", "kiT"].forEach((a) => {
      const i = $("#" + a);
      i && (i.addEventListener("change", n), i.addEventListener("input", n));
    }),
    ($("#khT").onclick = async (a) => {
      const i = a.currentTarget;
      i.disabled = !0;
      try {
        const s = await api("/api/mail?f=kalherinnering", { method: "POST", body: JSON.stringify({ actie: "test" }) });
        toast("Voorbeeld verstuurd naar " + s.naar + ".");
      } catch (s) {
        toast("Lukt niet: " + (s.message || s), !0);
      }
      i.disabled = !1;
    }));
}
async function khBewaar() {
  const e = $("#khA");
  if (!e) return;
  const t = khCfg(),
    n = e.checked,
    a = Math.max(1, Math.min(60, parseInt($("#khD").value, 10) || 7));
  (t.aan === n && Number(t.dagen) === a && S.config.has("kalherinnering")) ||
    (await write("config", "kalherinnering", { aan: n, dagen: a }, { merge: !0 }),
    S.config.set("kalherinnering", { ...(S.config.get("kalherinnering") || {}), aan: n, dagen: a }));
}
const rhCfg = () => ({ aan: !0, dagen: 14, tussen: 7, ...(S.config.get("resherinnering") || {}) });
function rhHtml() {
  const e = rhCfg();
  return `<div class="pi-sec rh" style="margin-top:18px"><h4 style="margin:0 0 10px">Herinnering lange reservaties</h4>
  <label class="spi-sw" for="rhA"><input type="checkbox" id="rhA" role="switch"${e.aan !== !1 ? " checked" : ""}><span class="spi-sw-t" aria-hidden="true"></span><b>Vragen of de straat nog bedeeld wordt</b></label>
  <div class="fld" style="margin-top:12px;max-width:260px"><label for="rhD">Versturen na</label><div class="sfx"><input id="rhD" type="number" min="3" max="90" step="1" inputmode="numeric" value="${esc(String(e.dagen || 14))}"><span>dagen gereserveerd</span></div></div>
  <div id="rhInfo" class="muted small" style="margin-top:8px">…</div>
  <button type="button" class="btn sm" id="rhT" style="margin-top:10px">${ic("mails")}Voorbeeld naar mij</button></div>
  <div class="pi-sec rhw" style="margin-top:18px"><h4 style="margin:0 0 10px">Tussen twee herinneringen</h4>
  <div class="fld" style="max-width:260px"><label for="rhW">Minstens</label><div class="sfx"><input id="rhW" type="number" min="0" max="60" step="1" inputmode="numeric" value="${esc(String(e.tussen ?? 7))}"><span>dagen</span></div></div>
  <div class="muted small" style="margin-top:8px">Geldt voor beide herinneringen: de vraag over lange reservaties komt nooit vlak vóór of na de herinnering dozen in handen.</div></div>`;
}
function rhInit() {
  const e = $("#rhInfo");
  if (!e) return;
  let t = null,
    n = 0;
  const a = () => Math.max(3, Math.min(90, parseInt($("#rhD").value, 10) || 14)),
    i = () => Math.max(0, Math.min(60, parseInt($("#rhW").value, 10) || 0)),
    s = () => {
      if (!$("#rhA").checked) {
        e.textContent = "Er wordt geen herinnering verstuurd.";
        return;
      }
      const o = ++n;
      ((e.textContent = "…"),
        clearTimeout(t),
        (t = setTimeout(
          () =>
            api("/api/mail?f=resherinnering", { method: "POST", body: JSON.stringify({ actie: "stand", dagen: a(), tussen: i() }) })
              .then((l) => {
                o === n &&
                  (e.innerHTML =
                    (l.straten
                      ? `Nu ${l.straten} ${l.straten === 1 ? "straat" : "straten"} van ${l.leden} ${l.leden === 1 ? "lid" : "leden"} langer dan ${a()} dagen gereserveerd; zij krijgen de vraag om 10u.`
                      : `Niemand heeft nu een straat langer dan ${a()} dagen gereserveerd.`) +
                    (l.wacht
                      ? ` ${l.wacht} van hen ${l.wacht === 1 ? "kreeg" : "kregen"} de laatste ${i()} dagen al een herinnering en ${l.wacht === 1 ? "wacht" : "wachten"} nog.`
                      : "") +
                    " Elke reservatie krijgt maar één herinnering." +
                    (l.zonder && l.zonder.length ? ` Zonder e-mailadres: ${esc(l.zonder.join(", "))}.` : ""));
              })
              .catch(() => {
                o === n && (e.textContent = "");
              }),
          250,
        )));
    };
  (s(),
    ["rhA", "rhD", "rhW"].forEach((r) => {
      const o = $("#" + r);
      o && (o.addEventListener("change", s), o.addEventListener("input", s));
    }),
    ($("#rhT").onclick = async (r) => {
      const o = r.currentTarget;
      o.disabled = !0;
      try {
        const l = await api("/api/mail?f=resherinnering", { method: "POST", body: JSON.stringify({ actie: "test", dagen: a() }) });
        toast("Voorbeeld verstuurd naar " + l.naar + ".");
      } catch (l) {
        toast("Lukt niet: " + (l.message || l), !0);
      }
      o.disabled = !1;
    }));
}
async function rhBewaar() {
  const e = $("#rhA");
  if (!e) return;
  const t = rhCfg(),
    n = e.checked,
    a = Math.max(3, Math.min(90, parseInt($("#rhD").value, 10) || 14)),
    i = Math.max(0, Math.min(60, parseInt($("#rhW").value, 10) || 0));
  (t.aan === n && Number(t.dagen) === a && Number(t.tussen) === i && S.config.has("resherinnering")) ||
    (await write("config", "resherinnering", { aan: n, dagen: a, tussen: i }, { merge: !0 }),
    S.config.set("resherinnering", { ...(S.config.get("resherinnering") || {}), aan: n, dagen: a, tussen: i }));
}
const ADM = () => ROL === "admin";
ICON.potlood = '<path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-4-4L4 16z"/><path d="M14 6l4 4"/>';
const ADM_ROUTES = [...INST_IDS, "gebruikers"];
(ROUTES.some((e) => e[0] === "meldingen") || ROUTES.push(["meldingen", "Meldingen"]),
  (VIEWS.meldingen = () => ({
    title: "Meldingen",
    sub: "Een melding op je gsm of computer op de dag van een vergadering of activiteit",
    body() {
      !MP.srv &&
        !MP.bezig &&
        ((MP.bezig = !0),
        setTimeout(
          () =>
            mpLaad().finally(() => {
              MP.bezig = !1;
            }),
          0,
        ));
      const e = mpCfg();
      return `<div class="panel mp-eigen"><div class="panel-h"><h2>Dit toestel</h2></div><div class="panel-b" id="mpToestel">${mpToestelHtml()}</div></div>`;
    },
  })));
for (const e of ADM_ROUTES) {
  const t = VIEWS[e];
  if (!t) continue;
  const n = function () {
    return ADM()
      ? t.apply(this, arguments)
      : {
          title: "Instellingen",
          body() {
            return `<div class="panel"><div class="panel-b"><p style="margin:0 0 12px">De instellingen zijn enkel toegankelijk voor de administrator.</p><a class="btn" href="#meldingen">${ic("bel")}Meldingen</a></div></div>`;
          },
        };
  };
  (Object.assign(n, t),
    t.after &&
      (n.after = function () {
        if (ADM()) return t.after.apply(this, arguments);
      }),
    (VIEWS[e] = n));
}
const admKlas = () => {
  (document.body.classList.toggle("niet-admin", !ADM()), (document.body.dataset.rol = ROL || ""));
};
{
  const e = render;
  render = function () {
    return (admKlas(), e.apply(this, arguments));
  };
}
{
  const e = renderBody;
  renderBody = function () {
    return (admKlas(), e.apply(this, arguments));
  };
}
const ROL_VERBORGEN = { lezer: ["mails", "verwerken"], boekhouder: ["mails"] },
  rolVerbergt = (e) => (ROL_VERBORGEN[ROL] || []).includes(e);
for (const e of ["mails", "verwerken"]) {
  const t = VIEWS[e];
  if (!t) continue;
  const n = function () {
    return rolVerbergt(e)
      ? {
          title: "Geen toegang",
          body() {
            return '<div class="panel"><div class="panel-b"><p style="margin:0">Dit onderdeel is niet beschikbaar voor jouw profiel.</p></div></div>';
          },
        }
      : t.apply(this, arguments);
  };
  (Object.assign(n, t),
    t.after &&
      (n.after = function () {
        if (!rolVerbergt(e)) return t.after.apply(this, arguments);
      }),
    (VIEWS[e] = n));
}
document.addEventListener(
  "click",
  (e) => {
    if (ADM()) return;
    e.target.closest(
      '[data-act="finInst"],[data-act="puntInst"],[data-act="bkInst"],[data-act="kfInst"],[data-act="ledenInst"],[data-fc="instel"],[data-spi="open"],[data-ink="instel"],a[href="#instellingen"],[aria-label^="Instellingen"],[aria-label^="Financiële instellingen"]',
    ) && (e.preventDefault(), e.stopImmediatePropagation(), toast("De instellingen zijn enkel toegankelijk voor de administrator.", !0));
  },
  !0,
);
const adresVolledig = (e) => (
    (e = String(e || "").trim()),
    /[A-Za-zÀ-ÿ]{2,}/.test(e) &&
      /\b[1-9]\d{3}\s+[A-Za-zÀ-ÿ'’][A-Za-zÀ-ÿ'’ .\-]+/.test(e) &&
      /[A-Za-zÀ-ÿ.]\s*\d+\s*[A-Za-z]?\b(?=.*\b[1-9]\d{3}\b)/.test(e)
  ),
  mailOk = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(e || "").trim()),
  ADRES_FOUT = "Vul een volledig adres in: straat, huisnummer, postcode en gemeente (bv. Kerkstraat 12, 9300 Aalst).";
{
  const e = readLid;
  readLid = function () {
    const t = e.apply(this, arguments);
    if (!t) return t;
    const n = $("#lidErr");
    if (t.geenLid) return t;
    if (!adresVolledig(t.adres)) {
      n.textContent = ADRES_FOUT;
      const a = $("#adres");
      return (a && a.focus(), null);
    }
    if (!mailOk(t.email)) {
      n.textContent = "Vul een geldig e-mailadres in.";
      const a = $("#email");
      return (a && a.focus(), null);
    }
    return t;
  };
}
{
  const e = lidForm;
  lidForm = function () {
    return String(e.apply(this, arguments)).replace(">Adres</label>", ">Adres *</label>").replace(">E-mail</label>", ">E-mail *</label>");
  };
}
{
  const e = sponsorForm;
  sponsorForm = function (t, n) {
    e(t, n);
    const a = $("#spOk");
    if (!a) return;
    for (const [s, r] of [
      ["sA", "Adres *"],
      ["sE", "E-mail *"],
    ]) {
      const o = document.querySelector(`label[for="${s}"]`);
      o && (o.textContent = r);
    }
    const i = a.onclick;
    a.onclick = function (s) {
      const r = $("#spErr"),
        o = $("#sA"),
        l = $("#sE");
      if (o && !adresVolledig(o.value)) {
        ((r.textContent = ADRES_FOUT), o.focus());
        return;
      }
      if (l && !mailOk(l.value)) {
        ((r.textContent = "Vul een geldig e-mailadres in."), l.focus());
        return;
      }
      return i && i.call(this, s);
    };
  };
}
{
  const e = kaNieuw;
  kaNieuw = function () {
    e.apply(this, arguments);
    const t = $("#kaOk");
    if (!t) return;
    const n = t.onclick;
    t.onclick = function (a) {
      const i = $("#kaA");
      if (i && !adresVolledig(i.value)) {
        (($("#kaErr").textContent = ADRES_FOUT), i.focus());
        return;
      }
      return n && n.call(this, a);
    };
  };
}
{
  const e = nieuwLid;
  nieuwLid = function () {
    e.apply(this, arguments);
    const t = $("#lidOk");
    if (!t) return;
    const n = t.onclick;
    t.onclick = function (a) {
      const i = String(($("#email") || {}).value || "")
          .trim()
          .toLowerCase(),
        s = $("#geenLid") && $("#geenLid").checked,
        r =
          i &&
          !s &&
          [...S.leden.values()].find(
            (o) =>
              String(o.email || "")
                .trim()
                .toLowerCase() === i && !o.geenLid,
          );
      if (r) {
        $("#lidErr").textContent = `Dit e-mailadres hoort al bij ${naamVol(r)}.`;
        return;
      }
      return n && n.call(this, a);
    };
  };
}
{
  const e = VIEWS.leden;
  if (e) {
    const t = function () {
      const n = e.apply(this, arguments);
      return (
        n &&
          typeof n.actions == "string" &&
          (n.actions = n.actions.replace(
            /(href="\/inschrijven"[^>]*>[\s\S]*?Inschrijfpagina)(<\/a>)/,
            '$1<span class="spi-dot open" title="Inschrijfpagina open" aria-label="open"></span>$2',
          )),
        n
      );
    };
    (Object.assign(t, e), (VIEWS.leden = t));
  }
}
{
  const e = readLid;
  readLid = function () {
    const t = e.apply(this, arguments);
    if (!t) return t;
    if (String(t.categorie || "") === "Erewacht" && /@zonezuidoost\.be\s*$/i.test(String(t.email || ""))) {
      const n = $("#lidErr");
      n && (n.textContent = "Een lid van de erewacht mag geen e-mailadres van @zonezuidoost.be hebben. Vul een privé-adres in.");
      const a = $('#fLid [name="email"]');
      return (a && a.focus(), null);
    }
    return t;
  };
}
const nsCfg = () => ((S.config && S.config.get("nastuur")) || {}).regels || {},
  nsLaatst = (e) =>
    [...(S.mailings || new Map()).values()]
      .filter((t) => t.sjabloonId === e && !/^Losse|^Nagestuurd/.test(t.groep || ""))
      .sort((t, n) => String(n.datum || "").localeCompare(String(t.datum || "")))[0] || null;
function nsNieuwe(e, t = !0) {
  const n = nsLaatst(e);
  if (!n) return [];
  const a = mlGeblok(),
    i = (groepen().find((r) => r.id === "alle") || { list: [] }).list,
    s = new Set(
      [...S.leden.values()]
        .filter(
          (r) =>
            !r.geenLid &&
            r.email &&
            String(r.aangemeld || "") > String(n.datum) &&
            !(r.nastuur && r.nastuur[e]) &&
            !a[String(r.email).trim().toLowerCase()] &&
            (t == null || nsBetaald(r) === t),
        )
        .map((r) => r.id),
    );
  return i.filter((r) => s.has(r.lidId));
}
function nsBetaald(e) {
  if (e.betaling && e.betaling.status === "SUCCEEDED") return !0;
  const t = ctx().rows.get(e.id);
  return !!t && (t.lg.ok || !(t.bedrag > 0));
}
function mlNastuurUI() {
  const e = MAIL;
  if (!e || !e.tplId || !canWrite) return "";
  const t = nsCfg()[e.tplId],
    n = nsLaatst(e.tplId);
  if (!n && !t) return "";
  const a = todayISO(),
    i = t && t.tot >= a,
    s = nsNieuwe(e.tplId),
    r = nsNieuwe(e.tplId, !1),
    o =
      (t && t.tot) ||
      (() => {
        const l = typeof mlAgendaItems == "function" ? mlAgendaItems() : [];
        return l.length ? l[l.length - 1].datum : new Date(Date.now() + 90 * 864e5).toISOString().slice(0, 10);
      })();
  return `<div class="panel"><div class="panel-h"><h2>Nieuwe leden</h2>${i ? '<span class="grow"></span><span class="pill ok">Aan</span>' : ""}</div><div class="panel-b stack" style="gap:10px">
    <p class="muted small" style="margin:0">${n ? `Deze mail werd verstuurd op ${esc(fmtDate(String(n.datum).slice(0, 10)))} naar ${esc(n.groep || "")}.` : ""} Schrijft er zich daarna een lid in en is zijn lidgeld ontvangen, dan krijg je een melding op het dashboard met een knop om deze mail te sturen.</p>
    <label class="sp-nat"><input type="checkbox" id="nsAan"${i ? " checked" : ""}><span><b>Melding op het dashboard voor nieuwe leden</b><small>Tot en met <input type="date" id="nsTot" value="${esc(o)}" style="font:inherit;padding:2px 6px;border:1px solid var(--line-strong);border-radius:6px;background:var(--surface);color:var(--ink)">.</small></span></label>
    ${t && t.sinds ? `<div class="muted small">Versie van ${esc(fmtDate(String(t.sinds).slice(0, 10)))}${t.door ? " door " + esc(t.door) : ""}.</div>` : ""}
    ${
      s.length
        ? `<div class="note info" style="margin:0"><b>${s.length} ${s.length === 1 ? "nieuw lid kreeg" : "nieuwe leden kregen"} deze mail nog niet:</b> ${s
            .slice(0, 8)
            .map((l) => esc(l.label))
            .join(
              ", ",
            )}${s.length > 8 ? " …" : ""}<div style="margin-top:8px"><button class="btn sm primary" data-ns="nu">Nu naar ${s.length === 1 ? "hem of haar" : "hen"} sturen</button></div></div>`
        : n && !r.length
          ? '<div class="muted small">Alle leden die zich na het versturen inschreven, kregen deze mail al.</div>'
          : ""
    }
    ${
      r.length
        ? `<div class="muted small"><b>Wacht op lidgeld:</b> ${r
            .slice(0, 8)
            .map((l) => esc(l.label))
            .join(", ")}${r.length > 8 ? " …" : ""}</div>`
        : ""
    }
  </div></div>`;
}
async function nsBewaar(e) {
  const t = MAIL,
    n = (S.config && S.config.get("nastuur")) || {},
    a = { ...(n.regels || {}) };
  if (e) {
    const s = { voornaam: "@@VOORNAAM@@", naam: "@@NAAM@@", email: "", lidId: "@@LIDID@@", bedrag: "", mededeling: "", label: "" };
    a[t.tplId] = {
      naam: t.naam || "",
      onderwerp: vul(t.onderwerp, s),
      html: mailHtml(s, t),
      tot: ($("#nsTot") || {}).value || todayISO(),
      na: String((nsLaatst(t.tplId) || {}).datum || ""),
      sinds: new Date().toISOString(),
      door: ME_NAME || "",
    };
  } else delete a[t.tplId];
  const i = { ...stripId(n), regels: a };
  (S.config.set("nastuur", { ...i, id: "nastuur" }),
    await write("config", "nastuur", i),
    toast(
      e
        ? "Je krijgt een melding op het dashboard voor nieuwe leden tot " + fmtDate(a[t.tplId].tot) + "."
        : "Melding voor nieuwe leden staat uit.",
    ),
    renderBody());
}
(document.addEventListener("change", (e) => {
  e.target.id === "nsAan" ? nsBewaar(e.target.checked) : e.target.id === "nsTot" && $("#nsAan") && $("#nsAan").checked && nsBewaar(!0);
}),
  document.addEventListener("click", (e) => {
    if (!e.target.closest('[data-ns="nu"]')) return;
    e.preventDefault();
    const n = MAIL,
      a = nsNieuwe(n.tplId);
    a.length &&
      confirmBox(
        `<b>${esc(n.naam || "Deze mail")}</b> nu sturen naar ${a.length} ${a.length === 1 ? "nieuw lid" : "nieuwe leden"}?<br><small class="muted">${a.map((i) => esc(i.label)).join(", ")}</small>`,
        "Versturen",
        async () => {
          const i = mlId(),
            s = await mailVerstuur(
              a.map((o) => mailBericht(o, n)),
              "",
              { mid: i },
            ),
            r = new Date().toISOString();
          for (const o of a) {
            const l = S.leden.get(o.lidId);
            l && (await write("leden", l.id, { ...stripId(l), nastuur: { ...(l.nastuur || {}), [n.tplId]: r } }));
          }
          try {
            await write("mailings", i, {
              datum: r,
              onderwerp: vul(n.onderwerp, {}),
              sjabloon: n.naam || "",
              sjabloonId: n.tplId || "",
              groep: "Nagestuurd naar nieuwe leden",
              aantal: a.length,
              ok: s.ok,
              fout: s.fout.slice(0, 200),
              ...(s.wachtrij ? { wachtrij: s.wachtrij, bezig: !0 } : {}),
              door: ME ? ME.email : "",
            });
          } catch {}
          renderBody();
        },
      );
  }));
function nsBetaaldOp(e) {
  const t = e.jl || {};
  return e.lg && e.lg.boeking && e.lg.boeking.datum
    ? String(e.lg.boeking.datum)
    : t.lidgeld === "OK" && t.lidgeldOp
      ? String(t.lidgeldOp)
      : "";
}
function nsLaat(e) {
  const t = nsLaatst(e);
  if (!t || !/lidgeld in orde/i.test(t.groep || "")) return [];
  const n = String(t.datum).slice(0, 10),
    a = mlGeblok(),
    i = ctx(),
    s = (groepen().find((o) => o.id === "alle") || { list: [] }).list,
    r = new Set(
      i.leden
        .map((o) => i.rows.get(o.id))
        .filter(
          (o) =>
            o &&
            o.lg &&
            o.lg.ok &&
            !o.lid.geenLid &&
            o.lid.email &&
            !(String(o.lid.aangemeld || "") > String(t.datum)) &&
            !(o.lid.nastuur && o.lid.nastuur[e]) &&
            !a[String(o.lid.email).trim().toLowerCase()] &&
            nsBetaaldOp(o).slice(0, 10) > n,
        )
        .map((o) => o.lid.id),
    );
  return s.filter((o) => r.has(o.lidId));
}
const nsLijst = (e, t) => (t === "laat" ? nsLaat(e) : nsNieuwe(e, !0)),
  nsRij = (e, t, n) =>
    `<div class="nm-i has-go ns-rij" data-act="toonLid" data-id="${esc(t.lidId)}" role="button" tabindex="0"><b>${esc(t.label)}</b><button type="button" class="nm-go ns-een" data-nsd-een="${esc(e)}" data-soort="${n}" data-lid="${esc(t.lidId)}" title="Mail nu naar ${esc(t.label)} sturen" aria-label="Mail nu naar ${esc(t.label)} sturen">${ic("mails")}</button></div>`;
function nsDash() {
  if (!canWrite) return "";
  const e = todayISO();
  let t = "";
  for (const [n, a] of Object.entries(nsCfg())) {
    if (!a || !a.html || !(String(a.tot || "") >= e)) continue;
    const i = nsLaat(n);
    i.length &&
      (t += `<div class="nmeld" role="status" data-nsd="${esc(n)}"><span class="nm-ic">${ic("geld")}</span><div class="nm-body"><b>${esc(a.naam || "Uitnodiging")} nog niet ontvangen</b>
    <div class="nm-l ns-r">${i
      .slice(0, 8)
      .map((r) => nsRij(n, r, "laat"))
      .join(
        "",
      )}${i.length > 8 ? `<span class="nm-more">+${i.length - 8} meer</span>` : ""}${i.length > 1 ? `<button type="button" class="nm-btn ns-b" data-nsd-stuur="${esc(n)}" data-soort="laat">${ic("mails")}Naar iedereen</button>` : ""}</div></div></div>`);
    const s = nsNieuwe(n, !0);
    s.length &&
      (t += `<div class="nmeld" role="status" data-nsd="${esc(n)}"><span class="nm-ic">${ic("lidplus")}</span><div class="nm-body"><b>${esc(a.naam || "Uitnodiging")} nog niet ontvangen</b>
    <div class="nm-l ns-r">${s
      .slice(0, 8)
      .map((r) => nsRij(n, r, ""))
      .join(
        "",
      )}${s.length > 8 ? `<span class="nm-more">+${s.length - 8} meer</span>` : ""}${s.length > 1 ? `<button type="button" class="nm-btn ns-b" data-nsd-stuur="${esc(n)}">${ic("mails")}Naar iedereen</button>` : ""}</div></div></div>`);
  }
  return t;
}
async function nsStuurSnapshot(e, t, n) {
  const a = nsCfg()[e],
    i = nsLijst(e, t).filter((s) => !n || s.lidId === n);
  !a ||
    !i.length ||
    confirmBox(
      `<b>${esc(a.naam || "Deze mail")}</b> nu sturen naar ${i.length} ${i.length === 1 ? "lid" : "leden"}?<br><small class="muted">${i.map((s) => esc(s.label)).join(", ")}</small>`,
      "Versturen",
      async () => {
        const s = i.map((d) => {
            const c = S.leden.get(d.lidId) || {},
              u = c.voornaam || "",
              p = [c.voornaam, c.naam].filter(Boolean).join(" "),
              m = (f, g) =>
                String(f || "")
                  .split("%40%40LIDID%40%40")
                  .join(encodeURIComponent(d.lidId))
                  .split("@@LIDID@@")
                  .join(encodeURIComponent(d.lidId))
                  .split("@@VOORNAAM@@")
                  .join(g ? esc(u) : u)
                  .split("@@NAAM@@")
                  .join(g ? esc(p) : p)
                  .replace(/Dag\s+!/g, "Hallo!");
            return { aan: d.email, aanNaam: d.label || p, onderwerp: m(a.onderwerp, !1), html: m(a.html, !0) };
          }),
          r = mlId(),
          o = await mailVerstuur(s, "", { mid: r }),
          l = new Date().toISOString();
        for (const d of i) {
          const c = S.leden.get(d.lidId);
          c && (await write("leden", c.id, { ...stripId(c), nastuur: { ...(c.nastuur || {}), [e]: l } }));
        }
        try {
          await write("mailings", r, {
            datum: l,
            onderwerp: s[0].onderwerp,
            sjabloon: a.naam || "",
            sjabloonId: e,
            groep: t === "laat" ? "Nagestuurd na ontvangst lidgeld" : "Nagestuurd naar nieuwe leden",
            aantal: i.length,
            ok: o.ok,
            fout: o.fout.slice(0, 200),
            ...(o.wachtrij ? { wachtrij: o.wachtrij, bezig: !0 } : {}),
            door: ME ? ME.email : "",
          });
        } catch {}
        (toast(o.ok ? "Verstuurd naar " + o.ok + (o.ok === 1 ? " lid." : " leden.") : "Versturen mislukt.", !o.ok), renderBody());
      },
    );
}
(document.addEventListener(
  "click",
  (e) => {
    const t = e.target.closest("[data-nsd-een]");
    t && (e.preventDefault(), e.stopPropagation(), nsStuurSnapshot(t.dataset.nsdEen, t.dataset.soort || "", t.dataset.lid));
  },
  !0,
),
  document.addEventListener(
    "click",
    (e) => {
      const t = e.target.closest("[data-nsd-stuur]");
      t && (e.preventDefault(), e.stopPropagation(), nsStuurSnapshot(t.dataset.nsdStuur, t.dataset.soort || ""));
    },
    !0,
  ),
  viewHook("dashboard", { voor: () => nsDash() }));
let NS_BEZIG = !1;
const NS_LAATST = {};
async function nsBijwerken() {
  if (NS_BEZIG || ROL_ECHT !== "admin" || !canWrite || typeof mlVanTpl != "function") return;
  const e = (S.config && S.config.get("nastuur")) || {},
    t = e.regels || {},
    n = { voornaam: "@@VOORNAAM@@", naam: "@@NAAM@@", email: "", lidId: "@@LIDID@@", bedrag: "", mededeling: "", label: "" };
  let a = !1;
  const i = { ...t };
  for (const [s, r] of Object.entries(t)) {
    const o = S.templates.get(s);
    if (!o || !(r.tot >= todayISO())) continue;
    let l, d, c;
    try {
      ((l = mlVanTpl(o)), (d = mailHtml(n, l)), (c = vul(l.onderwerp, n)));
    } catch {
      continue;
    }
    d &&
      (d !== r.html || c !== r.onderwerp) &&
      !(NS_LAATST[s] > Date.now() - 6e5) &&
      ((NS_LAATST[s] = Date.now()),
      (i[s] = {
        ...r,
        naam: l.naam || r.naam,
        onderwerp: c,
        html: d,
        sinds: new Date().toISOString(),
        door: "automatisch (agenda bijgewerkt)",
      }),
      (a = !0));
  }
  if (a) {
    NS_BEZIG = !0;
    try {
      const s = { ...stripId(e), regels: i };
      (S.config.set("nastuur", { ...s, id: "nastuur" }), await write("config", "nastuur", s));
    } catch {
    } finally {
      NS_BEZIG = !1;
    }
  }
}
appInterval(() => {
  (typeof loaded < "u" && typeof COLS < "u" && loaded.size < COLS.length) || nsBijwerken();
}, 2e4);
{
  const e = document.createElement("style");
  ((e.textContent =
    ".nmeld .ns-s{display:block;font-size:13px;color:inherit;opacity:.75;margin:1px 0 8px}.nmeld[data-nsd] .nm-body{flex:1;min-width:0}.nm-l.ns-r{display:flex!important;flex-wrap:wrap;align-items:center;width:100%}.nm-l.ns-r .ns-b{margin-left:auto}.nm-l.ns-r>.ns-rij{cursor:pointer}.nm-l.ns-r>.ns-rij>.ns-een{cursor:pointer;font:inherit}.nm-l.ns-r>.ns-rij>.ns-een:hover,.nm-l.ns-r>.ns-rij>.ns-een:focus-visible{border-color:var(--vb-ink)}@media(max-width:760px){.nm-l.ns-r .ns-b{margin-left:0;width:100%;justify-content:center}}"),
    document.head.appendChild(e));
}

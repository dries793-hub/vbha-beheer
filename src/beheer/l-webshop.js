const shPlan = (a) => {
    const t = new Date(a),
      s = (l) => String(l).padStart(2, "0");
    return `${s(t.getDate())}/${s(t.getMonth() + 1)} ${s(t.getHours())}u${t.getMinutes() ? s(t.getMinutes()) : ""}`;
  },
  shOrders = () => [...S.shop_orders.values()].sort((a, t) => String(t.aangemeld || "").localeCompare(String(a.aangemeld || ""))),
  shOpen = (a) => !["afgehaald", "verzonden", "geannuleerd"].includes(a.status);
VIEWS.webshop = () => ({
  title: "Webshop",
  sub: "Webshop van de Vriendenkring",
  actions: `<a class="btn" href="/shop" target="_blank" rel="noopener">${ic("link")}Webshop<span class="fu-dot ${shCfg().open !== !1 ? "open" : ""}" title="${shCfg().open !== !1 ? "Webshop open" : "Webshop gesloten"}"></span></a>${shAdm() ? `<button class="btn primary" data-sh="nieuwItem">${ic("plus")}Artikel</button><button class="btn iconbtn" data-sh="inst" aria-label="Instellingen webshop" title="Instellingen webshop">${ic("instellingen")}</button>` : ""}`,
  body() {
    const a = shOrders(),
      t = a.filter(shOpen);
    return (
      `<div class="ka-tabs" role="tablist"><button type="button" data-sh="tab" data-v="best" class="${SH.tab === "best" ? "on" : ""}">Bestellingen${t.length ? ` <span class="bt-n">${t.length}</span>` : ""}</button><button type="button" data-sh="tab" data-v="art" class="${SH.tab === "art" ? "on" : ""}">Artikelen</button></div>` +
      (SH.tab === "art" ? shArtikelen() : shBestellingen(a))
    );
  },
});
function shBestellingen(a) {
  const t = String(new Date().getFullYear()),
    s = a.filter((e) => String(e.jaar) === t && e.status !== "geannuleerd"),
    l = a.filter((e) => !e.betaald && e.status !== "geannuleerd"),
    p = a.filter((e) => e.betaald && e.levering === "post" && !["verzonden", "geannuleerd"].includes(e.status)),
    c = a.filter((e) => e.levering === "afhalen" && !["afgehaald", "geannuleerd"].includes(e.status)),
    o = norm(SH.q);
  let i = SH.filter === "open" ? a.filter(shOpen) : a;
  return (
    o &&
      (i = i.filter((e) =>
        norm(
          [
            e.nr,
            e.klant && e.klant.naam,
            e.klant && e.klant.voornaam,
            e.klant && e.klant.email,
            (e.items || []).map((n) => n.naam).join(" "),
          ].join(" "),
        ).includes(o),
      )),
    `<div class="tiles"><div class="tile hero"><span class="lbl">Omzet ${t}</span><span class="val">${shEur(s.filter((e) => e.betaald).reduce((e, n) => e + (Number(n.totaal) || 0), 0))}</span></div>
    <div class="tile"><span class="lbl">Nog te betalen</span><span class="val">${l.length}</span></div>
    <div class="tile"><span class="lbl">Te verzenden</span><span class="val">${p.length}</span></div>
    <div class="tile"><span class="lbl">Af te halen</span><span class="val">${c.length}</span></div></div>
  <div class="panel"><div class="panel-b uni-zoekrij"><div class="search">${ic("search")}<input id="shQ" data-shq placeholder="Zoeken" value="${esc(SH.q)}"></div><div class="seg"><button type="button" class="${SH.filter === "open" ? "on" : ""}" data-sh="filter" data-v="open">Open</button><button type="button" class="${SH.filter === "alle" ? "on" : ""}" data-sh="filter" data-v="alle">Alle</button></div></div>
   <div class="mlist altijd" role="list">${
     i
       .map((e) => {
         const [n, r] = SH_ST[e.status] || ["neutral", e.status],
           d = (e.items || []).reduce((h, u) => h + u.aantal, 0);
         return `<button type="button" class="ml-row" role="listitem" data-act="shToon" data-id="${esc(e.id)}"><span class="ml-m"><span class="ml-n"><b>${esc(e.klant ? e.klant.voornaam + " " + e.klant.naam : "")}</b></span><span class="ml-s">${esc(e.nr)} · ${d} ${d === 1 ? "stuk" : "stuks"} · ${e.levering === "post" ? "verzenden" : "afhalen"} · ${e.betaald ? "betaald" : e.betaalwijze === "cash" ? "cash bij afhalen" : e.betaalwijze === "bancontact" ? "Bancontact bezig" : "overschrijving"}</span></span><span class="ml-amt">${shEur(e.totaal)}</span><span class="pill ${n}">${r}</span><span class="ml-chev" aria-hidden="true">›</span></button>`;
       })
       .join("") || `<div class="empty">${SH.filter === "open" ? "Geen open bestellingen." : "Nog geen bestellingen."}</div>`
   }</div></div>`
  );
}
function shArtikelen() {
  const a = shItems();
  return `<div class="panel"><div class="mlist altijd" role="list">${a.map((t, s) => `<div class="sh-artw" role="listitem" data-id="${esc(t.id)}">${shAdm() && a.length > 1 ? '<span class="sh-grip" data-shgrip title="Versleep om de volgorde te wijzigen" aria-label="Verslepen"><svg viewBox="0 0 10 16" aria-hidden="true"><circle cx="2.5" cy="3" r="1.4"/><circle cx="7.5" cy="3" r="1.4"/><circle cx="2.5" cy="8" r="1.4"/><circle cx="7.5" cy="8" r="1.4"/><circle cx="2.5" cy="13" r="1.4"/><circle cx="7.5" cy="13" r="1.4"/></svg></span>' : ""}<button type="button" class="ml-row sh-art" data-sh="item" data-id="${esc(t.id)}"><span class="sh-th" style="background-image:url('${shImg(t.hoofd || (t.afbeeldingen || [])[0])}')"></span><span class="ml-m"><span class="ml-n"><b>${esc(t.naam)}</b>${shZicht(t) ? "" : t.actiefVanaf ? ` <span class="pill info">vanaf ${esc(shPlan(t.actiefVanaf))}</span>` : ' <span class="pill neutral">verborgen</span>'}</span><span class="ml-s">${(t.afbeeldingen || []).length} ${(t.afbeeldingen || []).length === 1 ? "foto" : "foto's"} · ${Number(t.gewicht) || 0} g${t.voorraad !== "" && t.voorraad != null ? ` · voorraad ${t.voorraad}` : ""}</span></span><span class="ml-amt">${shEur(t.prijs)}</span><span class="ml-chev" aria-hidden="true">›</span></button></div>`).join("") || `<div class="empty">Nog geen artikelen. ${shAdm() ? "Klik op <b>Artikel</b> om er een toe te voegen." : ""}</div>`}</div></div>`;
}
(document.addEventListener("input", (a) => {
  if (a.target.matches("[data-shq]")) {
    SH.q = a.target.value;
    const t = a.target.selectionStart;
    renderBody();
    const s = $("#shQ");
    if (s) {
      s.focus();
      try {
        s.setSelectionRange(t, t);
      } catch {}
    }
  }
}),
  document.addEventListener("pointerdown", (a) => {
    const t = a.target.closest("[data-shgrip]");
    if (!t || !shAdm()) return;
    const s = t.closest(".sh-artw"),
      l = s && s.parentElement;
    if (!l) return;
    (a.preventDefault(), t.setPointerCapture(a.pointerId), s.classList.add("sh-sleep"));
    const p = $$(".sh-artw", l)
        .map((i) => i.dataset.id)
        .join(),
      c = (i) => {
        const e = i.clientY,
          n = $$(".sh-artw", l).find((r) => r !== s && e < r.getBoundingClientRect().top + r.getBoundingClientRect().height / 2) || null;
        (n ? s.nextElementSibling !== n : l.lastElementChild !== s) && l.insertBefore(s, n);
      },
      o = async () => {
        (t.removeEventListener("pointermove", c),
          t.removeEventListener("pointerup", o),
          t.removeEventListener("pointercancel", o),
          s.classList.remove("sh-sleep"));
        const i = $$(".sh-artw", l).map((e) => e.dataset.id);
        if (i.join() !== p) {
          try {
            for (let e = 0; e < i.length; e++) {
              const n = S.shop_items.get(i[e]);
              if (!n || Number(n.volgorde) === e) continue;
              const { id: r, ...d } = n;
              (S.shop_items.set(r, { ...n, volgorde: e }), await write("shop_items", r, { ...d, volgorde: e }));
            }
            toast("Volgorde bewaard.");
          } catch (e) {
            toast(e.message, !0);
          }
          renderBody();
        }
      };
    (t.addEventListener("pointermove", c), t.addEventListener("pointerup", o), t.addEventListener("pointercancel", o));
  }));
{
  const a = document.createElement("style");
  ((a.textContent = `.sh-artw{display:flex;align-items:stretch;border-bottom:1px solid var(--line);background:var(--surface)}.sh-artw:last-child{border-bottom:0}.sh-artw>.sh-art{flex:1;min-width:0;border-bottom:0!important}
.sh-grip{display:flex;align-items:center;justify-content:center;width:30px;margin-left:6px;color:var(--muted);cursor:grab;touch-action:none;user-select:none}.sh-grip svg{width:10px;height:16px;fill:currentColor}.sh-grip:hover{color:var(--ink)}
.sh-artw.sh-sleep{position:relative;z-index:2;box-shadow:0 6px 18px rgba(0,0,0,.15);border-radius:8px}.sh-artw.sh-sleep .sh-grip{cursor:grabbing;color:var(--ink)}`),
    document.head.appendChild(a));
}
{
  const a = document.createElement("style");
  ((a.textContent = ".sh-van{display:flex;gap:8px;align-items:center}.sh-van #shVanU{width:84px;text-align:center}"),
    document.head.appendChild(a));
}

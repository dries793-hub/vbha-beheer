const SO_K = [
    ["facebook", "Facebook"],
    ["instagram", "Instagram"],
    ["website", "Website"],
  ],
  SO_ST = {
    concept: ["neutral", "Concept"],
    gepland: ["info", "Gepland"],
    bezig: ["warn", "Bezig…"],
    gepubliceerd: ["ok", "Gepubliceerd"],
    deels: ["warn", "Deels gelukt"],
    fout: ["nok", "Mislukt"],
  };
async function soApi(e) {
  return api("/api/mail?f=social", { method: "POST", body: JSON.stringify(e) });
}
async function soLaad() {
  if (!SOC.laden) {
    SOC.laden = !0;
    try {
      const e = await soApi({ actie: "lijst" });
      ((SOC.posts = e.posts),
        (SOC.kop = e.koppeling || {}),
        SOC.ed && !SOC.ed.id && !SOC.ed.tekst && !SOC.ed.fotos.length && (SOC.ed = soLeeg()));
    } catch (e) {
      ((SOC.posts = []), toast(e.message, !0));
    }
    ((SOC.laden = !1), route() === "social" && renderBody());
  }
}
const soDt = (e) =>
    new Date(e).toLocaleString("nl-BE", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }),
  soLokaal = (e) => {
    const t = e ? new Date(e) : new Date(Date.now() + 36e5);
    return (t.setSeconds(0, 0), new Date(t - t.getTimezoneOffset() * 6e4).toISOString().slice(0, 16));
  };
function soKan(e, t, o) {
  const i = e.kanalen[t],
    l = t === "website" || SOC.kop[t];
  return `<button type="button" class="so-k${i ? " on" : ""}" data-sok="${t}" aria-pressed="${i}"${canWrite ? "" : " disabled"}>${ic(t)}<span>${o}</span>${l ? "" : "<small>niet gekoppeld</small>"}</button>`;
}
function soPost(e) {
  const t = e.data,
    [o, i] = SO_ST[e.status] || ["neutral", e.status],
    l = t.resultaten || {},
    n = SO_K.filter(([a]) => t.kanalen && t.kanalen[a]),
    s = (t.fotos || [])[0];
  return `<div class="so-p"><div class="so-th">${s && s.url ? `<img src="${esc(s.url)}" alt="" loading="lazy">` : `<span>${ic("mails")}</span>`}${(t.fotos || []).length > 1 ? `<b>${t.fotos.length}</b>` : ""}</div>
   <div class="so-m"><div class="so-t">${esc(t.titel || soKop(t.tekst) || "(geen tekst)")}</div>
    <div class="so-s"><span class="pill ${o}">${i}</span>${e.status === "gepland" && e.plan ? `<span>${esc(soDt(e.plan))}</span>` : t.gepubliceerd ? `<span>${esc(soDt(t.gepubliceerd))}</span>` : ""}
     <span class="so-cs">${n
       .map(([a, d]) => {
         const r = l[a];
         return r && r.ok && r.url
           ? `<a class="so-c ok" href="${esc(r.url)}" target="_blank" rel="noopener" title="Bekijken op ${d}">${ic(a)}</a>`
           : `<span class="so-c${r ? (r.ok ? " ok" : " nok") : ""}" title="${esc(d + (r && !r.ok ? ": " + r.fout : ""))}">${ic(a)}</span>`;
       })
       .join("")}</span></div>
    ${
      n.some(([a]) => l[a] && !l[a].ok)
        ? `<div class="so-f">${n
            .filter(([a]) => l[a] && !l[a].ok)
            .map(([a, d]) => `${d}: ${esc(l[a].fout)}`)
            .join("<br>")}</div>`
        : ""
    }</div>
   ${canWrite ? `<div class="so-a">${["concept", "gepland", "fout", "deels"].includes(e.status) ? `<button type="button" class="btn sm ghost" data-soa="bewerk" data-id="${esc(e.id)}">Bewerken</button>` : ""}${["fout", "deels"].includes(e.status) ? `<button type="button" class="btn sm" data-soa="nu" data-id="${esc(e.id)}">Opnieuw</button>` : e.status === "concept" || e.status === "gepland" ? `<button type="button" class="btn sm" data-soa="nu" data-id="${esc(e.id)}">Nu publiceren</button>` : ""}${e.status !== "bezig" ? `<button type="button" class="iconbtn" data-soa="weg" data-id="${esc(e.id)}" title="Verwijderen" aria-label="Verwijderen">${ic("prul")}</button>` : ""}</div>` : ""}</div>`;
}
VIEWS.social = () => ({
  title: "Sociale media",
  body() {
    if (recht("social") === "geen") return '<div class="panel"><div class="empty">Dit onderdeel is niet beschikbaar.</div></div>';
    if (!SOC.posts) return (soLaad(), '<div class="laad" role="status"><span class="lader-c"></span><span class="sr">Laden</span></div>');
    const e = SOC.ed || (SOC.ed = soLeeg()),
      t = canWrite && !SOC.busy ? "" : " disabled",
      o = e.kanalen.instagram,
      i = e.tekst.length,
      l = SOC.posts,
      n = [
        [
          "Gepland",
          l.filter((s) => s.status === "gepland" || s.status === "bezig").sort((s, a) => String(s.plan).localeCompare(String(a.plan))),
        ],
        ["Concepten en fouten", l.filter((s) => ["concept", "fout", "deels"].includes(s.status))],
        ["Gepubliceerd", l.filter((s) => s.status === "gepubliceerd")],
      ];
    return `<div class="grid g2 so-g" style="align-items:start">
  <div class="panel"><div class="panel-h"><h2>${e.id ? "Post bewerken" : "Nieuwe post"}</h2><span class="grow"></span>${e.id ? '<button type="button" class="btn sm ghost" data-soa="nieuw">Nieuwe post</button>' : ""}</div><div class="panel-b stack">
   <div class="so-ks">${SO_K.map(([s, a]) => soKan(e, s, a)).join("")}</div>
   ${
     e.kanalen.website
       ? `<div class="fld"><label for="soTi">Titel op de website</label><input id="soTi" maxlength="140" value="${esc(e.titel)}"${t}></div>
   <div class="so-wk"><label class="so-wkl"><input type="checkbox" id="soWk"${e.webKnop.aan ? " checked" : ""}${t}> Knop op de website</label>${e.webKnop.aan ? `<div class="fld so-wkf"><input id="soWkL" maxlength="60" placeholder="Meer info" value="${esc(e.webKnop.label)}" aria-label="Tekst op de knop"${t}><input id="soWkU" type="url" inputmode="url" placeholder="${esc(e.link || "https://…")}" value="${esc(e.webKnop.url)}" aria-label="Link van de knop"${t}></div>` : ""}</div>`
       : ""
   }
   <div class="fld"><label for="soTx">Tekst</label><textarea id="soTx" rows="6" maxlength="2200" placeholder="Wat wil je delen?"${t}>${esc(e.tekst)}</textarea><div class="muted small so-n"><span id="soN">${i} / 2200</span></div></div>
   ${e.kanalen.facebook || e.kanalen.instagram ? `<div class="fld"><label for="soHt">Hashtags <span class="muted">(Facebook en Instagram)</span></label><input id="soHt" maxlength="400" placeholder="#vbha #brandweer" value="${esc(e.hashtags || "")}"${t}></div>` : ""}
   <div class="fld"><label for="soLi">Link <span class="muted">(optioneel)</span></label><input id="soLi" type="url" inputmode="url" placeholder="https://…" value="${esc(e.link)}"${t}></div>
   <div class="fld"><span class="lbl">Foto's${o ? ' <span class="muted">(Instagram: minstens 1)</span>' : ""}</span><div class="so-fs">${e.fotos.map((s, a) => `<div class="so-fo"><img src="${esc(s.url || "")}" alt=""><button type="button" data-sofx="${a}" aria-label="Foto weghalen"${t}>${ic("x")}</button></div>`).join("")}${e.fotos.length < 10 ? `<label class="so-up${t ? " dis" : ""}">${SOC.upl ? '<span class="spin"></span>' : ic("plus")}<input type="file" accept="image/*" multiple hidden data-soup${t}></label>` : ""}</div></div>
   <div class="fld"><span class="lbl">Wanneer</span><div class="seg so-w">${[
     ["nu", "Meteen"],
     ["plan", "Op een tijdstip"],
   ]
     .map(([s, a]) => `<button type="button" data-sow="${s}" class="${e.modus === s ? "on" : ""}"${t}>${a}</button>`)
     .join("")}</div>
    ${e.modus === "plan" ? `<div class="so-dt"><input id="soPd" type="date" value="${esc((e.plan || soLokaal()).slice(0, 10))}" aria-label="Datum"${t}><input id="soPt" type="text" inputmode="numeric" maxlength="5" placeholder="uu:mm" value="${esc((e.plan || soLokaal()).slice(11, 16))}" aria-label="Uur (24 uur)"${t}></div>` : ""}</div>
   <div class="so-act"><button type="button" class="btn ghost" data-soa="concept"${t}>Opslaan als concept</button><button type="button" class="btn primary" data-soa="${e.modus === "plan" ? "plan" : "pub"}"${t}>${SOC.busy ? "Bezig…" : e.modus === "plan" ? "Inplannen" : "Publiceren"}</button></div>
  </div></div>
  <div class="panel"><div class="panel-h"><h2>Posts</h2></div>${
    l.length
      ? n
          .filter((s) => s[1].length)
          .map(([s, a]) => `<div class="so-gh">${s}</div>${a.map(soPost).join("")}`)
          .join("")
      : '<div class="empty">Nog geen posts.</div>'
  }</div></div>`;
  },
});
const soEd = () => SOC.ed || (SOC.ed = soLeeg());
(document.addEventListener("input", (e) => {
  const t = e.target,
    o = SOC.ed;
  if (o) {
    if (t.id === "soTx") {
      o.tekst = t.value;
      const i = $("#soN");
      i && (i.textContent = t.value.length + " / 2200");
    } else if (t.id === "soTi") o.titel = t.value;
    else if (t.id === "soHt") o.hashtags = t.value;
    else if (t.id === "soLi") o.link = t.value.trim();
    else if (t.id === "soWkL") o.webKnop.label = t.value;
    else if (t.id === "soWkU") o.webKnop.url = t.value.trim();
    else if (t.id === "soPd" || t.id === "soPt") {
      const i = $("#soPd"),
        l = $("#soPt");
      if (t.id === "soPt") {
        let a = t.value.replace(/[^\d:]/g, "");
        (/^\d{3,4}$/.test(a) && (a = a.slice(0, a.length - 2) + ":" + a.slice(-2)), a !== t.value && (t.value = a));
      }
      const n = String((l && l.value) || "").match(/^(\d{1,2}):(\d{2})$/),
        s = i && i.value;
      o.plan = s && n && +n[1] < 24 && +n[2] < 60 ? s + "T" + n[1].padStart(2, "0") + ":" + n[2] : "";
    }
  }
}),
  document.addEventListener("change", (e) => {
    e.target.id === "soWk" && SOC.ed && ((SOC.ed.webKnop.aan = e.target.checked), renderBody());
  }),
  document.addEventListener("change", async (e) => {
    const t = e.target;
    if (!t.matches || !t.matches("[data-soup]")) return;
    const o = soEd(),
      i = [...t.files].slice(0, 10 - o.fotos.length);
    if (i.length) {
      ((SOC.upl = !0), renderBody());
      try {
        for (const l of i) {
          let s = (await fotoVerklein(l, 1600, 0.85)).canvas;
          const a = s.width / s.height;
          if (a < 0.8 || a > 1.91) {
            const p = a < 0.8 ? s.width : Math.round(s.height * 1.91),
              c = a < 0.8 ? Math.round(s.width / 0.8) : s.height,
              u = document.createElement("canvas");
            ((u.width = p),
              (u.height = c),
              u.getContext("2d").drawImage(s, (s.width - p) / 2, (s.height - c) / 2, p, c, 0, 0, p, c),
              (s = u));
          }
          const d = s.toDataURL("image/jpeg", 0.85),
            r = await soApi({ actie: "foto", data: d });
          (o.fotos.push({ pad: r.pad, url: r.url, w: s.width, h: s.height }),
            Math.max(s.width, s.height) < 1080 &&
              toast(
                `Deze foto is klein (${s.width}×${s.height}). Op de website en Instagram kan ze wazig ogen; gebruik liefst de originele foto.`,
                !0,
              ));
        }
      } catch (l) {
        toast(l.message || "Foto opladen mislukt.", !0);
      }
      ((SOC.upl = !1), renderBody());
    }
  }),
  document.addEventListener("click", async (e) => {
    const t = e.target.closest("[data-sok],[data-sow],[data-sofx],[data-soa]");
    if (!t || route() !== "social") return;
    e.preventDefault();
    const o = soEd();
    if (t.dataset.sok) {
      ((o.kanalen[t.dataset.sok] = !o.kanalen[t.dataset.sok]), renderBody());
      return;
    }
    if (t.dataset.sow) {
      ((o.modus = t.dataset.sow), o.modus === "plan" && !o.plan && (o.plan = soLokaal()), renderBody());
      return;
    }
    if (t.dataset.sofx != null) {
      (o.fotos.splice(+t.dataset.sofx, 1), renderBody());
      return;
    }
    const i = t.dataset.soa,
      l = t.dataset.id,
      n = l && SOC.posts.find((s) => s.id === l);
    if (i === "nieuw") {
      ((SOC.ed = soLeeg()), renderBody());
      return;
    }
    if (i === "bewerk" && n) {
      const s = n.data;
      ((SOC.ed = {
        id: n.id,
        tekst: s.tekst || "",
        titel: s.titel || "",
        link: s.link || "",
        hashtags: s.hashtags || "",
        fotos: (s.fotos || []).map((a) => ({ ...a })),
        kanalen: { ...s.kanalen },
        webKnop: {
          aan: !!(s.webKnop && s.webKnop.aan),
          label: (s.webKnop && s.webKnop.label) || "",
          url: (s.webKnop && s.webKnop.url) || "",
        },
        modus: n.status === "gepland" ? "plan" : "nu",
        plan: n.plan ? soLokaal(n.plan) : "",
      }),
        renderBody(),
        window.scrollTo({ top: 0, behavior: "smooth" }));
      return;
    }
    if (i === "weg" && n) {
      const s = n.data.resultaten && n.data.resultaten.website && n.data.resultaten.website.ok,
        a = ["facebook", "instagram"].some((d) => n.data.resultaten && n.data.resultaten[d] && n.data.resultaten[d].ok);
      confirmBox(
        `Deze post verwijderen?${s ? "<br>Stond hij als nieuws op de website, dan komt daar de vorige nieuwspost terug." : ""}${a ? '<br><span class="muted small">Op Facebook en Instagram blijft hij staan; verwijder hem daar zelf.</span>' : ""}`,
        "Verwijderen",
        async () => {
          try {
            const d = await soApi({ actie: "verwijder", id: l });
            ((SOC.posts = d.posts), SOC.ed && SOC.ed.id === l && (SOC.ed = soLeeg()), renderBody());
          } catch (d) {
            toast(d.message, !0);
          }
        },
      );
      return;
    }
    if (i === "nu" && n) {
      confirmBox(
        `Deze post nu publiceren op ${SO_K.filter(([s]) => n.data.kanalen[s])
          .map((s) => s[1])
          .join(", ")}?`,
        "Publiceren",
        async () => {
          toast("Bezig met publiceren…");
          try {
            const s = await soApi({ actie: "publiceer", id: l });
            ((SOC.posts = s.posts), renderBody(), soMeld(s.pub));
          } catch (s) {
            (toast(s.message, !0), soLaad());
          }
        },
      );
      return;
    }
    if (["concept", "plan", "pub"].includes(i)) {
      const s = SO_K.filter(([d]) => o.kanalen[d]).map((d) => d[1]);
      if (i === "plan" && !o.plan) {
        toast("Vul een geldige datum en een uur in (24 uur, bv. 19:30).", !0);
        return;
      }
      const a = async () => {
        ((SOC.busy = !0), renderBody());
        try {
          const d = await soApi({
            actie: "bewaar",
            id: o.id,
            modus: i === "pub" ? "nu" : i,
            plan: o.modus === "plan" && o.plan ? new Date(o.plan).toISOString() : null,
            post: {
              tekst: o.tekst,
              titel: o.titel,
              link: o.link,
              hashtags: o.hashtags || "",
              fotos: o.fotos.map(({ pad: r, w: p, h: c }) => ({ pad: r, w: p, h: c })),
              kanalen: o.kanalen,
              webKnop: o.webKnop,
            },
          });
          ((SOC.posts = d.posts),
            (SOC.ed = soLeeg()),
            (SOC.busy = !1),
            renderBody(),
            i === "pub" ? soMeld(d.pub) : toast(i === "plan" ? "Ingepland." : "Opgeslagen als concept."));
        } catch (d) {
          ((SOC.busy = !1), renderBody(), toast(d.message, !0));
        }
      };
      i === "pub" ? confirmBox(`Nu publiceren op <b>${esc(s.join(", "))}</b>?`, "Publiceren", a) : a();
    }
  }));
function soMeld(e) {
  if (!e) return;
  const t = e.data.resultaten || {},
    o = SO_K.filter(([i]) => e.data.kanalen[i]);
  modal(
    e.status === "gepubliceerd" ? "Gepubliceerd" : e.status === "deels" ? "Deels gepubliceerd" : "Publiceren mislukt",
    `<div class="stack" style="gap:8px">${o
      .map(([i, l]) => {
        const n = t[i] || {};
        return `<div class="so-r">${ic(i)}<b>${l}</b><span class="grow">${n.ok ? (n.url ? `<a href="${esc(n.url)}" target="_blank" rel="noopener">Bekijken</a>` : "Gelukt") : `<span style="color:var(--bad,#b91c1c)">${esc(n.fout || "Niet gelukt")}</span>`}</span></div>`;
      })
      .join("")}</div>`,
    '<button class="btn primary" data-act="closeModal">Sluiten</button>',
  );
}
{
  const e = document.createElement("style");
  ((e.textContent = `.so-ks{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.so-k{display:flex;flex-direction:column;align-items:center;gap:4px;padding:12px 6px;border:1px solid var(--line);border-radius:12px;background:var(--surface);font:inherit;font-size:13.5px;font-weight:600;color:var(--muted);cursor:pointer}
.so-k svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}.so-k small{font-size:11px;font-weight:500;color:var(--muted)}
.so-k.on{border-color:var(--accent);color:var(--accent);background:color-mix(in srgb,var(--accent) 6%,var(--surface))}
.so-n{text-align:right;margin-top:4px}.so-fs{display:flex;flex-wrap:wrap;gap:8px}.so-fo{position:relative;width:76px;height:76px;border-radius:10px;overflow:hidden;background:var(--sunken)}
.so-fo img{width:100%;height:100%;object-fit:cover}.so-fo button{position:absolute;top:4px;right:4px;width:22px;height:22px;border-radius:50%;border:0;background:rgba(0,0,0,.6);color:#fff;display:grid;place-items:center;cursor:pointer;padding:0}
.so-fo button svg{width:12px;height:12px;stroke:#fff;stroke-width:2.5;fill:none}.so-up{width:76px;height:76px;border:1.5px dashed var(--line);border-radius:10px;display:grid;place-items:center;cursor:pointer;color:var(--muted)}
.so-up svg{width:22px;height:22px;stroke:currentColor;fill:none;stroke-width:2}.so-up.dis{opacity:.5;pointer-events:none}.so-wk{display:flex;flex-direction:column;gap:8px}.so-wkl{display:flex;align-items:center;gap:8px;font-size:14px;cursor:pointer}.so-wkl input{accent-color:var(--accent);width:16px;height:16px}.so-wkf{display:grid!important;margin:0;grid-template-columns:160px minmax(0,1fr);gap:8px}.so-dt{display:grid;grid-template-columns:minmax(0,1fr) 110px;gap:8px;margin-top:8px}.so-w{display:inline-flex;width:auto;max-width:max-content}.so-a .iconbtn svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.8}
.so-act{display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap}.so-gh{font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);padding:12px 16px 4px}
.so-p{display:grid;grid-template-columns:52px minmax(0,1fr) auto;gap:12px;align-items:start;padding:10px 16px;border-top:1px solid var(--line)}.so-gh+.so-p{border-top:0}
.so-th{position:relative;width:52px;height:52px;border-radius:9px;overflow:hidden;background:var(--sunken);display:grid;place-items:center;color:var(--muted)}.so-th img{width:100%;height:100%;object-fit:cover}
.so-th svg{width:20px;height:20px;stroke:currentColor;fill:none;stroke-width:1.7}.so-th b{position:absolute;right:3px;bottom:3px;background:rgba(0,0,0,.65);color:#fff;font-size:10.5px;border-radius:6px;padding:0 5px}
.so-cs{display:inline-flex;gap:6px;align-items:center;flex:none}.so-s{flex-wrap:wrap!important;row-gap:4px}.so-s>*{flex:none}
.so-t{font-weight:600;font-size:14px;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical}
.so-s{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:4px;font-size:12.5px;color:var(--muted)}
.so-c{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:6px;background:var(--sunken);color:var(--muted)}.so-c svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:1.8}
.so-c.ok{background:var(--good-soft,#e7f6ee);color:var(--good,#15803d)}.so-c.nok{background:#fde8e8;color:#b91c1c}.so-f{font-size:12px;color:#b91c1c;margin-top:4px}
.so-a{display:flex;gap:6px;align-items:center}.so-r{display:flex;gap:10px;align-items:center}.so-r svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.8}
@media(max-width:860px){.so-g{grid-template-columns:1fr}.so-p{grid-template-columns:44px minmax(0,1fr) auto;gap:10px;padding:10px 12px}.so-th{width:44px;height:44px}
 .so-t{font-size:14px;-webkit-line-clamp:1}.so-s{gap:6px;margin-top:3px;font-size:12px;flex-wrap:nowrap;min-width:0;overflow:hidden}.so-s .pill{font-size:11px;padding:1px 7px}.so-s .so-c{width:18px;height:18px;border-radius:5px;flex:none}.so-s .so-c svg{width:12px;height:12px}
 .so-a{gap:4px}.so-a .btn{padding:5px 8px}.so-a .iconbtn{width:30px;height:30px}.so-gh{padding:10px 12px 2px}}`),
    document.head.appendChild(e));
}
{
  const e = document.createElement("style");
  ((e.textContent =
    ".fld .seg.so-w{display:grid!important;grid-auto-flow:column;grid-auto-columns:1fr;width:100%!important;max-width:none!important}.fld .seg.so-w>button{justify-content:center;text-align:center}"),
    document.head.appendChild(e));
}

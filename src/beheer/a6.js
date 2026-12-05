/* ============ Foto's in de mails ============
   - Bij een activiteit (en banket / kinderfeest) kan je een foto kiezen uit een fotoalbum of opladen: die komt bovenaan de tegel
     van die activiteit in de activiteitenmail ({agenda}).
   - Per mailsjabloon (huisstijl) kan je een foto bovenaan zetten (config "mailfotos": {tpl: {<sjabloon-id>: {k, v}}}).
   Zonder foto blijft alles zoals het was.
   De gekozen foto wordt bijgesneden (1200 px breed) en als kopie bewaard in de opslag (Mailfotos/<k>.jpg); de server toont
   enkel die map openbaar: /api/openbaar?f=mailfoto&k=<k>&v=<v> (lang in de cache, nieuwe foto = nieuwe v). */
const MF_ACT = 3, MF_BOVEN = 2.2; // verhouding breedte/hoogte: tegel en foto bovenaan
const mfO = () => (/^test\./.test(location.hostname) ? location.origin : "https://vbha.be");
function mfUrl(f) {
  return f && f.k ? `${mfO()}/api/openbaar?f=mailfoto&k=${encodeURIComponent(f.k)}&v=${encodeURIComponent(f.v || "1")}` : "";
}
const mfCfg = () => ({ tpl: {}, ...(S.config.get("mailfotos") || {}) });
function mfBoven(M) {
  const f = M && M.tplId && (mfCfg().tpl || {})[M.tplId];
  if (!f || !f.k) return "";
  return `<table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="margin:0 0 22px"><tr><td style="padding:0;line-height:0;font-size:0"><img src="${esc(mfUrl(f))}" width="560" alt="" style="display:block;width:100%;max-width:560px;height:auto;border:0;border-radius:12px"></td></tr></table>`;
}

/* bijsnijden (midden) en verkleinen tot 1200 px breed, als JPEG */
async function mfSnij(blob, ratio) {
  const bm = await createImageBitmap(blob),
    W = 1200,
    H = Math.round(W / ratio);
  let sw = bm.width,
    sh = Math.round(bm.width / ratio);
  if (sh > bm.height) ((sh = bm.height), (sw = Math.round(bm.height * ratio)));
  const sx = Math.round((bm.width - sw) / 2),
    sy = Math.round((bm.height - sh) / 2.6), // iets boven het midden: hoofden blijven in beeld
    c = document.createElement("canvas");
  ((c.width = W), (c.height = H));
  const x = c.getContext("2d");
  ((x.imageSmoothingQuality = "high"), x.drawImage(bm, sx, sy, sw, sh, 0, 0, W, H));
  return await new Promise((ok) => c.toBlob(ok, "image/jpeg", 0.84));
}
async function mfBewaar(blob, ratio) {
  const b = await mfSnij(blob, ratio),
    k = "m" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    { error } = await SB.storage.from(DOC_BUCKET).upload("Mailfotos/" + k + ".jpg", b, { contentType: "image/jpeg", upsert: !0 });
  if (error) throw new Error("Opladen mislukt: " + error.message);
  return { k, v: Date.now().toString(36) };
}

/* kiezen: uit een fotoalbum of van het toestel; geeft {k, v} of null (geannuleerd). Opent een eigen venster en zet het vorige terug. */
function mfKies(ratio) {
  return new Promise((klaar) => {
    const albums = [...S.fotoalbums.values()]
      .filter((a) => a && (a.fotos || []).length)
      .sort((a, b) => String(b.datum || "").localeCompare(String(a.datum || "")));
    const ov = document.createElement("div");
    ov.className = "mf-ov";
    ov.innerHTML = `<div class="mf-d" role="dialog" aria-modal="true" aria-label="Foto kiezen"><div class="mf-h"><b>Foto kiezen</b><button type="button" class="btn sm" data-mf="x">Sluiten</button></div>
      <div class="mf-b"><label class="btn sm mf-up">${ic("upload")}Foto van je toestel<input type="file" accept="image/*" hidden></label>
      <div class="mf-a">${albums.map((a) => `<button type="button" class="mf-al" data-mfa="${esc(a.id)}"><b>${esc(a.titel || "Fotoalbum")}</b><span>${(a.fotos || []).length} foto's</span></button>`).join("") || '<p class="muted">Nog geen fotoalbums.</p>'}</div>
      <div class="mf-g" hidden></div><div class="mf-st muted small" role="status"></div></div></div>`;
    document.body.appendChild(ov);
    const st = ov.querySelector(".mf-st"),
      g = ov.querySelector(".mf-g"),
      dicht = (r) => {
        ov.remove();
        klaar(r);
      };
    const neem = async (blobF) => {
      st.textContent = "Foto klaarmaken…";
      ov.querySelectorAll("button,input").forEach((x) => (x.disabled = !0));
      try {
        dicht(await mfBewaar(await blobF(), ratio));
      } catch (e) {
        (st.textContent = e.message || "Niet gelukt."), ov.querySelectorAll("button,input").forEach((x) => (x.disabled = !1));
      }
    };
    ov.addEventListener("click", async (e) => {
      if (e.target === ov || e.target.closest('[data-mf="x"]')) return dicht(null);
      const al = e.target.closest("[data-mfa]");
      if (al) {
        const a = S.fotoalbums.get(al.dataset.mfa);
        if (!a) return;
        ov.querySelector(".mf-a").hidden = !0;
        g.hidden = !1;
        g.innerHTML = `<button type="button" class="btn sm mf-terug" data-mf="terug">← Albums</button><div class="mf-r">${a.fotos.map((f) => `<button type="button" class="mf-f" data-mff="${esc(f.id)}"><img alt="" loading="lazy" data-mfi="${esc(faPad(a.id, "mini", f.id))}"></button>`).join("")}</div>`;
        g.dataset.album = a.id;
        const P = [...g.querySelectorAll("[data-mfi]")].map((i) => i.dataset.mfi),
          U = await faUrls(P);
        g.querySelectorAll("[data-mfi]").forEach((i, n) => U[n] && (i.src = U[n]));
        return;
      }
      if (e.target.closest('[data-mf="terug"]')) {
        ((g.hidden = !0), (ov.querySelector(".mf-a").hidden = !1));
        return;
      }
      const f = e.target.closest("[data-mff]");
      if (f) {
        const aid = g.dataset.album,
          pad = faPad(aid, "bron", f.dataset.mff);
        neem(async () => {
          const [u] = await faUrls([pad]);
          return await faBlob(pad, u);
        });
      }
    });
    ov.querySelector('input[type="file"]').addEventListener("change", (e) => {
      const f = e.target.files && e.target.files[0];
      f && neem(async () => f);
    });
  });
}

/* veld "Foto in de mail" in een formulier; geeft een functie die de gekozen foto teruggeeft (undefined = niet gewijzigd, null = weg) */
function mfVeld(na, huidig, ratio) {
  if (!na || !canWrite) return () => void 0;
  let F = huidig || null,
    gewijzigd = !1;
  const d = document.createElement("div");
  d.className = "fld full mf-veld";
  const teken = () => {
    d.innerHTML = `<span class="lbl">Foto in de mail <span class="muted">(niet verplicht)</span></span><div class="mf-v">${F ? `<img src="${esc(mfUrl(F))}" alt="">` : '<span class="mf-leeg">Geen foto</span>'}<span class="mf-k"><button type="button" class="btn sm" data-mfk="kies">${F ? "Andere foto" : "Foto kiezen"}</button>${F ? '<button type="button" class="btn sm" data-mfk="weg">Weghalen</button>' : ""}</span></div>`;
  };
  (teken(), na.after(d));
  d.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-mfk]");
    if (!b) return;
    if (b.dataset.mfk === "weg") ((F = null), (gewijzigd = !0), teken());
    else {
      const r = await mfKies(ratio);
      r && ((F = r), (gewijzigd = !0), teken());
    }
  });
  return () => (gewijzigd ? F : void 0);
}
/* bij het bewaren van het formulier de foto mee schrijven (de bestaande bewaarcode blijft ongewijzigd) */
function mfMetFoto(knop, col, f) {
  if (!knop || !knop.onclick) return;
  const o = knop.onclick;
  knop.onclick = async function (ev) {
    const F = f();
    if (F === void 0) return o.call(this, ev);
    const w = write;
    write = (c, id, d, opt) => (c === col && d && !(opt && opt.del) ? w(c, id, F ? { ...d, foto: F } : (({ foto, ...r }) => r)(d), opt) : w(c, id, d, opt));
    try {
      return await o.call(this, ev);
    } finally {
      write = w;
    }
  };
}
{
  const _f = agForm;
  agForm = function (e, t) {
    const r = _f.apply(this, arguments),
      i = $("#agI");
    mfMetFoto($("#agOk"), "activiteiten", mfVeld(i && i.closest(".fld"), (e || {}).foto, MF_ACT));
    return r;
  };
}
{
  const _f = agAutoForm;
  agAutoForm = function (e) {
    const r = _f.apply(this, arguments),
      i = $("#aaI"),
      c = e === "bk" ? bkCfg() : kfCfg();
    mfMetFoto($("#aaOk"), "config", mfVeld(i && i.closest(".fld"), c.foto, MF_ACT));
    return r;
  };
}
/* mailsjabloon: "Foto bovenaan" onder de titel (enkel huisstijl, niet bij automatische mails) */
new MutationObserver(() => {
  const t = document.getElementById("mTit");
  if (!t || document.getElementById("mfBov") || typeof MAIL === "undefined" || !MAIL || MAIL.opmaak !== "huisstijl" || !MAIL.tplId || !canWrite) return;
  const rij = t.closest(".mo-r"), fld = rij || t.closest(".fld");
  if (!fld) return;
  const d = document.createElement("div");
  ((d.id = "mfBov"), (d.className = rij ? "mo-r mf-veld" : "fld full mf-veld"));
  const teken = () => {
    const F = (mfCfg().tpl || {})[MAIL.tplId];
    d.innerHTML = (rij ? '<span class="mo-l">Foto</span><div class="mo-v mf-v">' : '<span class="lbl">Foto bovenaan <span class="muted">(niet verplicht)</span></span><div class="mf-v">') + `${F ? `<img src="${esc(mfUrl(F))}" alt="">` : '<span class="mf-leeg">Geen foto</span>'}<span class="mf-k"><button type="button" class="btn sm" data-mfb="kies">${F ? "Andere foto" : "Foto kiezen"}</button>${F ? '<button type="button" class="btn sm" data-mfb="weg">Weghalen</button>' : ""}</span></div>`;
  };
  (teken(), fld.after(d));
  d.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-mfb]");
    if (!b) return;
    const id = MAIL.tplId,
      F = b.dataset.mfb === "weg" ? null : await mfKies(MF_BOVEN);
    if (b.dataset.mfb === "kies" && !F) return;
    const c = mfCfg(),
      tpl = { ...(c.tpl || {}) };
    F ? (tpl[id] = F) : delete tpl[id];
    try {
      await write("config", "mailfotos", { ...stripId(c), tpl });
      S.config.set("mailfotos", { ...c, tpl, id: "mailfotos" });
      teken();
      typeof mailPreview == "function" && mailPreview();
    } catch (x) {
      toast(x.message || "Niet gelukt.", !0);
    }
  });
}).observe(document.body, { childList: !0, subtree: !0 });
{
  const st = document.createElement("style");
  st.textContent = `.mf-v{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.mf-v img{width:180px;height:60px;object-fit:cover;border-radius:8px;border:1px solid var(--line)}.mf-leeg{color:var(--muted);font-size:14px}.mf-k{display:flex;gap:8px}
.mf-ov{position:fixed;inset:0;z-index:5000;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:16px}
.mf-d{background:var(--bg-surface,#fff);border-radius:14px;width:min(720px,100%);max-height:86vh;display:flex;flex-direction:column;box-shadow:0 18px 50px rgba(0,0,0,.3)}
.mf-h{display:flex;justify-content:space-between;align-items:center;padding:14px 16px;border-bottom:1px solid var(--line)}.mf-b{padding:14px 16px;overflow:auto}
.mf-up{margin-bottom:12px}.mf-a{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px}
.mf-al{display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:none;cursor:pointer;text-align:left;font:inherit}.mf-al:hover{border-color:var(--border-strong)}.mf-al span{font-size:12.5px;color:var(--muted)}
.mf-r{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:6px;margin-top:10px}.mf-f{padding:0;border:2px solid transparent;border-radius:8px;overflow:hidden;cursor:pointer;background:var(--bg-subtle);aspect-ratio:4/3}.mf-f:hover{border-color:var(--accent,#c0161f)}.mf-f img{width:100%;height:100%;object-fit:cover;display:block}
.mf-st{margin-top:10px}`;
  document.head.appendChild(st);
}

/* Vergrootglas in zoekvelden altijd verticaal in het midden (ook op iPhone):
   - een <label class="search-field"> is standaard inline; Safari plaatst het pictogram dan bovenaan
   - op gsm is het zoekveld 44px hoog: de omkadering even hoog maken als het veld */
{
  const st = document.createElement("style");
  st.textContent = `.search-field,.search{display:block}
.search-field>svg,.search>svg{top:50%!important;transform:translateY(-50%)!important;bottom:auto!important}
@media (max-width:760px){#body .search{height:44px!important;min-height:44px!important}}
#avMap .leaflet-tooltip{white-space:nowrap;background:var(--surface,#fff);color:var(--ink);border:1px solid var(--line);border-radius:8px;padding:6px 9px;font:500 12.5px/1.35 var(--f-body);box-shadow:0 4px 14px rgba(17,18,20,.16)}#avMap .leaflet-tooltip b{font-weight:700}#avMap .kr-zoom button{width:36px;height:36px;font-size:20px}
.kr-seg{display:flex!important}.kr-seg button{flex:1 1 auto;white-space:nowrap;min-width:0;padding-left:8px;padding-right:8px}`;
  document.head.appendChild(st);
}

/* Bancontact-export rechtstreeks uit de map Downloads (Chrome/Edge op de computer):
   de eerste keer kies je de map Downloads één keer; daarna zoekt de knop zelf het meest recente
   bestand "transactions.csv" (ook "transactions (1).csv", "transactions (2).csv", …) en laadt het op
   alsof je het zelf koos. De map blijft enkel in deze browser onthouden (geen toegang vanop de server). */
const DL = {
  db: () =>
    new Promise((ok, nok) => {
      const r = indexedDB.open("vbha-downloads", 1);
      ((r.onupgradeneeded = () => r.result.createObjectStore("h")), (r.onsuccess = () => ok(r.result)), (r.onerror = () => nok(r.error)));
    }),
  async get() {
    try {
      const d = await DL.db();
      return await new Promise((ok) => {
        const q = d.transaction("h").objectStore("h").get("map");
        ((q.onsuccess = () => ok(q.result || null)), (q.onerror = () => ok(null)));
      });
    } catch {
      return null;
    }
  },
  async zet(h) {
    try {
      const d = await DL.db();
      d.transaction("h", "readwrite").objectStore("h").put(h, "map");
    } catch {}
  },
};
async function dlTransactions(nieuweMap) {
  let h = nieuweMap ? null : await DL.get();
  if (h) {
    let p = await h.queryPermission({ mode: "read" });
    if (p !== "granted") p = await h.requestPermission({ mode: "read" });
    if (p !== "granted") h = null;
  }
  if (!h) {
    h = await window.showDirectoryPicker({ id: "vbha-downloads", startIn: "downloads", mode: "read" });
    await DL.zet(h);
  }
  let best = null;
  for await (const e of h.values()) {
    if (e.kind !== "file" || !/^transactions(\s*\(\d+\))?\.csv$/i.test(e.name)) continue;
    const f = await e.getFile();
    (!best || f.lastModified > best.lastModified) && (best = f);
  }
  return { file: best, map: h.name };
}
function dlKnop(inp) {
  if (!inp || inp.dataset.dl || !("showDirectoryPicker" in window)) return;
  inp.dataset.dl = "1";
  const lab = inp.closest("label");
  if (!lab) return;
  const w = document.createElement("div");
  ((w.style.cssText = "display:flex;gap:8px;flex-wrap:wrap;align-items:center"), lab.before(w), w.appendChild(lab));
  const b = document.createElement("button");
  ((b.type = "button"), (b.className = "btn"), (b.innerHTML = `${typeof ic == "function" ? ic("download") : ""}<span>Uit Downloads</span>`));
  b.title = "Neemt het meest recente bestand transactions.csv uit je map Downloads";
  const k = document.createElement("button");
  ((k.type = "button"), (k.className = "btn ghost sm"), (k.textContent = "Andere map"), (k.hidden = !0));
  const doe = async (nieuw) => {
    try {
      const { file: f, map: m } = await dlTransactions(nieuw);
      k.hidden = !1;
      if (!f) {
        toast(`Geen bestand "transactions.csv" gevonden in de map ${m}.`, !0);
        return;
      }
      const dt = new DataTransfer();
      (dt.items.add(f), (inp.files = dt.files), inp.dispatchEvent(new Event("change", { bubbles: !0 })));
      toast(`${f.name} (${new Date(f.lastModified).toLocaleString("nl-BE", { dateStyle: "short", timeStyle: "short" })}) wordt opgeladen.`);
    } catch (e) {
      if (e && e.name === "AbortError") {
        // geen map gekozen (Chrome weigert bv. de map Downloads zelf): dan het bestand kiezen, met het venster meteen in Downloads
        if ("showOpenFilePicker" in window && !(await DL.get()))
          try {
            const [fh] = await window.showOpenFilePicker({ startIn: "downloads", types: [{ description: "CSV", accept: { "text/csv": [".csv"] } }] });
            const f = await fh.getFile(),
              dt = new DataTransfer();
            (dt.items.add(f), (inp.files = dt.files), inp.dispatchEvent(new Event("change", { bubbles: !0 })));
          } catch {}
        return;
      }
      toast(e.message || "Het bestand kon niet gelezen worden.", !0);
    }
  };
  ((b.onclick = () => doe(!1)), (k.onclick = () => doe(!0)), w.append(b, k));
  DL.get().then((h) => h && (k.hidden = !1));
}
new MutationObserver(() => {
  for (const id of ["bcExp", "kiBc"]) dlKnop(document.getElementById(id));
  // Bancontact-export bij de instellingen van de boekingen helemaal bovenaan (boven Algemeen)
  for (const id of ["bcExp", "kiBc"]) {
    const bc = document.getElementById(id),
      sec = bc && bc.closest(".pi-sec");
    if (!sec) continue;
    // bij de kalenders zit de export in een kaart met andere velden: dan krijgt ze een eigen kaart bovenaan
    const box = sec.closest(".inst-wrap") || sec.parentElement,
      kaart = sec.closest(".inst-k");
    if (kaart && kaart !== sec && kaart.contains(sec)) {
      (sec.classList.add("inst-k"), (sec.style.marginTop = ""), kaart.parentElement.prepend(sec));
      continue;
    }
    box && box.firstElementChild !== sec && box.querySelector(":scope>.inst-k") && box.prepend(sec);
  }
}).observe(document.body, { childList: !0, subtree: !0 });

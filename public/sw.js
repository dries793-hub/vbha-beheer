/* VBHA – service worker: pushmeldingen + de kalenderkaart (/kaart) ook zonder bereik.
   Enkel de kaart en wat ze nodig heeft wordt bewaard (netwerk eerst, bij geen verbinding de laatst opgehaalde versie);
   alle andere aanvragen (beheer-app, API's) gaan gewoon naar het netwerk. */
const KAART_CACHE="vbha-kaart-1";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(K => Promise.all(K.filter(k => k.startsWith("vbha-kaart-") && k !== KAART_CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
const kaartPad = p => p === "/kaart" || p === "/kaart.html";
const statisch = p => /^\/(lib\/leaflet\.min\.js|fonts\/.+|inschrijf\.css|vbha-tokens\.css|kaart\.json)$/.test(p);
// netwerk eerst (met een tijdslimiet, slecht bereik), anders uit de bewaarde kopie
async function netwerkEerst(req, sleutel, ms) {
  const c = await caches.open(KAART_CACHE);
  try {
    const r = await Promise.race([fetch(req), new Promise((_, nok) => setTimeout(() => nok(new Error("traag")), ms))]);
    if (r && r.ok) c.put(sleutel, r.clone()).catch(() => {});
    return r;
  } catch (e) { const b = await c.match(sleutel); if (b) return b; throw e; }
}
async function bewaardEerst(req) {
  const c = await caches.open(KAART_CACHE), b = await c.match(req);
  const vers = fetch(req).then(r => { if (r && r.ok) c.put(req, r.clone()).catch(() => {}); return r; });
  if (b) { vers.catch(() => {}); return b; }
  return vers;
}
self.addEventListener("fetch", e => {
  const req = e.request; if (req.method !== "GET") return;
  const u = new URL(req.url); if (u.origin !== self.location.origin) return;
  if (req.mode === "navigate" && kaartPad(u.pathname)) { e.respondWith(netwerkEerst(req, "/kaart", 6000)); return; }
  if (statisch(u.pathname)) { e.respondWith(bewaardEerst(req)); return; }
  // stand van de kaart (ook de persoonlijke): enkel als de vraag van de kaart komt
  if (u.pathname === "/api/ronde" && !u.searchParams.has("geojson")) {
    e.respondWith((async () => { const cl = e.clientId ? await self.clients.get(e.clientId) : null; const vanKaart = cl && kaartPad(new URL(cl.url).pathname);
      return vanKaart ? netwerkEerst(req, req.url, 8000) : fetch(req); })()); return; }
});
self.addEventListener("push", e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { titel: "VBHA", tekst: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.registration.showNotification(d.titel || "VBHA", {
    body: d.tekst || "", icon: "/icon-192.png", badge: "/icon-192.png", tag: d.tag || undefined, lang: "nl", data: { url: d.url || "/" },
  }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || "/", self.location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(L => {
    for (const c of L) if (c.url.startsWith(self.location.origin)) { if ("navigate" in c) c.navigate(url).catch(() => {}); return c.focus(); }
    return self.clients.openWindow(url);
  }));
});

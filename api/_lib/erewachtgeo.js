import { admin, requireUser, httpErr } from "./sb.js";
import { zoekPuntSlim, binnen } from "./open_kalender.js";
/* Erewacht op de kalenderkaart: adres van elk lid in de categorie Erewacht omzetten naar een punt (geo.api.vlaanderen.be)
   en bewaren in leden.data.geo = {adres, lat, lng, binnen}. Enkel opnieuw opzoeken als het adres veranderde. */
export async function erewachtGeoApi(req, res) {
  if (req.method !== "POST") throw httpErr(405, "Gebruik POST");
  await requireUser(req, { write: true });
  const sb = admin();
  const { data, error } = await sb.from("leden").select("id,data").eq("data->>categorie", "Erewacht").limit(500);
  if (error) throw error;
    // opnieuw proberen: adres gewijzigd, of vorige keer niet gevonden (hoogstens één keer per week: anders komt er elk uur
    // een wijziging "geo" in het logboek voor een adres dat toch niet gevonden wordt)
  const weekGeleden = new Date(Date.now() - 7 * 864e5).toISOString();
  const todo = (data || []).filter(r => { const a = String(r.data.adres || "").trim(), g = r.data.geo; return a && (!g || g.adres !== a || (g.lat == null && String(g.op || "") < weekGeleden)); }).slice(0, 60);
  let n = 0;
  for (let i = 0; i < todo.length; i += 3) {
    await Promise.all(todo.slice(i, i + 3).map(async r => {
      const a = String(r.data.adres).trim(), P = await zoekPuntSlim(a.replace(/[’‘`´]/g, "'")), op = new Date().toISOString();
      const geo = P && P.lat ? { adres: a, lat: +P.lat, lng: +P.lng, binnen: binnen([P.lat, P.lng]), exact: !!P.huisnummer, op } : { adres: a, lat: null, lng: null, binnen: false, op };
      const { error: e } = await sb.from("leden").update({ data: { ...r.data, geo } }).eq("id", r.id); if (!e) n++;
    }));
  }
  const { data: L } = await sb.from("leden").select("id,data->geo").eq("data->>categorie", "Erewacht").limit(500);
  return res.status(200).json({ ok: true, bijgewerkt: n, geo: Object.fromEntries((L || []).map(r => [r.id, r.geo || null])) });
}

/* Sponsors op de kalenderkaart: adres van elke sponsor omzetten naar een punt en bewaren in sponsors.data.geo
   (zelfde vorm als bij de erewacht). Enkel opnieuw opzoeken als het adres veranderde (of na een week als het niet gevonden werd). */
export async function sponsorGeoApi(req, res) {
  if (req.method !== "POST") throw httpErr(405, "Gebruik POST");
  await requireUser(req, { write: true });
  const sb = admin();
  const { data, error } = await sb.from("sponsors").select("id,data").limit(1000);
  if (error) throw error;
  const weekGeleden = new Date(Date.now() - 7 * 864e5).toISOString();
  const todo = (data || []).filter(r => { const a = String(r.data.adres || "").trim(), g = r.data.geo; return a && (!g || g.adres !== a || (g.lat == null && String(g.op || "") < weekGeleden)); }).slice(0, 60);
  let n = 0;
  for (let i = 0; i < todo.length; i += 3) {
    await Promise.all(todo.slice(i, i + 3).map(async r => {
      const a = String(r.data.adres).trim(), P = await zoekPuntSlim(a.replace(/[’‘`´]/g, "'")), op = new Date().toISOString();
      const geo = P && P.lat ? { adres: a, lat: +P.lat, lng: +P.lng, binnen: binnen([P.lat, P.lng]), exact: !!P.huisnummer, op } : { adres: a, lat: null, lng: null, binnen: false, op };
      // enkel het veld geo aanpassen (de rest van de sponsor blijft zoals hij nu in de databank staat)
      const { data: cur } = await sb.from("sponsors").select("data").eq("id", r.id).maybeSingle();
      if (!cur) return;
      const { error: e } = await sb.from("sponsors").update({ data: { ...cur.data, geo } }).eq("id", r.id); if (!e) n++;
    }));
  }
  const { data: L } = await sb.from("sponsors").select("id,data->geo").limit(1000);
  return res.status(200).json({ ok: true, bijgewerkt: n, geo: Object.fromEntries((L || []).map(r => [r.id, r.geo || null])) });
}

/* Leden (automatisch verdelen van de kalenderronde): adressen van de gekozen leden omzetten naar een punt, zodat ze straten
   dicht bij huis krijgen. Zelfde regels als bij de erewacht (leden.data.geo, enkel opnieuw als het adres wijzigde). */
export async function ledenGeoApi(req, res) {
  if (req.method !== "POST") throw httpErr(405, "Gebruik POST");
  await requireUser(req, { write: true });
  let b = req.body || {}; if (typeof b === "string") { try { b = JSON.parse(b); } catch { b = {}; } }
  const ids = [...new Set((Array.isArray(b.ids) ? b.ids : []).map(String))].slice(0, 300);
  if (!ids.length) return res.status(200).json({ ok: true, geo: {} });
  const sb = admin();
  const { data, error } = await sb.from("leden").select("id,data").in("id", ids);
  if (error) throw error;
  const weekGeleden = new Date(Date.now() - 7 * 864e5).toISOString();
  const nodig = (data || []).filter(r => { const a = String(r.data.adres || "").trim(), g = r.data.geo; return a && (!g || g.adres !== a || (g.lat == null && String(g.op || "") < weekGeleden)); }), todo = nodig.slice(0, 80);
  let n = 0;
  for (let i = 0; i < todo.length; i += 4) {
    await Promise.all(todo.slice(i, i + 4).map(async r => {
      const a = String(r.data.adres).trim(), P = await zoekPuntSlim(a.replace(/[’‘`´]/g, "'")), op = new Date().toISOString();
      const geo = P && P.lat ? { adres: a, lat: +P.lat, lng: +P.lng, binnen: binnen([P.lat, P.lng]), exact: !!P.huisnummer, op } : { adres: a, lat: null, lng: null, binnen: false, op };
      const { data: cur } = await sb.from("leden").select("data").eq("id", r.id).maybeSingle(); if (!cur) return;
      const { error: e } = await sb.from("leden").update({ data: { ...cur.data, geo } }).eq("id", r.id); if (!e) n++;
    }));
  }
  const { data: L } = await sb.from("leden").select("id,data->geo").in("id", ids);
  return res.status(200).json({ ok: true, bijgewerkt: n, nogTeDoen: nodig.length - todo.length, geo: Object.fromEntries((L || []).map(r => [r.id, r.geo || null])) });
}

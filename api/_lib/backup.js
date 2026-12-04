// Automatische back-up: elke week (pg_cron "backup") een volledige kopie van de gegevens als gecomprimeerd JSON-bestand
// in de afgeschermde opslag "backups" (enkel de server kan erbij). De 8 recentste blijven bewaard.
// Formaat: { _meta, <tabel>: [rijen] }. Tabellen met (id, data) staan als {...data, id}, zoals de app ze terugzet
// (Instellingen › Back-up terugzetten); andere tabellen staan rij per rij zoals in de database.
import zlib from "node:zlib";
import { admin, requireUser, isDbCron, httpErr } from "./sb.js";

const BUCKET = "backups", BEWAAR = 8;
// geheimen en tijdelijke gegevens niet mee
const NIET = new Set(["cron_geheim", "push_sleutel", "bank_auth", "inkomend_geheim", "ratelimit", "mail_wachtrij", "logboek", "cron_log", "app_fouten"]);
const TABELLEN = ["leden", "boekingen", "jaarleden", "sponsors", "jaren", "templates", "config", "archief", "regels", "imports", "ronde", "banket", "kinderfeest",
  "activiteiten", "vergaderingen", "documenten", "fotoalbums", "mailings", "facturen", "familiedag", "pontoise", "pontoise_bezoek", "tickets", "kalenderaanvragen", "kassa", "rondemeldingen",
  "shop_items", "shop_orders", "huur", "huur_items", "bestuur", "lid_iban", "lid_kinderen", "terugbetalingen", "kassatel", "social_posts", "deellinks", "handtekeningen",
  "bank_koppelingen", "punten_mailstand", "meldingen_gelezen", "push_abonnementen", "bancontact_tx", "beelden"].filter(t => !NIET.has(t));

async function alles(sb, t) {
  const uit = [];
  for (let van = 0; ; van += 1000) {
    const { data, error } = await sb.from(t).select("*").range(van, van + 999);
    if (error) { if (/does not exist|schema cache/i.test(error.message)) return null; throw new Error(t + ": " + error.message); }
    uit.push(...data); if (data.length < 1000) break;
  }
  return uit;
}

export async function maakBackup(sb) {
  const doc = { _meta: { gemaakt: new Date().toISOString(), app: "VBHA Beheer", tabellen: {} } };
  for (const t of TABELLEN) {
    const R = await alles(sb, t); if (!R) continue;
    const idData = R.length && "id" in R[0] && Object.keys(R[0]).every(k => ["id", "data", "user_id", "bijgewerkt", "gewijzigd", "op"].includes(k)) && "data" in R[0];
    doc[t] = idData ? R.map(r => ({ ...(r.data || {}), id: r.id })) : R;
    doc._meta.tabellen[t] = R.length;
  }
  const gz = zlib.gzipSync(Buffer.from(JSON.stringify(doc)));
  const naam = `vbha-${doc._meta.gemaakt.slice(0, 10)}-${doc._meta.gemaakt.slice(11, 16).replace(":", "")}.json.gz`;
  const { error } = await sb.storage.from(BUCKET).upload(naam, gz, { contentType: "application/gzip", upsert: true });
  if (error) throw new Error("Opslaan mislukt: " + error.message);
  // oude back-ups weg
  const L = await lijst(sb);
  const weg = L.slice(BEWAAR).map(x => x.naam);
  if (weg.length) await sb.storage.from(BUCKET).remove(weg);
  return { naam, grootte: gz.length, tabellen: Object.keys(doc._meta.tabellen).length, rijen: Object.values(doc._meta.tabellen).reduce((a, b) => a + b, 0) };
}

async function lijst(sb) {
  const { data, error } = await sb.storage.from(BUCKET).list("", { limit: 100, sortBy: { column: "name", order: "desc" } });
  if (error) throw error;
  return (data || []).filter(f => f.name.endsWith(".json.gz")).map(f => ({ naam: f.name, op: f.created_at, grootte: f.metadata && f.metadata.size }));
}

/* ---------- hersteltest: de laatste back-up terugzetten in de testomgeving (schema "test") ----------
   Elk kwartaal (pg_cron "backup-proef") en op vraag (Instellingen › Gegevens). Bewijst dat de back-up leesbaar is en volledig
   terug te zetten: per tabel worden de rijen uit de back-up in de testomgeving gezet en geteld. Resultaat in config "backupproef".
   De testomgeving krijgt zo de gegevens van de back-up (zoals bij "Testomgeving vernieuwen"); productie blijft onaangeroerd. */
const PROEF_NIET = new Set(["bank_koppelingen", "push_abonnementen", "handtekeningen"]); // eigen gegevens van de testomgeving
const PROEF_BEHOUD = { config: ["adressync", "adrestelling"] };
export async function herstelProef(sb, door = "geplande taak") {
  const t0 = Date.now(), L = await lijst(sb); if (!L.length) throw new Error("Geen back-up gevonden");
  const naam = L[0].naam, uit = { op: new Date().toISOString(), backup: naam, door, tabellen: 0, rijen: 0, fouten: [] };
  try {
    const { data: blob, error } = await sb.storage.from(BUCKET).download(naam); if (error) throw new Error("Downloaden mislukt: " + error.message);
    const doc = JSON.parse(zlib.gunzipSync(Buffer.from(await blob.arrayBuffer())).toString("utf8"));
    if (!doc || !doc._meta || !doc._meta.tabellen) throw new Error("Back-up onleesbaar (geen _meta)");
    uit.gemaakt = doc._meta.gemaakt;
    const T = sb.schema("test");
    for (const [t, verwacht] of Object.entries(doc._meta.tabellen)) {
      if (PROEF_NIET.has(t) || !Array.isArray(doc[t])) continue;
      try {
      const behoud = PROEF_BEHOUD[t] || [];
      // tabellen (id, data) staan in de back-up als {...data, id}: terug omzetten
      const rijen = doc[t].filter(r => !behoud.includes(String(r.id)));
      const r0 = rijen[0], plat = !(r0 && r0.data && typeof r0.data === "object" && !Array.isArray(r0.data)), idData = plat && await isIdData(T, t);
      const R = idData ? rijen.map(r => { const { id, ...data } = r; return { id, data }; }) : rijen;
      let n = 0, eerst = true;
      for (let i = 0; i < R.length || eerst; ) {
        let j = i, gr = 0; while (j < R.length && (j === i || gr < 900000) && j - i < 1000) { gr += JSON.stringify(R[j]).length; j++; }
        const { data, error: e } = await T.rpc("herstel_tabel", { p_t: t, p_rijen: R.slice(i, j), p_eerst: eerst, p_behoud: behoud });
        if (e) throw new Error(t + ": " + e.message);
        n += Number(data) || 0; eerst = false; i = j; if (i >= R.length) break;
      }
      uit.tabellen++; uit.rijen += n;
      if (n !== rijen.length) uit.fouten.push(`${t}: ${n} van ${rijen.length} rijen teruggezet`);
      } catch (e) { uit.fouten.push(String(e.message || e).slice(0, 200)); }
      if (Date.now() - t0 > 50000) { uit.fouten.push("Niet volledig: tijd op (de rest van de tabellen niet getest)"); break; }
    }
  } catch (e) { uit.fouten.push(String(e.message || e).slice(0, 300)); }
  uit.ok = !uit.fouten.length; uit.duur = Math.round((Date.now() - t0) / 1000);
  await sb.from("config").upsert({ id: "backupproef", data: uit });
  if (!uit.ok) { try { const { meldPush } = await import("./push.js"); await meldPush(sb, "beheerder", { titel: "Hersteltest back-up mislukt", tekst: uit.fouten[0], url: "/#gegevens", tag: "backup-proef" }); } catch (e) { console.error("proef push", e); } }
  return uit;
}
const ID_DATA = new Map();
async function isIdData(T, t) { // heeft de tabel in de testomgeving (enkel) de kolommen id en data als inhoud?
  if (ID_DATA.has(t)) return ID_DATA.get(t);
  const { error } = await T.from(t).select("id,data").limit(1); const ja = !error; ID_DATA.set(t, ja); return ja;
}

export async function backupApi(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Gebruik POST" });
  let b = req.body || {}; if (typeof b === "string") { try { b = JSON.parse(b); } catch { b = {}; } }
  if (await isDbCron(req)) return res.status(200).json(b.actie === "proef" ? await herstelProef(admin()) : await maakBackup(admin()));
  await requireUser(req, { write: true }); // enkel administrators
  const sb = admin();
  if (b.actie === "lijst") return res.status(200).json({ backups: await lijst(sb) });
  if (b.actie === "maak") return res.status(200).json(await maakBackup(sb));
  if (b.actie === "proef") { const { IS_TEST } = await import("./sb.js"); if (IS_TEST) throw httpErr(400, "De hersteltest draait vanuit productie."); return res.status(200).json(await herstelProef(sb, "manueel")); }
  if (b.actie === "link") {
    const naam = String(b.naam || ""); if (!/^vbha-[\d-]+\.json\.gz$/.test(naam)) throw httpErr(400, "Ongeldige naam");
    const { data, error } = await sb.storage.from(BUCKET).createSignedUrl(naam, 120, { download: naam });
    if (error) throw error;
    return res.status(200).json({ url: data.signedUrl });
  }
  throw httpErr(400, "Onbekende actie");
}

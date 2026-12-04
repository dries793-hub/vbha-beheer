import crypto from "node:crypto";
import { createClient } from "@supabase/supabase-js";

export function admin() {
  const url = String(process.env.SUPABASE_URL || "").trim().replace(/\/(rest|auth)\/v1.*$/i, "").replace(/\/+$/, ""), key = String(process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  if (!url || !key) throw httpErr(500, "SUPABASE_URL of SUPABASE_SERVICE_ROLE_KEY ontbreekt");
  const c = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false }, db: { schema: DB_SCHEMA } });
  if (IS_TEST) { // testomgeving: de opslag (bestanden) is gedeeld met productie, dus niets wissen of verplaatsen
    const from = c.storage.from.bind(c.storage);
    c.storage.from = b => { const o = from(b); o.remove = async () => ({ data: [], error: null }); o.move = async () => ({ data: null, error: null }); return o; };
  }
  return c;
}
/* Testomgeving (Vercel-branch "test"): DB_SCHEMA=test en VBHA_TEST=1. Mails, sms, betalingen en sociale media staan daar altijd uit. */
// elke preview (niet-productie) van Vercel werkt standaard in het testschema, nooit op de echte gegevens
export const DB_SCHEMA = String(process.env.DB_SCHEMA || (process.env.VERCEL_ENV === "preview" ? "test" : "public")).trim() || "public";
export const IS_TEST = process.env.VBHA_TEST === "1" || process.env.VERCEL_ENV === "preview" || DB_SCHEMA !== "public";

export function httpErr(status, message) { const e = new Error(message); e.status = status; return e; }

export function sendError(res, e) {
  if (!e.status || e.status >= 500) console.error(e);
  // interne foutmeldingen (database, externe diensten) niet naar buiten sturen; eigen meldingen (httpErr) wel
  const eigen = !!e.status && e.eigen !== false;
  res.status(e.status || 500).json({ error: eigen ? (e.message || "Serverfout") : "Er liep iets mis op de server. Probeer het later opnieuw." });
}

// Rollen: admin (alles), boekhouder (enkel de boekhouding wijzigen), lezer (alleen lezen). "bewerker" is de oude naam voor admin.
export const isAdminRol = r => r === "admin" || r === "bewerker";
export const isBoekRol = r => isAdminRol(r) || r === "boekhouder";

// Controleert het Supabase-token uit de Authorization-header en de rol in 'bestuur'.
// write: enkel admin. boek: admin of boekhouder.
// functie: naam van een onderdeel (bv. "fuif"); wie voor dat onderdeel "bewerken" heeft (bestuur.rechten), mag ook.
// Eigen rechten per functie vervangen het oude profiel boekhouder.
export async function requireUser(req, { write = false, boek = false, functie = null } = {}) {
  const token = String(req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  if (!token) throw httpErr(401, "Niet aangemeld");
  const sb = admin();
  const { data, error } = await sb.auth.getUser(token);
  if (error || !data?.user) throw httpErr(401, "Niet aangemeld");
  const { data: rol } = await sb.from("bestuur").select("rol,rechten").eq("user_id", data.user.id).maybeSingle();
  if (!rol) throw httpErr(403, "Geen toegang");
  // testomgeving: een tijdelijke gastlink die verlopen is, geeft geen toegang meer
  if (IS_TEST) { const { data: g } = await sb.from("gast_toegang").select("tot").eq("user_id", data.user.id); if (g && g.length && !g.some(x => new Date(x.tot) > new Date())) throw httpErr(403, "Je testtoegang is verlopen"); }
  const R = rol.rechten && typeof rol.rechten === "object" ? rol.rechten : null, adm = isAdminRol(rol.rol);
  const boekOk = adm || (R ? R.financien === "bewerken" : rol.rol === "boekhouder");
  const fOk = adm || !!(functie && R && R[functie] === "bewerken");
  if (functie && (write || boek)) { if (!(fOk || (boek && boekOk))) throw httpErr(403, "Je hebt hiervoor geen rechten"); }
  else {
    if (write && !adm) throw httpErr(403, "Je hebt hiervoor geen rechten");
    if (boek && !boekOk) throw httpErr(403, "Je hebt alleen leesrechten");
  }
  return { user: data.user, rol: rol.rol, rechten: R, sb };
}

export function isCron(req) {
  const s = process.env.CRON_SECRET, h = String(req.headers.authorization || "");
  if (!s) return false; const a = Buffer.from(h), b = Buffer.from(`Bearer ${s}`);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// Geplande taak vanuit Supabase (pg_cron, 9u/13u/17u): stuurt de sleutel uit de afgeschermde tabel cron_geheim mee.
export async function isDbCron(req) {
  const h = String(req.headers["x-vbha-cron"] || "");
  if (h.length < 32) return false;
  const { data } = await admin().from("cron_geheim").select("sleutel").eq("id", 1).maybeSingle();
  const k = String(data?.sleutel || "");
  const a = Buffer.from(k), b = Buffer.from(h); return k.length > 0 && a.length === b.length && crypto.timingSafeEqual(a, b);
}

// Leest alle rijen van een tabel (per 1000).
export async function selectAll(sb, table, build = q => q) {
  const out = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await build(sb.from(table).select("id,data")).order("id").range(from, from + 999);
    if (error) throw error;
    out.push(...data);
    if (data.length < 1000) break;
  }
  return out;
}

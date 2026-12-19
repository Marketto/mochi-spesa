// Sincronizzazione con Dropbox, direttamente dal browser (OAuth PKCE, nessun server).
// I token restano solo in questo dispositivo (localStorage).
import { t } from "./i18n.js";

const LS = "mochi.dropbox";
const read = () => { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch { return {}; } };
const write = v => { try { localStorage.setItem(LS, JSON.stringify(v)); } catch {} };

export const redirectUri = () => location.origin + location.pathname;
export const isConnected = () => !!read().refresh_token;
export const disconnect = () => { const d = read(); delete d.refresh_token; delete d.access_token; delete d.exp; write(d); };

const b64url = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

// Permessi base; quelli di condivisione si chiedono solo quando servono (invito o cartella ricevuta),
// così chi non li ha attivati nella propria app Dropbox può comunque sincronizzare.
const BASE_SCOPE = "files.metadata.read files.content.read files.content.write";
export const SHARE_SCOPE = "sharing.read sharing.write";
export async function startAuth(appKey, extra = "") {
  const verifier = b64url(crypto.getRandomValues(new Uint8Array(48)));
  const challenge = b64url(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)));
  const state = b64url(crypto.getRandomValues(new Uint8Array(16)));
  sessionStorage.setItem("mochi.pkce", JSON.stringify({ verifier, state, appKey }));
  const u = new URL("https://www.dropbox.com/oauth2/authorize");
  Object.entries({
    client_id: appKey, response_type: "code", code_challenge: challenge, code_challenge_method: "S256",
    token_access_type: "offline", redirect_uri: redirectUri(), state,
    scope: extra ? BASE_SCOPE + " " + extra : BASE_SCOPE,
  }).forEach(([k, v]) => u.searchParams.set(k, v));
  location.assign(u.toString());
}

/** Se l'URL contiene ?code=…, completa l'accesso. Restituisce true se ha collegato Dropbox. */
export async function handleRedirect() {
  const p = new URLSearchParams(location.search);
  const code = p.get("code"), state = p.get("state");
  if (!code && !p.get("error")) return false;
  history.replaceState(null, "", redirectUri() + location.hash);
  if (!code) throw Object.assign(new Error(t(/scope/.test(p.get("error") + p.get("error_description")) ? "fam.noScope" : "dbx.cancelled")), { code: p.get("error") || "" });
  let saved; try { saved = JSON.parse(sessionStorage.getItem("mochi.pkce")); } catch {}
  sessionStorage.removeItem("mochi.pkce");
  if (!saved || saved.state !== state) throw new Error(t("dbx.invalid"));
  const r = await fetch("https://api.dropboxapi.com/oauth2/token", {
    method: "POST",
    body: new URLSearchParams({ code, grant_type: "authorization_code", code_verifier: saved.verifier, client_id: saved.appKey, redirect_uri: redirectUri() }),
  });
  if (!r.ok) throw new Error(t("dbx.rejected"));
  const j = await r.json(); // non "t": coprirebbe la funzione di traduzione usata sopra
  write({ ...read(), appKey: saved.appKey, refresh_token: j.refresh_token, access_token: j.access_token, exp: Date.now() + (j.expires_in - 60) * 1000 });
  return true;
}

async function token() {
  const d = read();
  if (!d.refresh_token) throw Object.assign(new Error(t("sync.local")), { code: "auth" });
  if (d.access_token && d.exp > Date.now()) return d.access_token;
  const r = await fetch("https://api.dropboxapi.com/oauth2/token", {
    method: "POST", body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: d.refresh_token, client_id: d.appKey }),
  });
  if (r.status === 400 || r.status === 401) { disconnect(); throw Object.assign(new Error(t("sync.reconnect")), { code: "auth" }); }
  if (!r.ok) throw new Error(t("sync.retry"));
  const j = await r.json();
  write({ ...d, access_token: j.access_token, exp: Date.now() + (j.expires_in - 60) * 1000 });
  return j.access_token;
}

// L'header Dropbox-API-Arg accetta solo ASCII: i caratteri accentati vanno in \uXXXX.
const apiArg = o => JSON.stringify(o).replace(/[\u007f-￿]/g, c => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"));

// Chiamata con il token: su 401 (token scaduto prima del previsto, orologio sfasato) si rinnova una volta prima di scollegare.
async function call(url, headers, body) {
  for (let i = 0; i < 2; i++) {
    const r = await fetch(url, { method: "POST", headers: { Authorization: "Bearer " + await token(), ...headers }, body });
    if (r.status !== 401) return r;
    // permesso mancante (es. condivisione): non è un token scaduto, non si scollega
    let why = ""; try { why = (await r.clone().json()).error_summary || ""; } catch {}
    if (/missing_scope/.test(why)) throw Object.assign(new Error("missing_scope"), { code: "scope" });
    if (i === 0) write({ ...read(), access_token: "", exp: 0 });
  }
  disconnect(); throw Object.assign(new Error(t("sync.reconnect")), { code: "auth" });
}
// 409 di Dropbox: solo «path/not_found» vuol dire che il file non c'è ancora
const notFound = async r => { try { return /not_found/.test((await r.clone().json()).error_summary || ""); } catch { return false; } };

/** Revisione attuale del file, senza scaricarlo (null se non esiste). */
export async function currentRev(path) {
  const r = await call("https://api.dropboxapi.com/2/files/get_metadata", { "Content-Type": "application/json" }, JSON.stringify({ path }));
  if (r.status === 409 && await notFound(r)) return null;
  if (!r.ok) throw new Error(t("sync.retry"));
  return (await r.json()).rev || null;
}

/** Scarica il file. Restituisce { data, rev } oppure null se non esiste ancora. */
export async function download(path) {
  const r = await call("https://content.dropboxapi.com/2/files/download", { "Dropbox-API-Arg": apiArg({ path }) });
  if (r.status === 409 && await notFound(r)) return null;
  if (!r.ok) throw new Error(t("sync.retry"));
  const meta = JSON.parse(r.headers.get("Dropbox-API-Result") || "{}");
  let data = null; try { data = JSON.parse(await r.text()); } catch {}
  return { data, rev: meta.rev };
}

/** Carica il file. Con rev fa un aggiornamento "sicuro": se nel frattempo è cambiato, lancia code=conflict. */
export async function upload(path, data, rev) {
  const r = await call("https://content.dropboxapi.com/2/files/upload", {
    "Content-Type": "application/octet-stream",
    "Dropbox-API-Arg": apiArg({ path, mode: rev ? { ".tag": "update", update: rev } : "add", autorename: false, mute: true }),
  }, JSON.stringify(data));
  if (r.status === 409) {
    let why = ""; try { why = (await r.json()).error_summary || ""; } catch {}
    if (/conflict/.test(why)) throw Object.assign(new Error("conflict"), { code: "conflict" });
    throw new Error(t("sync.retry")); // spazio esaurito, percorso non valido…
  }
  if (!r.ok) throw new Error(t("sync.retry"));
  return (await r.json()).rev;
}

// ---------- CONDIVISIONE DELLA CARTELLA (famiglia) ----------
const jcall = async (ep, body) => {
  const r = await call("https://api.dropboxapi.com/2/" + ep, { "Content-Type": "application/json" }, JSON.stringify(body));
  const raw = await r.text().catch(() => "");
  let j = {}; try { j = JSON.parse(raw); } catch {}
  if (!r.ok) {
    // 400 in testo semplice: l'app Dropbox non ha i permessi di condivisione attivi nella App Console
    if (/required scope|not permitted to access this endpoint/i.test(raw)) throw Object.assign(new Error("app scope"), { code: "noscope" });
    const summary = j.error_summary || raw.slice(0, 120).trim();
    throw Object.assign(new Error(summary || "HTTP " + r.status), { code: "api", summary });
  }
  return j;
};
const wait = ms => new Promise(r => setTimeout(r, ms));

/** Condivide la cartella (se non lo è già) e restituisce lo shared_folder_id. */
export async function shareFolder(folder) {
  const meta = await jcall("files/get_metadata", { path: folder });
  if (meta.shared_folder_id) return meta.shared_folder_id;
  if (meta.sharing_info?.shared_folder_id) return meta.sharing_info.shared_folder_id;
  let j = await jcall("sharing/share_folder", { path: folder, force_async: false });
  const job = j[".tag"] === "async_job_id" ? j.async_job_id : null;
  for (let i = 0; job && j[".tag"] !== "complete"; i++) {
    if (j[".tag"] === "failed" || i > 20) throw Object.assign(new Error("share failed"), { code: "api", summary: JSON.stringify(j.failed || "timeout") });
    await wait(1500);
    j = await jcall("sharing/check_share_job_status", { async_job_id: job });
  }
  return j.shared_folder_id;
}

/** Invita una persona (modifica permessa). Dropbox le manda anche un'email. */
export async function inviteMember(sharedFolderId, email) {
  await jcall("sharing/add_folder_member", {
    shared_folder_id: sharedFolderId, quiet: false,
    members: [{ member: { ".tag": "email", email }, access_level: { ".tag": "editor" } }],
  });
}

/** Aggiunge al proprio Dropbox una cartella ricevuta e ne restituisce il percorso (può essere «Spesa (1)»). */
export async function mountShared(sharedFolderId) {
  const m = await jcall("sharing/get_folder_metadata", { shared_folder_id: sharedFolderId });
  if (m.path_display || m.path_lower) return m.path_display || m.path_lower;
  const r = await jcall("sharing/mount_folder", { shared_folder_id: sharedFolderId });
  return r.path_display || r.path_lower;
}

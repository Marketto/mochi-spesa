// R20, regola sulle firme dei commit (scelta alla creazione: tools/commit-policy.json; senza file nessun controllo).
//   { "autore": "noreply", "firme": "nessuna" | "assisted-by" | "co-autore" }
//   noreply     → l'email di autore e committer deve essere <utente>@users.noreply.github.com
//   nessuna     → vietate le righe Co-Authored-By e Assisted-by
//   assisted-by → ammessa solo Assisted-by (progetti che lo chiedono, es. GPL); vietata Co-Authored-By
//   co-autore   → nessun vincolo sulle righe di firma
// Uso: node tools/commit-policy.mjs --message <file>   (hook git commit-msg; l'autore lo legge da git)
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

export const NOREPLY = /@users\.noreply\.github\.com$/i;

/** Problemi di un commit rispetto alla regola: [] se va bene. */
export function checkCommit({ email = "", committer = "", message = "" }, policy) {
  if (!policy) return [];
  const out = [];
  if (policy.autore === "noreply" && !NOREPLY.test(email.trim())) out.push(`Autore ${email || "(nessuna email)"} non ammesso: usa l'indirizzo …@users.noreply.github.com (git config user.email).`);
  if (policy.autore === "noreply" && committer && !NOREPLY.test(committer.trim())) out.push(`Committer ${committer} non ammesso: anche lui finisce nel repo pubblico; usa git config user.email <utente>@users.noreply.github.com (e user.name).`);
  const co = /^co-authored-by\s*:/im.test(message), ab = /^assisted-by\s*:/im.test(message);
  if (policy.firme === "nessuna" && (co || ab)) out.push("Righe Co-Authored-By / Assisted-by non ammesse in questo repo: toglile dal messaggio.");
  if (policy.firme === "assisted-by" && co) out.push("Riga Co-Authored-By non ammessa: qui si usa solo Assisted-by.");
  return out;
}

export function readPolicy(dir = process.cwd()) {
  try { return JSON.parse(fs.readFileSync(`${dir}/tools/commit-policy.json`, "utf8")); } catch { return null; }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const i = process.argv.indexOf("--message");
  const message = i > 0 ? fs.readFileSync(process.argv[i + 1], "utf8") : "";
  // Identità come le vede git in questo commit (--author, -c user.email, variabili GIT_*).
  const ident = v => {
    try { return /<([^>]*)>/.exec(execFileSync("git", ["var", v], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }))?.[1] || ""; }
    catch { try { return execFileSync("git", ["config", "user.email"], { encoding: "utf8" }).trim(); } catch { return ""; } }
  };
  const email = process.env.GIT_AUTHOR_EMAIL || ident("GIT_AUTHOR_IDENT");
  const committer = process.env.GIT_COMMITTER_EMAIL || ident("GIT_COMMITTER_IDENT");
  const bad = checkCommit({ email, committer, message }, readPolicy());
  for (const b of bad) console.error(b);
  process.exit(bad.length ? 1 : 0);
}

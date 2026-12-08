// Hook di Claude Code (PostToolUse su Edit/Write): dopo una modifica parte il controllo giusto, nella cartella
// dell'app che contiene il file (vale anche dentro app-forge, per il modello). Se fallisce, Claude riceve
// l'errore e lo deve correggere subito (exit 2). La mappa del codice si riscrive da sola.
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

/** Cartella più vicina al file che contiene lo strumento indicato. */
const home = (file, tool) => {
  for (let d = path.dirname(path.resolve(file)); ; d = path.dirname(d)) {
    if (fs.existsSync(path.join(d, tool))) return d;
    if (path.dirname(d) === d) return null;
  }
};

let input = "";
process.stdin.on("data", d => (input += d));
process.stdin.on("end", () => {
  let file = "";
  try { file = JSON.parse(input).tool_input?.file_path || ""; } catch {}
  if (!file) process.exit(0);
  const checks = [];
  if (/[\\/]locales[\\/]legal[\\/]/.test(file)) checks.push("tools/legal-check.mjs");
  else if (/[\\/]locales[\\/][^\\/]+\.json$/.test(file)) checks.push("tools/i18n-check.mjs");
  if (/(AGENTS|CLAUDE)\.md$|[\\/]docs[\\/][^\\/]+\.md$|[\\/]\.claude[\\/].+\.md$/.test(file)) checks.push("tools/docs-check.mjs");
  if (/[\\/](js|tools|tests)[\\/].+\.m?js$/.test(file)) {
    const dir = home(file, "tools/mappa.mjs");
    if (dir) try { execSync("node tools/mappa.mjs", { cwd: dir, stdio: "pipe" }); } catch {}
  }
  for (const c of checks) {
    const dir = home(file, c);
    if (!dir) continue;
    try { execSync(`node ${c}`, { cwd: dir, stdio: "pipe" }); }
    catch (e) { process.stderr.write(`${c} non passa (${dir}):\n${String(e.stdout || e.message).slice(-1500)}`); process.exit(2); }
  }
  process.exit(0);
});

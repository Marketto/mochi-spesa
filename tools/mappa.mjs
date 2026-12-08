// docs/MAPPA.md: file → cosa fa → funzioni esportate. Serve agli agenti per leggere solo ciò che serve
// (prima la mappa, poi grep, poi le righe utili). Generata: non si modifica a mano.
//   node tools/mappa.mjs           riscrive docs/MAPPA.md
//   node tools/mappa.mjs --check   errore se non è aggiornata (npm test)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DIRS = ["js", "tools", "tests"];
const ROOT_FILES = ["index.html", "sw.js", "manifest.webmanifest"];

/** Prima riga di commento e nomi esportati di un sorgente JS. */
export function describe(src) {
  const first = (src.match(/^\s*\/\/\s*(.+)$/m) || src.match(/^\s*\/\*\*?\s*\n?\s*\*?\s*(.+?)\s*(\*\/|$)/m) || [])[1] || "";
  const names = [...src.matchAll(/^export\s+(?:async\s+)?(?:function\*?|const|let|class)\s+([A-Za-z_$][\w$]*)/gm)].map(m => m[1]);
  return { first: first.replace(/\s+/g, " ").trim(), names };
}

export function buildMap(root = ".") {
  const rows = [];
  for (const f of ROOT_FILES) if (fs.existsSync(path.join(root, f))) rows.push([f, f === "sw.js" ? describe(fs.readFileSync(path.join(root, f), "utf8")).first : "", []]);
  for (const d of DIRS) {
    if (!fs.existsSync(path.join(root, d))) continue;
    for (const e of fs.readdirSync(path.join(root, d), { recursive: true }).map(String).sort()) {
      if (!/\.m?js$/.test(e) || e.includes("node_modules")) continue;
      const { first, names } = describe(fs.readFileSync(path.join(root, d, e), "utf8"));
      rows.push([`${d}/${e.split(path.sep).join("/")}`, first, names]);
    }
  }
  const esc = s => s.replace(/\|/g, "\\|");
  return `# Mappa del codice

Generata da \`node tools/mappa.mjs\`: non modificarla a mano. Per risparmiare token: parti da qui,
poi \`grep -n\` sul file giusto e leggi solo le righe utili. Non leggere \`vendor/\`, \`icons/\`,
\`fonts/\`, \`css/icons.css\` né le lingue diverse da \`it.json\` ed \`en.json\`.

| File | Cosa fa | Esporta |
|---|---|---|
${rows.map(([f, d, n]) => `| \`${f}\` | ${esc(d)} | ${n.map(x => `\`${x}\``).join(", ")} |`).join("\n")}
`;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const out = buildMap(), file = "docs/MAPPA.md";
  if (process.argv.includes("--check")) {
    const ok = fs.existsSync(file) && fs.readFileSync(file, "utf8") === out;
    console.log(ok ? "Mappa OK" : "docs/MAPPA.md non è aggiornata: node tools/mappa.mjs");
    process.exit(ok ? 0 : 1);
  }
  fs.writeFileSync(file, out);
  console.log("Scritta " + file);
}

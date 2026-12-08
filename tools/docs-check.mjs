// I percorsi scritti tra apici inversi nei documenti per gli agenti devono esistere (file spostati o rinominati).
// Identico in app-forge e nel modello. Si controlla solo ciò che sembra un percorso di questo repo:
// il primo pezzo deve esistere nella cartella principale (es. `tools/x.mjs`, `docs/APP.md`).
// In app-forge vale anche un percorso del modello (template/pwa-statica/…): è un file delle app.
// Anche i comandi, pure nei blocchi di codice: `node tools/x.mjs` deve esistere, `npm run x` deve essere in package.json.
// Riferimenti voluti ad altri repo o a file creati più tardi: uno per riga in tools/docs-check.ignore (anche «npm run x»).
//   node tools/docs-check.mjs [cartella]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Documenti storici o che citano altri repo: non si controllano.
const SKIP_DOC = /(^|\/)(docs\/(proposte|decisioni)\/|docs\/(TODO|COMPLETATE|CASISTICA)\.md$|CHANGELOG\.md$|node_modules\/)/;
const EXT = /\.(md|mjs|js|json|ya?ml|css|html|svg|png|jpg|sh|py|webmanifest)$/;

/** Percorsi candidati in un testo markdown (fuori dai blocchi di codice). */
export function candidates(md) {
  const out = [];
  const text = md.replace(/^(`{3,}|~{3,})[^\n]*\n[\s\S]*?^\1\s*$/gm, "");
  for (const [, raw] of text.matchAll(/`([^`\n]+)`/g)) {
    // In un comando («node tools/x.mjs --check») si controllano le parole che sembrano percorsi.
    for (let p of raw.trim().split(/\s+/)) {
      if (p === "cd") break; // dopo un cd il resto si riferisce a un'altra cartella
      p = p.replace(/[:#]\d.*$/, "").replace(/#.*$/, "").replace(/[),.;:]+$/, "");
      if (!p || p.startsWith("/") || /[<>{}*$|=?~"']|^[a-z]+:|^\.\.?\/?$|^-/.test(p) || /^[./]*\.\./.test(p)) continue;
      if (!p.includes("/") && !EXT.test(p)) continue;
      out.push(p.replace(/^\.\//, ""));
    }
  }
  return out;
}

/** Comandi nei documenti, anche dentro i blocchi di codice: strumenti «node tools/x.mjs» e script «npm run x». */
export function commands(md) {
  const tools = [...md.matchAll(/node\s+(?:\$\{CLAUDE_PLUGIN_ROOT\}\/)?((?:template\/pwa-statica\/)?tools\/[\w./-]+\.mjs)/g)].map(m => m[1]);
  const scripts = [...md.matchAll(/npm run (?:--?[\w-]+\s+)*([\w:.-]*[\w])/g)].map(m => m[1]);
  return { tools: [...new Set(tools)], scripts: [...new Set(scripts)] };
}

export function checkDocs(root = ".") {
  const top = new Set(fs.readdirSync(root));
  const isForge = fs.existsSync(path.join(root, "catalog/apps.json"));
  const docs = ["AGENTS.md", "CLAUDE.md", "GEMINI.md", "README.md", ".github/copilot-instructions.md"]
    .concat(fs.existsSync(path.join(root, "docs")) ? fs.readdirSync(path.join(root, "docs")).filter(f => f.endsWith(".md")).map(f => "docs/" + f) : []);
  // Le skill e gli agenti sono di app-forge: nelle app sono copie che citano app-forge, si controllano là.
  if (isForge) for (const d of [".claude/skills", ".claude/agents", ".claude/commands"]) {
    const dir = path.join(root, d);
    if (!fs.existsSync(dir)) continue;
    for (const e of fs.readdirSync(dir, { recursive: true })) if (String(e).endsWith(".md")) docs.push(`${d}/${e}`);
  }
  const ignore = new Set((fs.existsSync(path.join(root, "tools/docs-check.ignore")) ? fs.readFileSync(path.join(root, "tools/docs-check.ignore"), "utf8") : "")
    .split("\n").map(l => l.replace(/#.*/, "").trim()).filter(Boolean));
  const app = path.join(root, "template/pwa-statica");
  const pkgScripts = f => { try { return Object.keys(JSON.parse(fs.readFileSync(f, "utf8")).scripts || {}); } catch { return []; } };
  // In app-forge i documenti parlano anche degli script delle app (quelli del modello).
  const scripts = new Set([...pkgScripts(path.join(root, "package.json")), ...(isForge ? pkgScripts(path.join(app, "package.json")) : [])]);
  const bad = [];
  for (const doc of docs.filter(d => fs.existsSync(path.join(root, d)) && !SKIP_DOC.test(d))) {
    for (const p of candidates(fs.readFileSync(path.join(root, doc), "utf8"))) {
      const first = p.split("/")[0];
      if (!(top.has(first) || isForge && fs.existsSync(path.join(app, first))) || first === ".claude" && !isForge) continue;
      if (ignore.has(p) || isForge && fs.existsSync(path.join(app, p))) continue;
      if (!fs.existsSync(path.join(root, p))) bad.push(`${doc}: \`${p}\` non esiste`);
    }
    // Comandi (anche nei blocchi di codice): lo strumento deve esistere, lo script npm deve esserci in package.json.
    const { tools, scripts: npm } = commands(fs.readFileSync(path.join(root, doc), "utf8"));
    for (const t of tools) if (!ignore.has(t) && !fs.existsSync(path.join(root, t)) && !(isForge && fs.existsSync(path.join(app, t)))) bad.push(`${doc}: \`node ${t}\`: lo strumento non esiste`);
    for (const s of npm) if (!ignore.has(`npm run ${s}`) && !scripts.has(s)) bad.push(`${doc}: \`npm run ${s}\`: script inesistente in package.json`);
  }
  return bad;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const bad = checkDocs(process.argv[2] || ".");
  for (const b of bad) console.log(b);
  console.log(bad.length ? `Documenti: ${bad.length} percorsi sbagliati` : "Documenti OK");
  process.exit(bad.length ? 1 : 0);
}

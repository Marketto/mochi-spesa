// R01: controllo automatico della mascotte (kit come Hari e Otto). Errori = cose che rompono animazioni, stati o leggibilità.
//   node tools/mascotte-check.mjs [modulo.js]    (default js/mascot.js; in npm test tramite tests/mascot.test.mjs)
import path from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";
import { MOODS as ALL, GROUPS, isColor } from "../js/mascot-kit.js";

const MOODS = ALL.filter(m => m !== "happy"); // happy è il disegno di base

/** Problemi della mascotte: [] se va bene. full = SVG completo, mini = versione per 48 px, colors = COLORS di mascot.js. */
export function checkMascot(full, mini, colors = {}) {
  const bad = [];
  // iconBg può avere tre tinte separate da virgola (gradiente dello sfondo dell'icona, skill mascotte-e-icone).
  for (const [k, v] of Object.entries(colors)) if (v && !v.startsWith("__") && !String(v).split(",").every(c => isColor(c.trim()))) bad.push(`colore «${k}» non valido (${v}): usa #rgb o #rrggbb`);
  const cls = svg => new Set([...svg.matchAll(/class="([^"]+)"/g)].flatMap(m => m[1].split(/\s+/)));
  const c = cls(full);
  for (const g of GROUPS) if (!c.has(g)) bad.push(`manca il gruppo animabile .${g}`);
  for (const m of MOODS) if (!c.has(`m-st-${m}`)) bad.push(`manca lo stato «${m}» (.m-st-${m})`);
  const style = (full.match(/<style>([^<]*)<\/style>/) || [])[1] || "";
  for (const m of MOODS) if (!style.includes(`[data-mood="${m}"] .m-st-${m}`)) bad.push(`lo stato «${m}» non si accende con data-mood (regola in <style> nel disegno)`);
  const styles = ["m-soft", "m-cel"].filter(s => c.has(s));
  if (styles.length !== 1) bad.push("dichiara un solo stile: m-soft o m-cel");
  const ids = [...full.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  const dup = ids.filter((x, i) => ids.indexOf(x) !== i);
  if (dup.length) bad.push(`id ripetuti: ${[...new Set(dup)].join(", ")}`);
  const lines = [...full.matchAll(/--m-line,\s*(#[0-9a-f]{3,6})/gi)].map(m => m[1].toLowerCase());
  if (!lines.length) bad.push("contorno senza classe m-ol e var(--m-line)");
  if (lines.some(l => /^#0{3}(0{3})?$/.test(l))) bad.push("contorno nero puro: usa una tinta scura del colore della mascotte");
  const shines = [...full.matchAll(/<g class="m-shine">([\s\S]*?)<\/g>/g)];
  if (shines.length < 2 || shines.some(s => (s[1].match(/fill="#fff"/g) || []).length < 2)) bad.push("ogni occhio vuole almeno due riflessi bianchi (.m-shine)");
  if (!mini) bad.push("manca la versione mini (mascotSVG({ mini: true }))");
  else {
    const m = cls(mini);
    for (const g of ["m-paws", "m-feet", "m-twinkles"]) if (m.has(g)) bad.push(`la versione mini non deve avere .${g} (si legge male a 48 px)`);
    const w = [...mini.matchAll(/class="m-ol"[^>]*stroke-width="([\d.]+)"/g)].map(x => +x[1]);
    if (!w.length || Math.min(...w) < 1.5) bad.push("versione mini: contorni troppo sottili per 48 px (min 1,5)");
  }
  return bad;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const mod = await import(pathToFileURL(path.resolve(process.argv[2] || "js/mascot.js")).href);
  const bad = checkMascot(mod.mascotSVG({ uid: "chk" }), mod.mascotSVG({ uid: "chm", mini: true }), mod.COLORS);
  for (const b of bad) console.log("Mascotte: " + b);
  console.log(bad.length ? `Mascotte: ${bad.length} problemi` : "Mascotte OK");
  process.exit(bad.length ? 1 : 0);
}

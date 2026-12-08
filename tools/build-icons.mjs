// R03: costruisce il font di icone "Mochi Icons" (fonts/mochi-icons.woff2 + css/icons.css + fonts/anteprima.html)
// dai disegni originali di tools/icons/icons.mjs (griglia 24, tratto 2 arrotondato, stile della mascotte).
// Metodo di Kapibo / app-forge: tratti → bitmap → contorni pieni con potrace → font.
// Uso: npm install && npm run icons
import fs from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";
import sharp from "sharp";
import potrace from "potrace";
import { SVGIcons2SVGFontStream } from "svgicons2svgfont";
import svg2ttf from "svg2ttf";
import wawoff2 from "wawoff2";
import { ICONS } from "./icons/icons.mjs";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), ".."), S = 480;
const trace = buf => new Promise((res, rej) => potrace.trace(buf, { threshold: 140, turdSize: 6, optTolerance: 0.25, color: "#000", background: "transparent" }, (e, svg) => (e ? rej(e) : res(svg))));
// potrace usa evenodd; i font usano nonzero: si inverte il verso dei sotto-percorsi annidati un numero dispari di volte.
function nonzero(svg) {
  const d = svg.match(/ d="([^"]+)"/)?.[1]; if (!d) return svg;
  const subs = d.trim().split(/(?=M)/).map(sp => {
    const nums = sp.slice(1).replace(/[CL]/g, m => " " + m + " ").trim().split(/[\s,]+/);
    const start = [+nums[0], +nums[1]], segs = []; let i = 2, cur = start;
    while (i < nums.length) {
      const c = nums[i++];
      if (c === "C") { const pts = [0, 1, 2].map(k => [+nums[i + k * 2], +nums[i + k * 2 + 1]]); i += 6; segs.push({ t: "C", from: cur, pts }); cur = pts[2]; }
      else if (c === "L") { const pt = [+nums[i], +nums[i + 1]]; i += 2; segs.push({ t: "L", from: cur, pts: [pt] }); cur = pt; }
      else i++;
    }
    const poly = [start, ...segs.map(s => s.pts[s.pts.length - 1])];
    let area = 0; for (let k = 0; k < poly.length; k++) { const a = poly[k], b = poly[(k + 1) % poly.length]; area += a[0] * b[1] - b[0] * a[1]; }
    return { start, segs, poly, area };
  });
  const inside = (pt, poly) => { let c = false; for (let a = 0, b = poly.length - 1; a < poly.length; b = a++) { const [xi, yi] = poly[a], [xj, yj] = poly[b]; if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) c = !c; } return c; };
  const f = n => +n.toFixed(2);
  const out = subs.map((sp, k) => {
    const depth = subs.filter((o, j) => j !== k && Math.abs(o.area) > Math.abs(sp.area) && inside(sp.start, o.poly)).length;
    const rev = (sp.area > 0) !== (depth % 2 === 0);
    if (!rev) return "M" + sp.start.map(f).join(" ") + sp.segs.map(s => s.t + s.pts.map(p => p.map(f).join(" ")).join(" ")).join("");
    const r = sp.segs.slice().reverse(), end = r.length ? r[0].pts[r[0].pts.length - 1] : sp.start;
    return "M" + end.map(f).join(" ") + r.map(s => s.t === "C" ? "C" + [s.pts[1], s.pts[0], s.from].map(p => p.map(f).join(" ")).join(" ") : "L" + s.from.map(f).join(" ")).join("") + "Z";
  });
  return svg.replace(/ d="[^"]+"/, ` d="${out.map(x => x.endsWith("Z") ? x : x + "Z").join("")}"`).replace(/ fill-rule="evenodd"/, "");
}


const DESC = { add: "aggiungi", delete: "elimina", clean: "togli i presi", "tab-list": "lista", "tab-deals": "offerte", "tab-rate": "valuta", "tab-settings": "impostazioni", "tab-pantry": "dispensa", mochi: "Mochi" };
const START = 0xe001, entries = [];
for (const [i, [n, body]] of Object.entries(ICONS).entries()) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 24 24"><rect width="24" height="24" fill="#fff"/>
    <g fill="none" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><style>.f{fill:#000;stroke:none}.w{stroke:#fff}.wf{fill:#fff;stroke:none}</style>${body}</g></svg>`;
  const png = await sharp(Buffer.from(svg)).png().toBuffer();
  entries.push({ n, desc: DESC[n] || n, cp: START + i, svg: nonzero(await trace(png)) });
}

// 1) SVG font
const svgFont = await new Promise((resolve, reject) => {
  const chunks = [];
  const fontStream = new SVGIcons2SVGFontStream({ fontName: "Mochi Icons", fontHeight: 1000, normalize: true, descent: 125, log: () => {} });
  fontStream.on("data", c => chunks.push(Buffer.from(c))).on("end", () => resolve(Buffer.concat(chunks).toString())).on("error", reject);
  for (const e of entries) {
    const g = Readable.from([e.svg]);
    g.metadata = { name: e.n, unicode: [String.fromCodePoint(e.cp)] };
    fontStream.write(g);
  }
  fontStream.end();
});

// 2) TTF → WOFF2
const ttf = Buffer.from(svg2ttf(svgFont, { copyright: "Mochi Spesa (MIT)", description: "Mochi Icons", ts: 0 }).buffer);
const woff2 = Buffer.from(await wawoff2.compress(ttf));
fs.mkdirSync(path.join(root, "fonts"), { recursive: true });
fs.writeFileSync(path.join(root, "fonts/mochi-icons.woff2"), woff2);
const hash = (await import("node:crypto")).createHash("sha1").update(woff2).digest("hex").slice(0, 8);

// 3) CSS
const hex = cp => "\\" + cp.toString(16);
let css = `/* Mochi Icons — generato da tools/build-icons.mjs, non modificare a mano.
   Icone originali disegnate in tools/icons/icons.mjs (MIT).
   Uso: <i class="mi mi-add" aria-hidden="true"></i> sempre con un testo o un aria-label sul controllo. */
@font-face {
  font-family: "Mochi Icons";
  src: url("../fonts/mochi-icons.woff2?v=${hash}") format("woff2");
  font-weight: normal; font-style: normal; font-display: block;
}
.mi {
  font-family: "Mochi Icons" !important; font-style: normal; font-weight: normal; font-variant: normal;
  text-transform: none; line-height: 1; display: inline-block; vertical-align: -0.125em;
  -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; speak: never;
}
`;
for (const e of entries) css += `.mi-${e.n}::before { content: "${hex(e.cp)}"; content: "${hex(e.cp)}" / ""; } /* ${e.desc} */\n`;
css += `:root {\n${entries.map(e => `  --mi-${e.n}: "${hex(e.cp)}";`).join("\n")}\n}\n`;
fs.writeFileSync(path.join(root, "css/icons.css"), css);

// 4) Anteprima
const prev = `<!DOCTYPE html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Mochi Icons</title><link rel="stylesheet" href="../css/icons.css"><style>
body{font-family:system-ui,sans-serif;background:#fff6fa;color:#45304f;margin:24px}h1{font-size:22px}
ul{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:12px;list-style:none;padding:0}
li{background:#fff;border:2px solid #f3d3e2;border-radius:18px;padding:14px 8px;text-align:center;font-size:12px}
.mi{font-size:34px;color:#c2306b;display:block;margin:0 auto 8px}code{font-size:11px;color:#6f5a78}</style></head>
<body><h1>Mochi Icons · ${entries.length} icone</h1><p>Disegni originali (tools/icons/icons.mjs).</p><ul>
${entries.map(e => `<li><i class="mi mi-${e.n}" aria-hidden="true"></i>${e.desc}<br><code>mi-${e.n}</code></li>`).join("\n")}
</ul></body></html>`;
fs.writeFileSync(path.join(root, "fonts/anteprima.html"), prev);
console.log(`Mochi Icons: ${entries.length} icone, ${woff2.length} byte (woff2)`);

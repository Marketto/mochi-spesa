// R04: icona dell'app e favicon dalla mascotte (js/mascot.js), con le proporzioni di Ottoteca (tools/icona-app.mjs,
// copia da app-forge): Mochi grande, centrata sugli occhi, rifinita (contorno d'inchiostro, ombre, lucido), cestino
// nella zampa di lato con un margine dal bordo, gradiente pastello scelto nella pagina di proposte (COLORS.iconBg).
//   node tools/app-icon.mjs        (npm run app-icon; CHROMIUM_PATH=/usr/bin/google-chrome se Playwright non trova il browser)
import fs from "node:fs";
import { chromium } from "playwright";
import { mascotSVG, COLORS } from "../js/mascot.js";
import { iconaSVG, togliEffetti, copre } from "./icona-app.mjs";

const VB = mascotSVG({ uid: "vb" }).match(/viewBox="([^"]+)"/)[1];
const stops = COLORS.iconBg.split(",").map(x => x.trim());
const inchiostro = "#3f182b";        // contorno spesso dell'icona: rosa scurissimo, mai nero
const MARGINE = 10;                   // unità del disegno lasciate tra il cestino e il bordo (rifinitura 2026-12-08)
const strip = svg => svg.replace(/<svg[^>]*>|<\/svg>/g, "");
const [vx, vy, vw] = VB.split(" ").map(Number);
// Il disegno ha un viewBox suo: lo si porta in un quadrato 120 come vuole tools/icona-app.mjs.
const s = 120 / vw, wrap = inner => `<g transform="scale(${s.toFixed(5)}) translate(${-vx} ${-vy})">${inner}</g>`;
const inner = wrap(togliEffetti(strip(mascotSVG({ size: 120, uid: "ic" }))));

const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : { channel: "chrome" });
const page = await browser.newPage();
await page.setContent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120"><g id="m">${inner}</g></svg>`);
const { box, occhi, viso, acc } = await page.evaluate(() => {
  const root = document.querySelector("svg").getScreenCTM().inverse();
  const bb = el => { // ingombro in unità del quadrato 120, trasformazioni comprese
    if (!el) return null;
    const r = el.getBoundingClientRect(), p = (x, y) => new DOMPoint(x, y).matrixTransform(root);
    const a = p(r.left, r.top), b = p(r.right, r.bottom);
    return { x: a.x, y: a.y, width: b.x - a.x, height: b.y - a.y };
  };
  const eyes = bb(document.querySelector("#m .m-eyes-open")), mouth = bb(document.querySelector("#m .m-mouth"));
  const viso = { x: Math.min(eyes.x, mouth.x), y: eyes.y, width: Math.max(eyes.x + eyes.width, mouth.x + mouth.width) - Math.min(eyes.x, mouth.x), height: mouth.y + mouth.height - eyes.y };
  return { box: bb(document.getElementById("m")), occhi: eyes.x + eyes.width / 2, viso, acc: bb(document.querySelector("#m .m-acc")) };
});
if (acc && copre(acc, viso)) { console.error("Il cestino copre il viso di Mochi: spostalo di lato."); process.exit(1); }
const m = MARGINE * s, largo = { ...box, x: box.x - m, width: box.width + 2 * m }; // margine attorno al cestino
const icon = iconaSVG({ inner, box: largo, stops, inchiostro, occhi });
const maskable = iconaSVG({ inner, box: largo, stops, inchiostro, occhi, maskable: true });
fs.writeFileSync("icons/icon.svg", icon.replace("<svg ", '<svg data-app-forge="R04 icona 2026-12-08" '));
// Favicon: la versione mini (solo Mochi, senza cestino) si legge meglio a 16–32 px.
const mini = mascotSVG({ size: 120, mini: true, uid: "fav" });
const [mx, my, mw] = mini.match(/viewBox="([^"]+)"/)[1].split(" ").map(Number);
fs.writeFileSync("icons/favicon.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><linearGradient id="fbg" x1="0" y1="0" x2="1" y2="1">${stops.map((c, i) => `<stop offset="${i / (stops.length - 1)}" stop-color="${c}"/>`).join("")}</linearGradient></defs><rect width="120" height="120" rx="28" fill="url(#fbg)"/><g transform="translate(8 8) scale(${(104 / mw).toFixed(4)}) translate(${-mx} ${-my})">${strip(mini)}</g></svg>`);
// R17: icona piccola della barra di stato per le notifiche: sagoma bianca della versione mini (Android la vuole così).
const badge = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${mx} ${my} ${mw} ${mw}" style="filter:brightness(0) invert(1)">${strip(mini)}</svg>`;
for (const [name, svg, size] of [["badge-96.png", badge, 96], ["icon-180.png", icon.replace(/rx="\d+"/, 'rx="0"'), 180], ["icon-192.png", icon, 192], ["icon-512.png", icon, 512], ["icon-maskable-512.png", maskable, 512]]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<body style="margin:0;background:transparent">${svg.replace("<svg ", `<svg width="${size}" height="${size}" `)}</body>`);
  await page.screenshot({ path: `icons/${name}`, omitBackground: true, clip: { x: 0, y: 0, width: size, height: size } });
}
await browser.close();
console.log(`Icone OK → icons/ (ingombro ${box.width.toFixed(1)}×${box.height.toFixed(1)}, occhi a x ${occhi.toFixed(1)})`);

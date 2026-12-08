// R01: Mochi, la mascotte. UNICA fonte del disegno: la usano la pagina (js/mascot-live.js), il wizard, il tour
// e tools/icons.mjs (icona dell'app e favicon). Funzione pura se si passa uid (niente DOM).
// Mochi non è il chibi testa+corpo del kit: è un mochi tondo con orecchie da coniglio (la sua sagoma, la stessa
// dell'icona). Dal kit (js/mascot-kit.js) prende stati, gruppi animabili, occhi a strati, contorno e utilità.
import { MOODS, star4, tint } from "./mascot-kit.js";
import { list } from "./i18n.js";

/** Colori (R01): contorno = tinta scura del rosa, mai nero. */
export const COLORS = {
  body: "#fff4f7", light: "#ffffff", shade: "#ffd9e6", line: "#7a3a5a", ear: "#ffc2d6", cheek: "#ff9fbf",
  iris: "#7b4bb3", irisLight: "#ffc6e4", eye: "#2c1834", leaf: "#8fd6a8", leafDark: "#4f9a6c",
  basket: "#f6c58a", basketDark: "#c98a4e",
  iconBg: "#ffc2dc,#ffe0ec,#dccbff", // R04: gradiente dell'icona scelto il 2026-12-08 (pagina di proposte icone-2026-12-08b)
};

/** Scheda (R01). */
export const SPEC = {
  name: "Mochi",
  character: "dolce, premurosa, allegra",
  style: "soft",
  sagoma: "mochi tondo e morbido, orecchie lunghe da coniglio, foglia sulla testa",
  accessory: "cestino della spesa con un porro, tenuto di lato nella zampa destra",
};

let n = 0;
const VB = "-10 0 234 200";      // intero: un po' di spazio a destra per il cestino
const VB_MINI = "12 4 176 176";  // mini: solo il mochi con orecchie e foglia

/**
 * SVG di Mochi. mood: happy | joy | wow | think | sleep | oops | sad | love (tutti nello stesso disegno: si cambia
 * con data-mood senza ridisegnare). mini: versione per 48 px e favicon (niente zampe, piedi, cestino, scintille).
 */
export function mascotSVG({ mood = "happy", size = 140, uid, mini = false, label = "" } = {}) {
  const id = uid || `mo${++n}`, c = COLORS;
  const W = mini ? { out: 7, part: 5, det: 3 } : { out: 4.6, part: 3.4, det: 2.2 };
  const L = (w, extra = "") => `class="m-ol" style="stroke:var(--m-line,${c.line})" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${extra}`;
  const defs = `<defs>
<radialGradient id="${id}-b" cx=".42" cy=".34" r=".72"><stop offset="0" stop-color="${c.light}"/><stop offset=".62" stop-color="${c.body}"/><stop offset="1" stop-color="${c.shade}"/></radialGradient>
<linearGradient id="${id}-i" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${tint(c.iris, -0.55)}"/><stop offset=".55" stop-color="${c.iris}"/><stop offset="1" stop-color="${c.irisLight}"/></linearGradient>
<radialGradient id="${id}-c"><stop offset="0" stop-color="${c.cheek}" stop-opacity=".85"/><stop offset="1" stop-color="${c.cheek}" stop-opacity="0"/></radialGradient>
<radialGradient id="${id}-g"><stop offset="0" stop-color="${c.line}" stop-opacity=".28"/><stop offset="1" stop-color="${c.line}" stop-opacity="0"/></radialGradient>
</defs>`;
  const B = `url(#${id}-b)`;

  const ear = side => {
    const d = side < 0
      ? ["M62 78C48 40 52 12 66 10C80 9 86 40 84 74Z", "M66 70C58 44 60 24 67 22C74 22 77 44 77 68Z", "73px 76px"]
      : ["M138 78C152 40 148 12 134 10C120 9 114 40 116 74Z", "M134 70C142 44 140 24 133 22C126 22 123 44 123 68Z", "127px 76px"];
    return `<g class="m-ear ${side < 0 ? "l" : "r"}" style="transform-origin:${d[2]}"><path d="${d[0]}" fill="${B}" ${L(W.out)}/><path d="${d[1]}" style="fill:var(--m-pad,${c.ear})"/></g>`;
  };
  const blob = "M100 64C150 64 178 100 176 138C174 170 142 182 100 182C58 182 26 170 24 138C22 100 50 64 100 64Z";
  const leafL = `stroke="${c.leafDark}" stroke-width="${W.det}" stroke-linejoin="round"`;
  const leaf = `<g class="m-tuft" style="transform-origin:100px 66px"><path d="M100 66C100 56 104 50 112 48C112 56 108 62 100 66Z" fill="${c.leaf}" ${leafL}/><path d="M100 66C99 58 95 53 88 52C89 59 93 63 100 66Z" fill="${tint(c.leaf, 0.2)}" ${leafL}/></g>`;
  const body = `<path d="${blob}" fill="${B}"/><ellipse cx="78" cy="88" rx="20" ry="9" transform="rotate(-20 78 88)" fill="#fff" opacity=".7"/><path d="${blob}" fill="none" ${L(W.out)}/>`;

  // Occhi a strati (come il kit): base scura, iride sfumata, pupilla, riflesso colorato, due riflessi bianchi + stellina, palpebra e ciglia.
  const eye = (cx, side) => {
    const cy = 114;
    if (mini) return `<ellipse cx="${cx}" cy="${cy}" rx="16" ry="19.5" fill="${c.eye}"/><ellipse cx="${cx}" cy="${cy + 7}" rx="11" ry="9" fill="${c.iris}"/><g class="m-shine"><ellipse cx="${cx - 5}" cy="${cy - 7}" rx="6.5" ry="7.5" fill="#fff"/><circle cx="${cx + 6}" cy="${cy + 8}" r="2.8" fill="#fff"/></g>`;
    return `<g class="m-eye">
<ellipse cx="${cx}" cy="${cy}" rx="15" ry="18.5" fill="${c.eye}"/>
<ellipse cx="${cx}" cy="${cy + 1.8}" rx="12.8" ry="16.2" fill="url(#${id}-i)"/><ellipse cx="${cx}" cy="${cy - 1}" rx="7" ry="9" fill="${c.eye}"/><ellipse cx="${cx}" cy="${cy + 11}" rx="8" ry="3.8" fill="${c.irisLight}" opacity=".6"/>
<g class="m-shine"><ellipse cx="${cx - 5}" cy="${cy - 7.5}" rx="5.8" ry="7" fill="#fff"/><circle cx="${cx + 6}" cy="${cy + 7.5}" r="3" fill="#fff"/><circle cx="${cx + 7.5}" cy="${cy - 2}" r="1.5" fill="#fff" opacity=".9"/><path d="${star4(cx + 5.5, cy - 10, 3)}" fill="#fff" opacity=".85"/></g>
<path class="m-lid" d="M${cx - 15.4} ${cy - 2}C${cx - 14} ${cy - 23} ${cx + 14} ${cy - 23} ${cx + 15.4} ${cy - 2}" fill="none" stroke="${c.eye}" stroke-width="3" stroke-linecap="round"/>
<path d="M${cx + side * 12.6} ${cy - 12}l${side * 6} -4.2M${cx + side * 15} ${cy - 6}l${side * 6.6} -1.6" stroke="${c.eye}" stroke-width="2.4" stroke-linecap="round"/>
</g>`;
  };
  const heart = (x, y, s) => `M${x} ${y + s * 0.9}C${x - s * 1.6} ${y - s * 0.1} ${x - s * 0.7} ${y - s * 1.3} ${x} ${y - s * 0.4}C${x + s * 0.7} ${y - s * 1.3} ${x + s * 1.6} ${y - s * 0.1} ${x} ${y + s * 0.9}Z`;
  const k = c.line, e = c.eye;
  const face = `<ellipse class="m-blush" cx="58" cy="134" rx="15" ry="9" fill="url(#${id}-c)"/><ellipse class="m-blush" cx="142" cy="134" rx="15" ry="9" fill="url(#${id}-c)"/>
${mini ? "" : `<path d="M51 137l3-5M57 137l3-5M63 137l3-5M135 137l3-5M141 137l3-5M147 137l3-5" stroke="${tint(c.cheek, -0.25)}" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>`}
<g class="m-look"><g class="m-eyes-open m-lids" style="transform-origin:100px 114px">${eye(74, -1)}${eye(126, 1)}</g></g>
<path class="m-mouth" d="M90 138Q95 145 100 139Q105 145 110 138" fill="none" stroke="${k}" stroke-width="${W.part}" stroke-linecap="round" stroke-linejoin="round"/>
<g class="m-st m-st-joy m-st-love" fill="none" stroke="${e}" stroke-width="5" stroke-linecap="round"><path d="M62 118Q74 100 86 118M114 118Q126 100 138 118"/></g>
<g class="m-st m-st-joy"><path d="M89 137q11 15 22 0z" fill="#b84358" ${L(W.det)}/><ellipse cx="100" cy="143" rx="5" ry="2.6" fill="#ff9fb2"/></g>
<g class="m-st m-st-wow"><ellipse cx="100" cy="143" rx="5.5" ry="6.5" fill="#7a2140" ${L(W.det)}/><path d="${star4(52, 94, 4.4)}${star4(148, 94, 4.4)}" fill="#fff" stroke="${k}" stroke-width=".8"/></g>
<g class="m-st m-st-think"><path d="M93 142q7-2.6 14 0" fill="none" stroke="${k}" stroke-width="${W.part}" stroke-linecap="round"/><circle cx="160" cy="78" r="3.6" fill="${k}" opacity=".45"/><circle cx="170" cy="66" r="5" fill="${k}" opacity=".35"/></g>
<g class="m-st m-st-sleep" fill="none" stroke="${e}" stroke-width="5" stroke-linecap="round"><path d="M62 114Q74 124 86 114M114 114Q126 124 138 114"/><path d="M95 142q5 2.6 10 0" stroke-width="3"/></g>
<g class="m-st m-st-sleep m-fx" fill="${c.iris}" font-family="Nunito,system-ui,sans-serif" font-weight="900"><text x="150" y="62" font-size="22">z</text><text x="168" y="44" font-size="16">z</text></g>
<g class="m-st m-st-oops"><path d="M90 142q5-4 10 0t10 0" fill="none" stroke="${k}" stroke-width="${W.part}" stroke-linecap="round"/><path d="M160 74C165 83 168 88 160 93C152 88 155 83 160 74Z" fill="#a8dcff" stroke="#5aa6d6" stroke-width="2"/></g>
<g class="m-st m-st-sad"><path d="M91 145q9-7 18 0" fill="none" stroke="${k}" stroke-width="${W.part}" stroke-linecap="round"/><path d="M60 92l15-5M140 92l-15-5" stroke="${k}" stroke-width="3" stroke-linecap="round"/><path d="M60 133C57 140 57 145 62 146C67 145 67 140 60 133Z" fill="#a8dcff" stroke="#5aa6d6" stroke-width="1.6"/></g>
<g class="m-st m-st-love m-fx"><g fill="#ff5c8a" ${L(W.det)}><path d="${heart(36, 60, 7)}"/><path d="${heart(168, 52, 6)}"/><path d="${heart(176, 84, 5)}"/></g></g>`;

  const state = `<style>.m-st{display:none}${MOODS.map(m => `[data-mood="${m}"] .m-st-${m}`).join(",")}{display:inline}[data-mood="joy"] .m-eyes-open,[data-mood="love"] .m-eyes-open,[data-mood="sleep"] .m-eyes-open{display:none}${["joy", "wow", "think", "sleep", "oops", "sad"].map(m => `[data-mood="${m}"] .m-mouth`).join(",")}{display:none}</style>`;
  const head = `${ear(-1)}${ear(1)}${body}${leaf}${face}`;
  const open = (vb, extra = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${size}" height="${size}" class="m-svg m-soft mochi${extra}" data-mood="${MOODS.includes(mood) ? mood : "happy"}"${label ? ` role="img" aria-label="${label.replace(/[<>&"]/g, "")}"` : ` aria-hidden="true"`} focusable="false">`;
  if (mini) return `${open(VB_MINI, " m-mini")}${state}${defs}<g class="m-head">${head}</g></svg>`;

  // Cestino (accessorio = logo dell'app): di lato, nella zampa destra, mai sul viso (R04).
  const basket = `<g class="m-acc"><g transform="translate(6 0)">
<path d="M190 150C190 112 158 112 158 150" fill="none" ${L(W.out)}/>
<path d="M176 146C178 126 190 116 204 112C202 126 192 140 180 148Z" fill="${c.leaf}" stroke="${c.leafDark}" stroke-width="${W.det}" stroke-linejoin="round"/><path d="M180 148C186 132 194 122 204 112" fill="none" stroke="${c.leafDark}" stroke-width="1.6" stroke-linecap="round"/>
<path d="M146 148H206L198 186H154Z" fill="${c.basket}" ${L(W.out)}/><path d="M146 148H206" stroke="${c.basketDark}" stroke-width="5" stroke-linecap="round"/>
<path d="M162 158l3 20M176 158v20M190 158l-3 20" stroke="${c.basketDark}" stroke-width="3.4" stroke-linecap="round"/>
</g></g>`;
  const paw = (x, y, rot) => `<ellipse cx="${x}" cy="${y}" rx="11" ry="9.5" transform="rotate(${rot} ${x} ${y})" fill="${B}" ${L(W.part)}/><path d="M${x - 4} ${y - 5}v3.4M${x + 2.6} ${y - 5}v3.4" stroke="${k}" stroke-width="1.6" stroke-linecap="round"/>`;
  const foot = x => `<ellipse cx="${x}" cy="178" rx="14" ry="8" fill="${B}" ${L(W.part)}/><ellipse cx="${x}" cy="180" rx="5.6" ry="3.2" style="fill:var(--m-pad,${c.ear})"/>`;
  const fx = `<g class="m-fx m-twinkles"><path class="m-twinkle" d="${star4(8, 98, 6)}" fill="#ffd36e"/><path class="m-twinkle" d="${star4(204, 64, 5)}" fill="#ffb3c9" style="animation-delay:-.8s"/><path class="m-twinkle" d="${star4(14, 160, 4)}" fill="#9fdcff" style="animation-delay:-1.6s"/></g>`;
  return `${open(VB)}${state}${defs}
<ellipse class="m-ground" cx="104" cy="190" rx="66" ry="7" fill="url(#${id}-g)"/>
<g class="m-body" style="transform-origin:100px 186px">
<g class="m-feet">${foot(76)}${foot(124)}</g>
<g class="m-head" style="transform-origin:100px 170px">${head}</g>
${basket}
<g class="m-paws" style="transform-origin:156px 150px">${paw(36, 154, -24)}${paw(166, 148, 22)}</g>
${fx}
</g></svg>`;
}

// ---------- Compatibilità con il resto dell'app ----------
// Frasi tradotte: chiavi "phr.<tipo>" nei file locales, separate da "|".
export const frase = tipo => { const a = list("phr." + tipo); return a[Math.floor(Math.random() * a.length)] || ""; };

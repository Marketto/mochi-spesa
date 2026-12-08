// R03: icone "Mochi Icons" (griglia 24, tratto 2 arrotondato, stile morbido come la mascotte). Unica fonte:
// tools/build-icons.mjs le trasforma in contorni pieni e crea fonts/mochi-icons.woff2 + css/icons.css.
// class="f" = forma piena; class="w" = tratto bianco che scava una forma piena; class="wf" = foro pieno.
// Motivi ricorrenti: orecchie da coniglio e fogliolina di Mochi. Le versioni "-on" (scheda attiva) sono piene.
const leaf = (x, y, s = 1) => `<path class="f" d="M${x} ${y}c0-${1.6 * s} ${.8 * s}-${2.4 * s} ${2.2 * s}-${2.6 * s}c0 ${1.4 * s}-${.8 * s} ${2.2 * s}-${2.2 * s} ${2.6 * s}zM${x} ${y}c-.1-${1.3 * s}-${.8 * s}-${2 * s}-${1.9 * s}-${2.1 * s}c.1 ${1.2 * s} ${.8 * s} ${1.8 * s} ${1.9 * s} ${2.1 * s}z"/>`;
const ears = (x1, x2, y) => `<path d="M${x1} ${y}c-1.2-2.8-.8-5 .4-5.2 1.3-.2 1.8 2.3 1.4 5M${x2} ${y}c1.2-2.8.8-5-.4-5.2-1.3-.2-1.8 2.3-1.4 5"/>`;
const eyes = (x1, x2, y, r = 1) => `<circle class="f" cx="${x1}" cy="${y}" r="${r}"/><circle class="f" cx="${x2}" cy="${y}" r="${r}"/>`;
const listLines = `<path d="M11 7.5h8M11 12h8M11 16.5h5"/>`;
const listChecks = `<path d="M4.5 7.5l1.4 1.4L8.4 6.4M4.5 12l1.4 1.4 2.5-2.5M5 16.5h2"/>`;
const tag = `<path d="M3.8 11.2V5.3a1.5 1.5 0 0 1 1.5-1.5h5.9a1.5 1.5 0 0 1 1 .4l7.6 7.6a1.5 1.5 0 0 1 0 2.1l-5.9 5.9a1.5 1.5 0 0 1-2.1 0l-7.6-7.6a1.5 1.5 0 0 1-.4-1z"/>`;
const scales = `<path d="M12 4v16M7.5 20h9M5 7.5h14M12 4.6l-1.2.9"/><path d="M5 7.5 2.8 13a2.4 2.4 0 0 0 4.4 0zM19 7.5 16.8 13a2.4 2.4 0 0 0 4.4 0z"/>`;
const gear = `<path d="M10.3 3.5h3.4l.5 2.3 1.8 1 2.2-.8 1.7 2.9-1.7 1.6v2l1.7 1.6-1.7 2.9-2.2-.8-1.8 1-.5 2.3h-3.4l-.5-2.3-1.8-1-2.2.8-1.7-2.9 1.7-1.6v-2L4.1 8.9l1.7-2.9 2.2.8 1.8-1z"/>`;
const house = `<path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.5V19a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V9.5"/>`;
const warehouse = `<path d="M3 9.5 12 4l9 5.5V20H3z"/><path d="M7 20v-7.5h10V20M7 15.5h10"/>`;
const cloud = `<path d="M7 18.5a4 4 0 0 1-.6-8A5.5 5.5 0 0 1 17 9.5a4.5 4.5 0 0 1 .5 9z"/>`;
const star = `<path d="M12 4.2l2.3 4.7 5.2.8-3.7 3.6.9 5.1L12 16l-4.7 2.4.9-5.1-3.7-3.6 5.2-.8z"/>`;
const heart = `<path d="M12 19.5s-7.5-4.4-7.5-9.6A4.1 4.1 0 0 1 12 7.6a4.1 4.1 0 0 1 7.5 2.3c0 5.2-7.5 9.6-7.5 9.6z"/>`;
const prohibit = `<circle cx="12" cy="12" r="8.5"/><path d="M6 6l12 12"/>`;
const mic = `<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v2.5M9 20.5h6"/>`;

export const ICONS = {
  // --- azioni ---
  add: `<path d="M12 5v14M5 12h14"/>`,
  delete: `<path d="M4.5 7h15M9.5 7V5h5v2M6.5 7l1 12a1 1 0 0 0 1 1h7a1 1 0 0 0 1-1l1-12"/><path d="M10 11v5M14 11v5"/>`,
  clean: `<path d="M19.5 4.5 13 11"/><path d="M11 9.5 14.5 13 13 15.5c-1.5 2.5-4.5 4.5-9 5 .5-4.5 2.5-7.5 5-9z"/><path d="M7.5 17.5 10 15M9.5 19.5l2-2.5"/>`,
  close: `<path d="M6 6l12 12M18 6 6 18"/>`,
  ok: `<path d="m5 12.5 4.5 4.5L19 7.5"/>`,
  save: `<path d="M5 4h11.5L20 7.5V18.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5V5.5A1.5 1.5 0 0 1 5.5 4z"/><path d="M8 4v4.5h7V4M7.5 20v-5.5h9V20"/>`,
  search: `<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/>`,
  "list-add": `${listLines.replace("M11 16.5h5", "M11 16.5h2")}${listChecks}<path d="M18 14v6M15 17h6"/>`,
  watch: `<circle cx="7" cy="15.5" r="3.5"/><circle cx="17" cy="15.5" r="3.5"/><path d="M10.5 15.5h3M3.5 15 5.5 7a2 2 0 0 1 3.9.5V12M20.5 15l-2-8a2 2 0 0 0-3.9.5V12"/>`,
  unwatch: `<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/><path d="M4 4l16 16"/>`,
  calc: `<rect x="5" y="3.5" width="14" height="17" rx="2.5"/><path d="M8.5 7.5h7"/><circle class="f" cx="9" cy="12" r="1.1"/><circle class="f" cx="12" cy="12" r="1.1"/><circle class="f" cx="15" cy="12" r="1.1"/><circle class="f" cx="9" cy="16" r="1.1"/><circle class="f" cx="12" cy="16" r="1.1"/><circle class="f" cx="15" cy="16" r="1.1"/>`,
  magic: `<path d="M12 3.5c.6 4.4 2.1 5.9 6.5 6.5-4.4.6-5.9 2.1-6.5 6.5-.6-4.4-2.1-5.9-6.5-6.5 4.4-.6 5.9-2.1 6.5-6.5z"/><path d="M18.5 15.5c.2 1.6.9 2.3 2.5 2.5-1.6.2-2.3.9-2.5 2.5-.2-1.6-.9-2.3-2.5-2.5 1.6-.2 2.3-.9 2.5-2.5z"/>`,
  copy: `<rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2.5"/><path d="M15.5 8.5V6A2 2 0 0 0 13.5 4h-7.5A2 2 0 0 0 4 6v7.5a2 2 0 0 0 2 2h2.5"/>`,
  "send-love": `<path d="M20.5 3.5 3.5 10.5l6.5 3 3 6.5z"/><path d="m10 13.5 5-5"/>`,
  connect: `<path d="M9 7.5 5.5 11a3.5 3.5 0 0 0 5 5L14 12.5M15 16.5l3.5-3.5a3.5 3.5 0 0 0-5-5L10 11.5"/><path d="M3.5 20.5 6 18M18 6l2.5-2.5"/>`,
  disconnect: `<path d="M10.5 8 8 5.5a3.5 3.5 0 0 0-5 5L5.5 13M13.5 16l2.5 2.5a3.5 3.5 0 0 0 5-5L18.5 11"/><path d="M14 4.5 13.5 7M19.5 10H17M4.5 14H7M10 19.5l.5-2.5"/>`,
  external: `<path d="M18.5 13.5v5a1.5 1.5 0 0 1-1.5 1.5H5.5A1.5 1.5 0 0 1 4 18.5V7a1.5 1.5 0 0 1 1.5-1.5h5"/><path d="M14 4h6v6M20 4l-8.5 8.5"/>`,
  flyer: `<rect x="3.5" y="4.5" width="13" height="15" rx="2"/><path d="M16.5 8.5h2.5a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-3 0V8.5"/><path d="M7 8.5h6M7 12h6M7 15.5h3.5"/>`,
  refresh: `<path d="M19 9a7 7 0 0 0-12.6-2M5 15a7 7 0 0 0 12.6 2"/><path d="M6 3.5V7h3.5M18 20.5V17h-3.5"/>`,
  spinner: `<path d="M12 3.5a8.5 8.5 0 1 1-8.5 8.5"/>`,
  // --- schede (normale e attiva, piena) ---
  "tab-list": `<rect x="3.5" y="3.5" width="17" height="17" rx="4"/>${listLines.replace(/M11 /g, "M12 ").replace("h8", "h5").replace("h8", "h5").replace("h5\"", "h3\"")}${listChecks.replace(/M4\.5 /g, "M6.5 ").replace("M5 16.5h2", "M7 16.5h2")}`,
  "tab-list-on": `<rect class="f" x="3.5" y="3.5" width="17" height="17" rx="4"/><g class="w"><path d="M12 7.5h5M12 12h5M12 16.5h3M6.5 7.5l1.4 1.4 2.5-2.5M6.5 12l1.4 1.4 2.5-2.5M7 16.5h2"/></g>`,
  "tab-deals": `${tag}<circle cx="8.2" cy="8.2" r="1.6"/>`,
  "tab-deals-on": `${tag.replace("<path ", '<path class="f" ')}<circle class="wf" cx="8.2" cy="8.2" r="1.7"/>`,
  "tab-rate": scales,
  "tab-rate-on": `<path d="M12 4v16M7.5 20h9M5 7.5h14"/><path d="M5 7.5 2.8 13M5 7.5 7.2 13M19 7.5 16.8 13M19 7.5l2.2 5.5"/><path class="f" d="M1.8 12.5h6.4a3.2 3.2 0 0 1-6.4 0zM15.8 12.5h6.4a3.2 3.2 0 0 1-6.4 0z"/><circle class="f" cx="12" cy="4.5" r="2"/><rect class="f" x="7" y="18.5" width="10" height="3" rx="1.5"/>`,
  "tab-settings": `${gear}<circle cx="12" cy="12" r="2.8"/>`,
  "tab-settings-on": `${gear.replace("<path ", '<path class="f" ')}<circle class="wf" cx="12" cy="12" r="2.6"/>`,
  "tab-pantry": warehouse,
  "tab-pantry-on": `<path class="f" d="M3 9.5 12 4l9 5.5V20H3z"/><g class="w"><path d="M7 20v-7.5h10V20M7 15.5h10"/></g>`,
  // --- sincronizzazione e stato ---
  cloud,
  "cloud-ok": `${cloud}<path d="m9.5 13.5 2 2 3.5-3.5"/>`,
  "cloud-up": `${cloud}<path d="M12 16v-5M9.8 13 12 10.8l2.2 2.2"/>`,
  "cloud-off": `${cloud}<path d="M4 4l16 16"/>`,
  phone: `<rect x="6.5" y="3" width="11" height="18" rx="2.5"/><path d="M10.5 6h3"/><circle class="f" cx="12" cy="17.5" r="1.1"/>`,
  user: `<circle cx="12" cy="8.5" r="4"/><path d="M4.5 20c.8-3.6 3.8-5.5 7.5-5.5s6.7 1.9 7.5 5.5"/>`,
  pin: `<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>`,
  key: `<circle cx="8" cy="15" r="4.2"/><path d="m11 12 8.5-8.5M16.5 6.5l2.5 2.5M14.5 8.5l1.8 1.8"/>`,
  store: `<path d="M4 9.5 5.5 4.5h13L20 9.5"/><path d="M4 9.5a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0"/><path d="M5.5 12v8h13v-8M10 20v-4.5h4V20"/>`,
  star: star.replace("<path ", '<path class="f" '),
  "star-line": star,
  down: `<path d="M3.5 7l6 6 4-4 7 7"/><path d="M15.5 16h5v-5"/>`,
  warn: `<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v5.5"/><circle class="f" cx="12" cy="16.5" r="1.2"/>`,
  info: `<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5"/><circle class="f" cx="12" cy="7.8" r="1.2"/>`,
  scan: `<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><path d="M7.5 12h9"/>`,
  shelf: `<path d="M3.5 20h17"/><rect x="5" y="6" width="3.5" height="14" rx="1"/><rect x="9.5" y="4" width="3.5" height="16" rx="1"/><path d="M14.4 7.3 17.7 6l3.4 12.6-3.3 1.2z"/>`,
  import: `<path d="M12 4v9M8 9.5l4 4 4-4"/><path d="M3.5 14h4.5l1.5 2.5h5L16 14h4.5v4.5a1.5 1.5 0 0 1-1.5 1.5H5a1.5 1.5 0 0 1-1.5-1.5z"/>`,
  expiry: `<path d="M6.5 3.5h11M6.5 20.5h11"/><path d="M8 3.5v2.5a4 4 0 0 0 2 3.5l2 1.5 2-1.5A4 4 0 0 0 16 6V3.5M8 20.5V18a4 4 0 0 1 2-3.5l2-1.5 2 1.5a4 4 0 0 1 2 3.5v2.5"/><path class="f" d="M9.5 19.5c0-1.6 1.2-2.6 2.5-3.3 1.3.7 2.5 1.7 2.5 3.3z"/>`,
  heart: heart.replace("<path ", '<path class="f" '),
  "heart-line": heart,
  basket: `<path d="M3.5 10h17l-1.8 8.4a2 2 0 0 1-2 1.6H7.3a2 2 0 0 1-2-1.6z"/><path d="M8 10l3-5.5M16 10l-3-5.5M9.5 13.5v3.5M14.5 13.5v3.5"/>`,
  percent: `<path d="M12 3.2l2.2 1.6 2.7-.2.8 2.6 2.3 1.5-.9 2.6.9 2.6-2.3 1.5-.8 2.6-2.7-.2L12 20.8l-2.2-1.6-2.7.2-.8-2.6L4 15.3l.9-2.6L4 10.1l2.3-1.5.8-2.6 2.7.2z"/><path d="M9.5 14.5l5-5"/><circle class="f" cx="9.6" cy="9.6" r="1.2"/><circle class="f" cx="14.4" cy="14.4" r="1.2"/>`,
  // --- categorie ---
  "cat-clean": `<path d="M12 3.5c3.2 4 6 7.3 6 10.5a6 6 0 0 1-12 0c0-3.2 2.8-6.5 6-10.5z"/><path d="M9 14.5a3 3 0 0 0 3 3"/>`,
  "cat-body": `<path d="M8.5 10h7a1.5 1.5 0 0 1 1.5 1.5v7.5a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 7 19v-7.5A1.5 1.5 0 0 1 8.5 10z"/><path d="M10 10V7.5h4V10M12 7.5V4h3.5"/><circle cx="18.5" cy="6.5" r="1.2"/><circle cx="20" cy="9.5" r=".7" class="f"/>`,
  "cat-veg": `<path d="M16.5 7.5a2.6 2.6 0 0 1 0 3.7L7.5 20.2c-1 .9-2.3-.3-1.4-1.4L12.8 7.5a2.6 2.6 0 0 1 3.7 0z"/><path class="f" d="M14.7 7.4c-.8-1.8-.3-3.3 1.3-4.1.6 1.6.2 3-1.3 4.1zM16.6 9.3c1.8-.8 3.3-.3 4.1 1.3-1.6.6-3 .2-4.1-1.3z"/><path d="M11 11.5l1.4 1.4M9.1 14l1.2 1.2"/>`,
  "cat-dairy": `<path d="M3.5 13 13 6.5l7.5 6.5v5a1.5 1.5 0 0 1-1.5 1.5H5a1.5 1.5 0 0 1-1.5-1.5z"/><path d="M3.5 13h17"/><circle cx="8" cy="16.5" r="1.3"/><circle cx="15.5" cy="16" r="1"/><circle cx="12" cy="10.5" r=".9" class="f"/>`,
  "cat-meat": `<path d="M3 12c2.5-4 6-5.5 9.5-5.5S18 9 19.5 12c-1.5 3-3.5 5.5-7 5.5S5.5 16 3 12z"/><path d="M19.5 12 21.5 8.5v7zM13.5 9.5c1 1.6 1 3.4 0 5"/><circle class="f" cx="8" cy="11" r="1.1"/>`,
  "cat-bread": `<path d="M5.5 11.5a4 4 0 0 1 1-7.5h11a4 4 0 0 1 1 7.5V19a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1z"/><path d="M9.5 9l1.5 1.5M13 9l1.5 1.5"/>`,
  "cat-frozen": `<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/><path d="M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5M4 11l3.2.9-.9 3.1M20 13l-3.2-.9.9-3.1"/>`,
  "cat-drinks": `<path d="M5 9.5h11v5.5a4.5 4.5 0 0 1-4.5 4.5h-2A4.5 4.5 0 0 1 5 15z"/><path d="M16 11h1.5a2.5 2.5 0 0 1 0 5H16M8 3.5c-.8 1 .8 2 0 3M12 3.5c-.8 1 .8 2 0 3"/>`,
  "cat-pantry": `<path d="M4.5 10h15v6.5a3.5 3.5 0 0 1-3.5 3.5H8a3.5 3.5 0 0 1-3.5-3.5z"/><path d="M2.5 10h19M2.5 13h2M19.5 13h2M9 7c0-1.5 6-1.5 6 0"/>`,
  "cat-other": `<path d="M5 8h14l-1 11.5a1.5 1.5 0 0 1-1.5 1.4h-9A1.5 1.5 0 0 1 6 19.5z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/>`,
  // --- informazioni e onboarding ---
  lang: `<path d="M3.5 5.5h9M8 3.5v2M5.5 5.5c.8 3.4 3.2 5.8 6 7M10.5 5.5c-.8 3.6-3.4 6.3-6.5 7.5"/><path d="m12 20.5 4-9 4 9M13.4 17.5h5.2"/>`,
  privacy: `<path d="M12 3.5 4.5 6.5V11c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6.5z"/><path d="m8.8 12 2.2 2.2 4.2-4.2"/>`,
  terms: `<path d="M6.5 17V6a2.5 2.5 0 0 1 2.5-2.5h10.5"/><path d="M17 3.5a2.5 2.5 0 0 1 2.5 2.5v.5H17M17 3.5v14a3 3 0 0 1-3 3H6a2.5 2.5 0 0 1 0-5h8.5v2.5"/><path d="M10 8h4.5M10 11.5h4.5"/>`,
  prev: `<path d="M19 12H5M11 6l-6 6 6 6"/>`,
  next: `<path d="M5 12h14M13 6l6 6-6 6"/>`,
  undo: `<path d="M9 14.5 4.5 10 9 5.5"/><path d="M4.5 10h10a5 5 0 0 1 0 10H11"/>`,
  gift: `<rect x="4" y="9" width="16" height="4" rx="1"/><path d="M5.5 13v6a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-6M12 9v11"/><path d="M12 9c-1.6-3.6-5.5-3.6-5 0M12 9c1.6-3.6 5.5-3.6 5 0"/>`,
  wave: `<path d="M8.5 12.5V6a1.5 1.5 0 0 1 3 0v5.5M11.5 11V4.5a1.5 1.5 0 0 1 3 0V11M14.5 11V6a1.5 1.5 0 0 1 3 0v7a7 7 0 0 1-7 7 6 6 0 0 1-5.3-3.2L3.3 13.2a1.5 1.5 0 0 1 2.6-1.5l2.6 2.8"/><path d="M19.5 3.5c1 .8 1.5 1.8 1.5 3"/>`,
  party: `<path d="M4 20 8.5 8l7.5 7.5z"/><path d="M13 3.5c.6 1.6.2 3-1 4M20.5 11c-1.6-.6-3-.2-4 1M16.5 4.5c-1.2 1.4-1.3 3-.5 4.3"/><circle class="f" cx="19" cy="6.5" r="1.1"/><circle class="f" cx="9.5" cy="4.5" r="1"/><circle class="f" cx="19.5" cy="16" r="1"/>`,
  coins: `<ellipse cx="9" cy="7.5" rx="5.5" ry="3"/><path d="M3.5 7.5v4c0 1.7 2.5 3 5.5 3M3.5 11.5v4c0 1.7 2.5 3 5.5 3"/><ellipse cx="15" cy="13.5" rx="5.5" ry="3"/><path d="M9.5 13.5v4c0 1.7 2.5 3 5.5 3s5.5-1.3 5.5-3v-4"/>`,
  install: `<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5"/><path d="M5 15v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3"/>`,
  "share-ios": `<path d="M12 14V3.5M8 7.5l4-4 4 4"/><path d="M8.5 10H6.5A1.5 1.5 0 0 0 5 11.5v7A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5v-7A1.5 1.5 0 0 0 17.5 10h-2"/>`,
  share: `<circle cx="17.5" cy="5.8" r="2.6"/><circle cx="6.5" cy="12" r="2.6"/><circle cx="17.5" cy="18.2" r="2.6"/><path d="m8.8 10.7 6.4-3.6M8.8 13.3l6.4 3.6"/>`,
  mic,
  "mic-on": `<rect class="f" x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v2.5M9 20.5h6"/>`,
  // --- dispensa e negozi ---
  "store-room": warehouse,
  home: `${house}<path d="M10 20v-5h4v5"/>`,
  avoid: prohibit,
  "avoid-on": `<circle class="f" cx="12" cy="12" r="8.5"/><g class="w"><path d="M7 7l10 10"/></g>`,
  minus: `<path d="M5 12h14"/>`,
  edit: `<path d="M5 19l1-4L15.5 5.5a2.1 2.1 0 0 1 3 3L9 18z"/><path d="M14 7l3 3"/>`,
  trophy: `<path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4.5v1.5A3 3 0 0 0 7.5 10.5M17 6h2.5v1.5a3 3 0 0 1-3 3M12 14v3M8.5 20.5h7M9.5 17h5v3.5h-5z"/>`,
  // --- Mochi ---
  mochi: `<path d="M3.5 15.5c0-4 3.8-6.5 8.5-6.5s8.5 2.5 8.5 6.5-3.6 5-8.5 5-8.5-1-8.5-5z"/><path d="M9 9.4C7.6 6 7.8 2.8 9.4 2.7c1.6-.1 2 3 1.8 6.3M15 9.4c1.4-3.4 1.2-6.6-.4-6.7-1.6-.1-2 3-1.8 6.3"/>${eyes(9, 15, 14.5, 1.2)}<path d="M11 17q.5.7 1 0 .5.7 1 0"/>`,
};

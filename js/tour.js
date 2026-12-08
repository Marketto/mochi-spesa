// Guida sugli elementi veri: ogni passo evidenzia un elemento con una nuvoletta di Mochi.
// Al primo avvio dopo la presentazione; pulsante «?» in alto per rivederla. R13: il riquadro segue l'elemento
// a ogni fotogramma (place/topBars/track dal modello di app-forge).
// Funzione nuova visibile = un passo nuovo qui con v = la versione che la porta: dopo l'aggiornamento si vedono solo quelli.
import { t } from "./i18n.js";

export const STEPS = [
  { id: "mascot", v: "2.5.0", sel: "#mascot" },
  { id: "add", v: "2.5.0", sel: "#add-nome" },
  { id: "mic", v: "2.5.0", sel: "#mic" },
  { id: "sync", v: "2.5.0", sel: "#sync" },
  { id: "pantry", v: "2.5.0", sel: "#t-dispensa" },
  { id: "deals", v: "2.5.0", sel: "#t-offerte" },
  { id: "rate", v: "2.5.0", sel: "#t-valuta" },
  { id: "settings", v: "2.5.0", sel: "#t-imp" },
  { id: "help", v: "2.5.0", sel: "#help" },
];
const KEY = "mochi.tourSeen";
export const cmp = (a, b) => { const x = String(a).split(".").map(Number), y = String(b).split(".").map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0); return 0; };
/** Passi da mostrare: tutti se non è mai stata vista, altrimenti solo quelli arrivati dopo. */
export const pick = (seen, current, steps = STEPS) => steps.filter(s => cmp(s.v, current) <= 0 && (!seen || cmp(s.v, seen) > 0));
export const seen = () => { try { return localStorage.getItem(KEY) || ""; } catch { return ""; } };
export const markSeen = v => { try { localStorage.setItem(KEY, v); } catch {} };

/**
 * Posizione del riquadro di focus e della scheda (funzione pura, testata).
 * rect: elemento; view: {w, h, top} area visibile (top = altezza delle barre fisse in alto);
 * card: {w, h}. La scheda va sotto o sopra senza coprire l'elemento; se non c'è spazio, sul lato più grande.
 */
export function place(rect, view, card, { pad = 8, gap = 12, margin = 12 } = {}) {
  const hole = {
    left: Math.max(margin / 2, rect.left - pad), top: Math.max(view.top, rect.top - pad),
    right: Math.min(view.w - margin / 2, rect.right + pad), bottom: Math.min(view.h, rect.bottom + pad),
  };
  hole.width = Math.max(0, hole.right - hole.left); hole.height = Math.max(0, hole.bottom - hole.top);
  const below = view.h - margin - (hole.bottom + gap), above = hole.top - gap - (view.top + margin);
  let side, top;
  if (card.h <= below) { side = "below"; top = hole.bottom + gap; }
  else if (card.h <= above) { side = "above"; top = hole.top - gap - card.h; }
  else { side = below >= above ? "below" : "above"; top = side === "below" ? view.h - margin - card.h : view.top + margin; } // copre il meno possibile
  top = Math.max(view.top + margin, Math.min(top, view.h - margin - card.h));
  return { hole, card: { top, side } };
}
/** Altezza delle barre fisse o «sticky» in cima (esclusa la guida e la barra che contiene l'elemento stesso). */
export function topBars(skip, target) {
  let h = 0;
  for (const el of document.elementsFromPoint(innerWidth / 2, 2)) {
    if (skip?.contains(el) || (target && el.contains(target))) continue;
    const st = getComputedStyle(el).position;
    if (st === "fixed" || st === "sticky") h = Math.max(h, el.getBoundingClientRect().bottom);
  }
  return Math.max(0, Math.min(h, innerHeight / 3));
}

let open = false;
export function runTour(steps, { mascotSvg = "", motion = () => true, onEnd } = {}) {
  if (!steps.length || open) return;
  open = true;
  const box = document.createElement("div");
  box.className = "tour"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-labelledby", "tourT"); box.setAttribute("aria-describedby", "tourP");
  box.innerHTML = `<div class="tour-hole" aria-hidden="true"></div><div class="tour-card"><div class="tour-mascot" aria-hidden="true">${mascotSvg}</div>
    <h2 id="tourT"></h2><p id="tourP"></p><div class="tour-dots" aria-hidden="true"></div><p class="sr" id="tourN" aria-live="polite"></p>
    <div class="tour-btns"><button type="button" class="btn ghost" data-t="skip"></button><button type="button" class="btn ghost" data-t="prev"></button><button type="button" class="btn primary" data-t="next"></button></div></div>`;
  document.body.append(box);
  const hole = box.querySelector(".tour-hole"), card = box.querySelector(".tour-card"), $ = s => box.querySelector(s);
  let i = 0, raf = 0, target = null; const back = document.activeElement;
  // Il riquadro segue l'elemento a ogni fotogramma finché il passo è aperto: scorrimento in corso,
  // barre che compaiono, nuvolette, tastiera, rotazione… non lo sfalsano mai.
  const vv = () => window.visualViewport;
  function track() {
    raf = requestAnimationFrame(track);
    if (!target || !target.isConnected) return;
    const r = target.getBoundingClientRect();
    const v = { w: vv()?.width || innerWidth, h: vv()?.height || innerHeight, top: topBars(box, target) };
    const { hole: hp, card: c } = place(r, v, { w: card.offsetWidth, h: card.offsetHeight });
    const px = n => Math.round(n) + "px";
    Object.assign(hole.style, { display: "block", left: px(hp.left), top: px(hp.top), width: px(hp.width), height: px(hp.height) });
    card.style.top = px(c.top); card.dataset.side = c.side;
  }
  const stopTrack = () => { cancelAnimationFrame(raf); raf = 0; };

  async function show(dir = 1) {
    const s = steps[i], el = s.sel && document.querySelector(s.sel);
    if (s.sel && (!el || !el.getClientRects().length)) { const d = dir || 1; i += d; if (i < 0) { i = 0; return show(1); } return i >= steps.length ? end() : show(d); }
    $("#tourT").textContent = t(`tour.${s.id}.t`);
    $("#tourP").textContent = t(`tour.${s.id}.p`);
    $("#tourN").textContent = t("tour.step", { i: i + 1, n: steps.length });
    $(".tour-dots").innerHTML = steps.map((_, k) => `<i class="${k === i ? "on" : ""}"></i>`).join("");
    $('[data-t="prev"]').hidden = i === 0;
    $('[data-t="skip"]').hidden = i === steps.length - 1;
    $('[data-t="next"]').textContent = t(i === steps.length - 1 ? "tour.done" : "tour.next");
    $('[data-t="prev"]').textContent = t("tour.prev");
    $('[data-t="skip"]').textContent = t("tour.skip");
    if (el) {
      target = el; box.classList.add("spot");
      // Lascia spazio per le barre fisse in alto e per la scheda sotto l'elemento.
      const bars = topBars(box, el), r = el.getBoundingClientRect(), room = innerHeight - bars - card.offsetHeight - 40;
      const y = r.height <= room ? r.top - bars - Math.max(16, (room - r.height) / 2) : r.top - bars - 16;
      scrollBy({ top: y, behavior: motion() ? "smooth" : "auto" });
      if (!raf) track();
    } else { target = null; stopTrack(); hole.style.display = "none"; card.style.top = ""; delete card.dataset.side; box.classList.remove("spot"); }
    if (motion()) { card.classList.remove("pop"); void card.offsetWidth; card.classList.add("pop"); }
    $('[data-t="next"]').focus();
  }
  function end() { stopTrack(); box.remove(); open = false; removeEventListener("keydown", key, true); removeEventListener("resize", re); back?.focus?.(); onEnd?.(); }
  function key(e) {
    if (e.key === "Escape") { e.preventDefault(); end(); }
    if (e.key === "Tab") { const f = [...card.querySelectorAll("button:not([hidden])")], a = f.indexOf(document.activeElement); e.preventDefault(); f[(a + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus(); }
  }
  const re = () => { if (!target) show(0); }; // con un elemento il riquadro lo segue già da solo
  box.addEventListener("click", e => {
    const b = e.target.closest("[data-t]"); if (!b) return;
    if (b.dataset.t === "skip") return end();
    if (b.dataset.t === "prev") { i = Math.max(0, i - 1); return show(-1); }
    if (++i >= steps.length) return end();
    show(1);
  });
  addEventListener("keydown", key, true); addEventListener("resize", re);
  show(1);
}

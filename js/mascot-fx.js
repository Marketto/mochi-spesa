// R02: effetti della mascotte (scintille, cuori, coriandoli) in un livello sopra la pagina. Solo transform e opacity;
// con «riduci movimento» niente effetti. Stile in css/mascot.css (.m-fx-layer).
/** R09: movimento spento dall'app (anim-off) o dal sistema; anim-on lo forza. */
export function reducedMotion() {
  const h = document.documentElement.classList;
  return h.contains("anim-off") || (!h.contains("anim-on") && matchMedia("(prefers-reduced-motion: reduce)").matches);
}

const COLORS = ["#ff8fb8", "#ffd166", "#4fd8c4", "#b9a2ff", "#ffb37a", "#7fe3ff"];

/** n particelle dal punto (x, y); kinds: "star", "heart", "dot" a turno. Oltre 10 = coriandoli che cadono. */
export function burst(x, y, n, kinds) {
  if (reducedMotion()) return;
  let layer = document.querySelector(".m-fx-layer");
  if (!layer) {
    layer = Object.assign(document.createElement("div"), { className: "m-fx-layer" });
    layer.setAttribute("aria-hidden", "true");
    document.body.append(layer);
  }
  const confetti = n > 10;
  for (let i = 0; i < n; i++) {
    const p = document.createElement("i"), a = Math.random() * Math.PI * 2, d = 30 + Math.random() * (confetti ? 160 : 50);
    p.className = kinds[i % kinds.length];
    p.style.setProperty("--c", COLORS[i % COLORS.length]);
    p.style.setProperty("--x", `${(Math.cos(a) * d).toFixed(0)}px`);
    p.style.setProperty("--y", `${(Math.sin(a) * d + (confetti ? 80 : 0)).toFixed(0)}px`);
    p.style.setProperty("--r", `${(Math.random() * 540 - 270) | 0}deg`);
    p.style.setProperty("--d", `${(0.7 + Math.random() * 0.6).toFixed(2)}s`);
    Object.assign(p.style, { left: `${x}px`, top: `${y}px` });
    layer.append(p);
    setTimeout(() => p.remove(), 1500);
  }
}

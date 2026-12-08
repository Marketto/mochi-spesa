// R01–R02: Mochi viva e interattiva (dal kit di app-forge). Il disegno si crea una volta: umori e gesti cambiano
// con data-mood e con classi sul contenitore .mascot (niente ridisegno). Sguardo e riflessi seguono il dito.
// Gesti: tocco = saluto e un trucco a turno; trascinare sopra = carezza (fusa, cuori); tenere premuto = abbraccio.
// Eventi dell'app (react): good, oops, done. Pausa: dopo 45 s un incoraggiamento, dopo 2 minuti si addormenta.
// Con «riduci movimento» (sistema o impostazione anim-off) resta ferma ma parla.
import { mascotSVG, frase } from "./mascot.js";
import { burst, reducedMotion } from "./mascot-fx.js";
export { reducedMotion };

const TRICKS = ["jump", "flip", "wiggle", "wave"];
const DURATION = { hug: 1400, wave: 1500 }; // come in css/mascot.css; gli altri gesti 1100 ms
const GESTO = { joy: "jump", love: "flip", oops: "wiggle", wow: "", think: "", sad: "", sleep: "", happy: "jump" };
const ALIAS = { sleepy: "sleep" }; // nomi vecchi ancora usati nell'app

/** Collega Mochi al contenitore (di solito il pulsante .mascot). Restituisce mood, say, react, destroy. */
export function mountMochi(el, bubble) {
  let cur = "happy", idleTimer, sleepTimer, moodTimer, gestureTimer, glanceTimer, bubbleTimer, trick = 0, down = null;
  const off = new AbortController(), opt = { passive: true, signal: off.signal }, own = { signal: off.signal };
  const look = { x: 0, y: 0, tx: 0, ty: 0, raf: 0, lastMove: 0 };
  el.innerHTML = mascotSVG({ uid: "mo-main" });
  const svg = el.querySelector("svg");

  const draw = (m, ms = 0) => {
    cur = m; svg.dataset.mood = m;
    clearTimeout(moodTimer);
    if (ms) moodTimer = setTimeout(() => draw("happy"), ms);
  };
  function gesture(g) {
    if (reducedMotion() || !g) return;
    clearTimeout(gestureTimer);
    el.classList.remove(...TRICKS, "hug"); void el.offsetWidth; el.classList.add(g);
    gestureTimer = setTimeout(() => el.classList.remove(g), DURATION[g] || 1100);
  }
  const center = () => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * 0.45]; };

  /** Fumetto: testo già tradotto. */
  function say(text, ms = 2600) {
    if (!bubble || !text) return;
    bubble.textContent = text; bubble.classList.add("show");
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => bubble.classList.remove("show"), ms);
  }
  /** Umore (happy, joy, wow, think, sleep, oops, sad, love) per ms; 0 = resta finché non cambia. */
  function mood(m, ms = 1600) {
    m = ALIAS[m] || m || "happy";
    draw(m, m === "happy" ? 0 : ms); gesture(GESTO[m]); wake(false);
  }
  /** Reazioni ai successi: good (scintille), done (coriandoli), oops. */
  function react(kind) {
    const [x, y] = center();
    if (kind === "done") { draw("love", 3000); gesture("flip"); burst(x, y, 28, ["star", "heart", "dot"]); }
    else if (kind === "oops") { draw("oops", 2400); gesture("wiggle"); }
    else { draw("joy", 1800); gesture("jump"); burst(x, y, 8, ["star", "dot"]); }
    wake(false);
  }

  // Pausa: incoraggiamento dopo 45 s, nanna dopo 2 minuti; un tocco ovunque la sveglia.
  function wake(fromUser = true) {
    clearTimeout(sleepTimer); clearTimeout(idleTimer);
    if (fromUser && cur === "sleep") draw("happy");
    idleTimer = setTimeout(() => { if (document.hidden) return; draw("happy"); say(frase("pausa"), 3200); gesture("wave"); }, 45_000);
    sleepTimer = setTimeout(() => { draw("sleep"); say(frase("nanna"), 3200); }, 120_000);
  }

  // Sguardo: gli occhi inseguono il dito con attenuazione; i riflessi si spostano un po' al contrario (profondità).
  const apply = () => {
    svg.querySelector(".m-look")?.setAttribute("transform", `translate(${look.x.toFixed(2)} ${look.y.toFixed(2)})`);
    svg.querySelectorAll(".m-shine").forEach(s => s.setAttribute("transform", `translate(${(-look.x * 0.35).toFixed(2)} ${(-look.y * 0.35).toFixed(2)})`));
  };
  const loop = () => {
    look.x += (look.tx - look.x) * 0.16; look.y += (look.ty - look.y) * 0.16; apply();
    look.raf = Math.abs(look.tx - look.x) + Math.abs(look.ty - look.y) > 0.03 ? requestAnimationFrame(loop) : 0;
  };
  const lookAt = (dx, dy) => {
    const d = Math.hypot(dx, dy) || 1, k = Math.min(4.5, d / 40); // unità del disegno (viewBox 230)
    look.tx = (dx / d) * k; look.ty = (dy / d) * k * 0.8;
    if (!look.raf && !reducedMotion()) look.raf = requestAnimationFrame(loop);
  };
  addEventListener("pointermove", e => { look.lastMove = performance.now(); const [x, y] = center(); lookAt(e.clientX - x, e.clientY - y); }, opt);
  const glance = () => {
    if (cur !== "sleep" && performance.now() - look.lastMove > 4000 && !document.hidden) {
      const a = Math.random() * Math.PI * 2, far = Math.random() < 0.35 ? 0 : 60 + Math.random() * 80;
      lookAt(Math.cos(a) * far, Math.sin(a) * far * 0.6);
    }
    glanceTimer = setTimeout(glance, 2200 + Math.random() * 3200);
  };

  // Gesti con il dito: tocco, carezza (trascinare sopra), abbraccio (tenere premuto).
  let lastPet = -Infinity;
  const hug = () => {
    if (!down || down.pet || down.dist >= 14) return;
    down.hug = true; draw("joy", 1800); gesture("hug"); say(frase("abbraccio"));
    burst(...center(), 6, ["heart"]);
  };
  el.addEventListener("pointerdown", e => {
    if (!e.isPrimary || e.button > 0 || down) return;
    el.setPointerCapture?.(e.pointerId);
    down = { dist: 0, pet: false, hug: false, px: e.clientX, py: e.clientY, timer: setTimeout(hug, 550) };
  }, own);
  el.addEventListener("pointermove", e => {
    if (!down || !e.isPrimary) return;
    down.dist += Math.hypot(e.clientX - down.px, e.clientY - down.py); down.px = e.clientX; down.py = e.clientY;
    if (!down.pet && down.dist > 40 && !down.hug) { down.pet = true; el.classList.add("pet"); draw("joy"); }
    if (down.pet && performance.now() - lastPet > 2400) { lastPet = performance.now(); say(frase("carezza")); burst(e.clientX, e.clientY, 2, ["heart"]); }
  }, own);
  const up = e => {
    if (!down || !e.isPrimary) return;
    clearTimeout(down.timer);
    const d = down; down = null;
    if (d.pet) { el.classList.remove("pet"); draw("love", 1600); return; }
    if (d.hug || e.type === "pointercancel") return;
    tap(e.clientX, e.clientY);
  };
  const tap = (x, y) => {
    draw(Math.random() < 0.3 ? "wow" : "joy", 1400); say(frase("ciao")); wake();
    gesture(TRICKS[trick++ % TRICKS.length]);
    if (x != null) burst(x, y, 5, ["star", "dot"]);
  };
  el.addEventListener("pointerup", up, own); el.addEventListener("pointercancel", up, own);
  el.addEventListener("contextmenu", e => e.preventDefault(), own); // tenere premuto = abbraccio, non il menu
  // Tastiera: il contenitore è un <button>, Invio/Spazio arrivano come click senza puntatore
  el.addEventListener("click", e => { if (e.detail === 0) tap(); }, own);
  addEventListener("pointerdown", () => wake(), opt);
  wake(); glance();

  function destroy() {
    off.abort(); cancelAnimationFrame(look.raf); clearTimeout(down?.timer); down = null;
    el.classList.remove(...TRICKS, "hug", "pet");
    [idleTimer, sleepTimer, moodTimer, gestureTimer, glanceTimer, bubbleTimer].forEach(clearTimeout);
  }
  return { mood, say, react, destroy };
}

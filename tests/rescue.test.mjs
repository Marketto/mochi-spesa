// R22: il salvagente dell'avvio conferma dentro il suo pannello, mai con confirm() del browser.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import vm from "node:vm";

const src = readFileSync(new URL("../js/rescue.js", import.meta.url), "utf8");

function avvia() {
  const els = {}, timers = [], store = new Map([["mochi.state", "{}"], ["mochi.rev", "3"], ["mochi.dropbox", "x"]]);
  const mk = (id, hidden = false) => ({ id, hidden, textContent: "", focused: false, listeners: {}, style: {}, setAttribute() {},
    focus() { for (const e of Object.values(els)) e.focused = false; this.focused = true; },
    addEventListener(t, f) { this.listeners[t] = f; }, click() { this.clicked = true; } });
  const doc = {
    readyState: "complete", documentElement: { lang: "it" },
    body: { appendChild() {} },
    getElementById: id => els[id] || null,
    createElement: () => {
      const d = mk("");
      Object.defineProperty(d, "innerHTML", { set(h) { for (const m of h.matchAll(/id="([^"]+)"( hidden)?/g)) els[m[1]] = mk(m[1], !!m[2]); } });
      d.querySelector = sel => els[sel.slice(1)];
      els.__pannello = d;
      return d;
    },
  };
  const ctx = {
    document: doc, navigator: { language: "it-IT", userAgent: "test" }, addEventListener() {},
    setTimeout: (f, ms) => timers.push({ f, ms }), URL: { createObjectURL: () => "blob:x" }, Blob: class {},
    localStorage: { get length() { return store.size; }, key: i => [...store.keys()][i], getItem: k => store.get(k) ?? null, removeItem: k => store.delete(k), setItem: (k, v) => store.set(k, v) },
    confirm: () => { throw new Error("confirm() del browser"); }, alert: () => { throw new Error("alert() del browser"); },
  };
  ctx.window = ctx;
  vm.runInNewContext(src, ctx);
  timers.shift().f(); // il salvagente compare dopo l'attesa
  return { els, timers, store };
}

test("mettere da parte i dati: due tocchi nel pannello, focus su Annulla", () => {
  const { els, timers, store } = avvia();
  const b = els["rs-b"], n = els["rs-n"], hint = els["rs-bh"];
  assert.equal(n.hidden, true);
  b.onclick();
  assert.equal(n.hidden, false, "compare Annulla");
  assert.ok(n.focused, "focus su Annulla");
  assert.match(hint.textContent, /Sicuro\?/);
  assert.ok(store.has("mochi.state"), "al primo tocco non si toglie niente");
  b.onclick();
  assert.ok(!store.has("mochi.state") && !store.has("mochi.rev"), "secondo tocco: dati messi da parte");
  assert.ok(store.has("mochi.dropbox"), "la configurazione resta");
  assert.equal(timers.at(-1).ms, 800, "poi ricarica pulita");
});

test("Annulla ed Esc tornano indietro senza togliere niente", () => {
  const { els, store } = avvia();
  const b = els["rs-b"], n = els["rs-n"];
  b.onclick(); n.onclick();
  assert.equal(n.hidden, true); assert.ok(b.focused); assert.ok(store.has("mochi.state"));
  b.onclick();
  let fermato = false;
  els.__pannello.listeners.keydown({ key: "Escape", preventDefault() { fermato = true; } });
  assert.ok(fermato); assert.equal(n.hidden, true); assert.ok(b.focused); assert.ok(store.has("mochi.state"));
});

test("nessuna finestra del browser (alert/confirm/prompt) in js/", () => {
  const trovati = [];
  const giro = d => { for (const f of readdirSync(d, { withFileTypes: true })) {
    const p = `${d}/${f.name}`;
    if (f.isDirectory()) { if (f.name !== "vendor") giro(p); continue; }
    if (!f.name.endsWith(".js")) continue;
    readFileSync(p, "utf8").split("\n").forEach((r, i) => {
      const c = r.replace(/\/\/.*$/, "");
      if (/^\s*\*/.test(r)) return;
      if (/(^|[^\w.$])(window\.)?(alert|confirm|prompt)\s*\(/.test(c) && !/function\s+(alert|confirm|prompt)\b/.test(c)) trovati.push(`${p}:${i + 1}`);
    });
  } };
  giro(new URL("../js", import.meta.url).pathname);
  assert.deepEqual(trovati, []);
});

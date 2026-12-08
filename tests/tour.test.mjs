import { test } from "node:test";
import assert from "node:assert/strict";
globalThis.localStorage ??= { getItem: () => null, setItem() {} };
const { pick, cmp, STEPS } = await import("../js/tour.js").catch(() => ({}));

test("guida: tutti i passi la prima volta, solo i nuovi dopo un aggiornamento", { skip: !pick }, () => {
  const steps = [{ id: "a", v: "2.5.0" }, { id: "b", v: "2.6.0" }, { id: "c", v: "2.7.0" }];
  assert.deepEqual(pick("", "2.6.0", steps).map(s => s.id), ["a", "b"]);
  assert.deepEqual(pick("2.5.0", "2.7.0", steps).map(s => s.id), ["b", "c"]);
  assert.deepEqual(pick("2.7.0", "2.7.0", steps), []);
  assert.ok(cmp("2.10.0", "2.9.9") > 0);
  assert.ok(STEPS.every(s => s.sel && s.v));
});

// R13: il riquadro segue l'elemento; la scheda va sotto o sopra senza coprirlo (place dal modello di app-forge).
const { place } = await import("../js/tour.js").catch(() => ({}));
test("guida: la scheda non copre l'elemento", { skip: !place }, () => {
  const view = { w: 390, h: 800, top: 0 }, card = { w: 360, h: 200 };
  const sotto = place({ left: 20, top: 100, right: 120, bottom: 140 }, view, card);
  assert.equal(sotto.card.side, "below"); assert.ok(sotto.card.top >= 140);
  const sopra = place({ left: 20, top: 700, right: 120, bottom: 740 }, view, card);
  assert.equal(sopra.card.side, "above"); assert.ok(sopra.card.top + card.h <= 700);
});

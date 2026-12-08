// R21: tastiera solo quando serve.
import test from "node:test";
import assert from "node:assert/strict";
import { scrivibile, touch, chiudiTastiera, focusDialogo } from "../js/tastiera.js";

const el = (tag, sel) => ({ tagName: tag, focused: false, blurred: false, matches: s => sel.split(",").some(x => s.includes(x)), focus() { this.focused = true; }, blur() { this.blurred = true; } });
const mm = coarse => q => ({ matches: coarse && q.includes("coarse") });

test("campi che aprono la tastiera", () => {
  const input = { matches: s => s.startsWith("input:not") }, btn = { matches: () => false };
  assert.equal(scrivibile(input), true); assert.equal(scrivibile(btn), false); assert.equal(scrivibile(null), false);
});

test("fine azione: il campo a fuoco perde il focus", () => {
  const input = { matches: () => true, blur() { this.b = true; } };
  assert.equal(chiudiTastiera({ activeElement: input }), true); assert.ok(input.b);
  assert.equal(chiudiTastiera({ activeElement: { matches: () => false } }), false);
});

test("dialogo: campo su computer, titolo sul telefono", () => {
  const campo = el("INPUT", "input"), titolo = el("H2", "h2");
  const dlg = { querySelector: s => (s.startsWith("input") ? campo : titolo) };
  assert.equal(focusDialogo(dlg, mm(false)), campo);
  assert.equal(focusDialogo(dlg, mm(true)), titolo); assert.equal(titolo.tabIndex, -1);
  assert.equal(touch(mm(true)), true);
});

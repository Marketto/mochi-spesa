// R17: il worker dei volantini risponde con l'avanzamento e poi con i prodotti trovati (come findProducts).
import test from "node:test";
import assert from "node:assert/strict";
import { findProducts } from "../js/logic/volantino.js";

test("worker dei volantini: avanzamento e risultato", async () => {
  const msgs = [];
  globalThis.self = { postMessage: m => msgs.push(m) };
  await import("../js/workers/volantino.worker.js");
  const text = "Caffè macinato 250 g\n2,49 €\nAmmorbidente 1 l 1,19 €";
  self.onmessage({ data: { text, nomi: ["caffè", "ammorbidente"] } });
  assert.deepEqual(msgs.filter(m => "progress" in m).map(m => m.progress), [0.5, 1]);
  assert.deepEqual(msgs.at(-1).result, findProducts(text, ["caffè", "ammorbidente"]));
  assert.ok(msgs.at(-1).result.length >= 1);
});

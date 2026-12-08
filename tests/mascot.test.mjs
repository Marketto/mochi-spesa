// R01–R04: Mochi passa il controllo della mascotte di app-forge, in tutti gli umori; id unici; icona generata.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { MOODS } from "../js/mascot-kit.js";
import { mascotSVG, COLORS } from "../js/mascot.js";
import { checkMascot } from "../tools/mascotte-check.mjs";

test("Mochi passa il controllo in tutti gli umori", () => {
  for (const mood of MOODS) {
    const full = mascotSVG({ mood, uid: "f" + mood }), mini = mascotSVG({ mood, uid: "m" + mood, mini: true });
    const { iconBg, ...col } = COLORS; // iconBg può avere tre tinte separate da virgola
    assert.deepEqual(checkMascot(full, mini, col), [], mood);
    assert.match(full, new RegExp(`data-mood="${mood}"`));
  }
});

test("due Mochi nella stessa pagina non condividono id", () => {
  const ids = s => [...s.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  const a = ids(mascotSVG()), b = ids(mascotSVG());
  assert.ok(a.length > 0);
  assert.equal(a.filter(i => b.includes(i)).length, 0);
});

test("il cestino non copre il viso e la mini non ha zampe né cestino", () => {
  const mini = mascotSVG({ mini: true, uid: "x" });
  for (const c of ["m-paws", "m-feet", "m-acc", "m-twinkles"]) assert.ok(!mini.includes(`class="${c}`), c);
  assert.ok(mascotSVG({ uid: "y" }).includes('class="m-acc"'));
});

test("icona e favicon generate dalla mascotte (npm run app-icon)", () => {
  assert.match(fs.readFileSync(new URL("../icons/icon.svg", import.meta.url), "utf8"), /m-acc/);
  assert.match(fs.readFileSync(new URL("../icons/favicon.svg", import.meta.url), "utf8"), /m-head/);
  assert.match(fs.readFileSync(new URL("../index.html", import.meta.url), "utf8"), /href="icons\/favicon\.svg"/);
});

test("ogni frase della mascotte esiste in italiano", () => {
  const src = fs.readFileSync(new URL("../js/mascot-live.js", import.meta.url), "utf8");
  const it = JSON.parse(fs.readFileSync(new URL("../locales/it.json", import.meta.url)));
  for (const [, k] of src.matchAll(/frase\("(\w+)"\)/g)) assert.ok(it[`phr.${k}`], k);
});

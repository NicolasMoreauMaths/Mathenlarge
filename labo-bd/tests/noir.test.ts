// L'album sombre : seulement en 3e, la gomme avance, et ses réglages sont contrôlés.
import assert from "node:assert/strict";
import { test } from "node:test";
import { errorsAfter } from "./broken.ts";
import { content } from "./kit.ts";

test("seul l'album de 3e est sombre, et la gomme avance de scène en scène", () => {
  assert.deepEqual(content.arcs.filter((a) => a.noir).map((a) => a.level), ["3e"]); const { noir, scenes } = content.arcs.at(-1)!;
  assert.equal(noir!.erased.length, scenes.length); assert.ok(noir!.erased.at(-1)! > noir!.erased[0]!); assert.ok(!noir!.spared.includes("hero"));
  // Il ne traverse pas une planche où il est déjà dessiné.
  for (const s of scenes.filter((x) => noir!.crosses.includes(x.id))) assert.ok(!s.comic_panels.some((p) => p.actors.some((a) => a.who === noir!.prowler.who)), s.id);
});
test("le contrôle du contenu voit un album sombre mal réglé", () => {
  const dark = (change: (n: any) => void) => errorsAfter((b) => change(b.arcs[3]!.data.noir));
  assert.match(dark((n) => { n.erased.pop(); }), /un nombre par scène/); assert.match(dark((n) => { n.erased[3] = 0; }), /ne diminuent pas/); assert.match(dark((n) => { n.prowler.costume = "tutu"; }), /costume inconnu/); assert.match(dark((n) => { n.crosses.push("6e-01-kiosque"); }), /scène inconnue/); assert.match(dark((n) => { n.visits.warning = 2; }), /6 secondes/); assert.match(dark((n) => { n.spared.push("moi"); }), /personnage inconnu/);
});

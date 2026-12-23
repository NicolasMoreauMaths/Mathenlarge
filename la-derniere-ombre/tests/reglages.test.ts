import assert from "node:assert/strict";
import { test } from "node:test";
import { nettoyer } from "../src/reglages.ts";
import type { Reglages } from "../src/reglages.ts";

const D: Reglages = { ambiance: 70, bruitages: 80, lumiere: 50, peur: "forte", avatar: 0, camera: 50, inverse: false, image: "auto", reduit: false, lent: false };
test("des réglages abîmés ou anciens ne cassent rien", () => {
  assert.deepEqual(nettoyer({}, D), D); assert.deepEqual(nettoyer({ ambiance: "fort", image: "ultra", avatar: -3, camera: 900, inconnu: 1 }, D), { ...D, camera: 100 });
  assert.deepEqual(nettoyer({ peur: "douce", douce: true, avatar: 4 }, D), { ...D, peur: "douce", avatar: 4 }); assert.equal(nettoyer({ peur: "énorme" }, D).peur, "forte"); assert.equal(nettoyer({ ambiance: NaN }, D).ambiance, 70);
});

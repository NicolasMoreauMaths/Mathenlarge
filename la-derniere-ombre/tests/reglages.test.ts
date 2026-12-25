import assert from "node:assert/strict";
import { test } from "node:test";
import { nettoyer } from "../src/reglages.ts";
import { ETAPES as OMBRE } from "../src/enigmes.ts";
import { ETAPES as CHAISE } from "../src/chaise/enigmes.ts";
import { ETAPES as COLLE } from "../src/colle/enigmes.ts";
import { ENIGMES, aCompter } from "../src/site.ts";
import type { Reglages } from "../src/reglages.ts";

const D: Reglages = { ambiance: 70, bruitages: 80, lumiere: 50, peur: "forte", avatar: 0, camera: 50, inverse: false, image: "auto", reduit: false, lent: false, capteur: true, reflexes: true };
test("des réglages abîmés ou anciens ne cassent rien", () => {
  assert.deepEqual(nettoyer({}, D), D); assert.deepEqual(nettoyer({ ambiance: "fort", image: "ultra", avatar: -3, camera: 900, inconnu: 1 }, D), { ...D, camera: 100 });
  assert.deepEqual(nettoyer({ peur: "douce", douce: true, avatar: 4 }, D), { ...D, peur: "douce", avatar: 4 }); assert.equal(nettoyer({ peur: "énorme" }, D).peur, "forte"); assert.equal(nettoyer({ ambiance: NaN }, D).ambiance, 70);
});

test("l'XP du site : chaque énigme passée compte, et la fin de l'histoire les compte toutes", () => {
  for (const [histoire, etapes] of [["la-derniere-ombre", OMBRE], ["la-chaise-vide", CHAISE], ["heure-de-colle", COLLE]] as const) {
    const enigmes: readonly string[] = ENIGMES[histoire];
    for (const e of enigmes) assert.ok((etapes as readonly string[]).includes(e), `${e} : étape inconnue`);
    assert.deepEqual(aCompter(histoire, etapes, etapes[0]!), {});
    assert.deepEqual(Object.keys(aCompter(histoire, etapes, etapes.at(-1)!)), [...enigmes]);
    assert.deepEqual(Object.keys(aCompter(histoire, etapes, etapes.at(-1)!, true)), [...enigmes, "fin"]);
  }
});

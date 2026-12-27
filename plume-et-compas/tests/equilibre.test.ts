// Capacités propres aux personnages, sur les vraies cartes du jeu.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { loadContent } from "../src/content/load-node.ts";
import { applyStatus, playCard, startCombat } from "../src/engine/combat.ts";
import { rngFromSeed } from "../src/engine/rng.ts";
import { deckOf, inHand } from "./helpers.ts";

const content = loadContent();
const fight = (...deck: string[]) => startCombat(content, {
  act: 1, tier: "normal", encounter: "test", enemies: ["denominateur-fou"], deck: deckOf(...deck), relics: [],
  hp: 70, maxHp: 70, streak: 0, rng: rngFromSeed("equilibre", "combat"),
});

describe("Solide", () => {
  for (const [id, outcome, hits] of [["fondations", "correct", 1], ["regle-graduee", "none", 1], ["reduction", "wrong", 0]] as const) {
    it(`${id} : ${hits ? "blesse un ennemi" : "ne fait rien"}`, () => {
      const s = fight(id);
      applyStatus(s, content, "player", "solide", 1);
      const before = s.enemies[0]!.hp;
      playCard(s, content, inHand(s, id), s.enemies[0]!.uid, outcome);
      assert.equal(before - s.enemies[0]!.hp, hits * 4);
    });
  }
});

describe("Rebond", () => {
  it("bonne réponse : blocage, 4 dégâts et une carte, puis le Rebond est dépensé", () => {
    const s = fight("equerre", "rythme-regulier", "equerre", "equerre", "equerre", "equerre", "equerre", "equerre");
    if (!s.hand.some((c) => c.id === "rythme-regulier")) s.hand.push(...s.draw.splice(s.draw.findIndex((c) => c.id === "rythme-regulier"), 1));
    applyStatus(s, content, "player", "rebond", 1);
    const before = s.enemies[0]!.hp, hand = s.hand.length;
    playCard(s, content, inHand(s, "rythme-regulier"), undefined, "correct");
    assert.equal(before - s.enemies[0]!.hp, 4);
    assert.equal(s.hand.length, hand);
    assert.equal(s.player.statuses["rebond"], undefined);
  });
  it("une erreur ne le dépense pas", () => {
    const s = fight("rythme-regulier");
    applyStatus(s, content, "player", "rebond", 1);
    const before = s.enemies[0]!.hp;
    playCard(s, content, inHand(s, "rythme-regulier"), undefined, "wrong");
    assert.equal(s.enemies[0]!.hp, before);
    assert.equal(s.player.statuses["rebond"]?.stacks, 1);
  });
});

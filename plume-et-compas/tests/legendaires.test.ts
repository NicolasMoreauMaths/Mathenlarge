// Cartes légendaires : où on les gagne, et ce que chacune change au jeu.

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { loadContent } from "../src/content/load-node.ts";
import type { Content } from "../src/content/types.ts";
import { endTurn, foresee, playCard, startCombat } from "../src/engine/combat.ts";
import type { CombatState } from "../src/engine/combat.ts";
import { rngFromSeed } from "../src/engine/rng.ts";
import { addCard, applyRunEffects, copyableCards, newRun, resolvePending, rollCards } from "../src/engine/run.ts";
import type { CombatEffect } from "../src/schemas/effects.ts";
import { content as fixture, deckOf } from "./helpers.ts";

const game: Content = loadContent();
const legends = Object.values(game.cards).filter((c) => c.rarity === "legendary");
const isLegend = (id: string) => game.cards[id]!.rarity === "legendary";

/** Combat sur le contenu de test, avec les vrais états et un vrai légendaire déjà posé. */
function duel(status: string, effects: CombatEffect[], streak = 0): { content: Content; state: CombatState; play: (o: "correct" | "hinted" | "wrong") => void } {
  const content: Content = { ...fixture, statuses: game.statuses, cards: { ...fixture.cards, essai: { ...fixture.cards.frappe!, id: "essai", type: "attack", cost: 1, effects, combo: [] } } };
  const state = startCombat(content, { act: 1, tier: "normal", encounter: "test", enemies: ["mannequin"], deck: deckOf(...Array.from({ length: 12 }, () => "essai")), relics: [], hp: 50, maxHp: 50, streak, rng: rngFromSeed("l", "combat") });
  if (status) state.player.statuses[status] = { stacks: 1 };
  state.enemies[0]!.hp = state.enemies[0]!.maxHp = 9999;
  state.log = [];
  return { content, state, play: (o) => void playCard(state, content, state.hand[0]!.uid, 1, o) };
}
const hits = (s: CombatState) => s.log.filter((e) => e.t === "damage" && e.target === 1).length;
const strike: CombatEffect[] = [{ type: "damage", amount: 4, target: "enemy" }];

describe("gagner une légendaire", () => {
  it("chaque deck a la sienne, et une seule", () => {
    assert.deepEqual(legends.map((c) => c.deck).sort(), game.decks.map((d) => d.id).sort());
  });
  it("seul un boss en propose, et seulement celle du deck", () => {
    for (const d of game.decks) {
      const run = newRun(game, { seed: "L", level: "4e", deck: d.id });
      const roll = (kind: "normal" | "elite" | "boss" | "shop") => Array.from({ length: 300 }, () => rollCards(run, game, kind, 3, run.rng.reward).map((c) => c.id));
      for (const kind of ["normal", "elite", "shop"] as const) assert.ok(!roll(kind).flat().some(isLegend), `${d.id} : légendaire en « ${kind} »`);
      const boss = roll("boss"), found = boss.filter((o) => o.some(isLegend));
      assert.ok(found.length > 30 && found.length < 200, `${d.id} : ${found.length} fois sur 300`);
      assert.ok(boss.flat().filter(isLegend).every((id) => game.cards[id]!.deck === d.id));
    }
  });
  it("jamais en double : ni par un autre boss, ni en la copiant, ni dans une rencontre", () => {
    for (const c of legends) {
      const run = newRun(game, { seed: "U", level: "4e", deck: c.deck! });
      const mine = addCard(run, c.id);
      for (let i = 0; i < 200; i++) assert.ok(!rollCards(run, game, "boss", 3, run.rng.reward).some((o) => o.id === c.id));
      assert.ok(!copyableCards(run, game).includes(mine));
      run.pending = [{ kind: "copy_card" }];
      resolvePending(run, game, mine.uid);
      const other = newRun(game, { seed: "U", level: "4e", deck: c.deck! });
      for (let i = 0; i < 200; i++) applyRunEffects(other, game, [{ type: "gain_card", card_type: "power" }]);
      assert.equal(run.deck.filter((x) => x.id === c.id).length, 1);
      assert.ok(!other.deck.some((x) => isLegend(x.id)));
    }
  });
  it("l'amélioration change toujours le texte de la carte, pas seulement son coût", () => {
    for (const c of legends) assert.ok(c.upgrade?.effects || c.upgrade?.keywords, c.id);
  });
});

describe("Licorne", () => {
  it("la carte agit deux fois quand la série atteint 2, 4, 6…", () => {
    const { state, play, content } = duel("licorne", strike);
    const seen: number[] = [];
    for (let i = 0; i < 6; i++) { state.log = []; state.player.energy = 9; if (!state.hand.length) endTurn(state, content); state.log = []; state.player.energy = 9; play("correct"); seen.push(hits(state)); }
    assert.deepEqual(seen, [1, 2, 1, 2, 1, 2]);
  });
  it("ni une erreur ni une réponse avec indice ne déclenchent la Licorne", () => {
    for (const o of ["hinted", "wrong"] as const) {
      const { state, play } = duel("licorne", strike, 2);
      play(o);
      assert.equal(hits(state), 1, o);
    }
  });
  it("l'annonce dit la même chose que le jeu", () => {
    for (const streak of [0, 1, 2, 3]) {
      const { state, content, play } = duel("licorne", strike, streak);
      const told = foresee(state, content, "correct")?.type === "replay";
      play("correct");
      assert.equal(told, hits(state) === 2, `série ${streak}`);
    }
  });
});

describe("Dragon", () => {
  it("le blocage reste d'un tour à l'autre", () => {
    const left = (status: string) => { const { state, content } = duel(status, strike); state.player.block = 500; endTurn(state, content); return state.player.block; };
    assert.equal(left(""), 0);
    assert.ok(left("dragon") > 400);
  });
});

describe("Kraken", () => {
  it("les taches des ennemis ne diminuent plus, mais agissent toujours", () => {
    const after = (status: string) => {
      const { state, content } = duel(status, strike);
      const e = state.enemies[0]!;
      e.statuses.tache = { stacks: 5 };
      endTurn(state, content); endTurn(state, content);
      return [e.statuses.tache?.stacks, e.maxHp - e.hp];
    };
    assert.deepEqual(after(""), [3, 9]);
    assert.deepEqual(after("kraken"), [5, 10]);
  });
  it("les autres états s'usent comme d'habitude", () => {
    const { state, content } = duel("kraken", strike);
    state.enemies[0]!.statuses.weak = { stacks: 1 };
    endTurn(state, content);
    assert.equal(state.enemies[0]!.statuses.weak, undefined);
  });
});

describe("Phénix", () => {
  it("première erreur du tour : la carte revient en main avec son encre, sans agir", () => {
    const { state, play, content } = duel("phenix", strike, 4);
    const uid = state.hand[0]!.uid, energy = state.player.energy, n = state.hand.length;
    assert.equal(foresee(state, content, "wrong")?.type, "take_back");
    play("wrong");
    assert.ok(state.hand.some((c) => c.uid === uid) && !state.discard.some((c) => c.uid === uid));
    assert.deepEqual([state.hand.length, state.player.energy, hits(state), state.streak], [n, energy, 0, 0]);
  });
  it("deuxième erreur du tour : la carte agit affaiblie ; au tour suivant, le Phénix est de retour", () => {
    const { state, play, content } = duel("phenix", strike);
    play("wrong");
    assert.equal(foresee(state, content, "wrong"), null);
    const energy = state.player.energy;
    play("wrong");
    assert.deepEqual([hits(state), state.player.energy], [1, energy - 1]);
    endTurn(state, content);
    assert.equal(foresee(state, content, "wrong")?.type, "take_back");
  });
});

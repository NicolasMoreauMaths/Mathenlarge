// Decks de départ : choix, cartes réservées, cartes qui grandissent, défi du jour.

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { loadContent } from "../src/content/load-node.ts";
import type { Content } from "../src/content/types.ts";
import { bonusOf, endTurn, playCard, startCombat } from "../src/engine/combat.ts";
import { botPlay } from "../src/engine/bot.ts";
import { dailyDeck, shiftDate } from "../src/engine/daily.ts";
import { runTally } from "../src/engine/progress.ts";
import { rngFromSeed } from "../src/engine/rng.ts";
import { deckOfRun, newRun, rollCards } from "../src/engine/run.ts";
import type { CombatEffect } from "../src/schemas/effects.ts";
import { content as fixture, deckOf } from "./helpers.ts";

/** Le vrai contenu : ces tests portent sur ses decks (structure), jamais sur des valeurs d'équilibrage. */
const game: Content = loadContent();
const quizTypes = new Set<string>(game.rules.quiz.card_types);

/** Contenu de test avec une carte sur mesure. */
function withCard(effects: CombatEffect[], over: object = {}): Content {
  const base = fixture.cards.frappe!;
  return { ...fixture, cards: { ...fixture.cards, essai: { ...base, id: "essai", tags: [], type: "attack", cost: 0, effects, combo: [], ...over } } };
}
const duel = (content: Content, streak = 0) => startCombat(content, {
  act: 1, tier: "normal", encounter: "test", enemies: ["mannequin"], deck: deckOf("essai", "essai"), relics: [], hp: 50, maxHp: 50, streak, rng: rngFromSeed("d", "combat"),
});

describe("choix du deck", () => {
  it("chaque deck donne ses cartes et son objet de départ", () => {
    for (const d of game.decks) {
      const run = newRun(game, { seed: "A", level: "5e", deck: d.id });
      assert.equal(run.deckId, d.id);
      assert.equal(run.deck.length, d.starting_deck.reduce((n, x) => n + x.count, 0));
      assert.deepEqual(run.relics, d.starting_relics);
    }
  });
  it("sans choix, ou partie d'avant les decks : le premier de la liste", () => {
    const run = newRun(game, { seed: "A", level: "5e" });
    assert.equal(run.deckId, game.decks[0]!.id);
    delete run.deckId;
    assert.equal(deckOfRun(run, game).id, game.decks[0]!.id);
  });
  it("on ne propose jamais la carte d'un autre deck, et toujours une du sien", () => {
    for (const d of game.decks) {
      const run = newRun(game, { seed: "B", level: "4e", deck: d.id });
      for (let i = 0; i < 80; i++) {
        const decks = rollCards(run, game, "normal", 3, run.rng.reward).map((c) => game.cards[c.id]!.deck);
        assert.ok(decks.every((x) => !x || x === d.id), `${d.id} : ${decks}`);
        assert.ok(decks.includes(d.id), `${d.id} : aucune carte du deck`);
      }
    }
  });
  it("aucun deck ne permet d'éviter un thème", () => {
    for (const d of game.decks) {
      const tags = new Set(Object.values(game.cards).filter((c) => c.deck === d.id && quizTypes.has(c.type)).flatMap((c) => c.tags));
      for (const t of game.rules.themes) assert.ok(tags.has(t.id), `${d.id} : rien sur ${t.id}`);
    }
  });
  it("une partie entière se joue avec chaque deck ; la victoire compte pour lui", () => {
    for (const d of game.decks) {
      let won = 0;
      for (let i = 0; i < 6; i++) {
        const run = newRun(game, { seed: `p${i}`, level: "3e", deck: d.id });
        assert.ok(botPlay(run, game, { accuracy: 1, rng: rngFromSeed(`p${i}`, "bot") }).finished);
        assert.equal(runTally(run)[`victory@${d.id}`], run.screen.kind === "victory" ? 1 : 0);
        won += run.screen.kind === "victory" ? 1 : 0;
      }
      assert.ok(won > 0, `${d.id} : aucune victoire sans une seule erreur`);
    }
  });
  it("défi du jour : même deck pour tous, et tous les decks passent dans le mois", () => {
    const days = Array.from({ length: 31 }, (_, i) => shiftDate("2027-01-01", i));
    const picked = days.map((date) => newRun(game, { seed: "x", level: "5e", daily: date, deck: game.decks[1]!.id }).deckId);
    assert.deepEqual(picked, days.map((date) => dailyDeck(game.daily, game.decks, date).id));
    assert.equal(new Set(picked).size, game.decks.length);
  });
});

describe("cartes qui grandissent", () => {
  it("avec la série, jusqu'au plafond", () => {
    const e: CombatEffect = { type: "damage", amount: 4, target: "enemy", bonus: { per: "streak", amount: 1, max: 3 } };
    const c = withCard([e]);
    const s = duel(c, 2);
    assert.equal(bonusOf(s, e), 2);
    s.streak = 9;
    assert.equal(bonusOf(s, e), 3);
    const hp = s.enemies[0]!.hp;
    playCard(s, c, s.hand[0]!.uid, 1, "none");
    assert.equal(hp - s.enemies[0]!.hp, 7);
  });
  it("avec le blocage (+1 pour 2) et avec un état de l'ennemi visé", () => {
    const parBlocage: CombatEffect = { type: "damage", amount: 1, target: "enemy", bonus: { per: "block", every: 2, amount: 1, max: 20 } };
    const parEtat: CombatEffect = { type: "damage", amount: 1, target: "enemy", bonus: { per: "status", status: "weak", on: "target", amount: 2, max: 20 } };
    const s = duel(withCard([parBlocage]));
    s.player.block = 7;
    s.enemies[0]!.statuses.weak = { stacks: 3 };
    assert.equal(bonusOf(s, parBlocage), 3);
    assert.equal(bonusOf(s, parEtat, 1), 6);
    assert.equal(bonusOf(s, parEtat), 0, "sans cible, pas de bonus");
  });
  it("« cleanse » efface les états gênants et garde les bons", () => {
    const c = withCard([{ type: "cleanse" }], { target: "self", type: "skill" });
    const s = duel(c);
    s.player.statuses = { weak: { stacks: 2 }, force: { stacks: 1 } };
    playCard(s, c, s.hand[0]!.uid, undefined, "none");
    assert.deepEqual(Object.keys(s.player.statuses), ["force"]);
  });
});

describe("Rebond", () => {
  it("se gagne sur une erreur, sert à la bonne réponse suivante, une seule fois", () => {
    const s = startCombat(game, {
      act: 1, tier: "normal", encounter: "test", enemies: ["volcan-de-minuit"], deck: deckOf(...Array<string>(9).fill("coup-de-plume")),
      relics: ["balle-rebondissante"], hp: 70, maxHp: 70, streak: 0, rng: rngFromSeed("r", "combat"),
    });
    const play = (o: "correct" | "wrong") => playCard(s, game, s.hand[0]!.uid, 1, o);
    play("wrong");
    assert.equal(s.player.statuses.rebond?.stacks, 1);
    const cards = s.hand.length;
    play("correct");
    assert.equal(s.player.statuses.rebond, undefined);
    assert.ok(s.player.block > 0);
    assert.equal(s.hand.length, cards, "une carte jouée, une piochée");
    const block = s.player.block;
    play("correct");
    assert.equal(s.player.block, block, "plus de Rebond : plus de bonus");
    endTurn(s, game);
  });
});

// Les façons de jouer : effacer sa main, tout dépenser d'un coup, compter ce
// qu'on a joué ; et des récompenses qui aident à finir ce qu'on a commencé.

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { loadContent } from "../src/content/load-node.ts";
import type { Content } from "../src/content/types.ts";
import { applyStatus, canPlay, drainLog, endTurn, playCard, startCombat } from "../src/engine/combat.ts";
import type { CombatState } from "../src/engine/combat.ts";
import { rngFromSeed } from "../src/engine/rng.ts";
import { newRun, rollCards } from "../src/engine/run.ts";
import type { CardDef } from "../src/schemas/cards.ts";
import type { StatusDef } from "../src/schemas/statuses.ts";
import { content as base, deckOf, inHand } from "./helpers.ts";

const real = loadContent();
const card = (id: string, type: CardDef["type"], effects: CardDef["effects"], keywords: CardDef["keywords"] = []): CardDef => ({ ...base.cards.garde!, id, name: id, type, target: type === "attack" ? "enemy" : "self", tags: [], effects, combo: [], keywords, upgrade: undefined });
const etat = (id: string, extra: Partial<StatusDef>): StatusDef => ({ ...base.statuses.force!, id, name: id, modifiers: [], triggers: [], ...extra });
const content: Content = {
  ...base,
  cards: {
    ...base.cards,
    ...Object.fromEntries([
      card("vide-main", "defense", [{ type: "block", amount: 1 }, { type: "exhaust_hand", amount: 2 }]),
      card("verse-tout", "attack", [{ type: "spend_energy" }, { type: "damage", amount: 1, target: "enemy", bonus: { per: "energy", amount: 5, max: 50 } }], ["all_energy"]),
      card("relie", "attack", [{ type: "spend_status", status: "point" }, { type: "damage", amount: 2, target: "enemy", bonus: { per: "status", status: "point", on: "self", amount: 3, max: 30 } }]),
      card("rafale", "attack", [{ type: "damage", amount: 1, target: "enemy", bonus: { per: "played", amount: 2, max: 20 } }]),
      card("balai", "attack", [{ type: "damage", amount: 1, target: "enemy", bonus: { per: "exhausted", amount: 4, max: 8 } }]),
      card("coup", "attack", [{ type: "damage", amount: 5, target: "enemy" }]),
    ].map((c) => [c.id, { ...c, cost: 0 }])),
  },
  statuses: {
    ...base.statuses,
    point: etat("point", {}),
    abri: etat("abri", { triggers: [{ on: "card_exhausted", effects: [{ type: "block", amount: 3, per_stack: true }] }] }),
  },
};
const combat = (...deck: string[]): CombatState => {
  const s = startCombat(content, { act: 1, tier: "normal", encounter: "test", enemies: ["mannequin"], deck: deckOf(...deck), relics: [], hp: 50, maxHp: 50, streak: 0, rng: rngFromSeed("facons", "combat") });
  s.enemies[0]!.hp = s.enemies[0]!.maxHp = 500;
  drainLog(s);
  return s;
};
const perdus = (s: CombatState, f: () => void): number => { const a = s.enemies[0]!.hp; f(); return a - s.enemies[0]!.hp; };
const jouer = (s: CombatState, id: string): void => { playCard(s, content, inHand(s, id), undefined, "none"); };

describe("effacer des cartes de sa main", () => {
  it("les plus à gauche quittent le combat, jamais la carte jouée", () => {
    const s = combat("vide-main", "garde", "garde", "garde", "garde"), uid = inHand(s, "vide-main");
    const attendu = s.hand.filter((c) => c.uid !== uid).slice(0, 2).map((c) => c.uid);
    playCard(s, content, uid, undefined, "none");
    assert.deepEqual(s.exhaust.map((c) => c.uid), attendu);
    assert.deepEqual(s.log.flatMap((e) => (e.t === "exhaust" ? [e.uid] : [])), attendu);
    assert.ok(s.discard.some((c) => c.uid === uid));
  });
  it("une main trop courte ne bloque rien", () => {
    const s = combat("vide-main", "garde");
    jouer(s, "vide-main");
    assert.equal(s.hand.length, 0);
    assert.equal(s.exhaust.length, 1);
  });
  it("chaque carte effacée réveille les états qui l'attendent, et compte pour les bonus", () => {
    const s = combat("vide-main", "garde", "garde", "balai");
    applyStatus(s, content, "player", "abri", 2);
    // le balai doit rester en main : il passe à droite
    s.hand.sort((a, b) => Number(a.id === "balai") - Number(b.id === "balai"));
    jouer(s, "vide-main");
    assert.equal(s.player.block, 1 + 2 * 6);
    assert.equal(perdus(s, () => jouer(s, "balai")), 1 + 8);
  });
});

describe("tout dépenser d'un coup", () => {
  it("l'encre restante part, et fait grandir le coup", () => {
    const s = combat("verse-tout", "verse-tout");
    assert.equal(s.player.energy, 3);
    assert.equal(perdus(s, () => jouer(s, "verse-tout")), 16);
    assert.equal(s.player.energy, 0);
    assert.ok(s.log.some((e) => e.t === "spend" && e.what === "energy" && e.amount === 3));
    // sans encre, la carte se joue encore, au plus faible
    assert.ok(canPlay(s, content, inHand(s, "verse-tout")).ok);
    assert.equal(perdus(s, () => jouer(s, "verse-tout")), 1);
  });
  it("les points sont tous reliés, une seule fois", () => {
    const s = combat("relie", "relie");
    applyStatus(s, content, "player", "point", 4);
    assert.equal(perdus(s, () => jouer(s, "relie")), 14);
    assert.equal(s.player.statuses.point, undefined);
    assert.equal(perdus(s, () => jouer(s, "relie")), 2);
  });
});

describe("les cartes déjà jouées ce tour-ci", () => {
  it("renforcent la suivante, et le compte repart à zéro au tour d'après", () => {
    const s = combat("coup", "coup", "rafale", "rafale", "garde");
    jouer(s, "coup"); jouer(s, "coup");
    assert.equal(perdus(s, () => jouer(s, "rafale")), 5);
    assert.equal(perdus(s, () => jouer(s, "rafale")), 7);
    endTurn(s, content);
    assert.equal(perdus(s, () => jouer(s, "rafale")), 1);
  });
});

describe("dans le vrai jeu", () => {
  it("trois façons de jouer par personnage, et de quoi remplir chacune", () => {
    for (const d of real.decks) {
      assert.equal(d.styles.length, 3, d.name);
      for (const s of d.styles) assert.ok(Object.values(real.cards).filter((c) => c.deck === d.id && c.style === s.id).length >= 5, `${d.name} : ${s.name}`);
    }
  });
  it("l'Inspiration double une attaque, une seule", () => {
    const s = startCombat(real, { act: 1, tier: "normal", encounter: "test", enemies: [Object.keys(real.enemies)[0]!], deck: deckOf("boulette", "boulette"), relics: [], hp: 50, maxHp: 50, streak: 0, rng: rngFromSeed("i", "combat") });
    s.enemies[0]!.hp = 500;
    applyStatus(s, real, "player", "inspiration", 1);
    const coup = (): number => { const a = s.enemies[0]!.hp; playCard(s, real, inHand(s, "boulette"), undefined, "none"); return a - s.enemies[0]!.hp; };
    assert.equal(coup(), 10);
    assert.equal(coup(), 5);
  });
  it("la Réserve rend son encre au tour suivant, puis disparaît", () => {
    const s = startCombat(real, { act: 1, tier: "normal", encounter: "test", enemies: [Object.keys(real.enemies)[0]!], deck: deckOf("boulette"), relics: [], hp: 50, maxHp: 50, streak: 0, rng: rngFromSeed("r", "combat") });
    applyStatus(s, real, "player", "reserve", 2);
    endTurn(s, real);
    assert.equal(s.player.energy, real.rules.player.energy_per_turn + 2);
    assert.equal(s.player.statuses.reserve, undefined);
  });
  it("une façon de jouer commencée revient plus souvent dans les récompenses", () => {
    const part = (debut: string[]): number => {
      const run = newRun(real, { seed: "STYLE", level: "5e", deck: "encrier" });
      run.deck.push(...debut.map((id, i) => ({ uid: 900 + i, id, upgraded: false })));
      let vus = 0, tous = 0;
      for (let i = 0; i < 400; i++) for (const c of rollCards(run, real, "normal", 3, rngFromSeed(`s${i}`, "reward"))) { const d = real.cards[c.id]!; if (d.style) { tous++; if (d.style === "flots") vus++; } }
      return vus / tous;
    };
    const flots = Object.values(real.cards).filter((c) => c.style === "flots").slice(0, 2).map((c) => c.id);
    assert.ok(part(flots) > part([]) + 0.08);
  });
});

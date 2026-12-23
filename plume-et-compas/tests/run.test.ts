import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { botPlay, botStep } from "../src/engine/bot.ts";
import { rngFromSeed } from "../src/engine/rng.ts";
import {
  applyRunEffects, campfireRest, campfireRevise, combatEndTurn, combatPlay, drawExercise, enterNode, eventChoose, newRun, proceed,
  reachable, recordAnswer, resolvePending, shopBuyCard, shopBuyRelic, shopRemoveCard, upgradableCards,
} from "../src/engine/run.ts";
import type { RunState } from "../src/engine/run.ts";
import { content } from "./helpers.ts";

const start = (seed = "partie") => newRun(content, { seed, level: "5e" });
const bot = (seed: string, accuracy: number) => ({ accuracy, hintRate: 0.1, rng: rngFromSeed(seed, "bot") });

/** Place la partie sur une salle du type voulu (en forçant le type de la première salle accessible). */
function enter(run: RunState, type: "combat" | "elite" | "boss" | "event" | "shop" | "campfire"): void {
  const id = reachable(run)[0]!;
  run.map.nodes[id]!.type = type;
  enterNode(run, content, id);
}
/** Gagne le combat en cours en mettant les ennemis à 1 PV. */
function win(run: RunState): void {
  if (run.screen.kind !== "combat") throw new Error("pas en combat");
  const c = run.screen.combat;
  for (const e of c.enemies) { e.hp = 1; e.block = 0; }
  while (run.screen.kind === "combat") {
    const cb = run.screen.combat;
    let card = cb.hand.find((h) => h.id === "frappe");
    if (!card) {
      // on va chercher une Frappe dans la pioche ou la défausse : le test ne dépend pas du tirage
      const pile = cb.draw.some((h) => h.id === "frappe") ? cb.draw : cb.discard;
      card = pile.splice(pile.findIndex((h) => h.id === "frappe"), 1)[0]!;
      cb.hand.push(card);
    }
    if (cb.player.energy < 1) cb.player.energy = 1;
    const target = run.screen.combat.enemies.find((e) => e.hp > 0)!.uid;
    combatPlay(run, content, card.uid, target, "hinted");
  }
}

describe("nouvelle partie", () => {
  it("deck, relique et PV de départ viennent des réglages", () => {
    const run = start();
    assert.equal(run.deck.length, 10);
    assert.deepEqual(run.relics, ["buvard"]);
    assert.deepEqual([run.hp, run.maxHp, run.gold, run.act], [50, 50, 100, 1]);
    assert.equal(new Set(run.deck.map((c) => c.uid)).size, 10);
    assert.equal(run.screen.kind, "map");
  });
  it("même graine → même carte et mêmes premiers combats", () => {
    const a = start("X1"), b = start("X1");
    assert.deepEqual(a, b);
    enterNode(a, content, reachable(a)[0]!);
    enterNode(b, content, reachable(b)[0]!);
    assert.deepEqual(a, b);
  });
  it("on ne peut entrer que dans une salle accessible", () => {
    const run = start();
    assert.throws(() => enterNode(run, content, run.map.boss), /inaccessible/);
  });
});

describe("combat dans une partie", () => {
  it("victoire : or, choix de carte, retour à la carte", () => {
    const run = start();
    enter(run, "combat");
    win(run);
    assert.equal(run.screen.kind, "reward");
    assert.ok(run.gold > 100);
    assert.equal(run.hp, 50, "relique de soin de fin de combat appliquée (PV max non dépassés)");
    assert.equal(run.pending[0]?.kind, "card_reward");
    const offered = run.pending[0]!.kind === "card_reward" ? run.pending[0]!.cards : [];
    assert.equal(offered.length, 3);
    assert.equal(new Set(offered.map((c) => c.id)).size, 3, "trois cartes différentes");
    assert.throws(() => proceed(run, content), /en attente/);
    resolvePending(run, content, 1);
    assert.equal(run.deck.length, 11);
    assert.equal(run.deck.at(-1)!.id, offered[1]!.id);
    proceed(run, content);
    assert.equal(run.screen.kind, "map");
    assert.equal(run.stats.combats, 1);
  });
  it("on peut refuser la carte proposée", () => {
    const run = start();
    enter(run, "combat");
    win(run);
    resolvePending(run, content, null);
    assert.equal(run.deck.length, 10);
  });
  it("élite : une relique en plus", () => {
    const run = start();
    enter(run, "elite");
    win(run);
    assert.equal(run.relics.length, 2);
    assert.ok(run.screen.kind === "reward" && run.screen.relics.length === 1);
    assert.equal(run.stats.elites, 1);
  });
  it("boss : choix de relique, soin, puis acte suivant ; dernier boss → victoire", () => {
    const run = start();
    run.hp = 10;
    enter(run, "boss");
    win(run);
    assert.deepEqual(run.pending.map((p) => p.kind), ["relic_choice", "card_reward"]);
    resolvePending(run, content, 0);
    assert.ok(run.relics.includes("pile"), "relique de boss");
    resolvePending(run, content, null);
    proceed(run, content);
    assert.deepEqual([run.act, run.position, run.screen.kind, run.hp], [2, null, "map", 50]);
    assert.equal(run.map.rows, 5);
    enter(run, "boss");
    win(run);
    assert.deepEqual(run.pending, []);
    proceed(run, content);
    assert.equal(run.screen.kind, "victory");
  });
  it("défaite : la partie s'arrête", () => {
    const run = start();
    enter(run, "combat");
    if (run.screen.kind === "combat") run.screen.combat.player.hp = 1;
    combatEndTurn(run, content);
    assert.equal(run.screen.kind, "defeat");
    assert.equal(run.hp, 0);
    assert.deepEqual(reachable(run), []);
  });
  it("la série de bonnes réponses se poursuit d'un combat à l'autre", () => {
    const run = start();
    enter(run, "combat");
    if (run.screen.kind !== "combat") throw new Error();
    const c = run.screen.combat;
    const frappe = c.hand.find((h) => h.id === "frappe") ?? c.draw.find((h) => h.id === "frappe")!;
    if (!c.hand.includes(frappe)) { c.draw.splice(c.draw.indexOf(frappe), 1); c.hand.push(frappe); }
    combatPlay(run, content, frappe.uid, c.enemies[0]!.uid, "correct");
    assert.equal(run.streak, 1);
    win(run);
    resolvePending(run, content, null);
    proceed(run, content);
    enter(run, "combat");
    assert.ok(run.screen.kind === "combat" && run.screen.combat.streak === run.streak);
  });
});

describe("questions dans une partie", () => {
  it("tire un exercice du bon niveau, jamais deux fois de suite, et tient le bilan", () => {
    const run = start();
    let last = "";
    for (let i = 0; i < 30; i++) {
      const ex = drawExercise(run, content, ["calcul"])!;
      assert.equal(ex.level, "5e");
      assert.notEqual(ex.id, last);
      last = ex.id;
      recordAnswer(run, ex, i % 3 === 0 ? "wrong" : "correct");
    }
    assert.deepEqual([run.stats.correct, run.stats.wrong], [20, 10]);
    assert.deepEqual(run.stats.byTheme.calcul, { ok: 20, total: 30 });
    assert.ok(run.stats.missed.length > 0 && run.stats.missed.length <= 10);
  });
  it("après des erreurs d'affilée, les questions deviennent plus faciles", () => {
    const run = start();
    const ex = drawExercise(run, content, ["calcul"])!;
    recordAnswer(run, ex, "wrong");
    recordAnswer(run, ex, "wrong");
    assert.equal(run.wrongStreak, 2);
    for (let i = 0; i < 10; i++) assert.ok(drawExercise(run, content, ["calcul"])!.difficulty <= 2);
    recordAnswer(run, ex, "hinted");
    assert.equal(run.wrongStreak, 0);
  });
});

describe("événements", () => {
  const openPari = () => { const run = start(); run.seenEvents = ["source"]; enter(run, "event"); return run; };
  it("un événement ne tue jamais le joueur", () => {
    for (let i = 0; i < 20; i++) {
      const run = start(`pari-${i}`);
      run.seenEvents = ["source"];
      enter(run, "event");
      eventChoose(run, content, 0);
      assert.ok(run.hp >= 1);
      assert.ok(run.hp === 1 || run.gold === 150, "l'une des deux issues");
    }
  });
  it("choix payant : refusé sans assez d'or, sinon l'or est dépensé", () => {
    const poor = openPari();
    poor.gold = 10;
    assert.throws(() => eventChoose(poor, content, 1), /indisponible/);
    const rich = openPari();
    eventChoose(rich, content, 1);
    assert.equal(rich.gold, 70);
    assert.ok(rich.relics.includes("coeur"));
    assert.deepEqual([rich.maxHp, rich.hp], [60, 60], "effet de ramassage de la relique");
    assert.throws(() => eventChoose(rich, content, 0), /aucun événement en attente/);
    proceed(rich, content);
    assert.equal(rich.screen.kind, "map");
  });
  it("choix avec question : l'issue dépend de la réponse", () => {
    const ok = openPari();
    assert.throws(() => eventChoose(ok, content, 2), /question/);
    eventChoose(ok, content, 2, "correct");
    assert.deepEqual(ok.pending.map((p) => p.kind), ["upgrade_card", "card_reward"]);
    const target = upgradableCards(ok, content)[0]!;
    resolvePending(ok, content, target.uid);
    assert.ok(ok.deck.find((c) => c.uid === target.uid)!.upgraded);
    const ko = openPari();
    eventChoose(ko, content, 2, "wrong");
    assert.deepEqual(ko.pending.map((p) => p.kind), ["remove_card"]);
    const removed = ko.deck[0]!.uid;
    resolvePending(ko, content, removed);
    assert.equal(ko.deck.length, 9);
    assert.ok(!ko.deck.some((c) => c.uid === removed));
  });
  it("soin en pourcentage et améliorations au hasard", () => {
    const run = start();
    run.seenEvents = ["pari"];
    run.hp = 10;
    enter(run, "event");
    eventChoose(run, content, 0);
    assert.equal(run.hp, 35);
    assert.equal(run.deck.filter((c) => c.upgraded).length, 2);
  });
  it("les effets ne font jamais passer l'or sous zéro ni les PV au-dessus du maximum", () => {
    const run = start();
    applyRunEffects(run, content, [{ type: "gold", amount: -500 }, { type: "heal", amount: 500 }, { type: "max_hp", amount: -10 }]);
    assert.deepEqual([run.gold, run.hp, run.maxHp], [0, 40, 40]);
  });
});

describe("boutique et salle d'étude", () => {
  it("acheter : l'or baisse, l'article ne se vend qu'une fois", () => {
    const run = start();
    run.gold = 1000;
    enter(run, "shop");
    if (run.screen.kind !== "shop") throw new Error();
    const shop = run.screen;
    assert.equal(shop.cards.length, 5);
    assert.equal(shop.relics.length, 2);
    assert.equal(shop.relics[0]!.id, "carte-fidelite", "la première relique est une relique de boutique");
    const price = shop.cards[0]!.price;
    assert.ok(shopBuyCard(run, 0));
    assert.equal(run.gold, 1000 - price);
    assert.equal(run.deck.length, 11);
    assert.ok(!shopBuyCard(run, 0), "déjà vendu");
    assert.ok(shopBuyRelic(run, content, 1));
    assert.equal(run.relics.length, 2);
  });
  it("trop cher : refusé", () => {
    const run = start();
    run.gold = 3;
    enter(run, "shop");
    assert.ok(!shopBuyCard(run, 0));
    assert.ok(!shopRemoveCard(run));
    assert.equal(run.gold, 3);
  });
  it("retirer une carte : une fois par boutique, plus cher la fois suivante", () => {
    const run = start();
    run.gold = 1000;
    enter(run, "shop");
    assert.ok(shopRemoveCard(run));
    assert.equal(run.gold, 925);
    assert.ok(!shopRemoveCard(run));
    resolvePending(run, content, run.deck[0]!.uid);
    assert.equal(run.deck.length, 9);
    proceed(run, content);
    enter(run, "shop");
    assert.ok(run.screen.kind === "shop" && run.screen.removePrice === 100);
  });
  it("salle d'étude : se reposer OU réviser", () => {
    const rest = start();
    rest.hp = 20;
    enter(rest, "campfire");
    assert.equal(campfireRest(rest, content), 15);
    assert.equal(rest.hp, 35);
    assert.equal(campfireRest(rest, content), 0, "une seule action");
    assert.ok(!campfireRevise(rest, content));
    const study = start();
    enter(study, "campfire");
    assert.ok(campfireRevise(study, content));
    const card = upgradableCards(study, content)[0]!;
    resolvePending(study, content, card.uid);
    assert.ok(card.upgraded);
    proceed(study, content);
    assert.equal(study.screen.kind, "map");
  });
});

describe("parties entières jouées par un automate", () => {
  it("40 parties vont jusqu'au bout sans erreur, en respectant les invariants", () => {
    const results: Record<string, number> = { victory: 0, defeat: 0 };
    for (let i = 0; i < 40; i++) {
      const run = start(`auto-${i}`);
      const opts = bot(`auto-${i}`, i % 2 ? 0.9 : 0.05);
      let steps = 0;
      while (botStep(run, content, opts)) {
        steps++;
        assert.ok(steps < 20000, "partie interminable");
        assert.ok(run.hp <= run.maxHp && run.gold >= 0 && run.deck.length >= 1);
        assert.equal(new Set(run.deck.map((c) => c.uid)).size, run.deck.length);
        assert.equal(new Set(run.relics).size, run.relics.length);
      }
      results[run.screen.kind]!++;
      assert.ok(run.stats.correct + run.stats.wrong + run.stats.hinted > 0);
    }
    assert.equal(results.victory! + results.defeat!, 40);
    assert.ok(results.victory! > 0 && results.defeat! > 0, JSON.stringify(results));
  });
  it("répondre juste aide à gagner", () => {
    const wins = (accuracy: number) => {
      let n = 0;
      for (let i = 0; i < 60; i++) { const run = start(`niveau-${i}`); botPlay(run, content, bot(`niveau-${i}`, accuracy)); if (run.screen.kind === "victory") n++; }
      return n;
    };
    const low = wins(0.3), high = wins(0.95);
    assert.ok(high > low, `30 % → ${low} victoires, 95 % → ${high}`);
  });
  it("sauvegarder puis reprendre en plein combat redonne exactement la même partie", () => {
    const a = start("reprise");
    const optsA = bot("reprise", 0.7);
    for (let i = 0; i < 60; i++) botStep(a, content, optsA);
    const saved = JSON.stringify({ run: a, rng: optsA.rng });
    botPlay(a, content, optsA);
    const restored = JSON.parse(saved);
    const b: RunState = restored.run;
    botPlay(b, content, { ...bot("reprise", 0.7), rng: restored.rng });
    assert.deepEqual(b, a);
  });
});

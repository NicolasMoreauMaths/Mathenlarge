import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { applyStatus, canPlay, computeBlock, computeDamage, drainLog, endTurn, intentOf, needsQuiz, playCard, resolveCard } from "../src/engine/combat.ts";
import type { CardInstance } from "../src/engine/combat.ts";
import { allCards, content, fight, inHand, piles } from "./helpers.ts";

const STARTER = ["frappe", "frappe", "frappe", "frappe", "frappe", "garde", "garde", "garde", "garde", "eclair"];
const enemyHp = (s: ReturnType<typeof fight>, i = 0) => s.enemies[i]!.hp;

describe("pioche, défausse, exil", () => {
  it("main de départ : 5 cartes, le reste en pioche", () => {
    const s = fight({ deck: STARTER });
    assert.deepEqual(piles(s), { draw: 5, hand: 5, discard: 0, exhaust: 0 });
    assert.equal(s.turn, 1);
    assert.equal(s.player.energy, 3);
  });
  it("même graine → même pioche ; autre graine → autre ordre", () => {
    const order = (seed: string) => { const s = fight({ deck: STARTER, seed }); return [...s.hand, ...s.draw].map((c) => c.uid).join(","); };
    assert.equal(order("alpha"), order("alpha"));
    const distinct = new Set(["a", "b", "c", "d", "e", "f"].map(order));
    assert.ok(distinct.size > 1);
  });
  it("fin de tour : la main part en défausse ; pioche vide → la défausse est mélangée", () => {
    const s = fight({ deck: STARTER });
    endTurn(s, content);
    assert.deepEqual(piles(s), { draw: 0, hand: 5, discard: 5, exhaust: 0 });
    drainLog(s);
    endTurn(s, content);
    assert.deepEqual(piles(s), { draw: 5, hand: 5, discard: 0, exhaust: 0 });
    assert.ok(s.log.some((e) => e.t === "shuffle"));
  });
  it("aucune carte ne se perd ni ne se duplique au fil des tours", () => {
    const s = fight({ deck: STARTER, seed: "conservation" });
    s.player.hp = s.player.maxHp = 100000;
    for (let turn = 0; turn < 25; turn++) {
      for (const c of [...s.hand]) {
        if (!canPlay(s, content, c.uid).ok) continue;
        const def = resolveCard(content, c).def;
        if (def.id === "eclair") continue; // exil : testé à part
        playCard(s, content, c.uid, undefined, needsQuiz(content, def) ? "wrong" : "none");
      }
      assert.deepEqual(allCards(s), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
      endTurn(s, content);
    }
  });
  it("une carte jouée va en défausse, pas avant d'avoir agi", () => {
    const s = fight({ deck: STARTER });
    const uid = inHand(s, "frappe");
    playCard(s, content, uid, undefined, "correct");
    assert.ok(s.discard.some((c) => c.uid === uid));
    assert.ok(!s.hand.some((c) => c.uid === uid));
  });
  it("exhaust : la carte est exilée et ne revient pas", () => {
    const s = fight({ deck: ["eclair", "garde", "garde"] });
    const uid = inHand(s, "eclair");
    playCard(s, content, uid, undefined, "correct");
    assert.deepEqual(s.exhaust.map((c) => c.uid), [uid]);
    for (let i = 0; i < 4; i++) endTurn(s, content);
    assert.ok(![...s.draw, ...s.hand, ...s.discard].some((c) => c.uid === uid));
  });
  it("innate : toujours dans la main de départ", () => {
    for (const seed of ["1", "2", "3", "4", "5", "6", "7", "8"]) {
      const s = fight({ deck: [...STARTER, "inne"], seed });
      assert.ok(s.hand.some((c) => c.id === "inne"), `graine ${seed}`);
    }
  });
  it("retain reste en main, ethereal est exilée en fin de tour", () => {
    const s = fight({ deck: ["retenue", "fugace", "garde"] });
    const retenue = inHand(s, "retenue"), fugace = inHand(s, "fugace");
    endTurn(s, content);
    assert.ok(s.hand.some((c) => c.uid === retenue));
    assert.deepEqual(s.exhaust.map((c) => c.uid), [fugace]);
  });
  it("un Pouvoir quitte les piles une fois joué", () => {
    const s = fight({ deck: ["elan", "frappe"] });
    const uid = inHand(s, "elan");
    playCard(s, content, uid, undefined, "none");
    assert.ok(!allCards(s).includes(uid));
    assert.equal(s.player.statuses.force?.stacks, 2);
  });
  it("carte injouable, carte absente de la main", () => {
    const s = fight({ deck: ["tache", "frappe"] });
    assert.deepEqual(canPlay(s, content, inHand(s, "tache")), { ok: false, reason: "unplayable" });
    assert.deepEqual(canPlay(s, content, 999), { ok: false, reason: "not_in_hand" });
    assert.throws(() => playCard(s, content, 999, undefined, "none"));
  });
  it("la main ne dépasse jamais 10 cartes", () => {
    const s = fight({ deck: ["eclair", ...Array(19).fill("garde")] });
    const all = [...s.hand, ...s.draw];
    const eclair = all.find((c) => c.id === "eclair")!;
    const others = all.filter((c) => c !== eclair);
    s.hand = [eclair, ...others.slice(0, 9)];
    s.draw = others.slice(9);
    playCard(s, content, eclair.uid, undefined, "correct");
    assert.equal(s.hand.length, 10);
  });
});

describe("énergie", () => {
  it("le coût est payé ; sans énergie la carte est refusée", () => {
    const s = fight({ deck: Array(8).fill("frappe") });
    for (let i = 0; i < 3; i++) playCard(s, content, s.hand[0]!.uid, undefined, "hinted");
    assert.equal(s.player.energy, 0);
    assert.deepEqual(canPlay(s, content, s.hand[0]!.uid), { ok: false, reason: "energy" });
    assert.throws(() => playCard(s, content, s.hand[0]!.uid, undefined, "hinted"), /energy/);
    endTurn(s, content);
    assert.equal(s.player.energy, 3);
  });
  it("reliques : +1 énergie par tour, ou seulement au premier tour", () => {
    assert.equal(fight({ deck: STARTER, relics: ["pile"] }).player.energy, 4);
    const s = fight({ deck: STARTER, relics: ["depart"] });
    assert.equal(s.player.energy, 4);
    endTurn(s, content);
    assert.equal(s.player.energy, 3);
  });
  it("le blocage gagné au début du combat tient jusqu'à la fin du premier tour", () => {
    content.relics.couverture = { ...content.relics.depart!, id: "couverture", triggers: [{ on: "combat_start", effects: [{ type: "block", amount: 8 }] }] };
    try { assert.equal(fight({ deck: STARTER, relics: ["couverture"] }).player.block, 8); } finally { delete content.relics.couverture; }
  });
  it("une carte améliorée peut coûter moins cher", () => {
    assert.equal(resolveCard(content, { id: "elan", upgraded: false }).cost, 1);
    assert.equal(resolveCard(content, { id: "elan", upgraded: true }).cost, 0);
    assert.equal(resolveCard(content, { id: "frappe", upgraded: true }).name, "Frappe+");
  });
});

describe("calcul des dégâts", () => {
  const frappes = Array(8).fill("frappe");
  it("Combo Précision, indice, Contre-coup : 6 → 8, 6, 3", () => {
    const s = fight({ deck: frappes });
    assert.equal(playCard(s, content, s.hand[0]!.uid, undefined, "correct").multiplier, 1.25);
    assert.equal(enemyHp(s), 40 - 8); // 7,5 arrondi à 8
    assert.equal(playCard(s, content, s.hand[0]!.uid, undefined, "hinted").multiplier, 1);
    assert.equal(enemyHp(s), 32 - 6);
    const res = playCard(s, content, s.hand[0]!.uid, undefined, "wrong");
    assert.equal(res.multiplier, 0.5);
    assert.equal(enemyHp(s), 26 - 3); // la carte agit quand même
    assert.equal(s.streak, 0);
  });
  it("la série fait monter le multiplicateur (×1,5 à 3, ×1,75 à 6)", () => {
    const a = fight({ deck: frappes, streak: 2 });
    const r = playCard(a, content, a.hand[0]!.uid, undefined, "correct");
    assert.deepEqual([r.streak, r.multiplier, r.label], [3, 1.5, "Combo Précision"]);
    assert.equal(enemyHp(a), 40 - 9);
    const b = fight({ deck: frappes, streak: 5 });
    playCard(b, content, b.hand[0]!.uid, undefined, "correct");
    assert.equal(enemyHp(b), 40 - 11); // 10,5 arrondi à 11
  });
  it("l'indice conserve la série, l'erreur la remet à zéro", () => {
    const s = fight({ deck: frappes, streak: 4 });
    assert.equal(playCard(s, content, s.hand[0]!.uid, undefined, "hinted").streak, 4);
    assert.equal(playCard(s, content, s.hand[0]!.uid, undefined, "wrong").streak, 0);
  });
  it("relique : bonus de précision", () => {
    const s = fight({ deck: frappes, relics: ["loupe"] });
    playCard(s, content, s.hand[0]!.uid, undefined, "correct");
    assert.equal(enemyHp(s), 40 - 9); // 6 × (1,25 + 0,25)
  });
  it("Élan s'ajoute avant les multiplicateurs, et à chaque coup", () => {
    const s = fight({ deck: ["elan", "frappe", "double"] });
    playCard(s, content, inHand(s, "elan"), undefined, "none");
    playCard(s, content, inHand(s, "frappe"), undefined, "correct");
    assert.equal(enemyHp(s), 40 - 10); // (6 + 2) × 1,25
    playCard(s, content, inHand(s, "double"), undefined, "hinted");
    assert.equal(enemyHp(s), 30 - 10); // (3 + 2) × 2 coups
  });
  it("Déstabilisé : +50 % de dégâts subis", () => {
    const s = fight({ deck: ["fugace", "frappe", "frappe"] });
    playCard(s, content, inHand(s, "fugace"), undefined, "hinted");
    playCard(s, content, inHand(s, "frappe"), undefined, "hinted");
    assert.equal(enemyHp(s), 40 - 9);
    playCard(s, content, inHand(s, "frappe"), undefined, "correct");
    assert.equal(enemyHp(s), 31 - 11); // 6 × 1,25 × 1,5 = 11,25
  });
  it("Embrouillé : −25 % de dégâts infligés (ennemi)", () => {
    const s = fight({ deck: ["embrouille", "garde"] });
    playCard(s, content, inHand(s, "embrouille"), undefined, "hinted");
    assert.equal(intentOf(s, content, s.enemies[0]!).damage, 8); // 10 × 0,75 = 7,5
    endTurn(s, content);
    assert.equal(s.player.hp, 50 - 8);
  });
  it("le blocage absorbe les dégâts, puis les PV", () => {
    const s = fight({ deck: frappes, enemies: ["rafale"] });
    endTurn(s, content); // l'ennemi se protège (6)
    const e = s.enemies[0]!;
    assert.equal(e.block, 6);
    playCard(s, content, s.hand[0]!.uid, undefined, "hinted");
    assert.deepEqual([e.block, e.hp], [0, e.maxHp]);
    playCard(s, content, s.hand[0]!.uid, undefined, "correct");
    assert.equal(e.hp, e.maxHp - 8);
  });
  it("affinités notionnelles : faiblesse ×1,5 (sauf erreur), résistance ×0,75", () => {
    const s = fight({ deck: ["frappe", "frappe", "geo"], enemies: ["sensible"] });
    playCard(s, content, inHand(s, "frappe"), undefined, "hinted");
    assert.equal(enemyHp(s), 60 - 9);
    assert.ok(s.log.some((e) => e.t === "damage" && e.affinity === "weak"));
    playCard(s, content, inHand(s, "frappe"), undefined, "wrong");
    assert.equal(enemyHp(s), 51 - 3); // pas de bonus de faiblesse sur une erreur
    endTurn(s, content);
    playCard(s, content, inHand(s, "geo"), undefined, "hinted");
    assert.equal(enemyHp(s), 48 - 8); // 10 × 0,75 = 7,5
  });
  it("attaque de zone : tous les ennemis vivants", () => {
    const s = fight({ deck: ["balayage"], enemies: ["mannequin", "mannequin"] });
    playCard(s, content, inHand(s, "balayage"), undefined, "hinted");
    assert.deepEqual(s.enemies.map((e) => e.hp), [36, 36]);
  });
  it("carte ciblée : cible obligatoire s'il y a plusieurs ennemis", () => {
    const s = fight({ deck: ["frappe", "frappe"], enemies: ["mannequin", "mannequin"] });
    assert.throws(() => playCard(s, content, inHand(s, "frappe"), undefined, "hinted"), /target/);
    playCard(s, content, inHand(s, "frappe"), s.enemies[1]!.uid, "hinted");
    assert.deepEqual(s.enemies.map((e) => e.hp), [40, 34]);
  });
  it("les PV ne descendent pas sous zéro ; dernier ennemi vaincu → victoire", () => {
    const s = fight({ deck: frappes, relics: ["buvard", "tirelire"], hp: 40 });
    s.enemies[0]!.hp = 5;
    playCard(s, content, s.hand[0]!.uid, undefined, "correct");
    assert.equal(enemyHp(s), 0);
    assert.equal(s.phase, "won");
    assert.equal(s.player.hp, 45); // relique : soin de fin de combat
    assert.equal(s.gold, 5); // relique : pièces par ennemi vaincu
    assert.deepEqual(s.log.filter((e) => ["death", "heal", "end"].includes(e.t)).map((e) => e.t), ["death", "heal", "end"]);
    assert.deepEqual(canPlay(s, content, s.hand[0]!.uid), { ok: false, reason: "phase" });
  });
  it("compétence : soin et blocage suivent aussi la réponse", () => {
    const a = fight({ deck: ["soin"], hp: 30 });
    playCard(a, content, inHand(a, "soin"), undefined, "correct");
    assert.deepEqual([a.player.hp, a.player.block], [40, 5]);
    const b = fight({ deck: ["soin"], hp: 30 });
    playCard(b, content, inHand(b, "soin"), undefined, "wrong");
    assert.deepEqual([b.player.hp, b.player.block], [34, 2]);
  });
  it("une question est obligatoire pour une carte Attaque ; ignorée pour une Défense", () => {
    const s = fight({ deck: ["frappe", "garde"], streak: 2 });
    assert.throws(() => playCard(s, content, inHand(s, "frappe"), undefined, "none"), /question/);
    assert.equal(s.player.energy, 3, "rien n'a été dépensé");
    const r = playCard(s, content, inHand(s, "garde"), undefined, "correct");
    assert.deepEqual([r.outcome, r.multiplier, r.streak], ["none", 1, 2]);
    assert.equal(s.player.block, 5);
  });
  it("le journal décrit ce qui s'est passé", () => {
    const s = fight({ deck: frappes });
    drainLog(s);
    playCard(s, content, s.hand[0]!.uid, undefined, "correct");
    const log = drainLog(s);
    assert.deepEqual(log.map((e) => e.t), ["card", "damage"]);
    assert.deepEqual(log[0], { t: "card", uid: s.discard[0]!.uid, id: "frappe", outcome: "correct", multiplier: 1.25, label: "Précis !", streak: 1 });
    assert.deepEqual(log[1], { t: "damage", target: 1, source: "player", amount: 8, blocked: 0 });
    assert.equal(s.log.length, 0);
  });
});

describe("blocage du joueur", () => {
  it("protège pendant le tour ennemi puis disparaît", () => {
    const s = fight({ deck: ["garde", "garde", "garde"] });
    playCard(s, content, inHand(s, "garde"), undefined, "none");
    playCard(s, content, inHand(s, "garde"), undefined, "none");
    assert.equal(s.player.block, 10);
    endTurn(s, content);
    assert.equal(s.player.hp, 50); // 10 de dégâts entièrement bloqués
    assert.equal(s.player.block, 0);
  });
  it("Fragile réduit le blocage gagné", () => {
    const s = fight({ deck: ["garde"] });
    applyStatus(s, content, "player", "fragile", 1);
    assert.equal(computeBlock(content, s, 5, "player"), 4); // 3,75 arrondi à 4
    playCard(s, content, inHand(s, "garde"), undefined, "none");
    assert.equal(s.player.block, 4);
  });
});

describe("tour des ennemis et intentions", () => {
  it("l'intention affichée est exactement ce qui arrive", () => {
    const s = fight({ deck: STARTER });
    applyStatus(s, content, "player", "vulnerable", 1);
    const intent = intentOf(s, content, s.enemies[0]!);
    assert.deepEqual(intent, { move: "coup", name: "Coup", kinds: ["attack"], damage: 15, hits: 1 });
    assert.equal(computeDamage(content, s, 10, 1, "player").amount, 15);
    endTurn(s, content);
    assert.equal(s.player.hp, 50 - 15);
  });
  it("schéma cyclique avec ouverture", () => {
    const s = fight({ deck: STARTER, enemies: ["rafale"] });
    s.player.hp = s.player.maxHp = 100000;
    for (let i = 0; i < 6; i++) endTurn(s, content);
    assert.deepEqual(s.enemies[0]!.history, ["garde", "rafale", "rafale", "garde", "rafale", "rafale", "garde"]);
    assert.deepEqual(intentOf(s, content, s.enemies[0]!).kinds, ["defend"]);
  });
  it("schéma pondéré : max_repeat est respecté, toutes les actions sortent", () => {
    const s = fight({ deck: STARTER, enemies: ["tacheur"], seed: "poids" });
    s.player.hp = s.player.maxHp = 100000;
    for (let i = 0; i < 150; i++) endTurn(s, content);
    const h = s.enemies[0]!.history;
    assert.deepEqual([...new Set(h)].sort(), ["coup", "embrouille", "tache"]);
    for (let i = 1; i < h.length; i++) {
      if (h[i] !== "coup") assert.notEqual(h[i], h[i - 1], `« ${h[i]} » deux fois de suite`);
      if (i >= 2) assert.ok(!(h[i] === "coup" && h[i - 1] === "coup" && h[i - 2] === "coup"), "« coup » trois fois de suite");
    }
  });
  it("attaque en plusieurs coups", () => {
    const s = fight({ deck: ["garde"], enemies: ["rafale"] });
    endTurn(s, content);
    assert.deepEqual(intentOf(s, content, s.enemies[0]!), { move: "rafale", name: "Rafale", kinds: ["attack"], damage: 2, hits: 3 });
    playCard(s, content, inHand(s, "garde"), undefined, "none");
    endTurn(s, content);
    assert.equal(s.player.hp, 50 - 1); // 6 de dégâts, 5 bloqués
  });
  it("un ennemi peut ajouter une carte inutile à la défausse", () => {
    const s = fight({ deck: STARTER, enemies: ["tacheur"], seed: "taches" });
    s.player.hp = s.player.maxHp = 100000;
    for (let i = 0; i < 12; i++) endTurn(s, content);
    assert.ok([...s.draw, ...s.hand, ...s.discard, ...s.exhaust].some((c) => c.id === "tache"));
  });
  it("PV du joueur à zéro → défaite, plus aucune action", () => {
    const s = fight({ deck: STARTER, hp: 5 });
    endTurn(s, content);
    assert.equal(s.phase, "lost");
    assert.equal(s.player.hp, 0);
    const turn = s.turn;
    endTurn(s, content);
    assert.equal(s.turn, turn);
    assert.deepEqual(canPlay(s, content, s.hand[0]?.uid ?? 0), { ok: false, reason: "phase" });
  });
});

describe("états", () => {
  it("un état posé par le joueur s'use à la fin de chaque manche", () => {
    const s = fight({ deck: ["fugace", "garde"] });
    playCard(s, content, inHand(s, "fugace"), undefined, "hinted");
    assert.equal(s.enemies[0]!.statuses.vulnerable?.stacks, 2);
    endTurn(s, content);
    assert.equal(s.enemies[0]!.statuses.vulnerable?.stacks, 1);
    endTurn(s, content);
    assert.equal(s.enemies[0]!.statuses.vulnerable, undefined);
  });
  it("un état posé par un ennemi dure tout le tour suivant du joueur", () => {
    const s = fight({ deck: Array(8).fill("frappe"), enemies: ["chef"] });
    endTurn(s, content); // coup (9)
    endTurn(s, content); // cri : Embrouillé 1 sur le joueur, Élan 1 pour le chef
    assert.equal(s.player.statuses.weak?.stacks, 1);
    assert.equal(s.enemies[0]!.statuses.force?.stacks, 1);
    playCard(s, content, s.hand[0]!.uid, undefined, "hinted");
    assert.equal(enemyHp(s), 80 - 5); // 6 × 0,75 = 4,5 arrondi à 5
    assert.equal(intentOf(s, content, s.enemies[0]!).damage, 10); // 9 + 1
    endTurn(s, content);
    assert.equal(s.player.statuses.weak, undefined);
    assert.equal(s.player.hp, 50 - 9 - 10);
  });
  it("poison : blesse au début du tour puis diminue", () => {
    const s = fight({ deck: STARTER });
    s.player.hp = s.player.maxHp = 100;
    applyStatus(s, content, "player", "poison", 3);
    endTurn(s, content);
    assert.deepEqual([s.player.hp, s.player.statuses.poison?.stacks], [100 - 10 - 3, 2]);
    endTurn(s, content);
    assert.deepEqual([s.player.hp, s.player.statuses.poison?.stacks], [87 - 10 - 2, 1]);
    endTurn(s, content);
    assert.equal(s.player.statuses.poison, undefined);
  });
  it("épines : renvoie des dégâts à chaque coup reçu", () => {
    const s = fight({ deck: ["herisson", "garde"], enemies: ["rafale"] });
    playCard(s, content, inHand(s, "herisson"), undefined, "none");
    endTurn(s, content); // l'ennemi se protège
    const e = s.enemies[0]!;
    endTurn(s, content); // rafale : 3 coups → 3 × 3 de retour (son blocage a disparu au début de son tour)
    assert.equal(e.hp, e.maxHp - 9);
  });
  it("état à déclencheur de fin de tour (rituel) : l'ennemi se renforce", () => {
    const s = fight({ deck: STARTER, enemies: ["ritualiste"] });
    s.player.hp = s.player.maxHp = 100;
    endTurn(s, content); // chant, puis rituel : Élan +2
    assert.equal(intentOf(s, content, s.enemies[0]!).damage, 7);
    endTurn(s, content);
    assert.equal(s.player.hp, 100 - 7);
    assert.equal(intentOf(s, content, s.enemies[0]!).damage, 9);
  });
  it("relique « toutes les 3 bonnes réponses »", () => {
    const s = fight({ deck: Array(12).fill("frappe"), relics: ["trio", "pile"] });
    for (let i = 0; i < 3; i++) playCard(s, content, s.hand[0]!.uid, undefined, "correct");
    assert.equal(s.hand.length, 5 - 3 + 1);
    playCard(s, content, s.hand[0]!.uid, undefined, "correct");
    assert.equal(s.hand.length, 2);
  });
});

describe("sauvegarde", () => {
  it("l'état d'un combat est du JSON pur et reprend à l'identique", () => {
    const a = fight({ deck: STARTER, enemies: ["tacheur", "rafale"], seed: "reprise" });
    endTurn(a, content);
    const b = JSON.parse(JSON.stringify(a));
    assert.deepEqual(b, a);
    for (const s of [a, b]) {
      for (let i = 0; i < 5; i++) {
        const c = s.hand.find((h: CardInstance) => canPlay(s, content, h.uid).ok && resolveCard(content, h).def.target !== "enemy");
        if (c) playCard(s, content, c.uid, undefined, needsQuiz(content, resolveCard(content, c).def) ? "correct" : "none");
        endTurn(s, content);
      }
    }
    assert.deepEqual(b, a);
  });
});

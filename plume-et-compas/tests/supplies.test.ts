import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { loadContent } from "../src/content/load-node.ts";
import { drainLog, freeHint, playCard, playSupply, startCombat } from "../src/engine/combat.ts";
import { combatUseSupply, enterNode, gainSupply, migrateRun, newRun, reachable, resolvePending, shopBuySupply } from "../src/engine/run.ts";
import type { RunState } from "../src/engine/run.ts";
import { content as small, fight } from "./helpers.ts";

const content = loadContent();
const inRoom = (type: "combat" | "shop"): RunState => {
  const run = newRun(content, { seed: "POCHES", level: "5e" });
  const id = reachable(run)[0]!;
  run.map.nodes[id]!.type = type;
  run.gold = 500;
  enterNode(run, content, id);
  return run;
};

describe("objets à usage unique", () => {
  it("agissent sans encre ni question, puis disparaissent", () => {
    const s = fight({ deck: ["frappe"], hp: 30 });
    const { energy } = s.player, hp = s.enemies[0]!.hp;
    playSupply(s, small, "pomme");
    playSupply(s, small, "caillou");
    assert.equal(s.player.hp, 35);
    assert.equal(s.enemies[0]!.hp, hp - 7);
    assert.equal(s.player.energy, energy);
    const run = inRoom("combat");
    run.supplies = ["gouter", "parapluie"];
    combatUseSupply(run, content, 1);
    assert.deepEqual(run.supplies, ["gouter"]);
    assert.equal(run.screen.kind === "combat" && run.screen.combat.player.block, 14);
    assert.throws(() => combatUseSupply(run, content, 5));
  });
  it("chacun fait bien quelque chose, contre un ou trois ennemis", () => {
    for (const def of Object.values(content.supplies)) for (const n of [1, 3]) {
      const run = newRun(content, { seed: def.id, level: "5e" });
      const enc = content.encounters.find((e) => e.enemies.length === n)!;
      run.screen = { kind: "combat", node: "x", combat: fightReal(run, enc.enemies) };
      const combat = run.screen.combat;
      combat.player.hp = 20;
      drainLog(combat);
      run.supplies = [def.id];
      combatUseSupply(run, content, 0, def.target === "enemy" ? combat.enemies[0]!.uid : undefined);
      assert.ok(drainLog(combat).length > 1, def.name);
    }
  });
  it("le même ne revient pas tout de suite", () => {
    const n = content.rules.supplies.no_repeat;
    assert.ok(n > 0);
    for (const seed of ["A1", "B2", "C3"]) {
      const run = newRun(content, { seed, level: "5e" }), id = reachable(run)[0]!;
      const vus: string[] = [];
      for (let i = 0; i < 12; i++) {
        run.map.nodes[id]!.type = "shop";
        enterNode(run, content, id);
        if (run.screen.kind === "shop") vus.push(...run.screen.supplies.map((s) => s.id));
        run.screen = { kind: "map" }; run.position = null;
      }
      assert.ok(vus.length > n);
      vus.forEach((v, i) => assert.ok(!vus.slice(Math.max(0, i - n), i).includes(v), `${v} revient trop tôt`));
    }
  });
  it("il faut viser quand il y a plusieurs ennemis", () => {
    const s = fight({ deck: ["frappe"], enemies: ["mannequin", "mannequin"] });
    assert.throws(() => playSupply(s, small, "caillou"));
    playSupply(s, small, "caillou", 2);
  });
  it("l'antisèche rend un seul indice gratuit", () => {
    const run = newRun(content, { seed: "INDICE", level: "5e" });
    const s = fightReal(run, ["valise-mal-defaite"]);
    playSupply(s, content, "antiseche");
    assert.equal(freeHint(s, content), "antiseche");
    s.player.energy = 9;
    s.hand = [1, 2, 3].map((uid) => ({ uid: 100 + uid, id: "coup-de-plume", upgraded: false }));
    assert.equal(playCard(s, content, 101, undefined, "correct").outcome, "correct");
    assert.ok(freeHint(s, content), "sans indice demandé, elle attend");
    assert.equal(playCard(s, content, 102, undefined, "hinted").outcome, "correct");
    assert.equal(freeHint(s, content), null);
    assert.equal(playCard(s, content, 103, undefined, "hinted").outcome, "hinted");
  });
  it("poches pleines : on échange, ou l'on garde les siens", () => {
    const run = newRun(content, { seed: "PLEIN", level: "5e" });
    for (const id of ["craie", "savon", "loupe", "gouter"]) gainSupply(run, content, id);
    assert.deepEqual(run.supplies, ["craie", "savon", "loupe"]);
    assert.deepEqual(run.pending, [{ kind: "supply", supply: "gouter" }]);
    resolvePending(run, content, 1);
    assert.deepEqual(run.supplies, ["craie", "gouter", "loupe"]);
    gainSupply(run, content, "savon");
    resolvePending(run, content, null);
    assert.deepEqual(run.supplies, ["craie", "gouter", "loupe"]);
  });
  it("la papeterie en vend, au prix affiché", () => {
    const run = inRoom("shop");
    if (run.screen.kind !== "shop") throw new Error("pas de papeterie");
    assert.equal(run.screen.supplies.length, content.rules.supplies.shop_slots);
    const { id, price } = run.screen.supplies[0]!;
    assert.ok(shopBuySupply(run, content, 0));
    assert.equal(shopBuySupply(run, content, 0), false, "déjà vendu");
    assert.equal(run.gold, 500 - price);
    assert.deepEqual(run.supplies, [id]);
  });
  it("une partie enregistrée avant leur arrivée continue", () => {
    const old = JSON.parse(JSON.stringify(inRoom("shop")));
    delete old.supplies; delete old.rng.supply; delete old.screen.supplies;
    const run = migrateRun(old);
    assert.deepEqual(run.supplies, []);
    gainSupply(run, content, "craie");
    assert.ok(run.rng.supply && run.screen.kind === "shop" && run.screen.supplies.length === 0);
  });
});

function fightReal(run: RunState, enemies: string[]) {
  return startCombat(content, { act: 1, tier: "normal", encounter: "essai", enemies, deck: run.deck, relics: [], hp: run.hp, maxHp: run.maxHp, streak: 0, rng: run.rng.combat });
}

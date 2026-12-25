import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { loadContent } from "../src/content/load-node.ts";
import { commitRun } from "../src/engine/progress.ts";
import type { Tally } from "../src/engine/progress.ts";
import { rereadFoes, rereadLevels, rereadOpen, rereadQuiz, rereadStat } from "../src/engine/rereads.ts";
import { campfireHeal, drawExercise, enterNode, newRun, reachable } from "../src/engine/run.ts";
import type { RunState } from "../src/engine/run.ts";

const content = loadContent();
const start = (reread: number, deck = "plume"): RunState => newRun(content, { seed: "RELECTURE", level: "4e", deck, reread });
const finish = (career: Tally, reread: number, won: boolean, deck = "plume"): Tally => commitRun(career, { ...start(reread, deck), screen: { kind: won ? "victory" : "defeat" } });

describe("relectures", () => {
  it("une victoire ouvre la suivante, pour ce deck seulement", () => {
    assert.equal(rereadOpen({}, content, "plume"), 0);
    const one = finish({}, 0, true);
    assert.equal(rereadOpen(one, content, "plume"), 1);
    assert.equal(rereadOpen(one, content, "compas"), 0);
    assert.equal(rereadOpen(finish(one, 1, true), content, "plume"), 2);
    assert.equal(rereadOpen(finish(finish(one, 1, true), 0, true), content, "plume"), 2, "regagner la première lecture ne referme rien");
    assert.equal(rereadOpen(finish(one, 1, false), content, "plume"), 1, "perdre n'ouvre ni ne ferme rien");
  });
  it("s'arrête à la dernière", () => {
    const max = content.rereads.levels.length;
    assert.equal(rereadOpen(finish({}, max, true), content, "gomme"), 0);
    assert.equal(rereadOpen(finish({}, max, true), content, "plume"), max);
    assert.equal(start(max + 5).reread, max);
  });
  it("compte les victoires d'avant : avec un deck, ou avant l'arrivée des decks", () => {
    assert.equal(rereadOpen({ wins: 1, "wins@gomme": 1 }, content, "gomme"), 1);
    assert.equal(rereadOpen({ wins: 1, "wins@gomme": 1 }, content, "plume"), 0);
    assert.equal(rereadOpen({ wins: 2 }, content, "plume"), 1);
  });
  it("cumule les règles", () => {
    assert.deepEqual(rereadLevels(content, 3).map((l) => l.id), content.rereads.levels.slice(0, 3).map((l) => l.id));
    const foes = [0, 8].map((n) => {
      const run = start(n);
      const id = reachable(run)[0]!;
      run.map.nodes[id]!.type = "combat";
      enterNode(run, content, id);
      return run.screen.kind === "combat" ? run.screen.combat.enemies : [];
    });
    assert.deepEqual(foes[0]!.map((e) => e.id), foes[1]!.map((e) => e.id), "mêmes adversaires, plus coriaces");
    foes[0]!.forEach((e, i) => {
      assert.equal(foes[1]![i]!.maxHp, Math.round(e.maxHp * 1.1));
      assert.equal(foes[1]![i]!.statuses.force?.stacks, (e.statuses.force?.stacks ?? 0) + 1);
    });
    assert.equal(start(8).deck.filter((c) => c.id === "rature").length, 1);
    assert.equal(start(5).deck.filter((c) => c.id === "rature").length, 0);
    assert.ok(campfireHeal(start(4), content) < campfireHeal(start(3), content));
    assert.equal(rereadQuiz(start(5), content, "boss"), 1);
    assert.equal(rereadQuiz(start(5), content, "normal"), 0);
    assert.deepEqual(rereadFoes(start(2), content, "boss"), { hpFactor: 1, statuses: [] });
  });
  it("va jusqu'à la douzième, la plus dure", () => {
    const run = start(12);
    assert.equal(run.reread, 12);
    assert.equal(run.maxHp, start(10).maxHp - 6);
    assert.equal(run.hp, run.maxHp, "la partie commence en pleine forme");
    assert.equal(rereadStat(run, content, "gold_gain", 1), 0.8);
    assert.deepEqual(rereadFoes(run, content, "elite").statuses, [{ status: "force", stacks: 1 }]);
    assert.deepEqual(rereadFoes(run, content, "boss").statuses, [{ status: "force", stacks: 1 }]);
    const { condition } = content.achievements.find((a) => a.id === "par-coeur")!;
    assert.ok("min" in condition && condition.min === content.rereads.levels.length, "le succès « Par cœur » vise la dernière relecture");
  });
  it("« Coup de pouce » : plus doux, et la victoire compte", () => {
    const doux = newRun(content, { seed: "RELECTURE", level: "4e", deck: "plume", gentle: true });
    assert.equal(doux.gentle, true);
    for (const tier of ["normal", "elite", "boss"] as const) {
      assert.equal(rereadFoes(doux, content, tier).hpFactor, 0.75);
      assert.equal(rereadQuiz(doux, content, tier), -1);
    }
    assert.ok(campfireHeal(doux, content) > campfireHeal(start(0), content));
    assert.equal(rereadOpen(commitRun({}, { ...doux, screen: { kind: "victory" } }), content, "plume"), 1);
    assert.equal(newRun(content, { seed: "X", level: "4e", gentle: true, reread: 3 }).gentle, undefined, "jamais avec une relecture");
    for (let i = 0; i < 40; i++) { const ex = drawExercise(doux, content, ["any"]); assert.ok(ex && ex.difficulty >= 1); }
  });
});

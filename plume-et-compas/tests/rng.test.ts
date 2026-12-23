import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { nextFloat, nextInt, pick, rngFromSeed, shuffle, weightedPick } from "../src/engine/rng.ts";

const sequence = (seed: string, stream: string, n = 20) => { const r = rngFromSeed(seed, stream); return Array.from({ length: n }, () => nextFloat(r)); };

describe("générateur aléatoire à graine", () => {
  it("même graine → même suite", () => {
    assert.deepEqual(sequence("ABC", "combat"), sequence("ABC", "combat"));
  });
  it("graines ou flux différents → suites différentes", () => {
    assert.notDeepEqual(sequence("ABC", "combat"), sequence("ABD", "combat"));
    assert.notDeepEqual(sequence("ABC", "combat"), sequence("ABC", "quiz"));
  });
  it("valeurs dans [0, 1[ et bien réparties", () => {
    const r = rngFromSeed("répartition");
    const values = Array.from({ length: 20000 }, () => nextFloat(r));
    assert.ok(values.every((v) => v >= 0 && v < 1));
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    assert.ok(Math.abs(mean - 0.5) < 0.01, `moyenne ${mean}`);
  });
  it("nextInt respecte ses bornes et les atteint", () => {
    const r = rngFromSeed("bornes");
    const seen = new Set(Array.from({ length: 500 }, () => nextInt(r, 3, 6)));
    assert.deepEqual([...seen].sort(), [3, 4, 5, 6]);
  });
  it("shuffle : une permutation, reproductible", () => {
    const base = Array.from({ length: 30 }, (_, i) => i);
    const a = shuffle(rngFromSeed("m"), [...base]), b = shuffle(rngFromSeed("m"), [...base]);
    assert.deepEqual(a, b);
    assert.notDeepEqual(a, base);
    assert.deepEqual([...a].sort((x, y) => x - y), base);
  });
  it("weightedPick suit les poids et ignore les poids nuls", () => {
    const r = rngFromSeed("poids");
    const count: Record<string, number> = { a: 0, b: 0, c: 0 };
    for (let i = 0; i < 6000; i++) count[weightedPick(r, ["a", "b", "c"], (x) => ({ a: 1, b: 3, c: 0 })[x]!)]!++;
    assert.equal(count.c, 0);
    assert.ok(Math.abs(count.b! / count.a! - 3) < 0.4, JSON.stringify(count));
    assert.throws(() => weightedPick(r, ["a"], () => 0));
    assert.throws(() => pick(r, []));
  });
  it("l'état se sauvegarde en JSON et reprend au même point", () => {
    const r = rngFromSeed("sauvegarde");
    for (let i = 0; i < 7; i++) nextFloat(r);
    const copy = JSON.parse(JSON.stringify(r));
    assert.deepEqual(Array.from({ length: 5 }, () => nextFloat(r)), Array.from({ length: 5 }, () => nextFloat(copy)));
  });
});

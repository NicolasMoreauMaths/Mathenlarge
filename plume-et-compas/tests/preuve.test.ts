import { test } from "node:test";
import assert from "node:assert/strict";
import { lire } from "../src/ui/spectacle/preuve.ts";

test("la réponse que l'effet montre", () => {
  const f = (a: number, b: number) => ({ t: "fraction", a, b });
  assert.deepEqual(lire({ type: "numeric", answer: "3/4" }), f(3, 4));
  assert.deepEqual(lire({ type: "qcm", answer: "$5/12$" }), f(5, 12));
  assert.deepEqual(lire({ type: "figure", answer: 3, figure: { kind: "parts", shape: "disk", count: 8, colored: 0, ask: "color" } }), f(3, 8));
  assert.deepEqual(lire({ type: "numeric", answer: 50, unit: "°" }), { t: "angle", a: 50 });
  assert.deepEqual(lire({ type: "qcm", answer: "180°" }), { t: "angle", a: 180 });
  assert.deepEqual(lire({ type: "figure", answer: 135, figure: { kind: "angle", size: 90, names: ["A", "B", "C"], ask: "turn" } }), { t: "angle", a: 135 });
  assert.deepEqual(lire({ type: "numeric", answer: 20, unit: "%" }), { t: "pourcent", a: 20 });
  assert.deepEqual(lire({ type: "qcm", answer: "$25$ %" }), { t: "pourcent", a: 25 });
});
test("ce qui ne se montre pas garde l'effet habituel", () => {
  for (const ex of [
    { answer: "7/4" }, { answer: "1/36" }, { answer: "-2/5" }, { answer: 7 }, { answer: 5, unit: "°C" }, { answer: "11 °C" }, { answer: 2.5, unit: "%" }, { answer: 120, unit: "%" }, { answer: 0, unit: "%" },
    { answer: "3x + 6" }, { answer: "3/4 > 5/8" }, { answer: 40, figure: { kind: "angle" as const, size: 40, names: ["A", "B", "C"] as [string, string, string] } },
  ]) assert.equal(lire({ type: "numeric", ...ex }), null, JSON.stringify(ex));
});

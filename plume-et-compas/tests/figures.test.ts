// Figures des questions : réponses données sur le dessin, positions possibles, import/export.

import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { checkExercise } from "../src/content/validate.ts";
import type { Issue } from "../src/content/types.ts";
import { csvToExercises, exercisesToCsv } from "../src/engine/bank/io.ts";
import { checkAnswer } from "../src/engine/math/check.ts";
import { makeExercise } from "../src/engine/models.ts";
import { MODELS } from "../src/models/index.ts";
import { pickable } from "../src/schemas/figure.ts";
import type { Figure } from "../src/schemas/figure.ts";
import type { Exercise } from "../src/schemas/math-bank.ts";

const base = { id: "t", theme: "calcul", level: "5e", difficulty: 1, type: "figure", prompt: "Où ?", hint: "Regarde bien.", solution_steps: ["Là."], tags: [] } as const;
const axis: Figure = { kind: "axis", from: 0, to: 2, step: 1 / 7, labels: [{ at: 0, text: "0" }], ask: "place" };
const plane: Figure = { kind: "plane", x: [-5, 5], y: [-4, 4], ask: "point" };
const ex = (figure: Figure, answer: string | number): Exercise => ({ ...base, figure, answer }) as unknown as Exercise;
const ok = (e: Exercise, input: string) => checkAnswer(e, input).status === "correct";
const errors = (e: Exercise): string[] => { const issues: Issue[] = []; checkExercise(e, "test", issues); return issues.filter((i) => i.level === "error").map((i) => i.message); };

describe("figures", () => {
  test("un point posé sur la droite est comparé à la fraction attendue", () => {
    assert.ok(ok(ex(axis, "9/7"), "1.285714"));
    assert.ok(!ok(ex(axis, "9/7"), "1.142857"));
  });

  test("un point du plan : les deux coordonnées, dans l'ordre", () => {
    const e = ex(plane, "3 ; -2");
    assert.ok(ok(e, "3 ; -2"));
    assert.ok(!ok(e, "-2 ; 3"));
    assert.ok(!ok(e, "3"));
  });

  test("un élément touché : son nom exact", () => {
    const f: Figure = { kind: "bars", labels: ["Foot", "Judo"], values: [3, 5], max: 10, step: 1, ask: "pick" };
    assert.deepEqual(pickable(f), ["Foot", "Judo"]);
    assert.ok(ok(ex(f, "Judo"), "Judo"));
    assert.ok(!ok(ex(f, "Judo"), "Foot"));
    assert.equal(errors(ex(f, "Danse")).length, 1);
  });

  test("une réponse hors des graduations est signalée", () => {
    assert.deepEqual(errors(ex(axis, "9/7")), []);
    assert.equal(errors(ex(axis, 0.5)).length, 1);
    assert.equal(errors(ex(plane, "6 ; 1")).length, 1);
    assert.equal(errors(ex(plane, "1,5 ; 1")).length, 1);
  });

  test("l'aller-retour par un tableur garde la figure", () => {
    const e = makeExercise(MODELS.find((m) => m.id === "geometrie-5e-m-fig-placer-point")!, 12);
    const back = csvToExercises(exercisesToCsv([e])).exercises[0] as Exercise;
    assert.deepEqual(back.figure, e.figure);
    assert.equal(back.answer, e.answer);
  });

  test("chaque thème et chaque classe a des questions à figure", () => {
    for (const theme of ["calcul", "fractions", "litteral", "geometrie", "proportionnalite", "donnees"]) for (const level of ["5e", "4e", "3e"]) {
      const n = MODELS.filter((m) => m.theme === theme && m.level === level && m.id.includes("-m-fig-")).length;
      assert.ok(n >= 1, `${theme} ${level} : ${n}`);
    }
  });
});

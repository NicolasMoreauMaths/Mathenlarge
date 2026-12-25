// Calculatrice : calculs, affichage, et questions qui la proposent.

import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { loadContent } from "../src/content/load-node.ts";
import { calculate, display, needsCalculator } from "../src/engine/math/calculator.ts";
import { makeExercise } from "../src/engine/models.ts";
import type { Exercise } from "../src/schemas/math-bank.ts";

const content = loadContent();
const model = (id: string, seed: number): Exercise => makeExercise(content.models.find((m) => m.id === id)!, seed);
const near = (s: string, x: number): void => { const v = calculate(s); assert.ok(v !== null && Math.abs(v - x) < 1e-9, `${s} → ${v}`); };

describe("calculatrice", () => {
  test("priorités, carrés, racines, signe moins et parenthèses", () => {
    near("2+3×4", 14); near("(2+3)×4", 20); near("√(12²+5²)", 13); near("−3²", -9); near("(−3)²", 9);
    near("10−4−3", 3); near("24÷4÷2", 3); near("1,5×1,6", 2.4); near("5−−2", 7); near("8÷2×4", 16);
  });
  test("signe × sous-entendu et parenthèse oubliée à la fin", () => { near("2π", 2 * Math.PI); near("3(4+1", 15); near("2√(9)", 6); });
  test("angles en degrés, dans les deux sens", () => {
    near("cos(60)", 0.5); near("50×sin(30)", 25); near("tan(45)", 1); near("arccos(0,5)", 60); near("arctan(1)", 45);
  });
  test("un calcul impossible ou incomplet ne donne rien", () => {
    for (const s of ["", "3+", "5÷0", "√(−4)", "tan(90)", "cos60", "2)", "arcsin(2)", ",", "3,,5"]) assert.equal(calculate(s), null, s);
  });
  test("affichage à la française, sans bruit de calcul", () => {
    assert.equal(display(0.1 + 0.2), "0,3"); assert.equal(display(-1234.5), "−1\u202f234,5"); assert.equal(display(2 / 3), "0,6666666667"); assert.equal(display(0), "0");
  });

  test("les théorèmes et la trigonométrie la proposent toujours", () => {
    for (const id of ["geometrie-4e-m-pythagore-hypotenuse", "geometrie-3e-m-pythagore-cote", "geometrie-3e-m-thales", "geometrie-4e-m-thales-reste", "geometrie-3e-m-boule", "geometrie-5e-m-disque"])
      for (let s = 0; s < 40; s++) assert.ok(needsCalculator(content.rules, model(id, s)), `${id} ${s}`);
    for (const id of ["geometrie-3e-025", "geometrie-3e-034", "geometrie-3e-042"]) assert.ok(needsCalculator(content.rules, content.exercises.find((e) => e.id === id)!), id);
  });
  test("le calcul mental et le calcul littéral restent sans calculatrice", () => {
    for (const m of content.models.filter((x) => ["calcul", "fractions", "litteral"].includes(x.theme) && !x.lock)) for (let s = 0; s < 5; s++) assert.ok(!needsCalculator(content.rules, makeExercise(m, s)), m.id);
  });
  test("un exercice peut l'imposer ou la refuser", () => {
    const ex = model("geometrie-3e-m-thales", 1);
    assert.equal(needsCalculator(content.rules, { ...ex, calculator: false }), false);
    assert.equal(needsCalculator(content.rules, { ...model("calcul-5e-m-somme-relatifs", 1), calculator: true }), true);
  });
});

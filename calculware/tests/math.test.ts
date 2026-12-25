// Écritures du collège : expressions en x, équations, exposants, unités composées.

import assert from "node:assert/strict";
import { test } from "node:test";
import { parseQuantity } from "../src/engine/math/quantity.ts";
import { solveEquation } from "../src/engine/math/solve.ts";
import { evaluate } from "../src/engine/math/expr.ts";

const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);
const value = (s: string, x?: number) => (parseQuantity(s, x) as { value: number }).value;

test("expressions littérales : produits sans signe, parenthèses, carrés", () => {
  near(value("3x + 5", 4), 17);
  near(value("2(x − 3)", -1), -8);
  near(value("x²", -3), 9);
  near(value("5x²", 2), 20);
  near(value("(x + 2)(x − 2)", 7), 45);
});

test("puissances de dix et exposants négatifs", () => {
  near(value("3 × 10⁻²"), 0.03);
  near(value("5 × 10⁻³"), 0.005);
  near(value("2³ × 5"), 40);
});

test("équations : la solution, et une erreur s'il n'y en a pas une seule", () => {
  near(solveEquation("x − 6 = 9"), 15);
  near(solveEquation("3x + 5 = 20"), 5);
  near(solveEquation("5x − 4 = 2x + 8"), 4);
  assert.throws(() => solveEquation("x + 1 = x + 2"));
});

test("moyenne, médiane, nombres premiers, racine", () => {
  near(evaluate("mean(v)", { v: [3, 7, 8, 2] }), 5);
  near(evaluate("median(v)", { v: [20, 7, 9, 15, 12] }), 12);
  assert.deepEqual([1, 2, 9, 51, 97].map((n) => evaluate("prime(n)", { n })).map(Boolean), [false, true, false, false, true]);
  near(evaluate("sqrt(a * a + b * b)", { a: 5, b: 12 }), 13);
});

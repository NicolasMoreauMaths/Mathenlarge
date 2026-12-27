import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { checkAnswer, parseNumeric } from "../src/engine/math/check.ts";
import { equivalent, evaluate, isExpandedReduced, isFactored, nearlyEqual, parseExpression, parseRelation, tryParse, tryParseDraft } from "../src/engine/math/expr.ts";
import type { Exercise } from "../src/schemas/math-bank.ts";

const value = (s: string, vars = {}) => evaluate(parseExpression(s), vars);
const same = (a: string, b: string) => equivalent(parseExpression(a), parseExpression(b));

describe("analyseur d'expressions", () => {
  it("respecte les priorités opératoires", () => {
    assert.equal(value("7 + 3 * 2"), 13);
    assert.equal(value("24 : (2 + 4) × 3"), 12);
    assert.equal(value("50 - 2 * (3 + 4 * 5) + 6"), 10);
  });
  it("lit les nombres à la française", () => {
    assert.equal(value("2,5 + 0,5"), 3);
    assert.equal(value("1 000 + 1"), 1001);
    assert.equal(value("−3 − (−10)"), 7);
  });
  it("place la puissance avant le signe moins", () => {
    assert.equal(value("-3^2"), -9);
    assert.equal(value("(-3)^2"), 9);
    assert.equal(value("(-3)²"), 9);
    assert.equal(value("2 * 10^-3"), 0.002);
  });
  it("comprend la multiplication sous-entendue", () => {
    assert.equal(value("3x", { x: 4 }), 12);
    assert.equal(value("2(x + 1)", { x: 4 }), 10);
    assert.equal(value("3x^2", { x: 2 }), 12);
    assert.equal(value("(x + 1)(x - 1)", { x: 5 }), 24);
  });
  it("connaît racine carrée, π et pourcentage", () => {
    assert.equal(value("sqrt(49)"), 7);
    assert.equal(value("√16 + 1"), 5);
    assert.ok(Math.abs(value("2π") - 2 * Math.PI) < 1e-12);
    assert.equal(value("20 % * 50"), 10);
  });
  it("refuse les écritures bancales", () => {
    for (const bad of ["3 +", "(2 + 3", "2 3", "3 // 4", "x2", "", "2 + * 3"]) {
      assert.throws(() => parseExpression(bad), { name: "MathSyntaxError" }, bad);
    }
  });
  it("lit égalités et inégalités", () => {
    const r = parseRelation("3x + 2 = 11");
    assert.deepEqual(r.ops, ["="]);
    assert.equal(parseRelation("a <= b < c").ops.join(" "), "≤ <");
  });
});

describe("égalité de deux écritures littérales", () => {
  it("reconnaît les écritures équivalentes", () => {
    assert.ok(same("3x + 6", "3(x + 2)"));
    assert.ok(same("2 + 3x", "3x + 2"));
    assert.ok(same("(x + 3)^2", "x^2 + 6x + 9"));
    assert.ok(same("(2x - 1)(x + 4)", "2x² + 7x - 4"));
    assert.ok(same("x/2 + x/2", "x"));
    assert.ok(same("ab + ba", "2ab"));
  });
  it("distingue les écritures différentes", () => {
    assert.ok(!same("3x + 6", "3x + 2"));
    assert.ok(!same("(x + 3)^2", "x^2 + 9"));
    assert.ok(!same("x^2", "2x"));
    assert.ok(!same("-x", "x"));
  });
  it("sait comparer hors polynômes (quotients)", () => {
    assert.ok(same("1/x + 1/x", "2/x"));
    assert.ok(!same("1/x", "x"));
  });
  it("détecte la forme développée et réduite", () => {
    assert.ok(isExpandedReduced(parseExpression("x^2 + 6x + 9")));
    assert.ok(isExpandedReduced(parseExpression("8x")));
    assert.ok(isExpandedReduced(parseExpression("-3x + 2")));
    assert.ok(!isExpandedReduced(parseExpression("3x + 5x")), "termes semblables");
    assert.ok(!isExpandedReduced(parseExpression("3(x + 2)")), "parenthèses");
    assert.ok(!isExpandedReduced(parseExpression("2 * 3x")), "produit non effectué");
    assert.ok(!isExpandedReduced(parseExpression("x * x")), "x × x");
  });
  it("détecte la forme factorisée", () => {
    assert.ok(isFactored(parseExpression("3(x + 2)")));
    assert.ok(isFactored(parseExpression("(x + 3)(x - 3)")));
    assert.ok(isFactored(parseExpression("(x + 1)^2")));
    assert.ok(!isFactored(parseExpression("3x + 6")));
    assert.ok(!isFactored(parseExpression("x^2 - 9")));
  });
});

describe("lecture d'une réponse numérique", () => {
  it("accepte entiers, décimaux et fractions", () => {
    assert.equal(parseNumeric("12")?.value, 12);
    assert.equal(parseNumeric("-3,5")?.value, -3.5);
    assert.equal(parseNumeric("−3.5")?.value, -3.5);
    assert.equal(parseNumeric("7/4")?.value, 1.75);
    assert.equal(parseNumeric("-7 / 4")?.value, -1.75);
    assert.equal(parseNumeric("12 cm", "cm")?.value, 12);
    assert.equal(parseNumeric("1 250")?.value, 1250);
  });
  it("refuse un calcul non effectué ou une écriture illisible", () => {
    for (const bad of ["3+4", "2*3", "abc", "1/0", "1,2,3", "", "3/4/5"]) assert.equal(parseNumeric(bad), null, bad);
  });
});

const base: Pick<Exercise, "id" | "theme" | "level" | "difficulty" | "hint" | "solution_steps" | "tags"> = {
  id: "t-1", theme: "calcul", level: "5e", difficulty: 1, hint: "h", solution_steps: ["s"], tags: [],
};

describe("correction d'une réponse", () => {
  it("QCM : compare le texte de la proposition", () => {
    const ex: Exercise = { ...base, type: "qcm", prompt: "Calcule", choices: ["$13$", "$20$"], answer: "$13$" };
    assert.equal(checkAnswer(ex, "$13$").status, "correct");
    assert.equal(checkAnswer(ex, "$20$").status, "wrong");
  });
  it("numérique : valeur exacte, virgule ou point", () => {
    const ex: Exercise = { ...base, type: "numeric", prompt: "Calcule", answer: 2.5 };
    assert.equal(checkAnswer(ex, "2,5").status, "correct");
    assert.equal(checkAnswer(ex, "5/2").status, "correct");
    assert.equal(checkAnswer(ex, "2,4").status, "wrong");
    assert.equal(checkAnswer(ex, "deux").status, "invalid");
    assert.equal(checkAnswer(ex, "").status, "invalid");
  });
  it("numérique : tolérance", () => {
    const ex: Exercise = { ...base, type: "numeric", prompt: "Arrondis", answer: 3.14, tolerance: 0.01 };
    assert.equal(checkAnswer(ex, "3,15").status, "correct");
    assert.equal(checkAnswer(ex, "3,2").status, "wrong");
  });
  it("numérique : fraction irréductible exigée", () => {
    const ex: Exercise = { ...base, type: "numeric", prompt: "Calcule", answer: "19/12", answer_form: "irreducible" };
    assert.equal(checkAnswer(ex, "19/12").status, "correct");
    assert.equal(checkAnswer(ex, "38/24").status, "incomplete");
    assert.equal(checkAnswer(ex, "19/13").status, "wrong");
    const whole: Exercise = { ...base, type: "numeric", prompt: "Calcule", answer: 2, answer_form: "irreducible" };
    assert.equal(checkAnswer(whole, "2").status, "correct");
    assert.equal(checkAnswer(whole, "4/2").status, "incomplete");
  });
  it("expression : équivalence et forme", () => {
    const ex: Exercise = { ...base, type: "expression", prompt: "Développe", answer: "3x + 6", answer_form: "expanded" };
    assert.equal(checkAnswer(ex, "6 + 3x").status, "correct");
    assert.equal(checkAnswer(ex, "3(x+2)").status, "incomplete");
    assert.equal(checkAnswer(ex, "3x + 2").status, "wrong");
    assert.equal(checkAnswer(ex, "3x +").status, "invalid");
    const fact: Exercise = { ...base, type: "expression", prompt: "Factorise", answer: "(x+3)(x-3)", answer_form: "factored" };
    assert.equal(checkAnswer(fact, "(x-3)(x+3)").status, "correct");
    assert.equal(checkAnswer(fact, "x^2 - 9").status, "incomplete");
  });
});

describe("priorité de la barre de fraction", () => {
  const val = (src: string) => evaluate(parseExpression(src));
  it("une fraction se lit d'un bloc dans un produit ou un quotient", () => {
    assert.ok(nearlyEqual(val("2/3 : 4/5"), 5 / 6));
    assert.ok(nearlyEqual(val("3/4 * 5/2"), 15 / 8));
    assert.ok(nearlyEqual(val("1/2 + 1/3 * 3/4"), 0.75));
    assert.ok(nearlyEqual(val("-3/4 + 1"), 0.25));
    assert.ok(nearlyEqual(val("12 : 3/4"), 16));
  });
  it("les autres écritures gardent leur sens", () => {
    assert.ok(nearlyEqual(val("12 : 4 : 3"), 1));
    assert.ok(nearlyEqual(val("8/4/2"), 1));
    assert.ok(nearlyEqual(val("2^3/4"), 2));
    assert.ok(nearlyEqual(val("-3^2"), -9));
    assert.ok(nearlyEqual(evaluate(parseExpression("2x/3"), { x: 6 }), 4));
    assert.ok(nearlyEqual(evaluate(parseExpression("3/4x"), { x: 8 }), 6));
    assert.ok(nearlyEqual(evaluate(parseExpression("(x+1)/2"), { x: 5 }), 3));
  });
});

describe("écriture en cours de frappe", () => {
  it("se lit à chaque touche, même inachevée", () => {
    for (const s of ["3x+", "3x^", "2(x", "2(x+", "(3x+1)/", "(3x+1)/(2", "-", "3,", "1/3,", "("]) {
      assert.equal(tryParse(s), null, s);
      assert.ok(tryParseDraft(s), s);
    }
    assert.equal(tryParseDraft("x)2"), null);
    const rest = { k: "hole", raw: "" };
    assert.deepEqual(tryParseDraft("x^"), { k: "pow", a: { k: "var", name: "x" }, b: rest });
    assert.deepEqual(tryParseDraft("("), { k: "group", a: rest, open: true });
  });
  it("une écriture complète se lit comme avant", () => {
    for (const s of ["3x^2+4", "2(x+3)", "-3/4", "1 000", "3,5"]) assert.deepEqual(tryParseDraft(s), tryParse(s));
  });
  it("une écriture inachevée n'est jamais acceptée comme réponse", () => {
    const ex = { type: "expression", answer: "2(x+3)" } as Exercise;
    assert.equal(checkAnswer(ex, "2(x+3").status, "invalid");
  });
});

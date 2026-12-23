import assert from "node:assert/strict";
import { test } from "node:test";
import { formule, remplir, usageFormule } from "../src/engine/formule.ts";
import { generateur } from "../src/engine/hasard.ts";

const vaut = (f: string, env = {}) => formule(f)(env);

test("calculs, priorités et comparaisons", () => {
  assert.equal(vaut("2 + 3 * 4"), 14);
  assert.equal(vaut("(2 + 3) * 4 % 7"), 6);
  assert.equal(vaut("1.5 ^ 2"), 2.25);
  assert.equal(vaut("-3 + 5"), 2);
  assert.equal(vaut("n % 2 = 0 et n > 10", { n: 12 }), true);
  assert.equal(vaut("non premier(n) ou n = 2", { n: 7 }), false);
  assert.equal(vaut("3 dans [1, 2, 3]"), true);
});
test("choix et listes", () => {
  assert.equal(vaut("n > 1 ? 'plusieurs' : 'un'", { n: 1 }), "un");
  assert.deepEqual(vaut("[x * 2 pour x dans 1..5 si x != 3]"), [2, 4, 8, 10]);
  assert.equal(vaut("somme(ns) = 6 et croissant(ns)", { ns: [1, 2, 3] }), true);
  assert.equal(vaut("pgcd(ns)", { ns: [12, 18, 30] }), 6);
});
test("textes à trous", () => {
  assert.equal(remplir("Il manque {n} point{s(n)}.", { n: 3 }), "Il manque 3 points.");
  assert.equal(remplir("{liste(ns)}", { ns: [2, 7, 14] }), "2, 7 et 14");
  assert.equal(remplir("{fr(1.5)}", {}), "1,5");
});
test("une faute donne un message clair, jamais un résultat faux", () => {
  assert.throws(() => formule("2 +"));
  assert.throws(() => formule("n > 3 )"));
  assert.throws(() => remplir("Bonjour {nom}", {}), /nom|valeur/);
  assert.throws(() => remplir("Bonjour {a.b}", { a: {} }), /sans valeur/);
});
test("le même hasard donne le même tirage", () => {
  const tirer = () => { const rng = generateur(7); return Array.from({ length: 20 }, () => formule("entier(1, 100)")({ rng })); };
  assert.deepEqual(tirer(), tirer());
  assert.ok(tirer().every((x) => x >= 1 && x <= 100));
});
test("on sait de quoi une formule a besoin", () => {
  const u = usageFormule("tous([N % x = 0 pour x dans ns])");
  assert.deepEqual([...u.noms].sort(), ["N", "ns"]);
});

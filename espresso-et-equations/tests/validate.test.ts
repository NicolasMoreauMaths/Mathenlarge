import assert from "node:assert/strict";
import { test } from "node:test";
import { fillAudit } from "../src/content/audit-text.ts";
import { calculate, french, round } from "../src/content/calc.ts";
import { estimateDay, sampleFacts } from "../src/content/estimate.ts";
import { loadContent } from "../src/content/load.ts";
import { validateContent } from "../src/content/validate.ts";

const valid = () => { const { content, shelf } = validateContent(loadContent()); assert.ok(content && shelf); return { content, shelf }; };

test("les banques livrées sont valables, sans avertissement", () => {
  assert.deepEqual(validateContent(loadContent()).problems, []);
});

/** Abîme une copie des données et vérifie que le validateur le dit. */
const broken: [string, (raw: any) => void, RegExp][] = [
  ["identifiant en double", (r) => r.recipes.recipes.push({ ...r.recipes.recipes[0] }), /deux fois/],
  ["coût négatif", (r) => { r.ingredients.ingredients[0].pack_cost = -2; }, /strictement positive/],
  ["quantité nulle", (r) => { r.recipes.recipes[0].stock_ingredients[0].quantity = 0; }, /./],
  ["ingrédient inconnu", (r) => { r.recipes.recipes[0].stock_ingredients[0].ingredient_id = "sable"; }, /« sable » : introuvable/],
  ["champ inconnu", (r) => { r.upgrades.upgrades[0].bonus = 1; }, /bonus/],
  ["base_cost faux", (r) => { r.recipes.recipes[0].base_cost = 0.3; }, /les ingrédients coûtent 0.25/],
  ["vente à perte", (r) => { r.recipes.recipes[0].suggested_price = 0.2; }, /à perte/],
  ["amélioration qui dégrade", (r) => { r.upgrades.upgrades[0].effect_value = 40; }, /dégradation/],
  ["trésorerie trop faible pour 3 jours", (r) => { r.scenarios[1].data.starting_cash = 200; }, /3 jours sans aucun client/],
  ["journée déficitaire", (r) => { Object.assign(r.scenarios[1].data, { starting_cash: 5000, base_customers: 20 }); }, /journée moyenne perd/],
  ["recette d'un niveau supérieur", (r) => r.scenarios[1].data.recipes.push("croque_fromage"), /réservée au niveau 3/],
  ["jour d'audit après la fin", (r) => { r.scenarios[1].data.audit_days = [13]; }, /jour 13 n'existe pas/],
  ["parts de clients", (r) => { r.scenarios[3].data.service.slots[0].customers_percent = 50; }, /105 %/],
  ["périmé avant la livraison", (r) => { r.scenarios[3].data.delivery.daily_ingredients = []; }, /« croissants » se périme/],
  ["rangs mélangés", (r) => { r.scenarios[2].data.ranks.A.min_net_profit = 1400; }, /mauvais ordre/],
  ["calcul d'audit cassé", (r) => { r.audits.audits[0].answer.calc = "prix - coutt"; }, /« coutt » n'existe pas/],
  ["accolade inconnue", (r) => { r.audits.audits[0].question = "Et {truc} ?"; }, /\{truc\}/],
  ["succès impossible", (r) => { for (const { data } of r.scenarios) { data.events.scripted = data.events.scripted.filter((x: { event_id: string }) => x.event_id !== "penurie_lait"); data.events.pool = data.events.pool.filter((x: string) => x !== "penurie_lait"); } }, /impossible à obtenir/],
];
for (const [name, damage, expected] of broken) test(`refuse : ${name}`, () => {
  const raw = structuredClone(loadContent());
  damage(raw);
  const { content, problems } = validateContent(raw);
  assert.equal(content, null);
  assert.match(problems.map((p) => `${p.where} ${p.message}`).join("\n"), expected);
});

test("calculs : priorités, parenthèses et arrondis", () => {
  assert.equal(calculate("2 + 3 * (4 - 1) / 9", {}), 3);
  assert.equal(calculate("-(a - b)", { a: 1, b: 4 }), 3);
  assert.throws(() => calculate("1 / 0", {}), /division par zéro/);
  assert.throws(() => calculate("constructor", {}), /n'existe pas/);
  assert.throws(() => calculate("(1 + 2", {}), /refermée/);
  assert.equal(round(60 / 1.5, 0, "up"), 40);
  assert.equal(round(0.1 + 0.2, 2, "up"), 0.3);
  assert.equal(round(3843, -1), 3840);
  assert.equal(french(-1250.5, 2), "−1\u202f250,50");
});

test("seuil de rentabilité : l'audit et l'estimation donnent le même nombre de ventes", () => {
  const { content, shelf } = valid(), s = content.scenarios.find((x) => x.id === "rush")!;
  const audit = content.audits.find((a) => a.id === "seuil_rentabilite")!, { facts, names } = sampleFacts(s, shelf);
  const { answer } = fillAudit(audit, facts, names), d = estimateDay(s, shelf);
  assert.ok(answer.value * d.avgMargin >= d.fixed);
  assert.ok((answer.value - 2) * d.avgMargin < d.fixed);
});

test("élasticité : +10 % sur les prix retire e × 10 % des clients", () => {
  const { content, shelf } = valid();
  for (const s of content.scenarios) {
    const lost = 1 - estimateDay(s, shelf, 1, 1.1).customers / estimateDay(s, shelf).customers;
    assert.ok(Math.abs(lost - s.price_elasticity.default / 10) < 1e-9);
  }
});

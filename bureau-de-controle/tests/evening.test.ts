import assert from "node:assert/strict";
import { test } from "node:test";
import { closeDay, newCareer, openDay } from "../src/engine/career.ts";
import { EMPTY_CHOICE, eveningOf, remaining, settleEvening } from "../src/engine/evening.ts";
import { createStore } from "../src/engine/store.ts";
import { HouseholdFile } from "../src/schemas/household.ts";
import type { Career } from "../src/schemas/save.ts";
import { fakeContent, perfect, play, withToday, wrong } from "./helpers.ts";

const household = HouseholdFile.parse({
  version: 1, start_money: 20, max_debt: 12, family: [],
  situations: [{ id: "froid", label: "froid" }, { id: "rhume", label: "rhume" }],
  expenses: [
    { id: "loyer", picture: "rent", label: "loyer", cost: 15, required: true },
    { id: "bois", picture: "heating", label: "bois", cost: 5, paid: { text: "chaud", clears: ["froid"] },
      unpaid: [{ after: 1, text: "frais", starts: ["froid"] }, { after: 2, text: "glacé", starts: ["rhume"] }] },
    { id: "sirop", picture: "medicine", label: "sirop", cost: 8, needs: ["rhume"], paid: { text: "guéri", clears: ["rhume"] } },
  ],
  events: [{ day: 2, text: "prime", money: 7 }],
});
const base = fakeContent();
const content = { ...base, household, story: { ...base.story, goal: { ...base.story.goal, count: 2 } }, visitors: { ...base.visitors, souvenirs: [{ kind: "mug" as const, label: "tasse", price: 6, says: "Il est chaud." }] } };
/** Une carrière arrêtée le soir du jour n. */
const night = (balance: number, o: Partial<Career> = {}, day = 1): Career => ({ ...newCareer(content, { level: "5e", seed: "S" }), balance, evening: day, next_day: day + 1, ...o });
const pay = (c: Career, expenses: string[] = [], souvenirs: "mug"[] = []) => settleEvening(content, c, { expenses, souvenirs });

test("après une journée : la soirée doit être réglée avant le jour suivant", () => {
  const c = newCareer(content, { level: "5e", seed: "S" });
  assert.equal(c.balance, 20);
  const { career } = closeDay(content, withToday(openDay(content, c), (s) => play(content, s, perfect)));
  assert.equal(career.evening, 1);
  assert.throws(() => openDay(content, career), /soirée du jour 1/);
  assert.equal(openDay(content, pay(career, ["bois"]).career).current!.day, 2);
  // rejouer un jour ne paie rien et n'ajoute pas de soirée
  const replay = closeDay(content, withToday(openDay(content, pay(career).career, 1), (s) => play(content, s, perfect))).career;
  assert.equal(replay.evening, null);
});

test("payer : le solde baisse, l'achat est gardé et n'est plus proposé", () => {
  const { career, report } = pay(night(40), ["bois"], ["mug"]);
  assert.equal(career.balance, 40 - 15 - 5 - 6);
  assert.deepEqual([career.home.souvenirs, report.texts, career.evening], [["mug"], ["chaud"], null]);
  assert.equal(eveningOf(content, career, 2).shop.length, 0);
});

test("objectif : acheté à l'unité, jamais à crédit, jamais plus que prévu", () => {
  const buy = (c: Career, goal: number) => settleEvening(content, c, { ...EMPTY_CHOICE, goal }).career;
  const one = buy(night(40), 1);
  assert.deepEqual([one.home.goal, one.balance], [1, 40 - 15 - 10]);
  assert.equal(eveningOf(content, one, 1).goal.left, 1);
  assert.equal(buy({ ...one, balance: 90, evening: 1 }, 5).home.goal, 2);
  assert.throws(() => buy(night(20), 1), /au-dessus du budget/);
});

test("ne pas payer : les conséquences montent d'un palier, puis se règlent", () => {
  const one = pay(night(40)).career;
  assert.deepEqual([one.home.situations, one.home.unpaid], [["froid"], { bois: 1 }]);
  const two = pay({ ...one, evening: 1 });
  assert.deepEqual([two.career.home.situations, two.report.texts], [["froid", "rhume"], ["glacé"]]);
  const view = eveningOf(content, { ...two.career, balance: 60 }, 1);
  assert.deepEqual(view.optional.map((x) => x.id), ["bois", "sirop"]);
  const three = pay({ ...two.career, balance: 60, evening: 1 }, ["bois", "sirop"]).career;
  assert.deepEqual([three.home.situations, three.home.unpaid], [[], {}]);
});

test("pas assez pour l'obligatoire : une dette plafonnée, et rien à crédit", () => {
  const { career } = pay(night(4));
  assert.deepEqual([career.balance, career.home.debt], [0, 11]);
  assert.equal(eveningOf(content, career, 1).due, 26);
  assert.equal(pay({ ...career, evening: 1 }).career.home.debt, 12);
  assert.throws(() => pay(night(4), ["bois"]), /au-dessus du budget/);
  assert.throws(() => pay(night(16), ["bois"]), /au-dessus du budget/);
});

test("évènement avec de l'argent", () => {
  const c = night(50, {}, 2);
  assert.equal(remaining(eveningOf(content, c, 2), EMPTY_CHOICE), 50 + 7 - 15);
});

test("même avec tout faux, la partie se termine sans blocage", () => {
  let c = newCareer(content, { level: "5e", seed: "S" });
  while (c.next_day <= content.directives.length) {
    c = closeDay(content, withToday(openDay(content, c), (s) => play(content, s, (d) => wrong(d, "RED")))).career;
    c = pay(c).career;
  }
  assert.ok(c.balance >= 0 && c.home.debt <= 12);
});

test("sauvegarde : ancienne partie sans budget acceptée, dépenses disparues oubliées", () => {
  const data = new Map<string, string>();
  const store = createStore(() => ({ getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v), removeItem: (k) => void data.delete(k) }));
  const c = pay(night(60)).career;
  store.saveCareer(c);
  assert.deepEqual(store.loadCareer(content), c);
  assert.deepEqual(store.loadCareer({ ...content, household: { ...household, situations: [], expenses: [] } })!.home, { ...c.home, situations: [], unpaid: {} });
  const { home: _h, evening: _e, ...old } = c;
  data.set([...data.keys()][0]!, JSON.stringify(old));
  assert.deepEqual(store.loadCareer(content)!.home, { situations: [], unpaid: {}, debt: 0, souvenirs: [], goal: 0 });
});

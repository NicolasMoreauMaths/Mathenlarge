import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import { breakEven, demandAt, marginRate, unitMargin } from "../src/engine/economics.ts";
import { createRng, pick } from "../src/engine/rng.ts";
import { calm, day, wide as engine, engineWith, near, plenty } from "./helpers.ts";

const rich = (c: { scenarios: { starting_cash: number }[] }) => { for (const s of c.scenarios) s.starting_cash = 100000; };

test("marge unitaire et taux de marge (sur le prix de vente)", () => {
  assert.equal(unitMargin(2.5, 0.4), 2.1);
  assert.equal(marginRate(2, 0.5), 75);
  assert.equal(unitMargin(0.5, 0.6), -0.1);
  const s = engine.startRun("quartier", "a"), i = engine.quote(s, engine.defaultDecisions(s)).items.find((x) => x.recipe.id === "cafe_au_lait")!;
  assert.deepEqual([i.price, i.cost, i.margin, i.marginRate], [2.5, 0.4, 2.1, 84]);
});

test("seuil de rentabilité : une vente de moins ne suffit pas", () => {
  for (const [fixed, margin] of [[60, 1.5], [65, 1.53], [120, 1.75], [380, 1.98], [0.3, 0.1]] as const) {
    const n = breakEven(fixed, margin)!;
    assert.ok(n * margin >= fixed - 1e-9 && (n - 1) * margin < fixed - 1e-9, `${fixed} / ${margin} → ${n}`);
  }
  assert.equal(breakEven(60, 1.5), 40);
  assert.equal(breakEven(60, 0), null);
  assert.equal(breakEven(60, -1), null);
});

test("élasticité : l'affluence est une fonction affine du prix, jamais négative", () => {
  near(demandAt(1.1, 1.6), 0.84, 1e-9);
  assert.equal(demandAt(3, 1.6), 0);
  const e = calm(), s = e.startRun("quartier", "a"), d = e.defaultDecisions(s), at = (k: number) => e.demand(s, { ...d, prices: Object.fromEntries(Object.entries(d.prices).map(([id, p]) => [id, p * k])) }).customers;
  near(at(1.2) / at(1), 1 - 0.8 * 0.2, 0.002);
  near(at(1) - at(1.1), at(1.1) - at(1.2), 0.2); // écarts égaux : c'est une droite
});

test("comptes d'une journée : le bénéfice et la caisse se retrouvent à la main", () => {
  const e = calm(rich), s = e.startRun("quartier", "a"), after = day(e, s, { orders: plenty(e, s) }), r = after.history[0]!;
  near(r.revenue, Object.values(r.items).reduce((t, i) => t + i.sold * i.price, 0));
  near(r.used_cost, Object.entries(r.items).reduce((t, [id, i]) => t + i.sold * e.shelf.recipes.get(id)!.base_cost, 0));
  assert.equal(r.fixed_costs, 65);
  near(r.profit, r.revenue - r.used_cost - r.wasted_cost - 65);
  near(after.cash, s.cash - r.orders_cost + r.revenue - 65);
  assert.equal(r.customers, 54); // lundi : 90 % de 60
  assert.equal(r.sold, 54);
  assert.equal(r.satisfaction_percent, 100);
});

test("rupture de stock : on ne vend jamais plus que le stock, et les clients repartent", () => {
  const e = calm((c) => { c.rules.service.switch_percent = 0; }), s = e.startRun("quartier", "a");
  const r = day(e, s, { orders: { croissants: 1 } }).history[0]!; // ni lait, ni chocolat, ni cookies ; 6 croissants
  assert.ok(r.items.croissant!.wanted > 6);
  assert.equal(r.items.croissant!.sold, 6);
  for (const id of ["cafe_au_lait", "chocolat_chaud", "cookie"]) assert.equal(r.items[id]!.sold, 0);
  assert.equal(r.items.espresso!.sold, r.items.espresso!.wanted);
  assert.equal(r.lost_stock, r.items.croissant!.wanted - 6 + r.items.cafe_au_lait!.wanted + r.items.chocolat_chaud!.wanted + r.items.cookie!.wanted);
  assert.equal(r.missing.croissants, r.items.croissant!.wanted - 6);
  assert.equal(r.customers, r.sold + r.lost_stock);
  assert.ok(r.satisfaction_percent < 80);
});

test("article retiré de la carte : ce n'est pas une rupture de stock", () => {
  const e = calm((c) => { rich(c); c.rules.service.switch_percent = 0; }), s = e.startRun("quartier", "a"), r = day(e, s, { orders: plenty(e, s), off_menu: ["croissant"] }).history[0]!;
  assert.equal(r.items.croissant!.sold, 0);
  assert.equal(r.lost_menu, r.items.croissant!.wanted);
  assert.equal(r.lost_stock, 0);
});

test("péremption : les croissants le soir même, le lait après 4 jours, un jour de plus avec la vitrine", () => {
  const e = calm(rich);
  let s = e.startRun("inflation", "a");
  s = day(e, s, { orders: { croissants: 10, lait: 20 } });
  assert.equal(s.history[0]!.wasted.croissants!.quantity, 60 - s.history[0]!.items.croissant!.sold);
  near(s.history[0]!.wasted_cost, s.history[0]!.wasted.croissants!.quantity * 0.6);
  assert.equal(s.history[0]!.wasted.lait, undefined);
  const wastedMilkOn = (upgrades: string[]) => { let t = day(e, e.startRun("inflation", "a"), { orders: { lait: 20 }, buy_upgrades: upgrades }); while (!t.history.at(-1)!.wasted.lait) t = t.pending_audit ? e.answerAudit(t, -1).state : day(e, t); return t.history.at(-1)!.day; };
  assert.equal(wastedMilkOn([]), 4);
  assert.equal(wastedMilkOn(["vitrine_froide"]), 5);
});

test("les lots les plus anciens partent d'abord", () => {
  const e = calm(rich);
  let s = day(e, e.startRun("quartier", "a"), { orders: { lait: 1 } });
  const old = s.stock.find((b) => b.ingredient_id === "lait")!.quantity;
  s = day(e, s.pending_audit ? e.answerAudit(s, -1).state : s, { orders: { lait: 3 } });
  const milk = (day: number) => s.stock.find((b) => b.ingredient_id === "lait" && b.delivered_on === day)?.quantity ?? 0;
  assert.ok(milk(1) < old);
  assert.ok(milk(2) === 15000 || milk(1) === 0, "un bidon neuf est entamé alors qu'il reste de l'ancien lait");
});

test("capacité : la file déborde au rush, et la machine rapide ou un serveur la réduisent", () => {
  const e = calm(rich), run = (buy: string[], hire: string[] = []) => { const s = e.startRun("rush", "a"); return day(e, s, { orders: Object.fromEntries(e.usedIngredients(s).map((id) => [id, 60])), buy_upgrades: buy, hire }).history[0]!; };
  const alone = run([]), fast = run(["machine_rapide"]), helped = run([], ["jules"]);
  assert.ok(alone.lost_queue > 20, `${alone.lost_queue}`);
  assert.ok(fast.lost_queue < alone.lost_queue && helped.lost_queue < alone.lost_queue);
  const slot = alone.slots[0]!, served = Object.values(slot.sold).reduce((a, b) => a + b, 0);
  assert.ok(served * slot.sec_per_customer <= 65 * 60 + 1e-6);
  assert.equal(slot.arrivals, served + slot.lost_queue);
  assert.equal(helped.fixed_costs, alone.fixed_costs + 25);
  assert.equal(helped.wages, 25);
});

test("remise et prix psychologique : prix payé exact, un peu plus d'envie", () => {
  const e = calm(), s = e.startRun("inflation", "a"), d = e.defaultDecisions(s), sale = { ...d, discounts: [{ recipe_id: "muffin", percent: 20 }] };
  assert.equal(e.quote(s, sale).items.find((i) => i.recipe.id === "muffin")!.price, 2);
  assert.ok(e.demand(s, sale).weights.muffin! > e.demand(s, d).weights.muffin! * 1.2);
  const share = (price: number) => e.demand(s, { ...d, prices: { ...d.prices, the: price } }).weights.the!;
  assert.ok(share(1.95) - share(2) > (share(1.85) - share(2)) / 3 * 1.5); // le saut de ,95 dépasse la pente normale
  const first = e.startRun("quartier", "a"), q = e.defaultDecisions(first);
  near(e.demand(first, { ...q, prices: { ...q.prices, the: 1.95 } }).weights.the!, 2 * demandAt(1.95 / 2, 0.8), 1e-9); // sans effet dans le scénario 1
});

test("hausses durables : +20 % puis +10 % font +32 %, pas +30 %", () => {
  const e = calm(), s = e.startRun("inflation", "a");
  assert.equal(e.packCost(s, "cafe_grains", 2), 20);
  assert.equal(e.packCost(s, "cafe_grains", 3), 24);
  assert.equal(e.packCost(s, "cafe_grains", 9), 26.4);
  assert.equal(e.packCost(s, "cafe_grains", 13), 23.76);
});

test("évènements : ceux du scénario ont lieu, jamais deux à la fois, cachés avant l'annonce", () => {
  for (const sc of engine.content.scenarios) for (let i = 0; i < 60; i++) {
    const { events } = engine.startRun(sc.id, `g${i}`);
    for (const x of sc.events.scripted) assert.ok(events.some((e) => e.event_id === x.event_id && e.start === x.day));
    events.forEach((e, k) => { assert.ok(e.start <= e.end && e.end <= sc.duration_days); if (k) assert.ok(events[k - 1]!.end < e.start); });
  }
  const s = { ...engine.startRun("quartier", "a"), events: [{ event_id: "pluie", start: 4, end: 4 }] }, d = engine.defaultDecisions(s);
  assert.deepEqual(engine.announced({ ...s, day: 2 }), []);
  assert.equal(engine.announced({ ...s, day: 3 })[0]!.inDays, 1);
  near(engine.demand({ ...s, day: 4 }, d).customers, 60 * 0.8, 1e-9);
  assert.equal(engine.demand({ ...s, day: 2 }, d, 4).customers, 60); // la prévision ne trahit pas l'évènement
});

test("pénurie : lait plus cher et rationné", () => {
  const s = { ...engine.startRun("inflation", "a"), events: [{ event_id: "penurie_lait", start: 1, end: 2 }] }, d = engine.defaultDecisions(s);
  assert.equal(engine.packCost(s, "lait"), 7);
  assert.deepEqual(engine.checkDecisions(s, { ...d, orders: { lait: 1 } }), []);
  assert.match(engine.checkDecisions(s, { ...d, orders: { lait: 2 } }).join(), /au plus 1 lot/);
});

test("contrôle sanitaire : félicité ou amende selon le gaspillage", () => {
  const e = calm(rich), s = { ...e.startRun("inflation", "a"), events: [{ event_id: "controle_sanitaire", start: 1, end: 1 }] };
  assert.equal(day(e, s, { orders: { croissants: 60 } }).history[0]!.fine, 30);
  assert.equal(day(e, s, { orders: { lait: 5 } }).history[0]!.fine, 0);
});

test("livraison tous les 3 jours, sauf les croissants", () => {
  const s = engine.startRun("rush", "a"), d = { ...engine.defaultDecisions(s), orders: { lait: 1, croissants: 1 } };
  assert.deepEqual(engine.checkDecisions(s, d), []);
  assert.match(engine.checkDecisions({ ...s, day: 2 }, d).join(), /^Lait frais : pas de livraison/);
  assert.deepEqual(engine.checkDecisions({ ...s, day: 4 }, d), []);
});

test("décisions refusées : prix hors limites, achat trop cher, remise inconnue, double achat", () => {
  const s = engine.startRun("quartier", "a"), d = engine.defaultDecisions(s), no = (x: object, why: RegExp) => { assert.match(engine.checkDecisions(s, { ...d, ...x }).join(), why); assert.throws(() => day(engine, s, x)); };
  no({ prices: { ...d.prices, espresso: 9 } }, /prix à choisir/);
  no({ prices: { ...d.prices, espresso: 1.52 } }, /prix à choisir/);
  no({ prices: {} }, /prix à choisir/);
  no({ orders: { lait: 100 } }, /Pas assez d'argent/);
  no({ orders: { lait: -1 } }, /non valable/);
  no({ orders: { oranges: 1 } }, /ne sert à aucun/);
  no({ discounts: [{ recipe_id: "the", percent: 15 }] }, /pas proposée/);
  no({ buy_upgrades: ["enseigne", "enseigne"] }, /deux fois/);
  no({ buy_upgrades: ["machine_rapide"] }, /pas en vente/);
});

test("faillite au-delà du découvert ; jamais en mode zen", () => {
  const ruin = (zen: boolean) => { let s = engine.startRun("quartier", "a", zen); while (s.status === "running") s = s.pending_audit ? engine.answerAudit(s, -1).state : day(engine, s, { off_menu: [...engine.scenarioOf(s).recipes] }); return s; };
  const lost = ruin(false), zen = ruin(true);
  assert.equal(lost.status, "bankrupt");
  assert.ok(lost.cash < -50 && lost.history.at(-2)!.cash >= -50);
  assert.equal(engine.summarize(lost).rank, "C");
  assert.equal(zen.status, "finished");
  assert.equal(zen.history.length, 12);
});

test("même graine, même partie ; graine différente, partie différente ; l'état reçu n'est jamais modifié", () => {
  const go = (seed: string) => { let s = engine.startRun("quartier", seed); for (let i = 0; i < 4; i++) s = s.pending_audit ? engine.answerAudit(s, 0).state : day(engine, s, { orders: { lait: 1, croissants: 2 } }); return s; }; // `day` fige l'état
  assert.deepEqual(go("x"), go("x"));
  assert.notDeepEqual(go("x").history, go("y").history);
});

test("le hasard est bien réparti et ne vient que de la graine", () => {
  const rng = createRng("a"), n = 20000, hits = { a: 0, b: 0 };
  for (let i = 0; i < n; i++) hits[pick(rng, ["a", "b"] as const, (x) => (x === "a" ? 3 : 1))!]++;
  near(hits.a / n, 0.75, 0.015);
  assert.equal(pick(rng, ["a"], () => 0), null);
  const dir = new URL("../src/engine/", import.meta.url);
  for (const f of readdirSync(dir)) assert.doesNotMatch(readFileSync(new URL(f, dir), "utf8"), /Math\.random|Date\.now|new Date|document\.|window\./, f);
});

test("réputation : elle monte quand on sert bien, baisse sinon, et attire des clients", () => {
  const e = calm(rich), s = e.startRun("quartier", "a"), d = e.defaultDecisions(s);
  assert.equal(day(e, s, { orders: plenty(e, s) }).reputation, 52);
  assert.ok(day(e, s, { off_menu: [...e.scenarioOf(s).recipes] }).reputation === 46);
  near(e.demand({ ...s, reputation: 100 }, d).customers / e.demand(s, d).customers, 1.2, 1e-9);
});

test("prix trop élevés partout : personne ne vient, et le jeu continue", () => {
  const e = engineWith((c) => { c.scenarios.forEach((s) => { s.price_elasticity = { default: 4, by_category: {} }; }); }), s = e.startRun("quartier", "a"), max = Object.fromEntries(e.menuOf(s).map((r) => [r.id, e.priceBounds(r).max]));
  const r = day(e, s, { prices: max }).history[0]!;
  assert.deepEqual([r.customers, r.revenue, r.satisfaction_percent], [0, 0, 0]);
});

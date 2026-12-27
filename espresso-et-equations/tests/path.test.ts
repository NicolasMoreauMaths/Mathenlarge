// Le kiosque du début, et le chemin qui ouvre les cafés petit à petit.
import assert from "node:assert/strict";
import { test } from "node:test";
import { autoOrders } from "../src/engine/automation.ts";
import { pantry } from "../src/engine/dashboard.ts";
import { freshOf, goalDuring, guideFor } from "../src/engine/path.ts";
import { campaignOf, campaigns, kioskFor, openCafe, openGame, playDay, startGame, takeKeys } from "../src/engine/session.ts";
import { SAVE_KEY, loadGame, newSave } from "../src/engine/storage.ts";
import { COINS, checkCoins, coinsFor, coinsValue } from "../src/engine/till.ts";
import type { Save } from "../src/schemas/index.ts";
import { CAFES, engine, freeze } from "./helpers.ts";

const kiosk = kioskFor(engine, "quartier")!;
const turn = (save: Save) => { const s = save.run!, d = engine.defaultDecisions(s); return playDay(engine, freeze(save), { ...d, orders: engine.opened(s).features.includes("pantry") ? autoOrders(engine, s, d, 110) : {} }).save; };
/** L'histoire d'un café, jouée jusqu'au dernier soir de son kiosque */
const finished = (seed = "k", cafe = "quartier", from = newSave()) => { let s = startGame(engine, from, cafe, seed); while (s.run!.status === "running") s = turn(s); return s; };

test("une nouvelle partie commence au kiosque, avec une seule boisson et deux ingrédients", () => {
  const { run } = startGame(engine, newSave(), "quartier", "a"); assert.equal(run!.scenario_id, kiosk.id); assert.equal(campaignOf(engine, { ...newSave(), run }, "quartier")!.stage, "kiosk");
  const q = engine.quote(run!, engine.defaultDecisions(run!));
  assert.deepEqual(q.items.map((i) => i.recipe.id), ["espresso"]); assert.equal(engine.usedIngredients(run!).length, 2); assert.equal(q.fixedCosts, 0); assert.deepEqual(engine.opened(run!).features, []);
});
test("au kiosque, chaque matin apporte une nouveauté et une seule, même sans atteindre l'objectif", () => {
  let s = startGame(engine, newSave(), "quartier", "b"); const fresh: (string | undefined)[] = [];
  while (s.run!.status === "running") { if (s.run!.day > 1) fresh.push(freshOf(kiosk, s.run!)?.id); s = playDay(engine, s, { ...engine.defaultDecisions(s.run!), off_menu: ["espresso"] }).save; }
  assert.deepEqual(fresh, kiosk.path!.steps.slice(0, fresh.length).map((x) => x.id)); assert.equal(s.run!.path!.gift, true);
});
test("le kiosque fini donne les clés de son café : ce qu'il a rapporté va dans la caisse, et il ne donne ni succès ni rang", () => {
  const s = finished(); assert.equal(s.profile.prologue_done, true); assert.deepEqual(s.profile.achievements, []); assert.equal(s.profile.customers_served, 0); assert.equal(s.profile.nest_egg, 0);
  const now = campaignOf(engine, s, "quartier")!; assert.equal(now.stage, "keys"); assert.ok(now.run.cash > 100);
  assert.throws(() => takeKeys(engine, s, "rush", "c"), /pas fini/); // les clés d'un autre café ne se prennent pas avec ce kiosque
  const next = takeKeys(engine, s, "quartier", "c"); assert.equal(next.run!.scenario_id, "quartier"); assert.equal(next.run!.cash, engine.content.scenarios.find((x) => x.id === "quartier")!.starting_cash + now.run.cash); assert.equal(next.run!.nest_egg, now.run.cash);
  assert.deepEqual(next.aside, []); assert.equal(campaignOf(engine, next, "quartier")!.stage, "cafe");
});
test("chaque café a son kiosque, qui ne se saute pas : aucune histoire ne commence au café", () => {
  for (const sc of CAFES) {
    const k = kioskFor(engine, sc.id)!; assert.ok(k, `${sc.id} n'a pas de kiosque`); assert.equal(k.prologue!.leads_to, sc.id); assert.equal(k.duration_days, 5);
    const s = startGame(engine, newSave(), sc.id, "x"); assert.equal(s.run!.scenario_id, k.id); assert.throws(() => takeKeys(engine, s, sc.id, "y"), /pas fini/);
    const done = finished("x", sc.id); assert.equal(done.run!.status, "finished", `${k.id} : le kiosque se finit`); assert.ok(done.run!.cash > 60, `${k.id} rapporte ${done.run!.cash}`);
  }
  assert.throws(() => startGame(engine, newSave(), kiosk.id, "z"), /commence par son café/);
});
test("les kiosques des grandes classes ont leur leçon : hausse du café, clients qui suivent le prix, emplacement à payer", () => {
  const at = (cafe: string, day: number) => { let s = startGame(engine, newSave(), cafe, "l"); while (s.run!.day < day) s = turn(s); return s.run!; };
  const rise = at("inflation", 5), before = at("inflation", 4); assert.ok(engine.packCost(rise, "cafe_grains") > engine.packCost(before, "cafe_grains")); assert.ok(engine.opened(rise).features.includes("rates"));
  const rush = at("rush", 3), d = engine.defaultDecisions(rush), n = (price: number) => engine.demand(rush, { ...d, prices: { ...d.prices, espresso: price } }).customers;
  const steps = [1.5, 1.55, 1.6, 1.65].map(n).map((v, i, all) => (i ? all[i - 1]! - v : 0)).slice(1); for (const lost of steps) assert.ok(Math.abs(lost - 1) < 0.35, `5 centimes de plus font partir ${lost} client`);
  const own = at("grand_cafe", 1); assert.equal(engine.quote(own, engine.defaultDecisions(own)).fixedCosts, 6); assert.ok(engine.opened(at("grand_cafe", 5)).features.includes("break_even"));
});
test("les conseils d'un kiosque : ceux du premier kiosque, sauf ceux qu'il remplace", () => {
  const { steps } = engine.content.guide, base = guideFor(steps, kiosk).filter((x) => x.scenario_id).map((x) => x.id);
  for (const sc of CAFES.filter((c) => c.id !== "quartier")) {
    const k = kioskFor(engine, sc.id)!, mine = guideFor(steps, k).filter((x) => x.scenario_id), own = mine.filter((x) => x.scenario_id === k.id); assert.ok(own.length >= 1, `${k.id} n'a pas de conseil à lui`);
    for (const x of own) { assert.ok(x.replaces && base.includes(x.replaces)); assert.ok(!mine.some((y) => y.id === x.replaces)); }
    assert.equal(mine.length, base.length);
  }
});
test("un joueur d'avant le kiosque garde ses cafés ouverts, et sa partie en cours garde toute sa carte et ses règles", () => {
  const old = structuredClone(openCafe(engine, newSave(), "quartier", "d")) as unknown as { profile: Record<string, unknown>; run: Record<string, unknown> };
  delete old.profile.prologue_done; delete old.profile.nest_egg; delete old.run.path; delete old.run.nest_egg;
  const s = loadGame({ getItem: (k) => (k === SAVE_KEY ? JSON.stringify(old) : null), setItem() {}, removeItem() {} }, engine); assert.equal(campaignOf(engine, s, "quartier")!.stage, "cafe"); assert.equal(s.run!.path, null);
  const sc = engine.scenarioOf(s.run!); assert.equal(sc.duration_days, 10); assert.deepEqual(engine.quote(s.run!, engine.defaultDecisions(s.run!)).items.map((i) => i.recipe.id).sort(), [...sc.recipes].sort()); assert.ok(engine.opened(s.run!).features.includes("team"));
});
for (const sc of CAFES) test(`${sc.title} : le chemin ouvre toute la carte et tous les outils, bien avant la fin`, () => {
  const { path } = sc; assert.ok(path); const all = [path!.recipes, ...path!.steps.map((x) => x.reward.recipes)].flat(); assert.deepEqual([...all].sort(), [...sc.recipes].sort()); assert.ok(all.length > path!.recipes.length);
  assert.ok(path!.steps.at(-1)!.latest_day <= sc.duration_days - 2, "la dernière nouveauté arrive trop tard");
});
test("le chemin est plus rapide en 3e qu'en 6e", () => {
  const pace = (id: string) => { const p = CAFES.find((x) => x.id === id)!.path!; return p.recipes.length; };
  assert.ok(pace("quartier") < pace("inflation") && pace("inflation") < pace("rush"));
});
test("un travail, une remise ou une embauche pas encore ouverts sont refusés", () => {
  const s = engine.startRun("quartier", "e"), d = engine.defaultDecisions(s);
  for (const x of [{ buy_upgrades: ["terrasse"] }, { hire: ["bruno"] }, { discounts: [{ recipe_id: "espresso", percent: 15 }] }]) assert.ok(engine.checkDecisions(s, { ...d, ...x }).length > 0);
});
test("pendant la journée, l'objectif suit les ventes ; un objectif d'argent attend le soir", () => {
  const s = engine.startRun(kiosk.id, "f"), goal = engine.goalOf(s)!; assert.deepEqual(goalDuring(goal, goal.value, { espresso: goal.value }), { now: goal.value, percent: 100, reached: true }); assert.equal(goalDuring(goal, 1, {})!.reached, false);
  const step = kiosk.path!.steps.find((x) => x.goal.metric === "day_profit")!; assert.equal(goalDuring({ ...goal, step }, 5, {}), null);
});
test("avec les pièces du client, on peut toujours payer exactement les ingrédients, et ce qui reste est la marge", () => {
  for (const sc of [kiosk]) for (const id of sc.recipes) { const s = engine.startRun(sc.id, "g"), r = engine.content.recipes.find((x) => x.id === id)!, parts = engine.partsOf(s, r), cost = engine.itemCost(s, r); assert.ok(Math.abs(parts.reduce((t, p) => t + p.cost, 0) - cost) < 0.001);
    for (let price = r.suggested_price; price < 4; price += 0.05) { const coins = coinsFor(price, cost), aside: typeof coins = []; for (const c of [...coins]) if (checkCoins([...aside, c], cost) !== "more") { aside.push(c); coins.splice(coins.indexOf(c), 1); } assert.equal(checkCoins(aside, cost), "exact"); assert.ok(Math.abs(coinsValue(coins) - (price - cost)) < 0.006); assert.ok(coins.length + aside.length <= 9); } }
  assert.equal(checkCoins([COINS[0]], 0.25), "more"); assert.equal(checkCoins([], 0.25), "less");
});
test("la réserve dit s'il y a de quoi servir tous les clients attendus", () => {
  let s = startGame(engine, newSave(), "quartier", "h"); s = turn(s); const run = s.run!, d = engine.defaultDecisions(run), beans = (orders: Record<string, number>) => pantry(engine, run, { ...d, orders }).find((r) => r.ingredient.id === "cafe_grains")!.enough;
  assert.equal(beans({}), false); assert.equal(beans({ cafe_grains: 1 }), true);
});
test("les conseils : une étape montrée une seule fois, et au kiosque on avance en faisant le geste", () => {
  const { steps } = engine.content.guide, mine = steps.filter((s) => s.scenario_id === kiosk.id && s.moment === "morning"); assert.ok(mine.filter((s) => s.until.type === "next").length <= 2); assert.ok(mine.filter((s) => s.lock).length >= 8);
});
test("plusieurs histoires à la fois : chacune garde sa caisse et son jour, au kiosque comme au café, et on passe de l'une à l'autre sans rien perdre", () => {
  let s = turn(takeKeys(engine, finished("e"), "quartier", "e2")); const cafe = s.run!;                       // le café du quartier, jour 2
  s = turn(turn(startGame(engine, s, "rush", "g"))); const stand = s.run!;                                     // le kiosque de la gare, jour 3
  assert.deepEqual(campaigns(engine, s).map((c) => [engine.scenarioOf(c.run).id, c.stage, c.run.day]), [["quartier", "cafe", 2], ["kiosque_rush", "kiosk", 3]]);
  s = openGame(engine, s, "quartier", "campaign"); assert.deepEqual(s.run, cafe); assert.deepEqual(campaignOf(engine, s, "rush")!.run, stand);
  s = turn(s); const later = s.run!; s = openGame(engine, s, "rush", "campaign"); assert.deepEqual(s.run, stand); assert.deepEqual(campaignOf(engine, s, "quartier")!.run, later);
  s = startGame(engine, s, "inflation", "i"); assert.equal(campaigns(engine, s).length, 3); assert.equal(s.aside.length, 2);
  // Recommencer une histoire ne touche que la sienne
  s = startGame(engine, s, "quartier", "r"); assert.equal(campaignOf(engine, s, "quartier")!.stage, "kiosk"); assert.equal(campaignOf(engine, s, "quartier")!.run.day, 1); assert.deepEqual(campaignOf(engine, s, "rush")!.run, stand); assert.equal(campaigns(engine, s).length, 3);
  // Le kiosque fini attend qu'on prenne les clés, même si on part jouer ailleurs entre-temps
  s = openGame(engine, s, "rush", "campaign"); while (s.run!.status === "running") s = turn(s); const egg = s.run!.cash;
  s = openGame(engine, s, "quartier", "campaign"); assert.equal(campaignOf(engine, s, "rush")!.stage, "keys");
  s = takeKeys(engine, s, "rush", "k"); assert.equal(s.run!.scenario_id, "rush"); assert.equal(s.run!.nest_egg, egg); assert.equal(campaigns(engine, s).length, 3); assert.equal(s.aside.filter((r) => engine.scenarioOf(r).prologue?.leads_to === "rush").length, 0);
  // Tout cela survit à l'enregistrement
  const back = loadGame({ getItem: () => JSON.stringify(s), setItem() {}, removeItem() {} }, engine); assert.deepEqual(back, s);
});


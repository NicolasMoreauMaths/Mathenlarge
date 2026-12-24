// Le kiosque du début, et le chemin qui ouvre les cafés petit à petit.
import assert from "node:assert/strict";
import { test } from "node:test";
import { autoOrders } from "../src/engine/automation.ts";
import { pantry } from "../src/engine/dashboard.ts";
import { freshOf, goalDuring } from "../src/engine/path.ts";
import { campaignOf, kioskOf, mustStartSmall, openGame, playDay, startGame } from "../src/engine/session.ts";
import { SAVE_KEY, loadGame, newSave } from "../src/engine/storage.ts";
import { COINS, checkCoins, coinsFor, coinsValue } from "../src/engine/till.ts";
import type { Save } from "../src/schemas/index.ts";
import { CAFES, engine, freeze } from "./helpers.ts";

const kiosk = engine.content.scenarios.find((s) => s.prologue)!;
const turn = (save: Save) => { const s = save.run!, d = engine.defaultDecisions(s); return playDay(engine, freeze(save), { ...d, orders: engine.opened(s).features.includes("pantry") ? autoOrders(engine, s, d, 110) : {} }).save; };
const finished = (seed = "k") => { let s = startGame(engine, newSave(), kiosk.id, seed); while (s.run!.status === "running") s = turn(s); return s; };

test("une nouvelle partie commence au kiosque, avec une seule boisson et deux ingrédients", () => {
  assert.equal(mustStartSmall(engine, newSave()), true);
  const { run } = startGame(engine, newSave(), kiosk.id, "a"), q = engine.quote(run!, engine.defaultDecisions(run!));
  assert.deepEqual(q.items.map((i) => i.recipe.id), ["espresso"]); assert.equal(engine.usedIngredients(run!).length, 2); assert.equal(q.fixedCosts, 0); assert.deepEqual(engine.opened(run!).features, []);
});
test("au kiosque, chaque matin apporte une nouveauté et une seule, même sans atteindre l'objectif", () => {
  let s = startGame(engine, newSave(), kiosk.id, "b"); const fresh: (string | undefined)[] = [];
  while (s.run!.status === "running") { if (s.run!.day > 1) fresh.push(freshOf(kiosk, s.run!)?.id); s = playDay(engine, s, { ...engine.defaultDecisions(s.run!), off_menu: ["espresso"] }).save; }
  assert.deepEqual(fresh, kiosk.path!.steps.slice(0, fresh.length).map((x) => x.id)); assert.equal(s.run!.path!.gift, true);
});
test("le kiosque fini ouvre les cafés ; ce qu'il a rapporté attend dans la caisse du suivant, et il ne donne ni succès ni rang", () => {
  const s = finished(); assert.equal(s.profile.prologue_done, true); assert.equal(mustStartSmall(engine, s), false); assert.ok(s.profile.nest_egg > 100); assert.deepEqual(s.profile.achievements, []); assert.equal(s.profile.customers_served, 0); assert.equal(campaignOf(engine, s), null);
  const next = openGame(engine, startGame(engine, s, "quartier", "c"), "quartier", "campaign").run!; assert.equal(next.cash, engine.content.scenarios.find((x) => x.id === "quartier")!.starting_cash + s.profile.nest_egg);
});
test("un joueur d'avant le kiosque garde ses cafés ouverts, et sa partie en cours garde toute sa carte et ses règles", () => {
  const old = structuredClone(startGame(engine, newSave(), "quartier", "d")) as unknown as { profile: Record<string, unknown>; run: Record<string, unknown> };
  delete old.profile.prologue_done; delete old.profile.nest_egg; delete old.run.path; delete old.run.nest_egg;
  const s = loadGame({ getItem: (k) => (k === SAVE_KEY ? JSON.stringify(old) : null), setItem() {}, removeItem() {} }, engine); assert.equal(mustStartSmall(engine, s), false); assert.equal(s.run!.path, null);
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
  let s = startGame(engine, newSave(), kiosk.id, "h"); s = turn(s); const run = s.run!, d = engine.defaultDecisions(run), beans = (orders: Record<string, number>) => pantry(engine, run, { ...d, orders }).find((r) => r.ingredient.id === "cafe_grains")!.enough;
  assert.equal(beans({}), false); assert.equal(beans({ cafe_grains: 1 }), true);
});
test("les conseils : une étape montrée une seule fois, et au kiosque on avance en faisant le geste", () => {
  const { steps } = engine.content.guide, mine = steps.filter((s) => s.scenario_id === kiosk.id && s.moment === "morning"); assert.ok(mine.filter((s) => s.until.type === "next").length <= 2); assert.ok(mine.filter((s) => s.lock).length >= 8);
});
test("on peut revenir au kiosque en pleine partie : le café attend à côté, on passe de l'un à l'autre, et le tuto recommence", () => {
  const tip = engine.content.guide.steps.find((x) => x.scenario_id === kiosk.id)!.id, base = finished();
  let s = turn(startGame(engine, { ...base, profile: { ...base.profile, seen: [tip, "autre"] } }, "quartier", "e")); const cafe = s.run!;
  s = startGame(engine, s, kiosk.id, "f"); assert.equal(s.run!.scenario_id, kiosk.id); assert.deepEqual(campaignOf(engine, s), cafe); assert.deepEqual(s.profile.seen, ["autre"]);
  s = turn(s); const stand = s.run!;
  s = openGame(engine, s, "quartier", "campaign"); assert.deepEqual(s.run, cafe); assert.deepEqual(kioskOf(engine, s), stand);
  s = startGame(engine, s, "rush", "g"); assert.equal(campaignOf(engine, s)!.scenario_id, "rush"); assert.deepEqual(kioskOf(engine, s), stand); assert.equal(s.aside.length, 1);
  s = openGame(engine, s, kiosk.id, "campaign"); while (s.run!.status === "running") s = turn(s);
  assert.equal(kioskOf(engine, s), null); s = openGame(engine, s, "rush", "campaign"); assert.equal(s.run!.scenario_id, "rush"); assert.deepEqual(s.aside, []);
});

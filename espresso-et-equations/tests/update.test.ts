// Une mise à jour du jeu ne fait pas perdre les parties déjà commencées.
import assert from "node:assert/strict";
import { test } from "node:test";
import { autoOrders } from "../src/engine/automation.ts";
import { ledger, pantry } from "../src/engine/dashboard.ts";
import type { Engine } from "../src/engine/engine.ts";
import { openGame, playDay, startGame, submitAudit } from "../src/engine/session.ts";
import { loadGame, newSave } from "../src/engine/storage.ts";
import type { Save } from "../src/schemas/index.ts";
import { CAFES, engine, engineWith } from "./helpers.ts";

const play = (e: Engine, s: Save): Save => { if (s.run!.pending_audit) s = submitAudit(e, s, -1).save; if (s.run!.status !== "running") return s; const d = e.defaultDecisions(s.run!); return playDay(e, s, { ...d, orders: autoOrders(e, s.run!, d) }).save; };
const reopen = (e: Engine, s: Save) => loadGame({ getItem: () => JSON.stringify(s), setItem() {}, removeItem() {} }, e);
const go = (id: string, days: number, zen = true) => { let s = startGame(engine, { ...newSave(), settings: { ...newSave().settings, zen } }, id, "maj"); for (let i = 0; i < days; i++) s = play(engine, s); return s; };

for (const { id, title } of CAFES) {
  const before = go(id, 6), at = before.run!, spare = engine.content.recipes.find((r) => !engine.scenarioOf(at).recipes.includes(r.id)), gone = engine.scenarioOf(at).recipes.at(-1)!;
  test(`${title} : sans changement, la partie se rouvre telle quelle`, () => assert.deepEqual(reopen(engine, before), before));
  if (spare) test(`${title} : un nouvel article s'ajoute à la carte des parties commencées`, () => {
    const e = engineWith((c) => { const sc = c.scenarios.find((x) => x.id === id)!; sc.recipes.push(spare.id); sc.path?.recipes.push(spare.id); }), s = reopen(e, before);
    assert.equal(s.run!.day, at.day); assert.equal(s.run!.cash, at.cash); assert.equal(s.run!.prices[spare.id], spare.suggested_price); assert.ok(e.quote(s.run!, e.defaultDecisions(s.run!)).items.some((i) => i.recipe.id === spare.id));
    assert.equal(play(e, s).run!.history.length, at.history.length + 1);
  });
  test(`${title} : un article retiré disparaît de la carte, et on peut jouer jusqu'au bout`, () => {
    const e = engineWith((c) => { const sc = c.scenarios.find((x) => x.id === id)!, drop = (l: string[]) => l.filter((x) => x !== gone); sc.recipes = drop(sc.recipes); if (sc.path) { sc.path.recipes = drop(sc.path.recipes); for (const x of sc.path.steps) x.reward.recipes = drop(x.reward.recipes); } });
    let s = reopen(e, before); assert.equal(s.run!.day, at.day); assert.equal(s.run!.prices[gone], undefined); while (!s.run!.closed) s = play(e, s); assert.equal(s.run!.status, "finished");
    s = openGame(e, s, id, "free"); assert.ok(play(e, s).run!.free);
  });
}
test("un article, un évènement, une amélioration et un audit supprimés du jeu : la partie continue, avec ses courbes", () => {
  const before = go("quartier", 7), run = { ...before.run!, upgrades: ["machine_rapide", "disparue"], events: [...before.run!.events, { event_id: "disparu", start: 1, end: 2 }], stock: [...before.run!.stock, { ingredient_id: "disparu", quantity: 5, delivered_on: 1, unit_cost: 1 }] };
  run.history = run.history.map((d) => ({ ...d, items: { ...d.items, disparu: Object.values(d.items)[0]! }, missing: { ...d.missing, disparu: 2 } }));
  const s = reopen(engine, { ...before, run }), r = s.run!; assert.deepEqual(r.upgrades, ["machine_rapide"]); assert.ok(!r.events.some((x) => x.event_id === "disparu")); assert.ok(!r.stock.some((x) => x.ingredient_id === "disparu")); assert.equal(r.history[0]!.items.disparu, undefined);
  assert.equal(ledger(engine, r).length, 7); assert.ok(pantry(engine, r, engine.defaultDecisions(r)).length); play(engine, s);
});

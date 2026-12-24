import assert from "node:assert/strict";
import { test } from "node:test";
import { forecast, ledger, nextDelivery, pantry, priceNews, rankGoals, salesByItem } from "../src/engine/dashboard.ts";
import { changeSettings } from "../src/engine/session.ts";
import { newSave } from "../src/engine/storage.ts";
import { calm, day, wide as engine, near } from "./helpers.ts";

test("la réserve : quantités, lots commandés et jours restants", () => {
  const e = calm(), s0 = e.startRun("quartier", "a"), d0 = { ...e.defaultDecisions(s0), orders: { lait: 2 } }, milk = pantry(e, s0, d0).find((r) => r.ingredient.id === "lait")!;
  assert.equal(milk.stock, 0); assert.equal(milk.packs, 2); assert.equal(milk.usedYesterday, null); assert.equal(milk.keeps, milk.ingredient.shelf_life_days);
  const s1 = day(e, s0, { orders: { lait: 1, croissants: 2, cookies: 2, chocolat_poudre: 1 } }), rows = pantry(e, s1, e.defaultDecisions(s1));
  for (const r of rows) { near(r.lots.reduce((t, l) => t + l.quantity, 0), r.stock); assert.ok(r.lots.every((l) => l.daysLeft >= 1), "rien de périmé en réserve"); near(r.lastChance, r.lots.filter((l) => l.daysLeft === 1).reduce((t, l) => t + l.quantity, 0)); }
  const cups = rows.find((r) => r.ingredient.id === "gobelets")!;
  assert.equal(cups.usedYesterday, cups.uses.reduce((t, u) => t + s1.history[0]!.items[u.recipe.id]!.sold * u.quantity, 0));
  assert.deepEqual(rows.map((r) => r.ingredient.id), e.usedIngredients(s1));
});
test("ce qui se périme ce soir annonce la vraie perte", () => {
  const e = calm((c) => { c.scenarios[1]!.base_customers = 1; }), s0 = e.startRun("quartier", "b"), s1 = day(e, s0, { orders: { cookies: 1 } });
  let s = s1;
  for (let k = 0; k < 6 && s.stock.some((b) => b.ingredient_id === "cookies"); k++) {
    const row = pantry(e, s, e.defaultDecisions(s)).find((r) => r.ingredient.id === "cookies")!, next = day(e, s), sold = next.history.at(-1)!.items.cookie!.sold;
    near(next.history.at(-1)!.wasted.cookies?.quantity ?? 0, Math.max(0, row.lastChance - sold)); s = next;
  }
});
test("les hausses de prix se lisent dans la réserve et le journal", () => {
  const e = calm(); let s = e.startRun("inflation", "c");
  while (s.day < 3) s = day(e, s);
  if (s.pending_audit) s = e.answerAudit(s, 0).state;
  assert.equal(priceNews(e, s).length, 1);
  assert.equal(pantry(e, s, e.defaultDecisions(s)).find((r) => r.ingredient.id === "cafe_grains")!.change, 20);
});
test("la prochaine livraison", () => {
  const e = calm(), s = e.startRun("rush", "d");
  assert.deepEqual([1, 2, 3, 4].map((d) => nextDelivery(e, { ...s, day: d })), [0, 2, 1, 0]);
  assert.equal(nextDelivery(e, { ...e.startRun("quartier", "d"), day: 5 }), 0);
});
test("les comptes jour par jour : CA − coûts = bénéfice, et les parts de vente font 100 %", () => {
  let s = engine.startRun("quartier", "e", true);
  for (let k = 0; k < 4; k++) { s = day(engine, s, { orders: { lait: 1, croissants: 3, cookies: 1, chocolat_poudre: k ? 0 : 1 } }); if (s.pending_audit) s = engine.answerAudit(s, 0).state; }
  for (const d of ledger(engine, s)) near(d.revenue - d.costs, d.profit);
  const sales = salesByItem(engine, s);
  near(sales.reduce((t, x) => t + x.share, 0), 100, 0.1); assert.ok(sales.every((x, i) => !i || sales[i - 1]!.sold >= x.sold));
  assert.equal(rankGoals(engine, s).length, 3);
});
test("la prévision suit les prix", () => {
  const s = engine.startRun("quartier", "f"), d = engine.defaultDecisions(s), dear = { ...d, prices: Object.fromEntries(engine.menuOf(s).map((r) => [r.id, engine.priceBounds(r).max])) };
  assert.ok(Number.isInteger(forecast(engine, s, d))); assert.ok(forecast(engine, s, dear) < forecast(engine, s, d));
});
test("le mode zen changé en cours de partie s'applique tout de suite", () => {
  const save = { ...newSave(), run: engine.startRun("quartier", "g") }, zen = changeSettings(save, { zen: true });
  assert.equal(zen.run!.zen, true); assert.equal(save.run.zen, false); assert.equal(changeSettings(zen, { volume: 10 }).run!.zen, true);
});

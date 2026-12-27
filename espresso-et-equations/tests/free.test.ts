import assert from "node:assert/strict";
import { test } from "node:test";
import { weekOf } from "../src/engine/dashboard.ts";
import { managerDraft } from "../src/engine/automation.ts";
import { cafeToKeep, campaignOf, delegate, openGame, playDay, openCafe, submitAudit } from "../src/engine/session.ts";
import { SAVE_KEY, loadGame, newSave } from "../src/engine/storage.ts";
import type { Engine } from "../src/engine/engine.ts";
import { Save } from "../src/schemas/index.ts";
import type { RunState } from "../src/schemas/index.ts";
import { CAFES, calm, day, engine, near } from "./helpers.ts";

const answer = (e: Engine, save: Save): Save => (save.run!.pending_audit ? submitAudit(e, save, save.run!.pending_audit.answer.value).save : save);
/** Une journée jouée avec soin : mêmes prix, commande juste, audit rempli */
const live = (e: Engine, save: Save): Save => answer(e, playDay(e, save, { ...managerDraft(e, save.run!), away: false }).save);
function finish(e: Engine, id: string, save = newSave()): Save { save = openCafe(e, save, id, "libre"); while (save.run!.status === "running") save = live(e, save); return save; }

for (const sc of CAFES) test(`${sc.title} : en mode libre, le café tient 60 jours de plus, avec des surprises et des audits`, () => {
  let save = finish(engine, sc.id); const end = save.run!, rank = save.profile.best[sc.id]; assert.equal(end.status, "finished");
  save = openGame(engine, save, sc.id, "free"); const start = save.run!;
  assert.deepEqual([start.day, start.cash, start.upgrades, start.staff, start.prices], [sc.duration_days + 1, end.cash, end.upgrades, end.staff, end.prices]);
  let audits = 0; const met = new Set<string>(), news = new Set<number>();
  for (let i = 0; i < 60; i++) {
    const before = save.run!; for (const c of engine.scenarioOf(before).cost_changes) if (c.day === before.day) news.add(c.day);
    const played = playDay(engine, save, { ...managerDraft(engine, before), away: false }); if (played.save.run!.pending_audit) audits++; save = answer(engine, played.save);
    const run = save.run!, d = run.history.at(-1)!; d.events.forEach((id) => met.add(id));
    assert.equal(run.status, "running"); assert.equal(run.day, before.day + 1); assert.ok(run.free!.planned_until > run.day);
    assert.ok(run.history.length <= engine.content.rules.free_mode.history_days);
    near(d.cash, before.cash - d.orders_cost - d.upgrades_cost + d.revenue - d.fixed_costs - d.fine + d.rescue);
    for (const id of engine.usedIngredients(run)) { const share = (engine.packCost({ ...run, events: [] , staff: [], upgrades: [] }, id) / engine.shelf.ingredients.get(id)!.pack_cost) * 100; assert.ok(share > 55 && share < 170, `${id} : ${share} %`); }
  }
  assert.ok(audits >= 11, `${audits} audits`); assert.ok(met.size >= 3); assert.ok(news.size >= 6, `${news.size} changements de prix`);
  assert.equal(save.run!.free!.weeks.length, Math.floor(60 / sc.opening_days.length));
  assert.deepEqual(save.profile.best[sc.id], rank, "le rang du scénario ne bouge plus");
  assert.ok(Save.safeParse(JSON.parse(JSON.stringify(save))).success); assert.ok(JSON.stringify(save).length < 150_000);
  assert.deepEqual(loadGame({ getItem: (k) => (k === SAVE_KEY ? JSON.stringify(save) : null), setItem() {}, removeItem() {} }, engine).run, save.run);
});

test("mode libre : la semaine et son record", () => {
  const e = calm((c) => { for (const s of c.scenarios) s.threads = []; }), sc = e.content.scenarios.find((s) => !s.prologue)!, n = sc.opening_days.length; let save = openGame(e, finish(e, sc.id), sc.id, "free");
  const first = weekOf(e, save.run!)!; assert.deepEqual([first.number, first.played, first.profit, first.best], [1, 0, 0, null]);
  let total = 0; for (let i = 0; i < n; i++) { save = live(e, save); total += save.run!.history.at(-1)!.profit; }
  const evening = weekOf(e, save.run!, save.run!.day - 1)!; assert.ok(evening.done); near(evening.profit, total); assert.equal(evening.best, null);
  const morning = weekOf(e, save.run!)!; assert.deepEqual([morning.number, morning.played, morning.done], [2, 0, false]); near(morning.best!, total); near(morning.previous!, total);
  assert.equal(weekOf(e, e.startRun(sc.id, "x")), null);
});

test("mode libre : la caisse vide est renflouée, et cela se sait dans le quartier", () => {
  const { rescue } = engine.content.rules.free_mode, e = calm(), run: RunState = { ...openGame(e, finish(e, "quartier"), "quartier", "free").run!, cash: -40, reputation: 60 };
  const after = day(e, run, { off_menu: [...e.scenarioOf(run).recipes] }), d = after.history.at(-1)!;
  assert.equal(after.status, "running"); assert.equal(after.cash, rescue.cash); assert.ok(d.rescue > rescue.cash); assert.ok(after.reputation <= 60 + rescue.reputation);
  assert.equal(day(e, { ...run, zen: true }, { off_menu: [...e.scenarioOf(run).recipes] }).history.at(-1)!.rescue, 0);
  assert.equal(day(e, { ...e.startRun("quartier", "x"), cash: -40 }, { off_menu: [...e.scenarioOf(run).recipes] }).status, "bankrupt");
});

test("plusieurs cafés : on ne perd ni celui du mode libre, ni le scénario en cours", () => {
  let save = finish(engine, "quartier"); const mine = save.run!;
  save = openCafe(engine, save, "inflation", "b"); assert.equal(save.aside.length, 1); assert.ok(save.aside[0]!.free, "le café fini est gardé tout seul");
  save = live(engine, save); const going = save.run!;
  save = openGame(engine, save, "quartier", "free"); assert.equal(save.run!.day, mine.day + 1); assert.equal(campaignOf(engine, save, "inflation")!.run, going);
  save = live(engine, save); save = openGame(engine, save, "inflation", "campaign"); assert.deepEqual(save.run, going); assert.equal(cafeToKeep(save, "quartier")!.day, mine.day + 2);
  // Rejouer le même scénario garde l'ancien café tant qu'on ne choisit pas de le remplacer
  save = finish(engine, "quartier", save); assert.equal(campaignOf(engine, save, "quartier"), null); assert.equal(cafeToKeep(save, "quartier")!.day, mine.day + 2);
  save = openGame(engine, save, "quartier", "free"); assert.equal(save.run!.day, mine.day + 1); assert.equal(save.aside.filter((r) => r.scenario_id === "quartier").length, 0);
  // Une faillite ne se garde pas
  let bad = openCafe(engine, newSave(), "quartier", "z"); while (bad.run!.status === "running") bad = answer(engine, playDay(engine, bad, { ...engine.defaultDecisions(bad.run!), off_menu: [...engine.scenarioOf(bad.run!).recipes] }).save);
  assert.equal(bad.run!.status, "bankrupt"); assert.equal(cafeToKeep(bad, "quartier"), null); assert.equal(openCafe(engine, bad, "rush", "y").aside.length, 0); assert.throws(() => openGame(engine, bad, "quartier", "free"));
});

test("mode libre : la gérante sait toujours tenir le café, et une vieille sauvegarde reste lisible", () => {
  const e = calm((c) => { for (const s of c.scenarios) { s.threads = []; s.audits = s.audits.slice(0, 1); } c.rules.free_mode.audit_every_days = 1000; c.rules.audits.min_days_between_alerts = 1000; });
  let save = openGame(e, finish(e, "grand_cafe"), "grand_cafe", "free"); save = { ...save, run: { ...save.run!, cash: 5000, staff: [{ id: "elise", level: 1 }] } };
  const r = delegate(e, save, 5); assert.ok(r.to >= r.from); assert.equal(r.save.run!.status, "running"); assert.ok(r.save.run!.accounts);
  const old = JSON.parse(JSON.stringify(openCafe(engine, newSave(), "quartier", "o"))); delete old.aside; delete old.run.free;
  const back = loadGame({ getItem: () => JSON.stringify(old), setItem() {}, removeItem() {} }, engine); assert.equal(back.run!.day, 1); assert.deepEqual([back.aside, back.run!.free], [[], null]);
});

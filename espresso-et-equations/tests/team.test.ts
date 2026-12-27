// L'équipe, l'automatisation, les travaux, les rencontres et la décoration.
import assert from "node:assert/strict";
import { test } from "node:test";
import { accountsOf, autoOrders, expect, morningDraft } from "../src/engine/automation.ts";
import { team } from "../src/engine/dashboard.ts";
import { cafeOf, changeAutomation, changeCafe, chooseInScene, delegate, playDay, openCafe, submitAccounts, submitAudit } from "../src/engine/session.ts";
import { SAVE_KEY, loadGame, newSave, saveGame } from "../src/engine/storage.ts";
import { canChoose, threadsOf } from "../src/engine/story.ts";
import type { Decisions, RunState, Save } from "../src/schemas/index.ts";
import { CAFES, calm, day, wide as engine, near, plenty } from "./helpers.ts";

const rich = (c: { scenarios: { starting_cash: number }[] }) => { for (const s of c.scenarios) s.starting_cash = 100000; };
/** Un jour, audit rempli */
const go = (e: typeof engine, s: RunState, d: Partial<Decisions> = {}) => { const n = day(e, s, d); return n.pending_audit ? e.answerAudit(n, 0).state : n; };
const level = (s: RunState, id: string) => s.staff.find((x) => x.id === id)?.level;

test("salaires : payés chaque soir, comptés dans les coûts fixes, et le seuil de rentabilité monte", () => {
  const e = calm(rich), s = e.startRun("grand_cafe", "a"), d = e.defaultDecisions(s), with2 = { ...d, hire: ["bruno", "samira"] }, q0 = e.quote(s, d), q = e.quote(s, with2);
  assert.equal(q.wages, 46); near(q.fixedCosts, q0.fixedCosts + 46); assert.ok(q.breakEven! > q0.breakEven!);
  const after = go(e, s, { ...with2, orders: plenty(e, s) }), r = after.history[0]!;
  assert.equal(r.wages, 46); near(r.fixed_costs, q.fixedCosts); near(r.profit, r.revenue - r.used_cost - r.wasted_cost - r.fixed_costs - r.fine);
  const quit = day(e, after, { orders: plenty(e, after), leave: ["samira"] });
  assert.equal(quit.history[1]!.wages, 26); assert.deepEqual(quit.staff.map((x) => x.id), ["bruno"]);
});
test("équipe : on n'engage pas deux fois, ni quelqu'un d'absent du scénario ; on ne forme que quelqu'un qui travaille ici", () => {
  const e = calm(rich), s = e.startRun("grand_cafe", "a"), d = e.defaultDecisions(s), bad = (run: RunState, p: Partial<Decisions>) => assert.ok(e.checkDecisions(run, { ...e.defaultDecisions(run), ...p }).length, JSON.stringify(p));
  bad(s, { hire: ["bruno", "bruno"] }); bad(s, { train: ["bruno"] }); bad(s, { leave: ["bruno"] }); bad(engine.startRun("quartier", "a"), { hire: ["elise"] });
  const s2 = day(e, s, { hire: ["bruno"] }); bad(s2, { hire: ["bruno"] }); assert.deepEqual(e.checkDecisions(s, { ...d, hire: ["bruno"] }), []);
});
test("formation : une dépense d'un jour, puis un salaire et un effet plus grands, jusqu'au dernier niveau", () => {
  const e = calm(rich); let s = go(e, e.startRun("grand_cafe", "a"), { hire: ["bruno"] }); const steps = e.content.staff.find((x) => x.id === "bruno")!.levels.length;
  for (let k = 1; k < steps; k++) {
    const row = team(e, s, e.defaultDecisions(s)).find((x) => x.member.id === "bruno")!, cost = e.trainingCost(s, { id: "bruno", level: k })!; assert.equal(row.next!.cost, cost); assert.ok(row.next!.wage > row.wage);
    s = go(e, s, { train: ["bruno"] }); assert.equal(level(s, "bruno"), k + 1); assert.equal(s.history.at(-1)!.upgrades_cost, cost);
  }
  assert.ok(e.checkDecisions(s, { ...e.defaultDecisions(s), train: ["bruno"] }).length); assert.equal(team(e, s, e.defaultDecisions(s)).find((x) => x.member.id === "bruno")!.next, null);
});
test("agrandir : plus de clients, des charges en plus, payé une seule fois", () => {
  const e = calm(rich), s = e.startRun("grand_cafe", "a"), d = e.defaultDecisions(s), big = { ...d, buy_upgrades: ["terrasse", "grande_salle"] };
  assert.ok(e.demand(s, big).customers > e.demand(s, d).customers * 1.3); assert.ok(e.quote(s, big).fixedCosts > e.quote(s, d).fixedCosts); assert.equal(e.quote(s, big).upgradesCost, 510);
});
test("commande automatique : assez pour les ventes prévues, moins la réserve, jamais plus que la caisse", () => {
  const e = calm(rich); let s = e.startRun("inflation", "a"); const d = { ...e.defaultDecisions(s), hire: ["samira"] };
  const orders = autoOrders(e, s, d, 110), lots = (o: Decisions["orders"]) => Object.values(o).reduce((a, b) => a + b, 0);
  assert.ok(lots(autoOrders(e, s, d, 150)) > lots(orders)); assert.ok(lots(autoOrders(e, s, d, 80)) < lots(orders));
  const r = day(e, s, { ...d, orders }).history[0]!; assert.ok(r.lost_stock <= 2, `${r.lost_stock}`); near(r.sold, expect(e, s, d).served, 6);
  const poor = engine.startRun("quartier", "a"), p = { ...engine.defaultDecisions(poor), buy_upgrades: [] }; assert.deepEqual(engine.checkDecisions(poor, { ...p, orders: autoOrders(engine, poor, p, 150) }), []);
  s = go(e, s, d); assert.deepEqual(morningDraft(e, s).orders, autoOrders(e, s, e.defaultDecisions(s)));
  const save = changeAutomation(e, { ...newSave(), run: s }, { safety_percent: 990 }); assert.equal(save.run!.automation.safety_percent, 150);
  assert.deepEqual(morningDraft(e, changeAutomation(e, save, { orders: false }).run!).orders, {});
});
test("déléguer : la gérante joue avec les mêmes règles, et rend les clés dès qu'une décision revient au joueur", () => {
  let save: Save = openCafe(engine, newSave(), "grand_cafe", "elise"); assert.throws(() => delegate(engine, save, 3));
  save = { ...save, run: { ...save.run!, cash: 5000 } }; const first = { ...engine.defaultDecisions(save.run!), hire: ["elise"] }; save = playDay(engine, save, { ...first, orders: autoOrders(engine, save.run!, first) }).save;
  const calls = new Set<string>(); let guard = 0;
  while (save.run!.status === "running" && guard++ < 90) {
    if (save.run!.pending_audit) { save = submitAudit(engine, save, 0).save; continue; }
    const books = accountsOf(save.run!); if (books) { assert.throws(() => delegate(engine, save, 1)); const r = submitAccounts(save, books.average); assert.ok(r.right && r.done && !r.save.run!.accounts); save = r.save; }
    const scene = engine.sceneNow(save.run!, "evening") ?? engine.sceneNow(save.run!, "morning"); if (scene) { save = chooseInScene(engine, save, scene.id, 0); continue; }
    const from = save.run!.day, r = delegate(engine, save, 5); calls.add(r.recall); assert.equal(r.from, from); assert.ok(r.to >= from && r.to < from + 5);
    if (r.recall === "done") assert.equal(r.to, from + 4); if (r.recall === "audit") assert.ok(r.save.run!.pending_audit); if (r.recall === "over") assert.equal(r.save.run!.status, "finished");
    const own = r.save.run!.history.slice(-(r.to - from + 1)); assert.ok(own.every((x) => x.sold > 0)); save = r.save;
  }
  assert.equal(save.run!.status, "finished"); assert.ok(calls.has("audit") && calls.has("scene") && calls.has("over"), [...calls].join());
});
test("rencontres : dans chaque scénario, tous les chemins mènent chaque histoire à sa fin, une scène par jour au plus", () => {
  for (const sc of CAFES) for (let k = 0; k < 12; k++) {
    let s = engine.startRun(sc.id, `h${k}`, true); const pick = (n: number, i: number) => (k < 3 ? Math.min(k, n - 1) : (k * 7 + i * 5) % n);
    const talk = (moment: "morning" | "evening") => { const x = engine.sceneNow(s, moment); if (!x) return; let c = pick(x.choices.length, s.story.length); if (!canChoose(sc, s, x.choices[c]!)) c = x.choices.findIndex((y) => canChoose(sc, s, y)); const cash = s.cash; s = engine.tellScene(s, x.id, c); near(s.cash, cash + x.choices[c]!.cash); };
    while (s.status === "running") { talk("morning"); s = day(engine, s, { orders: autoOrders(engine, s, engine.defaultDecisions(s)) }); talk("evening"); if (s.pending_audit) s = engine.answerAudit(s, 0).state; }
    assert.equal(new Set(s.story.map((x) => x.day)).size, s.story.length);
    for (const t of threadsOf(engine.content.story, sc, s)) assert.ok(t.finished, `${sc.id}, partie ${k} : « ${t.thread.title} » reste sans fin (${t.scenes.map((x) => x.scene.id).join(", ")})`);
    for (const cast of [engine.cast(s)]) { assert.equal(new Set(cast.map((p) => p.who)).size, cast.length); assert.equal(new Set(cast.map((p) => `${p.table}${p.side}`)).size, cast.length, `${sc.id} : deux personnes sur la même chaise`); }
    near(engine.summarize(s).storyCash, s.story.reduce((t, x) => t + x.cash, 0));
  }
});
test("décoration : nom raccourci, choix inconnus remplacés, et un objet ne s'installe qu'une fois acheté", () => {
  let save = newSave(); assert.equal(cafeOf(engine, save).name, "Café Odette");
  save = changeCafe(engine, save, { name: "  Le   café des nombres premiers ", walls: "nuit", floor: "lave", items: ["guirlande", "chat", "dragon"] });
  assert.deepEqual(save.cafe, { name: "Le café des nombre", floor: "parquet", walls: "nuit", counter: "bois", furniture: "bistrot", items: [], owned: [] });
  save = { ...save, cafe: { ...save.cafe!, owned: ["chat"] } }; assert.deepEqual(changeCafe(engine, save, { items: ["chat", "neon"] }).cafe!.items, ["chat"]); assert.equal(changeCafe(engine, save, { name: "   " }).cafe!.name, "Café Odette");
});
test("les sauvegardes de la première version s'ouvrent encore, avec la partie en cours", () => {
  const box = new Map<string, string>(), store = { getItem: (k: string) => box.get(k) ?? null, setItem: (k: string, v: string) => void box.set(k, v), removeItem: (k: string) => void box.delete(k) };
  const save = playDay(engine, openCafe(engine, newSave(), "quartier", "vieux"), engine.defaultDecisions(engine.startRun("quartier", "vieux"))).save, old = JSON.parse(JSON.stringify(save));
  delete old.cafe; delete old.run.staff; delete old.run.accounts; delete old.run.automation; delete old.run.story; for (const d of old.run.history) delete d.wages; for (const k of ["music", "music_volume", "station"]) delete old.settings[k];
  store.setItem(SAVE_KEY, JSON.stringify(old)); assert.deepEqual(loadGame(store, engine), save);
  saveGame(store, { ...save, run: { ...save.run!, staff: [{ id: "elise", level: 1 }] } }); assert.deepEqual(loadGame(store, engine).run!.staff, [], "une employée absente de ce scénario s'en va, et la partie continue");
});
test("sans le patron, moins de clients ; et la gérante attend qu'on vérifie ses comptes", () => {
  const e = calm((c) => { rich(c); for (const s of c.scenarios) Object.assign(s, { threads: [], audits: [], audit_days: [] }); }), away = e.content.rules.automation.away_customers_percent, s0 = e.startRun("grand_cafe", "a"), d = e.defaultDecisions(s0);
  near(e.demand(s0, { ...d, away: true }).customers, (e.demand(s0, d).customers * (100 + away)) / 100);
  let save: Save = { ...newSave(), run: go(e, s0, { hire: ["elise"], orders: plenty(e, s0) }) }; const { save: after, from, to } = delegate(e, save, 2); save = after;
  const books = accountsOf(save.run!)!, days = save.run!.history.filter((x) => x.day >= from && x.day <= to), total = days.reduce((t, x) => t + x.profit, 0);
  near(books.profit, total); near(books.revenue - books.costs, total); assert.equal(books.average, Math.round(total / days.length)); assert.equal(days.length, 2);
  assert.equal(submitAccounts(save, Math.round(books.profit)).slip, "total"); assert.equal(submitAccounts(save, Math.round(books.revenue / 2)).slip, "costs"); assert.equal(submitAccounts(save, -books.average).slip, "sign");
  const one = submitAccounts(save, 1); assert.deepEqual([one.right, one.done], [false, false]); const two = submitAccounts(one.save, 2); assert.deepEqual([two.right, two.done, two.save.run!.accounts], [false, true, null]);
  const box = new Map<string, string>(), store = { getItem: (k: string) => box.get(k) ?? null, setItem: (k: string, v: string) => void box.set(k, v), removeItem: (k: string) => void box.delete(k) };
  saveGame(store, one.save); assert.deepEqual(loadGame(store, e), one.save);
});
test("les questions sur les travaux et l'équipe ne tombent que si elles ont un sens", () => {
  const asked = new Set<string>();
  for (const sc of CAFES) for (const crew of [[], sc.staff.slice(0, 1).map((x) => x.id)]) for (let k = 0; k < 4; k++) {
    let s = engine.startRun(sc.id, `q${k}`, true), first = true;
    while (s.status === "running") {
      const d = { ...engine.defaultDecisions(s), ...(first ? { hire: crew, buy_upgrades: k % 2 ? sc.upgrades : [] } : {}) }; first = false; s = day(engine, s, { ...d, orders: autoOrders(engine, s, d) });
      const q = s.pending_audit; if (!q) continue; asked.add(q.id); assert.ok(!q.situation.includes("« »"), q.situation);
      if (["salaires_ventes", "part_salaires"].includes(q.id)) assert.ok(crew.length); if (["achat_rentable", "clients_en_plus"].includes(q.id)) assert.ok(!(k % 2)); s = engine.answerAudit(s, q.answer.value).state;
    }
  }
  for (const id of ["salaires_ventes", "part_salaires", "achat_rentable", "clients_en_plus"]) assert.ok(asked.has(id), id);
});

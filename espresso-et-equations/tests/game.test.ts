import assert from "node:assert/strict";
import { test } from "node:test";
import { calculate, parseFrench, round } from "../src/content/calc.ts";
import { newProfile } from "../src/engine/progress.ts";
import { playDay, openCafe, submitAudit } from "../src/engine/session.ts";
import { SAVE_KEY, loadGame, newSave, resetGame, saveGame } from "../src/engine/storage.ts";
import type { Store } from "../src/engine/storage.ts";
import { Save } from "../src/schemas/index.ts";
import type { RunState } from "../src/schemas/index.ts";
import { BOTS, playRun } from "../src/scripts/bots.ts";
import { CAFES, calm, day, engine, near, plenty } from "./helpers.ts";

const bot = (name: string) => BOTS.find((b) => b.name.startsWith(name))!, SEEDS = 12;
const stockValue = (s: RunState) => s.stock.reduce((t, b) => t + b.quantity * b.unit_cost, 0);

for (const sc of CAFES) test(`${sc.title} : les comptes tombent juste, jour après jour, quel que soit le joueur`, () => {
  for (const b of BOTS) for (let i = 0; i < 3; i++) {
    const start = engine.startRun(sc.id, `c${i}`), { state, summary } = playRun(engine, sc.id, `c${i}`, b, (_, after) => {
      const r = after.history.at(-1)!;
      assert.equal(r.customers, r.sold + r.lost_stock + r.lost_menu + r.lost_queue);
      assert.equal(r.slots.reduce((t, x) => t + x.arrivals, 0), r.customers);
      assert.ok(after.stock.every((x) => x.quantity > 0 && engine.lastDay(x, after) > r.day), "stock négatif ou périmé");
      assert.ok(r.reputation >= 0 && r.reputation <= 100);
    });
    // Rien ne se perd : ce qui a changé dans la caisse et dans la réserve, c'est le bénéfice net.
    near(state.cash + stockValue(state) - start.cash - stockValue(start), summary.netProfit, 0.4);
  }
});

test("rangs : bien gérer paie, mal gérer coûte", () => {
  for (const sc of CAFES) {
    const ranks = (name: string) => Array.from({ length: SEEDS }, (_, i) => playRun(engine, sc.id, `r${i}`, bot(name)).summary.rankPoints), mean = (l: number[]) => l.reduce((a, b) => a + b, 0) / l.length;
    assert.ok(ranks("absent").every((r) => r === 0), sc.id);
    assert.ok(mean(ranks("sage")) >= 1.5 && mean(ranks("sage")) <= 2.5, `${sc.id} : sage ${mean(ranks("sage"))}`);
    assert.ok(mean(ranks("expert")) >= 2.8, `${sc.id} : expert ${mean(ranks("expert"))}`);
    assert.ok(mean(ranks("dépensier")) < mean(ranks("sage")), sc.id);
  }
});

test("audits : jours prévus par le scénario, questions tirées des vrais chiffres, réponse retrouvable avec ce qui est affiché", () => {
  const seen = new Set<string>();
  for (const sc of CAFES) for (const b of BOTS) for (let i = 0; i < 4; i++) {
    const { state } = playRun(engine, sc.id, `a${i}`, b, (_, after) => {
      const q = after.pending_audit, r = after.history.at(-1)!;
      if (after.status !== "bankrupt" && r.sold && sc.audit_days.includes(r.day)) assert.ok(q, `${sc.id}, jour ${r.day} : pas d'audit`);
      if (!q) return;
      seen.add(q.id);
      const audit = engine.content.audits.find((a) => a.id === q.id)!, shown = { ...audit.params, ...Object.fromEntries(audit.givens.map((g, k) => [g.key, parseFrench(q.givens[k]!.value)!])) };
      assert.equal(round(calculate(audit.answer.calc, shown), audit.answer.decimals, audit.answer.rounding), q.answer.value);
      assert.ok(q.answer.value > 0);
      assert.doesNotMatch([q.situation, q.question, q.hint, ...q.explanation, ...q.mistakes.map((m) => m.feedback)].join(" "), /[{}]|NaN|undefined/);
      if (q.id === "seuil_rentabilite") assert.equal(shown.marge, round((r.revenue - r.used_cost) / r.sold, 2));
      if (q.id === "clients_apres_hausse") assert.equal(shown.clients, r.customers);
      if (q.id === "marge_totale") assert.equal(shown.ventes, Math.max(...Object.values(r.items).map((x) => x.sold)));
    });
    const alerts = state.audits.filter((a) => a.alert).map((a) => a.day);
    alerts.forEach((d, k) => { if (k) assert.ok(d - alerts[k - 1]! >= engine.content.rules.audits.min_days_between_alerts); });
  }
  assert.ok(seen.size >= 13, `seulement ${seen.size} audits différents posés`);
});

test("alerte gaspillage au-dessus de 20 % ; prime si c'est juste, explication sinon, et la partie continue", () => {
  const e = calm((c) => { for (const s of c.scenarios) s.starting_cash = 5000; }), first = e.startRun("inflation", "a"), s = day(e, first, { orders: { ...plenty(e, first), croissants: 20 } }), r = s.history[0]!, q = s.pending_audit!;
  assert.ok(r.waste_percent > 20);
  assert.equal(q.id, "part_gaspillee");
  near(q.answer.value, r.waste_percent, 1.5);
  assert.match(e.checkDecisions(s, e.defaultDecisions(s)).join(), /Réponds d'abord/);
  const good = e.answerAudit(s, q.answer.value), bad = e.answerAudit(s, 999), confused = e.answerAudit(s, q.mistakes[0]!.value), unrounded = e.answerAudit(s, round(q.answer.exact, 2));
  assert.ok(good.result.right && good.state.cash === s.cash + 10 && good.state.reputation === s.reputation + 2);
  assert.ok(!bad.result.right && bad.state.cash === s.cash && bad.result.explanation.length > 0);
  assert.equal(confused.result.feedback, q.mistakes[0]!.feedback);
  assert.equal(unrounded.result.feedback, e.content.rules.audits.rounding_feedback);
  assert.deepEqual(e.checkDecisions(bad.state, e.defaultDecisions(bad.state)), []);
  assert.equal(day(e, bad.state).history.length, 2);
});

test("café 6e/5e : la poubelle se compte en euros, et les pourcentages tombent juste", () => {
  const e = calm((c) => { for (const s of c.scenarios) s.starting_cash = 5000; }), first = e.startRun("quartier", "a"), s = day(e, first, { orders: { ...plenty(e, first), croissants: 20 } }), q = s.pending_audit!;
  assert.equal(q.id, "gaspillage_cinq_jours"); assert.equal(q.answer.value, Math.round(s.history[0]!.wasted_cost) * 5);
  assert.equal(e.answerAudit(s, q.mistakes[0]!.value).result.feedback, q.mistakes[0]!.feedback);
  // Même en achetant l'enseigne, la question ne passe jamais à la terrasse (15 %)
  const only = calm((c) => { for (const x of c.scenarios) { x.starting_cash = 5000; x.audit_days = [1]; x.audits = ["clients_en_plus"]; } });
  for (const seed of ["a", "b", "c", "d"]) {
    const start = only.startRun("quartier", seed), plain = day(only, start, { orders: plenty(only, start) }), ask = plain.pending_audit!;
    assert.equal(parseFrench(ask.givens[0]!.value)! % 10, 0); assert.equal(ask.givens[1]!.value, "10"); assert.ok(Number.isInteger(ask.answer.exact), String(ask.answer.exact));
    assert.equal(day(only, start, { orders: plenty(only, start), buy_upgrades: ["enseigne"] }).pending_audit, null);
  }
});

test("réponse tapée à la française", () => {
  assert.equal(parseFrench(" 1 250,50 € "), 1250.5);
  assert.equal(parseFrench("−3,5"), -3.5);
  assert.equal(parseFrench("26 %"), 26);
  for (const t of ["", "abc", "1,2,3", "12+3", "."]) assert.equal(parseFrench(t), null);
});

/** Joue une partie entière par le fil du jeu, avec tous les audits justes */
function finish(save: Save, scenario: string, seed: string) {
  save = openCafe(engine, save, scenario, seed);
  const names: string[] = [], plans: { [day: number]: ReturnType<typeof engine.defaultDecisions> } = {};
  playRun(engine, scenario, seed, bot("expert"), (before, _, d) => { plans[before.day] = d; });
  while (!save.run!.closed) {
    const step = save.run!.pending_audit ? submitAudit(engine, save, save.run!.pending_audit.answer.value) : playDay(engine, save, plans[save.run!.day]!);
    save = step.save; names.push(...step.unlocked.map((a) => a.id));
  }
  return { save, names };
}
test("succès : débloqués une seule fois, gardés quand on rejoue", () => {
  const one = finish(newSave(), "quartier", "s1");
  for (const id of ["premier_jour_rentable", "belle_serie", "cafe_du_quartier", "rang_s"]) assert.ok(one.names.includes(id), id);
  assert.equal(new Set(one.names).size, one.names.length);
  assert.deepEqual([one.save.profile.scenarios_finished, one.save.profile.best.quartier!.rank], [1, "S"]);
  const again = openCafe(engine, one.save, "quartier", "s2");
  assert.deepEqual(again.profile, one.save.profile);
  assert.equal(again.run!.day, 1);
  const two = finish(one.save, "quartier", "s2");
  assert.ok(two.names.every((id) => !one.names.includes(id)));
  assert.equal(two.save.profile.scenarios_finished, 2);
});

test("une faillite ne compte ni comme partie finie ni comme record", () => {
  let save = openCafe(engine, newSave(), "quartier", "a");
  while (!save.run!.closed) save = (save.run!.pending_audit ? submitAudit(engine, save, -1) : playDay(engine, save, { ...engine.defaultDecisions(save.run!), off_menu: [...engine.scenarioOf(save.run!).recipes] })).save;
  assert.equal(save.run!.status, "bankrupt");
  assert.deepEqual([save.profile.scenarios_finished, save.profile.best], [0, {}]);
});

const memory = (initial?: string): Store & { data: Map<string, string> } => { const data = new Map(initial == null ? [] : [[SAVE_KEY, initial]]); return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v), removeItem: (k) => void data.delete(k) }; };
test("sauvegarde : on reprend exactement où on en était, à tout moment", () => {
  const store = memory();
  let save = openCafe(engine, newSave(), "inflation", "z");
  for (let i = 0; i < 25 && !save.run!.closed; i++) {
    assert.ok(saveGame(store, save));
    const back = loadGame(store, engine);
    assert.deepEqual(back, save);
    save = (back.run!.pending_audit ? submitAudit(engine, back, 1) : playDay(engine, back, { ...engine.defaultDecisions(back.run!), orders: { lait: 1 } })).save;
  }
  assert.deepEqual(resetGame(store), newSave());
  assert.equal(store.data.size, 0);
});
test("sauvegarde abîmée : le jeu démarre, et les succès sont gardés si possible", () => {
  assert.deepEqual(loadGame(memory("{oups"), engine), newSave());
  assert.deepEqual(loadGame(memory("null"), engine), newSave());
  const profile = { ...newProfile(), achievements: ["rang_s"] }, run = engine.startRun("quartier", "a"), put = (r: unknown) => loadGame(memory(JSON.stringify({ ...newSave(), profile, run: r })), engine);
  assert.deepEqual(put(run).run, run);
  for (const bad of [{ ...run, cash: "beaucoup" }, { ...run, scenario_id: "disparu" }, { ...run, day: 99 }]) {
    const s = put(bad);
    assert.equal(s.run, null);
    assert.deepEqual(s.profile, profile);
  }
  const full: Store = { getItem: () => { throw new Error("interdit"); }, setItem: () => { throw new Error("plein"); }, removeItem: () => { throw new Error("interdit"); } };
  assert.deepEqual(loadGame(full, engine), newSave());
  assert.equal(saveGame(full, newSave()), false);
  assert.deepEqual(resetGame(full), newSave());
});

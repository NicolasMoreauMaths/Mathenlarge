import assert from "node:assert/strict";
import { test } from "node:test";
import { closeDay, isCareerOver, newCareer, openDay, setMode } from "../src/engine/career.ts";
import type { CareerOptions } from "../src/engine/career.ts";
import { isDayOver, netPay, stamp, tick, timeLeft } from "../src/engine/day.ts";
import { createStore } from "../src/engine/store.ts";
import type { StorageLike } from "../src/engine/store.ts";
import { expire, fakeContent, perfect, play, withToday, wrong } from "./helpers.ts";

const content = fakeContent();
const start = (o: Partial<CareerOptions> = {}) => newCareer(content, { seed: "TEST", level: "3e", ...o });
const finish = (c = start(), strategy = perfect) => closeDay(content, withToday(openDay(content, c), (s) => play(content, s, strategy)));

test("journée parfaite : ticket, solde, jour suivant", () => {
  const { career, summary: t } = finish();
  assert.deepEqual([t.total, t.treated, t.correct, t.fines, t.false_alarms], [5, 5, 5, 0, 0]);
  assert.ok(t.caught >= 2);
  assert.deepEqual([t.exact_reasons, t.exact_lines], [t.caught, t.caught]);
  assert.equal(t.net, 5 * 10 + t.caught * 3);
  assert.deepEqual([career.balance, career.next_day, career.current], [t.net, 2, null]);
  assert.deepEqual(t.to_review, {});
});

test("journée ratée : amendes, erreurs à revoir, solde jamais sous le minimum", () => {
  const { career, summary: t } = finish(start(), (d) => wrong(d, "RED"));
  assert.deepEqual([t.correct, t.rewards, t.fines, t.net], [0, 0, 20, -20]);
  assert.equal(t.to_review.RED! + t.false_alarms, 5);
  assert.equal(career.balance, 0);
});

test("mauvais motif : verdict juste, mais erreur à revoir", () => {
  const { summary: t } = finish(start(), (d) => (d.is_valid ? { stamp: "approve" } : { stamp: "reject", reason: "RED", line_id: "l1" }));
  assert.equal(t.bonuses, 0);
  const day2 = finish(finish().career, (d) => (d.is_valid ? { stamp: "approve" } : { stamp: "reject", reason: "RED" })).summary;
  assert.equal(day2.correct, 5);
  assert.ok(day2.to_review.BLUE! >= 1 && day2.to_review.GREEN! >= 1 && !day2.to_review.RED);
});

test("chrono : mode bureau limité, mode zen et jour sans limite sans chrono", () => {
  const second = (mode: "bureau" | "zen") => openDay(content, finish(start({ mode })).career).current!;
  assert.equal(openDay(content, start()).current!.time_limit_ms, null);
  assert.equal(timeLeft(second("zen")), null);
  assert.equal(isDayOver(expire(second("zen"))), false);
  const s = second("bureau");
  assert.equal(timeLeft(tick(s, 15_000)), 45_000);
  assert.equal(timeLeft(s), 60_000, "l'ancien état n'est pas modifié");
});

test("changer de mode en pleine journée : le chrono s'arrête, puis reprend où il en était", () => {
  const c = withToday(openDay(content, finish().career), (s) => tick(s, 20_000));
  const zen = setMode(content, c, "zen");
  assert.equal(timeLeft(zen.current!), null);
  assert.equal(timeLeft(setMode(content, zen, "bureau").current!), 40_000);
});

test("temps écoulé : la journée s'arrête, sans amende pour les copies non traitées", () => {
  const c = withToday(openDay(content, finish().career), (s) => expire(play(content, s, perfect, 2)));
  assert.deepEqual(stamp(content, c.current!, { stamp: "approve" }), { ok: false, problem: "day_over" });
  const { summary: t } = closeDay(content, c);
  assert.deepEqual([t.timed_out, t.treated, t.correct, t.fines], [true, 2, 2, 0]);
});

test("tampon irrecevable : la journée n'avance pas", () => {
  const s = openDay(content, finish().career).current!;
  assert.deepEqual(stamp(content, s, { stamp: "reject" }), { ok: false, problem: "reason_missing" });
  assert.equal(s.stamped.length, 0);
});

test("jours : pas de saut, pas de clôture avant la fin, fin de carrière", () => {
  assert.throws(() => openDay(content, start(), 2), /pas encore débloqué/);
  assert.throws(() => closeDay(content, openDay(content, start())), /aucune journée à clore/);
  const done = finish(finish().career).career;
  assert.equal(isCareerOver(content, done), true);
  assert.throws(() => openDay(content, done), /absent des directives/);
});

test("rejouer un jour : autre pile, solde inchangé, même jour suivant", () => {
  const first = openDay(content, start());
  const after = finish().career;
  const replay = openDay(content, after, 1);
  assert.notDeepEqual(replay.current!.pile, first.current!.pile);
  const { career, summary } = closeDay(content, withToday(replay, (s) => play(content, s, perfect)));
  assert.equal(summary.counted, false);
  assert.deepEqual([career.balance, career.next_day], [after.balance, 2]);
});

test("même graine : mêmes piles pour deux élèves, quels que soient leurs résultats", () => {
  const strong = openDay(content, finish(start(), perfect).career), weak = openDay(content, finish(start(), (d) => wrong(d, "RED")).career);
  assert.deepEqual(strong.current!.pile, weak.current!.pile);
  assert.deepEqual(openDay(content, start()).current, openDay(content, openDay(content, start())).current, "rouvrir un jour abandonné ne change pas la pile");
});

function fakeStorage(): StorageLike & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v), removeItem: (k) => void data.delete(k) };
}

test("sauvegarde : reprise à l'identique en pleine journée", () => {
  const storage = fakeStorage();
  const c = withToday(openDay(content, finish().career), (s) => tick(play(content, s, perfect, 2), 1234));
  assert.equal(createStore(() => storage).saveCareer(c), true);
  const back = createStore(() => storage).loadCareer(content)!;
  assert.deepEqual(back, c);
  assert.deepEqual(closeDay(content, withToday(back, (s) => play(content, s, perfect))), closeDay(content, withToday(c, (s) => play(content, s, perfect))));
});

test("sauvegarde abîmée, ancienne ou effacée : on repart de zéro", () => {
  const storage = fakeStorage(), store = createStore(() => storage);
  store.saveCareer(start());
  const [key] = storage.data.keys();
  for (const text of ["{oups", "null", JSON.stringify({ ...start(), version: 0 }), JSON.stringify({ ...start(), balance: "riche" })]) {
    storage.data.set(key!, text);
    assert.equal(store.loadCareer(content), null, text);
  }
  store.saveCareer(start());
  store.clearCareer();
  assert.equal(store.loadCareer(content), null);
});

test("stockage interdit ou plein : la partie continue en mémoire", () => {
  const store = createStore(() => { throw new Error("SecurityError"); });
  assert.equal(store.loadCareer(content), null);
  assert.equal(store.saveCareer(start()), false);
  assert.deepEqual(store.loadCareer(content), start());
  const full = fakeStorage();
  const s2 = createStore(() => ({ ...full, setItem: () => { throw new Error("QuotaExceededError"); } }));
  s2.saveCareer(start({ mode: "zen" }));
  assert.equal(s2.loadCareer(content)!.mode, "zen");
});

test("banque modifiée depuis la sauvegarde : journée en cours abandonnée, carrière gardée", () => {
  const storage = fakeStorage(), store = createStore(() => storage);
  const c = openDay(content, finish().career);
  store.saveCareer(c);
  const gone = c.current!.pile[0]!;
  const back = store.loadCareer({ ...content, dossiers: content.dossiers.filter((d) => d.id !== gone) })!;
  assert.equal(back.current, null);
  assert.deepEqual([back.balance, back.next_day], [c.balance, 2]);
});

test("solde affiché pendant la journée : gains moins amendes", () => {
  const s = play(content, openDay(content, start()).current!, (d) => wrong(d, "RED"), 2);
  assert.equal(netPay(s.stamped), -8);
});

test("banques ajoutées : gardées à part de la carrière", () => {
  const storage = fakeStorage(), store = createStore(() => storage);
  assert.deepEqual(store.loadBanks(), []);
  store.saveBanks([{ file: "perso.json", data: { a: 1 } }]);
  store.clearCareer();
  assert.deepEqual(store.loadBanks(), [{ file: "perso.json", data: { a: 1 } }]);
});

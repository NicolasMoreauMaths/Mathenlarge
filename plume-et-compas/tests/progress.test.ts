import assert from "node:assert/strict";
import { test } from "node:test";
import { validateContent } from "../src/content/validate.ts";
import { readRawContent } from "../src/content/load-node.ts";
import { addStamp, currentStreak, dailyModifiers, dailyScore, dailySeed, dailyTally, emptyDaily, isDate, recordDaily, shiftDate } from "../src/engine/daily.ts";
import { careerView, commitRun, holds, isFinished, newlyEarned, progressOf, runTally } from "../src/engine/progress.ts";
import type { ProgressContext, Tally } from "../src/engine/progress.ts";
import { newRun, recordAnswer } from "../src/engine/run.ts";
import type { RunState } from "../src/engine/run.ts";
import { join } from "node:path";
import { content } from "./helpers.ts";

const FIXTURES = join(import.meta.dirname, "fixtures", "data");
const run = (over: Partial<RunState> = {}): RunState => ({ ...newRun(content, { seed: "ESSAI", level: "5e" }), ...over });
const ex = (theme: string) => content.exercises.find((e) => e.theme === theme)!;
const ctx = (career: Tally, r: RunState | null): ProgressContext => ({ career: careerView(career, r), run: r ? runTally(r) : null });
const earned = (career: Tally, r: RunState | null, owned: string[] = []) => newlyEarned(content.achievements, owned, ctx(career, r), !!r && isFinished(r));

test("runTally mesure une partie : réponses, réussite, thèmes, chapitres terminés", () => {
  const r = run();
  recordAnswer(r, ex("calcul"), "correct");
  recordAnswer(r, ex("calcul"), "hinted");
  recordAnswer(r, ex("geometrie"), "wrong");
  r.stats.bestStreak = 2;
  const t = runTally(r);
  assert.equal(t.correct, 1);
  assert.equal(t.answers, 3);
  assert.equal(t.accuracy, 67);
  assert.equal(t["theme_ok@calcul"], 2);
  assert.equal(t["theme_ok@geometrie"], 0);
  assert.equal(t.best_streak, 2);
  assert.equal(t.act, 0);
  assert.equal(t.victory, 0);
  assert.equal(t.hp, content.rules.player.max_hp);
  assert.equal(t.hp_percent, 100);
  assert.equal(t.deck_size, r.deck.length);
  assert.equal(t.daily, 0);
});

test("une partie gagnée compte tous ses chapitres, une partie perdue tombe à 0 PV", () => {
  const won = runTally(run({ act: 2, screen: { kind: "victory" } }));
  assert.equal(won.act, 2);
  assert.equal(won.victory, 1);
  assert.equal(won["victory@5e"], 1);
  const lost = runTally(run({ act: 2, screen: { kind: "defeat" }, hp: 12 }));
  assert.equal(lost.act, 1);
  assert.equal(lost.hp, 0);
  assert.equal(lost.hp_percent, 0);
});

test("careerView ajoute la partie en cours sans la compter comme jouée ; commitRun la compte une fois", () => {
  const r = run();
  recordAnswer(r, ex("calcul"), "correct");
  r.stats.combats = 2;
  const career: Tally = { runs: 3, wins: 1, correct: 10, combats: 7 };
  const live = careerView(career, r);
  assert.equal(live.correct, 11);
  assert.equal(live.combats, 9);
  assert.equal(live.runs, 3);
  assert.deepEqual(career, { runs: 3, wins: 1, correct: 10, combats: 7 }, "le cumul d'origine n'est pas modifié");
  r.screen = { kind: "victory" };
  assert.deepEqual(careerView(career, r), career, "une partie terminée n'est plus ajoutée en direct");
  const after = commitRun(career, r);
  assert.equal(after.runs, 4);
  assert.equal(after.wins, 2);
  assert.equal(after["runs@5e"], 1);
  assert.equal(after["wins@5e"], 1);
  assert.equal(after.correct, 11);
  assert.equal(after["theme_ok@calcul"], 1);
  assert.equal(after.best_act, 1);
  assert.equal(after.daily_runs, undefined);
});

test("holds : seuils min et max, all, any, niveau, thème ; rien sur « run » sans partie", () => {
  const c: ProgressContext = { career: { wins: 2, "wins@3e": 1, "theme_ok@calcul": 5 }, run: { hinted: 0, victory: 1, gold: 30 } };
  assert.ok(holds({ scope: "career", stat: "wins", min: 2 }, c));
  assert.ok(!holds({ scope: "career", stat: "wins", min: 3 }, c));
  assert.ok(holds({ scope: "career", stat: "wins", min: 1, level: "3e" }, c));
  assert.ok(!holds({ scope: "career", stat: "wins", min: 1, level: "4e" }, c));
  assert.ok(holds({ scope: "career", stat: "theme_ok", theme: "calcul", min: 5 }, c));
  assert.ok(holds({ scope: "run", stat: "hinted", max: 0 }, c));
  assert.ok(holds({ all: [{ scope: "run", stat: "victory", min: 1 }, { scope: "run", stat: "hinted", max: 0 }] }, c));
  assert.ok(!holds({ all: [{ scope: "run", stat: "victory", min: 1 }, { scope: "run", stat: "gold", min: 100 }] }, c));
  assert.ok(holds({ any: [{ scope: "run", stat: "gold", min: 100 }, { scope: "career", stat: "wins", min: 1 }] }, c));
  assert.ok(!holds({ scope: "run", stat: "hinted", max: 0 }, { career: {}, run: null }));
});

test("progressOf ne donne une jauge que pour un simple « au moins N »", () => {
  const c: ProgressContext = { career: { correct: 40 }, run: null };
  assert.deepEqual(progressOf({ scope: "career", stat: "correct", min: 100 }, c), { value: 40, target: 100 });
  assert.deepEqual(progressOf({ scope: "career", stat: "correct", min: 25 }, c), { value: 25, target: 25 });
  assert.equal(progressOf({ scope: "career", stat: "wins", min: 1 }, c), null);
  assert.equal(progressOf({ scope: "run", stat: "hinted", max: 0 }, c), null);
});

test("les succès « anytime » tombent en cours de partie, les « run_end » seulement à la fin", () => {
  const r = run();
  r.stats.combats = 1;
  r.stats.bestStreak = 3;
  assert.deepEqual(earned({}, r).sort(), ["serie-3", "un-combat"]);
  assert.deepEqual(earned({}, r, ["un-combat"]), ["serie-3"], "un succès déjà obtenu n'est pas redonné");
  r.screen = { kind: "victory" };
  const career = commitRun({}, r);
  const got = newlyEarned(content.achievements, [], { career, run: runTally(r) }, true).sort();
  assert.deepEqual(got, ["sans-indice", "serie-3", "un-combat", "une-partie", "victoire", "victoire-5e"]);
});

test("un succès de fin de partie ne tombe pas sur une partie perdue", () => {
  const r = run({ screen: { kind: "defeat" } });
  const career = commitRun({}, r);
  assert.deepEqual(newlyEarned(content.achievements, [], { career, run: runTally(r) }, true), ["une-partie"]);
});

test("dates : décalage d'un jour, passage de mois et d'année", () => {
  assert.equal(shiftDate("2026-03-01", -1), "2026-02-28");
  assert.equal(shiftDate("2026-12-31", 1), "2027-01-01");
  assert.equal(shiftDate("2028-02-28", 1), "2028-02-29");
  assert.ok(isDate("2026-12-23"));
  assert.ok(!isDate("23/12/2026"));
});

test("défi du jour : mêmes modificateurs pour une même date, un par sorte, et ils changent selon les jours", () => {
  const a = dailyModifiers(content.daily, "2026-12-23");
  assert.deepEqual(a, dailyModifiers(content.daily, "2026-12-23"));
  assert.deepEqual(a.map((m) => m.kind), ["bonus", "contrainte"]);
  assert.equal(dailySeed(content.daily, "2026-12-23"), "JOUR-20261223");
  const seen = new Set<string>();
  for (let i = 0; i < 40; i++) seen.add(dailyModifiers(content.daily, shiftDate("2026-01-01", i)).map((m) => m.id).join("+"));
  assert.ok(seen.size >= 5, `seulement ${seen.size} combinaisons en 40 jours`);
});

test("une partie du jour applique ses modificateurs au départ et reste identique pour tous", () => {
  for (let i = 0; i < 12; i++) {
    const date = shiftDate("2026-05-01", i);
    const mods = dailyModifiers(content.daily, date);
    const r = newRun(content, { seed: dailySeed(content.daily, date), level: "5e", daily: date });
    const plain = newRun(content, { seed: dailySeed(content.daily, date), level: "5e" });
    assert.deepEqual(r.daily, { date, modifiers: mods.map((m) => m.id) });
    assert.deepEqual(r.map, plain.map, "même carte que le code de partie seul");
    const ids = mods.map((m) => m.id);
    const gold = content.rules.player.gold + (ids.includes("pieces") ? 40 : 0);
    assert.equal(r.gold, ids.includes("ruine") ? Math.max(0, gold - 100) : gold);
    assert.equal(r.maxHp, content.rules.player.max_hp + (ids.includes("vie") ? 10 : 0) - (ids.includes("fatigue") ? 10 : 0));
    assert.equal(r.deck.some((c) => c.id === "tache"), ids.includes("tache"));
    assert.equal(r.relics.includes("loupe"), ids.includes("objet"));
    assert.ok(r.hp >= 1 && r.hp <= r.maxHp);
    assert.deepEqual(newRun(content, { seed: r.seed, level: "5e", daily: date }), r, "deux joueurs obtiennent la même partie");
  }
});

test("score du défi : barème lu dans les données, jamais négatif", () => {
  const r = run({ screen: { kind: "victory" }, hp: 20 });
  r.stats.correct = 6;
  r.stats.wrong = 3;
  const s = dailyScore(content.daily, r);
  assert.equal(s.total, 60 - 6 + 100 + 20);
  assert.deepEqual(s.lines.map((l) => l.points), [60, -6, 100, 20]);
  const bad = run({ screen: { kind: "defeat" } });
  bad.stats.wrong = 9;
  assert.equal(dailyScore(content.daily, bad).total, 0);
});

test("série de jours : se prolonge d'un jour à l'autre, repart à 1 après un jour manqué, garde le meilleur score du jour", () => {
  const d = content.daily;
  const e = (score: number) => ({ score, victory: false, level: "5e" as const });
  let s = emptyDaily();
  let r = recordDaily(s, d, "2026-12-20", e(100));
  assert.ok(r.record);
  s = r.state;
  assert.equal(s.streak, 1);
  r = recordDaily(s, d, "2026-12-20", e(80));
  assert.ok(!r.record, "un moins bon score n'est pas un record");
  assert.equal(r.state.days["2026-12-20"]!.score, 100);
  assert.equal(r.state.streak, 1);
  assert.equal(r.state.played, 1);
  r = recordDaily(r.state, d, "2026-12-20", e(150));
  assert.ok(r.record);
  assert.equal(r.state.days["2026-12-20"]!.score, 150);
  s = recordDaily(r.state, d, "2026-12-21", e(10)).state;
  s = recordDaily(s, d, "2026-12-22", e(10)).state;
  assert.equal(s.streak, 3);
  assert.equal(s.played, 3);
  assert.equal(currentStreak(s, "2026-12-22"), 3);
  assert.equal(currentStreak(s, "2026-12-23"), 3, "la série tient encore le lendemain");
  assert.equal(currentStreak(s, "2026-12-24"), 0, "elle est perdue après un jour sans jouer");
  // les succès, eux, se jugent sur les tampons du carnet (tests/stamps.test.ts) : ici aucun n'a été posé
  assert.deepEqual(dailyTally(s, "2026-12-24"), { daily_streak: 0, best_daily_streak: 0, daily_days: 0, daily_seals: 0, daily_full_months: 0 });
  s = recordDaily(s, d, "2026-12-25", e(10)).state;
  assert.equal(s.streak, 1);
  assert.equal(s.best, 3);
  s = recordDaily(s, d, "2026-12-27", e(10)).state;
  assert.deepEqual(Object.keys(s.days).sort(), ["2026-12-25", "2026-12-27"], "l'historique ne garde que les derniers jours");
});

test("un défi du jour terminé compte dans le cumul et peut donner le succès des jours d'affilée", () => {
  const r = newRun(content, { seed: "JOUR-20261222", level: "5e", daily: "2026-12-22" });
  r.screen = { kind: "defeat" };
  const career = commitRun({}, r, 320);
  assert.equal(career.daily_runs, 1);
  assert.equal(career.best_score, 320);
  let s = addStamp(emptyDaily(), "2026-12-21", "done", "2026-12-21").state;
  s = addStamp(s, "2026-12-22", "done", "2026-12-22").state;
  const c: ProgressContext = { career: { ...career, ...dailyTally(s, "2026-12-22") }, run: runTally(r) };
  assert.ok(newlyEarned(content.achievements, [], c, true).includes("deux-jours"));
});

test("la validation refuse un succès mal construit, un son sans source et un réglage manquant", () => {
  const raw = readRawContent(FIXTURES);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const clone = (): any => structuredClone(raw);
  const errors = (r: Parameters<typeof validateContent>[0]) => validateContent(r).issues.filter((i) => i.level === "error").map((i) => `${i.file} ${i.where} ${i.message}`);
  assert.deepEqual(errors(clone()), []);

  let r = clone();
  r.achievements.achievements[0].condition = { scope: "career", stat: "licornes", min: 1 };
  assert.ok(errors(r).some((m) => m.includes("statistique inconnue")));

  r = clone();
  r.achievements.achievements[0].condition = { scope: "run", stat: "hinted", max: 0 };
  assert.ok(errors(r).some((m) => m.includes("run_end")), "« au plus N » ne se juge qu'en fin de partie");

  r = clone();
  r.achievements.achievements[6].condition.theme = "astronomie";
  assert.ok(errors(r).some((m) => m.includes("thème inconnu")));

  r = clone();
  r.audio.sounds[0].source = "inconnue";
  assert.ok(errors(r).some((m) => m.includes("source inconnue")));

  r = clone();
  r.audio.cues["ui.click"] = "fantome";
  assert.ok(errors(r).some((m) => m.includes("bruitage inconnu")));

  r = clone();
  r.audio.decks = { [r.decks.decks[0].id]: { "hit.enemy": "fantome" } };
  assert.ok(errors(r).some((m) => m.includes("bruitage inconnu")), "un son propre à un personnage doit exister");

  r = clone();
  r.audio.enemies = { fantome: { "boss.enter": r.audio.sounds[0].id } };
  assert.ok(errors(r).some((m) => m.includes("identifiant inconnu")), "un son propre à un monstre cite un vrai monstre");

  r = clone();
  r.audio.sounds[0].source = [r.audio.sources[0].id, "inconnue"];
  assert.ok(errors(r).some((m) => m.includes("source inconnue")), "un son mélangé cite toutes ses sources");

  r = clone();
  delete r.audio.cues["quiz.correct"];
  assert.ok(errors(r).length > 0, "chaque moment du jeu doit être associé à un son ou à null");

  r = clone();
  r.audio.scenes = r.audio.scenes.filter((s: { scene: string }) => s.scene !== "boss");
  assert.ok(errors(r).some((m) => m.includes("boss")));

  r = clone();
  r.interface.settings.groups[0].items = r.interface.settings.groups[0].items.filter((i: { id: string }) => i.id !== "sound");
  assert.ok(errors(r).some((m) => m.includes("réglage manquant")));

  r = clone();
  r.daily.modifiers[2].effects = [{ type: "gain_relic", relic: "licorne" }];
  assert.ok(errors(r).some((m) => m.includes("relique inconnue")));

  r = clone();
  r.daily.draw.bonus = 3;
  r.daily.modifiers = r.daily.modifiers.filter((m: { kind: string }) => m.kind !== "bonus").concat(r.daily.modifiers.filter((m: { kind: string }) => m.kind === "bonus").slice(0, 2));
  assert.ok(errors(r).some((m) => m.includes("seulement 2")));
});

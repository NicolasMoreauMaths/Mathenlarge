import { test } from "node:test";
import assert from "node:assert/strict";
import { addStamp, dailyTally, emptyDaily, migrateDaily, monthDays, recordDaily, shiftDate, shiftMonth, stampFor, stampMonths, stampStats } from "../src/engine/daily.ts";
import type { DailyState } from "../src/engine/daily.ts";
import { newlyEarned } from "../src/engine/progress.ts";
import { readRawContent } from "../src/content/load-node.ts";
import { validateContent } from "../src/content/validate.ts";
import { join } from "node:path";
import { content } from "./helpers.ts";

/** Pose un tampon chaque jour de `from` à `to` compris, comme si l'élève jouait ce jour-là. */
function play(state: DailyState, from: string, to: string, kind: "done" | "won" = "done"): DailyState {
  for (let d = from; d <= to; d = shiftDate(d, 1)) state = addStamp(state, d, kind, d).state;
  return state;
}

test("tampon du jour : assez de bonnes réponses, ou la partie gagnée (cachet de cire)", () => {
  const d = content.daily, n = d.stamp.min_good;
  assert.equal(stampFor(d, n - 1, false), null, "pas assez de bonnes réponses : pas de tampon");
  assert.equal(stampFor(d, 0, false), null, "abandonner tout de suite ne donne rien");
  assert.equal(stampFor(d, n, false), "done");
  assert.equal(stampFor(d, n + 20, false), "done");
  assert.equal(stampFor(d, 2, true), "won", "une victoire donne toujours le cachet de cire");
});

test("pose d'un tampon : un par jour, gardé pour toujours, le cachet de cire remplace le tampon simple", () => {
  let r = addStamp(emptyDaily(), "2026-12-27", "done", "2026-12-27");
  assert.equal(r.change, "new");
  assert.deepEqual(r.state.stamps, { "2026-12-27": "done" });
  assert.equal(r.state.fresh, "2026-12-27", "il reste à le montrer en train de se poser");
  const again = addStamp(r.state, "2026-12-27", "done", "2026-12-27");
  assert.equal(again.change, null, "rejouer le même jour ne compte pas deux fois");
  assert.equal(again.state, r.state);
  r = addStamp(r.state, "2026-12-27", "won", "2026-12-27");
  assert.equal(r.change, "upgrade");
  assert.equal(r.state.stamps["2026-12-27"], "won");
  assert.equal(addStamp(r.state, "2026-12-27", "done", "2026-12-27").change, null, "un cachet de cire ne redevient pas un tampon simple");
  assert.equal(stampStats(r.state, "2026-12-27").total, 1);
  // cent jours plus tard, il est toujours là (l'historique des scores, lui, s'efface)
  const later = recordDaily(r.state, content.daily, "2027-04-06", { score: 5, victory: false, level: "5e" }).state;
  assert.equal(later.stamps["2026-12-27"], "won");
});

test("honnêteté : aucun tampon pour un jour passé ou à venir", () => {
  const s = addStamp(emptyDaily(), "2026-12-27", "done", "2026-12-27").state;
  assert.equal(addStamp(s, "2026-12-26", "done", "2026-12-27").change, null, "une partie d'hier, finie aujourd'hui");
  assert.equal(addStamp(s, "2026-12-20", "won", "2026-12-27").change, null);
  assert.equal(addStamp(s, "2026-12-28", "done", "2026-12-27").change, null, "demain");
  assert.equal(addStamp(s, "pas-une-date", "done", "pas-une-date").change, null);
  assert.deepEqual(Object.keys(addStamp(s, "2026-12-26", "won", "2026-12-27").state.stamps), ["2026-12-27"]);
});

test("séries : jours d'affilée, série en cours qui tient jusqu'au lendemain, meilleure série gardée", () => {
  let s = play(emptyDaily(), "2026-12-20", "2026-12-22");
  assert.equal(stampStats(s, "2026-12-22").streak, 3);
  assert.equal(stampStats(s, "2026-12-23").streak, 3, "pas encore joué aujourd'hui : la série d'hier tient encore");
  assert.equal(stampStats(s, "2026-12-24").streak, 0, "un jour sans défi : la série est perdue");
  assert.equal(stampStats(s, "2026-12-24").best, 3);
  s = play(s, "2026-12-24", "2026-12-25");
  const st = stampStats(s, "2026-12-25");
  assert.deepEqual({ total: st.total, streak: st.streak, best: st.best }, { total: 5, streak: 2, best: 3 });
  s = play(s, "2026-12-26", "2026-12-29");
  assert.equal(stampStats(s, "2026-12-29").best, 6, "la série en cours devient la meilleure");
  // une série passe d'un mois (et d'une année) à l'autre
  s = play(s, "2026-12-30", "2027-01-02");
  assert.equal(stampStats(s, "2027-01-02").streak, 10);
});

test("la meilleure série se compte sur les tampons, pas sur les défis abandonnés", () => {
  let s = play(emptyDaily(), "2026-12-01", "2026-12-02");
  // quatre jours de suite, une partie abandonnée sans tampon
  for (const d of ["2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06"]) s = recordDaily(s, content.daily, d, { score: 5, victory: false, level: "5e" }).state;
  const st = stampStats(s, "2026-12-06");
  assert.deepEqual({ total: st.total, streak: st.streak, best: st.best }, { total: 2, streak: 0, best: 2 });
});

test("changement de mois : le compteur du mois repart, les mois précédents restent consultables", () => {
  let s = play(emptyDaily(), "2026-11-28", "2026-12-03", "won");
  assert.equal(stampStats(s, "2026-12-03").month, 3);
  assert.equal(stampStats(s, "2026-11-30").month, 3);
  assert.equal(stampStats(s, "2027-01-01").month, 0);
  assert.equal(stampStats(s, "2026-12-03").seals, 6);
  assert.deepEqual(stampMonths(s, "2027-01-15"), { first: "2026-11", last: "2027-01" });
  assert.deepEqual(stampMonths(emptyDaily(), "2027-01-15"), { first: "2027-01", last: "2027-01" }, "carnet vide : seulement le mois en cours");
  assert.equal(shiftMonth("2026-12", 1), "2027-01");
  assert.equal(shiftMonth("2027-01", -1), "2026-12");
  assert.equal(shiftMonth("2027-03", -14), "2026-01");
  s = play(s, "2027-01-01", "2027-01-01");
  assert.equal(stampStats(s, "2027-01-01").month, 1);
});

test("page d'un mois : du lundi au dimanche, tous les jours une fois", () => {
  const dec = monthDays("2026-12");
  assert.equal(dec.length % 7, 0);
  assert.deepEqual(dec.slice(0, 3), [null, "2026-12-01", "2026-12-02"], "le 1er décembre 2026 est un mardi");
  assert.equal(dec.filter((d) => d).length, 31);
  assert.equal(monthDays("2027-02").filter((d) => d).length, 28);
  assert.equal(monthDays("2028-02").filter((d) => d).length, 29, "année bissextile");
  assert.equal(monthDays("2027-02")[0], "2027-02-01", "le 1er février 2027 est un lundi");
  assert.equal(monthDays("2026-11").indexOf("2026-11-01"), 6, "le 1er novembre 2026 est un dimanche");
});

test("mois complet : un tampon chaque jour du mois, pas un de moins", () => {
  let s = play(emptyDaily(), "2026-11-01", "2026-11-29");
  assert.equal(stampStats(s, "2026-11-29").fullMonths, 0);
  s = play(s, "2026-11-30", "2026-11-30");
  assert.equal(stampStats(s, "2026-11-30").fullMonths, 1);
  assert.equal(dailyTally(s, "2026-11-30").daily_full_months, 1);
  s = play(s, "2027-02-01", "2027-02-28");
  assert.equal(stampStats(s, "2027-02-28").fullMonths, 2);
});

test("migration d'une sauvegarde d'avant le carnet : l'historique et la dernière série deviennent des tampons", () => {
  // ce qu'enregistrait l'ancienne version : 14 jours de scores au plus, la série en cours, le nombre de jours joués
  const old = {
    last: "2026-12-26", streak: 20, best: 23, played: 41,
    days: {
      "2026-12-13": { score: 120, victory: false, level: "4e" as const }, "2026-12-14": { score: 480, victory: true, level: "4e" as const },
      "2026-12-25": { score: 90, victory: false, level: "4e" as const }, "2026-12-26": { score: 510, victory: true, level: "4e" as const },
    },
  };
  const s = migrateDaily(old);
  assert.equal(s.stamps["2026-12-14"], "won", "une victoire connue devient un cachet de cire");
  assert.equal(s.stamps["2026-12-25"], "done");
  assert.equal(s.stamps["2026-12-26"], "won");
  assert.equal(s.stamps["2026-12-07"], "done", "la série de 20 jours finie le 26 remonte au 7 décembre");
  assert.equal(s.stamps["2026-12-06"], undefined);
  assert.equal(Object.keys(s.stamps).length, 20);
  assert.equal(s.before, 21, "les 21 autres défis sont comptés, sans jour");
  const st = stampStats(s, "2026-12-27");
  assert.deepEqual({ total: st.total, streak: st.streak, best: st.best, month: st.month }, { total: 41, streak: 20, best: 23, month: 20 });
  assert.equal(s.best_before, 23);
  assert.equal(s.fresh, null, "rien à rejouer : ces tampons sont déjà anciens");
  assert.deepEqual(s.days, old.days, "les scores restent");
  // la migration ne se refait pas, et ne touche pas un carnet déjà là
  const next = addStamp(s, "2026-12-27", "done", "2026-12-27").state;
  assert.deepEqual(migrateDaily(JSON.parse(JSON.stringify(next))), next);
  // sauvegardes vides ou toutes neuves
  assert.deepEqual(migrateDaily(undefined), emptyDaily());
  assert.deepEqual(migrateDaily({ last: null, streak: 0, best: 0, played: 0, days: {} }), emptyDaily());
  // un seul vieux défi, sans historique : son jour est connu par « last »
  assert.deepEqual(migrateDaily({ last: "2026-10-02", streak: 1, best: 4, played: 9, days: {} }).stamps, { "2026-10-02": "done" });
});

test("les paliers du carnet sont des succès : le moteur les juge sur les tampons", () => {
  let s = addStamp(emptyDaily(), "2026-12-21", "done", "2026-12-21").state;
  assert.ok(!newlyEarned(content.achievements, [], { career: dailyTally(s, "2026-12-21"), run: null }, false).includes("deux-jours"));
  s = addStamp(s, "2026-12-22", "done", "2026-12-22").state;
  assert.ok(newlyEarned(content.achievements, [], { career: dailyTally(s, "2026-12-22"), run: null }, true).includes("deux-jours"));
  for (const m of content.daily.milestones) assert.ok(content.achievements.some((a) => a.id === m.achievement));
});

test("la validation refuse un tampon spécial sans succès", () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const raw: any = structuredClone(readRawContent(join(import.meta.dirname, "fixtures", "data")));
  raw.daily.milestones.push({ achievement: "inconnu", stamp: "tampon-palier-7" });
  assert.ok(validateContent(raw).issues.some((i) => i.level === "error" && i.message.includes("succès inconnu")));
});

test("le vrai jeu : chaque palier du carnet a son succès, et ses seuils sont atteignables dans l'ordre", () => {
  const real = validateContent(readRawContent()).content!;
  const ids = real.daily.milestones.map((m) => m.achievement);
  assert.equal(new Set(ids).size, ids.length);
  let s = play(emptyDaily(), "2026-09-01", "2026-12-09"); // cent jours d'affilée
  const earned = newlyEarned(real.achievements, [], { career: dailyTally(s, "2026-12-09"), run: null }, true);
  for (const id of ids.filter((x) => x !== "cinq-cachets")) assert.ok(earned.includes(id), id);
  assert.ok(!earned.includes("cinq-cachets"), "aucun défi gagné : pas de cachets");
  s = play(s, "2026-12-10", "2026-12-14", "won");
  assert.ok(newlyEarned(real.achievements, [], { career: dailyTally(s, "2026-12-14"), run: null }, true).includes("cinq-cachets"));
});

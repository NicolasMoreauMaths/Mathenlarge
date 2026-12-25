import assert from "node:assert/strict";
import { test } from "node:test";
import { readRawContent } from "../src/content/load-node.ts";
import { validateContent } from "../src/content/validate.ts";
import { closeDay, newCareer, openDay, rewind } from "../src/engine/career.ts";
import { eveningOf, remaining, settleEvening } from "../src/engine/evening.ts";
import { recordDay, recordEnding, recordStamp, unlock } from "../src/engine/profile.ts";
import { choose, encounterNow, morningOf, optionsOf, outcomeOf, progressOf, memoriesOf, memoryOf } from "../src/engine/story.ts";
import { createStore } from "../src/engine/store.ts";
import { AchievementsFile } from "../src/schemas/achievements.ts";
import type { Career } from "../src/schemas/save.ts";
import { newProfile, newSettings, StoryState } from "../src/schemas/save.ts";
import { COLUMNS, ROWS } from "../src/ui/memories.ts";
import { StoryFile } from "../src/schemas/story.ts";
import { expire, fakeContent, perfect, play, withToday, wrong } from "./helpers.ts";

const base = fakeContent();
const meet = (id: string, extra: object) => ({ id, title: id, day: 1, who: "ami", says: "…", document: { title: "t", lines: ["l"] }, choices: [{ label: "bof", reply: "ok", memory: "bof" }], ...extra });
const story = StoryFile.parse({
  ...base.story, goal: { ...base.story.goal, count: 2 }, returning: "revenu", people: [{ id: "ami", name: "Ami" }],
  mornings: [{ day: 2, min_rate: 50, headline: "bien", text: "t" }, { day: 2, headline: "mal", text: "t" }], briefs: ["a", "b", "c", "d"],
  encounters: [
    meet("don", { before: 2, choices: [{ label: "donner", money: -8, pieces: 2, sets: ["genereux"], reply: "merci", memory: "tu as donné" }, { label: "non", reply: "tant pis", memory: "tu as gardé" }] }),
    meet("un", { before: 3, draw: "d" }), meet("deux", { before: 3, draw: "d" }),
    meet("retour", { needs: ["genereux"], choices: [{ label: "adieu", clears: ["genereux"], sets: ["parti"], reply: "adieu", memory: "parti" }] }),
  ],
  endings: [
    { id: "gagne", title: "g", picture: "train", text: "t", hint: "h", project: "done", min_goal: 1 },
    { id: "ami", title: "a", picture: "raft", text: "t", hint: "h", needs: ["parti"] }, { id: "fin", title: "f", picture: "rebuild", text: "t", hint: "h" }],
  epilogue: [{ needs: ["parti"], text: "il est parti" }, { unless: ["parti"], text: "il est resté" }],
});
const content = { ...base, story, directives: base.directives.map((d) => ({ ...d, time_limit_sec: 60 })) };
const start = (o = {}) => openDay(content, newCareer(content, { level: "5e", seed: "S", ...o }));
const work = (c: Career, n: number, how = perfect) => withToday(c, (s) => play(content, s, how, n));
const meetAll = (c: Career, pick = 0): Career => { for (let e = encounterNow(content, c); e; e = encounterNow(content, c)) c = choose(content, c, e, optionsOf(content, c, e).filter((o) => o.affordable).at(pick)!.choice); return c; };

test("rencontre : à sa place, une seule fois, et ses effets comptent", () => {
  let c = start();
  assert.equal(encounterNow(content, c), null);
  c = work(c, 1);
  const e = encounterNow(content, c)!;
  assert.equal(e.id, "don");
  c = choose(content, c, e, e.choices[0]!);
  assert.deepEqual([c.story.flags, c.current!.extra, progressOf(content, c).pieces, encounterNow(content, c)], [["genereux"], -8, 3, null]);
  assert.throws(() => choose(content, c, e, e.choices[0]!), /impossible maintenant/);
  // après la dernière copie, ou quand le temps est écoulé, la rencontre du soir a lieu avant le ticket
  c = meetAll(work(work(meetAll(work(c, 1)), 9), 1));
  assert.deepEqual(c.story.flags, ["parti"]);
  const { summary } = closeDay(content, c);
  assert.deepEqual([summary.extra, summary.balance_after], [-8, summary.net - 8]);
  assert.equal(encounterNow(content, withToday(work(start(), 1), expire)), null, "temps écoulé : les rencontres prévues entre deux copies sont perdues");
});

test("souvenirs : une photo par rencontre, celle du choix fait", () => {
  const c = meetAll(work(start(), 1), 1), all = memoriesOf(content, c);
  assert.deepEqual(all.map((m) => [m.id, m.text, m.cell]), [["don", "tu as gardé", 1]]);
  assert.equal(memoriesOf(content, meetAll(work(start(), 1)))[0]!.cell, 0);
  // les choix suivants viennent après, dans l'ordre du fichier
  assert.equal(memoryOf(content, story.encounters[3]!, 0)!.cell, 4);
  assert.equal(memoryOf(content, story.encounters[3]!, 7), null);
  // une partie commencée avant les souvenirs garde ses rencontres, sans photo
  const { choices: _, ...old } = c.story, back = StoryState.parse(old);
  assert.deepEqual([back.met, back.choices, memoriesOf(content, { ...c, story: back })], [["don"], {}, []]);
  // repartir d'un matin déjà joué enlève les photos prises depuis
  const done = settle(closeDay(content, meetAll(work(c, 9))).career);
  assert.ok(memoriesOf(content, done).length > 0);
  assert.deepEqual(memoriesOf(content, rewind(done, 1)), []);
});

test("rencontre : un choix trop cher est refusé, et jamais de rencontre à l'entraînement", () => {
  const c = work(start(), 1, (d) => wrong(d, "RED")), e = encounterNow(content, c)!;
  assert.deepEqual(optionsOf(content, c, e).map((o) => o.affordable), [false, true]);
  assert.throws(() => choose(content, c, e, e.choices[0]!), /choix impossible/);
  const done = settle(closeDay(content, meetAll(work(meetAll(work(start(), 1)), 9))).career);
  assert.equal(encounterNow(content, work(openDay(content, done, 1), 1)), null);
});

test("tirage : une seule rencontre par groupe, et elle change selon la partie", () => {
  const which = (seed: string) => { const c = work(meetAll(work(start({ seed }), 1)), 1); return encounterNow(content, c)!.id; };
  const all = ["A", "B", "C", "D", "E", "F", "G", "H"].map(which);
  assert.deepEqual(new Set(all), new Set(["un", "deux"]));
  assert.equal(which("A"), which("A"));
});

const settle = (c: Career, goal = 0) => (c.evening === null ? c : settleEvening(content, c, { expenses: [], souvenirs: [], goal }).career);
/** Une partie complète. */
function full(how: typeof perfect, pick: number, goal: number): Career {
  let c = newCareer(content, { level: "5e", seed: "S" });
  while (c.next_day <= 2) {
    c = openDay(content, c);
    while (c.current!.stamped.length < c.current!.pile.length) c = work(meetAll(c, pick), 1, how);
    c = closeDay(content, meetAll(c, pick)).career;
    const e = eveningOf(content, c, c.evening!);
    c = settle(c, remaining(e, { expenses: [], souvenirs: [], goal }) >= 0 ? goal : 0);
  }
  return c;
}

test("fins : elles dépendent des tampons, de l'argent et des choix", () => {
  assert.equal(outcomeOf(content, start()), null);
  assert.equal(outcomeOf(content, full(perfect, -1, 1))!.ending.id, "gagne");
  assert.equal(outcomeOf(content, full(perfect, 0, 0))!.ending.id, "ami");
  const lost = outcomeOf(content, full((d) => wrong(d, "RED"), -1, 0))!;
  assert.deepEqual([lost.ending.id, lost.epilogue], ["fin", ["il est resté"]]);
});

test("gazette : la une suit les résultats, les brèves ne se répètent pas", () => {
  const after = (how: typeof perfect) => closeDay(content, work(start(), 9, how)).career;
  assert.equal(morningOf(content, after(perfect), 2).front!.headline, "bien");
  assert.equal(morningOf(content, after((d) => wrong(d, "RED")), 2).front!.headline, "mal");
  const c = start();
  assert.equal(new Set([1, 2].flatMap((d) => morningOf(content, c, d).briefs)).size, 4);
});

test("repartir d'un jour : argent et choix d'alors, autres copies", () => {
  const end = full(perfect, 0, 1), back = rewind(end, 2);
  assert.deepEqual([back.next_day, back.history.length, back.story.tries, back.checkpoints.map((x) => x.day)], [2, 1, 1, [1]]);
  assert.equal(back.balance, end.checkpoints[1]!.balance);
  const again = openDay(content, back);
  assert.equal(again.checkpoints.length, 2);
  assert.throws(() => rewind(back, 2), /point de reprise/);
  assert.deepEqual(rewind(end, 1).story.flags, []);
  assert.ok(newCareer(content, { level: "5e", returning: true }).story.flags.includes("revenu"));
});

test("succès : compteurs gardés d'une partie à l'autre, gagnés une seule fois", () => {
  const { achievements } = AchievementsFile.parse({ version: 1, achievements: [
    { id: "serie", title: "s", text: "s", icon: "star", site_xp: 10, when: { metric: "streak", min: 3 } }, { id: "rouge", title: "r", text: "r", icon: "star", site_xp: 10, when: { metric: "caught", min: 1, code: "RED" } },
    { id: "jour", title: "j", text: "j", icon: "star", site_xp: 10, when: { metric: "strict_days", min: 1 } }, { id: "don", title: "d", text: "d", icon: "star", site_xp: 10, when: { flag: "genereux" } },
    { id: "fin", title: "f", text: "f", icon: "star", site_xp: 10, when: { ending: "gagne" } } ] });
  const all = { ...content, achievements };
  const c = work(start(), 9);
  let p = c.current!.stamped.reduce(recordStamp, newProfile());
  assert.equal(p.best_streak, 5);
  const first = unlock(all, p, c);
  assert.deepEqual(first.fresh.map((a) => a.id), ["serie", "rouge"]);
  assert.deepEqual(unlock(all, first.profile, c).fresh, []);
  p = recordEnding(recordEnding(recordDay(first.profile, closeDay(content, c).summary, true), "gagne"), "gagne");
  assert.deepEqual([p.endings, p.perfect_days, unlock(all, p, null).fresh.map((a) => a.id)], [["gagne"], 1, ["jour", "fin"]]);
  assert.equal(recordStamp(p, { ...c.current!.stamped[0]!, correct: false }).streak, 0);
});

test("sauvegarde : profil et réglages relus, abîmés ils repartent de zéro, et tout s'efface", () => {
  const data = new Map<string, string>();
  const store = createStore(() => ({ getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v), removeItem: (k) => void data.delete(k) }));
  assert.deepEqual([store.loadProfile(), store.loadSettings()], [newProfile(), newSettings()]);
  store.saveProfile({ ...newProfile(), endings: ["fin"] });
  store.saveSettings({ ...newSettings(), muted: true });
  store.saveCareer(full(perfect, 0, 1));
  assert.deepEqual([store.loadProfile().endings, store.loadSettings().muted], [["fin"], true]);
  assert.deepEqual(store.loadCareer(content), full(perfect, 0, 1));
  for (const k of data.keys()) if (k.endsWith("profil")) data.set(k, "{abîmé");
  assert.deepEqual(store.loadProfile(), newProfile());
  store.clearAll();
  assert.equal(data.size, 0);
});

test("contenu livré : chaque fin et chaque succès caché est accessible", () => {
  const real = validateContent(readRawContent()).content!;
  assert.equal(real.story.endings.length, 8);
  // chaque journée garde au moins une rencontre, quels que soient les choix
  for (const d of real.directives) assert.ok(real.story.encounters.some((e) => e.day === d.day && !e.needs.length && e.min_rate === undefined), `jour ${d.day}`);
});

test("souvenirs : la planche de photos a une case par choix", () => {
  const { encounters } = StoryFile.parse(readRawContent().story);
  assert.equal(encounters.flatMap((e) => e.choices).length, COLUMNS * ROWS);
});

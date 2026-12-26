// Ce que le jeu retient : résultats, arcs, succès, réglages, scènes en cours, et une partie complète jouée par un robot.
import assert from "node:assert/strict";
import { test } from "node:test";
import { challengeId } from "../src/engine/challenges.ts";
import { isEarned, progressOf, siteXp, unlockAchievements } from "../src/engine/achievements.ts";
import { dropDraft, isOpen, newProfile, nextScene, readDraft, readProfile, recordBlocked, recordChallenge, recordScene, replayArc, resetProfile, saveDraft, type Profile } from "../src/engine/profile.ts";
import { answerLock, launch, newSession, withInvestigation, withScript, type Session, type Summary } from "../src/engine/session.ts";
import { BROKEN_KEY, ProfileStorage, SAVE_KEY, type Store } from "../src/engine/storage.ts";
import type { Scene } from "../src/schemas/index.ts";
import { allScenes, ast, content, flag, move, scene } from "./kit.ts";
import { searchAll } from "./robot.ts";

const HERO = content.casting.heroes[0]!.id, fresh = () => newProfile(content, 1), again = (p: unknown) => readProfile(content, JSON.parse(JSON.stringify(p)))!;
const ready = (s: Scene, hero = HERO): Session => answerLock(s, withInvestigation(newSession(s, hero, 1), searchAll(s)), s.unlock.answer).session;
function win(s: Scene, change: Partial<Session> = {}): Summary {
  const r = launch(s, { ...withScript(ready(s), s.solution_ast), ...change }, content.rules);
  return (r.ready && r.summary) || assert.fail(s.id);
}
const record = (p: Profile, s: Scene, change: Partial<Session> = {}) => recordScene(content, p, win(s, change));
class MemoryStore implements Store {
  data = new Map<string, string>(); full = false;
  getItem = (k: string) => this.data.get(k) ?? null;
  setItem = (k: string, v: string) => { if (this.full) throw new Error("plein"); this.data.set(k, v); };
}

test("les quatre arcs sont ouverts, les scènes d'un arc s'ouvrent une par une", () => {
  const arc = content.arcs[3]!, [one, two] = arc.scenes;
  let p = fresh();
  for (const a of content.arcs) assert.equal(isOpen(p, a, a.scenes[0]!.id), true);
  assert.equal(isOpen(p, arc, two!.id), false);
  p = record(p, one!).profile;
  assert.deepEqual([isOpen(p, arc, two!.id), nextScene(p, arc)?.id], [true, two!.id]);
});

test("rejouer une scène garde le meilleur résultat et note le progrès", () => {
  const s = scene("5e-01"), poor = record(fresh(), s, { failed_attempts: 4, hints: 3 });
  assert.deepEqual([poor.previous, poor.improved], [null, false]);
  const good = record(poor.profile, s), worse = record(good.profile, s, { failed_attempts: 4 });
  assert.deepEqual([good.previous, good.improved, worse.improved], ["C", true, false]);
  assert.deepEqual([worse.profile.scenes[s.id]!.best_points, worse.profile.scenes[s.id]!.wins, worse.profile.scenes[s.id]!.first_try], [100, 3, true]);
});

test("finir un arc, puis le rejouer sans rien perdre", () => {
  const arc = content.arcs[0]!;
  let p = fresh();
  for (const [i, s] of arc.scenes.entries()) { const r = record(p, s); p = r.profile; assert.equal(r.arc !== null, i === arc.scenes.length - 1); }
  assert.deepEqual([p.arcs[arc.id]!.finished, p.arcs[arc.id]!.best_points, nextScene(p, arc)], [1, 100, null]);
  p = unlockAchievements(content, p).profile;
  const won = p.achievements;
  assert.ok(won.includes("arc-parfait") && won.includes("heros-de-la-6e"));
  assert.equal(record(p, arc.scenes[2]!).arc, null, "refaire une scène ne refait pas toute la fin de l'arc");
  p = replayArc(p, arc.id);
  assert.deepEqual([nextScene(p, arc)?.id, isOpen(p, arc, arc.scenes[5]!.id), p.achievements], [arc.scenes[0]!.id, true, won]);
  let last;
  for (const s of arc.scenes) { last = record(p, s, { failed_attempts: 3 }); p = last.profile; }
  assert.deepEqual([last!.arc, p.arcs[arc.id]!.finished, p.arcs[arc.id]!.best_points], [{ points: 82, rank: "A", best: false }, 2, 100]);
});

test("une enquête passée ne donne pas les succès d'enquête", () => {
  const r = record(fresh(), scene("6e-01"), { skipped: true }).profile.scenes["6e-01-kiosque"]!;
  assert.deepEqual([r.lock_first_try, r.fastest_investigation, r.done], [false, null, true]);
});

test("un robot finit tout le jeu et gagne tous les succès", () => {
  let p = fresh();
  const heroes = content.casting.heroes.map((h) => h.id);
  for (const [i, s] of allScenes.entries()) {
    p = recordBlocked(p, s.id);
    p = record(p, s, { failed_attempts: 4, hints: 3 }).profile;
    p = record(p, s, { hero_id: heroes[i % heroes.length]!, seconds: { investigation: 40, workshop: 60 } }).profile;
    p = unlockAchievements(content, again(p)).profile;
  }
  // Rien ne manque une fois tout l'arc rejoué proprement.
  for (const a of content.arcs) { p = replayArc(p, a.id); for (const s of a.scenes) p = record(p, s).profile; }
  for (const s of allScenes) for (const c of s.challenges) p = recordChallenge(p, challengeId(s, c), { blocks: 5, failed_attempts: 0 } as Summary);
  p = unlockAchievements(content, p).profile;
  assert.deepEqual(content.achievements.filter((a) => !p.achievements.includes(a.id)).map((a) => a.id), []);
  assert.equal(Object.values(siteXp(content, p)).reduce((a, b) => a + b, 0), content.achievements.reduce((n, a) => n + a.site_xp, 0));
});

test("aucun succès n'est gagné d'avance, et chacun sait où il en est", () => {
  for (const a of content.achievements) {
    const { value, goal } = progressOf(content, fresh(), a);
    assert.ok(value === 0 && goal > 0 && !isEarned(content, fresh(), a), a.id);
  }
});

test("scène en cours : on la retrouve, on la jette, et une version abîmée repart du début", () => {
  const s = scene("5e-04");
  let play = withScript({ ...ready(s), hints: 2, failed_attempts: 1 }, { scripts: [{ ...s.starter_ast.scripts[0]!, body: [] }] });
  let p = again(saveDraft(fresh(), play));
  assert.deepEqual(readDraft(content, p, s), play);
  assert.equal(readDraft(content, dropDraft(p, s.id), s), null);
  assert.equal(readDraft(content, record(p, s).profile, s), null, "une scène réussie n'est plus en cours");
  const spoil = (change: (d: any) => void) => { const q = again(p); change(q.drafts[s.id]); return readDraft(content, q, s); };
  assert.equal(spoil((d) => { d.ast.scripts[0].body = [{ op: "bloc_disparu" }]; }), null);
  assert.equal(spoil((d) => { d.investigation.opened = ["indice-disparu"]; }), null);
  assert.equal(spoil((d) => { d.skipped = true; }), null, "on ne passe pas une enquête jamais faite");
  assert.equal(spoil((d) => { d.phase = "done"; }), null);
  const locked = scene("4e-06");
  play = ready(locked);
  p = saveDraft(fresh(), { ...play, ast: ast(flag("hero", move(10))) });
  assert.equal(readDraft(content, p, locked), null, "le script verrouillé du garde a disparu");
});

test("relire une sauvegarde abîmée ne perd que ce qui est abîmé", () => {
  let p = record(fresh(), scene("6e-01")).profile;
  p = { ...unlockAchievements(content, p).profile, hero_id: HERO };
  const messy = JSON.parse(JSON.stringify(p));
  messy.settings = { music: 9, sfx: 0.2, speed: 77 };
  messy.scenes["6e-01-kiosque"].best_points = "cent";
  messy.scenes["scène-d-une-autre-version"] = { done: true };
  messy.scenes.cassée = 12;
  messy.arcs = "rien";
  messy.hero_id = "inconnu";
  const q = readProfile(content, messy)!;
  assert.deepEqual([q.settings.music, q.settings.sfx, q.settings.speed], [content.rules.settings.defaults.music, 0.2, 1]);
  assert.deepEqual([q.scenes["6e-01-kiosque"]!.done, q.scenes["6e-01-kiosque"]!.best_points, q.scenes["scène-d-une-autre-version"]!.done, "cassée" in q.scenes], [true, null, true, false]);
  assert.deepEqual([q.arcs, q.hero_id, q.achievements], [{}, null, p.achievements]);
  for (const bad of [null, 3, "x", [], {}]) assert.equal(readProfile(content, bad), null);
});

test("tout effacer garde les réglages, et les succès si l'élève le veut", () => {
  const p = { ...unlockAchievements(content, record(fresh(), scene("6e-01")).profile).profile, settings: { ...fresh().settings, muted: true } };
  const kept = resetProfile(content, p, true), gone = resetProfile(content, p, false);
  assert.deepEqual([kept.scenes, kept.achievements, kept.settings.muted], [{}, p.achievements, true]);
  assert.deepEqual([gone.achievements, gone.settings.muted], [[], true]);
});

test("stockage : aller-retour, fichier illisible mis de côté, navigateur qui refuse", () => {
  const store = new MemoryStore(), disk = new ProfileStorage(content, store, () => 5);
  assert.equal(disk.load().status, "new");
  const p = record(fresh(), scene("6e-01")).profile;
  assert.equal(disk.save(p), true);
  assert.deepEqual(disk.load(), { profile: p, status: "loaded" });
  store.data.set(SAVE_KEY, "{cassé");
  assert.equal(disk.load().status, "replaced");
  assert.equal(store.data.get(BROKEN_KEY), "{cassé");
  store.full = true;
  assert.deepEqual([disk.save(p), disk.persistent], [false, false]);
  store.full = false;
  assert.deepEqual([disk.save(p), disk.persistent], [true, true]);
  const none = new ProfileStorage(content, null);
  assert.deepEqual([none.load().status, none.save(p), none.persistent], ["new", false, false]);
  const forbidden = new ProfileStorage(content, { getItem() { throw new Error("interdit"); }, setItem() { throw new Error("interdit"); } });
  assert.deepEqual([forbidden.load().status, forbidden.persistent], ["new", false]);
});

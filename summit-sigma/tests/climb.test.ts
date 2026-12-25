// La partie : morts et tirages, trouvailles, médailles, succès, déblocages, fantômes, aides et sauvegarde.
import assert from "node:assert/strict";
import { test } from "node:test";
import { award, isEarned, siteXp } from "../src/engine/achievements.ts";
import { Climb } from "../src/engine/climb.ts";
import type { ClimbEvent } from "../src/engine/climb.ts";
import { broughtBack, faceCleared, isCleared, medalFor, newProfile, reachable, readProfile, resetProfile, roomOf, unlocked } from "../src/engine/profile.ts";
import type { FaceRef, Profile } from "../src/engine/profile.ts";
import { readKeys, Recorder, retrace } from "../src/engine/replay.ts";
import { NO_ASSIST, rulesFor } from "../src/engine/rules.ts";
import { BROKEN_KEY, GHOST_KEY, SAVE_KEY, SaveStorage } from "../src/engine/storage.ts";
import type { Input } from "../src/engine/types.ts";
import { buildVariant } from "../src/engine/world.ts";
import { content, key, NONE, robot, RIGHT } from "./outils.ts";

const A1: FaceRef = { chapter: "val-des-multiples", face: "a" };
const fresh = (): Profile => newProfile(content);
const rooms = content.chapters.flatMap((c) => c.faces.flatMap((f) => f.rooms));
const clearAll = (p: Profile, f: FaceRef): Profile => { for (const r of content.chapters.find((c) => c.id === f.chapter)!.faces.find((x) => x.id === f.face)!.rooms) roomOf(p, r.id).clears = 1; return p; };
const types = (e: ClimbEvent[]) => e.map((x) => x.type);
/** Franchit la salle en cours avec les touches du robot (celles de la fraise si on la veut). */
function robotClears(c: Climb, berry?: string): ClimbEvent[] {
  const id = c.room.variants[c.variant]!.id, m = berry ? robot.collectibles[berry]!.variants : robot.rooms[c.room.id]!.variants, out: ClimbEvent[] = [], start = c.index;
  // On lâche tout une image, comme un joueur qui repose ses mains.
  c.tick(NONE);
  for (const i of readKeys(m.find((v) => v.id === id)!.keys)!) { if (c.index !== start || c.phase !== "climbing") break; out.push(...c.tick(i)); }
  return out;
}
/** Meurt dans la salle en cours : le robot joue les touches d'un autre tirage, ou court devant lui. */
function die(c: Climb): ClimbEvent[] {
  const out: ClimbEvent[] = [];
  c.tick(NONE); out.push(...c.tick(key({ h: -1 })), ...c.retry());
  assert.equal(c.phase, "dying");
  while (c.phase === "dying") out.push(...c.tick(NONE));
  return out;
}

test("le robot monte les huit faces d'une traite avec le moteur de partie, sans mourir", () => {
  const p = fresh();
  for (const ch of content.chapters) for (const face of ["a", "b"] as const) {
    const at = { chapter: ch.id, face };
    for (const b of content.collectibles.filter((x) => ch.faces.some((f) => f.rooms.some((r) => r.id === x.room)))) if (face === "b" && !p.collectibles.includes(b.id)) p.collectibles.push(b.id);
    const c = new Climb(content, p, at);
    let last: ClimbEvent[] = [];
    while (c.phase !== "done") { const i = c.index; last = robotClears(c); assert.ok(c.index > i || (c.phase as string) === "done", `bloqué dans ${c.room.id}`); }
    assert.equal(c.deaths, 0); assert.ok(faceCleared(content, p, at));
    assert.ok(types(last).includes("face-cleared"));
  }
  for (const id of ["sommet-atteint", "ligne-parfaite", "quatre-reciproques", "zero-dash-gaspille", "minute", "vingt-or", "oreille-absolue", "bon-signe", "dans-le-bon-sens", "proportion-gardee"]) assert.ok(p.achievements.includes(id), id);
  assert.ok(!p.achievements.includes("mort-douce"));
  assert.equal(p.resume, null);
});

test("mort : on repart en moins d'une demi-seconde, au début de l'écran, avec les nombres suivants", () => {
  const p = fresh(); clearAll(p, A1);
  const c = new Climb(content, p, A1, "c1-a2"), n = c.room.variants.length, seen = [c.variant];
  c.tick(RIGHT); c.retry();
  assert.ok(c.wait <= 30); assert.equal(c.phase, "dying");
  let wait = 0; while (c.phase === "dying") { c.tick(NONE); wait++; }
  assert.ok(wait <= 30); assert.equal(c.state.t, 0); assert.equal(c.state.x, c.world.spawn.x);
  seen.push(c.variant);
  for (let i = 0; i < n - 1; i++) { die(c); seen.push(c.variant); }
  assert.deepEqual(seen, [...Array(n).keys(), 0]);
  assert.equal(c.deaths, n); assert.equal(p.totals.deaths, n); assert.equal(roomOf(p, "c1-a2").deaths, n);
});

test("recommencer avant le premier geste ne compte pas ; tenir une touche pendant la mort non plus", () => {
  const c = new Climb(content, fresh(), A1);
  for (let i = 0; i < 100; i++) c.tick(NONE);
  assert.deepEqual(c.retry(), []); assert.equal(c.deaths, 0);
  c.tick(RIGHT); c.retry();
  while (c.phase === "dying") c.tick(key({ jump: true }));
  for (let i = 0; i < 20; i++) c.tick(key({ jump: true }));
  assert.equal(c.state.t, 0, "le saut resté enfoncé ne lance pas le temps");
});

test("le tirage est retenu d'une visite à l'autre", () => {
  const p = clearAll(fresh(), A1), c = new Climb(content, p, A1, "c1-a3");
  die(c);
  assert.equal(new Climb(content, readProfile(content, JSON.parse(JSON.stringify(p)))!, A1, "c1-a3").variant, 1);
});

test("fraise : gagnée seulement si l'on sort vivant", () => {
  const p = clearAll(fresh(), A1), b = content.collectibles.find((x) => x.id === "un")!, c = new Climb(content, p, A1, b.room);
  c.tick(NONE);
  const keys = readKeys(robot.collectibles.un!.variants[c.variant]!.keys)!;
  for (const i of keys) { c.tick(i); if (c.state.berry === "held") break; }
  assert.equal(c.state.berry, "held");
  c.retry(); while (c.phase === "dying") c.tick(NONE);
  assert.deepEqual(p.collectibles, []); assert.equal(c.state.berry, "there");
  c.variant = 0;
  const again = robotClears(new Climb(content, p, A1, b.room), "un");
  assert.deepEqual(again.flatMap((e) => (e.type === "room-cleared" ? [e.result.berry] : [])), [{ id: "un", first: true }]);
  assert.deepEqual(p.collectibles, ["un"]);
});

test("les 25 trouvailles se rapportent dans une vraie partie", () => {
  const p = fresh();
  for (const c of content.chapters) for (const f of ["a", "b"] as const) clearAll(p, { chapter: c.id, face: f });
  p.collectibles = content.collectibles.map((b) => b.id);
  const q = structuredClone(p);
  for (const b of content.collectibles) {
    const ch = content.chapters.find((c) => c.faces.some((f) => f.rooms.some((r) => r.id === b.room)))!, f = ch.faces.find((x) => x.rooms.some((r) => r.id === b.room))!;
    const got = robotClears(new Climb(content, q, { chapter: ch.id, face: f.id }, b.room), b.id).some((e) => e.type === "room-cleared" && e.result.berry?.id === b.id);
    assert.ok(got, b.id);
  }
});

test("médailles : seulement sans aide, et la meilleure reste", () => {
  const r = rooms[0]!;
  assert.deepEqual([r.medals.sigma, r.medals.or, r.medals.argent, 99].map((s) => medalFor(r, Math.floor(s * 60))), ["sigma", "or", "argent", null]);
  const p = fresh(); p.settings.assist["reveal-maths"] = true;
  robotClears(new Climb(content, p, A1));
  assert.ok(isCleared(p, "c1-a1")); assert.equal(p.rooms["c1-a1"]!.medal, null); assert.equal(p.rooms["c1-a1"]!.best_frames, null);
  p.settings.assist = { ...NO_ASSIST };
  robotClears(new Climb(content, p, A1));
  assert.equal(p.rooms["c1-a1"]!.medal, "sigma");
});

test("fantôme : les touches gardées redonnent le même trajet, à l'image près", () => {
  const p = fresh(), c = new Climb(content, p, A1), room = c.room, trail: { x: number; y: number }[] = [];
  c.tick(NONE);
  let record = null;
  for (const i of readKeys(robot.rooms[room.id]!.variants[0]!.keys)!) { const s = c.state, e = c.tick(i); trail.push({ x: s.x, y: s.y }); for (const x of e) if (x.type === "room-cleared") record = x.result.record; }
  assert.ok(record);
  const w = buildVariant(room, room.variants.find((v) => v.id === record.variant)!, rulesFor(content.physics, record.profile, NO_ASSIST));
  assert.deepEqual(retrace(w, record)!.map(({ x, y }) => ({ x, y })), trail);
  assert.ok(record.keys.length < 400);
  assert.equal(retrace(w, { ...record, engine: 0 }), null);
  assert.equal(retrace(w, { ...record, keys: "??" }), null);
});

test("touches : écrire puis relire ne change rien, pour les 72 combinaisons", () => {
  const all: Input[] = [];
  for (const h of [-1, 0, 1] as const) for (const v of [-1, 0, 1] as const) for (const jump of [false, true]) for (const dash of [false, true]) for (const grab of [false, true]) for (let i = 0; i < 40; i += 13) all.push({ h, v, jump, dash, grab });
  const r = new Recorder(); for (const i of [...all, ...Array(80).fill(NONE)]) r.add(i);
  assert.deepEqual(readKeys(r.keys), [...all, ...Array(80).fill(NONE)]);
});

test("aides : dash en plus, dash infini, invulnérable, nombres fixes ; elles se voient dans le bilan", () => {
  const p = fresh(); Object.assign(p.settings.assist, { "extra-dash": true, invulnerable: true, "freeze-numbers": true });
  clearAll(p, A1);
  const c = new Climb(content, p, A1, "c1-a2");
  assert.equal(c.state.dashes, c.room.dashes + 1);
  const v = c.variant; die(c); assert.equal(c.variant, v);
  // Une chute, invulnérable : retour au départ sans mort comptée.
  const before = c.deaths; c.tick(NONE); c.tick(RIGHT); c.state.y = 400; c.tick(NONE);
  assert.equal(c.phase, "dying"); assert.equal(c.deaths, before); assert.ok(c.assisted);
  // Un réglage changé en pleine salle vaut tout de suite.
  while (c.phase === "dying") c.tick(NONE);
  p.settings.assist["infinite-dash"] = true; c.refresh();
  assert.ok(c.world.rules.infinite_dash);
});

test("indices : après quelques morts, plus tôt en Cordée courte, jamais d'office en Solo intégral", () => {
  const p = fresh(), c = new Climb(content, p, A1), after = content.physics.profiles.map((x) => x.reveal_after_deaths);
  for (const x of content.physics.profiles) {
    p.settings.difficulty = x.id; c.deaths_here = 0; assert.ok(!c.hints, x.id);
    if (x.reveal_after_deaths === null) { c.deaths_here = 500; assert.ok(!c.hints, x.id); continue; }
    c.deaths_here = x.reveal_after_deaths - 1; assert.ok(!c.hints, x.id); c.deaths_here++; assert.ok(c.hints, x.id);
  }
  assert.ok(after.includes(null) && after.some((n) => n !== null));
});

test("déblocages : salle après salle, chapitre après chapitre, et les faces B avec des trouvailles", () => {
  const p = fresh(), B1: FaceRef = { chapter: A1.chapter, face: "b" }, A2: FaceRef = { chapter: "neves-du-signe", face: "a" }, rule = (f: FaceRef) => content.chapters.find((c) => c.id === f.chapter)!.faces.find((x) => x.id === f.face)!.unlock;
  assert.equal(reachable(content, p, A1).length, 1); assert.equal(reachable(content, p, A2).length, 0);
  assert.throws(() => new Climb(content, p, A1, "c1-a4"), /fermée/); assert.throws(() => new Climb(content, p, A2), /fermée/);
  roomOf(p, "c1-a1").clears = 1; assert.equal(reachable(content, p, A1).length, 2);
  clearAll(p, A1);
  assert.ok(unlocked(content, p, rule(A2))); assert.ok(!unlocked(content, p, rule(B1)));
  p.collectibles.push(content.collectibles.find((b) => b.room.startsWith("c1-a"))!.id);
  assert.ok(unlocked(content, p, rule(B1)));
});

test("succès : chacun s'obtient, aucun n'est donné au départ, et l'XP ne compte qu'une fois", () => {
  const p = fresh();
  for (const a of content.achievements) assert.ok(!isEarned(content, p, a), a.id);
  for (const c of content.chapters) for (const f of c.faces) { clearAll(p, { chapter: c.id, face: f.id }); p.faces[`${c.id}/${f.id}`] = { frames: 60, deaths: 0, dashes: 1 }; }
  for (const r of rooms) Object.assign(roomOf(p, r.id), { medal: "sigma", mastered: true, no_dash: true, tenacity: 40 });
  p.totals.deaths = 100; p.collectibles = content.collectibles.map((b) => b.id);
  for (const m of ["pulse", "sign", "vector", "ratio", "mirror", "charge"]) p.streaks[m] = { rooms: [], best: 9 };
  assert.equal(award(content, p).length, content.achievements.length);
  assert.equal(award(content, p).length, 0);
  assert.equal(Object.values(siteXp(content, p)).reduce((a, b) => a + b, 0), content.achievements.reduce((n, a) => n + a.site_xp, 0));
});

test("succès d'une traite : pas en partant du milieu, pas avec une aide", () => {
  const perfect = content.achievements.find((a) => a.id === "ligne-parfaite")!, p = fresh(), base = { ...A1, frames: 999999, deaths: 0, dashes: 9 };
  assert.ok(isEarned(content, p, perfect, { ...base, full: true, assisted: false }));
  assert.ok(!isEarned(content, p, perfect, { ...base, full: false, assisted: false }));
  assert.ok(!isEarned(content, p, perfect, { ...base, full: true, assisted: true }));
});

test("« Comprendre » : tous les tirages d'une salle à la suite ; une mort efface la série", () => {
  const p = clearAll(fresh(), A1), id = "c1-a2", n = rooms.find((r) => r.id === id)!.variants.length;
  const once = () => { const c = new Climb(content, p, A1, id); robotClears(c); };
  once(); die(new Climb(content, p, A1, id)); assert.deepEqual(p.rooms[id]!.streak, []);
  for (let i = 0; i < n; i++) { assert.ok(!p.rooms[id]!.mastered); once(); }
  assert.ok(p.rooms[id]!.mastered); assert.ok(p.achievements.includes("comprendre"));
});

// ── Sauvegarde ───────────────────────────────────────────────────────────────

const memory = (data: Record<string, string> = {}, full = false) => ({ data, getItem: (k: string) => data[k] ?? null, setItem: (k: string, v: string) => { if (full) throw new Error("plein"); data[k] = v; }, removeItem: (k: string) => { delete data[k]; } });

test("sauvegarde : aller et retour, à l'identique", () => {
  const p = fresh(), store = memory(); robotClears(new Climb(content, p, A1));
  p.settings.music_volume = 0.25; p.settings.reduced_motion = "on";
  const s = new SaveStorage(content, store);
  assert.equal(s.load().status, "new"); assert.ok(s.save(p));
  const again = new SaveStorage(content, store).load();
  assert.equal(again.status, "loaded"); assert.deepEqual(again.profile, p);
});

test("sauvegarde abîmée : le reste est gardé ; illisible : mise de côté", () => {
  const p = fresh(); p.achievements = ["premier-pas"]; roomOf(p, "c1-a1").clears = 3;
  const bad = JSON.parse(JSON.stringify(p)); bad.settings.music_volume = "fort"; bad.settings.difficulty = "impossible"; bad.rooms["c1-a1"].deaths = -4; bad.rooms["c1-a2"] = "cassée"; bad.totals = null; delete bad.streaks; bad.nouveau = 1;
  const r = readProfile(content, bad)!;
  assert.equal(r.settings.music_volume, 0.7); assert.equal(r.settings.difficulty, "alpiniste"); assert.equal(r.rooms["c1-a1"]!.clears, 3); assert.equal(r.rooms["c1-a1"]!.deaths, 0); assert.deepEqual(r.achievements, ["premier-pas"]);
  const store = memory({ [SAVE_KEY]: "{oups" }), l = new SaveStorage(content, store).load();
  assert.equal(l.status, "replaced"); assert.equal(store.data[BROKEN_KEY], "{oups");
});

test("mémoire interdite ou pleine : le jeu continue, et le dit", () => {
  const none = new SaveStorage(content, null); assert.equal(none.load().status, "new"); assert.ok(!none.save(fresh())); assert.ok(!none.persistent);
  const full = new SaveStorage(content, memory({}, true)); full.load(); assert.ok(!full.save(fresh())); assert.ok(!full.persistent);
});

test("fantômes rangés à part ; effacer la partie peut garder les succès", () => {
  const store = memory(), s = new SaveStorage(content, store), g = { engine: 1, variant: "a", profile: "alpiniste", held: 0, keys: "B5" };
  s.saveGhost("c1-a1", g); assert.deepEqual(new SaveStorage(content, store).ghost("c1-a1"), g);
  store.data[GHOST_KEY] = '{"c1-a1":{"engine":"x"}}'; assert.equal(new SaveStorage(content, store).ghost("c1-a1"), null);
  s.clearGhosts(); assert.equal(store.data[GHOST_KEY], undefined);
  const p = fresh(); p.achievements = ["premier-pas"]; p.collectibles = ["un"]; p.settings.sfx_volume = 0.1; roomOf(p, "c1-a1").clears = 1;
  const kept = resetProfile(content, p, true), gone = resetProfile(content, p, false);
  assert.deepEqual([kept.achievements, kept.collectibles, kept.settings.sfx_volume, isCleared(kept, "c1-a1")], [["premier-pas"], [], 0.1, false]);
  assert.deepEqual(gone.achievements, []); assert.equal(broughtBack(content, gone).length, 0);
});

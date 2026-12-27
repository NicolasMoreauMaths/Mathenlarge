import assert from "node:assert/strict";
import { test } from "node:test";
import { progressOf } from "../src/engine/achievements.ts";
import { exchange, openCapsule, ownedCount } from "../src/engine/capsules.ts";
import { applyEnd, applyRound, configFrom, dailyRun, dayOf, freshAvatars, newProfile, readProfile, resetProfile, reward, wearAvatar } from "../src/engine/profile.ts";
import type { Profile } from "../src/engine/profile.ts";
import { give } from "../src/engine/friendship.ts";
import { monthNextTo, monthWeeks, stampArt, stampCount, stampOf, undatedStamps } from "../src/engine/stamps.ts";
import type { Condition } from "../src/schemas/achievements.ts";
import { startRun } from "../src/engine/run.ts";
import type { EndRecord, RoundRecord, RunConfig } from "../src/engine/run.ts";
import { BROKEN_KEY, ProfileStorage, SAVE_KEY } from "../src/engine/storage.ts";
import type { Store } from "../src/engine/storage.ts";
import { Game, config, content } from "./bot.ts";

const { capsules } = content.rules;
const fresh = (over: Partial<Profile> = {}): Profile => ({ ...newProfile(content, 1), ...over });

/** Joue une partie et la range dans le profil, comme le fera l'interface. */
function play(profile: Profile, over: Partial<RunConfig>, right = (_: { round: number }) => true) {
  const g = new Game(startRun(content, config(over))).finish(right);
  const unlocked: string[] = [];
  let p = profile, record = false;
  for (const e of g.effects) {
    if (e.type !== "round" && e.type !== "end") continue;
    const next = e.type === "round" ? applyRound(content, p, e) : applyEnd(content, p, e);
    p = next.profile; record ||= next.record;
    unlocked.push(...next.unlocked.map((a) => a.id));
  }
  return { p, unlocked, record, g };
}
const allBut = (n: number) => Object.fromEntries(content.collectibles.slice(n).map((c) => [c.id, 1]));
const BRONZE = content.rules.mastery[0]!;
const daily = (p: Profile, day: string) => dailyRun(p, day, "4e", content.rules.daily_difficulty);

// ── Capsules ─────────────────────────────────────────────────────────────────

test("sans assez de jetons, pas de capsule", () => {
  assert.equal(openCapsule(content, fresh({ tokens: capsules.price_tokens - 1 })), null);
});

test("un nouveau bibelot rejoint la collection, un doublon devient des points", () => {
  const first = openCapsule(content, fresh({ tokens: 8 }))!;
  assert.deepEqual([first.opened.duplicate, first.opened.points, first.profile.tokens, ownedCount(content, first.profile)], [false, 0, 0, 1]);
  const again = openCapsule(content, fresh({ tokens: 8, collection: allBut(0) }))!;
  assert.equal(again.opened.duplicate, true);
  assert.equal(again.profile.points, again.opened.item.duplicate_points);
  assert.equal(again.profile.collection[again.opened.item.id], 2);
  assert.equal(again.profile.stats.duplicates, 1);
});

test("les raretés sortent dans les proportions prévues", () => {
  let p = fresh({ tokens: 8 * 20000 });
  const count: Record<string, number> = {};
  for (let i = 0; i < 20000; i++) { const o = openCapsule(content, p)!; p = { ...o.profile, collection: {} }; count[o.opened.item.rarity] = (count[o.opened.item.rarity] ?? 0) + 1; }
  const total = content.collectibles.reduce<number>((s, c) => s + (c.capsule_weight ?? 0), 0);
  for (const rarity of Object.keys(capsules.exchange_points)) {
    const expected = content.collectibles.filter((c) => c.rarity === rarity).reduce((s, c) => s + (c.capsule_weight ?? 0), 0) / total;
    assert.ok(Math.abs(count[rarity]! / 20000 - expected) < 0.015, rarity);
  }
});

test("recharger la page ne change pas la capsule suivante", () => {
  const p = fresh({ tokens: 16 });
  const reloaded = readProfile(content, JSON.parse(JSON.stringify(p)), 999)!;
  assert.equal(openCapsule(content, p)!.opened.item.id, openCapsule(content, reloaded)!.opened.item.id);
});

test("échange : il faut les points, et un bibelot qui manque", () => {
  const item = content.collectibles[0]!, price = capsules.exchange_points[item.rarity];
  assert.equal(exchange(content, fresh({ points: price - 1 }), item.id), null);
  assert.equal(exchange(content, fresh({ points: price, collection: { [item.id]: 1 } }), item.id), null);
  const p = exchange(content, fresh({ points: price + 3 }), item.id)!;
  assert.deepEqual([p.points, p.collection[item.id]], [3, 1]);
});

test("sauvegarde incomplète : chaque compteur garde son propre contenu", () => {
  const p = readProfile(content, { version: 1, stats: { rounds: 0 } }, 1)!;
  const { p: after, unlocked } = play(p, {});
  assert.equal(Object.keys(after.stats.bosses_beaten).length, 1);
  assert.deepEqual(Object.keys(after.collection), ["trophee-tata-tartine-normal"]);
  assert.ok(!unlocked.includes("patron-du-boss") && !unlocked.includes("boss-au-petit-dejeuner"));
});

// ── Progression et succès ────────────────────────────────────────────────────

test("un chapitre sans faute : jetons, statistiques et succès", () => {
  const { p, unlocked } = play(fresh(), {});
  assert.equal(p.stats.wins, 13);
  assert.equal(p.stats.characters["tata-tartine"]!.won, 13);
  assert.deepEqual(p.stats.bosses_beaten, { [content.characters[0]!.boss_microgame_id]: 1 });
  for (const id of ["zero-bavure", "premier-trophee", "echauffement", "reflexe-eclair"]) assert.ok(unlocked.includes(id), id);
  const rewards = content.achievements.filter((a) => unlocked.includes(a.id)).reduce((s, a) => s + a.reward_tokens, 0);
  const found = Object.values(p.stats.microgames).filter((m) => m.won > 0).length;
  assert.equal(p.tokens, 12 * capsules.tokens_per_success + capsules.tokens_per_boss + rewards + found * BRONZE.tokens);
});

test("un succès n'est payé qu'une fois", () => {
  const one = play(fresh(), {});
  assert.ok(!play(one.p, { seed: "encore" }).unlocked.includes("zero-bavure"));
});

test("s'entraîner sur un boss ne rapporte ni butin de boss ni succès de boss", () => {
  const { p } = play(fresh(), { mode: "training", target: { kind: "microgame", id: content.characters[0]!.boss_microgame_id } });
  assert.deepEqual(p.stats.bosses_beaten, {});
  const rewards = content.achievements.filter((a) => p.achievements.includes(a.id)).reduce((s, a) => s + a.reward_tokens, 0);
  // Dix réussites du même mini-jeu : la médaille de bronze, puis celle d'argent.
  const medals = content.rules.mastery.filter((m) => m.wins <= 10).reduce((s, m) => s + m.tokens, 0);
  assert.equal(p.tokens - rewards - medals, 10 * capsules.tokens_per_success);
  assert.deepEqual(p.collection, {}, "aucun trophée");
});

const ROUND: RoundRecord = { type: "round", mode: "mixtape", day: null, level: "3e", player: 0, round: 1, character_id: "tata-tartine", microgame_id: "x", is_boss: false, guests: [], won: true, timeout: false, perfect: true, time_left_ratio: 0.2, pace: 1, streak: 1, points: 1, lives_left: 3, modifiers: [], difficulty: "normal", pranks: [], house: null };
const END: EndRecord = { type: "end", difficulty: "normal", mode: "mixtape", day: null, target: { kind: "all" }, outcome: "lost", scores: [500], rounds: 9, flawless: false, winner: null };

/** Remplit une condition en jouant, à partir d'un profil neuf. */
function fulfil(k: Condition): Profile {
    const bosses = content.microgames.filter((m) => m.is_boss);
    let p = fresh();
    const round = (over: Partial<RoundRecord>) => { p = applyRound(content, p, { ...ROUND, ...over }).profile; };
    switch (k.type) {
      case "tempo_reached": round({ pace: k.mult }); break;
      case "perfect_run": p = applyEnd(content, p, { ...END, mode: k.mode, outcome: "won", flawless: true }).profile; break;
      case "streak": round({ streak: k.count }); break;
      case "bosses_beaten": case "boss_perfect": for (const b of bosses.slice(0, k.count)) round({ is_boss: true, microgame_id: b.id }); break;
      case "fast_answers": for (let i = 0; i < k.count; i++) round({ time_left_ratio: k.time_left_ratio + 0.01 }); break;
      case "collection_count": p = reward(content, fresh({ collection: Object.fromEntries(content.collectibles.slice(0, k.count).map((c) => [c.id, 1])) })).profile; break;
      case "collection_complete": p = reward(content, fresh({ collection: allBut(0) })).profile; break;
      case "duplicates": p.stats.duplicates = k.count; p = reward(content, p).profile; break;
      case "survival_rounds": round({ round: k.count }); break;
      case "mechanic_wins": { const mg = content.microgames.find((m) => m.mechanic_type === k.mechanic)!; for (let i = 0; i < k.count; i++) round({ microgame_id: mg.id }); break; }
      case "modifier_run": round({ is_boss: true, modifiers: [k.modifier_id] }); break;
      case "relay_played": for (let i = 0; i < k.count; i++) p = applyEnd(content, p, { ...END, mode: "relay", outcome: "done", scores: [1, 2], winner: 1 }).profile; break;
      case "boss_beaten": round({ is_boss: true, microgame_id: k.microgame_id }); break;
      case "daily_days": for (let i = 0; i < k.count; i++) p = play(p, daily(p, `2026-12-${10 + i}`)).p; break;
      case "stamps": { const { wins } = content.rules.stamps.find((g) => g.id === k.grade)!; for (let i = 0; i < k.count; i++) p = play(p, daily(p, dayOf(new Date(2026, 8, 1 + i))), (s) => s.round <= wins).p; break; }
      case "crowns": for (const c of content.characters.slice(0, k.count)) p = applyEnd(content, p, { ...END, mode: "story", outcome: "won", target: { kind: "character", id: c.id }, difficulty: k.difficulty }).profile; break;
      case "gold_characters": for (const c of content.characters.slice(0, k.count)) {
        for (const m of content.microgames.filter((x) => x.character_id === c.id && !x.is_boss)) round({ microgame_id: m.id, character_id: c.id });
        p = applyEnd(content, p, { ...END, mode: "story", outcome: "won", target: { kind: "character", id: c.id }, difficulty: content.rules.difficulties.at(-1)!.id }).profile;
      } break;
      case "games_found": for (const m of content.microgames.slice(0, k.count)) round({ microgame_id: m.id }); break;
      case "medals": for (const m of content.microgames.slice(0, k.count)) for (let i = 0; i < content.rules.mastery.find((x) => x.id === k.medal)!.wins; i++) round({ microgame_id: m.id }); break;
      case "pranks_survived": for (let i = 0; i < k.count; i++) round({ pranks: [content.pranks[0]!.id] }); break;
      case "free_rounds": round({ mode: "free", round: k.count }); break;
      case "friends": case "friend_of": {
        const { points } = content.rules.friendship.levels[k.level - 1]!, ids = k.type === "friend_of" ? [k.character_id] : content.characters.slice(0, k.count).map((c) => c.id);
        p = reward(content, fresh({ friendship: Object.fromEntries(ids.map((id) => [id, points])) })).profile;
      } break;
      case "gifts": {
        const item = content.collectibles[0]!.id, given = give(content, fresh({ collection: { [item]: k.count + 1 } }), content.characters[0]!.id, item)!;
        p = reward(content, given.profile).profile;
      } break;
      case "last_life_boss": round({ is_boss: true, lives_left: 1 }); break;
    }
    return p;
}

test("chacun des succès peut se débloquer", () => {
  for (const a of content.achievements) {
    assert.ok(fulfil(a.condition).achievements.includes(a.id), a.id);
    const { value, goal } = progressOf(content, fresh(), a);
    assert.ok(value < goal, `${a.id} déjà acquis au départ`);
  }
});

// ── Avatars et tampons ───────────────────────────────────────────────────────

test("chacun des avatars se porte dès le début, ou se gagne en jouant", () => {
  for (const a of content.avatars) {
    const locked = fresh();
    if (!a.condition) { assert.equal(wearAvatar(content, locked, a.id).avatar, a.id); continue; }
    assert.equal(wearAvatar(content, locked, a.id).avatar, locked.avatar, `${a.id} se porte sans être gagné`);
    const p = fulfil(a.condition);
    assert.ok(p.avatars.includes(a.id), a.id);
    assert.equal(wearAvatar(content, p, a.id).avatar, a.id);
  }
});

test("un avatar gagné s'annonce une seule fois et reste acquis", () => {
  const grade = content.rules.stamps[0]!, p = fresh();
  const g = new Game(startRun(content, config(daily(p, "2026-12-24")))).finish((s) => s.round <= grade.wins);
  let q = p; const won: string[] = [];
  for (const e of g.effects) if (e.type === "round" || e.type === "end") { const n = e.type === "round" ? applyRound(content, q, e) : applyEnd(content, q, e); q = n.profile; won.push(...n.avatars.map((a) => a.id)); }
  assert.equal(new Set(won).size, won.length);
  assert.ok(won.includes(content.avatars.find((a) => a.condition?.type === "stamps")!.id));
  assert.equal(reward(content, q).avatars.length, 0);
  // Recommencer en gardant sa collection garde aussi le carnet et les avatars.
  const kept = resetProfile(content, { ...q, avatar: won[0]! }, true, 3), all = resetProfile(content, q, false, 3);
  assert.deepEqual([kept.avatar, kept.avatars, kept.days, kept.daily_days], [won[0], q.avatars, q.days, 1]);
  assert.deepEqual([all.avatar, all.avatars, all.days], [content.avatars[0]!.id, [], {}]);
});

test("carnet : le tampon suit le nombre de réussites, à la date du défi", () => {
  for (const [i, g] of content.rules.stamps.entries()) {
    const day = `2026-11-0${i + 1}`, at = (n: number) => play(fresh(), daily(fresh(), day), (s) => s.round <= n).p;
    assert.equal(stampOf(content, at(g.wins), day)!.id, g.id);
    assert.notEqual(stampOf(content, at(g.wins - 1), day)?.id, g.id);
  }
  // Un défi terminé sans assez de réussites reste noté, sans tampon. S'entraîner ensuite n'y change rien.
  const day = "2026-11-09", low = play(fresh(), daily(fresh(), day), () => false).p;
  assert.deepEqual([stampOf(content, low, day), low.days[day]!.wins, stampCount(content, low)], [null, 0, 0]);
  assert.deepEqual(play(low, daily(low, day)).p.days, low.days);
});

test("une sauvegarde d'avant le carnet ne perd rien : chaque défi terminé compte pour un tampon", () => {
  const day = "2026-12-20", now = play(fresh(), daily(fresh(), day)).p;
  const { days: _, avatar: __, avatars: ___, avatars_seen: ____, ...old } = { ...now, daily_days: 7 };
  const p = readProfile(content, JSON.parse(JSON.stringify(old)), 1)!;
  assert.deepEqual([p.days, undatedStamps(p), stampCount(content, p)], [now.days, 6, 7]);
  assert.deepEqual([p.tokens, p.achievements, p.best, p.stats, p.collection], [now.tokens, now.achievements, now.best, now.stats, now.collection]);
  // Les avatars déjà mérités l'attendent dans son profil.
  assert.ok(p.avatars.length >= 3);
  assert.deepEqual(freshAvatars(p), p.avatars);
  // Relire une deuxième fois ne recompte rien.
  assert.deepEqual(readProfile(content, JSON.parse(JSON.stringify(p)), 1), p);
});

test("un avatar inconnu ou pas gagné dans la sauvegarde redevient celui du départ", () => {
  const locked = content.avatars.find((a) => a.condition)!;
  for (const avatar of [locked.id, "nimporte-quoi", 12]) assert.equal(readProfile(content, { ...fresh(), avatar }, 1)!.avatar, content.avatars[0]!.id);
});

test("calendrier : les semaines commencent le lundi, et le dessin change chaque jour", () => {
  const dec = monthWeeks("2026-12");
  assert.deepEqual([dec.length, dec[0]!.slice(0, 2), dec.flat().filter(Boolean).length], [5, [null, "2026-12-01"], 31]);
  assert.equal(monthWeeks("2027-02").length, 4);
  assert.deepEqual([monthNextTo("2026-12", 1), monthNextTo("2026-01", -1)], ["2027-01", "2025-12"]);
  const days = [...dec, ...monthWeeks("2027-01")].flat().filter((d) => d !== null);
  days.slice(1).forEach((d, i) => assert.notEqual(stampArt(content, d), stampArt(content, days[i]!)));
});

test("record : il faut battre un score existant", () => {
  const first = applyEnd(content, fresh(), END);
  assert.deepEqual([first.record, first.tokens, first.profile.best.mixtape], [false, 0, 500]);
  const lower = applyEnd(content, first.profile, { ...END, scores: [400] });
  assert.deepEqual([lower.record, lower.profile.best.mixtape], [false, 500]);
  const better = applyEnd(content, lower.profile, { ...END, scores: [501] });
  assert.deepEqual([better.record, better.tokens], [true, capsules.tokens_per_record]);
});

test("l'annonce longue n'apparaît que la première fois", () => {
  const run = (seen: string[]) => startRun(content, { ...configFrom(fresh(), { mode: "story", target: { kind: "character", id: "tata-tartine" }, seed: "z", modifiers: [], level: "3e", difficulty: "normal" }), seen }).state.stage.total!;
  assert.ok(run([]) > run(content.microgames.map((m) => m.id)));
});

// ── Sauvegarde ───────────────────────────────────────────────────────────────

const memory = (data: Record<string, string> = {}): Store & { data: Record<string, string> } => ({
  data, getItem: (k) => data[k] ?? null, setItem: (k, v) => { data[k] = v; }, removeItem: (k) => { delete data[k]; },
});

test("aller-retour complet de la sauvegarde", () => {
  const store = memory(), s = new ProfileStorage(content, store, () => 5);
  assert.equal(s.load().status, "new");
  const { p } = play(fresh({ level: "5e" }), {});
  assert.equal(s.save(p), true);
  assert.deepEqual(s.load(), { profile: p, status: "loaded" });
});

test("une donnée abîmée ne perd qu'elle-même", () => {
  const { p } = play(fresh({ level: "5e" }), {});
  const bad = JSON.parse(JSON.stringify(p));
  bad.tokens = -4; bad.settings.tempo_cap = "warp"; bad.settings.music_volume = "fort"; bad.stats.speed = [1]; delete bad.points;
  const read = readProfile(content, bad, 1)!;
  assert.deepEqual([read.tokens, read.points, read.settings.tempo_cap, read.settings.music_volume, read.level], [0, 0, "libre", 0.6, "5e"]);
  assert.deepEqual(read.stats.speed, Array(10).fill(0));
  assert.equal(read.stats.wins, p.stats.wins);
  assert.deepEqual(read.achievements, p.achievements);
});

test("une sauvegarde illisible est mise de côté, pas détruite", () => {
  for (const text of ["{oups", '"x"', '{"version":99}']) {
    const store = memory({ [SAVE_KEY]: text });
    assert.equal(new ProfileStorage(content, store).load().status, "replaced");
    assert.equal(store.data[BROKEN_KEY], text);
  }
});

test("stockage interdit ou plein : le jeu continue et le dit", () => {
  const no = () => { throw new Error("refusé"); };
  const s = new ProfileStorage(content, { getItem: no, setItem: no, removeItem: no });
  assert.equal(s.load().status, "new");
  assert.equal(s.save(fresh()), false);
  assert.equal(s.persistent, false);
  assert.equal(new ProfileStorage(content, null).persistent, false);
});

test("réinitialiser : tout part sauf les réglages, et la collection si on la garde", () => {
  const base = play(fresh({ level: "4e", collection: allBut(0), points: 30 }), {}).p;
  base.settings.muted = true;
  const all = resetProfile(content, base, false, 9);
  assert.deepEqual([all.tokens, all.points, all.collection, all.achievements, all.stats.wins, all.settings.muted, all.level], [0, 0, {}, [], 0, true, "4e"]);
  const kept = resetProfile(content, base, true, 9);
  assert.deepEqual([kept.tokens, kept.points, ownedCount(content, kept)], [0, 30, content.collectibles.length]);
  // Les succès de collection gardés ne paient pas une deuxième fois ; ceux de jeu repartent à zéro.
  assert.ok(kept.achievements.includes("collectionneur-fou") && !kept.achievements.includes("zero-bavure"));
  assert.equal(reward(content, kept).unlocked.length, 0);
});

test("défi du jour : un seul essai compte, le bonus tombe une fois, et demain on rejoue", () => {
  const day = "2026-12-24", go = (p: Profile, d: string, right = (_: { round: number }) => true) => play(p, daily(p, d), right);
  const one = go(fresh(), day, (s) => s.round !== 3);
  const first = one.p.daily;
  assert.equal(first!.done, true);
  assert.equal(first!.rounds.length, content.rules.modes.daily.rounds_total);
  assert.deepEqual(first!.rounds.map((r) => r.won).indexOf(false), 2);
  assert.equal(first!.rounds.at(-1)!.boss, true);
  assert.equal(first!.score, one.g.of("end")[0]!.scores[0]);
  assert.equal(one.p.daily_days, 1);
  // Un deuxième essai, même parfait, ne change ni le score ni le compte des jours.
  const two = go(one.p, day);
  assert.deepEqual(two.p.daily, first);
  assert.equal(two.p.daily_days, 1);
  const three = go(two.p, "2026-12-25");
  assert.equal(three.p.daily!.day, "2026-12-25");
  assert.equal(three.p.daily_days, 2);
  // La sauvegarde le garde, et tout effacer ne redonne pas d'essai.
  assert.deepEqual(readProfile(content, JSON.parse(JSON.stringify(three.p)), 1)!.daily, three.p.daily);
  assert.deepEqual(resetProfile(content, three.p, false, 2).daily, three.p.daily);
});

test("défi du jour : quitter en route termine l'essai, sans bonus", () => {
  const p = fresh(), g = new Game(startRun(content, config(daily(p, "2026-12-24"))));
  g.round(true).round(true).send({ type: "quit" });
  let q = p;
  for (const e of g.effects) if (e.type === "round") q = applyRound(content, q, e).profile; else if (e.type === "end") q = applyEnd(content, q, e).profile;
  assert.equal(q.daily!.done, false);
  assert.equal(q.daily!.rounds.length, 2);
  assert.equal(q.daily_days, 0);
  assert.equal(daily(q, "2026-12-24").day, null);
});

test("le jour suit l'horloge de l'appareil, pas l'heure universelle", () => {
  assert.equal(dayOf(new Date(2026, 0, 5, 0, 10)), "2026-01-05");
  assert.equal(dayOf(new Date(2026, 11, 31, 23, 50)), "2026-12-31");
});

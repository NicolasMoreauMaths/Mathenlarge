// Ce qui donne envie de rejouer : variété, farces, difficultés, trophées, album, jeu libre.

import assert from "node:assert/strict";
import { test } from "node:test";
import { applyEnd, applyRound, dailyRun, newProfile, readProfile } from "../src/engine/profile.ts";
import type { Profile } from "../src/engine/profile.ts";
import { dailyPool, drawGuests, openCharacters, playable } from "../src/engine/picker.ts";
import { rngFrom } from "../src/engine/rng.ts";
import { beatenCharacters, conquestKey, crownsOf, goldProgress, medalOf, openDifficulties, wearsGold } from "../src/engine/progress.ts";
import { startRun } from "../src/engine/run.ts";
import type { RunConfig } from "../src/engine/run.ts";
import { Game, config, content } from "./bot.ts";

const { difficulties, mastery } = content.rules;
const [normal, corse, cauchemar] = difficulties.map((d) => d.id) as [string, string, string];
const rounds = (over: Partial<RunConfig>, stop = Infinity) => {
  const g = new Game(startRun(content, config(over)));
  for (let i = 0; i < 400 && g.state.stage.id !== "over" && g.state.round <= stop; i++) g.round(true);
  return g.of("round");
};
const keep = (p: Profile, over: Partial<RunConfig>, right = true) => {
  const g = new Game(startRun(content, config(over))).finish(() => right);
  let trophy: string | null = null;
  for (const e of g.effects) if (e.type === "round") p = applyRound(content, p, e).profile; else if (e.type === "end") { const n = applyEnd(content, p, e); p = n.profile; trophy ??= n.trophy; }
  return { p, trophy };
};

test("un chapitre ne montre jamais deux fois le même mini-jeu, à toutes les classes", () => {
  for (const level of ["6e", "5e", "4e", "3e"] as const) for (const c of openCharacters(content, level)) for (const seed of ["a", "b", "c"]) {
    const ids = rounds({ target: { kind: "character", id: c.id }, level, seed }).filter((r) => !r.is_boss).map((r) => r.microgame_id);
    assert.equal(new Set(ids).size, ids.length, `${c.id} ${level}`);
  }
});

test("deux parties de suite du même chapitre changent de mini-jeux et de gestes", () => {
  for (const c of content.characters) {
    const a = rounds({ target: { kind: "character", id: c.id }, seed: "un" }), b = rounds({ target: { kind: "character", id: c.id }, seed: "deux", seen: a.map((r) => r.microgame_id), recent: a.map((r) => r.microgame_id) });
    const known = new Set(a.map((r) => r.microgame_id)), fresh = b.filter((r) => !r.is_boss && !known.has(r.microgame_id));
    assert.ok(fresh.length >= 3, `${c.id} : ${fresh.length} nouveaux`);
    const gestures = new Set(a.map((r) => content.microgames.find((m) => m.id === r.microgame_id)!.mechanic_type));
    assert.ok(gestures.size >= 8, `${c.id} : ${gestures.size} gestes`);
  }
});

test("quarante manches de Mix Tape : au moins trente-cinq mini-jeux différents", () => {
  const ids = rounds({ mode: "mixtape", target: { kind: "all" }, level: "4e" }, 40).map((r) => r.microgame_id);
  assert.ok(new Set(ids).size >= 35, String(new Set(ids).size));
});

test("les farces suivent la difficulté, se coupent, et ne se marchent pas dessus", () => {
  const count = (difficulty: string, pranks = true) => ["a", "b", "c", "d"].flatMap((seed) => rounds({ difficulty, pranks, seed })).map((r) => r.pranks);
  const total = (x: string[][]) => x.flat().length;
  const [a, b, c] = [normal, corse, cauchemar].map((d) => count(d)) as [string[][], string[][], string[][]];
  assert.ok(total(a) > 0 && total(b) > total(a) && total(c) > total(b), [a, b, c].map(total).join(" < "));
  assert.equal(total(count(cauchemar, false)), 0, "le réglage les coupe toutes");
  assert.ok(c.some((x) => x.length === 2));
  for (const r of ["a", "b", "c"].flatMap((seed) => rounds({ mode: "mixtape", target: { kind: "all" }, difficulty: cauchemar, seed }, 60))) {
    const mg = content.microgames.find((m) => m.id === r.microgame_id)!;
    for (const id of r.pranks) assert.ok(!content.pranks.find((p) => p.id === id)!.not_with.includes(mg.mechanic_type), `${id} sur ${mg.id}`);
  }
});

test("chaque farce finit par tomber", () => {
  const seen = new Set(["a", "b", "c", "d", "e"].flatMap((seed) => rounds({ mode: "mixtape", target: { kind: "all" }, difficulty: cauchemar, seed }, 60)).flatMap((r) => r.pranks));
  assert.deepEqual(content.pranks.map((p) => p.id).filter((id) => !seen.has(id)), []);
});

test("battre un boss donne son trophée, ouvre la difficulté suivante et le jeu libre", () => {
  const start = newProfile(content, 1), who = content.characters[0]!.id;
  assert.deepEqual([openDifficulties(content, start, who), beatenCharacters(content, start)], [[normal], []]);
  const one = keep(start, {});
  assert.equal(one.trophy, `trophee-${who}-${normal}`);
  assert.deepEqual([openDifficulties(content, one.p, who), beatenCharacters(content, one.p)], [[normal, corse], [who]]);
  // Gagner une deuxième fois ne redonne pas le trophée.
  assert.equal(keep(one.p, { seed: "bis" }).trophy, null);
  const two = keep(one.p, { difficulty: corse });
  assert.equal(two.trophy, `trophee-${who}-${corse}`);
  assert.equal(crownsOf(content, two.p, who), 2);
  assert.equal(two.p.stats.conquests[conquestKey(who, cauchemar)] ?? 0, 0);
  assert.equal(keep(start, {}, false).trophy, null, "perdre ne donne rien");
});

test("une ancienne sauvegarde garde ses victoires", () => {
  const p = readProfile(content, { version: 1, stats: { rounds: 20, chapters_won: { "lou-boussole": 2 } } }, 1)!;
  assert.deepEqual([beatenCharacters(content, p), openDifficulties(content, p, "lou-boussole")], [["lou-boussole"], [normal, corse]]);
});

test("jeu libre : seulement les personnages invités, sans vies ni fin", () => {
  const ids = ["mamie-nitro", "ondine-nimbus"], over: Partial<RunConfig> = { mode: "free", target: { kind: "some", ids }, level: "4e" };
  const g = new Game(startRun(content, config(over)));
  for (let i = 0; i < 60; i++) g.round(i % 3 === 0);
  assert.notEqual(g.state.stage.id, "over");
  assert.equal(g.state.players[0]!.lives, null);
  assert.deepEqual([...new Set(g.of("round").map((r) => r.character_id))].sort(), ids);
  assert.ok(new Set(g.of("round").map((r) => r.microgame_id)).size >= 25);
});

test("album : bronze, argent et or tombent à la bonne réussite, une seule fois", () => {
  const mg = content.microgames[0]!;
  const r = rounds({ mode: "training", target: { kind: "microgame", id: mg.id } })[0]!;
  let p = newProfile(content, 1); const got: [number, string][] = [];
  for (let i = 1; i <= mastery.at(-1)!.wins + 3; i++) { const n = applyRound(content, p, r); p = n.profile; if (n.medal) got.push([i, n.medal.id]); }
  assert.deepEqual(got, mastery.map((m) => [m.wins, m.id]));
  assert.equal(medalOf(content, p, mg.id), mastery.length);
  // Une erreur ne redonne pas la médaille.
  assert.equal(applyRound(content, p, { ...r, won: false }).medal, null);
});

test("temps écoulé et mauvaise réponse : deux explosions, et le jeu enchaîne pareil", () => {
  const start = () => new Game(startRun(content, config())).toQuestion();
  const wrong = start().answer(false), late = start();
  for (let i = 0; i < 400 && late.state.stage.id === "playing"; i++) late.send({ type: "tick", dt: 0.1 });
  const cues = (g: Game) => g.effects.filter((e) => e.type === "cue").map((e) => e.cue);
  assert.ok(cues(wrong).includes("round_fail") && !cues(wrong).includes("time_up"));
  assert.ok(cues(late).includes("time_up") && !cues(late).includes("round_fail"));
  assert.equal(wrong.state.stage.total, late.state.stage.total);
});

test("tous les défis d'un personnage le font passer en or, une seule fois et pour toujours", () => {
  const id = "lou-boussole", target = { kind: "character", id } as const;
  let p: Profile = { ...newProfile(content, 1), level: "4e" };
  const list = content.microgames.filter((m) => m.character_id === id && !m.is_boss), start = goldProgress(content, p, id);
  assert.equal(start.value, 0);
  assert.equal(start.crowns_goal, difficulties.length);
  for (const m of list) p.stats.microgames[m.id] = { played: 1, won: 1, best_time_left: 0.5 };
  assert.equal(goldProgress(content, p, id).games, start.games_goal);
  p = keep(p, { target, difficulty: corse, level: "4e" }).p;
  assert.deepEqual(p.gold, [], "il manque le boss le plus dur");
  p.stats.conquests[conquestKey(id, cauchemar)] = 1;
  const g = new Game(startRun(content, config({ target, level: "4e" }))).finish(() => true), e = g.effects.find((x) => x.type === "round")!;
  const won = applyRound(content, p, e as Parameters<typeof applyRound>[2]);
  assert.equal(won.gold, id);
  assert.deepEqual(won.profile.gold, [id]);
  assert.ok(won.profile.achievements.includes("cousu-d-or"));
  const again = applyRound(content, won.profile, e as Parameters<typeof applyRound>[2]);
  assert.equal(again.gold, null);
  // Changer de classe ou recommencer en gardant sa collection ne le reprend pas ; la tenue se range.
  assert.ok(wearsGold({ ...won.profile, level: "3e" }, id));
  assert.ok(!wearsGold({ ...won.profile, gold_off: [id] }, id));
  assert.deepEqual(readProfile(content, JSON.parse(JSON.stringify(won.profile)), 1)!.gold, [id]);
  const old = JSON.parse(JSON.stringify(won.profile)); delete old.gold; delete old.gold_off;
  assert.deepEqual(readProfile(content, old, 1)!.gold, [], "une ancienne sauvegarde reste lisible");
});

test("un stand fermé à la classe du joueur ne peut pas passer en or", () => {
  for (const c of content.characters) for (const level of ["6e", "5e", "4e", "3e"] as const) {
    const g = goldProgress(content, newProfile(content, 1), c.id, level), open = openCharacters(content, level).some((x) => x.id === c.id);
    assert.equal(g.goal > 0, open, `${c.id} ${level}`);
    if (open) assert.ok(g.games_goal >= 5, `${c.id} ${level}`);
  }
});

test("défi du jour : les gestes font la ronde, aucun ne revient avant six jours", () => {
  for (const level of ["6e", "3e"] as const) {
    const gestures = (day: number) => dailyPool(content, level, day, content.rules.modes.daily.rounds_before_boss!).map((m) => m.mechanic_type);
    for (const from of [20_000, 20_811]) {
      const six = [0, 1, 2, 3, 4, 5].flatMap((i) => gestures(from + i));
      assert.equal(new Set(six).size, six.length, `${level} ${from}`);
    }
  }
  const p = newProfile(content, 1), run = { ...config({}), ...dailyRun(p, "2026-12-24", "5e", normal) };
  const play = (right: boolean) => new Game(startRun(content, run)).finish(() => right).of("round");
  assert.deepEqual(play(true).map((r) => r.microgame_id), play(false).map((r) => r.microgame_id), "la même série, qu'on réussisse ou non");
  assert.deepEqual(play(true).filter((r) => !r.is_boss).map((r) => r.microgame_id).sort(), dailyPool(content, "5e", run.turn_of_day!, 10).map((m) => m.id).sort());
});

test("un boss emprunte d'abord des gestes que la partie n'a pas encore montrés", () => {
  for (const c of openCharacters(content, "3e")) {
    const own = playable(content, { kind: "character", id: c.id }, "3e"), known = own.map((m) => m.id), played = known.slice(0, 10), boss = content.microgames.find((m) => m.id === c.boss_microgame_id)!;
    const past = new Set(own.slice(0, 10).map((m) => m.mechanic_type));
    for (const g of drawGuests(content, rngFrom(c.id), boss, "3e", known, played)) assert.ok(!past.has(g.mechanic_type), `${c.id} : ${g.id}`);
  }
});

test("la mémoire des dernières parties s'allonge sans rien perdre d'une ancienne sauvegarde", () => {
  const old = { ...newProfile(content, 1), tokens: 7, recent: content.microgames.slice(0, 40).map((m) => m.id) }, profile = readProfile(content, JSON.parse(JSON.stringify(old)), 1)!;
  assert.deepEqual([profile.tokens, profile.recent], [7, old.recent]);
  assert.ok(keep(profile, { target: { kind: "character", id: "hector-litre" } }).p.recent.length > 40);
});

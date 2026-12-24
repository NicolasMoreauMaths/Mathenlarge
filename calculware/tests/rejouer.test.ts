// Ce qui donne envie de rejouer : variété, farces, difficultés, trophées, album, jeu libre.

import assert from "node:assert/strict";
import { test } from "node:test";
import { applyEnd, applyRound, newProfile, readProfile } from "../src/engine/profile.ts";
import type { Profile } from "../src/engine/profile.ts";
import { openCharacters } from "../src/engine/picker.ts";
import { beatenCharacters, conquestKey, crownsOf, medalOf, openDifficulties } from "../src/engine/progress.ts";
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

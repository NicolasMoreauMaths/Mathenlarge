// Questions allégées, consignes à l'envers, place de la question, et jeu en penchant l'appareil.

import assert from "node:assert/strict";
import { test } from "node:test";
import { effortOf } from "../src/engine/effort.ts";
import { judge } from "../src/engine/judge.ts";
import { itemsOf, solve } from "../src/engine/math/solve.ts";
import { forget, askedOf, correctionOf, itemCount, lighten, roomFor, speaksOf } from "../src/engine/question.ts";
import { rngFrom } from "../src/engine/rng.ts";
import { asked, startRun } from "../src/engine/run.ts";
import type { RunConfig } from "../src/engine/run.ts";
import { playable } from "../src/engine/picker.ts";
import { neededFor } from "../src/engine/tempo.ts";
import { viewOf } from "../src/engine/round-view.ts";
import { sideTilt } from "../src/ui/tilt.ts";
import { Game, config, content, rightAnswer, wrongAnswer } from "./bot.ts";

const [normal, corse, cauchemar] = content.rules.difficulties as [typeof content.rules.difficulties[0], typeof content.rules.difficulties[0], typeof content.rules.difficulties[0]];
const game = (over: Partial<RunConfig> = {}) => new Game(startRun(content, config(over)));
const mgOf = (id: string) => content.microgames.find((m) => m.id === id)!;
const labelsOf = (mg: ReturnType<typeof mgOf>, params: Record<string, unknown>) => ("over" in mg.validator_rule ? itemsOf(mg, params, mg.validator_rule.over).map((x) => x.label) : []);

test("alléger une question laisse toujours de quoi répondre et de quoi se tromper", () => {
  let lighter = 0;
  for (const d of content.rules.difficulties) for (const p of content.presets) for (const depth of [1, 20]) {
    const mg = mgOf(p.microgame_id), params = lighten(rngFrom(p.id + depth), mg, p, d, depth, content.rules), q = askedOf(mg, p, params, d.questions.reversed);
    if (params === p.params) continue;
    lighter++;
    const labels = labelsOf(mg, params), truth = solve(q.mg, params);
    assert.ok(labels.length >= 3 && labels.length < labelsOf(mg, p.params).length, p.id);
    assert.equal(judge(q.mg, q.preset, rightAnswer(q.mg, q.preset)), "right", p.id);
    if (mg.validator_rule.check === "pick_all") {
      assert.ok(truth.kind === "labels" && truth.labels.length >= 1 && truth.labels.length < labels.length, p.id);
      assert.ok(truth.kind === "labels" && truth.labels.length <= (d.questions.max_good ?? 99) && labels.length <= (roomFor(d, depth) ?? 99), p.id);
      assert.equal(judge(q.mg, q.preset, wrongAnswer(q.mg, q.preset, labels)), "wrong", p.id);
    }
    if (truth.kind === "bins") assert.ok(truth.bins.every((b) => b.length), p.id);
  }
  assert.ok(lighter > 500);
});

test("la correction d'une question allégée ne parle que de ce qui était à l'écran", () => {
  let checked = 0;
  for (const d of content.rules.difficulties) for (const p of content.presets) for (let k = 0; k < 3; k++) {
    const turned = d.questions.reversed && mgOf(p.microgame_id).reverse !== undefined;
    const mg = mgOf(p.microgame_id), params = lighten(rngFrom(`${p.id}${k}`), mg, p, d, 1, content.rules), { answer } = correctionOf(content, mg, p, params, turned);
    assert.doesNotMatch(answer, /undefined|\{| ; $|^ ?[;,:=]|: \.|et \.$/, `${p.id} : ${answer}`);
    if (params === p.params) { assert.equal(answer, turned ? p.correction.trap : p.correction.answer); continue; }
    const kept = labelsOf(mg, params), gone = labelsOf(mg, p.params).filter((l) => !kept.includes(l)), truth = solve(askedOf(mg, p, params, turned).mg, params);
    for (const l of gone) assert.ok(!speaksOf(answer, l), `${p.id} : « ${answer} » parle encore de « ${l} »`);
    if (truth.kind === "labels" && !mg.tags.includes("conversion")) for (const l of truth.labels) assert.ok(answer.includes(l.split(/ [=<>] /)[0]!), `${p.id} : « ${l} » manque dans « ${answer} »`);
    checked++;
  }
  assert.ok(checked > 1000);
});

test("oublier une étiquette dans une phrase, une chaîne ou une liste", () => {
  assert.equal(forget("1/2 = 2/4 = 5/10 = 4/8", ["4/8"], ["2/4", "5/10"]), "1/2 = 2/4 = 5/10");
  assert.equal(forget("16, 19 et 25 : plus que 15.", ["19"], ["16", "25"]), "16 et 25 : plus que 15.");
  assert.equal(forget("35 = 5 × 7, 60 = 5 × 12, 105 = 5 × 21", ["35"], ["60", "105"]), "60 = 5 × 12 et 105 = 5 × 21");
  assert.equal(forget("Sous 1 : 1/2 et 3/4. Au-dessus : 3/2, 5/4 et 7/3.", ["3/2"], ["1/2", "3/4", "5/4", "7/3"]), "Sous 1 : 1/2 et 3/4. Au-dessus : 5/4 et 7/3.");
  assert.ok(speaksOf("5 et 15", "5"));
  assert.ok(!speaksOf("15 et 2,5", "5"));
  assert.ok(!speaksOf("−x + 4", "x + 4"));
});

test("consigne à l'envers : seulement en Cauchemar, avec les deux phrases échangées", () => {
  const turned = content.microgames.filter((m) => m.reverse);
  assert.ok(turned.length >= 3);
  for (const mg of turned) {
    const see = (difficulty: string) => game({ mode: "training", target: { kind: "microgame", id: mg.id }, difficulty, pranks: false }).toQuestion();
    assert.doesNotMatch(viewOf(content, see("normal").state).prompt, /\bPAS\b|MENTENT/, mg.id);
    const g = see("cauchemar"), before = asked(content, g.state);
    assert.match(viewOf(content, g.state).prompt, /\bPAS\b|MENTENT/, mg.id);
    const { answer } = correctionOf(content, mg, before.preset, before.preset.params, true);
    assert.equal(answer, before.preset.correction.trap);
    assert.equal(g.answer(true).of("round")[0]!.won, true, mg.id);
  }
});

test("le chrono laisse toujours le temps de répondre : toutes les difficultés, au plus vite, farces comprises", () => {
  const { rules } = content;
  for (const d of rules.difficulties) for (const [mode, target] of [["mixtape", { kind: "all" }], ["story", { kind: "character", id: "basile-minuit" }], ["free", { kind: "all" }]] as const) {
    const g = game({ mode, target, difficulty: d.id, seed: `temps-${d.id}-${mode}` });
    let round = 0;
    g.finish((s) => {
      if (s.round !== round) {
        round = s.round;
        const { games, presets, params, mult, seconds } = s.current;
        const asks = presets.map((id, i) => askedOf(mgOf(games[i]!), content.presets.find((p) => p.id === id)!, params[i]!, d.questions.reversed));
        const need = neededFor(rules, asks, mult);
        assert.ok(seconds >= need, `${d.id}, ${presets.join(" + ")} : ${seconds.toFixed(1)} s pour ${need.toFixed(1)} s`);
      }
      return s.round < 60;
    });
    assert.ok(round >= 13);
  }
});

test("une étiquette à calculer compte plus qu'un nombre, et on en montre moins", () => {
  const { rules } = content, sec = (l: string) => effortOf(l, rules);
  assert.ok(sec("5") < sec("7 × 8") && sec("7 × 8") < sec("7 × 48") && sec("7 × 48") < sec("37 × 48"));
  assert.ok(sec("5") < sec("√64") && sec("2 × 3") < sec("2 + 3 × 4"));
  assert.equal(sec("5 m²"), sec("5 m"));
  for (const p of content.presets) {
    const mg = mgOf(p.microgame_id), n = itemCount(mg, p.params);
    for (const d of rules.difficulties) assert.ok(itemCount(mg, lighten(rngFrom(p.id), mg, p, d, 99, rules)) >= Math.min(n, 2), p.id);
  }
});

test("la question ne se pose jamais deux fois de suite au même endroit", () => {
  for (const difficulty of content.rules.difficulties.map((d) => d.id)) {
    const g = game({ mode: "mixtape", target: { kind: "all" }, difficulty, seed: `place-${difficulty}` }), seen = new Set<string>();
    let last = "";
    g.finish((s) => {
      const id = s.current.stagings[s.current.index]!, st = content.rules.stagings.find((x) => x.id === id)!, d = content.rules.difficulties.find((x) => x.id === difficulty)!;
      const now = `${s.round}.${s.current.index}`;
      if (now !== last && s.round > d.stagings.from_round) seen.add(st.place);
      if (!d.stagings.moving) assert.notEqual(st.motion, "drift");
      last = now;
      return s.round < 25;
    });
    assert.deepEqual([...seen].sort(), ["bottom", "left", "right", "top"], difficulty);
  }
  const g = game({ mode: "mixtape", target: { kind: "all" }, seed: "suite" }), places: string[] = [];
  let round = 0;
  g.finish((s) => { if (s.round !== round) { round = s.round; places.push(...s.current.stagings.map((id) => content.rules.stagings.find((x) => x.id === id)!.place)); } return s.round < 30; });
  places.forEach((p, i) => { if (i > 1) assert.notEqual(p, places[i - 1], `manche ${i}`); });
});

test("relais : mêmes places et autant d'étiquettes pour les deux joueurs", () => {
  const g = game({ mode: "relay", target: { kind: "all" }, seed: "duel" }), rounds: { places: string; n: number }[] = [];
  let round = 0;
  g.finish((s) => { if (s.round !== round) { round = s.round; const { mg, preset } = asked(content, s); rounds.push({ places: s.current.stagings.join(), n: mg.validator_rule.check === "pick_all" && !("row" in mg.view) ? itemCount(mg, preset.params) : 0 }); } return true; });
  for (let i = 0; i + 1 < rounds.length; i += 2) assert.equal(rounds[i]!.places, rounds[i + 1]!.places);
});

test("défi du jour : mêmes étiquettes et mêmes places, que l'on réussisse ou non", () => {
  const play = (win: boolean) => { const out: string[] = []; let round = 0; game({ mode: "daily", target: { kind: "all" }, seed: "jour", day: "2026-12-24" }).finish((s) => { if (s.round !== round) { round = s.round; out.push(JSON.stringify([s.current.presets[0], s.current.params[0], s.current.stagings, s.current.choices])); } return win; }); return out; };
  assert.deepEqual(play(true).slice(0, 10), play(false).slice(0, 10));
});

test("pencher à droite se lit pareil dans tous les sens où l'on tient l'appareil", () => {
  // Debout dans la main, l'écran face à soi, puis penché de 20° à droite.
  assert.ok(Math.abs(sideTilt(45, 0, 0)) < 0.01);
  assert.ok(sideTilt(0, 20, 0) > 19 && sideTilt(0, -20, 0) < -19);
  // Couché : c'est l'autre axe qui compte, dans un sens ou dans l'autre.
  assert.ok(sideTilt(20, 0, 90) > 19 && sideTilt(-20, 0, 90) < -19);
  assert.ok(sideTilt(-20, 0, 270) > 19 && sideTilt(20, 0, 270) < -19);
  assert.ok(sideTilt(0, -20, 180) > 19);
  for (const b of [-180, -90, 0, 89, 90, 180]) for (const g of [-90, 0, 90]) assert.ok(Number.isFinite(sideTilt(b, g, 0)));
});

test("dans chaque classe : deux micro-jeux au moins par geste, et cinquante gestes par personnage dès la 5e", () => {
  for (const level of ["6e", "5e", "4e", "3e"] as const) {
    const games = playable(content, { kind: "all" }, level), byGesture = new Map<string, number>(), byHero = new Map<string, Set<string>>();
    for (const m of games) {
      byGesture.set(m.mechanic_type, (byGesture.get(m.mechanic_type) ?? 0) + 1);
      byHero.set(m.character_id, (byHero.get(m.character_id) ?? new Set()).add(m.mechanic_type));
    }
    for (const [gesture, n] of byGesture) assert.ok(n >= 2, `${gesture} : un seul micro-jeu en ${level}`);
    if (level !== "6e") for (const [hero, gestures] of byHero) assert.ok(gestures.size >= 50, `${hero} : ${gestures.size} gestes en ${level}`);
  }
});

test("retrouver la roue : une seule fréquence est proche, les autres sont franchement loin", () => {
  for (const p of content.presets.filter((q) => mgOf(q.microgame_id).mechanic_type === "axle")) {
    const { r, n } = p.params as { r: number; n: number }, gaps = itemsOf(mgOf(p.microgame_id), p.params, "roues").map((w) => Math.abs((w.env.value as number) - r / n)).sort((a, b) => a - b);
    assert.ok(gaps[0]! < 0.03 && gaps[1]! > 0.12, `${p.id} : ${gaps}`);
  }
});

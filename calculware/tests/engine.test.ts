import assert from "node:assert/strict";
import { test } from "node:test";
import { judge } from "../src/engine/judge.ts";
import { itemsOf } from "../src/engine/math/solve.ts";
import { activate, addable } from "../src/engine/modifiers.ts";
import { leapsTo } from "../src/engine/effort.ts";
import { microgameOf, nextMicrogame, openPresets, openCharacters, playable, presetOf } from "../src/engine/picker.ts";
import { random, rngFrom, shuffle } from "../src/engine/rng.ts";
import { viewOf } from "../src/engine/round-view.ts";
import { houseText, startRun } from "../src/engine/run.ts";
import type { RunConfig } from "../src/engine/run.ts";
import { paceAfter, paceOf } from "../src/engine/tempo.ts";
import { LEVELS } from "../src/schemas/common.ts";
import { Game, answerTo, config, content, rightAnswer, wrongAnswer } from "./bot.ts";

const { rules } = content;
const game = (over: Partial<RunConfig> = {}) => new Game(startRun(content, config(over)));
const mixtape = { mode: "mixtape", target: { kind: "all" } } as const;
const relay = { mode: "relay", target: { kind: "all" } } as const;
const training = { mode: "training", target: { kind: "all" } } as const;

// ── Hasard ───────────────────────────────────────────────────────────────────

test("même graine, mêmes tirages ; autre graine, autres tirages", () => {
  const draws = (seed: string) => { const r = rngFrom(seed); return Array.from({ length: 5 }, () => random(r)); };
  assert.deepEqual(draws("a"), draws("a"));
  assert.notDeepEqual(draws("a"), draws("b"));
});

test("mélanger garde les mêmes éléments", () => {
  assert.deepEqual(shuffle(rngFrom("x"), [1, 2, 3, 4, 5]).sort(), [1, 2, 3, 4, 5]);
});

// ── Tempo ────────────────────────────────────────────────────────────────────

test("le tempo monte par paliers et s'arrête au plafond du mode", () => {
  const m = rules.modes.mixtape;
  assert.equal(paceAfter(content, "mixtape", m.speed_up_every - 1, Infinity), 1);
  assert.equal(paceAfter(content, "mixtape", m.speed_up_every, Infinity), 1 + m.speed_up_step);
  assert.equal(paceAfter(content, "mixtape", 999, Infinity), m.max_mult);
  assert.equal(paceAfter(content, "mixtape", 999, 1.2), 1.2);
});

test("le réglage « tranquille » ralentit dès le départ, et le métronome bloque le tempo", () => {
  assert.equal(game({ tempo_cap: "tranquille" }).state.pace, 0.7);
  const g = game({ ...mixtape, modifiers: ["metronome"] });
  for (let i = 0; i < 12; i++) g.round(true);
  assert.equal(g.state.pace, 1);
  assert.equal(g.of("cue").filter((e) => e.cue === "speed_up").length, 0);
});

test("un boss garde son propre plafond de tempo", () => {
  const boss = content.microgames.find((m) => m.is_boss)!;
  assert.equal(paceOf(content, boss, 1.6), 1.25);
  assert.equal(paceOf(content, boss, 1), 1);
});

// ── Jugement des gestes ──────────────────────────────────────────────────────

test("toutes les questions : la bonne réponse passe, une fausse échoue", () => {
  for (const p of content.presets) {
    const mg = microgameOf(content, p.microgame_id);
    const labels = "over" in mg.validator_rule ? (p.params[mg.validator_rule.over] as (string | { label: string })[]).map((x) => (typeof x === "string" ? x : x.label)) : [];
    assert.equal(judge(mg, p, rightAnswer(mg, p)), "right", p.id);
    assert.equal(judge(mg, p, wrongAnswer(mg, p, labels)), "wrong", p.id);
  }
});

test("tolérance : le bord compte, au-delà c'est faux, et elle s'élargit sans repères", () => {
  const p = content.presets.find((x) => x.tolerance !== null)!, mg = microgameOf(content, p.microgame_id);
  const v = (rightAnswer(mg, p) as { value: number }).value, t = p.tolerance!;
  const at = (gap: number, mult = 1) => judge(mg, p, { kind: "value", value: v + gap }, mult);
  assert.equal(at(t), "right");
  assert.equal(at(-t), "right");
  assert.equal(at(t * 1.1), "wrong");
  assert.equal(at(t * 1.1, 1.4), "right");
});

test("une réponse incomplète n'est pas une faute", () => {
  for (const check of ["pick_all", "order", "bins"] as const) {
    const mg = content.microgames.find((m) => m.validator_rule.check === check)!;
    const p = content.presets.find((x) => { const a = x.microgame_id === mg.id && rightAnswer(mg, x); return a && (a.kind !== "labels" || a.labels.length > 1); })!;
    const full = rightAnswer(mg, p);
    const part = full.kind === "bins" ? { kind: "bins" as const, bins: full.bins.map((b, i) => (i ? b : b.slice(1))) } : { kind: "labels" as const, labels: (full as { labels: string[] }).labels.slice(0, 1) };
    assert.equal(judge(mg, p, part), "incomplete", check);
  }
  const keypad = content.microgames.find((m) => m.mechanic_type === "keypad_fast")!;
  assert.equal(judge(keypad, openPresets(content, keypad, "3e")[0]!, { kind: "value", value: NaN }), "incomplete");
});

// ── Choix des questions ──────────────────────────────────────────────────────

test("un élève ne reçoit jamais une question d'une classe au-dessus", () => {
  for (const level of LEVELS) {
    const g = game({ ...mixtape, level, seed: level }).finish((s) => s.round % 7 !== 0);
    for (const id of g.state.used) assert.ok(LEVELS.indexOf(presetOf(content, id).level) <= LEVELS.indexOf(level), `${id} en ${level}`);
  }
});

test("chaque personnage et son boss sont jouables dès leur classe d'ouverture, et fermés avant", () => {
  for (const level of LEVELS) for (const c of content.characters) {
    if (LEVELS.indexOf(level) < LEVELS.indexOf(c.from_level)) {
      assert.equal(openCharacters(content, level).includes(c), false);
      assert.deepEqual(playable(content, { kind: "character", id: c.id }, level), [], `${c.id} en ${level}`);
      assert.throws(() => startRun(content, config({ level, target: { kind: "character", id: c.id } })));
      continue;
    }
    assert.ok(playable(content, { kind: "character", id: c.id }, level).length >= 2, `${c.id} en ${level}`);
    assert.equal(playable(content, { kind: "microgame", id: c.boss_microgame_id }, level).length, 1);
  }
});

test("aucun micro-jeu ne sort deux fois de suite, aucune question ne se répète trop tôt", () => {
  for (const seed of ["a", "b", "c", "d"]) {
    const g = game({ ...mixtape, level: "6e", seed, tempo_cap: "fixe" });
    const ids: string[] = [];
    for (let i = 0; i < 40; i++) { g.toQuestion(); ids.push(g.state.current.microgame_id); g.round(true); }
    ids.forEach((id, i) => assert.notEqual(id, ids[i - 1]));
    const first = g.state.used.slice(0, 30);
    assert.equal(new Set(first).size, first.length);
  }
});

test("les premières manches restent faciles", () => {
  for (let i = 0; i < 30; i++) assert.equal(presetOf(content, game({ ...mixtape, seed: `s${i}` }).state.current.presets[0]!).tier, 1);
});

test("les étiquettes à ranger n'arrivent jamais déjà rangées", () => {
  const mg = content.microgames.find((m) => m.validator_rule.check === "order" && !m.is_boss)!;
  for (let i = 0; i < 60; i++) {
    const s = game({ ...training, target: { kind: "microgame", id: mg.id }, seed: `${i}` }).state;
    const truth = rightAnswer(mg, presetOf(content, s.current.presets[0]!)) as { labels: string[] };
    assert.notDeepEqual(s.current.choices, truth.labels);
    assert.deepEqual([...s.current.choices].sort(), [...truth.labels].sort());
  }
});

// ── Déroulement ──────────────────────────────────────────────────────────────

test("la même graine redonne exactement la même partie", () => {
  const play = () => game({ ...mixtape, seed: "rejeu" }).finish((s) => s.round % 5 !== 0);
  assert.deepEqual(play().effects, play().effects);
});

test("l'état survit à un aller-retour JSON", () => {
  const g = game().answer(true).toQuestion();
  assert.deepEqual(JSON.parse(JSON.stringify(g.state)), g.state);
});

test("chapitre sans faute : boss après 12 manches, puis victoire", () => {
  const g = game().finish(() => true);
  const rounds = g.of("round");
  assert.equal(rounds.length, rules.modes.story.rounds_before_boss! + 1);
  assert.deepEqual(rounds.map((r) => r.is_boss).lastIndexOf(false), rounds.length - 2);
  assert.equal(rounds.at(-1)!.microgame_id, content.characters[0]!.boss_microgame_id);
  assert.equal(g.state.end!.outcome, "won");
  assert.equal(g.state.end!.flawless, true);
  assert.equal(g.of("reaction").at(-1)!.kind, "win_run");
});

test("un boss perdu se rejoue en Histoire, pas en Mix Tape", () => {
  const story = game();
  for (let i = 0; i < 12; i++) story.round(true);
  story.round(false).toQuestion();
  assert.equal(microgameOf(content, story.state.current.microgame_id).is_boss, true);
  const mix = game(mixtape);
  for (let i = 0; i < 15; i++) mix.round(true);
  mix.round(false).toQuestion();
  assert.equal(mix.of("round").at(-1)!.is_boss, true);
  assert.equal(microgameOf(content, mix.state.current.microgame_id).is_boss, false);
});

test("quatre erreurs : partie terminée, avec une correction à chaque fois", () => {
  const g = game();
  for (let i = 0; i < 4; i++) {
    g.round(false);
    assert.equal(g.state.stage.id, "correction");
    assert.equal(g.state.stage.left, 3);
    assert.ok(g.state.shown!.trap.length > 5);
  }
  g.send({ type: "continue" });
  assert.equal(g.state.end!.outcome, "lost");
  assert.equal(g.of("cue").at(-1)!.cue, "game_over");
});

test("correction en pause : le temps ne la ferme pas, un appui oui", () => {
  const g = game({ correction: "pause" }).round(false);
  assert.equal(g.send({ type: "tick", dt: 500 }).state.stage.id, "correction");
  assert.equal(g.send({ type: "continue" }).state.stage.id, "announce");
});

test("temps écoulé : perdu sans geste, gagné si le curseur était bien placé", () => {
  const lost = game().toQuestion().send({ type: "tick", dt: 60 });
  assert.equal(lost.of("round")[0]!.timeout, true);
  assert.equal(lost.of("round")[0]!.won, false);
  const g = game().toQuestion();
  g.send({ type: "draft", answer: answerTo(g.state, true) }).send({ type: "tick", dt: 60 });
  assert.equal(g.of("round")[0]!.won, true);
});

test("pause : ni le temps ni les réponses ne comptent ; « continue » ne saute pas la question", () => {
  const g = game().toQuestion();
  const left = g.state.stage.left;
  g.send({ type: "pause" }).send({ type: "tick", dt: 5 }).answer(true);
  assert.equal(g.state.stage.left, left);
  assert.equal(g.of("round").length, 0);
  assert.equal(g.send({ type: "resume" }).send({ type: "continue" }).state.stage.id, "playing");
});

test("boss : une erreur pardonnée, chrono arrêté, question remplacée ; la deuxième coûte une vie", () => {
  const g = game();
  for (let i = 0; i < 12; i++) g.round(true);
  g.toQuestion().send({ type: "tick", dt: 1 });
  const left = g.state.stage.left, asked = g.state.current.presets[0];
  g.answer(false);
  assert.equal(g.state.stage.id, "boss_slip");
  assert.equal(g.state.players[0]!.lives, 4);
  g.send({ type: "tick", dt: 3 });
  assert.equal(g.state.stage.id, "playing");
  assert.equal(g.state.stage.left, left);
  assert.notEqual(g.state.current.presets[0], asked);
  assert.equal(new Set(g.state.current.presets).size, g.state.current.presets.length);
  g.answer(false);
  assert.equal(g.state.stage.id, "correction");
  assert.equal(g.state.players[0]!.lives, 3);
});

test("boss : des épreuves surprises de gestes tous différents, puis sa propre question", () => {
  const { guests } = rules.boss, fights = new Set<string>();
  for (const c of content.characters) for (const seed of ["a", "b", "c", "d"]) for (const level of ["6e", "4e", "3e"] as const) {
    if (!openCharacters(content, level).includes(c)) continue;
    const boss = microgameOf(content, c.boss_microgame_id), { state } = game({ mode: "training", target: { kind: "microgame", id: boss.id }, level, seed });
    const { games, presets, params, stagings } = state.current, list = games.map((id) => microgameOf(content, id));
    assert.equal(games.length, guests + 1);
    assert.deepEqual([presets.length, params.length, stagings.length], [games.length, games.length, games.length]);
    assert.equal(games.at(-1), boss.id);
    assert.equal(new Set(list.map((m) => m.mechanic_type)).size, games.length, `${c.id} : un geste revient`);
    list.forEach((m, i) => { assert.equal(m.character_id, c.id); assert.equal(presetOf(content, presets[i]!).microgame_id, m.id); });
    fights.add(games.join());
  }
  assert.ok(fights.size > 40, `${fights.size} combats différents seulement`);
});

test("boss : une erreur sur une épreuve surprise se rejoue avec le même geste", () => {
  const g = game({ mode: "training", target: { kind: "microgame", id: content.characters[0]!.boss_microgame_id } }).answer(true);
  const { games, presets } = g.state.current;
  g.answer(false).toQuestion();
  assert.deepEqual(g.state.current.games, games);
  assert.notEqual(g.state.current.presets[1], presets[1]);
  assert.equal(presetOf(content, g.state.current.presets[1]!).microgame_id, games[1]);
  g.answer(true).answer(true).answer(true);
  assert.deepEqual([g.of("round")[0]!.won, g.of("round")[0]!.microgame_id], [true, content.characters[0]!.boss_microgame_id]);
});

test("boss battu avec une erreur : gagné, mais pas parfait", () => {
  const g = game();
  for (let i = 0; i < 12; i++) g.round(true);
  g.answer(false).finish(() => true);
  const last = g.of("round").at(-1)!;
  assert.deepEqual([last.is_boss, last.won, last.perfect], [true, true, false]);
});

test("entraînement : 10 manches, pas de vies, même en ratant tout", () => {
  const g = game(training).finish(() => false);
  assert.equal(g.of("round").length, 10);
  assert.equal(g.state.end!.outcome, "done");
  assert.equal(g.state.players[0]!.lives, null);
});

test("les dernières secondes font tic-tac, une fois par seconde", () => {
  const g = game().toQuestion();
  while (g.state.stage.id === "playing") g.send({ type: "tick", dt: 0.05 });
  assert.equal(g.of("cue").filter((e) => e.cue === "last_seconds").length, rules.tempo.last_seconds);
});

test("quitter termine la partie sans la gagner", () => {
  const g = game().answer(true).send({ type: "quit" });
  assert.deepEqual([g.state.end!.outcome, g.state.end!.flawless], ["quit", false]);
});

// ── Relais ───────────────────────────────────────────────────────────────────

test("relais : même micro-jeu, même effort, même vitesse par paire, et questions différentes", () => {
  const g = game({ ...relay, seed: "duo" });
  const seen: { turn: number; id: string; preset: string; pace: number }[] = [];
  while (g.toQuestion().state.stage.id !== "over") {
    const s = g.state;
    seen.push({ turn: s.turn, id: s.current.microgame_id, preset: s.current.presets[0]!, pace: s.pace });
    g.round(true);
  }
  assert.equal(seen.length, 16);
  for (let i = 0; i < 16; i += 2) {
    const [a, b] = [seen[i]!, seen[i + 1]!];
    assert.deepEqual([a.id, a.pace], [b.id, b.pace]);
    assert.notEqual(a.turn, b.turn);
    assert.notEqual(a.preset, b.preset);
  }
  for (const t of [0, 1]) assert.equal(seen.filter((x) => x.turn === t).length, 8);
  assert.notEqual(seen[0]!.turn, seen[2]!.turn);
});

test("relais : le meilleur gagne, et l'autre finit toujours sa paire", () => {
  for (const loser of [0, 1] as const) {
    const g = game({ ...relay, seed: "duel" }).finish((s) => s.turn !== loser);
    assert.equal(g.state.end!.winner, 1 - loser);
    assert.equal(g.state.round % 2, 0);
  }
});

// ── Modificateurs ────────────────────────────────────────────────────────────

test("modificateurs : deux au plus, jamais incompatibles, et l'automatique n'est pas au choix", () => {
  assert.ok(!addable(content, []).some((m) => m.scope !== "run"));
  assert.equal(addable(content, ["metronome", "double-mise"]).length, 0);
  assert.throws(() => activate(content, ["souffle-du-boss"]));
  for (const m of content.modifiers) for (const other of m.incompatible_with) assert.throws(() => activate(content, [m.id, other]));
});

test("chaque combinaison permise donne une partie complète", () => {
  for (const a of addable(content, [])) for (const b of [null, ...addable(content, [a.id])]) {
    const g = game({ ...mixtape, modifiers: b ? [a.id, b.id] : [a.id], seed: a.id }).finish((s) => s.round % 6 !== 0);
    assert.equal(g.state.stage.id, "over", `${a.id} + ${b?.id}`);
    assert.ok(g.state.players[0]!.score > 0);
  }
});

test("les modificateurs changent les vies, le score, les repères et le sens", () => {
  const lives = (m: string[]) => game({ modifiers: m }).state.players[0]!.lives;
  assert.ok(lives(["gilet-de-sauvetage"])! > lives([])!);
  const score = (m: string[]) => game({ modifiers: m }).answer(true).state.players[0]!.score;
  assert.ok(score(["double-mise"]) > score([]));
  const guided = { mode: "training", target: { kind: "microgame", id: content.microgames.find((m) => m.visual_guides.length)!.id } } as const;
  assert.equal(viewOf(content, game(guided).state).guides, true);
  assert.equal(viewOf(content, game({ ...guided, modifiers: ["gommettes-perdues"] }).state).guides, false);
  assert.equal(viewOf(content, game({ ...guided, visual_aids: false }).state).guides, false);
  assert.equal(viewOf(content, game({ modifiers: ["monde-a-l-envers"] }).state).mirror, true);
});

// ── Ce que l'interface reçoit ────────────────────────────────────────────────

test("chaque question produit un écran complet : consigne remplie, axe qui contient la réponse", () => {
  for (const p of content.presets) {
    const mg = microgameOf(content, p.microgame_id), s = game().state;
    const choices = "over" in mg.validator_rule ? itemsOf(mg, p.params, mg.validator_rule.over).map((x) => x.label) : [];
    s.current = { ...s.current, microgame_id: mg.id, games: [mg.id], presets: [p.id], params: [p.params], index: 0, choices };
    const v = viewOf(content, s);
    assert.doesNotMatch(v.prompt, /[{}]|undefined|NaN/, p.id);
    if (v.axis) {
      const { value } = rightAnswer(mg, p) as { value: number };
      assert.ok(v.axis.min <= value && value <= v.axis.max && v.axis.tick > 0, p.id);
      assert.notEqual(judge(mg, p, { kind: "value", value: v.axis.start }), "right", `${p.id} : juste sans rien faire`);
    }
    if (v.figure) for (const [k, d] of Object.entries(v.figure.data)) assert.notEqual(d, undefined, `${p.id} ${k}`);
  }
});

test("une configuration impossible est refusée", () => {
  assert.throws(() => game({ target: { kind: "all" } }), /Histoire/);
  assert.throws(() => game({ target: { kind: "character", id: "inconnu" } }));
  assert.throws(() => game({ tempo_cap: "warp" }), /tempo/);
  assert.throws(() => game({ correction: "jamais" }), /correction/);
});

test("Mix Tape : jamais un stand fermé, ni un boss d'une classe au-dessus", () => {
  for (const seed of ["a", "b", "c"]) {
    const g = game({ ...mixtape, level: "5e", seed, tempo_cap: "fixe" });
    for (let i = 0; i < 34; i++) { g.toQuestion(); assert.equal(microgameOf(content, g.state.current.microgame_id).character_id !== "basile-minuit", true); g.round(true); }
    assert.ok(g.of("round").filter((r) => r.is_boss).length >= 2);
  }
});

test("un élève de 3e voit surtout des questions de 4e et de 3e", () => {
  let high = 0, all = 0;
  for (const c of content.characters) for (const seed of ["a", "b"]) {
    const g = game({ mode: "story", target: { kind: "character", id: c.id }, level: "3e", seed });
    g.finish((s) => { all++; if (["4e", "3e"].includes(presetOf(content, s.current.presets[s.current.index]!).level)) high++; return true; });
  }
  assert.ok(high / all > 0.75, `${Math.round(high / all * 100)} %`);
});

test("défi du jour : même série pour deux élèves, qu'ils réussissent ou non ; une autre date change tout", () => {
  const serie = (seed: string, right: (n: number) => boolean) => {
    const g = game({ mode: "daily", target: { kind: "all" }, level: "4e", seed, day: "2026-12-24" }), seen: string[] = [];
    g.finish((s) => { if (s.current.index === 0 && !seen[s.round - 1]) seen[s.round - 1] = `${s.current.microgame_id}:${s.current.presets[0]}`; return right(s.round); });
    const end = g.of("end")[0]!;
    assert.equal(end.outcome, "done");
    assert.equal(end.rounds, content.rules.modes.daily.rounds_total);
    assert.equal(g.of("round").filter((r) => r.is_boss).length, 1);
    return seen;
  };
  const good = serie("defi-2026-12-24-4e", () => true);
  assert.equal(good.length, content.rules.modes.daily.rounds_total);
  assert.deepEqual(serie("defi-2026-12-24-4e", (n) => n % 3 === 0), good);
  assert.deepEqual(serie("defi-2026-12-24-4e", () => false), good);
  assert.notDeepEqual(serie("defi-2026-12-25-4e", () => true), good);
});

// ── Règles de la maison ─────────────────────────────────────────────────────────
const chapter = (type: string, seed = "maison") => { const c = content.characters.find((x) => x.house_rule.type === type)!; return { c, g: game({ mode: "story", target: { kind: "character", id: c.id }, level: "3e", seed }) }; };

test("règle « tranche nette » : viser juste rapporte plus que viser à peu près", () => {
  const { c, g } = chapter("clean_cut");
  let seen = 0;
  for (let i = 0; i < 11; i++) {
    g.toQuestion();
    const aim = microgameOf(content, g.state.current.microgame_id).validator_rule.check === "within_tolerance";
    g.answer(true);
    const last = g.of("round").at(-1)!;
    assert.equal(last.house?.type, aim ? "clean_cut" : undefined);
    if (aim) seen++;
  }
  assert.ok(seen >= 2 && c.house_rule.type === "clean_cut");
  // Au bord de la tolérance, c'est juste, mais pas net.
  const { g: edge } = chapter("clean_cut");
  for (let i = 0; i < 9; i++) {
    edge.toQuestion();
    const p = presetOf(content, edge.state.current.presets[0]!), mg = microgameOf(content, p.microgame_id);
    if (mg.validator_rule.check !== "within_tolerance") { edge.answer(true); continue; }
    edge.send({ type: "answer", answer: { kind: "value", value: (p.expected as number) + p.tolerance! * 0.9 } });
    assert.deepEqual([edge.of("round").at(-1)!.won, edge.of("round").at(-1)!.house], [true, null]);
    return;
  }
  assert.fail("aucun micro-jeu à viser");
});

test("la règle du personnage sert au moins deux fois avant son boss, quel que soit le tirage", () => {
  for (const [type, applies] of [["clean_cut", (id: string) => microgameOf(content, id).validator_rule.check === "within_tolerance"], ["burst", (id: string) => microgameOf(content, id).phases > 1]] as const) for (let k = 0; k < 12; k++) {
    const { g } = chapter(type, `chapitre-${k}`), ids: string[] = [], before = rules.modes.story.rounds_before_boss!;
    for (let i = 0; i < before; i++) { g.toQuestion(); ids.push(g.state.current.microgame_id); g.round(true); }
    assert.ok(ids.filter(applies).length >= 2, `${type} ${k} : ${ids.join(" ")}`);
    assert.equal(new Set(ids).size, before);
    ids.slice(1).forEach((id, i) => assert.notEqual(microgameOf(content, id).mechanic_type, microgameOf(content, ids[i]!).mechanic_type));
  }
});

test("règle « détour » : la première erreur est gratuite, pas la deuxième", () => {
  const { g } = chapter("detour");
  const start = g.toQuestion().state.players[0]!.lives!;
  g.round(false);
  assert.deepEqual([g.state.players[0]!.lives, g.of("round").at(-1)!.house?.type], [start, "detour"]);
  g.round(false);
  assert.deepEqual([g.state.players[0]!.lives, g.of("round").at(-1)!.house], [start - 1, null]);
});

test("règle « tournée d'or » : une manche sur quatre compte double", () => {
  const { c, g } = chapter("golden_round");
  assert.ok(c.house_rule.type === "golden_round");
  for (let i = 0; i < 12; i++) g.round(true);
  assert.deepEqual(g.of("round").filter((r) => r.house).map((r) => r.round), [4, 8, 12]);
  const [a, b] = g.of("round").slice(2, 4);
  assert.ok(b!.points > a!.points * 1.8);
});

test("règle « rafale » : trois calculs à la suite, une seule erreur suffit", () => {
  const { c, g } = chapter("burst");
  let bursts = 0;
  for (let i = 0; i < 12; i++) {
    g.toQuestion();
    const n = g.state.current.presets.length, round = g.state.round;
    if (n === 1) { g.answer(true); continue; }
    bursts++;
    assert.equal(new Set(g.state.current.presets).size, n);
    g.answer(true);
    assert.deepEqual([g.state.round, g.state.stage.id, g.state.current.index], [round, "playing", 1]);
    g.answer(false);
    assert.equal(g.of("round").at(-1)!.won, false);
    break;
  }
  assert.ok(bursts === 1 && c.house_rule.type === "burst");
});

test("règle « météo d'hier » : la question ratée revient et rend la vie, sans risque", () => {
  for (const second of [true, false]) {
    const { c, g } = chapter("replay");
    assert.ok(c.house_rule.type === "replay");
    const start = g.toQuestion().state.players[0]!.lives!, missed = g.state.current.presets[0];
    g.round(false);
    assert.equal(g.state.players[0]!.lives, start - 1);
    for (let i = 1; i < c.house_rule.after; i++) { g.toQuestion(); assert.notEqual(g.state.current.presets[0], missed); g.round(true); }
    g.toQuestion();
    assert.deepEqual([g.state.current.presets[0], g.state.current.special], [missed, "replay"]);
    g.round(second);
    assert.equal(g.state.players[0]!.lives, second ? start : start - 1);
    assert.equal(g.state.house.owed.length, 0);
  }
});

test("règle « temps en carton » : le temps gagné rallonge le boss, jusqu'au plafond", () => {
  const { c, g } = chapter("save_time");
  assert.ok(c.house_rule.type === "save_time");
  const boss = microgameOf(content, c.boss_microgame_id);
  for (let i = 0; i < 12; i++) g.round(true);
  g.toQuestion();
  assert.equal(g.state.current.microgame_id, boss.id);
  assert.equal(g.state.house.saved, c.house_rule.max_sec);
  const plain = game({ mode: "training", target: { kind: "microgame", id: boss.id }, level: "3e" }).toQuestion();
  assert.ok(g.state.current.seconds > plain.state.current.seconds / 1.25 + c.house_rule.max_sec - 2);
});

test("les règles ne jouent que dans leur chapitre, et leurs textes sont complets", () => {
  const g = game({ ...mixtape, level: "3e", tempo_cap: "fixe" });
  for (let i = 0; i < 40 && g.state.stage.id !== "over"; i++) g.round(i % 9 !== 8);
  assert.ok(g.of("round").every((r) => r.house === null));
  for (const { house_rule: r } of content.characters) for (const text of [r.description, r.stamp, r.announce]) if (text) assert.doesNotMatch(houseText(r, text, 2), /[{}]|NaN|undefined/);
});

test("pile de caisses : elle ne cède que si une caisse en écrase une plus légère", () => {
  const mg = content.microgames.find((m) => m.mechanic_type === "stack" && (content.presets.find((p) => p.microgame_id === m.id)!.expected as string[]).length === 4)!;
  const p = content.presets.find((x) => x.microgame_id === mg.id)!, [a, b, c, d] = p.expected as [string, string, string, string];
  const verdict = (...labels: string[]) => judge(mg, p, { kind: "labels", labels });
  assert.equal(verdict(b), "incomplete");
  assert.equal(verdict(a, c), "incomplete");
  assert.equal(verdict(a, c, b), "wrong");
  assert.equal(verdict(b, a), "wrong");
  assert.equal(verdict(a, b, c), "incomplete");
  assert.equal(verdict(a, b, c, d), "right");
});

test("deux à la fois : la bonne paire, une mauvaise paire, une seule main", () => {
  const mg = microgameOf(content, "tartine-duo"), p = presetOf(content, "tartine-duo-01");
  const verdict = (...labels: string[]) => judge(mg, p, { kind: "labels", labels });
  assert.equal(verdict("1/4"), "incomplete");
  assert.equal(verdict("3/4", "1/4"), "right");
  assert.equal(verdict("1/4", "1/2"), "wrong");
});

test("ce qui est lâché ne se reprend pas : une seule étiquette mal placée suffit", () => {
  const drop = microgameOf(content, "tartine-toboggan"), d = presetOf(content, "tartine-toboggan-01");
  assert.equal(judge(drop, d, { kind: "bins", bins: [["6/3"], []] }), "incomplete");
  assert.equal(judge(drop, d, { kind: "bins", bins: [["7/2"], []] }), "wrong");
  const line = microgameOf(content, "tartine-guirlande"), l = presetOf(content, "tartine-guirlande-01");
  assert.equal(judge(line, l, { kind: "labels", labels: ["1/5"] }), "incomplete");
  assert.equal(judge(line, l, { kind: "labels", labels: ["2/5"] }), "wrong");
});

test("compter les bonds : le chemin le plus court, ou aucun", () => {
  assert.equal(leapsTo(50, [20, 5, -5]), 4);
  assert.equal(leapsTo(-3, [1, -1]), 3);
  assert.equal(leapsTo(0, [2]), 0);
  assert.equal(leapsTo(3, [2, -2]), null);
});

test("les gestes tournent : aucun ne revient avant que la plupart des autres soient passés", () => {
  for (const level of ["6e", "3e"] as const) for (const seed of ["a", "b", "c"]) {
    const pool = playable(content, { kind: "all" }, level), rng = rngFrom(seed), kinds = new Set(pool.map((m) => m.mechanic_type)).size, seen: string[] = [];
    let bag: string[] = [], last: string | null = null;
    for (let i = 0; i < 50; i++) { const n = nextMicrogame(content, rng, bag, pool, last); bag = n.bag; last = n.mg.id; seen.push(n.mg.mechanic_type); }
    assert.ok(kinds >= 55, `${kinds} gestes en ${level}`);
    assert.equal(new Set(seen.slice(0, 40)).size, 40, `${level}, ${seed} : ${seen.join(" ")}`);
  }
});

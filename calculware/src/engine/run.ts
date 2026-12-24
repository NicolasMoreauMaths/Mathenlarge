// La partie : une machine à états sans affichage ni horloge. On lui donne des évènements
// (le temps qui passe, une réponse…), elle renvoie le nouvel état et ce qui vient de se passer.
//
//   announce ─▶ playing ─▶ success ────┬─▶ speed_up ─▶ announce…
//      ▲            └────▶ correction ─┤
//      │                               ├─▶ boss_intro ─▶ playing ⇄ boss_slip
//      └───────────────────────────────┴─▶ over
//
// L'état est un objet simple (JSON) : même graine + mêmes évènements = même partie.

import type { Content } from "../content/types.ts";
import type { Cue } from "../schemas/audio.ts";
import type { Level, Mode } from "../schemas/common.ts";
import type { Microgame } from "../schemas/microgames.ts";
import { judge } from "./judge.ts";
import type { Answer, Verdict } from "./judge.ts";
import { itemsOf, solve } from "./math/solve.ts";
import { activate, effectsOf } from "./modifiers.ts";
import { bossPresets, microgameOf, nextMicrogame, nextPreset, playable, presetOf } from "./picker.ts";
import type { Target } from "./picker.ts";
import { pick, rngFrom, shuffle } from "./rng.ts";
import type { Rng } from "./rng.ts";
import { paceAfter, paceOf, secondsFor, tempoCap } from "./tempo.ts";

export type RunConfig = {
  mode: Mode;
  /** Histoire : le personnage du chapitre. Entraînement : un personnage ou un micro-jeu. Sinon « all ». */
  target: Target;
  level: Level;
  seed: string;
  modifiers: string[];
  /** Choix des paramètres du joueur (identifiants de rules.json). */
  tempo_cap: string;
  correction: string;
  visual_aids: boolean;
  /** Micro-jeux déjà rencontrés : les autres ont une annonce plus longue. */
  seen: string[];
};

export type StageId = "announce" | "boss_intro" | "playing" | "boss_slip" | "success" | "correction" | "speed_up" | "over";
/** left : secondes restantes ; null : on attend que le joueur appuie. */
export type Stage = { id: StageId; left: number | null; total: number | null };

export type Player = { lives: number | null; score: number; streak: number; best_streak: number; fail_streak: number; successes: number; lost: number };

export type Current = {
  microgame_id: string;
  /** Questions de la manche (une seule, sauf pour un boss) et rang de celle affichée. */
  presets: string[];
  index: number;
  /** Ordre d'affichage des étiquettes, mélangé à chaque manche. */
  choices: string[];
  mult: number;
  errors: number;
  draft: Answer | null;
  /** Temps restant d'un boss pendant qu'on montre une correction. */
  paused_left: number | null;
};

export type RoundRecord = {
  type: "round"; mode: Mode; player: 0 | 1; round: number; character_id: string; microgame_id: string; is_boss: boolean;
  won: boolean; timeout: boolean; perfect: boolean; time_left_ratio: number; pace: number; streak: number; points: number;
  lives_left: number | null; modifiers: string[];
};
export type EndRecord = {
  type: "end"; mode: Mode; target: Target; outcome: "won" | "lost" | "done" | "quit"; scores: number[]; rounds: number; flawless: boolean;
  /** Relais : 0 ou 1, ou null en cas d'égalité. */
  winner: 0 | 1 | null;
};
export type Effect =
  | { type: "cue"; cue: Cue }
  | { type: "pace"; mult: number }
  | { type: "reaction"; character_id: string; kind: "streak" | "fail_streak" | "boss_intro" | "win_run"; line: string }
  | RoundRecord | EndRecord;

export type Shown = { answer: string; trap: string; preset_id: string; given: Answer | null; timeout: boolean };

export type RunState = {
  config: RunConfig;
  rng: Rng;
  stage: Stage;
  paused: boolean;
  players: Player[];
  turn: 0 | 1;
  /** Manches commencées. */
  round: number;
  since_boss: number;
  successes: number;
  pace: number;
  current: Current;
  /** Correction à montrer (« correction » et « boss_slip »). */
  shown: Shown | null;
  won_last: boolean;
  bag: string[];
  used: string[];
  seen: string[];
  last_lines: string[];
  end: EndRecord | null;
};

export type RunEvent =
  | { type: "tick"; dt: number }
  /** Geste en cours, pas encore validé : jugé seulement si le temps s'arrête. */
  | { type: "draft"; answer: Answer }
  | { type: "answer"; answer: Answer }
  /** Le joueur passe l'écran affiché (annonce, correction…). */
  | { type: "continue" }
  | { type: "pause" } | { type: "resume" } | { type: "quit" };

export type Step = { state: RunState; effects: Effect[] };

const modifiersOf = (c: Content, s: RunState) => activate(c, s.config.modifiers);
const player = (s: RunState): Player => s.players[s.turn]!;

/** Repères cachés pour ce micro-jeu ? (modificateur, ou aides coupées dans les paramètres) */
export const guidesHidden = (c: Content, s: RunState, mg: Microgame): boolean =>
  mg.visual_guides.length > 0 && (effectsOf(modifiersOf(c, s)).hideGuides || !s.config.visual_aids);

// ── Début ──────────────────────────────────────────────────────────────────────

export function startRun(content: Content, config: RunConfig): Step {
  const rules = content.rules.modes[config.mode];
  const active = activate(content, config.modifiers);
  if (config.mode === "story" && (config.target.kind !== "character" || !content.characters.some((c) => c.id === (config.target as { id: string }).id))) throw new Error("le mode Histoire demande un personnage");
  if (!content.rules.correction.choices.some((c) => c.id === config.correction)) throw new Error(`réglage de correction inconnu « ${config.correction} »`);
  if (!playable(content, config.target, config.level).length) throw new Error("aucun micro-jeu pour ce choix et cette classe");
  const lives = rules.lives === null ? null : rules.lives + effectsOf(active).extraLives;
  const fresh = (): Player => ({ lives, score: 0, streak: 0, best_streak: 0, fail_streak: 0, successes: 0, lost: 0 });
  const state: RunState = {
    config: structuredClone(config),
    rng: rngFrom(config.seed),
    stage: { id: "announce", left: 0, total: 0 },
    paused: false,
    players: config.mode === "relay" ? [fresh(), fresh()] : [fresh()],
    turn: 0, round: 0, since_boss: 0, successes: 0,
    pace: paceAfter(content, config.mode, 0, tempoCap(content, config.tempo_cap, active)),
    current: { microgame_id: "", presets: [], index: 0, choices: [], mult: 1, errors: 0, draft: null, paused_left: null },
    shown: null, won_last: false, bag: [], used: [], seen: [...config.seen], last_lines: [], end: null,
  };
  const effects: Effect[] = [{ type: "pace", mult: state.pace }];
  beginRound(content, state, effects);
  return { state, effects };
}

// ── Manches ────────────────────────────────────────────────────────────────────

function setStage(s: RunState, id: StageId, seconds: number | null): void {
  s.stage = { id, left: seconds, total: seconds };
}

function say(c: Content, s: RunState, effects: Effect[], characterId: string, kind: "streak" | "fail_streak" | "boss_intro" | "win_run"): void {
  const lines = c.characters.find((x) => x.id === characterId)!.reactions[kind];
  const fresh = lines.filter((l) => !s.last_lines.includes(l));
  const line = pick(s.rng, fresh.length ? fresh : lines);
  s.last_lines = [...s.last_lines, line].slice(-4);
  effects.push({ type: "reaction", character_id: characterId, kind, line });
}

/** Le micro-jeu de la manche : boss s'il est dû, sinon le prochain du sac. */
function chooseMicrogame(c: Content, s: RunState): Microgame {
  const { mode, target, level } = s.config;
  const due = c.rules.modes[mode].rounds_before_boss;
  if (due !== null && s.since_boss >= due) {
    if (target.kind === "character") return microgameOf(c, c.characters.find((x) => x.id === target.id)!.boss_microgame_id);
    return pick(s.rng, c.microgames.filter((m) => m.is_boss && m.id !== s.current.microgame_id));
  }
  const next = nextMicrogame(c, s.rng, s.bag, playable(c, target, level), s.current.microgame_id || null);
  s.bag = next.bag;
  return next.mg;
}

function beginRound(c: Content, s: RunState, effects: Effect[]): void {
  const { level, mode } = s.config;
  const relay = mode === "relay";
  // Relais : les manches vont par deux (même micro-jeu, même effort, même vitesse), et le premier joueur change à chaque paire.
  const second = relay && s.round % 2 === 1;
  s.round++;
  if (relay) {
    const pair = Math.floor((s.round - 1) / 2);
    s.turn = ((pair + (second ? 1 : 0)) % 2) as 0 | 1;
  }
  const mg = second ? microgameOf(c, s.current.microgame_id) : chooseMicrogame(c, s);
  const sameTier = second ? presetOf(c, s.current.presets[0]!).tier : undefined;
  // En relais, l'effort monte avec les tours de chaque joueur, pas avec le total.
  const depth = relay ? Math.ceil(s.round / 2) : s.round;
  const presets = mg.is_boss ? bossPresets(c, s.rng, mg, level, depth, s.used) : [nextPreset(c, s.rng, mg, level, depth, { used: s.used, tier: sameTier })];
  s.current = { microgame_id: mg.id, presets: presets.map((p) => p.id), index: 0, choices: [], mult: paceOf(c, mg, s.pace), errors: 0, draft: null, paused_left: null };
  s.shown = null;
  showQuestion(c, s);

  const t = c.rules.tempo;
  effects.push({ type: "cue", cue: "curtain" });
  if (mg.is_boss) {
    setStage(s, "boss_intro", t.curtain_sec + t.boss_intro_sec);
    effects.push({ type: "cue", cue: "boss_intro" });
    say(c, s, effects, mg.character_id, "boss_intro");
  } else {
    // Le geste d'un nouveau micro-jeu s'explique au rythme normal ; ensuite l'annonce suit le tempo.
    const known = s.seen.includes(mg.id);
    setStage(s, "announce", t.curtain_sec + (known ? t.announce_sec / Math.max(1, s.current.mult) : t.announce_first_sec));
    effects.push({ type: "cue", cue: "round_intro" });
  }
  if (!s.seen.includes(mg.id)) s.seen.push(mg.id);
}

/** Prépare la question affichée : étiquettes mélangées, jamais déjà rangées. */
function showQuestion(c: Content, s: RunState): void {
  const cur = s.current;
  const mg = microgameOf(c, cur.microgame_id), preset = presetOf(c, cur.presets[cur.index]!);
  s.used.push(preset.id);
  cur.draft = null;
  cur.choices = [];
  const rule = mg.validator_rule;
  if (!("over" in rule)) return;
  const labels = itemsOf(mg, preset.params, rule.over).map((it) => it.label);
  const spec = mg.param_schema.fields[rule.over]!;
  // Points d'une carte et bâtons d'un diagramme restent à leur place.
  if (spec.type === "list" && (spec.of === "point" || spec.of === "bar")) { cur.choices = labels; return; }
  const truth = solve(mg, preset.params);
  do cur.choices = shuffle(s.rng, labels);
  while (rule.check === "order" && truth.kind === "labels" && cur.choices.join("|") === truth.labels.join("|"));
}

function startPlaying(c: Content, s: RunState): void {
  setStage(s, "playing", secondsFor(microgameOf(c, s.current.microgame_id), s.current.mult));
}

const correctionSeconds = (c: Content, s: RunState) => c.rules.correction.choices.find((x) => x.id === s.config.correction)!.seconds;

function verdictOf(c: Content, s: RunState, answer: Answer): Verdict {
  const mg = microgameOf(c, s.current.microgame_id);
  return judge(mg, presetOf(c, s.current.presets[s.current.index]!), answer, guidesHidden(c, s, mg) ? c.rules.modifiers.guides_off_tolerance_mult : 1);
}

function settle(c: Content, s: RunState, effects: Effect[], right: boolean, given: Answer | null, timeout: boolean): void {
  const cur = s.current;
  const mg = microgameOf(c, cur.microgame_id);
  if (right && cur.index + 1 < cur.presets.length) {
    cur.index++;
    effects.push({ type: "cue", cue: "boss_hit" });
    showQuestion(c, s);
    return;
  }
  if (!right) {
    const preset = presetOf(c, cur.presets[cur.index]!);
    s.shown = { ...preset.correction, preset_id: preset.id, given, timeout };
    cur.errors++;
    if (mg.is_boss && !timeout && cur.errors <= c.rules.boss.errors_allowed) {
      // Une erreur pardonnée : on montre la correction, le chrono attend, et une autre question la remplace.
      cur.paused_left = s.stage.left;
      cur.presets.splice(cur.index, 1, nextPreset(c, s.rng, mg, s.config.level, s.round, { used: s.used, exclude: cur.presets }).id);
      setStage(s, "boss_slip", correctionSeconds(c, s));
      effects.push({ type: "cue", cue: "round_fail" });
      return;
    }
  }
  finishRound(c, s, effects, mg, right, timeout);
}

function finishRound(c: Content, s: RunState, effects: Effect[], mg: Microgame, won: boolean, timeout: boolean): void {
  const p = player(s), sc = c.rules.scoring, react = c.rules.reactions;
  const ratio = won ? s.stage.left! / s.stage.total! : 0;
  let points = 0;
  if (won) {
    p.streak++; p.successes++; p.fail_streak = 0;
    p.best_streak = Math.max(p.best_streak, p.streak);
    s.successes++;
    const base = (mg.is_boss ? sc.boss : sc.success) + sc.speed_bonus_max * ratio + Math.min(sc.streak_bonus_max, (p.streak - 1) * sc.streak_bonus_step);
    points = Math.round(base * effectsOf(modifiersOf(c, s)).scoreMult);
    p.score += points;
  } else {
    p.streak = 0; p.fail_streak++; p.lost++;
    if (p.lives !== null) p.lives--;
  }
  s.won_last = won;
  s.since_boss = mg.is_boss ? (won || !c.rules.modes[s.config.mode].boss_retry ? 0 : s.since_boss) : s.since_boss + 1;
  effects.push({
    type: "round", mode: s.config.mode, player: s.turn, round: s.round, character_id: mg.character_id, microgame_id: mg.id, is_boss: mg.is_boss,
    won, timeout: timeout && !won, perfect: won && s.current.errors === 0, time_left_ratio: ratio, pace: s.pace, streak: p.streak, points, lives_left: p.lives, modifiers: s.config.modifiers,
  });
  effects.push({ type: "cue", cue: won ? (mg.is_boss ? "boss_win" : "round_win") : "round_fail" });
  if (won && !mg.is_boss && p.streak % react.streak_every === 0) say(c, s, effects, mg.character_id, "streak");
  if (!won && p.fail_streak % react.fail_streak_every === 0) say(c, s, effects, mg.character_id, "fail_streak");
  if (won) setStage(s, "success", c.rules.tempo.success_sec / Math.max(1, s.current.mult));
  else setStage(s, "correction", correctionSeconds(c, s));
}

/** Fin de manche : la partie s'arrête, accélère ou continue. */
function afterRound(c: Content, s: RunState, effects: Effect[]): void {
  const mode = c.rules.modes[s.config.mode], relay = s.config.mode === "relay";
  const boss = microgameOf(c, s.current.microgame_id).is_boss;
  const midPair = relay && s.round % 2 === 1;
  if (!midPair) {
    if (s.config.mode === "story" && boss && s.won_last) return finish(c, s, effects, "won");
    if (s.players.some((p) => p.lives !== null && p.lives <= 0)) return finish(c, s, effects, relay ? "done" : "lost");
    if (mode.rounds_total !== null && s.round >= mode.rounds_total) return finish(c, s, effects, "done");
    const pace = paceAfter(c, s.config.mode, s.successes, tempoCap(c, s.config.tempo_cap, modifiersOf(c, s)));
    if (pace > s.pace) {
      s.pace = pace;
      setStage(s, "speed_up", c.rules.tempo.speed_up_sec);
      effects.push({ type: "pace", mult: pace }, { type: "cue", cue: "speed_up" });
      return;
    }
  }
  beginRound(c, s, effects);
}

function finish(c: Content, s: RunState, effects: Effect[], outcome: EndRecord["outcome"]): void {
  const [a, b] = s.players;
  let winner: 0 | 1 | null = null;
  if (b && outcome === "done") {
    // Celui qui a encore des vies l'emporte ; sinon, le meilleur score.
    const alive = [a!, b].map((p) => p.lives === null || p.lives > 0);
    winner = alive[0] !== alive[1] ? (alive[0] ? 0 : 1) : a!.score === b.score ? null : a!.score > b.score ? 0 : 1;
  }
  s.end = { type: "end", mode: s.config.mode, target: s.config.target, outcome, scores: s.players.map((p) => p.score), rounds: s.round, flawless: outcome !== "quit" && s.players.every((p) => p.lost === 0), winner };
  setStage(s, "over", null);
  effects.push(s.end);
  if (outcome === "won") say(c, s, effects, microgameOf(c, s.current.microgame_id).character_id, "win_run");
  if (outcome === "lost") effects.push({ type: "cue", cue: "game_over" });
}

/** L'écran affiché est terminé (temps écoulé ou joueur pressé). */
function leaveStage(c: Content, s: RunState, effects: Effect[]): void {
  switch (s.stage.id) {
    case "announce": case "boss_intro": return startPlaying(c, s);
    case "success": case "correction": return afterRound(c, s, effects);
    case "speed_up": return beginRound(c, s, effects);
    case "boss_slip": {
      const total = secondsFor(microgameOf(c, s.current.microgame_id), s.current.mult);
      s.stage = { id: "playing", left: s.current.paused_left, total };
      s.current.paused_left = null;
      s.shown = null;
      return showQuestion(c, s);
    }
    case "playing": {
      // Temps écoulé : le geste en cours compte s'il est juste (curseur bien placé, mais pas lâché).
      const draft = s.current.draft;
      const right = draft !== null && verdictOf(c, s, draft) === "right";
      const more = s.current.index + 1 < s.current.presets.length;
      s.stage.left = 0;
      return settle(c, s, effects, right && !more, draft, true);
    }
    case "over": return;
  }
}

// ── Évènements ─────────────────────────────────────────────────────────────────

export function step(content: Content, before: RunState, event: RunEvent): Step {
  const s = structuredClone(before);
  const effects: Effect[] = [];
  if (s.stage.id === "over") return { state: s, effects };
  switch (event.type) {
    case "pause": s.paused = true; break;
    case "resume": s.paused = false; break;
    case "quit": finish(content, s, effects, "quit"); break;
    case "draft": if (s.stage.id === "playing" && !s.paused) s.current.draft = event.answer; break;
    case "answer": {
      if (s.stage.id !== "playing" || s.paused) break;
      const verdict = verdictOf(content, s, event.answer);
      if (verdict === "incomplete") s.current.draft = event.answer;
      else settle(content, s, effects, verdict === "right", event.answer, false);
      break;
    }
    // On peut écourter un écran, jamais la question elle-même.
    case "continue": if (s.stage.id !== "playing" && !s.paused) leaveStage(content, s, effects); break;
    case "tick": {
      if (s.paused || s.stage.left === null || !(event.dt > 0)) break;
      const was = s.stage.left;
      s.stage.left = Math.max(0, was - event.dt);
      if (s.stage.left === 0) { leaveStage(content, s, effects); break; }
      const last = content.rules.tempo.last_seconds;
      if (s.stage.id === "playing" && s.stage.left <= last && (was > last || Math.ceil(was) !== Math.ceil(s.stage.left))) effects.push({ type: "cue", cue: "last_seconds" });
      break;
    }
  }
  return { state: s, effects };
}

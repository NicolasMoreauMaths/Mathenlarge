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
import type { HouseRule } from "../schemas/characters.ts";
import type { Level, Mode } from "../schemas/common.ts";
import type { Microgame } from "../schemas/microgames.ts";
import { judge } from "./judge.ts";
import type { Answer, Verdict } from "./judge.ts";
import { formatNumber } from "./math/quantity.ts";
import { itemsOf, solve } from "./math/solve.ts";
import { activate, effectsOf } from "./modifiers.ts";
import { difficultyOf, drawPranks, drawStaging, prankOf, stagingOf } from "./pranks.ts";
import { askedOf, correctionOf, itemCount, lighten } from "./question.ts";
import type { Asked } from "./question.ts";
import { dailyPool, drawGuests, drawPresets, microgameOf, nextMicrogame, nextPreset, openBosses, playable, presetOf } from "./picker.ts";
import type { Target } from "./picker.ts";
import { pick, rngFrom, shuffle } from "./rng.ts";
import type { Rng } from "./rng.ts";
import { guestSeconds, leastSeconds, neededFor, paceAfter, paceOf, secondsFor, tempoCap } from "./tempo.ts";

export type RunConfig = {
  mode: Mode;
  /** Histoire : le personnage du chapitre. Entraînement : un personnage ou un micro-jeu. Sinon « all ». */
  target: Target;
  level: Level;
  /** Difficulté choisie (identifiant de rules.json). */
  difficulty: string;
  /** Faux : le joueur a coupé les farces dans les paramètres. */
  pranks: boolean;
  seed: string;
  modifiers: string[];
  /** Choix des paramètres du joueur (identifiants de rules.json). */
  tempo_cap: string;
  correction: string;
  visual_aids: boolean;
  /** Défi du jour : le jour (AAAA-MM-JJ) si cet essai compte ; null pour toute autre partie. */
  day: string | null;
  /** Défi du jour : numéro du jour, pour faire tourner les gestes d'un jour à l'autre. */
  turn_of_day?: number;
  /** Micro-jeux déjà rencontrés : les autres ont une annonce plus longue. */
  seen: string[];
  /** Micro-jeux des dernières parties : ils passent après les autres. */
  recent: string[];
};

export type StageId = "announce" | "boss_intro" | "playing" | "boss_slip" | "success" | "correction" | "speed_up" | "over";
/** left : secondes restantes ; null : on attend que le joueur appuie. */
export type Stage = { id: StageId; left: number | null; total: number | null };

export type Player = { lives: number | null; score: number; streak: number; best_streak: number; fail_streak: number; successes: number; lost: number };

export type Current = {
  /** Le micro-jeu de la manche : c'est lui qui compte dans les records. */
  microgame_id: string;
  /** Le micro-jeu de chaque question : un boss emprunte des épreuves à son personnage. */
  games: string[];
  /** Questions de la manche (une seule, sauf pour un boss) et rang de celle affichée. */
  presets: string[];
  /** Ce que chaque question montre vraiment : la difficulté peut enlever des étiquettes. */
  params: Record<string, unknown>[];
  /** Où se pose chaque question (identifiants de rules.json). */
  stagings: string[];
  index: number;
  /** Ordre d'affichage des étiquettes, mélangé à chaque manche. */
  choices: string[];
  /** Relier : la colonne d'en face, mélangée elle aussi. */
  partners: string[];
  mult: number;
  /** Durée de la manche, vitesse comprise. */
  seconds: number;
  errors: number;
  draft: Answer | null;
  /** Manche spéciale de la règle de la maison : points multipliés, ou question ratée qui revient. */
  special: "golden" | "replay" | null;
  /** Temps restant d'un boss pendant qu'on montre une correction. */
  paused_left: number | null;
  /** Farces de la manche. */
  pranks: string[];
};

export type RoundRecord = {
  type: "round"; mode: Mode; day: string | null; level: Level; player: 0 | 1; round: number; character_id: string; microgame_id: string; is_boss: boolean;
  /** Mini-jeux empruntés par un boss : leurs gestes viennent de passer. */
  guests: string[];
  won: boolean; timeout: boolean; perfect: boolean; time_left_ratio: number; pace: number; streak: number; points: number;
  lives_left: number | null; modifiers: string[]; difficulty: string; pranks: string[];
  /** Règle de la maison qui vient de jouer, et son nombre (points, secondes…). */
  house: { type: HouseRule["type"]; n: number } | null;
};
export type EndRecord = {
  type: "end"; mode: Mode; day: string | null; target: Target; outcome: "won" | "lost" | "done" | "quit"; scores: number[]; rounds: number; flawless: boolean; difficulty: string;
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
  /** Règle de la maison : erreurs encore gratuites, secondes de côté pour le boss, questions à revoir. */
  house: { free: number; saved: number; owed: { microgame_id: string; preset: string; due: number }[] };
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
const diffOf = (c: Content, s: RunState) => difficultyOf(c, s.config.difficulty);
/** Vitesse de la partie en ce moment. */
const paceNow = (c: Content, s: RunState): number =>
  paceAfter(c, s.config.mode, c.rules.modes[s.config.mode].same_for_all ? s.round : s.successes, tempoCap(c, s.config.tempo_cap, modifiersOf(c, s)), diffOf(c, s));
/** La question en cours, telle qu'elle est posée au joueur. */
export const asked = (c: Content, s: RunState): Asked =>
  askedOf(microgameOf(c, s.current.games[s.current.index]!), presetOf(c, s.current.presets[s.current.index]!), s.current.params[s.current.index]!, diffOf(c, s).questions.reversed);
const player = (s: RunState): Player => s.players[s.turn]!;

/** Règle de la maison en vigueur : celle du personnage, dans son chapitre seulement. */
export const houseRule = (c: Content, config: RunConfig): HouseRule | null =>
  config.mode === "story" && config.target.kind === "character" ? c.characters.find((x) => x.id === (config.target as { id: string }).id)!.house_rule : null;

/** Un texte de la règle, trous remplis : « {n} » par le moteur, les autres par ses réglages. */
export const houseText = (rule: HouseRule, text: string, n = 0): string =>
  text.replace(/\{(\w+)\}/g, (_, k: string) => formatNumber(k === "n" ? n : (rule as unknown as Record<string, number>)[k]!));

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
  const diff = difficultyOf(content, config.difficulty);
  // Quoi qu'on ait choisi, il reste toujours une vie au départ.
  const lives = rules.lives === null ? null : Math.max(1, rules.lives + effectsOf(active).extraLives + diff.extra_lives);
  const rule = houseRule(content, config);
  const fresh = (): Player => ({ lives, score: 0, streak: 0, best_streak: 0, fail_streak: 0, successes: 0, lost: 0 });
  const state: RunState = {
    config: structuredClone(config),
    rng: rngFrom(config.seed),
    stage: { id: "announce", left: 0, total: 0 },
    paused: false,
    players: config.mode === "relay" ? [fresh(), fresh()] : [fresh()],
    turn: 0, round: 0, since_boss: 0, successes: 0,
    pace: paceAfter(content, config.mode, 0, tempoCap(content, config.tempo_cap, active), diff),
    current: { microgame_id: "", games: [], presets: [], params: [], stagings: [], index: 0, choices: [], partners: [], mult: 1, seconds: 0, errors: 0, draft: null, special: null, paused_left: null, pranks: [] },
    shown: null, won_last: false, bag: [], used: [], seen: [...config.seen], last_lines: [], house: { free: rule?.type === "detour" ? rule.free : 0, saved: 0, owed: [] }, end: null,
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
    const open = openBosses(c, level, target);
    if (s.config.turn_of_day !== undefined) return open[s.config.turn_of_day % open.length]!;
    return pick(s.rng, open.length > 1 ? open.filter((m) => m.id !== s.current.microgame_id) : open);
  }
  const rule = houseRule(c, s.config), signature = rule?.type === "clean_cut" ? (m: Microgame) => m.validator_rule.check === "within_tolerance" : rule?.type === "burst" ? (m: Microgame) => m.phases > 1 : null;
  const [known, recent] = c.rules.modes[mode].same_for_all ? [[], []] : [s.seen, s.config.recent];
  const day = s.config.turn_of_day, pool = day === undefined || due === null ? playable(c, target, level) : dailyPool(c, level, day, due);
  const next = nextMicrogame(c, s.rng, s.bag, pool, s.current.microgame_id || null, known, recent, signature && due ? { signature, before: due } : null);
  s.bag = next.bag;
  return next.mg;
}

function beginRound(c: Content, s: RunState, effects: Effect[]): void {
  const { level, mode } = s.config;
  const relay = mode === "relay", diff = diffOf(c, s);
  // Relais : les manches vont par deux (même micro-jeu, même effort, même vitesse), et le premier joueur change à chaque paire.
  const second = relay && s.round % 2 === 1;
  s.round++;
  // Même série pour tous : le hasard repart de la graine à chaque manche, quoi qu'il se soit passé avant.
  if (c.rules.modes[mode].same_for_all) s.rng = rngFrom(`${s.config.seed}:${s.round}`);
  if (relay) {
    const pair = Math.floor((s.round - 1) / 2);
    s.turn = ((pair + (second ? 1 : 0)) % 2) as 0 | 1;
  }
  const rule = houseRule(c, s.config);
  const chosen = second ? microgameOf(c, s.current.microgame_id) : chooseMicrogame(c, s);
  // Une question ratée revient à son heure, sauf si le boss attend.
  const owed = chosen.is_boss ? undefined : s.house.owed.find((o) => o.due <= s.round);
  if (owed) { s.house.owed = s.house.owed.filter((o) => o !== owed); if (chosen.id !== owed.microgame_id) s.bag = [chosen.id, ...s.bag]; }
  const mg = owed ? microgameOf(c, owed.microgame_id) : chosen;
  const special = owed ? "replay" : rule?.type === "golden_round" && !mg.is_boss && s.round % rule.every === 0 ? "golden" : null;
  const sameTier = second ? presetOf(c, s.current.presets[0]!).tier : undefined;
  // En relais, l'effort monte avec les tours de chaque joueur, pas avec le total.
  const depth = relay ? Math.ceil(s.round / 2) : s.round;
  const presets = owed ? [presetOf(c, owed.preset)] : drawPresets(c, s.rng, mg, level, depth, diff.questions.tier_from_round, s.used, sameTier);
  const guests = mg.is_boss ? drawGuests(c, s.rng, mg, level, c.rules.modes[mode].same_for_all ? c.microgames.map((m) => m.id) : s.seen, s.used.map((id) => presetOf(c, id).microgame_id)) : [];
  const invited = guests.map((g) => nextPreset(c, s.rng, g, level, depth, diff.questions.tier_from_round, { used: s.used }));
  // Boss : les épreuves surprises d'abord, sa propre question pour finir.
  const games = [...guests, ...presets.map(() => mg)], asks = [...invited, ...presets];
  const mult = paceOf(c, mg, s.pace);
  const params = asks.map((p, i) => lighten(s.rng, games[i]!, p, diff, depth, c.rules));
  // Relais : les deux joueurs subissent les mêmes farces.
  const drawn = second ? s.current.pranks : drawPranks(c, s.rng, diff, mg, depth, s.current.pranks, games.map((g) => g.mechanic_type));
  // Le tirage a toujours lieu : couper les farces ne change pas la série du défi du jour.
  const pranks = s.config.pranks ? drawn : [], played = pranks.map((id) => prankOf(c, id));
  // La question change de place à chaque fois. Relais : aux mêmes endroits pour les deux joueurs.
  const stagings = second ? s.current.stagings : asks.reduce<string[]>((out) => [...out, drawStaging(c, s.rng, diff, depth, out.at(-1) ?? s.current.stagings.at(-1) ?? null).id], []);
  const moves = stagings.reduce((n, id) => n + stagingOf(c, id).bonus_sec, 0);
  const extra = params.reduce((n, p, i) => n + itemCount(games[i]!, p) * diff.questions.sec_per_item, moves) + guests.reduce((n, g) => n + guestSeconds(c, g), 0);
  // Plus la partie va vite, plus le chrono est court, mais jamais trop pour répondre à la question affichée.
  const posed = asks.map((p, i) => askedOf(games[i]!, p, params[i]!, diff.questions.reversed));
  const seconds = Math.max(secondsFor(c, mg, asks, mult, played, extra), leastSeconds(c.rules, posed, mult, diff, played, moves));
  s.current = { microgame_id: mg.id, games: games.map((g) => g.id), presets: asks.map((p) => p.id), params, stagings, index: 0, choices: [], partners: [], mult, seconds: seconds + (mg.is_boss ? s.house.saved : 0), errors: 0, draft: null, special, paused_left: null, pranks };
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
  const { mg, preset } = asked(c, s);
  s.used.push(preset.id);
  cur.draft = null;
  cur.choices = [];
  cur.partners = [];
  const rule = mg.validator_rule;
  if (!("over" in rule)) return;
  const labels = itemsOf(mg, preset.params, rule.over).map((it) => it.label);
  const spec = mg.param_schema.fields[rule.over]!;
  // Points d'une carte et bâtons d'un diagramme restent à leur place.
  // En rythme, les nombres défilent dans l'ordre.
  if (mg.mechanic_type === "beat" || mg.mechanic_type === "flip" || (spec.type === "list" && (spec.of === "point" || spec.of === "bar"))) { cur.choices = labels; return; }
  // Rangées à franchir : on mélange chaque rangée, jamais l'ordre des rangées.
  if ("row" in mg.view) { const { row } = mg.view; for (let i = 0; i < labels.length; i += row) cur.choices.push(...shuffle(s.rng, labels.slice(i, i + row))); return; }
  const truth = solve(mg, preset.params);
  do cur.choices = shuffle(s.rng, labels);
  while (rule.check === "order" && truth.kind === "labels" && cur.choices.join("|") === truth.labels.join("|"));
  if (rule.check === "pairs") cur.partners = shuffle(s.rng, itemsOf(mg, preset.params, rule.with).map((it) => it.label));
}

function startPlaying(s: RunState): void {
  setStage(s, "playing", s.current.seconds);
}

const correctionSeconds = (c: Content, s: RunState) => c.rules.correction.choices.find((x) => x.id === s.config.correction)!.seconds;

function verdictOf(c: Content, s: RunState, answer: Answer): Verdict {
  const { mg, preset } = asked(c, s);
  return judge(mg, preset, answer, guidesHidden(c, s, mg) ? c.rules.modifiers.guides_off_tolerance_mult : 1);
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
    const quiz = microgameOf(c, cur.games[cur.index]!);
    s.shown = { ...correctionOf(c, quiz, preset, cur.params[cur.index]!, diffOf(c, s).questions.reversed), preset_id: preset.id, given, timeout };
    cur.errors++;
    if (mg.is_boss && !timeout && cur.errors <= c.rules.boss.errors_allowed) {
      // Une erreur pardonnée : on montre la correction, le chrono attend, et une autre question la remplace.
      cur.paused_left = s.stage.left;
      const diff = diffOf(c, s), next = nextPreset(c, s.rng, quiz, s.config.level, s.round, diff.questions.tier_from_round, { used: s.used, exclude: cur.presets });
      cur.presets.splice(cur.index, 1, next.id);
      cur.params.splice(cur.index, 1, lighten(s.rng, quiz, next, diff, s.round, c.rules));
      // Pardonner n'a de sens que s'il reste de quoi répondre à la suite.
      const rest = cur.presets.slice(cur.index).map((id, i) => askedOf(microgameOf(c, cur.games[cur.index + i]!), presetOf(c, id), cur.params[cur.index + i]!, diff.questions.reversed));
      cur.paused_left = Math.min(cur.seconds, Math.max(cur.paused_left!, neededFor(c.rules, rest, cur.mult)));
      setStage(s, "boss_slip", correctionSeconds(c, s));
      effects.push({ type: "cue", cue: "round_fail" });
      return;
    }
  }
  finishRound(c, s, effects, mg, right, timeout, given);
}

function finishRound(c: Content, s: RunState, effects: Effect[], mg: Microgame, won: boolean, timeout: boolean, given: Answer | null): void {
  const p = player(s), sc = c.rules.scoring, react = c.rules.reactions;
  const ratio = won ? s.stage.left! / s.stage.total! : 0;
  const rule = houseRule(c, s.config), { special } = s.current, p0 = asked(c, s).preset;
  let points = 0, house: RoundRecord["house"] = null;
  const plays = (n: number) => { house = { type: rule!.type, n }; };
  if (won) {
    p.streak++; p.successes++; p.fail_streak = 0;
    p.best_streak = Math.max(p.best_streak, p.streak);
    s.successes++;
    let base = (mg.is_boss ? sc.boss : sc.success) + sc.speed_bonus_max * ratio + Math.min(sc.streak_bonus_max, (p.streak - 1) * sc.streak_bonus_step);
    if (rule?.type === "clean_cut" && asked(c, s).mg.validator_rule.check === "within_tolerance" && given && judge(asked(c, s).mg, p0, given, rule.within) === "right") { base += rule.points; plays(rule.points); }
    if (rule?.type === "golden_round" && special === "golden") { base *= rule.mult; plays(rule.mult); }
    if (rule?.type === "hidden_clock") base *= rule.mult;
    if (rule?.type === "save_time" && !mg.is_boss) {
      const more = Math.round(Math.min(rule.max_sec - s.house.saved, s.stage.left! * rule.ratio) * 10) / 10;
      if (more > 0) { s.house.saved = Math.round((s.house.saved + more) * 10) / 10; plays(more); }
    }
    if (special === "replay" && p.lives !== null) { p.lives++; plays(1); }
    points = Math.round(base * effectsOf(modifiersOf(c, s)).scoreMult * diffOf(c, s).score_mult);
    p.score += points;
  } else {
    p.streak = 0; p.fail_streak++; p.lost++;
    if (s.house.free > 0) { s.house.free--; plays(s.house.free); }
    // Revoir une question ratée ne fait courir aucun risque.
    else if (p.lives !== null && special !== "replay") p.lives--;
    if (rule?.type === "replay" && !mg.is_boss && special !== "replay") s.house.owed.push({ microgame_id: mg.id, preset: p0.id, due: s.round + rule.after });
  }
  s.won_last = won;
  s.since_boss = mg.is_boss ? (won || !c.rules.modes[s.config.mode].boss_retry ? 0 : s.since_boss) : s.since_boss + 1;
  effects.push({
    type: "round", mode: s.config.mode, day: s.config.day, level: s.config.level, player: s.turn, round: s.round, character_id: mg.character_id, microgame_id: mg.id, is_boss: mg.is_boss, guests: s.current.games.filter((id) => id !== mg.id),
    won, timeout: timeout && !won, perfect: won && s.current.errors === 0, time_left_ratio: ratio, pace: s.pace, streak: p.streak, points, lives_left: p.lives, modifiers: s.config.modifiers, difficulty: s.config.difficulty, pranks: s.current.pranks, house,
  });
  effects.push({ type: "cue", cue: won ? (mg.is_boss ? "boss_win" : "round_win") : timeout ? "time_up" : "round_fail" });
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
    const pace = paceNow(c, s);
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
  s.end = { type: "end", mode: s.config.mode, day: s.config.day, target: s.config.target, outcome, scores: s.players.map((p) => p.score), rounds: s.round, flawless: outcome !== "quit" && s.players.every((p) => p.lost === 0), difficulty: s.config.difficulty, winner };
  setStage(s, "over", null);
  effects.push(s.end);
  if (outcome === "won") say(c, s, effects, microgameOf(c, s.current.microgame_id).character_id, "win_run");
  if (outcome === "lost") effects.push({ type: "cue", cue: "game_over" });
}

/** L'écran affiché est terminé (temps écoulé ou joueur pressé). */
function leaveStage(c: Content, s: RunState, effects: Effect[]): void {
  switch (s.stage.id) {
    case "announce": case "boss_intro": return startPlaying(s);
    case "success": case "correction": return afterRound(c, s, effects);
    case "speed_up": return beginRound(c, s, effects);
    case "boss_slip": {
      s.stage = { id: "playing", left: s.current.paused_left, total: s.current.seconds };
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

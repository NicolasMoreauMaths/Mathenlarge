// Progression : mesure une partie, cumule les parties, juge les conditions
// des succès. Aucun succès n'est décrit ici : ils viennent d'achievements.json.

import type { Achievement, Condition, ConditionLeaf } from "../schemas/progress.ts";
import type { RunState } from "./run.ts";

/** Statistiques chiffrées ; une clé peut être précisée : « theme_ok@fractions », « wins@3e ». */
export type Tally = Record<string, number>;

const SUMMED = ["correct", "hinted", "wrong", "answers", "combats", "elites", "bosses", "rooms"] as const;

export const isFinished = (run: RunState): boolean => run.screen.kind === "victory" || run.screen.kind === "defeat";

/** Tout ce que le moteur sait mesurer sur une partie (terminée ou non). */
export function runTally(run: RunState): Tally {
  const s = run.stats;
  const answers = s.correct + s.hinted + s.wrong;
  const victory = run.screen.kind === "victory" ? 1 : 0;
  const hp = run.screen.kind === "defeat" ? 0 : run.screen.kind === "combat" ? run.screen.combat.player.hp : run.hp;
  const t: Tally = {
    correct: s.correct, hinted: s.hinted, wrong: s.wrong, answers,
    accuracy: answers ? Math.round(((s.correct + s.hinted) / answers) * 100) : 0,
    best_streak: Math.max(s.bestStreak, run.streak),
    combats: s.combats, elites: s.elites, bosses: s.bosses, rooms: s.rooms,
    /** chapitres terminés */
    act: run.act - 1 + victory,
    victory,
    hp: Math.max(0, hp), hp_percent: Math.round((Math.max(0, hp) / run.maxHp) * 100),
    gold: run.gold, deck_size: run.deck.length, relics: run.relics.length,
    upgraded: run.deck.filter((c) => c.upgraded).length,
    daily: run.daily ? 1 : 0,
  };
  t[`victory@${run.level}`] = victory;
  if (run.deckId) t[`victory@${run.deckId}`] = victory;
  for (const [theme, v] of Object.entries(s.byTheme)) t[`theme_ok@${theme}`] = v.ok;
  return t;
}

function add(into: Tally, key: string, n: number): void {
  if (n) into[key] = (into[key] ?? 0) + n;
}
function raise(into: Tally, key: string, n: number): void {
  if (n > (into[key] ?? 0)) into[key] = n;
}

/** Ajoute à un cumul ce qu'apporte une partie. `finished` : la partie compte alors comme jouée (et gagnée ou non). */
function withRun(career: Tally, run: RunState, finished: boolean, score: number): Tally {
  const out = { ...career };
  const t = runTally(run);
  for (const k of SUMMED) add(out, k, t[k] ?? 0);
  for (const [k, v] of Object.entries(t)) if (k.startsWith("theme_ok@")) add(out, k, v);
  raise(out, "best_streak", t.best_streak ?? 0);
  raise(out, "best_act", t.act ?? 0);
  if (finished) {
    add(out, "runs", 1);
    add(out, `runs@${run.level}`, 1);
    add(out, "wins", t.victory ?? 0);
    add(out, `wins@${run.level}`, t.victory ?? 0);
    if (run.deckId) { add(out, `runs@${run.deckId}`, 1); add(out, `wins@${run.deckId}`, t.victory ?? 0); }
    // une victoire ouvre la relecture suivante de ce deck
    if (run.deckId && t.victory) { raise(out, `reread@${run.deckId}`, (run.reread ?? 0) + 1); raise(out, "best_reread", run.reread ?? 0); }
    if (run.daily) { add(out, "daily_runs", 1); add(out, "daily_wins", t.victory ?? 0); raise(out, "best_score", score); }
  }
  return out;
}

/** Cumul à afficher et à juger pendant une partie : parties terminées + partie en cours. */
export function careerView(career: Tally, run: RunState | null): Tally {
  return run && !isFinished(run) ? withRun(career, run, false, 0) : { ...career };
}

/** Cumul après une partie terminée (à appeler une seule fois par partie). */
export function commitRun(career: Tally, run: RunState, score = 0): Tally {
  return withRun(career, run, true, score);
}

export type ProgressContext = { career: Tally; run: Tally | null };

const keyOf = (c: ConditionLeaf): string => c.stat + (c.theme ? `@${c.theme}` : "") + (c.level ? `@${c.level}` : "") + (c.deck ? `@${c.deck}` : "");

export function statValue(c: ConditionLeaf, ctx: ProgressContext): number {
  return (c.scope === "run" ? ctx.run : ctx.career)?.[keyOf(c)] ?? 0;
}

export function holds(c: Condition, ctx: ProgressContext): boolean {
  if ("all" in c) return c.all.every((x) => holds(x, ctx));
  if ("any" in c) return c.any.some((x) => holds(x, ctx));
  if (c.scope === "run" && !ctx.run) return false;
  const v = statValue(c, ctx);
  return (c.min === undefined || v >= c.min) && (c.max === undefined || v <= c.max);
}

/** Avancement d'une condition simple (« au moins N ») : sert à dessiner une jauge. */
export function progressOf(c: Condition, ctx: ProgressContext): { value: number; target: number } | null {
  if ("all" in c || "any" in c || c.min === undefined || c.max !== undefined || c.min <= 1) return null;
  return { value: Math.min(c.min, statValue(c, ctx)), target: c.min };
}

/** Succès qui viennent d'être mérités. `finished` : la partie est terminée (les succès « run_end » sont alors jugés). */
export function newlyEarned(defs: readonly Achievement[], owned: readonly string[], ctx: ProgressContext, finished: boolean): string[] {
  const has = new Set(owned);
  return defs.filter((a) => !has.has(a.id) && (a.when === "anytime" || finished) && holds(a.condition, ctx)).map((a) => a.id);
}

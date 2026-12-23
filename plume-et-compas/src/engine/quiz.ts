// Choix des exercices : par étiquette de carte, niveau et difficulté, sans
// répétition récente — et règles du Combo Précision / Contre-coup.
// Les exercices eux-mêmes viennent des banques (aucun n'est écrit ici).

import type { Exercise } from "../schemas/math-bank.ts";
import type { Rules } from "../schemas/rules.ts";
import type { Level, Tier } from "../schemas/common.ts";
import { weightedPick } from "./rng.ts";
import type { RngState } from "./rng.ts";

export type QuizHistory = {
  /** identifiants des derniers exercices posés (le plus récent à la fin) */
  recent: string[];
  /** nombre de fois où chaque exercice a été posé */
  seen: Record<string, number>;
};

export const emptyHistory = (): QuizHistory => ({ recent: [], seen: {} });

export type QuizRequest = {
  tags: string[];
  level: Level;
  /** difficulté souhaitée [min, max] */
  range: [number, number];
};

export function matchesTags(ex: Exercise, tags: string[]): boolean {
  return tags.includes(ex.theme) || ex.tags.some((t) => tags.includes(t));
}

/**
 * Tire un exercice. Ordre de préférence :
 *  1. difficulté dans l'intervalle (élargi d'un cran à la fois si aucun exercice),
 *  2. pas posé récemment (fenêtre `window`, réduite si la banque est petite),
 *  3. parmi ceux qui restent, les moins vus sont favorisés.
 */
export function pickExercise(pool: Exercise[], req: QuizRequest, history: QuizHistory, rng: RngState, window: number): Exercise | null {
  const eligible = pool.filter((e) => e.level === req.level && matchesTags(e, req.tags));
  if (eligible.length === 0) return null;
  let [lo, hi] = req.range;
  let inRange = eligible.filter((e) => e.difficulty >= lo && e.difficulty <= hi);
  while (inRange.length === 0 && (lo > 1 || hi < 5)) {
    lo = Math.max(1, lo - 1);
    hi = Math.min(5, hi + 1);
    inRange = eligible.filter((e) => e.difficulty >= lo && e.difficulty <= hi);
  }
  // on garde toujours au moins un tiers des candidats disponibles
  const effectiveWindow = Math.min(window, Math.floor((inRange.length * 2) / 3));
  const recent = new Set(effectiveWindow > 0 ? history.recent.slice(-effectiveWindow) : []);
  let candidates = inRange.filter((e) => !recent.has(e.id));
  if (candidates.length === 0) candidates = inRange;
  const chosen = weightedPick(rng, candidates, (e) => 1 / (1 + (history.seen[e.id] ?? 0)) ** 2);
  recordExercise(history, chosen.id, window);
  return chosen;
}

export function recordExercise(history: QuizHistory, id: string, window: number): void {
  history.recent.push(id);
  if (history.recent.length > window * 2) history.recent.splice(0, history.recent.length - window * 2);
  history.seen[id] = (history.seen[id] ?? 0) + 1;
}

/** Difficulté des questions selon l'acte, le type de salle, et les erreurs récentes (on allège, on ne bloque jamais). */
export function difficultyRange(rules: Rules, act: number, kind: Tier | "event", wrongStreak: number): [number, number] {
  const row = rules.quiz.difficulty.find((d) => d.act === act) ?? rules.quiz.difficulty[rules.quiz.difficulty.length - 1]!;
  let [lo, hi] = row[kind];
  if (wrongStreak >= rules.quiz.adaptive.ease_after_wrong) {
    lo = Math.max(1, lo - rules.quiz.adaptive.ease_by);
    hi = Math.max(lo, hi - rules.quiz.adaptive.ease_by);
  }
  return [lo, hi];
}

/** Issue d'une question : none = la carte ne pose pas de question. */
export type QuizOutcome = "correct" | "hinted" | "wrong" | "none";

export type QuizResolution = {
  outcome: QuizOutcome;
  /** multiplicateur appliqué aux effets « scaled_effects » de la carte */
  multiplier: number;
  /** série de bonnes réponses après cette question */
  streak: number;
  label: string;
  /** vrai si les effets bonus « combo » de la carte s'appliquent */
  combo: boolean;
};

export type QuizModifiers = { precisionBonus?: number; backlashBonus?: number; hintKeepsStreak?: boolean };

/** Applique les règles du Combo Précision (bonne réponse) et du Contre-coup (erreur). */
export function resolveQuiz(rules: Rules, streak: number, outcome: QuizOutcome, mods: QuizModifiers = {}): QuizResolution {
  const q = rules.quiz;
  switch (outcome) {
    case "none":
      return { outcome, multiplier: 1, streak, label: "", combo: false };
    case "correct": {
      const next = streak + 1;
      const tier = [...q.precision].reverse().find((p) => next >= p.streak) ?? q.precision[0]!;
      return { outcome, multiplier: tier.multiplier + (mods.precisionBonus ?? 0), streak: next, label: tier.label, combo: true };
    }
    case "hinted": {
      const keep = q.hint.keeps_streak || mods.hintKeepsStreak;
      return { outcome, multiplier: q.hint.multiplier, streak: keep ? streak : 0, label: q.hint.label, combo: false };
    }
    case "wrong":
      return { outcome, multiplier: Math.min(1, q.backlash.multiplier + (mods.backlashBonus ?? 0)), streak: 0, label: q.backlash.label, combo: false };
  }
}

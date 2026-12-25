// Choix des exercices : par étiquette de carte, niveau et difficulté, sans
// répétition récente — et règles du Combo Précision / Contre-coup.
// Les exercices eux-mêmes viennent des banques (aucun n'est écrit ici).

import type { Exercise } from "../schemas/math-bank.ts";
import type { Rules } from "../schemas/rules.ts";
import type { Level, Tier } from "../schemas/common.ts";
import { fingerprint, makeExercise, SEEDS } from "./models.ts";
import type { Model } from "./models.ts";
import { nextInt, weightedPick } from "./rng.ts";
import type { RngState } from "./rng.ts";

export type QuizHistory = {
  /** identifiants des derniers exercices posés (le plus récent à la fin) ; pour un modèle, celui du modèle */
  recent: string[];
  /** nombre de fois où chaque exercice (ou modèle) a été posé */
  seen: Record<string, number>;
  /** empreintes des dernières questions fabriquées par des modèles, pour ne pas retomber sur les mêmes nombres */
  shown?: number[];
};

export const emptyHistory = (): QuizHistory => ({ recent: [], seen: {} });

export type QuizRequest = {
  tags: string[];
  level: Level;
  /** difficulté souhaitée [min, max] */
  range: [number, number];
};

export function matchesTags(ex: { theme: string; tags: string[] }, tags: string[]): boolean {
  return tags.includes(ex.theme) || ex.tags.some((t) => tags.includes(t));
}

const SHOWN_MAX = 400;
/** Un modèle déjà vu reste intéressant (ses nombres changent) : il s'use bien moins vite qu'un exercice fixe. */
const wear = (item: Exercise | Model): number => ("make" in item ? 0.25 : 2);

/**
 * Tire un exercice, dans les banques ou parmi les modèles. Ordre de préférence :
 *  1. difficulté dans l'intervalle (élargi d'un cran à la fois si aucun exercice),
 *  2. pas posé récemment (fenêtre `window`, réduite s'il y a peu de choix),
 *  3. parmi ceux qui restent, les moins vus sont favorisés.
 */
/** Les questions à figure sont moins nombreuses : on les tire plus souvent, pour en voir environ une sur cinq. */
const FIGURE_WEIGHT = 2.5;

export function pickExercise(pool: Exercise[], req: QuizRequest, history: QuizHistory, rng: RngState, window: number, models: Model[] = []): Exercise | null {
  const eligible = [...pool, ...models.filter((m) => !m.lock)].filter((e) => e.level === req.level && matchesTags(e, req.tags));
  if (eligible.length === 0) return null;
  let [lo, hi] = req.range;
  let inRange = eligible.filter((e) => e.difficulty >= lo && e.difficulty <= hi);
  while (inRange.length === 0 && (lo > 1 || hi < 5)) {
    lo = Math.max(1, lo - 1);
    hi = Math.min(5, hi + 1);
    inRange = eligible.filter((e) => e.difficulty >= lo && e.difficulty <= hi);
  }
  // on garde toujours au moins un tiers des candidats disponibles
  const known = new Set(inRange.map((e) => e.id)), max = Math.floor((inRange.length * 2) / 3);
  const recent = new Set(max > 0 ? history.recent.slice(-window).filter((id) => known.has(id)).slice(-max) : []);
  let candidates = inRange.filter((e) => !recent.has(e.id));
  if (candidates.length === 0) candidates = inRange;
  const chosen = weightedPick(rng, candidates, (e) => ("make" in e && e.figure ? FIGURE_WEIGHT : 1) / (1 + (history.seen[e.id] ?? 0) * wear(e)) ** 2);
  recordExercise(history, chosen.id, window);
  return "make" in chosen ? freshExercise(chosen, history, rng) : chosen;
}

/** L'énigme à code demandée par une rencontre, pour la classe de la partie. */
export function pickLock(models: Model[], lock: string, level: Level, history: QuizHistory, rng: RngState): Exercise | null {
  const model = models.find((m) => m.lock === lock && m.level === level);
  return model ? freshExercise(model, history, rng) : null;
}

/** Fait tourner un modèle jusqu'à obtenir une question que l'élève n'a pas déjà eue (il en a parfois peu : on n'insiste pas). */
function freshExercise(model: Model, history: QuizHistory, rng: RngState): Exercise {
  const shown = (history.shown ??= []);
  let ex = makeExercise(model, nextInt(rng, 0, SEEDS - 1));
  for (let i = 0; i < 12 && shown.includes(fingerprint(ex)); i++) ex = makeExercise(model, nextInt(rng, 0, SEEDS - 1));
  shown.push(fingerprint(ex));
  if (shown.length > SHOWN_MAX) shown.splice(0, shown.length - SHOWN_MAX);
  return ex;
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

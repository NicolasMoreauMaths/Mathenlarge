// Le chemin d'un scénario : la carte et les outils s'ouvrent un par un, quand un petit objectif est atteint.
import { FEATURES } from "../schemas/index.ts";
import type { DayReport, Feature, PathStep, RunState, Scenario } from "../schemas/index.ts";

export type Opened = { recipes: readonly string[]; features: readonly Feature[]; /** part de l'affluence normale */ customers: number };
/** En mode libre, et dans les parties commencées avant le chemin, tout est ouvert. */
export function openedOf(sc: Scenario, s: Pick<RunState, "path" | "free">): Opened {
  if (!sc.path || !s.path || s.free) return { recipes: sc.recipes, features: FEATURES, customers: 100 };
  const given = sc.path.steps.slice(0, s.path.done).map((x) => x.reward);
  return { recipes: [...sc.path.recipes, ...given.flatMap((x) => x.recipes)], features: [...sc.path.features, ...given.flatMap((x) => x.features)], customers: given.at(-1)?.customers_percent ?? sc.path.customers_percent };
}

const reached = ({ metric, recipe_id }: PathStep["goal"], days: readonly DayReport[]) => (metric === "sold" ? days.reduce((t, d) => t + (recipe_id ? (d.items[recipe_id]?.sold ?? 0) : d.sold), 0)
  : Math.max(0, ...days.map((d) => (metric === "day_profit" ? d.profit : d.satisfaction_percent))));
export type PathGoal = { step: PathStep; /** 1 : la première étape */ number: number; count: number; now: number; value: number; percent: number; reached: boolean };
/** L'objectif en cours, et où on en est ; null quand le chemin est fini */
export function goalOf(sc: Scenario, s: Pick<RunState, "path" | "free" | "history">): PathGoal | null {
  const step = s.path && !s.free ? sc.path?.steps[s.path.done] : undefined; if (!step) return null;
  const now = reached(step.goal, s.history.filter((d) => d.day >= s.path!.since)), { value } = step.goal;
  return { step, number: s.path!.done + 1, count: sc.path!.steps.length, now, value, percent: Math.min(100, (now / value) * 100), reached: now >= value - 1e-9 };
}
/** Le soir : une étape au plus. Un nouvel article attend le jour d'une livraison, sinon personne ne pourrait le servir. */
export function advance(sc: Scenario, s: Pick<RunState, "path" | "free" | "history" | "day">): RunState["path"] {
  const goal = goalOf(sc, s); if (!goal || !s.path) return s.path;
  const truck = !goal.step.reward.recipes.length || s.day % sc.delivery.every_days === 0;
  return truck && (goal.reached || s.day >= goal.step.latest_day) ? { done: s.path.done + 1, since: s.day + 1, gift: !goal.reached } : s.path;
}
/** Ce qui vient de s'ouvrir ce matin */
export const freshOf = (sc: Scenario, s: Pick<RunState, "path" | "free" | "day">): PathStep | null => (s.path && !s.free && s.path.done > 0 && s.path.since === s.day ? (sc.path?.steps[s.path.done - 1] ?? null) : null);
/** L'objectif pendant la journée : ce qui était acquis ce matin, plus les ventes déjà faites. null : on ne saura que ce soir. */
export function goalDuring(goal: PathGoal, sold: number, items: Readonly<Record<string, number>>): { now: number; percent: number; reached: boolean } | null {
  if (goal.step.goal.metric !== "sold") return null;
  const now = goal.now + (goal.step.goal.recipe_id ? (items[goal.step.goal.recipe_id] ?? 0) : sold);
  return { now, percent: Math.min(100, (now / goal.value) * 100), reached: now >= goal.value };
}

/** Les conseils d'un scénario : les siens, ceux qui valent partout, et, pour un kiosque qui reprend ceux d'un autre (guide_from), ceux qu'il ne remplace pas */
export function guideFor<S extends { id: string; scenario_id?: string | undefined; replaces?: string | undefined }>(steps: readonly S[], sc: Pick<Scenario, "id" | "prologue">): S[] {
  const from = sc.prologue?.guide_from, replaced = new Set(steps.filter((s) => s.scenario_id === sc.id).flatMap((s) => s.replaces ?? []));
  return steps.filter((s) => !s.scenario_id || s.scenario_id === sc.id || (!!from && s.scenario_id === from && !replaced.has(s.id)));
}

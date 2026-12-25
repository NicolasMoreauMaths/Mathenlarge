import { holds } from "../../maths/predicates.ts";
import type { Predicate } from "../../schemas/maths.ts";
import type { World } from "../types.ts";

/** Numéro du battement à l'image t : de « start » jusqu'à « cycle », puis de nouveau 1. */
export const count = (w: World, t: number): number => (w.cycle === 1 ? 1 : ((Math.floor(t / w.beat) + w.first - 1) % w.cycle) + 1);

/** Vrai ou faux pour chaque numéro de battement (l'indice 0 ne sert pas). */
export const truthTable = (when: Predicate, cycle: number): boolean[] => Array.from({ length: cycle + 1 }, (_, n) => n > 0 && holds(when, n));

/**
 * Pour prévenir le joueur à l'avance : l'objet est-il actif, et dans combien d'images cela change-t-il ?
 * « in » vaut null si cela ne change jamais.
 */
export function forecast(w: World, on: boolean[], t: number): { active: boolean; in: number | null } {
  const active = on[count(w, t)]!, left = w.beat - (t % w.beat);
  for (let k = 1; k <= w.cycle; k++) if (on[count(w, t + k * w.beat)] !== active) return { active, in: left + (k - 1) * w.beat };
  return { active, in: null };
}

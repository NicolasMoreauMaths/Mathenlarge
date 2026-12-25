import { holds } from "../../maths/predicates.ts";
import type { Predicate } from "../../schemas/maths.ts";
import type { World } from "../types.ts";

// Le compteur : le nombre du grimpeur augmente de 1 à chaque dash. Rien d'autre ne le change, surtout pas le temps :
// on peut rester immobile et réfléchir aussi longtemps qu'on veut.

/** Nombre du grimpeur après « used » dashs : de « start » jusqu'à « cycle », puis de nouveau 1. */
export const count = (w: World, used: number): number => (w.cycle === 1 ? 1 : ((used + w.first - 1) % w.cycle) + 1);

/** Vrai ou faux pour chaque nombre du compteur (l'indice 0 ne sert pas). */
export const truthTable = (when: Predicate, cycle: number): boolean[] => Array.from({ length: cycle + 1 }, (_, n) => n > 0 && holds(when, n));

/** L'objet est-il actif pour le nombre du moment ? Un bloc actif porte, un rayon actif tue. */
export const active = (w: World, on: boolean[], used: number): boolean => on[count(w, used)]!;

/** L'objet est-il actif, et au bout de combien de dashs cela change-t-il ? « in » vaut null si cela ne change jamais. */
export function forecast(w: World, on: boolean[], used: number): { active: boolean; in: number | null } {
  const now = active(w, on, used);
  for (let k = 1; k <= w.cycle; k++) if (active(w, on, used + k) !== now) return { active: now, in: k };
  return { active: now, in: null };
}

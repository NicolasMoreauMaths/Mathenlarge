// Juge le geste du joueur. Une réponse incomplète n'est ni juste ni fausse : on attend la suite.

import type { Mechanic } from "../schemas/common.ts";
import type { Preset } from "../schemas/math-presets.ts";
import type { Microgame } from "../schemas/microgames.ts";
import { same } from "./math/quantity.ts";
import { evaluate } from "./math/expr.ts";
import { itemsOf, solve, toEnv } from "./math/solve.ts";

export type Answer =
  /** Curseur, cadran, découpe, pavé numérique. */
  | { kind: "value"; value: number }
  /** Étiquettes touchées, ou rangées dans l'ordre. */
  | { kind: "labels"; labels: string[] }
  /** Étiquettes réparties dans les cases. */
  | { kind: "bins"; bins: string[][] }
  /** Point posé sur un quadrillage. */
  | { kind: "point"; x: number; y: number };

export type Verdict = "right" | "wrong" | "incomplete";

/** Tri sans retour : une étiquette lâchée d'un côté ne se reprend pas. */
export const THROWN: Mechanic[] = ["swipe", "crane", "chute", "thumbs"];
/** Ordre sans retour : la première étiquette mal placée suffit. */
const ONE_WAY: Mechanic[] = ["pop_order", "trace"];

const sameSet = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));

export function judge(mg: Microgame, preset: Preset, answer: Answer, toleranceMult = 1): Verdict {
  const rule = mg.validator_rule;
  const truth = solve(mg, preset.params);
  const yes = (ok: boolean): Verdict => (ok ? "right" : "wrong");

  if (truth.kind === "number") {
    if (answer.kind !== "value" || !Number.isFinite(answer.value)) return "incomplete";
    const gap = Math.abs(answer.value - truth.value);
    if (rule.check === "exact_number") return yes(same(gap, 0));
    const margin = preset.tolerance! * toleranceMult;
    return yes(gap < margin || same(gap, margin));
  }
  if (truth.kind === "point") return answer.kind === "point" ? yes(same(answer.x, truth.at.x) && same(answer.y, truth.at.y)) : "incomplete";
  if (truth.kind === "bins") {
    if (answer.kind !== "bins") return "incomplete";
    // Cartes jetées et fils reliés ne se reprennent pas : la première erreur suffit.
    if ((THROWN.includes(mg.mechanic_type) || rule.check === "pairs") && answer.bins.some((b, i) => b.some((l) => !truth.bins[i]?.includes(l)))) return "wrong";
    if (answer.bins.flat().length < truth.bins.flat().length) return "incomplete";
    return yes(answer.bins.length === truth.bins.length && truth.bins.every((b, i) => sameSet(b, answer.bins[i]!)));
  }
  if (answer.kind !== "labels" || !answer.labels.length) return "incomplete";
  const { labels } = answer;
  if (rule.check === "sum_to") {
    // Plusieurs choix peuvent tomber juste : seule la somme compte.
    const sum = itemsOf(mg, preset.params, rule.over).filter((it) => labels.includes(it.label)).reduce((s, it) => s + (it.env.value as number), 0);
    const target = evaluate(rule.target, toEnv(mg, preset.params));
    // Tir à la corde : au coup de sifflet, les deux équipes tirent. Égales ou non, il n'y a pas de suite.
    if (mg.mechanic_type === "tug") return yes(same(sum, target));
    // Deux à la fois : la paire est juste ou fausse, on n'en ajoute pas une troisième.
    if (mg.mechanic_type === "duo" && labels.length > 1) return yes(same(sum, target));
    return same(sum, target) ? "right" : sum > target ? "wrong" : "incomplete";
  }
  // Des bulles éclatées ne se regonflent pas : la première mal placée suffit.
  if (ONE_WAY.includes(mg.mechanic_type) && labels.some((l, i) => l !== truth.labels[i])) return "wrong";
  // Une pile cède dès qu'un objet en écrase un autre qui devait passer au-dessus.
  if (mg.mechanic_type === "stack" && labels.some((l, i) => i > 0 && truth.labels.indexOf(l) < truth.labels.indexOf(labels[i - 1]!))) return "wrong";
  if (rule.check === "order") return labels.length < truth.labels.length ? "incomplete" : yes(labels.join("|") === truth.labels.join("|"));
  // Choix : une seule mauvaise étiquette suffit à perdre.
  if (labels.some((l) => !truth.labels.includes(l))) return "wrong";
  return new Set(labels).size === truth.labels.length ? "right" : "incomplete";
}

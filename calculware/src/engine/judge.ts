// Juge le geste du joueur. Une réponse incomplète n'est ni juste ni fausse : on attend la suite.

import type { Preset } from "../schemas/math-presets.ts";
import type { Microgame } from "../schemas/microgames.ts";
import { same } from "./math/quantity.ts";
import { solve } from "./math/solve.ts";

export type Answer =
  /** Curseur, cadran, découpe, pavé numérique. */
  | { kind: "value"; value: number }
  /** Étiquettes touchées, ou rangées dans l'ordre. */
  | { kind: "labels"; labels: string[] }
  /** Étiquettes réparties dans les cases. */
  | { kind: "bins"; bins: string[][] };

export type Verdict = "right" | "wrong" | "incomplete";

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
  if (truth.kind === "bins") {
    if (answer.kind !== "bins") return "incomplete";
    if (answer.bins.flat().length < truth.bins.flat().length) return "incomplete";
    return yes(answer.bins.length === truth.bins.length && truth.bins.every((b, i) => sameSet(b, answer.bins[i]!)));
  }
  if (answer.kind !== "labels" || !answer.labels.length) return "incomplete";
  const { labels } = answer;
  if (rule.check === "order") return labels.length < truth.labels.length ? "incomplete" : yes(labels.join("|") === truth.labels.join("|"));
  // Choix : une seule mauvaise étiquette suffit à perdre.
  if (labels.some((l) => !truth.labels.includes(l))) return "wrong";
  return new Set(labels).size === truth.labels.length ? "right" : "incomplete";
}

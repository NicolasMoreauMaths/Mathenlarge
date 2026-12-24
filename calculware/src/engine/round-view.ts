// Ce que l'interface doit afficher pour la question en cours : consigne remplie, bornes
// calculées, repères cachés ou non, départ du curseur. L'interface ne calcule rien elle-même.

import type { Content } from "../content/types.ts";
import type { Microgame } from "../schemas/microgames.ts";
import { evaluate } from "./math/expr.ts";
import { toEnv } from "./math/solve.ts";
import { fill } from "./math/template.ts";
import { activate, effectsOf } from "./modifiers.ts";
import { microgameOf, presetOf } from "./picker.ts";
import { guidesHidden } from "./run.ts";
import type { RunState } from "./run.ts";

export type RoundView = {
  microgame: Microgame;
  prompt: string;
  phase: number;
  phases: number;
  guides: boolean;
  mirror: boolean;
  choices: string[];
  /** Relier : la colonne de droite. */
  partners: string[];
  unit: string | null;
  /** Faire le compte : la somme à atteindre, écrite en toutes lettres. */
  goal: string | null;
  /** Curseur, cadran, découpe : axe et position de départ. */
  axis: { min: number; max: number; tick: number; start: number } | null;
  /** Quadrillage à colorier. */
  board: { rows: number; cols: number } | null;
  /** Quadrillage où poser un point. */
  grid: { min: number; max: number; marks: { label: string; x: number; y: number }[]; guide: string } | null;
  /** Vitesse des choses qui bougent toutes seules. */
  speed: number;
  figure: { type: string; data: Record<string, unknown> } | null;
};

export function viewOf(content: Content, s: RunState): RoundView {
  const mg = microgameOf(content, s.current.microgame_id);
  const { params } = presetOf(content, s.current.presets[s.current.index]!);
  const env = toEnv(mg, params);
  const mirror = effectsOf(activate(content, s.config.modifiers)).mirror;
  const v = mg.view;
  const axis = "tick" in v ? { min: evaluate(v.min, env), max: evaluate(v.max, env), tick: evaluate(v.tick, env), start: evaluate(mirror ? v.max : v.min, env) } : null;
  return {
    microgame: mg,
    prompt: fill(mg.prompt, params),
    phase: s.current.index + 1,
    phases: s.current.presets.length,
    guides: !guidesHidden(content, s, mg),
    mirror,
    choices: s.current.choices,
    partners: s.current.partners,
    board: v.mechanic_type === "paint" ? { rows: evaluate(v.rows, env), cols: evaluate(v.cols, env) } : null,
    grid: v.mechanic_type === "place_point" ? { min: evaluate(v.min, env), max: evaluate(v.max, env), marks: v.marks ? (params[v.marks] as { label: string; x: number; y: number }[]) : [], guide: v.guide ? String(params[v.guide]) : "aucun" } : null,
    speed: s.current.mult,
    goal: "goal" in v ? fill(v.goal, params) : null,
    unit: "unit" in v && v.unit ? fill(v.unit, params) : null,
    axis,
    figure: mg.figure && { type: mg.figure.type, data: Object.fromEntries(Object.entries(mg.figure.bind).map(([k, name]) => [k, params[name]])) },
  };
}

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
  unit: string | null;
  /** Curseur, cadran, découpe : axe et position de départ. */
  axis: { min: number; max: number; tick: number; start: number } | null;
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
    unit: "unit" in v && v.unit ? fill(v.unit, params) : null,
    axis,
    figure: mg.figure && { type: mg.figure.type, data: Object.fromEntries(Object.entries(mg.figure.bind).map(([k, name]) => [k, params[name]])) },
  };
}

// Ce que l'interface doit afficher pour la question en cours : consigne remplie, bornes
// calculées, repères cachés ou non, départ du curseur. L'interface ne calcule rien elle-même.

import type { Content } from "../content/types.ts";
import { VIEW_FORMULAS } from "../schemas/microgames.ts";
import type { Microgame } from "../schemas/microgames.ts";
import { flowOf } from "./effort.ts";
import { evaluate } from "./math/expr.ts";
import { itemsOf, solve, toEnv } from "./math/solve.ts";
import { fill } from "./math/template.ts";
import { activate, effectsOf } from "./modifiers.ts";
import { asked, guidesHidden } from "./run.ts";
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
  /** Ce que pèse chaque étiquette, et ce qu'il faut atteindre : pour qu'une balance penche du bon côté, qu'une pile trop lourde cède. */
  weights: { each: number[]; goal: number } | null;
  /** Balance : ce qui est déjà sur chaque plateau. */
  pans: { left: string; right: string } | null;
  /** Manivelle : ce qu'ajoute un quart de tour. */
  step: number | null;
  /** Droite graduée où l'on avance par bonds. */
  track: { from: number; min: number; max: number; jumps: number[] } | null;
  /** Quadrillage à colorier. */
  board: { rows: number; cols: number } | null;
  /** Quadrillage où poser un point. */
  grid: { min: number; max: number; marks: { label: string; x: number; y: number }[]; guide: string } | null;
  /** Les réglages de la vue, formules calculées, et la marge permise (« tolerance »). */
  kit: Record<string, number | string>;
  /** Vitesse des choses qui bougent toutes seules. */
  speed: number;
  figure: { type: string; data: Record<string, unknown> } | null;
};

function weigh(mg: Microgame, params: Record<string, unknown>, choices: string[]): RoundView["weights"] {
  const rule = mg.validator_rule;
  if (mg.mechanic_type !== "balance" && mg.mechanic_type !== "tug" && !(mg.mechanic_type === "stack" && rule.check === "sum_to")) return null;
  if (!("over" in rule)) return null;
  const items = itemsOf(mg, params, rule.over), of = (label: string) => items.find((it) => it.label === label)!.env.value as number, truth = solve(mg, params);
  return { each: choices.map(of), goal: rule.check === "sum_to" ? evaluate(rule.target, toEnv(mg, params)) : truth.kind === "labels" ? of(truth.labels[0]!) : 0 };
}

export function viewOf(content: Content, s: RunState): RoundView {
  const { mg, preset: { params, tolerance } } = asked(content, s);
  const env = toEnv(mg, params);
  const mirror = effectsOf(activate(content, s.config.modifiers)).mirror;
  const v = mg.view;
  const axis = "tick" in v ? { min: evaluate(v.min, env), max: evaluate(v.max, env), tick: evaluate(v.tick, env), start: evaluate(mirror ? v.max : v.min, env) } : null;
  const kit: RoundView["kit"] = { tolerance: (tolerance ?? 0) * (guidesHidden(content, s, mg) ? content.rules.modifiers.guides_off_tolerance_mult : 1) };
  for (const [k, x] of Object.entries(v)) if (typeof x === "number") kit[k] = x; else if (typeof x === "string") kit[k] = VIEW_FORMULAS.includes(k) ? evaluate(x, env) : x;
  return {
    kit,
    microgame: mg,
    prompt: fill(mg.prompt, params),
    phase: s.current.index + 1,
    phases: s.current.presets.length,
    guides: !guidesHidden(content, s, mg),
    mirror,
    choices: s.current.choices,
    partners: s.current.partners,
    weights: weigh(mg, params, s.current.choices),
    pans: v.mechanic_type === "balance" || v.mechanic_type === "mix" ? { left: fill(v.left, params), right: fill(v.right, params) } : null,
    board: v.mechanic_type === "paint" ? { rows: evaluate(v.rows, env), cols: evaluate(v.cols, env) } : null,
    grid: v.mechanic_type === "place_point" ? { min: evaluate(v.min, env), max: evaluate(v.max, env), marks: v.marks ? (params[v.marks] as { label: string; x: number; y: number }[]) : [], guide: v.guide ? String(params[v.guide]) : "aucun" } : null,
    step: v.mechanic_type === "crank" ? evaluate(v.step, env) : null,
    track: v.mechanic_type === "steps" ? { from: evaluate(v.from, env), min: evaluate(v.min, env), max: evaluate(v.max, env), jumps: v.jumps } : null,
    speed: flowOf(mg, params, content.rules, s.current.mult),
    goal: "goal" in v ? fill(v.goal, params) : null,
    unit: "unit" in v && v.unit ? fill(v.unit, params) : null,
    axis,
    figure: mg.figure && { type: mg.figure.type, data: Object.fromEntries(Object.entries(mg.figure.bind).map(([k, name]) => [k, params[name]])) },
  };
}

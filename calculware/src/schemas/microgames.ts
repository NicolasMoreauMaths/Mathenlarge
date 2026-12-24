import { z } from "zod";
import { Formula, Id, MECHANICS, PosInt, Template, Text, Theme, shortText } from "./common.ts";

// ── Paramètres : chaque micro-jeu décrit lui-même la forme de ses lots ─────────

const bounds = { min: z.number().optional(), max: z.number().optional() };

export const ITEM_KINDS = ["quantity", "point", "bar", "node", "mark"] as const;

export const ParamSpec = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("integer"), ...bounds }),
  z.strictObject({ type: z.literal("number"), ...bounds }),
  /** Écriture mathématique calculable : « 3/4 », « 7 × 8 », « 25 % », « 1,2 kg », « 1 h 30 min ». */
  z.strictObject({ type: z.literal("quantity"), ...bounds }),
  z.strictObject({ type: z.literal("fraction"), max_denominator: PosInt, ...bounds }),
  z.strictObject({ type: z.literal("choice"), values: z.array(Text).min(2) }),
  z.strictObject({ type: z.literal("unit"), values: z.array(Text).min(1) }),
  /** quantity : écriture · point : {label, x, y} · bar : {label, value} · node : {x, y} · mark : {label, x} */
  z.strictObject({ type: z.literal("list"), of: z.enum(ITEM_KINDS), min_items: PosInt, max_items: PosInt }),
]);
export type ParamSpec = z.infer<typeof ParamSpec>;

export const ParamSchema = z.strictObject({
  fields: z.record(z.string().regex(/^[a-z][a-z0-9_]*$/), ParamSpec),
  /** Conditions que chaque lot doit respecter (ex. « a + b < 180 »). */
  constraints: z.array(z.strictObject({ formula: Formula, message: Text })).default([]),
});

// ── Règle de validation : comment juger le geste du joueur ─────────────────────

export const ValidatorRule = z.discriminatedUnion("check", [
  z.strictObject({ check: z.literal("within_tolerance"), expected: Formula }),
  z.strictObject({ check: z.literal("exact_number"), expected: Formula }),
  z.strictObject({ check: z.literal("pick_one"), over: Text, where: Formula }),
  z.strictObject({ check: z.literal("pick_all"), over: Text, where: Formula }),
  z.strictObject({ check: z.literal("order"), over: Text, by: Formula }),
  z.strictObject({ check: z.literal("bins"), over: Text, bin: Formula }),
]);
export type ValidatorRule = z.infer<typeof ValidatorRule>;

/** Règles possibles pour chaque geste. */
export const CHECKS_BY_MECHANIC: Record<(typeof MECHANICS)[number], ValidatorRule["check"][]> = {
  click_target: ["pick_one", "pick_all"],
  slider_match: ["within_tolerance"],
  drag_sort: ["order", "bins"],
  keypad_fast: ["exact_number"],
  angle_dial: ["within_tolerance"],
  cut_bar: ["within_tolerance"],
};

// ── Ce que l'écran affiche (l'interface n'invente rien) ────────────────────────

export const View = z.discriminatedUnion("mechanic_type", [
  z.strictObject({ mechanic_type: z.literal("click_target") }),
  z.strictObject({ mechanic_type: z.literal("slider_match"), min: Formula, max: Formula, tick: Formula, unit: Template.nullable() }),
  z.strictObject({ mechanic_type: z.literal("drag_sort"), slots: z.array(shortText(20)).min(2) }),
  z.strictObject({ mechanic_type: z.literal("keypad_fast"), unit: Template.nullable(), allow_negative: z.boolean() }),
  z.strictObject({ mechanic_type: z.literal("angle_dial"), min: Formula, max: Formula, tick: Formula }),
  z.strictObject({ mechanic_type: z.literal("cut_bar"), min: Formula, max: Formula, tick: Formula, left: shortText(16), right: shortText(16) }),
]);

/** Figures disponibles et paramètres que chacune réclame. */
export const FIGURES = {
  triangle: ["a", "b"],
  grid: ["points"],
  curve: ["points"],
  bars: ["bars", "axis_step"],
} as const;
export const Figure = z.strictObject({
  type: z.enum(Object.keys(FIGURES) as [keyof typeof FIGURES, ...(keyof typeof FIGURES)[]]),
  bind: z.record(z.string(), Text),
});

export const Microgame = z.strictObject({
  id: Id,
  character_id: Id,
  name: shortText(34),
  verb_call: z.string().regex(/^[A-ZÀÂÇÉÈÊËÎÏÔÛÜ' ]{3,14} !$/, "verbe attendu en capitales, suivi de « ! »"),
  mechanic_type: z.enum(MECHANICS),
  is_boss: z.boolean(),
  /** Boss seulement : nombre de questions enchaînées dans la même manche. */
  phases: PosInt,
  base_duration_sec: z.number().positive(),
  /** Modificateur automatique qui plafonne le tempo de ce micro-jeu (les boss). */
  tempo_cap_modifier_id: Id.nullable(),
  tags: z.array(Id).min(1),
  preset_bank: Theme,
  scene: shortText(120),
  prompt: Template,
  gesture_hint: shortText(70),
  /** Repères que le modificateur « sans repère » a le droit de cacher. */
  visual_guides: z.array(Id),
  figure: Figure.nullable(),
  view: View,
  param_schema: ParamSchema,
  validator_rule: ValidatorRule,
})
  .refine((m) => m.view.mechanic_type === m.mechanic_type, { path: ["view"], message: "« view » ne correspond pas à « mechanic_type »" })
  .refine((m) => CHECKS_BY_MECHANIC[m.mechanic_type].includes(m.validator_rule.check), { path: ["validator_rule"], message: "règle impossible avec ce geste" })
  .refine((m) => m.is_boss || m.phases === 1, { path: ["phases"], message: "seul un boss enchaîne plusieurs questions" });
export type Microgame = z.infer<typeof Microgame>;
export const MicrogamesFile = z.strictObject({ microgames: z.array(Microgame).min(15) });

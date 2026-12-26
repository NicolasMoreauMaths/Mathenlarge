import { z } from "zod";
import { Formula, Id, MECHANICS, PosInt, Template, Text, Theme, byDevice, shortText } from "./common.ts";

// ── Paramètres : chaque micro-jeu décrit lui-même la forme de ses lots ─────────

const bounds = { min: z.number().optional(), max: z.number().optional() };

export const ITEM_KINDS = ["quantity", "expression", "claim", "point", "bar", "node", "mark"] as const;

export const ParamSpec = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("integer"), ...bounds }),
  z.strictObject({ type: z.literal("number"), ...bounds }),
  /** Écriture mathématique calculable : « 3/4 », « 7 × 8 », « 25 % », « 1,2 kg », « 1 h 30 min ». */
  z.strictObject({ type: z.literal("quantity"), ...bounds }),
  /** Calcul littéral en x : « 2(x + 3) ». Vaut sa valeur pour le paramètre « x », sinon pour une valeur d'essai. */
  z.strictObject({ type: z.literal("expression") }),
  /** Équation du premier degré : « 3x + 7 = 22 ». Vaut sa solution. */
  z.strictObject({ type: z.literal("equation") }),
  z.strictObject({ type: z.literal("fraction"), max_denominator: PosInt, ...bounds }),
  /** Une phrase parmi d'autres, qui peut contenir des trous. Vaut son rang (0, 1, 2…) dans les formules. */
  z.strictObject({ type: z.literal("choice"), values: z.array(Text).min(2) }),
  z.strictObject({ type: z.literal("unit"), values: z.array(Text).min(1) }),
  /** quantity, expression : écriture · claim : affirmation (« 7 × 8 = 54 »), qui vaut 1 si elle est vraie, 0 sinon · point : {label, x, y} · bar : {label, value} · node : {x, y} · mark : {label, x} */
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
  /** Relier chaque élément de « over » à celui de « with » qui a la même valeur. */
  z.strictObject({ check: z.literal("pairs"), over: Text, with: Text }),
  /** Choisir des éléments dont la somme fait exactement « target » (plusieurs solutions possibles). */
  z.strictObject({ check: z.literal("sum_to"), over: Text, target: Formula }),
  /** Poser un point sur un quadrillage. */
  z.strictObject({ check: z.literal("point"), x: Formula, y: Formula }),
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
  swipe: ["bins"],
  catch: ["pick_one", "pick_all"],
  whack: ["pick_one", "pick_all"],
  stop: ["pick_one"],
  hop: ["pick_all"],
  link: ["pairs"],
  fill_up: ["sum_to"],
  tap_count: ["exact_number"],
  paint: ["exact_number"],
  place_point: ["point"],
  pop_order: ["order"],
  hold_fill: ["within_tolerance"],
  slice: ["pick_one", "pick_all"],
  drive: ["pick_all"],
  sling: ["pick_one"],
  roll: ["pick_one"],
  stack: ["order", "sum_to"],
  knock: ["pick_one", "pick_all"],
  balance: ["pick_one"],
  crane: ["pick_one", "bins"],
  pull: ["pick_one"],
  rope: ["pick_one", "pick_all"],
  catapult: ["pick_one"],
  fish: ["pick_one", "pick_all"],
  cannon: ["pick_one", "pick_all"],
  maze: ["pick_one"],
  scratch: ["pick_one"],
  memory: ["pick_one", "pick_all"],
  shell: ["pick_one"],
  combo: ["exact_number"],
  abacus: ["exact_number"],
  stamp: ["pick_one", "pick_all"],
  trace: ["order"],
  snake: ["pick_one", "pick_all"],
  flap: ["pick_all"],
  bump: ["pick_one", "pick_all"],
  kick: ["pick_one"],
  dart: ["pick_one", "pick_all"],
  vacuum: ["pick_all"],
  rails: ["pick_one"],
  crank: ["exact_number"],
  search: ["pick_one", "pick_all"],
  cross: ["pick_one"],
  invaders: ["pick_one", "pick_all"],
  orbit: ["pick_one", "pick_all"],
  land: ["pick_one"],
  laser: ["pick_one"],
  chute: ["bins"],
  dig: ["pick_one", "pick_all"],
  lasso: ["pick_all"],
  swing: ["pick_one"],
  photo: ["pick_one", "pick_all"],
  steps: ["exact_number"],
  shake: ["pick_one"],
  pour: ["within_tolerance"],
  pinch: ["within_tolerance"],
  level: ["pick_one"],
  duo: ["sum_to"],
  thumbs: ["bins"],
  scroll: ["pick_one"],
};

// ── Ce que l'écran affiche (l'interface n'invente rien) ────────────────────────

export const View = z.discriminatedUnion("mechanic_type", [
  z.strictObject({ mechanic_type: z.literal("click_target") }),
  z.strictObject({ mechanic_type: z.literal("slider_match"), min: Formula, max: Formula, tick: Formula, unit: Template.nullable() }),
  z.strictObject({ mechanic_type: z.literal("drag_sort"), slots: z.array(shortText(20)).min(2) }),
  z.strictObject({ mechanic_type: z.literal("keypad_fast"), unit: Template.nullable(), allow_negative: z.boolean() }),
  z.strictObject({ mechanic_type: z.literal("angle_dial"), min: Formula, max: Formula, tick: Formula }),
  z.strictObject({ mechanic_type: z.literal("cut_bar"), min: Formula, max: Formula, tick: Formula, left: shortText(16), right: shortText(16) }),
  /** Deux côtés : à gauche, à droite. */
  z.strictObject({ mechanic_type: z.literal("swipe"), slots: z.array(shortText(16)).length(2) }),
  z.strictObject({ mechanic_type: z.literal("catch") }),
  z.strictObject({ mechanic_type: z.literal("whack") }),
  z.strictObject({ mechanic_type: z.literal("stop") }),
  /** Une rangée après l'autre ; « row » : nombre de choix par rangée. Une formule peut lire row_max et row_min. */
  z.strictObject({ mechanic_type: z.literal("hop"), row: z.number().int().min(2).max(3) }),
  /** Comme « hop », mais la route avance toute seule. */
  z.strictObject({ mechanic_type: z.literal("drive"), row: z.number().int().min(2).max(3) }),
  z.strictObject({ mechanic_type: z.literal("slice") }),
  // Les gestes à vraie pesanteur : lancer, faire rouler, empiler, renverser, peser, lâcher, tirer, couper, catapulter.
  z.strictObject({ mechanic_type: z.literal("sling") }),
  z.strictObject({ mechanic_type: z.literal("roll") }),
  z.strictObject({ mechanic_type: z.literal("stack") }),
  z.strictObject({ mechanic_type: z.literal("knock") }),
  /** Ce qui est déjà posé sur chaque plateau : il manque un poids à droite. */
  z.strictObject({ mechanic_type: z.literal("balance"), left: Template, right: Template }),
  /** slots : ce qui est écrit sur les bacs quand on trie plusieurs charges ; null : une seule charge, un bac par réponse. */
  z.strictObject({ mechanic_type: z.literal("crane"), slots: z.array(shortText(16)).min(2).max(3).nullable() }),
  z.strictObject({ mechanic_type: z.literal("pull") }),
  z.strictObject({ mechanic_type: z.literal("rope") }),
  z.strictObject({ mechanic_type: z.literal("catapult") }),
  z.strictObject({ mechanic_type: z.literal("pop_order") }),
  z.strictObject({ mechanic_type: z.literal("fish") }),
  z.strictObject({ mechanic_type: z.literal("cannon") }),
  z.strictObject({ mechanic_type: z.literal("maze") }),
  z.strictObject({ mechanic_type: z.literal("scratch") }),
  z.strictObject({ mechanic_type: z.literal("memory") }),
  z.strictObject({ mechanic_type: z.literal("shell") }),
  z.strictObject({ mechanic_type: z.literal("stamp") }),
  z.strictObject({ mechanic_type: z.literal("trace") }),
  z.strictObject({ mechanic_type: z.literal("snake") }),
  z.strictObject({ mechanic_type: z.literal("bump") }),
  z.strictObject({ mechanic_type: z.literal("kick") }),
  z.strictObject({ mechanic_type: z.literal("dart") }),
  z.strictObject({ mechanic_type: z.literal("vacuum") }),
  z.strictObject({ mechanic_type: z.literal("rails") }),
  z.strictObject({ mechanic_type: z.literal("search") }),
  z.strictObject({ mechanic_type: z.literal("cross") }),
  z.strictObject({ mechanic_type: z.literal("invaders") }),
  z.strictObject({ mechanic_type: z.literal("orbit") }),
  z.strictObject({ mechanic_type: z.literal("land") }),
  z.strictObject({ mechanic_type: z.literal("laser") }),
  z.strictObject({ mechanic_type: z.literal("dig") }),
  z.strictObject({ mechanic_type: z.literal("lasso") }),
  z.strictObject({ mechanic_type: z.literal("swing") }),
  z.strictObject({ mechanic_type: z.literal("photo") }),
  z.strictObject({ mechanic_type: z.literal("shake") }),
  z.strictObject({ mechanic_type: z.literal("level") }),
  z.strictObject({ mechanic_type: z.literal("scroll") }),
  /** Cadenas à molettes : le nombre de molettes ne dit rien de la réponse (elle peut commencer par 0). */
  z.strictObject({ mechanic_type: z.literal("combo"), digits: z.number().int().min(2).max(3), unit: Template.nullable() }),
  /** Boulier : une tige par rang, unités en bas. */
  z.strictObject({ mechanic_type: z.literal("abacus"), rods: z.number().int().min(2).max(3), unit: Template.nullable() }),
  /** Comme « hop » et « drive », mais en vol : on bat des ailes pour passer dans la bonne ouverture. */
  z.strictObject({ mechanic_type: z.literal("flap"), row: z.number().int().min(2).max(3) }),
  /** Un quart de tour de manivelle ajoute « step ». */
  z.strictObject({ mechanic_type: z.literal("crank"), step: Formula, unit: Template.nullable() }),
  z.strictObject({ mechanic_type: z.literal("chute"), slots: z.array(shortText(16)).length(2) }),
  /** Pouce gauche ou pouce droit ; à la souris, clic gauche ou clic droit. */
  z.strictObject({ mechanic_type: z.literal("thumbs"), slots: z.array(shortText(16)).length(2) }),
  /** Bonds sur une droite graduée, de « from » à la réponse. */
  z.strictObject({ mechanic_type: z.literal("steps"), from: Formula, min: Formula, max: Formula, jumps: z.array(z.number().int()).min(2).max(4), unit: Template.nullable() }),
  z.strictObject({ mechanic_type: z.literal("pour"), min: Formula, max: Formula, tick: Formula, unit: Template.nullable() }),
  z.strictObject({ mechanic_type: z.literal("pinch"), min: Formula, max: Formula, tick: Formula, unit: Template.nullable() }),
  /** Deux étiquettes en même temps, qui font « goal » à elles deux. */
  z.strictObject({ mechanic_type: z.literal("duo"), goal: Template }),
  z.strictObject({ mechanic_type: z.literal("hold_fill"), min: Formula, max: Formula, tick: Formula, unit: Template.nullable() }),
  z.strictObject({ mechanic_type: z.literal("link") }),
  z.strictObject({ mechanic_type: z.literal("fill_up"), goal: Template }),
  z.strictObject({ mechanic_type: z.literal("tap_count"), counter: shortText(16) }),
  z.strictObject({ mechanic_type: z.literal("paint"), rows: Formula, cols: Formula }),
  /** marks : liste de points déjà posés ; guide : paramètre « choice » qui dit quel axe ou quel centre dessiner. */
  z.strictObject({ mechanic_type: z.literal("place_point"), min: Formula, max: Formula, marks: Text.nullable(), guide: Text.nullable() }),
]);

/** Ce que « guide » peut valoir : dessiné par-dessus le quadrillage. */
export const GRID_GUIDES = ["axe-horizontal", "axe-vertical", "centre", "aucun"] as const;

/** Figures disponibles et paramètres que chacune réclame. */
export const FIGURES = {
  triangle: ["a", "b"],
  grid: ["points"],
  /** Carte repérée avec la courbe qui passe par les points. */
  plot: ["points"],
  /** Triangle rectangle dont on touche les côtés. */
  right_sides: ["droit", "rot", "phrase"],
  /** Carré : côté et aire, l'un des deux est cherché. */
  square: ["a", "phrase"],
  /** Une voile (ou une caisse) et son agrandissement. */
  scale: ["k", "a", "phrase"],
  chest: ["a", "b", "c"],
  curve: ["points"],
  bars: ["bars", "axis_step"],
} as const;
export const Figure = z.strictObject({
  type: z.enum(Object.keys(FIGURES) as [keyof typeof FIGURES, ...(keyof typeof FIGURES)[]]),
  bind: z.record(z.string(), Text),
});

const Verb = z.string().regex(/^[A-ZÀÂÇÉÈÊËÎÏÔÛÜ' ]{3,14} !$/, "verbe attendu en capitales, suivi de « ! »");

export const Microgame = z.strictObject({
  id: Id,
  character_id: Id,
  name: shortText(34),
  verb_call: Verb,
  mechanic_type: z.enum(MECHANICS),
  is_boss: z.boolean(),
  /** Questions enchaînées dans la même manche : boss, ou rafale d'un personnage qui a la règle « burst ». */
  phases: PosInt,
  base_duration_sec: z.number().positive(),
  /** Modificateur automatique qui plafonne le tempo de ce micro-jeu (les boss). */
  tempo_cap_modifier_id: Id.nullable(),
  tags: z.array(Id).min(1),
  preset_bank: Theme,
  scene: shortText(120),
  prompt: Template,
  gesture_hint: byDevice(shortText(70)),
  /** Repères que le modificateur « sans repère » a le droit de cacher. */
  visual_guides: z.array(Id),
  figure: Figure.nullable(),
  view: View,
  param_schema: ParamSchema,
  validator_rule: ValidatorRule,
  /** La même chose à l'envers (« tape les intrus »), pour les difficultés qui le demandent. Dans la correction, réponse et piège s'échangent. */
  reverse: z.strictObject({ prompt: Template, verb_call: Verb, gesture_hint: byDevice(shortText(70)), validator_rule: ValidatorRule }).optional(),
})
  .refine((m) => m.view.mechanic_type === m.mechanic_type, { path: ["view"], message: "« view » ne correspond pas à « mechanic_type »" })
  .refine((m) => CHECKS_BY_MECHANIC[m.mechanic_type].includes(m.validator_rule.check), { path: ["validator_rule"], message: "règle impossible avec ce geste" })
  .refine((m) => m.is_boss || m.phases <= 3, { path: ["phases"], message: "une rafale compte 3 questions au plus" });
export type Microgame = z.infer<typeof Microgame>;
export const MicrogamesFile = z.strictObject({ microgames: z.array(Microgame).min(15) });

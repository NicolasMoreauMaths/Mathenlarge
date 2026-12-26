import { z } from "zod";
import { Id, OpId, PosInt, shortText, Text } from "./common.ts";

const Value = z.union([z.number(), z.string()]);
/** Ce qu'on dit à l'élève quand la règle n'est pas respectée : la logique, jamais la solution. */
const Feedback = shortText(170);

/** Ce qui doit être vrai quand la scène s'arrête. */
export const Goal = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("said"), actor: Id, text: Text, feedback: Feedback }),
  /** Parle, peu importe les mots. `min` : autant de phrases, toutes différentes. */
  z.strictObject({ type: z.literal("spoke"), actor: Id, min: PosInt.optional(), feedback: Feedback }),
  z.strictObject({ type: z.literal("not_said"), actor: Id, text: Text, feedback: Feedback }),
  /** Exactement ces répliques, chacune commençant après la fin de la précédente : deux bulles en même temps ne comptent pas. */
  z.strictObject({ type: z.literal("said_in_order"), lines: z.array(z.strictObject({ actor: Id, text: Text })).min(2), feedback: Feedback }),
  /** Une vraie conversation : ces deux-là parlent chacun leur tour, sans se couper, avec au moins `min` répliques. */
  z.strictObject({ type: z.literal("dialogue"), actors: z.tuple([Id, Id]), min: PosInt, feedback: Feedback }),
  /** Exactement ce trajet, virage par virage. `drawing` : seul le dessin compte, peu importe par où l'on commence et dans quel sens on tourne. */
  z.strictObject({ type: z.literal("path"), actor: Id, points: z.array(z.tuple([z.number(), z.number()])).min(2), drawing: z.boolean().optional(), feedback: Feedback }),
  /** Une poursuite : `actor` retombe sur `other` à la fin de ses `times` derniers blocs. */
  z.strictObject({ type: z.literal("meets"), actor: Id, other: Id, times: PosInt.default(1), feedback: Feedback }),
  /** Le même numéro qu'un autre personnage : mêmes gestes, mêmes mots, même ordre. */
  z.strictObject({ type: z.literal("mirrors"), actor: Id, model: Id, feedback: Feedback }),
  z.strictObject({ type: z.literal("in_zone"), actor: Id, zone: Id, feedback: Feedback }),
  z.strictObject({ type: z.literal("position"), actor: Id, x: z.number(), y: z.number(), feedback: Feedback }),
  z.strictObject({ type: z.literal("touched_in_order"), actor: Id, zones: z.array(Id).min(2), feedback: Feedback }),
  z.strictObject({ type: z.literal("zone"), zone: Id, state: z.enum(["on", "off"]), feedback: Feedback }),
  z.strictObject({ type: z.literal("costume"), actor: Id, costume: Text, feedback: Feedback }),
  z.strictObject({ type: z.literal("variable"), name: Text, equals: Value, feedback: Feedback }),
  z.strictObject({ type: z.literal("list"), name: Text, equals: z.array(Value), feedback: Feedback }),
  z.strictObject({ type: z.literal("message_count"), message: Text, count: z.number().int().min(0), feedback: Feedback }),
  z.strictObject({ type: z.literal("messages_in_order"), messages: z.array(Text).min(2), feedback: Feedback }),
]);
export type Goal = z.infer<typeof Goal>;

/** Un essai : la scène repart de zéro avec ces réglages. Plusieurs essais empêchent d'écrire la réponse « en dur ». */
export const TestCase = z.strictObject({
  id: Id,
  label: shortText(70),
  setup: z.strictObject({
    answers: z.array(Value).optional(),
    variables: z.record(z.string(), Value).optional(),
    lists: z.record(z.string(), z.array(Value)).optional(),
    zones: z.record(z.string(), z.strictObject({ x: z.number().optional(), y: z.number().optional(), phase: z.number().optional() })).optional(),
    /** Évènements joués par la scène elle-même. */
    events: z.array(z.strictObject({ at: z.number().min(0), message: Text })).optional(),
  }),
  goals: z.array(Goal).min(1),
});
export type TestCase = z.infer<typeof TestCase>;

/** Ce que le script doit contenir, quel que soit le résultat obtenu. */
export const Constraint = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("requires"), any_of: z.array(OpId).min(1), min: PosInt.default(1), feedback: Feedback }),
  z.strictObject({ type: z.literal("forbids"), ops: z.array(OpId).min(1), feedback: Feedback }),
  z.strictObject({ type: z.literal("nested"), inside: OpId, any_of: z.array(OpId).min(1), feedback: Feedback }),
  /** Au moins `kinds` blocs différents (chapeaux non compris). */
  z.strictObject({ type: z.literal("variety"), kinds: PosInt, feedback: Feedback }),
  z.strictObject({ type: z.literal("max_blocks"), count: PosInt, feedback: Feedback }),
  z.strictObject({ type: z.literal("custom_block"), min_calls: PosInt, uses_param: z.boolean().default(false), feedback: Feedback }),
]);
export type Constraint = z.infer<typeof Constraint>;

export const ValidationRules = z.strictObject({
  /** Fin de l'essai au plus tard, en secondes de scène. */
  time_limit: z.number().positive().max(60),
  /** La scène s'arrête avec le dernier bloc de l'élève, même si le décor voulait continuer. */
  stops_with_player: z.boolean().optional(),
  cases: z.array(TestCase).min(1),
  structure: z.array(Constraint).min(1, "au moins une règle sur la structure du script"),
});
export type ValidationRules = z.infer<typeof ValidationRules>;

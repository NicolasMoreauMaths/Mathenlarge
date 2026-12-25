import { z } from "zod";
import { Ast } from "./ast.ts";
import { Id, Level, LEVELS, OpId, PosInt, shortText } from "./common.ts";
import { Bubble, Onomatopoeia } from "./panels.ts";
import { Stage } from "./stage.ts";

/** Cadrages d'une photo, du plus loin au plus près. */
export const FRAMINGS = ["large", "moyen", "serré"] as const;
/** L'atelier libre : aucun but, aucune note. L'élève monte sa scène, la programme, la photographie et en fait une planche. */
export const StudioBank = z.strictObject({
  title: shortText(24), intro: shortText(140), untitled: shortText(40),
  /** Les trois étapes, dites sous la scène tant qu'il n'y a pas de photo. */
  steps: z.array(shortText(80)).length(3),
  view: Stage.shape.view, time_limit: z.number().positive().max(60),
  max_actors: PosInt, max_photos: z.number().int().min(1).max(6), max_creations: PosInt,
  /** Blocs proposés. */
  blocks: z.array(OpId).min(5),
  /** Objets posés dans la scène, en plus des héros et de la distribution. */
  props: z.array(Id),
  variables: Stage.shape.variables, lists: Stage.shape.lists, messages: Stage.shape.messages,
  /** Où apparaît un nouveau venu, dans l'ordre. */
  places: z.array(z.strictObject({ x: z.number(), y: z.number(), direction: z.number() })).min(1),
  start: z.strictObject({ backdrop: Id, partner: Id, script: Ast }),
  words: z.array(Onomatopoeia).min(4),
  layouts: z.array(z.array(z.array(z.number().positive()).min(1)).min(1)).length(6),
});
export type StudioBank = z.infer<typeof StudioBank>;

const line = (max: number) => z.string().max(max).catch("");
export const PhotoActor = z.object({ who: z.string(), outfit: z.string().nullable().catch(null), costume: z.string(), pose: z.string(), x: z.number(), y: z.number(), flip: z.boolean().catch(false), bubble: z.object({ text: z.string().max(90), kind: Bubble.shape.kind }).nullable().catch(null) });
export type PhotoActor = z.infer<typeof PhotoActor>;
export const Photo = z.object({ backdrop: z.string(), actors: z.array(PhotoActor).max(8), framing: z.enum(FRAMINGS).catch("large"), caption: line(70), word: Onomatopoeia.nullable().catch(null) });
export type Photo = z.infer<typeof Photo>;
/** Une création, telle qu'elle est gardée dans la partie. */
export const Creation = z.object({
  id: z.string(), title: line(40), backdrop: z.string(), level: Level.catch(LEVELS[3]), layout: z.number().int().min(0).catch(0),
  actors: z.array(z.object({ sprite: z.string(), x: z.number(), y: z.number(), direction: z.number(), costume: z.string() })).min(1).max(8),
  ast: Ast, photos: z.array(Photo).max(6),
});
export type Creation = z.infer<typeof Creation>;

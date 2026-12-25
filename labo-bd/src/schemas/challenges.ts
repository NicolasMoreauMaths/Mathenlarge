import { z } from "zod";
import { Ast } from "./ast.ts";
import { Id, OpId, PosInt, shortText, Text } from "./common.ts";
import { Constraint, TestCase } from "./rules-of-scene.ts";
import { Zone } from "./stage.ts";

/** Ce qui gêne l'élève pendant un défi : tout noir sauf autour du héros, compte à rebours, ou script effacé à chaque raté. */
export const TWISTS = ["noir", "chrono", "un-coup"] as const;
export const Twist = z.enum(TWISTS);
export type Twist = (typeof TWISTS)[number];

const ActorPatch = z.strictObject({ x: z.number(), y: z.number(), direction: z.number(), costume: Text }).partial();
/** Un défi : la même scène, une contrainte en plus. Il s'ouvre quand la scène est réussie, et ne change jamais son rang. */
export const Challenge = z.strictObject({
  id: Id,
  /** Épisode spécial, au-delà du programme de la classe : il se joue dans le décor `hors_serie` de la scène, s'il y en a un. */
  hors_serie: z.literal(true).optional(),
  title: shortText(34),
  /** La mission, telle que l'élève la lit. */
  text: shortText(190),
  /** Blocs confisqués, et blocs prêtés en échange. */
  ban: z.array(OpId),
  lend: z.array(OpId).optional(),
  max_blocks: PosInt.optional(),
  twist: Twist.optional(),
  /** Pour « chrono » : le temps, en secondes. */
  seconds: z.number().int().min(30).max(600).optional(),
  /** Ce qui change dans le décor. */
  patch: z.strictObject({ actors: z.record(z.string(), ActorPatch).optional(), zones: z.record(z.string(), z.strictObject({ x: Zone.shape.x, y: Zone.shape.y, cycle: Zone.shape.cycle }).partial()).optional() }).optional(),
  /** Essais et règles propres au défi ; à défaut, les essais de la scène et aucune règle. */
  cases: z.array(TestCase).min(1).optional(),
  structure: z.array(Constraint).optional(),
  /** À défaut, une page blanche : les scripts verrouillés et un chapeau. */
  starter_ast: Ast.optional(),
  solution_ast: Ast,
}).refine((c) => (c.twist === "chrono") === (c.seconds !== undefined), "`seconds` va avec le défi « chrono », et seulement avec lui");
export type Challenge = z.infer<typeof Challenge>;

/** Les phrases communes à tous les défis. `{n}` est remplacé par le nombre de blocs ou de secondes. */
export const ChallengeWords = z.strictObject({
  too_long: shortText(170), max_blocks: shortText(60),
  banned: shortText(60), lent: shortText(60),
  hors_serie: shortText(60),
  /** Une phrase au-dessus des épisodes hors-série : à qui ils s'adressent. */
  beyond: shortText(160),
  twists: z.strictObject({ noir: shortText(90), chrono: shortText(90), "un-coup": shortText(90) }),
  time_out: shortText(120), wiped: shortText(120), won: shortText(120),
});

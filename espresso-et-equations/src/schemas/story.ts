import { z } from "zod";
import { DeltaEuros, Id, NonNegInt, PosInt, Text, uniqueList } from "./common.ts";

export const MOODS = ["calme", "joie", "peine", "colere"] as const;
export const Mood = z.enum(MOODS);
/** Une réplique ; who = "narrateur" : une phrase qui raconte, sans portrait */
export const Line = z.strictObject({ who: Id, mood: Mood.default("calme"), text: Text.max(240) });
export type Line = z.infer<typeof Line>;
/** Une place occupée toute la journée : table de la salle (1, 2, 3), chaise du fond (n) ou de gauche (o) */
export const Seat = z.strictObject({ who: Id, table: PosInt.max(3), side: z.enum(["n", "o"]), prop: z.enum(["ordi", "cafe", "journal"]).optional() });
export type Seat = z.infer<typeof Seat>;

/** À la soirée de fin : ce que le personnage dit, et où il est assis */
export const Finale = z.strictObject({ lines: z.array(Line).min(1).max(2), seats: z.array(Seat).default([]) });
export type Finale = z.infer<typeof Finale>;

export const Choice = z.strictObject({
  text: Text.max(90),
  reply: z.array(Line).min(1).max(4),
  cash: DeltaEuros.default(0),
  reputation: z.number().int().min(-10).max(10).default(0),
  /** l'histoire déclenche un évènement le lendemain */
  event_id: Id.optional(),
  /** ce choix termine le fil : la phrase qu'on lira dans le bilan */
  ending: Text.max(240).optional(),
  /** … et ce qui se passe à la soirée de fin */
  finale: Finale.optional(),
});
export type Choice = z.infer<typeof Choice>;

export const Scene = z.strictObject({
  id: Id,
  thread_id: Id,
  moment: z.enum(["morning", "evening"]),
  title: Text.max(50),
  /** pas avant cette part du scénario, en % de sa durée */
  from_percent: z.number().min(0).max(100),
  /** il faut avoir vu l'une de ces scènes */
  after: uniqueList(Id).default([]),
  /** et avoir fait l'un de ces choix (0 = le premier) dans cette scène */
  needs: z.strictObject({ scene_id: Id, choices: uniqueList(NonNegInt).min(1) }).optional(),
  lines: z.array(Line).min(1).max(8),
  choices: z.array(Choice).min(1).max(3),
  /** qui s'installe dans la salle à partir de cette scène */
  seats: z.array(Seat).default([]),
});
export type Scene = z.infer<typeof Scene>;

export const Thread = z.strictObject({ id: Id, title: Text.max(40), icon: Text, teaser: Text.max(160), seats: z.array(Seat).default([]), /** à la soirée, si l'histoire n'est pas finie */ finale: Finale });
export type Thread = z.infer<typeof Thread>;
export const Character = z.strictObject({ id: Id, name: Text.max(24), who: Text.max(60), moods: z.array(Mood).min(1) });
export type Character = z.infer<typeof Character>;

const Lines = z.array(Line).min(1).max(3);
/** La soirée de fin, après le dernier jour d'un scénario réussi. {cafe}, {jours} et {clients} sont remplacés. */
export const Party = z.strictObject({
  title: Text.max(50),
  /** invités debout dans la salle, de 0 à 100 de réputation */
  guests: z.strictObject({ min: NonNegInt, max: PosInt.max(10) }),
  opening: Lines,
  /** un mot de l'équipe : la première personne de la liste qui travaille au café */
  team: z.array(Line).min(1),
  /** Tante Odette a lu tes comptes */
  ranks: z.strictObject({ S: Lines, A: Lines, B: Lines, C: Lines }),
  closing: Lines,
  /** le premier matin du mode libre */
  free: Lines,
});
export type Party = z.infer<typeof Party>;

export const StoryFile = z.strictObject({ version: z.literal(1), party: Party, characters: z.array(Character).min(1), threads: z.array(Thread).min(1), scenes: z.array(Scene).min(1) });
export type Story = z.infer<typeof StoryFile>;

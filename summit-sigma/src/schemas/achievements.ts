import { z } from "zod";
import { Id, Medal, MechanicId, PosInt, shortText } from "./common.ts";

const FaceRef = { chapter: Id, face: z.enum(["a", "b"]) };

export const Condition = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("rooms-cleared"), count: PosInt }),
  z.strictObject({ type: z.literal("face-cleared"), ...FaceRef }),
  z.strictObject({ type: z.literal("faces-cleared"), face: z.enum(["a", "b"]), count: PosInt }),
  /** Une face d'une traite sous une limite de morts (0 = ligne parfaite). */
  z.strictObject({ type: z.literal("face-under-deaths"), ...FaceRef, max_deaths: z.number().int().min(0) }),
  z.strictObject({ type: z.literal("face-under-time"), ...FaceRef, seconds: PosInt }),
  /** Morts cumulées, ou morts dans une même salle avant d'en sortir. */
  z.strictObject({ type: z.literal("total-deaths"), count: PosInt }),
  z.strictObject({ type: z.literal("room-cleared-after-deaths"), count: PosInt }),
  /** Salle franchie sans dash alors que le joueur en portait un. */
  z.strictObject({ type: z.literal("room-without-dash"), room: Id }),
  /** Face franchie sans dépasser ce nombre de dashs en tout. */
  z.strictObject({ type: z.literal("face-under-dashes"), ...FaceRef, max_dashes: PosInt }),
  z.strictObject({ type: z.literal("medals"), medal: Medal, count: PosInt }),
  z.strictObject({ type: z.literal("collectibles"), kind: z.enum(["any", "fraise", "fraise-ailee", "cristal"]), count: PosInt }),
  z.strictObject({ type: z.literal("collectible"), id: Id }),
  /** Salles réussies du premier coup, à la suite, dans des salles qui utilisent cette mécanique. */
  z.strictObject({ type: z.literal("mechanic-streak"), mechanic: MechanicId, count: PosInt }),
  /** Une même salle réussie avec chacun de ses tirages, sans mourir entre deux. */
  z.strictObject({ type: z.literal("all-variants"), rooms: PosInt }),
]);
export type Condition = z.infer<typeof Condition>;

export const Achievement = z.strictObject({
  id: Id,
  name: shortText(30),
  description: shortText(120),
  condition: Condition,
  secret: z.boolean(),
  /** XP gagnée une seule fois sur Mathenlarge (10, 25 ou 50 selon la difficulté). */
  site_xp: z.union([z.literal(10), z.literal(25), z.literal(50)]),
  /** Obtenu aussi avec les aides ? Vrai par défaut : seuls les exploits chronométrés demandent de grimper sans. */
  allowed_with_assist: z.boolean(),
});
export type Achievement = z.infer<typeof Achievement>;
export const AchievementsFile = z.strictObject({ achievements: z.array(Achievement).min(10) });

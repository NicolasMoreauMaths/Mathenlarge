// Les succès : une liste de défis, chacun avec une condition simple.

import { z } from "zod";
import { FaultCodeId, Id, PosInt, Text } from "./common.ts";

/** Compteurs suivis d'une partie à l'autre, puis ceux de la partie en cours. */
export const METRICS = ["right", "caught", "codes", "bonuses", "streak", "perfect_days", "strict_days", "endings", "goal", "souvenirs", "pieces", "balance"] as const;
export const ICONS = ["stamp", "eye", "flame", "flames", "star", "hundred", "sign", "drawer", "lock", "ticket", "shelf", "bridge", "purse", "person", "glue", "mask", "magnifier", "potato", "leaf", "potion", "flag", "map", "crown"] as const;

export const Achievement = z.strictObject({
  id: Id,
  title: Text.max(40),
  text: Text.max(110),
  icon: z.enum(ICONS),
  /** XP gagnée une seule fois sur Mathenlarge (10, 25 ou 50 selon la difficulté) */
  site_xp: PosInt,
  /** titre et texte cachés tant qu'il n'est pas obtenu */
  secret: z.boolean().default(false),
  when: z.union([
    /** `code` : seulement les erreurs de ce type (avec « caught ») */
    z.strictObject({ metric: z.enum(METRICS), min: PosInt, code: FaultCodeId.optional() }),
    z.strictObject({ flag: Id }),
    z.strictObject({ ending: Id }),
  ]),
});
export type Achievement = z.infer<typeof Achievement>;

export const AchievementsFile = z.strictObject({ version: z.literal(1), achievements: z.array(Achievement) });

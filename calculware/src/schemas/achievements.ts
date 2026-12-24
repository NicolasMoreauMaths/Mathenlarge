import { z } from "zod";
import { Id, Mechanic, Mode, PosInt, shortText } from "./common.ts";

export const Condition = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("tempo_reached"), mult: z.number().positive() }),
  z.strictObject({ type: z.literal("perfect_run"), mode: Mode }),
  z.strictObject({ type: z.literal("streak"), count: PosInt }),
  z.strictObject({ type: z.literal("bosses_beaten"), count: PosInt }),
  z.strictObject({ type: z.literal("boss_perfect"), count: PosInt }),
  /** Bonnes réponses données avec au moins cette part du temps restante. */
  z.strictObject({ type: z.literal("fast_answers"), time_left_ratio: z.number().gt(0).lt(1), count: PosInt }),
  z.strictObject({ type: z.literal("collection_count"), count: PosInt }),
  z.strictObject({ type: z.literal("collection_complete") }),
  z.strictObject({ type: z.literal("duplicates"), count: PosInt }),
  z.strictObject({ type: z.literal("survival_rounds"), count: PosInt }),
  z.strictObject({ type: z.literal("mechanic_wins"), mechanic: Mechanic, count: PosInt }),
  z.strictObject({ type: z.literal("modifier_run"), modifier_id: Id }),
  z.strictObject({ type: z.literal("relay_played"), count: PosInt }),
  z.strictObject({ type: z.literal("last_life_boss") }),
  z.strictObject({ type: z.literal("boss_beaten"), microgame_id: Id }),
  z.strictObject({ type: z.literal("daily_days"), count: PosInt }),
  /** Tampons du défi du jour, de ce niveau ou plus beaux. */
  z.strictObject({ type: z.literal("stamps"), grade: Id, count: PosInt }),
  /** Personnages battus à cette difficulté (ou plus fort). */
  z.strictObject({ type: z.literal("crowns"), difficulty: Id, count: PosInt }),
  /** Mini-jeux différents réussis au moins une fois. */
  z.strictObject({ type: z.literal("games_found"), count: PosInt }),
  /** Personnages passés en or. */
  z.strictObject({ type: z.literal("gold_characters"), count: PosInt }),
  /** Mini-jeux qui ont cette médaille dans l'album. */
  z.strictObject({ type: z.literal("medals"), medal: z.enum(["bronze", "argent", "or"]), count: PosInt }),
  z.strictObject({ type: z.literal("free_rounds"), count: PosInt }),
  /** Personnages dont l'amitié a atteint ce niveau. */
  z.strictObject({ type: z.literal("friends"), level: PosInt, count: PosInt }),
  /** L'amitié d'un personnage précis. */
  z.strictObject({ type: z.literal("friend_of"), character_id: Id, level: PosInt }),
  z.strictObject({ type: z.literal("gifts"), count: PosInt }),
  /** Manches réussies malgré une farce. */
  z.strictObject({ type: z.literal("pranks_survived"), count: PosInt }),
]);
export type Condition = z.infer<typeof Condition>;

export const Achievement = z.strictObject({
  id: Id,
  name: shortText(30),
  description: shortText(110),
  condition: Condition,
  reward_tokens: PosInt,
  /** XP gagnée une seule fois sur Mathenlarge (10, 25 ou 50 selon la difficulté). */
  site_xp: PosInt,
  secret: z.boolean(),
});
export type Achievement = z.infer<typeof Achievement>;
export const AchievementsFile = z.strictObject({ achievements: z.array(Achievement).min(5) });

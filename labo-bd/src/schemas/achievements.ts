import { z } from "zod";
import { Id, Level, PosInt, Rank, shortText } from "./common.ts";

export const AchievementCondition = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("scenes_done"), count: PosInt }),
  /** Verrous d'enquête ouverts du premier coup. */
  z.strictObject({ type: z.literal("locks_first_try"), count: PosInt }),
  z.strictObject({ type: z.literal("fast_investigation"), seconds: PosInt, count: PosInt }),
  z.strictObject({ type: z.literal("decoys_found"), count: PosInt }),
  z.strictObject({ type: z.literal("first_try"), count: PosInt }),
  /** Réussir avec au plus le nombre de blocs de référence. */
  z.strictObject({ type: z.literal("par_scripts"), count: PosInt }),
  z.strictObject({ type: z.literal("sabotages_repaired"), count: PosInt }),
  z.strictObject({ type: z.literal("all_sabotages_repaired") }),
  z.strictObject({ type: z.literal("no_hint_arc") }),
  z.strictObject({ type: z.literal("arc_done"), level: Level }),
  z.strictObject({ type: z.literal("all_arcs_done") }),
  z.strictObject({ type: z.literal("scene_ranks"), rank: Rank, count: PosInt }),
  z.strictObject({ type: z.literal("arc_rank"), rank: Rank }),
  z.strictObject({ type: z.literal("rank_improved"), count: PosInt }),
  z.strictObject({ type: z.literal("blocked_ways"), count: PosInt }),
  z.strictObject({ type: z.literal("heroes_played"), count: PosInt }),
  z.strictObject({ type: z.literal("challenges_done"), count: PosInt }),
  z.strictObject({ type: z.literal("all_challenges") }),
]);
export type AchievementCondition = z.infer<typeof AchievementCondition>;

export const Achievement = z.strictObject({
  id: Id,
  name: shortText(32),
  description: shortText(120),
  icon: Id,
  condition: AchievementCondition,
  /** XP donnée au profil du site si le jeu y est intégré. */
  site_xp: z.number().int().min(0).max(50),
  secret: z.boolean(),
});
export type Achievement = z.infer<typeof Achievement>;
export const AchievementBank = z.strictObject({ achievements: z.array(Achievement).min(5) });

import { z } from "zod";
import { Id, PosInt, Text } from "./common.ts";

/** Mesures du soir, sur une seule journée */
export const DAY_METRICS = ["profit", "sold", "margin_rate_percent", "waste_percent", "satisfaction_percent", "queue_lost", "day"] as const;
/** Mesures du bilan, sur un scénario terminé */
export const RUN_METRICS = ["net_profit", "waste_percent", "satisfaction_percent", "reputation", "rank_points", "upgrades", "staff", "extensions", "stories", "audits_right", "audits_wrong", "profitable_days_in_a_row"] as const;
/** Compteurs gardés d'une partie à l'autre */
export const CAREER_METRICS = ["scenarios_finished", "audits_right", "customers_served"] as const;

const Test = <T extends z.ZodType>(metric: T) => z.strictObject({ metric, op: z.enum(["at_least", "at_most"]), value: z.number() });

export const Achievement = z.strictObject({
  id: Id,
  title: Text.max(40),
  text: Text.max(140),
  /** XP gagnée une seule fois sur Mathenlarge (10, 25 ou 50 selon la difficulté) */
  site_xp: PosInt,
  /** toutes les conditions de `tests` doivent être vraies en même temps */
  when: z.discriminatedUnion("scope", [
    z.strictObject({ scope: z.literal("day"), tests: z.array(Test(z.enum(DAY_METRICS))).min(1), event_id: Id.optional() }),
    /** rank_points : S = 3, A = 2, B = 1, C = 0 */
    z.strictObject({ scope: z.literal("run"), tests: z.array(Test(z.enum(RUN_METRICS))).min(1), scenario_id: Id.optional() }),
    z.strictObject({ scope: z.literal("career"), tests: z.array(Test(z.enum(CAREER_METRICS))).min(1) }),
    z.strictObject({ scope: z.literal("audit"), audit_id: Id, times: PosInt }),
  ]),
});
export type Achievement = z.infer<typeof Achievement>;

export const AchievementsFile = z.strictObject({ version: z.literal(1), achievements: z.array(Achievement).min(1) });

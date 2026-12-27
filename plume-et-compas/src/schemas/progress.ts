// Progression du joueur : succès et défi du jour. Le moteur sait MESURER
// (liste fermée de statistiques ci-dessous) ; ce qui est récompensé, les
// seuils, les noms, les contraintes du jour et le barème vivent dans
// achievements.json et daily.json.

import { z } from "zod";
import { Id, Level, PosInt, Text } from "./common.ts";
import { RunEffect } from "./effects.ts";

/** Ce que le moteur sait mesurer sur UNE partie. */
export const RUN_STATS = [
  "correct", "hinted", "wrong", "answers", "accuracy", "best_streak",
  "combats", "elites", "bosses", "rooms", "act", "victory",
  "hp", "hp_percent", "gold", "deck_size", "relics", "upgraded", "theme_ok", "daily",
] as const;
/** Ce que le moteur sait mesurer sur TOUTES les parties terminées (plus celle en cours). */
export const CAREER_STATS = [
  "runs", "wins", "correct", "hinted", "wrong", "answers", "combats", "elites", "bosses", "rooms", "theme_ok",
  "daily_runs", "daily_wins", "best_streak", "best_act", "best_score", "best_reread", "daily_streak", "best_daily_streak", "daily_days", "daily_seals", "daily_full_months",
  "foes_met", "foes_beaten",
] as const;
export const SCOPES = ["run", "career"] as const;
/** Statistiques que l'on peut restreindre à un niveau de classe, ou à un deck. */
export const LEVEL_STATS: Record<(typeof SCOPES)[number], readonly string[]> = { run: ["victory"], career: ["runs", "wins"] };

const Leaf = z.strictObject({
  scope: z.enum(SCOPES),
  stat: z.string(),
  min: z.number().optional(),
  max: z.number().optional(),
  level: Level.optional(),
  deck: Id.optional(),
  theme: Id.optional(),
}).superRefine((c, ctx) => {
  const known: readonly string[] = c.scope === "run" ? RUN_STATS : CAREER_STATS;
  if (!known.includes(c.stat)) ctx.addIssue({ code: "custom", message: `statistique inconnue pour « ${c.scope} » : ${c.stat} (connues : ${known.join(", ")})` });
  if (c.min === undefined && c.max === undefined) ctx.addIssue({ code: "custom", message: "indiquer min et/ou max" });
  if ((c.stat === "theme_ok") !== (c.theme !== undefined)) ctx.addIssue({ code: "custom", message: "« theme » va avec la statistique theme_ok (et seulement elle)" });
  if ((c.level ?? c.deck) !== undefined && !LEVEL_STATS[c.scope].includes(c.stat)) ctx.addIssue({ code: "custom", message: `« level » et « deck » ne sont possibles qu'avec : ${LEVEL_STATS[c.scope].join(", ")}` });
  if (c.level !== undefined && c.deck !== undefined) ctx.addIssue({ code: "custom", message: "choisir « level » OU « deck »" });
});
export type ConditionLeaf = z.infer<typeof Leaf>;
export type Condition = ConditionLeaf | { all: Condition[] } | { any: Condition[] };
export const Condition: z.ZodType<Condition> = z.lazy(() => z.union([
  Leaf,
  z.strictObject({ all: z.array(Condition).min(2) }),
  z.strictObject({ any: z.array(Condition).min(2) }),
]));

export const RANKS = ["bronze", "argent", "or"] as const;
export const Achievement = z.strictObject({
  id: Id,
  name: Text,
  description: Text,
  icon: z.string(),
  rank: z.enum(RANKS),
  /** nom et description cachés tant que le succès n'est pas obtenu */
  secret: z.boolean().optional(),
  /** anytime : peut tomber en cours de partie ; run_end : jugé sur une partie terminée */
  when: z.enum(["anytime", "run_end"]),
  condition: Condition,
});
export type Achievement = z.infer<typeof Achievement>;
export const AchievementsFile = z.strictObject({ version: z.literal(1), achievements: z.array(Achievement).min(1) });

export const MODIFIER_KINDS = ["bonus", "contrainte"] as const;
export const DailyModifier = z.strictObject({
  id: Id,
  name: Text,
  description: Text,
  icon: z.string(),
  kind: z.enum(MODIFIER_KINDS),
  /** appliqués une fois, au départ de la partie */
  effects: z.array(RunEffect).min(1),
});
export type DailyModifier = z.infer<typeof DailyModifier>;

export const Daily = z.strictObject({
  version: z.literal(1),
  /** début du code de partie du jour : PREFIXE-AAAAMMJJ */
  seed_prefix: z.string().regex(/^[A-Z]{2,6}$/, "2 à 6 majuscules"),
  /** combien de modificateurs de chaque sorte sont tirés chaque jour */
  draw: z.record(z.enum(MODIFIER_KINDS), z.number().int().min(0).max(3)),
  modifiers: z.array(DailyModifier).min(1),
  /** barème : score = somme des points × statistique de la partie */
  scoring: z.array(z.strictObject({ stat: z.enum(RUN_STATS).exclude(["theme_ok"]), points: z.number(), label: Text })).min(1),
  /** nombre de jours gardés dans l'historique des scores (sur l'appareil de l'élève) */
  history_days: PosInt.max(60),
  /** tampon du jour : `min_good` bonnes réponses dans la partie du jour ; gagnée, elle donne le cachet de cire. Dessins de chacun. */
  stamp: z.strictObject({ min_good: PosInt, art: z.strictObject({ done: z.string(), won: z.string() }) }),
  /** tampons spéciaux du carnet : chacun se pose quand son succès est obtenu */
  milestones: z.array(z.strictObject({ achievement: Id, stamp: z.string() })).min(1),
});
export type Daily = z.infer<typeof Daily>;

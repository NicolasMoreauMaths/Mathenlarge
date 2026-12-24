import { z } from "zod";
import { Id, PosInt, Text, Tier } from "./common.ts";
import { CombatEffect } from "./effects.ts";

export const EnemyMove = z.strictObject({
  name: Text,
  effects: z.array(CombatEffect).min(1),
});

/** Comment l'ennemi choisit sa prochaine action (son « intention », affichée au joueur). */
export const IntentPattern = z.discriminatedUnion("type", [
  z.strictObject({
    type: z.literal("cycle"),
    opening: z.array(Id).optional(),
    sequence: z.array(Id).min(1),
  }),
  z.strictObject({
    type: z.literal("weighted"),
    opening: z.array(Id).optional(),
    moves: z.array(z.strictObject({
      move: Id,
      weight: PosInt,
      /** nombre maximal de fois de suite */
      max_repeat: PosInt.optional(),
    })).min(1),
  }),
]);

export const EnemyDef = z.strictObject({
  id: Id,
  name: Text,
  tier: Tier,
  hp: z.strictObject({ min: PosInt, max: PosInt }).refine((h) => h.min <= h.max, "hp.min doit être ≤ hp.max"),
  /** L'erreur de maths que ce monstre incarne (texte d'ambiance affiché au joueur). */
  lore: Text,
  /** Affinités notionnelles : thèmes qui le blessent davantage / auxquels il résiste. */
  affinities: z.strictObject({
    weak: z.array(Id),
    resist: z.array(Id),
  }),
  start_statuses: z.array(z.strictObject({ status: Id, stacks: PosInt })).optional(),
  moves: z.record(Id, EnemyMove),
  pattern: IntentPattern,
  /** boss : le coup qui a droit à sa mise en scène */
  signature: Id.optional(),
  art: Id,
});
export type EnemyDef = z.infer<typeof EnemyDef>;

export const Encounter = z.strictObject({
  id: Id,
  act: PosInt,
  tier: Tier,
  enemies: z.array(Id).min(1).max(4),
  weight: PosInt.optional(),
  /** réservé aux premiers combats de l'acte (rencontres faciles) */
  early: z.boolean().optional(),
});
export type Encounter = z.infer<typeof Encounter>;

export const EnemiesFile = z.strictObject({
  version: z.literal(1),
  enemies: z.array(EnemyDef).min(1),
  encounters: z.array(Encounter).min(1),
});
export type EnemiesFile = z.infer<typeof EnemiesFile>;

import { z } from "zod";
import { Id, Text } from "./common.ts";
import { CombatEffect, RunEffect } from "./effects.ts";
import { CombatTrigger, TriggerCondition } from "./statuses.ts";

export const RELIC_RARITIES = ["starter", "common", "uncommon", "rare", "boss", "shop", "event"] as const;

/** Réglages du jeu qu'une relique peut modifier en permanence. */
export const RELIC_STATS = [
  "energy_per_turn", "hand_size", "card_reward_choices", "shop_price", "gold_gain",
  "campfire_heal_percent", "precision_multiplier", "backlash_multiplier", "weak_affinity_multiplier",
  "hint_keeps_streak",
] as const;

export const RelicDef = z.strictObject({
  id: Id,
  name: Text,
  rarity: z.enum(RELIC_RARITIES),
  /** Ce que fait l'objet, en une phrase (affichée au joueur). */
  description: Text,
  flavor: z.string().optional(),
  art: Id,
  triggers: z.array(z.strictObject({
    on: CombatTrigger,
    when: TriggerCondition.optional(),
    effects: z.array(CombatEffect).min(1),
  })).optional(),
  modifiers: z.array(z.strictObject({
    stat: z.enum(RELIC_STATS),
    op: z.enum(["add", "mul", "set"]),
    value: z.number(),
  })).optional(),
  on_pickup: z.array(RunEffect).optional(),
}).refine((r) => (r.triggers?.length ?? 0) + (r.modifiers?.length ?? 0) + (r.on_pickup?.length ?? 0) > 0, "une relique doit avoir au moins un effet");
export type RelicDef = z.infer<typeof RelicDef>;

export const RelicsFile = z.strictObject({
  version: z.literal(1),
  relics: z.array(RelicDef).min(1),
});
export type RelicsFile = z.infer<typeof RelicsFile>;

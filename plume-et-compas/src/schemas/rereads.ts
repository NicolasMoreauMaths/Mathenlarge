// Relectures : après une victoire avec un deck, la même aventure s'ouvre avec
// une règle de plus. Les règles se cumulent (la relecture 3 applique les trois
// premières). Ce que chaque règle change vit dans rereads.json ; le moteur
// (engine/rereads.ts) connaît la liste fermée des sortes de règles.

import { z } from "zod";
import { Id, PosInt, Text } from "./common.ts";
import { RunEffect } from "./effects.ts";

const Tiers = z.array(z.enum(["normal", "elite", "boss"])).min(1);
/** Réglages de la partie qu'une relecture peut changer (ceux qui servent hors des combats). */
export const REREAD_STATS = ["shop_price", "gold_gain", "campfire_heal_percent", "card_reward_choices"] as const;

export const RereadRule = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("enemy_hp"), tiers: Tiers, percent: z.number().int().min(-50).max(100).refine((n) => n !== 0) }),
  z.strictObject({ type: z.literal("enemy_status"), tiers: Tiers, status: Id, stacks: PosInt }),
  z.strictObject({ type: z.literal("stat"), stat: z.enum(REREAD_STATS), op: z.enum(["add", "mul"]), value: z.number() }),
  /** appliqués une fois, au départ de la partie */
  z.strictObject({ type: z.literal("start"), effects: z.array(RunEffect).min(1) }),
  /** questions plus difficiles d'un cran (ou plus faciles : nombre négatif) */
  z.strictObject({ type: z.literal("quiz_difficulty"), tiers: Tiers, add: z.number().int().min(-2).max(2).refine((n) => n !== 0) }),
]);
export type RereadRule = z.infer<typeof RereadRule>;

export const RereadLevel = z.strictObject({ id: Id, name: Text, text: Text, icon: z.string(), rule: RereadRule });
export type RereadLevel = z.infer<typeof RereadLevel>;

export const Rereads = z.strictObject({
  version: z.literal(1),
  texts: z.strictObject({
    title: Text, lead: Text, closed: Text, first: Text, level: Text, rules: Text, none: Text, next: Text, last: Text,
    opened: Text, opened_text: Text, go: Text, master: Text, gentle_on: Text, gentle_off: Text,
  }),
  /** « Coup de pouce » : la première lecture, en plus doux */
  gentle: z.strictObject({ name: Text, text: Text, icon: z.string(), rules: z.array(RereadRule).min(1) }),
  levels: z.array(RereadLevel).min(1),
});
export type Rereads = z.infer<typeof Rereads>;

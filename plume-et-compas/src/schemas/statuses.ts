import { z } from "zod";
import { CardType, Id, PosInt, Text } from "./common.ts";
import { CombatEffect } from "./effects.ts";

export const STATUS_STATS = ["attack_damage_dealt", "attack_damage_taken", "block_gained"] as const;
export const COMBAT_TRIGGERS = [
  "combat_start", "turn_start", "turn_end", "card_played", "answer_correct", "answer_wrong",
  "attacked", "enemy_killed", "combat_end",
] as const;
export const CombatTrigger = z.enum(COMBAT_TRIGGERS);

export const TriggerCondition = z.strictObject({
  /** seulement à ce tour (1 = premier tour) */
  turn: PosInt.optional(),
  /** seulement toutes les N fois (compteur remis à zéro à chaque combat) */
  every: PosInt.optional(),
  card_type: CardType.optional(),
  /** seulement si la carte jouée porte cette étiquette pédagogique */
  tag: Id.optional(),
});

export const StatusDef = z.strictObject({
  id: Id,
  name: Text,
  kind: z.enum(["buff", "debuff"]),
  /** Texte affiché ; {stacks} est remplacé par le nombre de charges, {value} par l'écart du 1er modificateur en %,
   *  {total} par charges × valeur du 1er effet déclenché. */
  description: Text,
  /** intensity : les charges sont une puissance ; duration : les charges sont des tours restants. */
  stacking: z.enum(["intensity", "duration"]),
  decay: z.strictObject({ at: z.enum(["turn_start", "turn_end", "round_end"]), amount: z.union([PosInt, z.literal("all")]) }).optional(),
  modifiers: z.array(z.strictObject({
    stat: z.enum(STATUS_STATS),
    op: z.enum(["add", "mul"]),
    value: z.number(),
    per_stack: z.boolean().optional(),
  })).optional(),
  triggers: z.array(z.strictObject({
    on: CombatTrigger,
    when: TriggerCondition.optional(),
    effects: z.array(CombatEffect).min(1),
  })).optional(),
  /** le prochain indice demandé ne coûte rien (une charge par indice) */
  free_hint: z.boolean().optional(),
  icon: Id,
});
export type StatusDef = z.infer<typeof StatusDef>;

export const StatusesFile = z.strictObject({
  version: z.literal(1),
  statuses: z.array(StatusDef).min(1),
});
export type StatusesFile = z.infer<typeof StatusesFile>;

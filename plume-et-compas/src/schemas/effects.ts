// Le « langage d'effets » : tout ce qu'une carte, une relique, un état, une
// attaque d'ennemi ou un événement peut faire est décrit ici, en données.
// Le moteur ne connaît que ces briques ; il ne connaît aucune carte par son nom.

import { z } from "zod";
import { CardRarity, CardType, Id, PosInt } from "./common.ts";

/**
 * Cible d'un effet, vue depuis celui qui agit :
 *  - self : celui qui agit (le joueur pour une carte, l'ennemi pour son attaque)
 *  - enemy : l'ennemi visé par la carte
 *  - all_enemies / random_enemy : côté joueur
 *  - player : le joueur (pour une attaque d'ennemi)
 *  - allies : tous les ennemis encore debout (pour un ennemi)
 *  - attacker : celui qui vient d'attaquer (déclencheur « attacked »)
 */
export const CombatTarget = z.enum(["self", "enemy", "all_enemies", "random_enemy", "player", "allies", "attacker"]);
export type CombatTarget = z.infer<typeof CombatTarget>;

const perStack = z.boolean().optional().describe("multiplie la valeur par le nombre de charges de l'état (déclencheurs d'états)");

export const CombatEffect = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("damage"), amount: PosInt, target: CombatTarget, hits: PosInt.max(10).optional(), per_stack: perStack }),
  z.strictObject({ type: z.literal("block"), amount: PosInt, target: CombatTarget.optional(), per_stack: perStack }),
  z.strictObject({
    type: z.literal("status"),
    status: Id,
    stacks: z.number().int().refine((n) => n !== 0, "0 charge n'a aucun effet"),
    target: CombatTarget,
    per_stack: perStack,
  }),
  z.strictObject({ type: z.literal("draw"), amount: PosInt, per_stack: perStack }),
  z.strictObject({ type: z.literal("energy"), amount: PosInt, per_stack: perStack }),
  z.strictObject({ type: z.literal("heal"), amount: PosInt, target: CombatTarget.optional(), per_stack: perStack }),
  z.strictObject({ type: z.literal("lose_hp"), amount: PosInt, target: CombatTarget.optional(), per_stack: perStack }),
  z.strictObject({ type: z.literal("gold"), amount: PosInt }),
  z.strictObject({
    type: z.literal("add_card"),
    card: Id,
    to: z.enum(["hand", "draw", "discard"]),
    count: PosInt.max(5).optional(),
  }),
]);
export type CombatEffect = z.infer<typeof CombatEffect>;

/** Effets « hors combat » : événements, ramassage d'une relique. */
export const RunEffect = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("gold"), amount: z.number().int().refine((n) => n !== 0) }),
  z.strictObject({ type: z.literal("heal"), amount: PosInt.optional(), percent: PosInt.max(100).optional() })
    .refine((e) => (e.amount === undefined) !== (e.percent === undefined), "indiquer amount OU percent"),
  z.strictObject({ type: z.literal("lose_hp"), amount: PosInt }),
  z.strictObject({ type: z.literal("max_hp"), amount: z.number().int().refine((n) => n !== 0) }),
  z.strictObject({ type: z.literal("gain_card"), card: Id.optional(), rarity: CardRarity.optional(), card_type: CardType.optional() }),
  z.strictObject({ type: z.literal("card_reward") }),
  z.strictObject({ type: z.literal("remove_card") }),
  z.strictObject({ type: z.literal("upgrade_card"), random: z.boolean().optional(), count: PosInt.max(5).optional() }),
  z.strictObject({ type: z.literal("gain_relic"), relic: Id.optional() }),
]);
export type RunEffect = z.infer<typeof RunEffect>;

export const Modifier = z.strictObject({
  op: z.enum(["add", "mul"]),
  value: z.number(),
});

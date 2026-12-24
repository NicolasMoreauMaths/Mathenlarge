import { z } from "zod";
import { Category, Change, Id, NonNegInt, PosEuros, PosInt, Share, Text } from "./common.ts";

export const Modifier = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("ingredient_cost"), ingredient_id: Id, percent: Change }),
  /** rationnement : pas plus de tant de lots par jour */
  z.strictObject({ type: z.literal("ingredient_max_packs"), ingredient_id: Id, packs: PosInt }),
  z.strictObject({ type: z.literal("customers"), percent: Change }),
  /** les clients se tournent vers une catégorie (ou s'en détournent) */
  z.strictObject({ type: z.literal("category_demand"), category: Category, percent: Change }),
  z.strictObject({ type: z.literal("prep_time"), percent: Change }),
  z.strictObject({ type: z.literal("energy_cost"), percent: Change }),
  /** points de réputation, une seule fois, le premier jour */
  z.strictObject({ type: z.literal("reputation"), points: z.number().int().min(-20).max(20).refine((n) => n !== 0, "0 point ne sert à rien") }),
  /** contrôle : réussi si le gaspillage de la journée ne dépasse pas la limite */
  z.strictObject({ type: z.literal("inspection"), max_waste_percent: Share, pass_reputation: PosInt, fail_reputation: z.number().int().negative(), fine: PosEuros }),
]);
export type Modifier = z.infer<typeof Modifier>;

export const GameEvent = z.strictObject({
  id: Id,
  title: Text.max(50),
  description: Text.max(240),
  /** good : bonne nouvelle, bad : mauvaise, mixed : les deux à la fois */
  tone: z.enum(["good", "bad", "mixed"]),
  /** un évènement de poids 4 est tiré deux fois plus souvent qu'un évènement de poids 2 */
  probability_weight: PosInt.max(10),
  duration_days: PosInt.max(7),
  /** annoncé tant de jours avant (0 : le matin même, avant de fixer les prix et les commandes) */
  notice_days: NonNegInt.max(3),
  modifiers: z.array(Modifier).min(1),
});
export type GameEvent = z.infer<typeof GameEvent>;

export const EventsFile = z.strictObject({ version: z.literal(1), events: z.array(GameEvent).min(1) });

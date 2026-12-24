import { z } from "zod";
import { DeltaEuros, Id, PosEuros, Text } from "./common.ts";

export const EFFECT_TYPES = [
  "prep_time_percent",    // évolution du temps de préparation (négatif = plus rapide)
  "customers_percent",    // évolution de l'affluence
  "energy_cost_percent",  // évolution de la dépense d'énergie
  "capacity_percent",     // évolution du temps de service disponible à chaque créneau
  "shelf_life_days",      // journées de conservation en plus pour tous les ingrédients
  "reputation_per_day",   // points de réputation gagnés chaque soir
] as const;
/** Pour chaque effet, le signe qui en fait une amélioration */
export const GOOD_SIGN: Record<(typeof EFFECT_TYPES)[number], 1 | -1> = {
  prep_time_percent: -1, customers_percent: 1, energy_cost_percent: -1, capacity_percent: 1, shelf_life_days: 1, reputation_per_day: 1,
};

export const Upgrade = z.strictObject({
  id: Id,
  name: Text.max(40),
  /** prix d'achat, payé une fois */
  cost: PosEuros,
  /** ce que l'amélioration ajoute (ou retire) aux coûts fixes de chaque journée */
  daily_fixed_cost_delta: DeltaEuros,
  effect_type: z.enum(EFFECT_TYPES),
  effect_value: z.number().gt(-100).max(200).refine((n) => n !== 0, "un effet nul ne sert à rien"),
  description: Text.max(220),
});
export type Upgrade = z.infer<typeof Upgrade>;

export const UpgradesFile = z.strictObject({ version: z.literal(1), upgrades: z.array(Upgrade).min(1) });

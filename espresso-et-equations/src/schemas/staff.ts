import { z } from "zod";
import { Id, NonNegInt, PosInt, Text } from "./common.ts";
import { Effect } from "./upgrades.ts";

/** Ce qu'une personne sait faire toute seule. orders : passer les commandes ; manager : tenir le café sans toi */
export const AUTOMATIONS = ["orders", "manager"] as const;

export const StaffMember = z.strictObject({
  id: Id,
  name: Text.max(20),
  job: Text.max(40),
  /** où on la voit travailler dans la salle */
  post: z.enum(["counter", "room", "office"]),
  description: Text.max(200),
  /** ce qu'elle dit à l'entretien d'embauche */
  quote: Text.max(140),
  automation: z.enum(AUTOMATIONS).nullable(),
  /** du premier jour à la meilleure formation. Le salaire de base est dans chaque scénario. */
  levels: z.array(z.strictObject({
    title: Text.max(24),
    /** part du salaire de base : 120 = 20 % de plus */
    wage_percent: PosInt,
    /** prix de la formation pour atteindre ce niveau, en jours de salaire de base (0 au premier niveau) */
    training_days_cost: NonNegInt,
    effects: z.array(Effect),
  })).min(1).max(4),
});
export type StaffMember = z.infer<typeof StaffMember>;
export const StaffFile = z.strictObject({ version: z.literal(1), staff: z.array(StaffMember).min(1) });

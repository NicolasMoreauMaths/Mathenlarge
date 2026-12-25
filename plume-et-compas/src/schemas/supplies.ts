// Objets à usage unique (« dans tes poches ») : trouvés en combat, à la papeterie
// ou lors d'une rencontre, gardés pour le bon moment, utilisés pendant son tour
// sans encre ni question. Leurs effets sont ceux des cartes (effects.ts).

import { z } from "zod";
import { Id, Text } from "./common.ts";
import { CombatEffect } from "./effects.ts";

export const SUPPLY_RARITIES = ["common", "uncommon", "rare"] as const;
export const SupplyDef = z.strictObject({
  id: Id,
  name: Text,
  rarity: z.enum(SUPPLY_RARITIES),
  /** enemy : on choisit l'ennemi visé */
  target: z.enum(["self", "enemy"]),
  description: Text,
  effects: z.array(CombatEffect).min(1),
  art: Id,
}).refine((s) => (s.target === "enemy") === s.effects.some((e) => "target" in e && e.target === "enemy"), "target = enemy va avec un effet sur « enemy » (et seulement lui)");
export type SupplyDef = z.infer<typeof SupplyDef>;

export const SuppliesFile = z.strictObject({ version: z.literal(1), supplies: z.array(SupplyDef).min(1) });
export type SuppliesFile = z.infer<typeof SuppliesFile>;

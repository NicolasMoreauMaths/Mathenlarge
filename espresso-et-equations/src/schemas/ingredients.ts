import { z } from "zod";
import { Id, PosEuros, PosInt, Text } from "./common.ts";

export const Ingredient = z.strictObject({
  id: Id,
  name: Text.max(40),
  /** g, mL ou pièce : l'unité de pack_size et des quantités des recettes */
  unit: z.enum(["g", "mL", "pièce"]),
  /** nom du lot vendu par le fournisseur : « sachet de 1 kg » */
  pack_name: Text.max(40),
  /** quantité contenue dans un lot, dans l'unité ci-dessus */
  pack_size: PosInt,
  pack_cost: PosEuros,
  /** nombre de journées où l'ingrédient peut servir, jour de livraison compris (1 = à vendre le jour même) */
  shelf_life_days: PosInt,
});
export type Ingredient = z.infer<typeof Ingredient>;

export const IngredientsFile = z.strictObject({ version: z.literal(1), ingredients: z.array(Ingredient).min(1) });

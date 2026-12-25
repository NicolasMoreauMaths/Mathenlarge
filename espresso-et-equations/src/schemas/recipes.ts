import { z } from "zod";
import { Category, Id, Level, PosEuros, PosInt, Text } from "./common.ts";

export const Recipe = z.strictObject({
  id: Id,
  name: Text.max(40),
  category: Category,
  /** coût des ingrédients d'une portion aux prix de départ ; le validateur le recalcule et refuse tout écart */
  base_cost: PosEuros,
  /** prix que les clients trouvent normal : point de départ de l'élasticité */
  suggested_price: PosEuros,
  prep_time_sec: PosInt,
  stock_ingredients: z.array(z.strictObject({ ingredient_id: Id, quantity: PosInt })).min(1),
  /** popularité : un article de poids 4 est choisi deux fois plus souvent qu'un article de poids 2, à prix normal */
  appeal_weight: PosInt.max(10),
  min_level: Level,
});
export type Recipe = z.infer<typeof Recipe>;

export const RecipesFile = z.strictObject({ version: z.literal(1), recipes: z.array(Recipe).min(1) });

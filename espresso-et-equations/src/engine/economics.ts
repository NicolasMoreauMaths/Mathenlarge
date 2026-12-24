// Les formules du jeu, une seule fois : le moteur, les estimations et l'interface passent toutes par ici.
import { round } from "../content/calc.ts";
import type { Ingredient, Recipe, Scenario } from "../schemas/index.ts";

export type Shelf = { ingredients: ReadonlyMap<string, Ingredient>; recipes: ReadonlyMap<string, Recipe> };
/** Les étagères d'un scénario : les mêmes produits, parfois vendus par lots plus petits */
export const shelfFor = (shelf: Shelf, s: Scenario): Shelf => (s.packs.length ? { ...shelf, ingredients: new Map([...shelf.ingredients].map(([id, i]) => { const p = s.packs.find((x) => x.ingredient_id === id); return [id, p ? { ...i, pack_name: p.pack_name, pack_size: p.pack_size, pack_cost: p.pack_cost } : i]; })) } : shelf);
export const cents = (n: number) => round(n, 2);
export const percentOf = (part: number, total: number) => (total ? (part * 100) / total : 0);
/** Valeur après une évolution : +20 % → × 1,2 */
export const evolve = (value: number, percent: number) => value * (1 + percent / 100);

/** Marge unitaire = prix de vente − coût des ingrédients */
export const unitMargin = (price: number, cost: number) => cents(price - cost);
/** Taux de marge = marge ÷ prix de vente, en pour cent */
export const marginRate = (price: number, cost: number) => percentOf(price - cost, price);
/** Seuil de rentabilité : premier nombre de ventes qui couvre les coûts fixes. null si la marge est nulle ou négative : on ne l'atteint jamais. */
export const breakEven = (fixed: number, margin: number) => (margin > 0 ? round(fixed / margin, 0, "up") : null);

/** Part des clients qui viennent encore quand les prix passent à `ratio` fois les prix habituels : fonction affine de ratio, jamais négative */
export const demandAt = (ratio: number, elasticity: number) => Math.max(0, 1 - elasticity * (ratio - 1));

/** Prix d'un lot un jour donné, hausses durables comprises. `eventPercents` : évolutions dues aux évènements du jour. */
export const packCostOn = (i: Ingredient, s: Scenario, day: number, eventPercents: readonly number[] = []) => {
  const lasting = s.cost_changes.filter((h) => h.day <= day && (h.ingredients === "all" || h.ingredients.includes(i.id))).map((h) => h.percent);
  return cents([...lasting, ...eventPercents].reduce(evolve, i.pack_cost));
};
/** Coût des ingrédients d'une portion, selon le prix des lots */
export const portionCost = (r: Recipe, packCost: (ingredientId: string) => number, shelf: Shelf) =>
  r.stock_ingredients.reduce((t, q) => t + (q.quantity * packCost(q.ingredient_id)) / shelf.ingredients.get(q.ingredient_id)!.pack_size, 0);
export const fixedCosts = (s: Scenario) => s.fixed_costs.rent + s.fixed_costs.energy + s.fixed_costs.maintenance;

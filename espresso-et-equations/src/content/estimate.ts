// Une journée moyenne, calculée à la main (sans hasard, ni évènement, ni gaspillage) : sert à juger l'équilibre d'un scénario.
import { minutes } from "../schemas/index.ts";
import type { Audit, Facts, Ingredient, Recipe, Scenario } from "../schemas/index.ts";
import type { Names } from "./audit-text.ts";

export type Shelf = { ingredients: Map<string, Ingredient>; recipes: Map<string, Recipe> };
const sum = <T>(list: readonly T[], f: (x: T) => number) => list.reduce((a, x) => a + f(x), 0);

/** Prix d'un lot un jour donné, hausses durables comprises */
export const packCost = (i: Ingredient, s: Scenario, day: number) =>
  s.cost_changes.reduce((c, h) => (h.day <= day && (h.ingredients === "all" || h.ingredients.includes(i.id)) ? c * (1 + h.percent / 100) : c), i.pack_cost);
export const portionCost = (r: Recipe, cost: (ingredientId: string) => number, shelf: Shelf) =>
  sum(r.stock_ingredients, (q) => (q.quantity * cost(q.ingredient_id)) / shelf.ingredients.get(q.ingredient_id)!.pack_size);
/** Part des clients qui viennent encore quand les prix passent à `ratio` fois les prix habituels */
export const demandAt = (ratio: number, elasticity: number) => Math.max(0, 1 - elasticity * (ratio - 1));
export const fixedCosts = (s: Scenario) => s.fixed_costs.rent + s.fixed_costs.energy + s.fixed_costs.maintenance;

export type DayEstimate = {
  customers: number; sold: number; avgPrice: number; avgCost: number; avgMargin: number; avgPrep: number;
  fixed: number; profit: number; breakEven: number; slots: { name: string; arrivals: number; capacity: number }[];
};
/** ratio : tous les prix multipliés par ce nombre */
export function estimateDay(s: Scenario, shelf: Shelf, day = 1, ratio = 1): DayEstimate {
  const menu = s.recipes.map((id) => shelf.recipes.get(id)!), weight = sum(menu, (r) => r.appeal_weight);
  const mean = (f: (r: Recipe) => number) => sum(menu, (r) => r.appeal_weight * f(r)) / weight;
  const cost = (id: string) => packCost(shelf.ingredients.get(id)!, s, day);
  const avgPrice = mean((r) => r.suggested_price) * ratio, avgCost = mean((r) => portionCost(r, cost, shelf)), avgPrep = mean((r) => r.prep_time_sec);
  const customers = (s.base_customers * sum(s.opening_days, (d) => d.customers_percent)) / s.opening_days.length / 100 * demandAt(ratio, s.price_elasticity.default);
  const slots = s.service.slots.map((slot) => ({
    name: slot.name, arrivals: (customers * slot.customers_percent) / 100,
    capacity: ((minutes(slot.to) - minutes(slot.from) + s.service.patience_minutes) * 60) / avgPrep,
  }));
  const sold = sum(slots, (x) => Math.min(x.arrivals, x.capacity)), fixed = fixedCosts(s), avgMargin = avgPrice - avgCost;
  return { customers, sold, avgPrice, avgCost, avgMargin, avgPrep, fixed, profit: sold * avgMargin - fixed, breakEven: fixed / avgMargin, slots };
}

/** Bénéfice de tout le scénario si le joueur garde le même niveau de prix du début à la fin */
export const estimateRun = (s: Scenario, shelf: Shelf, ratio = 1) =>
  sum(Array.from({ length: s.duration_days }, (_, i) => i + 1), (day) => estimateDay(s, shelf, day, ratio).profit);
export function bestRatio(s: Scenario, shelf: Shelf): number {
  let best = 0.5;
  for (let r = 50; r <= 200; r++) if (estimateRun(s, shelf, r / 100) > estimateRun(s, shelf, best)) best = r / 100;
  return best;
}

/** Quantité de chaque ingrédient utilisée par jour */
export function dailyUse(s: Scenario, shelf: Shelf): Map<string, number> {
  const menu = s.recipes.map((id) => shelf.recipes.get(id)!), weight = sum(menu, (r) => r.appeal_weight), { sold } = estimateDay(s, shelf);
  const use = new Map<string, number>();
  for (const r of menu) for (const q of r.stock_ingredients) use.set(q.ingredient_id, (use.get(q.ingredient_id) ?? 0) + (sold * r.appeal_weight * q.quantity) / weight);
  return use;
}

/** Le pire départ possible : commander chaque jour de quoi servir tout le monde, et ne voir venir aucun client pendant `days` jours. */
export function worstStart(s: Scenario, shelf: Shelf, days = 3) {
  let stock = 0;
  for (const [id, perDay] of dailyUse(s, shelf)) {
    const i = shelf.ingredients.get(id)!, have = (s.starting_stock.find((x) => x.ingredient_id === id)?.packs ?? 0) * i.pack_size;
    // Ce qui se garde moins longtemps que `days` est racheté : on compte alors chaque livraison séparément.
    const batches = Math.ceil(days / Math.min(days, i.shelf_life_days)), perBatch = (perDay * days) / batches;
    stock += batches * Math.max(0, Math.ceil((perBatch - have) / i.pack_size)) * packCost(i, s, days);
  }
  const fixed = fixedCosts(s) * days;
  return { days, fixed, stock, left: s.starting_cash - fixed - stock };
}

/** Des données vraisemblables pour essayer les audits d'un scénario sans jouer. */
export function sampleFacts(s: Scenario, shelf: Shelf, focus: Audit["focus"] = "best_seller"): { facts: Facts; names: Names } {
  const day = Math.min(10, s.duration_days), d = estimateDay(s, shelf, day), use = dailyUse(s, shelf), cost = (id: string) => packCost(shelf.ingredients.get(id)!, s, day);
  const menu = s.recipes.map((id) => shelf.recipes.get(id)!), margin = (r: Recipe) => r.suggested_price - portionCost(r, cost, shelf);
  const item = [...menu].sort((a, b) => (focus === "lowest_margin" ? margin(a) - margin(b) : b.appeal_weight - a.appeal_weight))[0]!;
  const [mainId, perDay] = [...use].filter(([id]) => shelf.ingredients.get(id)!.shelf_life_days >= 3).sort((a, b) => b[1] / shelf.ingredients.get(b[0])!.pack_size - a[1] / shelf.ingredients.get(a[0])!.pack_size)[0]!;
  const main = shelf.ingredients.get(mainId)!, rush = [...s.service.slots].sort((a, b) => b.customers_percent - a.customers_percent)[0]!;
  const used = d.sold * d.avgCost;
  return {
    facts: {
      sold: Math.round(d.sold), revenue: d.sold * d.avgPrice, avg_margin: d.avgMargin, fixed_costs: d.fixed, cash: d.fixed * 1.7, used_cost: used, wasted_cost: used * 0.35,
      customers: Math.round(d.customers), elasticity: s.price_elasticity.default, avg_prep_sec: d.avgPrep, rush_minutes: minutes(rush.to) - minutes(rush.from),
      item_price: item.suggested_price, item_cost: portionCost(item, cost, shelf), item_sold: Math.round((d.sold * item.appeal_weight) / sum(menu, (r) => r.appeal_weight)),
      ingredient_daily: perDay, ingredient_stock: perDay * 0.6, ingredient_pack: main.pack_size, pack_cost_before: main.pack_cost, pack_cost_now: s.cost_changes.length ? cost(mainId) : main.pack_cost * 1.2,
    },
    names: { item_name: item.name, ingredient_name: main.name, pack_name: main.pack_name, ingredient_unit: main.unit },
  };
}

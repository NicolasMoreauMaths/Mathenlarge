// Ce que l'interface affiche : tout est calculé ici, elle n'a plus qu'à écrire les nombres.
import type { Decisions, Ingredient, Recipe, RunState } from "../schemas/index.ts";
import type { Engine } from "./engine.ts";
import { cents, percentOf } from "./economics.ts";

export type PantryRow = {
  ingredient: Ingredient; stock: number;
  /** ce qu'il reste, livraison par livraison ; daysLeft = 1 : à vendre aujourd'hui */
  lots: { quantity: number; daysLeft: number }[];
  /** en réserve et à jeter ce soir si ce n'est pas vendu */
  lastChance: number;
  packs: number; maxPacks: number; delivers: boolean; packCost: number;
  /** écart, en %, entre le prix du jour et le prix habituel (0 si rien n'a changé) */
  change: number;
  /** durée de conservation d'une livraison d'aujourd'hui, améliorations comprises */
  keeps: number;
  usedYesterday: number | null;
  uses: { recipe: Recipe; quantity: number }[];
};
export function pantry(e: Engine, s: RunState, d: Decisions): PantryRow[] {
  const menu = e.menuOf(s), last = s.history.at(-1), owned = [...s.upgrades, ...d.buy_upgrades];
  return e.usedIngredients(s).map((id) => {
    const ingredient = e.shelf.ingredients.get(id)!, uses = menu.flatMap((recipe) => recipe.stock_ingredients.filter((q) => q.ingredient_id === id).map((q) => ({ recipe, quantity: q.quantity })));
    const daysLeft = (delivered_on: number) => e.lastDay({ ingredient_id: id, quantity: 1, unit_cost: 0, delivered_on }, owned) - s.day + 1, packCost = e.packCost(s, id);
    const lots = s.stock.filter((b) => b.ingredient_id === id).map((b) => ({ quantity: b.quantity, daysLeft: daysLeft(b.delivered_on) })).sort((a, b) => a.daysLeft - b.daysLeft);
    return {
      ingredient, lots, uses, packCost, stock: e.stockOf(s, id), lastChance: lots.filter((l) => l.daysLeft <= 1).reduce((t, l) => t + l.quantity, 0),
      packs: d.orders[id] ?? 0, maxPacks: e.maxPacks(s, id), delivers: e.delivers(s, id), change: Math.round((packCost / ingredient.pack_cost - 1) * 100), keeps: daysLeft(s.day),
      usedYesterday: last ? uses.reduce((t, u) => t + (last.items[u.recipe.id]?.sold ?? 0) * u.quantity, 0) : null,
    };
  });
}
/** Nombre de clients attendus aujourd'hui avec ces prix, arrondi : la vraie journée réserve toujours une petite surprise. */
export const forecast = (e: Engine, s: RunState, d: Decisions) => Math.round(e.demand(s, d).customers);
/** Jours avant la prochaine livraison générale (0 : aujourd'hui) */
export function nextDelivery(e: Engine, s: RunState): number { const { every_days } = e.scenarioOf(s).delivery; return (every_days - ((s.day - 1) % every_days)) % every_days; }
/** Les hausses de prix prévues par le scénario qui commencent aujourd'hui */
export const priceNews = (e: Engine, s: RunState) => e.scenarioOf(s).cost_changes.filter((c) => c.day === s.day);

export type LedgerDay = { day: number; name: string; revenue: number; costs: number; profit: number; cash: number };
/** Les comptes jour par jour, pour les courbes. Coûts : ingrédients utilisés ou jetés, coûts fixes et amende. */
export const ledger = (e: Engine, s: RunState): LedgerDay[] =>
  s.history.map((d) => ({ day: d.day, name: e.openingDay(s, d.day).name, revenue: d.revenue, costs: cents(d.used_cost + d.wasted_cost + d.fixed_costs + d.fine), profit: d.profit, cash: d.cash }));
/** Les ventes par article, de la plus grande à la plus petite */
export function salesByItem(e: Engine, s: RunState): { recipe: Recipe; sold: number; share: number }[] {
  const { sales, sold } = e.summarize(s);
  return e.menuOf(s).map((recipe) => ({ recipe, sold: sales[recipe.id] ?? 0, share: percentOf(sales[recipe.id] ?? 0, sold) })).sort((a, b) => b.sold - a.sold);
}
/** Ce qui sépare la partie de chaque rang : une ligne par exigence */
export function rankGoals(e: Engine, s: RunState) {
  const { ranks } = e.scenarioOf(s), m = e.summarize(s);
  return (["S", "A", "B"] as const).map((rank) => {
    const r = ranks[rank];
    return { rank, profit: r.min_net_profit, satisfaction: r.min_satisfaction_percent, waste: r.max_waste_percent,
      profitOk: m.netProfit >= r.min_net_profit, satisfactionOk: m.satisfactionPercent >= r.min_satisfaction_percent, wasteOk: m.wastePercent <= r.max_waste_percent };
  });
}

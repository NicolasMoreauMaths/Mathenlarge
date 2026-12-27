// Ce que l'interface affiche : tout est calculé ici, elle n'a plus qu'à écrire les nombres.
import type { Decisions, Effect, Ingredient, Recipe, RunState, StaffMember } from "../schemas/index.ts";
import type { Engine } from "./engine.ts";
import { expect } from "./automation.ts";
import { breakEven, cents, percentOf } from "./economics.ts";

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
  /** réserve et commande suffisent pour les clients attendus */
  enough: boolean;
};
export function pantry(e: Engine, s: RunState, d: Decisions): PantryRow[] {
  const menu = e.menuOf(s), last = s.history.at(-1), setup = e.setupAfter(s, d), { items } = expect(e, s, d);
  return e.usedIngredients(s).map((id) => {
    const ingredient = e.shelfOf(s).ingredients.get(id)!, uses = menu.flatMap((recipe) => recipe.stock_ingredients.filter((q) => q.ingredient_id === id).map((q) => ({ recipe, quantity: q.quantity })));
    const daysLeft = (delivered_on: number) => e.lastDay({ ingredient_id: id, quantity: 1, unit_cost: 0, delivered_on }, setup) - s.day + 1, packCost = e.packCost(s, id, s.day, setup);
    const lots = s.stock.filter((b) => b.ingredient_id === id).map((b) => ({ quantity: b.quantity, daysLeft: daysLeft(b.delivered_on) })).sort((a, b) => a.daysLeft - b.daysLeft);
    return {
      ingredient, lots, uses, packCost, enough: e.stockOf(s, id) + (d.orders[id] ?? 0) * ingredient.pack_size >= uses.reduce((t, u) => t + (items[u.recipe.id] ?? 0) * u.quantity, 0) - 1e-6, stock: e.stockOf(s, id), lastChance: lots.filter((l) => l.daysLeft <= 1).reduce((t, l) => t + l.quantity, 0),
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

export type LedgerDay = { day: number; name: string; /** ventes, pourboires compris */ revenue: number; tips: number; costs: number; profit: number; cash: number };
/** Les comptes jour par jour, pour les courbes. Coûts : ingrédients utilisés ou jetés, coûts fixes et amende. */
export const ledger = (e: Engine, s: RunState): LedgerDay[] =>
  s.history.map((d) => ({ day: d.day, name: e.openingDay(s, d.day).name, revenue: cents(d.revenue + d.tips), tips: d.tips, costs: cents(d.used_cost + d.wasted_cost + d.fixed_costs + d.fine), profit: d.profit, cash: d.cash }));
/** Les ventes par article, de la plus grande à la plus petite */
export function salesByItem(e: Engine, s: RunState): { recipe: Recipe; sold: number; share: number }[] {
  const { sales, sold } = e.summarize(s);
  return e.menuOf(s).map((recipe) => ({ recipe, sold: sales[recipe.id] ?? 0, share: percentOf(sales[recipe.id] ?? 0, sold) })).sort((a, b) => b.sold - a.sold);
}
/** Mode libre : la semaine en cours le matin, ou celle qui vient de compter ce jour le soir. Une semaine : les jours d'ouverture, du premier au dernier. */
export function weekOf(e: Engine, s: RunState, day = s.day) {
  if (!s.free) return null;
  const length = e.scenarioOf(s).opening_days.length, index = Math.floor((day - s.free.since) / length), first = s.free.since + index * length, days = s.history.filter((d) => d.day >= first && d.day <= day), past = s.free.weeks.slice(0, index);
  return { number: index + 1, length, played: days.length, profit: cents(days.reduce((t, d) => t + d.profit, 0)), done: days.length === length, best: past.length ? Math.max(...past) : null, previous: past.at(-1) ?? null };
}
/** Ce qui sépare la partie de chaque rang : une ligne par exigence */
export function rankGoals(e: Engine, s: RunState) {
  const { ranks } = e.scenarioOf(s), m = e.summarize(s);
  return (["S", "A", "B"] as const).map((rank) => {
    const r = ranks[rank];
    return { rank, profit: r.min_net_profit, satisfaction: r.min_satisfaction_percent, waste: r.max_waste_percent,
      profitOk: m.rankProfit >= r.min_net_profit, satisfactionOk: m.satisfactionPercent >= r.min_satisfaction_percent, wasteOk: m.wastePercent <= r.max_waste_percent };
  });
}

export type TeamRow = {
  member: StaffMember; status: "candidate" | "hiring" | "hired" | "leaving"; training: boolean;
  /** niveau ce soir, formation du matin comprise (1 : le premier) */
  level: number; title: string; effects: readonly Effect[]; wage: number;
  /** ventes de plus à faire chaque jour pour payer son salaire ; null : la carte ne rapporte rien */
  salesToPay: number | null;
  next: { title: string; cost: number; wage: number; effects: readonly Effect[] } | null;
};
export function team(e: Engine, s: RunState, d: Decisions): TeamRow[] {
  const { avgMargin } = e.quote(s, d);
  return e.scenarioOf(s).staff.map(({ id }) => {
    const member = e.content.staff.find((x) => x.id === id)!, here = s.staff.find((x) => x.id === id), training = d.train.includes(id), level = (here?.level ?? 1) + (training ? 1 : 0), now = member.levels[level - 1]!, after = member.levels[level], wage = e.wageOf(s, { id, level });
    return {
      member, training, level, wage, title: now.title, effects: now.effects, status: here ? (d.leave.includes(id) ? "leaving" : "hired") : d.hire.includes(id) ? "hiring" : "candidate",
      salesToPay: breakEven(wage, avgMargin), next: after ? { title: after.title, cost: e.trainingCost(s, { id, level })!, wage: e.wageOf(s, { id, level: level + 1 }), effects: after.effects } : null,
    };
  });
}

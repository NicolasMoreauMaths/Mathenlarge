// Choisit l'audit du soir à partir des vrais chiffres de la partie, puis corrige la réponse.
import { fillAudit, looksLike } from "../content/audit-text.ts";
import type { Names } from "../content/audit-text.ts";
import { round } from "../content/calc.ts";
import type { Content } from "../content/validate.ts";
import type { Audit, Facts, FilledAudit, INDICATORS, RunState, Scenario, Upgrade } from "../schemas/index.ts";
import { minutes } from "../schemas/index.ts";
import { percentOf, unitMargin } from "./economics.ts";
import type { Shelf } from "./economics.ts";

/** state : l'état du soir, avec le bilan du jour déjà rangé dans l'historique ; packCost : prix d'un lot aujourd'hui */
export type AuditContext = { content: Content; scenario: Scenario; /** les articles déjà ouverts */ menu: readonly string[]; shelf: Shelf; packCost: (ingredientId: string) => number };
export type AuditResult = { right: boolean; expected: number; feedback: string | null; explanation: string[]; reward: { cash: number; reputation: number } };

const REORDER_DAYS = 3; // jours pris en compte pour la consommation moyenne, et conservation minimale pour une commande groupée
const best = <T>(items: readonly T[], score: (x: T) => number): T | undefined => items.reduce<T | undefined>((a, x) => (a === undefined || score(x) > score(a) ? x : a), undefined);

function ingredientsOf({ menu, shelf }: AuditContext) {
  return [...new Set(menu.flatMap((r) => shelf.recipes.get(r)!.stock_ingredients.map((q) => q.ingredient_id)))].map((id) => shelf.ingredients.get(id)!);
}
const rise = (c: AuditContext, id: string) => ((c.packCost(id) / c.shelf.ingredients.get(id)!.pack_cost) - 1) * 100;

/** Quantité nécessaire par jour pour servir tous ceux qui en voulaient, en moyenne sur les derniers jours */
export function dailyNeed(state: RunState, shelf: Shelf, ingredientId: string): number {
  const days = state.history.slice(-REORDER_DAYS);
  return days.reduce((t, d) => t + Object.entries(d.items).reduce((q, [id, i]) => q + (i.on_menu ? i.wanted : 0) * (shelf.recipes.get(id)!.stock_ingredients.find((x) => x.ingredient_id === ingredientId)?.quantity ?? 0), 0), 0) / days.length;
}

export function indicators(state: RunState, c: AuditContext): Record<(typeof INDICATORS)[number], number> {
  const d = state.history.at(-1)!;
  return {
    margin_rate_percent: d.sold ? d.margin_rate_percent : 100, cash_days: state.cash / d.fixed_costs, waste_percent: d.waste_percent,
    stockout_lost_percent: percentOf(d.lost_stock, d.customers), queue_lost_percent: percentOf(d.lost_queue, d.customers),
    ingredient_rise_percent: Math.max(...ingredientsOf(c).map((i) => rise(c, i.id))), profit: d.profit,
  };
}

/** Le moins cher des achats qui attirent des clients */
export const nextDraw = (list: readonly Upgrade[]) => best(list.filter((u) => u.effect_type === "customers_percent"), (u) => -u.cost);

/** Les données de la question. null : la partie n'a pas de quoi poser cette question aujourd'hui. */
function facts(state: RunState, c: AuditContext, focus: Audit["focus"]): { facts: Facts; names: Names } | null {
  const d = state.history.at(-1)!, sold = Object.entries(d.items).filter(([, i]) => i.sold > 0), list = ingredientsOf(c);
  const item = best(sold, ([, i]) => (focus === "lowest_margin" ? -unitMargin(i.price, i.cost) : i.sold)), keeps = list.filter((i) => i.shelf_life_days >= REORDER_DAYS);
  const packsPerDay = (id: string) => dailyNeed(state, c.shelf, id) / c.shelf.ingredients.get(id)!.pack_size;
  const ingredient = focus === "most_wasted" ? best(list.filter((i) => d.wasted[i.id]), (i) => d.wasted[i.id]!.cost)
    : focus === "biggest_rise" ? best(list, (i) => rise(c, i.id))
    : best(keeps.filter((i) => d.missing[i.id]), (i) => d.missing[i.id]!) ?? best(keeps, (i) => packsPerDay(i.id));
  const rush = best(d.slots, (s) => s.lost_queue * 1000 + s.arrivals), hours = c.scenario.service.slots.find((s) => s.id === rush?.id);
  const wish = nextDraw(c.content.upgrades.filter((u) => c.scenario.upgrades.includes(u.id) && !state.upgrades.includes(u.id)));
  if (!item || !ingredient || !rush || !hours) return null;
  const [recipeId, i] = item;
  return {
    facts: {
      sold: d.sold, revenue: d.revenue, avg_margin: (d.revenue - d.used_cost) / d.sold, fixed_costs: d.fixed_costs, cash: state.cash, used_cost: d.used_cost, wasted_cost: d.wasted_cost,
      customers: d.customers, elasticity: c.scenario.price_elasticity.default, avg_prep_sec: rush.sec_per_customer, rush_minutes: minutes(hours.to) - minutes(hours.from),
      item_price: i.price, item_cost: i.cost, item_sold: i.sold,
      ingredient_daily: dailyNeed(state, c.shelf, ingredient.id), ingredient_stock: state.stock.reduce((t, b) => t + (b.ingredient_id === ingredient.id ? b.quantity : 0), 0),
      ingredient_pack: ingredient.pack_size, pack_cost_before: ingredient.pack_cost, pack_cost_now: c.packCost(ingredient.id),
      wages: d.wages, upgrade_cost: wish?.cost ?? 0, upgrade_daily: wish?.daily_fixed_cost_delta ?? 0, upgrade_customers_percent: wish?.effect_value ?? 0,
    },
    names: { item_name: c.shelf.recipes.get(recipeId)!.name, ingredient_name: ingredient.name, pack_name: ingredient.pack_name, ingredient_unit: ingredient.unit === "pièce" ? "pièces" : ingredient.unit, upgrade_name: wish?.name ?? "" },
  };
}

export function chooseAudit(state: RunState, c: AuditContext): { filled: FilledAudit; alert: boolean } | null {
  const { day } = state.history.at(-1)!, { min_days_between_alerts, min_days_between_same } = c.content.rules.audits, now = indicators(state, c);
  const asked = (id: string) => state.audits.filter((a) => a.audit_id === id), pool = c.scenario.audits.map((id) => c.content.audits.find((a) => a.id === id)!);
  const milestone = (state.free ? (day - state.free.since + 1) % c.content.rules.free_mode.audit_every_days === 0 : c.scenario.audit_days.includes(day)), lastAlert = state.audits.filter((a) => a.alert).at(-1)?.day ?? -Infinity;
  const candidates = pool.filter(({ id, trigger: t }) => milestone ? t.type === "milestone"
    : t.type === "indicator" && day - lastAlert >= min_days_between_alerts && day - (asked(id).at(-1)?.day ?? -Infinity) >= min_days_between_same
      && (t.op === "above" ? now[t.indicator] > t.value : now[t.indicator] < t.value));
  // D'abord les questions que l'élève a le moins vues ; à égalité, l'ordre du scénario.
  for (const audit of [...candidates].sort((a, b) => asked(a.id).length - asked(b.id).length)) {
    const data = facts(state, c, audit.focus);
    // Une donnée nulle ou négative (stock vide, vente à perte, caisse à découvert) rendrait la question absurde : on passe à la suivante.
    if (!data || audit.givens.some((g) => !(round(data.facts[g.fact], g.decimals) > 0))) continue;
    if (Object.entries(audit.only ?? {}).some(([fact, values]) => !values!.includes(data.facts[fact as keyof Facts]))) continue;
    try {
      const filled = fillAudit(audit, data.facts, data.names);
      if (filled.answer.value > 0) return { filled, alert: !milestone };
    } catch { /* division par zéro avec ces données : question suivante */ }
  }
  return null;
}

export function correctAudit(q: FilledAudit, typed: number, roundingFeedback: string): Omit<AuditResult, "reward"> {
  const right = Math.abs(typed - q.answer.value) <= q.answer.tolerance + 1e-9;
  const nearly = [0, 1, 2, 3].some((d) => (["nearest", "up", "down"] as const).some((how) => round(q.answer.exact, d, how) === typed));
  const feedback = right ? null : nearly ? roundingFeedback : (q.mistakes.find((m) => looksLike(typed, m.value))?.feedback ?? null);
  return { right, expected: q.answer.value, feedback, explanation: q.explanation };
}

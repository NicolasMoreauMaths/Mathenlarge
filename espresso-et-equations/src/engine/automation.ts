// Ce que l'équipe fait toute seule : la responsable des achats remplit le bon de commande, la gérante ouvre le café.
import type { Decisions, RunState } from "../schemas/index.ts";
import type { Engine } from "./engine.ts";
import { minutes } from "../schemas/index.ts";
import { round } from "../content/calc.ts";
import { cents, evolve } from "./economics.ts";

const sum = <T>(list: readonly T[], f: (x: T) => number) => list.reduce((t, x) => t + f(x), 0);
export type Expected = { customers: number; /** clients qu'on a le temps de servir */ served: number; /** ventes prévues par article */ items: Record<string, number>; slots: { id: string; arrivals: number; capacity: number }[] };
/** La journée prévue, sans la part de hasard : combien de clients, combien de ventes, et la file */
export function expect(e: Engine, s: RunState, d: Decisions, day = s.day): Expected {
  const sc = e.scenarioOf(s), menu = e.menuOf(s), { customers, weights } = e.demand(s, d, day), on = menu.filter((r) => !d.off_menu.includes(r.id)), all = menu.reduce((t, r) => t + weights[r.id]!, 0), wish = on.reduce((t, r) => t + weights[r.id]!, 0);
  if (!wish || !all) return { customers: Math.round(customers), served: 0, items: {}, slots: [] };
  const { hands, prep } = e.service(s, d), pace = on.reduce((t, r) => t + prep(r) * weights[r.id]!, 0) / wish, here = customers * (wish / all);
  const slots = sc.service.slots.map((x) => ({ id: x.id, arrivals: (here * x.customers_percent) / 100, capacity: ((minutes(x.to) - minutes(x.from) + e.patienceOf(s, e.setupAfter(s, d))) * 60 * hands) / pace }));
  const served = slots.reduce((t, x) => t + Math.min(x.arrivals, x.capacity), 0);
  return { customers: Math.round(customers), served: Math.round(served), items: Object.fromEntries(on.map((r) => [r.id, (served * weights[r.id]!) / wish])), slots };
}

/** Le bon de commande : de quoi tenir jusqu'à la prochaine livraison, × la marge de sécurité, moins la réserve. Jamais plus que l'argent en caisse. */
export function autoOrders(e: Engine, s: RunState, d: Decisions, safety = s.automation.safety_percent): Decisions["orders"] {
  const sc = e.scenarioOf(s), left = e.daysLeft(s), wanted: { id: string; packs: number; cost: number }[] = [];
  for (const id of e.usedIngredients(s)) if (e.delivers(s, id)) {
    const i = e.shelfOf(s).ingredients.get(id)!, days = Math.min(left, e.delivers(s, id, s.day + 1) ? 1 : sc.delivery.every_days);
    let need = 0;
    for (let day = s.day; day < s.day + days; day++) { const { items } = expect(e, s, d, day); for (const r of e.menuOf(s)) need += (items[r.id] ?? 0) * (r.stock_ingredients.find((q) => q.ingredient_id === id)?.quantity ?? 0); }
    // Ce qui se périme ce soir se compte au plus juste ; le reste s'arrondit au lot du dessus.
    const missing = (evolve(need, safety - 100) - e.stockOf(s, id)) / i.pack_size, packs = Math.min(e.maxPacks(s, id), Math.max(0, i.shelf_life_days === 1 ? Math.round(missing) : Math.ceil(missing - 0.08)));
    if (packs) wanted.push({ id, packs, cost: e.packCost(s, id, s.day, e.setupAfter(s, d)) });
  }
  let budget = s.zen ? Infinity : s.cash - e.quote(s, { ...d, orders: {} }).upgradesCost;
  while (wanted.length && wanted.reduce((t, w) => t + w.packs * w.cost, 0) > budget) { const big = wanted.reduce((a, b) => (b.packs * b.cost > a.packs * a.cost ? b : a)); if (--big.packs <= 0) wanted.splice(wanted.indexOf(big), 1); }
  return Object.fromEntries(wanted.map((w) => [w.id, w.packs]));
}
/** Les décisions proposées le matin : les prix d'hier, et la commande si quelqu'un s'en occupe */
export function morningDraft(e: Engine, s: RunState): Decisions {
  const d = e.defaultDecisions(s);
  return s.automation.orders && e.can(s, "orders") ? { ...d, orders: autoOrders(e, s, d) } : d;
}
/** La journée de la gérante : prix d'hier et commande prudente, même sans responsable des achats */
export const managerDraft = (e: Engine, s: RunState): Decisions => { const d = { ...e.defaultDecisions(s), away: true }; return { ...d, orders: autoOrders(e, s, d) }; };

/** Les comptes que la gérante rend : le joueur doit retrouver ce que le café a gagné en moyenne par jour, à l'euro près */
export function accountsOf(s: RunState) {
  if (!s.accounts) return null;
  const { from, to } = s.accounts, days = s.history.filter((d) => d.day >= from && d.day <= to), before = s.history.filter((d) => d.day < from).slice(-days.length), mean = (l: typeof days) => sum(l, (d) => d.profit) / l.length;
  const tips = cents(sum(days, (d) => d.tips)), revenue = cents(sum(days, (d) => d.revenue) + tips), profit = cents(sum(days, (d) => d.profit)), costs = cents(revenue - profit), exact = profit / days.length;
  return { from, to, days, /** ventes, pourboires compris */ revenue, tips, costs, profit, exact, average: round(exact, 0), before: before.length ? { days: before.length, average: round(mean(before), 0) } : null };
}
export type AccountsSlip = "total" | "costs" | "rounding" | "sign";
export function checkAccounts(a: NonNullable<ReturnType<typeof accountsOf>>, typed: number): { right: boolean; slip: AccountsSlip | null } {
  const near = (n: number) => Math.abs(typed - n) < 0.51, right = Math.abs(typed - a.average) < 1e-9;
  const slip = near(a.exact) ? "rounding" : near(-a.exact) ? "sign" : near(a.profit) ? "total" : near(a.revenue / a.days.length) ? "costs" : null;
  return { right, slip: right ? null : slip };
}

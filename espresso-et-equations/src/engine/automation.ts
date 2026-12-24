// Ce que l'équipe fait toute seule : la responsable des achats remplit le bon de commande, la gérante ouvre le café.
import type { Decisions, RunState } from "../schemas/index.ts";
import type { Engine } from "./engine.ts";
import { minutes } from "../schemas/index.ts";
import { evolve } from "./economics.ts";

export type Expected = { customers: number; /** clients qu'on a le temps de servir */ served: number; /** ventes prévues par article */ items: Record<string, number>; slots: { id: string; arrivals: number; capacity: number }[] };
/** La journée prévue, sans la part de hasard : combien de clients, combien de ventes, et la file */
export function expect(e: Engine, s: RunState, d: Decisions, day = s.day): Expected {
  const sc = e.scenarioOf(s), menu = e.menuOf(s), { customers, weights } = e.demand(s, d, day), on = menu.filter((r) => !d.off_menu.includes(r.id)), all = menu.reduce((t, r) => t + weights[r.id]!, 0), wish = on.reduce((t, r) => t + weights[r.id]!, 0);
  if (!wish || !all) return { customers: Math.round(customers), served: 0, items: {}, slots: [] };
  const { hands, prep } = e.service(s, d), pace = on.reduce((t, r) => t + prep(r) * weights[r.id]!, 0) / wish, here = customers * (wish / all);
  const slots = sc.service.slots.map((x) => ({ id: x.id, arrivals: (here * x.customers_percent) / 100, capacity: ((minutes(x.to) - minutes(x.from) + sc.service.patience_minutes) * 60 * hands) / pace }));
  const served = slots.reduce((t, x) => t + Math.min(x.arrivals, x.capacity), 0);
  return { customers: Math.round(customers), served: Math.round(served), items: Object.fromEntries(on.map((r) => [r.id, (served * weights[r.id]!) / wish])), slots };
}

/** Le bon de commande : de quoi tenir jusqu'à la prochaine livraison, × la marge de sécurité, moins la réserve. Jamais plus que l'argent en caisse. */
export function autoOrders(e: Engine, s: RunState, d: Decisions, safety = s.automation.safety_percent): Decisions["orders"] {
  const sc = e.scenarioOf(s), left = sc.duration_days - s.day + 1, wanted: { id: string; packs: number; cost: number }[] = [];
  for (const id of e.usedIngredients(s)) if (e.delivers(s, id)) {
    const i = e.shelf.ingredients.get(id)!, days = Math.min(left, e.delivers(s, id, s.day + 1) ? 1 : sc.delivery.every_days);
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
export const managerDraft = (e: Engine, s: RunState): Decisions => { const d = e.defaultDecisions(s); return { ...d, orders: autoOrders(e, s, d) }; };

// Des joueurs automatiques, pour régler la difficulté et éprouver le moteur. Ils ne voient que ce que voit un élève.
import { expect } from "../engine/automation.ts";
import { cents } from "../engine/economics.ts";
import type { Engine, Summary } from "../engine/engine.ts";
import type { Decisions, RunState } from "../schemas/index.ts";

export type Bot = {
  name: string;
  /** niveau de prix, en pour cent des prix habituels ; "best" : cherche chaque matin le plus rentable */
  price: number | "best";
  /** commande par rapport au besoin prévu (1 = juste ce qu'il faut) */
  safety: number;
  /** ordre d'achat des améliorations, dès que la caisse le permet */
  upgrades: readonly string[];
  /** qui engager, dès que la caisse le permet */
  staff?: readonly string[];
  /** part d'audits réussis : 1 sur `auditEvery` (0 = jamais) */
  auditEvery: number;
};
export const BOTS: Bot[] = [
  { name: "absent (ne commande rien)", price: 100, safety: 0, upgrades: [], auditEvery: 0 },
  { name: "dépensier (stock × 2)", price: 100, safety: 2, upgrades: [], auditEvery: 0 },
  { name: "gourmand (prix × 1,5)", price: 150, safety: 1.1, upgrades: [], auditEvery: 2 },
  { name: "sage (prix habituels)", price: 100, safety: 1.15, upgrades: [], auditEvery: 2 },
  { name: "appliqué", price: "best", safety: 1.15, upgrades: ["isolation", "enseigne", "terrasse"], staff: ["bruno"], auditEvery: 2 },
  { name: "expert", price: "best", safety: 1.05, upgrades: ["isolation", "terrasse", "enseigne", "carte_fidelite", "grande_salle", "machine_rapide"], staff: ["bruno", "jules", "yasmine"], auditEvery: 1 },
];

function plan(engine: Engine, s: RunState, bot: Bot): Decisions {
  const sc = engine.scenarioOf(s), menu = engine.menuOf(s), d = engine.defaultDecisions(s);
  const priced = (percent: number): Decisions["prices"] => Object.fromEntries(menu.map((r) => { const { min, max, step } = engine.priceBounds(r); return [r.id, Math.min(max, Math.max(min, cents(Math.round((r.suggested_price * percent) / 100 / step) * step)))]; }));
  const daysLeft = sc.duration_days - s.day + 1, { features } = engine.opened(s);
  if (daysLeft > 5 && features.includes("shop")) for (const id of bot.upgrades) if (sc.upgrades.includes(id) && !s.upgrades.includes(id)) {
    const cost = engine.content.upgrades.find((u) => u.id === id)!.cost;
    if (s.cash - cost > engine.fixedCostsOf(s) * 2.5) { d.buy_upgrades.push(id); break; }
  }
  if (daysLeft > 3 && features.includes("team")) { const p = (bot.staff ?? []).find((id) => sc.staff.some((x) => x.id === id) && !s.staff.some((x) => x.id === id) && s.day > 1); if (p && s.cash > engine.fixedCostsOf(s) * 2) d.hire.push(p); }
  if (bot.price === "best") {
    const profit = (percent: number) => { // bénéfice attendu, file comprise
      const tryout = { ...d, prices: priced(percent) }, { items: sales } = expect(engine, s, tryout);
      return engine.quote(s, tryout).items.reduce((t, i) => t + i.margin * (sales[i.recipe.id] ?? 0), 0);
    };
    const levels = Array.from({ length: 21 }, (_, i) => 80 + i * 4);
    d.prices = priced(levels.reduce((a, b) => (profit(b) > profit(a) ? b : a)));
  } else d.prices = priced(bot.price);

  let budget = s.cash - d.buy_upgrades.reduce((t, id) => t + engine.content.upgrades.find((u) => u.id === id)!.cost, 0);
  for (const id of engine.usedIngredients(s)) if (engine.delivers(s, id)) {
    const i = engine.shelfOf(s).ingredients.get(id)!, days = Math.min(daysLeft, engine.delivers(s, id, s.day + 1) ? 1 : sc.delivery.every_days);
    let need = 0;
    for (let day = s.day; day < s.day + days; day++) {
      const { customers, weights } = engine.demand(s, d, day), all = Object.values(weights).reduce((a, b) => a + b, 0);
      if (all) for (const r of menu) need += (customers * weights[r.id]! / all) * (r.stock_ingredients.find((q) => q.ingredient_id === id)?.quantity ?? 0);
    }
    const missing = (need * bot.safety - engine.stockOf(s, id)) / i.pack_size, cost = engine.packCost(s, id);
    const packs = Math.max(0, Math.min(engine.maxPacks(s, id), i.shelf_life_days === 1 ? Math.round(missing) : Math.ceil(missing - 0.05), Math.floor(budget / cost)));
    if (packs) { d.orders[id] = packs; budget -= packs * cost; }
  }
  return d;
}

export function playRun(engine: Engine, scenarioId: string, seed: string, bot: Bot, watch?: (before: RunState, after: RunState, d: Decisions) => void): { state: RunState; summary: Summary } {
  let s = engine.startRun(scenarioId, seed);
  while (s.status === "running" || s.pending_audit) {
    if (s.pending_audit) { s = engine.answerAudit(s, bot.auditEvery && s.audits.length % bot.auditEvery === 0 ? s.pending_audit.answer.value : -1).state; continue; }
    const d = plan(engine, s, bot), next = engine.stepDay(s, d, engine.dayRng(s));
    watch?.(s, next, d);
    s = next;
  }
  return { state: s, summary: engine.summarize(s) };
}

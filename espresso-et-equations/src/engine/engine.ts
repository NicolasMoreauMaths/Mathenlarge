// Le moteur : aucune lecture d'écran, d'horloge ni de hasard caché. Tout le hasard passe par `rng`.
import { minutes } from "../schemas/index.ts";
import type { Batch, DayReport, Decisions, FilledAudit, GameEvent, Modifier, Rank, Recipe, RunState, Scenario, Upgrade } from "../schemas/index.ts";
import type { Content } from "../content/validate.ts";
import { breakEven, cents, demandAt, evolve, marginRate, packCostOn, percentOf, portionCost, unitMargin } from "./economics.ts";
import type { Shelf } from "./economics.ts";
import { chooseAudit, correctAudit } from "./audits.ts";
import type { AuditResult } from "./audits.ts";
import { createRng, pick } from "./rng.ts";
import type { Rng } from "./rng.ts";

const sum = <T>(list: readonly T[], f: (x: T) => number) => list.reduce((t, x) => t + f(x), 0);
const add = (counts: Record<string, number>, key: string, n = 1) => { counts[key] = (counts[key] ?? 0) + n; };
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export type Demand = { customers: number; weights: Record<string, number> };
export type Quote = {
  items: { recipe: Recipe; onMenu: boolean; price: number; cost: number; margin: number; marginRate: number; servings: number }[];
  ordersCost: number; upgradesCost: number; cashAfter: number; fixedCosts: number;
  /** ventes nécessaires pour couvrir les coûts fixes, avec la marge moyenne attendue ; null si la marge est négative */
  breakEven: number | null;
};
export type Summary = {
  revenue: number; netProfit: number; daysProfit: number; upgradesCost: number; auditCash: number;
  wastePercent: number; satisfactionPercent: number; reputation: number; rank: Rank; rankPoints: number;
  customers: number; sold: number; sales: Record<string, number>; bestStreak: number; auditsRight: number; auditsWrong: number;
};

export function createEngine(content: Content) {
  const shelf: Shelf = { ingredients: new Map(content.ingredients.map((x) => [x.id, x])), recipes: new Map(content.recipes.map((x) => [x.id, x])) };
  const scenarios = new Map(content.scenarios.map((x) => [x.id, x])), upgrades = new Map(content.upgrades.map((x) => [x.id, x])), events = new Map(content.events.map((x) => [x.id, x]));
  const { rules } = content;
  function need<T>(map: ReadonlyMap<string, T>, id: string): T { const x = map.get(id); if (!x) throw new Error(`« ${id} » : introuvable`); return x; }

  const scenarioOf = (s: RunState): Scenario => need(scenarios, s.scenario_id);
  const menuOf = (s: RunState): Recipe[] => scenarioOf(s).recipes.map((id) => need(shelf.recipes, id));
  const openingDay = (s: RunState, day = s.day) => { const d = scenarioOf(s).opening_days; return d[(day - 1) % d.length]!; };

  // ─── Évènements ───
  /** Les évènements d'un jour, parmi ceux que le joueur connaît : en cours, ou déjà annoncés */
  const eventsOn = (s: RunState, day = s.day) =>
    s.events.filter((e) => e.start <= day && day <= e.end && e.start - need(events, e.event_id).notice_days <= s.day).map((e) => need(events, e.event_id));
  /** Ce que le journal annonce ce matin : évènements à venir */
  const announced = (s: RunState) =>
    s.events.filter((e) => e.start > s.day && e.start - need(events, e.event_id).notice_days <= s.day).map((e) => ({ event: need(events, e.event_id), inDays: e.start - s.day }));
  type Of<K extends Modifier["type"]> = Extract<Modifier, { type: K }>;
  const modifiers = <K extends Modifier["type"]>(s: RunState, type: K, day = s.day) => eventsOn(s, day).flatMap((e) => e.modifiers).filter((m): m is Of<K> => m.type === type);

  /** Tire les évènements de toute la partie : ceux du scénario d'abord, puis le hasard, jamais deux à la fois. */
  function planEvents(sc: Scenario, rng: Rng): RunState["events"] {
    const span = (e: GameEvent, start: number) => ({ event_id: e.id, start, end: Math.min(sc.duration_days, start + e.duration_days - 1) });
    const plan = sc.events.scripted.map((x) => span(need(events, x.event_id), x.day)), pool = sc.events.pool.map((id) => need(events, id));
    for (let day = 2; day <= sc.duration_days; day++) {
      const lucky = rng() * 100 < sc.events.daily_chance_percent;
      const free = (e: GameEvent) => { const { start, end } = span(e, day); return !plan.some((p) => p.start <= end && start <= p.end) && plan.at(-1)?.event_id !== e.id; };
      const event = lucky ? pick(rng, pool, (e) => (free(e) ? e.probability_weight : 0)) : null;
      if (event) plan.push(span(event, day));
    }
    return plan.sort((a, b) => a.start - b.start);
  }

  // ─── Améliorations ───
  const effect = (owned: readonly string[], type: Upgrade["effect_type"]) => owned.map((id) => need(upgrades, id)).filter((u) => u.effect_type === type).map((u) => u.effect_value);
  const total = (values: readonly number[]) => sum(values, (v) => v);

  // ─── Coûts et stock ───
  const packCost = (s: RunState, ingredientId: string, day = s.day) =>
    packCostOn(need(shelf.ingredients, ingredientId), scenarioOf(s), day, modifiers(s, "ingredient_cost", day).filter((m) => m.ingredient_id === ingredientId).map((m) => m.percent));
  /** Coût des ingrédients d'un article aux prix du jour, au centime près */
  const itemCost = (s: RunState, r: Recipe) => cents(portionCost(r, (id) => packCost(s, id), shelf));
  function fixedCostsOf(s: RunState, owned: readonly string[] = s.upgrades): number {
    const { rent, energy, maintenance } = scenarioOf(s).fixed_costs;
    const power = [...effect(owned, "energy_cost_percent"), ...modifiers(s, "energy_cost").map((m) => m.percent)].reduce(evolve, energy);
    return cents(rent + power + maintenance + sum(owned, (id) => need(upgrades, id).daily_fixed_cost_delta));
  }
  /** Dernier jour où une livraison peut servir */
  const lastDay = (b: Batch, owned: readonly string[]) => b.delivered_on + need(shelf.ingredients, b.ingredient_id).shelf_life_days + total(effect(owned, "shelf_life_days")) - 1;
  const stockOf = (s: RunState, ingredientId: string) => sum(s.stock.filter((b) => b.ingredient_id === ingredientId), (b) => b.quantity);
  const usedIngredients = (s: RunState) => [...new Set(menuOf(s).flatMap((r) => r.stock_ingredients.map((q) => q.ingredient_id)))];
  const delivers = (s: RunState, ingredientId: string, day = s.day) => { const { every_days, daily_ingredients } = scenarioOf(s).delivery; return (day - 1) % every_days === 0 || daily_ingredients.includes(ingredientId); };
  const maxPacks = (s: RunState, ingredientId: string) => Math.min(Infinity, ...modifiers(s, "ingredient_max_packs").filter((m) => m.ingredient_id === ingredientId).map((m) => m.packs));

  // ─── Prix et affluence ───
  function priceBounds(r: Recipe) {
    const { step, min_percent, max_percent } = rules.prices, at = (p: number, f: (n: number) => number) => cents(f(Number(((r.suggested_price * p) / 100 / step).toFixed(6))) * step);
    return { min: at(min_percent, Math.ceil), max: at(max_percent, Math.floor), step };
  }
  const paidPrice = (d: Decisions, r: Recipe) => cents(evolve(d.prices[r.id] ?? r.suggested_price, -(d.discounts.find((x) => x.recipe_id === r.id)?.percent ?? 0)));

  /** L'affluence attendue (sans la part de hasard) et l'envie de chaque article. Une seule formule pour les prévisions et pour la vraie journée. */
  function demand(s: RunState, d: Decisions, day = s.day): Demand {
    const sc = scenarioOf(s), menu = menuOf(s), owned = [...s.upgrades, ...d.buy_upgrades], appeal = sum(menu, (r) => r.appeal_weight), { discounts_percent: _, attraction_percent } = sc.promotions;
    const priceLevel = sum(menu, (r) => (r.appeal_weight * paidPrice(d, r)) / r.suggested_price) / appeal;
    // Une remise affichée ou un prix en ,90 attire un peu plus, à hauteur de la popularité de l'article.
    const charm = (r: Recipe) => {
      const psy = sc.psychological_prices, onSale = d.discounts.some((x) => x.recipe_id === r.id) && !d.off_menu.includes(r.id);
      return evolve(onSale ? evolve(1, attraction_percent) : 1, psy && psy.endings_cents.includes(Math.round(paidPrice(d, r) * 100) % 100) ? psy.attraction_percent : 0);
    };
    const pull = (sum(menu, (r) => r.appeal_weight * charm(r)) / appeal) * demandAt(priceLevel, sc.price_elasticity.default);
    const people = [
      ...modifiers(s, "customers", day).map((m) => m.percent), ...effect(owned, "customers_percent"),
      (s.reputation - rules.reputation.neutral) * rules.reputation.customers_percent_per_point, openingDay(s, day).customers_percent - 100,
    ].reduce(evolve, sc.base_customers);
    const weights = Object.fromEntries(menu.map((r) => {
      const wish = demandAt(paidPrice(d, r) / r.suggested_price, sc.price_elasticity.by_category[r.category] ?? sc.price_elasticity.default);
      return [r.id, modifiers(s, "category_demand", day).filter((m) => m.category === r.category).reduce((w, m) => evolve(w, m.percent), r.appeal_weight * charm(r) * wish)];
    }));
    return { customers: total(Object.values(weights)) > 0 ? people * Math.min(pull, rules.demand.max_percent / 100) : 0, weights };
  }

  // ─── Décisions ───
  const defaultDecisions = (s: RunState): Decisions => ({ prices: { ...s.prices }, off_menu: [], discounts: [], orders: {}, buy_upgrades: [] });
  const spending = (s: RunState, d: Decisions) => ({
    ordersCost: cents(sum(Object.entries(d.orders), ([id, packs]) => packs * packCost(s, id))),
    upgradesCost: cents(sum(d.buy_upgrades, (id) => need(upgrades, id).cost)),
  });
  /** Tout ce qui empêche d'ouvrir ; vide si les décisions sont valables */
  function checkDecisions(s: RunState, d: Decisions): string[] {
    const sc = scenarioOf(s), out: string[] = [], used = usedIngredients(s);
    if (s.status !== "running") out.push("La partie est terminée.");
    if (s.pending_audit) out.push("Réponds d'abord à l'audit.");
    for (const r of menuOf(s)) {
      const p = d.prices[r.id], { min, max, step } = priceBounds(r);
      if (p == null || !(p >= min && p <= max) || Math.abs(p / step - Math.round(p / step)) > 1e-6) out.push(`${r.name} : prix à choisir entre ${min} € et ${max} €, de ${step} € en ${step} €.`);
    }
    for (const id of [...Object.keys(d.prices), ...d.off_menu, ...d.discounts.map((x) => x.recipe_id)]) if (!sc.recipes.includes(id)) out.push(`« ${id} » n'est pas à la carte.`);
    if (new Set(d.discounts.map((x) => x.recipe_id)).size < d.discounts.length) out.push("Une seule remise par article.");
    if (d.discounts.length > sc.promotions.max_products) out.push(`Au plus ${sc.promotions.max_products} article(s) en remise.`);
    for (const x of d.discounts) if (!sc.promotions.discounts_percent.includes(x.percent)) out.push(`Une remise de ${x.percent} % n'est pas proposée.`);
    for (const [id, packs] of Object.entries(d.orders)) {
      if (!used.includes(id)) { out.push(`« ${id} » ne sert à aucun article.`); continue; }
      const name = need(shelf.ingredients, id).name;
      if (!Number.isInteger(packs) || packs < 0) out.push(`${name} : nombre de lots non valable.`);
      else if (packs && !delivers(s, id)) out.push(`${name} : pas de livraison aujourd'hui.`);
      else if (packs > maxPacks(s, id)) out.push(`${name} : au plus ${maxPacks(s, id)} lot(s) aujourd'hui.`);
    }
    for (const id of d.buy_upgrades) if (!sc.upgrades.includes(id)) out.push(`« ${id} » n'est pas en vente.`); else if (s.upgrades.includes(id)) out.push(`${need(upgrades, id).name} : déjà acheté.`);
    if (new Set(d.buy_upgrades).size < d.buy_upgrades.length) out.push("La même amélioration est achetée deux fois.");
    if (!out.length) {
      const { ordersCost, upgradesCost } = spending(s, d);
      if (!s.zen && ordersCost + upgradesCost > 0 && cents(s.cash - ordersCost - upgradesCost) < -sc.overdraft_limit) out.push("Pas assez d'argent en caisse pour ces achats.");
    }
    return out;
  }

  const servings = (r: Recipe, quantity: (id: string) => number) => Math.floor(Math.min(...r.stock_ingredients.map((q) => quantity(q.ingredient_id) / q.quantity)) + 1e-9);
  /** Le tableau de préparation : marges, dépenses, seuil de rentabilité. L'interface n'a rien à calculer. */
  function quote(s: RunState, d: Decisions): Quote {
    const { ordersCost, upgradesCost } = spending(s, d), fixed = fixedCostsOf(s, [...s.upgrades, ...d.buy_upgrades]), { weights } = demand(s, d);
    const items = menuOf(s).map((recipe) => {
      const price = paidPrice(d, recipe), cost = itemCost(s, recipe);
      return { recipe, onMenu: !d.off_menu.includes(recipe.id), price, cost, margin: unitMargin(price, cost), marginRate: marginRate(price, cost),
        servings: servings(recipe, (id) => stockOf(s, id) + (d.orders[id] ?? 0) * need(shelf.ingredients, id).pack_size) };
    });
    const sold = items.filter((i) => i.onMenu), wish = sum(sold, (i) => weights[i.recipe.id]!);
    return { items, ordersCost, upgradesCost, cashAfter: cents(s.cash - ordersCost - upgradesCost), fixedCosts: fixed, breakEven: wish ? breakEven(fixed, sum(sold, (i) => i.margin * weights[i.recipe.id]!) / wish) : null };
  }

  // ─── Partie ───
  function startRun(scenarioId: string, seed: string, zen = false): RunState {
    const sc = need(scenarios, scenarioId);
    return {
      scenario_id: sc.id, seed, zen, status: "running", day: 1, cash: sc.starting_cash, reputation: sc.starting_reputation,
      stock: sc.starting_stock.map((x) => { const i = need(shelf.ingredients, x.ingredient_id); return { ingredient_id: i.id, quantity: x.packs * i.pack_size, delivered_on: 1, unit_cost: i.pack_cost / i.pack_size }; }),
      upgrades: [], events: planEvents(sc, createRng(seed, "events")), prices: Object.fromEntries(sc.recipes.map((id) => [id, need(shelf.recipes, id).suggested_price])),
      history: [], pending_audit: null, audits: [], closed: false,
    };
  }
  /** Le hasard de la journée à venir : dépend de la partie et du jour, jamais de l'horloge */
  const dayRng = (s: RunState) => createRng(s.seed, `day-${s.day}`);

  /** Joue une journée. Ne modifie jamais `state` : renvoie l'état du soir (ou du lendemain matin). */
  function stepDay(state: RunState, decisions: Decisions, rng: Rng): RunState {
    const refused = checkDecisions(state, decisions);
    if (refused.length) throw new Error(refused.join("\n"));
    const sc = scenarioOf(state), menu = menuOf(state), owned = [...state.upgrades, ...decisions.buy_upgrades], { ordersCost, upgradesCost } = spending(state, decisions);

    // Matin : livraisons
    const stock: Batch[] = state.stock.map((b) => ({ ...b }));
    for (const [id, packs] of Object.entries(decisions.orders)) if (packs) {
      const { pack_size } = need(shelf.ingredients, id);
      stock.push({ ingredient_id: id, quantity: packs * pack_size, delivered_on: state.day, unit_cost: packCost(state, id) / pack_size });
    }
    stock.sort((a, b) => a.delivered_on - b.delivered_on); // les plus anciens d'abord
    // Quantités restantes, tenues à jour au fil des ventes (recompter la réserve à chaque client serait très lent)
    const amounts: Record<string, number> = {}, left = (id: string) => amounts[id] ?? 0;
    for (const b of stock) add(amounts, b.ingredient_id, b.quantity);
    const inStock = (r: Recipe) => servings(r, left) >= 1;
    let usedCost = 0;
    const cook = (r: Recipe) => {
      for (const q of r.stock_ingredients) {
        let missing = q.quantity;
        amounts[q.ingredient_id]! -= q.quantity;
        for (const b of stock) if (b.ingredient_id === q.ingredient_id && missing > 0) { const take = Math.min(missing, b.quantity); b.quantity -= take; missing -= take; usedCost += take * b.unit_cost; }
      }
    };

    // Journée : les clients arrivent un par un, créneau par créneau
    const { customers: expected, weights } = demand(state, decisions), { noise_percent } = rules.demand;
    const customers = Math.round(evolve(expected, (rng() * 2 - 1) * noise_percent));
    const items: DayReport["items"] = Object.fromEntries(menu.map((r) => [r.id, { price: paidPrice(decisions, r), cost: itemCost(state, r), sold: 0, wanted: 0, on_menu: !decisions.off_menu.includes(r.id) }]));
    const slowness = modifiers(state, "prep_time").map((m) => m.percent), prep = (r: Recipe) => [...effect(owned, "prep_time_percent"), ...slowness].reduce(evolve, r.prep_time_sec);
    const hands = effect(owned, "capacity_percent").reduce(evolve, 1), missing: Record<string, number> = {};
    let shareBefore = 0;
    const slots = sc.service.slots.map((slot) => {
      const from = Math.round((customers * shareBefore) / 100), to = Math.round((customers * (shareBefore += slot.customers_percent)) / 100);
      const time = (minutes(slot.to) - minutes(slot.from) + sc.service.patience_minutes) * 60 * hands, sold: Record<string, number> = {};
      const out = { id: slot.id, arrivals: to - from, sold, lost_stock: 0, lost_menu: 0, lost_queue: 0, sec_per_customer: 0 };
      let busy = 0, served = 0;
      for (let i = from; i < to; i++) {
        const first = pick(rng, menu, (r) => weights[r.id]!)!;
        items[first.id]!.wanted++;
        let choice: Recipe | null = first;
        if (!items[first.id]!.on_menu || !inStock(first)) {
          const why = items[first.id]!.on_menu ? "lost_stock" : "lost_menu";
          if (why === "lost_stock") for (const q of first.stock_ingredients) if (left(q.ingredient_id) < q.quantity) add(missing, q.ingredient_id);
          choice = rng() * 100 < rules.service.switch_percent ? pick(rng, menu, (r) => (items[r.id]!.on_menu && inStock(r) ? weights[r.id]! : 0)) : null;
          if (!choice) { out[why]++; continue; }
        }
        if (busy + prep(choice) > time) { out.lost_queue++; continue; }
        busy += prep(choice); served++; cook(choice); add(sold, choice.id); items[choice.id]!.sold++;
      }
      out.sec_per_customer = served ? busy / served / hands : 0;
      return out;
    });

    // Soir : on jette ce qui ne sera plus bon demain, puis on fait les comptes
    const wasted: DayReport["wasted"] = {};
    for (const b of stock) if (b.quantity > 1e-9 && lastDay(b, owned) <= state.day) {
      const w = (wasted[b.ingredient_id] ??= { quantity: 0, cost: 0 });
      w.quantity += b.quantity; w.cost = cents(w.cost + b.quantity * b.unit_cost); b.quantity = 0;
    }
    const sold = sum(Object.values(items), (i) => i.sold), revenue = cents(sum(Object.values(items), (i) => i.sold * i.price));
    const used_cost = cents(usedCost), wasted_cost = cents(sum(Object.values(wasted), (w) => w.cost)), fixed_costs = fixedCostsOf(state, owned);
    const waste_percent = percentOf(wasted_cost, used_cost + wasted_cost), satisfaction_percent = customers ? percentOf(sold, customers) : 0;
    const inspections = modifiers(state, "inspection"), failed = inspections.filter((m) => waste_percent > m.max_waste_percent), fine = sum(failed, (m) => m.fine);
    const { neutral_satisfaction_percent, satisfaction_per_point, max_change_per_day, max } = rules.reputation;
    const today = state.events.filter((e) => e.start === state.day).flatMap((e) => need(events, e.event_id).modifiers);
    const reputation = clamp(Math.round((state.reputation
      + (customers ? clamp((satisfaction_percent - neutral_satisfaction_percent) / satisfaction_per_point, -max_change_per_day, max_change_per_day) : -max_change_per_day)
      + total(effect(owned, "reputation_per_day")) + sum(today, (m) => (m.type === "reputation" ? m.points : 0))
      + sum(inspections, (m) => (failed.includes(m) ? m.fail_reputation : m.pass_reputation))) * 10) / 10, 0, max);
    const profit = cents(revenue - used_cost - wasted_cost - fixed_costs - fine), cash = cents(state.cash - ordersCost - upgradesCost + revenue - fixed_costs - fine);
    const lost = (key: "lost_stock" | "lost_menu" | "lost_queue") => sum(slots, (x) => x[key]);
    const report: DayReport = {
      day: state.day, events: eventsOn(state).map((e) => e.id), customers, sold, lost_stock: lost("lost_stock"), lost_menu: lost("lost_menu"), lost_queue: lost("lost_queue"),
      slots, items, missing, wasted, revenue, used_cost, wasted_cost, fixed_costs, fine, profit, orders_cost: ordersCost, upgrades_cost: upgradesCost,
      satisfaction_percent, waste_percent, margin_rate_percent: marginRate(revenue, used_cost), reputation, cash,
    };

    const status = !state.zen && cash < -sc.overdraft_limit ? "bankrupt" : state.day >= sc.duration_days ? "finished" : "running";
    const evening: RunState = {
      ...state, status, cash, reputation, upgrades: owned, prices: Object.fromEntries(menu.map((r) => [r.id, decisions.prices[r.id]!])),
      stock: stock.filter((b) => b.quantity > 1e-9), history: [...state.history, report],
    };
    const audit = status === "bankrupt" ? null : chooseAudit(evening, { content, scenario: sc, shelf, packCost: (id) => packCost(evening, id) });
    return {
      ...evening, day: status === "running" ? state.day + 1 : state.day, pending_audit: audit?.filled ?? null,
      audits: audit ? [...state.audits, { day: state.day, audit_id: audit.filled.id, alert: audit.alert, right: null, cash: 0 }] : state.audits,
    };
  }

  /** Réponse à l'audit en attente : prime si c'est juste, explication sinon. La partie continue dans tous les cas. */
  function answerAudit(state: RunState, typed: number): { state: RunState; result: AuditResult } {
    if (!state.pending_audit) throw new Error("Aucun audit en attente.");
    const filled: FilledAudit = state.pending_audit, result = correctAudit(filled, typed, rules.audits.rounding_feedback), audit = content.audits.find((a) => a.id === filled.id)!;
    const reward = result.right ? audit.reward : { cash: 0, reputation: 0 };
    return {
      result: { ...result, reward },
      state: {
        ...state, pending_audit: null, cash: cents(state.cash + reward.cash), reputation: clamp(state.reputation + reward.reputation, 0, rules.reputation.max),
        audits: state.audits.map((a, i, all) => (i === all.length - 1 ? { ...a, right: result.right, cash: reward.cash } : a)),
      },
    };
  }

  /** Le bilan : en cours de partie ou à la fin */
  function summarize(s: RunState): Summary {
    const h = s.history, sc = scenarioOf(s), sales: Record<string, number> = {};
    for (const d of h) for (const [id, i] of Object.entries(d.items)) add(sales, id, i.sold);
    const daysProfit = cents(sum(h, (d) => d.profit)), upgradesCost = cents(sum(h, (d) => d.upgrades_cost)), auditCash = sum(s.audits, (a) => a.cash), netProfit = cents(daysProfit - upgradesCost + auditCash);
    const customers = sum(h, (d) => d.customers), sold = sum(h, (d) => d.sold), wastedCost = sum(h, (d) => d.wasted_cost);
    const wastePercent = percentOf(wastedCost, wastedCost + sum(h, (d) => d.used_cost)), satisfactionPercent = percentOf(sold, customers);
    let streak = 0, bestStreak = 0;
    for (const d of h) bestStreak = Math.max(bestStreak, (streak = d.profit > 0 ? streak + 1 : 0));
    const order = ["S", "A", "B"] as const;
    const rank: Rank = (s.status === "bankrupt" ? undefined : order.find((r) => netProfit >= sc.ranks[r].min_net_profit && satisfactionPercent >= sc.ranks[r].min_satisfaction_percent && wastePercent <= sc.ranks[r].max_waste_percent)) ?? "C";
    return {
      revenue: cents(sum(h, (d) => d.revenue)), netProfit, daysProfit, upgradesCost, auditCash, wastePercent, satisfactionPercent, reputation: s.reputation, rank, rankPoints: { S: 3, A: 2, B: 1, C: 0 }[rank],
      customers, sold, sales, bestStreak, auditsRight: s.audits.filter((a) => a.right === true).length, auditsWrong: s.audits.filter((a) => a.right === false).length,
    };
  }

  return { content, shelf, startRun, dayRng, stepDay, answerAudit, summarize, defaultDecisions, checkDecisions, quote, demand, scenarioOf, menuOf, openingDay, eventsOn, announced, packCost, itemCost, fixedCostsOf, stockOf, usedIngredients, delivers, maxPacks, priceBounds, lastDay };
}
export type Engine = ReturnType<typeof createEngine>;

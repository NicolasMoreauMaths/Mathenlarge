// Le moteur : aucune lecture d'écran, d'horloge ni de hasard caché. Tout le hasard passe par `rng`.
import { minutes } from "../schemas/index.ts";
import type { Batch, DayReport, Decisions, Effect, FilledAudit, GameEvent, Modifier, Rank, Recipe, RunState, Scenario, StaffMember, Upgrade } from "../schemas/index.ts";
import { french } from "../content/calc.ts";
import type { Content } from "../content/validate.ts";
import { breakEven, cents, demandAt, evolve, marginRate, packCostOn, percentOf, portionCost, shelfFor, unitMargin } from "./economics.ts";
import type { Shelf } from "./economics.ts";
import { chooseAudit, correctAudit } from "./audits.ts";
import type { AuditResult } from "./audits.ts";
import { createRng, pick } from "./rng.ts";
import { advance, goalOf as pathGoal, openedOf } from "./path.ts";
import type { Part } from "./till.ts";
import { castOf, nextScene, partyOf, playScene } from "./story.ts";
import type { Rng } from "./rng.ts";

const sum = <T>(list: readonly T[], f: (x: T) => number) => list.reduce((t, x) => t + f(x), 0);
const add = (counts: Record<string, number>, key: string, n = 1) => { counts[key] = (counts[key] ?? 0) + n; };
const euros = (n: number) => `${french(n, 2)} €`;
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/** Ce qui fait tourner le café : le matériel, l'équipe avec son niveau de formation, et les objets de décoration installés */
export type Setup = Pick<RunState, "upgrades" | "staff" | "decor">;
export type Demand = { customers: number; weights: Record<string, number> };
export type Quote = {
  items: { recipe: Recipe; onMenu: boolean; price: number; cost: number; margin: number; marginRate: number; servings: number }[];
  ordersCost: number; upgradesCost: number; cashAfter: number; fixedCosts: number; wages: number;
  /** ventes nécessaires pour couvrir les coûts fixes, avec la marge moyenne attendue ; null si la marge est négative */
  breakEven: number | null;
  /** ce que rapporte une vente, en moyenne, avec cette carte */
  avgMargin: number;
};
export type Summary = {
  revenue: number; netProfit: number; daysProfit: number; upgradesCost: number; auditCash: number; storyCash: number;
  wastePercent: number; satisfactionPercent: number; reputation: number; rank: Rank;
  /** le bénéfice compté pour le rang : le bénéfice net, où la déco compte jusqu'à un plafond */ rankProfit: number; decorCap: number; rankPoints: number;
  customers: number; sold: number; sales: Record<string, number>; bestStreak: number; auditsRight: number; auditsWrong: number;
};

export function createEngine(content: Content) {
  const shelf: Shelf = { ingredients: new Map(content.ingredients.map((x) => [x.id, x])), recipes: new Map(content.recipes.map((x) => [x.id, x])) };
  const scenarios = new Map(content.scenarios.map((x) => [x.id, x])), upgrades = new Map(content.upgrades.map((x) => [x.id, x])), events = new Map(content.events.map((x) => [x.id, x])), people = new Map(content.staff.map((x) => [x.id, x])), objects = new Map(content.decor.items.map((x) => [x.id, x]));
  const { rules } = content;
  function need<T>(map: ReadonlyMap<string, T>, id: string): T { const x = map.get(id); if (!x) throw new Error(`« ${id} » : introuvable`); return x; }

  /** Le même, avec les règles d'avant le chemin */
  const first = new Map(content.scenarios.map((x) => [x.id, x.before_path ? { ...x, ...x.before_path } : x]));
  /** Le scénario de la partie ; en mode libre, avec les prix que les fournisseurs ont changés depuis */
  const longer = new WeakMap<object, Scenario>();
  const scenarioOf = (s: RunState): Scenario => {
    const sc = !s.path && !s.free ? need(first, s.scenario_id) : need(scenarios, s.scenario_id); if (!s.free) return sc;
    let x = longer.get(s.free); if (!x) longer.set(s.free, (x = { ...sc, cost_changes: [...sc.cost_changes, ...s.free.cost_changes] })); return x;
  };
  /** Jours encore à jouer, aujourd'hui compris ; sans fin en mode libre */
  const daysLeft = (s: RunState) => (s.free ? Infinity : scenarioOf(s).duration_days - s.day + 1);
  /** Ce que le chemin a déjà ouvert */
  const opened = (s: RunState) => openedOf(scenarioOf(s), s);
  const menuOf = (s: RunState): Recipe[] => { const { recipes } = opened(s); return scenarioOf(s).recipes.filter((id) => recipes.includes(id)).map((id) => need(shelf.recipes, id)); };
  const shelves = new Map(content.scenarios.map((x) => [x.id, shelfFor(shelf, x)])), shelfOf = (s: RunState) => need(shelves, s.scenario_id), good = (s: RunState, id: string) => need(shelfOf(s).ingredients, id);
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
    return draw(rng, sc, sc.events.pool, sc.events.scripted.map((x) => span(x.event_id, x.day, sc.duration_days)), 2, sc.duration_days, sc.duration_days);
  }
  const span = (id: string, start: number, last: number) => ({ event_id: id, start, end: Math.min(last, start + need(events, id).duration_days - 1) });
  function draw(rng: Rng, sc: Scenario, ids: readonly string[], before: RunState["events"], from: number, to: number, last: number): RunState["events"] {
    const plan = [...before], pool = ids.map((id) => need(events, id));
    for (let day = from; day <= to; day++) {
      const lucky = rng() * 100 < sc.events.daily_chance_percent;
      const free = (e: GameEvent) => { const { start, end } = span(e.id, day, last); return !plan.some((p) => p.start <= end && start <= p.end) && plan.at(-1)?.event_id !== e.id; };
      const event = lucky ? pick(rng, pool, (e) => (free(e) ? e.probability_weight : 0)) : null;
      if (event) plan.push(span(event.id, day, last));
    }
    return plan.sort((a, b) => a.start - b.start);
  }

  // ─── Mode libre ───
  /** Tire la suite des imprévus et des changements de prix, avant que le journal n'en ait besoin */
  const farthest = Math.max(...content.events.map((e) => e.notice_days));
  function planAhead(s: RunState): RunState {
    if (!s.free || s.day + farthest < s.free.planned_until) return s;
    const sc = scenarioOf(s), { plan_days, prices } = rules.free_mode, from = s.free.planned_until + 1, to = from + plan_days - 1, rng = createRng(s.seed, `libre-${from}`), used = usedIngredients(s), changes = [...s.free.cost_changes];
    const plan = draw(rng, sc, [...new Set([...sc.events.pool, ...sc.events.scripted.map((x) => x.event_id)])], s.events.filter((e) => e.end >= s.day - 1), from, to, Infinity);
    for (let day = from; day <= to; day++) if ((day - s.free.since + 1) % prices.every_days === 0) {
      const id = pick(rng, used, () => 1)!, now = packCostOn(good(s, id), { ...sc, cost_changes: [...need(scenarios, sc.id).cost_changes, ...changes] }, day), usual = good(s, id);
      const ok = (p: number) => { const share = percentOf(evolve(now, p), usual.pack_cost); return share >= prices.min_percent && share <= prices.max_percent; };
      const percent = pick(rng, prices.percents, (p) => (ok(p) ? 1 : 0)); if (percent == null) continue;
      const say = percent > 0 ? prices.up : prices.down, fill = (t: string) => t.replaceAll("{nom}", usual.name).replaceAll("{p}", String(Math.abs(percent)));
      changes.push({ day, ingredients: [id], percent, title: fill(say.title), text: fill(say.text) });
    }
    return { ...s, events: plan, free: { ...s.free, planned_until: to, cost_changes: changes } };
  }
  /** Le scénario est fini, le café reste ouvert : même caisse, même équipe, mêmes prix, et plus de date de fin */
  function goFree(s: RunState): RunState {
    if (s.status !== "finished" || s.pending_audit || s.free) throw new Error("Le mode libre s'ouvre à la fin d'un scénario réussi.");
    const last = s.history.at(-1)!.day;
    return planAhead({ ...s, status: "running", day: last + 1, accounts: null, history: s.history.slice(-rules.free_mode.history_days), free: { since: last + 1, planned_until: last, weeks: [], cost_changes: [] } });
  }

  // ─── Matériel et équipe ───
  const levelOf = (x: { id: string; level: number }) => { const p = need(people, x.id); return p.levels[Math.min(x.level, p.levels.length) - 1]!; };
  const effectsOf = (u: Upgrade): Effect[] => [{ type: u.effect_type, value: u.effect_value }, ...u.more_effects];
  const bonusOf = (id: string): Effect[] => { const x = objects.get(id); return x ? [x.effect, ...x.more_effects] : []; };
  const effect = (setup: Setup, type: Effect["type"]) => [...setup.upgrades.flatMap((id) => effectsOf(need(upgrades, id))), ...setup.staff.flatMap((x) => levelOf(x).effects), ...setup.decor.flatMap((id) => bonusOf(id))].filter((x) => x.type === type).map((x) => x.value);
  /** Le café tel qu'il sera à l'ouverture : achats, embauches, formations et départs du matin compris */
  const setupAfter = (s: RunState, d: Decisions): Setup => ({ upgrades: [...s.upgrades, ...d.buy_upgrades], decor: [...s.decor, ...d.buy_decor],
    staff: [...s.staff.filter((x) => !d.leave.includes(x.id)).map((x) => (d.train.includes(x.id) ? { ...x, level: x.level + 1 } : x)), ...d.hire.map((id) => ({ id, level: 1 }))] });
  /** Quelqu'un de l'équipe sait-il faire cela tout seul ? */
  const can = (setup: Setup, what: NonNullable<StaffMember["automation"]>) => setup.staff.some((x) => need(people, x.id).automation === what);
  const baseWage = (s: RunState, id: string) => { const x = scenarioOf(s).staff.find((y) => y.id === id); if (!x) throw new Error(`« ${id} » ne travaille pas ici`); return x.wage; };
  const wageOf = (s: RunState, x: { id: string; level: number }) => cents((baseWage(s, x.id) * levelOf(x).wage_percent) / 100);
  const wagesOf = (s: RunState, setup: Setup = s) => cents(sum(setup.staff, (x) => wageOf(s, x)));
  /** Prix de la prochaine formation ; null : plus rien à apprendre */
  const trainingCost = (s: RunState, x: { id: string; level: number }) => { const next = need(people, x.id).levels[x.level]; return next ? cents(next.training_days_cost * baseWage(s, x.id)) : null; };
  /** Le service : bras disponibles (1 = toi tout seul) et temps de préparation d'un article */
  const service = (s: RunState, d: Decisions, day = s.day) => { const setup = setupAfter(s, d), change = [...effect(setup, "prep_time_percent"), ...modifiers(s, "prep_time", day).map((m) => m.percent)]; return { hands: effect(setup, "capacity_percent").reduce((t, v) => t + v / 100, 1), prep: (r: Recipe) => change.reduce(evolve, r.prep_time_sec) }; };
  const total = (values: readonly number[]) => sum(values, (v) => v);
  /** L'attente que les clients acceptent à la fin d'un créneau, en minutes */
  const patienceOf = (s: RunState, setup: Setup = s) => scenarioOf(s).service.patience_minutes + total(effect(setup, "patience_minutes"));
  /** Les bonus de la déco installée : ce que chaque objet apporte dans ce café */
  const decorOf = (setup: Setup) => setup.decor.flatMap((id) => objects.get(id) ?? []);

  /** Le prix d'un objet dans ce café */
  const decorPrice = (s: RunState, id: string) => cents(((objects.get(id)?.price ?? 0) * scenarioOf(s).decor_price_percent) / 100);
  const bonus = (id: string, type: Effect["type"]) => total(bonusOf(id).filter((x) => x.type === type).map((x) => x.value));
  /** Ce que quelques points de réputation ajoutent à l'affluence, en part des clients du jour */
  const pointsShare = (points: number, reputation: number) => { const k = rules.reputation.customers_percent_per_point / 100; return (points * k) / (1 + (reputation - rules.reputation.neutral) * k); };
  // ─── Coûts et stock ───
  const packCost = (s: RunState, ingredientId: string, day = s.day, setup: Setup = s) =>
    packCostOn(good(s, ingredientId), scenarioOf(s), day, [...modifiers(s, "ingredient_cost", day).filter((m) => m.ingredient_id === ingredientId).map((m) => m.percent), ...effect(setup, "ingredient_cost_percent")]);
  /** Coût des ingrédients d'un article aux prix du jour, au centime près */
  /** Une portion, ingrédient par ingrédient */
  const partsOf = (s: RunState, r: Recipe): Part[] => r.stock_ingredients.map((q) => ({ ...q, cost: cents((q.quantity * packCost(s, q.ingredient_id)) / good(s, q.ingredient_id).pack_size) }));
  const itemCost = (s: RunState, r: Recipe, setup: Setup = s) => cents(portionCost(r, (id) => packCost(s, id, s.day, setup), shelfOf(s)));
  /** Loyer, énergie, entretien, salaires et frais du matériel */
  function fixedCostsOf(s: RunState, setup: Setup = s): number {
    const { rent, energy, maintenance } = scenarioOf(s).fixed_costs;
    const power = [...effect(setup, "energy_cost_percent"), ...modifiers(s, "energy_cost").map((m) => m.percent)].reduce(evolve, energy);
    return cents(rent + power + maintenance + wagesOf(s, setup) + sum(setup.upgrades, (id) => need(upgrades, id).daily_fixed_cost_delta));
  }
  /** Dernier jour où une livraison peut servir */
  const lastDay = (b: Batch, setup: Setup) => b.delivered_on + need(shelf.ingredients, b.ingredient_id).shelf_life_days + total(effect(setup, "shelf_life_days")) - 1;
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
    const sc = scenarioOf(s), menu = menuOf(s), setup = setupAfter(s, d), appeal = sum(menu, (r) => r.appeal_weight), { discounts_percent: _, attraction_percent } = sc.promotions;
    const priceLevel = sum(menu, (r) => (r.appeal_weight * paidPrice(d, r)) / r.suggested_price) / appeal;
    // Une remise affichée ou un prix en ,90 attire un peu plus, à hauteur de la popularité de l'article.
    const charm = (r: Recipe) => {
      const psy = sc.psychological_prices, onSale = d.discounts.some((x) => x.recipe_id === r.id) && !d.off_menu.includes(r.id);
      return evolve(onSale ? evolve(1, attraction_percent) : 1, psy && psy.endings_cents.includes(Math.round(paidPrice(d, r) * 100) % 100) ? psy.attraction_percent : 0);
    };
    const pull = (sum(menu, (r) => r.appeal_weight * charm(r)) / appeal) * demandAt(priceLevel, sc.price_elasticity.default);
    const people = [
      ...modifiers(s, "customers", day).map((m) => m.percent), ...effect(setup, "customers_percent"),
      (s.reputation - rules.reputation.neutral) * rules.reputation.customers_percent_per_point, openingDay(s, day).customers_percent - 100, d.away ? rules.automation.away_customers_percent : 0,
    ].reduce(evolve, (sc.base_customers * opened(s).customers) / 100);
    const weights = Object.fromEntries(menu.map((r) => {
      const wish = demandAt(paidPrice(d, r) / r.suggested_price, sc.price_elasticity.by_category[r.category] ?? sc.price_elasticity.default);
      return [r.id, modifiers(s, "category_demand", day).filter((m) => m.category === r.category).reduce((w, m) => evolve(w, m.percent), r.appeal_weight * charm(r) * wish)];
    }));
    return { customers: total(Object.values(weights)) > 0 ? people * Math.min(pull, rules.demand.max_percent / 100) : 0, weights };
  }

  // ─── Décisions ───
  const defaultDecisions = (s: RunState): Decisions => ({ prices: { ...s.prices }, off_menu: [], discounts: [], orders: {}, buy_upgrades: [], buy_decor: [], hire: [], train: [], leave: [], away: false });
  const spending = (s: RunState, d: Decisions) => ({
    ordersCost: cents(sum(Object.entries(d.orders), ([id, packs]) => packs * packCost(s, id, s.day, setupAfter(s, d)))),
    /** investissements : matériel, travaux, formations et objets de décoration */
    upgradesCost: cents(sum(d.buy_upgrades, (id) => need(upgrades, id).cost) + sum(s.staff.filter((x) => d.train.includes(x.id)), (x) => trainingCost(s, x) ?? 0) + sum(d.buy_decor, (id) => decorPrice(s, id))),
  });
  /** Tout ce qui empêche d'ouvrir ; vide si les décisions sont valables */
  function checkDecisions(s: RunState, d: Decisions): string[] {
    const sc = scenarioOf(s), out: string[] = [], used = usedIngredients(s);
    if (s.status !== "running") out.push("La partie est terminée.");
    if (s.pending_audit) out.push("Réponds d'abord à l'audit.");
    for (const r of menuOf(s)) {
      const p = d.prices[r.id], { min, max, step } = priceBounds(r);
      if (p == null || !(p >= min && p <= max) || Math.abs(p / step - Math.round(p / step)) > 1e-6) out.push(`${r.name} : prix à choisir entre ${euros(min)} et ${euros(max)}, de ${euros(step)} en ${euros(step)}.`);
    }
    for (const id of [...Object.keys(d.prices), ...d.off_menu, ...d.discounts.map((x) => x.recipe_id)]) if (!sc.recipes.includes(id)) out.push(`« ${id} » n'est pas à la carte.`);
    if (new Set(d.discounts.map((x) => x.recipe_id)).size < d.discounts.length) out.push("Une seule remise par article.");
    if (d.discounts.length > sc.promotions.max_products) out.push(`Au plus ${sc.promotions.max_products} ${sc.promotions.max_products > 1 ? "articles" : "article"} en remise.`);
    for (const x of d.discounts) if (!sc.promotions.discounts_percent.includes(x.percent)) out.push(`Une remise de ${x.percent} % n'est pas proposée.`);
    for (const [id, packs] of Object.entries(d.orders)) {
      if (!used.includes(id)) { out.push(`« ${id} » ne sert à aucun article.`); continue; }
      const name = need(shelf.ingredients, id).name;
      if (!Number.isInteger(packs) || packs < 0) out.push(`${name} : nombre de lots non valable.`);
      else if (packs && !delivers(s, id)) out.push(`${name} : pas de livraison aujourd'hui.`);
      else if (packs > maxPacks(s, id)) out.push(`${name} : au plus ${maxPacks(s, id)} ${maxPacks(s, id) > 1 ? "lots" : "lot"} aujourd'hui.`);
    }
    const { features } = opened(s); // ce que le chemin n'a pas encore ouvert
    if (d.buy_upgrades.length && !features.includes("shop")) out.push("Les travaux ne sont pas encore ouverts.");
    if (d.discounts.length && !features.includes("promo")) out.push("Les remises ne sont pas encore ouvertes.");
    if (d.hire.length + d.train.length && !features.includes("team")) out.push("L'équipe n'est pas encore ouverte.");
    if (d.buy_decor.length && (!features.includes("decor") || sc.place !== "salle")) out.push("La déco n'est pas encore ouverte.");
    if (d.buy_decor.length > rules.decor.per_day) out.push(rules.decor.per_day > 1 ? `Au plus ${rules.decor.per_day} objets livrés par matin.` : "Un seul objet livré par matin.");
    for (const id of d.buy_decor) if (!objects.has(id)) out.push(`« ${id} » n'est pas en vente.`); else if (s.decor.includes(id)) out.push(`${objects.get(id)!.name} : déjà acheté.`);
    if (new Set(d.buy_decor).size < d.buy_decor.length) out.push("Le même objet est acheté deux fois.");
    for (const id of d.buy_upgrades) if (!sc.upgrades.includes(id)) out.push(`« ${id} » n'est pas en vente.`); else if (s.upgrades.includes(id)) out.push(`${need(upgrades, id).name} : déjà acheté.`);
    if (new Set(d.buy_upgrades).size < d.buy_upgrades.length) out.push("La même amélioration est achetée deux fois.");
    for (const id of d.hire) if (!sc.staff.some((x) => x.id === id)) out.push(`« ${id} » ne cherche pas de travail ici.`); else if (s.staff.some((x) => x.id === id)) out.push(`${need(people, id).name} travaille déjà ici.`);
    for (const id of [...d.train, ...d.leave]) if (!s.staff.some((x) => x.id === id)) out.push(`« ${id} » ne fait pas partie de l'équipe.`);
    for (const x of s.staff) if (d.train.includes(x.id) && (d.leave.includes(x.id) || trainingCost(s, x) == null)) out.push(`${need(people, x.id).name} ne peut pas suivre de formation.`);
    if ([d.hire, d.train, d.leave].some((l) => new Set(l).size < l.length)) out.push("La même personne est citée deux fois.");
    if (!out.length) {
      const { ordersCost, upgradesCost } = spending(s, d);
      if (!s.zen && ordersCost + upgradesCost > 0 && cents(s.cash - ordersCost - upgradesCost) < -sc.overdraft_limit) out.push("Pas assez d'argent en caisse pour ces achats.");
    }
    return out;
  }

  const servings = (r: Recipe, quantity: (id: string) => number) => Math.floor(Math.min(...r.stock_ingredients.map((q) => quantity(q.ingredient_id) / q.quantity)) + 1e-9);
  /** Le tableau de préparation : marges, dépenses, seuil de rentabilité. L'interface n'a rien à calculer. */
  function quote(s: RunState, d: Decisions): Quote {
    const { ordersCost, upgradesCost } = spending(s, d), setup = setupAfter(s, d), fixed = fixedCostsOf(s, setup), { weights } = demand(s, d);
    const items = menuOf(s).map((recipe) => {
      const price = paidPrice(d, recipe), cost = itemCost(s, recipe, setup);
      return { recipe, onMenu: !d.off_menu.includes(recipe.id), price, cost, margin: unitMargin(price, cost), marginRate: marginRate(price, cost),
        servings: servings(recipe, (id) => stockOf(s, id) + (d.orders[id] ?? 0) * good(s, id).pack_size) };
    });
    const sold = items.filter((i) => i.onMenu), wish = sum(sold, (i) => weights[i.recipe.id]!);
    const avgMargin = wish ? sum(sold, (i) => i.margin * weights[i.recipe.id]!) / wish : 0;
    return { items, ordersCost, upgradesCost, avgMargin, cashAfter: cents(s.cash - ordersCost - upgradesCost), fixedCosts: fixed, wages: wagesOf(s, setup), breakEven: wish ? breakEven(fixed, avgMargin) : null };
  }

  /** Ce qu'un objet rapporterait, estimé sur la journée à venir. day : en plus chaque jour ; rise : ce que sa réputation ajoute de plus chaque jour (0 le premier, puis une fois, deux fois…) ; audit : en plus pour chaque audit réussi */
  function decorEstimate(s: RunState, d: Decisions, id: string) {
    const { customers, weights } = demand(s, d), { items, avgMargin } = quote(s, d), sold = items.filter((i) => i.onMenu), wish = sum(sold, (i) => weights[i.recipe.id]!), avgPrice = wish ? sum(sold, (i) => i.price * weights[i.recipe.id]!) / wish : 0;
    const past = s.history.slice(-3), full = past.flatMap((x) => x.slots), room = full.length ? 1 - sum(full.filter((x) => x.lost_queue), (x) => x.arrivals) / Math.max(1, sum(full, (x) => x.arrivals)) : 1, served = past.length ? sum(past, (x) => x.sold) / Math.max(1, sum(past, (x) => x.customers)) : 1, people = Math.round(customers), revenue = Math.round(people * served * avgPrice), margin = Math.round(people * served * avgMargin); // à l'euro, comme à l'écran : l'élève peut refaire le calcul
    const queue = past.length ? sum(past, (x) => x.lost_queue) / past.length : 0, minutesMore = bonus(id, "patience_minutes"), pace = past.at(-1)?.slots.filter((x) => x.lost_queue) ?? [];
    const waiting = minutesMore ? Math.min(queue, sum(pace, (x) => (x.sec_per_customer ? (minutesMore * 60) / x.sec_per_customer : 0))) : 0;
    const rewards = content.audits.filter((a) => scenarioOf(s).audits.includes(a.id)).map((a) => a.reward.cash), points = bonus(id, "reputation_per_day");
    return { people, revenue, margin, day: cents((revenue * bonus(id, "tips_percent") + margin * room * bonus(id, "customers_percent")) / 100 + waiting * avgMargin), rise: cents(margin * room * pointsShare(points, s.reputation)), audit: rewards.length ? cents((total(rewards) / rewards.length) * bonus(id, "audit_reward_percent") / 100) : 0 };
  }

  // ─── Partie ───
  function startRun(scenarioId: string, seed: string, zen = false): RunState {
    const sc = need(scenarios, scenarioId);
    return {
      scenario_id: sc.id, seed, zen, status: "running", day: 1, cash: sc.starting_cash, reputation: sc.starting_reputation,
      stock: sc.starting_stock.map((x) => { const i = need(need(shelves, sc.id).ingredients, x.ingredient_id); return { ingredient_id: i.id, quantity: x.packs * i.pack_size, delivered_on: 1, unit_cost: i.pack_cost / i.pack_size }; }),
      upgrades: [], events: planEvents(sc, createRng(seed, "events")), prices: Object.fromEntries(sc.recipes.map((id) => [id, need(shelf.recipes, id).suggested_price])),
      history: [], pending_audit: null, audits: [], staff: [], decor: [], decor_log: {}, automation: { orders: true, safety_percent: rules.automation.safety_percent.default }, story: [], accounts: null, free: null, closed: false,
      path: sc.path && { done: 0, since: 1, gift: false }, nest_egg: 0,
    };
  }
  /** Le hasard de la journée à venir : dépend de la partie et du jour, jamais de l'horloge */
  const dayRng = (s: RunState) => createRng(s.seed, `day-${s.day}`);

  /** Joue une journée. Ne modifie jamais `state` : renvoie l'état du soir (ou du lendemain matin). */
  function stepDay(state: RunState, decisions: Decisions, rng: Rng): RunState {
    const refused = checkDecisions(state, decisions);
    if (refused.length) throw new Error(refused.join("\n"));
    const sc = scenarioOf(state), menu = menuOf(state), setup = setupAfter(state, decisions), { ordersCost, upgradesCost } = spending(state, decisions);

    // Matin : livraisons
    const stock: Batch[] = state.stock.map((b) => ({ ...b }));
    for (const [id, packs] of Object.entries(decisions.orders)) if (packs) {
      const { pack_size } = good(state, id);
      stock.push({ ingredient_id: id, quantity: packs * pack_size, delivered_on: state.day, unit_cost: packCost(state, id, state.day, setup) / pack_size });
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
    const items: DayReport["items"] = Object.fromEntries(menu.map((r) => [r.id, { price: paidPrice(decisions, r), cost: itemCost(state, r, setup), sold: 0, wanted: 0, on_menu: !decisions.off_menu.includes(r.id) }]));
    const { hands, prep } = service(state, decisions), missing: Record<string, number> = {};
    let shareBefore = 0; const late: Record<string, number> = {}, patient = setup.decor.filter((id) => bonus(id, "patience_minutes") > 0);
    const slots = sc.service.slots.map((slot) => {
      const from = Math.round((customers * shareBefore) / 100), to = Math.round((customers * (shareBefore += slot.customers_percent)) / 100);
      const time = (minutes(slot.to) - minutes(slot.from) + patienceOf(state, setup)) * 60 * hands, sold: Record<string, number> = {};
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
        busy += prep(choice); served++; cook(choice); for (const id of patient) if (busy > time - bonus(id, "patience_minutes") * 60 * hands) late[id] = (late[id] ?? 0) + items[choice.id]!.price - items[choice.id]!.cost; add(sold, choice.id); items[choice.id]!.sold++;
      }
      out.sec_per_customer = served ? busy / served / hands : 0;
      return out;
    });

    // Soir : on jette ce qui ne sera plus bon demain, puis on fait les comptes
    const wasted: DayReport["wasted"] = {};
    for (const b of stock) if (b.quantity > 1e-9 && lastDay(b, setup) <= state.day) {
      const w = (wasted[b.ingredient_id] ??= { quantity: 0, cost: 0 });
      w.quantity += b.quantity; w.cost = cents(w.cost + b.quantity * b.unit_cost); b.quantity = 0;
    }
    const sold = sum(Object.values(items), (i) => i.sold), revenue = cents(sum(Object.values(items), (i) => i.sold * i.price));
    const used_cost = cents(usedCost), wasted_cost = cents(sum(Object.values(wasted), (w) => w.cost)), fixed_costs = fixedCostsOf(state, setup), wages = wagesOf(state, setup);
    const waste_percent = percentOf(wasted_cost, used_cost + wasted_cost), satisfaction_percent = customers ? percentOf(sold, customers) : 0;
    const inspections = modifiers(state, "inspection"), failed = inspections.filter((m) => waste_percent > m.max_waste_percent), fine = sum(failed, (m) => m.fine);
    const { neutral_satisfaction_percent, satisfaction_per_point, max_change_per_day, max } = rules.reputation;
    const today = state.events.filter((e) => e.start === state.day).flatMap((e) => need(events, e.event_id).modifiers);
    // Les pourboires : un pourcentage de ce que les clients ont payé, que l'élève peut recalculer sur son ticket
    const tips = cents((revenue * total(effect(setup, "tips_percent"))) / 100);
    const profit = cents(revenue + tips - used_cost - wasted_cost - fixed_costs - fine), till = cents(state.cash - ordersCost - upgradesCost + revenue + tips - fixed_costs - fine), empty = !state.zen && till < -sc.overdraft_limit;
    // En mode libre, on ne perd pas son café : la caisse est renflouée, et le quartier en parle.
    const { rescue: help } = rules.free_mode, rescue = empty && state.free ? cents(help.cash - till) : 0, cash = cents(till + rescue);
    const reputation = clamp(Math.round((state.reputation + (rescue ? help.reputation : 0)
      + (customers ? clamp((satisfaction_percent - neutral_satisfaction_percent) / satisfaction_per_point, -max_change_per_day, max_change_per_day) : -max_change_per_day)
      + total(effect(setup, "reputation_per_day")) + sum(today, (m) => (m.type === "reputation" ? m.points : 0))
      + sum(inspections, (m) => (failed.includes(m) ? m.fail_reputation : m.pass_reputation))) * 10) / 10, 0, max);
    // La fiche de chaque objet : ce que la journée aurait rapporté de moins sans lui
    // Dans un créneau où la file déborde déjà, des clients en plus n'achètent rien : ils repartent aussi
    const crowd = (share: number) => sum(slots, (x) => { const extra = x.arrivals * share; return extra ? (sum(Object.entries(x.sold), ([id, n]) => n * (items[id]!.price - items[id]!.cost)) * share * Math.max(0, extra - x.lost_queue)) / extra : 0; });
    const rise = reputation - state.reputation, decor_log = { ...state.decor_log };
    for (const id of setup.decor) {
      const old = decor_log[id] ?? { cost: 0, days: 0, gain: 0, points: 0 }, more = bonus(id, "customers_percent"), points = bonus(id, "reputation_per_day");
      const gain = (revenue * bonus(id, "tips_percent")) / 100 + crowd(more / (100 + more)) + (late[id] ?? 0) + crowd(pointsShare(old.points, state.reputation));
      // Sans lui, la réputation aurait eu tant de points de moins (rien, si elle avait atteint le maximum quand même)
      const without = points || old.points ? clamp(state.reputation - old.points + rise - points + (reputation === max ? points : 0), 0, max) : reputation;
      decor_log[id] = { cost: old.cost + (decisions.buy_decor.includes(id) ? decorPrice(state, id) : 0), days: old.days + 1, gain: cents(old.gain + gain), points: Math.max(0, Number((reputation - without).toFixed(1))) };
    }
    const lost = (key: "lost_stock" | "lost_menu" | "lost_queue") => sum(slots, (x) => x[key]);
    const report: DayReport = {
      day: state.day, events: eventsOn(state).map((e) => e.id), customers, sold, lost_stock: lost("lost_stock"), lost_menu: lost("lost_menu"), lost_queue: lost("lost_queue"),
      slots, items, missing, wasted, revenue, used_cost, wasted_cost, fixed_costs, fine, tips, wages, profit, rescue, orders_cost: ordersCost, upgrades_cost: upgradesCost,
      satisfaction_percent, waste_percent, margin_rate_percent: marginRate(revenue, used_cost), reputation, cash,
    };

    const status = empty && !state.free ? "bankrupt" : !state.free && state.day >= sc.duration_days ? "finished" : "running";
    const history = [...state.history, report].slice(state.free ? -rules.free_mode.history_days : 0), week = sc.opening_days.length;
    const free = state.free && (state.day - state.free.since + 1) % week === 0 ? { ...state.free, weeks: [...state.free.weeks, cents(sum(history.slice(-week), (d) => d.profit))] } : state.free;
    const evening: RunState = {
      ...state, status, cash, reputation, ...setup, decor_log, prices: { ...state.prices, ...Object.fromEntries(menu.map((r) => [r.id, decisions.prices[r.id]!])) },
      stock: stock.filter((b) => b.quantity > 1e-9), history, free,
    };
    const audit = status === "bankrupt" ? null : chooseAudit(evening, { content, scenario: sc, menu: menu.map((r) => r.id), shelf: shelfOf(state), packCost: (id) => packCost(evening, id) });
    return {
      ...planAhead({ ...evening, path: advance(sc, evening), day: status === "running" ? state.day + 1 : state.day }), pending_audit: audit?.filled ?? null,
      audits: audit ? [...state.audits, { day: state.day, audit_id: audit.filled.id, alert: audit.alert, right: null, cash: 0 }] : state.audits,
    };
  }

  /** Réponse à l'audit en attente : prime si c'est juste, explication sinon. La partie continue dans tous les cas. */
  function answerAudit(state: RunState, typed: number): { state: RunState; result: AuditResult } {
    if (!state.pending_audit) throw new Error("Aucun audit en attente.");
    const filled: FilledAudit = state.pending_audit, result = correctAudit(filled, typed, rules.audits.rounding_feedback), audit = content.audits.find((a) => a.id === filled.id);
    const reward = result.right && audit ? { ...audit.reward, cash: cents(evolve(audit.reward.cash, total(effect(state, "audit_reward_percent")))) } : { cash: 0, reputation: 0 };
    const plus = total(effect(state, "audit_reward_percent")), decor_log = { ...state.decor_log };
    for (const id of state.decor) { const x = decor_log[id], own = bonus(id, "audit_reward_percent"); if (x && own && reward.cash) decor_log[id] = { ...x, gain: cents(x.gain + (reward.cash * own) / (100 + plus)) }; }
    return {
      result: { ...result, reward },
      state: {
        ...state, decor_log, pending_audit: null, cash: cents(state.cash + reward.cash), reputation: clamp(state.reputation + reward.reputation, 0, rules.reputation.max),
        audits: state.audits.map((a, i, all) => (i === all.length - 1 ? { ...a, right: result.right, cash: reward.cash } : a)),
      },
    };
  }

  /** Le bilan : en cours de partie ou à la fin */
  function summarize(s: RunState): Summary {
    const h = s.history, sc = scenarioOf(s), sales: Record<string, number> = {};
    for (const d of h) for (const [id, i] of Object.entries(d.items)) add(sales, id, i.sold);
    const daysProfit = cents(sum(h, (d) => d.profit)), upgradesCost = cents(sum(h, (d) => d.upgrades_cost)), auditCash = sum(s.audits, (a) => a.cash), storyCash = cents(sum(s.story, (x) => x.cash)), netProfit = cents(daysProfit - upgradesCost + auditCash + storyCash);
    const customers = sum(h, (d) => d.customers), sold = sum(h, (d) => d.sold), wastedCost = sum(h, (d) => d.wasted_cost);
    const wastePercent = percentOf(wastedCost, wastedCost + sum(h, (d) => d.used_cost)), satisfactionPercent = percentOf(sold, customers);
    let streak = 0, bestStreak = 0;
    for (const d of h) bestStreak = Math.max(bestStreak, (streak = d.profit > 0 ? streak + 1 : 0));
    const order = ["S", "A", "B"] as const;
    // Le rang juge la gestion : au-delà du plafond, ce que la déco a rapporté reste dans la caisse, mais ne compte plus pour le rang
    const decorCap = Math.round((sc.ranks.S.min_net_profit * rules.decor.rank_cap_percent) / 100), decorNet = sum(Object.values(s.decor_log), (x) => x.gain - x.cost), rankProfit = cents(netProfit - Math.max(0, decorNet - decorCap));
    const rank: Rank = (s.status === "bankrupt" ? undefined : order.find((r) => rankProfit >= sc.ranks[r].min_net_profit && satisfactionPercent >= sc.ranks[r].min_satisfaction_percent && wastePercent <= sc.ranks[r].max_waste_percent)) ?? "C";
    return {
      revenue: cents(sum(h, (d) => d.revenue)), netProfit, daysProfit, upgradesCost, auditCash, storyCash, wastePercent, satisfactionPercent, reputation: s.reputation, rank, rankProfit, decorCap, rankPoints: { S: 3, A: 2, B: 1, C: 0 }[rank],
      customers, sold, sales, bestStreak, auditsRight: s.audits.filter((a) => a.right === true).length, auditsWrong: s.audits.filter((a) => a.right === false).length,
    };
  }

  // ─── L'histoire ───
  const sceneNow = (s: RunState, moment: "morning" | "evening") => nextScene(content.story, scenarioOf(s), s, moment);
  const tellScene = (s: RunState, sceneId: string, choice: number) => { const x = content.story.scenes.find((y) => y.id === sceneId); if (!x) throw new Error(`« ${sceneId} » : scène introuvable`); return playScene(scenarioOf(s), content.events, s, x, choice, rules.reputation.max); };
  const party = (s: RunState, cafe: string) => partyOf(content.story, scenarioOf(s), s, summarize(s), cafe, rules.reputation.max);
  const cast = (s: RunState) => castOf(content.story, scenarioOf(s), s);

  return { content, shelf, shelfOf, partsOf, opened, patienceOf, decorOf, bonusOf, decorPrice, decorEstimate, effect, goalOf: (s: RunState) => pathGoal(scenarioOf(s), s), setupAfter, can, service, wageOf, wagesOf, trainingCost, sceneNow, tellScene, cast, party, daysLeft, goFree, startRun, dayRng, stepDay, answerAudit, summarize, defaultDecisions, checkDecisions, quote, demand, scenarioOf, menuOf, openingDay, eventsOn, announced, packCost, itemCost, fixedCostsOf, stockOf, usedIngredients, delivers, maxPacks, priceBounds, lastDay };
}
export type Engine = ReturnType<typeof createEngine>;

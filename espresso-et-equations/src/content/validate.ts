// Vérifie toutes les banques : d'abord la forme de chaque fichier, puis leur cohérence, puis l'équilibre des scénarios.
import type { z } from "zod";
import { AchievementsFile, AuditsFile, EventsFile, GOOD_SIGN, GlossaryFile, GuideFile, DecorFile, RadioFile, StaffFile, StoryFile, IngredientsFile, RecipesFile, Rules, Scenario, UpgradesFile, minutes } from "../schemas/index.ts";
import type { Achievement, Audit, GameEvent, Guide, Decor, Ingredient, Radio, Recipe, StaffMember, Story, Term, Upgrade } from "../schemas/index.ts";
import { fillAudit, looksLike } from "./audit-text.ts";
import { portionCost, shelfFor } from "../engine/economics.ts";
import { FEATURES } from "../schemas/index.ts";
import type { Shelf } from "../engine/economics.ts";
import { bestRatio, estimateDay, estimateRun, sampleFacts, worstStart } from "./estimate.ts";

export type RawContent = Record<"ingredients" | "recipes" | "upgrades" | "events" | "audits" | "achievements" | "glossary" | "rules" | "guide" | "staff" | "story" | "decor" | "radio", unknown> & { scenarios: { file: string; data: unknown }[] };
export type Content = {
  ingredients: Ingredient[]; recipes: Recipe[]; upgrades: Upgrade[]; events: GameEvent[]; audits: Audit[];
  achievements: Achievement[]; glossary: Term[]; rules: Rules; scenarios: Scenario[]; guide: Guide;
  staff: StaffMember[]; story: Story; decor: Decor; radio: Radio["stations"];
};
export type Problem = { level: "error" | "warning"; file: string; where: string; message: string };

const SURVIVAL_DAYS = 3;
const eur = (n: number) => n.toFixed(2).replace(".", ",") + " €";

export function validateContent(raw: RawContent): { content: Content | null; shelf: Shelf | null; problems: Problem[] } {
  const problems: Problem[] = [];
  const report = (level: Problem["level"], file: string) => (where: string, message: string) => { problems.push({ level, file, where, message }); };

  function parse<T extends z.ZodType>(schema: T, data: unknown, file: string): z.infer<T> | null {
    const r = schema.safeParse(data);
    if (r.success) return r.data;
    for (const issue of r.error.issues) report("error", file)(issue.path.join(".") || "fichier", issue.message);
    return null;
  }
  const ingredients = parse(IngredientsFile, raw.ingredients, "ingredients.json")?.ingredients;
  const recipes = parse(RecipesFile, raw.recipes, "recipes.json")?.recipes;
  const upgrades = parse(UpgradesFile, raw.upgrades, "upgrades.json")?.upgrades;
  const events = parse(EventsFile, raw.events, "events.json")?.events;
  const audits = parse(AuditsFile, raw.audits, "audits.json")?.audits;
  const achievements = parse(AchievementsFile, raw.achievements, "achievements.json")?.achievements;
  const glossary = parse(GlossaryFile, raw.glossary, "glossary.json")?.terms;
  const rules = parse(Rules, raw.rules, "rules.json"), guide = parse(GuideFile, raw.guide, "guide.json"), staff = parse(StaffFile, raw.staff, "staff.json")?.staff, story = parse(StoryFile, raw.story, "story.json"), decor = parse(DecorFile, raw.decor, "decor.json"), radio = parse(RadioFile, raw.radio, "radio.json")?.stations;
  const parsed = raw.scenarios.map(({ file, data }) => ({ file: `scenarios/${file}`, scenario: parse(Scenario, data, `scenarios/${file}`) }));
  if (!raw.scenarios.length) report("error", "scenarios/")("dossier", "aucun scénario");
  // Inutile de croiser des fichiers mal formés : les messages ci-dessus suffisent.
  if (!ingredients || !recipes || !upgrades || !events || !audits || !achievements || !glossary || !rules || !guide || !staff || !story || !decor || !radio || parsed.some((p) => !p.scenario)) return { content: null, shelf: null, problems };
  const scenarios = parsed as { file: string; scenario: Scenario }[];

  /** Index par identifiant ; signale les doublons */
  function index<T extends { id: string }>(items: T[], file: string): Map<string, T> {
    const map = new Map<string, T>();
    for (const x of items) { if (map.has(x.id)) report("error", file)(x.id, "identifiant utilisé deux fois"); map.set(x.id, x); }
    return map;
  }
  const shelf: Shelf = { ingredients: index(ingredients, "ingredients.json"), recipes: index(recipes, "recipes.json") };
  const upgradeById = index(upgrades, "upgrades.json"), eventById = index(events, "events.json"), auditById = index(audits, "audits.json"), termById = index(glossary, "glossary.json");
  const scenarioById = index(scenarios.map((s) => s.scenario), "scenarios/");
  const achievementById = index(achievements, "achievements.json"), staffById = index(staff, "staff.json"), threadById = index(story.threads, "story.json"), sceneById = index(story.scenes, "story.json"), people = index(story.characters, "story.json");
  index(radio, "radio.json"); for (const list of [decor.floors, decor.walls, decor.counters, decor.furniture, decor.items]) index(list, "decor.json");
  const known = (map: ReadonlyMap<string, unknown>, id: string, kind: string, say: (where: string, message: string) => void, where: string) => {
    if (!map.has(id)) say(where, `${kind} « ${id} » : introuvable`);
    return map.has(id);
  };

  { // Guide
    const error = report("error", "guide.json"), seen = new Set<string>();
    for (const s of guide.steps) {
      if (seen.has(s.id)) error(s.id, "identifiant utilisé deux fois");
      seen.add(s.id);
      if (s.scenario_id && known(scenarioById, s.scenario_id, "scénario", error, s.id) && (s.day ?? 1) > scenarioById.get(s.scenario_id)!.duration_days) error(s.id, "ce jour n'existe pas dans le scénario");
      if ((s.day == null) === (s.after == null)) error(s.id, "il faut un jour (day), ou une étape du chemin (after)");
      if (s.replaces != null) { const from = scenarioById.get(s.scenario_id ?? "")?.prologue?.guide_from, old = guide.steps.find((x) => x.id === s.replaces); if (!from || old?.scenario_id !== from) error(s.id, `replaces : « ${s.replaces} » n'est pas un conseil du kiosque repris`); else if (old.day !== s.day || old.moment !== s.moment) error(s.id, "un conseil remplace un conseil du même jour, au même moment"); }
      if (s.after && !scenarioById.get(s.scenario_id ?? "")?.path?.steps.some((x) => x.id === s.after)) error(s.id, `« ${s.after} » n'est pas une étape de ce chemin`);
      if ((s.target === "item") !== (s.recipe_id != null)) error(s.id, "recipe_id va avec target = item");
      if (s.lock && s.until.type !== "next" && s.target === "none") error(s.id, "une étape qui bloque l'écran doit montrer où faire le geste");
      if (/[{}]/.test(s.text.replace(/\{(clients|couts)\}/g, ""))) error(s.id, "seuls {clients} et {couts} sont remplacés");
      for (const id of [s.recipe_id, s.until.type === "recipe" || s.until.type === "price" ? s.until.recipe_id : null]) if (id && !scenarioById.get(s.scenario_id ?? "")?.recipes.includes(id)) error(s.id, `article « ${id} » : absent de ce scénario`);
      const asked = s.until.type === "order" || s.until.type === "enough" ? s.until.ingredient_id : null, offered = scenarios.find((x) => x.scenario.id === s.scenario_id)?.scenario.recipes.flatMap((r) => shelf.recipes.get(r)?.stock_ingredients.map((q) => q.ingredient_id) ?? []) ?? [];
      for (const id of [s.ingredient_id, asked]) if (id && !offered.includes(id)) error(s.id, `ingrédient « ${id} » : ne sert pas dans ce scénario`);
      if ((s.target === "ingredient") !== (s.ingredient_id != null)) error(s.id, "ingredient_id va avec target = ingredient");
      for (const [, term] of s.text.matchAll(/\[\[([^|\]]*)/g)) known(termById, term!, "mot du lexique", error, s.id);
    }
  }
  { // Recettes
    const error = report("error", "recipes.json");
    for (const r of recipes) {
      const found = r.stock_ingredients.map((q) => known(shelf.ingredients, q.ingredient_id, "ingrédient", error, r.id));
      if (new Set(r.stock_ingredients.map((q) => q.ingredient_id)).size < r.stock_ingredients.length) error(r.id, "le même ingrédient est cité deux fois");
      if (found.includes(false)) continue;
      const cost = portionCost(r, (id) => shelf.ingredients.get(id)!.pack_cost, shelf);
      if (Math.abs(cost - r.base_cost) > 1e-6) error(r.id, `base_cost vaut ${r.base_cost} mais les ingrédients coûtent ${Number(cost.toFixed(4))}`);
      if (r.suggested_price <= r.base_cost) error(r.id, "vendu à perte : suggested_price doit dépasser base_cost");
      if (Math.abs(r.suggested_price / rules.prices.step - Math.round(r.suggested_price / rules.prices.step)) > 1e-6) error(r.id, `suggested_price n'est pas un multiple de ${eur(rules.prices.step)}`);
    }
    for (const i of ingredients) if (!recipes.some((r) => r.stock_ingredients.some((q) => q.ingredient_id === i.id))) report("warning", "ingredients.json")(i.id, "aucune recette ne l'utilise");
  }
  for (const x of decor.items) {
    const error = report("error", "decor.json");
    if (x.legacy_unlock_id) known(achievementById, x.legacy_unlock_id, "succès", error, x.id);
    for (const e of [x.effect, ...x.more_effects]) if (Math.sign(e.value) !== GOOD_SIGN[e.type]) error(x.id, `${e.type} ${e.value} serait une dégradation`);
    if (!x.price) error(x.id, "un objet a un prix");
  }
  { // Équipe
    const error = report("error", "staff.json");
    for (const p of staff) p.levels.forEach((l, k) => {
      if ((k === 0) !== (l.training_days_cost === 0)) error(p.id, "seul le premier niveau est gratuit");
      if (k && l.wage_percent < p.levels[k - 1]!.wage_percent) error(p.id, "le salaire baisse après une formation");
      for (const x of l.effects) if (Math.sign(x.value) !== GOOD_SIGN[x.type]) error(p.id, `${x.type} ${x.value} serait une dégradation`);
    });
  }
  { // Histoires
    const error = report("error", "story.json");
    for (const t of story.threads) { known(people, t.icon, "personnage", error, t.id); if (!story.scenes.some((x) => x.thread_id === t.id && x.choices.every((c) => c.ending))) error(t.id, "ce fil n'a pas de dernière scène"); if (!scenarios.some(({ scenario: s }) => s.threads.includes(t.id))) error(t.id, "aucun scénario ne raconte ce fil"); }
    for (const x of story.scenes) {
      known(threadById, x.thread_id, "fil", error, x.id);
      for (const id of x.after) if (known(sceneById, id, "scène", error, x.id) && (sceneById.get(id)!.thread_id !== x.thread_id || sceneById.get(id)!.from_percent >= x.from_percent)) error(x.id, `« ${id} » doit être une scène plus ancienne du même fil`);
      if (x.needs && known(sceneById, x.needs.scene_id, "scène", error, x.id) && x.needs.choices.some((c) => !sceneById.get(x.needs!.scene_id)!.choices[c])) error(x.id, "needs cite un choix qui n'existe pas");
      if (x.choices.every((c) => c.cash < 0)) error(x.id, "tous les choix coûtent de l'argent : le joueur pourrait rester bloqué");
      if (x.choices.some((c) => c.ending) && !x.choices.every((c) => c.ending)) error(x.id, "certains choix terminent le fil, d'autres non");
      for (const c of x.choices) if (c.event_id) known(eventById, c.event_id, "évènement", error, x.id);
      for (const l of [...x.lines, ...x.choices.flatMap((c) => c.reply)]) if (l.who !== "narrateur" && known(people, l.who, "personnage", error, x.id) && !people.get(l.who)!.moods.includes(l.mood)) error(x.id, `${l.who} n'a pas de visage « ${l.mood} »`);
    }
    const speak = (where: string, lines: readonly { who: string; mood: string; text: string }[]) => { for (const l of lines) {
      if (l.who !== "narrateur" && !staffById.has(l.who) && known(people, l.who, "personnage", error, where) && !people.get(l.who)!.moods.includes(l.mood as never)) error(where, `${l.who} n'a pas de visage « ${l.mood} »`);
      if (/[{}]/.test(l.text.replace(/\{(cafe|jours|clients)\}/g, ""))) error(where, "seuls {cafe}, {jours} et {clients} sont remplacés");
    } };
    const { party: p } = story; speak("party", [...p.opening, ...p.team, ...Object.values(p.ranks).flat(), ...p.closing, ...p.free]);
    for (const l of p.team) known(staffById, l.who, "personne", error, "party.team"); for (const x of staff) if (!p.team.some((l) => l.who === x.id)) error("party.team", `« ${x.id} » n'a rien à dire`);
    for (const t of story.threads) speak(t.id, t.finale.lines); for (const x of story.scenes) for (const c of x.choices) { if (!c.ending !== !c.finale) error(x.id, "un choix qui termine le fil a une fin (ending) et un mot pour la soirée (finale)"); if (c.finale) speak(x.id, c.finale.lines); }
    for (const x of [...story.scenes, ...story.threads, ...story.threads.map((t) => ({ id: t.id, seats: t.finale.seats })), ...story.scenes.flatMap((x) => x.choices.flatMap((c) => (c.finale ? [{ id: x.id, seats: c.finale.seats }] : [])))]) { const at = x.seats.map((p) => `${p.table}${p.side}`); if (new Set(at).size < at.length) error(x.id, "deux personnes sur la même chaise"); for (const p of x.seats) known(people, p.who, "personnage", error, x.id); }
  }
  for (const u of upgrades) for (const x of u.more_effects) if (Math.sign(x.value) !== GOOD_SIGN[x.type]) report("error", "upgrades.json")(u.id, `${x.type} ${x.value} serait une dégradation`);
  for (const u of upgrades) if (Math.sign(u.effect_value) !== GOOD_SIGN[u.effect_type]) report("error", "upgrades.json")(u.id, `avec ${u.effect_type}, effect_value ${u.effect_value} serait une dégradation`);
  for (const e of events) for (const m of e.modifiers) if ("ingredient_id" in m) known(shelf.ingredients, m.ingredient_id, "ingrédient", report("error", "events.json"), e.id);
  for (const a of achievements) {
    const error = report("error", "achievements.json");
    if (a.when.scope === "day" && a.when.event_id) {
      const id = a.when.event_id;
      if (known(eventById, id, "évènement", error, a.id) && !scenarios.some(({ scenario: s }) => s.events.pool.includes(id) || s.events.scripted.some((x) => x.event_id === id))) error(a.id, `impossible à obtenir : aucun scénario n'utilise l'évènement « ${id} »`);
    }
    if (a.when.scope === "run" && a.when.scenario_id) known(scenarioById, a.when.scenario_id, "scénario", error, a.id);
    if (a.when.scope === "audit") {
      const id = a.when.audit_id;
      if (known(auditById, id, "audit", error, a.id) && !scenarios.some(({ scenario: s }) => s.audits.includes(id))) error(a.id, `impossible à obtenir : aucun scénario n'utilise l'audit « ${id} »`);
    }
  }
  for (const a of audits) {
    const error = report("error", "audits.json"), keys = [...a.givens.map((g) => g.key), ...Object.keys(a.params)];
    for (const t of a.terms) known(termById, t, "mot du lexique", error, a.id);
    if (new Set(keys).size < keys.length) error(a.id, "deux données portent le même nom");
    const cited = [a.answer.calc, a.situation, a.question, ...a.explanation, ...a.mistakes.flatMap((m) => [m.calc, m.feedback])].join(" ");
    for (const k of keys) if (!new RegExp(`\\b${k}\\b`).test(cited)) error(a.id, `la donnée « ${k} » ne sert nulle part`);
    if (!scenarios.some(({ scenario: s }) => s.audits.includes(a.id))) report("warning", "audits.json")(a.id, "aucun scénario ne l'utilise");
  }

  for (const { file, scenario: s } of scenarios) if (s.path) { // Le chemin
    const error = report("error", file), { path } = s, recipes = [...path.recipes, ...path.steps.flatMap((x) => x.reward.recipes)], features = [...path.features, ...path.steps.flatMap((x) => x.reward.features)], open = new Set(path.recipes); let last = 0, people = path.customers_percent;
    if ([...recipes].sort().join() !== [...s.recipes].sort().join()) error("path", "chaque article du scénario doit s'ouvrir une fois, et une seule");
    if (new Set(features).size < features.length) error("path", "la même chose s'ouvre deux fois");
    if (!s.prologue && features.length < FEATURES.length) error("path", `ne s'ouvre jamais : ${FEATURES.filter((f) => !features.includes(f)).join(", ")}`);
    index(path.steps, file);
    for (const x of path.steps) {
      if (x.latest_day <= last) error(x.id, "chaque étape doit finir après la précédente"); last = x.latest_day;
      if (x.latest_day >= s.duration_days && !s.prologue) error(x.id, "s'ouvre après la fin du scénario");
      if (x.goal.recipe_id && !open.has(x.goal.recipe_id)) error(x.id, `« ${x.goal.recipe_id} » n'est pas encore à la carte`);
      if (x.reward.customers_percent < people) error(x.id, "une récompense ne fait pas fuir les clients"); people = x.reward.customers_percent;
      if (x.reward.recipes.length && x.latest_day % s.delivery.every_days) error(x.id, "un nouvel article s'ouvre un jour de livraison");
      for (const id of x.reward.recipes) open.add(id);
    }
  }
  for (const { file, scenario: s } of scenarios) for (const p of s.packs) known(shelf.ingredients, p.ingredient_id, "ingrédient", report("error", file), "packs");
  { // Chaque café commence par son kiosque, et chaque kiosque mène à un café
    const error = report("error", "scenarios/"), kiosks = scenarios.map((x) => x.scenario).filter((s) => s.prologue);
    for (const k of kiosks) {
      const to = scenarioById.get(k.prologue!.leads_to), from = k.prologue!.guide_from;
      if (!to || to.prologue) error(k.id, `leads_to : « ${k.prologue!.leads_to} » n'est pas un café`);
      if (k.place !== "kiosque") error(k.id, "un kiosque se joue au kiosque");
      if (from != null && (!scenarioById.get(from)?.prologue || scenarioById.get(from)!.prologue!.guide_from != null || from === k.id)) error(k.id, `guide_from : « ${from} » n'est pas un kiosque avec ses propres conseils`);
    }
    for (const { scenario: s } of scenarios) if (!s.prologue && kiosks.filter((k) => k.prologue!.leads_to === s.id).length !== 1) error(s.id, "il faut un kiosque, et un seul, pour commencer cette histoire");
  }
  for (const { scenario: s } of scenarios) if (s.prologue) for (const l of [...s.prologue.welcome, ...s.prologue.farewell]) if (l.who !== "narrateur" && known(people, l.who, "personnage", report("error", "scenarios/"), s.id) && !people.get(l.who)!.moods.includes(l.mood)) report("error", "scenarios/")(s.id, `${l.who} n'a pas de visage « ${l.mood} »`);

  const catalogOk = !problems.some((p) => p.level === "error");
  const catalog = shelf;
  for (const { file, scenario: s } of scenarios) {
    const shelf = shelfFor(catalog, s), error = report("error", file), warn = report("warning", file);
    if (!new RegExp(`/scenario-\\d{2}-${s.id}\\.json$`).test(file)) error("id", `« ${s.id} » ne correspond pas au nom du fichier`);
    const before = problems.length;
    for (const [where, ids] of [["starting_stock", s.starting_stock.map((x) => x.ingredient_id)], ["delivery.daily_ingredients", s.delivery.daily_ingredients], ["cost_changes", s.cost_changes.flatMap((c) => (c.ingredients === "all" ? [] : c.ingredients))]] as const)
      for (const id of ids) known(shelf.ingredients, id, "ingrédient", error, where);
    for (const id of s.recipes) if (known(shelf.recipes, id, "recette", error, "recipes") && shelf.recipes.get(id)!.min_level > s.level) error("recipes", `« ${id} » est réservée au niveau ${shelf.recipes.get(id)!.min_level} et plus`);
    for (const id of s.upgrades) known(upgradeById, id, "amélioration", error, "upgrades");
    for (const x of s.staff) known(staffById, x.id, "personne", error, "staff");
    for (const id of s.threads) known(threadById, id, "fil", error, "threads");
    for (const id of [...s.events.pool, ...s.events.scripted.map((x) => x.event_id)]) known(eventById, id, "évènement", error, "events");
    for (const id of s.audits) if (known(auditById, id, "audit", error, "audits") && auditById.get(id)!.min_level > s.level) error("audits", `« ${id} » est réservé au niveau ${auditById.get(id)!.min_level} et plus`);

    for (const day of [...s.audit_days, ...s.events.scripted.map((x) => x.day), ...s.cost_changes.map((c) => c.day)]) if (day > s.duration_days) error("jours", `le jour ${day} n'existe pas : le scénario dure ${s.duration_days} jours`);
    if (s.audit_days.length && !s.audits.some((id) => auditById.get(id)?.trigger.type === "milestone")) error("audits", "des jours d'audit sont prévus, mais aucun audit de type milestone");
    const share = s.service.slots.reduce((t, x) => t + x.customers_percent, 0);
    if (Math.abs(share - 100) > 1e-6) error("service.slots", `les parts de clients font ${share} % au lieu de 100 %`);
    s.service.slots.forEach((x, i) => {
      if (minutes(x.to) <= minutes(x.from)) error(`service.slots.${x.id}`, "se termine avant de commencer");
      if (i && minutes(x.from) < minutes(s.service.slots[i - 1]!.to)) error(`service.slots.${x.id}`, "commence avant la fin du créneau précédent");
    });
    if (s.starting_reputation > rules.reputation.max) error("starting_reputation", `dépasse le maximum (${rules.reputation.max})`);
    const { S, A, B } = s.ranks;
    for (const [hi, lo, name] of [[S, A, "S et A"], [A, B, "A et B"]] as const) if (hi.min_net_profit <= lo.min_net_profit || hi.min_satisfaction_percent < lo.min_satisfaction_percent || hi.max_waste_percent > lo.max_waste_percent) error("ranks", `les rangs ${name} sont dans le mauvais ordre`);
    if (!catalogOk || problems.length > before) continue; // la suite calcule : il lui faut des données cohérentes

    // Un ingrédient livré tous les n jours doit se garder n jours, sinon l'article manque un jour sur deux.
    for (const id of new Set(s.recipes.flatMap((r) => shelf.recipes.get(r)!.stock_ingredients.map((q) => q.ingredient_id))))
      if (!s.delivery.daily_ingredients.includes(id) && shelf.ingredients.get(id)!.shelf_life_days < s.delivery.every_days) error("delivery", `« ${id} » se périme avant la livraison suivante`);

    if (s.prologue) continue; // quelques jours sans loyer : rien à équilibrer
    // Équilibre
    const worst = worstStart(s, shelf, SURVIVAL_DAYS);
    if (worst.left < 0) error("starting_cash", `insuffisant : ${SURVIVAL_DAYS} jours sans aucun client coûtent ${eur(worst.fixed)} de coûts fixes et ${eur(worst.stock)} de stock, il manque ${eur(-worst.left)}`);
    const first = estimateDay(s, shelf), best = bestRatio(s, shelf), bestTotal = estimateRun(s, shelf, best);
    if (first.profit <= 0) error("équilibre", `aux prix habituels, une journée moyenne perd ${eur(-first.profit)}`);
    const growth = s.upgrades.some((id) => upgradeById.get(id)?.kind === "extension") ? 1.5 : 1; // agrandir et engager rapporte plus que cette estimation, faite sans rien acheter
    if (bestTotal * growth < A.min_net_profit) error("ranks.A", `${A.min_net_profit} € semble hors d'atteinte : même aux meilleurs prix, le scénario rapporte environ ${Math.round(bestTotal)} €`);
    if (S.min_net_profit > bestTotal * growth * 1.7) warn("ranks.S", `${S.min_net_profit} € est très haut (environ ${Math.round(bestTotal)} € aux meilleurs prix)`);

    // Chaque audit doit donner une question juste avec des données vraisemblables
    for (const id of s.audits) {
      try {
        const audit = auditById.get(id)!, { facts, names } = sampleFacts(s, shelf, audit.focus), q = fillAudit(audit, facts, names);
        if (!(q.answer.value > 0)) error(`audit ${id}`, `sur une journée type, la réponse vaut ${q.answer.value}`);
        for (const m of q.mistakes) if (looksLike(q.answer.value, m.value)) warn(`audit ${id}`, `sur une journée type, une erreur fréquente donne la bonne réponse (${m.value})`);
      } catch (e) { error(`audit ${id}`, (e as Error).message); }
    }
  }
  const content = problems.some((p) => p.level === "error") ? null : { ingredients, recipes, upgrades, events, audits, achievements, glossary, rules, guide, staff, story, decor, radio, scenarios: scenarios.map((s) => s.scenario) };
  return { content, shelf: content && shelf, problems };
}

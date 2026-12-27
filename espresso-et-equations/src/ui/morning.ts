// Le matin : la carte, la réserve, les améliorations, le carnet, et le comptoir du bas avec le bouton pour ouvrir.
import { forecast, ledger, nextDelivery, pantry, priceNews, rankGoals, salesByItem, weekOf } from "../engine/dashboard.ts";
import type { Feature, Tab, Upgrade } from "../schemas/index.ts";
import type { PathGoal } from "../engine/path.ts";
import type { App } from "./app.ts";
import { cashChart, revenueChart, salesChart } from "./charts.ts";
import { decorPanel } from "./decor.ts";
import { effectList, ordersBox, teamPanel } from "./team.ts";
import { amount, change, count, eur, h, int, percent, pic, plural, price, signed, word } from "./dom.ts";

const term = (app: App, id: string, label: string) => word(id, label, app.term);
/** Un bouton + ou − : un appui, ou un appui long qui accélère */
export function step(app: App, key: string, sign: "+" | "−", label: string, disabled: boolean, act: () => void, cls = "") {
  let timer = 0, held = false;
  const find = () => document.querySelector<HTMLButtonElement>(`[data-key="${key}"]`), stop = () => { clearTimeout(timer); removeEventListener("pointerup", stop); removeEventListener("pointercancel", stop); };
  const again = (wait: number) => { const b = find(); if (!b || b.disabled) return stop(); held = true; act(); timer = window.setTimeout(() => again(Math.max(45, wait * 0.85)), wait); };
  return h("button", { type: "button", class: `step ${cls}`, "data-key": key, "aria-label": label, disabled, on: {
    pointerdown: (e: PointerEvent) => { if (e.button) return; held = false; timer = window.setTimeout(() => again(140), 420); addEventListener("pointerup", stop); addEventListener("pointercancel", stop); },
    click: () => { if (!held) { app.audio.play("click"); act(); } held = false; }, contextmenu: (e: Event) => e.preventDefault() } }, sign);
}

/** Le texte de l'objectif : « Vends 8 espressos » */
export const goalText = (g: Pick<PathGoal, "step" | "value">) => g.step.title.replace("{n}", int(g.value));
/** Où en est l'objectif : dans la poutre du haut, le matin comme pendant la journée */
export function goalLine(el: HTMLElement, g: PathGoal, so: { now: number; percent: number }) {
  const unit = { sold: int, day_profit: eur, day_served_percent: (n: number) => percent(n) }[g.step.goal.metric], done = Math.max(0, so.now);
  el.replaceChildren(pic(g.step.reward.icon, "goal-gift"), h("span", { class: "goal-text" }, h("strong", null, goalText(g))), h("small", { class: "goal-now" }, `${unit(g.step.goal.metric === "sold" ? done : Math.round(done))} / ${unit(g.value)}`), h("span", { class: "goal-bar" }, h("i", { style: `width:${Math.max(0, so.percent)}%` })));
}
export function hud(app: App): HTMLElement[] {
  const { engine, save, phase } = app, run = phase === "service" && app.before ? app.before : app.run, sc = engine.scenarioOf(run), day = phase === "morning" || phase === "service" ? run.day : app.last.day;
  const week = weekOf(engine, run, day), sum = engine.summarize(run), net = week ? week.profit : sum.rankProfit, counted = !week && sum.rankProfit < sum.netProfit, top = sc.ranks.S.min_net_profit, goal = rankGoals(engine, run).findLast((g) => !g.profitOk), { cash, reputation } = run, width = (n: number) => `${Math.max(0, Math.min(100, (n / top) * 100))}%`;
  const path = engine.goalOf(run), aim = path && h("button", { type: "button", class: "hud-goal path", "data-guide": "goal", "aria-label": `Objectif : ${goalText(path)}. Voir la suite`, on: { click: () => app.dialogs.goals() } }); if (aim) goalLine(aim, path, path);
  const icon = (name: string, label: string, act: () => void, guide?: string) => h("button", { type: "button", class: "hud-btn", "data-guide": guide, "aria-label": label, title: label, on: { click: act } }, pic(name));
  return [
    h("div", { class: "hud-day" }, pic("calendrier"), h("div", null, h("strong", null, engine.openingDay(run, day).name), h("span", null, week ? `Jour ${day}, mode libre` : `Jour ${day} sur ${sc.duration_days}`))),
    h("div", { class: `hud-stat${cash < 0 ? " bad" : ""}`, title: "Ta trésorerie : l'argent en caisse" }, pic("pieces"), h("div", null, h("span", null, "Caisse"), h("strong", { "data-stat": "cash" }, eur(cash)))),
    app.revealed("reputation") && h("div", { class: "hud-stat", title: "Ta réputation, sur 100" }, pic("reputation"), h("div", null, h("span", null, "Réputation"), h("strong", null, int(reputation), h("small", null, " / 100")))),
    week ? h("button", { type: "button", class: "hud-goal", "aria-label": `Semaine ${week.number} : ${eur(net)} de bénéfice. Voir le record`, on: { click: () => app.dialogs.goals() } },
      h("span", { class: "goal-text" }, `Semaine ${week.number} : `, h("strong", null, eur(net)), h("small", null, week.best == null ? ` · jour ${week.played} sur ${week.length}` : ` · record ${eur(week.best)}`)),
      h("span", { class: "goal-bar" }, h("i", { class: net < 0 ? "bad" : "", style: `width:${week.best && week.best > 0 ? Math.min(100, Math.abs(net / week.best) * 100) : (week.played / week.length) * 100}%` })))
    : aim ? aim : !sc.prologue && h("button", { type: "button", class: "hud-goal", "aria-label": `Objectif : ${eur(net)} de bénéfice sur ${eur(top)} pour le rang S. Voir les objectifs`, on: { click: () => app.dialogs.goals() } },
      h("span", { class: "goal-text" }, counted ? "Compté pour le rang " : "Bénéfice ", h("strong", null, eur(net)), goal && h("small", null, ` · rang ${goal.rank} à ${eur(goal.profit)}`)),
      h("span", { class: "goal-bar" }, h("i", { class: net < 0 ? "bad" : "", style: `width:${width(Math.abs(net))}` }), (["B", "A", "S"] as const).map((r) => h("b", { style: `left:${width(sc.ranks[r].min_net_profit)}`, class: net >= sc.ranks[r].min_net_profit ? "ok" : "" }, r)))),
    h("nav", { class: "hud-nav", "aria-label": "Menu" }, icon(save.settings.muted ? "muet" : "radio", "La radio et le son", () => app.dialogs.radio(), "radio"), sc.threads.length > 0 && icon("histoires", "Le carnet de rencontres", () => app.dialogs.stories()), icon("lexique", "Lexique", () => app.dialogs.lexicon()), icon("reglages", "Pause et réglages (Échap)", () => app.dialogs.settings())),
  ].filter((x) => !!x);
}

export function news(app: App): HTMLElement {
  const { engine, run } = app, today = engine.eventsOn(run), soon = engine.announced(run), costs = priceNews(engine, run), wait = nextDelivery(engine, run), sc = engine.scenarioOf(run);
  const items = [
    ...today.map((e) => ({ icon: `ev-${e.id}`, when: "Aujourd'hui", title: e.title, text: e.description, tone: e.tone as string })),
    ...costs.map((c) => ({ icon: c.percent > 0 ? "ev-cafe_plus_cher" : "benefice", when: "Fournisseurs", title: c.title, text: c.text, tone: c.percent > 0 ? "bad" : "good" })),
    ...soon.map((e) => ({ icon: `ev-${e.event.id}`, when: e.inDays === 1 ? "Demain" : `Dans ${e.inDays} jours`, title: e.event.title, text: e.event.description, tone: "soon" })),
    ...(sc.delivery.every_days > 1 ? [{ icon: "livraison", when: "Livraison", title: wait ? `Le camion passe dans ${plural(wait, "jour")}` : `Le camion est là, retour dans ${plural(sc.delivery.every_days, "jour")}`, text: "", tone: "" }] : []),
  ];
  const all = items.length ? items : [{ icon: "journal", when: "Aujourd'hui", title: "Journée tranquille", text: "Rien de spécial dans le quartier.", tone: "" }], first = all[0]!;
  return h("section", { class: "news", "data-guide": "news", "aria-label": "Le journal du matin" },
    h("button", { type: "button", class: "news-strip", on: { click: () => app.dialogs.open("journal", "Le journal du matin", h("ul", { class: "news-list" }, all.map(newsItem))) } }, pic(first.icon), h("span", null, h("small", null, first.when), first.title), all.length > 1 && h("em", null, `+${all.length - 1}`)),
    h("div", { class: "news-paper" }, h("h2", null, "Le Matin"), h("ul", { class: "news-list" }, all.slice(0, 3).map(newsItem))));
}
const newsItem = (n: { icon: string; when: string; title: string; text: string; tone: string }) => h("li", { class: n.tone }, pic(n.icon), h("div", null, h("small", null, n.when), h("strong", null, n.title), n.text && h("p", null, n.text)));

export const TABS: { id: Tab; icon: string; name: string }[] = [{ id: "menu", icon: "carte", name: "Carte" }, { id: "pantry", icon: "reserve", name: "Réserve" }, { id: "shop", icon: "ameliorations", name: "Travaux" }, { id: "team", icon: "equipe", name: "Équipe" }, { id: "decor", icon: "deco", name: "Déco" }, { id: "ledger", icon: "carnet", name: "Carnet" }];
export function desk(app: App): HTMLElement[] {
  const { engine, run, draft, tab } = app, q = engine.quote(run, draft), people = forecast(engine, run, draft), list = app.tabs(), sees = (f: Feature) => app.revealed(f), urgent = pantry(engine, run, draft).filter((r) => r.stock <= 0 && !r.packs && r.delivers).length;
  const panel = { menu: menuPanel, pantry: pantryPanel, shop: shopPanel, team: teamPanel, decor: decorPanel, ledger: ledgerPanel }[tab](app), late = q.breakEven == null || q.breakEven > people;
  return [
    list.length > 1 && h("div", { class: "tabs", role: "tablist", "aria-label": "Préparer la journée" }, list.map((t) => h("button", { type: "button", role: "tab", id: `tab-${t.id}`, "aria-selected": t.id === tab, "aria-controls": "panel", "data-guide": `tab_${t.id}`, "data-key": `tab-${t.id}`, tabindex: t.id === tab ? 0 : -1, class: t.id === tab ? "on" : "",
      on: { click: () => app.setTab(t.id), keydown: (e: KeyboardEvent) => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (d) { const to = list[(list.indexOf(t) + d + list.length) % list.length]!; app.setTab(to.id); document.getElementById(`tab-${to.id}`)?.focus(); } } } },
      pic(t.icon), h("span", null, t.name), t.id === "pantry" && urgent > 0 && h("em", { title: `${plural(urgent, "ingrédient")} à zéro` }, urgent)))),
    h("div", { class: `desk-scroll panel panel-${tab}`, id: "panel", role: "tabpanel", "aria-labelledby": `tab-${tab}`, tabindex: -1 }, panel),
    h("footer", { class: "till" },
      sees("forecast") && h("div", { class: "till-row" },
        h("div", { "data-guide": "forecast" }, pic("clients"), h("span", null, "Clients", h("i", null, " attendus")), h("b", null, `≈ ${int(people)}`)),
        sees("break_even") && h("div", { "data-guide": "break_even", class: late ? "warn" : "ok" }, pic("seuil"), h("span", null, term(app, "seuil_rentabilite", "Seuil"), h("i", null, ` pour ${eur(q.fixedCosts)}`)), h("b", null, q.breakEven == null ? "jamais" : plural(q.breakEven, "vente"))),
        h("div", { "data-guide": "till", class: q.cashAfter < 0 ? "warn" : "" }, pic("caisse"), q.ordersCost + q.upgradesCost > 0 ? h("span", null, h("i", null, "Achats : "), `${eur(-q.ordersCost - q.upgradesCost)}`) : h("span", null, "Aucun achat"), h("b", null, h("small", null, "Reste "), eur(q.cashAfter)))),
      h("button", { type: "button", class: "btn vert open", "data-guide": "open", "data-key": "open", on: { click: () => void app.open() } }, "Ouvrir", h("i", null, app.small() ? "\u00a0le kiosque" : "\u00a0le café"))),
  ].filter((x) => !!x);
}

function menuPanel(app: App): HTMLElement {
  const { engine, run, draft } = app, q = engine.quote(run, draft), sc = engine.scenarioOf(run), last = run.history.at(-1), promo = app.revealed("promo"), left = sc.promotions.max_products - draft.discounts.length, free = app.revealed("price"), rates = app.revealed("rates");
  return h("div", { class: "board" }, h("header", null, h("h2", null, "La carte du jour"), h("p", null, term(app, "marge_unitaire", "Marge"), " = prix de vente − coût des ingrédients")),
    h("ul", { class: "items" }, q.items.map((i, n) => {
      const { recipe: r } = i, secret = app.secret(r.id), full = draft.prices[r.id]!, { min, max, step: by } = engine.priceBounds(r), off = !i.onMenu, disc = draft.discounts.find((x) => x.recipe_id === r.id)?.percent ?? 0, y = last?.items[r.id];
      const set = (to: number) => app.choose((d) => { d.prices[r.id] = Math.min(max, Math.max(min, Number(to.toFixed(2)))); }), share = Math.max(0, Math.min(100, i.marginRate));
      const options = [0, ...sc.promotions.discounts_percent], nextDiscount = () => app.choose((d) => { const to = options[(options.indexOf(disc) + 1) % options.length]!; d.discounts = d.discounts.filter((x) => x.recipe_id !== r.id); if (to) d.discounts.push({ recipe_id: r.id, percent: to }); });
      return h("li", { class: `item${off ? " off" : ""}`, "data-guide": n ? null : "first_item", "data-item": r.id },
        !free ? h("div", { class: "item-pic" }, pic(r.id)) : h("button", { type: "button", class: "item-pic", "data-key": `menu-${r.id}`, "aria-pressed": !off, "aria-label": off ? `Remettre ${r.name} à la carte` : `Retirer ${r.name} de la carte`, title: off ? "Remettre à la carte" : "Retirer de la carte", on: { click: () => { app.audio.play("click"); app.choose((d) => { d.off_menu = off ? d.off_menu.filter((x) => x !== r.id) : [...d.off_menu, r.id]; }); } } }, pic(r.id), h("i", null, off ? "+" : "×")),
        h("div", { class: "item-name" }, h("strong", null, r.name), h("small", null, off ? "Retiré de la carte" : y ? [`Hier : ${plural(y.sold, "vendu")}`, y.wanted > y.sold && h("em", null, ` sur ${y.wanted} voulus`)] : ["Popularité ", h("span", { class: "dots", "aria-label": `${Math.min(5, Math.round(r.appeal_weight))} sur 5` }, "●".repeat(Math.min(5, Math.round(r.appeal_weight))))])),
        !free ? h("div", { class: "item-price fixed" }, h("output", null, price(i.price))) : h("div", { class: "item-price", "data-guide": n ? null : "first_price" }, step(app, `less-${r.id}`, "−", `Baisser le prix de ${r.name}`, full <= min || off, () => set(app.draft.prices[r.id]! - by)), h("output", null, disc > 0 && h("s", null, price(full)), price(i.price)), step(app, `more-${r.id}`, "+", `Augmenter le prix de ${r.name}`, full >= max || off, () => set(app.draft.prices[r.id]! + by))),
        h("div", { class: "item-low" }, secret ? h("p", { class: "item-secret" }, "Combien coûte-t-il à préparer ?") : h("div", { class: `item-margin${i.margin <= 0 ? " bad" : ""}`, "aria-label": `Coût ${eur(i.cost)}, marge ${eur(i.margin)}, taux de marge ${percent(i.marginRate)}` },
          h("span", { class: "split" }, h("i", { style: `width:${100 - share}%` }), h("b", { style: `width:${share}%` })), h("span", { class: "split-text" }, h("span", null, `Coût ${price(i.cost)}`), h("strong", null, `Marge ${price(i.margin)}`), rates && h("span", { class: "rate" }, percent(i.marginRate)))),
        promo && h("button", { type: "button", class: `promo${disc ? " on" : ""}`, "data-guide": n ? null : "first_promo", "data-key": `promo-${r.id}`, disabled: off || (!disc && left <= 0), "aria-label": disc ? `Remise de ${percent(disc)} sur ${r.name}. Changer` : `Faire une remise sur ${r.name}`, title: !disc && left <= 0 ? `Au plus ${plural(sc.promotions.max_products, "remise")} à la fois` : "", on: { click: () => { app.audio.play("click"); nextDiscount(); } } }, disc ? `−${percent(disc)}` : "Remise")));
    })),
    rates && h("p", { class: "board-foot" }, "En pourcentage : ton ", term(app, "taux_marge", "taux de marge"), ", la part du prix que tu gardes."));
}

function pantryPanel(app: App): HTMLElement {
  const { engine, run, draft } = app, rows = pantry(engine, run, draft), q = engine.quote(run, draft), wait = nextDelivery(engine, run), order = (id: string, n: number) => app.order((d) => { if (n > 0) d.orders[id] = n; else delete d.orders[id]; });
  return h("div", { class: "store" },
    h("section", { class: "serve", "aria-label": "Ce que tu peux servir aujourd'hui" }, h("h2", null, "Avec ta réserve et tes commandes, tu peux servir jusqu'à :"), h("ul", null, q.items.filter((i) => i.onMenu).map((i) => h("li", { class: i.servings ? "" : "none", title: i.recipe.name }, pic(i.recipe.id, "", i.recipe.name), h("b", null, int(i.servings)))))),
    engine.can(engine.setupAfter(run, draft), "orders") && ordersBox(app),
    wait > 0 && h("p", { class: "note" }, pic("livraison"), `Prochaine grande livraison dans ${plural(wait, "jour")}.`),
    h("ul", { class: "goods" }, rows.map((r) => {
      const i = r.ingredient, empty = r.stock <= 0, short = `${i.name}, ${i.pack_name}`;
      return h("li", { class: `good${empty && !r.packs ? " empty" : ""}`, "data-ingredient": i.id }, pic(`ing-${i.id}`),
        h("div", { class: "good-name" }, h("strong", null, i.name), h("small", null, `${i.pack_name[0]!.toUpperCase()}${i.pack_name.slice(1)} · se garde ${plural(r.keeps, "jour")}`), h("small", { class: "uses" }, r.uses.map((u) => h("span", { title: `${count(u.quantity, i.unit)} pour : ${u.recipe.name}` }, pic(u.recipe.id, "", u.recipe.name), amount(u.quantity, i.unit))))),
        h("div", { class: "good-stock" }, h("b", null, empty ? "Vide" : amount(r.stock, i.unit)), r.lastChance > 0 && h("em", null, `${amount(r.lastChance, i.unit)} à vendre aujourd'hui`), r.usedYesterday != null && h("small", null, `Hier : ${amount(r.usedYesterday, i.unit)}`)),
        h("div", { class: "good-buy" }, r.delivers ? [h("span", { class: "good-cost" }, eur(r.packCost), h("small", null, " le lot"), r.change !== 0 && h("em", { class: r.change > 0 ? "up" : "down" }, change(r.change))),
          h("div", { class: "packs" }, step(app, `minus-${i.id}`, "−", `Un lot de moins : ${short}`, !r.packs, () => order(i.id, (app.draft.orders[i.id] ?? 0) - 1)), h("output", { "aria-label": `${r.packs} lots commandés` }, r.packs), step(app, `plus-${i.id}`, "+", `Un lot de plus : ${short}`, r.packs >= r.maxPacks, () => order(i.id, (app.draft.orders[i.id] ?? 0) + 1))),
          Number.isFinite(r.maxPacks) && h("small", { class: "limit" }, `${plural(r.maxPacks, "lot")} au plus`)] : h("span", { class: "closed" }, "Pas livré aujourd'hui")));
    })));
}

function shopPanel(app: App): HTMLElement {
  const { engine, run, draft } = app, ids = engine.scenarioOf(run).upgrades, all = ids.map((id) => engine.content.upgrades.find((u) => u.id === id)!);
  const card = (u: Upgrade) => {
    const owned = run.upgrades.includes(u.id), chosen = draft.buy_upgrades.includes(u.id), tryIt = { ...draft, buy_upgrades: [...draft.buy_upgrades, u.id] }, can = owned || chosen || !engine.checkDecisions(run, tryIt).length, big = u.kind === "extension";
    return h("li", { class: `upgrade${big ? " big" : ""}${owned ? " owned" : chosen ? " chosen" : ""}` }, pic(`am-${u.id}`), h("div", { class: "upgrade-text" }, h("strong", null, u.name), h("p", null, u.description), h("p", { class: "gain" }, effectList([{ type: u.effect_type, value: u.effect_value }, ...u.more_effects]), u.daily_fixed_cost_delta > 0 && h("span", null, ` · ${eur(u.daily_fixed_cost_delta)} de plus par jour`))),
      h("div", { class: "upgrade-buy" }, owned ? h("span", { class: "tag ok" }, big ? "Ouverte" : "En service") : [h("b", null, eur(u.cost)), h("button", { type: "button", class: `btn small ${chosen ? "creme" : "cuivre"}`, "data-key": `buy-${u.id}`, disabled: !can, on: { click: () => app.buy(u.id) } }, chosen ? "Annuler" : !can ? "Trop cher" : big ? "Construire" : "Acheter")]));
  };
  const group = (title: string, list: Upgrade[]) => list.length > 0 && [h("h3", null, title), h("ul", null, list.map(card))];
  return h("div", { class: "shop" }, h("p", { class: "intro" }, "Un ", term(app, "investissement", "investissement"), " se paie une fois et sert tous les jours suivants. ", run.free ? "Avant d'acheter, demande-toi en combien de jours il sera remboursé." : ["Il te reste ", h("strong", null, plural(engine.daysLeft(run), "jour")), " pour le rembourser."]), group("Agrandir le café", all.filter((u) => u.kind === "extension")), group("Équiper le café", all.filter((u) => u.kind !== "extension")));
}

function ledgerPanel(app: App): HTMLElement {
  const { engine, run } = app, days = ledger(engine, run), sc = engine.scenarioOf(run), width = Math.min(620, (document.getElementById("desk")?.clientWidth ?? 460) - 74), m = engine.summarize(run);
  if (!days.length) return h("div", { class: "book" }, h("p", { class: "empty-note" }, pic("carnet"), "Tes courbes commenceront ce soir, après ta première journée."));
  const week = weekOf(engine, run), weeks = run.free?.weeks ?? [];
  return h("div", { class: "book" }, week && h("p", { class: "intro" }, `Tes ${plural(days.length, "dernier jour", "derniers jours")}.`), h("dl", { class: "facts" }, [...(week ? [["Dernière semaine", week.previous == null ? "–" : signed(week.previous)], ["Meilleure semaine", weeks.length ? signed(Math.max(...weeks)) : "–"]] : [["Chiffre d'affaires", eur(m.revenue)], ["Bénéfice net", signed(m.netProfit)]]), ["Clients servis", percent(m.satisfactionPercent)], ["Gaspillage", percent(m.wastePercent)]].map(([a, b]) => h("div", null, h("dt", null, a!), h("dd", null, b!)))),
    cashChart(days, run.free ? null : sc.starting_cash + run.nest_egg, sc.overdraft_limit, width), revenueChart(days, width), salesChart(salesByItem(engine, run)));
}

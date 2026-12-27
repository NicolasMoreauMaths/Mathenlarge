// Le ticket du soir, la fiche de l'audit et le grand bilan.
import { parseFrench } from "../content/calc.ts";
import { freshOf } from "../engine/path.ts";
import { goalText } from "./morning.ts";
import { ledger, rankGoals, salesByItem, weekOf } from "../engine/dashboard.ts";
import { cafeOf, cafeToKeep } from "../engine/session.ts";
import { threadsOf } from "../engine/story.ts";
import { faceOf } from "./story.ts";
import type { App } from "./app.ts";
import { calcToggle, calculator } from "./calculator.ts";
import { cashChart, revenueChart, salesChart } from "./charts.ts";
import { count, eur, h, int, percent, pic, plural, portrait, price, signed, word } from "./dom.ts";

export function eveningTicket(app: App): HTMLElement[] {
  const { engine, run, last: d } = app, name = (id: string) => engine.shelf.ingredients.get(id)!, term = (id: string, label: string) => word(id, label, app.term);
  const line = (label: Node | string, value: number, sign: "" | "−" | "+", cls = "", detail = "") => h("div", { class: `line ${cls}` }, h("dt", null, label, detail && h("small", null, detail)), h("dd", null, sign + (sign ? "\u00a0" : "") + price(value)));
  const sold = Object.entries(d.items).filter(([, i]) => i.sold > 0).sort(([, a], [, b]) => b.sold - a.sold), missing = Object.entries(d.missing).sort(([, a], [, b]) => b - a), wasted = Object.entries(d.wasted);
  // Les pourboires de la déco : un pourcentage des ventes, que l'élève peut recalculer avec les deux nombres du ticket
  const tipRate = engine.effect(run, "tips_percent").reduce((a, b) => a + b, 0), tipNote = tipRate > 0 && Math.abs((d.revenue * tipRate) / 100 - d.tips) < 0.006 ? ` ${percent(tipRate)} de ${price(d.revenue)}` : "";
  const week = weekOf(engine, run, d.day), record = !!week?.done && (week.best == null || week.profit > week.best);
  const why = [
    d.rescue > 0 && { icon: "reputation", title: `Tante Odette a ajouté ${price(d.rescue)} dans la caisse`, text: "Ta caisse était vide. Tout le quartier en parle : ta réputation baisse." },
    d.lost_stock > 0 && { icon: "ing-" + (missing[0]?.[0] ?? "lait"), title: `${plural(d.lost_stock, "client")} sans rien : plus de stock`, text: `Il a manqué : ${missing.slice(0, 3).map(([id]) => name(id).name.toLowerCase()).join(", ")}.` },
    d.lost_queue > 0 && { icon: "attente", title: `${plural(d.lost_queue, "client")} ${d.lost_queue > 1 ? "découragés" : "découragé"} par la file`, text: "Trop de monde à la fois. Va plus vite, ou monte un peu tes prix." },
    d.lost_menu > 0 && { icon: "carte", title: `${plural(d.lost_menu, "client")} ${d.lost_menu > 1 ? "cherchaient" : "cherchait"} un article retiré`, text: "Il n'était pas à la carte aujourd'hui." },
    wasted.length > 0 && { icon: "gaspillage", title: `${price(d.wasted_cost)} à la poubelle`, text: wasted.map(([id, w]) => `${name(id).name} : ${count(w.quantity, name(id).unit)}`).join(" · ") + "." },
    d.fine > 0 && { icon: "ev-controle_sanitaire", title: "Contrôle raté", text: `Trop d'ingrédients jetés : ${eur(d.fine)} d'amende.` },
  ].filter((x) => !!x);
  const plain = !!engine.scenarioOf(run).prologue, sc = engine.scenarioOf(run), step = run.status === "running" ? freshOf(sc, run) : null, won = step && !run.path!.gift;
  const good = d.profit > 0, last = run.status !== "running";
  return [
    h("div", { class: "desk-scroll evening" }, h("article", { class: "ticket", "data-guide": "ticket" },
      h("header", null, h("h2", { tabindex: -1, "data-focus": true }, "Ticket du soir"), h("p", null, `${engine.openingDay(run, d.day).name}, jour ${d.day}`)),
      h("ul", { class: "ticket-items" }, sold.map(([id, i]) => h("li", null, pic(id), h("span", null, `${int(i.sold)} × ${price(i.price)}`), h("b", null, engine.shelf.recipes.get(id)!.name)))),
      h("dl", null, line(plain ? "Les clients ont payé" : term("chiffre_affaires", "Chiffre d'affaires"), d.revenue, ""), d.tips > 0 && line(term("pourboire", "Pourboires"), d.tips, "+", "tips", tipNote), line("Ingrédients utilisés", d.used_cost, "−"), d.wasted_cost > 0 && line("Ingrédients jetés", d.wasted_cost, "−", "loss"), d.fixed_costs > d.wages && line(term("cout_fixe", "Coûts fixes"), d.fixed_costs - d.wages, "−"), d.wages > 0 && line(term("salaire", "Salaires"), d.wages, "−"), d.fine > 0 && line("Amende", d.fine, "−", "loss"),
        h("div", { class: `line total ${good ? "good" : "loss"}`, "data-guide": "profit" }, plain ? h("dt", null, d.profit < 0 ? "Tu as perdu" : "Tu as gagné") : h("dt", null, term("benefice", d.profit < 0 ? "Perte" : "Bénéfice"), " du jour"), h("dd", null, pic(good ? "benefice" : "perte"), signed(d.profit)))),
      h("ul", { class: "ticket-facts" }, h("li", null, pic("sourire"), h("b", null, percent(d.satisfaction_percent)), h("span", null, `${int(d.sold)} clients servis sur ${int(d.customers)}`)), app.revealed("reputation") && h("li", null, pic("reputation"), h("b", null, int(d.reputation)), h("span", null, term("reputation", "Réputation"), " ce soir")), h("li", null, pic("pieces"), h("b", null, eur(d.cash)), h("span", null, d.orders_cost + d.upgrades_cost > 0 ? `En caisse, après ${eur(d.orders_cost + d.upgrades_cost)} d'achats ce matin` : "En caisse")))),
      step && h("section", { class: `week reached${won ? " record" : ""}` }, pic(step.reward.icon), h("div", null, h("strong", null, won ? `Objectif atteint : ${goalText({ step, value: step.goal.value }).toLowerCase()}` : "Objectif pas encore atteint"), h("p", null, `${won ? "Demain" : "Tante Odette t'aide. Demain"} : ${step.reward.title.toLowerCase()} !`))),
      week?.done && h("section", { class: `week${record ? " record" : ""}` }, pic(record ? "succes" : "calendrier"), h("div", null, h("strong", null, `Semaine ${week.number} : ${signed(week.profit)}`),
        h("p", null, week.best == null ? "Voilà ton premier record. À battre la semaine prochaine !" : record ? `Record battu ! L'ancien : ${signed(week.best)}.` : `Ton record tient toujours : ${signed(week.best)}.`))),
      why.length ? h("section", { class: "why" }, h("h3", null, "À retenir pour demain"), h("ul", null, why.map((w) => h("li", null, pic(w.icon), h("div", null, h("strong", null, w.title), h("p", null, w.text)))))) : h("section", { class: "why perfect" }, h("ul", null, h("li", null, pic("etoile"), h("div", null, h("strong", null, "Journée parfaite"), h("p", null, "Tout le monde est reparti servi et rien n'a été jeté.")))))),
    h("footer", { class: "desk-foot" }, h("button", { type: "button", class: "btn vert", "data-guide": "next", "data-key": "next", on: { click: () => app.afterEvening() } }, run.pending_audit ? "Recevoir le comptable" : last ? (plain ? "Fermer le kiosque" : LAST(run.status)) : "Jour suivant")),
  ];
}

/** La calculatrice n'est proposée que si le calcul dépasse le calcul mental : c'est décidé question par question, dans audits.json */
const mayCount = (app: App) => app.engine.content.audits.find((x) => x.id === app.audit.filled?.id)?.calculator ?? true;
/** Ouverte, la calculatrice se pose sur la salle, à côté de la fiche : la question, les données et la case de réponse restent visibles */
export const auditCalc = (app: App): HTMLElement | null => (app.phase === "audit" && app.audit.calc.open && !app.audit.result && mayCount(app) ? calculator(app.audit.calc, () => app.audio.play("click")) : null);
export function auditSheet(app: App): HTMLElement[] {
  const { filled: a, result, hint, typed, error, calc } = app.audit; if (!a) return [];
  const allowed = mayCount(app), toggle = () => { app.audio.play(calc.open ? "open" : "close"); app.render(); if (calc.open) document.querySelector<HTMLElement>(".calc-screen")?.focus({ preventScroll: true }); };
  const submit = (e: Event) => { e.preventDefault(); const v = parseFrench(app.audit.typed); if (v == null) { app.audit.error = "Écris un nombre, par exemple 12,5."; app.audio.play("alert"); app.render(); document.getElementById("answer")?.focus(); } else { app.audit.error = ""; app.answer(v); } };
  const input = h("input", { id: "answer", type: "text", inputmode: "decimal", autocomplete: "off", enterkeyhint: "done", value: typed, "data-key": "answer", "aria-describedby": "audit-error", "aria-invalid": !!error, on: { input: (e: Event) => { app.audit.typed = (e.target as HTMLInputElement).value; } } });
  const reward = result && [result.reward.cash > 0 && `${signed(result.reward.cash)} en caisse`, result.reward.reputation > 0 && `+${int(result.reward.reputation)} de réputation`].filter(Boolean).join(" et ");
  return [
    h("div", { class: "desk-scroll evening" }, h("article", { class: "sheet", "data-guide": "audit" },
      h("header", null, portrait("portrait-comptable", "sheet-face"), h("div", null, h("p", { class: "tag" }, a.notion), h("h2", { tabindex: -1, "data-focus": true }, a.title), h("small", null, "Monsieur Victor, comptable"))),
      h("p", { class: "situation" }, a.situation),
      h("dl", { class: "givens" }, a.givens.map((g) => h("div", null, h("dt", null, g.label), h("dd", null, g.value, g.unit && `\u00a0${g.unit}`)))),
      h("p", { class: "question" }, a.question),
      result ? h("section", { class: `verdict ${result.right ? "good" : "loss"}`, role: "status" }, h("h3", null, pic(result.right ? "benefice" : "audit"), result.right ? "Exact !" : "Pas tout à fait"),
        !result.right && h("p", null, `Tu as répondu ${typed.trim()}. La bonne réponse : `, h("strong", null, `${a.answer.value.toLocaleString("fr-FR", { maximumFractionDigits: 6 })}\u00a0${a.answer.unit === "jours" && a.answer.value < 2 ? "jour" : a.answer.unit}`), "."), result.feedback && h("p", null, result.feedback),
        reward && h("p", { class: "reward" }, pic("pieces"), reward), h("ol", null, result.explanation.map((x) => h("li", null, x))))
        : h("form", { class: "answer", novalidate: true, on: { submit } }, h("label", { for: "answer" }, "Ta réponse"), h("div", null, input, h("span", null, a.answer.unit), h("button", { type: "submit", class: "btn vert" }, "Valider")), h("p", { id: "audit-error", class: "error", role: "alert" }, error),
          h("div", { class: "answer-tools" }, allowed ? calcToggle(calc, toggle)
            : h("p", { class: "no-calc" }, "Pas de calculatrice ici : ce calcul se fait de tête, ou posé sur ton brouillon."),
            !hint && h("button", { type: "button", class: "link", "data-key": "hint", on: { click: () => { app.audit.hint = true; app.render(); document.querySelector(".hint")?.scrollIntoView({ block: "nearest" }); } } }, "Un coup de pouce ?")),
          hint && h("p", { class: "hint" }, pic("ampoule"), a.hint)))),
    result && h("footer", { class: "desk-foot" }, h("button", { type: "button", class: "btn vert", "data-key": "after-audit", on: { click: () => app.afterAudit() } }, app.run.status === "running" ? "Jour suivant" : LAST(app.run.status))),
  ].filter((x) => !!x);
}

const LAST = (status: string) => (status === "bankrupt" ? "Voir le bilan" : "Fermer le café");
/** La photo de la soirée, avec le nom du café écrit dessous */
export function polaroid(app: App): HTMLElement | null {
  const { engine, run, photo } = app; if (!photo) return null;
  photo.setAttribute("role", "img"); photo.setAttribute("aria-label", "La photo de la soirée : tout le monde devant le comptoir");
  return h("figure", { class: "polaroid" }, photo, h("figcaption", null, cafeOf(engine, app.save).name, h("small", null, plural(engine.scenarioOf(run).duration_days, "jour"))));
}
/** Enregistre la photo, avec son cadre, sur l'appareil */
export const keepPhoto = (app: App) => h("button", { type: "button", class: "btn creme", on: { click: () => {
  const { photo } = app; if (!photo) return; const name = cafeOf(app.engine, app.save).name, c = document.createElement("canvas"), g = c.getContext("2d")!; c.width = photo.width + 80; c.height = photo.height + 190;
  g.fillStyle = "#fffaf0"; g.fillRect(0, 0, c.width, c.height); g.drawImage(photo, 40, 40); g.fillStyle = "#3b2418"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "64px Caprasimo, serif"; g.fillText(name, c.width / 2, photo.height + 115, photo.width);
  try { c.toBlob((b) => { if (!b) return; const url = URL.createObjectURL(b), a = h("a", { href: url, download: `${name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\w]+/g, "-").replace(/^-|-$/g, "").toLowerCase() || "cafe"}.png` }); a.click(); setTimeout(() => URL.revokeObjectURL(url), 5000); }); } catch { /* page ouverte sans serveur : le navigateur interdit d'enregistrer l'image */ }
} } }, "Garder la photo");

const SAYS = { S: "Chapeau ! Je ne saurais pas faire mieux.", A: "Très beau travail. Le café est entre de bonnes mains.", B: "Le café tourne. Avec quelques réglages, il peut vraiment décoller.", C: "Tenir un café, ça s'apprend. Regarde tes courbes, puis retente ta chance." };
export function endScreen(app: App): HTMLElement[] {
  const { engine, run } = app, m = engine.summarize(run), sc = engine.scenarioOf(run), days = ledger(engine, run), broke = run.status === "bankrupt", width = Math.min(520, document.documentElement.clientWidth - 76), goal = rankGoals(engine, run).findLast((g) => !(g.profitOk && g.satisfactionOk && g.wasteOk));
  const endings = threadsOf(engine.content.story, sc, run).filter((t) => t.scenes.length);
  const old = cafeToKeep(app.save, sc.id), free = () => (old?.free ? app.dialogs.confirm("Remplacer ton ancien café ?", `Tu as déjà un café en mode libre dans ce scénario (jour ${old.day}). Il sera remplacé par celui-ci.`, "Remplacer", () => app.resume(sc.id, "free")) : app.resume(sc.id, "free"));
  const fact = (icon: string, label: Node | string, value: string, cls = "") => h("div", { class: cls }, pic(icon), h("dt", null, label), h("dd", null, value));
  return [h("article", { class: "end" },
    h("header", { class: broke ? "broke" : "" }, pic(broke ? "perte" : `rang-${m.rank}`, "medal", broke ? "" : `Rang ${m.rank}`), h("div", null, h("p", { class: "tag" }, sc.title), h("h1", { tabindex: -1, "data-focus": true }, broke ? "Le café ferme ses portes" : `Rang ${m.rank}`), h("p", null, broke ? `Ta caisse est passée sous le découvert autorisé au jour ${app.last.day}. Regarde tes courbes : les coûts passent-ils trop souvent au-dessus du chiffre d'affaires ? Vise ton seuil de rentabilité, et réessaie !` : SAYS[m.rank])), !broke && polaroid(app)),
    h("dl", { class: "end-facts" }, fact("caisse", "Chiffre d'affaires", eur(m.revenue)), fact(m.netProfit < 0 ? "perte" : "benefice", "Bénéfice net", signed(m.netProfit), m.netProfit < 0 ? "loss" : "good"), fact("sourire", "Clients servis", percent(m.satisfactionPercent)), fact("gaspillage", "Gaspillage", percent(m.wastePercent)), fact("reputation", "Réputation", `${int(m.reputation)} / 100`), fact("audit", "Audits réussis", `${m.auditsRight} sur ${m.auditsRight + m.auditsWrong}`)),
    h("p", { class: "end-sum" }, `Bénéfices des journées ${signed(m.daysProfit)}`, m.upgradesCost > 0 && ` − travaux, formations et déco ${eur(m.upgradesCost)}`, m.auditCash > 0 && ` + primes d'audit ${eur(m.auditCash)}`, m.storyCash !== 0 && ` ${m.storyCash > 0 ? "+" : "−"} rencontres ${eur(Math.abs(m.storyCash))}`, ` = ${signed(m.netProfit)}`),
    m.rankProfit < m.netProfit && h("p", { class: "end-sum" }, `Pour le rang, ta déco compte jusqu'à ${eur(m.decorCap)} de gain : ${signed(m.rankProfit)} retenus. Tout l'argent reste dans ta caisse.`),
    goal && !broke && h("p", { class: "end-goal" }, pic(`rang-${goal.rank}`), h("span", null, `Pour le rang ${goal.rank} : `, [!goal.profitOk && `au moins ${eur(goal.profit)} de bénéfice ${m.rankProfit < m.netProfit ? `compté (tu en as ${eur(m.rankProfit)})` : "net"}`, !goal.satisfactionOk && `au moins ${percent(goal.satisfaction)} de clients servis`, !goal.wasteOk && `au plus ${percent(goal.waste)} de gaspillage`].filter(Boolean).join(", "), ".")),
    endings.length > 0 && h("section", { class: "endings" }, h("h2", null, "Ce qu'ils sont devenus"), h("ul", null, endings.map((t) => h("li", null, portrait(faceOf(t.thread.icon, t.finished ? "joie" : "calme"), "thread-face"), h("div", null, h("strong", null, t.thread.title), h("p", null, t.ending ?? "Leur histoire n'est pas finie. Une autre partie, peut-être ?")))))),
    !broke && h("section", { class: "go-on" }, pic("am-grande_salle"), h("div", null, h("strong", null, "Et si tu gardais ton café ?"), h("p", null, "En mode libre, il n'y a plus de date de fin. Ton équipe, ton argent et tes travaux restent. Ton rang est déjà gagné.")), h("button", { type: "button", class: "btn cuivre", "data-key": "free", on: { click: free } }, "Continuer mon café")),
    h("div", { class: "end-charts" }, cashChart(days, sc.starting_cash + run.nest_egg, sc.overdraft_limit, width), revenueChart(days, width), salesChart(salesByItem(engine, run))),
    h("footer", null, h("button", { type: "button", class: `btn ${broke ? "vert" : "creme"}`, on: { click: () => app.start(sc.id) } }, "Rejouer"), h("button", { type: "button", class: "btn creme", on: { click: () => app.dialogs.achievements() } }, "Mes succès"), h("button", { type: "button", class: "btn creme", on: { click: () => app.toTitle() } }, "Tous les scénarios"), h("small", null, "Tes succès et tes records sont gardés.")))];
}

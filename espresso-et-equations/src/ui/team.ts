// L'équipe : embaucher, former, déléguer. Et les travaux d'agrandissement, dans le même esprit : une dépense, un effet, un calcul à faire.
import { parseFrench } from "../content/calc.ts";
import { accountsOf } from "../engine/automation.ts";
import { team } from "../engine/dashboard.ts";
import type { TeamRow } from "../engine/dashboard.ts";
import type { Effect } from "../schemas/index.ts";
import type { App } from "./app.ts";
import { change, eur, h, int, percent, pic, plural, portrait, price, signed, word } from "./dom.ts";
import { step } from "./morning.ts";
import { faceOf } from "./story.ts";
import { calcToggle, calculator, newCalc } from "./calculator.ts";

const EFFECTS: Record<Effect["type"], (v: number) => string> = {
  prep_time_percent: (v) => `${change(v)} de temps par commande`, capacity_percent: (v) => `${change(v)} de temps de service`, customers_percent: (v) => `${change(v)} de clients`, ingredient_cost_percent: (v) => `${change(v)} sur les ingrédients`,
  reputation_per_day: (v) => `+${int(v)} de réputation par jour`, energy_cost_percent: (v) => `${change(v)} d'énergie`, shelf_life_days: (v) => `+${plural(v, "jour")} de conservation`,
  patience_minutes: (v) => `Les clients attendent ${int(v)}\u00a0min de plus`, tips_percent: (v) => `Pourboires : ${change(v)} de tes ventes`, audit_reward_percent: (v) => `${change(v)} sur les primes du comptable`,
};
export const effectText = (x: Effect) => EFFECTS[x.type](x.value);
export const effectList = (list: readonly Effect[]) => list.map((x) => EFFECTS[x.type](x.value)).join(", ");
const toggleIn = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

export function teamPanel(app: App): HTMLElement {
  const { engine, run, draft } = app, rows = team(engine, run, draft), q = engine.quote(run, draft), setup = engine.setupAfter(run, draft), term = (id: string, label: string) => word(id, label, app.term);
  const act = (key: "hire" | "train" | "leave", r: TeamRow, sound: "register" | "click" | "page") => { app.audio.play(sound); app.choose((d) => { d[key] = toggleIn(d[key], r.member.id); if (key === "leave") d.train = d.train.filter((x) => x !== r.member.id); }); };
  const card = (r: TeamRow) => {
    const { member: m } = r, working = r.status === "hired" || r.status === "hiring", trainable = r.status === "hired" && r.next && !r.training && !engine.checkDecisions(run, { ...draft, train: [...draft.train, m.id] }).length;
    return h("li", { class: `worker ${r.status}` }, portrait(faceOf(m.id, working ? "joie" : "calme"), "worker-face"),
      h("div", { class: "worker-text" }, h("strong", null, m.name, h("small", null, ` ${m.job}`)), working && h("span", { class: "rank", title: r.title }, h("i", null, "★".repeat(r.level)), h("i", { class: "off" }, "★".repeat(m.levels.length - r.level)), ` ${r.title}`),
        h("p", null, working ? m.description : `« ${m.quote} »`), !working && h("p", null, m.description), h("p", { class: "gain" }, effectList(r.effects))),
      h("div", { class: "worker-pay" }, h("p", null, h("b", null, eur(r.wage)), " par jour", r.salesToPay != null && h("small", null, `soit ${plural(r.salesToPay, "vente")} de plus`)),
        r.status === "candidate" ? h("button", { type: "button", class: "btn small vert", "data-key": `hire-${m.id}`, on: { click: () => act("hire", r, "register") } }, "Engager")
          : r.status === "hiring" ? [h("span", { class: "tag ok" }, "Commence aujourd'hui"), h("button", { type: "button", class: "btn small creme", "data-key": `hire-${m.id}`, on: { click: () => act("hire", r, "click") } }, "Annuler")]
          : r.status === "leaving" ? [h("span", { class: "tag" }, "Part ce matin"), h("button", { type: "button", class: "btn small creme", "data-key": `leave-${m.id}`, on: { click: () => act("leave", r, "click") } }, "Annuler")]
          : [r.training ? h("button", { type: "button", class: "btn small creme", "data-key": `train-${m.id}`, on: { click: () => act("train", r, "click") } }, "Annuler la formation") : r.next ? h("button", { type: "button", class: "btn small cuivre", "data-key": `train-${m.id}`, disabled: !trainable, title: `${r.next.title} : ${effectList(r.next.effects)}. Salaire : ${eur(r.next.wage)} par jour`, on: { click: () => act("train", r, "page") } }, `Former · ${eur(r.next.cost)}`) : h("span", { class: "tag ok" }, "Niveau maximum"),
            !r.training && h("button", { type: "button", class: "link", "data-key": `leave-${m.id}`, on: { click: () => act("leave", r, "click") } }, "Laisser partir")]),
      r.status === "hired" && r.next && !r.training && h("p", { class: "worker-next" }, `Après formation : ${effectList(r.next.effects)}, salaire ${eur(r.next.wage)}.`));
  };
  return h("div", { class: "team" },
    h("dl", { class: "facts three" }, h("div", null, h("dt", null, term("masse_salariale", "Masse salariale")), h("dd", null, eur(q.wages))), h("div", null, h("dt", null, "Tous les ", term("cout_fixe", "coûts fixes")), h("dd", null, eur(q.fixedCosts))), h("div", null, h("dt", null, term("marge_unitaire", "Marge"), " moyenne"), h("dd", null, price(q.avgMargin)))),
    engine.can(setup, "manager") && managerBox(app), engine.can(setup, "orders") && ordersBox(app),
    h("p", { class: "intro" }, "Un ", term("salaire", "salaire"), " se paie tous les soirs. Avant d'engager, demande-toi : cette personne me fera-t-elle gagner plus qu'elle ne coûte ?"), h("ul", { class: "workers" }, rows.map(card)));
}

/** Les commandes automatiques : la même case dans l'équipe et dans la réserve */
export function ordersBox(app: App): HTMLElement {
  const { engine, run } = app, { automation: a } = run, { min, max, step: by } = engine.content.rules.automation.safety_percent, who = engine.content.staff.find((x) => x.automation === "orders")!, set = (n: number) => app.automate({ safety_percent: n });
  const box = h("input", { type: "checkbox", role: "switch", id: "auto-orders", checked: a.orders, "data-key": "auto-orders", on: { change: () => app.automate({ orders: box.checked }) } });
  return h("section", { class: "auto", "data-guide": "automation" }, portrait(faceOf(who.id, a.orders ? "joie" : "calme"), "auto-face"), h("div", null, h("label", { for: "auto-orders" }, h("strong", null, `${who.name} passe les commandes`), h("span", null, a.orders ? (app.manual ? "Tu as corrigé sa commande aujourd'hui." : "Les ventes prévues, moins ce qu'il y a en réserve.") : "Pour l'instant, c'est toi qui commandes."))), box,
    a.orders && h("div", { class: "auto-set" }, h("span", null, word("marge_securite", "Commander", app.term), ` ${percent(a.safety_percent)} du besoin prévu`), h("div", { class: "packs" }, step(app, "safety-less", "−", "Commander moins large", a.safety_percent <= min, () => set(app.run.automation.safety_percent - by)), h("output", null, percent(a.safety_percent)), step(app, "safety-more", "+", "Commander plus large", a.safety_percent >= max, () => set(app.run.automation.safety_percent + by))), app.manual && h("button", { type: "button", class: "link", "data-key": "auto-redo", on: { click: () => app.automate({}) } }, "Refaire la commande")));
}

let days = 3;
function managerBox(app: App): HTMLElement {
  const { engine, run } = app, who = engine.content.staff.find((x) => x.automation === "manager")!, ready = engine.can(run, "manager"), { manager_days, away_customers_percent: away } = engine.content.rules.automation, most = Math.min(manager_days, engine.daysLeft(run)); days = Math.max(1, Math.min(days, most));
  return h("section", { class: "auto" }, portrait(faceOf(who.id, "joie"), "auto-face"), h("div", null, h("strong", null, `${who.name} peut tenir le café`), h("span", null, ready ? run.accounts ? "Avant de reprendre les clés, elle veut que tu vérifies ses comptes." : `Elle garde tes prix et commande le nécessaire. Sans toi, certains habitués ne restent pas : ${change(away)} de clients.` : "Elle découvre le café aujourd'hui. Demain, tu pourras lui confier les clés.")),
    ready && run.accounts ? h("div", { class: "auto-set" }, h("button", { type: "button", class: "btn small cuivre", "data-key": "accounts", on: { click: () => app.accounts() } }, "Vérifier ses comptes")) : ready && h("div", { class: "auto-set" }, h("div", { class: "packs" }, step(app, "days-less", "−", "Un jour de moins", days <= 1, () => { days--; app.render(); }), h("output", { class: "wide" }, plural(days, "jour")), step(app, "days-more", "+", "Un jour de plus", days >= most, () => { days++; app.render(); })), h("button", { type: "button", class: "btn small cuivre", "data-key": "delegate", on: { click: () => app.delegate(days) } }, "Lui confier les clés")));
}

const RECALLS = { done: "Tout s'est passé comme prévu.", audit: "Le comptable est passé : il veut te voir, toi.", scene: "Quelqu'un te demande au café.", low_cash: "La caisse est presque vide : je préfère que tu décides.", over: "C'était le dernier jour." } as const;
const SLIPS = {
  total: "Tu as trouvé le bénéfice de toute la période. On cherche ce que cela donne pour un seul jour, en moyenne.", costs: "Tu as partagé les ventes. Il faut d'abord enlever les coûts.",
  rounding: "Ton calcul est bon, mais pas l'arrondi : on veut l'euro le plus proche.", sign: "Le nombre est bon, mais regarde ce qui est le plus grand : les ventes ou les coûts ?",
} as const;
/** Ce que la gérante rapporte : un tableau, et un calcul à faire dessus. Une fois les comptes vérifiés, on voit chaque bénéfice. */
export function managerReport(app: App, from: number, to: number, recall: keyof typeof RECALLS | null, close: () => void): HTMLElement {
  const { engine } = app, box = h("div", { class: "accounts" }), who = engine.content.staff.find((x) => x.automation === "manager")!, term = (id: string, label: string) => word(id, label, app.term);
  let typed = "", note = "", verdict: "" | "good" | "loss" = ""; const calc = newCalc();
  const draw = () => {
    const { run } = app, a = accountsOf({ ...run, accounts: run.accounts ?? { from, to, tries: 0 } })!, n = a.days.length, asking = !!run.accounts, cells = ["Jour", "Clients servis", a.tips > 0 ? "Ventes et pourboires" : "Ventes", "Coûts", ...(asking ? [] : ["Bénéfice"])];
    const input = h("input", { id: "accounts-answer", type: "text", inputmode: "text", autocomplete: "off", enterkeyhint: "done", value: typed, "data-key": "accounts-answer", "aria-describedby": "accounts-note", on: { input: () => { typed = input.value; } } });
    const submit = (e: Event) => {
      e.preventDefault(); const v = parseFrench(typed); if (v == null) { note = "Écris un nombre, par exemple 85."; app.audio.play("alert"); draw(); return; }
      const r = app.checkAccounts(v); verdict = r.right ? "good" : "loss"; note = r.right ? `Exact ! « Merci, les comptes sont bons. »` : `${r.slip ? SLIPS[r.slip] : "Ce n'est pas ça. Combien reste-t-il quand on enlève les coûts des ventes ?"}${r.done ? ` ${who.name} te montre son calcul.` : ""}`; app.audio.play(r.right ? "right" : "wrong"); draw();
    };
    const ask = n > 1 ? h("label", { for: "accounts-answer" }, "En ", term("moyenne", "moyenne"), `, combien le café a-t-il gagné par jour pendant ces ${n} jours ? Arrondis à l'euro.`) : h("label", { for: "accounts-answer" }, "Quel est le ", term("benefice", "bénéfice"), " de cette journée ? Arrondis à l'euro.");
    box.replaceChildren(...[
      h("p", { class: "report-line" }, portrait(faceOf(who.id, recall === "low_cash" ? "calme" : "joie"), "auto-face"), h("span", null, `«\u00a0${[recall && RECALLS[recall], asking ? "Voici mes comptes : tu les vérifies avec moi ?" : !recall && "Voilà, tout est clair."].filter(Boolean).join(" ")}\u00a0»`)),
      h("div", { class: "table-wrap" }, h("table", null, h("thead", null, h("tr", null, cells.map((x) => h("th", { scope: "col" }, x)))),
        h("tbody", null, a.days.map((d) => h("tr", null, h("th", { scope: "row" }, `${d.day}`), h("td", null, `${int(d.sold)} / ${int(d.customers)}`), h("td", null, price(d.revenue + d.tips)), h("td", null, price(d.revenue + d.tips - d.profit)), !asking && h("td", { class: d.profit < 0 ? "no loss" : "yes" }, signed(d.profit))))),
        n > 1 && h("tfoot", null, h("tr", null, h("th", { scope: "row" }, "Total"), h("td", null, ""), h("td", null, price(a.revenue)), h("td", null, price(a.costs)), !asking && h("td", null, signed(a.profit)))))),
      asking ? h("form", { class: "answer", novalidate: true, on: { submit } }, ask, h("div", null, input, h("span", null, "€"), h("button", { type: "submit", class: "btn vert" }, "Vérifier")), h("p", { id: "accounts-note", class: "error", role: "alert" }, note),
          // Une moyenne sur plusieurs jours, avec des centimes : la calculatrice est là aussi
          h("div", { class: "answer-tools" }, calcToggle(calc, () => { app.audio.play(calc.open ? "open" : "close"); draw(); box.querySelector(".calc")?.scrollIntoView({ block: "nearest" }); })), calc.open && calculator(calc, () => app.audio.play("click")))
        : h("section", { class: `verdict ${verdict || (a.profit < 0 ? "loss" : "good")}`, role: "status" }, note && h("p", null, note),
          h("p", null, `${price(a.revenue)} − ${price(a.costs)} = ${signed(a.profit)}`, n > 1 && ` ; ${signed(a.profit)} ÷ ${n} ≈ ${signed(a.exact)}`, "."),
          a.before && h("p", { class: "compare" }, `${n > 1 ? `Sans toi, ${eur(a.average)} par jour en moyenne` : `Sans toi, ${eur(a.average)}`}. ${a.before.days > 1 ? `Les ${a.before.days} jours d'avant : ${eur(a.before.average)} par jour` : `La veille : ${eur(a.before.average)}`}.`)),
      !asking && h("div", { class: "row" }, h("button", { type: "button", class: "btn vert", "data-key": "report-ok", on: { click: close } }, "Merci !")),
    ].filter((x): x is HTMLElement => !!x));
    if (asking && matchMedia("(pointer: fine)").matches) input.focus({ preventScroll: true });
  };
  draw(); return box;
}

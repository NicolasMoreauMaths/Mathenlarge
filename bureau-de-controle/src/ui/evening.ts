// Le soir à la maison : choisir ses dépenses, puis voir ce qu'elles ont changé.

import type { Content } from "../content/types.ts";
import { remaining } from "../engine/evening.ts";
import type { Evening, EveningReport } from "../engine/evening.ts";
import type { Expense } from "../schemas/household.ts";
import type { EveningChoice } from "../schemas/save.ts";
import { billIcon, homeroom } from "../scene/homeroom.ts";
import { souvenirArt } from "../scene/souvenirs.ts";
import type { Progress } from "../engine/story.ts";
import { landscape } from "../scene/landscape.ts";
import { fill, h, signed } from "./dom.ts";
import { goals } from "./story.ts";
import { sound } from "./sound.ts";

const situationsOf = (content: Content, ids: string[]) => content.household.situations.filter((s) => ids.includes(s.id));
const money = (content: Content, n: number) => fill(content.texts.common.money, { n: signed(n) });

/** Le décor suit les choix en direct : une situation que l'on paie pour régler disparaît déjà. */
function moodOf(content: Content, situations: string[], paid: Expense[]) {
  const settled = paid.flatMap((e) => e.paid?.clears ?? []);
  const active = situationsOf(content, situations.filter((id) => !settled.includes(id)));
  return { effects: active.map((s) => s.effect), sad: active.flatMap((s) => s.members), sick: active.filter((s) => s.effect === "sick").flatMap((s) => s.members.slice(0, 1)) };
}

export function eveningPage(content: Content, e: Evening, act: { settle: (c: EveningChoice) => void; home: () => void }): HTMLElement {
  const t = content.texts.evening;
  const { goal } = content.story;
  const choice: EveningChoice & { goal: number } = { expenses: [], souvenirs: [], goal: 0 };
  const event = e.events.at(-1), speaker = content.household.family.find((m) => m.id === event?.speaker);
  const room = homeroom(content, event ? { name: speaker?.name ?? t.news, text: event.text } : null);

  const toggles: { box: HTMLInputElement; row: HTMLElement; cost: number }[] = [];
  const line = (icon: HTMLElement, label: string, note: string | undefined, cost: number, box: HTMLInputElement | null) => {
    const row = h(box ? "label" : "div", { class: `bill${box ? "" : " due"}` }, box ?? h("span", { class: "tick", "aria-hidden": "true" }, "✓"), icon,
      h("span", { class: "bill-text" }, h("strong", {}, label), h("small", {}, box ? note : t.required, !box && note ? ` · ${note}` : null)), h("span", { class: "price" }, money(content, cost)));
    if (box) toggles.push({ box, row, cost });
    return h("li", {}, row);
  };
  const toggle = <T extends string>(list: T[], id: T) => h("input", {
    type: "checkbox", onchange: (ev: Event) => { if ((ev.target as HTMLInputElement).checked) list.push(id); else list.splice(list.indexOf(id), 1); sound.effect("coin"); refresh(); },
  });

  const ticket = () => h("input", { type: "checkbox", onchange: (ev: Event) => { choice.goal += (ev.target as HTMLInputElement).checked ? 1 : -1; sound.effect("coin"); refresh(); } });
  const owned = content.story.goal.count - e.goal.left;

  const spent = h("dd", {}), left = h("dd", {}), rest = h("span", {}), warn = h("p", { class: "small without", "aria-live": "polite" });
  const refresh = () => {
    const after = remaining(e, choice), paid = e.optional.filter((x) => choice.expenses.includes(x.id));
    spent.textContent = money(content, -(e.wallet - after));
    left.textContent = rest.textContent = money(content, Math.max(after, content.minBalance));
    for (const x of toggles) {
      x.box.disabled = !x.box.checked && x.cost > after;
      x.row.classList.toggle("off", x.box.disabled);
    }
    const missing = e.optional.filter((x) => !choice.expenses.includes(x.id)).map((x) => x.label);
    warn.textContent = after < 0 ? fill(t.shortage, { n: money(content, Math.min(-after, content.household.max_debt)) }) : missing.length ? fill(t.without, { list: missing.join(", ") }) : t.all_paid;
    const mood = moodOf(content, e.situations, paid);
    room.update([...e.required, ...paid].map((x) => x.picture), mood.effects, mood, !missing.length);
  };

  const page = h("div", { class: "page evening" }, room.el,
    h("main", { class: "paper budget" },
      h("p", { class: "typed" }, fill(t.title, { n: e.day })),
      h("h1", { tabindex: "-1" }, t.heading),
      e.situations.length > 0 && h("ul", { class: "situations" }, situationsOf(content, e.situations).map((s) => h("li", {}, s.label))),
      h("div", { class: "wallet" }, h("div", {}, h("span", {}, t.wallet), h("strong", {}, money(content, e.wallet))), h("div", { class: "rest" }, h("span", {}, t.left), h("strong", {}, rest))),
      h("h2", {}, t.bills),
      h("ul", { class: "bills" },
        e.debt > 0 && line(billIcon("bill"), t.debt, undefined, e.debt, null),
        e.required.map((x) => line(billIcon(x.picture), x.label, x.note, x.cost, null)),
        e.optional.map((x) => line(billIcon(x.picture), x.label, x.note, x.cost, toggle(choice.expenses, x.id)))),
      h("h2", {}, t.goal), h("p", { class: "small" }, e.goal.left ? fill(t.goal_bought, { n: owned, count: goal.count }) : fill(t.goal_none, { count: goal.count })),
      e.goal.left > 0 && h("ul", { class: "bills" }, Array.from({ length: e.goal.left }, () => line(billIcon("ticket"), goal.item, goal.note, goal.price, ticket()))),
      e.shop.length > 0 && [h("h2", {}, t.shop), h("p", { class: "small" }, t.shop_note),
        h("ul", { class: "bills" }, e.shop.map((s) => line(souvenirArt(s.kind), s.label, undefined, s.price, toggle(choice.souvenirs, s.kind))))],
      h("div", { class: "totals" }, h("dl", {}, h("div", {}, h("dt", {}, t.spent), spent), h("div", { class: "sum" }, h("dt", {}, t.left), left)), warn,
        h("div", { class: "row" }, h("button", { class: "btn primary big", type: "button", onclick: () => act.settle(choice) }, t.confirm),
          h("button", { class: "btn quiet dark", type: "button", onclick: act.home }, content.texts.common.home)))));
  refresh();
  return page;
}

/** `situations` : ce qui dure encore au matin. `site` : l'état du chantier, et les pièces du jour. */
export function nightPage(content: Content, r: EveningReport, situations: string[], paid: Expense[], site: { progress: Progress; today: number }, act: { next: () => void; label: string; home: () => void }): HTMLElement {
  const t = content.texts.evening;
  const room = homeroom(content, null), mood = moodOf(content, situations, []);
  room.update(paid.map((e) => e.picture), mood.effects, mood, !situations.length);
  return h("div", { class: "page evening" }, room.el,
    h("main", { class: "paper budget" },
      h("p", { class: "typed" }, fill(t.title, { n: r.day })),
      h("h1", { tabindex: "-1" }, t.night),
      h("ul", { class: "night" }, r.texts.map((x) => h("li", {}, x)), r.debt > 0 && h("li", {}, fill(t.debt_left, { n: money(content, r.debt) }))),
      situations.length > 0 && [h("h2", {}, t.still), h("ul", { class: "situations" }, situationsOf(content, situations).map((s) => h("li", {}, s.label)))],
      r.souvenirs.map((s) => h("p", { class: "gift" }, souvenirArt(s.kind), h("strong", {}, fill(t.bought, { label: s.label })))),
      h("div", { class: "wallet" }, h("div", {}, h("span", {}, t.savings), h("strong", {}, money(content, r.balance)))),
      h("h2", {}, t.site), landscape(content, { time: "night", done: site.progress.pieces, fresh: Math.max(0, site.today), actor: "none" }),
      h("p", {}, fill(t.site_today, { n: signed(site.today, true) }), h("br"), fill(site.progress.done ? t.site_done : t.site_total, { n: site.progress.pieces, target: site.progress.target })),
      goals(content, site.progress),
      h("div", { class: "row" },
        h("button", { class: "btn primary big", type: "button", onclick: act.next }, act.label),
        h("button", { class: "btn quiet dark", type: "button", onclick: act.home }, content.texts.common.home))));
}

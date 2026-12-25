// Le soir à la maison : choisir ses dépenses, puis voir ce qu'elles ont changé.

import type { Content } from "../content/types.ts";
import { remaining } from "../engine/evening.ts";
import type { Evening, EveningReport } from "../engine/evening.ts";
import type { Expense } from "../schemas/household.ts";
import type { EveningChoice } from "../schemas/save.ts";
import { homeroom } from "../scene/room.ts";
import type { Mood } from "../scene/room.ts";
import type { Progress } from "../engine/story.ts";
import { fill, h, icon, signed } from "./dom.ts";
import { paper, place } from "./place.ts";
import { goals } from "./story.ts";
import { sound } from "./sound.ts";

const situationsOf = (content: Content, ids: string[]) => content.household.situations.filter((s) => ids.includes(s.id));
const money = (content: Content, n: number) => fill(content.texts.common.money, { n: signed(n) });
const deco = (kind: string) => h("img", { class: "icon deco", src: `images/deco-${kind}.webp`, alt: "", draggable: "false" });

/** Le décor suit les choix en direct : une situation que l'on paie pour régler disparaît déjà. */
function moodOf(content: Content, situations: string[], paid: Expense[]): Mood {
  const settled = paid.flatMap((e) => e.paid?.clears ?? []);
  const active = situationsOf(content, situations.filter((id) => !settled.includes(id)));
  return { effects: active.map((s) => s.effect), sad: active.flatMap((s) => s.members), sick: active.filter((s) => s.effect === "sick").flatMap((s) => s.members.slice(0, 1)) };
}

export function eveningPage(content: Content, e: Evening, pieces: number, act: { settle: (c: EveningChoice) => void }): HTMLElement {
  const t = content.texts.evening;
  const { goal } = content.story;
  const choice: EveningChoice & { goal: number } = { expenses: [], souvenirs: [], goal: 0 };
  const event = e.events.at(-1), speaker = content.household.family.find((m) => m.id === event?.speaker);
  const room = homeroom(content, event ? { speaker: event.speaker ?? "", name: speaker?.name ?? t.news, text: event.text } : null, pieces);

  const toggles: { box: HTMLInputElement; row: HTMLElement; cost: number }[] = [];
  const line = (picture: HTMLElement, label: string, note: string | undefined, cost: number, box: HTMLInputElement | null) => {
    const row = h(box ? "label" : "div", { class: `bill${box ? "" : " due"}` }, box ?? h("span", { class: "tick", "aria-hidden": "true" }), picture,
      h("span", { class: "bill-text" }, h("strong", {}, label), h("small", {}, box ? note : t.required)), h("span", { class: "price" }, money(content, cost)));
    if (box) toggles.push({ box, row, cost });
    return h("li", {}, row);
  };
  /** achats en images : on touche l'objet pour le prendre */
  const tile = (picture: HTMLElement, label: string, cost: number, box: HTMLInputElement) => {
    const row = h("label", { class: "good", title: label }, box, picture, icon("check"), h("span", { class: "good-label" }, label), h("span", { class: "price" }, money(content, cost)));
    toggles.push({ box, row, cost });
    return h("li", {}, row);
  };
  const buy = (act: (on: boolean) => void) => h("input", { type: "checkbox", onchange: (ev: Event) => { act((ev.target as HTMLInputElement).checked); sound.effect("coin"); refresh(); } });
  const toggle = <T extends string>(list: T[], id: T) => buy((on) => { if (on) list.push(id); else list.splice(list.indexOf(id), 1); });
  const owned = content.story.goal.count - e.goal.left;

  const left = h("strong", {}), warn = h("p", { class: "without", "aria-live": "polite" });
  const refresh = () => {
    const after = remaining(e, choice), paid = e.optional.filter((x) => choice.expenses.includes(x.id));
    left.textContent = money(content, Math.max(after, content.minBalance));
    for (const x of toggles) {
      x.box.disabled = !x.box.checked && x.cost > after;
      x.row.classList.toggle("off", x.box.disabled);
    }
    const missing = e.optional.filter((x) => !choice.expenses.includes(x.id)).map((x) => x.label);
    warn.textContent = after < 0 ? fill(t.shortage, { n: money(content, Math.min(-after, content.household.max_debt)) }) : missing.length ? fill(t.without, { list: missing.join(", ") }) : t.all_paid;
    warn.classList.toggle("fine", after >= 0 && !missing.length);
    room.update([...e.required, ...paid].map((x) => x.picture), moodOf(content, e.situations, paid));
  };

  const page = place("side", room.el, paper("budget",
    h("header", {}, h("div", {}, h("p", { class: "typed" }, fill(t.title, { n: e.day })), h("h1", { tabindex: "-1" }, t.heading)),
      h("div", { class: "wallet" }, h("div", {}, icon("purse"), h("span", {}, t.wallet), h("strong", {}, money(content, e.wallet))), h("div", { class: "rest" }, h("span", {}, t.left), left))),
    e.situations.length > 0 && h("ul", { class: "situations" }, situationsOf(content, e.situations).map((s) => h("li", {}, s.label))),
    h("section", {}, h("h2", {}, t.bills),
      h("ul", { class: "bills" },
        e.debt > 0 && line(icon("bill"), t.debt, undefined, e.debt, null),
        e.required.map((x) => line(icon(x.picture), x.label, x.note, x.cost, null)),
        e.optional.map((x) => line(icon(x.picture), x.label, x.note, x.cost, toggle(choice.expenses, x.id))))),
    h("section", {}, h("h2", {}, t.goal, h("small", {}, e.goal.left ? fill(t.goal_bought, { n: owned, count: goal.count }) : fill(t.goal_none, { count: goal.count }))),
      e.goal.left > 0 && h("ul", { class: "goods seats" }, Array.from({ length: e.goal.left }, () => tile(icon("ticket"), t.tickets, goal.price, buy((on) => { choice.goal += on ? 1 : -1; }))))),
    e.shop.length > 0 && h("section", {}, h("h2", {}, t.shop, h("small", {}, t.shop_hint)), h("ul", { class: "goods" }, e.shop.map((s) => tile(deco(s.kind), s.label, s.price, toggle(choice.souvenirs, s.kind))))),
    h("footer", {}, warn, h("button", { class: "btn primary big", type: "button", onclick: () => act.settle(choice) }, t.confirm))));
  refresh();
  return page;
}

/** `situations` : ce qui dure encore au matin. `site` : l'état du chantier, et les pièces du jour. */
export function nightPage(content: Content, r: EveningReport, situations: string[], paid: Expense[], site: Progress, act: { next: () => void; label: string }): HTMLElement {
  const t = content.texts.evening;
  const room = homeroom(content, null, site.pieces);
  room.update(paid.map((e) => e.picture), moodOf(content, situations, []));
  const page = place("side", room.el, paper("night-panel",
    h("header", {}, h("p", { class: "typed" }, fill(t.title, { n: r.day })), h("h1", { tabindex: "-1" }, t.night)),
    h("ul", { class: "night" }, r.texts.map((x) => h("li", {}, x)), r.debt > 0 && h("li", {}, fill(t.debt_left, { n: money(content, r.debt) }))),
    situations.length > 0 && h("section", {}, h("h2", {}, t.still), h("ul", { class: "situations" }, situationsOf(content, situations).map((s) => h("li", {}, s.label)))),
    r.souvenirs.length > 0 && h("div", { class: "gifts" }, r.souvenirs.map((s) => h("p", { class: "gift" }, deco(s.kind), h("strong", {}, fill(t.bought, { label: s.label }))))),
    h("div", { class: "wallet" }, h("div", {}, icon("purse"), h("span", {}, t.savings), h("strong", {}, money(content, r.balance)))),
    goals(content, site),
    h("footer", {}, h("button", { class: "btn primary big", type: "button", onclick: act.next }, act.label))));
  page.classList.add("asleep");
  return page;
}

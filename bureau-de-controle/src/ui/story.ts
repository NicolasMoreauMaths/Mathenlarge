// L'histoire en pages : intro, gazette du matin, fin de la partie. Les
// rencontres au guichet sont dans encounter.ts.

import type { Content } from "../content/types.ts";
import type { Morning, Outcome, Progress } from "../engine/story.ts";
import { homeroom } from "../scene/homeroom.ts";
import { landscape } from "../scene/landscape.ts";
import { facade } from "../scene/scene.ts";
import type { Career, Profile } from "../schemas/save.ts";
import type { StoryFile } from "../schemas/story.ts";
import { confetti, dialog, fill, h } from "./dom.ts";
import { sound } from "./sound.ts";

type IntroPicture = StoryFile["intro"][number]["picture"];

export function introPage(content: Content, act: { done: () => void }): HTMLElement {
  const { intro, goal, project } = content.story, t = content.texts.story;
  const values = { price: goal.price, count: goal.count, target: project.target, days: content.directives.length };
  const pictures: Record<IntroPicture, () => HTMLElement> = {
    fallen: () => landscape(content, { time: "night", done: Math.round(project.target * .35) }),
    office: () => facade(content, "p"),
    site: () => landscape(content, { time: "day", done: Math.round(project.target * .35), actor: "site" }),
    station: () => landscape(content, { time: "dawn", done: Math.round(project.target * .6), actor: "station" }),
  };
  const page = h("div", { class: "page intro" });
  const show = (i: number) => {
    const p = intro[i]!, last = i === intro.length - 1;
    page.replaceChildren(
      h("div", { class: "intro-picture" }, pictures[p.picture]()),
      h("main", { class: "paper intro-text" },
        h("p", { class: "typed small", "aria-hidden": "true" }, `${i + 1} / ${intro.length}`),
        h("h1", { tabindex: "-1" }, p.title), h("p", { class: "lead" }, fill(p.text, values)),
        h("div", { class: "row" }, h("button", { class: "btn primary big", type: "button", onclick: () => { sound.effect("page"); if (last) act.done(); else { show(i + 1); page.querySelector("h1")!.focus(); } } }, last ? t.begin : t.next),
          !last && h("button", { class: "btn quiet dark", type: "button", onclick: act.done }, t.skip))));
  };
  show(0);
  return page;
}

/** Les deux objectifs de la partie, en jauges. */
export function goals(content: Content, p: Progress): HTMLElement {
  const t = content.texts.story;
  const bar = (label: string, value: number, max: number) => h("div", { class: value >= max ? "goal reached" : "goal" }, h("span", {}, label), h("i", { "aria-hidden": "true", style: `--v:${Math.min(1, value / max)}` }));
  return h("div", { class: "goals" }, bar(fill(t.goal_state, { n: p.goal, count: p.count }), p.goal, p.count), bar(fill(t.project_state, { n: p.pieces, target: p.target }), p.pieces, p.target));
}

export function morningPage(content: Content, m: Morning, p: Progress, act: { next: () => void; home: () => void }): HTMLElement {
  const t = content.texts.story;
  return h("div", { class: "page" },
    h("main", { class: "gazette" },
      h("header", {}, h("p", { class: "masthead" }, t.gazette), h("p", { class: "typed small" }, fill(t.gazette_day, { n: m.day }))),
      m.front && [h("h1", { tabindex: "-1" }, m.front.headline),
        landscape(content, { time: "day", done: p.pieces }), h("p", { class: "lead" }, m.front.text)],
      m.briefs.length > 0 && [h("h2", {}, t.briefs), h("ul", { class: "briefs" }, m.briefs.map((x) => h("li", {}, x)))]),
    m.letter && h("section", { class: "paper letter" }, h("h2", {}, t.letter), h("p", {}, m.letter), content.story.letters_from && h("p", { class: "signature" }, content.story.letters_from)),
    h("div", { class: "row after" }, h("button", { class: "btn primary big", type: "button", onclick: act.next }, t.to_office),
      h("button", { class: "btn quiet", type: "button", onclick: act.home }, content.texts.common.home)));
}

export type EndingActions = { rewind: (day: number) => void; restart: () => void; endings: () => void; home: () => void };

export function endingPage(content: Content, c: Career, o: Outcome, p: Progress, seen: { isNew: boolean; count: number }, act: EndingActions): HTMLElement {
  const t = content.texts.story, { ending } = o, actor = ending.picture;
  const night = actor === "lanterns", dawn = actor === "raft" || actor === "rebuild";
  let art: HTMLElement;
  if (actor === "office") {
    const room = homeroom(content, null);
    room.update(["meal", "heating", "cake"], [], { sad: [], sick: [] }, true);
    art = room.el;
  } else art = landscape(content, { time: night ? "night" : dawn ? "dawn" : "day", done: p.pieces, actor });
  const page = h("div", { class: "page ending-page" }, art,
    h("main", { class: "paper intro-text" },
      h("p", { class: "typed" }, seen.isNew ? h("mark", {}, t.new_ending) : t.ending),
      h("h1", { tabindex: "-1" }, ending.title), h("p", { class: "lead" }, ending.text), goals(content, p),
      o.epilogue.length > 0 && [h("h2", {}, t.epilogue), h("ul", { class: "night" }, o.epilogue.map((x) => h("li", {}, x)))],
      h("p", { class: "typed" }, fill(t.found, { n: seen.count, total: content.story.endings.length })), h("p", {}, t.retry_note),
      h("div", { class: "row" },
        h("button", { class: "btn primary big", type: "button", onclick: act.restart }, content.texts.home.new_game),
        h("button", { class: "btn", type: "button", onclick: act.endings }, fill(content.texts.home.endings, { n: seen.count, total: content.story.endings.length })),
        c.checkpoints.length > 0 && c.checkpoints.slice(1).map((x) => h("button", { class: "btn quiet dark", type: "button", onclick: () => act.rewind(x.day) }, fill(t.retry, { n: x.day }))),
        h("button", { class: "btn quiet dark", type: "button", onclick: act.home }, content.texts.common.home))));
  if (p.done && actor !== "round") confetti(art);
  return page;
}

/** L'album des fins : les fins inconnues ne montrent qu'un indice. */
export function endingsDialog(content: Content, profile: Profile): void {
  const t = content.texts;
  dialog(fill(t.story.found, { n: profile.endings.length, total: content.story.endings.length }),
    [h("ul", { class: "album" }, content.story.endings.map((e) => {
      const known = profile.endings.includes(e.id);
      return h("li", { class: known ? "known" : "" }, h("span", { class: "seal", "aria-hidden": "true" }, known ? "✓" : "?"), h("div", {}, h("strong", {}, known ? e.title : t.story.locked), h("span", {}, e.hint)));
    }))], [{ label: t.common.close, primary: true }]);
}

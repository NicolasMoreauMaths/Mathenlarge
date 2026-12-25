// L'histoire en pages : intro, gazette du matin, fin de la partie. Les
// rencontres au guichet sont dans desk.ts.

import type { Content } from "../content/types.ts";
import type { Morning, Outcome, Progress } from "../engine/story.ts";
import { River } from "../scene/river.ts";
import type { Career, Profile } from "../schemas/save.ts";
import type { StoryFile } from "../schemas/story.ts";
import { confetti, dialog, fill, h, icon } from "./dom.ts";
import { paper, place } from "./place.ts";
import { sound } from "./sound.ts";

type EndingPicture = StoryFile["endings"][number]["picture"];
/** Une grande image par page d'intro et par fin. */
const INTRO: Record<StoryFile["intro"][number]["picture"], string> = { fallen: "ruines", office: "bureau", site: "site", station: "gare" };
const ENDING: Record<EndingPicture, string> = { round: "rond", office: "office", train: "train", farewell: "revoir", walk: "dimanches", raft: "traversee", lanterns: "lanternes", rebuild: "recommencer" };

export function introPage(content: Content, act: { done: () => void }): HTMLElement {
  const { intro, goal, project } = content.story, t = content.texts.story;
  const values = { price: goal.price, count: goal.count, target: project.target, days: content.directives.length };
  const pictures = intro.map((p) => h("img", { src: `images/${INTRO[p.picture]}.webp`, alt: "", draggable: "false" }));
  const text = paper("caption"), page = place("story", h("div", { class: "film" }, pictures), text);
  const show = (i: number) => {
    const p = intro[i]!, last = i === intro.length - 1;
    pictures.forEach((x, j) => x.classList.toggle("on", j === i));
    text.replaceChildren(h("p", { class: "steps-dots", "aria-hidden": "true" }, intro.map((_, j) => h("i", { class: j === i ? "on" : "" }))),
      h("h1", { tabindex: "-1" }, p.title), h("p", { class: "lead" }, fill(p.text, values)),
      h("div", { class: "row" }, h("button", { class: "btn primary big", type: "button", onclick: () => { sound.effect("fiche"); if (last) act.done(); else { show(i + 1); text.querySelector("h1")!.focus({ preventScroll: true }); } } }, last ? t.begin : t.next),
        !last && h("button", { class: "btn quiet", type: "button", onclick: act.done }, t.skip)));
  };
  show(0);
  return page;
}

/** Les deux objectifs de la partie, en jauges. */
export function goals(content: Content, p: Progress): HTMLElement {
  const t = content.texts.story;
  const bar = (name: "ticket" | "bridge", label: string, value: number, max: number) => h("div", { class: value >= max ? "goal reached" : "goal" }, icon(name), h("span", {}, label), h("i", { "aria-hidden": "true", style: `--v:${Math.min(1, value / max)}` }));
  return h("div", { class: "goals" }, bar("ticket", fill(t.goal_state, { n: p.goal, count: p.count }), p.goal, p.count), bar("bridge", fill(t.project_state, { n: p.pieces, target: p.target }), p.pieces, p.target));
}

export function morningPage(content: Content, m: Morning, p: Progress, act: { next: () => void }): { el: HTMLElement; stop: () => void } {
  const t = content.texts.story, river = new River("jour", p.pieces), photo = h("canvas", { class: "press-photo", width: 960, height: 330, "aria-hidden": "true" });
  // la photo du journal : le pont tel qu'il est ce matin
  void river.ready.then(() => photo.getContext("2d")!.drawImage(river.el, 0, 215, 1920, 660, 0, 0, 960, 330));
  const el = place("side", river.el,
    m.letter ? h("section", { class: "letter" }, h("h2", {}, t.letter), h("p", {}, m.letter), content.story.letters_from && h("p", { class: "signature" }, content.story.letters_from)) : null,
    paper("gazette",
      h("header", {}, h("p", { class: "masthead" }, t.gazette), h("p", { class: "typed" }, fill(t.gazette_day, { n: m.day }))),
      m.front && [h("h1", { tabindex: "-1" }, m.front.headline), photo, h("p", { class: "lead" }, m.front.text)],
      m.briefs.length > 0 && [h("h2", {}, t.briefs), h("ul", { class: "briefs" }, m.briefs.map((x) => h("li", {}, x)))],
      h("footer", {}, h("button", { class: "btn primary big", type: "button", onclick: act.next }, t.to_office))));
  el.classList.add("morning");
  return { el, stop: () => river.stop() };
}

export type EndingActions = { rewind: (day: number) => void; restart: () => void; endings: () => void };

export function endingPage(content: Content, c: Career, o: Outcome, p: Progress, seen: { isNew: boolean; count: number }, act: EndingActions): HTMLElement {
  const t = content.texts.story, { ending } = o, caption = paper("caption");
  const page = place("story", h("div", { class: "film" }, h("img", { class: "on", src: `images/${ENDING[ending.picture]}.webp`, alt: "", draggable: "false" })), caption);
  const first = () => caption.replaceChildren(
    h("p", { class: "typed" }, seen.isNew ? h("mark", {}, t.new_ending) : t.ending),
    h("h1", { tabindex: "-1" }, ending.title), h("p", { class: "lead" }, ending.text),
    h("div", { class: "row" }, h("button", { class: "btn primary big", type: "button", onclick: () => { sound.effect("fiche"); second(); } }, o.epilogue.length ? t.epilogue : t.others)));
  const second = () => {
    caption.classList.add("tall");
    caption.replaceChildren(h("h1", { tabindex: "-1" }, o.epilogue.length ? t.epilogue : t.others),
      o.epilogue.length > 0 && h("ul", { class: "night" }, o.epilogue.map((x) => h("li", {}, x))) || "",
      goals(content, p), h("p", { class: "small" }, `${fill(t.found, { n: seen.count, total: content.story.endings.length })}. ${t.retry_note}`),
      h("div", { class: "row" },
        h("button", { class: "btn primary big", type: "button", onclick: act.restart }, content.texts.home.new_game),
        h("button", { class: "btn", type: "button", onclick: act.endings }, fill(content.texts.home.endings, { n: seen.count, total: content.story.endings.length })),
        ...c.checkpoints.slice(1).map((x) => h("button", { class: "btn quiet", type: "button", onclick: () => act.rewind(x.day) }, fill(t.retry, { n: x.day })))));
    caption.querySelector("h1")!.focus({ preventScroll: true });
  };
  first();
  if (p.done && ending.picture !== "round") confetti(page);
  return page;
}

/** L'album des fins : les fins inconnues ne montrent qu'un indice. */
export function endingsDialog(content: Content, profile: Profile): void {
  const t = content.texts;
  dialog(fill(t.story.found, { n: profile.endings.length, total: content.story.endings.length }),
    [h("ul", { class: "album films" }, content.story.endings.map((e) => {
      const known = profile.endings.includes(e.id);
      return h("li", { class: known ? "known" : "" }, known ? h("img", { src: `images/${ENDING[e.picture]}.webp`, alt: "", loading: "lazy" }) : h("span", { class: "blank", "aria-hidden": "true" }, icon("lock")),
        h("div", {}, h("strong", {}, known ? e.title : t.story.locked), h("span", {}, e.hint)));
    }))], [{ label: t.common.close, primary: true }], "large-dialog");
}

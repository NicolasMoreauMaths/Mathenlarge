// Une rencontre au guichet : un document à la place de la copie, et des choix à
// la place des tampons. Les effets sont écrits sur les boutons.

import type { Content } from "../content/types.ts";
import type { Option } from "../engine/story.ts";
import type { Scene } from "../scene/scene.ts";
import type { Choice, Encounter } from "../schemas/story.ts";
import type { Look } from "../schemas/visitors.ts";
import { stampMark } from "./copy.ts";
import type { Workstation } from "./desk.ts";
import { fill, h, reducedMotion, signed } from "./dom.ts";
import { sound } from "./sound.ts";

/** Nom et apparence de la personne, déguisement compris. */
export function personOf(content: Content, e: Encounter): { name: string; look: Look } {
  const known = e.who === "cheffe" ? { name: content.texts.scene.chief, look: content.visitors.chief }
    : content.story.people.find((p) => p.id === e.who) ?? content.visitors.visitors.find((v) => v.id === e.who)!;
  // un déguisement partiel ne doit pas ramener les valeurs par défaut du schéma
  const disguise = Object.fromEntries(Object.entries(e.disguise ?? {}).filter(([, v]) => v !== undefined));
  return { name: e.name ?? known.name, look: { ...known.look, ...disguise } };
}

export function encounterStation(p: { content: Content; scene: Scene; encounter: Encounter; options: Option[]; timed: boolean; choose: (c: Choice) => void; next: () => void }): Workstation {
  const { content, encounter: e } = p, t = content.texts.story;
  const paper = h("div", { class: "paper copy note" }, h("h2", {}, e.document.title), h("ul", {}, e.document.lines.map((x) => h("li", {}, x))),
    e.document.fake_stamp && h("span", { class: "fake-stamp" }, e.document.fake_stamp));
  const folder = h("article", { class: "folder enter" }, paper);
  let timer = 0, decided = false;

  const effect = (n: number, text: string) => n !== 0 && h("em", { class: n > 0 ? "plus" : "minus" }, fill(text, { n: signed(n, true) }).replace("(s)", Math.abs(n) > 1 ? "s" : ""));
  const tools = h("aside", { class: "tools" }, h("div", { class: "paper decisions" }, h("h2", {}, t.choices),
    p.options.map(({ choice, affordable }) => h("button", { class: `decision ${choice.stamp ?? ""}`, type: "button", disabled: !affordable, onclick: () => decide(choice) },
      choice.stamp && h("b", {}, content.texts.common[choice.stamp]), h("span", {}, choice.label), effect(choice.money, t.money_effect), effect(choice.pieces, t.piece_effect)))));

  function decide(c: Choice) {
    if (decided) return;
    decided = true;
    p.choose(c);
    if (c.stamp) {
      paper.append(stampMark(content, c.stamp));
      folder.classList.remove("enter");
      folder.classList.add("hit");
      sound.effect("stamp");
    } else sound.effect("toggle");
    if (c.money) sound.effect("coin", .2);
    if (c.pieces > 0) sound.effect("build", .35);
    const echo = p.scene.answer(c.reply, c.mood);
    const next = h("button", { class: "btn primary next", type: "button", onclick: leave }, t.carry_on);
    tools.replaceChildren(echo, h("div", { class: "paper decisions", role: "status" }, h("p", {}, h("strong", {}, c.label)), effect(c.money, t.money_effect), effect(c.pieces, t.piece_effect)), next);
    next.focus({ preventScroll: true });
    if (window.matchMedia("(max-width: 899px)").matches) tools.scrollIntoView({ block: "nearest", behavior: reducedMotion() ? "auto" : "smooth" });
  }
  let leaving = false;
  function leave() {
    if (leaving) return;
    leaving = true;
    p.scene.dismiss();
    folder.classList.remove("hit");
    folder.classList.add("leave");
    timer = window.setTimeout(p.next, reducedMotion() ? 0 : 240);
  }
  return {
    parts: [h("aside", { class: "notebook" }, h("section", { class: "status" }, h("p", {}, t.no_copy), p.timed && h("p", { class: "small" }, t.clock_stopped))), h("main", { class: "center" }, folder), tools],
    destroy: () => clearTimeout(timer),
  };
}

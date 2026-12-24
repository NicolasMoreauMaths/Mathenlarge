import type { App, Screen } from "../app.ts";
import { icon } from "../art.ts";
import { Bust } from "../cast.ts";
import { h } from "../dom.ts";
import { sceneOf } from "../scene.ts";
import { LEVELS } from "../../schemas/common.ts";
import type { Level } from "../../schemas/common.ts";
import { hub } from "./hub.ts";

export const titleScreen = (app: App): Screen => {
  const { content, t } = app;
  const start = () => { if (app.profile.level === null) app.go(() => levelScreen(app)); else app.go(() => hub(app)); };
  const [first, ...rest] = content.texts.title.replace(/ !$/, "\u00A0!").split(/(?=Ware)/);
  const crowd = h("div", { class: "crowd" }, ...content.characters.map((c, i) => h("div", { class: "crowd-one", style: `--i:${i}` }, new Bust(c.id, content.scenes, (["joie", "malice", "triomphe", "malice", "joie", "calme"] as const)[i % 6]).el)));
  return {
    theme: content.audio.screens.title,
    el: h("main", { class: "screen title" }, sceneOf(app, null),
      // Le jeu est un atelier du site : on revient à son accueil d'ici.
      h("a", { class: "btn to-site", href: "../index.html", "aria-label": t("title.site_label") }, h("i", { class: "chevron" }), t("title.site")),
      h("div", { class: "logo" }, h("h1", { "aria-label": content.texts.title }, h("span", {}, first), h("span", {}, rest.join(""))), h("p", {}, content.texts.tagline), icon("boum", "logo-boom"), icon("bombe", "logo-bomb")),
      crowd,
      h("div", { class: "title-foot" }, app.button(t("title.play"), start, { cls: "huge go", focus: true }), h("small", {}, t("title.hint", { n: content.characters.length, m: content.microgames.length })))),
  };
};

export const levelScreen = (app: App): Screen => {
  const pick = (level: Level) => { app.update({ ...app.profile, level }); app.go(() => tutorial(app)); };
  return {
    back: () => app.go(() => titleScreen(app)),
    el: h("main", { class: "screen level" }, sceneOf(app, null), h("section", { class: "poster" },
      h("h1", {}, app.t("level.title")),
      h("div", { class: "levels" }, ...LEVELS.map((l, i) => h("button", { type: "button", class: "choice level-choice", style: `--i:${i}`, onclick: () => pick(l) }, h("b", {}, l[0]!, h("sup", {}, "e"))))),
      h("p", {}, app.t("level.text")))),
    key: (e) => { const l = LEVELS.find((x) => x[0] === e.key); if (l) pick(l); return !!l; },
  };
};

/** Le tour du jeu en quatre vignettes, racontées par les personnages. */
export const tutorial = (app: App, after: () => Screen = () => hub(app)): Screen => {
  const { tutorial: steps } = app.content.texts, { rules } = app.content;
  const holes = { lives: rules.modes.story.lives ?? 0, price: rules.capsules.price_tokens };
  const box = h("section", { class: "tuto" });
  let i = 0;
  const leave = () => app.go(after);
  const next = () => { if (++i < steps.length) show(); else leave(); };
  const show = () => {
    const s = steps[i]!, c = app.character(s.character_id);
    box.style.cssText = `--main:${c.archetype_color};--accent:${c.accent_color}`;
    box.replaceChildren(
      h("div", { class: "tuto-who" }, new Bust(c.id, app.content.scenes, s.mood as "joie").el, h("small", { class: "nameplate" }, c.name)),
      h("div", { class: "tuto-say", "aria-live": "polite" },
        h("div", { class: "tuto-art" }, ...s.art.map((a, k) => { const el = icon(a); el.style.setProperty("--i", String(k)); return el; })),
        h("h1", {}, s.title), h("p", {}, fillText(s.text, holes)),
        h("div", { class: "row" }, h("div", { class: "dots" }, ...steps.map((_, k) => h("i", { class: k === i ? "on" : "" }))),
          i < steps.length - 1 ? app.button(app.t("nav.skip"), leave, { cls: "quiet" }) : null,
          app.button(app.t(i < steps.length - 1 ? "nav.next" : "nav.go"), next, { cls: "go", focus: true }))));
    if (matchMedia("(pointer: fine)").matches) box.querySelector<HTMLElement>("[data-focus]")?.focus({ preventScroll: true });
  };
  show();
  return { el: h("main", { class: "screen tuto-screen" }, sceneOf(app, null), box), back: leave, key: (e) => { if (e.key !== "ArrowRight") return false; next(); return true; } };
};
const fillText = (s: string, holes: Record<string, unknown>) => s.replace(/\{(\w+)\}/g, (_, k: string) => String(holes[k]));

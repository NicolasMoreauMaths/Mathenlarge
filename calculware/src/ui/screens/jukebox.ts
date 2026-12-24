import type { App, Screen } from "../app.ts";
import { icon } from "../art.ts";
import { Bust } from "../cast.ts";
import { h } from "../dom.ts";
import { sceneOf } from "../scene.ts";
import { hub } from "./hub.ts";

export const jukebox = (app: App): Screen => {
  const { content, t } = app, { themes, jingles } = content.audio, back = () => app.go(() => hub(app));
  const label = h("p", { class: "juke-label", "aria-live": "polite" }), dancer = h("div", { class: "dancer" }), box = h("section", { class: "juke-box" }, h("div", { class: "juke-dome" }, dancer, h("div", { class: "eq", "aria-hidden": "true" }, ...Array.from({ length: 14 }, (_, i) => h("i", { style: `--i:${i}` })))), label, h("div", { class: "juke-grill", "aria-hidden": "true" }));
  const list = h("div", { class: "discs" });
  let on: string | null = null;
  const play = (id: string | null) => {
    on = id;
    app.audio.playTheme(id);
    const th = themes.find((x) => x.id === id), c = th?.character_id ? app.character(th.character_id) : null;
    box.classList.toggle("on", id !== null);
    box.style.cssText = c ? `--main:${c.archetype_color};--accent:${c.accent_color};--beat:${60 / th!.bpm}s` : `--beat:${60 / (th?.bpm ?? 120)}s`;
    label.replaceChildren(h("small", {}, id ? t("juke.playing") : t("juke.empty")), h("b", {}, th?.title ?? "♪"));
    dancer.replaceChildren(id === null ? icon("radio") : c ? new Bust(c.id, content.scenes, "triomphe").el : icon("cassette"));
    list.querySelectorAll<HTMLElement>("[data-theme]").forEach((b) => { const yes = b.dataset.theme === id; b.classList.toggle("on", yes); b.setAttribute("aria-pressed", String(yes)); });
  };
  list.append(...themes.map((x) => { const c = x.character_id ? app.character(x.character_id) : null; return h("button", { type: "button", class: "choice disc", "data-theme": x.id, style: c ? `--main:${c.archetype_color};--accent:${c.accent_color}` : "", onclick: () => play(on === x.id ? null : x.id) }, h("i", { class: "vinyl", "aria-hidden": "true" }), h("span", {}, h("b", {}, x.title), c ? h("small", {}, c.name) : null)); }));
  play(null);
  return {
    theme: null, back,
    el: h("main", { class: "screen jukebox" }, sceneOf(app, null), app.bar(t("juke.title"), back, false), h("div", { class: "juke-body" }, box,
      h("section", { class: "poster juke-list" }, h("h2", {}, t("juke.themes")), list, h("h2", {}, t("juke.jingles")), h("div", { class: "jingles" }, ...jingles.map((j) => h("button", { type: "button", class: "chip", onclick: () => app.audio.playJingle(j.id) }, icon("note"), j.title)))))),
  };
};

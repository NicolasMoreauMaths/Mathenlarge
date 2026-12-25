// Les réglages : son, animations, taille du texte, remise à zéro.

import type { Content } from "../content/types.ts";
import type { Settings } from "../schemas/save.ts";
import { dialog, h } from "./dom.ts";
import { sound } from "./sound.ts";

export function applySettings(s: Settings): void {
  document.documentElement.classList.toggle("calm", !s.motion);
  document.documentElement.classList.toggle("large", s.large_text);
  sound.configure(s);
}

export function settingsDialog(content: Content, current: Settings, change: (s: Settings) => void, reset: () => void): void {
  const t = content.texts.settings;
  let s = current;
  const set = (part: Partial<Settings>) => { s = { ...s, ...part }; change(s); };
  const slider = (key: "effects" | "music") => {
    const out = h("b", { "aria-hidden": "true" }, `${s[key]}\u00a0%`);
    return h("label", { class: "slider" }, h("span", {}, t[key]), out, h("input", {
      type: "range", min: 0, max: 100, step: 5, value: s[key], style: `--v:${s[key]}%`,
      oninput: (e: Event) => { const input = e.target as HTMLInputElement, v = Number(input.value); input.style.setProperty("--v", `${v}%`); out.textContent = `${v}\u00a0%`; set({ [key]: v }); },
      onchange: () => { if (key === "effects") sound.effect("tampon-valide"); },
    }));
  };
  const check = (key: "muted" | "voices" | "motion" | "large_text") => h("label", { class: "switch" },
    h("input", { type: "checkbox", checked: s[key], onchange: (e: Event) => { set({ [key]: (e.target as HTMLInputElement).checked }); sound.effect("toggle"); } }), h("span", {}, t[key]));
  dialog(t.title, [
    h("div", { class: "settings" }, check("muted"), slider("effects"), slider("music"), check("voices"), check("motion"), check("large_text")),
    h("p", { class: "small" }, t.keyboard),
  ], [
    { label: content.texts.common.close, primary: true },
    { label: t.reset, act: () => dialog(t.reset_title, [h("p", {}, t.reset_text)], [{ label: content.texts.common.cancel, primary: true }, { label: t.reset_ok, act: reset }]) },
  ]);
}

import { resetProfile } from "../../engine/profile.ts";
import type { Settings } from "../../engine/profile.ts";
import { LEVELS } from "../../schemas/common.ts";
import { STYLES } from "../../styles/index.ts";
import type { StyleId } from "../../styles/index.ts";
import type { App, Screen } from "../app.ts";
import { icon } from "../art.ts";
import { h } from "../dom.ts";
import { placeOf } from "../scene.ts";
import { Tilt } from "../tilt.ts";
import { hub } from "./hub.ts";
import { tutorial } from "./title.ts";

export const settings = (app: App): Screen => {
  const { content, t } = app, back = () => app.go(() => hub(app)), { rules, texts } = content;
  const body = h("div", { class: "settings-body" });
  const set = (patch: Partial<Settings>) => { app.update({ ...app.profile, settings: { ...app.profile.settings, ...patch } }); app.applySettings(); };

  const volume = (key: "music_volume" | "sfx_volume", label: string, art: string) => {
    const el = h("input", { type: "range", min: 0, max: 100, step: 5, value: Math.round(app.profile.settings[key] * 100), "aria-label": label });
    const out = h("output", {}, `${el.value}\u00A0%`);
    const paint = () => { el.style.setProperty("--p", `${el.value}%`); out.textContent = `${el.value}\u00A0%`; };
    el.addEventListener("input", () => { set({ [key]: Number(el.value) / 100 }); paint(); });
    if (key === "sfx_volume") el.addEventListener("change", () => app.cue("piece_drop"));
    paint();
    return h("div", { class: "set-row" }, icon(art), h("span", {}, label), el, out);
  };
  const toggle = (key: "muted" | "gimmicks" | "pranks" | "visual_aids", label: string, help: string | null = null) => {
    const el = h("input", { type: "checkbox", role: "switch", checked: app.profile.settings[key] });
    el.addEventListener("change", () => { set({ [key]: el.checked }); app.cue("ui_click"); });
    return h("label", { class: "set-row toggle" }, h("span", {}, label, help ? h("small", {}, help) : null), el, h("i", { class: "lever", "aria-hidden": "true" }));
  };
  const tilt = () => {
    if (!Tilt.possible) return null;
    const el = h("input", { type: "checkbox", role: "switch", checked: app.profile.settings.tilt }), help = h("small", {}, t("set.tilt_help"));
    el.addEventListener("change", async () => { app.cue("ui_click"); const wanted = el.checked; el.checked = await app.setTilt(wanted); help.textContent = t(wanted && !el.checked ? "set.tilt_no" : "set.tilt_help"); });
    return h("label", { class: "set-row toggle" }, h("span", {}, t("set.tilt"), help), el, h("i", { class: "lever", "aria-hidden": "true" }));
  };
  const options = <T extends string>(name: string, label: string, list: { id: T; label: string }[], now: T | null, pick: (v: T) => void) =>
    h("fieldset", { class: "set-row options-row" }, h("legend", {}, label), h("div", { class: "segments" }, ...list.map((o) => {
      const el = h("input", { type: "radio", name, value: o.id, checked: o.id === now });
      el.addEventListener("change", () => { pick(o.id); app.cue("ui_click"); });
      return h("label", { class: "segment" }, el, h("span", {}, o.label));
    })));
  // Chaque style est un jeu de fichiers à part : en changer recharge la page, et on revient ici.
  const dress = (style: StyleId) => {
    if (style === app.profile.settings.style) return;
    set({ style });
    try { sessionStorage.setItem("calculware:retour", "settings"); } catch { /* on reviendra au titre */ }
    location.reload();
  };
  const styles = () => h("div", { class: "styles" }, ...STYLES.map((id) => h("button", { type: "button", class: "style-choice", "aria-pressed": String(id === app.profile.settings.style), onclick: () => dress(id) },
    h("img", { src: `styles/apercu-${id}.webp`, alt: "", width: 480, height: 270 }), h("b", {}, t(`set.style_${id}`)))));
  const reset = (keep: boolean) => {
    const close = app.dialog(h("div", { class: "pause-box" }, h("h2", {}, t(keep ? "set.reset_keep" : "set.reset_all")), h("p", {}, t(keep ? "set.reset_ask" : "set.reset_ask_all")),
      app.button(t("set.cancel"), () => close(), { focus: true }),
      app.button(t("set.reset_yes"), () => { app.update(resetProfile(content, app.profile, keep, Math.floor(Math.random() * 2 ** 32))); close(); render(true); }, { cls: "danger" })), { closable: false });
  };
  const group = (title: string, ...kids: (HTMLElement | null)[]) => h("section", { class: "poster set-group" }, h("h2", {}, title), ...kids);

  const render = (done = false) => {
    const s = app.profile.settings;
    body.replaceChildren(
      h("section", { class: "poster set-group set-styles" }, h("h2", {}, t("set.style")), h("p", {}, t("set.style_help")), styles()),
      group(t("set.sound"), volume("music_volume", t("set.music"), "note"), volume("sfx_volume", t("set.sfx"), "son"), toggle("muted", t("set.mute"))),
      group(t("set.game"),
        options("level", t("set.level"), LEVELS.map((l) => ({ id: l, label: `${l[0]}ᵉ` })), app.profile.level, (level) => app.update({ ...app.profile, level })),
        options("tempo", t("set.tempo"), rules.tempo.cap_choices, s.tempo_cap, (tempo_cap) => set({ tempo_cap })),
        options("fix", t("set.correction"), rules.correction.choices, s.correction, (correction) => set({ correction })),
        toggle("pranks", t("set.pranks"), t("set.pranks_help")), tilt()),
      group(t("set.display"), toggle("gimmicks", t("set.gimmicks"), t("set.gimmicks_help")), toggle("visual_aids", t("set.aids"), t("set.aids_help")),
        options("motion", t("set.motion"), [{ id: "system" as const, label: t("set.motion_system") }, { id: "on" as const, label: t("set.motion_on") }, { id: "off" as const, label: t("set.motion_off") }], s.reduced_motion, (reduced_motion) => set({ reduced_motion }))),
      group(t("set.save"), app.storage.persistent ? null : h("p", { class: "warn" }, t("set.not_saved")), h("div", { class: "row left" }, app.button(t("tuto.title"), () => app.go(() => tutorial(app, () => settings(app))), {}), app.button(t("set.reset_keep"), () => reset(true), { cls: "quiet" }), app.button(t("set.reset_all"), () => reset(false), { cls: "quiet" })), done ? h("p", { role: "status" }, t("set.done")) : null));
  };
  render();
  return { theme: content.audio.screens.title, back, el: h("main", { class: "screen in-place settings" }, placeOf(app, "settings"), app.bar(t("set.title"), back, false), body) };
};

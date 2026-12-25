// Mode d'emploi, ordre de mission, succès et réglages.
import { achievementProgress } from "../../engine/progress.ts";
import type { Settings } from "../../schemas/save.ts";
import { closeSheets, content, game, inv, sheet, T, toast } from "../app.ts";
import type { TextKey } from "../app.ts";
import { isTouch } from "../device.ts";
import { h } from "../dom.ts";
import { icon } from "../icons.ts";
import { onSite } from "../site.ts";
import { listenTo, speak, voiceOffer } from "../voice.ts";
import { openCase } from "./play.ts";
import { showTitle } from "./title.ts";

export function openHelp(): void {
  const part = (name: TextKey, text: TextKey, i: Parameters<typeof icon>[0]) => h("li", {}, icon(i), h("div", {}, h("h3", {}, T(name)), h("p", {}, T(text))));
  const key = (k: string, text: TextKey) => h("li", {}, h("kbd", {}, k), T(text));
  sheet("help", T("help.title"), [h("h2", {}, T("help.title")), h("ul", { class: "help-list" }, part("help.move", isTouch() ? "help.move_touch" : "help.move_desk", "compass"), part("help.search", isTouch() ? "help.search_touch" : "help.search_desk", "magnifier"), part("help.confront", "help.confront_text", "talk"), part("help.accuse", "help.accuse_text", "gavel"), part("help.rank", "help.rank_text", "star"), part("help.pages", "help.pages_text", "page")),
    !isTouch() && h("section", {}, h("h3", {}, T("help.keys")), h("ul", { class: "help-keys" }, key("E", "help.key_e"), key("C", "help.key_c"), key("A", "help.key_a"), key("M", "help.key_m"), key("1-9", "help.key_n"), key("Échap", "help.key_esc")))].filter((x) => x !== false));
}

const briefingWords = () => inv().case.briefing.join(" ");
export const briefingText = () => [listenTo(briefingWords()), h("div", { class: "briefing-text" }, inv().case.briefing.map((p) => h("p", {}, p))), h("h3", {}, T("briefing.notions")), h("ul", { class: "chips" }, inv().case.notions.map((n) => h("li", {}, n)))];
export function openBriefing(): void {
  const s = sheet("briefing", T("briefing.label"), [h("p", { class: "eyebrow" }, T("briefing.label")), h("h2", {}, inv().case.title), voiceOffer(briefingWords()), ...briefingText(), h("p", { class: "aside" }, T(isTouch() ? "help.move_touch" : "help.move_desk"), " ", T(isTouch() ? "help.search_touch" : "help.search_desk")), h("button", { type: "button", class: "btn", autofocus: true, onclick: () => s.close() }, T("briefing.start"))]);
  speak(briefingWords());
}

export function confirmReplay(caseId: string): void { confirm(T("replay.title"), T("replay.text"), T("replay.confirm"), () => openCase(caseId, true)); }
function confirm(title: string, text: string, yes: string, run: () => void): void {
  const s = sheet("confirm", title, [h("h2", {}, title), h("p", {}, text), h("div", { class: "actions" }, h("button", { type: "button", class: "btn danger", onclick: () => { s.close(); closeSheets(); run(); } }, yes), h("button", { type: "button", class: "btn ghostly", autofocus: true, onclick: () => s.close() }, T("common.cancel")))]);
}

export function openAchievements(): void {
  const { achievements, cases } = content, won = game.progress.unlocked;
  sheet("achievements", T("achievements.title"), [h("h2", {}, T("achievements.title")), h("p", { class: "lead" }, T("achievements.count", { n: won.length, total: achievements.length })),
    h("ul", { class: "medals" }, achievements.map((a) => {
      const done = won.includes(a.id), { value, target } = achievementProgress(a, game.progress, cases);
      return h("li", { class: done ? "done" : "" }, h("span", { class: "medal" }, icon(a.icon)), h("div", {}, h("h3", {}, a.name), h("p", {}, a.description, onSite() && h("b", {}, ` ${T("achievements.site_xp", { n: a.site_xp })}`)),
        done ? h("p", { class: "tag" }, icon("check"), T("achievements.done")) : h("p", { class: "gauge" }, h("progress", { max: target, value, "aria-label": a.name }), T("achievements.progress", { value, target }))));
    }))]);
}

/** Revient aux dossiers et dit si la partie est bien gardée */
function leave(): void {
  closeSheets(); showTitle(); // showTitle quitte l'enquête, donc l'enregistre
  toast("plain", h("p", {}, T(game.save.persistent ? "hud.saved" : "hud.saved_off")));
}

export function openSettings(): void {
  const range = (key: "music_volume" | "ambience_volume" | "sfx_volume" | "move_sensitivity", label: TextKey, min: number, max: number, step: number) => {
    const out = h("output", {}, Math.round(game.settings[key] * 100) + " %");
    return h("label", { class: "row" }, h("span", {}, T(label)), h("input", { type: "range", min, max, step, value: game.settings[key], oninput: (e: Event) => { const v = Number((e.target as HTMLInputElement).value); out.textContent = Math.round(v * 100) + "\u00a0%"; game.changeSettings({ [key]: v }); }, onchange: () => { if (key !== "move_sensitivity") game.cue("click"); } }), out);
  };
  const check = (key: "muted" | "read_aloud" | "typewriter" | "reduced_motion" | "effects" | "minimap", label: TextKey) => h("label", { class: "row check" }, h("span", {}, T(label)), h("input", { type: "checkbox", role: "switch", checked: key === "effects" ? game.settings.effects !== false : game.settings[key] ?? false, onchange: (e: Event) => game.changeSettings({ [key]: (e.target as HTMLInputElement).checked }) }));
  const pick = <K extends "text_speed" | "controls">(key: K, label: TextKey, options: Settings[K][]) => h("fieldset", { class: "row" }, h("legend", {}, T(label)), h("div", { class: "segments" }, options.map((o) => h("label", {}, h("input", { type: "radio", name: key, value: o, checked: game.settings[key] === o, onchange: () => game.changeSettings({ [key]: o }) }), h("span", {}, T(`settings.${o}`))))));
  sheet("settings", T("settings.title"), [h("h2", {}, T("settings.title")), ...(game.investigation ? [h("button", { type: "button", class: "btn small leave", onclick: leave }, icon("back"), T("hud.leave"))] : []),
    h("div", { class: "settings-grid" },
      h("section", {}, h("h3", {}, T("settings.sound")), range("music_volume", "settings.music", 0, 1, 0.05), range("ambience_volume", "settings.ambience", 0, 1, 0.05), range("sfx_volume", "settings.sfx", 0, 1, 0.05), check("muted", "settings.muted"), check("read_aloud", "settings.read_aloud"), h("p", { class: "aside no-voice" }, T("settings.no_voice"))),
      h("section", {}, h("h3", {}, T("settings.display")), check("typewriter", "settings.typewriter"), pick("text_speed", "settings.text_speed", ["slow", "normal", "fast"]), check("reduced_motion", "settings.reduced_motion"), check("effects", "settings.effects"), check("minimap", "settings.minimap")),
      h("section", {}, h("h3", {}, T("settings.moves")), !isTouch() && pick("controls", "settings.controls", ["both", "keyboard", "pointer"]), range("move_sensitivity", "settings.sensitivity", 0.5, 1.5, 0.1)),
      h("section", {}, h("h3", {}, T("settings.data")), game.save.persistent && h("p", { class: "aside" }, T("settings.auto")), game.investigation && h("button", { type: "button", class: "btn small ghostly", onclick: () => confirmReplay(inv().case.id) }, T("closing.replay")), h("button", { type: "button", class: "btn small danger", onclick: () => confirm(T("settings.reset"), T("settings.reset_text"), T("settings.reset_confirm"), () => { game.resetProgress(); showTitle(); toast("plain", h("p", {}, T("settings.reset_done"))); }) }, T("settings.reset"))),
    ),
    h("div", { class: "actions" }, h("button", { type: "button", class: "btn small ghostly", onclick: openHelp }, icon("help"), T("title.help")))]);
}

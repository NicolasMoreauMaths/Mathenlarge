import { canOpen } from "../../engine/capsules.ts";
import { beatenCharacters } from "../../engine/progress.ts";
import type { Mode } from "../../schemas/common.ts";
import type { App, Screen } from "../app.ts";
import { icon } from "../art.ts";
import { avatarPic, myAvatar } from "../avatar.ts";
import { freshAvatars } from "../../engine/profile.ts";
import { h } from "../dom.ts";
import { placeOf } from "../scene.ts";
import { daily, dayName, squares, today, triedToday } from "./daily.ts";
import { formatNumber } from "../../engine/math/quantity.ts";
import { capsules } from "./capsules.ts";
import { jukebox } from "./jukebox.ts";
import { museum } from "./museum.ts";
import { profile as myProfile } from "./profile.ts";
import { settings } from "./settings.ts";
import { freeSetup, setup, story, training } from "./setup.ts";
import { titleScreen } from "./title.ts";

/** Toile rayée à festons, étirée à la largeur du stand ; le trait garde son épaisseur. */
const AWNING = `<svg viewBox="0 0 80 24" preserveAspectRatio="none">${Array.from({ length: 8 }, (_, i) => `<path d="M${8 + i * 8} 0H${16 + i * 8 > 72 ? 72 : 16 + i * 8}L${(i + 1) * 10} 17a5 6 0 0 1 -10 0Z" fill="${i % 2 ? "#FFFDF5" : "var(--main)"}" stroke="#14101C" stroke-width="4" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`).join("")}</svg>`;

/** Un stand de la foire : toile rayée, comptoir, enseigne. */
export const stall = (opts: { art: string[]; name: string; text?: string; main: string; accent: string; onclick: () => void; cls?: string; tag?: HTMLElement | null; more?: HTMLElement[]; focus?: boolean }): HTMLElement =>
  h("button", { type: "button", class: `stall ${opts.cls ?? ""}`, style: `--main:${opts.main};--accent:${opts.accent}`, onclick: opts.onclick, "data-focus": opts.focus },
    h("span", { class: "awning", "aria-hidden": "true", html: AWNING }),
    h("span", { class: "window", "aria-hidden": "true" }, ...opts.art.map((a) => icon(a))),
    h("span", { class: "sign" }, h("b", {}, opts.name), opts.text ? h("small", {}, opts.text) : null, ...(opts.more ?? [])),
    opts.tag ?? null);

export const hub = (app: App): Screen => {
  const { content, t, profile } = app, { menu } = content.scenes, back = () => hub(app);
  setTimeout(() => app.offerTilt(), 400);
  const colors: Record<Mode, [string, string]> = { story: ["#FF5A36", "#FFD23F"], mixtape: ["#6A00F4", "#C6FF00"], free: ["#00A6A6", "#FF9AC4"], training: ["#0B7A75", "#FFB703"], relay: ["#0077FF", "#FFE94E"], daily: ["#D6006C", "#FFD23F"] };
  const open: Record<Mode, () => Screen> = {
    story: () => story(app), mixtape: () => setup(app, { mode: "mixtape", target: { kind: "all" } }, back),
    free: () => freeSetup(app), training: () => training(app), relay: () => setup(app, { mode: "relay", target: { kind: "all" } }, back), daily: () => daily(app),
  };
  // Le jeu libre s'ouvre avec le premier boss battu.
  const fresh = profile.stats.rounds === 0, freeOpen = beatenCharacters(content, profile).length > 0, freeNew = freeOpen && !profile.stats.longest_free;
  const modes = (Object.keys(open) as Mode[]).filter((m) => m !== "daily").map((m) => { const shut = m === "free" && !freeOpen, el = stall({
    art: [menu[m]], name: content.rules.modes[m].label, text: shut ? t("hub.free_locked") : content.rules.modes[m].description, cls: shut ? "shut-stall" : "", main: colors[m][0], accent: colors[m][1], onclick: () => app.go(open[m]), focus: m === "story",
    tag: fresh && m === "story" ? h("span", { class: "start-here" }, icon("main"), t("hub.first")) : shut ? h("span", { class: "won-tag" }, icon("cadenas")) : m === "free" && freeNew ? h("span", { class: "start-here" }, icon("main"), t("hub.free_open")) : null,
  }); if (shut) el.setAttribute("disabled", ""); return el; });
  const tried = triedToday(app);
  const banner = h("button", { type: "button", class: "choice daily-banner", onclick: () => app.go(open.daily) },
    h("span", { class: "calendar", "aria-hidden": "true" }, icon(menu.daily), h("b", {}, String(Number(today().slice(8))))),
    h("span", { class: "daily-text" }, h("b", {}, content.rules.modes.daily.label), h("small", {}, tried ? t("daily.banner_done", { n: formatNumber(tried.score) }) : t("daily.banner", { jour: dayName(today()) }))),
    // Sur ordinateur, le bandeau devient une affiche : les cases du jour et un vrai bouton.
    h("span", { class: "kiosk-foot" }, tried ? squares(app, tried) : icon("jeton"), tried ? null : h("b", {}, t("end.tokens", { n: content.rules.capsules.tokens_per_daily })), h("span", { class: "btn go" }, t(tried ? "daily.see" : "nav.go"))),
    tried ? icon("coche") : fresh ? null : h("em", {}, t("daily.new")));
  const side = (key: "capsules" | "museum" | "jukebox" | "settings", make: () => Screen, tag: string | null = null) =>
    h("button", { type: "button", class: "btn ticket", onclick: () => app.go(make) }, icon(menu[key]), h("span", {}, t(`hub.${key}`)), tag ? h("em", {}, tag) : null);
  const me = myAvatar(app), news = freshAvatars(profile).length > 0;
  const bar = app.bar(t("hub.title"), () => app.go(() => titleScreen(app)));
  bar.querySelector(".purse")!.before(h("button", { type: "button", class: "me", "data-cue": "", "aria-label": t("profile.open", { name: me.name }), onclick: () => app.go(() => myProfile(app, news ? "avatars" : "stamps")) }, avatarPic(app, me), h("span", {}, t("profile.title")), news ? h("em", {}, t("profile.new")) : null));
  return {
    theme: content.audio.screens.title,
    back: () => app.go(() => titleScreen(app)),
    el: h("main", { class: "screen in-place hub" }, placeOf(app, "fair"), bar,
      h("div", { class: "fairground" }, banner, h("div", { class: "stalls" }, ...modes)),
      h("nav", { class: "tickets" }, side("capsules", () => capsules(app), canOpen(content, profile) ? t("hub.can_open") : null), side("museum", () => museum(app)), side("jukebox", () => jukebox(app)), side("settings", () => settings(app)))),
    key: (e) => { const m = (Object.keys(open) as Mode[])[Number(e.key) - 1]; if (m && (m !== "free" || freeOpen)) app.go(open[m]); return !!m; },
  };
};

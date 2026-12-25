// Le défi du jour : une série commune à toute la classe, un seul essai qui compte, un résultat à comparer.

import { dailyRun, dayOf, configFrom } from "../../engine/profile.ts";
import type { Daily } from "../../engine/profile.ts";
import { formatNumber } from "../../engine/math/quantity.ts";
import type { App, Screen } from "../app.ts";
import { icon } from "../art.ts";
import { h } from "../dom.ts";
import { placeOf } from "../scene.ts";
import { openCharacters } from "../../engine/picker.ts";
import { stampMark } from "../avatar.ts";
import { stampFor } from "../../engine/stamps.ts";
import { hub } from "./hub.ts";
import { profile as myProfile } from "./profile.ts";
import { play } from "./play.ts";

export const today = (): string => dayOf(new Date());
/** « 24 décembre » ; à midi, pour ne pas glisser d'un jour. */
export const dayName = (day: string, weekday = false): string => new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", ...(weekday && { weekday: "long" }) }).format(new Date(`${day}T12:00:00`));
/** L'essai du jour, s'il a commencé. */
export const triedToday = (app: App): Daily | null => app.profile.daily?.day === today() ? app.profile.daily : null;

const total = (app: App) => app.content.rules.modes.daily.rounds_total ?? 0;

/** Une case par manche : réussie, ratée, ou pas jouée. La dernière est le boss. */
export const squares = (app: App, d: Daily): HTMLElement => {
  const won = d.rounds.filter((r) => r.won).length, n = total(app);
  return h("div", { class: "squares", role: "img", "aria-label": app.t("daily.squares", { n: won, m: n }) },
    ...Array.from({ length: n }, (_, i) => { const r = d.rounds[i], boss = i === n - 1; return h("i", { class: `${r ? (r.won ? "won" : "missed") : ""} ${boss ? "boss" : ""}`, style: `--i:${i}` }, r ? icon(r.won ? (boss ? "couronne" : "coche") : "croix") : boss ? icon("couronne") : null); }));
};

/** Le tampon gagné aujourd'hui ; sinon, ce qu'il fallait pour l'avoir. */
export const stampLine = (app: App, d: Daily): HTMLElement | null => {
  if (!d.done) return null;
  const g = stampFor(app.content, d.rounds.filter((r) => r.won).length);
  return g ? h("div", { class: "stamped" }, stampMark(app, d.day, g), h("span", {}, app.t("daily.stamp", { name: g.label }))) : h("p", { class: "small" }, app.t("daily.no_stamp", { n: app.content.rules.stamps[0]!.wins }));
};
export const bookButton = (app: App): HTMLElement => app.button(app.t("daily.book"), () => app.go(() => myProfile(app)), { art: app.content.scenes.menu.stamps });

/** Le texte à coller dans un message : la date, la classe, les cases, le score. Rien sur le joueur, aucune réponse. */
export const shareText = (app: App, d: Daily): string => [
  app.t("daily.share", { titre: app.content.texts.title, jour: dayName(d.day), classe: `${d.level[0]}ᵉ` }),
  Array.from({ length: total(app) }, (_, i) => { const r = d.rounds[i]; return !r ? "⬜" : r.boss && r.won ? "👑" : r.won ? "🟩" : "🟥"; }).join(""),
  app.t("end.score", { n: formatNumber(d.score) }),
].join("\n");

export const copyButton = (app: App, d: Daily): HTMLElement => {
  const { t } = app;
  const b = app.button(t("daily.copy"), () => { void copy(); }, { cls: "gold", art: "etiquette" });
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shareText(app, d));
      b.querySelector("span:last-child")!.textContent = t("daily.copied");
    } catch {
      // Page ouverte depuis un fichier, ou navigateur qui refuse : le texte s'affiche, déjà sélectionné.
      const area = h("textarea", { readonly: true, rows: 4, "aria-label": t("daily.copy") });
      area.value = shareText(app, d);
      app.dialog(h("div", { class: "copy-box" }, h("h2", {}, t("daily.copy")), h("p", {}, t("daily.copy_help")), area));
      area.focus(); area.select();
    }
  };
  b.setAttribute("aria-live", "polite");
  return b;
};

/** Partie neuve : le premier essai du jour compte, les suivants sont hors concours. */
export const playDaily = (app: App): Screen => play(app, configFrom(app.profile, dailyRun(app.profile, today(), app.profile.level ?? "6e", app.content.rules.daily_difficulty)), () => playDaily(app));

export const daily = (app: App): Screen => {
  const { content, t, profile } = app, back = () => app.go(() => hub(app)), rules = content.rules.modes.daily, tried = triedToday(app), level = tried?.level ?? profile.level ?? "6e";
  const launch = app.button(t(tried ? "daily.replay" : "nav.start"), () => app.go(() => playDaily(app)), { cls: tried ? "" : "go huge", focus: true });
  return {
    theme: content.audio.screens.daily, back,
    el: h("main", { class: "screen in-place daily" }, placeOf(app, "daily"), app.bar(rules.label, back),
      h("section", { class: "poster daily-poster" },
        h("div", { class: "calendar", "aria-hidden": "true" }, icon(content.scenes.menu.daily), h("b", {}, String(Number(today().slice(8))))),
        h("h2", {}, dayName(today(), true)),
        h("p", {}, tried ? t(tried.done ? "daily.come_back" : "daily.unfinished") : rules.description),
        tried ? squares(app, tried) : h("ul", { class: "facts" }, h("li", {}, icon("manette"), t("daily.length", { n: rules.rounds_before_boss })), h("li", {}, icon("livre"), `${t("setup.level")} : ${level[0]}ᵉ`), h("li", {}, icon("jeton"), t("end.tokens", { n: content.rules.capsules.tokens_per_daily })), h("li", {}, icon(content.scenes.menu.stamps), t("daily.stamp_goal", { n: content.rules.stamps[0]!.wins }))),
        tried ? stampLine(app, tried) : null,
        tried ? h("strong", { class: "final" }, t("end.score", { n: formatNumber(tried.score) })) : h("p", { class: "one-try" }, icon("bombe"), h("span", {}, t("daily.one_try"))),
        h("div", { class: "row" }, tried ? copyButton(app, tried) : null, bookButton(app), launch),
        tried ? h("small", {}, t("daily.replay_help")) : null),
      h("div", { class: "daily-crowd" }, ...openCharacters(content, level).slice(-5).map((c, i) => app.bust(c.id, (["joie", "malice", "triomphe"] as const)[i % 3]).el))),
  };
};

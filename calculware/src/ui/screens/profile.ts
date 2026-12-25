// Mon profil : l'avatar du joueur, son carnet de tampons et les avatars à gagner. Tout reste sur l'appareil.

import { ownsAvatar, progressOf } from "../../engine/achievements.ts";
import { formatNumber } from "../../engine/math/quantity.ts";
import { freshAvatars, wearAvatar } from "../../engine/profile.ts";
import { monthNextTo, monthWeeks, stampCount, stampOf, undatedStamps } from "../../engine/stamps.ts";
import type { Avatar } from "../../schemas/avatars.ts";
import type { App, Screen } from "../app.ts";
import { icon } from "../art.ts";
import { avatarPic, myAvatar, stampMark } from "../avatar.ts";
import { h, replay } from "../dom.ts";
import { placeOf } from "../scene.ts";
import { daily, dayName, today, triedToday } from "./daily.ts";
import { hub } from "./hub.ts";

type Tab = "stamps" | "avatars";

const monthName = (month: string): string => new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" }).format(new Date(`${month}-15T12:00:00`));
/** « lun. », « mar. »… en partant d'un lundi. */
const WEEKDAYS = Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat("fr-FR", { weekday: "short", timeZone: "UTC" }).format(new Date(Date.UTC(2024, 0, 1 + i))));

export const profile = (app: App, start: Tab = "stamps"): Screen => {
  const { content, t } = app, back = () => app.go(() => hub(app)), now = today();
  const fresh = new Set(freshAvatars(app.profile));
  const card = h("section", { class: "poster pass" }), tabs = h("div", { class: "tabs", role: "tablist" }), body = h("div", { class: "museum-body pass-body" });
  let tab = start, month = now.slice(0, 7);

  const share = (a: Avatar) => { const { value, goal } = progressOf(content, app.profile, { condition: a.condition! }); return { value: Math.min(value, goal), goal }; };
  const meter = (a: Avatar) => { const { value, goal } = share(a); return goal > 1 ? h("div", { class: "meter", style: `--p:${value / goal}` }, h("i"), h("span", {}, `${formatNumber(value)} / ${formatNumber(goal)}`)) : null; };

  const drawCard = () => {
    const p = app.profile, me = myAvatar(app), best = Math.max(0, ...Object.values(p.days).map((d) => d.score));
    // L'avatar le plus proche d'être gagné, pour avoir envie de continuer.
    const next = content.avatars.filter((a) => !ownsAvatar(p, a) && !a.secret).map((a) => { const s = share(a); return { a, k: s.value / s.goal }; }).sort((x, y) => y.k - x.k)[0]?.a;
    card.replaceChildren(...[
      h("div", { class: "pass-face" }, avatarPic(app, me), h("h2", {}, me.name)),
      h("ul", { class: "pass-facts" },
        h("li", {}, icon(content.scenes.menu.stamps), t("profile.stamp_total", { n: stampCount(content, p) })),
        h("li", {}, icon(content.scenes.menu.daily), t("profile.days", { n: p.daily_days })),
        best ? h("li", {}, icon("trophee"), t("profile.best_day", { n: formatNumber(best) })) : null,
        h("li", {}, icon("manette"), t("profile.wins", { n: formatNumber(p.stats.wins) })),
        h("li", {}, icon("flamme"), t("profile.streak", { n: p.stats.best_streak }))),
      next ? h("div", { class: "pass-next" }, avatarPic(app, next, false), h("div", {}, h("small", {}, t("profile.next")), h("b", {}, next.how!), meter(next))) : null].filter((x) => x !== null));
  };

  /** Une page du carnet : un mois, une case par jour. */
  const stamps = () => {
    const p = app.profile, first = [...Object.keys(p.days), now].sort()[0]!.slice(0, 7), older = undatedStamps(p), current = now.slice(0, 7);
    const turn = (step: number, label: string, off: boolean) => h("button", { type: "button", class: `btn round turn ${step > 0 ? "after" : ""}`, "aria-label": label, disabled: off, onclick: () => { month = monthNextTo(month, step); render(); } }, h("i", { class: "chevron" }));
    const cell = (day: string | null) => {
      if (!day) return h("i", { class: "day off" });
      const d = p.days[day], grade = stampOf(content, p, day), jour = dayName(day);
      const told = grade ? t("profile.day_stamp", { jour, tampon: grade.label, n: d!.wins }) : d ? t("profile.day_played", { jour, n: d.wins }) : t("profile.day_none", { jour });
      return h("div", { class: `day ${day === now ? "today" : ""} ${day > now ? "later" : ""}`, role: "img", "aria-label": told, title: d ? told : undefined }, h("small", {}, String(Number(day.slice(8)))), grade ? stampMark(app, day, grade, false) : d ? h("b", { class: "played" }, `${d.wins}/${content.rules.modes.daily.rounds_total}`) : null);
    };
    return h("div", { class: "book" },
      h("div", { class: "book-head" }, turn(-1, t("profile.month_before"), month <= first), h("h2", { "aria-live": "polite" }, monthName(month)), turn(1, t("profile.month_after"), month >= current)),
      h("div", { class: "book-page" }, ...WEEKDAYS.map((d) => h("small", { class: "weekday" }, d)), ...monthWeeks(month).flat().map(cell)),
      h("div", { class: "book-foot" },
        ...content.rules.stamps.map((g) => h("span", { class: "seal-key" }, stampMark(app, now, g, false), t("profile.key", { tampon: g.label, n: g.wins }))),
        older ? h("b", {}, t("profile.older", { n: older })) : null,
        triedToday(app) ? null : app.button(t("profile.today"), () => app.go(() => daily(app)), { cls: "go", art: content.scenes.menu.daily })));
  };

  const avatars = () => {
    const p = app.profile, mine = content.avatars.filter((a) => ownsAvatar(p, a));
    return h("div", { class: "faces" }, h("p", { class: "faces-head" }, h("b", {}, t("profile.avatar_count", { n: mine.length, m: content.avatars.length })), ` · ${t("profile.choose")}`),
      ...content.avatars.map((a) => {
        const owned = ownsAvatar(p, a), hide = a.secret && !owned, on = p.avatar === a.id;
        const inside = [avatarPic(app, a, owned), h("b", {}, hide ? t("profile.secret") : a.name)];
        return owned
          ? h("button", { type: "button", class: `face ${on ? "on" : ""}`, "data-avatar": a.id, "aria-pressed": on ? "true" : "false", onclick: () => pick(a) }, ...inside, fresh.has(a.id) ? h("em", {}, t("profile.new")) : null)
          : h("div", { class: "face locked", "data-avatar": a.id }, ...inside, h("small", {}, hide ? t("profile.secret_text") : a.how!), hide ? null : meter(a));
      }));
  };
  const pick = (a: Avatar) => {
    app.cue("ui_click");
    app.update(wearAvatar(content, app.profile, a.id));
    drawCard(); render();
    replay(card.querySelector<HTMLElement>(".avatar")!, "hop-in");
    body.querySelector<HTMLElement>(`[data-avatar="${a.id}"]`)?.focus({ preventScroll: true });
  };

  const render = () => {
    const y = body.scrollTop, same = body.dataset.tab === tab;
    const TABS: [Tab, string, string][] = [["stamps", t("profile.stamps"), content.scenes.menu.stamps], ["avatars", t("profile.avatars"), "masques"]];
    tabs.replaceChildren(...TABS.map(([id, label, art]) => h("button", { type: "button", class: `tab ${id === tab ? "on" : ""}`, role: "tab", "aria-selected": id === tab ? "true" : "false", onclick: () => { tab = id; render(); } }, icon(art), h("span", {}, label), id === "avatars" && fresh.size && tab !== id ? h("em", {}, String(fresh.size)) : null)));
    body.dataset.tab = tab;
    body.replaceChildren(tab === "stamps" ? stamps() : avatars());
    body.scrollTop = same ? y : 0;
    // Vus une fois, les nouveaux avatars ne sont plus annoncés ailleurs.
    if (tab === "avatars" && freshAvatars(app.profile).length) app.update({ ...app.profile, avatars_seen: [...app.profile.avatars] });
  };
  drawCard(); render();
  return {
    theme: content.audio.screens.museum, back,
    el: h("main", { class: "screen in-place profile" }, placeOf(app, "daily"), app.bar(t("profile.title"), back), h("div", { class: "pass-side" }, card), h("div", { class: "pass-main" }, tabs, body)),
  };
};

// Les succès : l'annonce quand on en gagne un, et l'album.

import type { Content } from "../content/types.ts";
import type { Achievement } from "../schemas/achievements.ts";
import type { Profile } from "../schemas/save.ts";
import { dialog, fill, h, icon } from "./dom.ts";
import { creditSite, onSite } from "./site.ts";
import { sound } from "./sound.ts";

function badge(a: Achievement | null, won = false): HTMLElement {
  return h("span", { class: "badge", "aria-hidden": "true" }, icon(a ? `s-${a.icon}` : "s-secret"), won && icon("check"));
}

let tray: HTMLElement | null = null;
let last = 0;
const SHOWN = 2600;
/** Les annonces passent une par une, pour ne jamais recouvrir le jeu. */
export function announce(content: Content, list: Achievement[]): void {
  if (!list.length) return;
  tray ??= document.body.appendChild(h("div", { class: "tray", role: "status" }));
  for (const a of list) {
    const xp = creditSite([a]); // tout de suite, même si l'annonce attend son tour
    const now = performance.now(), start = Math.max(now, last);
    last = start + SHOWN + 400;
    setTimeout(() => show(a, xp), start - now);
  }
  const show = (a: Achievement, xp: number) => {
    sound.effect("trophy", 0.15);
    const el = h("div", { class: "toast" }, badge(a), h("div", {}, h("small", {}, content.texts.achievements.unlocked + (xp ? ` · ${fill(content.texts.achievements.site_xp, { n: xp })}` : "")), h("strong", {}, a.title)));
    tray!.append(el);
    setTimeout(() => el.classList.add("gone"), SHOWN);
    setTimeout(() => el.remove(), SHOWN + 380);
  };
}

export function trophiesDialog(content: Content, profile: Profile): void {
  const t = content.texts.achievements, got = (a: Achievement) => profile.achievements.includes(a.id);
  dialog(`${t.title} : ${fill(t.count, { n: content.achievements.filter(got).length, total: content.achievements.length })}`,
    [h("ul", { class: "album" }, content.achievements.map((a) => {
      const hidden = a.secret && !got(a);
      return h("li", { class: got(a) ? "known" : "" }, badge(hidden ? null : a, got(a)), h("div", {}, h("strong", {}, hidden ? t.secret : a.title, got(a) && h("i", { class: "unseen" }, ` (${t.got})`)), h("span", {}, hidden ? t.secret_text : a.text), onSite() && h("b", {}, fill(t.site_xp, { n: a.site_xp }))));
    }))], [{ label: content.texts.common.close, primary: true }], "large-dialog");
}

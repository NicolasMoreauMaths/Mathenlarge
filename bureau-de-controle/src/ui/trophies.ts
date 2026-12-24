// Les succès : l'annonce quand on en gagne un, et l'album.

import type { Content } from "../content/types.ts";
import type { Achievement } from "../schemas/achievements.ts";
import type { Profile } from "../schemas/save.ts";
import { dialog, fill, h } from "./dom.ts";
import { creditSite, onSite } from "./site.ts";
import { sound } from "./sound.ts";

const L = `fill="none" stroke="#1f2421" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const S = `stroke="#1f2421" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const ICON: Record<Achievement["icon"], string> = {
  stamp: `<path d="M18 8 h12 v14 h8 v8 H10 v-8 h8z" fill="#7a4f2d" ${S}/><path d="M9 36 H39" ${L}/>`,
  eye: `<path d="M4 24 Q24 4 44 24 Q24 44 4 24Z" fill="#fff" ${S}/><circle cx="24" cy="24" r="7" fill="#1f2421"/>`,
  flame: `<path d="M24 4 Q38 18 37 29 Q35 43 24 43 Q13 43 11 30 Q11 23 17 18 Q18 24 22 24 Q26 15 24 4Z" fill="#d9772e" ${S}/>`,
  star: `<path d="M24 4 L30 18 L45 19 L33 29 L37 44 L24 35 L11 44 L15 29 L3 19 L18 18Z" fill="#f3e36b" ${S}/>`,
  hundred: `<rect x="5" y="12" width="38" height="24" fill="#f4edd8" ${S}/><path d="M13 19 v11 M20 19 h6 v11 h-6z M31 19 h6 v11 h-6z" ${L}/>`,
  sign: `<path d="M6 15 H20 M13 8 V22 M28 33 H42 M36 8 L12 42" ${L} stroke-width="5"/>`,
  drawer: `<path d="M8 6 H40 V42 H8Z M8 18 H40 M8 30 H40" fill="#c9a66b" ${S}/><path d="M20 12 h8 M20 24 h8 M20 36 h8" ${L}/>`,
  lock: `<path d="M14 22 V15 Q14 6 24 6 Q34 6 34 15 V22" ${L}/><rect x="9" y="22" width="30" height="20" rx="3" fill="#c58b1a" ${S}/><circle cx="24" cy="32" r="3" fill="#1f2421"/>`,
  ticket: `<path d="M4 14 H44 V21 Q39 24 44 28 V35 H4 V28 Q9 24 4 21Z" fill="#c58b1a" ${S}/><path d="M16 14 V35" ${L} stroke-dasharray="3 5"/>`,
  shelf: `<path d="M4 38 H44" ${L} stroke-width="6"/><path d="M8 20 h12 v16 h-12z" fill="#a63d32" ${S}/><path d="M28 24 h12 l-2 12 h-8z" fill="#4f9466" ${S}/><path d="M34 24 Q28 14 34 8 Q40 14 34 24" fill="#4f9466" ${S}/>`,
  bridge: `<path d="M3 18 H45 V38 H38 Q36 26 24 26 Q12 26 10 38 H3Z" fill="#b9a27a" ${S}/><path d="M3 11 H45 M10 11 V18 M24 11 V18 M38 11 V18" ${L}/>`,
  purse: `<path d="M16 14 L20 6 H28 L32 14 Q44 26 38 38 Q24 46 10 38 Q4 26 16 14Z" fill="#7a5a80" ${S}/><path d="M16 14 H32" ${L}/><circle cx="24" cy="28" r="6" fill="#f3e36b" ${S}/>`,
  person: `<circle cx="24" cy="15" r="9" fill="#e6b48e" ${S}/><path d="M8 43 Q8 27 24 27 Q40 27 40 43Z" fill="#6d7f4e" ${S}/>`,
  glue: `<path d="M20 5 h8 v9 h-8z" fill="#a63d32" ${S}/><path d="M14 14 H34 V43 H14Z" fill="#f4edd8" ${S}/><path d="M14 24 H34 V34 H14Z" fill="#4f6d7a" ${S}/>`,
  mask: `<circle cx="24" cy="24" r="19" fill="#f4edd8" ${S}/><circle cx="17" cy="23" r="3.5" fill="#1f2421"/><circle cx="31" cy="23" r="3.5" fill="#1f2421"/><path d="M15 32 Q24 39 33 32" ${L}/>`,
  magnifier: `<circle cx="20" cy="20" r="13" fill="#cfe3e6" ${S}/><path d="M30 30 L43 43" ${L} stroke-width="6"/>`,
  potato: `<path d="M8 28 Q6 12 22 10 Q42 8 42 24 Q42 40 24 40 Q10 40 8 28Z" fill="#c9a066" ${S}/><path d="M18 20 h2 M30 18 h2 M26 30 h2 M16 31 h2" ${L}/>`,
  leaf: `<path d="M8 40 Q4 10 42 6 Q44 40 14 36" fill="#4f9466" ${S}/><path d="M8 42 Q18 24 34 15" ${L}/>`,
  potion: `<path d="M19 5 H29 V17 L40 38 Q40 43 35 43 H13 Q8 43 8 38 L19 17Z" fill="#cfe3e6" ${S}/><path d="M13 30 H35 L39 38 Q39 42 35 42 H13 Q9 42 9 38Z" fill="#4f9466"/>`,
  flag: `<path d="M12 5 V44" ${L}/><path d="M12 7 H40 L33 17 L40 27 H12Z" fill="#a63d32" ${S}/>`,
  map: `<path d="M5 11 L18 6 L31 11 L43 6 V37 L31 42 L18 37 L5 42Z" fill="#e8dcc0" ${S}/><path d="M18 6 V37 M31 11 V42" ${L}/>`,
  crown: `<path d="M6 38 L4 14 L15 24 L24 8 L33 24 L44 14 L42 38Z" fill="#f3e36b" ${S}/>`,
};
function badge(a: Achievement | null): HTMLElement {
  const el = h("span", { class: "badge", "aria-hidden": "true" });
  el.innerHTML = a ? `<svg viewBox="0 0 48 48">${ICON[a.icon]}</svg>` : "?";
  return el;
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
    sound.effect("trophy", .15);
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
      return h("li", { class: got(a) ? "known" : "" }, badge(hidden ? null : a), h("div", {}, h("strong", {}, hidden ? t.secret : a.title, got(a) && h("em", {}, ` ✓ ${t.got}`)), h("span", {}, hidden ? t.secret_text : a.text), onSite() && h("b", {}, fill(t.site_xp, { n: a.site_xp }))));
    }))], [{ label: content.texts.common.close, primary: true }]);
}

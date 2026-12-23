// Le salon, le soir. Les dépenses cochées et les situations en cours changent
// le décor : soupe fumante, radiateur allumé, givre… Rien n'est décidé ici.

import type { Content } from "../content/types.ts";
import type { EFFECTS, Expense } from "../schemas/household.ts";
import { h } from "../ui/dom.ts";
import { figureSvg } from "./figure.ts";

const INK = "#1f2421";
const L = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
type Effect = (typeof EFFECTS)[number];
type Picture = Expense["picture"] | "ticket";

/** Petites images des factures, dans un carré de 48. */
const ICON: Record<Picture, string> = {
  rent: `<path d="M6 24 L24 7 L42 24" fill="none" ${L}/><path d="M11 22 V41 H37 V22 L24 10Z" fill="#c9785a" ${L}/><path d="M20 41 V29 H28 V41Z" fill="#7a4f2d" ${L}/>`,
  meal: `<path d="M6 24 H42 Q40 41 24 41 Q8 41 6 24Z" fill="#c58b1a" ${L}/><path d="M17 17 Q13 13 17 8 M25 17 Q21 13 25 8 M33 17 Q29 13 33 8" fill="none" ${L}/>`,
  heating: `<path d="M24 5 Q38 18 37 29 Q35 42 24 43 Q13 42 11 30 Q11 23 17 18 Q18 24 22 24 Q26 16 24 5Z" fill="#d9772e" ${L}/><path d="M24 27 Q31 33 24 40 Q17 34 24 27Z" fill="#f3e36b"/>`,
  medicine: `<rect x="18" y="5" width="12" height="8" fill="#f4edd8" ${L}/><path d="M15 13 H33 V43 H15Z" fill="#a63d32" ${L}/><path d="M15 22 H33 V36 H15Z" fill="#f4edd8" ${L}/><path d="M24 25 V33 M20 29 H28" ${L}/>`,
  doctor: `<path d="M17 15 V9 H31 V15" fill="none" ${L}/><rect x="6" y="15" width="36" height="26" rx="3" fill="#4f6d7a" ${L}/><path d="M24 21 V35 M17 28 H31" fill="none" stroke="#f4edd8" stroke-width="5"/>`,
  repair: `<path d="M8 41 L27 22" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="M8 41 L27 22" stroke="#c58b1a" stroke-width="5" stroke-linecap="round"/><path d="M24 14 Q28 5 37 7 L31 13 L35 18 L42 12 Q43 22 34 25 Q24 26 24 14Z" fill="#a9b0ad" ${L}/>`,
  cake: `<path d="M8 25 H40 V41 H8Z" fill="#e8b0a4" ${L}/><path d="M8 25 H40 V31 Q36 35 32 31 Q28 35 24 31 Q20 35 16 31 Q12 35 8 31Z" fill="#f4edd8" ${L}/><path d="M16 24 V15 M24 24 V13 M32 24 V15" ${L}/><circle cx="16" cy="11" r="2.6" fill="#d9772e"/><circle cx="24" cy="9" r="2.6" fill="#d9772e"/><circle cx="32" cy="11" r="2.6" fill="#d9772e"/>`,
  coat: `<path d="M17 8 L7 16 L11 27 L15 25 V42 H33 V25 L37 27 L41 16 L31 8 L24 14Z" fill="#4f6d7a" ${L}/><path d="M24 14 V42" ${L}/>`,
  ticket: `<path d="M4 14 H44 V21 Q39 24 44 28 V35 H4 V28 Q9 24 4 21Z" fill="#c58b1a" ${L}/><path d="M16 14 V35" fill="none" ${L} stroke-dasharray="3 5"/><path d="M23 21 H37 M23 28 H33" fill="none" ${L}/>`,
  bill: `<path d="M12 6 H36 V42 L30 38 L24 42 L18 38 L12 42Z" fill="#f4edd8" ${L}/><path d="M18 15 H30 M18 22 H30 M18 29 H25" fill="none" ${L}/>`,
};
export function billIcon(kind: Picture): HTMLElement {
  const el = h("span", { class: "bill-icon", "aria-hidden": "true" });
  el.innerHTML = `<svg viewBox="0 0 48 48">${ICON[kind]}</svg>`;
  return el;
}

const bowl = (x: number, full: boolean) => `<path d="M${x - 24} 212 H${x + 24} Q${x + 20} 232 ${x} 232 Q${x - 20} 232 ${x - 24} 212Z" fill="#dfe5df" ${L}/>`
  + (full ? `<ellipse cx="${x}" cy="212" rx="24" ry="5.5" fill="#d9772e" ${L}/><g class="steam" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".75"><path d="M${x - 8} 203 q-5 -6 0 -12"/><path d="M${x + 8} 203 q-5 -6 0 -12"/></g>` : `<ellipse cx="${x}" cy="212" rx="24" ry="5.5" fill="#b9c4bd" ${L}/>`);

const ROOM = `<rect x="-140" width="880" height="300" fill="#b98f63"/><path d="${Array.from({ length: 45 }, (_, i) => `M${i * 20 - 140} 0 V246`).join(" ")}" stroke="#a87e54" stroke-width="6" opacity=".5"/>`
  + `<rect x="-140" y="244" width="880" height="56" fill="#6d4a30"/><path d="M-140 244 H740" ${L}/><path d="M-140 262 H740 M-140 282 H740" stroke="#563822" stroke-width="2.5"/>`
  // fenêtre
  + `<rect x="78" y="30" width="112" height="112" fill="#27384a" ${L}/><circle cx="164" cy="56" r="12" fill="#f4edd8"/><path d="M78 142 V112 H98 V122 H112 V98 H136 V120 H152 V106 H190 V142Z" fill="#17222d"/><path d="M104 130 h5 v5 h-5z M122 108 h5 v5 h-5z M168 116 h5 v5 h-5z" fill="#f3e36b"/>`
  + `<g class="snow" fill="#fff"><circle cx="92" cy="46" r="2.4"/><circle cx="118" cy="72" r="2.4"/><circle cx="142" cy="44" r="2.4"/><circle cx="176" cy="88" r="2.4"/><circle cx="104" cy="98" r="2.4"/><circle cx="150" cy="84" r="2.4"/></g>`
  + `<g class="on-cold" fill="#e6f2f4" opacity=".85"><path d="M78 30 H122 Q96 44 78 82Z M190 142 H146 Q176 128 190 92Z M190 30 H166 Q180 40 190 58Z M78 142 V118 Q88 134 104 142Z"/></g>`
  + `<path d="M134 30 V142 M78 86 H190" stroke="#ece6d2" stroke-width="6"/><rect x="78" y="30" width="112" height="112" fill="none" stroke="#ece6d2" stroke-width="8"/><rect x="73" y="25" width="122" height="122" fill="none" ${L}/>`
  // radiateur
  + `<g class="radiator"><rect x="84" y="172" width="100" height="64" rx="5" fill="#cfd2c8" ${L}/><path d="M104 178 V230 M124 178 V230 M144 178 V230 M164 178 V230" fill="none" ${L}/><path d="M94 236 V246 M174 236 V246" ${L}/></g>`
  + `<g class="on-heating"><rect x="84" y="172" width="100" height="64" rx="5" fill="#d9772e" opacity=".55"/><g class="steam" fill="none" stroke="#f3c96b" stroke-width="4" stroke-linecap="round"><path d="M104 164 q-7 -8 0 -16"/><path d="M134 164 q-7 -8 0 -16"/><path d="M164 164 q-7 -8 0 -16"/></g></g>`
  + `<g class="on-broken"><g class="steam" fill="#8d8f8a" stroke="${INK}" stroke-width="2"><circle cx="150" cy="160" r="9"/><circle cx="162" cy="148" r="7"/><circle cx="170" cy="138" r="5"/></g><path d="M112 192 L126 204 L116 210 L132 222" fill="none" stroke="${INK}" stroke-width="4"/></g>`
  // étagère, cadre et lampe
  + `<path d="M566 118 H690" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="M566 118 H690" stroke="#7a4f2d" stroke-width="5" stroke-linecap="round"/><path d="M576 76 H588 V112 H576Z" fill="#a63d32" ${L}/><path d="M588 70 H602 V112 H588Z" fill="#4f6d7a" ${L}/><path d="M602 80 H612 V112 H602Z" fill="#c58b1a" ${L}/><path d="M640 90 H672 L667 112 H645Z" fill="#b3653a" ${L}/><path d="M656 90 Q640 82 640 62 Q656 68 656 90 Q656 66 674 58 Q676 80 656 90Z" fill="#4f9466" ${L}/><rect x="560" y="160" width="136" height="84" fill="#7a4f2d" ${L}/><path d="M628 160 V244" ${L}/><circle cx="619" cy="202" r="3.5" fill="#c58b1a"/><circle cx="637" cy="202" r="3.5" fill="#c58b1a"/><rect x="-104" y="60" width="120" height="184" fill="#5e7264" ${L}/><path d="M-90 76 H2 V146 H-90Z M-90 160 H2 V232 H-90Z" fill="#6d8474" ${L}/><circle cx="4" cy="154" r="5" fill="#c58b1a" ${L}/>`
  // cadre et lampe
  + `<rect x="252" y="28" width="56" height="42" fill="#e8dcc0" ${L}/><path d="M256 66 L272 46 L284 58 L292 50 L304 66Z" fill="#7fa65a" ${L}/>`
  + `<path d="M356 0 V30" ${L}/><path d="M330 52 Q334 28 356 28 Q378 28 382 52Z" fill="#c58b1a" ${L}/><path d="M330 53 L286 190 H426 L382 53Z" fill="#fff3b8" opacity=".16"/>`;

const TABLE = `<path d="M206 230 H506 L516 246 H196Z" fill="#9a6b41" ${L}/><path d="M214 246 H228 V296 H214Z M484 246 H498 V296 H484Z" fill="#7a4f2d" ${L}/>`
  + `<g class="off-meal">${bowl(270, false)}${bowl(430, false)}</g><g class="on-meal">${bowl(270, true)}${bowl(430, true)}</g>`
  + `<g class="on-medicine"><g transform="translate(362 186)">${ICON.medicine}</g></g><g class="on-doctor"><g transform="translate(530 242)">${ICON.doctor}</g></g>`
  + `<g class="on-cake"><g transform="translate(312 176) scale(1.25)">${ICON.cake}</g></g>`;

export type Homeroom = { el: HTMLElement; update: (pictures: Picture[], effects: Effect[], mood: { sad: string[]; sick: string[] }, happy: boolean) => void };

export function homeroom(content: Content, bubble: { name: string; text: string } | null): Homeroom {
  const { family } = content.household;
  // trois places derrière la table ; la plus petite silhouette est la plus basse
  const seats = family.length === 1 ? [350] : family.length === 2 ? [430, 270] : [430, 270, 350];
  const people = family.map((m, i) => {
    const H = 330 * m.size, W = H * 200 / 440, x = seats[i]! - W / 2, y = 246 - H * 0.62;
    const at = `x="${x}" y="${y}" width="${W}" height="${H}" `;
    // couverture et thermomètre, dans le repère du personnage
    const ill = `<svg ${at}viewBox="0 -30 200 440" class="ill"><path d="M18 300 Q14 176 72 158 Q100 178 128 158 Q186 176 182 300Z" fill="#7f9b8a" ${L}/><path d="M60 170 L50 300 M100 176 V300 M140 170 L150 300 M20 220 H180 M18 262 H182" stroke="#5d7a68" stroke-width="5"/><path d="M106 126 L146 112" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M106 126 L144 113" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M106 126 L122 120" stroke="#b3261e" stroke-width="4" stroke-linecap="round"/><circle cx="76" cy="113" r="9" fill="#d9584a" opacity=".5"/><circle cx="126" cy="113" r="9" fill="#d9584a" opacity=".5"/></svg>`;
    return `<g class="figure neutral" data-who="${i}">${figureSvg(m.look, "full").replace("<svg ", `<svg ${at}`)}${ill}</g>`;
  });
  const art = h("div", { class: "room-art", "aria-hidden": "true" });
  art.innerHTML = `<svg viewBox="-140 0 880 300" preserveAspectRatio="xMidYMax slice">${ROOM}${people.join("")}${TABLE}<rect class="on-cold" x="-140" width="880" height="300" fill="#7fb4c4" opacity=".2"/></svg>`;
  const el = h("div", { class: "room" }, art, bubble && h("p", { class: "bubble pop" }, h("strong", {}, bubble.name), h("span", {}, bubble.text)));
  return {
    el,
    update(pictures, effects, mood, happy) {
      art.className = ["room-art", ...pictures.map((p) => `show-${p}`), ...effects.map((e) => `show-${e}`)].join(" ");
      family.forEach((m, i) => {
        const down = mood.sad.includes(m.id), ill = mood.sick.includes(m.id);
        art.querySelector(`[data-who="${i}"]`)!.setAttribute("class", `figure ${down ? "sad" : happy ? "happy" : "neutral"}${ill ? " unwell" : ""}`);
      });
    },
  };
}

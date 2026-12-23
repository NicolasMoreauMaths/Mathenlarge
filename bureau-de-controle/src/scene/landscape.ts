// Le fleuve et le Grand Pont : au chantier le soir, dans l'intro et dans les
// fins. Le pont se construit depuis les deux rives, une tranche par pièce.

import type { Content } from "../content/types.ts";
import type { ENDING_PICTURES } from "../schemas/story.ts";
import type { Look } from "../schemas/visitors.ts";
import { h } from "../ui/dom.ts";
import { figureSvg } from "./figure.ts";

type Actor = (typeof ENDING_PICTURES)[number] | "site" | "station" | "none";
export type View = { time: "day" | "dawn" | "night"; /** pièces posées, puis celles du jour */ done: number; fresh?: number; actor?: Actor };

const INK = "#1f2421";
const L = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const LEFT = 180, RIGHT = 620, DECK = 150;
const SKY = { day: ["#8fb8c4", "#e6d9b4"], dawn: ["#7f9fb0", "#f0b878"], night: ["#1b2836", "#3d5266"] } as const;

/** Un personnage en pied, posé à la hauteur `y` (sous les chaussures). */
function person(look: Look, x: number, y: number, size: number, mood = "happy", extra = ""): string {
  const w = size * 200 / 440;
  return `<g class="figure ${mood} ${extra}">${figureSvg(look, "full").replace("<svg ", `<svg x="${x - w / 2}" y="${y - size * 0.99}" width="${w}" height="${size}" `)}</g>`;
}

const arches = [0, 1, 2, 3].map((i) => LEFT + i * 110);
/** Le pont entier : tablier, rails, garde-corps et quatre arches. */
const BRIDGE = `<path d="M${LEFT} ${DECK} H${RIGHT} V250 ${[...arches].reverse().map((x) => `H${x + 98} Q${x + 98} 182 ${x + 55} 182 Q${x + 12} 182 ${x + 12} 250`).join(" ")} H${LEFT}Z" fill="#b9a27a" ${L}/>`
  + `<path d="${arches.map((x) => `M${x + 6} 172 Q${x + 55} 158 ${x + 104} 172`).join(" ")}" fill="none" stroke="#8d7750" stroke-width="3"/>`
  + `<path d="M${LEFT} ${DECK} H${RIGHT} V${DECK + 9} H${LEFT}Z" fill="#7a4f2d" ${L}/><path d="M${LEFT} ${DECK - 14} H${RIGHT} ${Array.from({ length: 23 }, (_, i) => `M${LEFT + i * 20} ${DECK - 14} V${DECK}`).join(" ")}" fill="none" stroke="${INK}" stroke-width="2.5"/>`;

const house = (x: number, y: number, w: number, hgt: number, wall: string, roof: string, lit: string) =>
  `<path d="M${x} ${y} V${y - hgt} H${x + w} V${y}Z" fill="${wall}" ${L}/><path d="M${x - 6} ${y - hgt} L${x + w / 2} ${y - hgt - w * 0.55} L${x + w + 6} ${y - hgt}Z" fill="${roof}" ${L}/><path d="M${x + w * 0.2} ${y - hgt * 0.75} h${w * 0.22} v${w * 0.26} h-${w * 0.22}z M${x + w * 0.6} ${y - hgt * 0.75} h${w * 0.22} v${w * 0.26} h-${w * 0.22}z" fill="${lit}" stroke="${INK}" stroke-width="2"/>`;

const wagon = (x: number, color: string, body = "") => `<path d="M${x} 104 H${x + 78} V142 H${x}Z" fill="${color}" ${L}/><path d="M${x - 3} 104 Q${x + 39} 92 ${x + 81} 104Z" fill="#e8dcc0" ${L}/><path d="M${x + 8} 110 h26 v18 h-26z M${x + 44} 110 h26 v18 h-26z" fill="#fff3c4" stroke="${INK}" stroke-width="2.5"/>${body}<circle cx="${x + 18}" cy="144" r="7" fill="#4d5149" ${L}/><circle cx="${x + 60}" cy="144" r="7" fill="#4d5149" ${L}/>`;
const head = (l: Look, x: number) => `<circle cx="${x}" cy="121" r="7" fill="${l.skin}" stroke="${INK}" stroke-width="2"/><path d="M${x - 7} 120 Q${x} 108 ${x + 7} 120Z" fill="${l.hair_color}"/>`;
const train = (heads: Look[], cls: string) => `<g class="${cls}">${wagon(-90, "#4f6d7a")}${wagon(0, "#a63d32", heads.map((l, i) => head(l, [21, 57, -69][i] ?? 21)).join(""))}`
  + `<path d="M90 142 V96 H122 V108 H176 Q188 110 188 142Z" fill="#c58b1a" ${L}/><path d="M97 103 h18 v15 h-18z" fill="#fff3c4" stroke="${INK}" stroke-width="2.5"/><path d="M156 108 V88 H172 V108Z" fill="${INK}"/><path d="M184 128 L202 144 H184Z" fill="#a63d32" ${L}/><circle cx="104" cy="144" r="7" fill="#4d5149" ${L}/><circle cx="136" cy="142" r="9" fill="#4d5149" ${L}/><circle cx="166" cy="142" r="9" fill="#4d5149" ${L}/>`
  + `<g class="steam" fill="#f4edd8" opacity=".85"><circle cx="160" cy="74" r="9"/><circle cx="144" cy="60" r="12"/><circle cx="122" cy="48" r="15"/></g></g>`;
const lantern = (x: number, y: number) => `<g class="glow"><circle cx="${x}" cy="${y}" r="34" fill="#f3e36b" opacity=".16"/><circle cx="${x}" cy="${y}" r="17" fill="#f3e36b" opacity=".32"/></g><path d="M${x - 7} ${y - 8} h14 v17 h-14z" fill="#f3e36b" ${L}/><path d="M${x} ${y - 8} v-8" ${L}/>`;

const RAFT = `<path d="M0 0 H104 Q104 34 80 38 H24 Q0 34 0 0Z" fill="#f4edd8" ${L}/><path d="M-6 0 H110" ${L} stroke-width="8"/><path d="M52 0 V-96" ${L}/><path d="M55 -92 L108 -22 H55Z" fill="#a63d32" ${L}/><path d="M55 -60 L78 -62 M55 -40 L94 -40" stroke="#f4edd8" stroke-width="5"/>`;

let serial = 0;

export function landscape(content: Content, v: View): HTMLElement {
  const { story, household, visitors } = content;
  const { target } = story.project, night = v.time === "night", actor = v.actor ?? "none";
  const who = (id: string) => story.people.find((p) => p.id === id)?.look;
  const parents = [who("maman"), who("papa")].filter((l) => l !== undefined), family = household.family;
  // les tranches se posent depuis les deux rives et se rejoignent au milieu
  const step = (RIGHT - LEFT) / target;
  const order = Array.from({ length: target }, (_, i) => (i % 2 ? target - 1 - (i - 1) / 2 : i / 2));
  const rects = (from: number, to: number) => order.slice(from, to).map((k) => `<rect x="${LEFT + k * step - 1.6}" y="120" width="${step + 1.7}" height="140"/>`).join("");
  const done = Math.min(v.done, target), old = Math.max(0, done - (v.fresh ?? 0)), id = `pont${++serial}`;
  const lit = night ? "#f3d98a" : "#4e6a72";

  const couple = (x: number, y: number, size: number, mood = "happy") => parents.map((l, i) => person(l, x + i * size * 0.36, y, size, mood, "wave")).join("");
  const scenes: Record<Actor, string> = {
    none: "",
    site: couple(676, 170, 92),
    station: `<g transform="translate(-20 0)">${train([], "still")}</g>`,
    train: couple(676, 162, 78) + train(family.map((m) => m.look), "train"),
    farewell: couple(676, 162, 78) + train(family.map((m) => m.look), "train") + `<g class="hanky"><path d="M150 118 q12 -10 22 0 q-4 10 2 16 q-14 4 -24 -2z" fill="#fff" ${L}/></g>`,
    walk: `<g class="stroll">${couple(330, DECK + 3, 84)}</g>` + family.map((m, i) => person(m.look, 118 + i * 34, 160, 92 * m.size, "happy", "wave")).join(""),
    raft: `<g class="raft"><g transform="translate(330 226)">${who("presque") ? person(who("presque")!, 24, 26, 82) : ""}${family.map((m, i) => person(m.look, 74 + i * 20, 26, 74 * m.size)).join("")}${RAFT}</g></g>` + couple(676, 162, 78),
    lanterns: family.map((m, i) => person(m.look, 92 + i * 38, 166, 92 * m.size, "neutral")).join("") + lantern(158, 140) + couple(690, 166, 84, "neutral") + lantern(660, 142),
    rebuild: couple(676, 166, 84) + `<g class="crane"><path d="M400 150 V40 H520 M400 58 L430 40 M500 40 V84" fill="none" stroke="#c58b1a" stroke-width="7"/><path d="M484 84 h32 v22 h-32z" fill="#b9a27a" ${L}/></g>`,
    round: `<ellipse cx="400" cy="224" rx="196" ry="46" fill="#8d8f8a" ${L}/><ellipse cx="400" cy="224" rx="170" ry="36" fill="none" stroke="#f4edd8" stroke-width="4" stroke-dasharray="18 14" class="turning"/><ellipse cx="400" cy="222" rx="124" ry="25" fill="#7fa65a" ${L}/>`
      + (visitors.visitors.find((x) => x.id === "chat") ? person({ ...visitors.visitors.find((x) => x.id === "chat")!.look, extras: ["scarf", "mask"] }, 400, 232, 168) : "") + `<g class="car"><path d="M548 210 h44 q8 2 8 16 h-58 q0 -14 6 -16z" fill="#a63d32" ${L}/><circle cx="556" cy="228" r="6" fill="${INK}"/><circle cx="588" cy="228" r="6" fill="${INK}"/></g>`,
    office: "",
  };
  const bridge = actor === "round" ? "" : `<clipPath id="${id}a">${rects(0, old)}</clipPath><clipPath id="${id}b">${rects(old, done)}</clipPath>`
    + `${done < target ? `<g opacity=".3">${BRIDGE.replace(/fill="#[0-9a-f]{6}"/g, `fill="none" stroke-dasharray="7 6"`)}</g>` : ""}<g clip-path="url(#${id}a)">${BRIDGE}</g>${done > old ? `<g class="fresh"><g clip-path="url(#${id}b)">${BRIDGE}</g></g>` : ""}`;

  const el = h("div", { class: `landscape at-${v.time}`, "aria-hidden": "true" });
  el.innerHTML = `<svg viewBox="0 0 800 300" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${SKY[v.time][0]}"/><stop offset="1" stop-color="${SKY[v.time][1]}"/></linearGradient></defs><rect width="800" height="220" fill="url(#${id}s)"/>`
    + (night ? `<circle cx="640" cy="44" r="18" fill="#f4edd8"/><g fill="#f4edd8">${[[60, 30], [180, 56], [260, 24], [350, 70], [460, 34], [540, 62], [720, 80], [120, 84]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8"/>`).join("")}</g>` : `<circle cx="${v.time === "dawn" ? 420 : 600}" cy="${v.time === "dawn" ? 128 : 48}" r="26" fill="#f3e36b"/><g class="clouds" fill="#f4edd8" opacity=".8"><path d="M210 60 q4 -20 24 -16 q12 -18 32 -4 q22 -2 20 20z"/><path d="M520 88 q4 -16 20 -12 q10 -14 26 -4 q18 0 16 16z"/></g>`)
    + `<path d="M0 190 L110 96 L190 160 L300 84 L420 172 L540 92 L640 156 L730 100 L800 150 V220 H0Z" fill="${night ? "#2c3d4b" : "#8ba394"}"/><path d="M110 96 L92 112 L106 110 L116 118 L128 110Z M300 84 L278 102 L296 100 L306 110 L322 101Z M540 92 L520 109 L536 106 L546 116 L560 107Z" fill="#f4edd8" opacity=".9"/>`
    + `<rect y="205" width="800" height="95" fill="${night ? "#22394a" : "#5e93a5"}"/><g class="waves" fill="none" stroke="#f4edd8" stroke-width="3" stroke-linecap="round" opacity=".45"><path d="M220 262 q10 -8 20 0 t20 0 M330 284 q10 -8 20 0 t20 0 M470 268 q10 -8 20 0 t20 0 M560 288 q10 -8 20 0 t20 0 M270 236 q8 -6 16 0 t16 0 M430 240 q8 -6 16 0 t16 0"/></g>`
    + bridge
    + `<path d="M0 ${DECK} H${LEFT + 4} Q${LEFT - 6} 230 ${LEFT + 26} 300 H0Z" fill="#6d7f4e" ${L}/><path d="M800 ${DECK} H${RIGHT - 4} Q${RIGHT + 6} 230 ${RIGHT - 26} 300 H800Z" fill="#7a8a56" ${L}/>`
    + (actor === "station" ? "" : house(6, DECK, 40, 44, "#a65f45", "#5a3a2a", lit) + (actor === "walk" || actor === "lanterns" ? "" : house(56, DECK, 34, 60, "#c9b388", "#a63d32", lit) + house(102, DECK, 40, 38, "#8d9a86", "#3d352e", lit)))
    + house(738, DECK, 50, 42, "#e8dcc0", "#a63d32", lit)
    + scenes[actor]
    + `<g class="snowfall" fill="#fff">${Array.from({ length: 26 }, (_, i) => `<circle cx="${(i * 137) % 800}" cy="${(i * 71) % 300}" r="${1.6 + (i % 3) * 0.7}"/>`).join("")}</g></svg>`;
  return el;
}

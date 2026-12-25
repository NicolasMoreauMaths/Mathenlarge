// Décor d'un personnage : motif, objets qui bougent, effet de bord d'écran.

import decor from "virtual:decor";
import type { Place, PLACES, Prop } from "../schemas/scenes.ts";
import type { App } from "./app.ts";
import { icon, place } from "./art.ts";
import { h } from "./dom.ts";

const FALLS: Record<string, { art: string | null; n: number }> = {
  flour_puffs: { art: null, n: 10 }, fizzy_bubbles: { art: null, n: 14 }, speed_lines: { art: null, n: 12 }, falling_boxes: { art: "carton", n: 6 }, deck_sway: { art: null, n: 0 }, tv_static: { art: null, n: 2 }, candle_dark: { art: null, n: 9 },
};

export function sceneOf(app: App, id: string, gimmick = false): HTMLElement {
  const c = app.character(id), s = app.content.scenes.characters[id]!;
  const el = h("div", { class: "scene", "data-pattern": s.pattern, "aria-hidden": "true", style: `--main:${c.archetype_color};--accent:${c.accent_color}` },
    ...s.props.map((p) => { const a = icon(p.art, `prop ${p.motion} ${p.y > 90 || p.y < 5 ? "middle" : ""}`); a.style.cssText = `left:${p.x}%;top:${p.y}%;width:${p.size}vmin;--rot:${p.rot}deg`; return a; }));
  if (gimmick && app.profile.settings.gimmicks) {
    const { art, n } = FALLS[c.gimmick.type]!;
    el.dataset.gimmick = c.gimmick.type;
    // Les effets restent dans les marges, à gauche et à droite du jeu.
    el.append(h("div", { class: "gimmick" }, ...Array.from({ length: n }, (_, i) => {
      const side = i % 2 ? 100 - (i * 37 % 13) : (i * 29 % 13);
      const style = `--i:${i};--x:${side}%;--y:${(i * 53) % 100}%;--d:${-(i * 0.83).toFixed(2)}s;--s:${(0.6 + ((i * 7) % 5) / 6).toFixed(2)}`;
      const it = art ? icon(art, "bit") : h("i", { class: "bit" });
      it.style.cssText = style;
      return it;
    })));
    // Une ombre passe derrière le personnage quand on se trompe.
    if (c.gimmick.type === "candle_dark") el.append(h("div", { class: "gimmick" }, icon("fantome", "shade")));
  }
  return el;
}

/** Une guirlande : des fils tendus d'un poteau à l'autre, avec leurs fanions, ampoules ou lampions. */
function garland(kind: Place["garland"], colors: string[]): HTMLElement {
  const wire = "M0 6Q160 62 320 6", at = (u: number) => ({ x: 320 * u, y: 6 + 112 * u * (1 - u), a: Math.atan((112 * (1 - 2 * u)) / 320) * 180 / Math.PI });
  const swag = (k: number) => {
    const n = { flags: 8, bulbs: 6, lanterns: 3, none: 0 }[kind];
    const bits = Array.from({ length: n }, (_, i) => {
      const { x, y, a } = at((i + 0.5) / n), c = colors[(i + k * n) % colors.length]!;
      if (kind === "flags") return `<path transform="translate(${x} ${y}) rotate(${a})" d="M-16 0H16L0 36Z" fill="${c}" stroke="#14101C" stroke-width="4" stroke-linejoin="round"/>`;
      return kind === "bulbs" ? `<g class="lamp" style="--i:${(i + k * 5) % 4}">${place("ampoule", x, y + 19, 42, 180)}</g>` : place("lampion", x, y + 31, 66);
    }).join("");
    return h("span", { class: "swag", style: `--i:${k}`, html: `<svg viewBox="0 0 320 112"><path d="${wire}" fill="none" stroke="#14101C" stroke-width="4"/>${bits}</svg>` });
  };
  return h("div", { class: `garland ${kind}` }, ...Array.from({ length: 9 }, (_, k) => swag(k)));
}

/** Le décor d'un menu : un lieu de la fête foraine, en trois plans qui suivent un peu la souris. */
export function placeOf(app: App, id: (typeof PLACES)[number]): HTMLElement {
  const p = app.content.scenes.places[id], { ground: g } = p;
  const pose = (o: Prop, i: number, standing: boolean) => {
    const a = icon(o.art, `prop ${["none", "bob", "sway", "drift", "spin"].includes(o.motion) ? o.motion : `m-${o.motion}`}`);
    a.style.cssText = `left:${o.x}%;${standing ? `bottom:${o.y}vmin` : `top:${o.y}%`};width:${o.size}vmin;--rot:${o.rot}deg;--i:${i}`;
    return a;
  };
  const crowd = (row: number) => h("i", { class: `folk row-${row}`, style: `background-image:url(${decor.foule})` });
  return h("div", { class: `scene place ${id}-place`, "data-pattern": p.pattern, "aria-hidden": "true", style: `--main:${p.main};--floor:${g?.color ?? "transparent"};--h:${g?.height ?? 0}%` },
    p.hills ? h("span", { class: "hills", style: `color:${p.hills}`, html: '<svg viewBox="0 0 1000 200" preserveAspectRatio="none"><path fill="currentColor" d="M0 200V92Q110 6 235 84T470 70T700 88T1000 40V200Z"/></svg>' }) : null,
    h("div", { class: "layer air" }, ...p.air.map((o, i) => pose(o, i, false))),
    h("div", { class: "layer far" }, ...p.far.map((o, i) => pose(o, i, true))),
    g ? h("div", { class: "ground", "data-kind": g.kind }) : null,
    h("div", { class: "layer near" }, ...p.near.map((o, i) => pose(o, i, true))),
    p.crowd ? h("div", { class: "layer folks" }, crowd(1), crowd(2)) : null,
    p.garland === "none" ? null : garland(p.garland, app.content.characters.flatMap((c) => [c.archetype_color, c.accent_color])));
}

export function confetti(app: App, host: HTMLElement): void {
  if (app.calm) return;
  const colors = app.content.characters.flatMap((c) => [c.archetype_color, c.accent_color]);
  const box = h("div", { class: "confetti", "aria-hidden": "true" }, ...Array.from({ length: 44 }, (_, i) => h("i", { style: `--x:${(i * 61) % 100}%;--c:${colors[i % colors.length]};--d:${((i * 17) % 10) / 12}s;--r:${(i * 47) % 360}deg;--w:${((i * 13) % 5) - 2}` })));
  host.append(box);
  setTimeout(() => box.remove(), 4000);
}

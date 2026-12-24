// Décor d'un personnage : motif, objets qui bougent, effet de bord d'écran.

import type { App } from "./app.ts";
import { icon } from "./art.ts";
import { h } from "./dom.ts";

const FALLS: Record<string, { art: string | null; n: number }> = {
  flour_puffs: { art: null, n: 10 }, fizzy_bubbles: { art: null, n: 14 }, speed_lines: { art: null, n: 12 }, falling_boxes: { art: "carton", n: 6 }, deck_sway: { art: null, n: 0 }, tv_static: { art: null, n: 2 }, candle_dark: { art: null, n: 9 },
};

export function sceneOf(app: App, id: string | null, gimmick = false): HTMLElement {
  if (id === null) return h("div", { class: "scene", "data-pattern": "rays", "aria-hidden": "true" });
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

export function confetti(app: App, host: HTMLElement): void {
  if (app.calm) return;
  const colors = app.content.characters.flatMap((c) => [c.archetype_color, c.accent_color]);
  const box = h("div", { class: "confetti", "aria-hidden": "true" }, ...Array.from({ length: 44 }, (_, i) => h("i", { style: `--x:${(i * 61) % 100}%;--c:${colors[i % colors.length]};--d:${((i * 17) % 10) / 12}s;--r:${(i * 47) % 360}deg;--w:${((i * 13) % 5) - 2}` })));
  host.append(box);
  setTimeout(() => box.remove(), 4000);
}

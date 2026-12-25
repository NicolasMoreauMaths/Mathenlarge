// Une case de BD : décor cadré, personnages en pied ou en gros plan, bulles placées dans l'ordre de lecture sans cacher les visages.
import { panelCostume } from "../content/look.ts";
import type { ComicPanel, Scene } from "../schemas/index.ts";
import { castFigure, place, type Figure } from "./art.ts";
import { bubble, drawBubble, pow } from "./bubbles.ts";
import { clamp, h } from "./dom.ts";
import type { Game } from "./game.ts";
import { span, type Point } from "./page.ts";

/** Cadrages : grossissement du décor, point visé, et taille d'un mètre en part de la hauteur de la case. */
const SHOTS: Record<ComicPanel["shot"], { zoom: number; x: number; y: number; meter: number; foot: number | null }> = {
  large: { zoom: 1.02, x: 50, y: 60, meter: 0.33, foot: 0.93 }, moyen: { zoom: 1.3, x: 46, y: 72, meter: 0.5, foot: null }, "gros-plan": { zoom: 1.9, x: 40, y: 55, meter: 0.88, foot: null },
  plongée: { zoom: 1.35, x: 50, y: 100, meter: 0.31, foot: 0.9 }, "contre-plongée": { zoom: 1.5, x: 55, y: 12, meter: 0.54, foot: null },
};
export function panelImages(g: Game, p: ComicPanel, scene: Scene | null): string[] { return [place(p.backdrop), ...p.actors.map((a) => castFigure(g.who(a.who), panelCostume(g.content.casting, scene, a), a.pose).src)]; }

import { rub, rubbed } from "./noir.ts";
export function comicPanel(g: Game, p: ComicPanel, scene: Scene | null, seed = 1): { el: HTMLElement; over: HTMLElement; layout: (poly?: Point[]) => void } {
  const shot = SHOTS[p.shot], back = h("img", { class: "fond", src: place(p.backdrop), alt: "", style: { "object-position": `${shot.x}% ${shot.y}%`, transform: `scale(${shot.zoom})`, "transform-origin": `${shot.x}% ${shot.y}%` } });
  const actors = p.actors.map((a) => { const f = castFigure(g.who(a.who), panelCostume(g.content.casting, scene, a), a.pose); return { a, f, el: h("img", { class: "perso", src: f.src, alt: g.nameOf(a.who), style: { "--sens": a.flip ? -1 : 1 } }) }; });
  actors.forEach(({ a, el: img }, i) => rub(img, rubbed(g, scene, a.who), seed * 7 + i));
  const bubbles = p.bubbles.map((b) => ({ b, el: bubble(b.kind, g.text(b.text)) })), boom = p.onomatopoeia ? pow(p.onomatopoeia.text, p.onomatopoeia.style, seed) : null;
  const inner = h("div", { class: "dedans" }, back, h("i", { class: "trame" }), actors.map((x) => x.el));
  const el = h("section", { class: `case ${p.flashback ? "souvenir" : ""} plan-${p.shot}` }, inner), over = h("div", { class: "dessus-case" }, boom, bubbles.map((x) => x.el)); let poly: Point[] = [];
  // Une bulle reste dans la case, sauf ses coins : elle a le droit de mordre un peu sur la gouttière.
  const room = (y: number, k: number): [number, number] => { const [a, b] = poly.length ? span(poly, Math.max(1, y), Math.max(2, y + k)) : [0, inner.clientWidth]; return [a + 6, b - 6]; };

  // Sous un bord en biais, le haut de la case est étroit : la bulle descend jusqu'à tenir.
  function layout(shape?: Point[]): void {
    if (shape) poly = shape;
    const W = inner.clientWidth, H = inner.clientHeight; if (!W || !H) return;
    const pad = 12, base = clamp(Math.min(W / 24, H / 15), 13, 25), mouthX = (i: number) => (actors[i]!.a.x / 100) * W, flipped = (f: Figure, a: ComicPanel["actors"][number]) => (a.flip ? f.fx - f.mx : f.mx - f.fx);
    let boxes: { x: number; y: number; w: number; h: number }[] = [], bottom = 0;
    for (let size = base; size > 11; size *= 0.93) {
      over.style.setProperty("--texte", `${size}px`); boxes = []; let y = pad, rowH = 0, right = -Infinity;
      for (const { b, el: box } of bubbles) {
        box.style.maxWidth = `${b.kind === "caption" ? W * 0.86 : Math.min(W * 0.72, size * 17)}px`; const w = box.offsetWidth, k = box.offsetHeight, i = actors.findIndex((x) => x.a.who === b.who), at = b.kind === "caption" ? 0 : i < 0 ? W / 2 : mouthX(i);
        let [L, R] = room(y, k); const sink = () => { while (R - L < w && y < H * 0.4) { y += 5; [L, R] = room(y, k); } }; sink(); let x = clamp(at - w / 2, L, Math.max(L, R - w));
        if (right > -Infinity && x < right + 14) { if (b.kind !== "caption" && right + 14 + w <= R && at > right - 30) x = right + 14; else { y += rowH + 12; rowH = 0; [L, R] = room(y, k); sink(); x = clamp(at - w / 2, L, Math.max(L, R - w)); } }
        boxes.push({ x, y: y + (rowH ? 8 : 0), w, h: k }); rowH = Math.max(rowH, k + (rowH ? 8 : 0)); right = x + w;
      }
      bottom = y + rowH; if (bottom < H * (shot.foot === null ? 0.52 : 0.5)) break;
    }
    bubbles.forEach(({ el: box }, i) => { box.style.left = `${boxes[i]!.x}px`; box.style.top = `${boxes[i]!.y}px`; });
    const heads = actors.map(({ a, f, el: img }) => {
      const cx = (a.x / 100) * W, reach = 0.36, under = (m: number) => Math.max(0, ...boxes.filter((b) => b.x < cx + reach * m && b.x + b.w > cx - reach * m).map((b) => b.y + b.h)) + 16;
      let m = shot.meter * H; m = Math.min(m, (W * 0.62) / Math.min(f.w, 1.5)); let top: number;
      if (shot.foot !== null) { const foot = H * shot.foot - (a.pose === "vole" ? H * 0.12 : 0); m = Math.min(m, (foot - under(m)) / f.fy); m = Math.max(m, 0.18 * H); top = foot - f.fy * m; }
      else { top = Math.max(under(m), H - f.h * m); const face = f.my + 0.32; if (top + face * m > H) m = Math.max(0.3 * H, (H - top) / face); }
      Object.assign(img.style, { width: `${f.w * m}px`, left: `${cx - f.fx * m}px`, top: `${top}px`, transformOrigin: `${f.fx * m}px 100%` });
      return { x: cx + flipped(f, a) * m, y: top + f.my * m, m };
    });
    bubbles.forEach(({ b, el: box }, i) => { const k = actors.findIndex((x) => x.a.who === b.who), q = boxes[i]!, t = heads[k]; if (!t || b.kind === "caption") { drawBubble(box, null); return; } const sx = clamp(t.x, q.x + 20, q.x + q.w - 20), sy = q.y + q.h, d = Math.hypot(t.x - sx, t.y - sy) || 1, stop = Math.max(12, d - t.m * 0.2); drawBubble(box, { x: sx + ((t.x - sx) * stop) / d - q.x, y: sy + ((t.y - sy) * stop) / d - q.y }); });
    if (boom) { // L'onomatopée prend le coin bas le plus libre.
      const mean = actors.length ? actors.reduce((s, x) => s + x.a.x, 0) / actors.length : 40, w = clamp(Math.min(W * 0.46, H * 0.95), 110, 400), k = w * 0.62; let y = H * 0.96 - k, [bl, br] = room(y, k); while (br - bl < w * 0.95 && y > H * 0.4) { y -= 6; [bl, br] = room(y, k); } const left = mean > 50 ? bl + 2 : br - w - 2; boom.style.setProperty("--l", `${w}px`); boom.style.left = `${clamp(left, 2, W - w - 2)}px`; boom.style.top = `${y}px`;
    }
  }
  return { el, over, layout };
}

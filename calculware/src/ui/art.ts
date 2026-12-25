// Dessins des objets : tous au format 72 × 72.

import art from "virtual:art";
import { h } from "./dom.ts";

export const drawing = (name: string): string => art[name] ?? "";

/** Un dessin dans la page. Décoratif par défaut ; avec un nom, il est lu à voix haute. */
export function icon(name: string, cls = "", label = ""): HTMLElement {
  return h("span", { class: `art ${cls}`, html: `<svg viewBox="0 0 72 72" ${label ? 'role="img"' : 'aria-hidden="true"'}>${drawing(name)}</svg>`, ...(label && { "aria-label": label, role: "img" }) });
}

/** Un dessin à placer dans un autre SVG, centré sur (x ; y). */
export const place = (name: string, x: number, y: number, size: number, rot = 0): string =>
  `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${size / 72}) translate(-36 -36)">${drawing(name)}</g>`;

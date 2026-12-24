// L'explosion de dessin animé : la mèche a fini de brûler, ou la réponse était fausse.

import { h } from "./dom.ts";

/** Étoile d'onomatopée : des pointes inégales, toujours les mêmes, pour garder un dessin net. */
function star(points: number, outer: number, inner: number, wobble: number): string {
  return Array.from({ length: points * 2 }, (_, i) => {
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? inner : outer - ((i * 7) % 5) * wobble;
    return `${(Math.cos(a) * r * 1.22).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
  }).join(" ");
}
const BURST = `<svg viewBox="-125 -105 250 210" aria-hidden="true"><g stroke="#14101C" stroke-width="6" stroke-linejoin="round"><polygon points="${star(15, 100, 66, 4)}" fill="#E5203A"/><polygon points="${star(13, 80, 53, 4)}" fill="#FF9F1C"/><polygon points="${star(11, 61, 41, 3)}" fill="#FFF3B0"/></g></svg>`;

/** Durée à l'écran. Le jeu, lui, n'attend pas : la correction est déjà affichée au-dessus. */
export const BOOM_MS = 900;

export function boom(word: string): HTMLElement {
  const ring = (n: number, cls: string) => Array.from({ length: n }, (_, i) => h("i", { class: cls, style: `--a:${Math.round((360 / n) * i + (i % 2) * 11)}deg;--far:${1 + ((i * 3) % 4) * 0.22};--s:${0.7 + ((i * 5) % 4) * 0.2}` }));
  return h("div", { class: "blast", "aria-hidden": "true" }, h("i", { class: "white" }), h("div", { class: "blast-at" },
    ...ring(10, "smoke"), h("div", { class: "burst-star", html: BURST }), ...ring(12, "shard"), h("b", { style: `--n:${word.length}` }, word)));
}

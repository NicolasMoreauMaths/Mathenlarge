// Les pages hors du guichet : une grande image du monde, et un papier posé dessus.

import { h } from "./dom.ts";
import type { Child } from "./dom.ts";

export type Layout = "side" | "wide" | "story";
/**
 * `side` : le papier à droite, l'image vit à gauche ; `wide` : un grand papier ;
 * `story` : l'image plein écran, le texte en bas comme dans un album.
 * Sur un écran étroit, l'image passe en haut et le papier dessous.
 */
export function place(layout: Layout, art: HTMLElement | string, ...panel: Child[]): HTMLElement {
  const picture = typeof art === "string" ? h("img", { src: `images/${art}.webp`, alt: "", draggable: "false" }) : art;
  return h("div", { class: `place at-${layout}` }, h("div", { class: "view" }, picture), ...panel.map((x) => (x instanceof HTMLElement ? x : null)));
}
export const paper = (cls: string, ...children: Child[]): HTMLElement => h("main", { class: `sheet-panel ${cls}` }, children);

/** Un habitant en buste, qui respire ; `face` : 0 calme, 1 content, 2 triste. */
export function portrait(name: string, face: 0 | 1 | 2 = 0): HTMLElement {
  return h("div", { class: "portrait", style: `--row:${face};background-image:url(images/${name}.webp)`, "aria-hidden": "true" });
}
export const says = (name: string, text: string): HTMLElement => h("p", { class: "bubble on" }, h("strong", {}, name), h("span", {}, text));

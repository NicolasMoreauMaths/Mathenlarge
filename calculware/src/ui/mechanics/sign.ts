// Une étiquette avec son dessin : ce que l'on attrape, tape, tranche ou relie dans les gestes qui bougent.

import { icon } from "../art.ts";
import { h } from "../dom.ts";
import { mathHtml } from "../math-text.ts";
import type { Deps } from "./base.ts";

export const plate = (label: string): HTMLElement => h("span", { class: "card-label", html: mathHtml(label) });
export const kbd = (i: number): HTMLElement => h("kbd", {}, String(i + 1));

/** La plus longue étiquette règle la taille des lettres de toutes. */
export const longest = (labels: string[]): number => Math.max(3, ...labels.map((l) => l.length));

/** Ce qui est juste, pour colorer la correction. */
export const truths = (d: Deps): string[] => (d.solution.kind === "labels" ? d.solution.labels : []);

/** Marque une étiquette juste, choisie à tort, ou sans intérêt. */
export function grade(el: HTMLElement, good: boolean, picked: boolean): void {
  el.classList.add(good ? "good" : picked ? "bad" : "off");
  if (good) el.append(icon("coche", "mark"));
}

/** Combien de pixels du jeu dans un pixel de l'écran : autre chose que 1 quand le jeu est rétréci. */
export const zoomOf = (el: HTMLElement): number => el.offsetWidth / (el.getBoundingClientRect().width || 1) || 1;

/** Position du doigt dans un élément. */
export function spot(el: HTMLElement, e: MouseEvent): { x: number; y: number } {
  const r = el.getBoundingClientRect();
  return { x: (e.clientX - r.left) * (el.offsetWidth / (r.width || 1)), y: (e.clientY - r.top) * (el.offsetHeight / (r.height || 1)) };
}

// Petits outils d'affichage. Les textes passent toujours par des nœuds de
// texte : une banque importée ne peut pas injecter de HTML.

import katex from "katex";
import { splitLatexText, splitRich } from "../content/latex.ts";
import type { Line } from "../schemas/dossiers.ts";

export type Child = Node | string | null | undefined | false | Child[];
type Props = Record<string, string | number | boolean | null | undefined | ((e: never) => void)>;

export function h<K extends keyof HTMLElementTagNameMap>(tag: K, props: Props = {}, ...children: Child[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (typeof value === "function") el.addEventListener(key.slice(2), value as EventListener);
    else if (value === true) el.setAttribute(key, "");
    else if (value !== false && value !== null && value !== undefined) el.setAttribute(key, String(value));
  }
  el.append(...flat(children));
  return el;
}
const flat = (list: Child[]): (Node | string)[] => list.flatMap((c) => (Array.isArray(c) ? flat(c) : typeof c === "string" ? [glue(c)] : c ? [c] : []));

export const fill = (text: string, values: Record<string, string | number>): string =>
  text.replace(/\{(\w+)\}/g, (all, key: string) => (key in values ? String(values[key]) : all));

/** Nombre relatif avec un vrai signe moins ; `plus` ajoute le + devant les gains. */
export const signed = (n: number, plus = false): string => (n < 0 ? `−${-n}` : plus && n > 0 ? `+${n}` : String(n));

function math(tex: string, output: "html" | "htmlAndMathml"): HTMLElement {
  const el = h("span", { class: "math" });
  katex.render(tex, el, { throwOnError: true, strict: "ignore", output });
  return el;
}

/** Espaces insécables : « 15 cm » et la ponctuation double ne se coupent pas en fin de ligne. */
export const glue = (s: string): string => s.replace(/(\d) (?=[a-zA-Z°%€]{1,3}\b)/g, "$1\u00a0").replace(/ (?=[:;?!»])/g, "\u00a0").replace(/« /g, "«\u00a0");

/** Énoncé ou explication : texte avec des maths entre $…$. */
export const rich = (text: string): Child[] => splitRich(text).map((p) => {
  if (!p.math) return p.value;
  try { return math(p.value, "htmlAndMathml"); } catch { return p.value; }
});

/** Ligne de copie : le LaTeX s'il existe, sinon le texte. */
export function lineContent(line: Line): Child[] {
  if (!line.math_latex) return [line.text];
  try {
    return splitLatexText(line.math_latex).map((p) => (p.math ? math(p.value, "html") : p.value));
  } catch { return [line.text]; }
}

const SVG = "http://www.w3.org/2000/svg";
/** Une flèche courbe, bombée vers l'extérieur de l'équation. */
function curvedArrow(side: "left" | "right"): SVGElement {
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("viewBox", "0 0 20 48");
  for (const d of side === "left" ? ["M17 2C2 14 2 34 15 45", "M7.5 43.5L15.5 45.5L15.5 37"] : ["M3 2C18 14 18 34 5 45", "M12.5 43.5L4.5 45.5L4.5 37"]) {
    const path = document.createElementNS(SVG, "path");
    path.setAttribute("d", d);
    svg.append(path);
  }
  return svg;
}

/** Méthode des flèches : l'opération faite sur chaque membre, de part et d'autre de l'équation. */
export function arrows(left: string, right: string): HTMLElement {
  const op = (text: string) => { try { return math(text, "html"); } catch { return text; } };
  return h("span", { class: "arrows" }, h("span", { class: "op" }, op(left)), curvedArrow("left"), h("span", { class: "gap" }), curvedArrow("right"), h("span", { class: "op" }, op(right)));
}

export const reducedMotion = (): boolean => window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("calm");

export function download(name: string, text: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: name.endsWith(".csv") ? "text/csv;charset=utf-8" : "application/json" }));
  const a = h("a", { href: url, download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Une pluie de confettis dans un cadre. */
export function confetti(el: HTMLElement): void {
  if (reducedMotion()) return;
  const colors = ["#c58b1a", "#a63d32", "#4f9466", "#4f6d7a", "#f3e36b"];
  const rain = h("div", { class: "confetti", "aria-hidden": "true" }, Array.from({ length: 36 }, (_, i) =>
    h("i", { style: `left:${Math.random() * 100}%;background:${colors[i % 5]};animation-delay:${Math.random() * 1.2}s;animation-duration:${2 + Math.random() * 1.6}s` })));
  el.append(rain);
  setTimeout(() => rain.remove(), 5200);
}

/** Petit bouton avec une image ; `label` est lu par les lecteurs d'écran. */
export function iconButton(kind: "gear" | "sound", label: string, act: () => void): HTMLButtonElement {
  const b = h("button", { class: `btn quiet icon ${kind}`, type: "button", "aria-label": label, title: label, onclick: act });
  b.innerHTML = kind === "gear"
    ? `<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="1.8"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M4.9 4.9l2.9 2.9M16.2 16.2l2.9 2.9M4.9 19.1l2.9-2.9M16.2 7.8l2.9-2.9" stroke-width="3"/></g></svg>`
    : `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l6-5v16l-6-5H3z" fill="currentColor"/><path class="waves-on" d="M16 8.5q3 3.5 0 7M18.5 5.5q5.5 6.5 0 13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path class="waves-off" d="M16 9l6 6M22 9l-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>`;
  return b;
}

/** Fenêtre de dialogue. Le chrono s'arrête tant qu'il y en a une d'ouverte (voir main.ts). */
export function dialog(title: string, body: Child[], buttons: { label: string; primary?: boolean; act?: () => void }[]): void {
  const box = h("dialog", { class: "paper dialog", "aria-label": title, onclose: () => box.remove() },
    h("h2", {}, title), body,
    h("div", { class: "row" }, buttons.map((b) => h("button", { class: b.primary ? "btn primary" : "btn", onclick: () => { box.close(); b.act?.(); } }, b.label))));
  document.body.append(box);
  box.showModal();
  // une longue liste s'ouvre par le haut, pas sur le bouton « Fermer »
  box.scrollTop = 0;
}
export const dialogOpen = (): boolean => document.querySelector("dialog[open]") !== null;

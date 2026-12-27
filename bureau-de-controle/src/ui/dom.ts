// Petits outils d'affichage. Les textes passent toujours par des nœuds de
// texte : une banque importée ne peut pas injecter de HTML.

import katex from "katex";
import { splitLatexText, splitRich } from "../content/latex.ts";
import type { Line } from "../schemas/dossiers.ts";
import { COLUMNS, ICONS, ROWS } from "./icons.ts";
import type { IconName } from "./icons.ts";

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

/** Un signe entre deux petits morceaux de calcul : « 3 + 9 », « 7x = 21 ». */
const CALC = /(?<=(?:^|[\s\u00a0(«])[^\s\u00a0]{1,7}) ([=+−×÷<>≠≈]) (?=[^\s\u00a0]{1,7}(?:[\s\u00a0]|$))/g;
/** Espaces insécables : « 15 cm » et la ponctuation double ne se coupent pas en fin de ligne. */
export const glue = (s: string): string => s.replace(/(\d) (?=[a-zA-Z°%€]{1,3}\b)/g, "$1\u00a0").replace(/(\d) (?=\d{3}(?!\d))/g, "$1\u00a0").replace(/ (?=[:;?!»])/g, "\u00a0").replace(/« /g, "«\u00a0").replace(CALC, "\u00a0$1\u00a0");

/** Énoncé ou explication : texte avec des maths entre $…$. */
export const rich = (text: string): Child[] => splitRich(text).map((p) => {
  if (!p.math) return p.value;
  try { return math(p.value, "htmlAndMathml"); } catch { return p.value; }
});

/** Un petit intitulé sur deux rangs, coupé au plus près du milieu. */
function leadIn(text: string): HTMLElement {
  const words = text.trim().replace(/ :$/, "\u00a0:").split(" "), size = (n: number) => words.slice(0, n).join(" ").length, half = size(words.length) / 2;
  const cut = words.map((_, i) => i + 1).reduce((a, b) => (Math.abs(size(b) - half) < Math.abs(size(a) - half) ? b : a));
  return h("span", { class: "lead-in" }, words.slice(0, cut).join(" "), h("br"), words.slice(cut).join(" "));
}

/** Ligne de copie : le LaTeX s'il existe, sinon le texte. */
export function lineContent(line: Line): Child[] {
  if (!line.math_latex) return [line.text];
  try {
    return splitLatexText(line.math_latex).map((p, i, all) => (p.math ? math(p.value, "html")
      // « Théorème de Pythagore : » s'écrit en petit, sur deux rangs : la place est pour le calcul
      : i === 0 && all.length > 1 && p.value.length > 12 && /:\s*$/.test(p.value) ? leadIn(p.value) : p.value));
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

/** Une petite image, prise sur la planche images/icones.webp. */
export function icon(name: IconName): HTMLElement {
  const i = ICONS.indexOf(name), x = ((i % COLUMNS) / (COLUMNS - 1)) * 100, y = (Math.floor(i / COLUMNS) / (ROWS - 1)) * 100;
  return h("i", { class: "icon", "aria-hidden": "true", style: `background-size:${COLUMNS * 100}% ${ROWS * 100}%;background-position:${x.toFixed(3)}% ${y.toFixed(3)}%` });
}

/** Petit bouton avec une image ; `label` est lu par les lecteurs d'écran. */
export function iconButton(kind: "home" | "rules" | "help" | "radio" | "sound" | "gear" | "menu", label: string, act: () => void): HTMLButtonElement {
  return h("button", { class: `icon-btn ${kind}`, type: "button", "aria-label": label, title: label, onclick: act },
    kind === "sound" ? [icon("sound"), icon("mute")] : icon(kind));
}

/** Fenêtre de dialogue. Le chrono s'arrête tant qu'il y en a une d'ouverte (voir main.ts). */
export function dialog(title: string, body: Child[], buttons: { label: string; primary?: boolean; act?: () => void }[], cls = ""): void {
  const box = h("dialog", { class: `paper dialog ${cls}`, "aria-label": title, onclose: () => box.remove() },
    h("h2", {}, title), body,
    h("div", { class: "row" }, buttons.map((b) => h("button", { class: b.primary ? "btn primary" : "btn", onclick: () => { box.close(); b.act?.(); } }, b.label))));
  document.body.append(box);
  box.showModal();
  // une longue liste s'ouvre par le haut, pas sur le bouton « Fermer »
  box.scrollTop = 0;
}
export const dialogOpen = (): boolean => document.querySelector("dialog[open]") !== null;

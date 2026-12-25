// Petits outils pour fabriquer la page.
import icons from "virtual:icons";
import type { UiIcon } from "./icons.ts";
import { CONTENT_ICONS } from "./icons.ts";

export type Kid = Node | string | number | null | undefined | false | readonly Kid[];
type Attrs = Record<string, unknown>;
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Attrs | null = null, ...kids: Kid[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs ?? {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2), v as EventListener);
    else if (k === "style" && typeof v === "object") for (const [p, x] of Object.entries(v as Record<string, string | number>)) el.style.setProperty(p, String(x));
    else el.setAttribute(k, v === true ? "" : String(v));
  }
  add(el, kids);
  return el;
}
export function add(el: Element, kids: readonly Kid[]): void { for (const k of kids) { if (Array.isArray(k)) add(el, k); else if (k !== null && k !== undefined && k !== false) el.append(k instanceof Node ? k : String(k)); } }
const NS = "http://www.w3.org/2000/svg";
export function svg(tag: string, attrs: Attrs, ...kids: SVGElement[]): SVGElement { const el = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) if (v !== undefined && v !== null) el.setAttribute(k, String(v)); el.append(...kids); return el; }

export function icon(name: UiIcon | keyof typeof CONTENT_ICONS, label?: string): SVGElement {
  const el = svg("svg", { viewBox: "0 0 256 256", class: "ico", ...(label ? { role: "img", "aria-label": label } : { "aria-hidden": "true" }) });
  el.append(svg("path", { d: icons[CONTENT_ICONS[name] ?? name] ?? "" }));
  return el;
}

const NB = "\u00a0";
/** Typographie : un calcul, une mesure ou une ponctuation double ne se coupe jamais en fin de ligne. */
export const tidyText = (s: string): string => s
  .replace(/ ([?!:;»…])/g, `${NB}$1`).replace(/« /g, `«${NB}`)
  .replace(/([\d)]) ([×*+\-−=÷/<>]) (?=[\d(?])/g, `$1${NB}$2${NB}`)
  .replace(/\b([xy]) ?([:=]) (?=[-−\d])/g, `$1${NB}$2${NB}`)
  .replace(/(\d) (?=[a-zà-ÿ%°])/g, `$1${NB}`);

export type ButtonLook = "jaune" | "rouge" | "bleu" | "vert" | "papier" | "violet" | "nuit";
export function button(label: Kid, onclick: (e: MouseEvent) => void, o: { look?: ButtonLook; icon?: UiIcon; cls?: string; title?: string; tip?: string; disabled?: boolean; big?: boolean; key?: string } = {}): HTMLButtonElement {
  return h("button", { type: "button", class: `btn b-${o.look ?? "papier"} ${o.big ? "big" : ""} ${o.cls ?? ""}`, onclick, title: o.title ? o.title + (o.key ? ` (${o.key})` : "") : o.key ? `Touche ${o.key}` : null, "aria-label": o.title && !label ? o.title : null, "data-tip": o.tip, disabled: o.disabled }, o.icon && icon(o.icon), label ? h("span", null, label) : null);
}
/** Bouton rond qui ne porte qu'un pictogramme : son nom s'affiche au survol et se lit au lecteur d'écran. */
export const iconButton = (i: UiIcon, title: string, onclick: (e: MouseEvent) => void, o: { cls?: string; tip?: string; key?: string; look?: ButtonLook } = {}): HTMLButtonElement => button(null, onclick, { ...o, icon: i, title, cls: `round ${o.cls ?? ""}` });
export const clamp = (x: number, a: number, b: number): number => Math.min(b, Math.max(a, x));
export const wait = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
export const plural = (n: number, one: string, many = `${one}s`): string => `${n}${NB}${n > 1 ? many : one}`;

/** Le fil des étapes d'une scène, en haut de l'écran. */
export const steps = (now: "histoire" | "enquête" | "atelier"): HTMLElement => h("span", { class: "etapes" }, ([["histoire", "L'histoire"], ["enquête", "Enquête"], ["atelier", "Atelier"], ["action", "Action"]] as const).map(([id, t]) => h("i", { class: `e-${id} ${id === now ? "ici" : ""}` }, h("span", null, t))));

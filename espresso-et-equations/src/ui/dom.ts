// Petits outils pour fabriquer la page.
import { french, round } from "../content/calc.ts";

type Child = Node | string | number | null | undefined | false | Child[];
type Props = Record<string, unknown> & { class?: string; on?: Partial<Record<keyof HTMLElementEventMap, (e: never) => void>> };
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, props: Props | null = null, ...children: Child[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props ?? {})) {
    if (typeof v === "boolean" && k.startsWith("aria-")) { el.setAttribute(k, String(v)); continue; } // « aria-pressed » attend le mot true ou false
    if (v == null || v === false) continue;
    if (k === "on") for (const [type, f] of Object.entries(v as object)) el.addEventListener(type, f as EventListener);
    else el.setAttribute(k, v === true ? "" : String(v));
  }
  append(el, children);
  return el;
}
export function append(el: Element, children: Child[]): void {
  for (const c of children) if (Array.isArray(c)) append(el, c); else if (c != null && c !== false) el.append(c instanceof Node ? c : tidy(String(c)));
}
/** Pas de « : », « ? » ou « € » rejeté seul au début de la ligne suivante */
export const tidy = (t: string) => t.replace(/ ([:;?!»%€×])/g, "\u00a0$1").replace(/« /g, "«\u00a0").replace(/(\d) (?=[a-zé€%])/g, "$1\u00a0");
const SVG = "http://www.w3.org/2000/svg";
export function s(tag: string, attrs: Record<string, string | number | null | undefined> = {}, ...children: (Node | string)[]): SVGElement {
  const el = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) el.setAttribute(k, String(v));
  el.append(...children);
  return el;
}
/** Une image du jeu : images/objets/<name>.webp. Décorative, sauf si un texte est donné. */
export const pic = (name: string, cls = "", alt = "") => h("img", { src: `images/objets/${name}.webp`, alt, class: `pic ${cls}`, draggable: "false", width: 128, height: 128, decoding: "async" });
export const portrait = (name: string, cls = "") => h("img", { src: `images/gens/${name}.webp`, alt: "", class: cls, draggable: "false" });

const NBSP = "\u00a0";
/** 60 → « 60 € », 1.5 → « 1,50 € » */
export const eur = (n: number) => french(n, 2) + NBSP + "€";
/** toujours deux chiffres après la virgule, pour les colonnes de prix */
export const price = (n: number) => { const t = french(n, 2); return (t.includes(",") ? t : t + ",00") + NBSP + "€"; };
export const signed = (n: number) => (n > 0 ? "+" : "") + eur(n);
export const percent = (n: number, decimals = 0) => french(n, decimals) + NBSP + "%";
export const change = (n: number) => (n > 0 ? "+" : "") + percent(n);
export const int = (n: number) => french(n, 0);
export const plural = (n: number, one: string, many = one + "s") => `${int(n)}${NBSP}${n >= 2 || n <= -2 ? many : one}`;
/** Une quantité d'ingrédient : 1500 g → « 1,5 kg », 12 pièces → « 12 » */
export function amount(n: number, unit: string): string {
  const big = unit === "g" ? "kg" : unit === "mL" ? "L" : null;
  if (big && n >= 1000) return french(n / 1000, Number.isInteger(round(n / 100, 2)) ? 1 : 2) + NBSP + big;
  return french(n, unit === "pièce" ? 0 : 1) + (unit === "pièce" ? "" : NBSP + unit);
}
export const count = (n: number, unit: string) => (unit === "pièce" ? plural(n, "pièce") : amount(n, unit));

/** « [[marge_unitaire|ta marge]] » devient un mot cliquable, qui ouvre sa définition */
export function rich(text: string, openTerm: (id: string) => void): (Node | string)[] {
  return text.split(/(\[\[[^\]]+\]\])/).map((part) => {
    const m = /^\[\[([^|]+)\|([^\]]+)\]\]$/.exec(part);
    return m ? word(m[1]!, m[2]!, openTerm) : part;
  });
}
export const word = (id: string, label: string, openTerm: (id: string) => void) =>
  h("button", { type: "button", class: "word", "data-term": id, "aria-label": `${label} : voir la définition`, on: { click: (e: Event) => { e.stopPropagation(); openTerm(id); } } }, label);
export const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

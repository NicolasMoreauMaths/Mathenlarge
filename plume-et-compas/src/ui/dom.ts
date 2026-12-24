// Petits outils d'affichage : échappement, pictogrammes, raccourcis DOM.

import svgs from "virtual:assets";

export const esc = (s: unknown): string =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export const $ = <T extends HTMLElement = HTMLElement>(sel: string, root: ParentNode = document): T | null => root.querySelector<T>(sel);
export const $$ = <T extends HTMLElement = HTMLElement>(sel: string, root: ParentNode = document): T[] => [...root.querySelectorAll<T>(sel)];

const FALLBACK_ICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><circle cx="24" cy="24" r="15" fill="none" stroke="currentColor" stroke-width="3"/></svg>';
const FALLBACK_ART =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><ellipse cx="100" cy="184" rx="58" ry="9" fill="#1f2347" opacity=".14"/>' +
  '<path d="M44 120c-8-44 22-80 60-78 40 2 62 40 52 82-6 26-10 52-24 54-12 2-10-18-22-18s-12 20-26 18c-16-2-36-28-40-58z" fill="#3b4275" stroke="#1f2347" stroke-width="5" stroke-linejoin="round"/>' +
  '<circle cx="82" cy="104" r="15" fill="#fffdf6" stroke="#1f2347" stroke-width="4"/><circle cx="124" cy="104" r="15" fill="#fffdf6" stroke="#1f2347" stroke-width="4"/>' +
  '<circle cx="86" cy="107" r="6" fill="#1f2347"/><circle cx="120" cy="107" r="6" fill="#1f2347"/></svg>';

/** Pictogramme (dessin au trait, prend la couleur du texte). */
export function icon(name: string, cls = ""): string {
  return `<span class="ico ${cls}" aria-hidden="true">${svgs[name] ?? FALLBACK_ICON}</span>`;
}
export const hasArt = (name: string): boolean => name in svgs;
/** Illustration d'un personnage. */
export function art(name: string): string {
  return svgs[name] ?? FALLBACK_ART;
}

/** Grand écran (ordinateur, tablette à l'horizontale) : l'interface change de disposition. */
const wideQuery = typeof window.matchMedia === "function" ? window.matchMedia("(min-width: 1150px) and (min-height: 590px)") : null;
export const isWide = (): boolean => !!wideQuery?.matches;
export function onWideChange(cb: () => void): void { wideQuery?.addEventListener?.("change", cb); }

/** Bouton du jeu, pour ce qui vit hors des écrans (les gestes y sont traités sur place). */
export const btnHtml = (label: string, cls: string, attrs: string): string => `<button type="button" class="btn ${cls}" ${attrs}>${label}</button>`;

export const wait = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
/** Réglage « réduire les animations » (voir prefs.ts) ; s'ajoute à la préférence du système. */
export const motion = { reduced: false };
export const reducedMotion = (): boolean => motion.reduced || (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false);

/** Nombre à la française : 1,25 */
export const num = (n: number): string => String(Math.round(n * 100) / 100).replace(".", ",");

export function download(filename: string, text: string, mime = "application/json"): void {
  const url = URL.createObjectURL(new Blob([text], { type: `${mime};charset=utf-8` }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Petits outils d'affichage : fabriquer un élément, écrire une icône, afficher une coordonnée. */
import { ICONES } from "./icones.ts";
type Enfant = Node | string | null | undefined | false | Enfant[];
type Attributs = Record<string, unknown>;
export function h(quoi: string, attributs: Attributs = {}, ...enfants: Enfant[]): HTMLElement {
  const [balise, ...classes] = quoi.split("."), e = document.createElement(balise || "div"); if (classes.length) e.className = classes.join(" ");
  for (const [k, v] of Object.entries(attributs)) { if (v === undefined || v === null || v === false) continue; if (k.startsWith("on")) e.addEventListener(k.slice(2), v as EventListener); else if (k === "style") e.style.cssText = String(v); else e.setAttribute(k, v === true ? "" : String(v)); }
  const mettre = (c: Enfant): void => { if (Array.isArray(c)) c.forEach(mettre); else if (c || c === "") e.append(c as Node | string); }; mettre(enfants); return e;
}
export function icone(nom: keyof typeof ICONES): SVGElement { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("viewBox", "0 0 256 256"); s.setAttribute("class", "ico"); s.setAttribute("aria-hidden", "true"); s.innerHTML = ICONES[nom]!; return s; }
export const $ = <T extends HTMLElement = HTMLElement>(s: string): T => document.querySelector<T>(s)!;
/** Texte avec **gras** : les termes à retenir ressortent. */
export function riche(t: string): Node[] { return t.replace(/ ([?!:;%»])/g, "\u00a0$1").replace(/« /g, "«\u00a0").split("**").map((x, i) => (i % 2 ? h("b", {}, x) : document.createTextNode(x))); }
export const bouton = (classe: string, clic: () => void, ...c: Enfant[]): HTMLButtonElement => h(`button.${classe}`, { type: "button", onclick: clic }, ...c) as HTMLButtonElement;
/** Fraction écrite avec sa barre horizontale. */
export function fraction(n: string, d: string): HTMLElement { return h("span.frac", { "aria-label": `${n} sur ${d}` }, h("i", {}, n), h("i", {}, d)); }

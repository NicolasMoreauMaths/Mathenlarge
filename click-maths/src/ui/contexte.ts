// Ce que tous les écrans partagent : le moteur, les textes et quelques raccourcis.
import contenu from "virtual:content";
import { ecrireReponse, mettreEnPageLigne } from "../engine/ecriture.ts";
import { dessinerFleches } from "../engine/fleches.ts";
import { creerMoteur } from "../engine/moteur.ts";

export const { partie: P, questions, bulletin, bureau, defis, textes } = creerMoteur(contenu);
export { contenu };
export const R = contenu.reglages;
export const t = textes.t;

export const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const IMAGES = "click-maths/images/";
export const image = (nom: string) => `${IMAGES}objets/${nom}.webp`;
const SOMBRE = matchMedia("(prefers-color-scheme:dark)");
/** La nuit : choisie par l'élève, sinon quand l'appareil est en mode sombre */
export function nuit(): boolean { const m = bureau.choix("moment"); return m === "nuit" || (m !== "jour" && SOMBRE.matches); }
export const imageDecor = (classe: string, nom: string) => `${IMAGES}decors/${classe}/${nuit() ? "nuit/" : ""}${nom}.webp`;
/** Le tableau et le clavier, en grand, pendant une question */
export const imagePupitre = (nom: string) => `url("${IMAGES}pupitre/${nom}.webp")`;
const emojis = new RegExp(Object.keys(contenu.images.emojis).sort((a, b) => b.length - a.length).join("|"), "g");
/** Les emojis des textes deviennent les petites images du jeu (voir images.json) */
export const illustrer = (html: string) => html.replace(emojis, (e) => `<img class="em" src="${image(contenu.images.emojis[e]!)}" alt="">`);
const affiches = new WeakMap<Element, string>();
/** Écrit un texte du jeu, seulement s'il a changé : l'écran est rafraîchi cinq fois par seconde. */
export function poser(el: Element, texte: string): void { if (affiches.get(el) !== texte) { affiches.set(el, texte); el.innerHTML = illustrer(texte); } }
export const echapper = (s: string) => s.replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
export const nomClasse = (l: number | null) => (l == null ? "" : contenu.classes[l]!.nom);

/** Les points : 12 345, puis 1,23 M, puis 1,23 Md */
export function points(n: number): string {
  const court = (x: number, decimales: number) => x.toLocaleString("fr-FR", { maximumFractionDigits: decimales });
  if (n >= 1e9) return t("nombre.milliards", { n: court(n / 1e9, 2) });
  if (n >= 1e6) return t("nombre.millions", { n: court(n / 1e6, 2) });
  return n < 10 ? court(n, 1) : court(Math.floor(n), 0);
}
export const reponseEcrite = (a: string) => ecrireReponse(a, (valeur, puissance) => t("defi.puissance", { valeur, puissance }));
/** La méthode, mise en page (rien si la question vient d'une ancienne sauvegarde). Deux équations à la suite se mettent côte à côte s'il y a la place. */
export function blocMethode(lignes: string[] | undefined): string {
  if (!lignes?.length) return "";
  let html = "", dessins = "";
  const ranger = () => { if (dessins) html += `<div class="equations">${dessins}</div>`; dessins = ""; };
  for (const l of lignes) {
    const dessin = dessinerFleches(l);
    if (dessin) dessins += dessin; else { ranger(); html += `<p>${mettreEnPageLigne(l)}</p>`; }
  }
  ranger();
  return `<div class="me"><b>${t("defi.methode")}</b>${html}</div>`;
}

let minuterie = 0;
/** Un message en bas de l'écran, qui disparaît tout seul (ou d'un toucher) */
export function message(texte: string): void {
  const el = $("toast");
  poser(el, texte);
  el.classList.add("on");
  clearTimeout(minuterie);
  minuterie = window.setTimeout(() => el.classList.remove("on"), R.secondesMessage * 1000);
}
/** Un bouton qui demande confirmation : il faut le toucher deux fois */
export function deuxFois(bouton: HTMLElement, etiquette: HTMLElement, normal: string, confirmer: string, action: () => void): void {
  let arme = false;
  bouton.onclick = () => {
    if (arme) { arme = false; poser(etiquette, normal); action(); return; }
    arme = true; poser(etiquette, confirmer);
    setTimeout(() => { arme = false; poser(etiquette, normal); }, 3500);
  };
}

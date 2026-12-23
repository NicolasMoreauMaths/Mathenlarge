// Les trois fenêtres (question, choix de la classe, bulletin) : ouverture, clavier, page bloquée derrière.
import { $ } from "./contexte.ts";

export const FENETRES = ["bul", "modal", "lvl"] as const;
export type Fenetre = (typeof FENETRES)[number];
export const ouverte = (id: Fenetre) => $(id).classList.contains("on");

function bloquerPage(): void {
  const une = FENETRES.some(ouverte);
  document.querySelector("main")!.inert = une;
  document.body.classList.toggle("modale", une);
}
let retour: HTMLElement | null = null;
/** « depuis » : l'élément qui retrouvera le curseur à la fermeture */
export function ouvrir(id: Fenetre, depuis?: HTMLElement): void {
  if (depuis) retour = depuis;
  $(id).classList.add("on"); $(id).scrollTop = 0;
  bloquerPage();
}
export function fermer(id: Fenetre): void {
  $(id).classList.remove("on");
  bloquerPage();
  if (id === "bul") { retour?.focus(); retour = null; }
}
/** Tabulation : le curseur reste dans la fenêtre ouverte */
export function garderCurseur(e: KeyboardEvent): void {
  const id = FENETRES.find(ouverte);
  if (e.key !== "Tab" || !id) return;
  const l = [...$(id).querySelectorAll<HTMLElement>('button,input,textarea,a[href],summary,[tabindex]:not([tabindex="-1"])')].filter((el) => !(el as HTMLButtonElement).disabled && el.offsetParent !== null);
  const premier = l[0], dernier = l[l.length - 1];
  if (e.shiftKey && document.activeElement === premier) { e.preventDefault(); dernier?.focus(); }
  else if (!e.shiftKey && document.activeElement === dernier) { e.preventDefault(); premier?.focus(); }
}

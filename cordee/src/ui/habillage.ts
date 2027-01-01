// Relie les images décrites dans decors.json aux styles de la page.
import { M } from "./contexte.ts";

const { decors: H, effets } = M.contenu;
/** Les paysages ont été repeints pour la D.A. « carnet » (janvier 2027) : ce numéro oblige les téléphones à les retélécharger */
const VERSION_DECORS = "?v=carnet";
export function adresse(chemin: string): string { return `${H.dossier}/${chemin}.webp${chemin.startsWith("decors/") ? VERSION_DECORS : ""}`; }
export function imageEffet(id: string): string { return adresse("effets/" + id); }
/** L'ornement d'une carte dépend de son nombre */
export function famille(n: number): string { return H.cartes.familles.find((f) => f.jusqua == null || n <= f.jusqua)!.id; }

export function habiller(): void {
  const url = (chemin: string) => `url("${adresse(chemin)}")`, { table, cartes, scenes, duel, objets } = H, style = document.createElement("style");
  style.textContent = `:root{--feutre:${url("table/" + table.feutre)};--courbes:${url("table/" + table.courbes)};--bois:${url("table/" + table.bois)};--dos:${url("cartes/" + cartes.dos)};--drapeau:${url("objets/" + objets.drapeau)};--lueur:url("${imageEffet(effets.poussiere.image)}")}` +
    cartes.familles.map((f) => `.fam-${f.id}{--art:${url("cartes/" + f.id)};--encre:${f.encre}}`).join("") +
    scenes.map((s) => `body[data-decor="${s.id}"]{--tapis:${s.tapis}}`).join("") + `body.duel-en-cours{--tapis:${duel.tapis}!important}`;
  document.head.append(style);
}
/** Télécharge d'avance les cartes, une fois la page affichée */
export function prechargerCartes(): void { for (const id of [H.cartes.dos, ...H.cartes.familles.map((f) => f.id)]) new Image().src = adresse("cartes/" + id); }

// Ce que tous les écrans partagent : le moteur, les dessins, les textes et l'état affiché.
import contenu from "virtual:content";
import { creerMoteur } from "../engine/moteur.ts";
import type { Env } from "../engine/formule.ts";
import type { Partie, QuestionPosee } from "../engine/types.ts";
import type { Rng } from "../engine/hasard.ts";
import { creerDessins } from "./dessins.ts";

export const M = creerMoteur(contenu);
export const R = contenu.reglages;
export const D = creerDessins(contenu.dessins, {
  paquetParDefaut: R.parDefaut.paquet, duels: R.parcours.etapes.map((e) => !!e.duel), legendeCarte: M.T("jeu.carte_parcours"),
});
/** La petite pièce d'or */
export const P = D.icone("piece");

/** Les nombres entiers à la française : 12 000 */
export function nb(x: number): string { return Math.round(x).toLocaleString("fr-FR"); }
/** Espaces insécables à la française */
export function typo(s: string): string { return s.replace(/ ([:;!?»])/g, "\u00a0$1").replace(/« /g, "«\u00a0"); }

/** Ce que tous les textes de l'interface peuvent utiliser, en plus des nombres du jeu. */
const communs: Env = { nb, icone: D.icone, piece: P };
/** Un texte de textes.json */
export function t(cle: string, env?: Env): string { return M.T(cle, { ...communs, ...env }); }
/** Le même, avec les espaces insécables */
export function tt(cle: string, env?: Env): string { return typo(t(cle, env)); }
/** Remplit un texte rangé ailleurs dans les données */
export function remplirTexte(texte: string, env?: Env): string { return M.gabarit(texte, { ...communs, ...env }); }

export type Entrainement = {
  theme: string | null; i: number; total: number; justes: number; gain: number; etoiles: number; vus: Record<string, number>; q: QuestionPosee | null; rng: Rng;
};
/** L'état de l'affichage (les règles, elles, ne regardent que « run »). */
export const E = {
  run: null as Partie | null, // l'ascension en cours
  sel: [] as number[], // cartes sélectionnées (uid)
  mainAffichee: [] as number[], // cartes montrées dans la main (uid)
  occupe: false, // une animation est en cours
  loupeActive: false,
  accelere: false,
  piecesVues: 0,
  choix: null as { idx: number; uid: number | null; slot: number | null } | null, // ce que vise un outil du refuge
  avalerClic: false,
  vientDeGlisser: false,
  indiceMain: false, // un indice a été demandé pour la main en cours
  dernierGain: 0, // altitude gagnée à la dernière étape
  entr: null as Entrainement | null,
};

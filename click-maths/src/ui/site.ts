// Le lien avec le grade de l'élève sur Mathenlarge : chaque succès y rapporte de l'XP, une seule fois.
// Le script du site (xp-ateliers.js) peut manquer : le jeu marche alors sans, et ne parle pas d'XP.
import { contenu } from "./contexte.ts";

declare global {
  interface Window { mlXpAteliers?: { crediter(jeu: string, succes: Record<string, number>): number } }
}

export const surLeSite = (): boolean => !!window.mlXpAteliers;
/** Reçoit les places des succès. Renvoie l'XP réellement gagnée : 0 s'ils avaient déjà été comptés */
export const crediterSucces = (places: number[]): number =>
  window.mlXpAteliers?.crediter("click-maths", Object.fromEntries(contenu.succes.filter((x) => places.includes(x.place)).map((x) => [x.place, x.xpSite]))) ?? 0;

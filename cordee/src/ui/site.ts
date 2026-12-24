// Le lien avec le grade de l'élève sur Mathenlarge : chaque succès y rapporte de l'XP, une seule fois.
// Le script du site (../xp-ateliers.js) peut manquer : le jeu marche alors sans, et ne parle pas d'XP.
import { M } from "./contexte.ts";
import { profil } from "./sauvegarde.ts";

declare global {
  interface Window { mlXpAteliers?: { crediter(jeu: string, succes: Record<string, number>): number } }
}

export function surLeSite(): boolean { return !!window.mlXpAteliers; }
/** Renvoie l'XP réellement gagnée : 0 si ces succès avaient déjà été comptés */
export function crediterSucces(ids: string[]): number {
  return window.mlXpAteliers?.crediter("cordee", Object.fromEntries(M.SUCCES.filter((s) => ids.includes(s.id)).map((s) => [s.id, s.xpSite]))) ?? 0;
}
/** Au lancement : les succès obtenus avant que les ateliers donnent de l'XP comptent aussi */
export function crediterAnciens(): void { crediterSucces(Object.keys(profil.trophees)); }

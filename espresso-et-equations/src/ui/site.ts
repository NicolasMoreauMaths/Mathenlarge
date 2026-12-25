// Le lien avec le grade de l'élève sur Mathenlarge : chaque succès y rapporte de l'XP, une seule fois.
// Le script du site (../xp-ateliers.js) peut manquer : le jeu marche alors sans, et ne parle pas d'XP.
import type { Achievement } from "../schemas/achievements.ts";

declare global {
  interface Window { mlXpAteliers?: { crediter(jeu: string, succes: Record<string, number>): number } }
}

export const onSite = (): boolean => !!window.mlXpAteliers;
/** Renvoie l'XP réellement gagnée : 0 si ces succès avaient déjà été comptés */
export const creditSite = (list: Achievement[]): number => window.mlXpAteliers?.crediter("espresso-et-equations", Object.fromEntries(list.map((a) => [a.id, a.site_xp]))) ?? 0;

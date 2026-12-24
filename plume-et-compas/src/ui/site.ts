// Le lien avec le grade de l'élève sur Mathenlarge : chaque succès y rapporte de l'XP, une seule fois.
// Le script du site (../xp-ateliers.js) manque hors du site (ENT, clé USB) : le jeu ne parle alors pas d'XP.

import type { Achievement } from "../schemas/progress.ts";
import { app } from "./app.ts";

declare global {
  interface Window { mlXpAteliers?: { crediter(game: string, earned: Record<string, number>): number } }
}

export const onSite = (): boolean => !!window.mlXpAteliers;

/** Renvoie l'XP réellement gagnée : 0 si ces succès avaient déjà été comptés. */
export function creditSite(list: Achievement[]): number {
  const { site_xp } = app.content.ui.achievements;
  return window.mlXpAteliers?.crediter("plume-et-compas", Object.fromEntries(list.map((a) => [a.id, site_xp[a.rank]]))) ?? 0;
}

/** Au lancement : les succès obtenus avant que les ateliers donnent de l'XP comptent aussi. */
export function creditPast(): void {
  creditSite(app.content.achievements.filter((a) => app.progress.earned[a.id]));
}

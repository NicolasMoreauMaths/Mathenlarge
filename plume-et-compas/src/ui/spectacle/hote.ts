// Ce que le jeu prête aux effets. Ils vivent dans un fichier à part (effets.js),
// chargé après le jeu : rien n'est livré deux fois, tout passe par ici.

import type { Cue } from "../../schemas/audio.ts";
import type { app } from "../app.ts";

export interface Hote {
  app: typeof app;
  /** les dessins du jeu, par nom */
  svgs: Record<string, string>;
  /** un bruitage ; `who` : le monstre ou l'objet qui a le sien */
  son(c: Cue, who?: string): void;
  /** réglage du joueur : complets, legers ou aucun */
  niveau(): string;
}
export let hote: Hote;
export const poserHote = (h: Hote): void => { hote = h; };

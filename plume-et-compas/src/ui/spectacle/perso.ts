// Ce qui rend un personnage différent des autres : ses couleurs, ce qui s'envole
// quand il frappe, et ses moments à lui. Tout est facultatif sauf sa créature.

import donnees from "./persos.json";
import type { Nom } from "./scene.ts";
import type { Carte, Spectacle, Zone } from "./spectacle.ts";

export type Couleurs = { /** traits et taches */ encre: number; /** encre bue par le papier */ lavis: number; /** couleur du personnage */ vif: number; feu: number; clair: number; teintes: number[]; grains: Nom[] };

export interface Perso {
  c: Couleurs;
  /** bonne réponse : la carte vient d'être levée en (x, y) */
  levee?(s: Spectacle, c: Carte, x: number, y: number, t: number): void;
  /** ce que la carte laisse derrière elle en volant */
  trace?(s: Spectacle, c: Carte, x: number, y: number, cap: number): void;
  /** le coup porté ; `false` : le geste commun de la carte */
  coup?(s: Spectacle, c: Carte, z: Zone, el: HTMLElement, f: number): boolean;
  /** mauvaise réponse ; `serie` : les bonnes réponses d'affilée perdues */
  faute?(s: Spectacle, c: Carte, serie: number): void;
  /** état gagné par le personnage ; `false` : l'effet commun */
  etat?(s: Spectacle, id: string, z: Zone): Promise<boolean>;
  garde?(s: Spectacle, z: Zone, taille: number): void;
  /** dégâts rendus à un monstre qui vient de frapper */
  riposte?(s: Spectacle, z: Zone): Promise<void>;
  mort?(s: Spectacle, el: HTMLElement, z: Zone): Promise<void>;
  legende(s: Spectacle, art: string): Promise<void>;
  /** la carte agit une deuxième fois */
  rejoue?(s: Spectacle): Promise<void>;
  /** la carte revient en main */
  reprend?(s: Spectacle, art: string): Promise<void>;
}

const n = (c: string): number => parseInt(c.slice(1), 16);
export const couleurs = (id: keyof typeof donnees): Couleurs => {
  const d = donnees[id];
  return { encre: n(d.encre), lavis: n(d.lavis), vif: n(d.vif), feu: n(d.feu), clair: n(d.clair), teintes: d.teintes.map(n), grains: d.grains as Nom[] };
};

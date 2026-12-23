// Les cotes du lieu, en mètres. Le repère : x vers la droite, y vers le haut, z du phare vers la côte.
// L'origine est la prise peinte au sol, juste sous la poulie : la distance mesurée part de là.
export const PONT = 3.2;          // hauteur du quai au-dessus de la mer
export const DEMI_LARGEUR = 2.7;  // demi-largeur de la jetée
export const FIN_JETEE = 94;      // la jetée rejoint la côte
export const AXE_Z = -5.2;        // axe de la tour : la poulie dépasse le pied du mur
export const R_BASE = 4;          // rayon de la tour au pied
export const R_HAUT = 2.95;       // rayon sous la galerie
export const R_GALERIE = 4.1;
export const R_PLATEFORME = 10.5;
export const YEUX = 1.65;

/** Objets posés sur le passage : x, z, rayon. */
const OBSTACLES = [[1.55, 86.6, .85], [-1.6, 81.7, .75], [1.35, 51.5, .6], [-.62, -.14, .35]] as const;

/** Peut-on marcher ici ? */
export function marchable(x: number, z: number): boolean {
  for (const [a, b, r] of OBSTACLES) if (Math.hypot(x - a, z - b) < r) return false;
  const tour = Math.hypot(x, z - AXE_Z);
  if (tour < R_BASE + .7) return false;
  if (tour < R_PLATEFORME - 1) return true;
  if (Math.abs(x) < DEMI_LARGEUR - .75 && z > 0 && z < FIN_JETEE) return true;
  return Math.abs(x) < 5.6 && z >= FIN_JETEE - 2.5 && z < 111;
}

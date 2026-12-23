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

export const TECHNICIEN = { x: -1.45, z: -.75, cap: .25 }; // il garde la prise, au pied du phare

/** Objets posés sur le passage : x, z, rayon. */
const OBSTACLES = [[1.55, 86.6, .85], [-1.6, 81.7, .75], [1.35, 51.5, .6], [-.62, -.14, .35], [-1.45, -.75, .5]] as const;

/** Peut-on marcher ici ? */
export function marchable(x: number, z: number): boolean {
  for (const [a, b, r] of OBSTACLES) if (Math.hypot(x - a, z - b) < r) return false;
  const tour = Math.hypot(x, z - AXE_Z);
  if (tour < R_BASE + .7) return false;
  if (tour < R_PLATEFORME - 1) return true;
  if (Math.abs(x) < DEMI_LARGEUR - .75 && z > 0 && z < FIN_JETEE) return true;
  return Math.abs(x) < 5.6 && z >= FIN_JETEE - 2.5 && z < 111;
}

/* ── L'intérieur du phare : un escalier à vis autour d'un pilier. Les hauteurs partent du quai. ── */
export const ESCALIER = { mur: 2.35, pilier: .3, tour: 3.7, marches: 20, depart: 1.86, palier: 1.5 };
export const PORTE = ESCALIER.depart - 1; // la porte du bas donne sur le palier, un peu avant la première marche
export const galerie = (poulie: number) => poulie - 2.25;
/** Angle total parcouru dans l'escalier, de la première marche au palier du haut. */
export const montee = (poulie: number) => { const { tour, marches } = ESCALIER; return Math.floor((galerie(poulie) - 2.5) / (tour / marches)) / marches * Math.PI * 2; };
export const hauteurMarche = (phi: number, max: number) => Math.min(Math.max(phi, 0), max) / (Math.PI * 2) * ESCALIER.tour;
/** Fenêtres : une par tour, à hauteur d'yeux de celui qui monte. */
export function fenetres(poulie: number): { a: number; y: number }[] {
  const max = montee(poulie), l: { a: number; y: number }[] = [];
  for (let k = 0; ; k++) { const a = k % 2 ? .5 : -.42, phi = ((a - ESCALIER.depart) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) + k * Math.PI * 2; if (phi > max - 1.1) return l; l.push({ a, y: hauteurMarche(phi, max) + .95 }); }
}
/** Rayon extérieur de la tour à la hauteur y au-dessus du quai. */
export const rayonTour = (y: number, poulie: number) => { const t = Math.min(1, Math.max(0, (y - .8) / (galerie(poulie) - 1.7))); return R_BASE + (R_HAUT - R_BASE) * (1 - (1 - t) ** 1.55); };
/** La trappe de la galerie, à l'arrivée de l'escalier. */
export const trappe = (poulie: number) => ESCALIER.depart + montee(poulie) + 1;
export const ANNEAU = { min: 2.12, max: 3.62 }; // où l'on marche sur la galerie
export const TREUIL = { x: -.5, z: 3.3 };       // dans le repère de la tour

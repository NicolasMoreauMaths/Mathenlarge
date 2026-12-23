// Le plan du collège, en mètres. On avance vers les z négatifs ; x = 0 est le milieu du couloir.
export interface Boite { x0: number; x1: number; y0: number; y1: number; z0: number; z1: number }
export const boite = (x: number, y: number, z: number, l: number, h: number, p: number): Boite => ({ x0: x - l / 2, x1: x + l / 2, y0: y, y1: y + h, z0: z - p / 2, z1: z + p / 2 });

/** Bornes des cinq lieux : couloir, hall du lapin, couloir effondré, labo photo, salle de la vitre. */
export const Z = { debut: 7, hall: -10, porte: -24, trou: -27.5, rebord: -41.5, labo: -44, salle: -60, vitre: -76 } as const;
export const DEMI = { couloir: 3.4, hall: 6, labo: 6, salle: 5 } as const, HAUT = 4.6;
export const DEPART = { x: 0, z: 4.6 }, REPRISES = [{ x: 0, z: 4.6 }, { x: 0, z: -13 }, { x: 0, z: -26 }, { x: 0, z: -43 }, { x: 0, z: -61.5 }] as const;

/** La grande porte claire : c'est sur elle que tombe l'ombre du lapin. */
export const PORTE = { demi: 2.3, haut: 4.1 } as const;
/** L'appareil photo géant : la vitre du fond ne bouge pas, le trou est à AM devant elle, le squelette roule sur son rail. « axe » : hauteur du trou. */
export const LABO = { vitre: -55.6, axe: 1.25, demi: 1.1, bas: 1.05, haut: .35 } as const;
/** La vitre dépolie, la règle à carreaux, la grille et sa roue. */
export const VITRE = { x0: -4.5, x1: .9, haut: 3.9, lampe: -1.8 } as const, REGLE = 1.15, GRILLE_X = { x0: 2, x1: 3.94, haut: 3.2 } as const, ROUE = { x: 4.35, z: -73.2 } as const;
export const ECRAN = { x: -4.35, y: 1.12, z: -68 } as const;
export const SORTIE = { x: DEMI.salle, z: -64.6, demi: 1.2, haut: 3 } as const;

/** Les blocs au-dessus du trou : on saute de l'un à l'autre. « va » : le bloc glisse de gauche à droite. */
export interface Saut { x: number; z: number; l: number; p: number; y: number; c: string; va?: number }
export const SAUTS: readonly Saut[] = [
  { x: -.9, z: -29.3, l: 2, p: 1.7, y: 0, c: "rouge" }, { x: .9, z: -31.7, l: 1.9, p: 1.6, y: .3, c: "jaune" },
  { x: 0, z: -34.2, l: 2, p: 1.7, y: .3, c: "vert", va: 1.2 }, { x: -.8, z: -36.8, l: 1.8, p: 1.6, y: .7, c: "bleu" },
  { x: .8, z: -39.2, l: 1.9, p: 1.6, y: .4, c: "orange" }, { x: 2.7, z: -36.6, l: 1.1, p: 1.1, y: 1.1, c: "violet" },
];
export const ETOILES = [[2.75, .75, 1.6], [-2.7, 2.15, -6.6], [-5.3, .75, -11.2], [2.7, 1.85, -36.6], [-5.2, .75, -58.6], [4.2, .75, -61.2]] as const;

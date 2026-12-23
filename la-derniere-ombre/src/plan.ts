// Le plan du collège, en mètres. On avance vers les z négatifs. Chaque pièce est un rectangle ; les murs font 40 cm.
export interface Boite { x0: number; x1: number; y0: number; y1: number; z0: number; z1: number }
export const boite = (x: number, y: number, z: number, l: number, h: number, p: number): Boite => ({ x0: x - l / 2, x1: x + l / 2, y0: y, y1: y + h, z0: z - p / 2, z1: z + p / 2 });
export const HAUT = 3.1, PORTE_H = 2.2, OEIL = 1.55;

/** z0 : côté entrée (le plus grand z) ; z1 : côté fond. */
export interface Piece { x0: number; x1: number; z0: number; z1: number }
export const PIECES = {
  classe: { x0: -13, x1: -2.4, z0: 6, z1: -4 }, couloir: { x0: -2, x1: 2, z0: 7, z1: -24 }, local: { x0: 2.4, x1: 6.4, z0: -16.5, z1: -21.5 },
  hall: { x0: -7, x1: 7, z0: -24.4, z1: -38 }, labo: { x0: -17.4, x1: -7.4, z0: -26, z1: -36.6 }, cdi: { x0: 7.4, x1: 19.4, z0: -25, z1: -38 },
  passage: { x0: -1.6, x1: 1.6, z0: -38.4, z1: -55.6 }, coude: { x0: 2, x1: 9, z0: -52.4, z1: -55.6 }, fond: { x0: 5.8, x1: 9, z0: -56, z1: -72 },
} as const satisfies Record<string, Piece>;
export type NomPiece = keyof typeof PIECES;
export const ou = (x: number, z: number): NomPiece | null => (Object.keys(PIECES) as NomPiece[]).find((n) => { const p = PIECES[n]; return x >= p.x0 - .2 && x <= p.x1 + .2 && z <= p.z0 + .2 && z >= p.z1 - .2; }) ?? null;

/** Les portes : axe du mur, milieu, demi-largeur. « x » : le mur est perpendiculaire à x. */
export interface Porte { axe: "x" | "z"; x: number; z: number; demi: number; double?: boolean; genre: "bois" | "fer" | "grille" }
export const PORTES = {
  classe: { axe: "x", x: -2.2, z: -2.6, demi: .6, genre: "bois" }, local: { axe: "x", x: 2.2, z: -19, demi: .6, genre: "fer" }, feu: { axe: "z", x: 0, z: -24.2, demi: 1.2, double: true, genre: "fer" },
  labo: { axe: "x", x: -7.2, z: -31.3, demi: .6, genre: "bois" }, cdi: { axe: "x", x: 7.2, z: -31.3, demi: .6, genre: "bois" }, sortie: { axe: "z", x: 0, z: -38.2, demi: 1.2, double: true, genre: "grille" }, dehors: { axe: "z", x: 7.4, z: -72.2, demi: .8, double: true, genre: "fer" },
} as const satisfies Record<string, Porte>;
export type NomPorte = keyof typeof PORTES;

/** Où l'on reprend, étape par étape : x, z, cap (0 : on regarde vers le fond). */
export const REPRISES = { classe: [-7.2, 5.3, 0], couloir: [-1, -2.6, -1.57], local: [0, -17.4, 0], hall: [0, -25.4, 0], labo: [-6, -31.3, 1.57], cdi: [6, -31.3, -1.57], retour: [17.3, -31.3, 1.57], symboles: [0, -30, 0], fuite: [0, -39.3, 0] } as const;

/** Les casiers : 18 de chaque côté du couloir. */
export const CASIER = { l: .46, h: 1.95, p: .42, gauche: -5.4, droite: -1.4, pas: .47 } as const;
export const placeCasier = (i: number) => (i < 18 ? { x: -2 + CASIER.p / 2, z: CASIER.gauche - i * CASIER.pas, cote: 1 } : { x: 2 - CASIER.p / 2, z: CASIER.droite - (i - 18) * CASIER.pas, cote: -1 });

/** Le chemin de la fuite, que l'Ombre suit elle aussi. */
export const FUITE = [[0, -39], [0, -54], [7.4, -54], [7.4, -71.6]] as const;
/** Au CDI, les endroits où l'Ombre peut se tenir. */
export const CACHES = [[9, -26.4], [9.2, -36.6], [12.1, -25.9], [12.1, -28.6], [12.1, -31.3], [12.1, -34.4], [12.1, -37.2], [14.5, -25.9], [14.5, -28.6], [14.5, -31.3], [14.5, -34.4], [14.5, -37.2], [17, -25.9], [17, -28.6], [17, -31.3], [17, -34.4], [18.4, -36.8], [9.200, -29.400], [9.200, -33.600]] as const;

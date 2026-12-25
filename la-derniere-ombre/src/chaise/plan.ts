// Le collège de « La chaise vide » : la B12, le couloir, le hall et le CDI de la première histoire, plus la cantine, le gymnase et sa réserve.
import { placeCasier } from "../plan.ts";
import type { Piece, Porte } from "../plan.ts";
import type { Etape } from "./enigmes.ts";
export const PIECES = {
  classe: { x0: -13, x1: -2.4, z0: 6, z1: -4 }, couloir: { x0: -2, x1: 2, z0: 7, z1: -24 }, hall: { x0: -7, x1: 7, z0: -24.4, z1: -38 },
  cantine: { x0: -17.4, x1: -7.4, z0: -26, z1: -36.6 }, gymnase: { x0: -37, x1: -17.8, z0: -23, z1: -40 }, reserve: { x0: -24, x1: -19, z0: -19, z1: -22.6 }, cdi: { x0: 7.4, x1: 19.4, z0: -25, z1: -38 },
} as const satisfies Record<string, Piece>;
export type NomPiece = keyof typeof PIECES; export const NOMS = Object.keys(PIECES) as NomPiece[];
export const ou = (x: number, z: number): NomPiece | null => NOMS.find((n) => { const p = PIECES[n]; return x >= p.x0 - .2 && x <= p.x1 + .2 && z <= p.z0 + .2 && z >= p.z1 - .2; }) ?? null;
export const PORTES = {
  classe: { axe: "x", x: -2.2, z: -2.6, demi: .6, genre: "bois" }, feu: { axe: "z", x: 0, z: -24.2, demi: 1.2, double: true, genre: "fer" }, cantine: { axe: "x", x: -7.2, z: -31.3, demi: .6, genre: "bois" }, gymnase: { axe: "x", x: -17.6, z: -31.3, demi: .6, genre: "fer" },
  reserve: { axe: "z", x: -21.5, z: -22.8, demi: .6, genre: "fer" }, cdi: { axe: "x", x: 7.2, z: -31.3, demi: .6, genre: "bois" }, sortie: { axe: "z", x: 0, z: -38.2, demi: 1.2, double: true, genre: "fer" },
} as const satisfies Record<string, Porte>;
export type NomPorte = keyof typeof PORTES;
/** Quelles pièces se voient l'une l'autre, et par quelle porte. */
export const LIENS: readonly [NomPiece, NomPiece, NomPorte][] = [["classe", "couloir", "classe"], ["couloir", "hall", "feu"], ["hall", "cantine", "cantine"], ["cantine", "gymnase", "gymnase"], ["gymnase", "reserve", "reserve"], ["hall", "cdi", "cdi"]];
export const HAUT_GYM = 6.4;

/** Les six tables numérotées de la B12 : 1, 2, 3 devant, 4, 5, 6 juste derrière. */
export const TABLES = [[-10.6, -.4], [-8.5, -.4], [-6.4, -.4], [-10.6, 1.3], [-8.5, 1.3], [-6.4, 1.3]] as const;
/** Là où la chaise de Noé est tombée. */
export const CHUTE = [-11.2, 4.55] as const;
/** Le casier de Noé, à droite dans le couloir. */
export const CASIER_NOE = 29; export const casierNoe = placeCasier(CASIER_NOE);
/** Les tables de la cantine, et la petite table à l'écart. */
export const REPAS = [[-15, -29.2], [-12.4, -29.2], [-9.8, -29.2], [-15, -33.6], [-12.4, -33.6], [-9.8, -33.6]] as const; export const SEUL = [-16.6, -26.8] as const;
/** Le panier de basket, au fond du gymnase, et la manivelle à côté. */
export const PANIER = [-35.9, 3.05, -31.5] as const, TREUIL = [-36.86, 1.15, -29.4] as const;
/** Les élèves du hall, de part et d'autre de l'allée. */
export const FOULE = [[-1.7, -28.2], [1.8, -28.6], [-4.4, -28.9], [4.9, -29.4], [-1.9, -30.6], [2, -31], [-5, -31.6], [4.6, -31.9], [-1.8, -33], [1.9, -33.4], [-4.9, -34.2], [4.8, -34.6], [-1.9, -35.4], [2, -35.8]] as const;
/** Les cinq pas vers le Silence. */
export const PAS = [-28, -29.8, -31.6, -33.4, -35.2] as const;

/** Où l'on reprend, étape par étape : x, z, cap (0 : on regarde vers le fond). */
export const REPRISES: Record<Etape, readonly [number, number, number]> = {
  classe: [-7.45, 4.3, .12], chaise: [-8.5, 3, 2.6], couloir: [-7.4, 2.6, .5], casier: [.2, -5, -.9], cantine: [0, -25.4, 0], plateau: [-11.2, -31.4, .9], gymnase: [-16.4, -31.4, 1.57], panier: [-21.5, -24.4, 0], cdi: [-20, -31.4, -1.57],
  epaule: [6, -31.3, 1.57], micro: [2.6, -28.4, 3.6], marche: [0, -26, 0], message: [0, -34.6, 0], matin: [0, -132, 0],
};

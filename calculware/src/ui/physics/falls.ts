// Les chutes du geste « attraper » : lâcher, lancer en cloche, dévaler une planche, rebondir sur un tambour.
// Chaque chemin est connu d'avance : on sait quand et où l'objet arrive en bas. Deux objets n'y arrivent
// jamais ensemble, si bien qu'un joueur attentif peut toujours prendre l'un et éviter l'autre.

import type { Body } from "cannon-es";
import { Flat, wake } from "./flat.ts";

/** Pesanteur douce : il faut avoir le temps de lire. */
export const FALL_GRAVITY = 7;
/** Taille d'un objet, et hauteur où le panier l'attrape. */
export const SIZE = 2, LINE = 1.75;
/** Demi-largeur où le panier attrape. */
export const REACH = 1.3;
const FIXED = 2, FALLING = 4;

/** Planches inclinées sur les côtés, et de quoi rebondir au milieu. */
export const RAMPS = [{ x: -5.6, y: 5.2, w: 2.9, h: 0.3, angle: -0.52 }, { x: 5.6, y: 5.2, w: 2.9, h: 0.3, angle: 0.52 }];
export const DRUM = { x: 0, y: 3.9, w: 1.5, h: 1.5 };

type Path = { x: number; y: number; vx: number; vy: number; spin: number;
  /** Temps mis pour arriver en bas, et endroit où il y arrive. */
  sec: number; at: number };
export const PATHS: Path[] = [
  { x: -2.9, y: 9, vx: 0, vy: 3, spin: 1.5, sec: 1.93, at: -2.9 },
  { x: 7.7, y: 7.9, vx: -2.9, vy: 2.6, spin: 3, sec: 2.37, at: 2.92 },
  { x: -5.9, y: 8.2, vx: 0, vy: -2, spin: 0, sec: 2.23, at: -1.37 },
  { x: 0.7, y: 8.6, vx: 0, vy: 0, spin: 1, sec: 2.29, at: 3.78 },
  { x: 5.9, y: 8.2, vx: 0, vy: -2, spin: 0, sec: 2.23, at: 1.37 },
  { x: -7.7, y: 7.9, vx: 2.9, vy: 2.6, spin: -3, sec: 2.37, at: -2.92 },
  { x: 2.9, y: 9, vx: 0, vy: 3, spin: -1.5, sec: 1.93, at: 2.9 },
  { x: -0.7, y: 8.6, vx: 0, vy: 0, spin: 1, sec: 2.25, at: -4.46 },
];

/** Pose les planches et le tambour. */
export function furnish(flat: Flat): void {
  for (const r of RAMPS) flat.solid({ ...r, mass: 0, bounce: 0.1 }).collisionFilterGroup = FIXED;
  flat.solid({ ...DRUM, round: true, mass: 0, bounce: 0.5 }).collisionFilterGroup = FIXED;
}
/** Lance un objet sur son chemin. Les objets ne se cognent pas entre eux : aucun ne dévie l'autre. */
export function launch(b: Body, p: Path): void {
  b.position.set(p.x, p.y, 0); b.quaternion.set(0, 0, 0, 1);
  b.collisionFilterGroup = FALLING; b.collisionFilterMask = FIXED | 1;
  wake(b, 1, p.vx, p.vy, p.spin);
}

import type { Physics, Ring as RingData } from "../schemas/world.ts";

export type Dir = -1 | 0 | 1;
export type Input = { h: Dir; v: Dir; jump: boolean; dash: boolean; grab: boolean; rope: boolean };
export type Point = { x: number; y: number };
/** Point d'accroche. « ring » : numéro de l'anneau, −1 pour un piton que l'on attrape en vol. */
export type Hook = Point & { ring: number; on: boolean };
export type Mark = { dx: number; dy: number };
/** Une disposition possible d'un grand lancer : les anneaux, le bon, et la longueur qui passe. */
export type Layout = { marks: Mark[]; good: number; length: number };
export type Ring = { data: RingData; /** Pieds de Milo. */ x: number; y: number; hand: Point; gap: [number, number]; row: number; layouts: Layout[]; hooks: number[]; layout: number };
export type Fire = Point & { id: string; ring: number };

export type World = {
  physics: Physics; cols: number; rows: number;
  /** 0 vide, 1 roche, 2 passerelle. */
  solid: Uint8Array;
  /** 0 rien, 1 à 4 : ronces vers le haut, le bas, la gauche, la droite. */
  thorns: Uint8Array;
  /** Plus bas que cette hauteur, on est perdu. Une valeur par colonne. */
  depth: Int32Array;
  hooks: Hook[]; rings: Ring[]; gems: Point[]; flies: Point[]; fires: Fire[];
};

export type DeathCause = "thorns" | "fall";
export type State = {
  t: number; x: number; y: number; rx: number; ry: number; vx: number; vy: number; face: 1 | -1;
  ground: boolean; coyote: number; hold: number; jump_buffer: number; dash_buffer: number; rope_buffer: number;
  jump_held: boolean; dash_held: boolean; rope_held: boolean;
  dash: number; dash_x: number; dash_y: number; dashes: number; dash_cooldown: number; refill_wait: number;
  stamina: number; grip: Dir; slide: number; lock: number; lock_dir: Dir; fall_cap: number;
  /** Accroche en cours (−1 : aucune), longueur en pixels, images passées dessus, dernière accroche quittée. */
  rope: number; len: number; roped: number; last: number;
  /** Lancé par la corde : l'élan se garde jusqu'au sol. */
  fling: boolean;
  /** Grand plongeon : Milo court et saute seul, jusqu'au point le plus bas. La longueur choisie décide de la suite. */
  dive: boolean;
  gems: number[]; dead: DeathCause | null;
};
export type GameEvent = { type: "jump" | "wall-jump" | "climb-jump" | "grab" | "tired" | "land" | "dash" | "gem" | "hook" | "unhook" | "whiff" | "taut" | "death"; x: number; y: number; dx?: number; dy?: number };

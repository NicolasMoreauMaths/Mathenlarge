import type { Frac } from "../maths/ratio.ts";
import type { Opening, Room } from "../schemas/chapters.ts";
import type { Collectible } from "../schemas/collectibles.ts";
import type { EntityOf } from "../schemas/entities.ts";
import type { ChargeOp } from "../schemas/maths.ts";
import type { Physics } from "../schemas/physics.ts";

/** Touches tenues pendant une image. Le moteur repère lui-même les appuis. */
export type Input = { h: -1 | 0 | 1; v: -1 | 0 | 1; jump: boolean; dash: boolean; /** S'agripper au mur. */ grab: boolean };
export const NO_INPUT: Input = { h: 0, v: 0, jump: false, dash: false, grab: false };

export type Box = { x: number; y: number; w: number; h: number };
export type Dir = "up" | "down" | "left" | "right";

/** Réglages d'une partie : la physique, les tolérances du profil et les aides choisies. */
export type Rules = { physics: Physics; spike_forgiveness: number; extra_dash: number; infinite_dash: boolean; invulnerable: boolean };

/** Une salle prête à jouer, en pixels. Ne change jamais pendant l'essai : tout ce qui bouge est dans State. */
export type World = {
  room: Room; rules: Rules;
  /** Longueur du tour du compteur (1 = pas de compteur) et nombre de départ. */
  cycle: number; first: number;
  dashes: number; spawn: { x: number; y: number }; exit: Opening;
  solid: Uint8Array; one_way: Uint8Array;
  spikes: (Box & { dir: Dir })[]; blocks: Box[];
  pulse_blocks: (Box & { id: string; on: boolean[] })[]; beams: (Box & { id: string; on: boolean[] })[];
  crumbles: Box[]; doors: (Box & { e: EntityOf<"door"> })[];
  fields: (Box & { e: EntityOf<"sign-field"> })[]; springs: (Box & { e: EntityOf<"spring"> })[];
  refills: { x: number; y: number }[];
  /** (tx, ty) : translation en pixels, y vers le bas ; len : sa longueur. */
  bubbles: { x: number; y: number; tx: number; ty: number; len: number }[];
  echoes: Box[]; shards: { x: number; y: number; by_image: boolean }[];
  strips: (Box & { dir: 1 | -1 })[]; gates: (Box & { ratio: Frac })[];
  orbs: { x: number; y: number; op: ChargeOp; refills: boolean }[];
  berry: Collectible | null;
};

export type State = {
  /** Coin haut gauche, en pixels entiers ; rx, ry : la fraction de pixel mise de côté. */
  x: number; y: number; rx: number; ry: number; vx: number; vy: number;
  /** Sens de la pesanteur : 1 vers le bas, −1 vers le haut. */
  g: 1 | -1; face: 1 | -1; ground: boolean;
  coyote: number; hold: number; spring_v: number; jump_buffer: number; dash_buffer: number; fall_cap: number;
  dash: number; dash_x: number; dash_y: number; dashes: number; dash_cooldown: number; refill_wait: number;
  lock: number; lock_dir: number; slide: number;
  /** Endurance restante, et côté du mur tenu (0 : on ne tient rien). */
  stamina: number; grip: -1 | 0 | 1;
  /** Élan exact, en fraction ; 0/1 hors d'une piste. */
  kn: number; kd: number; gate: number;
  /** Bulle occupée (−1 : aucune), attente restante, distance parcourue. */
  bubble: number; bubble_wait: number; travel: number;
  jump_held: boolean; dash_held: boolean;
  /** Images écoulées depuis le premier geste. */
  t: number;
  /** Un bit par éclat, puis un bit par cristal à nombre. */
  taken: number; charge: number;
  /** Délais, dans l'ordre : recharges, dalles, bulles. */
  timers: number[];
  berry: "there" | "held" | "flown";
  dead: DeathCause | null; out: boolean;
  /** Dashs utilisés depuis le départ. */
  used: number;
};
export type DeathCause = "spikes" | "beam" | "echo" | "fall";

/** Ce qui vient de se passer : l'écran et le son s'en servent, le moteur jamais. */
export type GameEvent =
  | { type: "jump" | "wall-jump" | "climb-jump" | "grab" | "tired" | "land" | "refill" | "spring" | "strip" | "bubble-in" | "bubble-out" | "crumble" | "door" | "berry" | "berry-flown" | "exit"; x: number; y: number }
  | { type: "dash"; x: number; y: number; dx: number; dy: number }
  | { type: "flip"; x: number; y: number; g: 1 | -1 }
  | { type: "gate"; x: number; y: number; k: Frac }
  | { type: "orb"; x: number; y: number; charge: number; refills: boolean }
  | { type: "shard"; x: number; y: number; left: number }
  /** Un dash vient de faire avancer le compteur. */
  | { type: "count"; x: number; y: number; n: number }
  | { type: "death"; x: number; y: number; cause: DeathCause };

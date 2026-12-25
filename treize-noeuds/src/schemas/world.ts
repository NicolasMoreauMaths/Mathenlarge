// Le monde : une seule traversée, écrite en morceaux qui se suivent. Toutes les longueurs sont en tuiles
// (deux tuiles = un mètre), sauf les mesures des anneaux, en mètres.
import { z } from "zod";
import { Color, Id, PosInt, shortText, Tiles } from "./common.ts";

const Int = z.number().int();
/** Sens dans lequel pointent les ronces. */
export const DIRS = ["haut", "bas", "gauche", "droite"] as const;

/** Mesure d'un anneau depuis la main de Milo : mètres vers la droite, mètres vers le haut. */
const Mesure = z.tuple([PosInt.max(12), PosInt.max(12)]);
/**
 * Grand lancer, les pieds au sol. « longueur » : on choisit le nœud, l'anneau est connu.
 * « anneau » : la corde est bloquée à « corde » mètres, et il faut trouver l'anneau qu'elle atteint.
 */
export const Ring = z.discriminatedUnion("genre", [
  z.strictObject({
    genre: z.literal("longueur"), id: Id, x: Int, trou: z.tuple([Int, Int]), mesures: z.array(Mesure).min(1),
    /** Ce que l'on voit : le cercle de la corde, le carrelage d'un mètre, ou seulement les nombres gravés. */
    aide: z.enum(["cercle", "carreaux", "nombres"]),
    /** Longueur de corde disponible à cet endroit. */
    corde: PosInt.max(13),
  }),
  z.strictObject({ genre: z.literal("anneau"), id: Id, x: Int, trou: z.tuple([Int, Int]), essais: z.array(z.array(Mesure).min(3).max(4)).min(2), corde: PosInt.max(13) }),
]);
export type Ring = z.infer<typeof Ring>;

export const Section = z.strictObject({
  id: Id, zone: Id, largeur: PosInt.max(400),
  /** Le sol, par paliers : à partir de la colonne x, il est à la ligne y. « ronces » le couvre d'épines ; « vide » : pas de sol. */
  sol: z.array(z.union([z.tuple([Int, Int]), z.tuple([Int, Int, z.enum(["ronces", "vide"])])])).min(1),
  blocs: z.array(z.tuple([Int, Int, PosInt, PosInt])).default([]),
  ponts: z.array(z.tuple([Int, Int, PosInt])).default([]),
  ronces: z.array(z.tuple([Int, Int, PosInt, z.enum(DIRS)])).default([]),
  pitons: z.array(z.tuple([Tiles, Tiles])).default([]),
  gemmes: z.array(z.tuple([Tiles, Tiles])).default([]),
  lucioles: z.array(z.tuple([Tiles, Tiles])).default([]),
  /** Feux de camp : on y revient après une chute. */
  feux: z.array(Int).default([]),
  anneaux: z.array(Ring).default([]),
  /** Un moment de l'histoire commence quand Milo passe cette colonne. */
  scenes: z.array(z.strictObject({ x: Int, scene: Id, sol: z.boolean().default(true) })).default([]),
  objets: z.array(z.strictObject({ x: Tiles, y: Tiles.optional(), image: Id, id: Id.optional(), devant: z.boolean().default(false), miroir: z.boolean().default(false) })).default([]),
});
export type Section = z.infer<typeof Section>;

export const Zone = z.strictObject({
  id: Id, nom: shortText(40),
  tuiles: Id, ronces: Id, deco: Id, deco_part: z.number().min(0).max(1), arbres: z.array(Id), arbres_part: z.number().min(0).max(1),
  couches: Id, haut: Color, bas: Color, temps: z.enum(["leaves", "snow", "motes", "embers"]), teinte: z.tuple([Color, Color]), teinte_force: z.number().min(0).max(1), encre: Color, feuilles: z.array(Color).min(1),
  /** Nuit : 0 plein jour, 1 noir hors des lumières. Brume : 0 aucune, 1 on ne voit plus que soi. */
  nuit: z.number().min(0).max(1), brume: z.number().min(0).max(1), vent: z.number().min(0).max(1),
});
export type Zone = z.infer<typeof Zone>;

const Px = z.number().positive(), Frames = z.number().int().min(0).max(600);
export const Physics = z.strictObject({
  fps: z.literal(60),
  hitbox: z.strictObject({ w: PosInt, h: PosInt }),
  run: z.strictObject({ max_speed: Px, accel: Px, turn_accel: Px, overspeed_drag_ground: Px, overspeed_drag_air: Px, air_control: z.number().min(0).max(1) }),
  jump: z.strictObject({ speed: Px, forward_boost: Px, hold_frames: Frames, coyote_frames: Frames, buffer_frames: Frames }),
  gravity: z.strictObject({ base: Px, apex_factor: Px, apex_speed: Px, max_fall: Px, fast_fall: Px, fast_fall_accel: Px }),
  dash: z.strictObject({ speed: Px, frames: Frames, end_speed: Px, end_up_factor: Px, cooldown_frames: Frames, ground_refill_frames: Frames, buffer_frames: Frames, jump_out_speed: Px }),
  wall: z.strictObject({ slide_speed: Px, slide_frames: Frames, reach: PosInt, jump_push: Px, jump_lock_frames: Frames }),
  climb: z.strictObject({ stamina: Px, up_speed: Px, down_speed: Px, up_cost: Px, jump_cost: Px, tired_at: Px, hop_x: Px, hop_y: Px }),
  corner_correction: z.strictObject({ jump_px: PosInt, dash_px: PosInt }),
  spikes: z.strictObject({ depth: PosInt, side_margin: z.number().int().min(0) }),
  rope: z.strictObject({
    /** Lancer en vol : portée, et longueur la plus courte. */
    reach: Px, min_length: Px,
    gravity: Px, pump: Px, damping: z.number().min(0).max(2), max_speed: Px,
    release_lift: Px, release_hold: Frames, fling_drag: Px, buffer_frames: Frames,
    /** Hauteur de la main au-dessus du haut du corps. */
    hand_y: PosInt,
  }),
  gem: z.strictObject({ radius: Px, respawn_frames: Frames }),
  firefly: z.strictObject({ radius: Px }),
  death: z.strictObject({ freeze_frames: Frames, respawn_frames: Frames, shake_px: Px, shake_frames: Frames }),
});
export type Physics = z.infer<typeof Physics>;

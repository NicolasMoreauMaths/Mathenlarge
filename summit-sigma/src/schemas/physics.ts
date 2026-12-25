import { z } from "zod";
import { Id, PosInt, shortText } from "./common.ts";

const Pos = z.number().positive();
const Frames = z.number().int().min(0);

/** Distances en pixels (une tuile = 8 px), vitesses en px/s, durées en images (60 par seconde). */
export const Physics = z.strictObject({
  fps: z.literal(60),
  hitbox: z.strictObject({ w: PosInt, h: PosInt }),
  run: z.strictObject({ max_speed: Pos, accel: Pos, turn_accel: Pos, overspeed_drag_ground: Pos, overspeed_drag_air: Pos, air_control: z.number().gt(0).max(1) }),
  jump: z.strictObject({ speed: Pos, forward_boost: Pos, hold_frames: PosInt, coyote_frames: Frames, buffer_frames: Frames }),
  gravity: z.strictObject({ base: Pos, apex_factor: z.number().gt(0).max(1), apex_speed: Pos, max_fall: Pos, fast_fall: Pos, fast_fall_accel: Pos }),
  dash: z.strictObject({ speed: Pos, frames: PosInt, end_speed: Pos, end_up_factor: z.number().gt(0).max(1), cooldown_frames: PosInt, ground_refill_frames: PosInt, buffer_frames: Frames, jump_out_speed: Pos }),
  wall: z.strictObject({ slide_speed: Pos, slide_frames: PosInt, reach: PosInt, jump_push: Pos, jump_lock_frames: PosInt }),
  /** Indulgence du compteur, en images : un bloc porte encore un peu après son nombre, un rayon ne tue pas dès sa première image. */
  pulse: z.strictObject({ block_grace: Frames, beam_grace: Frames }),
  /**
   * S'agripper : tant qu'il reste de l'endurance (en images), on tient au mur, on monte ou on descend.
   * Chaque image coûte 1 en tenant, « up_cost » en montant ; un saut depuis la prise coûte « jump_cost ». Le sol rend tout.
   */
  climb: z.strictObject({ stamina: PosInt, up_speed: Pos, down_speed: Pos, up_cost: z.number().min(1), jump_cost: Frames, tired_at: Frames, hop_x: Pos, hop_y: Pos }),
  corner_correction: z.strictObject({ jump_px: Frames, dash_px: Frames }),
  spikes: z.strictObject({ depth: PosInt, side_margin: Frames }),
  spring: z.strictObject({ normal: Pos, high: Pos, side_push: Pos, side_lift: Pos }),
  refill: z.strictObject({ radius: Pos, respawn_frames: PosInt }),
  crumble: z.strictObject({ delay_frames: PosInt, respawn_frames: PosInt }),
  vector_bubble: z.strictObject({ radius: Pos, hold_frames: PosInt, travel_speed: Pos, exit_factor: z.number().min(0).max(1), respawn_frames: PosInt }),
  shard: z.strictObject({ radius: Pos }),
  launch_strip: z.strictObject({ speed: Pos, max_speed: Pos }),
  charge_orb: z.strictObject({ radius: Pos }),
  death: z.strictObject({ freeze_frames: Frames, respawn_frames: PosInt, shake_px: Pos, shake_frames: PosInt }),
});
export type Physics = z.infer<typeof Physics>;

/** Un profil ne touche qu'aux tolérances et au rythme, jamais aux salles ni aux distances de saut. */
export const DifficultyProfile = z.strictObject({
  id: Id,
  name: shortText(20),
  description: shortText(120),
  is_default: z.boolean(),
  coyote_frames: Frames.max(15),
  jump_buffer_frames: Frames.max(15),
  dash_buffer_frames: Frames.max(12),
  spike_forgiveness_px: Frames.max(3),
  /** Le champ de signe montre ses changements avant qu'on les ait trouvés. */
  reveal_after_deaths: PosInt.nullable(),
  medals_allowed: z.boolean(),
});
export type DifficultyProfile = z.infer<typeof DifficultyProfile>;

/** Aides facultatives des paramètres. Elles se cumulent et ne bloquent ni la fin, ni les chapitres. */
export const AssistOption = z.discriminatedUnion("type", [
  z.strictObject({ id: Id, type: z.literal("game-speed"), name: shortText(28), description: shortText(110), choices: z.array(z.number().int().min(50).max(100)).min(3) }),
  z.strictObject({ id: Id, type: z.enum(["infinite-dash", "invulnerable", "reveal-maths", "extra-dash", "freeze-numbers"]), name: shortText(28), description: shortText(110) }),
]);
export type AssistOption = z.infer<typeof AssistOption>;

export const PhysicsFile = z.strictObject({
  physics: Physics,
  profiles: z.array(DifficultyProfile).min(2),
  assist: z.array(AssistOption).min(3),
});
export type PhysicsFile = z.infer<typeof PhysicsFile>;

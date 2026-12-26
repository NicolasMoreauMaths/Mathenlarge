import { z } from "zod";
import { Ast } from "./ast.ts";

// La sauvegarde relue depuis le navigateur. Chaque champ abîmé ou absent reprend sa valeur de départ sans entraîner les autres :
// la partie d'un élève le suit de la 6e à la 3e, une mise à jour ne doit jamais la lui faire perdre.
// Les scènes et les succès inconnus sont gardés tels quels.

export const SAVE_VERSION = 1;
const count = z.number().int().min(0).catch(0), flag = z.boolean().catch(false), points = z.number().min(0).max(100).nullable().catch(null);
const names = z.array(z.string()).catch([]);

export const SceneRecord = z.object({
  done: flag,
  best_points: points,
  /** Réussites, et lancements ratés, toutes parties confondues. */
  wins: count, fails: count,
  first_try: flag, at_par: flag, lock_first_try: flag, no_paid_hint: flag, rank_improved: flag, was_blocked: flag,
  fastest_investigation: z.number().min(0).nullable().catch(null),
  heroes: names, decoys: names,
});
export type SceneRecord = z.infer<typeof SceneRecord>;

export const ArcRecord = z.object({
  /** Points des scènes réussies depuis le dernier « Rejouer l'arc ». */
  run: z.record(z.string(), z.number().min(0).max(100)).catch({}),
  best_points: points,
  finished: count,
});
export type ArcRecord = z.infer<typeof ArcRecord>;

export const ChallengeRecord = z.object({ wins: count, fails: count, best_blocks: z.number().int().min(1).nullable().catch(null) });
export type ChallengeRecord = z.infer<typeof ChallengeRecord>;

/** Une esquisse : réussites, lancements ratés, et si la première réussite est venue du premier coup. */
export const SketchRecord = z.object({ wins: count, fails: count, first_try: flag });
export type SketchRecord = z.infer<typeof SketchRecord>;

const worn = z.string().nullable().catch(null);
export const Gear = z.object({ outfit: worn, trail: worn, shout: worn });
export type Gear = z.infer<typeof Gear>;

export const Settings = z.object({
  music: z.number().min(0).max(1), ambience: z.number().min(0).max(1), sfx: z.number().min(0).max(1), muted: z.boolean(),
  speed: z.number().positive(), reduced_motion: z.boolean().nullable(), snap_help: z.boolean(),
});
export type Settings = z.infer<typeof Settings>;

export const Profile = z.object({
  version: z.number().catch(SAVE_VERSION),
  seed: z.number().int().min(0).catch(1),
  hero_id: z.string().nullable().catch(null),
  settings: z.unknown(),
  scenes: z.record(z.string(), SceneRecord.nullable().catch(null)).catch({}),
  arcs: z.record(z.string(), ArcRecord.nullable().catch(null)).catch({}),
  /** Défis relevés, par « scène~défi ». */
  challenges: z.record(z.string(), ChallengeRecord.nullable().catch(null)).catch({}),
  sketches: z.record(z.string(), SketchRecord.nullable().catch(null)).catch({}),
  achievements: names,
  /** Planches de l'atelier libre, relues une par une (voir studio.ts). */
  creations: z.unknown().optional(),
  /** Récompenses gagnées (« tenue/or »), et ce que l'élève porte. */
  rewards: names,
  gear: Gear.catch({ outfit: null, trail: null, shout: null }),
  /** Conseils du guide déjà montrés, et mots déjà rencontrés dans les scènes. */
  tips: names, words: names,
  /** Scènes commencées et pas finies. */
  drafts: z.record(z.string(), z.unknown()).catch({}),
});

/** Une scène en cours. Ici on est strict : au moindre doute, la scène repart du début. */
export const SessionSave = z.object({
  scene_id: z.string(), hero_id: z.string(), seed: z.number().int().min(0),
  phase: z.enum(["investigation", "workshop"]),
  investigation: z.object({ opened: z.array(z.string()), understood: z.array(z.string()), wrong_answers: z.array(z.string()), unlocked: z.boolean() }),
  skipped: z.boolean(), hints: z.number().int().min(0), failed_attempts: z.number().int().min(0), was_blocked: z.boolean(),
  seconds: z.object({ investigation: z.number().min(0), workshop: z.number().min(0) }),
  ast: Ast, last_failed: z.string().nullable(),
});

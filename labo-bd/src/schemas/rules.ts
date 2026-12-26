import { z } from "zod";
import { MISTAKES, type Mistake } from "../engine/mistakes.ts";
import { ChallengeWords } from "./challenges.ts";
import { SketchWords } from "./sketches.ts";
import { Id, Level, RANKS, Rank, shortText, Text } from "./common.ts";

/** Les situations qui arrêtent un script ou empêchent de le lancer, quelle que soit la scène. */
/** Les habillages de piste : peinture au sol, craie, néon, métal riveté, trait de crayon, couloir de course. */
export const TRACK_SKINS = ["peinture", "craie", "neon", "metal", "crayon", "tartan"] as const;
export const NOTICES = ["nothing_to_run", "empty_slot", "time_up", "too_many_steps", "message_echo", "call_echo", "divide_by_zero"] as const;
export type Notice = (typeof NOTICES)[number];
const Volume = z.number().min(0).max(1);

/** Réglages communs à toutes les scènes. */
export const Rules = z.strictObject({
  ranking: z.strictObject({
    start: z.number().positive(),
    /** Points retirés par essai raté, au plus `max_attempt_loss`. */
    failed_attempt: z.number().min(0), max_attempt_loss: z.number().min(0),
    /** Points retirés par bloc au-dessus du nombre de référence. */
    extra_block: z.number().min(0), max_block_loss: z.number().min(0),
    wrong_lock: z.number().min(0), max_lock_loss: z.number().min(0),
    thresholds: z.array(z.strictObject({ rank: Rank, min: z.number(), name: shortText(30) })).length(RANKS.length),
  }),
  /** Bornes des nombres montrés à l'élève, selon la classe. */
  numbers: z.array(z.strictObject({ level: Level, negative: z.boolean(), decimal: z.boolean() })).length(4),
  sandbox: z.strictObject({
    tick: z.number().positive(),
    /** Garde-fous : blocs joués au plus dans un essai, et longueur d'une chaîne de messages ou d'appels qui se renvoient l'un l'autre. */
    max_steps: z.number().int().positive(), message_depth: z.number().int().positive(),
    /** Durée d'une bulle dite par le décor, en secondes. */
    scenery_bubble: z.number().positive(),
  }),
  investigation: z.strictObject({
    /** Part de l'objet à éclairer avec la lampe, ou à frotter, pour lire ce qui est caché. */
    lamp_share: z.number().gt(0).max(1), wipe_share: z.number().gt(0).max(1),
    /** Secondes sur un geste avant de proposer un coup de pouce. */
    help_after: z.number().positive(),
  }),
  /** Ce qu'on explique quand un script s'arrête pour une raison qui ne dépend pas de la scène. */
  /** Les erreurs classiques : ce qu'on explique quand on en reconnaît une, et qui l'explique. */
  mistakes: z.strictObject({ who: Id, texts: z.strictObject(Object.fromEntries(MISTAKES.map((n) => [n, shortText(190)])) as Record<Mistake, z.ZodString>) }),
  notices: z.strictObject(Object.fromEntries(NOTICES.map((n) => [n, shortText(190)])) as Record<Notice, z.ZodString>),
  settings: z.strictObject({
    /** Vitesses proposées : 1 = temps réel de la scène. */
    speeds: z.array(z.strictObject({ value: z.number().positive(), label: shortText(20) })).min(2),
    defaults: z.strictObject({ music: Volume, ambience: Volume, sfx: Volume, muted: z.boolean(), speed: z.number().positive(), /** `null` : suivre le réglage de l'appareil. */ reduced_motion: z.boolean().nullable(), snap_help: z.boolean() }),
  }),
  /** Réserve de décors, d'objets et de pictogrammes à dessiner à l'étape 3. */
  backdrops: z.array(z.strictObject({
    id: Id, name: shortText(40), look: shortText(200),
    /** Taille des personnages dans la scène jouée (1 = taille normale), pour les décors vus de haut ou en coupe. */
    cast_scale: z.number().min(0.3).max(1).optional(),
    /** Haut du sol, en centièmes de la hauteur. Un personnage qui attend au-dessus est posé sur une estrade. 100 : tout est sol. */
    floor: z.number().min(0).max(100).optional(),
    /** L'habillage des pistes graduées dans ce décor : un marquage qui a l'air d'en faire partie. `paint` : sa couleur, `ink` : celle des nombres. */
    /** Un sol vu de haut, bien droit : on peut y tracer des figures en marchant. */
    from_above: z.boolean().optional(),
    track: z.strictObject({ skin: z.enum(TRACK_SKINS), paint: z.string().regex(/^#[0-9a-f]{6}$/), ink: z.string().regex(/^#[0-9a-f]{6}$/) }).optional(),
  })).min(1),
  challenges: ChallengeWords,
  sketches: SketchWords,
  props: z.array(z.strictObject({ id: Id, name: shortText(40), look: shortText(200), costumes: z.array(Text).min(1) })),
});
export type Rules = z.infer<typeof Rules>;

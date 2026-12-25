import { z } from "zod";
import { Id, Level, RANKS, Rank, shortText, Text } from "./common.ts";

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
  sandbox: z.strictObject({ tick: z.number().positive(), max_steps: z.number().int().positive(), message_depth: z.number().int().positive() }),
  /** Réserve de décors, d'objets et de pictogrammes à dessiner à l'étape 3. */
  backdrops: z.array(z.strictObject({ id: Id, name: shortText(40), look: shortText(200) })).min(1),
  props: z.array(z.strictObject({ id: Id, name: shortText(40), look: shortText(200), costumes: z.array(Text).min(1) })),
});
export type Rules = z.infer<typeof Rules>;

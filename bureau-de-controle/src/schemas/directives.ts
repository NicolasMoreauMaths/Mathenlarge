// Directives : ce que l'inspecteur doit vérifier, jour après jour, et le barème.

import { z } from "zod";
import { FaultCodeId, NonNegInt, PosInt, Text, uniqueList } from "./common.ts";

export const Directive = z.strictObject({
  day: PosInt,
  title: Text,
  briefing: Text,
  /** codes vérifiés ce jour-là. Cumulatif : reprend tous ceux de la veille. */
  active_fault_codes: uniqueList(FaultCodeId).min(1),
  /** nombre de copies de la journée */
  dossier_count: PosInt,
  /** durée de la journée entière en secondes ; absent = pas de chrono */
  time_limit_sec: PosInt.optional(),
  /** vrai : pour refuser une copie, l'élève doit choisir un motif */
  reason_required: z.boolean(),
  /** vrai : un refus doit montrer la bonne ligne ET la bonne erreur ; au premier faux pas, l'élève regarde une deuxième fois */
  second_look: z.boolean().default(false),
  /** gain pour chaque verdict juste (copie validée ou refusée à bon escient) */
  reward_per_valid: NonNegInt,
  /** amende pour chaque verdict faux, écrite en positif (5 = on perd 5) */
  penalty_per_error: NonNegInt,
  /** prime en plus quand le motif ET la ligne surlignée sont les bons ; un refus à la mauvaise ligne rapporte la moitié du gain */
  bonus_exact_reason: NonNegInt,
});
export type Directive = z.infer<typeof Directive>;

const Share = z.number().min(0).max(1);

/** Part de copies valides dans la pile du jour (0,4 = 40 %) : un intervalle, pour qu'on ne puisse pas la deviner. */
export const Mix = z.strictObject({ min_valid_share: Share, max_valid_share: Share })
  .refine((m) => m.min_valid_share <= m.max_valid_share, "min_valid_share doit être ≤ max_valid_share");
export type Mix = z.infer<typeof Mix>;

export const DirectivesFile = z.strictObject({
  version: z.literal(1),
  mix: Mix,
  /** le solde ne descend jamais en dessous ; c'est aussi le solde de départ */
  min_balance: z.number().int(),
  directives: z.array(Directive).min(1),
});
export type DirectivesFile = z.infer<typeof DirectivesFile>;

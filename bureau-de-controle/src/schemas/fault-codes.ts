// Référentiel des codes d'erreur : les motifs de refus proposés à l'élève.

import { z } from "zod";
import { FaultCodeId, Level, Text, uniqueList } from "./common.ts";

export const FaultCode = z.strictObject({
  code: FaultCodeId,
  /** nom affiché dans le carnet et dans le sélecteur de motif */
  label: Text,
  /** famille d'erreurs, pour regrouper les motifs à l'écran */
  category: Text,
  /** mémo d'une ligne : ce qu'il faut regarder sur la copie */
  short_hint: Text,
  /** phrases ajoutées au mémo à partir d'un niveau */
  level_hints: z.array(z.strictObject({ level: Level, text: Text })).default([]),
  /** niveaux où ce motif peut servir */
  levels: uniqueList(Level).min(1),
});
export type FaultCode = z.infer<typeof FaultCode>;

export const FaultCodesFile = z.strictObject({
  version: z.literal(1),
  fault_codes: z.array(FaultCode).min(1),
});
export type FaultCodesFile = z.infer<typeof FaultCodesFile>;

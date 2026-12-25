import { z } from "zod";
import { Id, Level, Text, Theme } from "./common.ts";

/** Réponse attendue : un nombre, ou des étiquettes (choix, ordre), des paquets d'étiquettes (tri), ou un point (x, y). */
export const Expected = z.union([z.number(), z.tuple([z.number(), z.number()]), z.array(Text).min(1), z.array(z.array(Text))]);
export type Expected = z.infer<typeof Expected>;

export const Preset = z.strictObject({
  id: Id,
  microgame_id: Id,
  /** Première classe où la notion est au programme. */
  level: Level,
  /** Effort demandé : 1 immédiat, 2 une étape, 3 deux étapes. */
  tier: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  /** Vérifié ensuite avec le param_schema du micro-jeu. */
  params: z.record(z.string(), z.unknown()),
  expected: Expected,
  /** Dans l'unité de la réponse. Seulement pour les gestes à viser (curseur, cadran, découpe). */
  tolerance: z.number().positive().nullable(),
  correction: z.strictObject({ answer: Text, trap: Text }),
});
export type Preset = z.infer<typeof Preset>;
export const PresetsFile = z.strictObject({ theme: Theme, presets: z.array(Preset).min(1) });

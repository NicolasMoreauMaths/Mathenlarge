import { z } from "zod";
import { Format, Id, Level, Rank, Text } from "./common.ts";

const Count = z.number().int().min(1);
/** Tout ce que le moteur sait vérifier. La progression affichée est « atteint / count ». */
export const Condition = z.discriminatedUnion("type", [
  /** Un compteur gardé d'une partie à l'autre */
  z.strictObject({ type: z.literal("counter"), counter: z.enum(["contradictions_found", "clues_collected", "board_links_created", "cases_replayed"]), count: Count }),
  /** Des enquêtes différentes, closes en respectant toutes les exigences indiquées */
  z.strictObject({
    type: z.literal("cases_closed"), count: Count,
    level: Level.optional(), format: Format.optional(), min_rank: Rank.optional(),
    max_errors: z.number().int().min(0).optional().describe("confrontations et accusations ratées"),
    max_paid_hints: z.number().int().min(0).optional().describe("indices comptés dans le score (le premier est gratuit)"),
  }),
  /** Des enquêtes différentes où tout a été trouvé */
  z.strictObject({ type: z.literal("cases_explored"), what: z.enum(["rooms", "clues", "contradictions"]), format: Format.optional(), count: Count }),
  /** Des pages du dossier 404 retrouvées */
  z.strictObject({ type: z.literal("pages_found"), count: Count }),
]);
export const Achievement = z.strictObject({
  id: Id, name: Text, description: Text,
  icon: z.enum(["spark", "target", "magnifier", "compass", "feather", "folder", "thread", "star", "repeat", "crown", "page", "gift", "desk"]),
  condition: Condition,
  site_xp: z.number().int().min(1).describe("XP gagnée une seule fois sur Mathenlarge : 10, 25 ou 50 selon la difficulté"),
});
export const Achievements = z.array(Achievement).min(1);
export type Achievement = z.infer<typeof Achievement>;

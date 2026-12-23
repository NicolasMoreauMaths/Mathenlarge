import { z } from "zod";
import { Level, Text } from "./common.ts";

/** src/data/lessons.json : la leçon du site à relire pour chaque notion. « lesson » absent : pas encore de leçon sur ce sujet. */
export const Lessons = z.strictObject({
  base: Text.describe("chemin de la page du jeu vers les pages du site"),
  notions: z.array(z.strictObject({
    level: Level, notion: Text,
    lesson: z.strictObject({ title: Text, page: z.string().regex(/^[a-z0-9_]+\.html$/i, "nom de page attendu, ex. 5eme_ch9_lecon1.html") }).optional(),
  })).min(1),
});
export type Lessons = z.infer<typeof Lessons>;

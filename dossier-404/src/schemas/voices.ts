import { z } from "zod";
import { Text } from "./common.ts";

const pattern = z.string().min(1).refine((s) => { try { new RegExp(s, "gu"); return !s.includes("(?<"); } catch { return false; } }, "expression régulière non valable (« (?<…) » n'existe pas sur les anciens téléphones)");
/** La voix d'un personnage : grave ou aiguë, puis réglée pour qu'on les reconnaisse */
export const Voice = z.strictObject({
  timbre: z.enum(["low", "high"]).describe("voix grave ou voix aiguë"),
  pitch: z.number().min(0.6).max(1.5).describe("hauteur ; 1 : normale"),
  rate: z.number().min(0.75).max(1.2).describe("vitesse ; 1 : normale"),
});
export type Voice = z.infer<typeof Voice>;
/** src/data/voices.json : la lecture à voix haute, avec les voix déjà installées sur l'appareil */
export const Voices = z.strictObject({
  lang: z.string().regex(/^[a-z]{2}-[A-Z]{2}$/),
  narrator: Voice,
  names: z.strictObject({ low: z.array(Text), high: z.array(Text) }).describe("noms des voix françaises connues, les préférées d'abord"),
  natural: z.array(Text).describe("mots qui signalent une voix naturelle dans son nom : elle passe avant les voix robotiques"),
  natural_pitch: z.number().min(0).max(1).describe("part de la hauteur du personnage gardée par une voix naturelle ; 0 : jamais déformée"),
  music_level: z.number().min(0).max(1).describe("volume de la musique et de l'ambiance pendant la lecture"),
  spoken: z.array(z.strictObject({ find: pattern, say: z.string() })).describe("comment dire les symboles et les unités ; appliqué dans l'ordre"),
});
export type Voices = z.infer<typeof Voices>;

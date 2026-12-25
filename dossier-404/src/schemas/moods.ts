import { z } from "zod";
import { Id } from "./common.ts";

const Share = z.number().min(0).max(1.5), Rgb = z.tuple([Share, Share, Share]);
/** Une ambiance lumineuse : ce que la carte graphique ajoute au décor. Toutes les valeurs vont de 0 (rien) à 1 environ. */
export const Mood = z.strictObject({
  sky: Rgb.describe("lumière du dehors, en rouge, vert et bleu : sombre la nuit, proche de 1 en plein jour"),
  indoor: Share.describe("lumière des pièces, en dehors des lampes"),
  torch: z.boolean().describe("le détective allume sa lampe de poche"),
  fog: Share, fog_color: Rgb,
  rain: Share, snow: Share,
  wet: Share.describe("flaques au sol, dehors"),
  storm: z.boolean().describe("un éclair doux de temps en temps"),
  moon: Share.describe("clarté qui entre par les fenêtres"),
  fireflies: z.number().int().min(0).max(30),
});
export type Mood = z.infer<typeof Mood>;
export const Moods = z.record(Id, Mood);
export type Moods = z.infer<typeof Moods>;

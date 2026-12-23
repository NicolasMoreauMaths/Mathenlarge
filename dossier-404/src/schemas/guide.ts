import { z } from "zod";
import { Id, Text } from "./common.ts";

/** Ce que le joueur a déjà fait : c'est ce qui fait apparaître et disparaître les bulles */
export const Deed = z.enum(["moved", "found", "heard", "confronting", "proof_chosen", "answered", "judged", "ready_to_accuse"]);
export type Deed = z.infer<typeof Deed>;
export const Place = z.enum(["map", "talk", "confront"]);
export type Place = z.infer<typeof Place>;

/** src/data/guide.json : les bulles de la toute première enquête, dans l'ordre. Chacune ne se montre qu'une fois. */
export const Guide = z.array(z.strictObject({
  id: Id,
  place: Place.describe("map : sur le plan ; talk : pendant un interrogatoire ; confront : pendant une confrontation"),
  after: Deed.optional().describe("la bulle attend que cela soit fait"),
  until: Deed.describe("la bulle disparaît une fois que c'est fait"),
  text: Text,
  text_touch: Text.optional().describe("au doigt, si les gestes sont différents"),
})).min(1);
export type Guide = z.infer<typeof Guide>;
export type GuideStep = Guide[number];

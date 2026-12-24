import { z } from "zod";
import { Color, Id, PosInt, Rarity, shortText } from "./common.ts";

export const FINISHES = ["mat", "brillant", "metal", "holographique"] as const;
export const IDLES = ["aucun", "balance", "rebond", "tourne", "tremble"] as const;

export const Collectible = z.strictObject({
  id: Id,
  name: shortText(40),
  category: Id,
  rarity: Rarity,
  /** null : absent des capsules, il se gagne (« won_by »). */
  capsule_weight: z.number().positive().nullable(),
  duplicate_points: PosInt.nullable(),
  /** Trophée : battre ce personnage à cette difficulté. */
  won_by: z.strictObject({ character_id: Id, difficulty: Id }).nullable().default(null),
  quirky_note: shortText(170),
  /** drawing : nom du dessin (étape 3) ; le reste règle sa mise en scène dans la vitrine. */
  visual_preset: z.strictObject({ drawing: Id, main_color: Color, accent_color: Color, finish: z.enum(FINISHES), idle: z.enum(IDLES) }),
});
export type Collectible = z.infer<typeof Collectible>;
export const CollectiblesFile = z.strictObject({
  categories: z.array(z.strictObject({ id: Id, label: shortText(30) })).min(1),
  collectibles: z.array(Collectible).min(12),
});

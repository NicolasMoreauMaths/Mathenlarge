import { z } from "zod";

/** Identifiant : minuscules, chiffres et tirets (ex. « fractions-4e-012 »). */
export const Id = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "identifiant attendu en minuscules-avec-tirets (sans accent ni espace)");

export const LEVELS = ["5e", "4e", "3e"] as const;
export const Level = z.enum(LEVELS);
export type Level = z.infer<typeof Level>;

export const Text = z.string().trim().min(1, "texte vide");
export const PosInt = z.number().int().positive();
export const NonNegInt = z.number().int().min(0);

export const CARD_TYPES = ["attack", "defense", "skill", "power", "status"] as const;
export const CardType = z.enum(CARD_TYPES);
export type CardType = z.infer<typeof CardType>;

export const CARD_RARITIES = ["starter", "common", "uncommon", "rare", "legendary", "special"] as const;
export const CardRarity = z.enum(CARD_RARITIES);
export type CardRarity = z.infer<typeof CardRarity>;

export const TIERS = ["normal", "elite", "boss"] as const;
export const Tier = z.enum(TIERS);
export type Tier = z.infer<typeof Tier>;

/** Intervalle [min, max] avec min ≤ max. */
export const IntRange = z
  .tuple([z.number().int(), z.number().int()])
  .refine(([a, b]) => a <= b, "intervalle attendu sous la forme [min, max] avec min ≤ max");

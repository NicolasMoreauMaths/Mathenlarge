import { z } from "zod";

/** Identifiant : minuscules, chiffres et tirets bas (pas de tiret : il serait lu comme un « moins » dans les calculs). */
export const Id = z.string().regex(/^[a-z][a-z0-9]*(?:_[a-z0-9]+)*$/, "identifiant attendu en minuscules, sans accent, espace ni tiret (ex. registre_cles)");
/** Identifiant d'une enquête : le nom de son fichier, sans « .json ». */
export const CaseId = z.string().regex(/^case-\d{2}-(?:6e|5e|4e|3e)$/, "identifiant attendu sous la forme case-01-6e");
export const Text = z.string().trim().min(1, "texte vide");
export const Color = z.string().regex(/^#[0-9a-f]{6}$/i, "couleur attendue sous la forme #1b1838");
/** Position ou taille sur le plan, en cases. Toutes les positions sont comptées depuis le coin en haut à gauche du plan entier. */
export const Cell = z.number().int().min(0);
export const Size = z.number().int().min(1);
export const Level = z.enum(["6e", "5e", "4e", "3e"]);
export const Rank = z.enum(["S", "A", "B", "C"]);
/** Un calcul (voir src/content/expression.ts). */
export const Expression = z.string().trim().min(1, "calcul vide");

/** big : une grande enquête ; small : une petite affaire de 5 à 10 minutes ; special : hors série ; final : la dernière, ouverte par le mystère */
export const Format = z.enum(["big", "small", "special", "final"]);
export type Format = z.infer<typeof Format>;

/** Le nombre d'étoiles de chaque niveau du collège */
export const STARS: Record<z.infer<typeof Level>, number> = { "6e": 1, "5e": 2, "4e": 3, "3e": 4 };

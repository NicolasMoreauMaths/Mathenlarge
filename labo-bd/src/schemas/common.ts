import { z } from "zod";

/** Identifiant : minuscules, chiffres et tirets (ex. « 6e-01-kiosque »). */
export const Id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "identifiant attendu en minuscules-avec-tirets (sans accent ni espace)");
/** Nom d'un bloc de la palette (ex. « move_steps »). */
export const OpId = z.string().regex(/^[a-z]+(?:_[a-z]+)*$/, "nom de bloc attendu en minuscules_avec_soulignés");
export const Text = z.string().trim().min(1, "texte vide");
export const shortText = (max: number) => Text.max(max, `texte trop long (${max} caractères au plus)`);
export const Color = z.string().regex(/^#[0-9A-F]{6}$/, "couleur attendue sous la forme #RRGGBB en majuscules");
export const PosInt = z.number().int().positive();

export const LEVELS = ["6e", "5e", "4e", "3e"] as const;
export const Level = z.enum(LEVELS);
export type Level = z.infer<typeof Level>;

/** Vrai si un bloc ou une notion de `needed` est déjà connu dans la classe `level`. */
export const knownAt = (needed: Level, level: Level) => LEVELS.indexOf(needed) <= LEVELS.indexOf(level);

export const RANKS = ["S", "A", "B", "C"] as const;
export const Rank = z.enum(RANKS);
export type Rank = z.infer<typeof Rank>;

/** Les costumes que chaque héros possède : un script peut donc être joué avec n'importe qui. */
export const HERO_COSTUMES = ["civil", "héros", "camouflage"] as const;
export const POSES = ["neutre", "parle", "pointe", "court", "vole", "accroupi", "surpris", "victoire", "réfléchit", "en-garde", "abattu"] as const;
export const Pose = z.enum(POSES);

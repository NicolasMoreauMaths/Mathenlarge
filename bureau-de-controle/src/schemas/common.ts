import { z } from "zod";

/** Identifiant : minuscules, chiffres et tirets (ex. « nombres-5e-001 », « l3 »). */
export const Id = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "identifiant attendu en minuscules-avec-tirets (sans accent ni espace)");

/** Code d'erreur : majuscules et tirets bas (ex. « SIGN_ERROR »). */
export const FaultCodeId = z.string().regex(/^[A-Z]+(?:_[A-Z0-9]+)*$/, "code attendu en MAJUSCULES_AVEC_TIRETS_BAS");

/** Seul code réservé : il désigne une copie sans erreur. Tous les autres vivent dans fault-codes.json. */
export const VALID_COPY = "VALID_COPY";

export const LEVELS = ["5e", "4e", "3e"] as const;
export const Level = z.enum(LEVELS);
export type Level = z.infer<typeof Level>;

export const Text = z.string().trim().min(1, "texte vide");
/** Texte où des maths peuvent s'écrire en LaTeX entre $…$. */
export const RichText = Text.refine((s) => s.split("$").length % 2 === 1, "un $ n'est pas refermé");
export const PosInt = z.number().int().positive();
export const NonNegInt = z.number().int().min(0);

/** Liste sans doublon. */
export const uniqueList = <T extends z.ZodType>(item: T) =>
  z.array(item).refine((l) => new Set(l).size === l.length, "la même valeur apparaît deux fois");

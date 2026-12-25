import { z } from "zod";
import { Id, Text } from "./common.ts";

/** Lexique : chaque mot de spécialité du jeu, avec une définition simple et un exemple concret. */
export const Term = z.strictObject({ id: Id, term: Text.max(40), definition: Text.max(240), example: Text.max(240) });
export type Term = z.infer<typeof Term>;

export const GlossaryFile = z.strictObject({ version: z.literal(1), terms: z.array(Term).min(1) });

import { z } from "zod";

/** Identifiant : minuscules, chiffres et tirets bas (pas de tiret : il serait lu comme un « moins » dans les calculs). */
export const Id = z.string().regex(/^[a-z][a-z0-9]*(?:_[a-z0-9]+)*$/, "identifiant attendu en minuscules, sans accent, espace ni tiret (ex. cafe_au_lait)");
export const Text = z.string().trim().min(1, "texte vide");

/** Somme en euros, au centime près : 2.5 veut dire 2,50 €. */
export const isCents = (n: number) => Math.abs(n * 100 - Math.round(n * 100)) < 1e-6;
export const Euros = z.number().min(0, "somme négative").refine(isCents, "au plus deux chiffres après la virgule");
export const PosEuros = z.number().positive("somme strictement positive attendue").refine(isCents, "au plus deux chiffres après la virgule");
/** Variation en euros : peut être négative */
export const DeltaEuros = z.number().refine(isCents, "au plus deux chiffres après la virgule");

export const PosInt = z.number().int().positive();
export const NonNegInt = z.number().int().min(0);
/** Part, de 0 à 100 */
export const Share = z.number().min(0).max(100);
/** Évolution en pour cent : +20 augmente de 20 %, -20 diminue de 20 %. Jamais 0 : elle ne servirait à rien. */
export const Change = z.number().gt(-100, "une baisse de 100 % ou plus n'a pas de sens ici").max(300).refine((n) => n !== 0, "une évolution de 0 % ne sert à rien");

/** Les trois paliers du jeu : 1 = 6e/5e, 2 = 4e, 3 = 3e */
export const Level = z.union([z.literal(1), z.literal(2), z.literal(3)]);
export type Level = z.infer<typeof Level>;

export const CATEGORIES = ["coffee", "hot_drink", "cold_drink", "pastry", "savoury"] as const;
export const Category = z.enum(CATEGORIES);
export type Category = z.infer<typeof Category>;

/** Liste sans doublon */
export const uniqueList = <T extends z.ZodType>(item: T) =>
  z.array(item).refine((l) => new Set(l).size === l.length, "la même valeur apparaît deux fois");

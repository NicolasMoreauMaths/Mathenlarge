import { z } from "zod";
import { usageFormule, usageTexte } from "../engine/formule.ts";

/** Identifiant : minuscules, chiffres, tirets et tirets bas. */
export const Id = z.string().regex(/^[a-z0-9]+(?:[-_][a-z0-9]+)*$/, "identifiant attendu en minuscules, sans accent ni espace");
export const Texte = z.string().trim().min(1, "texte vide");
export const EntierPositif = z.number().int().positive();
export const EntierNaturel = z.number().int().min(0);
export const Positif = z.number().positive();
export const Part = z.number().min(0).max(1);
/** Numéro de rangement dans les sauvegardes des élèves : 0, 1, 2… Ne jamais le changer, ne jamais le réutiliser. */
export const Place = EntierNaturel;

function verifie(f: (s: string) => unknown) {
  return (s: string, ctx: z.RefinementCtx) => { try { f(s); } catch (e) { ctx.addIssue({ code: "custom", message: (e as Error).message }); } };
}
/** Une formule (voir src/engine/formule.ts). */
export const Formule = z.string().min(1).superRefine(verifie(usageFormule));
/** Un texte à trous : « Table de {n} ». */
export const TexteATrous = z.string().min(1, "texte vide").superRefine(verifie(usageTexte));
/** Des valeurs calculées dans l'ordre où elles sont écrites ; chacune peut utiliser les précédentes. */
export const Calculs = z.record(z.string().regex(/^[\p{L}_][\p{L}\p{N}_]*$/u, "nom attendu : des lettres, sans espace"), Formule);
export type Calculs = z.infer<typeof Calculs>;

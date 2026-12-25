import { z } from "zod";
import { usageFormule, usageTexte } from "../engine/formule.ts";

/** Identifiant : minuscules, chiffres, tirets et tirets bas. Il est gardé dans les sauvegardes : ne jamais le changer. */
export const Id = z.string().regex(/^[a-z0-9]+(?:[-_][a-z0-9]+)*$/, "identifiant attendu en minuscules, sans accent ni espace");
export const Texte = z.string().trim().min(1, "texte vide");
export const EntierPositif = z.number().int().positive();
export const EntierNaturel = z.number().int().min(0);
export const Part = z.number().min(0).max(1);
export const Couleur = z.string().regex(/^#(?:[0-9a-f]{3}){1,2}$/i, "couleur attendue sous la forme #1b1838 ou #fff");

function verifie(f: (s: string) => unknown) {
  return (s: string, ctx: z.RefinementCtx) => { try { f(s); } catch (e) { ctx.addIssue({ code: "custom", message: (e as Error).message }); } };
}
/** Une formule (voir src/engine/formule.ts). */
export const Formule = z.string().min(1).superRefine(verifie(usageFormule));
/** Un texte à trous : « Table de {n} ». */
export const TexteATrous = Texte.superRefine(verifie(usageTexte));
/** Un nombre, ou une formule qui le calcule. */
export const Montant = z.union([z.number(), Formule]);
export type Montant = z.infer<typeof Montant>;

/** Bornes comprises ; l'une des deux peut manquer. */
export const Bornes = z.strictObject({ de: z.number().int().optional(), a: z.number().int().optional() })
  .refine((b) => b.de != null || b.a != null, "indiquer « de », « a », ou les deux")
  .refine((b) => b.de == null || b.a == null || b.de <= b.a, "« de » doit être inférieur ou égal à « a »");

/** Le nombre d'une carte : une famille de nombres.json, un multiple, ou un intervalle. */
export const CritereNombre = z.union([Id, z.strictObject({ multipleDe: EntierPositif }), Bornes]);
export type CritereNombre = z.infer<typeof CritereNombre>;

/** Toutes les conditions indiquées doivent être vraies en même temps. */
export const Condition = z.strictObject({
  nombre: CritereNombre.optional().describe("le nombre de la carte"),
  cordee: z.union([Id, z.array(Id).min(1)]).optional().describe("un des types que forment les cartes de la cordée, même si un autre donne le barème"),
  cartes: z.union([EntierPositif, Bornes]).optional().describe("le nombre de cartes de la cordée"),
  formule: Formule.optional(),
  chance: Part.optional().describe("0.5 : une chance sur deux"),
}).refine((c) => Object.keys(c).length > 0, "condition vide");
export type Condition = z.infer<typeof Condition>;

/** Un entier par cran : { points: 15, coef: 1 } */
export const PointsCoef = z.strictObject({ points: EntierNaturel, coef: EntierNaturel });

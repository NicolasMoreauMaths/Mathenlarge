import { z } from "zod";
import { Expression, Id, Text } from "./common.ts";

/**
 * Le calcul qui permet de juger une déclaration. Le suspect affirme : « actual relation claim ».
 * Le validateur refait le calcul : l'affirmation doit être vraie si is_contradictory vaut false, fausse sinon.
 */
export const MathCheck = z.strictObject({
  notion: Text.describe("doit figurer dans « notions » de l'enquête"),
  quantity: Text.describe("la grandeur calculée, en mots : « durée pendant laquelle la clé est sortie »"),
  unit: z.string().describe("vide pour un nombre sans unité"),
  claim: Expression.describe("ce que le suspect affirme"),
  relation: z.enum(["=", "<=", ">="]),
  actual: Expression.describe("ce que l'on calcule avec les preuves : id_de_preuve.valeur"),
  tolerance: z.number().positive().optional().describe("écart accepté quand le résultat est arrondi"),
  answer_decimals: z.number().int().min(0).max(2).optional().describe("arrondi demandé au joueur, quand la valeur exacte ne tombe pas juste (1 : au dixième)"),
});

/** Une erreur courante : la valeur que l'on trouve en se trompant ainsi, et le mot qui aide à la corriger */
export const Mistake = z.strictObject({
  value: Expression.describe("la valeur fausse, calculée comme l'élève l'a fait"),
  tip: Text.describe("ce qui n'a pas marché, avec des mots simples ; sans formule et sans donner la réponse"),
});

export const Statement = z.strictObject({
  id: Id,
  text: Text,
  required_item_id: Id.optional().describe("le suspect ne fait cette déclaration que si le joueur a cet objet"),
  is_contradictory: z.boolean(),
  contradicts_clue_id: Id.nullable(),
  math_check_hint: Text.describe("la notion à mobiliser, affichée en permanence ; ne dit ni où chercher ni si c'est vrai"),
  math_check: MathCheck,
  common_mistakes: z.array(Mistake).min(2).max(6),
  graduated_hints: z.array(Text).min(2).max(3).describe("1 : la méthode (gratuit) ; 2 : où chercher ; 3 : la première étape. Jamais la réponse."),
  explanation: Text.describe("le calcul rédigé, montré une fois la déclaration jugée"),
  reaction: Text.describe("contradictoire : ce que dit le suspect démasqué ; vraie : ce qu'il répond si on l'accuse à tort"),
}).refine((s) => s.is_contradictory === (s.contradicts_clue_id !== null), "« contradicts_clue_id » : une preuve si la déclaration est contradictoire, null sinon");
export type Statement = z.infer<typeof Statement>;

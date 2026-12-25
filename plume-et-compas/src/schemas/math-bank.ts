import { z } from "zod";
import { Id, Level, Text } from "./common.ts";
import { Figure } from "./figure.ts";

export const EXERCISE_TYPES = ["qcm", "numeric", "expression", "figure", "code"] as const;
export const NUMERIC_FORMS = ["any", "integer", "decimal", "fraction", "irreducible"] as const;
export const EXPRESSION_FORMS = ["any", "expanded", "factored"] as const;

const finite = z.number().refine((n) => Number.isFinite(n), "nombre fini attendu (pas de NaN ni d'infini)");

/** Petit tableau (lignes de même longueur) ; une case peut contenir des maths entre $…$ ou « ? » (case à trouver). */
export const Table = z.array(z.array(Text).min(2).max(9)).min(2).max(4)
  .refine((rows) => rows.every((r) => r.length === rows[0]!.length), "toutes les lignes du tableau doivent avoir le même nombre de cases");

export const Exercise = z.strictObject({
  id: Id,
  theme: Id,
  level: Level,
  difficulty: z.number().int().min(1).max(5),
  type: z.enum(EXERCISE_TYPES),
  /** Énoncé. Les maths s'écrivent entre $…$ : $3/4 + 5/6$, $x^2$, $sqrt(49)$, $2 * 10^3$. */
  prompt: z.string().trim().min(3),
  /** QCM uniquement : 2 à 6 propositions. */
  choices: z.array(Text).min(2).max(6).optional(),
  /** qcm : le texte exact de la bonne proposition ; numeric : un nombre ou « 19/12 » ; expression : « 3x + 6 » ;
   *  figure (réponse sur le dessin) : un nombre, un point « 3 ; -2 » ou le nom de l'élément à toucher ;
   *  code (énigme) : les 2 à 4 chiffres du cadenas, « 374 ». */
  answer: z.union([Text, finite]),
  /** numeric uniquement : écart accepté (0 par défaut). */
  tolerance: finite.min(0).optional(),
  /** code uniquement : les indices à croiser, chacun sur son papier. */
  clues: z.array(z.strictObject({ title: Text.optional(), text: Text })).min(2).max(5).optional(),
  /** Coup de pouce consultable AVANT de valider. */
  hint: Text,
  /** Étapes clés de la correction (courtes). */
  solution_steps: z.array(Text).min(1).max(6),
  tags: z.array(Id),
  // ── champs facultatifs ──
  /** Unité affichée après la case de réponse (cm, €, %…). */
  unit: z.string().trim().min(1).max(12).optional(),
  /** Forme exigée : irreducible, decimal, integer, fraction (numeric) ; expanded, factored (expression). */
  answer_form: z.enum([...NUMERIC_FORMS, ...EXPRESSION_FORMS]).optional(),
  /** Autres réponses acceptées. */
  accept: z.array(z.union([Text, finite])).optional(),
  /** Tableau montré avec l'énoncé. */
  table: Table.optional(),
  /** Dessin montré avec l'énoncé ; obligatoire (avec `ask`) pour le type figure. */
  figure: Figure.optional(),
  /** Calculatrice proposée ou non ; absent : le jeu décide d'après la correction (rules.json, « calculator »). */
  calculator: z.boolean().optional(),
  /** Tableau montré dans la correction (proportionnalité, produit en croix…). */
  solution_table: Table.optional(),
});
export type Exercise = z.infer<typeof Exercise>;

export const BankMeta = z.strictObject({
  id: Id,
  title: Text,
  theme: Id.optional(),
  level: Level.optional(),
  author: z.string().optional(),
  description: z.string().optional(),
});

export const BankFile = z.strictObject({
  version: z.literal(1),
  bank: BankMeta,
  exercises: z.array(Exercise),
});
export type BankFile = z.infer<typeof BankFile>;

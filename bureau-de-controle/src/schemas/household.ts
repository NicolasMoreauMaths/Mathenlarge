// Le budget du soir : ce qu'il faut payer, ce qui arrive à la maison, et les
// conséquences. Le moteur additionne et applique ; il ne connaît aucune dépense.

import { z } from "zod";
import { Id, NonNegInt, PosInt, Text, uniqueList } from "./common.ts";
import { Look } from "./visitors.ts";

const Ids = uniqueList(Id).default([]);

/** Dessins disponibles : une icône par dépense, et certains animent la pièce. */
export const PICTURES = ["rent", "meal", "heating", "medicine", "doctor", "repair", "cake", "coat", "bill"] as const;
/** Ce qu'une situation change dans la pièce. */
export const EFFECTS = ["none", "cold", "hungry", "sick", "broken"] as const;

export const Situation = z.strictObject({
  id: Id,
  /** affichée tant que la situation dure */
  label: Text,
  effect: z.enum(EFFECTS).default("none"),
  /** qui a l'air triste pendant ce temps ; avec l'effet « sick », le premier est le malade */
  members: Ids,
});
export type Situation = z.infer<typeof Situation>;

const effectFields = { text: Text, starts: Ids, clears: Ids };

export const Expense = z.strictObject({
  id: Id,
  picture: z.enum(PICTURES),
  label: Text,
  note: Text.optional(),
  cost: PosInt,
  /** payée d'office ; s'il manque de l'argent, le reste devient une dette */
  required: z.boolean().default(false),
  from_day: PosInt.default(1),
  until_day: PosInt.optional(),
  /** proposée seulement si toutes ces situations durent */
  needs: Ids,
  /** jamais proposée si l'une de ces situations dure */
  unless: Ids,
  paid: z.strictObject(effectFields).optional(),
  /** `after` : nombre de soirs de suite sans payer ; le palier le plus haut atteint s'applique */
  unpaid: z.array(z.strictObject({ after: PosInt.default(1), ...effectFields })).default([]),
}).refine((e) => !e.required || !e.unpaid.length, "une dépense obligatoire est toujours payée : retirer unpaid");
export type Expense = z.infer<typeof Expense>;

export const HouseholdFile = z.strictObject({
  version: z.literal(1),
  /** argent en poche avant le premier jour */
  start_money: NonNegInt,
  /** la dette ne dépasse jamais ce montant : le reste est oublié */
  max_debt: NonNegInt,
  family: z.array(z.strictObject({ id: Id, name: Text, look: Look, size: z.number().min(0.4).max(1).default(1) })).max(3),
  situations: z.array(Situation),
  expenses: z.array(Expense),
  /** ce qui arrive un soir donné, avant de payer ; `money` peut être négatif */
  events: z.array(z.strictObject({ day: PosInt, speaker: Id.optional(), money: z.number().int().default(0), ...effectFields })),
  /** bilan du dernier soir : la première fin dont les conditions sont remplies */
  endings: z.array(z.strictObject({
    title: Text, text: Text,
    /** aucune situation en cours et aucune dette */
    serene: z.boolean().default(false),
    min_balance: NonNegInt.default(0),
  })).min(1),
}).refine((f) => { const e = f.endings.at(-1)!; return !e.serene && e.min_balance === 0; }, "la dernière fin doit être sans condition (ni serene, ni min_balance)");
export type HouseholdFile = z.infer<typeof HouseholdFile>;

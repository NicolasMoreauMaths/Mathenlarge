import { z } from "zod";
import { Id, IntRange, PosInt, Text } from "./common.ts";
import { RunEffect } from "./effects.ts";

export const EventOutcome = z.strictObject({
  /** pour un choix avec question : issue selon la réponse */
  when: z.enum(["correct", "wrong"]).optional(),
  /** poids du tirage quand plusieurs issues sont possibles (le risque) */
  weight: PosInt.optional(),
  text: Text,
  effects: z.array(RunEffect),
});

/** Ce choix dépend-il d'une réponse (question ou énigme à code) ? */
export const asks = (c: { quiz?: unknown; code?: unknown }): boolean => !!(c.quiz || c.code);

export const EventChoice = z.strictObject({
  label: Text,
  requires: z.strictObject({ gold: PosInt.optional(), min_hp: PosInt.optional() }).optional(),
  /** le choix pose une question tirée d'une banque (thème précis, ou « any ») */
  quiz: z.strictObject({ theme: z.union([Id, z.literal("any")]), difficulty: IntRange.optional() }).optional(),
  /** le choix ouvre une énigme à code : son nom (champ `lock` des modèles d'énigmes) */
  code: Id.optional(),
  outcomes: z.array(EventOutcome).min(1),
}).superRefine((c, ctx) => {
  const withWhen = c.outcomes.filter((o) => o.when);
  if (c.quiz && c.code) ctx.addIssue({ code: "custom", message: "un choix pose une question OU une énigme à code, pas les deux" });
  if (asks(c)) {
    for (const w of ["correct", "wrong"] as const) {
      if (!c.outcomes.some((o) => o.when === w)) ctx.addIssue({ code: "custom", message: `choix avec question : il manque une issue « ${w} »` });
    }
    if (withWhen.length !== c.outcomes.length) ctx.addIssue({ code: "custom", message: "choix avec question : chaque issue doit préciser when" });
  } else if (withWhen.length) {
    ctx.addIssue({ code: "custom", message: "when n'a de sens que pour un choix avec question (quiz ou code)" });
  }
});

export const EventDef = z.strictObject({
  id: Id,
  name: Text,
  acts: z.array(PosInt).min(1),
  text: Text,
  art: Id,
  choices: z.array(EventChoice).min(1).max(4),
});
export type EventDef = z.infer<typeof EventDef>;

export const EventsFile = z.strictObject({
  version: z.literal(1),
  events: z.array(EventDef).min(1),
});
export type EventsFile = z.infer<typeof EventsFile>;

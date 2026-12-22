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

export const EventChoice = z.strictObject({
  label: Text,
  requires: z.strictObject({ gold: PosInt.optional(), min_hp: PosInt.optional() }).optional(),
  /** le choix pose une question tirée d'une banque (thème précis, ou « any ») */
  quiz: z.strictObject({ theme: z.union([Id, z.literal("any")]), difficulty: IntRange.optional() }).optional(),
  outcomes: z.array(EventOutcome).min(1),
}).superRefine((c, ctx) => {
  const withWhen = c.outcomes.filter((o) => o.when);
  if (c.quiz) {
    for (const w of ["correct", "wrong"] as const) {
      if (!c.outcomes.some((o) => o.when === w)) ctx.addIssue({ code: "custom", message: `choix avec question : il manque une issue « ${w} »` });
    }
    if (withWhen.length !== c.outcomes.length) ctx.addIssue({ code: "custom", message: "choix avec question : chaque issue doit préciser when" });
  } else if (withWhen.length) {
    ctx.addIssue({ code: "custom", message: "when n'a de sens que pour un choix avec question (quiz)" });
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

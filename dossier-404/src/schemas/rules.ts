import { z } from "zod";
import { Level, Rank, Text } from "./common.ts";

const Positive = z.number().positive(), Count = z.number().int().min(0);

/** src/data/rules.json : l'équilibrage du jeu */
export const Rules = z.strictObject({
  movement: z.strictObject({
    player_speed: Positive.describe("cases par seconde"),
    suspect_speed: Positive,
    player_radius: z.number().min(0.1).max(0.45).describe("en cases ; moins d'une demi-case pour passer les portes"),
    reach: Positive.describe("distance à laquelle on peut inspecter ou parler, en cases"),
    courtesy_distance: Positive.describe("un suspect en patrouille s'arrête quand le joueur est plus près que cela"),
    stride: Positive.describe("distance entre deux bruits de pas"),
  }),
  scoring: z.strictObject({
    free_hints: Count.describe("indices gratuits par déclaration"),
    free_wrong_values: Count.describe("valeurs fausses pardonnées par déclaration"),
    penalties: z.strictObject({ confrontation_error: Count, accusation_error: Count, paid_hint: Count, reveal: Count }),
    ranks: z.array(z.strictObject({ rank: Rank, max_penalty: Count.nullable().describe("null : sans limite") })).length(4),
  }),
  notions: z.strictObject({ review_from: z.number().int().min(1).describe("bilan : à partir de combien de points perdus sur une notion on conseille de revoir la leçon (mêmes points que le rang)") }),
  accusation: z.strictObject({ min_contradictions_share: z.number().min(0).max(1).describe("part des contradictions à lever avant de pouvoir accuser") }),
  board: z.strictObject({ max_links: z.number().int().min(1), max_label_length: z.number().int().min(1) }),
  autosave_seconds: Positive,
}).superRefine((r, ctx) => {
  const l = r.scoring.ranks;
  if (l.map((x) => x.rank).join("") !== "SABC") ctx.addIssue({ code: "custom", path: ["scoring", "ranks"], message: "donner les rangs dans l'ordre S, A, B, C" });
  if (l.some((x, i) => (x.max_penalty === null) !== (i === 3) || (i > 0 && i < 3 && x.max_penalty! <= l[i - 1]!.max_penalty!))) ctx.addIssue({ code: "custom", path: ["scoring", "ranks"], message: "les limites augmentent de S à B, et C n'en a pas" });
});
export type Rules = z.infer<typeof Rules>;

/** src/data/tools.json : le convertisseur et les écritures d'unités acceptées dans une réponse */
export const Tools = z.strictObject({
  converter: z.array(z.strictObject({
    id: Text, label: Text,
    units: z.array(z.strictObject({ symbol: Text, factor: Positive.describe("combien d'unités de base contient cette unité") })).min(2),
  })).min(1),
  calculator_extra_keys: z.record(Level, z.array(z.strictObject({ label: Text, insert: Text }))).describe("touches ajoutées à la calculatrice selon le niveau de l'enquête"),
  unit_aliases: z.record(Text, z.array(Text).min(1)),
});
export type Tools = z.infer<typeof Tools>;

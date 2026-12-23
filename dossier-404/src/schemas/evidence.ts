import { z } from "zod";
import { Id, Text } from "./common.ts";

export const Icon = z.enum(["ticket", "notebook", "table", "plan", "graph", "label", "contract", "map", "key", "tool", "photo", "wood", "device", "badge"]);

/* ── Ce que l'on voit en inspectant une preuve en grand ── */
const Line = z.strictObject({ label: Text, value: Text });
const footnote = Text.optional();
const Axis = z.strictObject({ label: Text, min: z.number(), max: z.number(), step: z.number().positive() });
const Point = z.tuple([z.number(), z.number()]);

export const InspectView = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("table"), title: Text, headers: z.array(Text).min(2), rows: z.array(z.array(Text)).min(1), footnote }),
  z.strictObject({ type: z.literal("ticket"), title: Text, lines: z.array(Line).min(1), total: Line.optional(), footnote }),
  z.strictObject({ type: z.literal("note"), title: Text, paragraphs: z.array(Text).min(1), footnote }),
  /** Courbe : des points reliés par des segments */
  z.strictObject({ type: z.literal("graph"), title: Text, x_axis: Axis, y_axis: Axis, series: z.array(z.strictObject({ id: Id, label: Text, points: z.array(Point).min(2) })).min(1), footnote }),
  /** Figure ou plan à l'échelle : le validateur mesure le dessin et le compare aux longueurs et aux angles annoncés */
  z.strictObject({
    type: z.literal("figure"), title: Text,
    points: z.record(z.string().regex(/^[A-Z]$/), z.strictObject({ at: Point, label: Text.optional() })),
    segments: z.array(z.strictObject({ from: z.string(), to: z.string(), label: Text.optional(), length: z.number().positive().optional(), style: z.enum(["solid", "dashed", "thick"]) })).min(1),
    angles: z.array(z.strictObject({ at: z.string(), from: z.string(), to: z.string(), degrees: z.number().positive(), label: Text.optional().describe("absent : l'angle droit est codé par un petit carré") })),
    footnote,
  }),
]);
export type InspectView = z.infer<typeof InspectView>;

/** Une donnée chiffrée lisible sur la preuve. Le validateur vérifie qu'elle y figure vraiment. */
export const MathValue = z.strictObject({
  label: Text,
  value: z.union([z.number(), z.array(z.number()).min(2)]).describe("une heure est comptée en minutes depuis minuit : 20 h 50 → 1250"),
  unit: z.string(),
  display: Text.optional().describe("le texte exact que le joueur lit sur la preuve"),
  graph: z.strictObject({ series: Id, x: z.number(), y: z.number() }).optional().describe("le point de la courbe où se lit la valeur"),
}).refine((v) => Array.isArray(v.value) || (v.display === undefined) !== (v.graph === undefined), "indiquer « display » (valeur écrite) ou « graph » (valeur lue sur la courbe)");
export type MathValue = z.infer<typeof MathValue>;
export const MathData = z.record(Id, MathValue);

const base = { id: Id, name: Text, room_id: Id, icon: Icon, description: Text };
/** Une preuve : elle porte des données chiffrées et peut être présentée à un suspect. */
export const Clue = z.strictObject({ ...base, math_data: MathData.refine((d) => Object.keys(d).length > 0, "une preuve porte au moins une donnée chiffrée"), inspect_view: InspectView });
/** Un objet utile : il ouvre un meuble ou délie une langue. */
export const Item = z.strictObject({ ...base, math_data: MathData.nullable(), inspect_view: InspectView });
export type Clue = z.infer<typeof Clue>;
export type Item = z.infer<typeof Item>;

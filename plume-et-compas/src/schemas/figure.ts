// Figures jointes à une question : on décrit ce qu'il y a à voir (des nombres
// et des noms), la bibliothèque JSXGraph s'occupe du tracé (ui/figure.ts).
//
// `ask` dit ce que l'élève fait SUR le dessin. Sans `ask`, la figure
// accompagne une question ordinaire (à lire, puis on répond au clavier).

import { z } from "zod";
import { Text } from "./common.ts";

const num = z.number().refine((n) => Number.isFinite(n), "nombre fini attendu");
const Range = z.tuple([num, num]).refine(([a, b]) => a < b, "intervalle attendu : [petit, grand]");
const Named = z.strictObject({ name: Text, x: num, y: num });

/** Droite graduée. */
export const Axis = z.strictObject({
  kind: z.literal("axis"),
  from: num, to: num,
  /** écart entre deux graduations (le point se pose toujours sur l'une d'elles) */
  step: num.positive(),
  /** graduations dont le nombre est écrit, avec l'écriture à montrer (« 0 », « 1 », « $1/2$ ») */
  labels: z.array(z.strictObject({ at: num, text: Text })).min(1),
  points: z.array(z.strictObject({ name: Text, at: num })).optional(),
  /** place : poser un point sur la droite → réponse : son abscisse */
  ask: z.literal("place").optional(),
});

/** Repère du plan : points, segments, courbe. */
export const Plane = z.strictObject({
  kind: z.literal("plane"),
  x: Range, y: Range,
  /** écart entre deux lignes du quadrillage (1 par défaut) */
  xstep: num.positive().optional(), ystep: num.positive().optional(),
  /** ce que mesurent les axes (« Durée (h) ») */
  xlabel: Text.optional(), ylabel: Text.optional(),
  points: z.array(Named).optional(),
  /** segments, par les coordonnées de leurs extrémités */
  segments: z.array(z.tuple([z.tuple([num, num]), z.tuple([num, num])])).optional(),
  /** courbe passant par ces points ; smooth : arrondie, sinon en ligne brisée */
  curve: z.strictObject({ through: z.array(z.tuple([num, num])).min(2), smooth: z.boolean().optional(), name: Text.optional() }).optional(),
  /** point : poser un point → « 3 ; -2 » ; glide : faire glisser un point sur la courbe → son abscisse ; pick : toucher un des points */
  ask: z.enum(["point", "glide", "pick"]).optional(),
});

/** Angle, avec ou sans rapporteur (à deux graduations, une dans chaque sens). */
export const Angle = z.strictObject({
  kind: z.literal("angle"),
  /** mesure en degrés ; pour « turn », celle affichée au départ */
  size: num.min(0).max(180),
  /** inclinaison du premier côté */
  turn: num.optional(),
  /** le premier côté part vers la gauche : on lit l'autre graduation du rapporteur */
  mirror: z.boolean().optional(),
  /** noms : point du premier côté, sommet, point du second côté */
  names: z.tuple([Text, Text, Text]),
  protractor: z.boolean().optional(),
  /** turn : faire tourner le second côté → la mesure obtenue */
  ask: z.literal("turn").optional(),
});

/** Figure géométrique : points, côtés, angles, codages. */
export const Shape = z.strictObject({
  kind: z.literal("shape"),
  /** `label: false` : point de construction, sans nom affiché ; `below` : nom écrit dessous */
  points: z.array(Named.extend({ label: z.boolean().optional(), below: z.boolean().optional() })).min(2),
  /** traits entre deux points ; name : ce que l'élève touche ou lit (« [AB] ») ; text : longueur écrite à côté */
  sides: z.array(z.strictObject({ between: z.tuple([Text, Text]), name: Text.optional(), text: Text.optional(), color: z.enum(["red", "teal", "violet"]).optional(), dash: z.boolean().optional() })),
  /** angles : [point, sommet, point] ; square : codage de l'angle droit */
  angles: z.array(z.strictObject({ at: z.tuple([Text, Text, Text]), name: Text.optional(), text: Text.optional(), square: z.boolean().optional(), color: z.enum(["red", "teal", "violet"]).optional() })).optional(),
  fill: z.array(z.array(Text).min(3)).optional(),
  /** pick : toucher un élément nommé */
  ask: z.literal("pick").optional(),
  /** ce qu'on peut toucher : côtés, angles ou points */
  among: z.enum(["sides", "angles", "points"]).optional(),
});

/** Diagramme en barres. */
export const Bars = z.strictObject({
  kind: z.literal("bars"),
  labels: z.array(Text).min(2).max(8),
  values: z.array(num.min(0)).min(2).max(8),
  max: num.positive(), step: num.positive(),
  ylabel: Text.optional(),
  /** raise : régler la hauteur de la barre `bar` → sa valeur ; pick : toucher une barre → son nom */
  ask: z.enum(["raise", "pick"]).optional(),
  bar: z.number().int().min(0).optional(),
});

/** Figure partagée en parts égales. */
export const Parts = z.strictObject({
  kind: z.literal("parts"),
  shape: z.enum(["disk", "strip"]),
  count: z.number().int().min(2).max(30),
  /** nombre de lignes (bande seulement) */
  rows: z.number().int().min(1).max(4).optional(),
  colored: z.number().int().min(0),
  /** color : colorier des parts → leur nombre */
  ask: z.literal("color").optional(),
});

export const Figure = z.discriminatedUnion("kind", [Axis, Plane, Angle, Shape, Bars, Parts]);
export type Figure = z.infer<typeof Figure>;
export type FigureOf<K extends Figure["kind"]> = Extract<Figure, { kind: K }>;

/** Ce qu'on fait sur le dessin → la forme de la réponse. */
export const FIGURE_ASKS = ["place", "point", "glide", "turn", "raise", "color", "pick"] as const;
export type FigureAsk = (typeof FIGURE_ASKS)[number];

/** Les éléments qu'on peut toucher, pour « pick ». */
export function pickable(f: Figure): string[] {
  if (f.kind === "bars") return f.labels;
  if (f.kind === "plane") return (f.points ?? []).map((p) => p.name);
  if (f.kind !== "shape") return [];
  if (f.among === "points") return f.points.filter((p) => p.label !== false).map((p) => p.name);
  return (f.among === "angles" ? f.angles ?? [] : f.sides).flatMap((e) => (e.name ? [e.name] : []));
}

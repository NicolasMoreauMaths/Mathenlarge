// Les objets mathématiques du jeu. Ils sont écrits sous forme de données (coefficients, coordonnées, rapports) ;
// le texte affiché en est toujours déduit par src/maths/, donc il ne peut pas contredire le comportement.

import { z } from "zod";
import { Id, NonZeroInt, PosInt } from "./common.ts";

/** Condition sur un entier : le numéro du battement, ou la charge portée par le joueur. */
export const Predicate = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("multiple"), of: z.number().int().min(2).max(30) }),
  z.strictObject({ type: z.literal("divisor"), of: z.number().int().min(2).max(120) }),
  /** Le reste de la division par « by » vaut « remainder ». */
  z.strictObject({ type: z.literal("remainder"), by: z.number().int().min(2).max(12), remainder: z.number().int().min(0) }),
  z.strictObject({ type: z.literal("prime") }),
  z.strictObject({ type: z.literal("square") }),
  z.strictObject({ type: z.literal("equals"), value: z.number().int() }),
  z.strictObject({ type: z.literal("greater"), than: z.number().int() }),
  z.strictObject({ type: z.literal("less"), than: z.number().int() }),
]);
export type Predicate = z.infer<typeof Predicate>;

/** Expression dont le signe commande la pesanteur. La variable est l'abscisse (x) ou l'ordonnée (y) du joueur. */
export const SignExpr = z.discriminatedUnion("form", [
  /** a·x + b */
  z.strictObject({ form: z.literal("affine"), a: NonZeroInt, b: z.number().int() }),
  /** (a₁x + b₁)(a₂x + b₂)… */
  z.strictObject({ form: z.literal("product"), factors: z.array(z.strictObject({ a: NonZeroInt, b: z.number().int() })).min(2).max(3) }),
  /** k(x + b)² + c */
  z.strictObject({ form: z.literal("canonical"), k: NonZeroInt, b: z.number().int(), c: z.number().int() }),
  /** a·x² + b·x + c */
  z.strictObject({ form: z.literal("quadratic"), a: NonZeroInt, b: z.number().int(), c: z.number().int() }),
]);
export type SignExpr = z.infer<typeof SignExpr>;

const Coord = z.number().int().min(-20).max(20);
/** Vecteur d'une bulle : par ses coordonnées, par deux points de la salle, ou par un calcul sur les vecteurs de la salle. */
export const VectorDef = z.discriminatedUnion("form", [
  z.strictObject({ form: z.literal("coords"), a: Coord, b: Coord }),
  z.strictObject({ form: z.literal("points"), from: z.string().regex(/^[A-Z]$/), to: z.string().regex(/^[A-Z]$/) }),
  z.strictObject({ form: z.literal("combo"), terms: z.array(z.strictObject({ k: NonZeroInt, ref: z.string().regex(/^[u-w]$/) })).min(1).max(3) }),
]);
export type VectorDef = z.infer<typeof VectorDef>;

/** Transformation qui donne l'image du joueur, dans le repère de la salle. */
export const Transform = z.discriminatedUnion("type", [
  /** Symétrie par rapport à la droite verticale x = at. */
  z.strictObject({ type: z.literal("axis-x"), at: z.number().multipleOf(0.5) }),
  /** Symétrie par rapport à la droite horizontale y = at. */
  z.strictObject({ type: z.literal("axis-y"), at: z.number().multipleOf(0.5) }),
  z.strictObject({ type: z.literal("central"), cx: z.number().multipleOf(0.5), cy: z.number().multipleOf(0.5) }),
  z.strictObject({ type: z.literal("translation"), a: z.number().int(), b: z.number().int() }),
  /** Quart de tour autour d'un centre ; sens direct = contraire des aiguilles d'une montre. */
  z.strictObject({ type: z.literal("quarter-turn"), cx: z.number().multipleOf(0.5), cy: z.number().multipleOf(0.5), direct: z.boolean() }),
]);
export type Transform = z.infer<typeof Transform>;

/** Coefficient d'une porte d'élan. */
export const Ratio = z.discriminatedUnion("form", [
  z.strictObject({ form: z.literal("fraction"), num: PosInt.max(20), den: PosInt.max(20) }),
  /** Coefficient décimal, en centièmes (150 → ×1,5). */
  z.strictObject({ form: z.literal("decimal"), hundredths: PosInt.max(400) }),
  /** Évolution en pourcentage (+25, −20). */
  z.strictObject({ form: z.literal("percent"), change: z.number().int().min(-90).max(200).refine((n) => n !== 0, "une évolution de 0 % ne sert à rien") }),
]);
export type Ratio = z.infer<typeof Ratio>;

/** Ce qu'un cristal fait à la charge. */
export const ChargeOp = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("add"), value: NonZeroInt }),
  z.strictObject({ type: z.literal("multiply"), value: NonZeroInt }),
  z.strictObject({ type: z.literal("square") }),
  z.strictObject({ type: z.literal("opposite") }),
]);
export type ChargeOp = z.infer<typeof ChargeOp>;

export const VectorTable = z.record(z.string().regex(/^[u-w]$/), z.strictObject({ a: Coord, b: Coord }));
export const PointTable = z.record(z.string().regex(/^[A-Z]$/), z.strictObject({ x: Coord, y: Coord }));
export { Id };

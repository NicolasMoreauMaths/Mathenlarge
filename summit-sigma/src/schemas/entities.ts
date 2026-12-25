import { z } from "zod";
import { Id, point, rect, TileSize, Tiles } from "./common.ts";
import { ChargeOp, Predicate, Ratio, SignExpr, VectorDef } from "./maths.ts";

const base = { id: Id };

export const Entity = z.discriminatedUnion("kind", [
  // ─── Mouvement ──────────────────────────────────────────────
  /** Cristal qui rend le dash en plein vol, puis repousse (délai dans physics-presets.json). */
  z.strictObject({ ...base, kind: z.literal("refill"), ...point }),
  /** Ressort posé au sol (up) ou contre un mur (left, right : direction de l'envoi). */
  z.strictObject({ ...base, kind: z.literal("spring"), x: Tiles.min(0), y: Tiles.min(0), dir: z.enum(["up", "left", "right"]), power: z.enum(["normal", "high"]) }),
  /** Dalle qui tombe peu après avoir été touchée. */
  z.strictObject({ ...base, kind: z.literal("crumble"), ...rect }),
  /** Pics posés par la salle (et non par la carte), pour pouvoir changer d'un tirage à l'autre. */
  z.strictObject({ ...base, kind: z.literal("spikes"), ...rect, dir: z.enum(["up", "down", "left", "right"]) }),
  /** Bloc plein posé par la salle, pour pouvoir changer d'un tirage à l'autre. */
  z.strictObject({ ...base, kind: z.literal("block"), ...rect }),

  // ─── Pouls : le compteur de battements ──────────────────────
  /** Bloc solide seulement quand le numéro du battement vérifie la condition. */
  z.strictObject({ ...base, kind: z.literal("pulse-block"), ...rect, when: Predicate }),
  /** Rayon mortel seulement quand le numéro du battement vérifie la condition. */
  z.strictObject({ ...base, kind: z.literal("pulse-beam"), ...rect, when: Predicate }),

  // ─── Signe : la pesanteur suit le signe d'une expression ────
  z.strictObject({ ...base, kind: z.literal("sign-field"), ...rect, variable: z.enum(["x", "y"]), expr: SignExpr }),

  // ─── Vecteurs : bulles de translation ───────────────────────
  z.strictObject({ ...base, kind: z.literal("vector-bubble"), ...point, vector: VectorDef }),

  // ─── Reflet : l'image du joueur par une transformation ──────
  /** Danger qui ne touche que l'image. */
  z.strictObject({ ...base, kind: z.literal("echo-hazard"), ...rect }),
  /** Éclat ramassé par le joueur ou par son image. */
  z.strictObject({ ...base, kind: z.literal("shard"), ...point, by: z.enum(["player", "image"]) }),
  /** Plateforme invisible : le jeu ne dessine que son image par la transformation. */
  z.strictObject({ ...base, kind: z.literal("hidden-platform"), ...rect }),

  // ─── Élan : la vitesse est multipliée ───────────────────────
  /** Piste de lancement : impose l'élan 1 et verrouille la vitesse jusqu'à l'atterrissage. */
  z.strictObject({ ...base, kind: z.literal("launch-strip"), x: Tiles.min(0), y: Tiles.min(0), w: TileSize, dir: z.enum(["left", "right"]) }),
  z.strictObject({ ...base, kind: z.literal("ratio-gate"), ...rect, ratio: Ratio }),
  /** Repère gradué : « ici on arrive avec l'élan ×r ». */
  z.strictObject({ ...base, kind: z.literal("ratio-mark"), ...point, ratio: Ratio }),

  // ─── Charge : le nombre porté ───────────────────────────────
  /** Cristal à usage unique : change la charge, et rend le dash si « refills ». */
  z.strictObject({ ...base, kind: z.literal("charge-orb"), ...point, op: ChargeOp, refills: z.boolean() }),

  // ─── Portes ─────────────────────────────────────────────────
  z.strictObject({
    ...base, kind: z.literal("door"), ...rect,
    opens: z.discriminatedUnion("type", [
      /** S'ouvre quand tous les éclats de la salle sont ramassés. */
      z.strictObject({ type: z.literal("shards") }),
      /** Se laisse traverser quand la charge vérifie la condition. */
      z.strictObject({ type: z.literal("charge"), when: Predicate }),
    ]),
  }),
]);
export type Entity = z.infer<typeof Entity>;
export type EntityOf<K extends Entity["kind"]> = Extract<Entity, { kind: K }>;

/** À quelle mécanique appartient chaque objet. */
export const MECHANIC_OF: Partial<Record<Entity["kind"], "pulse" | "sign" | "vector" | "mirror" | "ratio" | "charge">> = {
  "pulse-block": "pulse", "pulse-beam": "pulse", "sign-field": "sign", "vector-bubble": "vector",
  "echo-hazard": "mirror", "hidden-platform": "mirror", "launch-strip": "ratio", "ratio-gate": "ratio", "ratio-mark": "ratio", "charge-orb": "charge",
};

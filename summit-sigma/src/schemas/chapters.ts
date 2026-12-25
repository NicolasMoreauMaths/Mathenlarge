import { z } from "zod";
import { COLS, Color, Id, Level, MechanicId, PosInt, ROWS, shortText, Technique } from "./common.ts";
import { Entity } from "./entities.ts";
import { PointTable, Transform, VectorTable } from "./maths.ts";

/**
 * Carte d'une salle, une chaîne par ligne :
 *   .  vide          #  roche            =  passerelle (on la traverse par en dessous)
 *   ^ v < >  pics, la pointe dans le sens du signe
 *   S  départ (les pieds du joueur sont en bas de cette case)
 */
export const MAP_CHARS = ".#=^v<>S";
const Row = z.string().length(COLS, `une ligne de carte fait ${COLS} caractères`).regex(/^[.#=^v<>S]+$/, "caractère de carte inconnu");

/** Ouverture dans le bord de la salle, en tuiles (« from » compris, « to » non compris). */
const Opening = z.strictObject({ side: z.enum(["left", "right", "top", "bottom"]), from: z.number().int().min(0), to: z.number().int().positive() });
export type Opening = z.infer<typeof Opening>;

export const Pulse = z.strictObject({ cycle: z.number().int().min(4).max(36), start: PosInt });

export const Variant = z.strictObject({
  id: Id,
  /** Champs remplacés, objet par objet. L'objet modifié est revérifié en entier. */
  set: z.record(Id, z.record(z.string(), z.unknown())),
  points: PointTable.optional(),
  vectors: VectorTable.optional(),
  mirror: Transform.optional(),
  pulse: Pulse.optional(),
  charge_start: z.number().int().optional(),
});
export type Variant = z.infer<typeof Variant>;

export const Room = z.strictObject({
  id: Id,
  name: shortText(32),
  /** Ce que la salle demande de comprendre et d'exécuter (note de conception, jamais affichée). */
  intent: shortText(260),
  /** Une ligne affichée au départ, seulement quand la salle présente une nouveauté. */
  hint: shortText(64).nullable(),
  mechanics: z.array(MechanicId),
  techniques: z.array(Technique).min(1),
  notions: z.array(z.strictObject({ level: Level, label: shortText(48) })),
  difficulty: z.number().int().min(1).max(10),
  /** Nombre de dashs portés : la rareté fait partie de l'énigme. */
  dashes: z.number().int().min(0).max(2),
  entry: Opening,
  exit: Opening,
  map: z.array(Row).length(ROWS, `une carte fait ${ROWS} lignes`),
  /** Repère : coin de tuile de l'origine, et nombre de tuiles pour une unité. */
  frame: z.strictObject({ col: z.number().int().min(0).max(COLS), row: z.number().int().min(0).max(ROWS), unit: z.number().int().min(1).max(4), show: z.enum(["none", "x", "y", "both"]) }).nullable(),
  /**
   * Compteur de battements : il va de 1 à « cycle » puis recommence, et part de « start ».
   * Le temps de la salle ne démarre qu'au premier geste : lire l'écran est toujours gratuit.
   */
  pulse: Pulse.nullable(),
  mirror: Transform.nullable(),
  charge_start: z.number().int().nullable(),
  points: PointTable.nullable(),
  vectors: VectorTable.nullable(),
  entities: z.array(Entity),
  /**
   * Tirages : à chaque mort, le tirage suivant. La géométrie reste, les nombres changent :
   * on apprend le geste, pas la réponse. Le premier tirage est la salle telle qu'elle est écrite.
   */
  variants: z.array(Variant).min(1).max(6),
  /** Temps des médailles, en secondes. Finir la salle donne toujours le bronze. */
  medals: z.strictObject({ argent: z.number().positive(), or: z.number().positive(), sigma: z.number().positive() }),
});
export type Room = z.infer<typeof Room>;

export const UnlockRule = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("start") }),
  z.strictObject({ type: z.literal("face-cleared"), chapter: Id, face: z.enum(["a", "b"]) }),
  /** Face terminée et nombre de fraises et cristaux rapportés dans ce chapitre. */
  z.strictObject({ type: z.literal("face-and-collectibles"), chapter: Id, face: z.enum(["a", "b"]), collectibles: PosInt }),
]);
export type UnlockRule = z.infer<typeof UnlockRule>;

const Face = z.strictObject({
  id: z.enum(["a", "b"]),
  name: shortText(28),
  tagline: shortText(90),
  unlock: UnlockRule,
  /** Coloration : 0 = palette « from », 1 = palette « to » ; la face glisse de l'une à l'autre. */
  rooms: z.array(Room).min(3),
});
export type Face = z.infer<typeof Face>;

export const Palette = z.strictObject({
  sky_top: Color, sky_bottom: Color, far: Color, mid: Color, near: Color,
  /** Premier plan : roche, liseré éclairé, danger, objets mathématiques, joueur. */
  rock: Color, rock_edge: Color, danger: Color, maths: Color, player: Color, player_empty: Color,
});
export type Palette = z.infer<typeof Palette>;

export const Chapter = z.strictObject({
  id: Id,
  order: PosInt,
  name: shortText(32),
  altitude: z.strictObject({ from: z.number().int().min(0), to: PosInt }),
  tagline: shortText(110),
  mechanics: z.array(MechanicId).min(1),
  theme: z.strictObject({
    from: Palette, to: Palette,
    weather: z.enum(["dust", "snow", "crystal", "storm"]),
    wind: z.number().min(-1).max(1),
    glow: z.number().min(0).max(1),
  }),
  audio: z.strictObject({
    /** Durée d'un battement en images (60 par seconde) : la musique et le compteur battent ensemble. */
    beat_frames: z.number().int().min(18).max(60),
    root_midi: z.number().int().min(33).max(60),
    scale: z.enum(["dorian", "lydian", "phrygian", "aeolian", "mixolydian", "major-pentatonic"]),
    /** Couches ajoutées à mesure que l'on monte dans la face. */
    layers: z.array(z.enum(["pad", "bass", "pulse", "arp", "bells", "choir", "drums"])).min(3),
    ambience: z.enum(["valley-wind", "snow-wind", "cave-drips", "storm"]),
  }),
  faces: z.array(Face).length(2),
});
export type Chapter = z.infer<typeof Chapter>;

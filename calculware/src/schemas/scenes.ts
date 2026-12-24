import { z } from "zod";
import { Color, Id, MECHANICS, Text } from "./common.ts";

/** Nom d'un dessin de src/assets/objets (sans « .svg »). */
const Art = Id;
export const MOTIONS = ["none", "bob", "sway", "drift", "spin"] as const;

/** Objet posé dans un décor : position et taille en % de la scène. */
export const Prop = z.strictObject({
  art: Art, x: z.number().min(-20).max(120), y: z.number().min(-20).max(120), size: z.number().positive().max(100),
  rot: z.number().min(-180).max(180).default(0), motion: z.enum(MOTIONS).default("none"),
});
export type Prop = z.infer<typeof Prop>;

export const PATTERNS = ["rays", "waves", "dots", "checks", "stripes", "steps", "wallpaper"] as const;
export const CharacterScene = z.strictObject({
  pattern: z.enum(PATTERNS),
  /** Objets du décor, derrière le jeu. */
  props: z.array(Prop).min(2),
  /** Objets portés par le personnage, placés sur son portrait. */
  companions: z.array(Prop),
  /** Dessins de sa cabane de foire. */
  booth: z.array(Art).length(3),
  /** Dessin de sa règle de la maison. */
  house_rule: Art,
});
export type CharacterScene = z.infer<typeof CharacterScene>;

/** Habillage d'un micro-jeu, selon son geste. */
export const Skin = z.discriminatedUnion("mechanic_type", [
  z.strictObject({ mechanic_type: z.literal("cut_bar"), material: z.enum(["bread", "cake", "glass"]), tool: Art, left: Color, right: Color }),
  z.strictObject({ mechanic_type: z.literal("slider_match"), form: z.enum(["glass", "bowl", "thermometer", "scale"]), tool: Art, fill: Color,
    /** Objets dessinés dans la figure « chest », un par sorte. */
    figure_art: z.array(Art).length(3).optional() }),
  z.strictObject({ mechanic_type: z.literal("angle_dial"), form: z.enum(["protractor", "disc"]), tool: Art, fill: Color }),
  /** card null : on touche directement la figure (carte, bâtons). */
  z.strictObject({ mechanic_type: z.literal("click_target"), card: Art.nullable(), tint: Color }),
  z.strictObject({ mechanic_type: z.literal("drag_sort"), card: Art, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("keypad_fast"), machine: Art, tint: Color }),
]);
export type Skin = z.infer<typeof Skin>;
export type SkinOf<M extends (typeof MECHANICS)[number]> = Extract<Skin, { mechanic_type: M }>;

export const ScenesFile = z.strictObject({
  characters: z.record(Id, CharacterScene),
  microgames: z.record(Id, Skin),
  /** Dessin de chaque stand du menu. */
  menu: z.strictObject({ story: Art, mixtape: Art, training: Art, relay: Art, daily: Art, capsules: Art, museum: Art, jukebox: Art, settings: Art }),
  modifiers: z.record(Id, Art),
});
export type Scenes = z.infer<typeof ScenesFile>;

/** Textes de l'interface. Les trous « {n} » sont remplis par l'interface. */
export const TextsFile = z.strictObject({
  title: Text,
  tagline: Text,
  ui: z.record(z.string().regex(/^[a-z0-9_.]+$/), Text),
  tutorial: z.array(z.strictObject({ character_id: Id, mood: Text, art: z.array(Art).min(1), title: Text, text: Text })).min(3),
  credits: z.array(z.strictObject({ what: Text, by: Text, license: Text, url: z.url() })).min(1),
});
export type Texts = z.infer<typeof TextsFile>;

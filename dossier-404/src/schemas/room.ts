import { z } from "zod";
import { AmbienceSound, PropSound } from "./audio.ts";
import { Cell, Color, Id, Size, Text } from "./common.ts";

/** Accroché au mur nord : posé sur la première rangée de la pièce, sans gêner le passage */
export const onWall = (kind: string): boolean => kind.startsWith("wall_");

/** Une porte occupe une case du mur qui sépare deux pièces. Elle est décrite dans les deux pièces, à la même position. */
export const Door = z.strictObject({ id: Id, to_room_id: Id, x: Cell, y: Cell });

/** Ce qui se passe quand on touche un objet de décor */
export const Reaction = z.strictObject({
  move: z.enum(["toggle", "shake", "none"]).default("none").describe("toggle : sa lumière s'éteint ou se rallume ; shake : il bouge"),
  sound: PropSound.optional(),
  more: z.array(Text).default([]).describe("ce que le joueur lit les fois suivantes, à tour de rôle avec la description"),
});

/** Un détail posé au sol : on marche dessus, on ne l'inspecte pas */
export const Decor = z.strictObject({ kind: Id.describe("un objet de sprites.json"), x: Cell, y: Cell, w: Size, h: Size });
export type Decor = z.infer<typeof Decor>;

export const RoomObject = z.strictObject({
  id: Id,
  name: Text,
  kind: Id.describe("un objet de sprites.json ; « wall_… » : accroché au mur"),
  x: Cell, y: Cell, w: Size, h: Size,
  solid: z.boolean().describe("false : on marche dessus (un tapis)"),
  description: Text.describe("ce que le joueur lit en l'inspectant"),
  clue_id: Id.optional().describe("la preuve que l'on y trouve"),
  item_id: Id.optional().describe("l'objet que l'on y trouve"),
  required_item_id: Id.optional().describe("l'objet qu'il faut avoir pour l'ouvrir"),
  locked_text: Text.optional().describe("ce que le joueur lit tant que c'est fermé"),
  reaction: Reaction.optional(),
}).refine((o) => !o.required_item_id === !o.locked_text, "« required_item_id » et « locked_text » vont ensemble")
  .refine((o) => !o.reaction || (!o.clue_id && !o.item_id), "« reaction » est réservé au décor, pas aux meubles qui cachent une preuve")
  .refine((o) => !onWall(o.kind) || (!o.solid && o.h === 1), "un objet mural a « solid » à false et une hauteur de 1");

export const Room = z.strictObject({
  id: Id,
  name: Text,
  x: Cell, y: Cell, w: Size.min(4), h: Size.min(4),
  look: z.strictObject({ floor: Id, wall: Id, edge: Id.optional().describe("dehors : ce qui entoure la pièce ; de l'eau si rien n'est dit"), dark: Color.describe("le haut des murs et le vide autour") }).describe("textures de sprites.json"),
  outdoor: z.boolean().optional().describe("true : dehors, sous la météo de l'enquête"),
  sounds: z.array(AmbienceSound).min(1).optional().describe("bruits propres à la pièce, à la place de ceux de l'enquête"),
  doors: z.array(Door).default([]).describe("aucune s'il n'y a qu'une pièce"),
  objects: z.array(RoomObject).min(1),
  decor: z.array(Decor).default([]).describe("détails au sol"),
});
export type Room = z.infer<typeof Room>;
export type RoomObject = z.infer<typeof RoomObject>;

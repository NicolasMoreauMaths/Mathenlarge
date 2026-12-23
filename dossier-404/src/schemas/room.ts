import { z } from "zod";
import { AmbienceSound } from "./audio.ts";
import { Cell, Color, Id, Size, Text } from "./common.ts";

/** Ce que l'interface sait dessiner */
export const ObjectKind = z.enum([
  "bed", "sofa", "armchair", "table", "desk", "counter", "shelf", "cabinet", "chest", "case", "rug", "plant", "clock", "lamp", "fireplace",
  "painting", "piano", "oven", "sink", "coat_rack", "phone", "computer", "screen", "telescope", "vehicle", "workbench", "crate", "barrel",
  "boat", "net", "ladder", "safe", "noticeboard", "mirror", "costume_rack", "spotlight", "scale_model", "display_case", "curtain", "fountain", "stool",
]);

/** Une porte occupe une case du mur qui sépare deux pièces. Elle est décrite dans les deux pièces, à la même position. */
export const Door = z.strictObject({ id: Id, to_room_id: Id, x: Cell, y: Cell });

export const RoomObject = z.strictObject({
  id: Id,
  name: Text,
  kind: ObjectKind,
  x: Cell, y: Cell, w: Size, h: Size,
  solid: z.boolean().describe("false : on marche dessus (un tapis)"),
  description: Text.describe("ce que le joueur lit en l'inspectant"),
  clue_id: Id.optional().describe("la preuve que l'on y trouve"),
  item_id: Id.optional().describe("l'objet que l'on y trouve"),
  required_item_id: Id.optional().describe("l'objet qu'il faut avoir pour l'ouvrir"),
  locked_text: Text.optional().describe("ce que le joueur lit tant que c'est fermé"),
}).refine((o) => !o.required_item_id === !o.locked_text, "« required_item_id » et « locked_text » vont ensemble");

export const Room = z.strictObject({
  id: Id,
  name: Text,
  x: Cell, y: Cell, w: Size.min(4), h: Size.min(4),
  color_theme: z.strictObject({ floor: Color, rug: Color, wall: Color, floor_pattern: z.enum(["parquet", "tiles", "stone", "planks", "carpet", "concrete"]) }),
  sounds: z.array(AmbienceSound).min(1).optional().describe("bruits propres à la pièce, à la place de ceux de l'enquête"),
  doors: z.array(Door).min(1, "une pièce a au moins une porte"),
  objects: z.array(RoomObject).min(1),
});
export type Room = z.infer<typeof Room>;
export type RoomObject = z.infer<typeof RoomObject>;

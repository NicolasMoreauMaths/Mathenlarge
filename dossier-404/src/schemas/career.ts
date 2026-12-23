import { z } from "zod";
import { CaseId, Cell, Format, Id, Size, Text } from "./common.ts";
import { Room, RoomObject } from "./room.ts";

const Count = z.number().int().min(0);
/** Ce qui rappelle une enquête résolue. Sa place dans le bureau est gardée par un carton vide. */
export const Souvenir = z.strictObject({ case_id: CaseId, name: Text, kind: Id.describe("un objet de sprites.json"), x: Cell, y: Cell, w: Size, h: Size, text: Text });
export type Souvenir = z.infer<typeof Souvenir>;

/** src/data/career.json : les grades du joueur et son bureau */
export const Career = z.strictObject({
  points: z.record(Format, z.number().int().min(1)).describe("ce que rapporte une enquête résolue, selon sa taille"),
  ranks: z.array(z.strictObject({ name: Text, points: Count, text: Text })).min(2).describe("du premier au dernier"),
  office: z.strictObject({
    room: Room.describe("la pièce et ses meubles, sans les souvenirs"),
    player_start: z.strictObject({ x: Cell, y: Cell }),
    box: Id.describe("l'objet qui garde la place d'un souvenir"),
    styles: z.array(z.strictObject({ id: Id, name: Text, points: Count, look: Room.shape.look })).min(1).describe("les allures du bureau, gagnées avec les grades"),
    style_object_id: Id.describe("le meuble où l'on choisit l'allure"),
    souvenirs: z.array(Souvenir).min(1),
  }),
});
export type Career = z.infer<typeof Career>;
export type OfficeObject = z.infer<typeof RoomObject>;

import { z } from "zod";
import { Cell, Color, Id, Text } from "./common.ts";
import { Statement } from "./statement.ts";
import { Voice } from "./voices.ts";

const base = {
  id: Id,
  name: Text,
  role: Text,
  avatar_color: Color.describe("couleur des vêtements et du repère sur la mini-carte"),
  figure: Id.describe("un personnage de sprites.json"),
  voice: Voice.describe("pour la lecture à voix haute"),
  start_room_id: Id,
  x: Cell, y: Cell,
  bio: Text,
  greeting: Text.describe("première phrase du dialogue"),
  wrong_proof_replies: z.array(Text).min(2).describe("réponses à une preuve qui ne contredit rien"),
  if_accused: Text.describe("ce que l'on apprend si le joueur l'accuse : pourquoi il est innocent, ou l'aveu du coupable"),
  statements: z.array(Statement).min(1),
};
export const Suspect = z.discriminatedUnion("movement_mode", [
  z.strictObject({ ...base, movement_mode: z.literal("fixed") }),
  z.strictObject({
    ...base,
    movement_mode: z.literal("patrol"),
    patrol_room_ids: z.array(Id).min(2).max(3).describe("parcourues dans l'ordre, puis en sens inverse"),
    patrol_stops: z.array(z.strictObject({ room_id: Id, x: Cell, y: Cell, pause_seconds: z.number().min(4).max(60) })).min(2).max(3).describe("un arrêt par pièce, dans le même ordre"),
  }),
]);
export type Suspect = z.infer<typeof Suspect>;

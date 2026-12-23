import { z } from "zod";
import { CaseId, Cell, Id, Level, STARS, Text } from "./common.ts";
import { Clue, Item } from "./evidence.ts";
import { Room } from "./room.ts";
import { Suspect } from "./suspect.ts";

export const Case = z.strictObject({
  id: CaseId,
  title: Text,
  stars: z.number().int().min(1).max(4),
  level_label: Level,
  notions: z.array(Text).min(3),
  synopsis: Text,
  location_theme: z.enum(["manor", "observatory", "harbor", "opera"]),
  ambience: z.strictObject({
    music_mood: z.enum(["velvet", "frost", "fog", "stage"]),
    sounds: z.array(z.enum(["clock", "rain", "wind", "sea", "paper", "murmur", "fire", "hum"])).min(1),
  }),
  briefing: z.array(Text).min(2).describe("le mot d'ouverture, paragraphe par paragraphe"),
  player_start: z.strictObject({ room_id: Id, x: Cell, y: Cell }),
  rooms: z.array(Room).min(3),
  suspects: z.array(Suspect).min(3),
  clues: z.array(Clue).min(3),
  items: z.array(Item),
  solution: z.strictObject({ culprit_id: Id, method_clue_id: Id, key_contradiction_statement_id: Id, final_explanation: Text }),
}).refine((c) => STARS[c.level_label] === c.stars, "le nombre d'étoiles ne correspond pas au niveau (6e : 1, 5e : 2, 4e : 3, 3e : 4)");
export type Case = z.infer<typeof Case>;

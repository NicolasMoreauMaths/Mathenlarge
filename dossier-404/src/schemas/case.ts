import { z } from "zod";
import { AmbienceSound, MusicMood } from "./audio.ts";
import { CaseId, Cell, Format, Id, Level, STARS, Text } from "./common.ts";
import { Clue, Item } from "./evidence.ts";
import { Room } from "./room.ts";
import { Suspect } from "./suspect.ts";

/** Ce qu'il faut au moins dans une enquête, selon sa taille */
const LEAST: Record<Format, Record<"notions" | "rooms" | "suspects" | "clues", number>> = {
  big: { notions: 3, rooms: 3, suspects: 3, clues: 3 },
  small: { notions: 1, rooms: 1, suspects: 2, clues: 2 },
  special: { notions: 3, rooms: 3, suspects: 3, clues: 3 },
  final: { notions: 3, rooms: 3, suspects: 3, clues: 3 },
};
const WORDS = { notions: "notion", rooms: "pièce", suspects: "suspect", clues: "preuve" };

export const Case = z.strictObject({
  id: CaseId,
  format: Format,
  title: Text,
  stars: z.number().int().min(1).max(4),
  level_label: Level,
  notions: z.array(Text).min(1),
  synopsis: Text,
  ambience: z.strictObject({
    music_mood: MusicMood,
    weather: z.enum(["rain", "snow", "fog", "none"]).describe("ce que l'on voit par les fenêtres et dehors ; none : pas de fenêtre"),
    mood: Id.describe("la lumière et le temps qu'il fait, parmi moods.json"),
    beacon: z.strictObject({ x: z.number(), y: z.number(), radius: z.number().min(1).max(40) }).optional().describe("un phare qui tourne"),
    sounds: z.array(AmbienceSound).min(1).describe("dans les pièces qui n'ont pas les leurs"),
  }),
  briefing: z.array(Text).min(2).describe("le mot d'ouverture, paragraphe par paragraphe"),
  player_start: z.strictObject({ room_id: Id, x: Cell, y: Cell }),
  rooms: z.array(Room).min(1),
  suspects: z.array(Suspect).min(2),
  clues: z.array(Clue).min(2),
  items: z.array(Item),
  solution: z.strictObject({
    culprit_id: Id, method_clue_id: Id, key_contradiction_statement_id: Id,
    other_method_clue_ids: z.array(Id).min(1).optional().describe("d'autres preuves qui montrent tout aussi bien la méthode : elles sont acceptées aussi"),
    other_statement_ids: z.array(Id).min(1).optional().describe("d'autres mensonges du coupable qui le trahissent tout aussi bien : ils sont acceptés aussi"),
    final_explanation: Text,
  }),
}).refine((c) => STARS[c.level_label] === c.stars, "le nombre d'étoiles ne correspond pas au niveau (6e : 1, 5e : 2, 4e : 3, 3e : 4)")
  .superRefine((c, check) => { for (const [k, n] of Object.entries(LEAST[c.format]) as [keyof typeof WORDS, number][]) if (c[k].length < n) check.addIssue({ code: "custom", path: [k], message: `il en faut au moins ${n} (${WORDS[k]}) dans une enquête « ${c.format} »` }); });
export type Case = z.infer<typeof Case>;
/** Ce qu'il faut pour marcher dans un lieu : une enquête, ou le bureau du joueur */
export type Plan = Pick<Case, "rooms" | "suspects" | "player_start" | "ambience">;

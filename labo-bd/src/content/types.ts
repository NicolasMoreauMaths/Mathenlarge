import type { z } from "zod";
import type { Achievement, Arc, AudioFile, Casting, Gag, Guide, Opening, Palette, RewardBank, Rules, StudioBank } from "../schemas/index.ts";

export interface Issue { level: "error" | "warning"; file: string; where: string; message: string }
export type Say = (where: string, message: string, level?: Issue["level"]) => void;

/** Les banques telles que lues sur le disque, avant vérification. */
export interface RawContent { palette: unknown; casting: unknown; achievements: unknown; rules: unknown; audio: unknown; guide: unknown; gags: unknown; opening: unknown; rewards: unknown; studio: unknown; arcs: { file: string; data: unknown }[] }
export interface Content {
  palette: z.infer<typeof Palette>;
  casting: z.infer<typeof Casting>;
  achievements: Achievement[];
  rules: z.infer<typeof Rules>;
  audio: AudioFile;
  guide: Guide;
  gags: Gag[];
  opening: Opening;
  rewards: RewardBank;
  studio: StudioBank;
  arcs: Arc[];
}
export interface Report { ok: boolean; issues: Issue[]; content?: Content }

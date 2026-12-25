import type { Achievement } from "../schemas/achievements.ts";
import type { Avatar } from "../schemas/avatars.ts";
import type { AudioFile } from "../schemas/audio.ts";
import type { Character } from "../schemas/characters.ts";
import type { Collectible } from "../schemas/collectibles.ts";
import type { Preset } from "../schemas/math-presets.ts";
import type { Microgame } from "../schemas/microgames.ts";
import type { Modifier } from "../schemas/modifiers.ts";
import type { Prank } from "../schemas/pranks.ts";
import type { Rules } from "../schemas/rules.ts";
import type { Scenes, Texts } from "../schemas/scenes.ts";

/** Fichiers tels que lus sur le disque, pas encore vérifiés. */
export type RawContent = {
  characters: unknown; microgames: unknown; modifiers: unknown; pranks: unknown; collectibles: unknown;
  achievements: unknown; avatars: unknown; rules: unknown; audio: unknown; scenes: unknown; texts: unknown;
  presets: { file: string; data: unknown }[];
};

export type Content = {
  characters: Character[]; microgames: Microgame[]; modifiers: Modifier[]; pranks: Prank[];
  categories: { id: string; label: string }[]; collectibles: Collectible[];
  achievements: Achievement[]; avatars: Avatar[]; rules: Rules; audio: AudioFile; scenes: Scenes; texts: Texts; presets: Preset[];
};

export type Issue = { level: "error" | "warning"; file: string; where: string; message: string };

/** Durée nécessaire et durée laissée par le chrono à la question la plus longue d'un micro-jeu, au tempo maximal. */
export type TimingRow = { id: string; mechanic: string; base: number; mult: number; available: number; needed: number; tightest: string };

export type Report = {
  ok: boolean;
  issues: Issue[];
  content: Content | null;
  timings: TimingRow[];
  capsules: { average: number; runs: number } | null;
  relations: { checked: number; unread: string[] };
};

import type { Achievement } from "../schemas/achievements.ts";
import type { AudioFile } from "../schemas/audio.ts";
import type { Chapter } from "../schemas/chapters.ts";
import type { Collectible } from "../schemas/collectibles.ts";
import type { MechanicId } from "../schemas/common.ts";
import type { Mechanic } from "../schemas/mechanics.ts";
import type { PhysicsFile } from "../schemas/physics.ts";

/** Fichiers tels que lus sur le disque, pas encore vérifiés. */
export type RawContent = { physics: unknown; collectibles: unknown; achievements: unknown; mechanics: unknown; audio: unknown; chapters: { file: string; data: unknown }[]; robot: unknown };

export type Content = { physics: PhysicsFile; chapters: Chapter[]; collectibles: Collectible[]; achievements: Achievement[]; mechanics: Mechanic[]; audio: AudioFile };

/** Mesures du robot de l'atelier (atelier/rapport-robot.json). Temps en images, 60 par seconde. */
export type RobotRoom = {
  print: string;
  variants: { id: string; frames: number | null; dashes: number; /** Ses touches (voir engine/replay.ts). */ keys: string }[];
  /** Un même enregistrement de touches rejoué dans les autres tirages : réussites / essais. */
  replays: { ok: number; total: number };
  /** Salle franchie si l'on retire la mécanique ? « unknown » : recherche arrêtée avant la fin. */
  without: Partial<Record<MechanicId, "crossed" | "blocked" | "unknown">>;
  /** Franchissable sans dash, tirage par tirage. */
  no_dash: boolean;
};
export type RobotBerry = { print: string; variants: { id: string; frames: number | null; keys: string }[] };
export type RobotReport = { rooms: Record<string, RobotRoom>; collectibles: Record<string, RobotBerry> };

export type Issue = { level: "error" | "warning"; file: string; where: string; message: string };
export type Report = { ok: boolean; issues: Issue[]; content: Content | null; robot: RobotReport | null; checks: number };

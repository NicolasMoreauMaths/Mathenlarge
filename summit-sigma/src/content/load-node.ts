// Lecture des banques JSON sur le disque (scripts et tests, jamais dans le navigateur).

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { RawContent } from "./types.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
export const DATA_DIR = join(ROOT, "src", "data");
export const ROBOT_FILE = join(ROOT, "atelier", "rapport-robot.json");

function readJson(path: string): unknown {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch (e) {
    throw new Error(`${path} : ${(e as Error).message}`);
  }
}

export function readRawContent(dir = DATA_DIR): RawContent {
  const chapters = join(dir, "chapters");
  return {
    physics: readJson(join(dir, "physics-presets.json")), collectibles: readJson(join(dir, "collectibles.json")),
    achievements: readJson(join(dir, "achievements.json")), mechanics: readJson(join(dir, "mechanics.json")), audio: readJson(join(dir, "audio.json")),
    chapters: readdirSync(chapters).filter((f) => f.endsWith(".json")).sort().map((f) => ({ file: `chapters/${f}`, data: readJson(join(chapters, f)) })),
    robot: existsSync(ROBOT_FILE) ? readJson(ROBOT_FILE) : null,
  };
}

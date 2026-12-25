// Lecture des banques JSON sur le disque (scripts et tests, jamais dans le navigateur).

import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { RawContent } from "./types.ts";

export const DATA_DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "data");

function readJson(path: string): unknown {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch (e) {
    throw new Error(`${path} : ${(e as Error).message}`);
  }
}

export function readRawContent(dir = DATA_DIR): RawContent {
  const one = (name: string) => readJson(join(dir, `${name}.json`));
  const presetDir = join(dir, "math-presets");
  return {
    characters: one("characters"), microgames: one("microgames"), modifiers: one("modifiers"), pranks: one("pranks"), collectibles: one("collectibles"),
    achievements: one("achievements"), avatars: one("avatars"), rules: one("rules"), audio: one("audio"), scenes: one("scenes"), texts: one("texts"),
    presets: readdirSync(presetDir).filter((f) => f.endsWith(".json")).sort().map((f) => ({ file: `math-presets/${f}`, data: readJson(join(presetDir, f)) })),
  };
}

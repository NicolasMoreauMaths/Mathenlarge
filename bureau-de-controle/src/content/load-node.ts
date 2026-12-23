// Lecture du contenu sur disque (scripts et tests uniquement — jamais dans le navigateur).

import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { RawContent } from "./types.ts";

export const DATA_DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "data");

export function readJson(path: string): unknown {
  const text = readFileSync(path, "utf8").replace(/^\uFEFF/, "");
  try {
    return JSON.parse(text);
  } catch (e) {
    throw new Error(`${path} : JSON illisible (${(e as Error).message})`);
  }
}

export function readRawContent(dataDir = DATA_DIR): RawContent {
  const bankDir = join(dataDir, "dossiers");
  const files = readdirSync(bankDir).filter((f) => f.endsWith(".json")).sort();
  return {
    faultCodes: readJson(join(dataDir, "fault-codes.json")),
    directives: readJson(join(dataDir, "directives.json")),
    texts: readJson(join(dataDir, "texts.json")),
    visitors: readJson(join(dataDir, "visitors.json")),
    household: readJson(join(dataDir, "household.json")),
    story: readJson(join(dataDir, "story.json")),
    achievements: readJson(join(dataDir, "achievements.json")),
    banks: files.map((file) => ({ file, data: readJson(join(bankDir, file)) })),
  };
}

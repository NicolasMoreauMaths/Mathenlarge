// Lecture du contenu sur le disque (scripts et tests seulement, jamais dans le navigateur).
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { RawContent } from "./validate.ts";

export const DATA = join(dirname(fileURLToPath(import.meta.url)), "..", "data");

function readJson(path: string): unknown {
  try { return JSON.parse(readFileSync(path, "utf8")); } catch (e) { throw new Error(`${path} : fichier JSON illisible (${(e as Error).message})`); }
}
export function loadContent(): RawContent {
  const files = readdirSync(join(DATA, "cases")).filter((f) => f.endsWith(".json")).sort();
  return { cases: files.map((f) => ({ file: `cases/${f}`, data: readJson(join(DATA, "cases", f)) })), achievements: readJson(join(DATA, "achievements.json")) };
}

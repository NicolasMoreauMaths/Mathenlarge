// Lecture des banques sur le disque (scripts et tests seulement, jamais dans le navigateur).
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { RawContent } from "./validate.ts";

export const DATA = join(dirname(fileURLToPath(import.meta.url)), "..", "data");

function readJson(path: string): unknown {
  try { return JSON.parse(readFileSync(path, "utf8")); } catch (e) { throw new Error(`${path} : fichier JSON illisible (${(e as Error).message})`); }
}
export function loadContent(dir = DATA): RawContent {
  const one = (name: string) => readJson(join(dir, name + ".json"));
  return {
    ingredients: one("ingredients"), recipes: one("recipes"), upgrades: one("upgrades"), events: one("events"), audits: one("audits"),
    achievements: one("achievements"), glossary: one("glossary"), rules: one("rules"), guide: one("guide"),
    staff: one("staff"), story: one("story"), decor: one("decor"), radio: one("radio"),
    scenarios: readdirSync(join(dir, "scenarios")).filter((f) => f.endsWith(".json")).sort().map((file) => ({ file, data: readJson(join(dir, "scenarios", file)) })),
  };
}

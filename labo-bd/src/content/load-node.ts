// Lecture des banques JSON sur le disque (scripts et tests, jamais dans le navigateur).
import { existsSync, readFileSync, readdirSync } from "node:fs";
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
  // Les esquisses ont leur propre dossier : chaque liste rejoint la grande scène qu'elle prépare.
  const withSketches = (f: string, arc: unknown): unknown => {
    const path = join(dir, "sketches", f); if (!existsSync(path)) return arc;
    const lists = readJson(path) as Record<string, unknown>, scenes = (arc as { scenes: { id: string }[] }).scenes, lost = Object.keys(lists).filter((id) => !scenes.some((s) => s.id === id));
    if (lost.length) throw new Error(`${path} : scène inconnue « ${lost.join(" », « ")} »`);
    return { ...(arc as object), scenes: scenes.map((s) => (lists[s.id] ? { ...s, sketches: lists[s.id] } : s)) };
  };
  const one = (name: string) => readJson(join(dir, `${name}.json`));
  return {
    palette: one("block-palette"), casting: one("heroes"), achievements: one("achievements"), rules: one("rules"), audio: one("audio"), guide: one("guide"), gags: one("gags"), opening: one("opening"), rewards: one("rewards"), studio: one("studio"),
    arcs: readdirSync(join(dir, "arcs")).filter((f) => f.endsWith(".json")).sort().map((f) => ({ file: `arcs/${f}`, data: withSketches(f, readJson(join(dir, "arcs", f))) })),
  };
}

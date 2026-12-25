import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { readContent } from "./load.ts";
import type { Content, Raw } from "./load.ts";

export function readRaw(): Raw {
  const dir = join(import.meta.dirname, "../data"), json = (f: string): unknown => JSON.parse(readFileSync(join(dir, f), "utf8"));
  return { physics: json("physics.json"), zones: json("zones.json"), story: json("histoire.json"), audio: json("audio.json"), music: json("musique.json"), sections: readdirSync(join(dir, "sections")).filter((f) => f.endsWith(".json")).sort().map((f) => json(`sections/${f}`)) };
}
export function contentOrThrow(): Content { const { content, problems } = readContent(readRaw()); if (!content) throw new Error(problems.join("\n")); return content; }

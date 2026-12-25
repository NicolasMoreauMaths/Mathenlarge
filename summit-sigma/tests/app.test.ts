// Données de l'interface : chaque chapitre a son décor, chaque image citée existe, aucune touche ne sert deux fois.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { readRawContent } from "../src/content/load-node.ts";
import { validateContent } from "../src/content/validate.ts";
const root = join(import.meta.dirname, ".."), read = (f: string) => JSON.parse(readFileSync(join(root, "src/data", f), "utf8"));
const art = read("art.json"), decors = read("decors.json"), controls = read("controls.json"), content = validateContent(readRawContent()).content!;

test("décors : un par chapitre, avec des images qui existent", () => {
  const text = JSON.stringify(decors);
  for (const c of content.chapters) assert.ok(text.includes(`"${c.id}"`), c.id);
  for (const list of Object.values(art.layers) as { file: string }[][]) for (const l of list) assert.ok(existsSync(join(root, "public/images", l.file)), l.file);
  for (const coat of ["renard", "bleu", "dore"]) for (const pose of ["idle", "run", "jump", "climb", "crouch", "hurt"]) assert.ok(art.sprites[`${coat}-${pose}`]?.length, `${coat}-${pose}`);
  for (const p of ["piece-argent", "piece-or", "piece-sigma", "cerise", "cristal"]) assert.ok(art.sprites[p], p);
});
test("commandes : une touche physique ne fait qu'une chose", () => {
  const seen = new Set<string>();
  for (const a of controls.actions) for (const k of a.codes) { assert.ok(!seen.has(k), k); seen.add(k); }
  assert.ok(seen.size > 9);
});

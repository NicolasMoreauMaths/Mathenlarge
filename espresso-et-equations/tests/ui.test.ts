// L'interface : images présentes, page à jour, et aucune donnée métier recopiée dans src/ui.
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { loadContent } from "../src/content/load.ts";
import { validateContent } from "../src/content/validate.ts";
import { buildGame, neededFiles } from "../src/scripts/build.ts";

const GAME = join(import.meta.dirname, ".."), UI = join(GAME, "src", "ui"), content = validateContent(loadContent()).content!;
const sources = readdirSync(UI).filter((f) => f.endsWith(".ts") && !f.endsWith(".d.ts")).map((f) => ({ f, text: readFileSync(join(UI, f), "utf8") }));

test("chaque article, évènement, décor, personnage et humeur a son image, et chaque bruit et station son fichier", () => {
  assert.deepEqual(neededFiles(content).filter((f) => !existsSync(join(GAME, f))), []);
});
test("chaque image nommée dans le code ou les styles existe", () => {
  const names = sources.flatMap(({ text }) => [...text.matchAll(/(?:pic\(|icon: |open\()"([a-z][\w-]*)"/g)].filter((m) => !m[1]!.endsWith("-")).map((m) => `images/objets/${m[1]}.webp`));
  const faces = sources.flatMap(({ text }) => [...text.matchAll(/portrait\("([\w-]+)"/g)].map((m) => `images/gens/${m[1]}.webp`));
  const css = [...readFileSync(join(UI, "styles.css"), "utf8").matchAll(/url\((images\/[^)]+)\)/g)].map((m) => m[1]!);
  const layers = Object.keys((JSON.parse(readFileSync(join(UI, "salle.json"), "utf8")) as { layers: object }).layers).map((n) => `images/salle/${n}.webp`);
  assert.ok(names.length > 20 && css.length > 10);
  assert.deepEqual([...new Set([...names, ...faces, ...css, ...layers])].filter((f) => !existsSync(join(GAME, f))), []);
});
test("la page publiée correspond aux sources (sinon : npm run build)", async () => {
  for (const [name, text] of Object.entries(await buildGame())) assert.equal(readFileSync(join(GAME, name), "utf8") === text, true, `${name} n'est plus à jour`);
});
test("tout ce que le service worker met en cache existe, avec des chemins relatifs", () => {
  const files = JSON.parse(/const FILES = (\[.*\]);/.exec(readFileSync(join(GAME, "sw.js"), "utf8"))![1]!) as string[];
  assert.ok(files.every((f) => f.startsWith("./"))); assert.deepEqual(files.filter((f) => !existsSync(join(GAME, f))), []);
});
test("l'interface ne contient ni prix, ni coût, ni règle du jeu", () => {
  // Les identifiants décoratifs (couverture d'un scénario, client de passage, météo dessinée) et les noms d'effets à traduire sont permis ; pas les champs des formules.
  const banned = /\b(elasticit|suggested_price|base_cost|prep_time_sec|appeal_weight\s*[*+/-]|fixed_costs\.\w+\s*[*+/-]|pack_price|shelf_life(?!_days:)|Math\.exp|Math\.pow)/;
  for (const { f, text } of sources) assert.doesNotMatch(text, banned, f);
});

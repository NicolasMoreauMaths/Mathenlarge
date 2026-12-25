import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { missingImages, validContent } from "../src/content/load.ts";
import { buildPage, PAGE } from "../src/scripts/build.ts";

const content = validContent(), SRC = join(import.meta.dirname, "..", "src"), UI = join(SRC, "ui");
const files = (readdirSync(UI, { recursive: true }) as string[]).filter((f) => f.endsWith(".ts") && !f.endsWith(".d.ts")).map((f) => ({ name: f, code: readFileSync(join(UI, f), "utf8") }));
const code = files.map((f) => f.code).join("\n"), page = readFileSync(join(UI, "page.html"), "utf8");
/** Le code sans ses commentaires */
const bare = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`])\/\/.*$/gm, "$1");

test("chaque texte de texts.json est utilisé par l'interface", () => {
  const literal = new Set([...code.matchAll(/["'`]([a-z]+\.[A-Za-z0-9_]+)["'`]/g), ...page.matchAll(/\{\{([^}]+)\}\}/g)].map((m) => m[1]!));
  // Clés composées, comme T(`help.${k}_text`) : on vérifie que la forme correspond
  const shapes = [...code.matchAll(/`([a-z]+\.[A-Za-z0-9_]*)\$\{[^}]+\}([A-Za-z0-9_]*)`/g)].map((m) => new RegExp(`^${m[1]!.replace(".", "\\.")}[A-Za-z0-9_]+${m[2]}$`));
  const unused = Object.keys(content.texts).filter((k) => !literal.has(k) && !shapes.some((s) => s.test(k)));
  assert.deepEqual(unused, []);
});

test("les fragments demandés par la page existent dans texts.json", () => {
  for (const [, key] of page.matchAll(/\{\{([^}]+)\}\}/g)) assert.ok(content.texts[key!], key);
});

test("aucun texte français n'est écrit dans le code de l'interface ou du moteur", () => {
  const engine = (readdirSync(join(SRC, "engine")) as string[]).map((f) => ({ name: "engine/" + f, code: readFileSync(join(SRC, "engine", f), "utf8") }));
  for (const f of [...files, ...engine]) {
    const strings = [...bare(f.code).replace(/new Error\([^\n]*/g, "").matchAll(/"((?:[^"\\\n]|\\.)*)"/g)].map((m) => m[1]!);
    const words = strings.filter((s) => /[A-Za-zÀ-ÿ]{2,}[’' ][a-zà-ÿ]{2,}.*[à-ÿ]|^[A-ZÀ-Ý][a-zà-ÿ]{2,} [a-zà-ÿ]{2,}/.test(s));
    assert.deepEqual(words, [], f.name);
  }
});

test("aucun identifiant ni nom d'une enquête n'apparaît dans le code", () => {
  const all = files.map((f) => f.code).join("\n") + (readdirSync(join(SRC, "engine")) as string[]).map((f) => readFileSync(join(SRC, "engine", f), "utf8")).join("\n");
  for (const c of content.cases) for (const id of [c.id, ...c.suspects.flatMap((s) => [s.id, s.name, ...s.statements.map((x) => x.id)]), ...c.clues.map((x) => x.id), ...c.items.map((x) => x.id), ...c.rooms.flatMap((r) => [r.name.length > 5 ? r.name : c.id, ...r.objects.map((o) => (o.id.includes("_") ? o.id : c.id))])])
    assert.ok(!all.includes(`"${id}"`), id);
  for (const a of content.achievements) assert.ok(!all.includes(`"${a.id}"`), a.id);
});

test("la page construite est à jour (sinon : npm run build)", async () => {
  assert.ok(existsSync(PAGE), "dossier-404/index.html est absent");
  assert.ok((await buildPage()) === readFileSync(PAGE, "utf8"), "index.html ne correspond plus aux sources : lancer npm run build");
});

// Seule exception : le curseur choisi par l'élève dans « Ma déco ». Sans lui, le jeu marche pareil.
test("la page est autonome : ni script, ni style, ni police, ni image venus d'ailleurs", () => {
  const html = readFileSync(PAGE, "utf8"), markup = html.replace('<script src="../curseur.js" defer></script>', "").replace('<script src="../xp-ateliers.js"></script>', "").replace('<script src="../son-au-lancement.js"></script>', "").replace(/<script>[\s\S]*<\/script>/, "").replace(/<style>[\s\S]*<\/style>/, "");
  assert.doesNotMatch(markup, /<(script|link|img|iframe)[^>]+(src|href)="(?!data:)/);
  const css = html.match(/<style>[\s\S]*<\/style>/)![0];
  assert.doesNotMatch(css, /@import|url\((?!["']?data:)/);
  assert.doesNotMatch(html, /[^.\w]fetch\(|XMLHttpRequest|sendBeacon/);
});

test("les images sont à côté de la page, toutes utiles et assez légères", () => {
  assert.deepEqual(missingImages(content.sprites), []);
  const DIR = join(PAGE, "..", "images"), found = (readdirSync(DIR, { recursive: true }) as string[]).filter((f) => f.endsWith(".webp"));
  const souvenirs = new Set(content.career.office.souvenirs.map((s) => `vignettes/${s.kind}-${s.w}x${s.h}.webp`));
  for (const v of souvenirs) assert.ok(found.includes(v), `${v} manque : lancer atelier/vignettes.py`);
  const { objects, textures, figures } = content.sprites, known = souvenirs.size + Object.values(objects).flatMap((s) => Object.keys(s)).length + Object.keys(textures).length + figures.length * 4;
  assert.equal(found.length, known, "des images ne sont pas dans sprites.json");
  assert.ok(found.reduce((n, f) => n + statSync(join(DIR, f)).size, 0) < 14e6, "le dossier images dépasse 14 Mo");
});

test("les solutions ne se lisent pas en clair dans la page", () => {
  const html = readFileSync(PAGE, "utf8");
  for (const c of content.cases) assert.ok(!html.includes(c.solution.final_explanation.slice(0, 40)), c.id);
});

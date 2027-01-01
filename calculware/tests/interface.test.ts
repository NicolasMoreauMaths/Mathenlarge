// L'interface sans navigateur : dessins, textes et page construite.
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { missingArt } from "../src/content/check-art.ts";
import { readDrawings, readFrames, renderGame } from "../src/scripts/build.ts";
import type { Drawings } from "../src/scripts/build.ts";
import { paint } from "../src/styles/appliquer.ts";
import { STYLES } from "../src/styles/index.ts";
import type { ByDevice } from "../src/schemas/common.ts";
import { handheld } from "../src/ui/tilt.ts";
import { content } from "./bot.ts";

const ROOT = join(import.meta.dirname, ".."), UI = join(ROOT, "src", "ui");
const sources = (readdirSync(UI, { recursive: true }) as string[]).filter((f) => f.endsWith(".ts")).map((f) => [f, readFileSync(join(UI, f), "utf8")] as const);
const code = sources.map(([, s]) => s).join("\n");
const drawings = readDrawings();

test("chaque dessin cité par les données existe, ainsi que chaque humeur", () => {
  assert.deepEqual(missingArt(content, Object.keys(drawings), Object.fromEntries(Object.entries(readFrames()).map(([k, v]) => [k, Object.keys(v)]))), []);
});

test("chaque dessin cité par le code existe", () => {
  const used = [...code.matchAll(/(?:icon|drawing)\("([a-z0-9-]+)"/g), ...code.matchAll(/art: "([a-z0-9-]+)"/g)].map((m) => m[1]!);
  assert.ok(used.length > 15);
  assert.deepEqual([...new Set(used)].filter((a) => !(a in drawings)), []);
});

test("textes : tout ce que le code demande existe, et rien ne traîne", () => {
  const { ui } = content.texts;
  const quoted = new Set([...code.matchAll(/"([a-z_]+\.[a-z0-9_]+)"/g)].map((m) => m[1]!));
  const asked = [...code.matchAll(/\bt\("([^"]+)"/g)].map((m) => m[1]!);
  assert.deepEqual([...new Set(asked)].filter((k) => !(k in ui)), []);
  // Clés composées : t(`end.${…}`).
  const prefixes = [...code.matchAll(/`([a-z_]+(?:\.[a-z_]*)*)\$\{/g)].map((m) => m[1]!).filter((p) => p.includes("."));
  assert.deepEqual(Object.keys(ui).filter((k) => !quoted.has(k) && !prefixes.some((p) => k.startsWith(p))), []);
  for (const m of ["cut_bar", "slider_match", "angle_dial", "click_target", "drag_sort", "keypad_fast"]) assert.ok(ui[`gesture.${m}`], m);
  for (const o of ["won", "lost", "done", "quit"]) assert.ok(ui[`end.${o}`], o);
});

test("le code de l'interface ne contient ni nom, ni réplique, ni question", () => {
  const lines = content.characters.flatMap((c) => [c.name, c.motto, c.intro_verb, ...Object.values(c.reactions).flat()]);
  const spoken = [...lines, ...content.collectibles.map((c) => c.name), ...content.modifiers.map((m) => m.label), ...content.microgames.flatMap((m) => [m.name, m.verb_call, m.prompt])];
  const ids = [...content.characters, ...content.microgames, ...content.modifiers, ...content.collectibles, ...content.presets].map((x) => `"${x.id}"`);
  assert.deepEqual([...spoken, ...ids].filter((s) => s.length > 5 && !(s.slice(1, -1) in drawings) && code.includes(s)), []);
});

test("la physique ne prend pas un nom de style déjà utilisé ailleurs", () => {
  // Un même nom dans deux feuilles et le style de l'une abîme l'autre : le plateau à bille avait décalé celui des étiquettes.
  const heads = (css: string) => new Set([...css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{};]*)\{/g)].flatMap((m) => m[1]!.split(/,(?![^(]*\))/)).flatMap((s) => s.trim().match(/^\.[\w-]+/)?.[0] ?? []));
  const sheets = readdirSync(UI).filter((f) => f.endsWith(".css")), mine = heads(readFileSync(join(UI, "physique.css"), "utf8"));
  const others = new Set(sheets.filter((f) => f !== "physique.css").flatMap((f) => [...heads(readFileSync(join(UI, f), "utf8"))]));
  // Communs exprès : la page de jeu, ses états et la main de démonstration.
  const shared = [".play", ".calm", ".mirror", ".demo"];
  assert.ok(mine.size > 30 && others.size > 200);
  assert.deepEqual([...mine].filter((c) => others.has(c) && !shared.includes(c)), []);
});

test("les fichiers livrés sont à jour, autonomes, avec leurs icônes", async () => {
  const files = await renderGame();
  for (const [f, text] of Object.entries(files)) {
    assert.equal(readFileSync(join(ROOT, f), "utf8") === text, true, `${f} n'est plus à jour : lancer « npm run build »`);
    assert.doesNotMatch(text, /<(?:script|link|img)[^>]+(?:src|href)=\\?"https?:/, `${f} : ressource chargée depuis internet`);
    assert.doesNotMatch(text, /url\(\\?["']?https?:/, f);
  }
  const manifest = JSON.parse(files["manifest.webmanifest"]!) as { icons: { src: string }[] };
  for (const i of manifest.icons) assert.ok(existsSync(join(ROOT, i.src)), i.src);
});

test("chaque style a tous les dessins, toutes les humeurs, toutes les tenues, son nom et son aperçu", () => {
  const read = (id: string) => { const PM = {} as { dessins: Drawings }; new Function("PM", readFileSync(join(ROOT, "styles", `${id}.dessins.js`), "utf8"))(PM); return PM.dessins; };
  for (const id of STYLES) {
    const { art, cast } = read(id);
    assert.deepEqual(Object.keys(art).sort(), Object.keys(drawings).sort(), id);
    assert.deepEqual(Object.keys(art).filter((k) => !art[k]), [], id);
    for (const [c, layers] of Object.entries(readFrames())) assert.deepEqual(Object.keys(cast[c]!), Object.keys(layers), `${id} : ${c}`);
    assert.ok(content.texts.ui[`set.style_${id}`], id);
    assert.ok(existsSync(join(ROOT, "styles", `apercu-${id}.webp`)), id);
    if (id === "original") continue; // ses tenues sont peintes dans le navigateur
    for (const c of content.characters) for (const o of c.friend.outfits) {
      const worn = Object.values(cast[c.id]!).flatMap((l) => l.outfits?.[o.id] ?? []);
      assert.ok(worn.length > 0 && worn.every((f) => existsSync(join(ROOT, f))), `${id} : ${c.id}, ${o.id}`);
    }
  }
});

test("un style ne change que des couleurs : mêmes textes, mêmes questions, mêmes règles", () => {
  const plain = (x: unknown) => JSON.stringify(x).replace(/#[0-9A-Fa-f]{6}/g, "#");
  const { characters, scenes, avatars } = content;
  for (const id of STYLES) assert.equal(plain(paint(id, content)), plain({ characters, scenes, avatars }), id);
});

test("à la souris, aucune consigne ne parle de doigt, de téléphone ni de secousse", () => {
  const mouse = (x: ByDevice) => (typeof x === "string" ? x : x.mouse);
  const { ui, tutorial } = content.texts;
  // Les seuls textes qui en parlent ne s'affichent qu'une fois les capteurs d'un téléphone vraiment en marche.
  const sensors = ["set.tilt", "set.tilt_help", "set.tilt_no", "gesture.tilt", "gesture.shake_too", "gesture.shake_off"];
  const said = [...content.microgames.flatMap((m) => [m.gesture_hint, m.reverse?.gesture_hint ?? ""]), ...content.pranks.map((p) => p.description), ...tutorial.map((s) => s.text), ...Object.entries(ui).filter(([k]) => !sensors.includes(k)).map(([, v]) => v)].map(mouse);
  assert.deepEqual(said.filter((s) => /doigt|téléphone|secou|penche/i.test(s)), []);
  assert.deepEqual(content.microgames.map((m) => m.verb_call).filter((v) => /SECOU|PENCH|SHAKE/.test(v)), []);
});

test("bouger l'appareil : proposé sur téléphone et tablette, jamais sur un ordinateur, même tactile", () => {
  const PHONES: [string, number][] = [["Mozilla/5.0 (Linux; Android 15; Pixel 9) Chrome/140 Mobile Safari/537.36", 5], ["Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)", 5], ["Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Version/18 Safari/605", 5]];
  const COMPUTERS: [string, number][] = [["Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140", 10], ["Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Version/18 Safari/605", 0], ["Mozilla/5.0 (X11; CrOS x86_64 15000) Chrome/140", 10], ["Mozilla/5.0 (X11; Linux x86_64) Firefox/140", 0]];
  for (const [agent, points] of PHONES) assert.equal(handheld(agent, points), true, agent);
  for (const [agent, points] of COMPUTERS) assert.equal(handheld(agent, points), false, agent);
});

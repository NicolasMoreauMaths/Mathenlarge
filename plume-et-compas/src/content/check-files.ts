// Vérifications qui demandent le disque (scripts uniquement) : chaque son
// cité par audio.json existe, aucun fichier son ne traîne sans être cité,
// chaque dessin cité par les données existe.

import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import type { Content, Issue } from "./types.ts";

/** Les dessins cités par les données : [nom du dessin, qui le cite]. */
export function citedDrawings(c: Content): [string, string][] {
  const settings = c.ui.settings.groups.flatMap((g) => g.items);
  return [
    ...Object.values(c.cards).map((x): [string, string] => [x.art, `carte ${x.id}`]),
    ...c.decks.flatMap((x): [string, string][] => [[x.icon, `deck ${x.id}`], [x.hero, `deck ${x.id}`]]),
    ...Object.values(c.relics).map((x): [string, string] => [x.art, `objet ${x.id}`]),
    ...Object.values(c.statuses).map((x): [string, string] => [x.icon, `état ${x.id}`]),
    ...Object.values(c.enemies).map((x): [string, string] => [x.art, `ennemi ${x.id}`]),
    ...Object.values(c.events).map((x): [string, string] => [x.art, `événement ${x.id}`]),
    ...c.rules.themes.map((x): [string, string] => [x.icon, `thème ${x.id}`]),
    ...c.texts.help.map((x): [string, string] => [x.icon, `aide « ${x.title} »`]),
    ...c.achievements.map((x): [string, string] => [x.icon, `succès ${x.id}`]),
    ...Object.values(c.supplies).map((x): [string, string] => [x.art, `objet à usage unique ${x.id}`]),
    [c.rereads.gentle.icon, "coup de pouce"],
    ...c.rereads.levels.map((x): [string, string] => [x.icon, `relecture ${x.id}`]),
    ...c.daily.modifiers.map((x): [string, string] => [x.icon, `modificateur ${x.id}`]),
    [c.daily.stamp.art.done, "tampon du jour"], [c.daily.stamp.art.won, "cachet de cire"],
    ...c.daily.milestones.map((x): [string, string] => [x.stamp, `tampon spécial ${x.achievement}`]),
    ...Object.values(c.ui.stamps.tools).map((x): [string, string] => [x, "outil du carnet de tampons"]),
    ...settings.flatMap((x): [string, string][] => (x.icon ? [[x.icon, `réglage ${x.id}`]] : [])),
  ];
}

/** `root` : dossier du jeu (celui de index.html). `drawings` : noms des dessins disponibles. */
export function checkFiles(c: Content, root: string, drawings: ReadonlySet<string>): Issue[] {
  const issues: Issue[] = [];
  const dir = join(root, c.audio.folder);
  const cited = new Map<string, string>();
  for (const s of c.audio.sounds) for (const f of s.files) cited.set(f, `bruitage ${s.id}`);
  for (const m of c.audio.music) cited.set(m.file, `musique ${m.id}`);
  for (const [file, who] of cited) {
    const path = join(dir, file);
    if (!existsSync(path)) issues.push({ level: "error", file: "audio.json", where: who, message: `fichier introuvable : ${c.audio.folder}/${file}` });
    else if (statSync(path).size > 2_500_000) issues.push({ level: "warning", file: "audio.json", where: who, message: `fichier lourd (${Math.round(statSync(path).size / 1024)} Ko) : pense aux téléphones` });
  }
  if (existsSync(dir)) {
    for (const f of readdirSync(dir)) if (!cited.has(f)) issues.push({ level: "warning", file: c.audio.folder, where: f, message: "fichier cité par aucun son d'audio.json" });
  }
  for (const [id, who] of citedDrawings(c)) {
    if (!drawings.has(id)) issues.push({ level: "warning", file: "dessins", where: who, message: `dessin manquant : « ${id} » (ajouter src/assets/icons/${id}.svg)` });
  }
  return issues;
}

export function drawingNames(assets: string): Set<string> {
  const out = new Set<string>();
  for (const sub of ["enemies", "icons"]) {
    const dir = join(assets, sub);
    if (existsSync(dir)) for (const f of readdirSync(dir)) if (f.endsWith(".svg")) out.add(f.replace(/\.svg$/, ""));
  }
  return out;
}

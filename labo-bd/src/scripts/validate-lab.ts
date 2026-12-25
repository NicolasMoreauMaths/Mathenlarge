// Vérifie tout le contenu de Labo BD : Code-Héros, et joue vraiment chaque scène dans le bac à sable.
//
//   node src/scripts/validate-lab.ts             rapport lisible
//   node src/scripts/validate-lab.ts --details   ajoute la liste des scènes
//   node src/scripts/validate-lab.ts --json      rapport en JSON
//   node src/scripts/validate-lab.ts --data <dossier>
//
// Code de sortie : 0 si tout va bien, 1 s'il y a au moins une erreur.

import { DATA_DIR, readRawContent } from "../content/load-node.ts";
import type { Issue, Report } from "../content/types.ts";
import { validateContent } from "../content/validate.ts";

const args = process.argv.slice(2);
const json = args.includes("--json"), details = args.includes("--details");
const dataDir = args.includes("--data") ? args[args.indexOf("--data") + 1] : DATA_DIR;

const paint = (code: string) => (s: string) => (process.stdout.isTTY && !json ? `\x1b[${code}m${s}\x1b[0m` : s);
const red = paint("31"), yellow = paint("33"), green = paint("32"), bold = paint("1");

function printIssues(title: string, list: Issue[], tint: (s: string) => string): void {
  if (!list.length) return;
  console.log("\n" + bold(tint(`${title} (${list.length})`)));
  for (const file of new Set(list.map((i) => i.file))) {
    console.log("  " + bold(file));
    for (const i of list.filter((x) => x.file === file)) console.log(`    • ${i.where} : ${i.message}`);
  }
}

function printStats(r: Report): void {
  const c = r.content;
  if (!c) return;
  const scenes = c.arcs.flatMap((a) => a.scenes), count = <T>(list: T[], f: (x: T) => number) => list.reduce((n, x) => n + f(x), 0);
  console.log(`  ${c.casting.heroes.length} héros · ${c.casting.cast.length} autres personnages · ${c.achievements.length} succès · ${c.rules.backdrops.length} décors`);
  console.log(`  ${c.audio.themes.length} morceaux · ${c.audio.jingles.length} jingles · ${c.audio.sfx.length} bruitages · ${c.audio.ambiences.length} ambiances`);
  console.log("\n" + bold("Familles de blocs"));
  for (const f of c.palette.families) {
    const own = c.palette.blocks.filter((b) => b.family === f.id);
    console.log(`  ${f.name.padEnd(24)} ${String(own.length).padStart(2)} blocs`);
  }
  console.log(`  ${"total".padEnd(24)} ${String(c.palette.blocks.length).padStart(2)} blocs`);
  console.log("\n" + bold("Arcs") + "            scènes  enquête  création  sabotage  indices  énigmes  essais  cases BD");
  const row = (name: string, s: typeof scenes, finale: number) => console.log("  " + name.padEnd(16) + [
    s.length, ...["enquête", "création", "sabotage"].map((k) => s.filter((x) => x.kind === k).length),
    count(s, (x) => x.escape_clues.length), s.length, count(s, (x) => x.validation_rules.cases.length), count(s, (x) => x.comic_panels.length) + finale,
  ].map((n, i) => String(n).padStart([5, 8, 9, 9, 9, 8, 7, 9][i]!)).join(""));
  for (const a of c.arcs) row(`${a.level} ${a.title}`, a.scenes, a.finale_panels.length);
  row("total", scenes, count(c.arcs, (a) => a.finale_panels.length));
  if (details) for (const a of c.arcs) {
    console.log("\n" + bold(`${a.level} — ${a.title}`));
    for (const s of a.scenes) console.log(`  ${s.title.padEnd(34)} ${s.kind.padEnd(9)} ${String(s.par_block_count).padStart(2)} blocs   ${s.notions.join(" · ")}`);
  }
}

let report: Report;
try {
  report = validateContent(readRawContent(dataDir));
} catch (e) {
  console.error(red("Lecture impossible : " + (e as Error).message));
  process.exit(1);
}
const errors = report.issues.filter((i) => i.level === "error"), warnings = report.issues.filter((i) => i.level === "warning");
if (json) console.log(JSON.stringify({ ok: report.ok, errors, warnings }, null, 2));
else {
  console.log(bold("Labo BD : Code-Héros — vérification du contenu"));
  printStats(report);
  printIssues("Erreurs", errors, red);
  printIssues("Avertissements", warnings, yellow);
  console.log("");
  if (!report.ok) console.log(red(bold(`✗ Contenu invalide : ${errors.length} erreur(s), ${warnings.length} avertissement(s).`)));
  else console.log(green(bold(`✓ Contenu valide : aucune erreur, ${warnings.length} avertissement(s).`)));
}
process.exit(report.ok ? 0 : 1);

// Vérifie l'intégrité de tout le contenu du jeu (banques d'exercices, cartes,
// reliques, ennemis, événements, réglages).
//
//   node src/scripts/validate-banks.ts            rapport lisible
//   node src/scripts/validate-banks.ts --strict   les avertissements font aussi échouer
//   node src/scripts/validate-banks.ts --json     rapport en JSON
//   node src/scripts/validate-banks.ts --data <dossier>
//
// Code de sortie : 0 si tout va bien, 1 sinon.

import { join } from "node:path";
import { checkFiles, drawingNames } from "../content/check-files.ts";
import { DATA_DIR, readRawContent } from "../content/load-node.ts";
import type { Issue, ValidationReport } from "../content/types.ts";
import { MODELS } from "../models/index.ts";
import { checkModels, validateContent } from "../content/validate.ts";

const args = process.argv.slice(2);
const flag = (name: string) => args.includes(name);
const option = (name: string) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };

const color = process.stdout.isTTY && !flag("--json");
const paint = (code: string, s: string) => (color ? `\x1b[${code}m${s}\x1b[0m` : s);
const red = (s: string) => paint("31", s), yellow = (s: string) => paint("33", s), green = (s: string) => paint("32", s);
const bold = (s: string) => paint("1", s), dim = (s: string) => paint("2", s);

function printIssues(title: string, list: Issue[], tint: (s: string) => string) {
  if (!list.length) return;
  console.log("\n" + bold(tint(`${title} (${list.length})`)));
  const byFile = new Map<string, Issue[]>();
  for (const i of list) byFile.set(i.file, [...(byFile.get(i.file) ?? []), i]);
  for (const [file, items] of byFile) {
    console.log("  " + bold(file));
    for (const i of items) console.log(`    ${tint("•")} ${i.where} : ${i.message}`);
  }
}

function printCoverage(report: ValidationReport) {
  const cov = report.stats.coverage;
  const rows = Object.entries(cov).flatMap(([theme, byLevel]) => Object.entries(byLevel).map(([level, row]) => ({ theme, level, row })));
  if (!rows.length) return;
  rows.sort((a, b) => a.level.localeCompare(b.level) * -1 || a.theme.localeCompare(b.theme));
  console.log("\n" + bold("Couverture des banques (nombre d'exercices par difficulté)"));
  console.log(dim("  thème              niveau   d1   d2   d3   d4   d5   total"));
  for (const { theme, level, row } of rows) {
    const cells = row.map((n) => String(n).padStart(4)).join(" ");
    const total = row.reduce((a, b) => a + b, 0);
    console.log(`  ${theme.padEnd(18)} ${level.padEnd(6)} ${cells}   ${String(total).padStart(5)}`);
  }
}

let report: ValidationReport;
try {
  report = validateContent(readRawContent(option("--data") ?? DATA_DIR), option("--data") ? [] : MODELS);
} catch (e) {
  console.error(red("Lecture impossible : " + (e as Error).message));
  process.exit(1);
}

// Sons et dessins sur le disque (seulement pour le vrai jeu, pas pour un dossier de données passé avec --data).
if (report.content && !option("--data")) {
  const root = join(DATA_DIR, "..", "..");
  report.issues.push(...checkFiles(report.content, root, drawingNames(join(root, "src", "assets"))));
  report.issues.push(...checkModels(report.content.models, report.content.rules.themes.map((t) => t.id), 20));
  report.ok = !report.issues.some((i) => i.level === "error");
}

const errors = report.issues.filter((i) => i.level === "error");
const warnings = report.issues.filter((i) => i.level === "warning");
const failed = errors.length > 0 || (flag("--strict") && warnings.length > 0);

if (flag("--json")) {
  console.log(JSON.stringify({ ok: !failed, errors, warnings, stats: report.stats }, null, 2));
} else {
  const s = report.stats;
  console.log(bold("Plume & Compas — vérification du contenu"));
  console.log(`  ${s.decks} decks · ${s.cards} cartes · ${s.relics} reliques · ${s.statuses} états · ${s.enemies} ennemis (${s.encounters} rencontres) · ${s.events} événements`);
  console.log(`  ${s.achievements} succès · ${s.sounds} sons · ${s.banks} banque(s) d'exercices · ${s.exercises} exercices · ${s.models} modèles de questions`);
  printCoverage(report);
  printIssues("Erreurs", errors, red);
  printIssues("Avertissements", warnings, yellow);
  console.log("");
  if (failed) console.log(red(bold(`✗ Contenu invalide : ${errors.length} erreur(s), ${warnings.length} avertissement(s).`)));
  else if (warnings.length) console.log(yellow(bold(`✓ Contenu valide, avec ${warnings.length} avertissement(s).`)));
  else console.log(green(bold("✓ Contenu valide : aucune erreur, aucun avertissement.")));
}
process.exit(failed ? 1 : 0);

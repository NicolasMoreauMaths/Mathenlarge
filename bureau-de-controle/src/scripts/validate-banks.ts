// Vérifie l'intégrité de tout le contenu du jeu (codes d'erreur, directives, dossiers).
//
//   node src/scripts/validate-banks.ts            rapport lisible
//   node src/scripts/validate-banks.ts --strict   les avertissements font aussi échouer
//   node src/scripts/validate-banks.ts --json     rapport en JSON
//   node src/scripts/validate-banks.ts --data <dossier>
//
// Code de sortie : 0 si tout va bien, 1 sinon.

import { parseArgs } from "node:util";
import type { Stock } from "../content/coverage.ts";
import { DATA_DIR, readRawContent } from "../content/load-node.ts";
import type { Issue, ValidationReport } from "../content/types.ts";
import { validateContent } from "../content/validate.ts";
import { LEVELS } from "../schemas/common.ts";

const { values: options } = parseArgs({
  options: { strict: { type: "boolean" }, json: { type: "boolean" }, data: { type: "string" } },
});

const color = process.stdout.isTTY && !options.json;
const paint = (code: string) => (s: string) => (color ? `\x1b[${code}m${s}\x1b[0m` : s);
const red = paint("31"), yellow = paint("33"), green = paint("32"), bold = paint("1"), dim = paint("2");

function printIssues(title: string, list: Issue[], tint: (s: string) => string) {
  if (!list.length) return;
  console.log("\n" + bold(tint(`${title} (${list.length})`)));
  for (const file of new Set(list.map((i) => i.file))) {
    console.log("  " + bold(file));
    for (const i of list) if (i.file === file) console.log(`    ${tint("•")} ${i.where} : ${i.message}`);
  }
}

function printCoverage({ coverage }: ValidationReport["stats"]) {
  if (!coverage.length) return;
  const cell = (s: Stock) => `${s.valid} / ${s.invalid} ${s.enough ? "✓" : "–"}`.padEnd(12);
  console.log("\n" + bold("Copies disponibles par jour (valides / invalides)"));
  console.log(dim(`  jour  quota  ${"tous".padEnd(12)}${LEVELS.map((l) => l.padEnd(12)).join("")}`));
  for (const c of coverage) {
    console.log(`  ${String(c.day).padStart(4)}  ${String(c.dossier_count).padStart(5)}  ${cell(c.all)}${LEVELS.map((l) => cell(c.byLevel[l])).join("")}`);
  }
  console.log(dim("  ✓ : de quoi remplir la journée ; – : pas assez avec ce seul niveau"));
}

let report: ValidationReport;
try {
  report = validateContent(readRawContent(options.data ?? DATA_DIR));
} catch (e) {
  console.error(red("Lecture impossible : " + (e as Error).message));
  process.exit(1);
}

const errors = report.issues.filter((i) => i.level === "error");
const warnings = report.issues.filter((i) => i.level === "warning");
const failed = errors.length > 0 || (options.strict === true && warnings.length > 0);
const s = report.stats;

if (options.json) {
  console.log(JSON.stringify({ ok: !failed, errors, warnings, stats: s }, null, 2));
} else {
  console.log(bold("Bureau de Contrôle des Maths — vérification du contenu"));
  console.log(`  ${s.faultCodes} codes · ${s.days} jour(s) · ${s.banks} banque(s) · ${s.dossiers} dossiers (${s.valid} valides, ${s.invalid} invalides)`);
  console.log(`  Erreurs présentes : ${Object.entries(s.byCode).map(([c, n]) => `${c} × ${n}`).join(", ") || "aucune"}`);
  if (s.idleCodes.length) console.log(`  Codes qu'aucun jour ne vérifie encore : ${s.idleCodes.join(", ")}`);
  printCoverage(s);
  printIssues("Erreurs", errors, red);
  printIssues("Avertissements", warnings, yellow);
  console.log("");
  if (failed) console.log(red(bold(`✗ Contenu invalide : ${errors.length} erreur(s), ${warnings.length} avertissement(s).`)));
  else console.log(green(bold(`✓ Contenu valide : aucune erreur, ${warnings.length ? `${warnings.length} avertissement(s)` : "aucun avertissement"}.`)));
}
process.exit(failed ? 1 : 0);

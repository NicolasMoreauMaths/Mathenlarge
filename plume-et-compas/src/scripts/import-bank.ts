// Outil enseignant : importer, fusionner, exporter une banque d'exercices.
//
//   node src/scripts/import-bank.ts template [--format csv|json] [--theme T] [--level N] [-o fichier]
//       → écrit un modèle à compléter (3 exemples : qcm, numeric, expression)
//
//   node src/scripts/import-bank.ts import <fichier.csv|.json> [--into <banque>] [--theme T] [--level N]
//                                           [--title "Titre"] [--on-conflict skip|replace] [--dry-run]
//       → vérifie le fichier puis l'ajoute à src/data/math-bank/<banque>.json
//         (la banque est créée si elle n'existe pas ; rien n'est écrit s'il y a une erreur)
//
//   node src/scripts/import-bank.ts export <banque> [--format csv|json] [-o fichier]
//       → exporte une banque existante (CSV : pour la retoucher dans un tableur)
//
//   node src/scripts/import-bank.ts list
//       → liste les banques installées

import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { basename, extname, join } from "node:path";
import { DATA_DIR, readJson, readRawContent } from "../content/load-node.ts";
import { validateBank, validateContent } from "../content/validate.ts";
import { assignIds, bankToJson, csvToExercises, exercisesToCsv, mergeExercises } from "../engine/bank/io.ts";
import type { MergeMode } from "../engine/bank/io.ts";
import { BankFile } from "../schemas/math-bank.ts";
import type { Exercise } from "../schemas/math-bank.ts";
import { Rules } from "../schemas/rules.ts";

const BANK_DIR = join(DATA_DIR, "math-bank");
const TEMPLATE = join(DATA_DIR, "templates", "bank-template.json");

const argv = process.argv.slice(2);
const command = argv[0];
const VALUE_OPTIONS = new Set(["--format", "--theme", "--level", "-o", "--into", "--title", "--on-conflict"]);
const options = new Map<string, string>();
const flags = new Set<string>();
const positional: string[] = [];
for (let i = 1; i < argv.length; i++) {
  const a = argv[i]!;
  if (VALUE_OPTIONS.has(a)) options.set(a, argv[++i] ?? "");
  else if (a.startsWith("-")) flags.add(a);
  else positional.push(a);
}

function fail(message: string): never {
  console.error("✗ " + message);
  process.exit(1);
}

function usage(): never {
  const text = readFileSync(new URL(import.meta.url), "utf8");
  console.log(text.split("\n").filter((l) => l.startsWith("//")).map((l) => l.slice(3)).join("\n"));
  process.exit(command ? 1 : 0);
}

function themes(): string[] {
  return Rules.parse(readJson(join(DATA_DIR, "rules.json"))).themes.map((t) => t.id);
}

function installedBanks(): { file: string; data: BankFile }[] {
  return readdirSync(BANK_DIR).filter((f) => f.endsWith(".json")).sort().map((file) => {
    const parsed = BankFile.safeParse(readJson(join(BANK_DIR, file)));
    if (!parsed.success) fail(`${file} est invalide : lancer « npm run validate » pour le détail.`);
    return { file, data: parsed.data };
  });
}

function output(text: string, defaultName: string) {
  const out = options.get("-o");
  if (out === "-") { process.stdout.write(text); return; }
  const path = out || defaultName;
  writeFileSync(path, text);
  console.log(`✓ ${path} écrit.`);
}

function cmdTemplate() {
  const format = options.get("--format") ?? "csv";
  const tpl = BankFile.parse(readJson(TEMPLATE));
  const theme = options.get("--theme"), level = options.get("--level");
  if (theme && !themes().includes(theme)) fail(`thème inconnu « ${theme} » (thèmes : ${themes().join(", ")})`);
  if (level) tpl.bank.level = level as BankFile["bank"]["level"];
  if (theme) tpl.bank.theme = theme;
  if (format === "json") output(bankToJson(tpl), "modele-banque.json");
  else if (format === "csv") output(exercisesToCsv(tpl.exercises), "modele-banque.csv");
  else fail("format attendu : csv ou json");
  console.log("  Colonnes multiples (choices, solution_steps, tags) : séparer les valeurs par « | ».");
  console.log("  Maths entre $…$ : $3/4 + 5/6$, $x^2$, $sqrt(49)$, $2 * 10^3$.");
  console.log(`  Thèmes possibles : ${themes().join(", ")}. Niveaux : 5e, 4e, 3e. Difficulté : 1 à 5.`);
}

function readIncoming(path: string, defaults: { theme?: string; level?: string }): { exercises: Record<string, unknown>[]; meta?: Partial<BankFile["bank"]> } {
  if (!existsSync(path)) fail(`fichier introuvable : ${path}`);
  const ext = extname(path).toLowerCase();
  if (ext === ".csv" || ext === ".tsv" || ext === ".txt") {
    const { exercises, problems } = csvToExercises(readFileSync(path, "utf8"), defaults);
    for (const p of problems) console.log("  ! " + p);
    if (problems.some((p) => p.startsWith("colonne obligatoire"))) fail("CSV incomplet.");
    return { exercises };
  }
  const data = readJson(path) as { bank?: Partial<BankFile["bank"]>; exercises?: unknown } | unknown[];
  const list = Array.isArray(data) ? data : data.exercises;
  if (!Array.isArray(list)) fail("JSON attendu : une banque { bank, exercises } ou une liste d'exercices.");
  const exercises = (list as Record<string, unknown>[]).map((e) => ({ ...e, theme: e.theme || defaults.theme || "", level: e.level || defaults.level || "" }));
  return { exercises, meta: Array.isArray(data) ? undefined : data.bank };
}

function cmdImport() {
  const source = positional[0] ?? usage();
  const mode = (options.get("--on-conflict") ?? "skip") as MergeMode;
  if (mode !== "skip" && mode !== "replace") fail("--on-conflict attend skip ou replace");
  const defaults = { theme: options.get("--theme"), level: options.get("--level") };
  const { exercises: rawExercises, meta } = readIncoming(source, defaults);
  if (rawExercises.length === 0) fail("aucun exercice dans ce fichier.");

  const target = options.get("--into") ?? meta?.id ?? basename(source, extname(source)).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const targetFile = join(BANK_DIR, `${target}.json`);
  const banks = installedBanks();
  const existing = banks.find((b) => b.data.bank.id === target || b.file === `${target}.json`);

  // identifiants déjà pris dans les AUTRES banques
  const taken = new Set(banks.filter((b) => b !== existing).flatMap((b) => b.data.exercises.map((e) => e.id)));
  assignIds(rawExercises, new Set([...taken, ...(existing?.data.exercises.map((e) => e.id) ?? [])]), target);

  const first = rawExercises[0]!;
  const incoming = {
    version: 1,
    bank: existing ? existing.data.bank : {
      id: target,
      title: options.get("--title") ?? meta?.title ?? target,
      theme: defaults.theme ?? meta?.theme ?? (rawExercises.every((e) => e.theme === first.theme) ? first.theme : undefined),
      level: defaults.level ?? meta?.level ?? (rawExercises.every((e) => e.level === first.level) ? first.level : undefined),
      author: meta?.author,
      description: meta?.description,
    },
    exercises: rawExercises,
  };
  const { bank: checked, issues } = validateBank(JSON.parse(JSON.stringify(incoming)), basename(source), { themes: themes(), known: taken });
  for (const i of issues) console.log(`  ${i.level === "error" ? "✗" : "!"} ${i.where} : ${i.message}`);
  if (!checked) fail(`import refusé : ${issues.filter((i) => i.level === "error").length} erreur(s). Rien n'a été écrit.`);

  const base: BankFile = existing ? existing.data : { ...checked, exercises: [] };
  const result = mergeExercises(base, checked.exercises as Exercise[], mode);
  console.log(`  ${checked.exercises.length} exercice(s) lus : ${result.added} ajouté(s), ${result.replaced} remplacé(s), ${result.skipped} ignoré(s) (identifiant déjà présent).`);
  if (flags.has("--dry-run")) { console.log("  (--dry-run : rien n'a été écrit)"); return; }

  const before = existsSync(targetFile) ? readFileSync(targetFile, "utf8") : null;
  writeFileSync(targetFile, bankToJson(result.bank));
  // filet de sécurité : le contenu complet doit rester valide, sinon on annule
  const report = validateContent(readRawContent());
  const errors = report.issues.filter((i) => i.level === "error");
  if (errors.length) {
    if (before === null) writeFileSync(targetFile, bankToJson({ ...result.bank, exercises: [] })); else writeFileSync(targetFile, before);
    for (const i of errors.slice(0, 10)) console.log(`  ✗ ${i.file} — ${i.where} : ${i.message}`);
    fail("la banque fusionnée rendrait le contenu invalide : import annulé.");
  }
  console.log(`✓ ${existing ? "Banque mise à jour" : "Nouvelle banque"} : src/data/math-bank/${target}.json (${result.bank.exercises.length} exercices).`);
  console.log("  Pour l'intégrer au jeu publié : npm run build");
}

function cmdExport() {
  const id = positional[0] ?? usage();
  const found = installedBanks().find((b) => b.data.bank.id === id || b.file === `${id}.json`)?.data;
  if (!found) fail(`banque inconnue « ${id} » (voir : import-bank.ts list)`);
  const format = options.get("--format") ?? "csv";
  if (format === "json") output(bankToJson(found), `${found.bank.id}.json`);
  else if (format === "csv") output(exercisesToCsv(found.exercises), `${found.bank.id}.csv`);
  else fail("format attendu : csv ou json");
}

function cmdList() {
  for (const { file, data } of installedBanks()) {
    console.log(`  ${data.bank.id.padEnd(24)} ${String(data.exercises.length).padStart(4)} exercices   ${data.bank.title}   (${file})`);
  }
}

switch (command) {
  case "template": cmdTemplate(); break;
  case "import": cmdImport(); break;
  case "export": cmdExport(); break;
  case "list": cmdList(); break;
  default: usage();
}

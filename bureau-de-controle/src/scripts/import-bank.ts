// Outil enseignant : importer, fusionner ou exporter une banque de dossiers.
//
//   npm run bank -- template [--format csv|json] [-o fichier]
//       → modèle vierge à remplir
//
//   npm run bank -- import <fichier.csv|.json> [--into <banque>] [--title "Titre"]
//                          [--on-conflict skip|replace] [--dry-run]
//       → vérifie tout, puis ajoute les dossiers aux banques de src/data/dossiers/.
//         Sans --into : une banque par thème et par niveau (ex. nombres-5e).
//         Rien n'est écrit s'il y a la moindre erreur.
//
//   npm run bank -- export <banque> [--format csv|json] [-o fichier]
//       → exporte une banque (en CSV : à retoucher dans un tableur, ou comme exemple rempli)
//
//   npm run bank -- list
//       → liste les banques installées
//
// --data <dossier> : travailler sur un autre dossier de données.

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { extname, join } from "node:path";
import { parseArgs } from "node:util";
import { DATA_DIR, readJson, readRawContent } from "../content/load-node.ts";
import { validateContent } from "../content/validate.ts";
import { CSV_COLUMNS, blankBank, csvToDossiers, dossiersToCsv, fillBlanks, mergeDossiers, toPrettyJson } from "../engine/bank/io.ts";
import type { RawDossier } from "../engine/bank/io.ts";
import { toCsv } from "../engine/bank/csv.ts";
import { LEVELS, VALID_COPY } from "../schemas/common.ts";
import type { BankFile } from "../schemas/dossiers.ts";

function fail(message: string): never {
  console.error("✗ " + message);
  process.exit(1);
}

function readOptions() {
  try {
    return parseArgs({
      allowPositionals: true,
      options: {
        format: { type: "string", default: "csv" }, output: { type: "string", short: "o" }, into: { type: "string" }, title: { type: "string" },
        "on-conflict": { type: "string", default: "skip" }, "dry-run": { type: "boolean", default: false }, data: { type: "string", default: DATA_DIR },
      },
    });
  } catch (e) { fail((e as Error).message); }
}
const { values: options, positionals: [command, argument] } = readOptions();
if (options.format !== "csv" && options.format !== "json") fail("--format attend csv ou json");

/** Contenu installé, forcément sain : on n'ajoute rien à des données déjà cassées. */
function installed() {
  const raw = readRawContent(options.data);
  const { content } = validateContent(raw);
  if (!content) fail("les données actuelles sont invalides : lancer d'abord « npm run validate ».");
  return { raw, content };
}

function output(text: string, name: string) {
  const path = options.output ?? name;
  if (existsSync(path)) fail(`${path} existe déjà : choisir un autre nom avec -o.`);
  writeFileSync(path, text);
  console.log(`✓ ${path} écrit.`);
}

function template() {
  const { content } = installed();
  output(options.format === "json" ? toPrettyJson(blankBank()) : toCsv([[...CSV_COLUMNS]]), `modele-dossiers.${options.format}`);
  console.log(`  Niveaux : ${LEVELS.join(", ")}. Difficulté : 1 à 5.`);
  console.log(`  Codes d'erreur : ${Object.keys(content.faultCodes).filter((c) => c !== VALID_COPY).join(", ")}.`);
  console.log("  id et student_alias peuvent rester vides : ils sont remplis à l'import.");
  if (options.format === "csv") {
    console.log("  lines, lines_latex, directive_tags : séparer les valeurs par « | ». is_valid : oui ou non.");
    console.log("  fault_line : numéro de la première ligne fausse. Copie juste : laisser fault_line et fault_code vides.");
  }
  console.log(`  Pour un exemple rempli : npm run bank -- export ${content.banks[0]!.id}`);
}

function readIncoming(path: string): { dossiers: RawDossier[]; bank?: Partial<BankFile["bank"]> } {
  if (!existsSync(path)) fail(`fichier introuvable : ${path}`);
  if (extname(path).toLowerCase() !== ".json") {
    const { dossiers, problems } = csvToDossiers(readFileSync(path, "utf8"));
    for (const p of problems) console.log("  ! " + p);
    return { dossiers };
  }
  const data = readJson(path) as { bank?: Partial<BankFile["bank"]>; dossiers?: unknown } | unknown[] | null;
  const list = Array.isArray(data) ? data : data?.dossiers;
  if (!Array.isArray(list) || list.some((d) => !d || typeof d !== "object")) fail("JSON attendu : { bank, dossiers: […] } ou une liste de dossiers.");
  return { dossiers: list as RawDossier[], bank: Array.isArray(data) ? undefined : data?.bank };
}

function importBank() {
  if (!argument) usage();
  const mode = options["on-conflict"];
  if (mode !== "skip" && mode !== "replace") fail("--on-conflict attend skip ou replace");
  const { raw, content } = installed();
  const source = readIncoming(argument);
  if (!source.dossiers.length) fail("aucun dossier dans ce fichier.");
  const incoming = fillBlanks(source.dossiers, content.dossiers);

  // à quelle banque va chaque dossier ?
  const single = options.into || source.bank?.id;
  const groups = new Map<string, RawDossier[]>();
  for (const d of incoming) {
    const id = single || `${d.theme}-${d.level}`;
    groups.set(id, [...(groups.get(id) ?? []), d]);
  }

  const banks = new Map(raw.banks.map((b) => [b.file, b.data as { bank: object; dossiers: RawDossier[] }]));
  const news: string[] = [];
  for (const [id, dossiers] of groups) {
    const file = `${id}.json`;
    const old = banks.get(file);
    const merged = mergeDossiers(old?.dossiers ?? [], dossiers, mode);
    const { theme, level } = dossiers[0]!;
    const header = old?.bank ?? (single ? { ...source.bank, id, title: options.title || source.bank?.title || id } : { id, title: options.title || id, theme, level });
    banks.set(file, { version: 1, bank: header, dossiers: merged.dossiers } as never);
    news.push(`${file} : ${merged.added} ajouté(s), ${merged.replaced} remplacé(s), ${merged.skipped} ignoré(s) car déjà présent(s)`);
  }

  // tout le contenu est vérifié avec les nouveautés AVANT d'écrire quoi que ce soit
  const report = validateContent({ ...raw, banks: [...banks].map(([file, data]) => ({ file, data })) });
  for (const i of report.issues) console.log(`  ${i.level === "error" ? "✗" : "!"} ${i.file} — ${i.where} : ${i.message}`);
  if (!report.ok) fail("import refusé : rien n'a été écrit.");
  for (const line of news) console.log("  " + line);
  if (options["dry-run"]) { console.log("✓ Import possible (--dry-run : rien n'a été écrit)."); return; }
  for (const id of groups.keys()) writeFileSync(join(options.data, "dossiers", `${id}.json`), toPrettyJson(banks.get(`${id}.json`)));
  console.log("✓ Import terminé.");
}

function exportBank() {
  if (!argument) usage();
  const bank = installed().raw.banks.find((b) => b.file === `${argument}.json`)?.data as BankFile | undefined;
  if (!bank) fail(`banque inconnue « ${argument} » (voir : npm run bank -- list)`);
  output(options.format === "json" ? toPrettyJson(bank) : dossiersToCsv(bank.dossiers), `${argument}.${options.format}`);
}

function list() {
  for (const { data } of installed().raw.banks) {
    const { bank, dossiers } = data as BankFile;
    console.log(`  ${bank.id.padEnd(20)} ${String(dossiers.length).padStart(3)} dossiers   ${bank.title}`);
  }
}

function usage(): never {
  const text = readFileSync(new URL(import.meta.url), "utf8");
  console.log(text.slice(0, text.indexOf("\nimport ")).replace(/^\/\/ ?/gm, ""));
  process.exit(command ? 1 : 0);
}

switch (command) {
  case "template": template(); break;
  case "import": importBank(); break;
  case "export": exportBank(); break;
  case "list": list(); break;
  default: usage();
}

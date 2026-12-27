import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { DATA_DIR, readRawContent } from "../src/content/load-node.ts";
import { validateContent } from "../src/content/validate.ts";
import { blankBank, csvToDossiers, dossiersToCsv, fillBlanks, mergeDossiers, toPrettyJson } from "../src/engine/bank/io.ts";
import { Dossier } from "../src/schemas/dossiers.ts";
import { copy } from "./helpers.ts";

test("CSV aller-retour : toutes les copies livrées ressortent identiques", () => {
  const { dossiers } = validateContent(readRawContent()).content!;
  const back = csvToDossiers(dossiersToCsv(dossiers));
  assert.deepEqual(back.problems, []);
  assert.deepEqual(back.dossiers, dossiers);
});

test("CSV d'enseignant : en-têtes français, cases vides, retours à la ligne", () => {
  const csv = 'Énoncé;Niveau;Theme;Lignes;Juste;Ligne fautive;Motif;Règles;Explication\n'
    + '"Calcule";5e;nombres;"A = 1\nA = 2";non;2;sign_error;;"Raté"\n"Calcule";5e;nombres;A = 1 | A = 1;oui;;;SIGN_ERROR;Bien\n';
  const { dossiers, problems } = csvToDossiers(csv);
  assert.deepEqual(problems, []);
  const [bad, good] = fillBlanks(dossiers, [copy("nombres-5e-001", "5e", null)]).map((d) => Dossier.parse(d));
  assert.deepEqual([bad!.id, bad!.fault_line_id, bad!.fault_code, bad!.directive_tags], ["nombres-5e-002", "l2", "SIGN_ERROR", ["SIGN_ERROR"]]);
  assert.deepEqual([good!.id, good!.is_valid, good!.fault_code], ["nombres-5e-003", true, "VALID_COPY"]);
  assert.notEqual(bad!.student_alias, good!.student_alias);
});

test("modèle vierge : une fois rempli sans LaTeX, il est accepté", () => {
  const filled = blankBank().dossiers.map((d) => ({
    ...d, theme: "nombres", level: "5e", prompt: "Calcule", explanation: "Voilà", directive_tags: ["SIGN_ERROR"],
    lines: d.lines.map((l) => ({ ...l, text: "A = 1" })), ...(d.is_valid ? {} : { fault_line_id: "l2", fault_code: "SIGN_ERROR" }),
  }));
  for (const d of fillBlanks(filled, [])) assert.deepEqual(Dossier.safeParse(d).error?.issues ?? [], []);
});

test("CSV : colonnes inconnues et LaTeX incomplet signalés", () => {
  const { problems } = csvToDossiers("lines;lines_latex;note\na | b;a;12\n");
  assert.equal(problems.length, 2);
});

test("CSV : flèches d'une équation, identiques ou différentes des deux côtés", () => {
  const { dossiers, problems } = csvToDossiers("lignes;flèches\n3x + 7 = 22 | 3x = 29 | x = 29/3;\" | −7 ; +7 | ÷ 3\"\n");
  assert.deepEqual(problems, []);
  assert.deepEqual(dossiers[0]!.lines, [
    { id: "l1", text: "3x + 7 = 22" }, { id: "l2", text: "3x = 29", op_left: "−7", op_right: "+7" }, { id: "l3", text: "x = 29/3", op_left: "÷ 3", op_right: "÷ 3" },
  ]);
  assert.equal(csvToDossiers("lignes;flèches\na | b;−7\n").problems.length, 1);
});

test("équations livrées : méthode des flèches partout", () => {
  const list = validateContent(readRawContent()).content!.dossiers.filter((d) => d.theme === "equations");
  assert.ok(list.length > 0);
  for (const d of list) d.lines.forEach((l, i) => {
    // seuls un développement, une réduction (même membre de droite) et un produit nul passent d'une ligne à l'autre sans flèches
    const equation = (x?: string) => !!x && / = /.test(x) && x.includes("x") && !x.includes(" ou ");
    if (equation(l.text) && equation(d.lines[i - 1]?.text) && !d.lines[i - 1]!.text.includes("(") && l.text.split(" = ")[1] !== d.lines[i - 1]!.text.split(" = ")[1]) assert.ok(l.op_left, `${d.id} ${l.id} : flèches attendues`);
    if (d.lines[i + 1]?.op_left) assert.match(l.math_latex ?? "", /\\boxed\{/, `${d.id} ${l.id} : terme à entourer`);
  });
});

test("fusion : ignorer ou remplacer les identifiants déjà présents", () => {
  const base = [{ id: "a", v: 1 }, { id: "b", v: 1 }], more = [{ id: "b", v: 2 }, { id: "c", v: 2 }];
  assert.deepEqual(mergeDossiers(base, more, "skip"), { dossiers: [base[0], base[1], more[1]], added: 1, replaced: 0, skipped: 1 });
  assert.deepEqual(mergeDossiers(base, more, "replace"), { dossiers: [base[0], more[0], more[1]], added: 1, replaced: 1, skipped: 0 });
});

test("JSON écrit : même mise en forme que les banques du dépôt", () => {
  for (const f of readdirSync(join(DATA_DIR, "dossiers"))) {
    const text = readFileSync(join(DATA_DIR, "dossiers", f), "utf8");
    assert.equal(toPrettyJson(JSON.parse(text)), text, f);
  }
});

test("commande import : écrit si tout est bon, n'écrit rien sinon", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "bureau-"));
  t.after(() => rmSync(dir, { recursive: true }));
  const data = join(dir, "data"), file = join(dir, "mes-copies.csv");
  cpSync(DATA_DIR, data, { recursive: true });
  const run = (...args: string[]) => {
    try { return { code: 0, out: execFileSync(process.execPath, [join(import.meta.dirname, "../src/scripts/import-bank.ts"), ...args, "--data", data], { encoding: "utf8", stdio: "pipe" }) }; }
    catch (e) { const x = e as { status: number; stdout: string; stderr: string }; return { code: x.status, out: x.stdout + x.stderr }; }
  };
  const content = () => validateContent(readRawContent(data)).content!.dossiers.length;
  const before = content();
  const csv = (line: number) => `theme;level;prompt;lines;is_valid;fault_line;fault_code;explanation\nnombres;4e;Calcule;A = 1 | A = 2;non;${line};SIGN_ERROR;Raté\n`;

  writeFileSync(file, csv(7));
  const refused = run("import", file);
  assert.equal(refused.code, 1);
  assert.match(refused.out, /« l7 » n'est l'id d'aucune ligne/);
  assert.equal(content(), before);

  writeFileSync(file, csv(2));
  assert.equal(run("import", file, "--dry-run").code, 0);
  assert.equal(content(), before, "--dry-run n'écrit rien");
  assert.equal(run("import", file).code, 0);
  assert.equal(content(), before + 1);
  assert.ok(readdirSync(join(data, "dossiers")).includes("nombres-4e.json"), "nouvelle banque créée d'après le thème et le niveau");
});

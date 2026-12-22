import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";
import { DATA_DIR, readJson } from "../src/content/load-node.ts";
import { validateBank } from "../src/content/validate.ts";
import { parseCsv, toCsv } from "../src/engine/bank/csv.ts";
import { assignIds, csvToExercises, exercisesToCsv, mergeExercises } from "../src/engine/bank/io.ts";
import { BankFile } from "../src/schemas/math-bank.ts";

const bank = BankFile.parse(readJson(join(DATA_DIR, "math-bank", "calcul-5e.json")));

describe("CSV", () => {
  it("lit guillemets, séparateurs et retours à la ligne", () => {
    assert.deepEqual(parseCsv('a;b;c\r\n"x;1";"dit ""oui""";"deux\nlignes"\r\n'), [["a", "b", "c"], ["x;1", 'dit "oui"', "deux\nlignes"]]);
    assert.deepEqual(parseCsv("a,b\n1,2\n"), [["a", "b"], ["1", "2"]]);
    assert.deepEqual(parseCsv("\uFEFFa\tb\n1\t2"), [["a", "b"], ["1", "2"]]);
  });
  it("écrit puis relit sans perte", () => {
    const rows = [["énoncé", "réponse"], ['Calcule "vite" ; 3,5', "-7"], ["sur\ndeux lignes", ""]];
    assert.deepEqual(parseCsv(toCsv(rows)), rows);
  });
});

describe("banque ⇄ CSV", () => {
  it("un aller-retour CSV redonne exactement la banque", () => {
    const { exercises, problems } = csvToExercises(exercisesToCsv(bank.exercises));
    assert.deepEqual(problems, []);
    const again = validateBank({ version: 1, bank: bank.bank, exercises }, "retour.csv");
    assert.deepEqual(again.issues, []);
    assert.deepEqual(again.bank!.exercises, bank.exercises);
  });
  it("accepte des en-têtes en français et devine le type", () => {
    const csv = "énoncé;propositions;réponse;indice;étapes;difficulté\nCalcule : $2 + 2$;$4$ | $5$;$4$;Compte.;$2 + 2 = 4$.;1\nCalcule : $2 * 3$;;6;Table de 2.;$2 * 3 = 6$.;2\n";
    const { exercises, problems } = csvToExercises(csv, { theme: "calcul", level: "5e" });
    assert.deepEqual(problems, []);
    assert.deepEqual(exercises.map((e) => e.type), ["qcm", "numeric"]);
    assignIds(exercises, new Set(["calcul-5e-001"]));
    assert.deepEqual(exercises.map((e) => e.id), ["calcul-5e-002", "calcul-5e-003"]);
    const { bank: ok, issues } = validateBank({ version: 1, bank: { id: "essai", title: "Essai" }, exercises }, "essai.csv", { themes: ["calcul"] });
    assert.deepEqual(issues, []);
    assert.equal(ok!.exercises.length, 2);
  });
  it("signale une colonne obligatoire absente", () => {
    assert.ok(csvToExercises("énoncé;indice\nx;y\n").problems.some((p) => /colonne obligatoire absente : answer/.test(p)));
  });
  it("fusionne sans écraser, ou en remplaçant", () => {
    const incoming = [{ ...bank.exercises[0]!, prompt: "Nouvel énoncé : $1 + 1$" }, { ...bank.exercises[1]!, id: "calcul-5e-999" }];
    const skip = mergeExercises(bank, incoming, "skip");
    assert.deepEqual([skip.added, skip.replaced, skip.skipped], [1, 0, 1]);
    assert.equal(skip.bank.exercises[0]!.prompt, bank.exercises[0]!.prompt);
    const replace = mergeExercises(bank, incoming, "replace");
    assert.deepEqual([replace.added, replace.replaced, replace.skipped], [1, 1, 0]);
    assert.equal(replace.bank.exercises[0]!.prompt, "Nouvel énoncé : $1 + 1$");
  });
});

describe("script import-bank (ligne de commande)", () => {
  const cli = join(import.meta.dirname, "..", "src", "scripts", "import-bank.ts");
  const run = (args: string[], cwd: string) => execFileSync(process.execPath, [cli, ...args], { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  it("exporte un modèle vierge valide, en CSV et en JSON", () => {
    const dir = mkdtempSync(join(tmpdir(), "pec-"));
    run(["template", "--format", "csv", "-o", "modele.csv"], dir);
    run(["template", "--format", "json", "-o", "modele.json"], dir);
    const fromCsv = csvToExercises(readFileSync(join(dir, "modele.csv"), "utf8"));
    assert.equal(fromCsv.exercises.length, 3);
    assert.deepEqual(fromCsv.exercises.map((e) => e.type), ["qcm", "numeric", "expression"]);
    const tpl = validateBank(JSON.parse(readFileSync(join(dir, "modele.json"), "utf8")), "modele.json");
    assert.deepEqual(tpl.issues, []);
  });
  it("refuse un fichier erroné sans rien écrire (--dry-run inclus)", () => {
    const dir = mkdtempSync(join(tmpdir(), "pec-"));
    writeFileSync(join(dir, "faux.csv"), "prompt;answer;hint;solution_steps;theme;level\nCalcule : $1 + 1$;deux;Compte.;$1 + 1 = 2$.;calcul;5e\n");
    assert.throws(() => run(["import", "faux.csv", "--into", "essai-refus", "--dry-run"], dir), /import refusé/);
  });
  it("exporte une banque installée en CSV relisible", () => {
    const dir = mkdtempSync(join(tmpdir(), "pec-"));
    cpSync(join(DATA_DIR, "math-bank", "calcul-5e.json"), join(dir, "copie.json"));
    run(["export", "calcul-5e", "-o", "sortie.csv"], dir);
    const { exercises } = csvToExercises(readFileSync(join(dir, "sortie.csv"), "utf8"));
    assert.equal(exercises.length, bank.exercises.length);
  });
});

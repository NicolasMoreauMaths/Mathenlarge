// Le vérificateur doit accepter le contenu livré et refuser chaque type de faute.

import assert from "node:assert/strict";
import { test } from "node:test";
import { canFillPile, validCountRange } from "../src/content/coverage.ts";
import { readRawContent } from "../src/content/load-node.ts";
import { validateContent } from "../src/content/validate.ts";

type Loose = any;
type Data = { codes: Loose[]; plan: Loose; days: Loose[]; bank: Loose; valid: Loose; invalid: Loose };

/** Abîme une copie du vrai contenu, puis renvoie les messages obtenus. */
function broken(damage: (d: Data) => void): string[] {
  const raw = structuredClone(readRawContent()) as Loose;
  const bank = raw.banks.find((b: Loose) => b.file === "nombres-5e.json").data;
  damage({
    codes: raw.faultCodes.fault_codes, plan: raw.directives, days: raw.directives.directives, bank,
    valid: bank.dossiers.find((d: Loose) => d.is_valid), invalid: bank.dossiers.find((d: Loose) => !d.is_valid),
  });
  const report = validateContent(raw);
  assert.equal(report.content === null, !report.ok);
  return report.issues.map((i) => `${i.level} ${i.file} ${i.where} : ${i.message}`);
}

const cases: [string, (d: Data) => void, RegExp][] = [
  ["id de dossier en double", (d) => { d.valid.id = d.invalid.id; }, /error .*identifiant de dossier utilisé plusieurs fois/],
  ["fault_code inconnu", (d) => { d.invalid.fault_code = "GHOST"; d.invalid.directive_tags = ["GHOST"]; }, /error .*code inconnu « GHOST »/],
  ["copie invalide sans ligne fautive", (d) => { d.invalid.fault_line_id = null; }, /error .*doit désigner la ligne fautive/],
  ["ligne fautive inexistante", (d) => { d.invalid.fault_line_id = "l9"; }, /error .*« l9 » n'est l'id d'aucune ligne/],
  ["copie invalide marquée VALID_COPY", (d) => { d.invalid.fault_code = "VALID_COPY"; }, /error .*ne peut pas être « VALID_COPY »/],
  ["copie valide avec une ligne fautive", (d) => { d.valid.fault_line_id = "l2"; }, /error .*fault_line_id doit être null/],
  ["copie valide avec un code d'erreur", (d) => { d.valid.fault_code = "SIGN_ERROR"; }, /error .*fault_code doit être « VALID_COPY »/],
  ["deux lignes avec le même id", (d) => { d.valid.lines[1].id = "l1"; }, /error .*deux lignes portent le même id/],
  ["erreur absente des étiquettes", (d) => { d.invalid.directive_tags = ["SIGN_ERROR"]; }, /error .*doit contenir le code de l'erreur/],
  ["champ inconnu", (d) => { d.valid.note = 12; }, /error .*note/],
  ["vrai nom d'élève", (d) => { d.valid.student_alias = "Camille D."; }, /error .*alias anonyme attendu/],
  ["niveau différent de la banque", (d) => { d.valid.level = "3e"; }, /error .*niveau 3e, alors que la banque est 5e/],
  ["code non prévu à ce niveau", (d) => { d.valid.directive_tags.push("RATIO_ORDER"); }, /error .*n'est pas prévu en 5e/],
  ["nom de banque différent du fichier", (d) => { d.bank.bank.id = "autre"; }, /error .*ne correspond pas au nom du fichier/],
  ["code défini deux fois", (d) => { d.codes.push(d.codes[0]); }, /error fault-codes.*défini deux fois/],
  ["VALID_COPY absent", (d) => { d.codes.pop(); }, /error fault-codes.*code réservé absent/],
  ["règle du jour inconnue", (d) => { d.days[1].active_fault_codes.push("GHOST"); }, /error directives.*jour 2 : code inconnu/],
  ["règles non cumulatives", (d) => { d.days[1].active_fault_codes.shift(); }, /error directives.*il manque SIGN_ERROR/],
  ["jour manquant", (d) => { d.days[1].day = 3; }, /error directives.*sans trou ni doublon/],
  ["quota trop grand", (d) => { d.days[0].dossier_count = 12; }, /error directives.*jour 1 : pas assez de copies/],
  ["règle sans aucune copie fautive", (d) => { d.days[1].active_fault_codes.push("ROUNDING_ERROR"); }, /warning directives.*ROUNDING_ERROR est annoncée/],
];

test("le contenu livré est valide, sans avertissement", () => {
  assert.deepEqual(validateContent(readRawContent()).issues, []);
});

for (const [name, damage, expected] of cases) {
  test(`signalé : ${name}`, () => {
    const messages = broken(damage);
    assert.ok(messages.some((m) => expected.test(m)), `attendu ${expected}, reçu :\n${messages.join("\n") || "(rien)"}`);
  });
}

test("pile équilibrée : bornes et faisabilité", () => {
  const mix = { min_valid_share: 0.4, max_valid_share: 0.6 };
  assert.deepEqual(validCountRange(5, mix), [2, 3]);
  assert.deepEqual(validCountRange(1, mix), [0, 1]);
  assert.equal(canFillPile(5, mix, 2, 3), true);
  assert.equal(canFillPile(5, mix, 5, 1), false, "assez de copies au total, mais trop peu d'invalides");
  assert.equal(canFillPile(5, mix, 2, 2), false);
});

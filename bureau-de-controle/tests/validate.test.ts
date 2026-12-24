// Le vérificateur doit accepter le contenu livré et refuser chaque type de faute.

import assert from "node:assert/strict";
import { test } from "node:test";
import { readRawContent } from "../src/content/load-node.ts";
import { validateContent } from "../src/content/validate.ts";

type Loose = any;
type Data = { codes: Loose[]; home: Loose; story: Loose; trophies: Loose[]; plan: Loose; days: Loose[]; bank: Loose; valid: Loose; invalid: Loose };

/** Abîme une copie du vrai contenu, puis renvoie les messages obtenus. */
function broken(damage: (d: Data) => void): string[] {
  const raw = structuredClone(readRawContent()) as Loose;
  const bank = raw.banks.find((b: Loose) => b.file === "nombres-5e.json").data;
  damage({
    codes: raw.faultCodes.fault_codes, home: raw.household, story: raw.story, trophies: raw.achievements.achievements, plan: raw.directives, days: raw.directives.directives, bank,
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
  ["$ non refermé", (d) => { d.valid.prompt = "Calcule $x."; }, /error .*un \$ n'est pas refermé/],
  ["LaTeX illisible", (d) => { d.valid.lines[0].math_latex = "\\dfrac{1}{"; }, /error .*LaTeX illisible/],
  ["flèche d'un seul côté", (d) => { d.valid.lines[1].op_left = "−7"; }, /error .*une flèche de chaque côté/],
  ["flèches avant la première ligne", (d) => { Object.assign(d.valid.lines[0], { op_left: "−7", op_right: "−7" }); }, /error .*pas de flèches avant la première ligne/],
  ["flèches différentes dans une copie juste", (d) => { Object.assign(d.valid.lines[1], { op_left: "−7", op_right: "+7" }); }, /error .*flèches différentes/],
  ["code défini deux fois", (d) => { d.codes.push(d.codes[0]); }, /error fault-codes.*défini deux fois/],
  ["VALID_COPY absent", (d) => { d.codes.pop(); }, /error fault-codes.*code réservé absent/],
  ["règle du jour inconnue", (d) => { d.days[1].active_fault_codes.push("GHOST"); }, /error directives.*jour 2 : code inconnu/],
  ["règles non cumulatives", (d) => { d.days[1].active_fault_codes.shift(); }, /error directives.*il manque SIGN_ERROR/],
  ["jour manquant", (d) => { d.days[1].day = 3; }, /error directives.*sans trou ni doublon/],
  ["quota trop grand", (d) => { d.days[0].dossier_count = 40; }, /error directives.*jour 1 : pas assez de copies pour un élève de 5e/],
  ["règle sans aucune copie fautive", (d) => { d.codes.unshift({ ...d.codes[0], code: "NEW_RULE" }); d.days.at(-1).active_fault_codes.push("NEW_RULE"); }, /warning directives.*NEW_RULE est annoncée/],
  ["situation inconnue", (d) => { d.home.expenses[1].needs = ["rhume"]; }, /error household.*situation inconnue « rhume »/],
  ["évènement un jour qui n'existe pas", (d) => { d.home.events[0].day = 99; }, /error household.*ce jour n'existe pas/],
  ["dépense obligatoire avec une conséquence", (d) => { d.home.expenses[1].required = true; }, /error household.*retirer unpaid/],
  ["dernière fin avec une condition", (d) => { d.story.endings.pop(); }, /error story.*la dernière fin doit être sans condition/],
  ["choix inconnu", (d) => { d.story.epilogue[0].needs = ["fantome"]; }, /error story.*choix inconnu « fantome »/],
  ["rencontre avec un inconnu", (d) => { d.story.encounters[0].who = "personne"; }, /error story.*personne inconnue/],
  ["rencontre après la dernière copie", (d) => { d.story.encounters[0].before = 40; }, /error story.*que 4 copies/],
  ["rencontre sans choix gratuit", (d) => { for (const c of d.story.encounters[0].choices) c.money = -5; }, /error story.*au moins un choix doit être gratuit/],
  ["pont impossible à finir", (d) => { d.story.project.target = 99; }, /error story.*impossible à atteindre/],
  ["succès pour une fin inconnue", (d) => { d.trophies[0].when = { ending: "ailleurs" }; }, /error achievements.*fin inconnue/],
  ["situation sans issue", (d) => { d.home.situations.push({ id: "bruit", label: "Du bruit." }); }, /warning household.*rien ne met fin/],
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

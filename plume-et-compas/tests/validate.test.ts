import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { readRawContent } from "../src/content/load-node.ts";
import type { RawContent } from "../src/content/types.ts";
import { validateBank, validateContent } from "../src/content/validate.ts";

const fresh = (): RawContent => structuredClone(readRawContent());
type Any = any; // eslint-disable-line

const errorsOf = (raw: RawContent) => validateContent(raw).issues.filter((i) => i.level === "error").map((i) => `${i.file} | ${i.where} | ${i.message}`);
const expectError = (raw: RawContent, pattern: RegExp) => {
  const errors = errorsOf(raw);
  assert.ok(errors.some((e) => pattern.test(e)), `erreur attendue ${pattern}, obtenu :\n${errors.join("\n") || "(aucune)"}`);
};

describe("validation du contenu livré", () => {
  it("le contenu du dépôt est valide", () => {
    const report = validateContent(readRawContent());
    assert.deepEqual(report.issues.filter((i) => i.level === "error"), []);
    assert.ok(report.content);
    assert.ok(report.stats.exercises > 0);
  });
});

describe("validation : erreurs détectées", () => {
  it("identifiant d'exercice en double", () => {
    const raw = fresh();
    const bank = raw.banks[0]!.data as Any;
    bank.exercises[1].id = bank.exercises[0].id;
    expectError(raw, /identifiant déjà utilisé/);
  });
  it("QCM dont la réponse n'est pas une proposition", () => {
    const raw = fresh();
    const ex = (raw.banks[0]!.data as Any).exercises.find((e: Any) => e.type === "qcm");
    ex.answer = "$999$";
    expectError(raw, /ne figure pas parmi les propositions/);
  });
  it("réponse numérique illisible, NaN ou infinie", () => {
    for (const bad of ["douze", "NaN", "1/0"]) {
      const raw = fresh();
      const ex = (raw.banks[0]!.data as Any).exercises.find((e: Any) => e.type === "numeric");
      ex.answer = bad;
      expectError(raw, /réponse numérique illisible/);
    }
    const raw = fresh();
    (raw.banks[0]!.data as Any).exercises[0].difficulty = Number.NaN;
    expectError(raw, /difficulty/);
  });
  it("texte suspect laissé par un générateur", () => {
    const raw = fresh();
    (raw.banks[0]!.data as Any).exercises[0].prompt = "Calcule : $3 + undefined$";
    expectError(raw, /valeur suspecte/);
  });
  it("type ou difficulté hors schéma, champ inconnu", () => {
    const raw = fresh();
    const exs = (raw.banks[0]!.data as Any).exercises;
    exs[0].type = "dictée";
    exs[1].difficulty = 7;
    exs[2].bonus = true;
    const errors = errorsOf(raw);
    assert.ok(errors.filter((e) => e.startsWith("math-bank/")).length >= 3, errors.join("\n"));
  });
  it("étiquette de carte sans exercice", () => {
    const raw = fresh();
    (raw.cards as Any).cards[0].tags = ["fractions"];
    raw.banks = raw.banks.filter((b) => !b.file.includes("fractions"));
    expectError(raw, /aucun exercice, alors que des cartes en ont besoin/);
  });
  it("références cassées (état, carte de départ, ennemi, action)", () => {
    let raw = fresh();
    (raw.cards as Any).cards[2].effects[0].status = "inexistant";
    expectError(raw, /état inconnu « inexistant »/);
    raw = fresh();
    (raw.decks as Any).decks[0].starting_deck[0].card = "fantome";
    expectError(raw, /carte inconnue « fantome »/);
    raw = fresh();
    (raw.enemies as Any).encounters[0].enemies = ["personne"];
    expectError(raw, /ennemi inconnu « personne »/);
    raw = fresh();
    (raw.enemies as Any).enemies[0].pattern.moves[0].move = "sieste";
    expectError(raw, /action inconnue « sieste »/);
  });
  it("carte Attaque sans dégâts, cible incohérente", () => {
    let raw = fresh();
    (raw.cards as Any).cards[0].effects = [{ type: "block", amount: 3 }];
    expectError(raw, /doit infliger des dégâts/);
    raw = fresh();
    (raw.cards as Any).cards[0].target = "self";
    expectError(raw, /doit avoir target = enemy/);
  });
  it("événement à question sans issue « wrong »", () => {
    const raw = fresh();
    const choice = (raw.events as Any).events[0].choices.find((c: Any) => c.quiz);
    choice.outcomes = choice.outcomes.filter((o: Any) => o.when === "correct");
    expectError(raw, /il manque une issue « wrong »/);
  });
});

describe("validation d'une banque seule (import)", () => {
  const good = () => structuredClone(readRawContent().banks[0]!.data) as Any;
  it("accepte une banque saine", () => {
    const { bank, issues } = validateBank(good(), "x.json", { themes: ["calcul"] });
    assert.ok(bank);
    assert.deepEqual(issues, []);
  });
  it("refuse un identifiant déjà pris ailleurs et un thème inconnu", () => {
    const data = good();
    const { bank, issues } = validateBank(data, "x.json", { themes: ["geometrie"], known: new Set([data.exercises[0].id]) });
    assert.equal(bank, null);
    assert.ok(issues.some((i) => /déjà utilisé par une autre banque/.test(i.message)));
    assert.ok(issues.some((i) => /thème inconnu/.test(i.message)));
  });
});

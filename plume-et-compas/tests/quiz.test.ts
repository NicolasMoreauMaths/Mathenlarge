import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { difficultyRange, emptyHistory, pickExercise, resolveQuiz } from "../src/engine/quiz.ts";
import { rngFromSeed } from "../src/engine/rng.ts";
import { content } from "./helpers.ts";

const pool = content.exercises;
const req = (range: [number, number], tags = ["calcul"]) => ({ tags, level: "5e" as const, range });

describe("choix des exercices", () => {
  it("respecte l'étiquette, le niveau et la difficulté", () => {
    const rng = rngFromSeed("q"), history = emptyHistory();
    for (let i = 0; i < 40; i++) {
      const ex = pickExercise(pool, req([2, 3]), history, rng, 4)!;
      assert.equal(ex.theme, "calcul");
      assert.equal(ex.level, "5e");
      assert.ok(ex.difficulty >= 2 && ex.difficulty <= 3);
    }
  });
  it("accepte une étiquette fine d'exercice (tags) comme un thème", () => {
    const rng = rngFromSeed("q"), history = emptyHistory();
    for (let i = 0; i < 10; i++) assert.ok(pickExercise(pool, req([1, 5], ["priorites"]), history, rng, 3)!.tags.includes("priorites"));
  });
  it("ne repose pas un exercice récent", () => {
    const rng = rngFromSeed("sans-repetition"), history = emptyHistory();
    const ids: string[] = [];
    for (let i = 0; i < 200; i++) ids.push(pickExercise(pool, req([1, 5]), history, rng, 8)!.id);
    for (let i = 0; i < ids.length; i++) assert.ok(!ids.slice(Math.max(0, i - 8), i).includes(ids[i]!), `répétition en position ${i}`);
    assert.equal(new Set(ids).size, 15, "toute la banque finit par sortir");
  });
  it("petite banque : la fenêtre se réduit, jamais de blocage, jamais deux fois de suite", () => {
    const rng = rngFromSeed("petit"), history = emptyHistory();
    const ids: string[] = [];
    for (let i = 0; i < 60; i++) ids.push(pickExercise(pool, req([1, 1]), history, rng, 40)!.id); // 3 exercices seulement
    for (let i = 1; i < ids.length; i++) assert.notEqual(ids[i], ids[i - 1]);
  });
  it("favorise les exercices les moins vus", () => {
    const rng = rngFromSeed("equilibre"), history = emptyHistory();
    for (let i = 0; i < 150; i++) pickExercise(pool, req([1, 5]), history, rng, 5);
    const counts = Object.values(history.seen);
    assert.ok(Math.max(...counts) - Math.min(...counts) <= 4, JSON.stringify(history.seen));
  });
  it("élargit la difficulté si aucun exercice ne convient", () => {
    const ex = pickExercise(pool, req([5, 5], ["geometrie"]), emptyHistory(), rngFromSeed("large"), 5)!;
    assert.equal(ex.difficulty, 4);
  });
  it("renvoie null s'il n'existe aucun exercice pour cette étiquette ou ce niveau", () => {
    assert.equal(pickExercise(pool, req([1, 5], ["fractions"]), emptyHistory(), rngFromSeed("x"), 5), null);
    assert.equal(pickExercise(pool, { tags: ["calcul"], level: "3e", range: [1, 5] }, emptyHistory(), rngFromSeed("x"), 5), null);
  });
  it("même graine, même historique → mêmes questions", () => {
    const run = () => { const rng = rngFromSeed("idem"), h = emptyHistory(); return Array.from({ length: 30 }, () => pickExercise(pool, req([1, 5]), h, rng, 6)!.id); };
    assert.deepEqual(run(), run());
  });
});

describe("règles du Combo Précision et du Contre-coup", () => {
  const { rules } = content;
  it("bonne réponse : la série monte, le multiplicateur suit les paliers", () => {
    assert.deepEqual(resolveQuiz(rules, 0, "correct"), { outcome: "correct", multiplier: 1.25, streak: 1, label: "Précis !", combo: true });
    assert.equal(resolveQuiz(rules, 1, "correct").multiplier, 1.25);
    assert.equal(resolveQuiz(rules, 2, "correct").multiplier, 1.5);
    assert.equal(resolveQuiz(rules, 5, "correct").multiplier, 1.75);
    assert.equal(resolveQuiz(rules, 40, "correct").multiplier, 1.75);
  });
  it("erreur : effet réduit mais jamais annulé, série à zéro", () => {
    const r = resolveQuiz(rules, 7, "wrong");
    assert.deepEqual([r.multiplier, r.streak, r.combo, r.label], [0.5, 0, false, "Contre-coup"]);
    assert.ok(r.multiplier > 0);
  });
  it("indice : effet normal, série conservée, pas de bonus", () => {
    assert.deepEqual(resolveQuiz(rules, 4, "hinted"), { outcome: "hinted", multiplier: 1, streak: 4, label: "Avec indice", combo: false });
  });
  it("carte sans question : rien ne change", () => {
    assert.deepEqual(resolveQuiz(rules, 4, "none"), { outcome: "none", multiplier: 1, streak: 4, label: "", combo: false });
  });
  it("difficulté selon l'acte et la salle ; allégée après deux erreurs d'affilée", () => {
    assert.deepEqual(difficultyRange(rules, 1, "normal", 0), [1, 2]);
    assert.deepEqual(difficultyRange(rules, 2, "boss", 0), [3, 5]);
    assert.deepEqual(difficultyRange(rules, 2, "boss", 2), [2, 4]);
    assert.deepEqual(difficultyRange(rules, 1, "normal", 5), [1, 1]);
    assert.deepEqual(difficultyRange(rules, 9, "elite", 0), [3, 4], "acte inconnu : dernier réglage");
  });
});

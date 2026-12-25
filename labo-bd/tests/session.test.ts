// Enquête, rappels, rang et déroulé d'une scène.
import assert from "node:assert/strict";
import { test } from "node:test";
import { encode } from "../src/content/clue-check.ts";
import { clueStatus, decodeWith, missingFacts, newInvestigation, notebook, openClue, shuffledPieces, tryGesture, tryLock } from "../src/engine/investigation.ts";
import { scoreArc, scoreScene } from "../src/engine/ranking.ts";
import { answerLock, hintCost, launch, newSession, nextHint, openedHints, openHint, passTime, resetScript, skipInvestigation, withInvestigation, withScript, type Session } from "../src/engine/session.ts";
import type { Scene } from "../src/schemas/index.ts";
import { allScenes, ast, content, flag, move, scene } from "./kit.ts";
import { searchAll } from "./robot.ts";

const inWorkshop = (s: Scene): Session => answerLock(s, withInvestigation(newSession(s, "pixelle", 1), searchAll(s)), s.unlock.answer).session;

test("chaque enquête se termine : tout s'ouvre, le carnet se remplit, le verrou cède", () => {
  for (const s of allScenes) {
    const inv = searchAll(s);
    assert.deepEqual(s.escape_clues.map((c) => clueStatus(s, inv, c.id)), s.escape_clues.map(() => "understood"), s.id);
    assert.deepEqual(missingFacts(s, inv), []);
    assert.equal(tryLock(s, inv, s.unlock.answer).result, "open", s.id);
  }
});

test("un indice fermé à clé attend l'autre", () => {
  const s = scene("6e-05"), start = newInvestigation();
  assert.equal(clueStatus(s, start, "plaque-croquis"), "sealed");
  assert.equal(openClue(s, start, "plaque-croquis"), start);
  const half = openClue(s, start, "regle-alphabet");
  assert.equal(clueStatus(s, half, "plaque-croquis"), "sealed", "ouvrir ne suffit pas : il faut comprendre");
  assert.equal(clueStatus(s, tryGesture(s, half, "regle-alphabet", { type: "wipe", share: 1 }, content.rules).inv, "plaque-croquis"), "closed");
});

test("gestes : un essai raté ne coûte rien, un demi-éclairage ne suffit pas", () => {
  const torn = scene("6e-04"), id = "consigne-dechiree", open = openClue(torn, newInvestigation(), id), clue = torn.escape_clues.find((c) => c.id === id)!;
  const mixed = shuffledPieces(clue, 7);
  assert.deepEqual([...mixed].sort(), mixed.map((_, i) => i));
  assert.deepEqual(shuffledPieces(clue, 7), mixed);
  assert.equal(tryGesture(torn, open, id, { type: "assemble", order: mixed }, content.rules).ok, false);
  for (let seed = 0; seed < 200; seed++) assert.ok(shuffledPieces(clue, seed).some((x, i) => x !== i), "déjà dans l'ordre");
  const lit = (share: number) => { const s = scene("5e-06"); return tryGesture(s, openClue(s, newInvestigation(), "fleche-peinte"), "fleche-peinte", { type: "lamp", share }, content.rules).ok; };
  assert.deepEqual([lit(0.3), lit(0.7)], [false, true]);
  assert.equal(tryGesture(torn, newInvestigation(), id, { type: "assemble", order: [0, 1, 2] }, content.rules).ok, false, "il faut d'abord l'ouvrir");
});

test("décoder est bien l'inverse de coder", () => {
  for (const s of allScenes) for (const { interaction: i } of s.escape_clues) if (i.type === "decode") assert.equal(decodeWith(encode(i.plain, i.cipher), i.cipher), i.plain.toUpperCase());
});

test("carnet : ce qui est écrit en clair se lit avant le geste, le reste après", () => {
  const s = scene("5e-01"), id = "mur-poussiereux", before = openClue(s, newInvestigation(), id), after = tryGesture(s, before, id, { type: "wipe", share: 1 }, content.rules).inv;
  assert.equal(notebook(s, before).length, 0);
  assert.ok(notebook(s, after).length > 0);
});

test("verrou : majuscules et unités acceptées, erreurs comptées une fois, rien sans les indices", () => {
  const s = scene("6e-01"), inv = searchAll(s);
  assert.equal(tryLock(s, newInvestigation(), "bulle").result, "missing");
  assert.equal(tryLock(s, inv, " bulle ! ").result, "open");
  assert.equal(tryLock(s, inv, "  ").result, "empty");
  const wrong = tryLock(s, inv, "soldes");
  assert.deepEqual([wrong.result, tryLock(s, wrong.inv, "SOLDES").result, tryLock(s, wrong.inv, "SOLDES").inv.wrong_answers.length], ["wrong", "repeated", 1]);
  const n = scene("6e-02"), ready = searchAll(n);
  assert.deepEqual(["120", "120 pas", "-120", "1200"].map((x) => tryLock(n, ready, x).result), ["open", "open", "wrong", "wrong"]);
  assert.equal(tryLock(scene("6e-07"), searchAll(scene("6e-07")), "signal").result, "open");
});

test("rappels : un par un, le premier gratuit, ceux du script seulement dans l'atelier", () => {
  const s = scene("5e-01");
  let play = openHint(s, newSession(s, "pixelle", 1));
  assert.deepEqual([play.hints, hintCost(s, play), nextHint(s, play)], [1, 0, null]);
  assert.equal(openHint(s, play), play);
  play = { ...inWorkshop(s), hints: 1 };
  play = openHint(s, openHint(s, play));
  assert.deepEqual([openedHints(s, play).length, hintCost(s, play), nextHint(s, play)], [3, 12, null]);
});

test("rang : parfait, un peu aidé, plafonds, jamais sous zéro", () => {
  const base = { failed_attempts: 0, hint_cost: 0, blocks: 4, par: 4, wrong_locks: 0 }, r = content.rules;
  assert.deepEqual([scoreScene(r, base).points, scoreScene(r, base).rank], [100, "S"]);
  assert.equal(scoreScene(r, { ...base, blocks: 2 }).points, 100, "faire plus court ne donne pas de bonus");
  assert.equal(scoreScene(r, { ...base, hint_cost: 4 }).rank, "S", "un rappel payant pèse peu");
  assert.equal(scoreScene(r, { ...base, failed_attempts: 1 }).rank, "A");
  assert.deepEqual(scoreScene(r, { failed_attempts: 50, hint_cost: 12, blocks: 90, par: 4, wrong_locks: 40 }), { points: 39, rank: "C", losses: { attempts: 24, hints: 12, blocks: 16, lock: 9 } });
});

test("rang d'un arc : seulement quand toutes ses scènes sont faites", () => {
  const arc = content.arcs[0]!, all = Object.fromEntries(arc.scenes.map((s) => [s.id, 90]));
  assert.deepEqual(scoreArc(content.rules, arc, all), { points: 90, rank: "A" });
  delete all[arc.scenes[3]!.id];
  assert.equal(scoreArc(content.rules, arc, all), null);
});

test("une scène du début à la fin", () => {
  const s = scene("6e-02");
  let play = passTime(newSession(s, "pixelle", 1), 30);
  assert.throws(() => launch(s, play, content.rules));
  play = answerLock(s, withInvestigation(play, searchAll(s)), 150).session;
  play = answerLock(s, play, 120).session;
  assert.equal(play.phase, "workshop");
  // Rien sous le chapeau, puis une case vide : ce n'est pas un essai.
  const empty = launch(s, withScript(play, ast(flag("hero"))), content.rules);
  assert.deepEqual([empty.ready, !empty.ready && empty.notice, empty.session.failed_attempts], [false, "nothing_to_run", 0]);
  const hole = launch(s, withScript(play, ast(flag("hero", move(null)))), content.rules);
  assert.deepEqual([hole.ready, !hole.ready && hole.notice, !hole.ready && hole.holes[0]!.slot], [false, "empty_slot", ["steps"]]);
  // Un script faux relancé tel quel ne compte qu'une fois.
  play = withScript(passTime(play, 45), ast(flag("hero", move(50))));
  play = launch(s, launch(s, play, content.rules).session, content.rules).session;
  assert.equal(play.failed_attempts, 1);
  play = launch(s, withScript(play, ast(flag("hero", move(60)))), content.rules).session;
  assert.equal(play.failed_attempts, 2);
  const end = launch(s, withScript(play, s.solution_ast), content.rules);
  assert.ok(end.ready && end.summary);
  assert.deepEqual([end.session.phase, end.summary.score.points, end.summary.first_try, end.summary.seconds], ["done", 100 - 12 - 3, false, { investigation: 30, workshop: 45 }]);
});

test("repartir des blocs du début, et passer une enquête déjà faite", () => {
  const s = scene("5e-04"), play = withScript(skipInvestigation(newSession(s, "pixelle", 1)), ast(flag("caisse")));
  assert.deepEqual([play.phase, play.skipped], ["workshop", true]);
  assert.deepEqual(resetScript(s, play).ast, s.starter_ast);
});

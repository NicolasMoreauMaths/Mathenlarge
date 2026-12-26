// L'atelier : prendre, poser, remplir une case, annuler. Et surtout : ce qui ne s'emboîte pas ne se pose pas.
import assert from "node:assert/strict";
import { test } from "node:test";
import { addScript, drop, History, lift, liftValue, menuChoices, newPiece, problems, removeScript, setValue, spotRef, spotsFor, toolbox, type Bench, type Piece } from "../src/engine/blocks/edit.ts";
import { blockAt, readRef } from "../src/engine/blocks/refs.ts";
import { judge, notReady } from "../src/engine/judge.ts";
import type { Ast, Scene } from "../src/schemas/index.ts";
import { allScenes, content, scene } from "./kit.ts";

const bench = (s: Scene): Bench => ({ scene: s, palette: content.palette });
const piece = (s: Scene, op: string, ast: Ast, given = {}): Piece => newPiece(bench(s), op, ast.scripts.find((x) => !x.locked)!, ast, given);
const pile = (script: string, index: number, path: (number | "body" | "else")[] = []) => ({ kind: "pile" as const, pile: { script, path }, index });
const slot = (ref: string, ...path: string[]) => ({ kind: "slot" as const, ref, slot: path });

test("construire toute une solution avec les seuls gestes de l'atelier", () => {
  const s = scene("5e-01+six-marches"), t = bench(s), id = s.starter_ast.scripts[0]!.id;
  let ast = drop(t, s.starter_ast, piece(s, "repeat", s.starter_ast), pile(id, 0))!.ast;
  ast = setValue(t, ast, `${id}/0`, ["times"], "6")!;
  for (const [i, [op, arg, n]] of ([["change_x", "dx", "40"], ["change_y", "dy", "30"]] as const).entries()) {
    ast = drop(t, ast, piece(s, op, ast), pile(id, i, [0, "body"]))!.ast;
    ast = setValue(t, ast, `${id}/0/body/${i}`, [arg], n)!;
  }
  assert.equal(notReady(ast), null);
  assert.equal(judge(s, ast, content.rules).outcome, "success");
  assert.equal(s.starter_ast.scripts[0]!.body.length, 0, "le script de départ n'a pas bougé");
});

test("une condition se pose dans une case pointue, un nombre dans une case ronde", () => {
  const s = scene("5e-05+"), t = bench(s), id = s.starter_ast.scripts[0]!.id;
  let ast = drop(t, s.starter_ast, piece(s, "if_else", s.starter_ast), pile(id, 0))!.ast;
  const box = piece(s, "variable", ast), test = piece(s, "greater", ast);
  assert.deepEqual(spotsFor(t, ast, box).map(spotRef), [], "une boîte n'est pas une condition");
  assert.deepEqual(spotsFor(t, ast, test).map(spotRef), [`${id}/0#condition`]);
  ast = drop(t, ast, test, slot(`${id}/0`, "condition"))!.ast;
  assert.deepEqual(spotsFor(t, ast, box).map(spotRef), [`${id}/0#condition.a`, `${id}/0#condition.b`]);
  assert.equal(notReady(ast)?.notice, "empty_slot");
  ast = drop(t, ast, box, slot(`${id}/0`, "condition", "a"))!.ast;
  const second = drop(t, ast, piece(s, "equals", ast), slot(`${id}/0`, "condition"))!;
  assert.equal(second.displaced?.op, "greater", "le bloc chassé est rendu");
  const taken = liftValue(t, ast, `${id}/0`, ["condition", "a"])!;
  assert.deepEqual([taken.piece.kind === "value" && taken.piece.node.op, blockAt(taken.ast, `${id}/0`)!.args!.condition], ["variable", { op: "greater", args: { a: null, b: null } }]);
});

test("rien ne se pose après « stop » ou « répéter indéfiniment »", () => {
  const s = scene("4e-02+"), t = bench(s), id = s.starter_ast.scripts[0]!.id;
  for (const op of ["stop", "forever"]) {
    const ast = drop(t, s.starter_ast, piece(s, op, s.starter_ast), pile(id, 0))!.ast, walk = piece(s, "move_steps", ast);
    assert.equal(drop(t, ast, walk, pile(id, 1)), null, op);
    assert.ok(drop(t, ast, walk, pile(id, 0)));
    assert.equal(drop(t, drop(t, s.starter_ast, walk, pile(id, 0))!.ast, piece(s, op, ast), pile(id, 0)), null, op);
  }
});

test("prendre un bloc emporte la suite, sauf si on le veut seul", () => {
  const s = scene("5e-04+"), id = s.solution_ast.scripts[0]!.id, all = lift(s.solution_ast, `${id}/0`)!, one = lift(s.solution_ast, `${id}/0`, true)!;
  assert.equal(all.ast.scripts[0]!.body.length, 0);
  assert.deepEqual([one.piece.kind === "stack" && one.piece.blocks.length, one.ast.scripts[0]!.body.length], [1, s.solution_ast.scripts[0]!.body.length - 1]);
  assert.deepEqual(drop(bench(s), all.ast, all.piece, pile(id, 0))!.ast, s.solution_ast, "reposé au même endroit, rien n'a changé");
});

test("les scripts verrouillés ne bougent pas", () => {
  const s = scene("4e-06+"), t = bench(s), locked = s.starter_ast.scripts.find((x) => x.locked)!, own = s.starter_ast.scripts.find((x) => !x.locked)!;
  assert.equal(lift(s.starter_ast, `${locked.id}/0`), null);
  assert.equal(removeScript(t, s.starter_ast, locked.id), null);
  assert.equal(drop(t, s.starter_ast, piece(s, "wait", s.starter_ast), pile(locked.id, 0)), null);
  assert.deepEqual(spotsFor(t, s.starter_ast, piece(s, "wait", s.starter_ast)).map(spotRef), [`${own.id}@0`]);
});

test("cases : virgule acceptée, lettres refusées, vide possible, menus fermés", () => {
  const s = scene("4e-02+"), t = bench(s), id = s.starter_ast.scripts[0]!.id, ast = drop(t, s.starter_ast, piece(s, "move_steps", s.starter_ast), pile(id, 0))!.ast;
  const steps = (typed: string) => { const next = setValue(t, ast, `${id}/0`, ["steps"], typed); return next && blockAt(next, `${id}/0`)!.args!.steps; };
  assert.deepEqual([steps("2,5"), steps(" -4 "), steps("douze"), steps("")], [2.5, -4, null, null]);
  assert.equal(setValue(t, ast, `${id}/0`, ["steps"], "douze"), null);
  assert.ok(setValue(t, ast, `${id}/0`, ["steps"], ""), "vider une case est permis");
  const box = scene("5e-04+"), n = box.solution_ast.scripts[0]!.id;
  assert.equal(setValue(bench(box), box.solution_ast, `${n}/0`, ["variable"], "inexistante"), null);
});

test("chapeaux : en ajouter, en retirer, sauf si un bloc personnalisé sert encore", () => {
  const s = scene("6e-07+"), t = bench(s);
  const a = addScript(t, s.starter_ast, "hero", "when_flag")!, c = addScript(t, a.ast, "croquis", "when_receive")!;
  assert.deepEqual([c.ast.scripts.length, c.ast.scripts.at(-1)!.hat.args], [s.starter_ast.scripts.length + 2, { message: s.stage.messages[0] }]);
  assert.equal(addScript(t, c.ast, "croquis", "move_steps"), null);
  assert.equal(removeScript(t, c.ast, a.id)!.scripts.length, s.starter_ast.scripts.length + 1);
  const k = scene("4e-05+"), def = k.solution_ast.scripts.find((x) => x.hat.op === "define_block")!;
  assert.equal(removeScript(bench(k), k.solution_ast, def.id), null);
});

test("réserve : que les blocs de la scène, une entrée par boîte et par bloc personnalisé", () => {
  for (const s of allScenes) {
    const own = s.starter_ast.scripts.find((x) => !x.locked) ?? { actor: "hero", hat: { op: "when_flag" } };
    for (const f of toolbox(bench(s), own, s.starter_ast)) for (const { def, given } of f.blocks) {
      assert.ok(s.available_blocks.includes(def.op));
      if (def.shape !== "hat") assert.doesNotThrow(() => newPiece(bench(s), def.op, own, s.starter_ast, given), `${s.id} ${def.op}`);
    }
  }
  const s = scene("4e-05+"), own = s.starter_ast.scripts.find((x) => x.hat.op === "define_block")!, mine = toolbox(bench(s), own, s.starter_ast).find((f) => f.blocks.some((x) => x.def.op === "param"))!;
  assert.deepEqual(mine.blocks.filter((x) => x.def.op !== "define_block").map((x) => x.given), [{ block: "couloir" }, { param: "longueur" }]);
  const made = newPiece(bench(s), "call_block", own, s.starter_ast, { block: "couloir" });
  assert.deepEqual(made.kind === "stack" && made.blocks[0]!.call_args, [null]);
  assert.ok(menuChoices(bench(scene("4e-02+")), own, { name: "target", type: "target" }, s.starter_ast).some((x) => x.value === "porte" && x.label !== "porte"), "les zones portent un vrai nom");
});

test("chaque endroit éclairé accepte vraiment la pièce, dans toutes les scènes", () => {
  for (const s of allScenes) {
    const t = bench(s), own = s.solution_ast.scripts.find((x) => !x.locked)!;
    for (const f of toolbox(t, own, s.solution_ast)) for (const { def, given } of f.blocks) {
      if (def.shape === "hat") continue;
      const p = newPiece(t, def.op, own, s.solution_ast, given);
      for (const where of spotsFor(t, s.solution_ast, p)) assert.deepEqual(problems(t, drop(t, s.solution_ast, p, where)!.ast), [], `${s.id} ${def.op} ${spotRef(where)}`);
    }
  }
});

test("désigner un bloc", () => {
  assert.deepEqual(readRef("hero-1/0/body/2"), { pile: { script: "hero-1", path: [0, "body"] }, index: 2 });
  for (const bad of ["hero-1", "", "hero-1/body/0", "hero-1/0/0", "hero-1/0/body", "hero-1/x"]) assert.equal(readRef(bad), null, bad);
});

test("annuler et rétablir", () => {
  const [a, b, c] = [1, 2, 3].map((n): Ast => ({ scripts: [{ id: `s${n}`, actor: "hero", hat: { op: "when_flag" }, body: [] }] })) as [Ast, Ast, Ast];
  const h = new History(a, 2);
  h.push(b); h.push(b); h.push(c);
  assert.deepEqual([h.undo(), h.undo(), h.canUndo, h.redo()], [b, a, false, b]);
  h.push(a);
  assert.equal(h.canRedo, false);
});

// Le dénouement : ce que la scène montre vient de ce que le script a vraiment fait.
import assert from "node:assert/strict";
import { test } from "node:test";
import { validateContent } from "../src/content/validate.ts";
import { readRawContent } from "../src/content/load-node.ts";
import { diagnose } from "../src/engine/mistakes.ts";
import { judge } from "../src/engine/judge.ts";
import { asSeen, showOf, turnsOf } from "../src/engine/reveal.ts";
import { sketchScene } from "../src/engine/sketches.ts";
import type { Ast, Stmt } from "../src/schemas/index.ts";

const c = validateContent(readRawContent()).content!, all = c.arcs.flatMap((a) => a.scenes.flatMap((s) => s.sketches.map((k) => ({ s, k }))));
/** Joue un niveau avec ce script, et rend le dénouement de l'essai numéro `nth`. */
function play(id: string, body: unknown[], nth = 0) {
  const { s, k } = all.find((x) => x.k.id === id)!, scene = sketchScene(s, k), ast = structuredClone(k.solution_ast) as Ast; ast.scripts[0]!.body = body as Stmt[];
  const a = judge(scene, ast, c.rules); return { outcome: a.outcome, show: showOf(k.reveal!, scene, a.cases[nth]!), slip: diagnose(scene, ast) };
}
const say = (text: unknown) => ({ op: "say_for", args: { text, seconds: 2 } }), box = { op: "variable", args: { variable: "pigeons" } }, add = (delta: number) => ({ op: "change_variable", args: { delta, variable: "pigeons" } }), zero = { op: "set_variable", args: { variable: "pigeons", value: 0 } };
const ask = { op: "ask", args: { question: "Combien de skateboards ?" } }, sum = (op: string, b: number) => ({ op, args: { a: { op: "answer" }, b } });

test("les pigeons : ceux du jour, ceux d'hier, ceux qu'on oublie", () => {
  assert.deepEqual(play("pigeons", [zero, add(3), add(4), say(box)]), { outcome: "success", show: { type: "nuée", said: 7, old: 0, fresh: 7, forgotten: 0, ending: "right" }, slip: null });
  assert.deepEqual(play("pigeons", [add(3), add(4), say(box), zero]).show, { type: "nuée", said: 53, old: 46, fresh: 7, forgotten: 0, ending: "more" });
  assert.deepEqual(play("pigeons", [add(3), say(box), zero, add(4)]).show, { type: "nuée", said: 49, old: 46, fresh: 3, forgotten: 4, ending: "more" });
  assert.deepEqual(play("pigeons", [zero, add(3), say(box), add(4)]).show, { type: "nuée", said: 3, old: 0, fresh: 3, forgotten: 4, ending: "less" });
  assert.equal(play("pigeons", [zero, say(box), add(3), add(4)]).show.ending, "none");
});
test("les skateboards : les roues se posent quatre par quatre", () => {
  const good = [ask, say(sum("multiply", 4))]; for (const [i, n] of [2, 5, 11].entries()) assert.deepEqual(play("atelier-skate", good, i).show, { type: "montage", said: n * 4, wheels: Array(n).fill(4), spare: 0, ending: "right" });
  const plus = play("atelier-skate", [ask, say(sum("add", 4))]); assert.deepEqual(plus.show, { type: "montage", said: 6, wheels: [4, 2], spare: 0, ending: "less" }); assert.equal(plus.slip, "operation");
  assert.deepEqual(play("atelier-skate", [ask, say(sum("multiply", 10))]).show, { type: "montage", said: 20, wheels: [4, 4], spare: 12, ending: "more" });
  // Sans calcul du tout, Croquis ne dit pas que « le calcul est fait » ; un texte sans nombre ne livre rien.
  const none = play("atelier-skate", [ask]); assert.equal(none.show.ending, "none"); assert.equal(none.slip, null); assert.equal(play("atelier-skate", [ask, say("plein")]).show.ending, "none");
});
test("le métro : trop court, le nez dans la porte, dedans, trop loin", () => {
  const go = (steps: number) => play("dernier-metro", [{ op: "move_steps", args: { steps } }]); for (const [n, e] of [[150, "less"], [-20, "less"], [250, "near"], [300, "right"], [350, "more"], [5000, "more"]] as const) { const r = go(n); assert.equal(r.show.ending, e, String(n)); assert.equal(r.outcome === "success", e === "right", String(n)); }
  assert.equal(play("dernier-metro", []).show.ending, "none");
});

test("un gag suit ce que le script a dit : juste, trop, pas assez, ou rien du tout", () => {
  const { s, k } = all.find((x) => x.k.id === "pattes")!, scene = sketchScene(s, k), times = (n: number): Ast => { const a = structuredClone(k.solution_ast); const say = a.scripts[0]!.body.find((b) => b.op === "say_for")!; (say.args!.text as unknown as { args: { b: number } }).args.b = n; return a; };
  const ending = (a: Ast) => { const r = judge(scene, a, c.rules), q = r.cases[r.shown]!, w = showOf(k.reveal!, scene, q); return w.ending; };
  assert.equal(ending(k.solution_ast), "right"); assert.equal(ending(times(20)), "more"); assert.equal(ending(times(2)), "less");
  const mute = structuredClone(k.solution_ast); mute.scripts[0]!.body = mute.scripts[0]!.body.filter((b) => b.op !== "say_for"); assert.equal(ending(mute), "none");
});
test("dans une invention, des pas différents comptent, et une consigne oubliée prive d'applaudissements", () => {
  const at = [{ id: "hero", x: 0, y: 0 }], go = (x: number, y: number) => ({ type: "move", actor: "hero", x, y, how: "jump", at: 0 }) as const;
  assert.equal(turnsOf([go(0, 40), go(0, 0), go(0, 40), go(0, 0)], at), 2); assert.equal(turnsOf([go(0, 40), go(0, 0), go(20, 0)], at), 3);
  const { s, k } = all.find((x) => x.k.id === "entree-heros")!, scene = sketchScene(s, k), plain = structuredClone(k.solution_ast); plain.scripts[0]!.body = plain.scripts[0]!.body.filter((b) => b.op !== "switch_costume");
  const r = judge(scene, plain, c.rules), q = r.cases[r.shown]!; assert.equal(r.outcome, "logic_gap");
  assert.equal(showOf(k.reveal!, scene, asSeen(k.reveal!, q, r.structure.length)).ending, "wrong");
});
test("chaque scène à esquisses a sa case volée et sa moquerie", () => {
  for (const s of c.arcs.flatMap((a) => a.scenes)) assert.ok(!s.sketches.length || c.rules.sketches.erased.taunts[s.id], s.id);
});

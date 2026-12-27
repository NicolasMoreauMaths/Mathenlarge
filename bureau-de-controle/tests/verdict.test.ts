import assert from "node:assert/strict";
import { test } from "node:test";
import { isHalf, judge, secondLook, stampProblem } from "../src/engine/verdict.ts";
import type { StampInput } from "../src/schemas/save.ts";
import { copy, fakeContent } from "./helpers.ts";

const [free, strict] = fakeContent().directives as [ReturnType<typeof fakeContent>["directives"][0], ReturnType<typeof fakeContent>["directives"][0]];
const good = copy("ok", "5e", null), bad = copy("ko", "5e", "RED");
const codes = ["RED", "BLUE"];
const pay = (d: typeof good, input: StampInput) => { const r = judge(d, input, strict); return [r.reward, r.bonus, r.fine]; };

// barème du contenu fictif : verdict juste 10, prime 3, amende 4
const cases: [string, typeof good, StampInput, [number, number, number]][] = [
  ["copie juste validée", good, { stamp: "approve" }, [10, 0, 0]],
  ["copie juste refusée", good, { stamp: "reject", reason: "RED", line_id: "l2" }, [0, 0, 4]],
  ["copie fausse validée", bad, { stamp: "approve" }, [0, 0, 4]],
  ["copie fausse refusée, bon motif et bonne ligne", bad, { stamp: "reject", reason: "RED", line_id: "l2" }, [10, 3, 0]],
  ["bon motif, mauvaise ligne : la moitié", bad, { stamp: "reject", reason: "RED", line_id: "l3" }, [5, 0, 0]],
  ["mauvais motif, bonne ligne", bad, { stamp: "reject", reason: "BLUE", line_id: "l2" }, [10, 0, 0]],
  ["bon motif, aucune ligne", bad, { stamp: "reject", reason: "RED" }, [5, 0, 0]],
  ["bonne ligne, aucun motif", bad, { stamp: "reject", line_id: "l2" }, [10, 0, 0]],
];
for (const [name, dossier, input, expected] of cases) test(`barème : ${name}`, () => assert.deepEqual(pay(dossier, input), expected));

test("diagnostic : juste, faux ou sans objet", () => {
  const r = judge(bad, { stamp: "reject", reason: "BLUE" }, strict);
  assert.deepEqual([r.correct, r.exact_reason, r.exact_line], [false, false, null]);
  assert.ok(isHalf(r));
  const a = judge(good, { stamp: "reject", reason: "RED", line_id: "l1" }, strict);
  assert.deepEqual([a.correct, a.exact_reason, a.exact_line], [false, null, null]);
});

test("en validant, le motif et la ligne choisis avant sont oubliés", () => {
  const r = judge(good, { stamp: "approve", reason: "RED", line_id: "l2" }, strict);
  assert.deepEqual([r.correct, r.reason, r.line_id], [true, null, null]);
});

test("tampon irrecevable", () => {
  assert.equal(stampProblem(bad, { stamp: "reject" }, strict, codes), "reason_missing");
  assert.equal(stampProblem(bad, { stamp: "reject" }, free, codes), null, "motif facultatif le premier jour");
  assert.equal(stampProblem(bad, { stamp: "reject", reason: "GREEN", line_id: "l2" }, strict, codes), "reason_unknown");
  assert.equal(stampProblem(bad, { stamp: "reject", reason: "RED", line_id: "l9" }, strict, codes), "line_unknown");
  assert.equal(stampProblem(bad, { stamp: "approve" }, strict, codes), null);
  assert.equal(stampProblem(bad, { stamp: "reject", reason: "RED" }, strict, codes), "line_missing");
});

test("premier jour : la ligne et l'erreur, avec un deuxième regard qui ne trahit rien", () => {
  const first = { ...strict, second_look: true }, look = (d: typeof good, input: StampInput) => secondLook(d, input, first);
  assert.equal(look(bad, { stamp: "reject", reason: "RED", line_id: "l3" }), "line");
  assert.equal(look(good, { stamp: "reject", reason: "RED", line_id: "l3" }), "line", "le même mot sur une copie juste");
  assert.equal(look(bad, { stamp: "reject", reason: "BLUE", line_id: "l2" }), "reason");
  assert.equal(look(bad, { stamp: "reject", reason: "RED", line_id: "l2" }), null);
  assert.equal(look(bad, { stamp: "approve" }), null);
  assert.equal(secondLook(bad, { stamp: "reject", reason: "RED", line_id: "l3" }, strict), null, "seulement le premier jour");
  const r = judge(bad, { stamp: "reject", reason: "BLUE", line_id: "l2" }, first);
  assert.deepEqual([r.correct, r.reward, r.fine], [false, 5, 0]);
});

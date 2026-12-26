// Un élève qui pose n'importe quoi n'importe où : rien ne plante, rien ne fige, et la relecture reste juste.
import assert from "node:assert/strict";
import { test } from "node:test";
import { addScript, drop, lift, newPiece, setValue, spotsFor, toolbox, type Bench } from "../src/engine/blocks/edit.ts";
import { findHoles, judge } from "../src/engine/judge.ts";
import { makeRng } from "../src/engine/rng.ts";
import { applyEvent } from "../src/engine/sandbox/events.ts";
import { allScenes, content } from "./kit.ts";

const ROUNDS = 12, MOVES = 14;

test(`${ROUNDS} scripts au hasard dans chaque scène`, () => {
  const rng = makeRng(2026), pick = <T>(list: readonly T[]): T => list[Math.floor(rng() * list.length)]!;
  const seen = { success: 0, blocked: 0, logic_gap: 0 };
  let slowest = 0;
  for (const s of allScenes) for (let round = 0; round < ROUNDS; round++) {
    const bench: Bench = { scene: s, palette: content.palette };
    let ast = structuredClone(rng() < 0.5 ? s.starter_ast : s.solution_ast);
    if (!ast.scripts.some((x) => !x.locked)) ast = addScript(bench, ast, "hero", "when_flag")!.ast;
    for (let i = 0; i < MOVES; i++) {
      const own = pick(ast.scripts.filter((x) => !x.locked)), { def, given } = pick(pick(toolbox(bench, own, ast)).blocks);
      if (def.shape === "hat") { ast = addScript(bench, ast, own.actor, def.op)?.ast ?? ast; continue; }
      if (rng() < 0.15 && own.body.length) { ast = lift(ast, `${own.id}/0`, rng() < 0.5)!.ast; continue; }
      const piece = newPiece(bench, def.op, own, ast, given), spots = spotsFor(bench, ast, piece);
      if (spots.length) ast = drop(bench, ast, piece, pick(spots))!.ast;
      const hole = pick([...findHoles(ast), null]);
      if (hole) ast = setValue(bench, ast, hole.ref, hole.slot, pick([0, 1, -3, 7.5, 100, 1e9])) ?? ast;
    }
    const start = performance.now(), r = judge(s, ast, content.rules);
    slowest = Math.max(slowest, performance.now() - start);
    seen[r.outcome]++;
    for (const k of r.cases) {
      assert.equal(k.events.at(-1)?.type, "end");
      assert.ok(k.events.at(-1)!.at <= s.validation_rules.time_limit + 0.05);
      const view = structuredClone(k.opening);
      for (const e of k.events) applyEvent(view, e);
      for (const a of Object.values(view.actors)) assert.ok(Number.isFinite(a.x) && Number.isFinite(a.y) && a.direction > -180 && a.direction <= 180);
      if (k.outcome !== "success") assert.ok(k.blocked_text ?? k.notice ?? k.feedback[0], `${s.id} : échec sans explication`);
    }
  }
  assert.ok(seen.blocked > 0 && seen.logic_gap > 0, JSON.stringify(seen));
  assert.ok(slowest < 1000, `${slowest} ms pour un lancement`);
  console.log(seen, `lancement le plus lent : ${slowest.toFixed(0)} ms`);
});

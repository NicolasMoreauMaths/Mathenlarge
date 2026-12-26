// Les gestes d'enquête : chaque casse-tête a une solution, n'est pas déjà résolu, et refuse les mauvaises réponses.
import assert from "node:assert/strict";
import { test } from "node:test";
import { grilleRead, mixedPipes, pipeFlow, pressLight, rightGesture, shuffled, solved, solveLights, tangle, type Gesture } from "../src/engine/gestures.ts";
import { GESTURE_TYPES, type Interaction, type Play } from "../src/schemas/index.ts";
import { errorsAfter } from "./broken.ts";
import { allScenes, content } from "./kit.ts";

const clues = allScenes.flatMap((s) => s.escape_clues.map((c) => ({ at: `${s.id}/${c.id}`, id: c.id, i: c.interaction })));
const ok = (i: Interaction, g: Gesture, id = "x") => solved(i, g, id, content.rules);

test("tous les gestes servent, et l'enquête reste variée", () => {
  const used = new Set(clues.map((c) => c.i.type));
  assert.deepEqual(GESTURE_TYPES.filter((t) => !used.has(t)), []);
  assert.ok(clues.filter((c) => c.i.type === "inspect").length <= 10, "trop d'objets à seulement regarder");
  for (const s of allScenes) assert.ok(new Set(s.escape_clues.map((c) => c.interaction.type)).size >= Math.min(3, s.escape_clues.length - 1), `${s.id} : gestes trop semblables`);
});

test("le geste juste réussit partout, et ne rien faire échoue", () => {
  for (const { at, id, i } of clues) {
    if (i.type === "inspect") continue;
    const right = rightGesture(i, id);
    assert.ok(right && ok(i, right, id), at);
    if (i.type === "flip") continue;
    const idle = { share: 0, order: [], text: "", value: NaN, end: -1, tries: 0, seed: 0, found: [], stops: [], cogs: [], used: [], turns: i.type === "pipes" ? mixedPipes(i, id, 3) : 0, open: -1, played: [], links: [], hits: 0, caught: 0, turn: 0, presses: [], marked: 0, type: i.type } as unknown as Gesture;
    assert.equal(ok(i, idle, id), false, at);
  }
});

test("mélanges et câbles : jamais déjà résolus, toujours les mêmes pour une même partie", () => {
  for (let seed = 0; seed < 150; seed++) {
    assert.ok(shuffled(4, "a", seed).some((x, i) => x !== i));
    const t = tangle(5, "a", seed, 0);
    assert.deepEqual([...t.ends].sort(), [0, 1, 2, 3, 4]); assert.deepEqual(tangle(5, "a", seed, 0), t); assert.ok(t.lit >= 0 && t.lit < 5);
  }
  const ends = new Set([...Array(12).keys()].map((n) => { const t = tangle(5, "a", 1, n); return t.ends[t.lit]; }));
  assert.ok(ends.size > 2, "après une erreur, la bonne prise change");
});

test("tuyaux : la solution coule, le mélange non, et l'encre s'arrête à un raccord fermé", () => {
  for (const { at, id, i } of clues) if (i.type === "pipes") { assert.ok(pipeFlow(i, []).out, at); for (let s = 0; s < 40; s++) assert.equal(pipeFlow(i, mixedPipes(i, id, s)).out, false, at); }
  const p = { rows: ["─┐ ", " └─"], enter: 0, exit: 1 };
  assert.deepEqual([pipeFlow(p, []).out, pipeFlow(p, [1]).wet.size, pipeFlow(p, [0, 2]).wet.size], [true, 0, 1]);
});

test("interrupteurs et cache percé", () => {
  assert.deepEqual(pressLight([false, false, false, false], 1), [true, true, true, false]);
  assert.equal(solveLights([true, false]) === null, true, "deux lampes liées ne s'allument pas toujours");
  for (const { at, i } of clues) if (i.type === "grille") for (const q of [0, 1, 2, 3]) assert.equal(grilleRead(i, q) === i.plain.replace(/ /g, ""), q === i.turn, at);
});

test("casse-tête mal écrits : le contrôle du contenu les refuse", () => {
  type Bank = Parameters<Parameters<typeof errorsAfter>[0]>[0];
  const play = <T extends Interaction["type"]>(b: Bank, scene: string, type: T) => b.scene(scene).escape_clues.map((c: { interaction: Interaction }) => c.interaction).find((i: Interaction) => i.type === type) as Play<T>;
  const says = (change: (b: Bank) => void, what: RegExp) => assert.match(errorsAfter(change), what);
  says((b) => { play(b, "5e-02", "balance").target = 100; }, /pas de solution/);
  says((b) => { play(b, "5e-05", "tune").target = 200; }, /pas sur le cadran/);
  says((b) => { play(b, "5e-05", "pipes").rows = ["─┐ ┌─", " │ └ "]; }, /ne relie pas/);
  says((b) => { play(b, "4e-02", "safe").stops = [40, 3]; }, /pas sur le cadran/);
  says((b) => { play(b, "4e-03", "lights").start = [true, true, true]; }, /déjà allumé/);
  says((b) => { play(b, "3e-07", "grille").plain = "AUTRE"; }, /le cache fait lire/);
  says((b) => { for (const x of play(b, "6e-06", "compare").items) delete x.change; }, /différence/);
  says((b) => { play(b, "5e-04", "drawers").answer = 7; }, /tiroir n'existe pas/);
  says((b) => { b.scene("6e-02").escape_clues[0].text = "Une dalle mesure 40 pas."; }, /geste inutile/);
});

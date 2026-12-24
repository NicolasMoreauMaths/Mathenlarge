// Énigmes à code : une seule solution, retrouvée ici à partir des seuls indices
// montrés à l'élève quand c'est possible, et une place dans les rencontres.

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { readdirSync } from "node:fs";
import { loadContent } from "../src/content/load-node.ts";
import { checkAnswer, goodWheels } from "../src/engine/math/check.ts";
import { evaluate, parseExpression } from "../src/engine/math/expr.ts";
import { splitMathText } from "../src/engine/math/text.ts";
import { makeExercise } from "../src/engine/models.ts";
import { emptyHistory, pickExercise } from "../src/engine/quiz.ts";
import { rngFromSeed } from "../src/engine/rng.ts";
import { drawLock, eventChoose, newRun, reachable, resolvePending } from "../src/engine/run.ts";
import { enigmes } from "../src/models/enigmes.ts";
import type { Exercise } from "../src/schemas/math-bank.ts";

const content = loadContent();
const LEVELS = ["5e", "4e", "3e"] as const;
const each = (lock: string, check: (ex: Exercise, level: string) => void): void => {
  for (const m of enigmes.filter((x) => x.lock === lock)) for (let i = 0; i < 150; i++) check(makeExercise(m, i * 104729 + 7), m.level);
};
const texts = (ex: Exercise) => ex.clues!.map((c) => c.text);

describe("énigmes à code", () => {
  it("le casier : un seul nombre respecte les trois indices", () => {
    const digit = (x: number) => ({ c: Math.floor(x / 100), d: Math.floor(x / 10) % 10, u: x % 10 });
    const rules: [RegExp, (x: number, n: number) => boolean][] = [
      [/multiple de 5, mais il est impair/, (x) => x % 5 === 0 && x % 2 === 1],
      [/multiple de 10\./, (x) => x % 10 === 0], [/multiple de 9\./, (x) => x % 9 === 0],
      [/seul nombre premier pair/, (x) => x % 10 === 2], [/unités est le carré de 3/, (x) => x % 10 === 9], [/a pour carré 49/, (x) => x % 10 === 7],
      [/dizaines est le double de mon chiffre des centaines/, (x) => digit(x).d === 2 * digit(x).c],
      [/centaines est le double de mon chiffre des dizaines/, (x) => digit(x).c === 2 * digit(x).d],
      [/dizaines est le triple/, (x) => digit(x).d === 3 * digit(x).c],
      [/centaines a 5 de plus/, (x) => digit(x).c === digit(x).d + 5], [/dizaines a 5 de plus/, (x) => digit(x).d === digit(x).c + 5],
      [/somme de mes trois chiffres est (\d+)/, (x, n) => digit(x).c + digit(x).d + digit(x).u === n],
    ];
    each("casier", (ex) => {
      const list = texts(ex).map((t) => { const r = rules.find(([re]) => re.test(t)); assert.ok(r, t); const n = Number(r![0].exec(t)![1] ?? 0); return (x: number) => r![1](x, n); });
      const ok = Array.from({ length: 900 }, (_, i) => i + 100).filter((x) => list.every((f) => f(x)));
      assert.deepEqual(ok, [Number(ex.answer)], ex.id);
    });
  });
  it("le coffre : les trois lignes ne laissent qu'un code possible", () => {
    each("coffre", (ex) => {
      const names = [...ex.prompt.matchAll(/:([a-z-]+):/g)].map((m) => m[0]);
      assert.equal(new Set(names).size, 3);
      const holds = (code: string) => texts(ex).every((t) => {
        const [a, b] = names.reduce((s, name, i) => s.replaceAll(name, code[i]!), t).replaceAll("×", "*").replaceAll("−", "-").split(" = ");
        return evaluate(parseExpression(a!)) === evaluate(parseExpression(b!));
      });
      const ok = Array.from({ length: 1000 }, (_, i) => String(i).padStart(3, "0")).filter(holds);
      assert.deepEqual(ok, [ex.answer], ex.id);
    });
  });
  it("les pancartes : les résultats, rangés comme le dit la flèche", () => {
    each("pancartes", (ex) => {
      const up = ex.prompt.includes("Du plus petit au plus grand");
      const v = texts(ex).map((t) => evaluate(parseExpression(splitMathText(t)[0]!.value)));
      assert.equal(v.sort((a, b) => (up ? a - b : b - a)).map((x) => Math.round(x * 1e6) / 1e6).join(""), ex.answer, ex.id);
      assert.equal(new Set(v).size, 3, ex.id);
    });
  });
  it("le message : on le relit en reculant chaque lettre de la clé", () => {
    const words = ["", "UN", "DEUX", "TROIS", "", "CINQ", "SIX", "SEPT", "HUIT", "NEUF"];
    each("message", (ex) => {
      const [paper, , say] = texts(ex);
      const keys = Array.from({ length: 25 }, (_, i) => i + 1).filter((x) => {
        const m = /multiplie par (\d+), j'ajoute (\d+) et je trouve (\d+)/.exec(say!);
        if (m) return x * Number(m[1]) + Number(m[2]) === Number(m[3]);
        const [a, b] = splitMathText(say!).find((s) => s.kind === "math")!.value.split(" = ");
        return evaluate(parseExpression(a!), { x }) === evaluate(parseExpression(b!), { x });
      });
      assert.equal(keys.length, 1, ex.id);
      const back = paper!.split(" · ").map((w) => [...w].map((l) => String.fromCharCode(((l.charCodeAt(0) - 65 - keys[0]! + 26) % 26) + 65)).join(""));
      assert.equal(back.map((w) => words.indexOf(w)).join(""), ex.answer, ex.id);
    });
  });
  it("la pendule : l'heure recalculée à partir des papiers", () => {
    each("pendule", (ex) => {
      const all = texts(ex).join(" ").replace(/(\d) (?=\d{3})/g, "$1").replaceAll(",", ".");
      const [, h, min] = /à (\d+) h (\d+)/.exec(all)!;
      let t = Number(h) * 60 + Number(min);
      for (const m of all.matchAll(/pendant (?:(\d+) h ?)?(?:(\d+) min)?/g)) t += Number(m[1] ?? 0) * 60 + Number(m[2] ?? 0);
      const speed = Number(/à (\d+) km\/h/.exec(all)?.[1] ?? 0), laps = /(\d) tours de (\d+) m/.exec(all), km = /parcourt ([\d.]+) km/.exec(all);
      if (speed) t += ((laps ? Number(laps[1]) * Number(laps[2]) / 1000 : Number(km![1])) / speed) * 60;
      assert.equal(String(Math.floor(t / 60)).padStart(2, "0") + String(Math.round(t % 60)).padStart(2, "0"), ex.answer, ex.id);
    });
  });
  it("le bulletin et le plan : les réponses se relisent sur les données", () => {
    each("bulletin", (ex) => {
      const [notes, ...asks] = texts(ex), v = notes!.split(" ; ").map(Number).sort((a, b) => a - b);
      const read = asks.map((a) => /moyenne/.test(a) ? v.reduce((x, y) => x + y) / v.length : /médiane/.test(a) ? v[(v.length - 1) / 2] : /étendue/.test(a) ? v.at(-1)! - v[0]! : /nombre de notes/.test(a) ? v.length : v.find((x, i) => v[i + 1] === x));
      assert.equal(read.join(""), ex.answer, ex.id);
    });
    each("plan", (ex, level) => {
      if (level === "3e" || ex.figure?.kind !== "plane") return;
      const at = (name: string) => (ex.figure as { points: { name: string; x: number; y: number }[] }).points.find((p) => p.name === name)!;
      const read = texts(ex).map((t) => {
        const p = at(/ (?:de|d') ?([A-Z])\b/.exec(t)![1]!), up = Number(/de (\d) carreaux/.exec(t)?.[1] ?? 0);
        return /^l'abscisse du symétrique/.test(t) ? -p.x : /^l'abscisse/.test(t) ? p.x : p.y + up;
      });
      assert.equal(read.join(""), ex.answer, ex.id);
    });
  });
  it("les petits dessins cités existent, et le code n'est jamais 000 (position de départ des roues)", () => {
    const icons = new Set(readdirSync(new URL("../src/assets/icons/", import.meta.url)).map((f) => f.replace(".svg", "")));
    for (const m of enigmes) for (let i = 0; i < 40; i++) {
      const ex = makeExercise(m, i);
      for (const [, name] of [ex.prompt, ...texts(ex), ...ex.solution_steps].join(" ").matchAll(/:([a-z]+-[a-z-]+):/g)) assert.ok(icons.has(name!), name);
      assert.doesNotMatch(String(ex.answer), /^0+$/);
    }
  });
  it("le cadenas compte les roues bien placées", () => {
    const ex = makeExercise(enigmes[0]!, 1), code = String(ex.answer);
    assert.equal(checkAnswer(ex, code).status, "correct");
    assert.equal(goodWheels(ex, code), 3);
    const other = String((Number(code[0]) + 1) % 10) + code.slice(1);
    assert.equal(checkAnswer(ex, other).status, "wrong");
    assert.equal(goodWheels(ex, other), 2);
  });
  it("une énigme ne sort jamais en combat, et chacune a sa rencontre", () => {
    const rng = rngFromSeed("combat"), h = emptyHistory();
    for (const level of LEVELS) for (let i = 0; i < 300; i++) assert.notEqual(pickExercise(content.exercises, { tags: ["calcul", "litteral", "donnees", "fractions", "geometrie", "proportionnalite"], level, range: [1, 5] }, h, rng, 40, content.models)!.type, "code");
    const used = Object.values(content.events).flatMap((e) => e.choices.flatMap((c) => c.code ?? []));
    assert.deepEqual([...used].sort(), [...new Set(enigmes.map((m) => m.lock!))].sort());
  });
  it("une rencontre à code récompense selon l'issue ; la photocopieuse double une carte", () => {
    for (const quiz of ["correct", "wrong"] as const) {
      const run = newRun(content, { seed: "CODE", level: "4e" });
      run.position = reachable(run)[0]!;
      run.screen = { kind: "event", event: "casier-113" };
      assert.equal(drawLock(run, content, "casier")!.level, "4e");
      assert.throws(() => eventChoose(run, content, 0), /issue attendue/);
      const relics = run.relics.length;
      eventChoose(run, content, 0, quiz);
      assert.equal(run.relics.length - relics, quiz === "correct" ? 1 : 0);
    }
    const run = newRun(content, { seed: "COPIE", level: "4e" });
    run.position = reachable(run)[0]!;
    run.gold = 30;
    run.screen = { kind: "event", event: "photocopieuse" };
    eventChoose(run, content, 0);
    const before = run.deck.length, card = run.deck[2]!;
    resolvePending(run, content, card.uid);
    assert.equal(run.gold, 0);
    assert.equal(run.deck.length, before + 1);
    assert.equal(run.deck.at(-1)!.id, card.id);
    assert.notEqual(run.deck.at(-1)!.uid, card.uid);
  });
});

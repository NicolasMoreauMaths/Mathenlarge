// Les modèles de questions, contrôlés en masse : chaque modèle tourne des
// centaines de fois, et les réponses sont recalculées par un autre chemin que
// celui qui a servi à les fabriquer (l'énoncé lui-même).

import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { checkModels } from "../src/content/validate.ts";
import { loadContent } from "../src/content/load-node.ts";
import { parseNumeric } from "../src/engine/math/check.ts";
import { equivalent, evaluate, hasHole, nearlyEqual, parseExpression as parse, parseRelation, variablesOf } from "../src/engine/math/expr.ts";
import type { Node } from "../src/engine/math/expr.ts";
import { splitMathText } from "../src/engine/math/text.ts";
import { exerciseById, fingerprint, makeExercise } from "../src/engine/models.ts";
import type { Exercise } from "../src/schemas/math-bank.ts";
import { MODELS } from "../src/models/index.ts";
import { emptyHistory, pickExercise } from "../src/engine/quiz.ts";
import { rngFromSeed } from "../src/engine/rng.ts";

const RUNS = 200;
const game = loadContent();
const themes = game.rules.themes.map((t) => t.id);
const samples = MODELS.map((m) => ({ m, list: Array.from({ length: RUNS }, (_, i) => makeExercise(m, i * 7919 + 13)) }));
const every = (check: (ex: Exercise) => void) => { for (const { list } of samples) for (const ex of list) check(ex); };
const where = (ex: Exercise) => `${ex.id} — ${ex.prompt} → ${ex.answer}`;
const maths = (text: string) => splitMathText(text).filter((s) => s.kind === "math").map((s) => s.value);
const close = (a: number, b: number) => nearlyEqual(a, b, 1e-7);
const isNumber = (n: Node) => variablesOf(n).size === 0 && !hasHole(n);

describe("modèles de questions", () => {
  test("chaque question fabriquée passe les mêmes contrôles qu'un exercice de banque", () => {
    assert.deepEqual(checkModels(MODELS, themes, RUNS).slice(0, 10), []);
  });

  test("« Calcule » : la valeur de l'expression est bien la réponse", () => {
    let seen = 0;
    every((ex) => {
      if (!/^Calcule( [^:$]*)? ?: \$/.test(ex.prompt)) return;
      const src = maths(ex.prompt)[0]!, node = parse(src);
      if (!isNumber(node)) return;
      const given = ex.type === "qcm" ? evaluate(parse(maths(String(ex.answer))[0]!)) : parseNumeric(ex.answer)!.value;
      assert.ok(close(evaluate(node), given), where(ex));
      seen++;
    });
    assert.ok(seen > 5000, `seulement ${seen} calculs vérifiés`);
  });

  test("« Résous l'équation » : la solution rend les deux membres égaux", () => {
    let seen = 0;
    every((ex) => {
      if (!ex.prompt.startsWith("Résous l'équation") || ex.type !== "numeric") return;
      const rel = parseRelation(maths(ex.prompt)[0]!), x = parseNumeric(ex.answer)!.value;
      const [a, b] = rel.parts.map((side) => evaluate(side, { x }));
      assert.ok(close(a!, b!), where(ex));
      const [c, d] = rel.parts.map((side) => evaluate(side, { x: x + 1 }));
      assert.ok(!close(c!, d!), `toute valeur conviendrait : ${where(ex)}`);
      seen++;
    });
    assert.ok(seen > 2000, `seulement ${seen} équations vérifiées`);
  });

  test("réduire, développer, factoriser : la réponse est égale à l'expression de départ", () => {
    let seen = 0;
    every((ex) => {
      if (!/^(Réduis|Développe|Factorise|Supprime les parenthèses)/.test(ex.prompt)) return;
      const answer = ex.type === "qcm" ? maths(String(ex.answer))[0]! : String(ex.answer);
      assert.ok(equivalent(parse(maths(ex.prompt)[0]!), parse(answer)), where(ex));
      if (ex.type === "qcm") for (const c of ex.choices!) if (c !== ex.answer) assert.ok(!equivalent(parse(maths(c)[0]!), parse(answer)), `deux bonnes propositions : ${where(ex)}`);
      seen++;
    });
    assert.ok(seen > 3000, `seulement ${seen} expressions vérifiées`);
  });

  test("dans les corrections, toutes les égalités entre nombres sont vraies", () => {
    let seen = 0;
    every((ex) => {
      for (const step of ex.solution_steps) for (const src of maths(step)) {
        const rel = parseRelation(src);
        rel.ops.forEach((op, i) => {
          const a = rel.parts[i]!, b = rel.parts[i + 1]!;
          if (!isNumber(a) || !isNumber(b)) return;
          const x = evaluate(a), y = evaluate(b), ok = op === "=" ? close(x, y) : op === "≠" ? !close(x, y) : op === "≈" ? Math.abs(x - y) < 0.06 : op === "<" ? x < y : op === ">" ? x > y : true;
          assert.ok(ok, `${ex.id} : « ${src} » est faux`);
          seen++;
        });
      }
    });
    assert.ok(seen > 30000, `seulement ${seen} égalités vérifiées`);
  });

  test("QCM : une seule bonne proposition quand elles se calculent", () => {
    every((ex) => {
      if (ex.type !== "qcm") return;
      const value = (c: string) => { const m = maths(c); if (m.length !== 1 || c.trim() !== `$${m[0]}$`) return null; const r = parseRelation(m[0]!); return r.parts.length === 1 && isNumber(r.parts[0]!) ? evaluate(r.parts[0]!) : null; };
      const right = value(String(ex.answer));
      if (right === null || /(écri|forme|simplifi|irréductible|décompos|scientifique)/i.test(ex.prompt)) return;
      for (const c of ex.choices!) { const v = value(c); if (c !== ex.answer && v !== null) assert.ok(!close(v, right), `${where(ex)} : « ${c} » convient aussi`); }
    });
  });

  test("l'indice ne donne jamais la réponse", () => {
    const bad = new Set<string>();
    every((ex) => {
      const answer = String(ex.answer).replace(/\$/g, "").replace(/\s/g, "").replace(".", ",");
      const asked = new Set<string>(ex.prompt.replace(/ (?=\d{3})/g, "").match(/\d+(,\d+)?/g) ?? []);
      const told: string[] = ex.hint.replace(/ (?=\d{3})/g, "").match(/\d+(,\d+)?(?!\d| ?%)/g) ?? []; // « 100 % » n'est pas la réponse 100
      if (told.includes(answer) && !asked.has(answer)) bad.add(`${ex.id.replace(/-[^-]*$/, "")} (${answer}) : ${ex.hint}`);
    });
    assert.deepEqual([...bad].slice(0, 10), []);
  });

  test("les textes ne laissent pas traîner d'écriture de programmeur", () => {
    every((ex) => {
      const all = [ex.prompt, ex.hint, ...ex.solution_steps, ...(ex.choices ?? []), ...(ex.table ?? []).flat(), ...(ex.solution_table ?? []).flat()];
      for (const text of all) {
        const plain = splitMathText(text).filter((s) => s.kind !== "math").map((s) => s.value).join("§");
        assert.doesNotMatch(plain, /\d\.\d|\*|(^|[\s(])-\d|  | ,| \.(\s|$)/, `${ex.id} : ${text}`);
        for (const src of maths(text)) assert.doesNotMatch(src, /\+ -|- -|\+ \+|\d\.\d/, `${ex.id} : ${src}`);
      }
      for (const src of maths(ex.prompt)) assert.doesNotMatch(src, /(^|[^\d,])1[a-z]/, `${ex.id} : ${src}`);
    });
  });

  test("chaque modèle donne plusieurs questions différentes", () => {
    const poor = samples.map(({ m, list }) => [m.id, new Set(list.map(fingerprint)).size] as const).filter(([, n]) => n < 8);
    assert.deepEqual(poor.map(String), []);
  });

  test("chaque thème, chaque classe et chaque difficulté a au moins deux modèles", () => {
    const missing: string[] = [];
    for (const theme of themes) for (const level of ["5e", "4e", "3e"]) for (let k = 1; k <= 5; k++) {
      const n = MODELS.filter((m) => m.theme === theme && m.level === level && m.difficulty === k).length;
      if (n < 2) missing.push(`${theme} ${level} difficulté ${k} : ${n}`);
    }
    assert.deepEqual(missing, []);
  });

  test("un identifiant suffit à retrouver la question, au mot près", () => {
    for (const { list } of samples) assert.deepEqual(exerciseById(game, list[0]!.id), list[0]);
    assert.equal(exerciseById(game, "inconnu-5e-m-rien-abc"), null);
    assert.equal(exerciseById(game, game.exercises[0]!.id), game.exercises[0]);
  });

  test("dans une partie, une question ne revient presque jamais ; sur trois parties, rarement", () => {
    for (const level of ["5e", "4e", "3e"] as const) {
      const rng = rngFromSeed(`serie-${level}`), h = emptyHistory();
      const seen = Array.from({ length: 480 }, (_, i) => {
        const lo = 1 + (i % 4);
        return fingerprint(pickExercise(game.exercises, { tags: [themes[i % themes.length]!], level, range: [lo, lo + 1] }, h, rng, 40, game.models)!);
      });
      assert.ok(new Set(seen.slice(0, 160)).size >= 156, level);
      assert.ok(new Set(seen).size > 480 * 0.85, `${level} : ${new Set(seen).size} questions différentes sur 480`);
    }
  });
});

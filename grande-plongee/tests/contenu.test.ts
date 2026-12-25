import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { NIVEAUX } from "../src/contenu/niveaux.ts";
import { CREATURES } from "../src/contenu/creatures.ts";
import { isCorrect } from "../src/contenu/correcteur.js";
import { Hasard } from "../src/moteur/hasard.ts";
import { ECARTEES, lire } from "../atelier/extraire.ts";
const N = NIVEAUX["3e"]!, page = lire("3emelestarterfinal.html"), toutes = N.starters.flatMap((s) => s.questions);

test("les questions sont celles de la page, sauf celles écartées exprès", () => {
  const p = page.starters.flatMap((s) => s.questions); assert.equal(p.length, 320); assert.equal(toutes.length, 320 - Object.keys(ECARTEES).length);
  for (const q of toutes) { const o = p.find((x) => x.id === q.id)!; assert.equal(q.e, o.e, q.id); assert.equal(q.a, o.a, q.id); assert.deepEqual(q.rep, JSON.parse(JSON.stringify(o.rep ?? null)) ?? undefined, q.id); }
});
test("le correcteur du jeu rend le même verdict que celui de la page", () => {
  const src = readFileSync(new URL("../src/contenu/correcteur.js", import.meta.url), "utf8"); assert.ok(src.includes(page.correcteur.trim().slice(0, 4000)));
  const deLaPage = runInNewContext(`${page.correcteur}\n;isCorrect`, { document: { createElement: () => ({}) } }) as typeof isCorrect;
  for (const q of toutes) if (!q.qcm) for (const g of [...(q.rep ?? []), "0", "x", "12,5", "-3"]) assert.equal(isCorrect(q, g), deLaPage(q, g), `${q.id} ${g}`);
});
test("chaque réponse attendue est acceptée, et le vide jamais", () => { for (const q of toutes) if (q.qcm) assert.equal(q.qcm.filter((c) => c.correct).length, 1, q.id); else { for (const r of q.rep!) assert.ok(isCorrect(q, r), `${q.id} : ${r}`); assert.ok(!isCorrect(q, "")); } });
test("variantes : 60 tirages chacune, toutes justes, différentes et bien écrites", () => {
  for (const [id, f] of Object.entries(N.variantes)) {
    const o = toutes.find((q) => q.id === id); assert.ok(o, id); const vues = new Set<string>();
    for (let g = 1; g <= 60; g++) {
      const v = f(new Hasard(g * 97)); vues.add(v.e);
      assert.ok(!/NaN|undefined|Infinity|\+ -|- -|\{\}|\(s\)/.test(v.e + v.a + (v.d ?? "")), `${id} : ${v.e} ${v.a}`);
      assert.equal((v.e + v.a).split("$").length % 2, 1, `${id} : dollars`);
      if (v.qcm) { assert.equal(v.qcm.filter((c) => c.correct).length, 1); assert.equal(new Set(v.qcm.map((c) => c.text)).size, v.qcm.length, `${id} : ${v.qcm.map((c) => c.text)}`); }
      else for (const r of v.rep!) { assert.ok(isCorrect(v, r), `${id} : ${r}`); assert.ok(isCorrect(v, r.replace(".", ",")), `${id} : ${r} avec une virgule`); }
    }
    assert.ok(vues.size >= 3, `${id} : ${vues.size} énoncés`);
  }
});
test("variantes : le résultat se retrouve en refaisant le calcul", () => {
  let n = 0;
  for (const [id, f] of Object.entries(N.variantes)) for (let g = 1; g <= 40; g++) {
    const v = f(new Hasard(g * 31)), m = /^Calculer :<br><br>\$\$(.+)\$\$$/.exec(v.e); if (!m || !v.rep) continue;
    const ex = m[1]!.replace(/\{,\}/g, ".").replace(/\\,/g, "").replace(/\\dfrac\{([^{}]+)\}\{([^{}]+)\}/g, "(($1)/($2))").replace(/\\sqrt\{(\d+)\}/g, "Math.sqrt($1)").replace(/\\times/g, "*").replace(/\\div/g, "/").replace(/\^\{([^{}]+)\}/g, "**($1)").replace(/\^(\d)/g, "**$1").replace(/(^|[^\w)*])-(\d)/g, "$1 -$2");
    const vrai = Number(runInNewContext(ex.replace(/^\s*-(\S+)/, "(0-$1)"), { Math })), dit = v.rep[0]!.includes("/") ? Number(v.rep[0]!.split("/")[0]) / Number(v.rep[0]!.split("/")[1]) : Number(v.rep[0]);
    assert.ok(Math.abs(vrai - dit) < 1e-9, `${id} : ${ex} = ${vrai}, annoncé ${dit}`); n++;
  }
  assert.ok(n > 1500, `${n} calculs refaits`);
});
test("coups de pouce : questions réelles, courts, sans formule ni réponse", () => {
  for (const [id, t] of Object.entries(N.aides)) { assert.ok(toutes.some((q) => q.id === id) || ECARTEES[id], id); assert.ok(t.length <= 150, `${id} : ${t.length}`); assert.ok(!/[$×÷=]/.test(t), id); }
});
test("une créature par Starter, noms tous différents", () => { assert.equal(CREATURES.length, N.starters.length); assert.equal(new Set(CREATURES.map((c) => c.nom)).size, CREATURES.length); });

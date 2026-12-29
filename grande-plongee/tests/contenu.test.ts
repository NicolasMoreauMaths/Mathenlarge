import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { NIVEAUX } from "../src/contenu/niveaux.ts";
import { CREATURES, nommer } from "../src/contenu/creatures.ts";
import { isCorrect } from "../src/contenu/correcteur.js";
import { Hasard } from "../src/moteur/hasard.ts";
import { estJuste } from "../src/moteur/correction.ts";
import { ECARTEES, PAGES, lire } from "../atelier/extraire.ts";
import { ADAPTATIONS as DE4 } from "../src/contenu/4e-choix.ts";
import { ADAPTATIONS as DE5 } from "../src/contenu/5e-choix.ts";
import { ADAPTATIONS as DE2 } from "../src/contenu/2nde-choix.ts";
import { ADAPTATIONS as DE1 } from "../src/contenu/1ere-choix.ts";
import { ADAPTATIONS as DESPE } from "../src/contenu/1erespe-choix.ts";
import { ADAPTATIONS as DE6 } from "../src/contenu/6e-choix.ts";
import type { Adaptation } from "../src/moteur/questions.ts";
const CHANGE: Record<string, Record<string, Adaptation>> = { "4e": DE4, "5e": DE5, "6e": DE6, "2nde": DE2, "1ere": DE1, "1erespe": DESPE };
/** Calcule une expression écrite pour KaTeX ou tapée par un élève, avec les valeurs de ses lettres. */
function calculer(t: string, v: Record<string, number>): number {
  const js = t.replace(/\\left|\\right|\\,|\s/g, "").replace(/\{,\}/g, ".").replace(/\\dfrac\{([^{}]+(?:\{[^{}]*\}[^{}]*)*)\}\{([^{}]+(?:\{[^{}]*\}[^{}]*)*)\}/g, "(($1)/($2))").replace(/\\sqrt\{([^{}]+)\}/g, "R($1)").replace(/\\times/g, "*").replace(/\\div/g, "/").replace(/(\d|\)|[abhnxyz])(?=[abhnxyzR(])/g, "$1*").replace(/R\*\(/g, "R(").replace(/([abnxyz])(?=\d)/g, "$1*")
    .replace(/\^\{([^{}]+)\}/g, "**($1)").replace(/\^(\d)/g, "**$1").replace(/(^|[(+\-*/])-(\([^()]*\)|[\d.]+|[abnxyz])\*\*/g, "$1(-1)*$2**");
  if (/\\/.test(js)) throw new Error(`illisible : ${t} → ${js}`);
  return Number(runInNewContext(js.replace(/--/g, "+"), { ...v, R: Math.sqrt }));
}
for (const [niveau, N] of Object.entries(NIVEAUX)) {
const page = lire(PAGES[niveau]!), toutes = N.starters.flatMap((s) => s.questions), change = CHANGE[niveau] ?? {}, ecartees = Object.keys(ECARTEES).filter((id) => id.startsWith(niveau));

test(`${niveau} · les questions sont celles de la page, sauf celles écartées exprès`, () => {
  const p = page.starters.flatMap((s) => s.questions); assert.equal(p.length, 320); assert.equal(toutes.length, 320 - ecartees.length); for (const id of Object.keys(change)) assert.ok(toutes.some((q) => q.id === id), id);
  for (const q of toutes) { const o = p.find((x) => x.id === q.id)!; if (!change[q.id]?.e) assert.equal(q.e, o.e, q.id); if (!change[q.id]?.a) assert.equal(q.a, o.a, q.id); if (!change[q.id]?.rep) assert.deepEqual(q.rep, JSON.parse(JSON.stringify(o.rep ?? null)) ?? undefined, q.id); }
});
test(`${niveau} · le correcteur du jeu rend le même verdict que celui de la page`, () => {
  const src = readFileSync(new URL("../src/contenu/correcteur.js", import.meta.url), "utf8"); if (niveau === "3e") assert.ok(src.includes(page.correcteur.trim().slice(0, 4000)));
  const deLaPage = runInNewContext(`${page.correcteur}\n;isCorrect`, { document: { createElement: () => ({}) } }) as typeof isCorrect;
  const fois2 = (r: string) => r.replace(/^(-?\d+)\/(\d+)$/, (_, a, b) => `${2 * a}/${2 * b}`);
  for (const q of toutes) if (!q.qcm && !q.juge && !change[q.id]?.rep && !/facteurs premiers/.test(q.e)) for (const g of [...(q.rep ?? []), ...(q.rep ?? []).map(fois2), "0", "x", "12,5", "-3"]) if (niveau === "3e" || (!q.exact && !/simplifier|irréductible/i.test(q.e))) assert.equal(estJuste(q, g), deLaPage(q, g), `${q.id} ${g}`);
});
test(`${niveau} · chaque réponse attendue est acceptée, et le vide jamais`, () => { for (const q of toutes) if (q.qcm) assert.equal(q.qcm.filter((c) => c.correct).length, 1, q.id); else { for (const r of q.rep!) assert.ok(estJuste(q, r) || (/facteurs premiers/.test(q.e) && /^\d+$/.test(r)), `${q.id} : ${r}`); assert.ok(!estJuste(q, "")); } });
test(`${niveau} · variantes : 60 tirages chacune, toutes justes, différentes et bien écrites`, () => {
  for (const [id, f] of Object.entries(N.variantes)) {
    const o = toutes.find((q) => q.id === id); assert.ok(o, id); const vues = new Set<string>();
    for (let g = 1; g <= 60; g++) {
      const v = f(new Hasard(g * 97)); vues.add(v.e + (v.f ?? "") + (v.qcm ?? []).map((c) => c.text).sort());
      assert.ok(!/NaN|undefined|Infinity|\+ -|- -|\{\}|\(s\)/.test(v.e + v.a + (v.d ?? "")), `${id} : ${v.e} ${v.a}`);
      assert.equal((v.e + v.a).split("$").length % 2, 1, `${id} : dollars`);
      if (v.qcm) { assert.equal(v.qcm.filter((c) => c.correct).length, 1); assert.equal(new Set(v.qcm.map((c) => c.text)).size, v.qcm.length, `${id} : ${v.qcm.map((c) => c.text)}`); }
      else for (const r of v.rep!) { assert.ok(estJuste({ ...o, ...v }, r), `${id} : ${r}`); assert.ok(estJuste({ ...o, ...v }, r.replace(".", ",")), `${id} : ${r} avec une virgule`); }
    }
    assert.ok(vues.size >= 3, `${id} : ${vues.size} énoncés`);
  }
});
test(`${niveau} · variantes : le résultat se retrouve en refaisant le calcul, avec ou sans lettres`, () => {
  let nombres = 0, lettres = 0, equations = 0;
  for (const [id, f] of Object.entries(N.variantes)) for (let g = 1; g <= 40; g++) {
    const v = f(new Hasard(g * 31)), m = /^(Trouver \$x\$ dans l'équation|Donner la solution de l'équation|Calculer|Résoudre|Développer|Factoriser|Réduire|Simplifier)(?: et réduire)?(?: l'expression| l'équation)?(?: suivante)?(?: :<br><br>| : | )(\$\$?)([^$]+)\2\.?$/.exec(v.e); if (!m || !v.rep || /underbrace|overline|overrightarrow|text|%|cases|mathrm|\\pi|\\cos|\\sin|dots|\||[A-Z_']/.test(m[3]!)) continue;
    const ex = m[3]!, sur = (x: number, y: number, k: number) => ({ x, y, z: x - 2 * y, a: k, b: k + 3, n: k + 1, h: k / 3 }), dit = v.rep[0]!.replace(",", ".").replace(/x(?=10\^)/, "*").replace(/√(\d+)/, "\\sqrt{$1}");
    if (ex.includes("=")) { if (/f\(|g\(|x\^2|\)\(/.test(ex)) continue; const [G, D] = ex.split("=") as [string, string], x = calculer(dit, {}); assert.ok(Math.abs(calculer(G, { x }) - calculer(D, { x })) < 1e-9, `${id} : ${ex} pour x = ${dit}`); equations++; continue; }
    for (const [x, y, k] of [[3, 7, 2], [-2, 5, 11], [1.5, -4, 6]] as const) { const vrai = calculer(ex, sur(x, y, k)), eu = calculer(dit, sur(x, y, k)); assert.ok(Math.abs(vrai - eu) < 1e-7, `${id} : ${ex} = ${vrai}, annoncé ${dit} = ${eu}`); }
    if (/[a-z]/.test(dit)) lettres++; else nombres++;
  }
  assert.ok(niveau === "6e" ? nombres > 2500 : niveau === "1erespe" ? nombres > 150 && lettres > 500 && equations > 100 : nombres > (niveau === "1ere" ? 1300 : 1500) && lettres > 600 && equations > (niveau === "1ere" ? 60 : 100), `${nombres} calculs, ${lettres} expressions, ${equations} équations`);
});
test(`${niveau} · coups de pouce : questions réelles, courts, sans formule ni réponse`, () => {
  for (const [id, t] of Object.entries(N.aides)) { assert.ok(toutes.some((q) => q.id === id) || ECARTEES[id], id); assert.ok(t.length <= 150, `${id} : ${t.length}`); assert.ok(!/[$×÷=]/.test(t), id); }
});
test(`${niveau} · une créature par Starter, noms tous différents`, () => { const l = nommer(N.creatures); assert.equal(l.length, N.starters.length); assert.equal(new Set(l.map((c) => c.nom)).size, CREATURES.length); if (!N.creatures) assert.deepEqual(l, CREATURES); });
}

/** Enlève \boldsymbol{…} en gardant ce qu'il contient, accolades comprises. */
const sansGras = (t: string): string => { let i: number; while ((i = t.indexOf("\\boldsymbol{")) >= 0) { let k = i + 12, p = 1; for (; p; k++) p += t[k] === "{" ? 1 : t[k] === "}" ? -1 : 0; t = t.slice(0, i) + t.slice(i + 12, k - 1) + t.slice(k); } return t; };
test("6e · toutes les égalités écrites dans les corrections sont justes, et finissent par la réponse attendue", () => {
  const N = NIVEAUX["6e"]!; let egalites = 0, finales = 0;
  for (const b of N.starters.flatMap((s) => s.questions)) for (let g = 0; g <= 40; g++) {
    const f = N.variantes[b.id]; if (g && !f) break; const q = g ? { ...b, ...f!(new Hasard(g * 53)) } : b;
    for (const m of q.a.replace(/\\lt\b/g, "<").replace(/\\gt\b/g, ">").matchAll(/\$([^$]+)\$/g)) {
      const t = sansGras(m[1]!); if (!/[=<>]/.test(t) || /^\s*[=<>]/.test(t) || /[a-zA-Zπ%]/.test(t.replace(/\\(dfrac|times|div)/g, "")) || /\\(approx|circ|ldots)/.test(t) || /\{\}/.test(t)) continue;
      if (/^<strong>Faux|^<b>Faux/.test(q.a) && !q.a.slice(0, m.index).includes("bonne")) continue;
      const l = t.split(/([=<>])/), v = l.filter((_, i) => i % 2 === 0).map((x) => calculer(x, {}));
      for (let i = 1; i < l.length; i += 2) { const A = v[(i - 1) / 2]!, B = v[(i + 1) / 2]!; assert.ok(l[i] === "=" ? Math.abs(A - B) < 1e-9 : l[i] === "<" ? A < B : A > B, `${b.id} : ${t}`); egalites++; }
    }
    if (q.rep?.length && /^\d+([.,]\d+)?$/.test(q.rep[0]!)) { const gras = [...q.a.matchAll(/\\boldsymbol\{((?:[^{}]|\{,\})+)\}/g)].map((m) => Number(m[1]!.replace(/\{,\}/g, ".").replace(/\\,|\\%|\^\\circ/g, ""))); assert.ok(gras.some((x) => Math.abs(x - Number(q.rep![0]!.replace(",", "."))) < 1e-9), `${b.id} : ${q.rep[0]} n'est pas dans « ${q.a} »`); finales++; }
  }
  assert.ok(egalites > 6000 && finales > 5000, `${egalites} égalités, ${finales} réponses`);
});

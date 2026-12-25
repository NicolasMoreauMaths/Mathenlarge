import assert from "node:assert/strict"; 
import { forme } from "../src/moteur/forme.ts";
import { choisir } from "../src/moteur/questions.ts";
import { createRequire } from "node:module"; import { test } from "node:test";
import { estJuste } from "../src/moteur/correction.ts"; import { NIVEAUX } from "../src/contenu/niveaux.ts"; import { Hasard } from "../src/moteur/hasard.ts"; import { enMots, mathiser, saisieEnLatex, touches } from "../src/ui/ecriture.ts";
const katex = createRequire(import.meta.url)("../../katex/katex.min.js") as { renderToString(t: string, o: object): string };
for (const [niveau, N] of Object.entries(NIVEAUX)) {
const Q = N.starters.flatMap((s) => s.questions), rendre = (t: string) => katex.renderToString(t, { throwOnError: true, strict: false, trust: true });
const C = (s: string) => saisieEnLatex(s);
test(`${niveau} · la réponse tapée devient une vraie écriture`, () => {
  assert.equal(C("3/4"), "\\dfrac{3}{4}"); assert.equal(C("3x²-6x"), "3x^{2}-6x"); assert.equal(C("3x^2-6x"), "3x^{2}-6x"); assert.equal(C("-1.5"), "-1{,}5"); assert.equal(C("(x+1)/2"), "\\dfrac{x+1}{2}"); assert.equal(C("2x2x3"), "2\\times 2\\times 3"); assert.equal(C("BC²=AB²+AC²"), "BC^{2}=AB^{2}+AC^{2}"); assert.equal(C("BD/BE=BC/BA"), "\\dfrac{BD}{BE}=\\dfrac{BC}{BA}"); assert.equal(C("(x-5)(x+5)"), "(x-5)(x+5)"); assert.equal(C("10^-3"), "10^{-3}"); assert.equal(C("2h22"), "2\\text{h}22"); assert.equal(C("(x+2)²"), "(x+2)^{2}"); assert.equal(C("1/2+3/4"), "\\dfrac{1}{2}+\\dfrac{3}{4}");
});
test(`${niveau} · la saisie se dessine à chaque frappe, avec un seul curseur, où qu'il soit`, () => {
  for (const s of ["3/4", "3x²-6x", "(x+1)/(2x", "/", "^", "2^", "12/", "a(3;-2)", "BD/BE=BC/BA", "3,", ",5", "((", ")", "2h22", "50 %", "4,50 €", "1/2/3", "x/", "[AB)", "=3*A2+1", "2^-", "<", "\\frac", "$", "{", "#&_~"]) for (let i = 0; i <= s.length; i++) for (let c = 0; c <= i; c++) { const l = saisieEnLatex(s.slice(0, i), c); assert.equal(l.split("curseur").length - 1, 1, `${s.slice(0, i)} @${c} → ${l}`); rendre(l); }
});
test(`${niveau} · les textes écrits à plat deviennent de vraies maths`, () => {
  assert.equal(mathiser("15 bananes + 10 cerises"), "15 bananes&nbsp;+ 10 cerises"); assert.equal(mathiser("0,75 = 75/100 = 3/4"), "$0{,}75=\\dfrac{75}{100}=\\dfrac{3}{4}$"); assert.equal(mathiser("12<var>x</var><sup>2</sup> + 36<var>x</var>"), "$12x^{2}+36x$"); assert.equal(mathiser("est à une distance <var>x</var> de A"), "est à une distance $x$ de A"); assert.equal(mathiser("80 km/h et 20 cm² pour 1 234 élèves"), "80 km/h et 20 cm² pour 1 234 élèves"); assert.equal(mathiser("P(bleue) = 2/10 = 1/5."), "P(bleue) ${}=\\dfrac{2}{10}=\\dfrac{1}{5}$."); assert.equal(mathiser("=3*A2+1"), "=3*A2+1"); assert.equal(mathiser("18 ÷ 3 = <b>6</b>"), "$18\\div 3=\\boldsymbol{6}$");
});
test(`${niveau} · tous les textes du jeu s'écrivent sans erreur, et plus rien n'est écrit à plat`, () => {
  const h = new Hasard(8), textes = Q.flatMap((q) => { const v = N.variantes[q.id]?.(h); return [q, v].flatMap((x) => (x ? [x.e, x.a, x.d ?? "", ...(x.qcm ?? []).map((c) => c.text)] : [])); });
  for (const t of textes) { const m = mathiser(t); assert.doesNotMatch(m, /[\uE000-\uE00F]/, m); for (const x of m.replace(/<svg[\s\S]*?<\/svg>/g, "").match(/\$\$[\s\S]*?\$\$|\$[^$]*\$/g) ?? []) rendre(x.replace(/^\$+|\$+$/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")); const reste = m.replace(/<svg[\s\S]*?<\/svg>|<table[\s\S]*?<\/table>|\$\$[\s\S]*?\$\$|\$[^$]*\$|<[^>]*>/g, " "); if (!/\*|SOMME/.test(reste)) assert.doesNotMatch(reste, /\d\s*[÷×/]\s*\d|\d\s*[+−]\s*\d/, reste); }
});
test(`${niveau} · chaque réponse attendue se tape avec le pavé proposé, qui reste petit`, () => {
  for (const q0 of Q) { const q = choisir(q0, N.choix?.[q0.id]); if (q.qcm || !q.rep || forme(q)) continue; const p = touches(q); if (!p) { assert.ok(q.rep.some((r) => /[a-zé]{3,}/i.test(r)), q.id); continue; } assert.ok(p.signes.length <= 8, `${q.id} ${p.signes}`);
    const l = new Set([...(p.chiffres ? "0123456789,-" : ""), ...p.signes.flatMap((x) => (x === "( )²" ? ["(", ")", "²"] : [...x]))]), ecrit = (r: string) => r.replace(/\./g, ",").replace(/\*/g, l.has("*") ? "*" : "×").replace(/\^2/g, l.has("²") ? "²" : "^2").replace(/[a-z]/g, (c) => (l.has(c) ? c : c.toUpperCase()));
    assert.ok(q.rep.some((r) => { const t = ecrit(r); return [...t].every((c) => l.has(c)) && estJuste(q, t); }), `${q.id} : ${q.rep.slice(0, 4)} avec ${[...l].join(" ")}`); }
});
test(`${niveau} · un mot reste un mot`, () => { assert.ok(enMots("losange")); assert.ok(!enMots("3x+5")); });
}

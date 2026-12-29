import { test } from "node:test";
import { forme } from "../src/moteur/forme.ts";
import assert from "node:assert/strict";
import { Formule } from "../src/ui/formule.ts";
import { NIVEAUX } from "../src/contenu/niveaux.ts";
import { estJuste } from "../src/moteur/correction.ts";
const TOUCHES: Record<string, (f: Formule) => void> = { "←": (f) => f.gauche(), "→": (f) => f.droite(), "↑": (f) => void f.vertical(false), "↓": (f) => void f.vertical(true), "⌫": (f) => f.effacer(), "⌦": (f) => f.supprimer(), "⇤": (f) => f.debut() };
const ecrire = (s: string, tableur = false): Formule => { const f = new Formule(tableur); for (const c of s) (TOUCHES[c] ?? ((g: Formule) => g.taper(c)))(f); return f; };
const donne = (s: string, t: string) => assert.equal(ecrire(s).texte(), t, s);

test("fraction : tous les ordres de frappe donnent 3/4", () => {
  for (const s of ["3/4", "/3↓4", "/↓4↑3", "/3/4", "/3 4", "/↓4 3", "/3→4", "4⇤/3", "34←/", "3/5⌫4", "/2⌫3↓4", "3/→⌫4", "3/4→"]) donne(s, "3/4");
});
test("fraction : le signe moins, où qu'on le mette, et la suite du calcul", () => {
  donne("-3/4", "-3/4"); donne("3/4⇤-", "-3/4"); donne("/-3↓4", "-3/4"); donne("1/2+3/4", "1/2+3/4"); donne("1/2=2/4", "1/2=2/4"); donne("x+3/4", "x+3/4"); donne("(x+3)/4", "(x+3)/4"); donne("/x+3↓4", "(x+3)/4"); donne("1/(x+2)", "1/(x+2)"); donne("3x/2", "3x/2"); donne("BC/BA", "BC/BA"); donne("90km/h", "90km/h"); donne("2/3x", "2/(3x)");
});
test("un nombre collé à une fraction ne se mélange pas avec elle", () => { donne("2/3→4", "2/3*4"); assert.equal(ecrire("2+⌫/").texte(), "2/"); const f = ecrire("/1↓2⇤5"); assert.equal(f.texte(), "5*1/2"); });
test("effacer défait la fraction sans rien perdre", () => { donne("3/⌫", "3"); donne("3/4⌫⌫", "3"); donne("3/4⌫⌫⌫", ""); donne("/⌫", ""); donne("/↓4↑⌫", "4"); donne("3/4→⌫", "3/"); donne("12/5→⌫⌫⌫", "1"); donne("⇤⌦", ""); donne("3/4⇤⌦⌦", "/4"); });
test("exposants", () => { donne("x²+1", "x^2+1"); donne("x^2+1", "x^2+1"); donne("x^2x", "x^2x"); donne("x^-2+1", "x^-2+1"); donne("3x²⌫", "3x"); donne("x^⌫", "x"); donne("10^-3→×2", "10^-3×2"); donne("x²/4", "x^2/4"); donne("(2x-3)(2x+3)", "(2x-3)(2x+3)"); donne("(x+2)²", "(x+2)^2"); });
test("une case vide se voit et empêche de valider", () => { assert.ok(ecrire("3/").incomplete); assert.ok(ecrire("/").incomplete); assert.ok(!ecrire("3/4").incomplete); assert.match(ecrire("3/").html(), /class="li ca d vi ici"/); });
test("cliquer dans une case y place le curseur", () => { const f = ecrire("1+/3↓4"); f.placer([2, "n"], 1); f.taper("5"); f.placer([2, "d"], 0); f.taper("1"); f.placer([], 0); f.taper("2"); assert.equal(f.texte(), "21+35/14"); });
test("se promener avec les flèches ne sort jamais de la réponse", () => { let g = 5; const h = () => (g = (g * 16807) % 2147483647); for (let k = 0; k < 400; k++) { const f = new Formule(), T = "0123x/^²+-()=,;←→↑↓⌫⌦ "; for (let i = 0; i < 40; i++) { const c = T[h() % T.length]!; (TOUCHES[c] ?? ((q: Formule) => q.taper(c)))(f); assert.ok(f.i >= 0 && f.i <= f.l.length); assert.match(f.html(), /class="cur"/); f.texte(); } } });
test("les touches « x² » et « ( )² »", () => {
  const f = new Formule(); for (const t of ["3", "x²", "+", "x"]) f.touche(t); f.touche("x²"); assert.equal(f.texte(), "3x^2+x^2");
  const g = new Formule(); g.touche("( )²"); for (const t of ["x", "+", "7", ")"]) g.touche(t); assert.equal(g.texte(), "(x+7)^2"); g.touche("²"); assert.equal(g.texte(), "(x+7)^2");
  const k = new Formule(); for (const t of ["(", "x", "-", "3", ")", "( )²"]) k.touche(t); assert.equal(k.texte(), "(x-3)^2"); k.touche("+"); assert.equal(k.texte(), "(x-3)^2+");
  const h = new Formule(); h.touche("( )²"); h.effacer(); assert.ok(h.vide);
});
test("« x2 » devient x², mais pas après un nombre ni dans un tableur", () => { assert.equal(ecrire("3x2-6x").texte(), "3x^2-6x"); assert.equal(ecrire("12").texte(), "12"); assert.equal(ecrire("2x+2").texte(), "2x+2"); assert.equal(ecrire("a2*b2", true).texte(), "a2*b2"); });
test("toutes les réponses attendues peuvent s'écrire, et sont acceptées", () => {
  for (const [niveau, N] of Object.entries(NIVEAUX)) { const S = N.starters.flatMap((s) => s.questions); let n = 0;
  for (const q of S) { if (q.qcm || forme(q) || N.choix?.[q.id]) continue; const r = q.rep![0]!; if (/[a-zà-ÿ]{4,}/i.test(r) && !/\d/.test(r)) continue; const f = ecrire(r, /formule/i.test(q.e)); n++; assert.ok(estJuste(q, f.texte()), `${q.id} : ${r} devient ${f.texte()}`); if (/^-?\d+\/\d+$/.test(r)) { const [a, b] = r.replace("-", "").split("/"); assert.ok(estJuste(q, ecrire(`${r[0] === "-" ? "-" : ""}/↓${b}↑${a}`).texte()), r); } } assert.ok(n > (niveau === "2nde" ? 180 : niveau === "1ere" ? 170 : niveau === "1erespe" ? 160 : 210), String(n)); }
});

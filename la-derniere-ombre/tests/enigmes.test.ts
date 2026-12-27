import assert from "node:assert/strict";
import { test } from "node:test";
import { MESSAGE, codeCadenas, codeSortie, demande, faute, hauteur, heure, lettre, manques, nombres, pgcd, piege, pieges, puissance, rajeunir, restants, solutions, tirageValide, tirer } from "../src/enigmes.ts";
import { calculer } from "../src/calculatrice.ts";

const graine = (s: number) => () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
const parties = Array.from({ length: 400 }, (_, i) => tirer(graine(i * 7919 + 1)));

test("cadenas : les trois lignes ne laissent qu'un seul code", () => {
  for (const { cadenas: c } of parties) { const s: string[] = []; for (let l = 0; l < 10; l++) for (let e = 0; e < 10; e++) for (let o = 0; o < 10; o++) if (3 * l === 3 * c.lune && l + 2 * e === c.lune + 2 * c.etoile && e * o === c.etoile * c.oeil) s.push(`${l}${e}${o}`); assert.deepEqual(s, [`${c.lune}${c.etoile}${c.oeil}`]); assert.equal(codeCadenas(c).length, 4); assert.equal(new Set(codeCadenas(c)).size, 3); }
});
test("casier : un seul numéro possible, et chaque papier sert", () => {
  const numeros = new Set<number>(); for (const { casier: c } of parties) { assert.deepEqual(restants(c.indices), [c.numero]); for (let i = 0; i < 3; i++) assert.ok(restants(c.indices.filter((_, j) => j !== i)).length > 1); numeros.add(c.numero); } assert.ok(numeros.size > 12);
});
test("groupe de secours : un seul choix tient sous le maximum, et ni la plus petite ampoule ni le moins d'ampoules ne suffit", () => {
  for (const { disj: d } of parties) {
    const [s, ...r] = solutions(d); assert.equal(r.length, 0); const l = Array.from({ length: 8 }, (_, i) => s!.includes(i)); assert.equal(s!.length, 4); assert.deepEqual(manques(l), []); assert.ok(demande(d, l) < d.max); assert.deepEqual(manques(Array(8).fill(false)), ["couloir", "porte", "hall", "horloge"]);
    const c = d.couloir[s![0]!]!, h = d.hall[s![2]! - 4]!; assert.equal(puissance(c), Math.min(...d.couloir.map(puissance))); assert.notEqual(c.w, Math.min(...d.couloir.map((e) => e.w))); assert.notEqual(h.n, Math.min(...d.hall.map((e) => e.n)));
  }
});
test("horloge : la réponse est la première sonnerie après l'heure du téléphone", () => {
  for (const { horloge: h } of parties) { let t = h.debut; while (t <= h.maintenant) t += h.intervalle; assert.equal(t, h.prochaine); assert.equal(h.prochaine % 5, 0); assert.ok(h.maintenant - (h.prochaine - h.intervalle) >= 5 && h.prochaine - h.maintenant >= 5); }
  assert.equal(heure(24 * 60 + 5), "0 h 05"); assert.equal(heure(21 * 60 + 40), "21 h 40");
});
test("colonne d'eau : les deux essais donnent la réponse, et les erreurs connues sont reconnues", () => {
  for (const { pompe: p } of parties) { const [x, y] = p.essais, a = (hauteur(p, y) - hauteur(p, x)) / (y - x), b = hauteur(p, x) - a * x; assert.equal((p.bord - b) / a, p.litres); assert.ok(p.litres <= 30 && !p.essais.includes(p.litres)); for (const f of pieges(p)) assert.notEqual(Math.round(f.litres), p.litres); assert.equal(piege(p, Math.round(p.bord / p.parLitre)) !== null, true); }
});
test("message : chaque nombre du mur revient à une seule lettre, et les erreurs connues sont reconnues", () => {
  for (const { message: m } of parties) {
    assert.equal(m.inscrits - m.rangs.reduce((a, b) => a + b, 0), m.absents); assert.equal(nombres(m).map((x) => x.map((n) => lettre((n - m.absents) / m.fois)).join("")).join(" "), MESSAGE);
    for (const n of nombres(m).flat()) assert.equal(faute(m, n, Math.round(n / m.fois)), Math.round(n / m.fois) <= 26 ? "oubli" : faute(m, n, Math.round(n / m.fois)));
  }
});
test("sortie : chaque calcul ne va qu'avec un seul chiffre, et les quatre sont différents", () => {
  for (const { sortie: s } of parties) {
    const seul = (f: (x: number) => boolean) => Array.from({ length: 10 }, (_, x) => x).filter(f), n = (d: "main" | "cle" | "bougie" | "crane") => s.calculs[d].flat().filter((x) => typeof x === "number") as number[]; const [a, b, c, d] = n("main"), [k, r] = n("cle"), [base, p] = n("bougie"), [u, v] = n("crane"), plus = s.calculs.cle[0]!.includes("+");
    assert.deepEqual(seul((x) => a! * x + b! === c! * x + d!), [s.main]); assert.deepEqual(seul((x) => x * x + (plus ? k! : -k!) === r), [s.cle]); assert.deepEqual(seul((x) => base! ** x === p), [s.bougie]); assert.equal(pgcd(u!, v!), s.crane); assert.equal(new Set(codeSortie(s)).size, 4);
  }
});
test("une partie commencée avant la mise à jour garde ses énigmes inchangées et reçoit les nouvelles", () => {
  const t = parties[0]!, vieux = { cadenas: t.cadenas, casier: t.casier, horloge: t.horloge, disj: { valeurs: [3, 5, 9, 11, 14, 17, 20, 26], cible: 60 }, bidons: { grand: 5, petit: 3, cible: 4 }, message: { rangs: [6, 7, 5], inscrits: 24, absents: 6 }, sortie: { main: 3, cle: 5, bougie: 2, crane: 7, ordre: ["cle", "main", "crane", "bougie"], calculs: { main: ["main", "+", "main", "=", 6], cle: ["cle", "+", "main", "=", 8], bougie: ["cle", "−", "bougie", "=", 3], crane: ["crane", "×", "bougie", "=", 14] } } };
  assert.equal(tirageValide(vieux), false); const n = rajeunir(vieux)!; assert.ok(tirageValide(n)); assert.deepEqual(n.cadenas, t.cadenas); assert.deepEqual(n.casier, t.casier); assert.deepEqual(n.horloge, t.horloge); assert.deepEqual(rajeunir(JSON.parse(JSON.stringify(t))), t); assert.equal(rajeunir({}), null); assert.equal(rajeunir(null), null);
});
test("calculatrice : priorités, parenthèses, virgule, et calcul incomplet", () => { assert.equal(calculer("2+3×4"), 14); assert.equal(calculer("(94−34)÷4"), 15); assert.equal(calculer("0,1+0,2"), .3); assert.equal(calculer("−3+5"), 2); for (const x of ["", "3+", "(2", "5÷0", "2(3)"]) assert.equal(calculer(x), null); });
test("une partie gardée se relit ; une partie abîmée est refusée", () => { for (const t of parties.slice(0, 50)) assert.ok(tirageValide(JSON.parse(JSON.stringify(t)))); for (const x of [null, {}, { cadenas: {} }, { ...parties[0], disj: { valeurs: [1], cible: 3 } }]) assert.equal(tirageValide(x), false); });

import assert from "node:assert/strict";
import { test } from "node:test";
import { BIDONS, MESSAGE, codeCadenas, codeSortie, decaler, geste, heure, minimum, restants, solutions, tirageValide, tirer } from "../src/enigmes.ts";

const graine = (s: number) => () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
const parties = Array.from({ length: 400 }, (_, i) => tirer(graine(i * 7919 + 1)));

test("cadenas : les trois lignes ne laissent qu'un seul code", () => {
  for (const { cadenas: c } of parties) { const s: string[] = []; for (let l = 0; l < 10; l++) for (let e = 0; e < 10; e++) for (let o = 0; o < 10; o++) if (3 * l === 3 * c.lune && l + 2 * e === c.lune + 2 * c.etoile && e * o === c.etoile * c.oeil) s.push(`${l}${e}${o}`); assert.deepEqual(s, [`${c.lune}${c.etoile}${c.oeil}`]); assert.equal(codeCadenas(c).length, 4); assert.equal(new Set(codeCadenas(c)).size, 3); }
});
test("casier : un seul numéro possible, et chaque papier sert", () => {
  const numeros = new Set<number>(); for (const { casier: c } of parties) { assert.deepEqual(restants(c.indices), [c.numero]); for (let i = 0; i < 3; i++) assert.ok(restants(c.indices.filter((_, j) => j !== i)).length > 1); numeros.add(c.numero); } assert.ok(numeros.size > 12);
});
test("disjoncteurs : une seule solution à quatre interrupteurs", () => { for (const { disj } of parties) assert.equal(solutions(disj).length, 1); });
test("horloge : la réponse est la première sonnerie après l'heure du téléphone", () => {
  for (const { horloge: h } of parties) { let t = h.debut; while (t <= h.maintenant) t += h.intervalle; assert.equal(t, h.prochaine); assert.equal(h.prochaine % 5, 0); assert.ok(h.maintenant - (h.prochaine - h.intervalle) >= 5 && h.prochaine - h.maintenant >= 5); }
  assert.equal(heure(24 * 60 + 5), "0 h 05"); assert.equal(heure(21 * 60 + 40), "21 h 40");
});
test("bidons : faisables, sans être immédiats, et rien ne déborde", () => {
  for (const b of BIDONS) { const n = minimum(b); assert.ok(n >= 4 && n <= 8, `${b.grand}/${b.petit}/${b.cible} : ${n}`); let e: [number, number] = [0, 0]; const h = graine(b.cible); for (let i = 0; i < 300; i++) { e = geste(b, e, (["remplirG", "remplirP", "viderG", "viderP", "GversP", "PversG"] as const)[Math.floor(h() * 6)]!); assert.ok(e[0] >= 0 && e[0] <= b.grand && e[1] >= 0 && e[1] <= b.petit); } }
});
test("message : on recule du nombre d'absents, et aucune autre clé ne donne de français", () => {
  for (const { message: m } of parties) { assert.equal(m.inscrits - m.rangs.reduce((a, b) => a + b, 0), m.absents); assert.equal(decaler(decaler(MESSAGE, m.absents), -m.absents), MESSAGE); assert.notEqual(decaler(MESSAGE, m.absents), MESSAGE); }
});
test("sortie : les quatre calculs donnent un seul code", () => {
  for (const { sortie: s } of parties) { let n = 0; for (let a = 0; a < 10; a++) for (let b = 0; b < 10; b++) for (let c = 0; c < 10; c++) for (let d = 0; d < 10; d++) { const v = { main: a, cle: b, bougie: c, crane: d }; if (Object.values(s.calculs).every(([x, o, y, , r]) => { const p = v[x as "main"], q = v[y as "main"]; return (o === "+" ? p + q : o === "−" ? p - q : p * q) === r; })) n++; } assert.equal(n, 1); assert.equal(codeSortie(s).length, 4); }
});
test("une partie gardée se relit ; une partie abîmée est refusée", () => { for (const t of parties.slice(0, 50)) assert.ok(tirageValide(JSON.parse(JSON.stringify(t)))); for (const x of [null, {}, { cadenas: {} }, { ...parties[0], disj: { valeurs: [1], cible: 3 } }]) assert.equal(tirageValide(x), false); });

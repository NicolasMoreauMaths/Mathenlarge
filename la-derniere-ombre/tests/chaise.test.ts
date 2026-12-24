import { test } from "node:test";
import assert from "node:assert/strict";
import * as E from "../src/chaise/enigmes.ts";
import { heure } from "../src/enigmes.ts";
import { aides, bilan, indices, objectifs, papier, ratees, sms } from "../src/chaise/textes.ts";
import type { NomPapier } from "../src/chaise/textes.ts";

const hasard = (g: number) => () => (g = (g * 16807) % 2147483647) / 2147483647, N = 200, tous = Array.from({ length: N }, (_, i) => E.tirer(hasard(i * 7919 + 11)));

test("le plan de classe de l'exemple : une seule solution, la table 1 est vide", () => {
  const p = E.placements([{ g: "devant", a: "Inès", b: "Karim" }, { g: "cote", a: "Jade", b: "Karim" }, { g: "cote", a: "Lou", b: "Inès" }, { g: "double", a: "Tom", b: "Lou" }, { g: "impair", a: "Jade" }]);
  assert.deepEqual(p, [{ Inès: 3, Jade: 5, Karim: 6, Lou: 2, Tom: 4 }]);
});
test("le plan de classe : une seule solution, cinq phrases toutes utiles, une table vide", () => {
  for (const { plan } of tous) { const s = E.placements(plan.regles); assert.equal(s.length, 1); assert.deepEqual(s[0], plan.places); assert.equal(plan.regles.length, 5); plan.regles.forEach((_, i) => assert.ok(E.placements(plan.regles.filter((__, j) => j !== i)).length > 1)); assert.ok(!Object.values(plan.places).includes(plan.vide)); }
  assert.ok(new Set(tous.map((t) => t.plan.vide)).size >= 4);
});
test("le cadran : l'exemple donne 15, 33, 2, et l'on repasse toujours par 0", () => {
  assert.deepEqual(E.arrets({ a: 15, b: 22, c: 9 }), [15, 33, 2]); for (const { cadran: c } of tous) { const [x, y, z] = E.arrets(c); assert.ok(c.a - c.b < 0 && y + c.c > 40); assert.equal(new Set([x, y, z]).size, 3); }
});
test("la cantine : impossible sans la ligne rayée, une seule façon avec elle", () => { for (const c of E.CANTINES) { const k = E.grandes(c); assert.ok(k !== null && k >= 2); assert.equal(E.grandes({ ...c, eleves: c.eleves - 1 }), null); assert.equal(4 * (c.tables - k!) + 6 * k!, c.eleves); } });
test("le tableau des scores : l'exemple donne 5781, et un seul code est divisible par 3", () => {
  assert.deepEqual(E.codes({ code: [5, 7, 8, 1] }).sort(), [3761, 3781, 5761, 5781, 9761, 9781]); assert.deepEqual(E.possibles(3), [3, 5, 9]); assert.deepEqual(E.possibles(6), [6, 8]);
  for (const { score } of tous) { const l = E.codes(score); assert.ok(l.length >= 6); assert.deepEqual(l.filter((n) => n % 3 === 0), [Number(score.code.join(""))]); }
});
test("les brouillons : dans l'ordre, ils écrivent PARLE", () => {
  const h = E.heures({ r: 1310, avant: 90, apres: 35, melange: [] }); assert.deepEqual(E.LETTRES.map((l) => heure(h[l])), ["20 h 20", "21 h 05", "21 h 50", "22 h 25", "23 h 00"]);
  for (const { soiree } of tous) { const t = E.heures(soiree), o = [...E.LETTRES].sort((a, b) => t[a] - t[b]); assert.equal(o.join(""), "PARLE"); for (const l of o) { assert.equal(t[l] % E.PAS, 0); assert.ok(t[l] >= E.DEBUT && t[l] <= E.FIN); } }
});
test("le micro : une seule position du bouton entre 1 et 99", () => { assert.deepEqual(E.reglages([8, 12, 18]), [72]); for (const v of E.VOYANTS) { assert.deepEqual(E.reglages(v), [E.ppcm(v)]); for (let i = 0; i < 3; i++) assert.ok(E.reglages(v.filter((_, j) => j !== i)).length > 0); } });
test("une partie abîmée est refusée", () => { for (const t of tous.slice(0, 30)) assert.ok(E.tirageValide(JSON.parse(JSON.stringify(t)))); for (const x of [null, {}, { ...tous[0], micro: [2, 3, 4] }, { ...tous[0], score: { code: [6, 6, 6, 6] } }]) assert.ok(!E.tirageValide(x)); });
test("les gestes : aucun au départ, les cinq avant le micro", () => { assert.deepEqual(E.ETAPES.map(E.gestesFaits), [0, 0, 1, 2, 2, 2, 3, 3, 4, 4, 5, 5, 5, 5]); });
test("les textes : tout est écrit, trois indices courts, aucune réponse dans les indices", () => {
  for (const e of E.ETAPES) assert.ok(objectifs[e]); for (const t of tous.slice(0, 40)) {
    const I = indices(t); for (const [e, l] of Object.entries(I)) { assert.equal(l.length, 3, e); for (const x of l) assert.ok(x.length < 190, x); }
    assert.ok(!I.micro!.join(" ").includes(String(E.ppcm(t.micro)))); assert.ok(!I.gymnase!.join(" ").includes(t.score.code.join(""))); assert.equal(bilan(t).length, 6);
    for (const n of ["plan", "mot", "casier", "liste", "gardien", "carnet", "brouillons", "notice"] as NomPapier[]) { const p = papier(n, t); assert.ok(p.titre && p.html && !/undefined|NaN|null/.test(p.html), n); }
  }
  for (const l of Object.values(sms)) assert.ok(l.length); assert.ok(Object.keys(aides).length && Object.keys(ratees).length);
});

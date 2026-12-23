import assert from "node:assert/strict";
import { test } from "node:test";
import { M, cartes, contenu, etape } from "./aides.ts";

const types = (...ns: number[]) => M.detecter(cartes(...ns)).filter((c) => c.cartes.length === ns.length).map((c) => c.combo);
/** Ce que chaque cordée veut dire, réécrit ici sans passer par les données */
const divise = (a: number, b: number) => b % a === 0;
const premier = (n: number) => { let d = 0; for (let i = 1; i <= n; i++) if (divise(i, n)) d++; return d === 2; };

test("chaque exemple du carnet est bien la cordée annoncée", () => {
  for (const c of contenu.cordees) assert.ok(types(...c.exemple).includes(c.id), c.nom);
});
test("les cordées suivent leur définition mathématique (toutes les paires et tous les triplets)", () => {
  const attendu: Record<string, (ns: number[]) => boolean> = {
    premiers: (ns) => ns.every(premier),
    diviseurs: (ns) => ns.every((n) => divise(n, ns.at(-1)!)),
    carres: (ns) => ns.every((n) => Number.isInteger(Math.sqrt(n))),
    somme: ([a, b, c]) => c != null && a! + b! === c,
    pythagore: ([a, b, c]) => c != null && a! ** 2 + b! ** 2 === c ** 2,
  };
  const existe = Object.keys(attendu).filter((id) => M.CORDEES[id]);
  assert.ok(existe.length >= 4, "identifiants de cordées à revoir dans ce test : " + existe);
  const verifier = (ns: number[]) => {
    const vus = types(...ns);
    for (const id of existe) if (M.CORDEES[id]!.bareme.some((b) => b.cartes === ns.length)) assert.equal(vus.includes(id), attendu[id]!(ns), `${id} : ${ns}`);
  };
  for (let a = 1; a <= 40; a++) for (let b = a + 1; b <= 40; b++) { verifier([a, b]); for (let c = b + 1; c <= 40; c++) verifier([a, b, c]); }
});
test("score = points × coef, et chaque carte ajoute son nombre", () => {
  const { run, uids } = etape([2, 7, 14, 28]);
  const best = M.meilleure(run, uids)!, { points, coef, total } = best.res, jouees = best.cand.cartes, base = M.baseCombo(best.cand.combo, jouees.length, 1, best.cand.info);
  assert.ok(jouees.length > 1);
  assert.equal(points, base.points + jouees.reduce((s, c) => s + c.n, 0));
  assert.equal(coef, base.coef);
  assert.equal(total, points * coef);
});
test("une fiche de révision fait monter le barème", () => {
  for (const c of contenu.cordees) for (const b of c.bareme) {
    const [un, deux] = [1, 2].map((n) => M.baseCombo(c.id, b.cartes, n, { n: 6 }));
    assert.equal(deux!.points - un!.points, c.parNiveau.points); assert.equal(deux!.coef - un!.coef, c.parNiveau.coef);
  }
});

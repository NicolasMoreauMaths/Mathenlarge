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
  assert.equal(points, base.points + (best.double?.points ?? 0) + jouees.reduce((s, c) => s + c.n, 0));
  assert.equal(coef, base.coef + (best.double?.coef ?? 0));
  assert.equal(total, points * coef);
});
test("une fiche de révision fait monter le barème", () => {
  for (const c of contenu.cordees) for (const b of c.bareme) {
    const [un, deux] = [1, 2].map((n) => M.baseCombo(c.id, b.cartes, n, { n: 6 }));
    assert.equal(deux!.points - un!.points, c.parNiveau.points); assert.equal(deux!.coef - un!.coef, c.parNiveau.coef);
  }
});

/* ── La double cordée ── */
test("double cordée : le deuxième type ajoute ses points au premier, et rien de plus", () => {
  const { run, uids } = etape([3, 17, 31]), { points: part, coef: partCoef } = contenu.reglages.doubleCordee;
  const best = M.meilleure(run, uids)!, k = best.cand.cartes.length;
  assert.deepEqual([best.cand.combo, best.double!.combo].sort(), ["premiers", "progression"]);
  const [un, deux] = [best.cand, best.cand.double!].map((c) => M.baseCombo(c.combo, k, 1, c.info));
  assert.equal(best.res.points, un!.points + Math.round(deux!.points * part) + 3 + 17 + 31);
  assert.equal(best.res.coef, un!.coef + Math.round(deux!.coef * partCoef));
  assert.ok(best.explication && best.double!.explication && best.explication !== best.double!.explication);
});
test("pas de double cordée quand le deuxième type va de soi, ni quand un défi l'interdit", () => {
  assert.equal(M.meilleure(etape([4, 7, 28]).run, etape([4, 7, 28]).uids)!.double, undefined); // un produit : toujours des diviseurs
  const rival = contenu.rivaux.find((r) => r.regles?.typesUniques)!.id, { run, m, uids } = etape([3, 17, 31], [], { rival });
  m.typesJoues = ["premiers"];
  assert.equal(M.meilleure(run, uids)!.double, undefined);
});
test("« implique » dit vrai, et n'oublie rien (tous les groupes de 3 et 4 cartes)", () => {
  const exemples = new Map<string, boolean>(); // « a>b » : b accompagne-t-il toujours a ?
  const voir = (...ns: number[]) => {
    const vus = types(...ns);
    for (const a of vus) for (const c of contenu.cordees) if (c.id !== a && c.bareme.some((b) => b.cartes === ns.length)) exemples.set(a + ">" + c.id, (exemples.get(a + ">" + c.id) ?? true) && vus.includes(c.id));
  };
  for (let a = 1; a <= 40; a++) for (let b = a + 1; b <= 40; b++) for (let c = b + 1; c <= 40; c++) { voir(a, b, c); for (let d = c + 1; d <= 40; d++) voir(a, b, c, d); }
  const trouves = [...exemples].filter(([, toujours]) => toujours).map(([cle]) => cle).filter((c) => !c.startsWith("cubes>")) /* un seul trio de cubes, 1, 8 et 27 : rien à en conclure */.sort();
  const declares = contenu.cordees.flatMap((c) => (c.implique ?? []).map((i) => c.id + ">" + i)).sort();
  assert.deepEqual(trouves, declares);
});

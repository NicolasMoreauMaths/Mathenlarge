// Chaque compagnon fait ce que dit son texte. Les gains attendus sont écrits à la main, sans passer par compagnons.json.
import assert from "node:assert/strict";
import { test } from "node:test";
import { M, contenu, etape } from "./aides.ts";
import type { EtapeCalcul, Partie } from "../src/engine/types.ts";

type Gain = { points?: number; coef?: number; fois?: number; pieces?: number; encore?: number };
type Cas = { cartes: number[]; gardees?: number[]; avec?: string[]; rival?: string; prepare?: (run: Partie) => void };
const T = [6, 12, 18], P = [7, 13, 23], D = [3, 5, 10, 30], S = [7, 8, 9], C5 = [6, 12, 18, 24, 30];
const manche = (o: object) => (run: Partie) => { Object.assign(run.manche!, o); };

function preparer(id: string, c: Cas) {
  const { run, uids } = etape([...new Set([...c.cartes, ...(c.gardees ?? [])])], [], c.rival ? { rival: c.rival } : {});
  run.compagnons = [id, ...(c.avec ?? [])].map(M.creerCompagnon);
  c.prepare?.(run);
  return { run, uids: uids.slice(0, c.cartes.length) };
}
function gainDe(etapes: EtapeCalcul[], place = 0): Gain {
  const g = { points: 0, coef: 0, fois: 1, pieces: 0, encore: 0 };
  for (const e of etapes) if (e.i === place) {
    if (e.t === "carte") { g.encore++; continue; }
    g.points += e.dp ?? 0; g.coef += e.dc ?? 0; g.fois *= e.xc || 1; g.pieces += e.pieces ?? 0;
  }
  return Object.fromEntries(Object.entries(g).filter(([k, v]) => v !== (k === "fois" ? 1 : 0)));
}
const RIEN: Cas = { cartes: P }, TABLE: Cas = { cartes: T };
/** compagnon → un cas où il agit, ce qu'il doit rapporter, un cas où il ne doit rien faire (null : il agit toujours) */
const CAS: Record<string, [Cas, Gain, Cas | null]> = {
  eratosthene: [RIEN, { coef: 9 }, TABLE], goldbach: [TABLE, { coef: 6 }, RIEN], fibonacci: [{ cartes: [5, 8, 13] }, { coef: 15 }, TABLE],
  leibniz: [{ cartes: [2, 8, 32] }, { points: 150 }, RIEN], pythagore: [{ cartes: [4, 16, 36] }, { coef: 18 }, RIEN], thales: [TABLE, { coef: 6 }, RIEN],
  archimede: [{ cartes: T, avec: ["hypatie", "agnesi"] }, { coef: 9 }, null], mirzakhani: [{ cartes: C5 }, { pieces: 2 }, TABLE], lagrange: [{ cartes: D }, { fois: 2 }, TABLE],
  euclide: [TABLE, { coef: 6 }, RIEN], gauss: [{ cartes: S }, { fois: 3 }, RIEN], fermat: [RIEN, { fois: 2 }, { cartes: D }],
  brahmagupta: [{ cartes: [10, 20, 30] }, { fois: 3.375 }, RIEN], mersenne: [{ cartes: [3, 7, 31] }, { fois: 8 }, TABLE], germain: [{ cartes: [5, 11, 23] }, { fois: 3.375 }, TABLE],
  noether: [RIEN, { encore: 2 }, { cartes: [23] }], lovelace: [RIEN, { encore: 3 }, TABLE],
  galois: [TABLE, { fois: 2 }, { cartes: T, prepare: manche({ numero: 1 }) }], johnson: [{ cartes: T, prepare: manche({ cordees: 1 }) }, { fois: 3 }, TABLE],
  ramanujan: [TABLE, { fois: 3 }, RIEN], euler: [TABLE, { fois: 1.25 }, null], chatelet: [{ cartes: [4, 16, 36] }, { fois: 8 }, RIEN],
  sierpinski: [TABLE, { coef: 12 }, { cartes: [17, 19] }], viete: [{ cartes: [4, 7, 28] }, { points: 40, coef: 8 }, RIEN], stevin: [{ cartes: [10, 20, 30] }, { points: 120 }, RIEN],
  chuquet: [{ cartes: [2, 8, 32] }, { coef: 15 }, TABLE], liuhui: [{ cartes: [9, 18, 27] }, { coef: 24 }, RIEN], aryabhata: [{ cartes: S }, { coef: 9 }, { cartes: [10, 20, 30] }],
  tartaglia: [{ cartes: [6, 10, 21] }, { coef: 12 }, RIEN], cardan: [{ cartes: T, prepare: (r) => { r.pieces = 7; } }, { coef: 7 }, { cartes: T, prepare: (r) => { r.pieces = 0; } }],
  kovalevskaia: [{ cartes: T, prepare: manche({ numero: 2 }) }, { coef: 12 }, null], peano: [{ cartes: S }, { coef: 18 }, RIEN], lucas: [{ cartes: [3, 7, 31] }, { coef: 21 }, TABLE],
  sunzi: [{ cartes: [5, 10, 15] }, { coef: 12 }, TABLE], legendre: [{ cartes: D }, { coef: 12 }, RIEN], napier: [{ cartes: [2, 8, 32] }, { fois: 3 }, TABLE],
  diophante: [{ cartes: [3, 4, 5] }, { fois: 4 }, TABLE], alkashi: [{ cartes: [3, 15] }, { fois: 4 }, TABLE], nicomaque: [TABLE, { fois: 3 }, RIEN],
  khayyam: [{ cartes: [1, 8, 27] }, { fois: 8 }, TABLE], tchebychev: [RIEN, { fois: 2 }, TABLE], mandelbrot: [{ cartes: C5 }, { fois: 2 }, TABLE], conway: [TABLE, { coef: 3 }, null],
  erdos: [{ cartes: T, avec: ["hypatie", "agnesi", "pacioli", "somerville"] }, { fois: 2 }, { cartes: T, avec: ["hypatie"] }], bezout: [{ cartes: D }, { fois: 2 }, RIEN],
  riemann: [RIEN, { fois: 3.375 }, TABLE], poincare: [{ cartes: T, prepare: manche({ typesJoues: ["somme", "suite"] }) }, { fois: 2.25 }, TABLE],
  bhaskara: [{ cartes: [8, 15, 23] }, { points: 30, coef: 6 }, RIEN], recorde: [{ cartes: [8, 15, 23] }, { fois: 2 }, RIEN], dirichlet: [{ cartes: [4, 11, 18] }, { coef: 15 }, RIEN],
  ahmes: [{ cartes: [4, 11, 18] }, { fois: 2 }, RIEN], stifel: [{ cartes: [4, 12, 36] }, { coef: 18 }, TABLE], oresme: [{ cartes: [4, 12, 36] }, { fois: 3 }, TABLE],
  eudoxe: [{ cartes: [3, 4, 9, 12] }, { points: 50, coef: 10 }, TABLE], zuchongzhi: [{ cartes: [3, 4, 9, 12] }, { fois: 3 }, TABLE], hardy: [{ cartes: [17, 19] }, { points: 60, coef: 12 }, RIEN],
  abel: [{ cartes: [17, 19] }, { fois: 3 }, RIEN], alkaraji: [{ cartes: [6, 10, 21] }, { points: 40, coef: 8 }, TABLE], yanghui: [{ cartes: [6, 10, 21] }, { fois: 2 }, TABLE],
  lame: [{ cartes: [3, 7, 10, 17] }, { fois: 3 }, TABLE], kaprekar: [{ cartes: [18, 12, 6] }, { fois: 1.5 }, TABLE], boole: [{ cartes: S }, { coef: 14 }, TABLE],
  polya: [{ cartes: T, gardees: [7, 13, 20] }, { coef: 6 }, { cartes: T, gardees: [20] }], banneker: [{ cartes: T, gardees: [7, 20] }, { coef: 4 }, TABLE],
  rice: [{ cartes: T, prepare: (r) => { r.paquet.find((c) => c.n === 12)!.bonus = "doree"; } }, { coef: 6 }, TABLE],
  lobatchevski: [{ cartes: T, prepare: (r) => { r.paquet.find((c) => c.n === 18)!.n = 12; } }, { fois: 2 }, TABLE], devi: [{ cartes: [32, 36, 40] }, { coef: 15 }, TABLE],
  chen: [RIEN, { coef: 15 }, TABLE], wangzhenyi: [{ cartes: [17, 19] }, { coef: 12 }, TABLE], blackwell: [{ cartes: T, prepare: manche({ echangesFaits: 2 }) }, { coef: 10 }, TABLE],
  nightingale: [{ cartes: T, rival: "einstein" }, { fois: 2 }, TABLE], robinson: [TABLE, { coef: 2 }, null], bourbaki: [{ cartes: T, prepare: (r) => { r.niveaux.table = 3; } }, { coef: 12 }, null],
  hamilton: [TABLE, { fois: 2 }, null], vonneumann: [{ cartes: T, avec: ["hypatie", "agnesi"] }, { fois: 2.25 }, TABLE], godel: [TABLE, { fois: 3 }, { cartes: T, avec: ["hypatie", "agnesi", "pacioli"] }],
};
const HASARD = ["pascal", "shannon"], DEPART: Record<string, string> = { hypatie: "4/4/8", khwarizmi: "5/3/8", cantor: "4/3/9", hilbert: "5/4/8", hamilton: "4/2/8" };
const REFUGE = ["agnesi", "pacioli", "somerville"], FIN = ["descartes", "bernoulli", "hopper", "vaughan"], COPIE = "turing";

test("chaque compagnon a son test", () => {
  assert.deepEqual([...new Set([...Object.keys(CAS), ...HASARD, ...Object.keys(DEPART), ...REFUGE, ...FIN, COPIE])].sort(), contenu.compagnons.map((c) => c.id).sort());
});
for (const [id, [oui, gain, non]] of Object.entries(CAS)) test(`${id} agit quand il le dit, et seulement là`, () => {
  const a = preparer(id, oui), best = M.meilleure(a.run, a.uids)!;
  assert.deepEqual(gainDe(best.res.etapes), gain);
  assert.equal(M.etatsEquipe(a.run, best, a.uids)[0]!.etat, "agit");
  if (!non) return;
  const b = preparer(id, non), rate = M.meilleure(b.run, b.uids)!;
  assert.deepEqual(gainDe(rate.res.etapes), {});
  assert.equal(M.etatsEquipe(b.run, rate, b.uids)[0]!.etat, "muet");
});
test("les compagnons du hasard : une fois sur deux, et l'aperçu ne le promet pas", () => {
  for (const [id, gain] of [["pascal", { coef: 20 }], ["shannon", { encore: 3 }]] as const) {
    const { run, uids } = preparer(id, TABLE), best = M.meilleure(run, uids)!;
    assert.deepEqual(gainDe(best.res.etapes), {});
    assert.equal(M.etatsEquipe(run, best, uids)[0]!.etat, "peut_etre");
    assert.deepEqual(gainDe(M.meilleure(run, uids, () => 0.4)!.res.etapes), gain);
    assert.deepEqual(gainDe(M.meilleure(run, uids, () => 0.6)!.res.etapes), {});
  }
});
test("les bonus de départ sont donnés, annoncés, et Turing les copie", () => {
  const debut = (ids: string[]) => { const run = M.nouvellePartie({ code: "TEST" }); run.compagnons = ids.map(M.creerCompagnon); const m = M.demarrerEtape(run); return { run, m: [m.cordees, m.echanges, m.tailleMain] }; };
  const vide = debut([]).m;
  for (const [id, attendu] of Object.entries(DEPART)) {
    const seul = debut([id]);
    assert.equal(seul.m.join("/"), attendu, id);
    assert.equal(M.bonusDeDepart(seul.run).reduce((s, b) => s + b.n, 0), seul.m.reduce((s, x, i) => s + x - vide[i]!, 0), id);
    assert.deepEqual(debut(["turing", id]).m, seul.m.map((x, i) => 2 * x - vide[i]!), id);
  }
});
/** Une étape réussie : pièces gagnées et cartes améliorées */
function finir(ids: string[], rival: string | null = null) {
  const run = M.nouvellePartie({ code: "TEST" });
  run.compagnons = ids.map(M.creerCompagnon); run.pieces = 20;
  const m = M.demarrerEtape(run);
  m.rival = rival; m.score = m.objectif;
  const fin = M.terminerEtape(run);
  return { run, pieces: fin.total, ameliorees: run.paquet.filter((c) => c.bonus).length, grandis: fin.grandis };
}
test("les compagnons de fin d'étape paient, et Turing les copie", () => {
  const vide = finir([]).pieces;
  for (const [id, n] of [["descartes", 4], ["bernoulli", 4], ["hopper", 3]] as const) {
    assert.equal(finir([id]).pieces - vide, n, id);
    assert.equal(finir(["turing", id]).pieces - vide, 2 * n, id);
  }
  assert.equal(finir(["vaughan"]).ameliorees, 1);
  assert.equal(finir(["turing", "vaughan"]).ameliorees, 2);
});
test("Agnesi, Pacioli et Somerville servent au refuge", () => {
  const { run } = finir([]), fiche = M.prixFiche(run), recrue = M.prixCompagnon(run, 0);
  run.compagnons = REFUGE.map(M.creerCompagnon);
  assert.equal(M.prixFiche(run), fiche - 1); assert.equal(M.prixCompagnon(run, 0), recrue - 1); assert.equal(M.prixRelance(run), 0);
  M.relancer(run);
  assert.ok(M.prixRelance(run) > 0);
});
test("Turing copie tout ce qu'un voisin fait pendant une cordée", () => {
  for (const [id, [oui, gain]] of Object.entries(CAS)) {
    if (["archimede", "erdos", "vonneumann", "godel"].includes(id)) continue; // ils comptent les compagnons : Turing change le compte
    const { run, uids } = preparer("turing", { ...oui, avec: [id, ...(oui.avec ?? [])] });
    const { etapes } = M.meilleure(run, uids)!.res;
    assert.deepEqual(gainDe(etapes, 0), gain, id); assert.deepEqual(gainDe(etapes, 1), gain, id);
  }
});
test("ceux qui progressent grandissent quand il faut", () => {
  assert.equal(finir(["euler"]).run.compagnons[0]!.x, 1.5); assert.equal(finir(["conway"]).run.compagnons[0]!.x, 6);
  assert.deepEqual(finir(["hypatie", "euler"]).grandis, [1]);
  assert.equal(finir(["turing", "euler"]).run.compagnons[1]!.x, 1.5); // une seule fois, même copié
  const { run, uids } = preparer("robinson", TABLE), b = M.jouer(run, uids)!;
  assert.deepEqual(b.grandis, [0]); assert.equal(run.compagnons[0]!.x, 5);
});
test("le compagnon endormi ne fait vraiment rien, les autres si", () => {
  const vide = finir([], "payne").pieces;
  assert.equal(finir(["descartes"], "payne").pieces, vide); assert.equal(finir(["hypatie", "descartes"], "payne").pieces, vide + 4);
  assert.equal(finir(["vaughan"], "payne").ameliorees, 0); assert.equal(finir(["euler"], "payne").run.compagnons[0]!.x, 1.25);
  const run = M.nouvellePartie({ code: "TEST" });
  run.etape = 2; run.rivaux[0] = "payne";
  const main = (ids: string[]) => { run.compagnons = ids.map(M.creerCompagnon); return M.demarrerEtape(run).tailleMain; };
  assert.equal(main(["cantor"]), main([])); assert.equal(main(["descartes", "cantor"]), main([]) + 1);
});
test("un compagnon de cordée agit dès que les cartes forment son type, même s'il est caché", () => {
  // tous les groupes de 2 et 3 cartes ; quand le jeu ne retient que certaines cartes, les autres ne comptent pas
  const amis = contenu.compagnons.flatMap((c) => { const s = c.effets?.[0]; return s && "si" in s && s.si?.cordee ? [{ id: c.id, types: [s.si.cordee].flat() }] : []; });
  assert.ok(amis.length > 15);
  let caches = 0;
  const { run, m } = etape([1], []);
  run.compagnons = amis.map((c) => M.creerCompagnon(c.id));
  const uid = (n: number) => run.paquet.find((c) => c.n === n)!.uid;
  const voir = (ns: number[]) => {
    m.main = ns.map(uid);
    const best = M.meilleure(run, m.main)!, joues = best.cand.cartes, formes = M.detecter(joues).filter((c) => c.cartes.length === joues.length).map((c) => c.combo);
    amis.forEach(({ id, types }, i) => {
      const attendu = types.some((x) => formes.includes(x));
      if (attendu && !types.includes(best.cand.combo)) caches++;
      assert.equal(best.res.etapes.some((e) => e.i === i), attendu, `${id} : ${ns}`);
    });
  };
  for (let a = 1; a <= 40; a++) for (let b = a + 1; b <= 40; b++) { voir([a, b]); for (let c = b + 1; c <= 40; c += 3) voir([a, b, c]); }
  assert.ok(caches > 100);
});
test("un type interdit par un rival ne réveille personne", () => {
  const { run, m, uids } = etape([2, 4, 8], ["bezout"], { rival: "mendeleiev" });
  assert.ok(M.meilleure(run, uids)!.res.etapes.some((e) => e.i === 0));
  m.typesJoues = ["diviseurs"];
  assert.ok(!M.meilleure(run, uids)!.res.etapes.some((e) => e.i === 0));
});
test("le refuge ne propose Lobatchevski et Rice que s'ils peuvent servir", () => {
  const vus = (depart: string) => { const s = new Set<string | null>(); for (let i = 0; i < 400; i++) { const run = M.nouvellePartie({ code: "R" + i, depart }); for (const id of M.genererRefuge(run).compagnons) s.add(id); } return s; };
  const classique = vus("classique");
  assert.ok(!classique.has("lobatchevski") && !classique.has("rice"));
  assert.ok(vus("carres").has("lobatchevski")); assert.ok(vus("cristal").has("rice"));
});

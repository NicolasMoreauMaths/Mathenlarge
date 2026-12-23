import assert from "node:assert/strict";
import { test } from "node:test";
import { GENRES, completer } from "../src/engine/sauvegarde.ts";
import { contenu, copie, nouveauJeu } from "./outils.ts";

test("bureau : le cahier suit la classe, puis le choix de l'élève", () => {
  const { partie, bureau } = nouveauJeu(1, "6e");
  assert.deepEqual([bureau.choix("cahier"), bureau.choix("crayon"), bureau.choix("piece"), bureau.choix("moment")], ["bleu", "jaune", "6e", "auto"]);
  partie.choisirClasse(1);
  assert.deepEqual([bureau.choix("cahier"), bureau.choix("piece")], ["corail", "5e"]);
  assert.equal(bureau.choisir("cahier", "vert"), true); assert.equal(bureau.choix("cahier"), "vert");
  partie.s.bur.crayon = "disparu"; assert.equal(bureau.choix("crayon"), "jaune");
});

test("bureau : un modèle se gagne en faisant des maths, une pièce en montant de classe", () => {
  const { partie, bureau } = nouveauJeu(1, "5e"), or = contenu.personnalisation.crayons.find((c) => c.id === "or")!;
  assert.ok(or.condition); assert.equal(bureau.choisir("crayon", "or"), false);
  partie.s.ok = 300; assert.equal(bureau.choisir("crayon", "or"), true);
  assert.deepEqual(bureau.offres("piece").map((o) => o.libre), [true, true, false, false]);
  assert.equal(bureau.choisir("piece", "3e"), false); assert.equal(bureau.choisir("piece", "6e"), true);
});

test("bureau : un objet déplacé garde la perspective, reste sur le plateau et hors du cahier", () => {
  const { partie, bureau } = nouveauJeu(1, "4e"), S = contenu.scenes, [g, d] = S.pages;
  for (const i of partie.ordre.filter(partie.deLaClasse)) {
    const depart = bureau.cadre(i)!;
    bureau.deplacer(i, 10, S.bureau.devant); const devant = bureau.cadre(i)!;
    bureau.deplacer(i, 10, S.bureau.fond); const fond = bureau.cadre(i)!;
    assert.ok(devant.l > fond.l, "plus près, plus grand");
    assert.ok(Math.abs(devant.l / devant.h - depart.l / depart.h) < 0.001, "pas déformé");
    for (const x of [-50, 20, 40, 49, 51, 60, 80, 150]) for (const y of [0, 60, 70, 80, 200]) {
      bureau.deplacer(i, x, y);
      const { pied } = bureau.cadre(i)!;
      assert.ok(pied[0] >= 4 && pied[0] <= 96 && pied[1] >= S.bureau.fond && pied[1] <= S.bureau.devant);
      if (pied[1] > g![0][1] && pied[1] < g![3][1]) assert.ok(pied[0] < g![0][0] || pied[0] > d![1][0], `sur le cahier : ${pied}`);
    }
  }
  bureau.ranger();
  assert.deepEqual(partie.s.bur.pos, {});
});

test("bureau : enregistré dans la sauvegarde, et sans danger si elle est abîmée", () => {
  const { partie, bureau } = nouveauJeu(1, "4e"), i = partie.ordre.find(partie.deLaClasse)!;
  bureau.choisir("crayon", "menthe"); bureau.deplacer(i, 20, 60);
  assert.deepEqual(completer(copie(partie.s), contenu, 1).bur, partie.s.bur);
  assert.deepEqual(completer({ bur: { crayon: 3, pos: { 0: [1], 1: ["a", 2], 99: [1, 2], x: null }, sou: { "6e": 99, "5e": "a" } } }, contenu, 1).bur, { pos: {}, sou: {} });
  assert.deepEqual(completer({}, contenu, 1).bur, { pos: {}, sou: {} });
});

test("bureau : un souvenir par classe réussie, plus petit, là où il gêne le moins", () => {
  const { partie, bureau } = nouveauJeu(1, "6e"), de = (c: string) => partie.ordre.filter((i) => partie.A[i]!.classe === c), [a, b] = de("6e") as [number, number];
  assert.deepEqual(bureau.souvenirs(), []); assert.equal(bureau.garder(a), false);
  const grand = bureau.cadre(a)!;
  partie.s.cons = { g: 9, m: 2 }; partie.passer();
  assert.deepEqual(bureau.souvenirs().map((c) => [c.classe, c.objets.length]), [["6e", de("6e").length]]);
  assert.equal(bureau.garder(de("5e")[0]!), false, "pas un objet de la classe en cours");
  assert.equal(bureau.garder(a), true); assert.deepEqual(bureau.souvenirsPoses(), [a]);
  assert.equal(bureau.garder(b), true); assert.deepEqual(bureau.souvenirsPoses(), [b], "un seul par classe");
  bureau.garder(b); assert.deepEqual(bureau.souvenirsPoses(), []);
  bureau.garder(a);
  const petit = bureau.cadre(a)!, S = contenu.scenes, taille = (c: typeof petit) => c.l / (c.pied[1] - S.horizon);
  assert.ok(taille(petit) < 0.7 * taille(grand)); assert.ok(petit.x > -1 && petit.x + petit.l < 101);
  bureau.deplacer(a, 90, 85); assert.deepEqual(completer(copie(partie.s), contenu, 1).bur, partie.s.bur);
  bureau.ranger(); assert.deepEqual(bureau.cadre(a), petit);
  assert.equal(partie.production(), 0, "un souvenir ne rapporte rien");
  partie.choisirClasse(0); assert.deepEqual(bureau.souvenirsPoses(), [], "dans sa classe, il redevient un objet à gagner");
});

/** Contraste entre deux couleurs, de 1 à 21 (règle d'accessibilité : au moins 4,5 pour lire un texte, 3 pour de gros signes) */
function contraste(a: string, b: string): number {
  const clarte = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)).reduce((s, x, i) => s + x * [0.2126, 0.7152, 0.0722][i]!, 0);
  const [x, y] = [clarte(a), clarte(b)].sort((p, q) => q - p) as [number, number];
  return (x + 0.05) / (y + 0.05);
}
test("bureau : on lit bien sur tous les tableaux, de jour comme de nuit, et sur toutes les touches", () => {
  for (const { nom, couleurs: { fond, fond_nuit, ...ecritures } } of contenu.personnalisation.tableaux) for (const [quoi, c] of Object.entries(ecritures)) for (const f of [fond, fond_nuit]) assert.ok(contraste(c, f) >= 4.5, `${nom}, ${quoi} sur ${f} : ${contraste(c, f).toFixed(1)}`);
  for (const { nom, couleurs: c } of contenu.personnalisation.claviers) {
    assert.ok(contraste(c.chiffre_texte, c.chiffre) >= 4.5, nom + ", chiffres"); assert.ok(contraste(c.signe_texte, c.signe) >= 3, `${nom}, signes : ${contraste(c.signe_texte, c.signe).toFixed(1)}`);
    assert.ok(contraste(c.liens, c.socle) >= 4.5, `${nom}, liens : ${contraste(c.liens, c.socle).toFixed(1)}`);
  }
});

test("bureau : le tableau est accroché au-dessus du bureau, à la même place quel que soit le modèle", () => {
  for (const d of contenu.scenes.decors) {
    assert.ok(d.mur.y >= 0 && d.mur.y + d.mur.h < contenu.scenes.bureau.haut, d.classe);
    for (const [nom, c] of Object.entries(d.tableaux)) assert.ok(c.x <= d.mur.x + 1 && c.x + c.l >= d.mur.x + d.mur.l - 1 && Math.abs(c.y - d.mur.y) < 3, `${d.classe}, ${nom}`);
  }
});

test("bureau : tous les choix sont gardés dans la sauvegarde", () => {
  const { partie, bureau } = nouveauJeu(1, "6e");
  for (const g of GENRES) bureau.choisir(g, bureau.offres(g).filter((o) => o.libre).at(-1)!.id);
  const relue = completer(JSON.parse(JSON.stringify(partie.s)), contenu, 0);
  for (const g of GENRES) assert.equal(relue.bur[g], bureau.choix(g), g);
});

import assert from "node:assert/strict";
import { test } from "node:test";
import { AB, AM, CARREAU, ENIGMES, GRILLE, GRILLE_MAX, LABO, LABO_MAX, LABO_MIN, MN, LAPIN, PAS_GRILLE, PAS_LABO, PAS_LAPIN, afficher, arrondi, calculer, caler, cherche, court, diagnostic, image, jugerEgalite, ombre, tirer, verdict } from "../src/maths.ts";
import type { Enigme, Figure } from "../src/maths.ts";

const toutes = (e: Enigme): Figure[] => ({ lapin: LAPIN, labo: LABO, grille: GRILLE }[e]).map((_, i, t) => tirer(e, undefined, () => (i + .5) / t.length));
const multiple = (x: number, pas: number) => Math.abs(x / pas - Math.round(x / pas)) < 1e-6;

test("toutes les réponses tombent juste sur un cran", () => {
  for (const f of toutes("lapin")) { assert.ok(multiple(AM(f), PAS_LAPIN), JSON.stringify(f)); assert.ok(f.AM >= .6 && f.AM <= f.AB - 1); assert.ok(f.BC <= 3.6, "l'ombre tient sur la porte"); }
  for (const f of toutes("labo")) { assert.ok(multiple(AB(f), PAS_LABO), JSON.stringify(f)); assert.ok(f.AB >= LABO_MIN + .3 && f.AB <= LABO_MAX - .3, "le rail est assez long"); assert.ok(f.MN < f.BC && f.MN <= .8, "l'image tient sur la vitre"); }
  for (const f of toutes("grille")) { assert.ok(multiple(MN(f), PAS_GRILLE), JSON.stringify(f)); assert.ok(f.MN >= .2 && f.MN <= .4, "un chat, pas un tigre"); assert.ok(multiple(f.AM, CARREAU) && multiple(f.AB, CARREAU), "distances lisibles sur le plan"); assert.ok(multiple(f.BC, .2) && f.BC <= 3.4, "hauteur lisible sur la règle"); }
});
test("les trois quotients de Thalès sont égaux", () => {
  for (const e of ENIGMES) for (const f of toutes(e)) assert.ok(Math.abs(f.AB / f.AM - f.BC / f.MN) < 1e-9, JSON.stringify(f));
});
test("la bonne réponse passe, le cran d'à côté ne passe pas", () => {
  for (const f of toutes("lapin")) { assert.equal(verdict("lapin", caler(AM(f), PAS_LAPIN), f), "bon"); assert.equal(verdict("lapin", arrondi(f.AM + .1, 1), f), "grand"); assert.equal(verdict("lapin", arrondi(f.AM - .1, 1), f), "petit"); assert.ok(Math.abs(ombre(f, f.AM) - f.BC) < 1e-9); }
  for (const f of toutes("labo")) { assert.equal(verdict("labo", caler(AB(f), PAS_LABO), f), "bon"); assert.equal(verdict("labo", arrondi(f.AB + .1, 1), f), "grand"); assert.equal(verdict("labo", arrondi(f.AB - .1, 1), f), "petit"); assert.ok(Math.abs(image(f, f.AB) - f.MN) < 1e-9); }
  for (const f of toutes("grille")) { assert.equal(verdict("grille", caler(MN(f), PAS_GRILLE), f), "bon"); assert.equal(verdict("grille", arrondi(f.MN + .05, 2), f), "grand"); assert.equal(verdict("grille", arrondi(f.MN - .05, 2), f), "petit"); }
});
test("les erreurs classiques sont reconnues et jamais acceptées", () => {
  for (const f of toutes("lapin")) { const x = arrondi(f.AB - f.AM, 1); assert.notEqual(verdict("lapin", x, f), "bon"); assert.equal(diagnostic("lapin", x, f), "morceau"); }
  for (const f of toutes("labo")) { const x = arrondi(f.AB + f.AM, 1); assert.notEqual(verdict("labo", x, f), "bon"); assert.equal(diagnostic("labo", x, f), "morceau"); }
  for (const f of toutes("grille")) { assert.equal(diagnostic("grille", f.BC, f), "sansCalcul"); assert.ok(f.BC <= GRILLE_MAX, "la grille peut monter jusqu'à l'erreur"); assert.notEqual(verdict("grille", f.BC, f), "bon"); }
});
test("un nouveau tirage change toujours la réponse", () => {
  for (const e of ENIGMES) for (const f of toutes(e)) for (let i = 0; i < 20; i++) assert.notEqual(cherche(e, tirer(e, f)), cherche(e, f));
});
test("calculatrice et écriture des nombres", () => {
  assert.equal(afficher(calculer("6×0,8÷3,2")), "1,5"); assert.equal(calculer("(2+3)4"), 20); assert.equal(calculer("−3+5"), 2); assert.throws(() => calculer("6÷")); assert.throws(() => calculer("1÷0")); assert.equal(court(.25), "0,25"); assert.equal(afficher(1 / 3), "0,33333333");
});
test("l'égalité montée sur l'ardoise est bien jugée, dans tous les ordres", () => {
  const L = ["AB", "AM", "BC", "MN"] as const, vus = { juste: 0, renversee: 0, fausse: 0, incomplete: 0 };
  for (const a of L) for (const b of L) for (const c of L) for (const d of L) {
    const j = jugerEgalite([a, b, c, d]); vus[j]++; if (new Set([a, b, c, d]).size < 4) { assert.equal(j, "incomplete"); continue; }
    const vraie = toutes("lapin").every((f) => Math.abs(f[a] / f[b] - f[c] / f[d]) < 1e-9); assert.equal(j !== "fausse", vraie, [a, b, c, d].join());
  }
  assert.equal(vus.juste, 2); assert.equal(vus.renversee, 6); assert.equal(vus.fausse, 16); assert.equal(jugerEgalite(["AB", "AM", null, "MN"]), "incomplete");
});

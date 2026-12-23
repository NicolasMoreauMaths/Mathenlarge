import { test } from "node:test";
import assert from "node:assert/strict";
import { DIST_MAX, DIST_MIN, afficher, angleVers, arrondi, calculer, diagnostic, lireLongueur, solution, tirer, verdict } from "../src/maths.ts";
import type { Cible, Mesure } from "../src/maths.ts";
import { DEMI_LARGEUR, FIN_JETEE, marchable } from "../src/plan.ts";

const mesurer = (t: { poulie: number; appareil: number }, d: number, cible: Cible = "poulie"): Mesure =>
  ({ distance: arrondi(d, 2), angle: arrondi(angleVers(t, d), 1), hauteur: t.appareil, cible });

test("un calcul juste donne toujours un câble à la bonne longueur, où que l'on se place", () => {
  let pire = 0;
  for (let n = 0; n < 4000; n++) {
    const t = tirer(), d = DIST_MIN + Math.random() * (DIST_MAX - DIST_MIN), L = solution(mesurer(t, d)).longueur;
    pire = Math.max(pire, Math.abs(L - t.poulie));
    // même arrondi au dixième de mètre
    for (const x of [L, arrondi(L, 2), arrondi(L, 1)]) assert.equal(verdict(x, t), "bon", JSON.stringify({ t, d, x }));
  }
  assert.ok(pire < .1, `écart maximal ${pire}`);
});

test("oublier la hauteur de l'appareil donne toujours un câble trop court, et le jeu le reconnaît", () => {
  for (let n = 0; n < 4000; n++) {
    const t = tirer(), m = mesurer(t, DIST_MIN + Math.random() * (DIST_MAX - DIST_MIN)), x = arrondi(solution(m).cote, 1);
    assert.equal(verdict(x, t), "court");
    assert.equal(diagnostic(x, [m]), "hauteur-oubliee");
  }
});

test("l'exemple donné à Nicolas : 40 m, 35°, appareil à 1,60 m", () => {
  const s = solution({ distance: 40, angle: 35, hauteur: 1.6 });
  assert.equal(arrondi(s.cote, 2), 28.01);
  assert.equal(arrondi(s.longueur, 1), 29.6);
});

test("diagnostics", () => {
  const m: Mesure = { distance: 40, angle: 30, hauteur: 1.6, cible: "poulie" };
  assert.equal(diagnostic(20, [m]), "autre-rapport");            // sinus
  assert.equal(diagnostic(34.64 + 1.6, [m]), "autre-rapport");   // cosinus
  assert.equal(diagnostic(24, [m]), "arrondi");
  assert.equal(diagnostic(55, [m]), "inconnue");
  assert.equal(diagnostic(solution(m).longueur, [{ ...m, cible: "toit" }]), "autre-point");
  assert.equal(diagnostic(12, []), "inconnue");
});

test("lecture de la longueur", () => {
  for (const [t, v] of [["29,6", 29.6], [" 29.60 m ", 29.6], ["30", 30], ["29,60 mètres", 29.6]] as const) assert.equal(lireLongueur(t), v);
  for (const t of ["", "m", "-3", "2,3,4", "abc"]) assert.equal(lireLongueur(t), null);
});

test("calculatrice en degrés", () => {
  const cas: [string, number][] = [["tan(45)", 1], ["2+3×4", 14], ["(2+3)×4", 20], ["10÷4", 2.5], ["40tan(45)", 40], ["tan(35)×40÷1+1,6", 40 * Math.tan(35 * Math.PI / 180) + 1.6],
    ["cos(60)", .5], ["sin 30", .5], ["−3+5", 2], ["40×tan(45", 40], ["2(3+1)", 8], ["8−3−2", 3], ["8÷4÷2", 1], ["tan(35°)", Math.tan(35 * Math.PI / 180)]];
  for (const [t, v] of cas) assert.ok(Math.abs(calculer(t) - v) < 1e-9, `${t} → ${calculer(t)}`);
  for (const t of ["", "2+", "tan", "3÷0", "tan(90)", "2)", "abc", "×3"]) assert.throws(() => calculer(t), t);
  assert.equal(afficher(calculer("0,1+0,2")), "0,3");
});

test("le parcours est praticable du départ jusqu'à la prise, sans trou", () => {
  for (let z = 0; z <= 106; z += .1) assert.ok(marchable(0, z), `z = ${z}`);
  assert.ok(!marchable(DEMI_LARGEUR, 40) && !marchable(0, -5) && !marchable(0, FIN_JETEE + 20));
});

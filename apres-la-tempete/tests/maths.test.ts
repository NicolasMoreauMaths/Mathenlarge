import { test } from "node:test";
import assert from "node:assert/strict";
import { AB_MAX, AB_MIN, AM_MIN, MIRE, PAS_AB, PAS_AM, afficher, amMax, arrondi, caler, calculer, diagnostic, mesurer, thales, tirer, verdict } from "../src/maths.ts";
import { DEMI_LARGEUR, FIN_JETEE, fenetres, galerie, marchable, montee } from "../src/plan.ts";
import { parles, radio, retour } from "../src/textes.ts";
import voix from "../src/voix.json" with { type: "json" };

const auHasard = () => { const t = tirer(), AB = caler(AB_MIN + Math.random() * (AB_MAX - AB_MIN), PAS_AB), AM = caler(AM_MIN + Math.random() * (amMax(t, AB) - AM_MIN), PAS_AM); return { t, m: mesurer(t, AB, AM) }; };

test("partout où l'on peut poser le laser, il reste de la place pour la mire", () => {
  for (let h = 22; h <= 30; h += .1) for (let AB = AB_MIN; AB <= AB_MAX; AB += PAS_AB) { const x = amMax({ poulie: h }, AB); assert.ok(x >= AM_MIN + .5, `${h} ${AB} ${x}`); assert.ok(h * x / AB <= MIRE); }
});
test("un calcul juste donne toujours la bonne longueur, même arrondi au dixième", () => {
  let pire = 0;
  for (let n = 0; n < 5000; n++) { const { t, m } = auHasard(), L = arrondi(thales(m), 1); pire = Math.max(pire, Math.abs(L - t.poulie)); assert.equal(verdict(L, t), "bon", JSON.stringify({ t, m, L })); }
  assert.ok(pire < .25, `écart maximal ${pire}`);
});
test("prendre MB au lieu de AB donne toujours un câble trop court, et le jeu le reconnaît", () => {
  for (let n = 0; n < 5000; n++) { const { t, m } = auHasard(), L = arrondi((m.AB - m.AM) * m.MN / m.AM, 1); assert.equal(verdict(L, t), "court"); assert.equal(diagnostic(L, m), "morceau"); }
});
test("répondre au hasard réussit rarement, même en connaissant les hauteurs possibles", () => {
  for (const L of [23, 24.5, 26, 27.5, 29]) { let n = 0; for (let i = 0; i < 20000; i++) if (verdict(L, tirer()) === "bon") n++; assert.ok(n / 20000 < .12, `${L} : ${n / 20000}`); }
});
test("le technicien ne donne aucun indice sur la longueur", () => {
  const paroles = [...Object.values(radio), ...(["morceau", "ajout", "inverse", "inconnue"] as const).flatMap((e) => [retour(e, 1), retour(e, 2)])].map(([, t]) => t).join(" ");
  assert.doesNotMatch(paroles, /trop (court|long)|trop de câble|il manque|presque|plus (haut|bas) que/i);
});
test("diagnostics", () => {
  const m = { AB: 40, AM: 4, MN: 2.6 };
  assert.equal(arrondi(thales(m), 2), 26);
  assert.equal(diagnostic(38.6, m), "ajout"); assert.equal(diagnostic(.3, m), "inverse"); assert.equal(diagnostic(25.4, m), "inconnue"); assert.equal(diagnostic(15, m), "inconnue");
});
test("calculatrice", () => {
  const cas: [string, number][] = [["2+3×4", 14], ["(2+3)×4", 20], ["10÷4", 2.5], ["40×2,6÷4", 26], ["−3+5", 2], ["2(3+1)", 8], ["8−3−2", 3], ["8÷4÷2", 1]];
  for (const [t, v] of cas) assert.ok(Math.abs(calculer(t) - v) < 1e-9, `${t} → ${calculer(t)}`);
  for (const t of ["", "2+", "3÷0", "2)", "abc", "×3", "tan(3)"]) assert.throws(() => calculer(t), t);
  assert.equal(afficher(calculer("0,1+0,2")), "0,3");
});
test("le quai est praticable du départ jusqu'à la prise, et devant la porte du phare", () => {
  for (let z = 0; z <= 106; z += .1) assert.ok(marchable(0, z), `z = ${z}`);
  assert.ok(marchable(Math.sin(.86) * 5.6, -5.2 + Math.cos(.86) * 5.6));
  assert.ok(!marchable(DEMI_LARGEUR, 40) && !marchable(0, -5) && !marchable(0, FIN_JETEE + 20));
});
test("l'escalier arrive sous la galerie, et chaque fenêtre tient dans le mur", () => {
  for (let h = 22; h <= 30; h += .05) { const f = fenetres(h), haut = montee(h) / (2 * Math.PI) * 3.7; assert.ok(haut < galerie(h) - 2.4 && haut > galerie(h) - 2.8, `${h} ${haut}`); assert.ok(f.length >= 4); for (const { y } of f) assert.ok(y > 2.5 && y + 1.2 < galerie(h) - .95, `${h} ${y}`); }
});
test("chaque réplique a sa voix enregistrée, et aucune ne traîne en trop", () => {
  assert.deepEqual(parles.map(([, t]) => t).sort(), Object.keys(voix).sort(), "textes changés : relancer atelier/voix.py");
  for (const e of ["morceau", "ajout", "inverse", "inconnue"] as const) for (const n of [1, 2]) assert.ok(retour(e, n)[1] in voix);
});

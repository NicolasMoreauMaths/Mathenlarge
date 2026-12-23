// Le clavier du tableau : ce qui s'écrit, ce qui s'affiche, et les touches qu'il faut pour chaque réponse.
import assert from "node:assert/strict";
import { test } from "node:test";
import { chargerContenu } from "../src/content/load-node.ts";
import { ecrireReponse, genre, mettreEnPageEnonce } from "../src/engine/ecriture.ts";
import { generateur } from "../src/engine/hasard.ts";
import { creerMoteur } from "../src/engine/moteur.ts";
import { creerJuge } from "../src/engine/reponse.ts";
import { VIDE, clavierDe, ecrireSaisie, effacer, signeTape, taper } from "../src/engine/saisie.ts";

const contenu = chargerContenu(), { questions } = creerMoteur(contenu), juger = creerJuge(contenu.reponses);
const ecrire = (s: string) => [...s].reduce(taper, VIDE);
const vu = (s: string) => ecrireSaisie(ecrire(s), false).replace(/<i class="trou"><\/i>/g, "□").replace(/<span class="frb">\/<\/span>/, " / ").replace(/<\/?span[^>]*>/g, "");

test("la réponse s'affiche comme on l'écrit à la main", () => {
  assert.equal(vu("-12"), "−12");
  assert.equal(vu("12345,5"), "12\u202f345,5");
  assert.equal(vu("3/"), "3 / □"); assert.equal(vu("-3/4"), "−3 / 4");
  assert.equal(vu("3x+12"), "3x + 12"); assert.equal(vu("-3x-1"), "−3x − 1");
  assert.equal(vu("4(3x-5)"), "4(3x − 5)"); assert.equal(vu("(-3x+5)4"), "(−3x + 5)4");
  assert.equal(vu("2^"), "2<sup>□</sup>"); assert.equal(vu("2^3×5"), "2<sup>3</sup> × 5"); assert.equal(vu("3,2×10^4"), "3,2 × 10<sup>4</sup>");
});
test("la touche fraction marche dans les deux sens", () => {
  assert.equal(ecrire("3/4").texte, "3/4");
  assert.equal(ecrire("/3/4").texte, "3/4", "la barre d'abord, puis le numérateur, puis le dénominateur");
  assert.equal(ecrire("-/3/4").texte, "-3/4");
  let s = ecrire("/3/4");
  for (const reste of ["3/", "3", ""]) { s = effacer(s); assert.equal(s.texte, reste); }
  assert.equal(effacer(ecrire("/")).texte, "", "une barre seule s'efface");
  assert.equal(effacer(VIDE).texte, "");
  assert.equal(ecrire("^2").texte, "2", "pas d'exposant sans nombre dessous");
  assert.ok(ecrire("1".repeat(60)).texte.length < 30);
});
test("le vrai clavier est compris", () => {
  const { claviers } = contenu.reponses;
  assert.equal(signeTape(".", claviers.nombre), ","); assert.equal(signeTape("7", claviers.nombre), "7");
  assert.equal(signeTape("Dead", claviers.puissance), "^", "la touche ^ d'un clavier français");
  assert.equal(signeTape("*", claviers.facteurs), "×"); assert.equal(signeTape("x", claviers.facteurs), "×"); assert.equal(signeTape("x", claviers.expression), "x");
  for (const t of ["a", "Shift", "/", "F5"]) assert.equal(signeTape(t, claviers.nombre), null);
});
test("chaque réponse du jeu peut s'écrire avec son clavier, et elle est acceptée", () => {
  const vus = new Set<string>();
  for (const a of contenu.ameliorations) for (const n of [0, 1, 2]) for (const q of questions.questionsDe(a.id, n)) for (let k = 1; k <= 6; k++) {
    const p = questions.poser(q, n, generateur(k * 13)), type = clavierDe(p), touches = contenu.reponses.claviers[type].join("");
    // la réponse telle qu'un élève la taperait
    const ecrite = genre(p.reponse) === "pow" ? p.reponse.slice(4).replace(":", "^") : genre(p.reponse) === "sci" ? p.reponse.replace(".", ",").replace("e", "×10^")
      : genre(p.reponse) === "facto" ? ecrireReponse(p.reponse, () => "").replace(/ /g, "") : p.reponse.replace(".", ",");
    vus.add(type);
    for (const c of ecrite) assert.ok(touches.includes(c), `${p.enonce} → ${ecrite} : il manque « ${c} » au clavier « ${type} »`);
    assert.equal(ecrire(ecrite).texte, ecrite);
    assert.equal(juger(ecrire(ecrite).texte, p.reponse, p.enonce), true, `${p.enonce} → ${ecrite}`);
  }
  assert.deepEqual([...vus].sort(), Object.keys(contenu.reponses.claviers).sort(), "tous les claviers servent");
});
test("le clavier ne trahit pas un résultat entier", () => {
  assert.equal(clavierDe({ enonce: "1/3 + 2/3", indice: "", reponse: "1" }), "fraction");
  assert.equal(clavierDe({ enonce: "6 × 7", indice: "", reponse: "42" }), "nombre");
});

test("énoncé : un calcul n'est jamais coupé en fin de ligne", () => {
  assert.equal(mettreEnPageEnonce("Résous 5x + 3 = 4x + 8"), "Résous 5x\u00a0+\u00a03\u00a0=\u00a04x\u00a0+\u00a08");
  assert.equal(mettreEnPageEnonce("4 × 7"), '<span class="bloc">4\u00a0×\u00a07</span>');
  assert.equal(mettreEnPageEnonce("Programme : choisis 7"), "Programme : choisis 7");
});

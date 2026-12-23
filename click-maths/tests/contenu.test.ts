import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { lireContenu } from "../src/content/load-node.ts";
import { verifierImages, verifierUsages } from "../src/content/usages.ts";
import { verifierContenu } from "../src/content/validate.ts";
import { PAGE, SITE, construirePage } from "../src/scripts/construire.ts";
import { contenu, copie } from "./outils.ts";

test("le contenu est valable, les textes et les images sont tous là", () => {
  assert.deepEqual(verifierContenu(lireContenu()).problemes, []);
  assert.deepEqual(verifierUsages(contenu.textes), []);
  assert.deepEqual(verifierImages(contenu), []);
});

/** Les places dans les sauvegardes des élèves : cette liste ne change jamais, elle peut seulement s'allonger. */
const PLACES = {
  ameliorations: ["4e-calcul-mental","4e-nombres-relatifs","4e-priorites-operatoires","4e-fractions","4e-puissances","4e-calcul-litteral","4e-pourcentages","4e-equations","3e-developper-factoriser","3e-nombres-et-divisibilite","3e-proportionnalite","3e-statistiques","3e-probabilites","3e-puissances-de-10","3e-volumes","3e-calcul-fractionnaire","6e-calcul-mental","6e-nombres-decimaux","6e-divisions","6e-fractions-simples","6e-perimetres-et-aires","6e-pourcentages-simples","6e-durees-et-conversions","6e-angles","5e-calcul-mental","5e-nombres-relatifs","5e-fractions","5e-priorites-et-distributivite","5e-proportionnalite","5e-angles-et-triangles","5e-aires-et-volumes","5e-expressions-litterales","4e-proportionnalite","4e-statistiques-et-probabilites","4e-pythagore","3e-equations","3e-fonctions","3e-pythagore-thales-trigonometrie"],
  competences: ["coffre_heures","stylo_frequence","coffre_part","maitrise_avance","clic"],
  succes: ["bonnes >= 1","meilleure_serie >= 10","bonnes >= 100","classe != '' et tous([n > 0 pour n dans exemplaires])","un_seul([n >= 10 pour n dans exemplaires])","points_par_seconde >= 1000","clics >= 1000","un_seul([n >= 1 pour n dans maitrises])","un_seul([n >= 2 pour n dans maitrises])","points_gagnes >= 1000000","etoiles >= 1","meilleure_serie >= 25","stylos_dores >= 3","bonnes >= 50 et bonnes / (bonnes + erreurs) >= 0.9","bonnes >= 1000","classe = '3e'","classe = '3e' et tous([n >= 5 pour n dans exemplaires])","classes_reussies >= 1","jours_de_suite >= 7","competences_achetees >= 1","classe != '' et tous([n >= 5 pour n dans exemplaires])","'felicitations' dans mentions","redoublements_reussis >= 1"],
};
test("les places n'ont pas bougé", () => {
  const nom = (l: readonly any[], cle: string) => l.slice().sort((a, b) => a.place - b.place).map((x) => x[cle]);
  assert.deepEqual(nom(contenu.ameliorations, "id").slice(0, PLACES.ameliorations.length), PLACES.ameliorations);
  assert.deepEqual(nom(contenu.competences, "effet").slice(0, PLACES.competences.length), PLACES.competences);
  assert.deepEqual(nom(contenu.succes, "si").slice(0, PLACES.succes.length), PLACES.succes);
});

test("les fautes courantes sont signalées", () => {
  const abimer = (f: (b: any) => void) => { const b: any = copie(lireContenu()); f(b); return verifierContenu(b).problemes.filter((p) => p.niveau === "erreur").map((p) => `${p.fichier} ${p.ou} ${p.message}`).join("\n"); };
  assert.match(abimer((b) => { b.ameliorations[1].place = b.ameliorations[0].place; }), /déjà prise/);
  assert.match(abimer((b) => { b.ameliorations[0].prix = "cher"; }), /ameliorations\.json/);
  assert.match(abimer((b) => { b.questions[0].donnees.questions[0].reponse = "zzz + 1"; }), /zzz/);
  assert.match(abimer((b) => { b.scenes.decors[0].objets.pop(); }), /place sur le bureau/);
  assert.match(abimer((b) => { b.personnalisation.crayons.push({ id: "fluo", nom: "Fluo" }); }), /pas été dessiné/);
  assert.match(abimer((b) => { b.reglages.brevet.reussites = 99; }), /brevet/);
});

test("la page publiée est à jour, et tout ce qu'elle charge existe", async () => {
  const page = readFileSync(PAGE, "utf8");
  assert.ok(page === (await construirePage()), "click-maths.html n'est pas à jour : lancer npm run build");
  for (const [, f] of page.matchAll(/(?:src|href)="(click-maths\/[^"]+)"/g)) assert.ok(existsSync(join(SITE, f!)), f);
});

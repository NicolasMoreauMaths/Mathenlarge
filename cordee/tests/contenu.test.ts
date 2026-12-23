import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { verifierFichiers } from "../src/content/fichiers.ts";
import { verifierUsages } from "../src/content/usages.ts";
import { PAGE, construirePage } from "../src/scripts/construire.ts";
import { apres, contenu } from "./aides.ts";

/** La validation doit refuser cette modification, avec un message qui dit où chercher */
function refuse(nom: string, modifier: (b: any) => void, attendu: RegExp): void {
  test("la validation repère : " + nom, () => {
    const { ok, problemes } = apres(modifier);
    assert.equal(ok, false);
    assert.match(problemes.map((p) => `${p.fichier} ${p.ou} ${p.message}`).join("\n"), attendu);
  });
}
test("le contenu livré est valable, sans texte manquant ni inutile", () => {
  assert.deepEqual(apres(() => {}).problemes, []);
  assert.deepEqual(verifierUsages(contenu.textes), []);
});
refuse("un champ mal orthographié", (b) => { b.compagnons[0].rareté = "commun"; }, /compagnons\.json 0/);
refuse("une formule impossible à lire", (b) => { b.cordees[1].condition = "tous([N % x = 0 pour x dans"; }, /cordees\.json/);
refuse("un nombre qui n'existe pas dans une formule", (b) => { b.cordees[1].condition = "somme(ns) = toto"; }, /toto/);
refuse("une cordée inconnue", (b) => { b.programme.cordees[0].id = "inconnue"; }, /inconnue/);
refuse("un exemple qui n'illustre pas sa cordée", (b) => { b.cordees.find((c: any) => c.id === "diviseurs").exemple = [2, 7, 14, 29]; }, /exemple/);
refuse("un compagnon sans portrait", (b) => { b.compagnons[0].id = "nouveau"; }, /nouveau.*dessiné/);
refuse("un objectif d'étape oublié", (b) => { b.reglages.parcours.objectifs.pop(); }, /objectif par étape/);
refuse("une liste de nombres qui contredit sa règle", (b) => { const f = b.nombres.familles.find((x: any) => x.valeurs && x.formule); f.valeurs.pop(); f.valeurs[0]++; }, /ne correspond pas/);
refuse("une question sans leurres distincts", (b) => { const q = b.questions.find((x: any) => x.donnees.id === "critere").donnees; q.pieges = "[bonne, 1, 2]"; }, /critere\.json/);
test("tous les sons et toutes les images existent, sans fichier en trop", () => {
  assert.deepEqual(verifierFichiers(contenu), []);
  const autre = structuredClone(contenu);
  autre.audio.bruitages[0]!.fichiers[0] = "absent.mp3";
  assert.ok(verifierFichiers(autre).some((p) => p.niveau === "erreur" && p.ou.endsWith("absent.mp3")));
});
refuse("une musique inconnue", (b) => { b.audio.ambiances[0].musique = "inconnue"; }, /inconnue/);
refuse("un massif sans décor", (b) => { b.reglages.parcours.massifs[0].decor = "desert"; }, /desert/);
refuse("une gerbe d'étincelles manquante", (b) => { delete b.effets.gerbes.total; }, /total/);

test("la page du site est à jour avec les sources (sinon : npm run build)", async () => {
  assert.ok(readFileSync(PAGE, "utf8") === (await construirePage()), "jeu_cordee.html n'est plus à jour : lance « npm run build »");
});

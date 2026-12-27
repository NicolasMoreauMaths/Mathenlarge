// Le passeport des refuges : un tampon par défi du jour réussi, les séries, les tampons spéciaux.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { formule } from "../src/engine/formule.ts";
import { lireJour } from "../src/engine/passeport.ts";
import { M, contenu } from "./aides.ts";

const P = contenu.reglages.defiDuJour.prefixe, deux = (x: number) => String(x).padStart(2, "0");
const cle = (a: number, m: number, j: number) => `${a}${deux(m)}${deux(j)}`;
/** Des défis réussis : [année, mois, jour, étapes franchies (1 si absent)] */
function defis(...jours: [number, number, number, number?][]) { return Object.fromEntries(jours.map(([a, m, j, n]) => [P + cle(a, m, j), { etapes: n ?? 1 }])); }
/** Tous les jours de j1 à j2 (compris) d'un même mois */
const suite = (a: number, m: number, j1: number, j2: number, n = 1) => Array.from({ length: j2 - j1 + 1 }, (_, i) => [a, m, j1 + i, n] as [number, number, number, number]);

test("le code du défi du jour suit l'heure de l'appareil, et change à minuit", () => {
  assert.equal(M.codeDuJour(new Date(2026, 11, 31, 23, 59, 59)), P + "20261231");
  assert.equal(M.codeDuJour(new Date(2027, 0, 1, 0, 0, 0)), P + "20270101");
});

test("un tampon par jour où une étape du défi est franchie, et pas avant", () => {
  const p = M.passeport({ ...defis([2026, 12, 1], [2026, 12, 2, 5]), [P + "20261203"]: { etapes: 0 } }, P + "20261203");
  assert.deepEqual(p.tampons.map((t) => t.jour), ["20261201", "20261202"]);
  assert.equal(p.parJour["20261203"], undefined, "0 étape : pas de tampon");
  assert.equal(M.sorteDeTampon(0), null);
});

test("le tampon change avec la hauteur atteinte dans la journée", () => {
  const sortes = contenu.progression.passeport.tampons, n = contenu.reglages.parcours.objectifs.length, parMassif = contenu.reglages.parcours.etapes.length;
  assert.equal(sortes[0]!.etapes, 1, "le premier tampon se gagne dès la première étape (c'est aussi le succès « Rendez-vous »)");
  assert.equal(sortes[sortes.length - 1]!.etapes, n, "le dernier tampon : toute l'ascension");
  // un tampon par massif : il change à la première étape franchie dans le massif suivant
  contenu.reglages.parcours.massifs.forEach((_, i) => assert.equal(sortes[i]!.etapes, i * parMassif + 1));
  for (let e = 1; e <= n + 3; e++) assert.equal(M.sorteDeTampon(e)!.id, sortes.filter((s) => e >= s.etapes).pop()!.id);
  assert.equal(M.sorteDeTampon(n + 5)!.id, sortes[sortes.length - 1]!.id, "au-delà (mode sans fin) : toujours le dernier");
});

test("les clés qui ne sont pas un vrai jour sont ignorées, sans rien casser", () => {
  const p = M.passeport({ ...defis([2026, 12, 1]), [P + "20261332"]: { etapes: 3 }, [P + "2026123"]: { etapes: 3 }, AUTRE20261202: { etapes: 3 }, [P + "20260230"]: { etapes: 2 }, [P + "20261204"]: null as never }, P + "20261205");
  assert.deepEqual(p.tampons.map((t) => t.jour), ["20261201"]);
  assert.equal(lireJour("20240229")!.jour, 29);
  assert.equal(lireJour("20260229"), null);
  assert.equal(M.passeport(null, P + "20261205").tampons.length, 0);
  assert.equal(M.passeport(undefined, "n'importe quoi").serie, 0);
});

test("série en cours : jusqu'à aujourd'hui, ou jusqu'à hier tant que le défi du jour n'est pas fait", () => {
  const d = defis(...suite(2026, 12, 10, 14));
  assert.equal(M.passeport(d, P + "20261214").serie, 5, "le défi d'aujourd'hui est fait");
  assert.equal(M.passeport(d, P + "20261215").serie, 5, "pas encore fait aujourd'hui : la série tient jusqu'à minuit");
  assert.equal(M.passeport(d, P + "20261216").serie, 0, "un jour manqué : la série repart de zéro");
  assert.equal(M.passeport(d, P + "20261216").record, 5, "la meilleure série, elle, reste");
});

test("les séries traversent les mois, les années et les changements d'heure", () => {
  const d = defis(...suite(2026, 12, 29, 31), ...suite(2027, 1, 1, 2), ...suite(2027, 3, 27, 29), ...suite(2026, 10, 24, 26));
  const p = M.passeport(d, P + "20270329");
  assert.equal(p.record, 5, "29 décembre → 2 janvier");
  assert.equal(p.serie, 3, "le passage à l'heure d'été (28 mars 2027) ne coupe pas la série");
  assert.equal(M.passeport(d, P + "20261026").serie, 3, "ni le passage à l'heure d'hiver (25 octobre 2026)");
});

test("meilleure série : la plus longue, où qu'elle soit", () => {
  const p = M.passeport(defis(...suite(2026, 9, 1, 4), ...suite(2026, 9, 10, 18), ...suite(2026, 10, 1, 2)), P + "20261002");
  assert.equal(p.record, 9); assert.equal(p.serie, 2); assert.equal(p.tampons.length, 15);
});

test("le calendrier d'un mois : cases vides jusqu'au lundi, puis un jour par case", () => {
  const d = defis([2026, 12, 1, 2], [2026, 12, 27, 12], [2026, 11, 30]), p = M.passeport(d, P + "20261227");
  const page = M.pageDuMois(p, 2026, 12, P + "20261227");
  assert.equal(page.filter((c) => !c).length, 1, "le 1er décembre 2026 est un mardi");
  assert.equal(page.length, 1 + 31);
  assert.equal(page[1]!.tampon!.sorte, M.sorteDeTampon(2)!.id);
  assert.deepEqual(page.filter((c) => c?.aujourdhui).map((c) => c!.numero), [27]);
  assert.equal(page[27]!.tampon!.sorte, M.sorteDeTampon(12)!.id);
  assert.equal(M.tamponsDuMois(p, 2026, 12), 2); assert.equal(M.tamponsDuMois(p, 2026, 11), 1); assert.equal(M.tamponsDuMois(p, 2026, 10), 0);
  // février d'une année bissextile, qui commence un jeudi
  const fev = M.pageDuMois(M.passeport({}, P + "20280215"), 2028, 2, P + "20280215");
  assert.equal(fev.filter((c) => !c).length, 1); assert.equal(fev.filter(Boolean).length, 29);
  assert.equal(M.pageDuMois(p, 2027, 2, P + "20261227").length, 28, "février 2027 commence un lundi");
});

test("tampons spéciaux : 7, 30 et 100 défis, datés du jour où ils sont gagnés", () => {
  const sept = M.passeport(defis(...suite(2026, 9, 1, 3), ...suite(2026, 9, 10, 13)), P + "20260930");
  assert.equal(sept.paliers.defis7, "20260913");
  assert.equal(sept.paliers.defis30, undefined);
  const cent = M.passeport(defis(...suite(2026, 9, 1, 30), ...suite(2026, 10, 1, 31), ...suite(2026, 11, 1, 30), ...suite(2026, 12, 1, 9)), P + "20261209");
  assert.equal(cent.tampons.length, 100);
  assert.equal(cent.paliers.defis30, "20260930"); assert.equal(cent.paliers.defis100, "20261209");
});

test("semaine complète : du lundi au dimanche, pas sept jours quelconques", () => {
  // du mardi 1er au lundi 7 décembre 2026 : sept jours d'affilée, mais aucune semaine entière
  const sans = M.passeport(defis(...suite(2026, 12, 1, 7)), P + "20261207");
  assert.equal(sans.record, 7); assert.equal(sans.semaines, 0); assert.equal(sans.paliers.semainecomplete, undefined);
  // du lundi 7 au dimanche 13
  const avec = M.passeport(defis(...suite(2026, 12, 7, 13)), P + "20261213");
  assert.equal(avec.semaines, 1); assert.equal(avec.paliers.semainecomplete, "20261213");
  // un jour manque dans la semaine
  assert.equal(M.passeport(defis(...suite(2026, 12, 7, 9), ...suite(2026, 12, 11, 13)), P + "20261213").semaines, 0);
  // une semaine à cheval sur deux mois (lundi 30 novembre → dimanche 6 décembre)
  assert.equal(M.passeport(defis([2026, 11, 30], ...suite(2026, 12, 1, 6)), P + "20261206").paliers.semainecomplete, "20261206");
});

test("mois complet : tous les jours du mois, quel que soit sa longueur", () => {
  assert.equal(M.passeport(defis(...suite(2027, 2, 1, 28)), P + "20270228").paliers.moiscomplet, "20270228");
  assert.equal(M.passeport(defis(...suite(2028, 2, 1, 28)), P + "20280229").mois, 0, "2028 est bissextile : il manque le 29");
  assert.equal(M.passeport(defis(...suite(2026, 11, 1, 30)), P + "20261130").mois, 1);
  assert.equal(M.passeport(defis(...suite(2026, 12, 1, 30)), P + "20261230").mois, 0);
  assert.equal(M.passeport(defis(...suite(2026, 12, 2, 31), ...suite(2027, 1, 1, 1)), P + "20270101").mois, 0, "31 jours d'affilée ne font pas un mois complet");
  const deuxMois = M.passeport(defis(...suite(2026, 10, 1, 31), ...suite(2026, 11, 1, 30)), P + "20261130");
  assert.equal(deuxMois.mois, 2); assert.equal(deuxMois.paliers.moiscomplet, "20261031");
});

test("au sommet du défi : toute l'ascension dans la journée", () => {
  const n = contenu.reglages.parcours.objectifs.length;
  const p = M.passeport(defis([2026, 12, 1, n - 1], [2026, 12, 5, n], [2026, 12, 8, n + 2]), P + "20261208");
  assert.equal(p.sommets, 2); assert.equal(p.paliers.sommetdujour, "20261205");
});

test("chaque tampon spécial est gagné exactement quand son succès l'est (même règle, même XP)", () => {
  const { paliers } = contenu.progression.passeport, succes = (id: string) => M.SUCCES.find((s) => s.id === id)!;
  for (const x of paliers) { assert.ok(succes(x.id), x.id); assert.equal(succes(x.id).categorie, "regularite"); assert.ok(succes(x.id).xpSite >= succes("rendezvous").xpSite); }
  const n = contenu.reglages.parcours.objectifs.length;
  const histoires = [
    {}, defis(...suite(2026, 12, 1, 6)), defis(...suite(2026, 12, 1, 7)), defis(...suite(2026, 12, 7, 13)), defis(...suite(2026, 11, 1, 30)), defis(...suite(2026, 11, 2, 30), [2026, 12, 1]),
    defis(...suite(2026, 9, 1, 30), ...suite(2026, 10, 1, 31), ...suite(2026, 11, 1, 30), ...suite(2026, 12, 1, 9)), defis([2026, 12, 1, n]), defis([2026, 12, 1, n - 1]),
  ];
  for (const h of histoires) {
    const p = M.passeport(h, P + "20261231"), profil = { defis: p.tampons.length, semaines_defi: p.semaines, mois_defi: p.mois, sommets_defi: p.sommets };
    for (const x of paliers) assert.equal(!!formule(succes(x.id).si)({ ...M.globales, profil }), !!p.paliers[x.id], `${x.id} avec ${p.tampons.length} tampons`);
    assert.equal(!!formule(succes("rendezvous").si)({ ...M.globales, profil }), p.tampons.length >= 1);
  }
});

test("une sauvegarde d'avant le passeport y retrouve tous ses défis", () => {
  // le profil d'un élève tel que l'écrivait la version précédente du jeu : rien d'autre que « jour »
  const ancien = JSON.parse(readFileSync(new URL("./fixtures/profil-avant-passeport.json", import.meta.url), "utf8"));
  assert.equal(ancien.passeport, undefined);
  const p = M.passeport(ancien.jour, P + "20261227");
  assert.deepEqual(p.tampons.map((t) => `${t.jour}:${t.etapes}`), ["20261219:1", "20261221:2", "20261222:1", "20261223:4", "20261224:1", "20261225:1", "20261226:3"]);
  assert.equal(p.serie, 6); assert.equal(p.record, 6); assert.equal(p.paliers.defis7, "20261226");
  assert.equal(p.parJour["20261220"], undefined, "le défi perdu du 20 (0 étape) ne compte pas");
});

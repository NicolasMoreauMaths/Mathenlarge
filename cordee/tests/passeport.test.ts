// Le défi du jour et le passeport : un tampon par ascension complète, les camps, les mentions, les séries, les tampons spéciaux.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { formule } from "../src/engine/formule.ts";
import { lireJour } from "../src/engine/passeport.ts";
import type { DefiDuJour } from "../src/engine/passeport.ts";
import { M, contenu } from "./aides.ts";

const P = contenu.reglages.defiDuJour.prefixe, deux = (x: number) => String(x).padStart(2, "0");
const cle = (a: number, m: number, j: number) => `${a}${deux(m)}${deux(j)}`;
const N = contenu.reglages.parcours.objectifs.length;
/** Des défis gravis jusqu'au sommet : [année, mois, jour, mentions gagnées (0 si absent)] */
function defis(...jours: [number, number, number, number?][]): Record<string, DefiDuJour> {
  return Object.fromEntries(jours.map(([a, m, j, n]) => [P + cle(a, m, j), { etapes: N, complet: true, mentions: contenu.progression.passeport.mentions.slice(0, n ?? 0).map((x) => x.id) }]));
}
/** Des défis d'avant la règle de l'ascension complète : le nombre d'étapes, rien d'autre */
function anciens(...jours: [number, number, number, number][]): Record<string, DefiDuJour> { return Object.fromEntries(jours.map(([a, m, j, n]) => [P + cle(a, m, j), { etapes: n }])); }
/** Tous les jours de j1 à j2 (compris) d'un même mois */
const suite = (a: number, m: number, j1: number, j2: number, n = 0) => Array.from({ length: j2 - j1 + 1 }, (_, i) => [a, m, j1 + i, n] as [number, number, number, number]);

test("le code du défi du jour suit l'heure de l'appareil, et change à minuit", () => {
  assert.equal(M.codeDuJour(new Date(2026, 11, 31, 23, 59, 59)), P + "20261231");
  assert.equal(M.codeDuJour(new Date(2027, 0, 1, 0, 0, 0)), P + "20270101");
});

test("le tampon se gagne au sommet, et pas avant", () => {
  for (let e = 0; e < N; e++) {
    const p = M.passeport({ [P + "20261228"]: M.meilleurDefi(null, e, null) }, P + "20261228");
    assert.equal(p.tampons.length, 0, `${e} étapes : pas de tampon`);
    assert.equal(p.entames, e ? 1 : 0);
  }
  const p = M.passeport({ [P + "20261228"]: M.meilleurDefi(null, N, []) }, P + "20261228");
  assert.equal(p.tampons.length, 1); assert.equal(p.sommets, 1);
});

test("un tampon par nombre de mentions, et on garde le plus beau de la journée", () => {
  const { mentions, tampons } = contenu.progression.passeport, ids = mentions.map((m) => m.id);
  assert.equal(tampons.length, 5);
  for (let n = 0; n <= ids.length; n++) assert.equal(M.passeport(defis([2027, 1, 4, n]), P + "20270104").tampons[0]!.sorte, tampons[n]!.id);
  let d = M.meilleurDefi(null, 4, null);
  d = M.meilleurDefi(d, 2, null); assert.equal(d.etapes, 4, "un moins bon essai n'efface pas le meilleur");
  d = M.meilleurDefi(d, N, ids.slice(0, 2)); assert.deepEqual(d.mentions, ids.slice(0, 2));
  d = M.meilleurDefi(d, 5, null); assert.equal(d.complet, true); assert.deepEqual(d.mentions, ids.slice(0, 2), "une chute après le sommet ne retire rien");
  d = M.meilleurDefi(d, N, ids.slice(0, 1)); assert.deepEqual(d.mentions, ids.slice(0, 2));
  d = M.meilleurDefi(d, N, ids.slice(0, 3)); assert.deepEqual(d.mentions, ids.slice(0, 3));
  assert.equal(M.meilleurDefi(d, N + 2, null).etapes, N + 2, "le mode sans fin continue");
});

test("les tampons gagnés avant la règle de l'ascension complète restent, tels quels", () => {
  const vieux = contenu.progression.passeport.anciens;
  const p = M.passeport(anciens([2026, 12, 1, 1], [2026, 12, 2, 5], [2026, 12, 3, 0], [2026, 12, 4, N]), P + "20261228");
  assert.deepEqual(p.tampons.map((t) => t.sorte), [vieux[0]!.id, vieux[1]!.id, vieux[4]!.id]);
  assert.ok(p.tampons.every((t) => t.mentions === null)); assert.equal(p.sommets, 1);
  // le jour de la mise à jour : le tampon du matin reste après un essai du soir, puis le sommet le remplace
  let d = M.meilleurDefi({ etapes: 3 }, 6, null);
  assert.equal(M.passeport({ [P + "20261227"]: d }, P + "20261227").tampons[0]!.sorte, vieux[0]!.id);
  d = M.meilleurDefi(d, 1, null); assert.equal(d.avant, 3);
  d = M.meilleurDefi(d, N, []);
  assert.equal(M.passeport({ [P + "20261227"]: d }, P + "20261227").tampons[0]!.sorte, contenu.progression.passeport.tampons[0]!.id);
  assert.equal(M.passeport({ [P + "20261227"]: M.meilleurDefi({ etapes: 0 }, 5, null) }, P + "20261227").tampons.length, 0);
});

const partieDefi = (classe: string | null, code = P + "20270104") => M.nouvellePartie({ difficulte: contenu.reglages.defiDuJour.difficulte, depart: contenu.reglages.defiDuJour.paquet, code, defi: "jour", classe });
/** Gagne l'étape sans jouer */
function franchir(run: ReturnType<typeof partieDefi>) { M.demarrerEtape(run); run.manche!.score = run.manche!.objectif; M.terminerEtape(run); }

test("le défi est le même pour toute une classe, avec des objectifs qui montent de la 6e à la 3e", () => {
  const objectifs = M.ORDRE_CLASSES.map((c) => M.objectifDe(partieDefi(c), 6));
  objectifs.forEach((o, i) => { if (i) assert.ok(o > objectifs[i - 1]!, String(objectifs)); });
  const voir = (c: string) => { const r = partieDefi(c); franchir(r); return JSON.stringify([r.rivaux, r.manche!.main, r.refuge]); };
  for (const c of M.ORDRE_CLASSES) assert.equal(voir(c), voir(c));
  const hors = M.nouvellePartie({ difficulte: "ascension", depart: "classique", code: "ABC", classe: "6e" });
  assert.equal(hors.facteur, undefined, "les autres parties ne changent pas");
});

test("un camp après chaque sommet : une chute y ramène, avec une autre question et les mêmes pièces", () => {
  const run = partieDefi("5e");
  franchir(run); assert.equal(M.retourAuCamp(run), null, "pas de camp avant le premier sommet");
  M.etapeSuivante(run); franchir(run); M.etapeSuivante(run); franchir(run);
  assert.ok(run.camp); const pieces = run.pieces, question = run.refuge!.question.enonce;
  M.repondreQuestion(run, run.refuge!.question.bonne); M.acheterCompagnon(run, 0);
  M.etapeSuivante(run); franchir(run); M.etapeSuivante(run); M.demarrerEtape(run);
  const un = M.retourAuCamp(run)!, deux = M.retourAuCamp(un)!;
  assert.equal(un.etape, 2); assert.equal(un.phase, "bilan"); assert.equal(un.pieces, pieces); assert.equal(un.stats.questions, 0);
  assert.equal(un.refuge!.question.reponse, null); assert.notEqual(un.refuge!.question.enonce, question);
  assert.equal(un.retours, 1); assert.equal(deux.retours, 2);
  assert.ok(JSON.stringify(un).length < 40000, "la sauvegarde reste légère");
  // au sommet final, plus de camp ; et jamais de camp hors du défi
  un.etape = N - 1; franchir(un); assert.equal(un.camp, null);
  const libre = M.nouvellePartie({ code: "ABC" }); libre.etape = 2; franchir(libre); assert.equal(libre.camp, undefined);
});

test("les quatre mentions se gagnent chacune à sa façon", () => {
  const run = partieDefi("4e"), gagnees = () => M.mentionsDe(run).filter((m) => m.gagnee).map((m) => m.id);
  Object.assign(run.stats, { cordees: 20, parfaites: 10, questions: 11, bonnes: 8, indices: 3 });
  assert.deepEqual(gagnees(), ["traite", "tete", "gardien", "oeil"]);
  run.retours = 1; assert.deepEqual(gagnees(), ["tete", "gardien", "oeil"]);
  run.stats.indices = 4; run.stats.bonnes = 7; run.stats.parfaites = 9; assert.deepEqual(gagnees(), []);
});

test("les clés qui ne sont pas un vrai jour sont ignorées, sans rien casser", () => {
  const p = M.passeport({ ...defis([2026, 12, 1]), [P + "20261332"]: { etapes: 3 }, [P + "2026123"]: { etapes: 3 }, AUTRE20261202: { etapes: 3 }, [P + "20260230"]: { etapes: 2 }, [P + "20261204"]: null as never }, P + "20261205");
  assert.deepEqual(p.tampons.map((t) => t.jour), ["20261201"]);
  assert.equal(lireJour("20240229")!.jour, 29);
  assert.equal(lireJour("20260229"), null);
  assert.equal(M.passeport(null, P + "20261205").tampons.length, 0);
  assert.equal(M.passeport(undefined, "n'importe quoi").serie, 0);
});

test("série : la journée en cours et les week-ends ne la coupent pas, un jour d'école si", () => {
  const d = defis(...suite(2026, 12, 7, 11)); // du lundi au vendredi
  assert.equal(M.passeport(d, P + "20261211").serie, 5, "le défi d'aujourd'hui est fait");
  for (const jour of ["20261212", "20261213", "20261214"]) assert.equal(M.passeport(d, P + jour).serie, 5, `${jour} : week-end, ou lundi pas encore joué`);
  assert.equal(M.passeport(d, P + "20261215").serie, 0, "le lundi est manqué : la série repart de zéro");
  assert.equal(M.passeport(d, P + "20261215").record, 5, "la meilleure série, elle, reste");
  assert.equal(M.passeport({ ...d, ...defis([2026, 12, 14]) }, P + "20261214").serie, 6, "vendredi puis lundi se suivent");
  assert.equal(M.passeport({ ...d, ...defis([2026, 12, 12], [2026, 12, 14]) }, P + "20261214").serie, 7, "le samedi est un tampon de plus");
  assert.equal(M.passeport(defis([2026, 12, 9], [2026, 12, 11]), P + "20261211").serie, 1, "un jeudi manqué coupe");
});

test("les séries traversent les mois, les années et les changements d'heure", () => {
  const d = defis(...suite(2026, 12, 29, 31), ...suite(2027, 1, 1, 2), ...suite(2027, 3, 26, 30), ...suite(2026, 10, 23, 27));
  const p = M.passeport(d, P + "20270330");
  assert.equal(p.record, 5, "29 décembre → 2 janvier");
  assert.equal(p.serie, 5, "le passage à l'heure d'été (28 mars 2027) ne coupe pas la série");
  assert.equal(M.passeport(d, P + "20261027").serie, 5, "ni le passage à l'heure d'hiver (25 octobre 2026)");
});

test("meilleure série : la plus longue, où qu'elle soit", () => {
  const p = M.passeport(defis(...suite(2026, 9, 1, 3), ...suite(2026, 9, 9, 18), ...suite(2026, 10, 1, 2)), P + "20261002");
  assert.equal(p.record, 10); assert.equal(p.serie, 2); assert.equal(p.tampons.length, 15);
});

test("le calendrier d'un mois : cases vides jusqu'au lundi, puis un jour par case", () => {
  const d = defis([2026, 12, 1, 2], [2026, 12, 27, 4], [2026, 11, 30]), p = M.passeport(d, P + "20261227");
  const page = M.pageDuMois(p, 2026, 12, P + "20261227");
  assert.equal(page.filter((c) => !c).length, 1, "le 1er décembre 2026 est un mardi");
  assert.equal(page.length, 1 + 31);
  assert.equal(page[1]!.tampon!.sorte, M.sorteDeTampon(2).id);
  assert.deepEqual(page.filter((c) => c?.aujourdhui).map((c) => c!.numero), [27]);
  assert.equal(page[27]!.tampon!.sorte, M.sorteDeTampon(4).id);
  assert.deepEqual(page.filter((c) => c?.weekend).map((c) => c!.numero), [5, 6, 12, 13, 19, 20, 26, 27]);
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

test("semaine complète : du lundi au vendredi, le week-end est en plus", () => {
  const complete = M.passeport(defis(...suite(2026, 12, 7, 11)), P + "20261211");
  assert.equal(complete.semaines, 1); assert.equal(complete.paliers.semainecomplete, "20261211");
  assert.equal(M.passeport(defis(...suite(2026, 12, 7, 13)), P + "20261213").semaines, 1, "avec le week-end : toujours une");
  assert.equal(M.passeport(defis(...suite(2026, 12, 9, 15)), P + "20261215").semaines, 0, "sept jours d'affilée, mais aucune semaine entière");
  assert.equal(M.passeport(defis(...suite(2026, 12, 7, 8), ...suite(2026, 12, 10, 13)), P + "20261213").semaines, 0, "le mercredi manque");
  // une semaine à cheval sur deux mois (lundi 30 novembre → vendredi 4 décembre)
  assert.equal(M.passeport(defis([2026, 11, 30], ...suite(2026, 12, 1, 4)), P + "20261204").paliers.semainecomplete, "20261204");
});

test("mois complet : tous les jours sauf les week-ends, quelle que soit sa longueur", () => {
  /** Tous les jours du mois sauf les week-ends, et sauf ceux qu'on retire */
  const mois = (a: number, m: number, sans: number[] = []) => defis(...suite(a, m, 1, new Date(a, m, 0).getDate()).filter(([, , j]) => new Date(a, m - 1, j).getDay() % 6 && !sans.includes(j)));
  assert.equal(M.passeport(mois(2027, 2), P + "20270228").paliers.moiscomplet, "20270226", "gagné le dernier vendredi");
  assert.equal(M.passeport(mois(2026, 11), P + "20261130").mois, 1, "novembre 2026 commence un dimanche");
  assert.equal(M.passeport(mois(2026, 8), P + "20260831").mois, 1, "août 2026 commence un samedi");
  assert.equal(M.passeport(mois(2028, 2, [29]), P + "20280229").mois, 0, "2028 est bissextile : il manque le 29");
  assert.equal(M.passeport(mois(2026, 12, [16]), P + "20261231").mois, 0);
  assert.equal(M.passeport(defis(...suite(2026, 12, 2, 31), ...suite(2027, 1, 1, 1)), P + "20270101").mois, 0, "31 jours d'affilée ne font pas un mois complet");
  assert.equal(M.passeport({ ...mois(2026, 10), ...mois(2026, 11) }, P + "20261130").mois, 2);
});

test("chaque tampon spécial est gagné exactement quand son succès l'est (même règle, même XP)", () => {
  const { paliers } = contenu.progression.passeport, succes = (id: string) => M.SUCCES.find((s) => s.id === id)!;
  for (const x of paliers) { assert.ok(succes(x.id), x.id); assert.equal(succes(x.id).categorie, "regularite"); assert.ok(succes(x.id).xpSite >= succes("rendezvous").xpSite); }
  const histoires = [
    {}, defis(...suite(2026, 12, 1, 6)), defis(...suite(2026, 12, 1, 7)), defis(...suite(2026, 12, 7, 13)), defis(...suite(2026, 11, 1, 30)), defis(...suite(2026, 11, 2, 30), [2026, 12, 1]),
    defis(...suite(2026, 9, 1, 30), ...suite(2026, 10, 1, 31), ...suite(2026, 11, 1, 30), ...suite(2026, 12, 1, 9)), defis([2026, 12, 1, 4]), anciens([2026, 12, 1, N - 1]), { [P + "20261201"]: M.meilleurDefi(null, 5, null) },
  ];
  for (const h of histoires) {
    const p = M.passeport(h, P + "20261231"), profil = { defis: p.tampons.length, defis_entames: p.entames, semaines_defi: p.semaines, mois_defi: p.mois, sommets_defi: p.sommets };
    for (const x of paliers) assert.equal(!!formule(succes(x.id).si)({ ...M.globales, profil }), !!p.paliers[x.id], `${x.id} avec ${p.tampons.length} tampons`);
    assert.equal(!!formule(succes("rendezvous").si)({ ...M.globales, profil }), p.entames >= 1);
  }
});

test("une sauvegarde d'avant le passeport y retrouve tous ses défis", () => {
  // le profil d'un élève tel que l'écrivait la version précédente du jeu : rien d'autre que « jour »
  const ancien = JSON.parse(readFileSync(new URL("./fixtures/profil-avant-passeport.json", import.meta.url), "utf8"));
  assert.equal(ancien.passeport, undefined);
  const p = M.passeport(ancien.jour, P + "20261227");
  assert.deepEqual(p.tampons.map((t) => `${t.jour}:${t.etapes}`), ["20261219:1", "20261221:2", "20261222:1", "20261223:4", "20261224:1", "20261225:1", "20261226:3"]);
  assert.equal(p.serie, 7); assert.equal(p.record, 7); assert.equal(p.paliers.defis7, "20261226");
  assert.equal(p.parJour["20261220"], undefined, "le défi perdu du 20 (0 étape) ne compte pas ; c'est un dimanche : la série continue");
});

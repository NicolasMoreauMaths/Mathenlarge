import { test } from "node:test";
import assert from "node:assert/strict";
import { frac, p } from "../src/moteur/geo.ts";
import { FAUTES, classer, demandeur, enonceRdv, fauteGrille, fauteVille, noter, rendezVous, rendu, service, valeur } from "../src/moteur/memoire.ts";
import { monterPlan } from "../src/moteur/missions.ts";
import { neuve, relire } from "../src/moteur/progres.ts";
import { machines } from "../src/moteur/regles.ts";
import { COTE, convient, corriger, libre, nouvelleVille, solutions } from "../src/moteur/ville.ts";
const jour = (n: number): Date => new Date(2027, 0, 4 + n, 17);
test("une erreur faite deux fois revient deux jours plus tard, une seule fois par jour, puis s'espace et disparaît", () => {
  const x = neuve(); noter(x, "tour-sens", jour(0)); assert.equal(service(x, jour(9)), null, "une fois ne suffit pas"); noter(x, null, jour(0)); noter(x, "tour-sens", jour(0)); assert.equal(service(x, jour(1)), null); assert.equal(service(x, jour(2)), "tour-sens");
  assert.equal(rendu(x, "tour-sens", false, jour(2)), 2); assert.equal(service(x, jour(2)), null); assert.equal(service(x, jour(3)), "tour-sens", "raté : dès le lendemain"); assert.equal(rendu(x, "tour-sens", true, jour(3)), 3); assert.equal(service(x, jour(7)), null); assert.equal(service(x, jour(8)), "tour-sens"); rendu(x, "tour-sens", true, jour(8)); assert.deepEqual(x.fautes, {});
  for (let i = 0; i < 3; i++) noter(x, "axe-droit", jour(20), .5); assert.equal(service(x, jour(40)), null); noter(x, "axe-droit", jour(20), .5); assert.equal(service(x, jour(40)), "axe-droit", "quatre traits ratés comptent comme deux erreurs");
});
test("une ancienne sauvegarde se relit, une mémoire abîmée se nettoie", () => { const v = JSON.parse(JSON.stringify(neuve())); delete v.fautes; delete v.service; assert.deepEqual(relire(JSON.stringify(v)).fautes, {}); v.fautes = { pythagore: 3, "axe-droit": { n: 2, e: 0, le: "2027-01-01" } }; assert.deepEqual(Object.keys(relire(JSON.stringify(v)).fautes), ["axe-droit"]); });
test("chaque erreur a ses rendez-vous, et l'erreur y mène à une autre case", () => {
  for (const k of FAUTES) assert.ok([1, 2, 3, 4, 5, 6, 7, 8].filter((q) => valeur(nouvelleVille(q), k) > 0).length > 3, k);
  for (let q = 1; q <= 8; q++) for (const k of FAUTES) for (let g = 1; g < 8; g++) {
    const v = nouvelleVille(q), faits: string[] = []; if (valeur(v, k) < 0) continue; for (let i = 0; i < 3; i++) { const w = rendezVous(v, k, g * 97 + i, faits)!, nom = `quartier ${q}, ${k}, n° ${i}`; assert.ok(w, nom); faits.push(JSON.stringify(w)); assert.ok(solutions(v, w).some((n) => libre(v, n)), nom); assert.doesNotMatch(enonceRdv(v, w), /[Mm]a maison|vivre|undefined/, nom);
      for (let x = -COTE; x <= COTE; x++) for (let y = -COTE; y <= COTE; y++) { const n = p(x, y), f = fauteVille(v, w, n); if (convient(v, w, n)) assert.equal(f, null, nom); else assert.ok(corriger(v, w, n)); } } assert.equal(new Set(faits).size, 3);
  }
});
test("les erreurs du quadrillage sont reconnues, un hasard ne l'est pas", () => {
  const o = p(0, 0), m = p(2, 1); assert.equal(classer({ s: "pivo", o, angle: 90, m }, p(1, -2)), "tour-sens"); assert.equal(classer({ s: "pivo", o, angle: 90, m }, p(-1, 2)), null); assert.equal(classer({ s: "pivo", o, angle: 180, m }, p(-2, 1)), "centre-miroir"); assert.equal(classer({ s: "miro", o, axe: "v", m }, p(-1, 1)), "axe-distance"); assert.equal(classer({ s: "miro", o, axe: "d", m }, p(-2, 1)), "axe-droit");
  assert.equal(classer({ s: "zoom", o, k: 2, m: p(1, 1) }, p(3, 3)), "rapport-depuis"); assert.equal(classer({ s: "vecto", m, t: p(-1, 2), bout: p(0, 0) }, p(3, -1)), "fleche-sens"); assert.equal(classer({ s: "pivo", o, angle: 90, m }, p(3, 3)), null);
  const L = ".......", e = monterPlan({ r: 3, plan: [L, L, "...r...", "1......", L, L, "B......"], att: [null], objectif: { sorte: "tenir", tours: 2 } }, ["compa"]), u = machines(e)[0]!; assert.equal(fauteGrille(e, { robot: "compa", r2: 16 }, u, null), "pythagore"); assert.equal(fauteGrille(e, { robot: "compa", r2: 10 }, u, null), null); assert.equal(fauteGrille(e, { robot: "compa", r2: 11 }, u, null), null);
});
test("les erreurs de lecture d'une droite sont reconnues", () => { const L = ".......", e = monterPlan({ r: 3, plan: [".....r.", L, L, L, L, L, "..1...B"], att: [null], objectif: { sorte: "tenir", tours: 2 } }, ["rayo"]), u = machines(e)[0]!, f = (a: number, b: number) => fauteGrille(e, { robot: "rayo", a: frac(a, 1), b: frac(b, 1) }, u, null); assert.equal(f(2, -1), null); assert.equal(f(-1, 2), "droite-echange"); assert.equal(f(-2, -1), "droite-signe"); assert.equal(f(6, -1), "droite-pas"); assert.equal(f(2, 1), "droite-b"); assert.equal(f(3, 3), null); });
test("personne ne demande rien dans une ville vide", () => { const x = neuve(); assert.equal(demandeur(x, 1, jour(0), "axe-droit"), null); x.cite.v[0]!.hab["lise"] = 1; assert.equal(demandeur(x, 3, jour(0), "axe-droit")?.id, "lise"); });

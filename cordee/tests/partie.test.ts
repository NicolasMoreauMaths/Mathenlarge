import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { M, contenu, etape } from "./aides.ts";
import { jouerPartie } from "./robot.ts";
import type { Etape } from "./robot.ts";

const lire = (f: string) => JSON.parse(readFileSync(new URL("fixtures/" + f, import.meta.url), "utf8"));

test("27 parties entières donnent les mêmes résultats que l'ancien Cordée", () => {
  // Fichier témoin fabriqué avec l'ancien moteur. Si tu changes l'équilibrage exprès, il faut le refaire (voir LISEZMOI.md).
  for (const { options, etapes } of lire("parties.json") as { options: any; etapes: Etape[] }[]) assert.deepEqual(jouerPartie(M, options).etapes, etapes, options.code);
});
test("le même code donne la même ascension, un autre code en donne une autre", () => {
  const partie = (code: string) => { const run = M.nouvellePartie({ difficulte: "rando", depart: "classique", code }); M.demarrerEtape(run); return JSON.stringify([run.rivaux, run.manche!.main]); };
  assert.equal(partie("CLASSE5B"), partie("classe 5b"));
  assert.notEqual(partie("CLASSE5B"), partie("CLASSE5C"));
});
test("jouer retire les cartes, repioche et compte la cordée", () => {
  const { run, m } = etape([2, 4, 6, 8, 10, 12, 14, 16]), avant = m.cordees, jouees = m.main.slice(0, 5);
  const best = M.jouer(run, jouees)!;
  assert.equal(m.cordees, avant - 1);
  assert.equal(m.score, best.res.total);
  assert.equal(m.main.length, m.tailleMain);
  assert.ok(jouees.every((u) => !m.main.includes(u)));
});
test("trop de cartes, ou aucune : refusé", () => {
  const { run, m } = etape([2, 4, 6, 8, 10, 12, 14, 16]);
  assert.equal(M.refusDeJouer(run, m.main.slice(0, contenu.reglages.partie.maxJouees + 1)), "trop");
  assert.ok(M.refusDeJouer(run, []));
  assert.equal(M.jouer(run, []), null);
});
test("les compagnons rapportent ce qu'ils annoncent", () => {
  const score = (ids: string[]) => { const { run, uids } = etape([2, 3, 5, 7], ids); return M.meilleure(run, uids)!.res; };
  const seul = score([]);
  for (const c of contenu.compagnons) { const r = score([c.id]); assert.ok(r.total >= seul.total, `${c.nom} ne doit jamais faire baisser le score`); }
});
test("les anciennes sauvegardes s'ouvrent et se terminent", () => {
  for (const [version, s] of Object.entries<any>(lire("sauvegardes.json"))) {
    const run = M.migrer(s["cordee-partie-v2"])!;
    assert.equal(Object.keys(run.niveaux).length, contenu.cordees.length, version);
    if (run.phase !== "jeu") M.etapeSuivante(run);
    if (run.phase !== "jeu") M.demarrerEtape(run);
    while (M.etatManche(run) === "encours") M.jouer(run, M.meilleureMain(run)!.uids);
    assert.ok(Number.isFinite(run.manche!.score), version);
    for (const c of run.compagnons) assert.ok(M.COMPAGNONS[c.id], version + " : " + c.id);
  }
});

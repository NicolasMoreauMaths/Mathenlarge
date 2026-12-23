// Une série de questions, du début à la fin : achat, maîtrise, stylo doré, défi du jour, coffre de retour, brevet blanc,
// post-it (une erreur à refaire).
//
// Règle d'un achat : trois bonnes réponses. Une erreur ne remet pas à zéro : on lit la méthode, puis on doit réussir une question
// du même type (le rattrapage, qui ne compte pas dans les trois) avant de continuer.
import type { ModuleBulletin } from "./bulletin.ts";
import { hasard, tirer } from "./hasard.ts";
import type { Rng } from "./hasard.ts";
import type { Partie } from "./partie.ts";
import type { ModuleQuestions, QuestionPosee } from "./questions.ts";
import type { Juge, Remarque } from "./reponse.ts";
import type { Erreur } from "./sauvegarde.ts";

/** Énoncés gardés en mémoire par amélioration : ils ne reviennent pas tout de suite */
const DERNIERES = 12;

export type Genre = "achat" | "maitrise" | "dore" | "jour" | "coffre" | "brevet" | "revoir";
export type Defi = {
  genre: Genre; place: number; niveau: number; question: QuestionPosee; phase: "question" | "correction";
  reussies: number; // achat et maîtrise : bonnes réponses (hors rattrapage)
  posees: number; bonnes: number; total: number; // séries (jour, coffre, brevet)
  rattrapage: { type: string; enonce: string } | null; vues: string[]; places: number[];
  erreur?: Erreur; // post-it : l'erreur à refaire
};
export type Resultat =
  | Remarque
  | { juste: true; suite: "gagne" | "rattrapee" | "encore" | "question" | "terminer"; restent: number }
  | { juste: false; suite: "rattrapage" | "fermer" | "question" | "terminer"; deuxiemeErreur: boolean };
export type Fin =
  | { genre: "brevet"; reussi: boolean; bonnes: number } | { genre: "coffre"; points: number; double: boolean } | { genre: "jour"; reussi: boolean; bonnes: number; jours: number };

export function creerDefis(partie: Partie, questions: ModuleQuestions, juger: Juge, bulletin: ModuleBulletin, rng?: Rng | null) {
  const { reglages: R } = partie.contenu, SERIES = { jour: R.defiDuJour.questions, coffre: 1, brevet: R.brevet.questions } as Partial<Record<Genre, number>>;
  const places = partie.A.map((a) => a.place);

  /** Ce qui vient d'être posé pour chaque amélioration, pour varier d'un achat à l'autre (oublié quand on ferme la page) */
  const recents = new Map<number, QuestionPosee[]>();
  /** Au hasard parmi les améliorations les moins souvent tirées dans cette série */
  function placeVariee(l: number[], deja: number[]): number {
    const fois = (i: number) => deja.filter((x) => x === i).length, moins = Math.min(...l.map(fois));
    return tirer(l.filter((i) => fois(i) === moins), rng);
  }

  function niveauDe(genre: Genre, place: number): number {
    if (genre === "maitrise") return 2;
    if (SERIES[genre]) return 1;
    return Math.min(2, Math.floor(partie.s.own[place]! / R.defi.exemplairesParNiveau) + (partie.s.rd ? 1 : 0));
  }
  function poser(d: Defi): Defi {
    if (SERIES[d.genre]) {
      const l = places.filter(d.genre === "brevet" ? partie.deLaClasse : partie.dejaVue);
      d.place = placeVariee(l.length ? l : places, d.places);
      d.places.push(d.place);
    }
    d.niveau = d.erreur ? d.erreur.n ?? 0 : niveauDe(d.genre, d.place);
    const avant = recents.get(d.place) ?? [];
    d.question = questions.choisir(partie.A[d.place]!.id, d.niveau, [...d.vues, ...avant.map((q) => q.enonce)], d.rattrapage, rng, avant.map((q) => q.type.split(":")[0]!));
    recents.set(d.place, [...avant, d.question].slice(-DERNIERES));
    d.vues.push(d.question.enonce);
    d.phase = "question";
    return d;
  }
  /** L'amélioration d'une erreur ; les anciennes sauvegardes ne donnent que la notion */
  function placeDe(e: Erreur): number { return e.i ?? places.filter((i) => partie.A[i]!.notion === e.t).sort((a, b) => +partie.deLaClasse(b) - +partie.deLaClasse(a))[0] ?? -1; }
  /** Les erreurs qu'on peut refaire (leur rang dans la liste), la plus ancienne d'abord */
  const aRefaire = () => partie.s.mist.map((_, k) => k).filter((k) => placeDe(partie.s.mist[k]!) >= 0).reverse();

  /** « place » : l'amélioration (achat, maîtrise), ou le rang de l'erreur à refaire (post-it) */
  function commencer(genre: Genre, place = 0): Defi {
    const d = { genre, place, niveau: 0, phase: "question", reussies: 0, posees: 0, bonnes: 0, total: SERIES[genre] ?? 0, rattrapage: null, vues: [], places: [] } as unknown as Defi;
    if (genre === "dore") { const l = places.filter(partie.deLaClasse); d.place = tirer(l.length ? l : places, rng); }
    if (genre === "revoir") {
      const e = partie.s.mist[place]!;
      d.erreur = e; d.place = placeDe(e); d.vues.push(e.q);
      if (e.ty) d.rattrapage = { type: e.ty, enonce: e.q };
    }
    return poser(d);
  }

  /** Retient la réponse, pour le bulletin et les séries */
  function noter(d: Defi, juste: boolean): void {
    const s = partie.s, i = d.place, jour = partie.aujourdhui();
    (juste ? s.gt : s.et)[3 * i + d.niveau]!++;
    s.rc[i] = (s.rc[i]! + (juste ? 1 : 0)).slice(-partie.contenu.bulletin.dernieresReponses);
    if (s.ld !== jour) { s.ld = jour; s.nd++; s.d1 ||= jour; }
    if (juste) { s.good[i]!++; s.ok++; s.cur++; s.best = Math.max(s.best, s.cur); return; }
    s.err[i]!++; s.ko++; s.cur = 0;
    if (d.erreur) return; // elle est déjà sur son post-it
    s.mist = s.mist.filter((e) => e.i !== i || e.ty !== d.question.type); // un seul post-it par type de question
    s.mist.unshift({ t: partie.A[i]!.notion, q: d.question.enonce, a: d.question.reponse, m: d.question.methode, i, ty: d.question.type, n: d.niveau });
    s.mist.length = Math.min(s.mist.length, R.erreursGardees);
  }

  /** saisie = null : « je ne sais pas » */
  function repondre(d: Defi, saisie: string | null): Resultat {
    const jugement = saisie == null ? false : juger(saisie, d.question.reponse, d.question.enonce);
    if (typeof jugement === "object") return jugement;
    noter(d, jugement);
    d.phase = "correction";
    if (d.total) {
      d.posees++;
      if (jugement) d.bonnes++;
      const suite = d.posees >= d.total ? "terminer" : "question";
      return jugement ? { juste: true, suite, restent: 0 } : { juste: false, suite, deuxiemeErreur: false };
    }
    if (d.genre === "dore") {
      if (!jugement) return { juste: false, suite: "fermer", deuxiemeErreur: false };
      partie.doper(R.styloDore.multiplie, R.styloDore.secondes); partie.s.gld++;
      return { juste: true, suite: "gagne", restent: 0 };
    }
    if (!jugement) {
      const deuxiemeErreur = !!d.rattrapage;
      d.rattrapage = { type: d.question.type, enonce: d.question.enonce };
      return { juste: false, suite: "rattrapage", deuxiemeErreur };
    }
    if (d.erreur) { partie.s.mist = partie.s.mist.filter((e) => e !== d.erreur); return { juste: true, suite: "gagne", restent: aRefaire().length }; }
    const restent = () => R.defi.reussites - d.reussies;
    if (d.rattrapage) { d.rattrapage = null; return { juste: true, suite: "rattrapee", restent: restent() }; }
    d.reussies++;
    if (restent() > 0) return { juste: true, suite: "encore", restent: restent() };
    if (d.genre === "maitrise") { partie.s.pts -= partie.prixMaitrise(d.place); partie.s.mas[d.place]!++; }
    else { partie.s.pts -= partie.prix(d.place); partie.s.own[d.place]!++; }
    return { juste: true, suite: "gagne", restent: 0 };
  }

  /** Fin d'une série : ce qu'elle rapporte */
  function terminer(d: Defi): Fin {
    const s = partie.s, { bonnes } = d;
    if (d.genre === "brevet") {
      const reussi = bonnes >= R.brevet.reussites;
      if (reussi) s.cons = { g: bonnes, m: bulletin.mention(bonnes) };
      return { genre: "brevet", reussi, bonnes };
    }
    if (d.genre === "coffre") {
      const points = s.chest * (bonnes ? R.coffre.multiplie : 1);
      partie.gagner(points); s.chest = 0;
      return { genre: "coffre", points, double: bonnes > 0 };
    }
    const reussi = bonnes >= R.defiDuJour.reussites;
    if (reussi) {
      s.streak = s.day === partie.hier() ? s.streak + 1 : 1; s.day = partie.aujourdhui();
      partie.doper(R.defiDuJour.multiplie, R.defiDuJour.secondes);
    }
    return { genre: "jour", reussi, bonnes, jours: s.streak };
  }
  /** Dans combien de millisecondes passera le prochain stylo doré */
  function attenteStylo(): number {
    const [a, b] = R.styloDore.attente;
    return (a + Math.floor(hasard(rng) * (b - a + 1))) * 1000 * (1 - partie.apport("stylo_frequence"));
  }
  return { aRefaire, commencer, poser, repondre, terminer, attenteStylo };
}
export type ModuleDefis = ReturnType<typeof creerDefis>;

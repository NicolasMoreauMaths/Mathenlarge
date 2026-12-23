// Les règles de la partie : points, prix, étoiles, classes. Aucun affichage ici, aucune valeur non plus : tout vient de src/data/.
import type { Contenu } from "../content/types.ts";
import type { Effet } from "../schemas/jeu.ts";
import { formule } from "./formule.ts";
import { completer } from "./sauvegarde.ts";
import type { Sauvegarde } from "./sauvegarde.ts";

/** 2026-12-23 */
export function dateDe(ms: number): string { const d = new Date(ms); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }

export function creerPartie(contenu: Contenu, maintenant: () => number = Date.now) {
  const { classes, reglages: R, competences, succes, bulletin } = contenu;
  /** Les améliorations rangées par « place », comme dans les sauvegardes */
  const A = contenu.ameliorations.slice().sort((a, b) => a.place - b.place);
  const rangClasse = A.map((a) => classes.findIndex((c) => c.id === a.classe));
  /** Les places, classe par classe, de la moins chère à la plus chère */
  const ordre = A.map((a) => a.place).sort((x, y) => rangClasse[x]! - rangClasse[y]! || A[x]!.prix - A[y]!.prix);

  const p = {
    s: completer({}, contenu, maintenant()),
    /** Production multipliée pour quelque temps (stylo doré, défi du jour) */
    bonus: { fois: 1, fin: 0 },
  };

  const aujourdhui = () => dateDe(maintenant()), hier = () => { const d = new Date(maintenant()); d.setDate(d.getDate() - 1); return dateDe(d.getTime()); };

  /* ── Compétences, améliorations ── */
  const parEffet = new Map(competences.map((c) => [c.effet, c]));
  const niveauDe = (effet: Effet) => p.s.sk[parEffet.get(effet)?.place ?? -1] ?? 0;
  const apport = (effet: Effet) => niveauDe(effet) * (parEffet.get(effet)?.valeur ?? 0);
  const deLaClasse = (i: number) => rangClasse[i] === p.s.lvl && !p.s.off.includes(i);
  const dejaVue = (i: number) => p.s.lvl != null && rangClasse[i]! <= p.s.lvl && !p.s.off.includes(i);
  const produit = (i: number) => p.s.own[i]! * R.maitrise.multiplie ** p.s.mas[i]!;
  function seuilMaitrise(i: number): number {
    const m = p.s.mas[i]!, c = parEffet.get("maitrise_avance"), clic = !A[i]!.production;
    return (clic ? R.maitrise.exemplairesClic : R.maitrise.exemplaires)[m]! - niveauDe("maitrise_avance") * ((clic ? c?.valeurClic : c?.valeur) ?? 0);
  }
  const maitrisable = (i: number) => p.s.mas[i]! < R.maitrise.prix.length && p.s.own[i]! >= seuilMaitrise(i);
  const prixMaitrise = (i: number) => A[i]!.prix * R.maitrise.prix[p.s.mas[i]!]!;
  const prix = (i: number) => Math.ceil(A[i]!.prix * (A[i]!.production ? R.economie.haussePrix : R.economie.haussePrixClic) ** p.s.own[i]!);

  /* ── Points ── */
  const bonusActif = () => maintenant() < p.bonus.fin;
  const joursDeSuite = () => (p.s.day === aujourdhui() || p.s.day === hier() ? Math.min(p.s.streak, R.economie.joursMax) : 0);
  const facteurClasse = () => (p.s.rd ? R.economie.redoublement : 1), facteurEtoiles = () => 1 + R.economie.bonusParEtoile * p.s.stars;
  function production(): number {
    return facteurClasse() * (bonusActif() ? p.bonus.fois : 1) * facteurEtoiles() * (1 + R.economie.bonusParJour * joursDeSuite()) * A.reduce((s, a, i) => s + a.production * produit(i), 0);
  }
  function valeurClic(): number {
    const i = A.findIndex((a, k) => rangClasse[k] === p.s.lvl && !a.production);
    return Math.floor(facteurClasse() * (1 + (i < 0 ? 0 : produit(i))) * facteurEtoiles() * (1 + apport("clic"))) + Math.floor(production() * R.economie.clicPartProduction);
  }
  function gagner(points: number): void { p.s.pts += points; p.s.tot += points; if (!Number.isFinite(p.s.pts)) p.s.pts = 0; }
  function cliquer(): number { const v = valeurClic(); p.s.clk++; gagner(v); return v; }
  function doper(fois: number, secondes: number): void { p.bonus = { fois, fin: maintenant() + secondes * 1000 }; }
  /** Le temps passe. Après une absence (ordinateur en veille, page fermée), les points vont dans le coffre de retour. */
  function avancer(secondes: number): void {
    if (secondes <= 3) { gagner(production() * secondes); return; }
    const max = 3600 * (R.coffre.heures + apport("coffre_heures"));
    p.s.chest += production() * Math.min(secondes, max) * (R.coffre.part + apport("coffre_part"));
  }

  /* ── Classes ── */
  const estAuJeu = (l: number) => rangClasse.includes(l);
  function classeSuivante(): number | null { for (let l = (p.s.lvl ?? -1) + 1; l < classes.length; l++) if (estAuJeu(l)) return l; return null; }
  function brevetOuvert(): boolean {
    if (p.s.cons) return true;
    return p.s.lvl != null && !(classeSuivante() == null && p.s.dip) && A.every((_, i) => !deLaClasse(i) || p.s.own[i]! >= R.brevet.exemplaires);
  }
  function viderClasse(): void { p.s.pts = 0; p.s.own = A.map(() => 0); p.s.mas = A.map(() => 0); p.s.cons = null; p.bonus = { fois: 1, fin: 0 }; }
  function choisirClasse(l: number): void { p.s.rd = 0; p.s.lvl = l; viderClasse(); }
  const rangMention = () => Math.min(bulletin.mentions.length, Math.max(1, Math.floor(p.s.cons?.m ?? 1)));
  const garderMention = (l: number) => { if (p.s.cons) p.s.men[l] = Math.max(p.s.men[l] ?? 0, rangMention()); };
  const peutRedoubler = () => p.s.lvl != null && !p.s.rd && !p.s.red[p.s.lvl];
  /** Le brevet est réussi : on passe dans la classe suivante, ou on reçoit le diplôme après la dernière */
  function passer(): { classe: number | null; etoiles: number } {
    const l = p.s.lvl!, etoiles = p.s.rd ? R.brevet.etoilesRedoublement : R.brevet.etoiles, suivante = classeSuivante();
    garderMention(l);
    if (p.s.rd) p.s.or[l] = 1;
    p.s.rd = 0; p.s.cons = null; p.s.stars += etoiles; p.s.passed++;
    if (suivante == null) p.s.dip = aujourdhui(); else choisirClasse(suivante);
    return { classe: suivante, etoiles };
  }
  function redoubler(): void { const l = p.s.lvl!; p.s.red[l] = 1; garderMention(l); p.s.rd = 1; viderClasse(); }

  /* ── Étoiles, compétences et succès ── */
  const etoilesLibres = () => p.s.stars - p.s.spent;
  function ameliorerCompetence(place: number): boolean {
    const n = p.s.sk[place] ?? 0;
    if (n >= R.competences.niveauMax || etoilesLibres() < n + 1) return false;
    p.s.sk[place] = n + 1; p.s.spent += n + 1;
    return true;
  }
  /** Ce que les conditions des succès peuvent utiliser (voir LISEZMOI.md) */
  function faits() {
    const s = p.s, ici = A.map((_, i) => i).filter(deLaClasse);
    return {
      bonnes: s.ok, erreurs: s.ko, meilleure_serie: s.best, clics: s.clk, points_gagnes: s.tot, points_par_seconde: production(), stylos_dores: s.gld,
      classe: s.lvl == null ? "" : classes[s.lvl]!.id, classes_reussies: s.passed, exemplaires: ici.map((i) => s.own[i]!), maitrises: ici.map((i) => s.mas[i]!),
      etoiles: s.stars, competences_achetees: s.sk.reduce((a, b) => a + b, 0), jours_de_suite: s.streak,
      mentions: s.men.flatMap((m) => bulletin.mentions.slice(0, m).map((x) => x.id)), redoublements_reussis: s.or.filter(Boolean).length,
    };
  }
  /** Les succès obtenus depuis la dernière fois, et les étoiles qu'ils rapportent */
  function verifierSucces(): { noms: string[]; etoiles: number } {
    const noms: string[] = [];
    let etoiles = 0, encore = true;
    while (encore) { // une étoile gagnée peut elle-même débloquer un succès
      encore = false;
      const f = faits();
      for (const x of succes) if (!p.s.ach.includes(x.place) && formule(x.si)(f)) { p.s.ach.push(x.place); noms.push(x.nom); encore = true; }
      const dues = Math.floor(p.s.ach.length / R.etoiles.succesParEtoile) - p.s.stA;
      if (dues > 0) { p.s.stars += dues; p.s.stA += dues; etoiles += dues; encore = true; }
    }
    return { noms, etoiles };
  }

  /* ── Début ── */
  /** Reprend une sauvegarde. « migree » : elle vient d'une version sans classes, il faut confirmer la classe devinée. */
  function reprendre(o: any): { migree: boolean } {
    if (!Array.isArray(o?.own) || o.own.length > A.length) return { migree: false };
    p.s = completer(o, contenu, maintenant());
    const migree = p.s.lvl == null && (p.s.ok > 0 || p.s.pts > 20 || p.s.own.some((n) => n > 0));
    if (migree) p.s.lvl = p.s.world ? 3 : 2;
    const absence = (maintenant() - p.s.t) / 1000;
    if (absence > 0) p.s.chest += production() * Math.min(absence, 3600 * (R.coffre.heures + apport("coffre_heures"))) * (R.coffre.part + apport("coffre_part"));
    return { migree };
  }
  function recommencer(): void { p.s = completer({}, contenu, maintenant()); p.bonus = { fois: 1, fin: 0 }; }

  return Object.assign(p, {
    contenu, A, ordre, rangClasse, maintenant, aujourdhui, hier, deLaClasse, dejaVue, apport, seuilMaitrise, maitrisable, prixMaitrise, prix, bonusActif, joursDeSuite, production, valeurClic, gagner, cliquer, doper,
    avancer, estAuJeu, classeSuivante, brevetOuvert, choisirClasse, rangMention, peutRedoubler, passer, redoubler, etoilesLibres, ameliorerCompetence, faits, verifierSucces, reprendre, recommencer,
  });
}
export type Partie = ReturnType<typeof creerPartie>;

// Le déroulement d'une ascension : départ, pioche, jeu, échanges, fin d'étape.
import type { Contexte } from "./contexte.ts";
import type { ModuleCalcul } from "./calcul.ts";
import type { ModuleCordees } from "./cordees.ts";
import type { ModuleEquipe } from "./equipe.ts";
import type { ModuleParcours } from "./parcours.ts";
import type { ModuleRefuge } from "./refuge.ts";
import { hacher, hasard, melanger, rngPour, tirer } from "./hasard.ts";
import type { Rng } from "./hasard.ts";
import type { Carte, Manche, Meilleure, Partie } from "./types.ts";

export type OptionsPartie = { difficulte?: string | null; depart?: string | null; code?: string | null; defi?: string | null; classe?: string | null; rng?: Rng };
export type LigneBilan = { label: string; pieces: number };

export function modulePartie(ctx: Contexte, cordees: ModuleCordees, equipe: ModuleEquipe, parcours: ModuleParcours, calcul: ModuleCalcul, refuge: ModuleRefuge) {
  const { contenu, T, est, montant, gabarit } = ctx;
  const { reglages, programme } = contenu;
  const { partie, gains, codePartie, defiDuJour, parDefaut } = reglages;
  const { ORDRE_CORDEES, REPLI } = cordees;
  const { COMPAGNONS, FINITIONS, PAQUETS, creerCompagnon, grandir, effectif, sommePassifs, nomFinition } = equipe;
  const { RIVAUX, METEOS, DIFFICULTES, NB_ETAPES, infoEtape, tirerRivaux, rivalDe, meteoDe, rivalActif, objectifDe, carte } = parcours;
  const { meilleure, meilleureMain, tailleRefusee } = calcul;

  /* ── Codes de partie ── */
  function codeAleatoire(rng?: Rng | null): string {
    let s = "";
    for (let i = 0; i < codePartie.longueur; i++) s += codePartie.lettres[Math.floor(hasard(rng) * codePartie.lettres.length)];
    return s;
  }
  function normaliserCode(code: unknown): string { return String(code ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, codePartie.longueurMax); }
  /** Code du défi du jour : le même pour tout le monde, il change à minuit */
  function codeDuJour(date?: Date): string {
    const d = date ?? new Date(), deux = (x: number) => String(x).padStart(2, "0");
    return defiDuJour.prefixe + d.getFullYear() + deux(d.getMonth() + 1) + deux(d.getDate());
  }

  /* ── Départ ── */
  function nouvellePartie(o: OptionsPartie = {}): Partie {
    const code = normaliserCode(o.code) || codeAleatoire(o.rng);
    const difficulte = DIFFICULTES[o.difficulte ?? ""] ? o.difficulte! : parDefaut.difficulte;
    const depart = PAQUETS[o.depart ?? ""] ? o.depart! : parDefaut.paquet;
    const niveaux: Record<string, number> = {}, joues: Record<string, number> = {};
    for (const c of ORDRE_CORDEES) { niveaux[c] = 1; joues[c] = 0; }
    const run: Partie = {
      v: 2, code, graine: hacher(code), defi: o.defi || null,
      difficulte, depart, classe: programme.classes.some((c) => c.id === o.classe) ? o.classe! : null,
      etape: 0, pieces: DIFFICULTES[difficulte]!.pieces, prochainUid: 1,
      paquet: [], niveaux, compagnons: [], rivaux: [],
      stats: { joues, meilleure: null, cordees: 0, total: 0, questions: 0, bonnes: 0, indices: 0, rivaux: [] },
      phase: "intro", manche: null, refuge: null, victoire: false, meteo: true,
    };
    if (run.defi) run.facteur = defiDuJour.objectifX[run.classe ?? ""] ?? 1;
    const { de, a } = partie.cartes;
    for (let n = de; n <= a; n++) refuge.ajouterCarte(run, n);
    run.rivaux = tirerRivaux(rngPour(run, "rivaux"));
    const p = PAQUETS[depart]!.depart, rng = rngPour(run, "depart");
    if (p?.garde) { const g = p.garde; run.paquet = run.paquet.filter((c) => ctx.critere(g, c.n)); }
    if (p?.copies) for (let n = de; n <= a; n++) if (est(p.copies.nombre, n)) for (let i = 0; i < p.copies.nb; i++) refuge.ajouterCarte(run, n);
    if (p?.pieces) run.pieces += p.pieces;
    if (p?.compagnon) run.compagnons.push(creerCompagnon(tirer(contenu.compagnons.filter((c) => c.rarete === p.compagnon && refuge.proposable(run, c)), rng).id));
    if (p?.ameliorees) { const b = p.ameliorees; melanger(run.paquet, rng).slice(0, b.length).forEach((c, i) => { c.bonus = b[i]!; }); }
    return run;
  }

  /** Remet à niveau une partie sauvegardée par une version plus ancienne du jeu */
  function migrer(run: Partie | null): Partie | null {
    if (!run || !run.niveaux || !run.stats) return run;
    for (const c of ORDRE_CORDEES) {
      if (!run.niveaux[c]) run.niveaux[c] = 1;
      if (!run.stats.joues[c]) run.stats.joues[c] = 0;
    }
    // un compteur ne vaut jamais moins que son départ actuel (Euler commençait à ×1)
    for (const c of run.compagnons ?? []) { const k = COMPAGNONS[c.id]?.compteur; if (k && !(c.x! >= k.depart)) c.x = k.depart; }
    if (run.manche && !run.manche.tailleMainMax) run.manche.tailleMainMax = run.manche.tailleMain;
    if (run.refuge && !run.refuge.fins) run.refuge.fins = run.refuge.compagnons.map(() => null);
    return run;
  }

  /* ── La main ── */
  function parValeur(run: Partie) { return (a: number, b: number) => carte(run, a)!.n - carte(run, b)!.n || a - b; }
  /** La main est rangée par ordre croissant… tant que le joueur ne l'a pas rangée lui-même */
  function piocher(run: Partie): void {
    const m = run.manche!;
    while (m.main.length < m.tailleMain && m.pioche.length) m.main.push(m.pioche.shift()!);
    if (m.tri !== false) m.main.sort(parValeur(run));
  }
  function trierMain(run: Partie): void {
    const m = run.manche;
    if (!m) return;
    m.tri = true;
    m.main.sort(parValeur(run));
  }
  /** Déplace la carte de la position « de » à la position « vers » (les cartes marquent de gauche à droite) */
  function placerCarte(run: Partie, de: number, vers: number): boolean {
    const m = run.manche;
    if (!m || de === vers || de < 0 || vers < 0 || de >= m.main.length || vers >= m.main.length) return false;
    m.main.splice(vers, 0, m.main.splice(de, 1)[0]!);
    m.tri = false;
    return true;
  }
  /** Range la main pour que les cartes « uids » se suivent dans cet ordre (à la place de la première) */
  function rangerMain(run: Partie, uids: number[]): boolean {
    const m = run.manche!;
    const pos = m.main.flatMap((u, i) => (uids.includes(u) ? [i] : []));
    if (pos.length !== uids.length || pos.every((p, i) => m.main[p] === uids[i])) return false;
    pos.forEach((p, i) => { m.main[p] = uids[i]!; });
    m.tri = false;
    return true;
  }
  function retirerDeLaMain(m: Manche, uids: number[]): void { m.main = m.main.filter((u) => !uids.includes(u)); }

  function demarrerEtape(run: Partie, rng?: Rng | null): Manche {
    const rival = rivalDe(run, run.etape), meteo = rival ? null : meteoDe(run, run.etape);
    const a = (rival ? RIVAUX[rival]!.regles : meteo ? METEOS[meteo]!.regles : {}), diff = DIFFICULTES[run.difficulte]!;
    const echanges = a.echangesFixes ?? partie.echanges + diff.echanges + sommePassifs(run, "echanges", a.endort) + (a.echanges ?? 0);
    const pleine = Math.max(partie.mainMinimum, partie.tailleMain + sommePassifs(run, "main", a.endort) + (a.pousse ? 0 : a.main ?? 0));
    run.manche = {
      rival, meteo, objectif: objectifDe(run, run.etape), score: 0,
      cordees: Math.max(1, partie.cordees + sommePassifs(run, "cordees", a.endort) + (a.cordees ?? 0)), echanges: Math.max(0, echanges),
      tailleMain: a.pousse ? Math.max(partie.mainMinimum, pleine + (a.main ?? 0)) : pleine, tailleMainMax: pleine,
      maxCartes: a.maxCartes || partie.maxJouees, indices: run.facteur == null ? diff.indices : defiDuJour.indices, numero: 0, typesJoues: [], dernierType: null, echangesFaits: 0, tri: true,
      pioche: melanger(run.paquet.map((c) => c.uid), rng ?? rngPour(run, "pioche" + run.etape)), main: [],
    };
    piocher(run);
    run.phase = "jeu";
    return run.manche;
  }

  /** Ce que l'équipe apporte dès le début de l'étape (déjà compté) : « Hypatie : +1 échange » */
  function bonusDeDepart(run: Partie): { i: number; quoi: "main" | "cordees" | "echanges"; n: number }[] {
    const a = rivalActif(run);
    return run.compagnons.flatMap((_, i) => {
      const p = i === 0 && a.endort ? null : effectif(run.compagnons, i)?.def.passif;
      return (["main", "cordees", "echanges"] as const).flatMap((quoi) => (p?.[quoi] && !(quoi === "echanges" && a.echangesFixes != null) ? [{ i, quoi, n: p[quoi] }] : []));
    });
  }

  /** null si la sélection peut être jouée, sinon la raison */
  function refusDeJouer(run: Partie, uids: number[]): "vide" | "trop" | "peu" | "parite" | "fini" | null {
    const m = run.manche;
    if (run.phase !== "jeu" || !m || m.cordees <= 0) return "fini";
    return tailleRefusee(run, uids.length) ?? (uids.some((u) => !m.main.includes(u)) ? "vide" : null);
  }

  /** Dépense un indice (s'il en reste) et renvoie la meilleure cordée de la main */
  function utiliserIndice(run: Partie): { uids: number[]; best: Meilleure } | null {
    const m = run.manche;
    if (run.phase !== "jeu" || !m || m.indices <= 0) return null;
    const top = meilleureMain(run);
    if (!top) return null;
    if (m.indices < partie.indicesIllimites) m.indices--;
    m.indicesPris = (m.indicesPris || 0) + 1;
    run.stats.indices++;
    return top;
  }

  /** Fait grandir les compagnons à compteur réveillés ; renvoie leurs places */
  function faireGrandir(run: Partie, quand: "finEtape" | "nouvelleCordee"): number[] {
    const places = run.compagnons.flatMap((c, i) => (COMPAGNONS[c.id]!.compteur?.quand === quand && !(i === 0 && rivalActif(run).endort) ? [i] : []));
    for (const i of places) grandir(run.compagnons[i]!);
    return places;
  }

  /** Les cartes marquent dans l'ordre de « uids » */
  function jouer(run: Partie, uids: number[], rng?: Rng | null): Meilleure | null {
    if (refusDeJouer(run, uids)) return null;
    const m = run.manche!, a = rivalActif(run);
    const best = meilleure(run, uids, rng ?? rngPour(run, "jeu" + run.etape + "." + m.numero))!, { combo } = best.cand, { total } = best.res;
    best.premiereFois = combo !== REPLI && !run.stats.joues[combo];
    // Ce que l'ordre choisi rapporte de plus que l'ordre croissant (pour féliciter le joueur)
    best.gainOrdre = meilleure(run, uids)!.res.total - meilleure(run, uids.slice().sort(parValeur(run)))!.res.total;
    m.score += total;
    run.pieces += best.res.pieces;
    m.numero++;
    m.cordees--;
    if (!m.typesJoues.includes(combo)) m.typesJoues.push(combo);
    m.dernierType = combo;
    run.stats.joues[combo]!++;
    run.stats.cordees++;
    run.stats.total += total;
    if (!run.stats.meilleure || total > run.stats.meilleure.total) run.stats.meilleure = { total, nom: best.nom, ...(best.double && { double: best.double.nom }), cartes: best.cand.cartes.map((c) => c.n) };
    best.grandis = best.premiereFois ? faireGrandir(run, "nouvelleCordee") : [];
    retirerDeLaMain(m, uids);
    if (a.mainNeuve) { m.pioche = m.pioche.concat(m.main); m.main = []; }
    if (a.demiVie) m.tailleMain = Math.max(Math.min(partie.mainMinimumDemiVie, m.tailleMain), m.tailleMain - 1);
    if (a.pousse) m.tailleMain = Math.min(m.tailleMainMax || m.tailleMain, m.tailleMain + 1);
    piocher(run);
    return best;
  }

  function echanger(run: Partie, uids: number[]): boolean {
    const m = run.manche!;
    if (run.phase !== "jeu" || !uids.length || uids.length > partie.maxJouees || m.echanges <= 0 || uids.some((u) => !m.main.includes(u))) return false;
    m.echanges--;
    m.echangesFaits = (m.echangesFaits || 0) + 1;
    retirerDeLaMain(m, uids);
    piocher(run);
    return true;
  }

  function etatManche(run: Partie): "gagne" | "perdu" | "encours" {
    const m = run.manche!;
    if (m.score >= m.objectif) return "gagne";
    const jouable = m.cordees > 0 && m.main.some((_, i) => !tailleRefusee(run, i + 1));
    return jouable ? "encours" : "perdu";
  }

  /* ── Fin d'étape ── */
  /** Pièces gagnées à la fin d'une étape réussie */
  function recompenses(run: Partie): { lignes: LigneBilan[]; total: number; notes?: string[] } {
    const { etape } = infoEtape(run.etape), m = run.manche!, lignes: LigneBilan[] = [], i = gains.interets;
    const rival = m.rival ? RIVAUX[m.rival]! : null, meteo = m.meteo ? METEOS[m.meteo]! : null;
    const ajouter = (label: string, pieces: number) => { if (pieces > 0) lignes.push({ label, pieces }); };
    ajouter(rival ? T(rival.femme ? "gains.battue" : "gains.battu", { nom: rival.nom }) : etape.franchi, etape.pieces);
    if (meteo?.prime) ajouter(T("gains.meteo", { nom: meteo.nom }), meteo.prime);
    ajouter(T("gains.reserve", { n: m.cordees }), m.cordees * gains.parCordeeEnReserve);
    const interets = Math.min(i.max, Math.floor(run.pieces / i.tranche) * i.pieces);
    ajouter(T("gains.interets", i), interets);
    run.compagnons.forEach((c, q) => {
      if (q === 0 && rivalActif(run).endort) return;
      const a = effectif(run.compagnons, q), nom = COMPAGNONS[c.id]!.nom;
      for (const e of a?.def.effets ?? []) if (e.quand === "finEtape") ajouter(nom, montant(e.pieces, { pieces: run.pieces, interets, echanges_restants: m.echanges, x: a!.etat.x }));
      const fin = c.fin ? FINITIONS[c.fin] : null;
      if (fin?.pieces) ajouter(T("gains.finition", { nom, finition: nomFinition(c.id, c.fin) }), fin.pieces);
    });
    return { lignes, total: lignes.reduce((s, l) => s + l.pieces, 0) };
  }

  /** À appeler quand l'étape est gagnée : encaisse, fait grandir les compagnons à compteur, ouvre le refuge */
  function terminerEtape(run: Partie, rng?: Rng | null) {
    const rec = recompenses(run), notes: string[] = [], g = rng ?? rngPour(run, "apres" + run.etape), rival = run.manche!.rival;
    run.pieces += rec.total;
    const grandis = faireGrandir(run, "finEtape");
    run.compagnons.forEach((_, i) => {
      if (i === 0 && rivalActif(run).endort) return;
      for (const e of effectif(run.compagnons, i)?.def.effets ?? []) {
        if (e.quand !== "finEtape" || !e.ameliore) continue;
        const libres: Carte[] = run.paquet.filter((x) => !x.bonus);
        if (!libres.length) continue;
        const x = tirer(libres, g);
        x.bonus = e.ameliore;
        if (e.note) notes.push(gabarit(e.note, { n: x.n }));
      }
    });
    if (rival && !run.stats.rivaux.includes(rival)) run.stats.rivaux.push(rival);
    if (run.etape === NB_ETAPES - 1) run.victoire = true;
    run.phase = "bilan";
    run.refuge = refuge.genererRefuge(run, rng);
    poserCamp(run);
    return { ...rec, notes, grandis };
  }

  /* ── Le camp du défi du jour ── */
  /** Une ascension complète est longue : à chaque sommet conquis, on garde la partie telle qu'elle est au refuge. */
  function poserCamp(run: Partie): void {
    if (!run.defi || !infoEtape(run.etape).sommet) return;
    if (run.victoire) { run.camp = null; return; }
    const { camp: _, ...reste } = run;
    run.camp = JSON.parse(JSON.stringify(reste)) as Partie;
  }
  /** Après une chute : la partie telle qu'elle était au dernier camp (null s'il n'y en a pas) */
  function retourAuCamp(run: Partie): Partie | null {
    if (!run.camp) return null;
    const neuf = migrer(JSON.parse(JSON.stringify(run.camp)) as Partie)!;
    neuf.camp = run.camp;
    neuf.retours = (run.retours ?? 0) + 1;
    refuge.autreQuestion(neuf, "camp" + neuf.retours);
    return neuf;
  }

  function etapeSuivante(run: Partie): void {
    run.etape++;
    run.refuge = null;
    run.manche = null;
    run.phase = "intro";
  }

  return {
    codeAleatoire, normaliserCode, codeDuJour, nouvellePartie, migrer, trierMain, placerCarte, rangerMain, demarrerEtape, bonusDeDepart, refusDeJouer, utiliserIndice,
    jouer, echanger, etatManche, recompenses, terminerEtape, etapeSuivante, retourAuCamp,
  };
}

// Le calcul d'une cordée, étape par étape, et la recherche de la meilleure.
import type { Effet, Regles } from "../schemas/cartes.ts";
import type { Contexte } from "./contexte.ts";
import type { ModuleCordees } from "./cordees.ts";
import type { ModuleEquipe } from "./equipe.ts";
import type { ModuleParcours } from "./parcours.ts";
import type { Env } from "./formule.ts";
import type { Rng } from "./hasard.ts";
import type { Candidate, Carte, EtapeCalcul, EtatCompagnon, Meilleure, Partie, Resultat } from "./types.ts";

type Gain = { dp: number; dc: number; xc: number; pieces: number };
/** Mémoire des bons ordres, pendant la recherche de la meilleure main */
export type Ordres = Record<string, Carte[][]>;

/** Appelle f pour chaque ordre possible du tableau t */
export function permuter<T>(t: T[], f: (ordre: T[]) => void): void {
  const a = t.slice(), n = a.length, c: number[] = a.map(() => 0);
  f(a.slice());
  let i = 0;
  while (i < n) {
    if (c[i]! < i) {
      const j = i % 2 ? c[i]! : 0, x = a[j]!;
      a[j] = a[i]!; a[i] = x;
      f(a.slice());
      c[i]!++; i = 0;
    } else { c[i] = 0; i++; }
  }
}

export function moduleCalcul(ctx: Contexte, cordees: ModuleCordees, equipe: ModuleEquipe, parcours: ModuleParcours) {
  const { contenu, remplie, montant, globales } = ctx;
  const { CORDEES, ORDRE_CORDEES, REPLI, baseCombo, nomCordee, explication, detecter, autresTypes } = cordees;
  const { COMPAGNONS, FINITIONS, BONUS_CARTE, effectif } = equipe;
  const { rivalActif, carte } = parcours;
  const { partie, doubleCordee } = contenu.reglages;
  const RANG = Object.fromEntries(ORDRE_CORDEES.map((c, i) => [c, i]));

  /** Vrai si la carte ne marquera pas, quelle que soit la cordée (défi du rival, météo) */
  function estNeutralisee(run: Partie, c: Carte): boolean {
    const si = rivalActif(run).neutralise;
    return !!si && remplie(si, { ...globales, n: c.n, cordees_jouees: run.manche!.numero });
  }

  /** Le compagnon qui agit à l'emplacement i pendant les cordées (null s'il dort) */
  function compagnonActif(run: Partie, i: number) { return i === 0 && rivalActif(run).endort ? null : effectif(run.compagnons, i); }

  /** Ce que rapporte un effet, ou null s'il ne change rien */
  function gainDe(e: Effet, env: Env): Gain | null {
    if (!remplie(e.quand === "finEtape" ? undefined : e.si, env) || e.quand === "finEtape") return null;
    const g = { dp: montant(e.points, env), dc: montant(e.coef, env), xc: e.fois == null ? 0 : montant(e.fois, env), pieces: montant(e.pieces, env) };
    if (g.xc === 1) g.xc = 0;
    return g.dp || g.dc || g.xc || g.pieces ? g : null;
  }

  /** Ce que le deuxième type d'une double cordée ajoute au premier */
  function bonusDouble(run: Partie, combo: string, k: number, info: Record<string, number>): { points: number; coef: number } {
    const b = baseCombo(combo, k, rivalActif(run).niveauxUn ? 1 : run.niveaux[combo]!, info);
    return { points: Math.round(b.points * doubleCordee.points), coef: Math.round(b.coef * doubleCordee.coef) };
  }
  /** Le deuxième type qui rapporte le plus */
  function chercherDouble(run: Partie, cand: Candidate, tous: Candidate[]): Candidate["double"] {
    let top: Candidate["double"], max = 0;
    for (const { combo, info } of autresTypes(cand, tous)) {
      const b = bonusDouble(run, combo, cand.cartes.length, info), v = b.points + b.coef;
      if (v > max) { max = v; top = { combo, info }; }
    }
    return top;
  }

  type Evaluation = Resultat & { suite: string };

  /**
   * cand.cartes : les cartes de la cordée, de la plus petite à la plus grande ;
   * cand.ordre  : les mêmes, dans l'ordre où elles marquent (de gauche à droite dans la main) ;
   * reste       : les cartes gardées en main (non jouées).
   */
  function evaluer(run: Partie, cand: Candidate, nbJouees: number, rng?: Rng | null, reste?: Carte[] | null, cartesSeules?: boolean): Evaluation {
    const m = run.manche!, comps = run.compagnons, rival: Regles = rivalActif(run);
    const k = cand.cartes.length, ordre = cand.ordre ?? cand.cartes;
    const niveau = rival.niveauxUn ? 1 : run.niveaux[cand.combo]!;
    const base = baseCombo(cand.combo, k, niveau, cand.info);
    let points = base.points, coef = base.coef, pieces = 0;
    const etapes: EtapeCalcul[] = [];
    const actifs = comps.map((_, i) => compagnonActif(run, i));
    const ns = cand.cartes.map((c) => c.n);
    /** Les nombres utilisables dans les formules des compagnons (liste dans LISEZMOI.md) */
    const env: Env = {
      est: ctx.est, rang_dans: ctx.rang_dans, rng: rng ?? null,
      cordee: cand.combo, types: cand.types, nb_cartes: k, ns, ordre: ordre.map((c) => c.n), somme: ns.reduce((s, n) => s + n, 0), diviseur: cand.diviseur ?? cand.info.n ?? 0,
      niveau, nb_jouees: nbJouees, numero: m.numero + 1, restantes: m.cordees - 1, nb_types_joues: m.typesJoues.length, echanges_faits: m.echangesFaits || 0,
      duel: !!m.rival, pieces: run.pieces, nb_compagnons: comps.length, max_compagnons: partie.maxCompagnons,
      nb_de_rarete: (rarete: string) => comps.filter((c) => COMPAGNONS[c.id]!.rarete === rarete).length,
      n: 0, rang: 0, amelioree: false, x: 0,
    };
    function appliquer(g: Gain, rec: Omit<EtapeCalcul, "points" | "coef">): void {
      if (g.dp) points += g.dp;
      if (g.dc) coef += g.dc;
      if (g.xc) coef *= g.xc;
      if (g.pieces) pieces += g.pieces;
      etapes.push({ ...rec, dp: g.dp, dc: g.dc, xc: g.xc, pieces: g.pieces, points, coef });
    }
    /** Fait agir le compagnon j à ce moment du calcul */
    function agir(j: number, quand: Effet["quand"], rec: { t: "comp" | "main"; uid?: number }): void {
      const a = actifs[j];
      if (!a?.def.effets) return;
      env.x = a.etat.x;
      for (const e of a.def.effets) {
        if (e.quand !== quand || (e.quand === "carte" && e.rejoue)) continue;
        const g = gainDe(e, env);
        if (g) appliquer(g, rec.uid == null ? { t: rec.t, i: j, id: a.def.id } : { t: rec.t, i: j, id: a.def.id, uid: rec.uid });
      }
    }
    etapes.push({ t: "base", points, coef });
    if (cand.double) {
      const b = bonusDouble(run, cand.double.combo, k, cand.double.info);
      appliquer({ dp: b.points, dc: b.coef, xc: 0, pieces: 0 }, { t: "double" });
    }

    ordre.forEach((c, idx) => {
      const ecartee = k >= 2 && ((rival.plusPetite && c === cand.cartes[0]) || (rival.plusGrande && c === cand.cartes[k - 1]));
      if (ecartee || estNeutralisee(run, c)) { etapes.push({ t: "neutre", uid: c.uid, points, coef }); return; }
      const bonus = c.bonus && !rival.sansBonus ? BONUS_CARTE[c.bonus] : null;
      env.n = c.n; env.rang = idx + 1; env.amelioree = !!bonus;
      const encore: number[] = []; // les places des compagnons qui font marquer la carte une fois de plus
      actifs.forEach((a, i) => { for (const e of a?.def.effets ?? []) if (e.quand === "carte" && e.rejoue && remplie(e.si, env)) for (let q = 0; q < e.rejoue; q++) encore.push(i); });
      for (let f = 0; f <= encore.length; f++) {
        const i = encore[f - 1];
        appliquer({ dp: c.n + (bonus?.points ?? 0), dc: bonus?.coef ?? 0, xc: bonus?.fois ?? 0, pieces: bonus?.pieces ?? 0 }, { t: "carte", uid: c.uid, n: c.n, rejoue: f > 0, ...(i != null && { i, id: actifs[i]!.def.id }) });
        for (let j = 0; j < comps.length; j++) agir(j, "carte", { t: "comp", uid: c.uid });
      }
    });

    if (cartesSeules) {
      // Pour chercher le meilleur ordre : l'état après les cartes, et ce que l'ordre change pour la suite
      let suite = "";
      for (const a of actifs) if (a?.def.ordre) {
        env.x = a.etat.x;
        for (const e of a.def.effets ?? []) if (e.quand === "cordee") suite += JSON.stringify(gainDe(e, env)) + ";";
      }
      return { points, coef, total: 0, pieces, etapes, base, niveau, suite };
    }

    for (const c of reste ?? []) {
      env.n = c.n; env.amelioree = !!c.bonus && !rival.sansBonus;
      for (let j = 0; j < comps.length; j++) agir(j, "main", { t: "main", uid: c.uid });
    }
    for (let q = 0; q < comps.length; q++) {
      agir(q, "cordee", { t: "comp" });
      const fin = comps[q]!.fin ? FINITIONS[comps[q]!.fin!] : null;
      if (fin && (fin.points || fin.coef || fin.fois) && !(q === 0 && rival.endort)) {
        appliquer({ dp: fin.points ?? 0, dc: fin.coef ?? 0, xc: fin.fois ?? 0, pieces: 0 }, { t: "comp", i: q, id: comps[q]!.id, fin: comps[q]!.fin });
      }
    }
    return { points, coef, total: Math.floor(points * coef + 1e-9), pieces, etapes, base, niveau, suite: "" };
  }

  /** Types de cordée refusés pour la prochaine cordée (défis de certains rivaux) */
  function typesInterdits(run: Partie): string[] | null {
    const m = run.manche!, a = rivalActif(run);
    if (a.typesUniques) return m.typesJoues;
    if (a.pasDeSuite && m.dernierType && m.dernierType !== REPLI) return [m.dernierType];
    return null;
  }

  /** L'ordre des cartes change-t-il le résultat ? (une carte qui multiplie le coef, ou un compagnon sensible à l'ordre) */
  function ordreCompte(run: Partie, res: Resultat): boolean {
    return run.compagnons.some((_, i) => compagnonActif(run, i)?.def.ordre) || res.etapes.some((e) => e.uid != null && e.t !== "main" && !!e.xc);
  }

  /** Les ordres de jeu qui peuvent être les meilleurs pour cette cordée : ceux qu'aucun autre ne bat à la fois en points
      et en coef une fois les cartes passées (la suite du calcul ne fait que croître avec eux). */
  function bonsOrdres(run: Partie, cd: Candidate, nb: number): Carte[][] {
    let gardes: { points: number; coef: number; suite: string; ordre: Carte[] }[] = [];
    permuter(cd.ordre!, (p) => {
      cd.ordre = p;
      const r = evaluer(run, cd, nb, null, null, true);
      if (gardes.some((g) => g.suite === r.suite && g.points >= r.points && g.coef >= r.coef)) return;
      gardes = gardes.filter((g) => !(g.suite === r.suite && r.points >= g.points && r.coef >= g.coef));
      gardes.push({ points: r.points, coef: r.coef, suite: r.suite, ordre: p });
    });
    return gardes.map((g) => g.ordre);
  }

  /** La cordée retenue, avec ses noms et ses explications */
  function presenter(run: Partie, cand: Candidate, res: Resultat): Meilleure {
    const best: Meilleure = { cand, res, nom: nomCordee(cand), explication: explication(cand), niveau: res.niveau }, d = cand.double;
    if (d) best.double = { combo: d.combo, nom: nomCordee(d), explication: explication({ ...d, cartes: cand.cartes }, true), ...bonusDouble(run, d.combo, cand.cartes.length, d.info) };
    return best;
  }
  /** Meilleure cordée contenue dans les cartes choisies (aperçu : sans hasard).
      Les cartes marquent dans l'ordre de « uids » ; libre (un objet-mémoire) → on cherche aussi le meilleur ordre. */
  function meilleure(run: Partie, uids: number[], rng?: Rng | null, libre?: Ordres | null): Meilleure | null {
    const top = chercher(run, uids, rng, libre);
    return top && presenter(run, top.cand, top.res);
  }
  function chercher(run: Partie, uids: number[], rng?: Rng | null, libre?: Ordres | null): { cand: Candidate; res: Resultat } | null {
    const cartes = uids.map((u) => carte(run, u)!);
    if (!cartes.length) return null;
    const reste = run.manche!.main.filter((u) => !uids.includes(u)).map((u) => carte(run, u)!);
    let cands = detecter(cartes, typesInterdits(run));
    if (!cands.length) {
      // Même la cordée de secours a déjà servi → la carte la plus haute ne rapporte que ses points
      cands = [{ combo: REPLI, cartes: [cartes.slice().sort((a, b) => b.n - a.n)[0]!], info: {}, sansType: true }];
    }
    let best: { cand: Candidate; res: Resultat } | null = null;
    for (const cd of cands) {
      const double = chercherDouble(run, cd, cands), formes = cands.filter((c) => c.cartes === cd.cartes);
      cd.types = formes.map((c) => c.combo);
      cd.diviseur = formes.find((c) => c.info.n != null)?.info.n ?? 0;
      if (double) cd.double = double;
      cd.ordre = cartes.filter((c) => cd.cartes.includes(c));
      let res = evaluer(run, cd, cartes.length, null, reste);
      if (libre && cd.cartes.length > 1) {
        const cle = cd.combo + ":" + cd.cartes.map((c) => c.uid).join(".");
        let bon = cd.ordre;
        for (const p of (libre[cle] ??= ordreCompte(run, res) ? bonsOrdres(run, cd, cartes.length) : [])) {
          cd.ordre = p;
          const essai = evaluer(run, cd, cartes.length, null, reste);
          if (essai.total > res.total) { res = essai; bon = p; }
        }
        cd.ordre = bon;
      }
      const mieux = !best || res.total > best.res.total || (res.total === best.res.total && (cd.cartes.length > best.cand.cartes.length ||
        (cd.cartes.length === best.cand.cartes.length && RANG[cd.combo]! > RANG[best.cand.combo]!)));
      if (mieux) best = { cand: cd, res };
    }
    if (rng) best!.res = evaluer(run, best!.cand, cartes.length, rng, reste);
    return best;
  }

  /** null si l'on peut jouer n cartes à la fois, sinon la raison */
  function tailleRefusee(run: Partie, n: number): "vide" | "trop" | "peu" | "parite" | null {
    const m = run.manche!, a = rivalActif(run);
    if (n < 1) return "vide";
    if (n > m.maxCartes) return "trop";
    if (a.minCartes && n < a.minCartes) return "peu";
    if (a.parite && (n % 2 === 0) !== (a.parite === "pair")) return "parite";
    return null;
  }

  /** La cordée qui rapporte le plus dans la main actuelle, cartes dans le meilleur ordre */
  function meilleureMain(run: Partie): { uids: number[]; best: Meilleure } | null {
    const m = run.manche;
    if (!m || !m.main.length) return null;
    const memoire: Ordres = {};
    let top: { uids: number[]; best: { cand: Candidate; res: Resultat } } | null = null;
    for (let masque = 1; masque < 1 << m.main.length; masque++) {
      const uids = m.main.filter((_, j) => masque & (1 << j));
      if (tailleRefusee(run, uids.length)) continue;
      const b = chercher(run, uids, null, memoire)!;
      if (!top || b.res.total > top.best.res.total || (b.res.total === top.best.res.total && uids.length < top.uids.length)) top = { uids, best: b };
    }
    if (!top) return null;
    const { cand, res } = top.best, devant = cand.ordre!.map((c) => c.uid);
    return {
      uids: devant.concat(top.uids.filter((u) => !devant.includes(u))),
      best: presenter(run, cand, res),
    };
  }

  /** Où en est chaque compagnon avec la cordée retenue (best) et les cartes choisies (uids), avant de la jouer */
  function etatsEquipe(run: Partie, best: Meilleure | null, uids: number[]): EtatCompagnon[] {
    const places = (r: Resultat | null) => new Set(r?.etapes.flatMap((e) => (e.i != null && !e.fin ? [e.i] : [])));
    const reste = run.manche?.main.filter((u) => !uids.includes(u)).map((u) => carte(run, u)!);
    // le hasard n'est pas joué d'avance : on regarde seulement ce qu'il donnerait si tout réussissait
    const surs = places(best?.res ?? null), chanceux = places(best && evaluer(run, best.cand, uids.length, () => 0, reste));
    return run.compagnons.map((_, i): EtatCompagnon => {
      if (i === 0 && rivalActif(run).endort) return { etat: "endormi" };
      const a = effectif(run.compagnons, i);
      if (!a) return { etat: "personne" };
      const effets = (a.def.effets ?? []).flatMap((e) => (e.quand === "finEtape" ? [] : [e])), p = a.def.passif;
      if (!effets.length) return { etat: a.def.effets ? "fin" : p?.main || p?.cordees || p?.echanges ? "depart" : "refuge" };
      if (!best) return { etat: "attend" };
      if (surs.has(i)) return { etat: "agit" };
      if (chanceux.has(i)) return { etat: "peut_etre" };
      const { si } = effets[0]!, env = { ...globales, cordee: best.cand.combo, types: best.cand.types, nb_cartes: best.cand.cartes.length };
      if (si?.cordee && !remplie({ cordee: si.cordee }, env)) return { etat: "muet", manque: "cordee" };
      if (si?.cartes && !remplie({ cartes: si.cartes }, env)) return { etat: "muet", manque: "cartes" };
      return { etat: "muet", manque: si?.nombre ? "nombre" : "condition" };
    });
  }

  return { CORDEES, estNeutralisee, compagnonActif, etatsEquipe, evaluer, meilleure, tailleRefusee, meilleureMain };
}
export type ModuleCalcul = ReturnType<typeof moduleCalcul>;

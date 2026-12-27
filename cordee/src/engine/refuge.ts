// Le refuge : offres, prix, achats.
import type { Contexte } from "./contexte.ts";
import { index } from "./contexte.ts";
import { formule } from "./formule.ts";
import type { ModuleCordees } from "./cordees.ts";
import type { ModuleEquipe } from "./equipe.ts";
import type { ModuleQuestions } from "./questions.ts";
import { hasard, melanger, rngPour, tirer, tirerSelonChance } from "./hasard.ts";
import type { Rng } from "./hasard.ts";
import type { Compagnon } from "../schemas/cartes.ts";
import type { Carte, EtatRefuge, Partie } from "./types.ts";

export function moduleRefuge({ contenu, gabarit }: Contexte, cordees: ModuleCordees, equipe: ModuleEquipe, questions: ModuleQuestions) {
  const { refuge, reglages, programme } = contenu, { offres, prix } = refuge;
  const { COMPAGNONS, FINITIONS, BONUS_CARTE, placesPrises, creerCompagnon, sommePassifs, conseille } = equipe;
  const OUTILS = index(refuge.outils.map((o) => {
    const env = { carte: o.bonus ? BONUS_CARTE[o.bonus] : null, compagnon: o.bonus ? FINITIONS[o.bonus] : null, fois_prix: prix.outilSurCompagnon };
    return { ...o, effet: gabarit(o.effet, env), effetCompagnon: o.effetCompagnon ? gabarit(o.effetCompagnon, env) : undefined };
  }));

  function ajouterCarte(run: Partie, n: number, bonus?: string | null): Carte {
    const c = { uid: run.prochainUid++, n, bonus: bonus || null };
    run.paquet.push(c);
    return c;
  }

  /* ── Offres ── */
  /** Avec ce paquet, le compagnon pourra-t-il servir ? (inutile de proposer Lobatchevski sans carte en double) */
  function proposable(run: Partie, c: Compagnon): boolean {
    if (!c.proposeSi) return true;
    const { paquet } = run;
    return !!formule(c.proposeSi)({ doublons: paquet.length - new Set(paquet.map((x) => x.n)).size, ameliorees: paquet.filter((x) => x.bonus).length });
  }
  function tirerCompagnons(run: Partie, nb: number, rng: Rng): string[] {
    const libres = contenu.compagnons.filter((c) => !run.compagnons.some((x) => x.id === c.id) && proposable(run, c)), res: string[] = [];
    for (let i = 0; i < nb; i++) {
      const rarete = tirerSelonChance(refuge.tirageRaretes, rng)?.id, choix = libres.filter((c) => !res.includes(c.id));
      const bons = choix.filter((c) => c.rarete === rarete), urne = bons.length ? bons : choix;
      if (!urne.length) break;
      res.push(tirer(urne, rng).id);
    }
    // Avec une classe choisie, la boutique propose (presque toujours) un compagnon qui fait travailler son programme
    if (run.classe && res.length === nb && !res.some((id) => conseille(id, run.classe))) {
      const utiles = programme.classes.find((c) => c.id === run.classe)!.conseils.filter((id) => libres.some((c) => c.id === id));
      if (utiles.length && hasard(rng) < refuge.chanceConseil) res[nb - 1] = tirer(utiles, rng);
    }
    return res;
  }
  function tirerFiches(run: Partie, rng: Rng): string[] {
    // La première fiche vise une cordée que le joueur aime jouer
    const favoris = cordees.VRAIES_CORDEES.slice().sort((a, b) => run.stats.joues[b]! - run.stats.joues[a]!).slice(0, offres.fichesFavorites);
    const res = [tirer(favoris, rng)];
    while (res.length < offres.fiches) res.push(tirer(cordees.VRAIES_CORDEES.filter((c) => !res.includes(c)), rng));
    return res;
  }
  function tirerOffres(run: Partie, r: Rng) {
    return {
      compagnons: tirerCompagnons(run, offres.compagnons, r) as (string | null)[],
      fins: Array.from({ length: offres.compagnons }, () => tirerSelonChance(refuge.tirageFinitions, r)?.id ?? null),
      fiches: tirerFiches(run, r) as (string | null)[],
      outils: melanger(refuge.outils, r).slice(0, offres.outils).map((o) => o.id) as (string | null)[],
    };
  }
  function genererRefuge(run: Partie, rng?: Rng | null): EtatRefuge {
    return { ...tirerOffres(run, rng ?? rngPour(run, "refuge" + run.etape)), relance: prix.relance, question: questions.genererQuestion(run, rng) };
  }

  /** Le gardien change de question : après un retour au camp, on connaît déjà la réponse à la première */
  function autreQuestion(run: Partie, cle: string): void { if (run.refuge) run.refuge.question = questions.genererQuestion(run, rngPour(run, "question" + run.etape + "." + cle)); }

  /** Prix de la prochaine relance (0 si un compagnon l'offre) */
  function prixRelance(run: Partie): number {
    const r = run.refuge;
    if (!r) return 0;
    return (r.gratuites || 0) < sommePassifs(run, "relanceGratuite") ? 0 : r.relance;
  }
  function relancer(run: Partie, rng?: Rng | null): boolean {
    const r = run.refuge, p = prixRelance(run);
    if (!r || run.pieces < p) return false;
    const g = rng ?? rngPour(run, "refuge" + run.etape + "." + r.relance + "." + (r.gratuites || 0));
    if (p === 0) r.gratuites = (r.gratuites || 0) + 1;
    else { run.pieces -= p; r.relance += prix.hausseRelance; }
    Object.assign(r, tirerOffres(run, g));
    return true;
  }

  /* ── Compagnons ── */
  function prixCompagnon(run: Partie, idx: number): number {
    const r = run.refuge, id = r?.compagnons[idx];
    if (!id) return 0;
    const fin = r!.fins?.[idx];
    return Math.max(1, COMPAGNONS[id]!.prix + (fin ? FINITIONS[fin]?.surcout ?? 0 : 0) + sommePassifs(run, "prixCompagnon"));
  }
  function acheterCompagnon(run: Partie, idx: number): "absent" | "plein" | "pauvre" | "ok" {
    const r = run.refuge, id = r?.compagnons[idx];
    if (!r || !id) return "absent";
    const fin = r.fins?.[idx] ?? null, p = prixCompagnon(run, idx);
    if (!(fin && FINITIONS[fin]?.sansPlace) && placesPrises(run) >= reglages.partie.maxCompagnons) return "plein";
    if (run.pieces < p) return "pauvre";
    run.pieces -= p;
    const c = creerCompagnon(id);
    if (fin) c.fin = fin;
    run.compagnons.push(c);
    r.compagnons[idx] = null;
    if (r.fins) r.fins[idx] = null;
    return "ok";
  }
  function prixRevente(id: string, fin?: string | null): number {
    return Math.floor((COMPAGNONS[id]!.prix + (fin ? FINITIONS[fin]?.surcout ?? 0 : 0)) * prix.partRevente);
  }
  function vendreCompagnon(run: Partie, slot: number): boolean {
    const c = run.compagnons[slot];
    if (!c) return false;
    run.pieces += prixRevente(c.id, c.fin);
    run.compagnons.splice(slot, 1);
    return true;
  }
  /** Déplace le compagnon de la place « de » à la place « vers » (ils agissent de gauche à droite) */
  function placerCompagnon(run: Partie, de: number, vers: number): boolean {
    const t = run.compagnons;
    if (de === vers || de < 0 || vers < 0 || de >= t.length || vers >= t.length) return false;
    t.splice(vers, 0, t.splice(de, 1)[0]!);
    return true;
  }
  function deplacerCompagnon(run: Partie, slot: number, sens: number): boolean { return placerCompagnon(run, slot, slot + sens); }

  /* ── Fiches et outils ── */
  function prixFiche(run: Partie): number { return Math.max(1, prix.fiche + sommePassifs(run, "prixFiche")); }
  function acheterFiche(run: Partie, idx: number): "absent" | "pauvre" | "ok" {
    const r = run.refuge, combo = r?.fiches[idx];
    if (!r || !combo) return "absent";
    const p = prixFiche(run);
    if (run.pieces < p) return "pauvre";
    run.pieces -= p;
    run.niveaux[combo]!++;
    r.fiches[idx] = null;
    return "ok";
  }
  /** Une finition coûte plus cher sur un compagnon : elle sert à chaque cordée */
  function prixOutil(id: string, surCompagnon?: boolean): number { return OUTILS[id]!.prix * (surCompagnon ? prix.outilSurCompagnon : 1); }
  /** uid : la carte visée — ou slot : la place du compagnon visé (outils de finition) */
  function acheterOutil(run: Partie, idx: number, uid?: number | null, slot?: number | null): "absent" | "cible" | "pauvre" | "minimum" | "ok" {
    const r = run.refuge, id = r?.outils[idx];
    if (!r || !id) return "absent";
    const o = OUTILS[id]!, p = prixOutil(id, slot != null);
    if (slot != null) {
      const c = run.compagnons[slot];
      if (!c || !o.surCompagnon || !o.bonus || (c.fin && FINITIONS[c.fin]?.sansPlace) || c.fin === o.bonus) return "cible";
      if (run.pieces < p) return "pauvre";
      c.fin = o.bonus;
    } else {
      const c = run.paquet.find((x) => x.uid === uid);
      if (!c) return "cible";
      if (run.pieces < p) return "pauvre";
      if (o.action === "retirer") {
        if (run.paquet.length <= refuge.paquetMinimum) return "minimum";
        run.paquet = run.paquet.filter((x) => x.uid !== uid);
      } else if (o.action === "copier") ajouterCarte(run, c.n, c.bonus);
      else c.bonus = o.bonus!;
    }
    run.pieces -= p;
    r.outils[idx] = null;
    return "ok";
  }

  return {
    OUTILS, ajouterCarte, proposable, genererRefuge, autreQuestion, prixRelance, relancer, prixCompagnon, acheterCompagnon, prixRevente, vendreCompagnon, placerCompagnon, deplacerCompagnon,
    prixFiche, acheterFiche, prixOutil, acheterOutil,
  };
}
export type ModuleRefuge = ReturnType<typeof moduleRefuge>;

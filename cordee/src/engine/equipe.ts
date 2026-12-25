// L'équipe : compagnons, finitions, avantages permanents.
import type { Contexte } from "./contexte.ts";
import { index } from "./contexte.ts";
import type { Passif } from "../schemas/cartes.ts";
import type { Engage, Partie } from "./types.ts";

export function moduleEquipe({ contenu, gabarit }: Contexte) {
  const { refuge, programme } = contenu;
  const RARETES = index(refuge.raretes);
  const conseils = index(programme.classes);
  const COMPAGNONS = index(contenu.compagnons.map((c) => ({
    ...c, prix: RARETES[c.rarete]!.prix,
    classes: programme.classes.filter((k) => k.conseils.includes(c.id)).map((k) => k.id),
  })));
  const FINITIONS = index(refuge.finitions.map((f) => ({ ...f, effet: gabarit(f.effet, f) })));
  const BONUS_CARTE = index(refuge.bonusCartes.map((b) => ({ ...b, effet: gabarit(b.effet, b) })));
  const PAQUETS = index(contenu.paquets);

  type DefCompagnon = (typeof COMPAGNONS)[string];
  type Effectif = { def: DefCompagnon; etat: Engage; copie: boolean };

  const { personnages } = contenu.dessins.personnages;
  /** « Renforcé » ou « Renforcée », selon le compagnon */
  function nomFinition(id: string, fin: string | null | undefined): string {
    const f = fin ? FINITIONS[fin] : null;
    return !f ? "" : personnages[id]?.femme ? f.nomFeminin : f.nom;
  }
  function placesPrises(run: Partie): number { return run.compagnons.filter((c) => !(c.fin && FINITIONS[c.fin]?.sansPlace)).length; }

  function creerCompagnon(id: string): Engage {
    const compteur = COMPAGNONS[id]!.compteur;
    return compteur ? { id, x: compteur.depart } : { id };
  }
  function grandir(c: Engage): void { c.x = Math.round((c.x! + COMPAGNONS[c.id]!.compteur!.ajoute) * 100) / 100; }
  /** « Actuellement : +6 coef » */
  function effetDynamique(c: Engage): string {
    const compteur = COMPAGNONS[c.id]!.compteur;
    return compteur ? gabarit(compteur.affichage, { x: c.x }) : "";
  }

  /** Le compagnon réellement appliqué à l'emplacement i (Turing copie son voisin de droite) */
  function effectif(compagnons: Engage[], i: number): Effectif | null {
    const c = compagnons[i];
    if (!c) return null;
    const def = COMPAGNONS[c.id]!;
    if (!def.copie) return { def, etat: c, copie: false };
    const v = compagnons[i + 1];
    if (!v || COMPAGNONS[v.id]!.copie) return null;
    return { def: COMPAGNONS[v.id]!, etat: v, copie: true };
  }

  /** endort : le compagnon le plus à gauche ne compte pas (défi d'un rival) */
  function sommePassifs(run: Partie, cle: keyof Passif, endort = false): number {
    let s = 0;
    run.compagnons.forEach((_, i) => { if (i || !endort) s += effectif(run.compagnons, i)?.def.passif?.[cle] ?? 0; });
    return s + (PAQUETS[run.depart]?.passif?.[cle] ?? 0);
  }

  function conseille(id: string, classe: string | null | undefined): boolean { return !!classe && !!conseils[classe]?.conseils.includes(id); }

  return { RARETES, COMPAGNONS, FINITIONS, BONUS_CARTE, PAQUETS, nomFinition, placesPrises, creerCompagnon, grandir, effetDynamique, effectif, sommePassifs, conseille };
}
export type ModuleEquipe = ReturnType<typeof moduleEquipe>;

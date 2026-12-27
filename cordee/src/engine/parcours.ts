// Le parcours : étapes, objectifs, rivaux et météo de chaque étape.
import type { Regles } from "../schemas/cartes.ts";
import type { Contexte } from "./contexte.ts";
import { index } from "./contexte.ts";
import { formule } from "./formule.ts";
import { melanger, rngPour, tirer } from "./hasard.ts";
import type { Rng } from "./hasard.ts";
import type { Carte, Partie } from "./types.ts";

export function moduleParcours({ contenu, gabarit }: Contexte) {
  const { parcours } = contenu.reglages;
  const RIVAUX = index(contenu.rivaux), METEOS = index(contenu.meteos), DIFFICULTES = index(contenu.reglages.difficultes);
  const NB_ETAPES = parcours.objectifs.length, PAR_MASSIF = parcours.etapes.length;
  const duGroupe = (g: string) => contenu.rivaux.filter((r) => r.groupe === g).map((r) => r.id);

  function infoEtape(numero: number) {
    const massif = Math.floor(numero / PAR_MASSIF), type = numero % PAR_MASSIF, infini = numero >= NB_ETAPES, etape = parcours.etapes[type]!;
    return { index: numero, massif, type, etape, infini, nomMassif: infini ? parcours.sansFin.nom : parcours.massifs[massif]!.nom, nomEtape: etape.nom, sommet: !!etape.duel, decor: infini ? parcours.sansFin.decor : parcours.massifs[massif]!.decor };
  }

  /** Un rival par massif : quand un groupe sert plusieurs fois, on le mélange d'abord pour ne jamais revoir le même. */
  function tirerRivaux(rng: Rng): string[] {
    const groupes = parcours.massifs.map((m) => m.rival), melanges: Record<string, string[]> = {};
    for (const g of groupes) if (!melanges[g] && groupes.indexOf(g) !== groupes.lastIndexOf(g)) melanges[g] = melanger(duGroupe(g), rng);
    return groupes.map((g) => melanges[g]?.shift() ?? tirer(duGroupe(g), rng));
  }

  /** Identifiant du rival de l'étape (null hors sommet) */
  function rivalDe(run: Partie, numero: number): string | null {
    const info = infoEtape(numero);
    if (!info.sommet) return null;
    if (!info.infini) return run.rivaux[info.massif]!;
    return tirer(parcours.sansFin.rivaux.flatMap(duGroupe), rngPour(run, "rival" + numero));
  }
  /** Météo de l'étape (null le plus souvent) */
  function meteoDe(run: Partie, numero: number): string | null {
    if (!run.meteo || !infoEtape(numero).etape.meteo || numero + 1 < parcours.meteoDesEtape) return null;
    return tirer(contenu.meteos, rngPour(run, "meteo" + numero)).id;
  }

  /** Les règles spéciales de l'étape en cours : celles du rival au sommet, de la météo sur une paroi */
  function rivalActif(run: Partie): Regles {
    const m = run.manche;
    return (m?.rival ? RIVAUX[m.rival]?.regles : m?.meteo ? METEOS[m.meteo]?.regles : null) ?? {};
  }
  /** Rappel affiché pendant l'étape, quand le défi évolue */
  function noteRival(run: Partie): string {
    const m = run.manche, note = m?.rival ? RIVAUX[m.rival]?.note : null;
    if (!m || !note) return "";
    const dernier = m.dernierType ? contenu.cordees.find((c) => c.id === m.dernierType) : null;
    const env = { cordees_jouees: m.numero, taille_main: m.tailleMain, derniere_cordee: dernier && !dernier.repli ? dernier.nom : "" };
    return note.si && !formule(note.si)(env) ? "" : gabarit(note.texte, env);
  }

  function arrondir(x: number): number {
    const pas = parcours.arrondis.find((a) => a.sous == null || x < a.sous)!.pas;
    return Math.round(x / pas) * pas;
  }
  function objectifDe(run: Partie, numero: number): number {
    const o = parcours.objectifs;
    const base = numero < NB_ETAPES ? o[numero]! : o[NB_ETAPES - 1]! * Math.pow(parcours.sansFin.facteur, numero - NB_ETAPES + 1);
    const rival = rivalDe(run, numero), meteo = meteoDe(run, numero);
    const regles = rival ? RIVAUX[rival]?.regles : meteo ? METEOS[meteo]?.regles : null;
    return arrondir(base * DIFFICULTES[run.difficulte]!.objectifX * (run.facteur ?? 1) * (regles?.objectifX ?? 1));
  }

  function carte(run: Partie, uid: number): Carte | null { return run.paquet.find((c) => c.uid === uid) ?? null; }

  return { RIVAUX, METEOS, DIFFICULTES, NB_ETAPES, infoEtape, tirerRivaux, rivalDe, meteoDe, rivalActif, noteRival, objectifDe, carte };
}
export type ModuleParcours = ReturnType<typeof moduleParcours>;

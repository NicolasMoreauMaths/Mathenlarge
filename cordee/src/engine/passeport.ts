// Le passeport des refuges : un tampon par jour où le défi du jour a été gravi jusqu'au sommet.
// On n'enregistre que « code du défi → résultat ». Tout le reste (séries, semaines et mois complets,
// tampons spéciaux) se recalcule à partir de là.
// Jusqu'au 27 décembre 2026, une seule étape suffisait : ces tampons-là restent (voir DefiDuJour).
import type { Contexte } from "./contexte.ts";
import { formule } from "./formule.ts";
import type { Partie } from "./types.ts";

/** Le meilleur résultat d'un défi du jour, tel qu'il est enregistré : ne renommer aucun champ. */
export type DefiDuJour = {
  etapes: number;
  /** sommet atteint ? Absent : résultat d'avant la règle de l'ascension complète, où une étape suffisait. */
  complet?: boolean;
  /** les mentions gagnées au sommet (progression.json) */
  mentions?: string[];
  /** étapes d'un résultat d'avant la nouvelle règle, le même jour : son tampon est gardé */
  avant?: number;
};
/** Le tampon d'un jour. jour : « 20261231 » ; sorte : identifiant du tampon (progression.json) ; mentions : null pour un tampon d'avant */
export type Tampon = { jour: string; etapes: number; sorte: string; mentions: string[] | null };
export type Passeport = {
  /** du plus ancien au plus récent */
  tampons: Tampon[];
  parJour: Record<string, Tampon>;
  /** tampons d'affilée jusqu'à aujourd'hui (la journée en cours et les week-ends sans tampon ne coupent pas la série) */
  serie: number;
  /** la plus longue série */
  record: number;
  /** semaines complètes (du lundi au vendredi), mois complets (tous les jours sauf les week-ends), défis gravis jusqu'en haut */
  semaines: number; mois: number; sommets: number;
  /** jours où au moins une étape a été franchie, avec ou sans tampon */
  entames: number;
  /** tampon spécial → jour où il a été gagné (absent : pas encore) */
  paliers: Record<string, string>;
};
export type CaseDuMois = { jour: string; numero: number; tampon: Tampon | null; aujourdhui: boolean; weekend: boolean };

const deux = (x: number) => String(x).padStart(2, "0");
/** Numéro d'un jour du calendrier, sans heure : deux jours qui se suivent ont deux numéros qui se suivent */
function rang(annee: number, mois: number, jour: number): number { return Math.round(Date.UTC(annee, mois - 1, jour) / 864e5); }
function cleDe(r: number): string { const d = new Date(r * 864e5); return d.getUTCFullYear() + deux(d.getUTCMonth() + 1) + deux(d.getUTCDate()); }
/** « 20261231 » → 2026, 12, 31 ; null si ce n'est pas un vrai jour */
export function lireJour(cle: string): { annee: number; mois: number; jour: number; rang: number } | null {
  if (!/^\d{8}$/.test(cle)) return null;
  const annee = +cle.slice(0, 4), mois = +cle.slice(4, 6), jour = +cle.slice(6, 8), r = rang(annee, mois, jour);
  return cleDe(r) === cle ? { annee, mois, jour, rang: r } : null;
}
export function joursDuMois(annee: number, mois: number): number { return new Date(Date.UTC(annee, mois, 0)).getUTCDate(); }
/** 0 pour un lundi, 6 pour un dimanche */
function jourDeSemaine(r: number): number { return (new Date(r * 864e5).getUTCDay() + 6) % 7; }

const weekend = (r: number): boolean => jourDeSemaine(r) >= 5;
/** Entre ces deux jours, n'y a-t-il que des week-ends ? (deux jours qui se suivent : oui) */
function seSuivent(avant: number, apres: number): boolean {
  if (apres - avant > 3) return false;
  for (let r = avant + 1; r < apres; r++) if (!weekend(r)) return false;
  return true;
}
/** Le dernier jour du mois qui n'est pas dans un week-end, et le premier */
function bornesDuMois(annee: number, mois: number): [number, number] {
  let de = rang(annee, mois, 1), a = rang(annee, mois, joursDuMois(annee, mois));
  while (weekend(de)) de++;
  while (weekend(a)) a--;
  return [de, a];
}

export function modulePasseport({ contenu, globales, gabarit }: Contexte) {
  const { prefixe } = contenu.reglages.defiDuJour, { tampons: SORTES, anciens: ANCIENS, paliers: PALIERS, mentions: MENTIONS } = contenu.progression.passeport;
  const NB_ETAPES = contenu.reglages.parcours.objectifs.length;

  /** Le tampon mérité au sommet pour ce nombre de mentions */
  function sorteDeTampon(mentions: number) { return SORTES.filter((s) => mentions >= s.mentions).pop()!; }
  /** Avant la règle de l'ascension complète : un tampon dès la première étape, selon la hauteur. null : pas de tampon */
  function sorteAncienne(etapes: number) { return ANCIENS.filter((s) => etapes >= s.etapes).pop() ?? null; }

  /** Où en est chaque mention, d'après la partie : ce que l'élève a fait, et si elle est gagnée */
  function mentionsDe(run: Partie): { id: string; nom: string; desc: string; valeur: string; gagnee: boolean }[] {
    const { indices, questions, bonnes, cordees, parfaites } = run.stats, env = { ...globales, indices, questions, bonnes, cordees, parfaites: parfaites ?? 0, retours: run.retours ?? 0 };
    return MENTIONS.map((m) => ({ id: m.id, nom: m.nom, desc: m.desc, valeur: gabarit(m.valeur, env), gagnee: !!formule(m.si)(env) }));
  }
  /** Le résultat à enregistrer pour ce défi : le meilleur de la journée. mentions : null si le sommet n'est pas atteint à l'instant */
  function meilleurDefi(ancien: DefiDuJour | null | undefined, etapes: number, mentions: string[] | null): DefiDuJour {
    const res: DefiDuJour = { etapes: Math.max(etapes, ancien?.etapes ?? 0), complet: !!mentions || !!ancien?.complet };
    const avant = ancien && ancien.complet == null ? ancien.etapes : ancien?.avant;
    if (avant) res.avant = avant;
    const gardees = ancien?.complet ? ancien.mentions ?? [] : null;
    if (res.complet) res.mentions = !gardees || (mentions && mentions.length > gardees.length) ? mentions! : gardees;
    return res;
  }

  function tamponDe(jour: string, d: DefiDuJour): Tampon | null {
    if (d.complet) { const mentions = Array.isArray(d.mentions) ? d.mentions : []; return { jour, etapes: Number(d.etapes), sorte: sorteDeTampon(mentions.length).id, mentions }; }
    const etapes = Number(d.complet == null ? d.etapes : d.avant) || 0, sorte = sorteAncienne(etapes);
    return sorte && { jour, etapes, sorte: sorte.id, mentions: null };
  }

  /** Le passeport, d'après les défis enregistrés. aujourdhui : le code du défi du jour */
  function passeport(defis: Record<string, DefiDuJour | undefined> | null | undefined, aujourdhui: string): Passeport {
    const rangs = new Map<number, Tampon>();
    let entames = 0;
    for (const [code, d] of Object.entries(defis ?? {})) {
      const jour = code.startsWith(prefixe) ? code.slice(prefixe.length) : "", date = lireJour(jour);
      if (!date || !d) continue;
      if (Number(d.etapes) >= 1) entames++;
      const tampon = tamponDe(jour, d);
      if (tampon) rangs.set(date.rang, tampon);
    }
    const ordre = [...rangs.keys()].sort((a, b) => a - b), tampons = ordre.map((r) => rangs.get(r)!);
    const paliers: Record<string, string> = {}, gagner = (mesure: string, valeur: number, jour: string) => {
      for (const p of PALIERS) if (p.mesure === mesure && valeur >= p.cible && !paliers[p.id]) paliers[p.id] = jour;
    };
    const debutDeSerie = new Map<number, number>();
    let record = 0, suite = 0, semaines = 0, mois = 0, sommets = 0;
    ordre.forEach((r, i) => {
      const lie = i > 0 && seSuivent(ordre[i - 1]!, r), debut = lie ? debutDeSerie.get(ordre[i - 1]!)! : r;
      debutDeSerie.set(r, debut);
      suite = lie ? suite + 1 : 1;
      record = Math.max(record, suite);
      const t = tampons[i]!, d = lireJour(t.jour)!;
      gagner("tampons", i + 1, t.jour);
      if (t.etapes >= NB_ETAPES) gagner("sommets", ++sommets, t.jour);
      // une semaine est complète le vendredi, si les quatre jours d'avant sont tamponnés
      if (jourDeSemaine(r) === 4 && debut <= r - 4) gagner("semaines", ++semaines, t.jour);
      // un mois est complet à son dernier jour (hors week-end), si tous les autres d'avant sont tamponnés
      const [de, a] = bornesDuMois(d.annee, d.mois);
      if (r === a && debut <= de) gagner("mois", ++mois, t.jour);
    });
    const ici = lireJour(aujourdhui.slice(prefixe.length));
    let serie = 0;
    if (ici) {
      let i = ordre.length - 1;
      while (i >= 0 && ordre[i]! > ici.rang) i--;
      if (i >= 0 && seSuivent(ordre[i]!, ici.rang)) for (serie = 1; i > 0 && seSuivent(ordre[i - 1]!, ordre[i]!); i--) serie++;
    }
    return { tampons, parJour: Object.fromEntries(tampons.map((t) => [t.jour, t])), serie, record, semaines, mois, sommets, entames, paliers };
  }

  /** Nombre de tampons d'un mois */
  function tamponsDuMois(p: Passeport, annee: number, mois: number): number { const debut = annee + deux(mois); return p.tampons.filter((t) => t.jour.startsWith(debut)).length; }

  /** La page d'un mois : une case par jour, précédées de cases vides jusqu'au lundi */
  function pageDuMois(p: Passeport, annee: number, mois: number, aujourdhui: string): (CaseDuMois | null)[] {
    const premier = rang(annee, mois, 1), ici = aujourdhui.slice(prefixe.length), cases: (CaseDuMois | null)[] = Array.from({ length: jourDeSemaine(premier) }, () => null);
    for (let j = 1; j <= joursDuMois(annee, mois); j++) {
      const jour = annee + deux(mois) + deux(j);
      cases.push({ jour, numero: j, tampon: p.parJour[jour] ?? null, aujourdhui: jour === ici, weekend: weekend(premier + j - 1) });
    }
    return cases;
  }

  return { sorteDeTampon, sorteAncienne, mentionsDe, meilleurDefi, passeport, tamponsDuMois, pageDuMois, SORTES_TAMPONS: SORTES, PALIERS };
}

// Le passeport des refuges : un tampon par jour où le défi du jour a été réussi (au moins une étape franchie).
// Rien de plus n'est enregistré que ce que le jeu gardait déjà : « code du défi → étapes franchies ».
// Tout le reste (séries, semaines et mois complets, tampons spéciaux) se recalcule à partir de là,
// si bien qu'une sauvegarde d'avant le passeport y retrouve tous ses défis.
import type { Contexte } from "./contexte.ts";

/** Le tampon d'un jour. jour : « 20261231 » ; sorte : identifiant du tampon (progression.json) */
export type Tampon = { jour: string; etapes: number; sorte: string };
export type Passeport = {
  /** du plus ancien au plus récent */
  tampons: Tampon[];
  parJour: Record<string, Tampon>;
  /** jours d'affilée jusqu'à aujourd'hui (ou hier, tant que la journée n'est pas finie) */
  serie: number;
  /** la plus longue série de jours d'affilée */
  record: number;
  /** semaines complètes (du lundi au dimanche), mois complets, jours où le défi a été gravi jusqu'en haut */
  semaines: number; mois: number; sommets: number;
  /** tampon spécial → jour où il a été gagné (absent : pas encore) */
  paliers: Record<string, string>;
};
export type CaseDuMois = { jour: string; numero: number; tampon: Tampon | null; aujourdhui: boolean };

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

export function modulePasseport({ contenu }: Contexte) {
  const { prefixe } = contenu.reglages.defiDuJour, { tampons: SORTES, paliers: PALIERS } = contenu.progression.passeport;

  /** Le tampon mérité pour ce nombre d'étapes ; null : pas de tampon */
  function sorteDeTampon(etapes: number) { return SORTES.filter((s) => etapes >= s.etapes).pop() ?? null; }

  /** Le passeport, d'après les défis enregistrés. aujourdhui : le code du défi du jour */
  function passeport(defis: Record<string, { etapes: number } | undefined> | null | undefined, aujourdhui: string): Passeport {
    const rangs = new Map<number, Tampon>();
    for (const [code, d] of Object.entries(defis ?? {})) {
      const jour = code.startsWith(prefixe) ? code.slice(prefixe.length) : "", date = lireJour(jour), sorte = sorteDeTampon(Number(d?.etapes) || 0);
      if (date && sorte) rangs.set(date.rang, { jour, etapes: Number(d!.etapes), sorte: sorte.id });
    }
    const ordre = [...rangs.keys()].sort((a, b) => a - b), tampons = ordre.map((r) => rangs.get(r)!);
    const paliers: Record<string, string> = {}, gagner = (mesure: string, valeur: number, jour: string) => {
      for (const p of PALIERS) if (p.mesure === mesure && valeur >= p.cible && !paliers[p.id]) paliers[p.id] = jour;
    };
    // les séries
    let record = 0, suite = 0, semaines = 0, mois = 0, sommets = 0;
    ordre.forEach((r, i) => {
      suite = i && ordre[i - 1] === r - 1 ? suite + 1 : 1;
      record = Math.max(record, suite);
      const t = tampons[i]!, d = lireJour(t.jour)!;
      gagner("tampons", i + 1, t.jour);
      if (t.etapes >= SORTES[SORTES.length - 1]!.etapes) gagner("sommets", ++sommets, t.jour);
      // une semaine est complète le dimanche, si les six jours d'avant sont tamponnés
      if (jourDeSemaine(r) === 6 && suite >= 7) gagner("semaines", ++semaines, t.jour);
      // un mois est complet à son dernier jour, si tous les jours d'avant sont tamponnés
      if (d.jour === joursDuMois(d.annee, d.mois) && suite >= d.jour) gagner("mois", ++mois, t.jour);
    });
    const ici = lireJour(aujourdhui.slice(prefixe.length));
    let serie = 0;
    if (ici) {
      let r = rangs.has(ici.rang) ? ici.rang : ici.rang - 1;
      while (rangs.has(r)) { serie++; r--; }
    }
    return { tampons, parJour: Object.fromEntries(tampons.map((t) => [t.jour, t])), serie, record, semaines, mois, sommets, paliers };
  }

  /** Nombre de tampons d'un mois */
  function tamponsDuMois(p: Passeport, annee: number, mois: number): number { const debut = annee + deux(mois); return p.tampons.filter((t) => t.jour.startsWith(debut)).length; }

  /** La page d'un mois : une case par jour, précédées de cases vides jusqu'au lundi */
  function pageDuMois(p: Passeport, annee: number, mois: number, aujourdhui: string): (CaseDuMois | null)[] {
    const premier = rang(annee, mois, 1), ici = aujourdhui.slice(prefixe.length), cases: (CaseDuMois | null)[] = Array.from({ length: jourDeSemaine(premier) }, () => null);
    for (let j = 1; j <= joursDuMois(annee, mois); j++) {
      const jour = annee + deux(mois) + deux(j);
      cases.push({ jour, numero: j, tampon: p.parJour[jour] ?? null, aujourdhui: jour === ici });
    }
    return cases;
  }

  return { sorteDeTampon, passeport, tamponsDuMois, pageDuMois, SORTES_TAMPONS: SORTES, PALIERS };
}

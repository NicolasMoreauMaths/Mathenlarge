// Le contenu, indexé par identifiant, et les petits outils communs à tout le moteur.
import type { ArbreTextes, Contenu } from "../content/types.ts";
import type { Condition, CritereNombre, Montant } from "../schemas/commun.ts";
import { formule, remplir } from "./formule.ts";
import type { Env, Valeur } from "./formule.ts";

export function index<T extends { id: string }>(liste: readonly T[]): Record<string, T> {
  return Object.fromEntries(liste.map((x) => [x.id, x]));
}

export type Contexte = ReturnType<typeof creerContexte>;

export function creerContexte(c: Contenu) {
  const familles = index(c.nombres.familles);
  const memoire = new Map<string, boolean>();

  /** Le nombre x est-il dans cette famille (nombres.json) ? */
  function est(famille: string, x: number): boolean {
    const cle = famille + x;
    let r = memoire.get(cle);
    if (r == null) {
      const f = familles[famille];
      if (!f) throw new Error(`famille de nombres inconnue : ${famille}`);
      memoire.set(cle, (r = f.valeurs ? f.valeurs.includes(x) : !!formule(f.formule!)({ x })));
    }
    return r;
  }
  /** Place de x dans la liste d'une famille : 1 pour le premier, 0 s'il n'y est pas. */
  function rang_dans(famille: string, x: number): number { return (familles[famille]?.valeurs ?? []).indexOf(x) + 1; }

  function critere(q: CritereNombre, n: number): boolean {
    if (typeof q === "string") return est(q, n);
    if ("multipleDe" in q) return n % q.multipleDe === 0;
    return (q.de == null || n >= q.de) && (q.a == null || n <= q.a);
  }

  /** La condition est-elle remplie ? Le hasard (chance) n'est tiré qu'en dernier, et jamais dans un aperçu (sans rng). */
  function remplie(si: Condition | undefined, env: Env): boolean {
    if (!si) return true;
    if (si.nombre != null && !critere(si.nombre, env.n)) return false;
    // toutes les cordées que forment les cartes comptent, pas seulement celle qui donne le barème
    if (si.cordee != null && ![si.cordee].flat().some((c) => (env.types ?? [env.cordee]).includes(c))) return false;
    if (si.cartes != null && !(typeof si.cartes === "number" ? env.nb_cartes === si.cartes : critere(si.cartes, env.nb_cartes))) return false;
    if (si.formule != null && !formule(si.formule)(env)) return false;
    if (si.chance != null && !(env.rng && env.rng() < si.chance)) return false;
    return true;
  }
  function montant(m: Montant | undefined, env: Env): number { return m == null ? 0 : typeof m === "number" ? m : formule(m)(env); }

  const parcours = c.reglages.parcours, partie = c.reglages.partie;
  /** Nombres du jeu utilisables dans tous les textes. */
  const globales: Record<string, Valeur> = {
    est, rang_dans,
    nb_etapes: parcours.objectifs.length, nb_massifs: parcours.massifs.length, taille_main: partie.tailleMain, max_cartes: partie.maxJouees,
    nb_cordees: partie.cordees, nb_echanges: partie.echanges, max_compagnons: partie.maxCompagnons,
    nb_cartes_paquet: partie.cartes.a - partie.cartes.de + 1, premiere_carte: partie.cartes.de, derniere_carte: partie.cartes.a,
    nb_types: c.cordees.filter((x) => !x.repli).length, nb_rivaux: c.rivaux.length, nb_compagnons: c.compagnons.length,
    nb_paquets: c.paquets.length, nb_meteos: c.meteos.length, nb_succes: c.progression.succes.length, rang_max: c.progression.rangs.length - 1,
    gain_question: c.reglages.gains.question, paquet_minimum: c.refuge.paquetMinimum, touches: c.reglages.touches,
    rivaux_finaux: c.rivaux.filter((r) => r.groupe === "final").map((r) => r.id),
  };

  /** Le texte de textes.json rangé sous cette clé (« accueil.titre »), trous remplis. */
  function trouver(cle: string): string | string[] | ArbreTextes | undefined {
    let t: string | string[] | ArbreTextes | undefined = c.textes;
    for (const p of cle.split(".")) t = t && typeof t === "object" && !Array.isArray(t) ? t[p] : undefined;
    return t;
  }
  function gabarit(texte: string, env: Env = {}): string { return remplir(texte, { ...globales, ...env }); }
  function T(cle: string, env?: Env): string {
    const t = trouver(cle);
    if (typeof t !== "string") throw new Error(`texte manquant : ${cle}`);
    return gabarit(t, env);
  }
  function listeTextes(cle: string, env?: Env): string[] {
    const t = trouver(cle);
    if (!Array.isArray(t)) throw new Error(`liste de textes manquante : ${cle}`);
    return t.map((x) => gabarit(x, env));
  }

  return { contenu: c, est, rang_dans, critere, remplie, montant, globales, gabarit, T, listeTextes, trouver };
}

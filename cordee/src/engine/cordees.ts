// Reconnaître les cordées (combinaisons) dans un groupe de cartes.
import type { Contexte } from "./contexte.ts";
import { index } from "./contexte.ts";
import { formule } from "./formule.ts";
import { diviseurs, ecritureFacteurs } from "./maths.ts";
import type { Candidate, Carte } from "./types.ts";

export function moduleCordees(ctx: Contexte) {
  const { contenu, gabarit, est, rang_dans } = ctx;
  const CORDEES = index(contenu.cordees);
  const ORDRE_CORDEES = contenu.cordees.map((c) => c.id);
  /** La cordée de secours (Solo) */
  const REPLI = contenu.cordees.find((c) => c.repli)!.id;
  /** Les vraies cordées, sans la cordée de secours */
  const VRAIES_CORDEES = ORDRE_CORDEES.filter((c) => c !== REPLI);
  const parTaille = new Map<number, typeof contenu.cordees>();
  for (const c of contenu.cordees) for (const b of c.bareme) parTaille.set(b.cartes, [...(parTaille.get(b.cartes) ?? []), c]);

  function baseCombo(combo: string, k: number, niveau: number, info: Record<string, number>): { points: number; coef: number } {
    const c = CORDEES[combo]!, b = c.bareme.find((x) => x.cartes === k)!, n = (niveau || 1) - 1;
    return { points: b.points + n * c.parNiveau.points, coef: (c.coefDepuis ? info[c.coefDepuis]! : b.coef) + n * c.parNiveau.coef };
  }

  function nomCordee(cand: Pick<Candidate, "combo" | "info">): string {
    const c = CORDEES[cand.combo]!;
    return c.nomPrecis ? gabarit(c.nomPrecis, cand.info) : c.nom;
  }

  /** La phrase qui explique POURQUOI la cordée est valable */
  function explication(cand: Pick<Candidate, "combo" | "info" | "cartes">, bref = false): string {
    const ns = cand.cartes.map((c) => c.n);
    const c = CORDEES[cand.combo]!;
    return gabarit((bref && c.enBref) || c.explication, { ...cand.info, ns, k: ns.length });
  }

  type Reconnue = { combo: string; info: Record<string, number> };
  const memoire = new Map<string, Reconnue[]>();
  /** Les types de cordée formés par des nombres rangés dans l'ordre croissant */
  function reconnaitre(ns: number[]): Reconnue[] {
    const cle = ns.join();
    let res = memoire.get(cle);
    if (!res) {
      res = [];
      for (const c of parTaille.get(ns.length) ?? []) {
        const env: Record<string, unknown> = { ns, k: ns.length, est, rang_dans }, info: Record<string, number> = {};
        for (const [nom, f] of Object.entries(c.valeurs ?? {})) env[nom] = info[nom] = formule(f)(env);
        if (formule(c.condition)(env)) res.push({ combo: c.id, info });
      }
      if (memoire.size > 50000) memoire.clear();
      memoire.set(cle, res);
    }
    return res;
  }

  /** Toutes les cordées possibles dans un groupe de cartes. interdits : types à ignorer (défis de certains rivaux). */
  function detecter(cartes: Carte[], interdits?: string[] | null): Candidate[] {
    const tri = cartes.slice().sort((a, b) => a.n - b.n || a.uid - b.uid), res: Candidate[] = [];
    for (let masque = 1; masque < 1 << tri.length; masque++) {
      const s = tri.filter((_, j) => masque & (1 << j));
      for (const r of reconnaitre(s.map((c) => c.n))) if (!interdits || !interdits.includes(r.combo)) res.push({ combo: r.combo, cartes: s, info: r.info });
    }
    return res;
  }

  const lies = (a: string, b: string): boolean => !!CORDEES[a]!.implique?.includes(b);
  /** Les autres types que forment les mêmes cartes, sauf ceux qui vont de soi (une chaîne est toujours faite de diviseurs) */
  function autresTypes(cand: Candidate, tous: Candidate[]): Candidate[] {
    if (cand.combo === REPLI) return [];
    return tous.filter((c) => c.combo !== cand.combo && c.combo !== REPLI && c.cartes === cand.cartes && !lies(c.combo, cand.combo) && !lies(cand.combo, c.combo));
  }

  /** Fiche d'identité d'un nombre (pour la loupe) */
  function identite(n: number) {
    const div = diviseurs(n), { fiche } = contenu.nombres, env = { ...ctx.globales, n };
    return {
      n, proprietes: fiche.proprietes.filter((p) => formule(p.si)(env)).map((p) => gabarit(p.texte, { n })),
      diviseurs: div, decomposition: gabarit(fiche.decomposition, { n }), tables: div.filter((d) => d >= 2),
    };
  }
  /** Les repères écrits sur les cartes en Randonnée : premier, carré, cube */
  function reperes(n: number) {
    const env = { ...ctx.globales, n };
    return contenu.nombres.reperes.filter((r) => formule(r.si)(env)).map((r) => ({ style: r.style, texte: gabarit(r.texte, { n }), nom: r.nom }));
  }

  return { CORDEES, ORDRE_CORDEES, VRAIES_CORDEES, REPLI, baseCombo, nomCordee, explication, detecter, autresTypes, identite, reperes, ecritureFacteurs };
}
export type ModuleCordees = ReturnType<typeof moduleCordees>;

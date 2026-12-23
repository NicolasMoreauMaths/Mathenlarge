// Toute la partie mathématique du jeu, sans affichage : tirages, Thalès, verdicts, diagnostic, calculatrice.
//
//   A : la lampe, posée au sol
//   M : le pied de l'objet (le lapin, la créature)      N : son sommet
//   B : le bas de la surface où tombe l'ombre         C : le haut de l'ombre
//   (MN) et (BC) sont verticales, donc parallèles : AB/AM = AC/AN = BC/MN.
//
//   Énigme du labo photo : A est le petit trou, [BC] le squelette, [MN] son image. Le trou est ENTRE les deux
//   (configuration « papillon ») et l'image est à l'envers, mais les trois quotients sont les mêmes.

export interface Figure { AB: number; AM: number; MN: number; BC: number }
export type Enigme = "lapin" | "labo" | "grille";
export const ENIGMES: readonly Enigme[] = ["lapin", "labo", "grille"];
export type Verdict = "petit" | "bon" | "grand";
export type Erreur = "morceau" | "ajout" | "inverse" | "sansCalcul" | "presque" | "inconnue";

export const arrondi = (x: number, n: number) => Math.round((x + Number.EPSILON) * 10 ** n) / 10 ** n;
export const caler = (x: number, pas: number) => arrondi(Math.round(x / pas) * pas, 2);

/** Le lapin et le squelette glissent de 10 cm en 10 cm ; la grille monte de 5 cm en 5 cm. */
export const PAS_LAPIN = .1, PAS_LABO = .1, PAS_GRILLE = .05, GRILLE_MAX = 3.2, LABO_MIN = 1, LABO_MAX = 4.5;
export const pasDe = (e: Enigme) => (e === "grille" ? PAS_GRILLE : PAS_LAPIN);

/** Énigme 1 : on connaît AB, MN et BC, on cherche AM. Toutes les réponses tombent juste. [AB, MN, BC] */
export const LAPIN: readonly (readonly [number, number, number])[] = [[6, .8, 3.2], [6, .9, 3], [7, .6, 2.8], [7, .8, 3.5], [7, .9, 3.5], [8, .6, 3.2], [8, .7, 3.5], [8, .8, 3.2], [8, .6, 3], [6, .6, 2.4], [7.5, .8, 3], [7.5, .6, 2.5]];
/** Énigme 2 : on connaît AM (la profondeur de l'appareil), BC et MN, on cherche AB. [AM, BC, MN] */
export const LABO: readonly (readonly [number, number, number])[] = [[1, 1.5, .5], [1, 1.5, .6], [1.2, 1.5, .6], [1.2, 1.6, .6], [1.5, 1.2, .6], [1.5, 1.4, .7], [1, 1.6, .5], [1.2, 1.4, .7], [1.5, 1.2, .5], [1, 1.4, .4], [1.2, 1.5, .5], [1.5, 1.4, .6], [1, 1.2, .5], [1.5, 1.6, .6]];
/** Énigme 3 : on connaît AM, AB et BC, on cherche MN. Un carreau du plan vaut 50 cm. [AM, AB, BC] */
export const GRILLE: readonly (readonly [number, number, number])[] = [[.5, 4, 2.4], [.5, 5, 3], [.5, 4, 2], [.5, 6, 3], [1, 8, 2.4], [1, 8, 2.8], [.5, 4, 2.8], [1, 8, 3.2], [.5, 4, 3.2], [1, 7, 2.8]];
export const CARREAU = .5;

export const AM = (f: Pick<Figure, "AB" | "MN" | "BC">) => f.AB * f.MN / f.BC;
export const AB = (f: Pick<Figure, "AM" | "MN" | "BC">) => f.AM * f.BC / f.MN;
export const MN = (f: Pick<Figure, "AB" | "AM" | "BC">) => f.AM * f.BC / f.AB;
/** Hauteur de l'ombre quand l'objet est à la distance AM de la lampe. */
export const ombre = (f: Pick<Figure, "AB" | "MN">, am: number) => f.AB * f.MN / am;

/** Hauteur de l'image derrière le petit trou, quand le squelette est à la distance AB. */
export const image = (f: Pick<Figure, "AM" | "BC">, ab: number) => f.AM * f.BC / ab;

/** Nouveau tirage, différent du précédent. */
export function tirer(e: Enigme, avant?: Figure, hasard: () => number = Math.random): Figure {
  const figures: Figure[] = e === "lapin" ? LAPIN.map(([AB, mn, BC]) => ({ AB, MN: mn, BC, AM: arrondi(AM({ AB, MN: mn, BC }), 2) })) : e === "labo" ? LABO.map(([am, BC, mn]) => ({ AM: am, BC, MN: mn, AB: arrondi(AB({ AM: am, BC, MN: mn }), 2) })) : GRILLE.map(([am, AB, BC]) => ({ AM: am, AB, BC, MN: arrondi(MN({ AM: am, AB, BC }), 2) }));
  const libres = figures.filter((f) => !avant || cherche(e, f) !== cherche(e, avant));
  return libres[Math.floor(hasard() * libres.length)]!;
}
/** La longueur que l'élève doit trouver. */
export const INCONNUE = { lapin: "AM", labo: "AB", grille: "MN" } as const;
export const cherche = (e: Enigme, f: Figure) => f[INCONNUE[e]];

/** « petit » et « grand » parlent de la longueur choisie par l'élève. */
export function verdict(e: Enigme, choix: number, f: Figure): Verdict {
  const ecart = choix - cherche(e, f), jeu = pasDe(e) / 2;
  return Math.abs(ecart) < jeu ? "bon" : ecart < 0 ? "petit" : "grand";
}

/** D'où vient l'écart ? On compare le choix à ce que donnent les erreurs classiques. */
export function diagnostic(e: Enigme, choix: number, f: Figure): Erreur {
  const pres = (x: number) => Math.abs(choix - x) <= (e === "grille" ? .026 : .051), bon = cherche(e, f);
  if (e === "lapin") {
    if (pres(f.AB - f.AM)) return "morceau";                              // distance comptée depuis la porte
    if (pres(f.AB - (f.BC - f.MN))) return "ajout";                       // « − » au lieu de quotients
  } else if (e === "labo") {
    if (pres(f.AB + f.AM)) return "morceau";                              // distance comptée depuis la vitre, pas depuis le trou
    if (pres(f.AM + f.BC - f.MN)) return "ajout";
  } else {
    if (pres(f.BC)) return "sansCalcul";                                  // la hauteur de l'ombre, telle quelle
    if (pres(f.BC * f.AM / (f.AB - f.AM))) return "morceau";              // MB au lieu de AB
    if (pres(f.BC - (f.AB - f.AM)) && f.BC > f.AB - f.AM) return "ajout";
  }
  if (pres(e === "lapin" ? f.AB * f.BC / f.MN : e === "labo" ? f.AM * f.MN / f.BC : f.AB * f.BC / f.AM)) return "inverse";
  return Math.abs(choix - bon) <= Math.max(.1, bon * .15) + 1e-9 ? "presque" : "inconnue";
}

/* ── L'égalité que l'élève monte sur son ardoise : haut1/bas1 = haut2/bas2 ── */
export type Longueur = keyof Figure;
export type Egalite = "incomplete" | "fausse" | "renversee" | "juste";
/** Juste : grand triangle en haut, comme dans la leçon. Renversée : vraie aussi, mais dans un autre ordre. */
export function jugerEgalite(c: readonly (Longueur | null)[]): Egalite {
  const [h1, b1, h2, b2] = c; if (!h1 || !b1 || !h2 || !b2 || new Set(c).size < 4) return "incomplete";
  const lecon = (h: Longueur, b: Longueur) => (h === "AB" && b === "AM") || (h === "BC" && b === "MN"); if (lecon(h1, b1) && lecon(h2, b2)) return "juste";
  const paire = [h1, b2].sort().join(); return paire === "AB,MN" || paire === "AM,BC" ? "renversee" : "fausse"; // produits en croix : AB × MN = AM × BC
}

/** « 4 », « 4,5 », « 0,25 » : sans zéros inutiles. */
export const court = (x: number) => String(arrondi(x, 2)).replace(".", ",").replace("-", "−");
/** Une longueur affichée avec toujours le même nombre de chiffres. */
export const fr = (x: number, n: number) => x.toFixed(n).replace(".", ",").replace("-", "−");

/* ── Calculatrice : quatre opérations, avec les notations de l'élève (×, ÷, virgule) ── */
export function calculer(texte: string): number {
  const s = texte.replace(/\s/g, "").replace(/,/g, ".").replace(/×/g, "*").replace(/÷/g, "/").replace(/[−–]/g, "-");
  let i = 0;
  const erreur = (): never => { throw new Error("calcul incomplet"); };
  const somme = (): number => {
    let v = produit();
    for (;;) { if (s[i] === "+") { i++; v += produit(); } else if (s[i] === "-") { i++; v -= produit(); } else return v; }
  };
  const produit = (): number => {
    let v = signe();
    for (;;) {
      if (s[i] === "*") { i++; v *= signe(); }
      else if (s[i] === "/") { i++; const d = signe(); if (d === 0) erreur(); v /= d; }
      else if (i < s.length && /[\d(]/.test(s[i]!)) v *= atome(); // produit sous-entendu
      else return v;
    }
  };
  const signe = (): number => { if (s[i] === "-") { i++; return -signe(); } if (s[i] === "+") { i++; return signe(); } return atome(); };
  const atome = (): number => {
    const nombre = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));
    if (nombre) { i += nombre[0].length; return Number(nombre[0]); }
    if (s[i] === "(") { i++; const v = somme(); if (s[i] === ")") i++; else if (i < s.length) erreur(); return v; }
    return erreur();
  };
  const v = somme();
  if (i < s.length || !Number.isFinite(v)) erreur();
  return v;
}
/** Affichage d'un résultat : 8 chiffres utiles, sans zéros inutiles. */
export const afficher = (x: number) => String(Number(x.toPrecision(8))).replace(".", ",").replace("-", "−");

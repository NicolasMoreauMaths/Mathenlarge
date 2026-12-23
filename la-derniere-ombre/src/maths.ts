// Toute la partie mathématique du jeu, sans affichage : tirages, Thalès, verdicts, diagnostic, calculatrice.
//
//   A : la lampe, posée au sol
//   M : le pied de l'objet (le lapin, la créature)      N : son sommet
//   B : le bas de la surface où tombe l'ombre         C : le haut de l'ombre
//   (MN) et (BC) sont verticales, donc parallèles : AB/AM = AC/AN = BC/MN.

export interface Figure { AB: number; AM: number; MN: number; BC: number }
export type Enigme = "lapin" | "grille";
export type Verdict = "petit" | "bon" | "grand";
export type Erreur = "morceau" | "ajout" | "inverse" | "sansCalcul" | "presque" | "inconnue";

export const arrondi = (x: number, n: number) => Math.round((x + Number.EPSILON) * 10 ** n) / 10 ** n;
export const caler = (x: number, pas: number) => arrondi(Math.round(x / pas) * pas, 2);

/** Le lapin glisse de 10 cm en 10 cm ; la grille monte de 5 cm en 5 cm. */
export const PAS_LAPIN = .1, PAS_GRILLE = .05, GRILLE_MAX = 3;

/** Énigme 1 : on connaît AB, MN et BC, on cherche AM. Toutes les réponses tombent juste. [AB, MN, BC] */
export const LAPIN: readonly (readonly [number, number, number])[] = [[6, .8, 3.2], [6, .9, 3], [7, .6, 2.8], [7, .8, 3.5], [7, .9, 3.5], [8, .6, 3.2], [8, .7, 3.5], [8, .8, 3.2], [8, .6, 3], [6, .6, 2.4], [7.5, .8, 3], [7.5, .6, 2.5]];
/** Énigme 2 : on connaît AM, AB et BC, on cherche MN. Un carreau du plan vaut 50 cm. [AM, AB, BC] */
export const GRILLE: readonly (readonly [number, number, number])[] = [[.5, 4, 2.4], [.5, 5, 3], [.5, 4, 2], [.5, 6, 3], [1, 8, 2.4], [1, 8, 2.8], [.5, 4, 2.8], [1, 8, 3.2], [.5, 4, 3.2], [1, 7, 2.8]];
export const CARREAU = .5;

export const AM = (f: Pick<Figure, "AB" | "MN" | "BC">) => f.AB * f.MN / f.BC;
export const MN = (f: Pick<Figure, "AB" | "AM" | "BC">) => f.AM * f.BC / f.AB;
/** Hauteur de l'ombre quand l'objet est à la distance AM de la lampe. */
export const ombre = (f: Pick<Figure, "AB" | "MN">, am: number) => f.AB * f.MN / am;

/** Nouveau tirage, différent du précédent. */
export function tirer(e: Enigme, avant?: Figure, hasard: () => number = Math.random): Figure {
  const figures: Figure[] = e === "lapin" ? LAPIN.map(([AB, mn, BC]) => ({ AB, MN: mn, BC, AM: arrondi(AM({ AB, MN: mn, BC }), 2) })) : GRILLE.map(([am, AB, BC]) => ({ AM: am, AB, BC, MN: arrondi(MN({ AM: am, AB, BC }), 2) }));
  const libres = figures.filter((f) => !avant || cherche(e, f) !== cherche(e, avant));
  return libres[Math.floor(hasard() * libres.length)]!;
}
/** La longueur que l'élève doit trouver. */
export const cherche = (e: Enigme, f: Figure) => (e === "lapin" ? f.AM : f.MN);

/** « petit » et « grand » parlent de la longueur choisie par l'élève. */
export function verdict(e: Enigme, choix: number, f: Figure): Verdict {
  const ecart = choix - cherche(e, f), jeu = (e === "lapin" ? PAS_LAPIN : PAS_GRILLE) / 2;
  return Math.abs(ecart) < jeu ? "bon" : ecart < 0 ? "petit" : "grand";
}

/** D'où vient l'écart ? On compare le choix à ce que donnent les erreurs classiques. */
export function diagnostic(e: Enigme, choix: number, f: Figure): Erreur {
  const pres = (x: number) => Math.abs(choix - x) <= (e === "lapin" ? .051 : .026), bon = cherche(e, f);
  if (e === "lapin") {
    if (pres(f.AB - f.AM)) return "morceau";                              // distance comptée depuis la porte
    if (pres(f.AB - (f.BC - f.MN))) return "ajout";                       // « − » au lieu de quotients
  } else {
    if (pres(f.BC)) return "sansCalcul";                                  // la hauteur de l'ombre, telle quelle
    if (pres(f.BC * f.AM / (f.AB - f.AM))) return "morceau";              // MB au lieu de AB
    if (pres(f.BC - (f.AB - f.AM)) && f.BC > f.AB - f.AM) return "ajout";
  }
  if (pres(f.AB * f.BC / (e === "lapin" ? f.MN : f.AM))) return "inverse";
  return Math.abs(choix - bon) <= Math.max(.1, bon * .15) + 1e-9 ? "presque" : "inconnue";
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

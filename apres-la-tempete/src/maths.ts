// Toute la partie mathématique du jeu, sans affichage : tirage, mesures, Thalès, verdict, diagnostic, calculatrice.
//
//   A : le laser, posé au sol        B : la prise, au pied du phare     C : la poulie, à l'aplomb de B
//   M : le pied de la mire, sur [AB]   N : la tache verte sur la mire, sur [AC]
//   (MN) et (BC) sont verticales, donc parallèles : AB/AM = AC/AN = BC/MN.

export interface Tirage { poulie: number } // hauteur BC, en m
export interface Mesure { AB: number; AM: number; MN: number }
export type Verdict = "court" | "bon" | "long";
export type Erreur = "morceau" | "ajout" | "inverse" | "presque" | "inconnue";

export const AB_MIN = 20, AB_MAX = 60, AM_MIN = 2, MIRE = 4, CABLE_MAX = 45;
/** Le laser se cale tous les 50 cm, la mire tous les 10 cm : l'élève peut choisir des nombres commodes. */
export const PAS_AB = .5, PAS_AM = .1;
/** Le câble a 30 cm de jeu ; au-delà de 50 cm en trop, il traîne par terre. */
export const JEU_COURT = .3, JEU_LONG = .5;

export const arrondi = (x: number, n: number) => Math.round((x + Number.EPSILON) * 10 ** n) / 10 ** n;
export const caler = (x: number, pas: number) => arrondi(Math.round(x / pas) * pas, 2);

/** Nouvelle hauteur à chaque partie. */
export const tirer = (hasard: () => number = Math.random): Tirage => ({ poulie: arrondi(22 + hasard() * 8, 2) });
/** Hauteur MN de la tache verte quand la mire est à la distance AM du laser. */
export const tache = (t: Tirage, AB: number, AM: number) => arrondi(t.poulie * AM / AB, 2);
/** Plus loin, le rayon passe au-dessus de la mire. */
export const amMax = (t: Tirage, AB: number) => Math.floor((MIRE - .05) * AB / t.poulie * 10 + 1e-9) / 10;
export const mesurer = (t: Tirage, AB: number, AM: number): Mesure => ({ AB, AM, MN: tache(t, AB, AM) });
export const thales = (m: Mesure) => m.AB * m.MN / m.AM;

export function verdict(longueur: number, t: Tirage): Verdict {
  const ecart = longueur - t.poulie;
  return ecart < -JEU_COURT - 1e-9 ? "court" : ecart > JEU_LONG + 1e-9 ? "long" : "bon";
}

/** D'où vient l'écart ? On compare la longueur déroulée à ce que donnent les erreurs classiques. */
export function diagnostic(longueur: number, m: Mesure): Erreur {
  const pres = (x: number) => Math.abs(longueur - x) <= .25, BC = thales(m), MB = m.AB - m.AM;
  if (pres(MB * m.MN / m.AM)) return "morceau";      // MB au lieu de AB
  if (pres(m.MN + MB)) return "ajout";               // « + » au lieu de « × »
  if (pres(m.MN * m.AM / m.AB) || pres(m.AB * m.AM / m.MN)) return "inverse";
  return Math.abs(longueur - BC) <= 1.2 ? "presque" : "inconnue";
}
export const fr = (x: number, n: number) => x.toFixed(n).replace(".", ",").replace("-", "−");
/** « 4 », « 4,5 », « 2,64 » : sans zéros inutiles. */
export const court = (x: number) => String(arrondi(x, 2)).replace(".", ",");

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

// Toute la partie mathématique du jeu, sans affichage : tirage, mesures, verdict, diagnostic, calculatrice.

export interface Tirage { poulie: number; appareil: number } // hauteurs au-dessus du quai, en m
export interface Mesure { distance: number; angle: number; hauteur: number; cible: Cible }
export type Cible = "poulie" | "toit" | "autre";
export type Verdict = "court" | "bon" | "long";
export type Erreur = "hauteur-oubliee" | "autre-point" | "autre-rapport" | "arrondi" | "inconnue";

export const DIST_MIN = 10, DIST_MAX = 75, CABLE_MAX = 60;
/** La fiche se tire de 15 cm au plus ; au-delà de 40 cm en trop, le câble traîne par terre. */
export const JEU_COURT = .15, JEU_LONG = .4;

export const rad = (deg: number) => deg * Math.PI / 180;
export const deg = (r: number) => r * 180 / Math.PI;
export const arrondi = (x: number, n: number) => Math.round((x + Number.EPSILON) * 10 ** n) / 10 ** n;

/** Nouvelles mesures à chaque partie. */
export function tirer(hasard: () => number = Math.random): Tirage {
  return { poulie: arrondi(22 + hasard() * 8, 2), appareil: arrondi(1.45 + Math.floor(hasard() * 6) * .05, 2) };
}

/** Angle (en degrés) entre l'horizontale de l'appareil et la poulie. */
export const angleVers = (t: Tirage, distance: number) => deg(Math.atan((t.poulie - t.appareil) / distance));

/** Ce qu'un élève trouve avec ses mesures (déjà arrondies par les instruments). */
export function solution(m: Pick<Mesure, "distance" | "angle" | "hauteur">) {
  const cote = m.distance * Math.tan(rad(m.angle));
  return { cote, longueur: cote + m.hauteur };
}

export function verdict(longueur: number, t: Tirage): Verdict {
  const ecart = longueur - t.poulie;
  return ecart < -JEU_COURT - 1e-9 ? "court" : ecart > JEU_LONG + 1e-9 ? "long" : "bon";
}

/** D'où vient l'écart ? On compare la commande à ce que donnent les erreurs classiques sur les mesures notées. */
export function diagnostic(longueur: number, mesures: readonly Mesure[]): Erreur {
  const pres = (x: number, tol = .3) => Math.abs(longueur - x) <= tol;
  for (const m of [...mesures].reverse()) {
    const { cote, longueur: L } = solution(m);
    if (m.cible !== "poulie" && (pres(L) || pres(cote))) return "autre-point";
  }
  for (const m of [...mesures].reverse()) {
    const { cote, longueur: L } = solution(m), a = rad(m.angle), d = m.distance, h = m.hauteur;
    if (pres(cote)) return "hauteur-oubliee";
    if (Math.abs(longueur - L) <= 1) return "arrondi";
    for (const x of [d * Math.sin(a), d * Math.cos(a), d / Math.tan(a), d / Math.sin(a), d / Math.cos(a), d * Math.tan(m.angle)])
      if (pres(x) || pres(x + h)) return "autre-rapport";
  }
  return "inconnue";
}

/** « 29,6 », « 29.60 m » → 29.6 ; null si ce n'est pas un nombre positif. */
export function lireLongueur(texte: string): number | null {
  const t = texte.trim().replace(/\s*m(ètres?)?\.?$/i, "").replace(/\s/g, "").replace(",", ".");
  return /^\d{1,4}(\.\d{0,6})?$/.test(t) ? Number(t) : null;
}
export const fr = (x: number, n: number) => x.toFixed(n).replace(".", ",").replace("-", "−");

/* ── Calculatrice : en degrés, avec les notations de l'élève (×, ÷, virgule, tan(35), 40tan(35)) ── */
export function calculer(texte: string): number {
  const s = texte.replace(/\s/g, "").replace(/,/g, ".").replace(/×/g, "*").replace(/÷/g, "/").replace(/[−–]/g, "-").replace(/°/g, "");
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
      else if (i < s.length && /[\d(a-z]/.test(s[i]!)) v *= atome(); // produit sous-entendu
      else return v;
    }
  };
  const signe = (): number => { if (s[i] === "-") { i++; return -signe(); } if (s[i] === "+") { i++; return signe(); } return atome(); };
  const atome = (): number => {
    const nombre = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));
    if (nombre) { i += nombre[0].length; return Number(nombre[0]); }
    const f = /^(sin|cos|tan)/.exec(s.slice(i));
    if (f) {
      i += 3;
      const x = s[i] === "(" ? atome() : signe();
      if (f[0] === "tan" && Math.abs(Math.cos(rad(x))) < 1e-12) erreur();
      return f[0] === "sin" ? Math.sin(rad(x)) : f[0] === "cos" ? Math.cos(rad(x)) : Math.tan(rad(x));
    }
    if (s[i] === "(") { i++; const v = somme(); if (s[i] === ")") i++; else if (i < s.length) erreur(); return v; }
    return erreur();
  };
  const v = somme();
  if (i < s.length || !Number.isFinite(v)) erreur();
  return v;
}
/** Affichage d'un résultat : 8 chiffres utiles, sans zéros inutiles. */
export const afficher = (x: number) => String(Number(x.toPrecision(8))).replace(".", ",").replace("-", "−");

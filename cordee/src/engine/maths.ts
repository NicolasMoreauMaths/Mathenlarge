// Outils mathématiques généraux. Aucune valeur propre au jeu ici.

export function pgcd(a: number, b: number): number {
  while (b) { const t = a % b; a = b; b = t; }
  return a;
}

export function estPremier(n: number): boolean {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
  return true;
}

export function estCarre(n: number): boolean { const r = Math.round(Math.sqrt(n)); return r * r === n; }
export function estCube(n: number): boolean { const r = Math.round(Math.cbrt(n)); return r * r * r === n; }

export function diviseurs(n: number): number[] {
  const d: number[] = [];
  for (let i = 1; i <= n; i++) if (n % i === 0) d.push(i);
  return d;
}

/** Décomposition en facteurs premiers : 24 → [[2,3],[3,1]] */
export function facteurs(n: number): [number, number][] {
  const f: [number, number][] = [];
  for (let p = 2; n > 1; p++) {
    let e = 0;
    while (n % p === 0) { n /= p; e++; }
    if (e) f.push([p, e]);
  }
  return f;
}

const CHIFFRES_EXPOSANT = "⁰¹²³⁴⁵⁶⁷⁸⁹";
export function exposant(e: number): string {
  return String(e).split("").map((c) => CHIFFRES_EXPOSANT[+c]).join("");
}

/** 24 → « 2³ × 3 » */
export function ecritureFacteurs(n: number): string {
  if (n === 1) return "1";
  return facteurs(n).map(([p, e]) => p + (e > 1 ? exposant(e) : "")).join(" × ");
}

/** e tel que n = b^e (e ≥ 0), sinon −1 */
export function exposantDe(n: number, b: number): number {
  let e = 0, p = 1;
  while (p < n) { p *= b; e++; }
  return p === n ? e : -1;
}

/** Plus grande base b ≥ 2 dont tous les nombres sont des puissances (1 = b⁰ compris), sinon 0 */
export function basePuissance(ns: number[]): number {
  for (let b = Math.max(...ns); b >= 2; b--) if (ns.every((n) => exposantDe(n, b) >= 0)) return b;
  return 0;
}

/** Nombre affiché à la française : 1,5 — 12 — 2,25 */
export function fr(x: number): string { return String(Math.round(x * 100) / 100).replace(".", ","); }

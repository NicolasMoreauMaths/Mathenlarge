// Outils de calcul. Aucune valeur propre au jeu ici.

export function pgcd(a: number, b: number): number { return b ? pgcd(b, a % b) : Math.abs(a); }

export function estPremier(n: number): boolean {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
  return true;
}
/** Les facteurs premiers, dans l'ordre et répétés : 12 → [2, 2, 3] */
export function facteursPremiers(n: number): number[] {
  const f: number[] = [];
  for (let d = 2; n > 1;) if (n % d) d++; else { f.push(d); n /= d; }
  return f;
}
export function arrondi(x: number, decimales = 0): number { const k = 10 ** decimales; return Math.round(x * k) / k; }

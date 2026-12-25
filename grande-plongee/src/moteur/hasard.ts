/** Tirages au sort rejouables : une même graine donne la même plongée. */
export class Hasard {
  private e: number;
  constructor(graine: number) { this.e = graine >>> 0; }
  suivant(): number { let t = (this.e += 0x6d2b79f5); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  /** Entier de a à b, bornes comprises. */
  entier(a: number, b: number): number { return a + Math.floor(this.suivant() * (b - a + 1)); }
  sauf(a: number, b: number, non: number): number { let x: number; do x = this.entier(a, b); while (x === non); return x; }
  vrai(p = 0.5): boolean { return this.suivant() < p; }
  parmi<T>(l: readonly T[]): T { return l[Math.floor(this.suivant() * l.length)]!; }
  melange<T>(l: readonly T[]): T[] { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(this.suivant() * (i + 1)); [a[i], a[j]] = [a[j]!, a[i]!]; } return a; }
}

import type { ChargeOp, Predicate } from "../schemas/maths.ts";
import { minus } from "./format.ts";

export function isPrime(n: number): boolean {
  if (!Number.isInteger(n) || n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
}
export const isSquare = (n: number): boolean => n >= 0 && Number.isInteger(Math.sqrt(n));
/** Reste de la division euclidienne, toujours entre 0 et b − 1, même pour un nombre négatif. */
export const remainder = (n: number, b: number): number => ((n % b) + b) % b;
export const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

export function holds(p: Predicate, n: number): boolean {
  switch (p.type) {
    case "multiple": return n % p.of === 0;
    case "divisor": return n > 0 && p.of % n === 0;
    case "remainder": return remainder(n, p.by) === p.remainder;
    case "prime": return isPrime(n);
    case "square": return isSquare(n);
    case "equals": return n === p.value;
    case "greater": return n > p.than;
    case "less": return n < p.than;
  }
}

/** Ce qui est écrit sur le bloc : quelques signes, lisibles en plein saut. */
export function predicateLabel(p: Predicate): string {
  switch (p.type) {
    case "multiple": return `×${p.of}`;
    case "divisor": return `÷${p.of}`;
    case "remainder": return `${p.by}k${p.remainder ? `+${p.remainder}` : ""}`;
    case "prime": return "P";
    case "square": return "n²";
    case "equals": return `=${minus(p.value)}`;
    case "greater": return `>${minus(p.than)}`;
    case "less": return `<${minus(p.than)}`;
  }
}

/** Le même en toutes lettres : ce que le joueur lit à l'arrêt, sur un bloc ou un rayon. */
export function predicateWords(p: Predicate): string {
  switch (p.type) {
    case "multiple": return p.of === 2 ? "pair" : `multiple de ${p.of}`;
    case "divisor": return `divise ${p.of}`;
    case "remainder": return p.by === 2 ? (p.remainder ? "impair" : "pair") : p.remainder ? `reste ${p.remainder} par ${p.by}` : `multiple de ${p.by}`;
    case "prime": return "premier";
    case "square": return "carré";
    case "equals": return minus(p.value);
    case "greater": return `plus que ${minus(p.than)}`;
    case "less": return p.than === 0 ? "négatif" : `moins que ${minus(p.than)}`;
  }
}

export function applyOp(op: ChargeOp, n: number): number {
  switch (op.type) {
    case "add": return n + op.value;
    case "multiply": return n * op.value;
    case "square": return n * n;
    case "opposite": return n === 0 ? 0 : -n;
  }
}
export function opLabel(op: ChargeOp): string {
  switch (op.type) {
    case "add": return op.value > 0 ? `+${op.value}` : minus(op.value);
    case "multiply": return op.value > 0 ? `×${op.value}` : `×(${minus(op.value)})`;
    case "square": return "( )²";
    case "opposite": return "opp";
  }
}

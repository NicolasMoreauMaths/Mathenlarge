// Relit les égalités et les comparaisons écrites dans un texte (« 3/4 = 9/12 »,
// « 12 ÷ 3 × 5 = 20 cL », « 0,8 > 0,75 ») et signale celles qui sont fausses.

import { parseQuantity, same } from "../engine/math/quantity.ts";
import type { Quantity } from "../engine/math/quantity.ts";

const RELATION = /\s([=<>≈])\s/;
/** Ce qui sépare deux affirmations dans une phrase. */
const CLAUSES = /\s:\s|\s;\s|[.!?](?:\s|$)|,\s(?:(?:puis|car|donc|mais|et)\s)?|\s(?:donc|mais|et|car|puis|pas)\s/;

/** Retire les mots autour d'une écriture : « Le quart de 8 » reste illisible, « 1 + 3 = 4 parts » se lit. */
function readSide(side: string, x?: number): Quantity | null {
  const words = side.trim().split(/\s+/);
  for (let end = words.length; end > 0; end--) {
    const q = parseQuantity(words.slice(0, end).join(" "), x);
    if (q) return words.slice(end).every((w) => /^\p{L}/u.test(w)) ? q : null;
  }
  return null;
}

const equal = (a: Quantity, b: Quantity) =>
  a.dim === b.dim ? same(a.value, b.value) : (!a.dim || !b.dim) && same(a.raw, b.raw);

/** x : valeur de l'inconnue, pour relire aussi « 3x = 15 » ou « 2(x + 3) = 2x + 6 ». */
export function checkRelations(text: string, x?: number): { checked: number; wrong: string[]; unread: string[] } {
  const out = { checked: 0, wrong: [] as string[], unread: [] as string[] };
  for (const clause of text.split(CLAUSES)) {
    if (!RELATION.test(` ${clause} `)) continue;
    const parts = clause.split(RELATION);
    for (let i = 0; i + 2 < parts.length; i += 2) {
      const shown = `${parts[i]!.trim()} ${parts[i + 1]} ${parts[i + 2]!.trim()}`;
      const a = readSide(parts[i]!, x), b = readSide(parts[i + 2]!, x);
      if (!a || !b) { out.unread.push(shown); continue; }
      out.checked++;
      const op = parts[i + 1];
      const right = op === "=" ? equal(a, b)
        : op === "≈" ? Math.abs(a.value - b.value) <= 0.05 * Math.abs(b.value)
        : a.dim === b.dim && !equal(a, b) && (op === "<" ? a.value < b.value : a.value > b.value);
      if (!right) out.wrong.push(shown);
    }
  }
  return out;
}

/** Vrai si le texte contient la valeur attendue (telle quelle, ou dans son unité). */
export function mentions(text: string, expected: number): boolean {
  const found = text.match(/(?<![\d,/])[−(]?(?:\d{1,3}(?:[ \u00A0\u202F]\d{3})+(?!\d)|\d+)(?:,\d+)?(?:\/\d+)?/g) ?? [];
  return found.some((s) => { const q = parseQuantity(s.replace("(", "")); return q !== null && same(q.value, expected); });
}

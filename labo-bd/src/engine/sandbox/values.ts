// Les valeurs manipulées par les blocs, avec les mêmes conversions que Scratch.
import { plainText, readNumber } from "../../content/text.ts";

export type Value = number | string | boolean;

/** Efface les poussières de calcul des ordinateurs : 0,1 + 0,2 donne bien 0,3. */
export const tidy = (x: number): number => Math.round(x * 1e9) / 1e9 + 0;

/** Un texte qui n'est pas un nombre compte pour 0. */
export const toNumber = (v: Value): number => (typeof v === "boolean" ? Number(v) : readNumber(v) ?? 0);

/** Ce qui s'écrit dans une bulle : virgule décimale, « vrai » et « faux ». */
export const toText = (v: Value): string => (typeof v === "boolean" ? (v ? "vrai" : "faux") : typeof v === "number" ? String(v).replace(".", ",") : v);

/** Négatif, nul ou positif, comme pour ranger dans l'ordre. Deux nombres se comparent en nombres, le reste comme dans un dictionnaire. */
export function compare(a: Value, b: Value): number {
  const x = typeof a === "boolean" ? undefined : readNumber(a), y = typeof b === "boolean" ? undefined : readNumber(b);
  if (x !== undefined && y !== undefined) return x - y;
  const s = plainText(toText(a)), t = plainText(toText(b));
  return s < t ? -1 : s > t ? 1 : 0;
}
export const same = (a: Value, b: Value): boolean => compare(a, b) === 0;

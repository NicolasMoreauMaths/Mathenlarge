/** « Toc, toc ! » et « TOC TOC » se valent : ni les majuscules, ni les accents, ni la ponctuation ne comptent. */
export const plainText = (s: string | number) =>
  String(s).normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/** Le nombre écrit (« 3,5 » ou « 3.5 »), ou `undefined` si ce n'en est pas un. */
export function readNumber(v: string | number): number | undefined {
  if (typeof v === "number") return Number.isFinite(v) ? v : undefined;
  const t = v.trim().replace(",", ".").replace("−", "-");
  return /^-?(\d+(\.\d*)?|\.\d+)$/.test(t) ? Number(t) : undefined;
}

/** Même valeur ? Deux nombres se comparent en nombres (−5 n'est pas 5), le reste sans majuscules, accents, espaces ni ponctuation. */
export function sameAnswer(a: string | number, b: string | number): boolean {
  const x = readNumber(a), y = readNumber(b);
  if (x !== undefined && y !== undefined) return x === y;
  return plainText(a).replace(/ /g, "") === plainText(b).replace(/ /g, "");
}

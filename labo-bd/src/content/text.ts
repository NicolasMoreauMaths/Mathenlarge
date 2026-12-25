/** « Toc, toc ! » et « TOC TOC » se valent : ni les majuscules, ni les accents, ni la ponctuation ne comptent. */
export const plainText = (s: string | number) =>
  String(s).normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
export const sameAnswer = (a: string | number, b: string | number) => plainText(a).replace(/ /g, "") === plainText(b).replace(/ /g, "");

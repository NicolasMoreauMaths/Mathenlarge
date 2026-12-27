// Découpage et contrôle des écritures LaTeX (sans affichage).

import katex from "katex";
import type { Dossier } from "../schemas/dossiers.ts";

export type Piece = { math: boolean; value: string };

/** « Calcule $\dfrac{1}{2}$. » → texte, maths, texte. */
export function splitRich(text: string): Piece[] {
  return text.split("$").map((value, i) => ({ math: i % 2 === 1, value })).filter((p) => p.value !== "");
}

/**
 * Sépare les \text{…} de premier niveau du reste : la page les affiche comme du
 * texte ordinaire, qui passe à la ligne sur petit écran (KaTeX ne le coupe pas).
 */
export function splitLatexText(tex: string): Piece[] {
  const out: Piece[] = [];
  let depth = 0, from = 0;
  for (let i = 0; i < tex.length; i++) {
    if (depth === 0 && tex.startsWith("\\text{", i)) {
      let end = i + 6;
      for (let open = 1; end < tex.length; end++) {
        if (tex[end] === "{") open++;
        else if (tex[end] === "}" && --open === 0) break;
      }
      out.push({ math: true, value: tex.slice(from, i) }, { math: false, value: tex.slice(i + 6, end).replace(/\\([%€_&#])/g, "$1") });
      from = end + 1;
      i = end;
    } else if (tex[i] === "\\") i++;
    else if (tex[i] === "{") depth++;
    else if (tex[i] === "}") depth--;
  }
  out.push({ math: true, value: tex.slice(from) });
  return out.filter((p) => p.value.trim() !== "");
}

/** Toutes les écritures LaTeX d'un dossier. */
export const latexPieces = (d: Dossier): string[] => [
  ...[d.prompt, d.explanation].flatMap((t) => splitRich(t).filter((p) => p.math).map((p) => p.value)),
  ...d.lines.flatMap((l) => [l.op_left, l.op_right].filter((op) => op !== undefined)),
  ...d.lines.flatMap((l) => (l.math_latex ? [l.math_latex, ...splitLatexText(l.math_latex).filter((p) => p.math).map((p) => p.value)] : [])),
];

/** null si KaTeX sait l'afficher, sinon la raison. */
export function latexProblem(tex: string): string | null {
  try {
    katex.renderToString(tex, { throwOnError: true, strict: "ignore" });
    return null;
  } catch (e) {
    return (e as Error).message.replace(/^KaTeX parse error: /, "");
  }
}

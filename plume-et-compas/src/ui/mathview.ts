// Affichage des écritures mathématiques des banques ($3/4 + x^2$) en HTML :
// fractions empilées, exposants, racines, signes × ÷ −. Aucun contenu ici :
// on ne fait que dessiner ce que l'analyseur (engine/math/expr.ts) a lu.

import { parseRelation } from "../engine/math/expr.ts";
import type { Node } from "../engine/math/expr.ts";
import { splitMathText } from "../engine/math/text.ts";
import { esc } from "./dom.ts";

const numText = (raw: string): string => esc(raw.replace(".", ",").replace(/ /g, "\u202f"));
/** Des parenthèses autour d'une fraction empilée sont inutiles (sauf sous un exposant). */
const bare = (n: Node): Node => (n.k === "group" && n.a.k === "div" && n.a.sym === "/" ? n.a : n);
const inner = (n: Node): Node => (n.k === "group" ? n.a : n);

function nodeHtml(n: Node): string {
  switch (n.k) {
    case "num": return numText(n.raw);
    case "var": return `<i>${esc(n.name)}</i>`;
    case "pi": return "π";
    case "hole": return '<span class="m-hole">?</span>';
    case "neg": return `−${nodeHtml(bare(n.a))}`;
    case "group": return `(${nodeHtml(n.a)})`;
    case "sqrt": return `<span class="m-sqrt">√<span class="m-rad">${nodeHtml(inner(n.a))}</span></span>`;
    case "percent": return `${nodeHtml(n.a)}\u00a0%`;
    case "add": return `${nodeHtml(bare(n.a))} + ${nodeHtml(bare(n.b))}`;
    case "sub": return `${nodeHtml(bare(n.a))} − ${nodeHtml(bare(n.b))}`;
    case "pow": return `${nodeHtml(n.a)}<sup>${nodeHtml(inner(n.b))}</sup>`;
    case "mul": return n.implicit ? `${nodeHtml(bare(n.a))}${nodeHtml(bare(n.b))}` : `${nodeHtml(bare(n.a))} × ${nodeHtml(bare(n.b))}`;
    case "div":
      return n.sym === "/"
        ? `<span class="m-frac"><span>${nodeHtml(inner(n.a))}</span><span>${nodeHtml(inner(n.b))}</span></span>`
        : `${nodeHtml(bare(n.a))} ÷ ${nodeHtml(bare(n.b))}`;
  }
}

/** Une écriture mathématique seule (sans les $). Si elle est illisible, on l'affiche telle quelle. */
export function exprHtml(src: string): string {
  try {
    const rel = parseRelation(src);
    let out = nodeHtml(bare(rel.parts[0]!));
    rel.ops.forEach((op, i) => { out += ` ${esc(op)} ${nodeHtml(bare(rel.parts[i + 1]!))}`; });
    return `<span class="m">${out}</span>`;
  } catch {
    return `<span class="m">${esc(src.replace(/\*/g, "×").replace(/-/g, "−"))}</span>`;
  }
}

/** Un texte de banque : phrases avec des maths entre $…$. */
export function mathText(text: string): string {
  return splitMathText(text).map((s) => (s.kind === "math" ? exprHtml(s.value) : esc(s.value))).join("");
}

/** Une réponse (nombre, fraction, expression ou texte de QCM) telle qu'on la montre à l'élève. */
export function answerHtml(answer: string | number, type: string): string {
  const s = String(answer);
  return type === "qcm" ? mathText(s) : exprHtml(s);
}

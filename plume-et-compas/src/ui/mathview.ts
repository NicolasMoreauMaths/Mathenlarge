// Affichage des écritures mathématiques des banques ($3/4 + x^2$) en HTML :
// fractions empilées, exposants, racines, signes × ÷ −. Aucun contenu ici :
// on ne fait que dessiner ce que l'analyseur (engine/math/expr.ts) a lu.

import { parseRelation, tryParseDraft } from "../engine/math/expr.ts";
import type { Node } from "../engine/math/expr.ts";
import { splitMathText } from "../engine/math/text.ts";
import { esc, icon } from "./dom.ts";

const numText = (raw: string): string => esc(raw.replace(".", ",").replace(/ /g, "\u202f"));
/** Des parenthèses autour d'une fraction empilée sont inutiles (sauf sous un exposant). */
const bare = (n: Node): Node => (n.k === "group" && !n.open && n.a.k === "div" && n.a.sym === "/" ? n.a : n);
const inner = (n: Node): Node => (n.k === "group" && !n.open ? n.a : n);

function nodeHtml(n: Node): string {
  switch (n.k) {
    case "num": return numText(n.raw);
    case "var": return `<i>${esc(n.name)}</i>`;
    case "pi": return "π";
    case "hole": return n.raw === "" ? '<span class="m-next"></span>' : '<span class="m-hole">?</span>';
    case "neg": return `−${nodeHtml(bare(n.a))}`;
    case "group": return `(${nodeHtml(n.a)}${n.open ? "" : ")"}`;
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
    return rawHtml(src);
  }
}

/** Une écriture illisible (« 3x)2 ») : signe par signe, mais avec les lettres et les exposants des maths. */
const rawHtml = (src: string): string =>
  `<span class="m">${esc(src.replace(/\*/g, "×").replace(/-/g, "−")).replace(/&[a-z#0-9]+;|[A-Za-z]/g, (c) => (c.length > 1 ? c : `<i>${c}</i>`)).replace(/²/g, "<sup>2</sup>").replace(/\^(\d+)/g, "<sup>$1</sup>")}</span>`;

/** Ce que l'élève est en train de taper : mis en forme à chaque touche, même inachevé. */
export function draftHtml(src: string): string {
  const n = tryParseDraft(src);
  return n ? `<span class="m">${nodeHtml(bare(n))}</span>` : rawHtml(src);
}

/** Pas de retour à la ligne avant « ; : ? ! € % », ni à l'intérieur des guillemets. */
export const tidy = (s: string): string => s.replace(/ (?=[;:!?»€%])/g, "\u00a0").replace(/« /g, "«\u00a0");
/** La même chose dans tout un fichier de textes (les identifiants n'ont pas d'espace : ils ne changent pas). */
export function tidyAll<T>(x: T): T {
  if (typeof x === "string") return tidy(x) as T;
  if (Array.isArray(x)) return x.map(tidyAll) as T;
  if (x && typeof x === "object") return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, tidyAll(v)])) as T;
  return x;
}

/** Un texte de banque : phrases avec des maths entre $…$ (un nombre ne quitte pas son unité). */
export function mathText(text: string): string {
  const glue = (s: string) => tidy(s).replace(/(\d) (?=(?:[kcm]?m[²³]?|[mk]?g|[cm]?L|h|min|°C)(?![a-zà-ÿ]))/g, "$1\u00a0");
  // :card-gomme: → la petite icône (énigmes à dessins)
  const drawn = (html: string) => html.replace(/:((?:card|supply|relic)-[a-z-]+):/g, (_, name: string) => icon(name, "in-text"));
  return splitMathText(text).map((s) => (s.kind === "math" ? exprHtml(s.value) : drawn(esc(glue(s.value))))).join("");
}

/** Un petit tableau (première colonne = titres des lignes, sauf s'il ne contient que des nombres). */
export function tableHtml(rows: string[][]): string {
  const titled = rows.some((r) => /[a-zà-ÿ]/i.test(r[0]!.replace(/\$[^$]*\$/g, "")));
  const cell = (c: string, i: number) => (i === 0 && titled ? `<th scope="row">${mathText(c)}</th>` : c === "?" ? '<td class="hole">?</td>' : `<td>${mathText(c.replace(/^-/, "−"))}</td>`);
  return `<div class="q-table"><table>${rows.map((r) => `<tr>${r.map(cell).join("")}</tr>`).join("")}</table></div>`;
}

/** Les papiers d'une énigme à code. */
const cluesHtml = (clues: { title?: string | undefined; text: string }[]): string =>
  `<ul class="clues">${clues.map((c) => `<li>${c.title ? `<b>${esc(tidy(c.title))}</b>` : ""}<span>${mathText(c.text)}</span></li>`).join("")}</ul>`;

/** Ce qui se lit avec l'énoncé : texte, tableau, emplacement de la figure (dessinée ensuite par ui/figure.ts). */
export function promptHtml(ex: { prompt: string; clues?: { title?: string | undefined; text: string }[] | undefined; table?: string[][] | undefined; figure?: unknown }, figure = true): string {
  return `<p>${mathText(ex.prompt)}</p>${ex.clues ? cluesHtml(ex.clues) : ""}${ex.table ? tableHtml(ex.table) : ""}${ex.figure && figure ? "<div data-figure></div>" : ""}`;
}

/** Une réponse (nombre, fraction, expression ou texte de QCM) telle qu'on la montre à l'élève. */
export function answerHtml(answer: string | number, type: string): string {
  const s = String(answer);
  if (type === "code") return `<span class="code-shown">${[...s].map((c) => `<i>${c}</i>`).join("")}</span>`;
  if (type === "figure") return s.includes(";") ? `(${s.split(";").map((x) => exprHtml(x.trim())).join(" ; ")})` : /^-?[\d.,/]+$/.test(s) ? exprHtml(s) : mathText(s);
  return type === "qcm" ? mathText(s) : exprHtml(s);
}

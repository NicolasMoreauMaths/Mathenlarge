// Prépare les Starters pour le quiz en direct : ../starters/<niveau>.json et .css
//   node quiz-direct/atelier/starters.ts      (Node 22.18 ou plus ; à relancer quand un Starter change, puis essais.ts)
// Source : les pages <niveau>lestarterfinal.html elles-mêmes, lues ici. La Grande Plongée ne sert que pour la façon de répondre.
// Une question à choix dans la page garde ses choix. Sinon elle se répond avec des cases, un nombre, une fraction ou des nombres à toucher,
// et, quand la réponse est un mot ou une expression, avec les propositions de la Grande Plongée ou celles de propositions.mjs.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { PAGES, lire } from "../../grande-plongee/atelier/extraire.ts";
import { NIVEAUX } from "../../grande-plongee/src/contenu/niveaux.ts";
import { preparer } from "../../grande-plongee/src/moteur/questions.ts";
import { forme } from "../../grande-plongee/src/moteur/forme.ts";
import { EXPRESSIONS } from "./propositions.mjs";
import { enClasse } from "./starters-classe.mjs";

const ICI = dirname(fileURLToPath(import.meta.url)), PLONGEE = join(ICI, "../../grande-plongee/src"), SORTIE = join(ICI, "../starters");
const FR = (s: string) => s.replace(".", ",").replace(/\s/g, "");
const maths = (s: string) => (/^\$|^<|^une /.test(s) ? s : `$${s.replace(/(\d),(\d)/g, "$1{,}$2")}$`);
const nombre = /^-?\d+(?:[.,]\d+)?$/, frac = /^(-?\d+)\/(\d+)$/;
/** L'ordre des propositions a un sens : on ne les mélange pas. */
const suite = (l: string[]) => /^(vrai|faux|oui|non)$/i.test(l[0]!) || l.every((x) => /^((figure|carré|triangle|point|courbe|droite)\s*)?(n°\s*)?\$?[A-F1-9]\$?$/i.test(x.replace(/&nbsp;/g, " ").trim())) || l.every((x) => /^\$?\s*(\\?[<>=]|\\lt|\\gt)\s*\$?$/.test(x));

/** L'unité écrite après la réponse dans la correction : l'élève n'a qu'à donner le nombre. */
function unite(a: string, v: string): string {
  const n = a.replace(/&nbsp;|\\[,;]|\\ /g, " ").replace(/<\/?span[^>]*>/g, "").replace(/\\text\{\s*([^}]*?)\s*\}/g, "$1").replace(/\^\{?2\}?/g, "²").replace(/\^\{?3\}?/g, "³").replace(/\{,\}/g, ",");
  const g = n.match(/\\boldsymbol\{([^{}]*)\}\s*\$?\s*(km\/h|m\/s|km²|km|cm²|cm³|cm|mm²|mm³|mm|dm²|dm³|dm|m²|m³|min|kg|mg|hL|cL|mL|dL|L|€|°|\\%|%|h|s|g|m)(?![\wéèà²³])/), h = n.match(/\\boldsymbol\{\s*(-?[\d ]+(?:,\d+)?)\s*(km\/h|m\/s|km²|km|cm²|cm³|cm|mm²|mm³|mm|dm²|dm³|dm|m²|m³|min|kg|hL|cL|mL|dL|L|€|°|\\%|%|h|s|g|m)\s*\}/), m = g ?? h;
  if (!m || FR(m[1]!.replace(/\s/g, "")) !== v) return ""; return m[2]!.replace("\\", "");
}
export function convertir(P: any, adaptee: any, n: number, N: any): any {
  let q = P.qcm ? P : preparer(adaptee, n, N, undefined as any, false);
  // l'énoncé de la page, sauf quand la réponse attendue a été précisée (« quelle proportion » → « quel pourcentage »)
  const memeReponse = !q.modele && JSON.stringify(adaptee.rep) === JSON.stringify(P.rep), page = q === P || memeReponse;
  let e = page ? P.e : q.e; const f = page ? P.f : q.f, a = page ? P.a : q.a;
  if (!page || !/<br>\s*<small>\s*\(Séparer/i.test(e)) e = e; else e = e.replace(/<br>\s*<small>\s*\(Séparer[\s\S]*?<\/small>/i, "");
  const s: any = { id: P.id, t: P.t, e, a }; if (f) s.f = f; if (P.fc && P.fc !== f) s.fc = P.fc; if (P.wide) s.l = 1; if (P.d) s.d = P.d; const aide = N.aides[P.id]; if (aide) s.i = aide;
  const X = (EXPRESSIONS as any)[P.id];
  if (X?.page) { s.e = P.e; s.a = P.a; }
  if (X && (X.page || !q.qcm)) { s.r = { k: "qcm", c: X.map((x: any, i: number) => (i ? { t: maths(x[0]), w: x[1] } : { t: maths(x), ok: 1 })) }; return s; }
  if (q.qcm) { s.r = { k: "qcm", c: q.qcm.map((c: any) => (c.correct ? { t: c.text, ok: 1 } : { t: c.text })) }; if (q.ordre || suite(q.qcm.map((c: any) => c.text))) s.r.fixe = 1; return s; }
  const F: any = forme(q);
  if (F?.t === "coche") { s.r = { k: "coche", v: F.valeurs, j: F.juste.map(Number).sort((x: number, y: number) => x - y).map(String), col: F.col, quoi: F.quoi }; return s; }
  if (F?.t === "facteurs") {
    const l = F.juste.map(Number), g = (x: number[]) => `$${x.join(" \\times ")}$`, c: any[] = [{ t: g(l), ok: 1 }], N0 = F.nombre, vus = new Set([g(l)]);
    const met = (x: number[], w: string) => { const t = g(x); if (!vus.has(t) && c.length < 4) { vus.add(t); c.push({ t, w }); } };
    met([l[0] * l[1], ...l.slice(2)], `Le produit est juste, mais ${l[0] * l[1]} n’est pas un nombre premier.`); met([l[0], l.slice(1).reduce((u: number, v: number) => u * v)], `Le produit est juste, mais ${l.slice(1).reduce((u: number, v: number) => u * v)} n’est pas un nombre premier.`);
    met([...l.slice(0, -1), l.at(-1)! + 1].sort((u, v) => u - v), `Refais le produit : il ne donne pas ${N0}.`); met([...new Set(l)] as number[], `Refais le produit : il ne donne pas ${N0}.`); met([...l.slice(0, -1), l.at(-1)! + 2], `Refais le produit : il ne donne pas ${N0}.`);
    s.r = { k: "qcm", c }; return s;
  }
  if (F?.tuiles) {
    const dansA = [...String(P.a).matchAll(/\\dfrac\s*\{([A-Z]{2})\}\s*\{([A-Z]{2})\}/g)].flatMap((m) => [m[1]!, m[2]!]), lus = F.juste.length === 6 && dansA.length === 6 ? dansA : String(P.rep[0]).toUpperCase().match(/[A-Z]{2}/g)!, j = lus.length >= F.juste.length ? lus.slice(0, F.juste.length) : F.juste as string[]; // les longueurs de la page
    if (j.length === 3) { const m = (x: string[]) => `$${x[0]}^2 = ${x[1]}^2 + ${x[2]}^2$`; s.r = { k: "qcm", c: [{ t: m(j), ok: 1 }, { t: m([j[1]!, j[0]!, j[2]!]), w: "Le carré tout seul est celui de l’hypoténuse, en face de l’angle droit." }, { t: m([j[2]!, j[0]!, j[1]!]), w: "Le carré tout seul est celui de l’hypoténuse, en face de l’angle droit." }, { t: `$${j[0]} = ${j[1]} + ${j[2]}$`, w: "L’égalité de Pythagore porte sur les carrés des longueurs." }] }; }
    else { const m = (x: string[]) => `$\\dfrac{${x[0]}}{${x[1]}} = \\dfrac{${x[2]}}{${x[3]}} = \\dfrac{${x[4]}}{${x[5]}}$`; s.r = { k: "qcm", c: [{ t: m(j), ok: 1 }, { t: m([j[0]!, j[1]!, j[3]!, j[2]!, j[4]!, j[5]!]), w: "Dans chaque quotient, la longueur du même triangle est toujours en haut." }, { t: m([j[0]!, j[3]!, j[2]!, j[1]!, j[4]!, j[5]!]), w: "Chaque quotient compare deux côtés qui se correspondent." }, { t: m([j[0]!, j[1]!, j[2]!, j[3]!, j[5]!, j[4]!]), w: "Dans chaque quotient, la longueur du même triangle est toujours en haut." }] }; }
    return s;
  }
  if (F) {
    s.r = { k: "cases", h: F.html.split("$").map((x: string, i: number) => (i % 2 ? x : x.replace(/\{(\d)\}/g, "[[$1]]"))).join("$"), j: F.juste }; if (F.moins) s.r.m = 1; if (F.virgule) s.r.v = 1; if (F.libre) s.r.libre = 1;
    if (F.html === "{0} $\\times$ {1}") s.r.produit = Number(P.rep[0].match(/\d+/g).reduce((u: number, v: string) => u * Number(v), 1));
    if (/^\{0\} \$\+\$/.test(F.html)) s.r.mixte = 1; return s;
  }
  const rep: string[] = q.rep.map(FR), r0 = rep[0]!.replace("%", ""), fr = r0.match(frac);
  if (fr) { s.r = { k: "fr", j: [fr[1], fr[2]] }; if (q.exact || /simplifi|irréductible/i.test(e)) s.r.strict = 1; if (/fraction décimale/i.test(e.replace(/<[^>]*>/g, ""))) s.r.decimale = 1; return s; }
  if (!nombre.test(r0)) throw new Error(`réponse non prévue : ${P.id} ${JSON.stringify(q.rep)}`);
  s.r = { k: "nb", j: r0 }; if (q.avant) s.r.av = q.avant; const u = q.apres ?? unite(a, r0); if (u && !/pourcentage.*\?|en %|\(en/.test("")) s.r.u = u;
  const v = [...new Set(rep.map((x) => x.replace("%", "")).filter((x) => nombre.test(x)).map((x) => Number(x.replace(",", "."))))]; if (P.entre) s.r.entre = P.entre.map((x: any) => Number(String(x).replace(",", "."))); else if (v.length > 1) s.r.ou = v.map((x) => String(x).replace(".", ","));
  return s;
}
export const numero = (s: string) => Number(String(s).match(/\d+/)![0]);
export function niveau(n: string) {
  const N: any = NIVEAUX[n], copie = JSON.parse(readFileSync(join(PLONGEE, "contenu", `${n}.json`), "utf8")), pages = lire(PAGES[n]!).starters.sort((a, b) => numero(a.numero) - numero(b.numero));
  return pages.map((s, i) => ({ n: numero(s.numero), q: s.questions.map((q: any, j: number) => {
    const projetee = enClasse(n, numero(s.numero), j + 1); if (projetee) return projetee;
    // la question de la page, avec seulement ce que la Grande Plongée a changé (sa copie peut dater d'avant une correction de la page)
    const b = copie[i].questions[j], ad = N.starters[i].questions[j], P = { ...q, id: b.id }, plus: any = {};
    for (const k of Object.keys(ad)) if (typeof ad[k] === "function" || JSON.stringify(ad[k]) !== JSON.stringify(b[k])) plus[k] = ad[k];
    return convertir(P, { ...P, ...plus }, numero(s.numero), N);
  }) }));
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  mkdirSync(SORTIE, { recursive: true });
  for (const n of ["6e", "5e", "4e", "3e", "2nde", "1ere", "1erespe"]) {
    const d = niveau(n); writeFileSync(join(SORTIE, `${n}.json`), JSON.stringify(d).replace(/([:\s.\d])rem(?=[;\s\\"'])/g, (m, a) => (/\d/.test(a) ? `${a}em` : m)));
    const css = readFileSync(join(PLONGEE, "contenu", `${n}-figures.css`), "utf8").replace(/\/\*[\s\S]*?\*\//, "").replace(/\.fiche/g, ".enonce-q").replace(/(\d)rem\b/g, "$1em"); // tout grossit avec l'énoncé
    writeFileSync(join(SORTIE, `${n}.css`), `/* Fichier fabriqué par atelier/starters.ts : styles des figures des Starters. */\n${css.trim()}\n`);
    const k: Record<string, number> = {}; for (const s of d) for (const q of s.q) k[q.r.k] = (k[q.r.k] || 0) + 1; console.log(`✓ ${n} : ${d.length} Starters, ${d.reduce((t: number, s: any) => t + s.q.length, 0)} questions`, k);
  }
}

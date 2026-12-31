// node quiz-direct/tests/starters.test.ts  → tous les Starters de tous les niveaux, comparés aux pages d'origine.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { PAGES, lire } from "../../grande-plongee/atelier/extraire.ts";
import { NIVEAUX } from "../../grande-plongee/src/contenu/niveaux.ts";
import { preparer } from "../../grande-plongee/src/moteur/questions.ts";
import { forme } from "../../grande-plongee/src/moteur/forme.ts";
import { EXPRESSIONS } from "../atelier/propositions.mjs";
import { enClasse } from "../atelier/starters-classe.mjs";
import { estJuste } from "../../grande-plongee/src/moteur/correction.ts";
const ICI = dirname(fileURLToPath(import.meta.url)), require = createRequire(import.meta.url), J = require("../juger.js"), katex = require("../../katex/katex.min.js");
console.warn = () => {};
const pbs: string[] = []; const non = (id: string, m: string) => pbs.push(`${id} : ${m}`);
// valeur d'une expression LaTeX simple, pour comparer deux écritures en plusieurs points
function valeur(t: string, x: number): number | undefined {
  let s = t.replace(/^\$|\$$/g, "").replace(/\\left|\\right/g, "").replace(/^.*=/, "").replace(/\{,\}/g, "."); for (let i = 0; i < 4; i++) s = s.replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, "(($1)/($2))");
  s = s.replace(/\\times/g, "*").replace(/\^\{?(\d)\}?/g, "**$1").replace(/\s/g, ""); s = s.replace(/(\d|\)|[a-zA-Z])(?=[a-zA-Z(])/g, "$1*").replace(/\)(?=\d)/g, ")*").replace(/([a-zA-Z])(?=\d)/g, "$1*").replace(/(^|[(+])-(\(?[\d.a-zA-Z*]+(?:\*\*\d)?)/g, "$1(0-1)*$2");
  s = s.replace(/[a-zA-Z]/g, (l) => `(${x + (l.charCodeAt(0) % 17) * .37})`); if (/[^\d.()+*/-]/.test(s)) return undefined; try { const v = Function(`return ${s}`)(); return typeof v === "number" ? v : undefined; } catch { return undefined; }
}
const memes = (a: string, b: string) => { const l = [1.3, 2.7, -.6].map((x) => [valeur(a, x), valeur(b, x)]); if (l.some(([u, v]) => u === undefined || v === undefined)) return undefined; return l.every(([u, v]) => Math.abs(u! - v!) < 1e-6 * (1 + Math.abs(u!))); };
const rendre = (id: string, h: string) => { for (const m of h.replace(/\$\$/g, "$").matchAll(/\$([^$]+)\$/g)) try { katex.renderToString(m[1]!.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&"), { throwOnError: true, strict: false }); } catch (e: any) { non(id, "KaTeX : " + e.message.slice(0, 90)); } };
const no = (s: string) => Number(String(s).match(/\d+/)?.[0]);
let nQ = 0, nX = 0, nExpr = 0, nJuge = 0, nAutres = 0, nAdapt = 0; const avoir: string[] = [], avertir: string[] = []; const inconnues: string[] = [];
for (const [niv, page] of Object.entries(PAGES)) {
  const origine = lire(page).starters.sort((a, b) => no(a.numero) - no(b.numero)), D = JSON.parse(readFileSync(join(ICI, "../starters", `${niv}.json`), "utf8")), N: any = (NIVEAUX as any)[niv];
  if (D.length !== 32 || origine.length !== 32) non(niv, `${D.length} Starters au lieu de ${origine.length}`);
  D.forEach((S: any, i: number) => {
    const O = origine[i]!; if (S.n !== no(O.numero)) non(`${niv}-${S.n}`, "numéro"); if (S.q.length !== O.questions.length) non(`${niv}-${S.n}`, `${S.q.length} questions, ${O.questions.length} dans la page`);
    S.q.forEach((q: any, j: number) => {
      const C: any = enClasse(niv, S.n, j + 1);
      if (C) { // question de la page projetée : la réponse attendue est celle, en gras, de sa correction
        nQ++; const net = (t: string) => t.replace(/[\s${}]|\\text|cm/g, ""), gras = net([...C.a.matchAll(/\\boldsymbol\{((?:[^{}]|\{[^{}]*\})*)\}/g)].at(-1)![1]!), ok = q.r.c?.filter((c: any) => c.ok);
        if (gras !== net(q.r.k === "nb" ? q.r.j : ok[0].t)) non(q.id, `réponse ${q.r.j ?? ok[0].t}, correction ${gras}`); if (q.r.k === "nb" && !J.juste(q, q.r.j)) non(q.id, "bonne réponse refusée");
        if (q.r.c && (ok.length !== 1 || new Set(q.r.c.map((c: any) => c.t)).size !== 4 || q.r.c.some((c: any) => !c.ok && !c.w))) non(q.id, "choix"); for (const t of [q.e, q.a, ...(q.r.c ?? []).flatMap((c: any) => [c.t, c.w ?? ""])]) rendre(q.id, t); return;
      }
      nQ++; const P: any = O.questions[j], r = q.r, id = q.id; if (P.fig && !q.f && !q.fc) non(id, "figure perdue"); rendre(id, q.e); rendre(id, q.a); if (!q.a) non(id, "pas de correction");
      if (/undefined|\[object/.test(JSON.stringify(q))) non(id, "undefined"); const adaptee = N.starters[i].questions[j], sig: any = preparer(adaptee, S.n, N, undefined as any, false), sigF: any = forme(sig);
      if (r.k === "qcm") {
        const ok = r.c.filter((c: any) => c.ok); if (ok.length !== 1) non(id, `${ok.length} bonnes réponses`); if (r.c.length < 2 || r.c.length > 5) non(id, `${r.c.length} choix`);
        const T = r.c.map((c: any) => c.t.replace(/\s|&nbsp;/g, "")); if (new Set(T).size !== T.length) non(id, "deux choix identiques " + T); r.c.forEach((c: any) => rendre(id, c.t));
        if (P.qcm) { if (P.qcm.find((c: any) => c.correct).text !== ok[0].t) non(id, "bonne réponse différente de la page"); if (P.qcm.length !== r.c.length) non(id, "choix perdus"); }
        else if (EXPRESSIONS[id] && !EXPRESSIONS[id].page) { // expression : la bonne est acceptée par le correcteur du Starter, les autres refusées
          nExpr++; const brut = (t: string) => t.replace(/^\$|\$$/g, "").replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, (_, a, b) => `${/[+-]/.test(a) ? `(${a})` : a}/${b}`).replace(/\\times/g, "*").replace(/\\left|\\right|\\/g, "").replace(/\{,\}/g, ",").replace(/\s/g, "");
          const essais = (t: string) => { const b = brut(t); return [b, b.replace(/^.*=/, "")]; }, vrai = (t: string) => essais(t).some((b) => estJuste(sig, b)) || P.rep.some((x: string) => memes(t, `$${x}$`) === true);
          if (!vrai(ok[0].t)) non(id, `bonne réponse refusée : ${ok[0].t} / ${P.rep}`);
          for (const c of r.c) if (!c.ok) { nX++; if (!c.w) non(id, "mauvaise réponse sans raison"); if (vrai(c.t)) non(id, `mauvaise réponse acceptée : ${c.t}`); const m = memes(c.t, ok[0].t); if (m) non(id, `mauvaise réponse égale à la bonne : ${c.t}`); if (m === undefined) inconnues.push(id + " " + c.t + " / " + ok[0].t); }
        }
        else if (!sig.qcm && !EXPRESSIONS[id]) { // produits de facteurs premiers, égalités de longueurs
          const b = (t: string) => t.replace(/^\$|\$$/g, "").replace(/\\dfrac\{([^{}]*)\}\{([^{}]*)\}/g, "$1/$2").replace(/\\times/g, "×").replace(/\s/g, ""), oui = (t: string) => estJuste({ ...sig, rep: P.rep, juge: undefined }, b(t)); nAutres++;
          const frs = (t: string) => [...t.matchAll(/\\dfrac\s*\{([A-Z]{2})\}\s*\{([A-Z]{2})\}/g)].map((m) => m[1]! + m[2]!).sort().join(); // Thalès : on compare à la correction affichée
          if (/dfrac/.test(ok[0].t)) { if (frs(ok[0].t) !== frs(P.a)) non(id, "égalité différente de la correction"); if (!oui(ok[0].t)) avertir.push(`${id} : la page de révision refuse sa propre correction (liste « rep » à refaire)`); for (const c of r.c) if (!c.ok && frs(c.t) === frs(P.a)) non(id, "mauvaise réponse acceptée"); }
          else if (!oui(ok[0].t)) non(id, "bonne réponse refusée " + b(ok[0].t) + JSON.stringify(P.rep)); for (const c of r.c) if (!c.ok && oui(c.t)) non(id, "mauvaise réponse acceptée " + c.t);
        } else if (sig.qcm) nAdapt++;
      } else {
        if (/cases|coche/.test(r.k) && !r.produit) { const l = String(P.rep?.[0] ?? P.qcm?.find((c: any) => c.correct).text).replace(/\d+[.]\d+/g, (x) => x.replace(".", ",")).match(/-?\d+(,\d+)?/g) ?? [], t = (x: any[]) => x.map((v) => J.num(v)).sort((a, b) => a - b).join(); if (t(l) !== t(r.j)) avoir.push(`${id} page ${JSON.stringify(P.rep?.[0])} ici ${r.j} ${r.h || ""}`); }
        if (r.k === "cases" && (r.h.match(/\[\[\d\]\]/g) || []).length !== r.j.length) non(id, "cases en place");
        const bonne = r.k === "fr" ? r.j.join("/") : r.k === "cases" ? r.j.join(";") : r.k === "coche" ? r.j.map((v: string) => r.v.findIndex((w: any) => Number(w) === Number(v))).join(":") : r.j;
        if (!J.forme(r, bonne) || !J.juste(q, bonne)) non(id, "la bonne réponse est refusée " + bonne); rendre(id, J.bonne(q)); rendre(id, J.ecrire(q, bonne));
        // comparaison avec le correcteur d'origine sur beaucoup de réponses
        const E = new Set<string>(); if (r.k === "nb") { const v = J.num(r.j); for (const x of [v, -v, v + 1, v - 1, v * 10, v / 10, v * 2, v / 2, v + .1, v - .1, v + .01, 0, 1, 2, 3, 5, 9, 27, 81, 1035, 9945, 100, 1 / v]) E.add(String(Math.round(x * 1e6) / 1e6).replace(".", ",")); }
        if (r.k === "fr") { const [a, b] = r.j.map(Number); for (const [u, w] of [[a, b], [b, a], [2 * a, 2 * b], [-a, b], [a, 10 * b], [a + 1, b], [a, b + 1], [10 * a, 10 * b], [3 * a, 3 * b]]) if (w! > 0) E.add(`${u}/${w}`); }
        for (const x of E) { if (!J.forme(r, x)) continue; nJuge++; const moi = J.juste(q, x), eux = estJuste(sig, x) || (P.isCorrect ? false : false); if (moi !== eux) { const f = J.fra(x), t = f && r.k === "fr" && !r.strict && moi && f[0] * r.j[1] === r.j[0] * f[1]; if (!t && !(id === "2de-02-q10" && f)) non(id, `${x} : ${moi ? "accepté ici, refusé" : "refusé ici, accepté"} par le correcteur du Starter ${JSON.stringify(P.rep).slice(0, 60)}`); } }
        if (r.k === "nb" && !r.ou && !r.entre && !/boldsymbol/.test(P.a) === false) { const m = [...String(P.a).replace(/\\[,;! ]|\\\s|\s/g, "").replace(/\{,\}/g, ",").matchAll(/\\boldsymbol\{(?:[a-zA-Z()_{}']*=)?(-?\d+(?:,\d+)?)/g)].map((x) => J.num(x[1])); if (m.length && !m.some((v) => Math.abs(v - J.num(r.j)) < 1e-9)) avertir.push(`${id} : correction ${m} mais réponse ${r.j}`); }
        if (r.k === "nb" || r.k === "fr") { const g = String(P.rep?.[0] ?? "").replace(/[\s%]/g, "").replace(".", ","); if (g && J.forme(r, g) && !J.juste(q, g)) non(id, `réponse de la page refusée : ${g}`); }
      }
    });
  });
}
console.log(`${nQ} questions, ${nAutres} égalités ou produits, ${nAdapt} mots en choix, ${nExpr} réponses écrites en choix (${nX} mauvaises réponses vérifiées), ${nJuge} réponses comparées au correcteur d'origine`);
if (process.argv[2]) console.log(avoir.join("\n") + "\nÀ relire à la main :\n" + inconnues.join("\n")); else console.log(`${inconnues.length} mauvaises réponses non calculables (avec « test » en argument : la liste)`);
if (avertir.length) console.log("À vérifier dans les pages :\n" + avertir.join("\n"));
console.log(pbs.length ? `✗ ${pbs.length} problèmes\n` + pbs.slice(0, 60).join("\n") : "✓ tout est identique aux pages d'origine"); process.exit(pbs.length ? 1 : 0);

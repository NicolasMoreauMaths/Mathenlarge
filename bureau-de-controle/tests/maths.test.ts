// Les copies sont refaites par le calcul : une copie juste doit l'être à chaque ligne, une copie fausse doit devenir
// fausse exactement à la ligne annoncée, et les lignes suivantes doivent continuer le calcul à partir de l'erreur.

import assert from "node:assert/strict";
import { test } from "node:test";
import { readRawContent } from "../src/content/load-node.ts";
import { validateContent } from "../src/content/validate.ts";
import type { Dossier } from "../src/schemas/dossiers.ts";

type Values = Record<string, number>;
const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";

/** Calcule une expression écrite comme sur une copie (« 5(2x + 3) − 4x », « 9/30 », « √65 », « 3 × 10⁻² ») ; null si ce n'en est pas une. */
function compute(source: string, letters: Values): number | null {
  const text = source.replace(/(\d) (?=\d{3}(?!\d))/g, "$1").replace(/(\d),(\d)/g, "$1.$2").replace(/[\s\u00a0]/g, "");
  let i = 0;
  const fail = () => { throw new Error("illisible"); };
  const atom = (): number => {
    let v: number;
    const n = /^\d+(\.\d+)?/.exec(text.slice(i));
    if (n) { v = Number(n[0]); i += n[0].length; }
    else if (text[i] === "(") { i++; v = sum(); if (text[i++] !== ")") fail(); }
    else if (text[i] === "√") { i++; v = Math.sqrt(atom()); }
    else if (text[i] === "π") { i++; v = Math.PI; }
    else if (letters[text[i]!] !== undefined) v = letters[text[i++]!]!;
    else return fail() as never;
    const p = new RegExp(`^(⁻?)([${SUP}]+)`).exec(text.slice(i));
    if (p) { i += p[0].length; v **= (p[1] ? -1 : 1) * Number([...p[2]!].map((c) => SUP.indexOf(c)).join("")); }
    return v;
  };
  /** 3x, 5(…), 2x² : un produit sans signe */
  const stuck = (): number => { let v = atom(); while (i < text.length && /[(a-zπ√]/.test(text[i]!)) v *= atom(); return v; };
  const signed = (): number => (text[i] === "−" ? (i++, -signed()) : text[i] === "+" ? (i++, signed()) : ratio());
  // une barre de fraction est plus serrée que × et ÷
  const ratio = (): number => { let v = stuck(); while (text[i] === "/") { i++; v /= stuck(); } return v; };
  const product = (): number => { let v = signed(); while (text[i] === "×" || text[i] === "÷") v = text[i++] === "×" ? v * signed() : v / signed(); return v; };
  const sum = (): number => { let v = product(); while (text[i] === "+" || text[i] === "−") v = text[i++] === "+" ? v + product() : v - product(); return v; };
  try { const v = sum(); return i === text.length ? v : null; } catch { return null; }
}
const close = (a: number, b: number) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
const UNITS = /\s*(cm[²³]?|dm[²³]?|km\/h|km|m\/s|m[²³]?|min|kg|g|h|s|L|€|%)\.?$/;
/** Une même grandeur en deux unités : « 72 km = 72 000 m », « 2 m³ = 2 000 L ». */
const SIZE: Record<string, number> = { cm: 0.01, dm: 0.1, m: 1, km: 1000, "cm²": 1e-4, "m²": 1, "cm³": 1e-6, "dm³": 1e-3, "m³": 1, L: 1e-3, g: 0.001, kg: 1, s: 1, min: 60, h: 3600 };
const bare = (t: string) => t.trim().replace(UNITS, "").replace(/\.$/, "");

/** Solution d'une équation du premier degré. */
function solve(left: string, right: string): number | null {
  const at = (x: number) => { const a = compute(left, { x }), b = compute(right, { x }); return a === null || b === null ? null : a - b; };
  const [u, v] = [at(0), at(1)];
  return u === null || v === null || u === v ? null : u / (u - v);
}

/** Les égalités d'une ligne que l'on sait refaire, et celles qui sont fausses. */
function equalities(line: string, converted = true): { seen: number; wrong: string[] } {
  const wrong: string[] = [];
  let seen = 0;
  for (const piece of line.replace(/^[^:=]* : /, "").replace(/(\d+) % de (\d+)/g, "$1 ÷ 100 × $2").split(/ et | ou /)) {
    const parts = piece.split(/ (=|≈|≠|<|>) /);
    for (let k = 1; k < parts.length; k += 2) {
      const [a, sign, b] = [bare(parts[k - 1]!.replace(/^.* de /, "")), parts[k]!, bare(parts[k + 1]!)], u = compute(a, {}), v = compute(b, {});
      if (u === null || v === null) continue;
      const [p, q] = [parts[k - 1]!, parts[k + 1]!].map((x) => SIZE[UNITS.exec(x.trim())?.[1] ?? ""]);
      seen++;
      if (sign === "=" && p && q && p !== q) { if (converted && !close(u * p, v * q)) wrong.push(piece); continue; }
      const digits = /,(\d+)$/.exec(b)?.[1]!.length ?? 0;
      const ok = sign === "=" ? close(u, v) : sign === "≈" ? Math.abs(u - v) <= 0.5 * 10 ** -digits + 1e-9 : sign === "≠" ? !close(u, v) : sign === "<" ? u < v : u > v;
      if (!ok) wrong.push(piece);
    }
  }
  return { seen, wrong };
}

/** Ce qui cloche dans les calculs d'une copie, et le nombre de lignes vraiment refaites. */
function check(d: Dossier): { problems: string[]; seen: number } {
  const problems: string[] = [], bad = d.lines.findIndex((l) => l.id === d.fault_line_id);
  let seen = 0;
  // 1. « A = … » ou une équation : la même valeur (la même solution) jusqu'à l'erreur, une autre ensuite
  const letters: Values = { x: 1.37, a: 2.71, b: 0.83 };
  const name = /^([A-Z]) = /.exec(d.lines[0]!.text)?.[1], equation = d.theme === "equations" || d.lines.some((l) => l.op_left);
  const values = d.lines.map(({ text }) => {
    if (name) return text.startsWith(`${name} = `) ? compute(text.slice(4), letters) : null;
    if (!equation || / ou |:/.test(text)) return null;
    const sides = text.split(" = ");
    return sides.length === 2 ? solve(sides[0]!, sides[1]!) : null;
  });
  const right = values.find((v) => v !== null) ?? null;
  // une copie qui part d'une ligne fausse, ou un produit nul, n'a pas de valeur de référence
  if (right !== null && bad !== 0 && values.filter((v) => v !== null).length > 1) {
    let now = right;
    values.forEach((v, i) => {
      if (v === null) return;
      seen++;
      // forme demandée (fraction irréductible) ou conclusion : la valeur reste juste
      if (i === bad && !["NON_REDUCIBLE", "CONCLUSION_ERROR"].includes(d.fault_code)) { if (close(v, now)) problems.push(`${d.lines[i]!.id} : annoncée fausse, mais juste`); now = v; }
      else if (!close(v, now)) problems.push(`${d.lines[i]!.id} : la valeur change (${now} → ${v})`);
    });
  }
  // « Aire = … », puis « Aire = … » : même valeur ; un arrondi suit ce qu'affiche la calculatrice
  if (!name && !equation) {
    let now: { label: string; v: number } | null = null;
    d.lines.forEach(({ id, text }, i) => {
      const screen = /affiche ([\d ,]+)\.$/.exec(text), m = screen ? null : /^(\D*?) (=|≈) (.+)$/.exec(text), last = screen?.[1] ?? m?.[3]!.split(/ [=≈] /).at(-1)!;
      const v = last ? compute(bare(last), {}) : null, about = !!screen || (!!m && text.includes("≈"));
      if (v === null) return;
      if (now && now.label === `${m?.[1]}²`) now = { label: m![1]!, v: Math.sqrt(now.v) };
      if (now && (about || now.label === m![1])) {
        seen++;
        const digits = /,(\d+)$/.exec(bare(last!))?.[1]!.length ?? 0, same = about ? Math.abs(now.v - v) <= 0.5 * 10 ** -Math.min(digits, 7) + 1e-6 : close(now.v, v);
        // 28,27 au lieu de 28,3 : la valeur est bonne, mais ce n'est pas l'arrondi demandé
        if (same === (i === bad) && !(i === bad && d.fault_code === "ROUNDING_ERROR")) problems.push(`${id} : ${same ? "annoncée fausse, mais juste" : `la valeur change (${now.v} → ${v})`}`);
      }
      now = { label: m?.[1] ?? now?.label ?? "", v };
    });
  }
  // 2. toute égalité entre nombres doit être vraie, sauf sur la ligne fautive
  d.lines.forEach((l, i) => {
    const e = equalities(l.text, bad < 0 || i < bad);
    seen += e.seen;
    if (i !== bad) problems.push(...e.wrong.map((w) => `${l.id} : « ${w} » est faux`));
  });
  // 3. l'explication ne doit contenir que des égalités vraies
  const plain = d.explanation.replace(/\\dfrac\{([^{}]+)\}\{([^{}]+)\}/g, "($1)/($2)").replace(/\\times/g, "×").replace(/\\div/g, "÷").replace(/\\pi/g, "π").replace(/\^(\d)/g, (_, n: string) => SUP[Number(n)]!).replace(/\{,\}/g, ",").replace(/\$/g, "").replace(/-(?=[\d( ])/g, "−");
  for (const part of plain.split(/[.;:!?](?= |$)|, |«|»|(?:^| )[\p{L}'’]*[\p{Ll}]{2}[\p{L}'’]*(?= |$)/u)) for (const w of equalities(part.trim()).wrong) problems.push(`explication : « ${w} » est faux`);
  return { problems, seen };
}

const { content } = validateContent(readRawContent());
const checked = content!.dossiers.map((d) => ({ d, ...check(d) }));

test("les calculs de toutes les copies sont justes, sauf sur la ligne fautive", () => {
  assert.deepEqual(checked.flatMap(({ d, problems }) => problems.map((p) => `${d.id} ${p}`)), []);
  // celles qui se jugent sans calcul (vocabulaire, conclusion, formule seule)
  if (process.env.LISTE) console.log(checked.filter((x) => !x.seen).map((x) => x.d.id).join(" "));
});

test("le vérificateur refait vraiment les calculs", () => {
  assert.equal(compute("5(2x + 3) − 4x", { x: 2 }), 27);
  assert.ok(close(compute("3 × 10⁻² + √9 ÷ 1/2", {})!, 6.03));
  const some = (id: string) => structuredClone(content!.dossiers.find((d) => d.id === id)!);
  const literal = some("litteral-4e-001"), good = some("nombres-5e-002");
  literal.lines[1]!.text = "G = 5 × 2x + 5 × 3 − 4x";
  assert.match(check(literal).problems.join(), /l2 : annoncée fausse, mais juste/);
  good.lines[2]!.text = "B = 24 − 17";
  assert.match(check(good).problems.join(), /l3 : la valeur change/);
  assert.ok(checked.filter((x) => x.seen === 0).length <= content!.dossiers.length / 5, "trop de copies sans aucun calcul refait");
});

test("chaque classe a au moins 40 copies de son niveau, justes et fausses, et des erreurs variées", () => {
  for (const level of ["5e", "4e", "3e"]) {
    const list = content!.dossiers.filter((d) => d.level === level), wrong = list.filter((d) => !d.is_valid);
    assert.ok(list.length >= 40, `${level} : ${list.length}`);
    assert.ok(list.length - wrong.length >= 15, `${level} : pas assez de copies justes`);
    assert.ok(new Set(wrong.map((d) => d.fault_code)).size >= 10, `${level} : erreurs trop semblables`);
  }
});

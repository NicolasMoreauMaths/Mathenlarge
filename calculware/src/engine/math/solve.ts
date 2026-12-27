// Calcule la bonne réponse d'un lot de paramètres à partir de la règle du micro-jeu.
// Le script de vérification compare ce calcul à la réponse écrite dans la banque ;
// le moteur (étape 2) s'en sert pour juger le geste du joueur.

import type { Microgame } from "../../schemas/microgames.ts";
import { evaluate } from "./expr.ts";
import type { Env, Node } from "./expr.ts";
import { UNITS, parseQuantity, same } from "./quantity.ts";

export type Item = { label: string; env: Env; dim: string };
export type Spot = { x: number; y: number };
export type Solution =
  | { kind: "number"; value: number }
  | { kind: "labels"; labels: string[] }
  /** Paquets d'étiquettes ; pour « relier », le paquet n contient l'ami du n-ième élément. */
  | { kind: "bins"; bins: string[][] }
  | { kind: "point"; at: Spot };

/** Valeur donnée à x pour comparer deux expressions : assez quelconque pour ne pas les confondre par hasard. */
export const PROBE = 2.718281828459045;

/** Solution de « 3x + 7 = 22 ». L'équation doit être du premier degré, avec une seule solution. */
export function solveEquation(text: string): number {
  const sides = text.split("=");
  const gap = (x: number): number => {
    const [l, r] = sides.map((s) => parseQuantity(s, x));
    if (sides.length !== 2 || !l || !r) throw new Error(`équation illisible « ${text} »`);
    return l.value - r.value;
  };
  const b = gap(0), a = gap(1) - b;
  if (same(a, 0)) throw new Error(`« ${text} » n'a pas une solution unique`);
  if (!same(gap(2), 2 * a + b) || !same(gap(-3), -3 * a + b)) throw new Error(`« ${text} » n'est pas du premier degré`);
  return -b / a;
}

/** Valeur de x dans ce micro-jeu : la solution de l'équation, le x donné, ou une valeur d'essai. */
export function xOf(mg: Microgame, params: Record<string, unknown>): number | undefined {
  const specs = Object.entries(mg.param_schema.fields);
  const eq = specs.find(([, s]) => s.type === "equation");
  if (eq) return solveEquation(params[eq[0]] as string);
  if (!specs.some(([, s]) => s.type === "expression" || (s.type === "list" && (s.of === "expression" || s.of === "claim")))) return undefined;
  return typeof params.x === "number" ? params.x : PROBE;
}

/** « 7 × 8 = 54 » → 0 (faux) ; « −3 > −5 » → 1 (vrai). */
export function truthOf(claim: string, x?: number): number {
  const m = /^(.+?)\s([=<>])\s(.+)$/.exec(claim), a = m && parseQuantity(m[1]!, x), b = m && parseQuantity(m[3]!, x);
  if (!m || !a || !b || a.dim !== b.dim) throw new Error(`affirmation illisible « ${claim} »`);
  const eq = same(a.value, b.value);
  return +(m[2] === "=" ? eq : !eq && (m[2] === "<" ? a.value < b.value : a.value > b.value));
}

type RawItem = string | { label?: string; x?: number; y?: number; value?: number };

/** Paramètres → valeurs calculables. Les unités deviennent leur facteur vers l'unité de base. */
export function toEnv(mg: Microgame, params: Record<string, unknown>): Env {
  const env: Env = {}, x = xOf(mg, params);
  for (const [name, spec] of Object.entries(mg.param_schema.fields)) {
    const v = params[name];
    if (spec.type === "integer" || spec.type === "number") env[name] = v as number;
    else if (spec.type === "quantity" || spec.type === "fraction") env[name] = parseQuantity(v as string)!.value;
    else if (spec.type === "expression") env[name] = parseQuantity(v as string, x)!.value;
    else if (spec.type === "equation") env[name] = x!;
    // Un choix vaut son rang dans la liste : 0, 1, 2…
    else if (spec.type === "choice") env[name] = spec.values.indexOf(v as string);
    else if (spec.type === "list" && spec.of === "bar") env[`${name}_v`] = (v as { value: number }[]).map((b) => b.value);
    else if (spec.type === "unit") env[name] = UNITS[v as string]![1];
    else if (spec.type === "list" && spec.of === "point") {
      env[`${name}_x`] = (v as Spot[]).map((p) => p.x);
      env[`${name}_y`] = (v as Spot[]).map((p) => p.y);
    } else if (spec.type === "list" && spec.of === "node") {
      env[name] = v as Node[];
      env[`${name}_y`] = (v as Node[]).map((p) => p.y);
    }
  }
  return env;
}

export function itemsOf(mg: Microgame, params: Record<string, unknown>, list: string): Item[] {
  const env = toEnv(mg, params), x = xOf(mg, params);
  const spec = mg.param_schema.fields[list], claims = spec?.type === "list" && spec.of === "claim";
  const items = (params[list] as RawItem[]).map((raw): Item => {
    if (claims) return { label: raw as string, env: { value: truthOf(raw as string, x) }, dim: "" };
    if (typeof raw === "string") { const q = parseQuantity(raw, x)!; return { label: raw, env: { value: q.value }, dim: q.dim }; }
    const own: Env = {};
    for (const k of ["x", "y", "value"] as const) if (raw[k] !== undefined) own[k] = raw[k];
    return { label: raw.label!, env: own, dim: "" };
  });
  const values = items.map((it) => it.env.value).filter((v): v is number => typeof v === "number");
  // Les noms propres à l'élément sont préfixés pour les points : « item_x », « item_y ».
  // Rangées à franchir : chaque élément connaît le plus grand et le plus petit de la sienne.
  const row = "row" in mg.view ? mg.view.row : 0;
  const all = items.map((it) => (it.env.value ?? it.env.x) as number);
  const near = (i: number) => { const r = all.slice(Math.floor(i / row) * row, Math.floor(i / row) * row + row); return { row_max: Math.max(...r), row_min: Math.min(...r) }; };
  return items.map((it, i) => ({
    ...it,
    env: { ...env, values, ...(row ? near(i) : {}), ...Object.fromEntries(Object.entries(it.env).map(([k, v]) => [k === "value" ? k : `item_${k}`, v])) },
  }));
}

export function solve(mg: Microgame, params: Record<string, unknown>): Solution {
  const rule = mg.validator_rule;
  switch (rule.check) {
    case "within_tolerance":
    case "exact_number":
      return { kind: "number", value: evaluate(rule.expected, toEnv(mg, params)) };
    case "pick_one":
    case "pick_all":
      return { kind: "labels", labels: itemsOf(mg, params, rule.over).filter((it) => evaluate(rule.where, it.env)).map((it) => it.label) };
    case "mirror": {
      const view = mg.view as Extract<Microgame["view"], { mechanic_type: "mirror" }>, env = toEnv(mg, params), cols = evaluate(view.cols, env), rows = evaluate(view.rows, env);
      return { kind: "labels", labels: (params[rule.over] as Spot[]).map((p) => `${2 * cols - 1 - p.x};${view.mode === "center" ? rows - 1 - p.y : p.y}`) };
    }
    case "order": {
      const scored = itemsOf(mg, params, rule.over).map((it) => ({ label: it.label, v: evaluate(rule.by, it.env) })).sort((a, b) => a.v - b.v);
      const tie = scored.find((s, i) => i > 0 && same(s.v, scored[i - 1]!.v));
      if (tie) throw new Error(`« ${tie.label} » est à égalité avec un autre : l'ordre n'est pas unique`);
      return { kind: "labels", labels: scored.map((s) => s.label) };
    }
    case "bins": {
      const slots = "slots" in mg.view && mg.view.slots ? mg.view.slots.length : 0;
      const bins: string[][] = Array.from({ length: slots }, () => []);
      for (const it of itemsOf(mg, params, rule.over)) {
        const bin = bins[evaluate(rule.bin, it.env)];
        if (!bin) throw new Error(`« ${it.label} » ne va dans aucune case`);
        bin.push(it.label);
      }
      return { kind: "bins", bins };
    }
    case "pairs": {
      const right = itemsOf(mg, params, rule.with), key = (it: Item) => (it.env.value ?? it.env.item_x) as number;
      return { kind: "bins", bins: itemsOf(mg, params, rule.over).map((it) => right.filter((o) => o.dim === it.dim && same(key(o), key(it))).map((o) => o.label)) };
    }
    case "sum_to": {
      const items = itemsOf(mg, params, rule.over), target = evaluate(rule.target, toEnv(mg, params));
      const found = sumsTo(items.map((it) => it.env.value as number), target)[0];
      if (!found) throw new Error("aucun choix ne tombe juste");
      return { kind: "labels", labels: found.map((i) => items[i]!.label) };
    }
    case "point": { const env = toEnv(mg, params); return { kind: "point", at: { x: evaluate(rule.x, env), y: evaluate(rule.y, env) } }; }
  }
}

/** Tous les choix dont la somme fait la cible, du plus court au plus long (rangs des éléments). */
export function sumsTo(values: number[], target: number): number[][] {
  const out: number[][] = [];
  for (let mask = 1; mask < 2 ** values.length; mask++) {
    const pick = values.map((_, i) => i).filter((i) => mask & (1 << i));
    if (same(pick.reduce((s, i) => s + values[i]!, 0), target)) out.push(pick);
  }
  return out.sort((a, b) => a.length - b.length);
}

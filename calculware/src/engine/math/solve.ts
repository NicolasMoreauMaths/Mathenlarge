// Calcule la bonne réponse d'un lot de paramètres à partir de la règle du micro-jeu.
// Le script de vérification compare ce calcul à la réponse écrite dans la banque ;
// le moteur (étape 2) s'en sert pour juger le geste du joueur.

import type { Microgame } from "../../schemas/microgames.ts";
import { evaluate } from "./expr.ts";
import type { Env, Node } from "./expr.ts";
import { UNITS, parseQuantity, same } from "./quantity.ts";

export type Item = { label: string; env: Env; dim: string };
export type Solution =
  | { kind: "number"; value: number }
  | { kind: "labels"; labels: string[] }
  | { kind: "bins"; bins: string[][] };

type RawItem = string | { label?: string; x?: number; y?: number; value?: number };

/** Paramètres → valeurs calculables. Les unités deviennent leur facteur vers l'unité de base. */
export function toEnv(mg: Microgame, params: Record<string, unknown>): Env {
  const env: Env = {};
  for (const [name, spec] of Object.entries(mg.param_schema.fields)) {
    const v = params[name];
    if (spec.type === "integer" || spec.type === "number") env[name] = v as number;
    else if (spec.type === "quantity" || spec.type === "fraction") env[name] = parseQuantity(v as string)!.value;
    else if (spec.type === "unit") env[name] = UNITS[v as string]![1];
    else if (spec.type === "list" && spec.of === "node") {
      env[name] = v as Node[];
      env[`${name}_y`] = (v as Node[]).map((p) => p.y);
    }
  }
  return env;
}

export function itemsOf(mg: Microgame, params: Record<string, unknown>, list: string): Item[] {
  const env = toEnv(mg, params);
  const items = (params[list] as RawItem[]).map((raw): Item => {
    if (typeof raw === "string") { const q = parseQuantity(raw)!; return { label: raw, env: { value: q.value }, dim: q.dim }; }
    const own: Env = {};
    for (const k of ["x", "y", "value"] as const) if (raw[k] !== undefined) own[k] = raw[k];
    return { label: raw.label!, env: own, dim: "" };
  });
  const values = items.map((it) => it.env.value).filter((v): v is number => typeof v === "number");
  // Les noms propres à l'élément sont préfixés pour les points : « item_x », « item_y ».
  return items.map((it) => ({
    ...it,
    env: { ...env, values, ...Object.fromEntries(Object.entries(it.env).map(([k, v]) => [k === "value" ? k : `item_${k}`, v])) },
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
    case "order": {
      const scored = itemsOf(mg, params, rule.over).map((it) => ({ label: it.label, v: evaluate(rule.by, it.env) })).sort((a, b) => a.v - b.v);
      const tie = scored.find((s, i) => i > 0 && same(s.v, scored[i - 1]!.v));
      if (tie) throw new Error(`« ${tie.label} » est à égalité avec un autre : l'ordre n'est pas unique`);
      return { kind: "labels", labels: scored.map((s) => s.label) };
    }
    case "bins": {
      const slots = mg.view.mechanic_type === "drag_sort" ? mg.view.slots.length : 0;
      const bins: string[][] = Array.from({ length: slots }, () => []);
      for (const it of itemsOf(mg, params, rule.over)) {
        const bin = bins[evaluate(rule.bin, it.env)];
        if (!bin) throw new Error(`« ${it.label} » ne va dans aucune case`);
        bin.push(it.label);
      }
      return { kind: "bins", bins };
    }
  }
}

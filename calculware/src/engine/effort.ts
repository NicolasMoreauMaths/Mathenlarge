// Le temps qu'il faut à un élève pour une question : lire, chercher, juger chaque étiquette, faire le geste.
// Le chrono ne descend jamais en dessous : la difficulté resserre la marge, elle ne rend rien impossible.
// Une étiquette « 3 × 29 » demande plus de temps que « 5 » : c'est le calcul à faire qui compte, pas le nombre d'étiquettes.
// Tous les réglages sont dans rules.json (« playability »).

import type { Microgame } from "../schemas/microgames.ts";
import type { Rules } from "../schemas/rules.ts";
import { formatNumber } from "./math/quantity.ts";
import { evaluate } from "./math/expr.ts";
import { solve, toEnv } from "./math/solve.ts";
import { fill } from "./math/template.ts";

type Raw = string | { label: string };
const labelsOf = (params: Record<string, unknown>, list: string): string[] => (params[list] as Raw[]).map((x) => (typeof x === "string" ? x : x.label));

/** Un nombre qui se manie sans y penser : un seul chiffre utile (7, 30, 200), ou 11, 12, 15, 25. */
const simple = (text: string): boolean => (text.match(/\d[\d\s,]*/g) ?? []).every((n) => {
  const digits = n.replace(/\D/g, "").replace(/^0+|0+$/g, "");
  return digits.length <= 1 || ["11", "12", "15", "25"].includes(digits);
});

/** Le plus petit nombre de bonds pour avancer de « gap » ; null : on n'y arrive pas en 12 bonds. */
export function leapsTo(gap: number, jumps: number[]): number | null {
  let edge = [0];
  const seen = new Set(edge);
  for (let n = 0; n <= 12; n++) {
    if (edge.includes(gap)) return n;
    edge = edge.flatMap((x) => jumps.map((j) => x + j)).filter((x) => Math.abs(x) <= Math.abs(gap) + 20 && !seen.has(x) && !!seen.add(x));
  }
  return null;
}

const seenIn = new WeakMap<Rules, Map<string, number>>();
/** Secondes pour lire et juger ce qui est écrit : un nombre, un calcul, une puissance, une fraction… */
export function effortOf(text: string, rules: Rules): number {
  let seen = seenIn.get(rules);
  if (!seen) seenIn.set(rules, seen = new Map());
  let sec = seen.get(text);
  if (sec === undefined) seen.set(text, sec = measure(text, rules));
  return sec;
}
function measure(text: string, rules: Rules): number {
  const e = rules.playability.label_sec;
  let sec = e.plain;
  // « 3 × 10⁵ » se lit d'un bloc : c'est un nombre, pas un calcul.
  for (const side of text.replace(/ × (?=10[⁻⁰-⁹²³¹])/g, "").split(/ [=<>] /)) {
    const terms = side.split(/ [×÷+−] /);
    for (let i = 1; i < terms.length; i++) sec += [e.easy_op, e.op, e.hard_op][+!simple(terms[i - 1]!) + +!simple(terms[i]!)]!;
    if (terms.length > 2) sec += e.chain;
  }
  // Le ² de « 5 m² » n'est pas un calcul.
  const powers = text.replace(/m[²³]/g, "m").match(/√|[⁻⁰¹²³⁴-⁹]+/g) ?? [], fractions = text.match(/\d\s?\/\s?\d|%/g) ?? [];
  return sec + powers.length * e.power + fractions.length * e.fraction;
}

/** Secondes pour juger chaque étiquette. Quand le calcul est ailleurs (dans la question, ou à l'autre bout du fil), elle n'est qu'une réponse à reconnaître. */
function looks(mg: Microgame, params: Record<string, unknown>, rules: Rules): number[] {
  const rule = mg.validator_rule;
  if (!("over" in rule)) return [];
  const { plain } = rules.playability.label_sec, all = labelsOf(params, rule.over), ends = "with" in rule ? labelsOf(params, rule.with) : [];
  if (mg.figure) return [...all, ...ends].map(() => plain / 2);
  const work = (l: string) => effortOf(l, rules), spot = (l: string) => (plain + work(l)) / 2;
  return [...all.map(rule.check === "pick_one" && mg.prompt.includes("{") ? spot : work), ...ends.map(spot)];
}
const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);

/** Vitesse de ce qui défile tout seul : celle du jeu, ralentie s'il y a plus à lire que le temps d'un passage. */
export function flowOf(mg: Microgame, params: Record<string, unknown>, rules: Rules, mult: number): number {
  const g = rules.playability.gesture_sec[mg.mechanic_type], look = looks(mg, params, rules), top = Math.min(mult, g.max_flow ?? mult);
  if (!g.by_speed || !look.length) return top;
  return Math.min(top, Math.max(rules.playability.min_flow, g.per_step / (sum(look) / look.length * ("row" in mg.view ? mg.view.row : 1))));
}

/** Secondes qu'il faut pour répondre à cette question, sans se presser ni traîner. « known » : la consigne vient d'être lue. */
export function neededSeconds(mg: Microgame, params: Record<string, unknown>, tier: number, rules: Rules, mult: number, known = false): number {
  const r = rules.playability, gesture = r.gesture_sec[mg.mechanic_type], rule = mg.validator_rule, truth = solve(mg, params), look = sum(looks(mg, params, rules));
  const text = fill(mg.prompt, params);
  const think = r.start_sec + (known ? 0 : text.length / r.reading_chars_per_sec) + effortOf(text, rules) - r.label_sec.plain + r.think_sec_by_tier[tier - 1]! + (mg.figure ? r.figure_sec : 0);
  if (gesture.by_speed && "over" in rule) {
    // On juge ce qui défile pendant qu'il passe, une chose (ou une rangée) à la fois.
    const steps = labelsOf(params, rule.over).length / ("row" in mg.view ? mg.view.row : 1);
    return think + Math.max(look, gesture.base + gesture.per_step * steps / flowOf(mg, params, rules, mult));
  }
  // Nombre de gestes : étiquettes à toucher ou à déplacer, touches à taper (validation comprise), coups à donner.
  const steps = truth.kind === "labels" ? truth.labels.length : truth.kind === "bins" ? truth.bins.flat().length
    : truth.kind === "point" ? (mg.mechanic_type === "mix" || mg.mechanic_type === "pilot" ? Math.abs(truth.at.x) + Math.abs(truth.at.y) + 1 : 0)
    : mg.mechanic_type === "tap_count" || mg.mechanic_type === "paint" ? truth.value
    // Un geste par quart de tour ; un par bond ; un par molette ou par tige.
    : mg.view.mechanic_type === "crank" ? truth.value / evaluate(mg.view.step, toEnv(mg, params)) + 1
    // Un coup de couteau pour deux parts ; un étage à la fois ; un poids retiré de chaque côté.
    : mg.mechanic_type === "share" ? truth.value / 2 + 1
    // Une boule sortie, une gommette collée, puis on valide.
    : mg.mechanic_type === "bag" || mg.mechanic_type === "cube" ? truth.value + 1
    : ["frame", "glide", "streak", "tear"].includes(mg.mechanic_type) ? 1
    : mg.view.mechanic_type === "lift" ? Math.abs(truth.value - evaluate(mg.view.from, toEnv(mg, params)))
    : mg.view.mechanic_type === "unload" ? 2 * evaluate(mg.view.a, toEnv(mg, params)) + 1
    : mg.view.mechanic_type === "steps" ? (leapsTo(truth.value - evaluate(mg.view.from, toEnv(mg, params)), mg.view.jumps) ?? 8) + 1
    : rule.check === "exact_number" ? formatNumber(truth.value).replace(/\s/g, "").length + 1 : 0;
  return think + look + gesture.base + gesture.per_step * steps;
}

// Vérification complète du contenu : schémas, références croisées, exactitude de chaque
// réponse et de chaque correction, jouabilité, collection. Fonction pure, sans accès disque.

import { z } from "zod";
import { FormulaError, evaluate, parseFormula } from "../engine/math/expr.ts";
import type { Env } from "../engine/math/expr.ts";
import { leapsTo } from "../engine/effort.ts";
import { parseQuantity, same } from "../engine/math/quantity.ts";
import { PROBE, itemsOf, solve, solveEquation, sumsTo, toEnv, truthOf, xOf } from "../engine/math/solve.ts";
import { fill, holesOf } from "../engine/math/template.ts";
import { variantOf } from "../engine/question.ts";
import { AchievementsFile } from "../schemas/achievements.ts";
import type { Condition } from "../schemas/achievements.ts";
import { AvatarsFile } from "../schemas/avatars.ts";
import { AudioFile, CUES, DRUMS, ROLES } from "../schemas/audio.ts";
import { CharactersFile } from "../schemas/characters.ts";
import { CollectiblesFile } from "../schemas/collectibles.ts";
import { LEVELS, MECHANICS, RARITIES } from "../schemas/common.ts";
import { PresetsFile } from "../schemas/math-presets.ts";
import type { Preset } from "../schemas/math-presets.ts";
import { FIGURES, GRID_GUIDES, MicrogamesFile, VIEW_FORMULAS } from "../schemas/microgames.ts";
import type { Microgame, ParamSpec } from "../schemas/microgames.ts";
import { PranksFile } from "../schemas/pranks.ts";
import { ModifiersFile } from "../schemas/modifiers.ts";
import type { Modifier } from "../schemas/modifiers.ts";
import { Rules } from "../schemas/rules.ts";
import { ScenesFile, TextsFile } from "../schemas/scenes.ts";
import { THROWN, judge } from "../engine/judge.ts";
import { guestSeconds } from "../engine/tempo.ts";
import { guestsOf, openCharacters, openPresets, playable } from "../engine/picker.ts";
import { averageCapsules, averageFriends, storyRuns } from "./capsules.ts";
import { atStart, timing } from "./playability.ts";
import { checkRelations, mentions } from "./relations.ts";
import type { Content, Issue, RawContent, Report } from "./types.ts";

z.config(z.locales.fr());

type Say = (where: string, message: string) => void;

/** Cite l'identifiant de l'objet fautif : « characters[2].motto (lou-boussole) ». */
function describePath(data: unknown, path: PropertyKey[]): string {
  let cur: unknown = data, id = "", shown = "";
  for (const key of path) {
    cur = (cur as Record<PropertyKey, unknown> | undefined)?.[key];
    const own = (cur as { id?: unknown } | undefined)?.id;
    if (typeof own === "string") id = own;
    shown += typeof key === "number" ? `[${key}]` : (shown ? "." : "") + String(key);
  }
  return (shown || "fichier") + (id ? ` (${id})` : "");
}

function duplicates(values: string[]): string[] {
  return [...new Set(values.filter((v, i) => values.indexOf(v) !== i))];
}

// ── Paramètres d'un lot, d'après le param_schema de son micro-jeu ──────────────

const finite = z.number();
const Quantity = z.string().refine((s) => parseQuantity(s) !== null, "écriture mathématique illisible (division par zéro ? unité inconnue ?)");

const Expression = z.string().refine((s) => /x/.test(s) || parseQuantity(s) !== null, "calcul illisible").refine((s) => parseQuantity(s, PROBE) !== null, "calcul littéral illisible");
const Equation = z.string().superRefine((s, ctx) => { try { solveEquation(s); } catch (e) { ctx.addIssue({ code: "custom", message: (e as Error).message }); } });

function schemaOf(spec: ParamSpec): z.ZodType {
  const inBounds = (v: number) => !("min" in spec && spec.min !== undefined && v < spec.min) && !("max" in spec && spec.max !== undefined && v > spec.max);
  switch (spec.type) {
    case "integer": return z.number().int().refine(inBounds, "hors des bornes du param_schema");
    case "number": return finite.refine(inBounds, "hors des bornes du param_schema");
    case "quantity": return Quantity.refine((s) => { const q = parseQuantity(s); return !q || inBounds(q.value); }, "hors des bornes du param_schema");
    case "expression": return Expression;
    case "equation": return Equation;
    case "fraction": return z.string().regex(/^\d+\/[1-9]\d*$/, "fraction attendue, de dénominateur non nul (ex. « 3/4 »)")
      .refine((s) => Number(s.split("/")[1]) <= spec.max_denominator, "dénominateur trop grand")
      .refine((s) => { const q = parseQuantity(s); return !q || inBounds(q.value); }, "hors des bornes du param_schema");
    case "choice": return z.enum(spec.values as [string, ...string[]]);
    case "unit": return z.enum(spec.values as [string, ...string[]]);
    case "list": {
      const item = {
        quantity: Quantity,
        expression: Expression,
        claim: z.string().refine((s) => { try { truthOf(s, PROBE); return true; } catch { return false; } }, "affirmation illisible (« 7 × 8 = 54 »)"),
        point: z.strictObject({ label: z.string().min(1), x: finite, y: finite }),
        bar: z.strictObject({ label: z.string().min(1), value: finite.min(0) }),
        node: z.strictObject({ x: finite, y: finite }),
        mark: z.strictObject({ label: z.string().min(1), x: finite }),
      }[spec.of];
      return z.array(item as z.ZodType).min(spec.min_items).max(spec.max_items);
    }
  }
}

/** Noms utilisables dans les formules d'un micro-jeu (valeurs factices), pour vérifier leur écriture. */
function formulaNames(mg: Microgame): Set<string> {
  const names = new Set<string>();
  for (const [name, spec] of Object.entries(mg.param_schema.fields)) {
    if (spec.type !== "list") names.add(name);
    else if (spec.of === "node") names.add(name).add(`${name}_y`);
    else if (spec.of === "bar") names.add(`${name}_v`);
    else if (spec.of === "point") names.add(`${name}_x`).add(`${name}_y`);
  }
  return names;
}
const variablesOf = (src: string): string[] => {
  const out: string[] = [];
  const walk = (a: ReturnType<typeof parseFormula>): void => {
    if (a.k === "var") out.push(a.name);
    else if (a.k === "call") a.args.forEach(walk);
    else if (a.k === "bin") { walk(a.a); walk(a.b); }
    else if (a.k === "neg") walk(a.a);
  };
  walk(parseFormula(src));
  return out;
};

function checkMicrogame(mg: Microgame, say: Say): void {
  // La consigne à l'envers passe par les mêmes contrôles, et porte sur la même liste.
  if (mg.reverse) {
    const { reverse: turned, ...rest } = mg;
    checkMicrogame({ ...rest, ...turned }, (where, message) => say(`reverse.${where}`, message));
    if (mg.validator_rule.check !== "pick_all" || turned.validator_rule.check !== "pick_all" || turned.validator_rule.over !== mg.validator_rule.over) say("reverse", "seul un « pick_all » se retourne, sur la même liste");
  }
  const fields = mg.param_schema.fields;
  const names = formulaNames(mg);
  const itemNames: string[] = [];
  const rule = mg.validator_rule;
  if ("over" in rule) {
    const spec = fields[rule.over];
    if (spec?.type !== "list") say("validator_rule", `« ${rule.over} » doit être une liste du param_schema`);
    else itemNames.push(...{ quantity: ["value", "values"], expression: ["value", "values"], claim: ["value", "values"], bar: ["value", "values"], point: ["item_x", "item_y"], mark: ["item_x"], node: [] }[spec.of]);
  }
  if ("with" in rule && fields[rule.with]?.type !== "list") say("validator_rule", `« ${rule.with} » doit être une liste du param_schema`);
  if ("row" in mg.view) itemNames.push("row_max", "row_min");
  if (mg.view.mechanic_type === "ride") { const c = fields[mg.view.curve]; if (!(c?.type === "list" && c.of === "node")) say("view.curve", "une courbe (liste de « node ») est attendue"); }
  if (mg.view.mechanic_type === "leveler") { const c = fields[mg.view.over]; if (!(c?.type === "list" && c.of === "bar")) say("view.over", "une liste de « bar » est attendue"); }
  if (mg.view.mechanic_type === "mirror" && "over" in rule) { const c = fields[rule.over]; if (!(c?.type === "list" && c.of === "point")) say("validator_rule", "des carreaux (liste de « point ») sont attendus"); }
  if (mg.view.mechanic_type === "place_point") {
    const { marks, guide } = mg.view, m = marks === null ? null : fields[marks], g = guide === null ? null : fields[guide];
    if (m !== null && !(m?.type === "list" && m.of === "point")) say("view.marks", "une liste de points est attendue");
    if (g !== null && !(g?.type === "choice" && g.values.every((v) => (GRID_GUIDES as readonly string[]).includes(v)))) say("view.guide", `un choix parmi ${GRID_GUIDES.join(", ")} est attendu`);
  }
  const formulas: [string, string, boolean][] = mg.param_schema.constraints.map((c, i) => [`constraints[${i}]`, c.formula, false]);
  for (const [k, v] of Object.entries(rule)) if (["expected", "where", "by", "bin", "target", "x", "y"].includes(k)) formulas.push([`validator_rule.${k}`, v, true]);
  for (const [k, v] of Object.entries(mg.view)) if (VIEW_FORMULAS.includes(k) && typeof v === "string") formulas.push([`view.${k}`, v as string, false]);
  for (const [where, src, onItem] of formulas) {
    try {
      const unknown = variablesOf(src).filter((v) => !names.has(v) && !(onItem && itemNames.includes(v)));
      if (unknown.length) say(where, `nom inconnu dans la formule « ${src} » : ${unknown.join(", ")}`);
    } catch (e) { say(where, (e as Error).message); }
  }
  const templates = [mg.prompt, "unit" in mg.view && mg.view.unit ? mg.view.unit : "", "goal" in mg.view ? mg.view.goal : "", ...("left" in mg.view ? [mg.view.left, mg.view.right] : []), ...Object.values(fields).flatMap((s) => (s.type === "choice" ? s.values : []))];
  for (const t of templates) for (const hole of holesOf(t)) if (!fields[hole] || fields[hole].type === "list") say("prompt", `le trou {${hole}} ne correspond à aucun paramètre affichable`);
  if (mg.figure) {
    const wanted: readonly string[] = FIGURES[mg.figure.type];
    if (wanted.join() !== Object.keys(mg.figure.bind).join()) say("figure", `la figure « ${mg.figure.type} » attend : ${wanted.join(", ")}`);
    for (const p of Object.values(mg.figure.bind)) if (!fields[p]) say("figure", `paramètre inconnu « ${p} »`);
  }
}

// ── Un lot : réponse, tolérance, hasard, correction ────────────────────────────

/** Réponse à composer sur un instrument : elle doit y tenir, et s'atteindre en quelques gestes. */
function checkCount(mg: Microgame, n: number, env: Env, err: Say): void {
  const v = mg.view;
  if (v.mechanic_type === "combo" || v.mechanic_type === "abacus") {
    const size = v.mechanic_type === "combo" ? v.digits : v.rods;
    if (!Number.isInteger(n) || n < 1 || n >= 10 ** size) err("expected", `${n} ne s'écrit pas avec ${size} chiffres`);
  } else if (v.mechanic_type === "crank") {
    const quarters = n / evaluate(v.step, env);
    if (!Number.isInteger(quarters) || quarters < 2 || quarters > 14) err("expected", `${n} demande ${quarters} quarts de tour (entre 2 et 14 attendus)`);
  } else if (v.mechanic_type === "share") {
    if (n % 2 || n < 4 || n > 12) err("expected", `${n} parts : un nombre pair de 4 à 12 est attendu`);
  } else if (v.mechanic_type === "lift") {
    const [from, min, max] = [evaluate(v.from, env), evaluate(v.min, env), evaluate(v.max, env)];
    if (n < min || n > max || from < min || from > max || max - min > 12) err("view", `de ${from} à ${n} : l'immeuble va de ${min} à ${max}`);
    if (n === from) err("expected", "la cabine est déjà au bon étage");
  } else if (v.mechanic_type === "bag") {
    const a = evaluate(v.a, env), b = evaluate(v.b, env);
    if (a < 1 || a + b > 14 || !Number.isInteger(n) || n < 1 || n > b || n > 7) err("view", `sortir ${n} boules sur ${b} (sac de ${a + b}) : 14 boules et 7 sorties au plus`);
  } else if (v.mechanic_type === "cube") {
    if (!Number.isInteger(n) || n < 1 || n > 6) err("expected", `${n} faces : un dé en a 6`);
  } else if (v.mechanic_type === "streak") {
    if (!Number.isInteger(n) || n < 1 || n > v.size) err("expected", `aucune somme n'apparaît ${n} fois`);
  } else if (v.mechanic_type === "tear") {
    const a = evaluate(v.a, env);
    if (a < 3 || a > 12 || !Number.isInteger(n) || n < 1 || n >= a) err("expected", `${n} coupons sur ${a} : hors de la bande`);
  } else if (v.mechanic_type === "frame") {
    const [rows, cols] = [evaluate(v.rows, env), evaluate(v.cols, env)];
    let ways = 0;
    for (let w = 1; w <= cols; w++) for (let k = 1; k <= rows; k++) if (w * k > 1 && (v.measure === "area" ? w * k : 2 * (w + k)) === n) ways++;
    if (!ways) err("expected", `aucun rectangle de ${n} ne tient dans ${rows} × ${cols}`);
  } else if (v.mechanic_type === "glide") {
    const k = Math.log10(n / evaluate(v.number, env));
    if (!same(k, Math.round(k)) || same(k, 0)) err("expected", `on ne passe pas de ${evaluate(v.number, env)} à ${n} en faisant glisser les chiffres`);
    if (n >= 10000 || !same(n * 1000, Math.round(n * 1000))) err("expected", `${n} sort du tableau`);
  } else if (v.mechanic_type === "unload") {
    const a = evaluate(v.a, env), b = evaluate(v.b, env);
    if (a < 1 || a > 5 || b > 10 || n !== b - a || n < 1) err("view", `caisse + ${a} = ${b} : hors de ce que montre la balance`);
  } else if (v.mechanic_type === "steps") {
    const from = evaluate(v.from, env), [min, max] = [evaluate(v.min, env), evaluate(v.max, env)], leaps = leapsTo(n - from, v.jumps);
    if (n < min || n > max || from < min || from > max) err("view", `de ${from} à ${n} : on sort de la droite graduée [${min} ; ${max}]`);
    if (leaps === null || leaps < 2 || leaps > 8) err("expected", `de ${from} à ${n} : ${leaps ?? "impossible"} bonds (entre 2 et 8 attendus)`);
  }
}

/** Probabilité de réussir en répondant au hasard. */
function luck(mg: Microgame, p: Preset, range: number, toleranceMult: number): number {
  const rule = mg.validator_rule;
  const count = "over" in rule ? (p.params[rule.over] as unknown[]).length : 0;
  switch (rule.check) {
    case "within_tolerance": return (2 * (p.tolerance ?? 0) * toleranceMult) / range;
    case "exact_number": return 0;
    case "pick_one": return 1 / count;
    // Une rangée après l'autre : une chance sur « row » à chaque fois.
    case "pick_all": return "row" in mg.view ? 1 / mg.view.row ** (count / mg.view.row) : 1 / (2 ** count - 1);
    case "order": return 1 / Array.from({ length: count }, (_, i) => i + 1).reduce((a, b) => a * b, 1);
    case "bins": return 1 / ("slots" in mg.view && mg.view.slots ? mg.view.slots.length : 1) ** count;
    case "pairs": return 1 / Array.from({ length: count }, (_, i) => i + 1).reduce((a, b) => a * b, 1);
    case "sum_to": return sumsTo(itemsOf(mg, p.params, rule.over).map((it) => it.env.value as number), evaluate(rule.target, toEnv(mg, p.params))).length / (2 ** count - 1);
    case "point": case "mirror": return 0;
  }
}

const sameLabels = (a: string[], b: string[], ordered: boolean) => (ordered ? a.join("|") === b.join("|") : [...a].sort().join("|") === [...b].sort().join("|"));

function checkPreset(mg: Microgame, p: Preset, rules: Rules, say: Say, warn: Say, relations: Report["relations"]): boolean {
  const before = { failed: false };
  const err = (where: string, message: string) => { before.failed = true; say(where, message); };

  // 1. Forme des paramètres.
  const shape = z.strictObject(Object.fromEntries(Object.entries(mg.param_schema.fields).map(([k, s]) => [k, schemaOf(s)])));
  const parsed = shape.safeParse(p.params);
  if (!parsed.success) {
    for (const i of parsed.error.issues) err("params" + (i.path.length ? "." + i.path.join(".") : ""), i.message);
    return false;
  }
  const rule = mg.validator_rule;
  try {
    // 2. Contraintes propres au micro-jeu.
    const env: Env = toEnv(mg, p.params);
    for (const c of mg.param_schema.constraints) if (!evaluate(c.formula, env)) err("params", `${c.message} (règle « ${c.formula} »)`);

    for (const [name, spec] of Object.entries(mg.param_schema.fields)) {
      if (spec.type !== "list") continue;
      if (spec.of === "node") {
        const xs = (p.params[name] as { x: number }[]).map((n) => n.x);
        if (xs.some((x, i) => i > 0 && x <= xs[i - 1]!)) err(`params.${name}`, "les abscisses de la courbe doivent être rangées dans l'ordre croissant");
        continue;
      }
      const items = itemsOf(mg, p.params, name);
      const dup = duplicates(items.map((it) => it.label));
      if (dup.length) err(`params.${name}`, `étiquette en double : ${dup.join(", ")}`);
      if (new Set(items.map((it) => it.dim)).size > 1) err(`params.${name}`, "les étiquettes mélangent des grandeurs différentes");
      if (spec.of === "bar" && "over" in rule && rule.over === name && duplicates(items.map((it) => String(it.env.value))).length) err(`params.${name}`, "deux bâtons ont la même hauteur");
      if (spec.of === "point" && duplicates(items.map((it) => `${it.env.item_x};${it.env.item_y}`)).length) err(`params.${name}`, "deux points sont confondus");
    }
    if (before.failed) return false;

    // 3. La réponse écrite est-elle la bonne ?
    const sol = solve(mg, p.params);
    let range = 1;
    if (sol.kind === "number") {
      if (typeof p.expected !== "number") err("expected", "un nombre est attendu");
      else if (Math.abs(sol.value - p.expected) > 1e-6) err("expected", `la banque annonce ${p.expected}, le calcul donne ${sol.value}`);
    } else if (sol.kind === "labels") {
      const exp = p.expected;
      if (!Array.isArray(exp) || exp.some((x) => typeof x !== "string")) err("expected", "une liste d'étiquettes est attendue");
      else if (rule.check === "sum_to") { if (judge(mg, p, { kind: "labels", labels: exp as string[] }) !== "right") err("expected", `${exp.join(" + ")} ne fait pas le compte`); }
      else if (!sameLabels(exp as string[], sol.labels, rule.check === "order")) err("expected", `la banque annonce ${exp.join(", ")} ; le calcul donne ${sol.labels.join(", ") || "aucune réponse"}`);
      if (rule.check === "sum_to") {
        const values = itemsOf(mg, p.params, rule.over).map((it) => it.env.value as number), target = evaluate(rule.target, env);
        if (values.some((v) => v <= 0)) err("params", "pour remplir, chaque étiquette doit valoir plus que zéro");
        if (mg.mechanic_type !== "tug" && values.some((v) => same(v, target))) err("params", "une étiquette fait déjà le compte à elle seule");
        if (values.reduce((a, b) => a + b, 0) <= target + 1e-9) err("params", "tout prendre suffirait : il faut une étiquette de trop");
      }
      if (mg.mechanic_type === "tug" && "over" in rule) {
        const values = itemsOf(mg, p.params, rule.over).map((it) => it.env.value as number), total = values.reduce((a, b) => a + b, 0);
        if (!same(evaluate((rule as { target: string }).target, env) * 2, total)) err("params", `les deux équipes doivent se partager ${total} : la cible est la moitié`);
      }
      if (mg.view.mechanic_type === "mirror" && "over" in rule) {
        const cols = evaluate(mg.view.cols, env), rows = evaluate(mg.view.rows, env);
        for (const q of p.params[rule.over] as { x: number; y: number }[]) if (!Number.isInteger(q.x) || !Number.isInteger(q.y) || q.x < 0 || q.x >= cols || q.y < 0 || q.y >= rows) err("params", `le carreau (${q.x} ; ${q.y}) sort de la moitié gauche`);
      }
      if (mg.mechanic_type === "beat" && "over" in rule) { const v = itemsOf(mg, p.params, rule.over).map((it) => it.env.value as number); if (v.some((x, i) => i > 1 && !same(x - v[i - 1]!, v[1]! - v[0]!))) err("params", "les nombres doivent se suivre, toujours du même pas"); }
      if ("row" in mg.view && "over" in rule) {
        const { row } = mg.view, all = itemsOf(mg, p.params, rule.over).map((it) => it.label);
        if (all.length % row || all.length / row < 3) err("params", `${all.length} étiquettes : il faut au moins 3 rangées complètes de ${row}`);
        for (let i = 0; i < all.length; i += row) if (all.slice(i, i + row).filter((l) => sol.labels.includes(l)).length !== 1) err("params", `rangée ${i / row + 1} : une seule bonne réponse est attendue`);
      }
      const total = "over" in rule ? (p.params[rule.over] as unknown[]).length : 0;
      if (rule.check === "pick_one" && sol.labels.length !== 1) err("params", `${sol.labels.length} bonne(s) réponse(s) au lieu d'une seule`);
      if (rule.check === "pick_all" && (sol.labels.length < 2 || sol.labels.length === total)) err("params", "il faut au moins deux bonnes réponses et au moins un piège");
      if (rule.check === "order" && mg.mechanic_type === "drag_sort") {
        const start = itemsOf(mg, p.params, rule.over).map((it) => it.label);
        if (sameLabels(start, sol.labels, true)) err("params", "les étiquettes sont déjà rangées au départ");
      }
    } else if (sol.kind === "point") {
      const exp = p.expected as [number, number];
      if (!Array.isArray(exp) || !same(exp[0] ?? NaN, sol.at.x) || !same(exp[1] ?? NaN, sol.at.y)) err("expected", `le calcul donne (${sol.at.x} ; ${sol.at.y})`);
      if (mg.view.mechanic_type === "place_point") {
        const [min, max] = [evaluate(mg.view.min, env), evaluate(mg.view.max, env)], marks = mg.view.marks ? (p.params[mg.view.marks] as { x: number; y: number }[]) : [];
        for (const q of [sol.at, ...marks]) for (const v of [q.x, q.y]) if (!Number.isInteger(v) || v < min || v > max) err("params", `(${q.x} ; ${q.y}) sort du quadrillage`);
        if (marks.some((q) => same(q.x, sol.at.x) && same(q.y, sol.at.y))) err("params", "la réponse est déjà marquée sur le quadrillage");
      }
      if (mg.view.mechanic_type === "pilot") { const [min, max] = [evaluate(mg.view.min, env), evaluate(mg.view.max, env)]; for (const v of [sol.at.x, sol.at.y]) if (!Number.isInteger(v) || v < min || v > max) err("params", `(${sol.at.x} ; ${sol.at.y}) sort de la carte`); }
      if (mg.view.mechanic_type === "mix" && (!Number.isInteger(sol.at.x) || !Number.isInteger(sol.at.y) || sol.at.x < 0 || sol.at.y < 0 || sol.at.x + sol.at.y > evaluate(mg.view.max, env))) err("params", `${sol.at.x} et ${sol.at.y} couches ne tiennent pas dans le récipient`);
    } else if (rule.check === "pairs" && (sol.bins.some((b) => b.length !== 1) || new Set(sol.bins.flat()).size !== sol.bins.length || (p.params[rule.with] as unknown[]).length !== sol.bins.length)) {
      err("params", "chaque étiquette de gauche doit avoir une seule amie à droite, et aucune ne reste seule");
    } else if (THROWN.includes(mg.mechanic_type) && sol.bins.some((b) => !b.length)) {
      err("params", "il faut au moins une carte de chaque côté");
    } else if (!Array.isArray(p.expected) || p.expected.length !== sol.bins.length || !sol.bins.every((b, i) => Array.isArray(p.expected) && Array.isArray((p.expected as string[][])[i]) && sameLabels(b, (p.expected as string[][])[i]!, false))) {
      err("expected", `le calcul donne ${sol.bins.map((b) => `[${b.join(", ")}]`).join(" ")}`);
    }

    // 4. Gestes à viser : bornes, tolérance, départ.
    if (rule.check === "within_tolerance" && "tick" in mg.view && sol.kind === "number") {
      const [min, max, tick] = [mg.view.min, mg.view.max, mg.view.tick].map((f) => evaluate(f, env)) as [number, number, number];
      range = max - min;
      if (range <= 0) err("view", `bornes incohérentes : de ${min} à ${max}`);
      if (!same(Math.round(range / tick) * tick, range)) err("view", `les graduations (${tick}) ne tombent pas sur la fin de l'axe (${max})`);
      if (p.tolerance === null) err("tolerance", "ce geste demande une tolérance");
      else {
        if (sol.value < min || sol.value > max) err("expected", `${sol.value} est en dehors de [${min} ; ${max}]`);
        if (mg.view.mechanic_type === "zoom") {
          // On touche des intervalles : la marge est la moitié du dernier, et le nombre ne tombe jamais sur un bord.
          const step = tick / 10 ** (mg.view.depth - 1), at = (sol.value - min) / step;
          if (!same(p.tolerance, step / 2)) err("tolerance", `la moitié d'un intervalle est attendue (${step / 2})`);
          if (same(at, Math.round(at))) err("expected", `${sol.value} est au bord de deux intervalles`);
        } else if (p.tolerance / range < rules.playability.min_tolerance_ratio) err("tolerance", "trop fine pour un doigt");
        if (p.tolerance >= tick) err("tolerance", `la graduation voisine (à ${tick}) serait acceptée`);
        // « Monde à l'envers » fait partir le curseur de l'autre bout : on vérifie les deux.
        if (!["zoom", "hammer", "ride"].includes(mg.mechanic_type) && Math.min(sol.value - min, max - sol.value) < p.tolerance * rules.modifiers.guides_off_tolerance_mult) err("expected", "réponse trop proche du départ du curseur : ne rien faire suffirait");
      }
    } else if (p.tolerance !== null) err("tolerance", "ce geste ne demande pas de tolérance (mettre null)");
    if (mg.mechanic_type === "keypad_fast" && typeof p.expected === "number") {
      if (!Number.isInteger(p.expected)) err("expected", "le pavé numérique n'accepte que des entiers");
      if (p.expected < 0 && !(mg.view.mechanic_type === "keypad_fast" && mg.view.allow_negative)) err("expected", "réponse négative, mais le pavé n'a pas de touche « − »");
    }
    if (typeof p.expected === "number") checkCount(mg, p.expected, env, err);
    if (mg.view.mechanic_type === "tap_count" && typeof p.expected === "number" && (!Number.isInteger(p.expected) || p.expected < 2 || p.expected > rules.playability.max_taps)) err("expected", `entre 2 et ${rules.playability.max_taps} coups attendus`);
    if (mg.view.mechanic_type === "paint" && typeof p.expected === "number") {
      const [rows, cols] = [evaluate(mg.view.rows, env), evaluate(mg.view.cols, env)];
      if (!Number.isInteger(rows) || !Number.isInteger(cols) || rows < 1 || cols < 2 || rows > 6 || cols > 10) err("view", `quadrillage impossible : ${rows} × ${cols}`);
      if (!Number.isInteger(p.expected) || p.expected < 1 || p.expected >= rows * cols) err("expected", `${p.expected} cases à colorier sur ${rows * cols}`);
    }
    const mult = mg.visual_guides.length ? rules.modifiers.guides_off_tolerance_mult : 1;
    const chance = luck(mg, p, range, mult);
    if (chance > rules.playability.max_luck) err("params", `trop facile au hasard : ${Math.round(chance * 100)} % de chances`);

    // 5. La correction dit-elle la vérité ?
    const { answer, trap } = p.correction;
    if (answer.length + trap.length > rules.correction.max_chars) err("correction", `trop longue : ${answer.length + trap.length} caractères (${rules.correction.max_chars} au plus)`);
    for (const [name, text] of [["answer", answer], ["trap", trap]] as const) {
      const r = checkRelations(text, xOf(mg, p.params));
      relations.checked += r.checked;
      relations.unread.push(...r.unread.map((u) => `${p.id} : ${u}`));
      for (const w of r.wrong) err(`correction.${name}`, `égalité ou comparaison fausse : « ${w} »`);
    }
    // Un encadrement se dit par ses deux bornes ; un nombre comme √40 ne s'écrit pas autrement.
    const told = (v: number) => mg.mechanic_type === "zoom" ? mentions(answer, Math.floor(v)) && mentions(answer, Math.ceil(v)) || mentions(answer, v) : mentions(answer, v);
    if (sol.kind === "number" && !told(sol.value)) err("correction.answer", `la bonne valeur (${sol.value}) n'apparaît pas dans « ${answer} »`);
    // Une affirmation fausse n'est jamais recopiée : la correction donne le bon résultat du même calcul.
    const spec = "over" in rule ? mg.param_schema.fields[rule.over] : undefined, claims = spec?.type === "list" && spec.of === "claim";
    const lhs = (claim: string) => claim.split(/ [=<>] /)[0]!;
    if (sol.kind === "labels" && rule.check !== "mirror") {
      let from = 0;
      for (const label of sol.labels) {
        const at = answer.indexOf(claims ? `${lhs(label)} ` : label, rule.check === "order" ? from : 0);
        if (at < 0) err("correction.answer", `« ${label} » manque (ou n'est pas à sa place) dans « ${answer} »`);
        else from = at + label.length;
      }
    }
    if (sol.kind === "point") for (const v of [sol.at.x, sol.at.y]) if (!mentions(answer, v)) err("correction.answer", `la bonne valeur (${v}) n'apparaît pas dans « ${answer} »`);
    if (rule.check === "pairs" && sol.kind === "bins") itemsOf(mg, p.params, rule.over).forEach((it, i) => { if (!["=", "→"].some((s) => answer.includes(`${it.label} ${s} ${sol.bins[i]![0]}`))) err("correction.answer", `« ${it.label} = ${sol.bins[i]![0]} » manque dans « ${answer} »`); });
    if (sol.kind === "bins" && claims) { if (!sol.bins.some((b) => b.every((label) => answer.includes(lhs(label))))) err("correction.answer", `ni les affirmations vraies ni les fausses ne sont toutes dans « ${answer} »`); }
    else if (sol.kind === "bins" && THROWN.includes(mg.mechanic_type)) sol.bins.forEach((b) => b.forEach((label) => { if (!answer.includes(label)) err("correction.answer", `« ${label} » manque dans « ${answer} »`); }));
    if (sol.kind === "bins" && mg.view.mechanic_type === "drag_sort") {
      const slots = mg.view.slots;
      sol.bins.forEach((b, i) => b.forEach((label) => { if (!answer.includes(`${label} ${slots[i]}`)) err("correction.answer", `« ${label} ${slots[i]} » manque dans « ${answer} »`); }));
    }
    fill(mg.prompt, p.params);
    if (mg.reverse && sol.kind === "labels") {
      const turned = solve(variantOf(mg, true), p.params), all = itemsOf(mg, p.params, (rule as { over: string }).over).length;
      fill(mg.reverse.prompt, p.params);
      if (turned.kind !== "labels" || turned.labels.length + sol.labels.length !== all || turned.labels.some((l) => sol.labels.includes(l))) err("params", "la consigne à l'envers doit viser exactement les autres étiquettes");
      else for (const l of turned.labels) if (!trap.includes(claims ? `${lhs(l)} ` : l)) err("correction.trap", `« ${l} » manque dans « ${trap} » (c'est la réponse quand la consigne est à l'envers)`);
    }
  } catch (e) {
    err("params", e instanceof FormulaError || e instanceof Error ? e.message : String(e));
  }
  if (p.correction.answer === p.correction.trap) warn("correction", "la réponse et le piège disent la même chose");
  return !before.failed;
}

// ── Le reste du contenu ────────────────────────────────────────────────────────

const luminance = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((s, c, i) => s + c * [0.2126, 0.7152, 0.0722][i]!, 0);
const contrast = (a: string, b: string) => { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p) as [number, number]; return (x + 0.05) / (y + 0.05); };

function checkModifiers(list: Modifier[], microgames: Microgame[], rules: Rules, say: Say, warn: Say): void {
  const ids = new Set(list.map((m) => m.id));
  for (const m of list) {
    if (m.tempo_cap_mult === undefined && !m.hide_visual_guides && !m.mirror_ui && !m.extra_lives) say(m.id, "ce modificateur ne change rien au jeu");
    if (m.scope === "auto" && !microgames.some((g) => g.tempo_cap_modifier_id === m.id)) say(m.id, "modificateur automatique qu'aucun micro-jeu n'utilise");
    for (const other of m.incompatible_with) {
      if (!ids.has(other)) say(m.id, `incompatible avec un modificateur inconnu « ${other} »`);
      else if (!list.find((x) => x.id === other)!.incompatible_with.includes(m.id)) say(m.id, `« ${other} » doit aussi déclarer cette incompatibilité`);
    }
    if (m.hide_visual_guides) {
      const share = microgames.filter((g) => g.visual_guides.length).length / microgames.length;
      if (share < 1 / 5) warn(m.id, `n'agit que sur ${Math.round(share * 100)} % des micro-jeux`);
    }
  }
  // Toutes les combinaisons permises laissent au moins une vie dans chaque mode.
  const run = list.filter((m) => m.scope === "run");
  const combos = run.flatMap((a, i) => [[a], ...run.slice(i + 1).filter((b) => !a.incompatible_with.includes(b.id)).map((b) => [a, b])]);
  if (rules.modifiers.max_active > 2) say("max_active", "la vérification des combinaisons ne couvre que deux modificateurs à la fois");
  for (const [mode, m] of Object.entries(rules.modes)) for (const combo of combos) {
    if (m.lives !== null && m.lives + combo.reduce((s, x) => s + (x.extra_lives ?? 0), 0) < 1) say(combo.map((x) => x.id).join(" + "), `ne laisse aucune vie en mode « ${mode} »`);
  }
}

function checkDifficulty(c: Content, say: Say, sayP: Say): void {
  const { difficulties, daily_difficulty, mastery } = c.rules;
  for (const id of duplicates(difficulties.map((d) => d.id))) say("difficulties", `« ${id} » en double`);
  if (!difficulties.some((d) => d.id === daily_difficulty)) say("daily_difficulty", `difficulté inconnue « ${daily_difficulty} »`);
  difficulties.forEach((d, i) => {
    const before = difficulties[i - 1];
    if (before && (d.score_mult <= before.score_mult || d.start_mult < before.start_mult || d.pranks.every > before.pranks.every)) say(`difficulties.${d.id}`, `doit être plus difficile et mieux payée que « ${before.id} »`);
  });
  for (const { id, questions: { tier_from_round: [t1, t2, t3] } } of difficulties) if (t1 !== 1 || t2 < t1 || t3 < t2) say(`difficulties.${id}.questions.tier_from_round`, "l'effort 1 doit sortir dès la manche 1, puis 2, puis 3");
  const { stagings } = c.rules, [plain] = stagings;
  for (const id of duplicates(stagings.map((x) => x.id))) say("stagings", `« ${id} » en double`);
  if (plain!.place !== "top" || plain!.motion !== "still") say("stagings", "la première mise en place est la plus simple : en haut, sans bouger");
  if (new Set(stagings.filter((x) => x.motion !== "drift").map((x) => x.place)).size < 3) say("stagings", "il faut au moins 3 places différentes sans question qui se promène");
  if (mastery.map((m) => m.id).join() !== "bronze,argent,or" || mastery.some((m, i) => i > 0 && m.wins <= mastery[i - 1]!.wins)) say("mastery", "médailles attendues dans l'ordre : bronze, argent, or, de plus en plus exigeantes");
  for (const p of c.pranks) for (const f of p.friends) if (!c.characters.some((x) => x.id === f)) sayP(p.id, `personnage inconnu « ${f} »`);
  for (const t of duplicates(c.pranks.map((p) => p.type))) sayP(t, "deux farces font la même chose");
  for (const k of MECHANICS) if (c.pranks.filter((p) => !p.not_with.includes(k)).length < 4) sayP(k, "moins de 4 farces possibles avec ce geste");
}

function checkAudio(c: Content, say: Say): void {
  const { themes, jingles, sfx, cues, screens } = c.audio;
  const ids = { jingle: new Set(jingles.map((j) => j.id)), sfx: new Set(sfx.map((s) => s.id)) };
  for (const cue of CUES) { const k = cues[cue]; if (!k) say(`cues.${cue}`, "moment du jeu sans son"); else if (!ids[k.kind].has(k.id)) say(`cues.${cue}`, `son inconnu « ${k.id} »`); }
  for (const [s, id] of Object.entries(screens)) if (!themes.some((t) => t.id === id)) say(`screens.${s}`, `thème inconnu « ${id} »`);
  for (const ch of c.characters) if (themes.filter((t) => t.character_id === ch.id).length !== 1) say(ch.id, "chaque personnage doit avoir exactement un thème musical");
  const steps = (p: string) => p.split(" ").length;
  for (const t of themes) {
    if (t.character_id && !c.characters.some((ch) => ch.id === t.character_id)) say(t.id, `personnage inconnu « ${t.character_id} »`);
    const n = steps(t.voices.lead.notes);
    if (n % (t.steps_per_beat * 4) !== 0) say(t.id, `${n} pas : la boucle ne fait pas un nombre entier de mesures`);
    const lengths = [...ROLES.map((r) => [r, steps(t.voices[r].notes)] as const), ...DRUMS.map((d) => [d, t.drums[d].length] as const)];
    for (const [part, len] of lengths) if (len !== n) say(t.id, `« ${part} » a ${len} pas, la mélodie en a ${n}`);
  }
  for (const j of jingles) {
    if (j.harmony && steps(j.harmony) !== steps(j.lead)) say(j.id, "l'harmonie et la mélodie n'ont pas la même longueur");
    const sec = (steps(j.lead) * 60) / (j.bpm * j.steps_per_beat);
    if (sec > 3) say(j.id, `jingle trop long : ${sec.toFixed(1)} s (3 s au plus)`);
  }
}

export function validateContent(raw: RawContent): Report {
  const issues: Issue[] = [];
  const at = (file: string, level: Issue["level"] = "error"): Say => (where, message) => { issues.push({ level, file, where, message }); };
  const parse = <S extends z.ZodType>(schema: S, data: unknown, file: string): z.infer<S> | null => {
    const r = schema.safeParse(data);
    if (!r.success) for (const i of r.error.issues) at(file)(describePath(data, i.path), i.message);
    return r.success ? r.data : null;
  };
  const report: Report = { ok: false, issues, content: null, timings: [], capsules: null, relations: { checked: 0, unread: [] } };

  const characters = parse(CharactersFile, raw.characters, "characters.json")?.characters;
  const microgames = parse(MicrogamesFile, raw.microgames, "microgames.json")?.microgames;
  const modifiers = parse(ModifiersFile, raw.modifiers, "modifiers.json")?.modifiers;
  const pranks = parse(PranksFile, raw.pranks, "pranks.json")?.pranks;
  const coll = parse(CollectiblesFile, raw.collectibles, "collectibles.json");
  const achievements = parse(AchievementsFile, raw.achievements, "achievements.json")?.achievements;
  const avatars = parse(AvatarsFile, raw.avatars, "avatars.json")?.avatars;
  const rules = parse(Rules, raw.rules, "rules.json");
  const audio = parse(AudioFile, raw.audio, "audio.json");
  const scenes = parse(ScenesFile, raw.scenes, "scenes.json");
  const texts = parse(TextsFile, raw.texts, "texts.json");
  const banks = raw.presets.map((f) => ({ file: f.file, bank: parse(PresetsFile, f.data, f.file) }));
  if (!characters || !microgames || !modifiers || !pranks || !coll || !achievements || !avatars || !rules || !audio || !scenes || !texts || banks.some((b) => !b.bank)) return report;

  const presets = banks.flatMap((b) => b.bank!.presets);
  const content: Content = { characters, microgames, modifiers, pranks, categories: coll.categories, collectibles: coll.collectibles, achievements, avatars, rules, audio, scenes, texts, presets };

  // Identifiants uniques.
  const idLists: [string, { id: string }[]][] = [["characters.json", characters], ["microgames.json", microgames], ["modifiers.json", modifiers], ["pranks.json", pranks], ["collectibles.json", coll.collectibles],
    ["collectibles.json", coll.categories], ["achievements.json", achievements], ["avatars.json", avatars], ["math-presets", presets], ["audio.json", [...audio.themes, ...audio.jingles, ...audio.sfx]]];
  for (const [file, list] of idLists) for (const id of duplicates(list.map((x) => x.id))) at(file)(id, "identifiant en double");

  // Personnages.
  const sayC = at("characters.json"), warnC = at("characters.json", "warning");
  for (const c of characters) {
    const boss = microgames.find((m) => m.id === c.boss_microgame_id);
    if (!boss) sayC(c.id, `boss inconnu « ${c.boss_microgame_id} »`);
    else if (!boss.is_boss || boss.character_id !== c.id) sayC(c.id, `« ${boss.id} » n'est pas un boss de ce personnage`);
    const own = microgames.filter((m) => m.character_id === c.id);
    if (own.filter((m) => !m.is_boss).length < rules.picker.min_variety) sayC(c.id, `moins de ${rules.picker.min_variety} micro-jeux : le chapitre tournerait en rond`);
    if (new Set(own.map((m) => m.mechanic_type)).size < 8) sayC(c.id, "moins de 8 gestes différents : les parties se ressembleraient");
    for (const m of own) if (!c.theme_tags.includes(m.preset_bank)) sayC(c.id, `theme_tags oublie « ${m.preset_bank} » (${m.id})`);
    for (const t of c.theme_tags) if (!own.some((m) => m.preset_bank === t)) sayC(c.id, `aucun micro-jeu pour le thème « ${t} »`);
    if (contrast(c.archetype_color, c.accent_color) < 1.8) warnC(c.id, "les deux couleurs se distinguent mal l'une de l'autre");
    if (contrast(c.archetype_color, "#FFFFFF") < 3 && contrast(c.archetype_color, "#000000") < 4.5) warnC(c.id, "aucun texte lisible sur la couleur principale");
  }
  for (const field of ["archetype_color", "boss_microgame_id"] as const) for (const v of duplicates(characters.map((c) => c[field]))) sayC(field, `« ${v} » sert à deux personnages`);
  for (const v of duplicates(characters.map((c) => c.house_rule.type))) sayC("house_rule", `« ${v} » sert à deux personnages`);
  for (const c of characters) {
    const bursts = microgames.some((m) => m.character_id === c.id && !m.is_boss && m.phases > 1);
    if (bursts !== (c.house_rule.type === "burst")) sayC(c.id, "les rafales vont avec la règle « burst », et seulement avec elle");
    for (const text of [c.house_rule.description, c.house_rule.stamp, c.house_rule.announce]) for (const [, k] of text?.matchAll(/\{(\w+)\}/g) ?? [])
      if (k === "n" ? text === c.house_rule.description : typeof (c.house_rule as Record<string, unknown>)[k!] !== "number") sayC(c.id, `trou inconnu « {${k}} » dans la règle de la maison`);
    if (c.house_rule.type === "clean_cut" && !microgames.some((m) => m.character_id === c.id && !m.is_boss && m.validator_rule.check === "within_tolerance")) sayC(c.id, "« clean_cut » demande un micro-jeu à viser");
  }
  for (const v of duplicates(characters.map((c) => c.gimmick.type))) sayC("gimmick", `« ${v} » sert à deux personnages`);

  // Micro-jeux.
  const file = "microgames.json", sayM = at(file);
  if (microgames.filter((m) => !m.is_boss).length < 12) sayM("microgames", "il faut au moins 12 micro-jeux hors boss");
  if (microgames.filter((m) => m.is_boss).length < 3) sayM("microgames", "il faut au moins 3 boss");
  for (const k of MECHANICS) if (!microgames.some((m) => m.mechanic_type === k && !m.is_boss)) sayM("microgames", `aucun micro-jeu n'utilise le geste « ${k} »`);
  const modIds = new Map(modifiers.map((m) => [m.id, m]));
  for (const m of microgames) {
    const say: Say = (where, message) => sayM(`${m.id} · ${where}`, message);
    if (!characters.some((c) => c.id === m.character_id)) say("character_id", `personnage inconnu « ${m.character_id} »`);
    if (m.is_boss && !characters.some((c) => c.boss_microgame_id === m.id)) say("is_boss", "boss qu'aucun personnage n'utilise");
    if (m.tempo_cap_modifier_id !== null) {
      const mod = modIds.get(m.tempo_cap_modifier_id);
      if (!mod) say("tempo_cap_modifier_id", `modificateur inconnu « ${m.tempo_cap_modifier_id} »`);
      else if (mod.scope !== "auto" || mod.tempo_cap_mult === undefined) say("tempo_cap_modifier_id", `« ${mod.id} » doit être automatique et plafonner le tempo`);
    }
    checkMicrogame(m, say);
  }
  const formulasOk = !issues.some((i) => i.level === "error" && i.file === file);

  // Lots de paramètres.
  const good: Preset[] = [];
  for (const { file: f, bank } of banks) {
    if (f !== `math-presets/${bank!.theme}.json`) at(f)("theme", `le thème « ${bank!.theme} » ne correspond pas au nom du fichier`);
    const seen = new Map<string, string>();
    for (const p of bank!.presets) {
      const say: Say = (where, message) => at(f)(`${p.id} · ${where}`, message);
      const warn: Say = (where, message) => at(f, "warning")(`${p.id} · ${where}`, message);
      const mg = microgames.find((m) => m.id === p.microgame_id);
      if (!mg) { say("microgame_id", `micro-jeu inconnu « ${p.microgame_id} »`); continue; }
      if (mg.preset_bank !== bank!.theme) say("microgame_id", `« ${mg.id} » cherche ses lots dans « ${mg.preset_bank} »`);
      const key = p.microgame_id + JSON.stringify(p.params);
      if (seen.has(key)) say("params", `mêmes paramètres que ${seen.get(key)}`);
      seen.set(key, p.id);
      if (formulasOk && checkPreset(mg, p, rules, say, warn, report.relations)) good.push(p);
    }
  }

  // Quantité, classes et temps de jeu.
  const play = rules.playability;
  for (const m of microgames) {
    const own = good.filter((p) => p.microgame_id === m.id);
    const min = m.is_boss ? play.min_presets_boss : play.min_presets_regular;
    if (own.length < min) sayM(m.id, `${own.length} lot(s) valide(s), il en faut au moins ${min}`);
    if (!own.length) continue;
    const row = timing(m, own, modifiers, rules);
    report.timings.push(row);
    const start = atStart(m, own, rules);
    if (start.have < start.needed) sayM(m.id, `durée trop courte : ${start.have.toFixed(1)} s au rythme de départ, ${start.needed.toFixed(1)} s nécessaires (« ${start.tightest} »)`);
    if (m.is_boss) {
      // Un combat ne doit pas s'éterniser : les épreuves empruntées les plus longues, puis sa propre question.
      for (const g of guestsOf(content, m, "3e")) {
        const t = atStart({ ...g, phases: 1 }, good.filter((p) => p.microgame_id === g.id), rules, guestSeconds(content, g));
        if (t.have < t.needed) sayM(m.id, `l'épreuve « ${g.id} » n'a pas le temps d'être jouée : ${t.have.toFixed(1)} s au rythme de départ, ${t.needed.toFixed(1)} s nécessaires`);
      }
      const guests = guestsOf(content, m, "3e").map((g) => Math.max(guestSeconds(content, g), timing({ ...g, phases: 1 }, good.filter((p) => p.microgame_id === g.id), modifiers, rules, m).available));
      const longest = Math.max(m.base_duration_sec, row.available) + guests.sort((a, b) => b - a).slice(0, rules.boss.guests).reduce((a, b) => a + b, 0);
      if (longest > play.max_clock_sec.boss) sayM(m.id, `combat trop long : ${longest.toFixed(1)} s (${play.max_clock_sec.boss} s au plus)`);
    }
    const max = m.is_boss ? play.max_boss_sec : m.phases > 1 ? play.max_burst_sec : play.max_regular_sec;
    const clock = m.is_boss ? play.max_clock_sec.boss : m.phases > 1 ? play.max_clock_sec.burst : play.max_clock_sec.regular;
    if (row.available > clock) sayM(m.id, `question trop lourde pour un jeu de rapidité : il faudrait laisser ${row.available.toFixed(1)} s au tempo maximal (${clock} s au plus, « ${row.tightest} »). Étiquettes plus simples ou moins nombreuses`);
    if (m.base_duration_sec > max) sayM(m.id, `trop long pour un micro-jeu : ${m.base_duration_sec} s (${max} s au plus)`);
  }
  LEVELS.forEach((level, i) => {
    const open = (m: Microgame) => good.filter((p) => p.microgame_id === m.id && LEVELS.indexOf(p.level) <= i).length;
    for (const c of openCharacters(content, level)) {
      const own = microgames.filter((m) => m.character_id === c.id);
      if (own.filter((m) => !m.is_boss && open(m) >= 4).length < rules.picker.min_variety) sayC(c.id, `en ${level}, moins de ${rules.picker.min_variety} micro-jeux avec au moins 4 lots`);
      for (const b of own.filter((m) => m.is_boss)) if (open(b) < b.phases) sayC(c.id, `en ${level}, pas assez de lots pour le boss`);
        else if (new Set(guestsOf(content, b, level).map((m) => m.mechanic_type)).size < rules.boss.guests) sayC(c.id, `en ${level}, moins de ${rules.boss.guests} gestes différents à prêter au boss`);
      // Un chapitre doit parler à l'élève : au moins trois micro-jeux avec une question de sa classe ou presque.
      if (i > 1 && playable(content, { kind: "character", id: c.id }, level).filter((m) => openPresets(content, m, level).some((p) => i - LEVELS.indexOf(p.level) <= rules.picker.max_level_gap)).length < rules.picker.min_variety / 2) warnC(c.id, `en ${level}, les questions sont presque toutes d'une classe bien plus basse`);
    }
  });

  for (const c of characters) for (const p of good) if (microgames.find((m) => m.id === p.microgame_id)!.character_id === c.id && LEVELS.indexOf(p.level) < LEVELS.indexOf(c.from_level)) sayC(c.id, `${p.id} est une question de ${p.level}, mais le stand n'ouvre qu'en ${c.from_level}`);
  if (openCharacters(content, "6e").length < 5) sayC("from_level", "il faut au moins 5 stands ouverts dès la 6e");

  checkDifficulty(content, at("rules.json"), at("pranks.json"));
  checkModifiers(modifiers, microgames, rules, at("modifiers.json"), at("modifiers.json", "warning"));

  // Règles.
  const sayR = at("rules.json");
  if (!rules.tempo.cap_choices.some((c) => c.id === rules.settings_defaults.tempo_cap)) sayR("settings_defaults.tempo_cap", "choix inconnu");
  if (!rules.correction.choices.some((c) => c.id === rules.settings_defaults.correction)) sayR("settings_defaults.correction", "choix inconnu");
  for (const [mode, m] of Object.entries(rules.modes)) {
    // Le jeu libre est justement sans fin : c'est le joueur qui l'arrête.
    if (mode !== "free" && m.lives === null && m.rounds_total === null) sayR(`modes.${mode}`, "sans vies ni nombre de manches, la partie ne finirait jamais");
    if (m.rounds_before_boss !== null && m.rounds_total === null && mode === "story") {
      const reached = 1 + Math.floor((m.rounds_before_boss - 1) / m.speed_up_every) * m.speed_up_step;
      if (reached <= 1) sayR(`modes.${mode}`, "le tempo n'accélère jamais avant le boss");
    }
  }
  const d = rules.modes.daily;
  if (!d.same_for_all || d.lives !== null || d.rounds_total === null || d.rounds_before_boss !== d.rounds_total - 1) sayR("modes.daily", "le défi du jour doit être une même série pour tous, sans vies, qui finit par son boss");
  if (rules.modes.relay.rounds_total === null || rules.modes.relay.rounds_total % 2) sayR("modes.relay.rounds_total", "nombre pair attendu : autant de manches pour chaque joueur");

  if (rules.tempo.last_seconds >= Math.min(...microgames.map((m) => m.base_duration_sec / rules.modes.mixtape.max_mult))) sayR("tempo.last_seconds", "le tic-tac durerait tout le micro-jeu");
  if (rules.picker.level_weights.some((w) => !(w > 0))) sayR("picker.level_weights", "un poids nul cacherait des questions");

  // Bibelots.
  const sayB = at("collectibles.json");
  const drawn = coll.collectibles.filter((c) => c.capsule_weight !== null), trophies = coll.collectibles.filter((c) => c.won_by !== null);
  const weight = drawn.reduce((s, c) => s + c.capsule_weight!, 0);
  for (const c of coll.collectibles) if ((c.capsule_weight === null) !== (c.won_by !== null) || (c.duplicate_points === null) !== (c.won_by !== null)) sayB(c.id, "un bibelot sort des capsules (poids et points) ou se gagne (won_by), pas les deux");
  for (const c of characters) for (const d of rules.difficulties) { const n = trophies.filter((t) => t.won_by!.character_id === c.id && t.won_by!.difficulty === d.id).length; if (n !== 1) sayB(`${c.id} · ${d.id}`, `${n} trophée(s) au lieu d'un`); }
  if (trophies.length !== characters.length * rules.difficulties.length) sayB("won_by", "un trophée cite un personnage ou une difficulté inconnus");
  for (const c of coll.collectibles) {
    if (!coll.categories.some((k) => k.id === c.category)) sayB(c.id, `catégorie inconnue « ${c.category} »`);
    if (c.capsule_weight !== null && c.capsule_weight / weight < 0.002) sayB(c.id, "presque introuvable : moins de 2 chances sur 1 000 par capsule");
    if (c.duplicate_points !== null && c.duplicate_points >= rules.capsules.exchange_points[c.rarity]) sayB(c.id, "un doublon rapporte autant que le prix d'échange : points gratuits");
  }
  for (const k of coll.categories) if (!coll.collectibles.some((c) => c.category === k.id)) sayB(k.id, "catégorie vide");
  for (const v of duplicates(coll.collectibles.map((c) => c.visual_preset.drawing))) sayB(v, "dessin utilisé par deux bibelots");
  const mean = (r: string) => { const l = drawn.filter((c) => c.rarity === r); return l.reduce((s, c) => s + c.capsule_weight!, 0) / l.length; };
  RARITIES.forEach((r, i) => {
    if (Number.isNaN(mean(r))) sayB(r, "aucun bibelot de cette rareté");
    else if (i > 0 && mean(r) >= mean(RARITIES[i - 1]!)) sayB(r, `plus fréquent que « ${RARITIES[i - 1]} »`);
  });
  const average = averageCapsules(drawn, rules);
  report.capsules = { average, runs: storyRuns(average, rules) };
  if (average > rules.capsules.max_average_capsules) sayB("collection", `${average.toFixed(0)} capsules en moyenne pour tout réunir (${rules.capsules.max_average_capsules} au plus)`);

  // Amitié : des goûts qui existent, une confidence par niveau, des tenues que l'on peut gagner.
  const { friendship } = rules, tiers = friendship.levels.length;
  friendship.levels.forEach((l, i) => { if (i && l.points <= friendship.levels[i - 1]!.points) at("rules.json")(`friendship (${l.label})`, "chaque niveau doit demander plus de points que le précédent"); });
  if (friendship.greeting_level > tiers) at("rules.json")("friendship.greeting_level", "niveau d'amitié inconnu");
  if (!(friendship.taste_mult.plain < friendship.taste_mult.like && friendship.taste_mult.like < friendship.taste_mult.love)) at("rules.json")("friendship.taste_mult", "un coup de cœur doit compter plus qu'un cadeau aimé, et lui plus qu'un cadeau quelconque");
  for (const c of characters) {
    const f = c.friend;
    for (const id of f.likes) if (!drawn.some((x) => x.category === id)) sayC(`${c.id} · likes`, `aucun bibelot à offrir dans la catégorie « ${id} »`);
    for (const id of f.loves) if (!drawn.some((x) => x.id === id)) sayC(`${c.id} · loves`, `« ${id} » ne sort pas des capsules : impossible à offrir`);
    if (f.secrets.length !== tiers) sayC(`${c.id} · secrets`, `${f.secrets.length} confidence(s) pour ${tiers} niveaux d'amitié`);
    for (const o of f.outfits) if (o.level > tiers) sayC(`${c.id} · ${o.id}`, "tenue impossible à gagner : ce niveau d'amitié n'existe pas");
  }
  for (const id of duplicates(characters.flatMap((c) => c.friend.loves))) sayC("loves", `« ${id} » est le coup de cœur de deux personnages`);
  for (const id of duplicates(characters.flatMap((c) => c.friend.outfits.map((o) => o.id)))) sayC("outfits", `tenue « ${id} » en double`);
  const befriend = averageFriends(drawn, characters, rules);
  if (befriend > friendship.max_average_capsules) sayB("amitié", `${befriend.toFixed(0)} capsules en moyenne pour être le meilleur ami de tout le monde (${friendship.max_average_capsules} au plus)`);

  // Succès.
  const maxMult = Math.max(...Object.values(rules.modes).map((m) => m.max_mult)) + Math.max(...rules.difficulties.map((d) => d.extra_max_mult));
  const possible = (k: Condition, say: (m: string) => void) => {
    if (k.type === "tempo_reached" && k.mult > maxMult) say(`impossible : le tempo ne dépasse jamais ×${maxMult}`);
    if ((k.type === "bosses_beaten" || k.type === "boss_perfect") && k.count > characters.length) say(`impossible : il n'y a que ${characters.length} boss`);
    if (k.type === "collection_count" && k.count > coll.collectibles.length) say(`impossible : il n'y a que ${coll.collectibles.length} bibelots`);
    if (k.type === "boss_beaten" && !microgames.some((m) => m.id === k.microgame_id && m.is_boss)) say(`boss inconnu « ${k.microgame_id} »`);
    if (k.type === "modifier_run" && modIds.get(k.modifier_id)?.scope !== "run") say(`modificateur inconnu ou automatique « ${k.modifier_id} »`);
    if (k.type === "fast_answers" && Math.abs(k.time_left_ratio * 10 - Math.round(k.time_left_ratio * 10)) > 1e-9) say("part de temps attendue par dixièmes (0,5 ; 0,6…) : les statistiques sont rangées ainsi");
    if (k.type === "crowns" && (k.count > characters.length || !rules.difficulties.some((d) => d.id === k.difficulty))) say("difficulté inconnue, ou plus de personnages qu'il n'y en a");
    if (k.type === "friends" && (k.count > characters.length || k.level > rules.friendship.levels.length)) say("plus de personnages ou de niveaux d'amitié qu'il n'y en a");
    if (k.type === "friend_of" && (!characters.some((c) => c.id === k.character_id) || k.level > rules.friendship.levels.length)) say("personnage ou niveau d'amitié inconnu");
    if (k.type === "gold_characters" && k.count > characters.length) say("plus de personnages qu'il n'y en a");
    if ((k.type === "games_found" || k.type === "medals") && k.count > microgames.length) say(`impossible : il n'y a que ${microgames.length} mini-jeux`);
    if (k.type === "perfect_run" && rules.modes[k.mode].lives === null) say("ce mode n'a pas de vies à perdre");
    if (k.type === "stamps" && !rules.stamps.some((g) => g.id === k.grade)) say(`tampon inconnu « ${k.grade} »`);
    if (k.type === "mechanic_wins" && !microgames.some((m) => m.mechanic_type === k.mechanic)) say(`aucun micro-jeu avec le geste « ${k.mechanic} »`);
  };
  for (const a of achievements) possible(a.condition, (m) => at("achievements.json")(a.id, m));

  // Avatars : de quoi choisir dès le début, et une consigne qui dit le vrai nombre.
  if (avatars.filter((a) => !a.condition).length < 4) at("avatars.json")("avatars", "au moins 4 avatars offerts");
  for (const a of avatars) {
    const say = (m: string) => at("avatars.json")(a.id, m), { picture: pic, condition: k } = a;
    if (pic.type === "character" && !characters.some((c) => c.id === pic.character_id)) say(`personnage inconnu « ${pic.character_id} »`);
    if (!k) continue;
    possible(k, say);
    if ("count" in k && k.count > 1 && !new RegExp(`(^|\\D)${k.count}(\\D|$)`).test(a.how!)) say(`la consigne ne dit pas le nombre demandé (${k.count})`);
  }

  // Tampons : de plus en plus difficiles, et le plus beau reste possible.
  const { stamps, modes: { daily } } = rules;
  stamps.forEach((g, i) => { if (i && g.wins <= stamps[i - 1]!.wins) at("rules.json")(`stamps (${g.id})`, "chaque tampon doit demander plus de réussites que le précédent"); });
  if (stamps.at(-1)!.wins > (daily.rounds_total ?? 0)) at("rules.json")("stamps", `le défi du jour n'a que ${daily.rounds_total} manches`);

  checkAudio(content, at("audio.json"));

  // Décors : un par personnage, un par micro-jeu, un par modificateur, et rien en trop.
  const sayS = at("scenes.json");
  const covers = (where: string, have: string[], want: string[]) => {
    for (const id of want) if (!have.includes(id)) sayS(`${where}.${id}`, "décor manquant");
    for (const id of have) if (!want.includes(id)) sayS(`${where}.${id}`, "inconnu ailleurs dans le contenu");
  };
  covers("characters", Object.keys(scenes.characters), characters.map((c) => c.id));
  covers("microgames", Object.keys(scenes.microgames), microgames.map((m) => m.id));
  covers("pranks", Object.keys(scenes.pranks), pranks.map((p) => p.id));
  covers("difficulties", Object.keys(scenes.difficulties), rules.difficulties.map((d) => d.id));
  covers("crowns", Object.keys(scenes.crowns), rules.difficulties.map((d) => d.id));
  covers("stamps.inks", Object.keys(scenes.stamps.inks), rules.stamps.map((g) => g.id));
  covers("medals", Object.keys(scenes.medals), rules.mastery.map((m) => m.id));
  covers("modifiers", Object.keys(scenes.modifiers), modifiers.filter((m) => m.scope === "run").map((m) => m.id));
  for (const m of microgames) {
    const skin = scenes.microgames[m.id];
    if (skin && skin.mechanic_type !== m.mechanic_type) sayS(`microgames.${m.id}`, `habillage prévu pour « ${skin.mechanic_type} », pas pour « ${m.mechanic_type} »`);
    if (skin?.mechanic_type === "click_target" && (skin.card === null) !== (m.figure !== null)) sayS(`microgames.${m.id}.card`, "null si et seulement si on touche la figure");
  }
  for (const m of microgames) {
    const skin = scenes.microgames[m.id];
    if (skin?.mechanic_type === "slider_match" && (skin.figure_art !== undefined) !== (m.figure?.type === "chest")) sayS(`microgames.${m.id}.figure_art`, "attendu si et seulement si la figure est un coffre");
  }
  for (const s of texts.tutorial) if (!characters.some((c) => c.id === s.character_id)) at("texts.json")("tutorial", `personnage inconnu « ${s.character_id} »`);

  report.ok = !issues.some((i) => i.level === "error");
  if (report.ok) report.content = content;
  return report;
}


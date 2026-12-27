// La question telle qu'elle est vraiment posée : selon la difficulté, moins d'étiquettes, et consigne droite ou à l'envers.
// Le tirage du mini-jeu et de la question est déjà fait ; ici on ne fait que l'alléger, sans jamais la rendre impossible.

import type { Content } from "../content/types.ts";
import type { Preset } from "../schemas/math-presets.ts";
import type { Microgame } from "../schemas/microgames.ts";
import type { Difficulty, Rules } from "../schemas/rules.ts";
import { effortOf } from "./effort.ts";
import { itemsOf, solve } from "./math/solve.ts";
import { random, shuffle } from "./rng.ts";
import type { Rng } from "./rng.ts";

type Raw = string | { label: string };
const labelOf = (raw: Raw): string => (typeof raw === "string" ? raw : raw.label);

/** Consigne à l'envers (« tape les intrus »), pour les difficultés qui la demandent. */
export const variantOf = (mg: Microgame, reversed: boolean): Microgame => (reversed && mg.reverse ? { ...mg, ...mg.reverse, reverse: mg.reverse } : mg);

/** Nombre d'étiquettes au plus à cette manche ; null : toutes. */
export const roomFor = (d: Difficulty, depth: number): number | null => {
  const { max_items, more_from_round } = d.questions;
  return max_items === null ? null : max_items + (more_from_round !== null && depth >= more_from_round ? 1 : 0);
};

/** Étiquettes que le joueur aura devant lui. */
export const itemCount = (mg: Microgame, params: Record<string, unknown>): number => ("over" in mg.validator_rule ? (params[mg.validator_rule.over] as unknown[]).length : 0);

/** Enlève des étiquettes d'une question trop chargée. Il reste toujours de quoi répondre, et de quoi se tromper. */
export function lighten(rng: Rng, mg: Microgame, preset: Preset, d: Difficulty, depth: number, rules: Rules): Record<string, unknown> {
  const rule = mg.validator_rule, { params } = preset;
  // Tir à la corde : enlever un tireur changerait l'équilibre. En rythme : la suite des nombres ne se troue pas. Un dé garde toutes ses faces.
  if (["tug", "beat", "flip"].includes(mg.mechanic_type)) return params;
  if (!("over" in rule) || rule.check === "pick_one" || "row" in mg.view) return params;
  const spec = mg.param_schema.fields[rule.over]!;
  // Une liste dessinée sur la figure (carte, diagramme) ne se coupe pas.
  if (spec.type !== "list" || spec.of === "point" || spec.of === "bar" || Object.values(mg.figure?.bind ?? {}).includes(rule.over)) return params;
  const all = (params[rule.over] as Raw[]).map(labelOf);
  // Des étiquettes à calculer prennent plus de temps que des nombres : on en montre moins.
  const read = [...all, ...("with" in rule ? (params[rule.with] as Raw[]).map(labelOf) : [])];
  const affordable = Math.max(3, Math.floor(d.questions.max_effort_sec * all.length / read.reduce((n, l) => n + effortOf(l, rules), 0)));
  const room = Math.min(roomFor(d, depth) ?? all.length, affordable);
  if (room >= all.length) return params;
  const truth = solve(mg, params), told = `${preset.correction.answer} ${preset.correction.trap}`;
  // Une étiquette dont parle la correction passe avant les autres.
  const first = (labels: string[]) => shuffle(rng, labels).sort((a, b) => +told.includes(b) - +told.includes(a));
  /** Entre bonnes réponses, celle dont parle la seconde phrase : sinon elle expliquerait un calcul qu'on n'a pas vu. */
  const explained = (labels: string[]) => shuffle(rng, labels).sort((a, b) => +preset.correction.trap.includes(b) - +preset.correction.trap.includes(a));
  let keep: string[];
  if (rule.check === "pick_all" && truth.kind === "labels") {
    const good = explained(truth.labels).slice(0, 1 + Math.floor(random(rng) * Math.min(d.questions.max_good ?? Infinity, room - 1)));
    keep = [...good, ...first(all.filter((l) => !truth.labels.includes(l))).slice(0, room - good.length)];
  } else if (rule.check === "bins" && truth.kind === "bins") {
    // Au moins une étiquette par côté. Une carte de plus : on ne les voit qu'une par une.
    const bins = truth.bins.map(explained);
    keep = [...bins.flatMap((b) => b.slice(0, 1)), ...explained(bins.flatMap((b) => b.slice(1)))].slice(0, Math.max(Math.min(room + 1, affordable), bins.length));
  } else if (rule.check === "sum_to" && truth.kind === "labels") {
    keep = [...truth.labels, ...shuffle(rng, all.filter((l) => !truth.labels.includes(l))).slice(0, Math.max(1, room + 1 - truth.labels.length))];
  } else keep = shuffle(rng, all).slice(0, room);
  if (keep.length >= all.length) return params;
  const out: Record<string, unknown> = { ...params, [rule.over]: (params[rule.over] as Raw[]).filter((x) => keep.includes(labelOf(x))) };
  if (rule.check === "pairs" && truth.kind === "bins") {
    // Un fil retiré emporte ses deux bouts.
    const gone = itemsOf(mg, params, rule.over).flatMap((it, i) => (keep.includes(it.label) ? [] : truth.bins[i]!));
    out[rule.with] = (params[rule.with] as Raw[]).filter((x) => !gone.includes(labelOf(x)));
  }
  return out;
}

const SIGNS = [" = ", " < ", " > "];
/** Le texte parle-t-il de cette étiquette, et pas d'une plus longue qui la contient (« 5 » dans « 15 ») ? */
export const speaksOf = (text: string, label: string): boolean => {
  for (let at = text.indexOf(label); at >= 0; at = text.indexOf(label, at + 1)) {
    const before = text[at - 1] ?? " ", after = text.slice(at + label.length);
    if (!/[−(\d\p{L}/,²³⁻⁰-⁹]/u.test(before) && !/^(?:[\d\p{L}/²³⁻⁰-⁹]|,\d|\s?[×÷+−%€°]|\s(?:cm|mm|km|m|kg|g|L|cL|mL|h|min|s)\b)/u.test(after)) return true;
  }
  return false;
};

/** « 1,1, 5 et 2 » se lit mal : dès qu'un nombre a une virgule, la liste passe au point-virgule. */
const comma = (list: string[]): string => (list.some((l) => /\d,\d/.test(l)) ? " ; " : ", ");

/** Enlève d'une correction ce qui parle d'étiquettes qui n'étaient pas à l'écran. null : la phrase ne s'y prête pas. */
export function forget(text: string, gone: string[], kept: string[]): string | null {
  const lost = (s: string) => gone.some((l) => speaksOf(s, l)), useful = (s: string) => kept.some((l) => speaksOf(s, l));
  if (!lost(text)) return text;
  // « A : x, y et z. B : t » : chaque phrase se traite à part.
  const end = /[.]$/.test(text) ? "." : "";
  const phrases = text.replace(/\.$/, "").split(". ").map((phrase) => {
    // « titre : étiquettes » ou « étiquettes : explication » : on ne touche qu'aux étiquettes.
    const cut = phrase.indexOf(" : "), title = cut >= 0 && !lost(phrase.slice(0, cut));
    const head = title ? phrase.slice(0, cut + 3) : "", tail = cut >= 0 && !title ? phrase.slice(cut) : "";
    let body = phrase.slice(head.length, phrase.length - tail.length);
    if (!lost(body)) return phrase;
    const parts = body.split(" ; ");
    if (parts.length > 1) body = parts.filter((p) => !lost(p) || useful(p)).join(" ; ");
    body = body.split(" ; ").map((p) => {
      const sign = SIGNS.find((x) => p.includes(x));
      if (sign && !p.includes(", ") && SIGNS.every((x) => x === sign || !p.includes(x))) {
        const links = p.split(sign), left = links.filter((x) => !gone.includes(x));
        return left.length > 1 ? left.join(sign) : p;
      }
      const list = p.split(/, | et /), left = list.filter((x) => !gone.some((l) => x === l || (x.includes("=") && speaksOf(x, l))));
      return left.length === list.length || !left.length ? p : left.length === 1 ? left[0]! : `${left.slice(0, -1).join(comma(left))} et ${left.at(-1)}`;
    }).join(" ; ");
    return head + body + tail;
  });
  const out = phrases.join(". ") + end;
  return lost(out) ? null : out;
}

export type Asked = { mg: Microgame; preset: Preset };
/** Question posée : le mini-jeu dans le bon sens, et la question avec ses étiquettes restantes. */
export const askedOf = (mg: Microgame, preset: Preset, params: Record<string, unknown>, reversed: boolean): Asked => ({ mg: variantOf(mg, reversed), preset: { ...preset, params } });

/** Ce qu'on dit après une erreur, sans parler des étiquettes enlevées. */
export function correctionOf(content: Content, mg: Microgame, preset: Preset, params: Record<string, unknown>, reversed: boolean): Preset["correction"] {
  const told = preset.correction, turned = reversed && mg.reverse !== undefined;
  // À l'envers, la phrase des intrus devient la réponse.
  const { answer, trap } = turned ? { answer: told.trap, trap: told.answer } : told;
  const rule = mg.validator_rule;
  if (!("over" in rule) || params === preset.params) return { answer, trap };
  const kept = (params[rule.over] as Raw[]).map(labelOf), gone = (preset.params[rule.over] as Raw[]).map(labelOf).filter((l) => !kept.includes(l));
  const truth = solve(variantOf(mg, reversed), params);
  const plain = () => {
    const labels = truth.kind === "labels" ? truth.labels : null;
    if (!labels) return answer;
    const { and, rest } = content.texts.answer_list;
    return rest.replace("{list}", labels.length > 1 ? `${labels.slice(0, -1).join(comma(labels))}${and}${labels.at(-1)}` : labels[0]!);
  };
  return { answer: forget(answer, gone, kept) ?? plain(), trap: mg.reverse ? forget(trap, gone, kept) ?? trap : trap };
}

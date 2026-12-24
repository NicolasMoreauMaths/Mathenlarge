// Temps qu'il faut à un élève pour lire, réfléchir et faire le geste, comparé au temps
// qu'il a quand le tempo est au maximum. Les réglages sont dans rules.json (« playability »).

import { guestSecondsOf } from "../engine/tempo.ts";
import { fill } from "../engine/math/template.ts";
import { formatNumber } from "../engine/math/quantity.ts";
import type { Preset } from "../schemas/math-presets.ts";
import type { Microgame } from "../schemas/microgames.ts";
import type { Modifier } from "../schemas/modifiers.ts";
import type { Rules } from "../schemas/rules.ts";
import type { TimingRow } from "./types.ts";

export function neededSeconds(mg: Microgame, p: Preset, rules: Rules, mult: number): number {
  const r = rules.playability;
  const rule = mg.validator_rule;
  const items = "over" in rule ? (p.params[rule.over] as unknown[]).length : 0;
  const gesture = r.gesture_sec[mg.mechanic_type];
  // Nombre de gestes : étiquettes à toucher ou à déplacer, touches à taper (validation comprise), coups à donner.
  const steps = typeof p.expected === "number"
    ? mg.mechanic_type === "tap_count" || mg.mechanic_type === "paint" ? p.expected : (rule.check === "exact_number" ? formatNumber(p.expected).replace(/\s/g, "").length + 1 : 0)
    : p.expected.flat().length;
  const read = fill(mg.prompt, p.params).length / r.reading_chars_per_sec + r.think_sec_by_tier[p.tier - 1]!;
  // Ce qui défile tout seul va plus vite quand le jeu accélère ; on le regarde passer, une chose (ou une rangée) à la fois.
  if (gesture.by_speed) return read + (gesture.base + gesture.per_step * ("row" in mg.view ? items / mg.view.row : items)) / mult;
  return read
    + (mg.figure ? r.figure_sec : items * r.look_sec_per_item)
    + gesture.base + gesture.per_step * steps;
}

/** Multiplicateur maximal que ce micro-jeu peut rencontrer, plafonds automatiques compris. */
export function worstTempo(mg: Microgame, modifiers: Modifier[], rules: Rules): number {
  const max = Math.max(...Object.values(rules.modes).map((m) => m.max_mult));
  const cap = modifiers.find((m) => m.id === mg.tempo_cap_modifier_id)?.tempo_cap_mult;
  return cap === undefined ? max : Math.min(max, cap);
}

export function timing(mg: Microgame, presets: Preset[], modifiers: Modifier[], rules: Rules): TimingRow {
  const mult = worstTempo(mg, modifiers, rules);
  // Temps nécessaire, une fois retiré le supplément accordé aux questions difficiles.
  const needs = presets.map((p) => ({ id: p.id, sec: neededSeconds(mg, p, rules, mult) - rules.tempo.tier_bonus_sec[p.tier - 1]! / mult })).sort((a, b) => b.sec - a.sec);
  // Un boss enchaîne plusieurs questions : on prend les plus longues.
  // Une consigne qui ne change pas d'une question à l'autre ne se lit qu'une fois.
  const reread = mg.prompt.includes("{") ? 0 : (mg.phases - 1) * mg.prompt.length / rules.playability.reading_chars_per_sec;
  const needed = needs.slice(0, mg.phases).reduce((s, n) => s + n.sec, 0) - reread;
  return { id: mg.id, mechanic: mg.mechanic_type, base: mg.base_duration_sec, mult, available: mg.base_duration_sec / mult, needed, tightest: needs[0]?.id ?? "—" };
}

/** Une épreuve empruntée par un boss : une seule question, au tempo du boss, avec la part de temps qu'il lui laisse. */
export function guestTiming(mg: Microgame, presets: Preset[], boss: Microgame, modifiers: Modifier[], rules: Rules): { available: number; needed: number } {
  const mult = worstTempo(boss, modifiers, rules);
  const needed = Math.max(...presets.map((p) => neededSeconds(mg, p, rules, mult) - rules.tempo.tier_bonus_sec[p.tier - 1]! / mult));
  return { available: guestSecondsOf(rules, mg) / mult, needed };
}

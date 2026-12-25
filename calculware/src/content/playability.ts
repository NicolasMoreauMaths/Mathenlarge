// Chaque question doit se régler en quelques secondes, dans chaque difficulté. Le chrono s'adapte à la question
// (src/engine/effort.ts) : ici, on vérifie qu'il n'a jamais besoin de s'allonger trop.

import { askedOf, itemCount, lighten } from "../engine/question.ts";
import { rngFrom } from "../engine/rng.ts";
import { neededFor } from "../engine/tempo.ts";
import type { Preset } from "../schemas/math-presets.ts";
import type { Microgame } from "../schemas/microgames.ts";
import type { Modifier } from "../schemas/modifiers.ts";
import type { Difficulty, Rules } from "../schemas/rules.ts";
import type { TimingRow } from "./types.ts";

/** Une manche assez avancée pour montrer toutes les étiquettes permises. */
const LATE = 99;

/** Multiplicateur maximal que ce micro-jeu peut rencontrer dans cette difficulté, plafonds automatiques compris. */
export function worstTempo(mg: Microgame, modifiers: Modifier[], rules: Rules, d: Difficulty): number {
  const max = Math.max(...Object.values(rules.modes).map((m) => m.max_mult)) + d.extra_max_mult;
  const cap = modifiers.find((m) => m.id === mg.tempo_cap_modifier_id)?.tempo_cap_mult;
  return cap === undefined ? max : Math.min(max, cap);
}

/** Au rythme de départ de la première difficulté, la durée écrite dans le contenu doit suffire toute seule. */
export function atStart(mg: Microgame, presets: Preset[], rules: Rules, base = mg.base_duration_sec): { have: number; needed: number; tightest: string } {
  const d = rules.difficulties[0]!;
  const asks = presets.map((p) => askedOf(mg, p, lighten(rngFrom(p.id), mg, p, d, LATE, rules), d.questions.reversed))
    .map((q) => ({ q, sec: neededFor(rules, [q], 1) })).sort((a, b) => b.sec - a.sec).slice(0, mg.phases).map((x) => x.q);
  const have = asks.reduce((s, q) => s + rules.tempo.tier_bonus_sec[q.preset.tier - 1]! + itemCount(mg, q.preset.params) * d.questions.sec_per_item, base);
  return { have, needed: neededFor(rules, asks, 1), tightest: asks[0]?.preset.id ?? "—" };
}

/** Le chrono le plus long qu'il faut laisser à ce micro-jeu au tempo maximal, toutes difficultés confondues. */
export function timing(mg: Microgame, presets: Preset[], modifiers: Modifier[], rules: Rules, tempoOf: Microgame = mg): TimingRow {
  let worst: TimingRow | null = null;
  for (const d of rules.difficulties) {
    const mult = worstTempo(tempoOf, modifiers, rules, d);
    const needs = presets.map((p) => {
      const q = askedOf(mg, p, lighten(rngFrom(p.id), mg, p, d, LATE, rules), d.questions.reversed);
      return { q, sec: neededFor(rules, [q], mult) };
    }).sort((a, b) => b.sec - a.sec);
    // Une rafale ou un boss enchaîne plusieurs questions : on prend les plus longues.
    const needed = neededFor(rules, needs.slice(0, mg.phases).map((n) => n.q), mult), available = Math.max(mg.base_duration_sec / mult, needed * d.time_margin);
    if (!worst || available > worst.available) worst = { id: mg.id, mechanic: mg.mechanic_type, base: mg.base_duration_sec, mult, available, needed, tightest: needs[0]?.q.preset.id ?? "—" };
  }
  return worst!;
}

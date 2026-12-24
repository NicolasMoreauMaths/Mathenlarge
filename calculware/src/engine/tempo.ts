// Tempo : multiplicateur de vitesse, plafonds et durées. Tous les réglages viennent de rules.json.

import type { Content } from "../content/types.ts";
import type { Mode } from "../schemas/common.ts";
import type { Preset } from "../schemas/math-presets.ts";
import type { Microgame } from "../schemas/microgames.ts";
import type { Modifier } from "../schemas/modifiers.ts";
import type { Prank } from "../schemas/pranks.ts";
import type { Difficulty, Rules } from "../schemas/rules.ts";
import { neededSeconds } from "./effort.ts";
import type { Asked } from "./question.ts";

const round = (n: number) => Math.round(n * 1000) / 1000;

/** Plafond choisi par le joueur (paramètres) et par les modificateurs de la partie. */
export function tempoCap(content: Content, capChoice: string, modifiers: Modifier[]): number {
  const choice = content.rules.tempo.cap_choices.find((c) => c.id === capChoice);
  if (!choice) throw new Error(`plafond de tempo inconnu « ${capChoice} »`);
  return Math.min(choice.cap_mult ?? Infinity, ...modifiers.map((m) => m.tempo_cap_mult ?? Infinity));
}

/** Vitesse de la partie après ce nombre de réussites (ou de manches, si la série est la même pour tous). */
export function paceAfter(content: Content, mode: Mode, successes: number, cap: number, diff?: Difficulty): number {
  const m = content.rules.modes[mode];
  const rising = (diff?.start_mult ?? content.rules.tempo.start_mult) + Math.floor(successes / m.speed_up_every) * m.speed_up_step;
  return round(Math.min(rising, m.max_mult + (diff?.extra_max_mult ?? 0), cap));
}

/** Vitesse d'un micro-jeu : celle de la partie, sauf s'il porte son propre plafond (les boss). */
export function paceOf(content: Content, mg: Microgame, pace: number): number {
  const own = content.modifiers.find((m) => m.id === mg.tempo_cap_modifier_id)?.tempo_cap_mult;
  return own === undefined ? pace : Math.min(pace, own);
}

/** Secondes qu'une épreuve empruntée apporte à la manche d'un boss. */
export const guestSeconds = (content: Content, mg: Microgame): number => guestSecondsOf(content.rules, mg);
export const guestSecondsOf = ({ boss }: Rules, mg: Microgame): number => Math.max(boss.guest_min_sec, (mg.base_duration_sec / mg.phases) * boss.guest_time);

/** Durée d'une manche : celle du micro-jeu, plus un supplément pour chaque question difficile, chaque farce, et ce que la question demande de lire. */
export const secondsFor = (content: Content, mg: Microgame, presets: Preset[], mult: number, pranks: Prank[] = [], extra = 0): number =>
  (mg.base_duration_sec + extra + presets.reduce((s, p) => s + content.rules.tempo.tier_bonus_sec[p.tier - 1]!, 0) + pranks.reduce((s, p) => s + p.bonus_sec, 0)) * pranks.reduce((k, p) => k * p.time_mult, 1) / mult;

/** Temps qu'il faut pour répondre à toutes ces questions. Une consigne qui ne change pas ne se lit qu'une fois. */
export const neededFor = (rules: Rules, asks: Asked[], mult: number): number =>
  asks.reduce((s, { mg, preset: p }, i) => s + neededSeconds(mg, p.params, p.tier, rules, mult, asks[i - 1]?.mg.id === mg.id && !mg.prompt.includes("{")), 0);

/** Durée sous laquelle le chrono ne descend jamais, même au plus vite : le temps qu'il faut, la marge de la difficulté, et ce que les farces font perdre. */
export function leastSeconds(rules: Rules, asks: Asked[], mult: number, d: Difficulty, pranks: Prank[] = [], bonus = 0): number {
  return neededFor(rules, asks, mult) * Math.max(1, pranks.reduce((k, p) => k * p.time_mult, d.time_margin)) + pranks.reduce((s, p) => s + p.bonus_sec, bonus);
}

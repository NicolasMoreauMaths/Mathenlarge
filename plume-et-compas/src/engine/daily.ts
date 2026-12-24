// Défi du jour : même code de partie pour tous un jour donné, modificateurs
// tirés dans daily.json, score selon le barème de daily.json, série de jours.
// La date est fournie par l'interface (AAAA-MM-JJ) : le moteur ne lit pas l'horloge.

import type { DeckDef } from "../schemas/decks.ts";
import type { Level } from "../schemas/common.ts";
import { MODIFIER_KINDS } from "../schemas/progress.ts";
import type { Daily, DailyModifier } from "../schemas/progress.ts";
import { runTally } from "./progress.ts";
import type { Tally } from "./progress.ts";
import { pick, rngFromSeed, shuffle } from "./rng.ts";
import type { RunState } from "./run.ts";

export type DailyEntry = { score: number; victory: boolean; level: Level };
export type DailyState = {
  /** dernier jour joué */
  last: string | null;
  /** jours d'affilée, arrêtés au dernier jour joué */
  streak: number;
  best: number;
  /** nombre de jours différents joués depuis le début */
  played: number;
  days: Record<string, DailyEntry>;
};
export const emptyDaily = (): DailyState => ({ last: null, streak: 0, best: 0, played: 0, days: {} });

export const isDate = (s: string): boolean => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`));

/** Décale une date de `days` jours. */
export function shiftDate(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export const dailySeed = (daily: Daily, date: string): string => `${daily.seed_prefix}-${date.replaceAll("-", "")}`;

/** Les modificateurs du jour : toujours les mêmes pour une date donnée. */
export function dailyModifiers(daily: Daily, date: string): DailyModifier[] {
  const rng = rngFromSeed(dailySeed(daily, date), "daily");
  return MODIFIER_KINDS.flatMap((kind) => shuffle(rng, daily.modifiers.filter((m) => m.kind === kind)).slice(0, daily.draw[kind]));
}

/** Le deck du jour : le même pour tous, tiré à part (il ne change rien aux modificateurs du jour). */
export const dailyDeck = (daily: Daily, decks: readonly DeckDef[], date: string): DeckDef => pick(rngFromSeed(dailySeed(daily, date), "daily-deck"), [...decks]);

export type ScoreLine = { label: string; value: number; points: number };
export function dailyScore(daily: Daily, run: RunState): { total: number; lines: ScoreLine[] } {
  const t = runTally(run);
  const lines = daily.scoring.map((s) => ({ label: s.label, value: t[s.stat] ?? 0, points: Math.round((t[s.stat] ?? 0) * s.points) }));
  return { total: Math.max(0, lines.reduce((a, l) => a + l.points, 0)), lines: lines.filter((l) => l.points !== 0) };
}

/** Série en cours vue d'aujourd'hui : elle tient encore si le dernier défi date d'hier. */
export function currentStreak(state: DailyState, today: string): number {
  return state.last === today || state.last === shiftDate(today, -1) ? state.streak : 0;
}

/** Enregistre un défi terminé ; garde le meilleur score du jour. `record` : ce résultat est le meilleur du jour. */
export function recordDaily(state: DailyState, daily: Daily, date: string, entry: DailyEntry): { state: DailyState; record: boolean } {
  const before = state.days[date];
  const record = !before || entry.score > before.score;
  const streak = state.last === date ? state.streak : state.last === shiftDate(date, -1) ? state.streak + 1 : 1;
  const oldest = shiftDate(date, -(daily.history_days - 1));
  const days: Record<string, DailyEntry> = {};
  for (const [d, e] of Object.entries(state.days)) if (d >= oldest && d <= date) days[d] = e;
  days[date] = record ? entry : before!;
  return {
    record,
    state: { last: date, streak, best: Math.max(state.best, streak), played: state.played + (before ? 0 : 1), days },
  };
}

/** Ce que le défi du jour apporte au cumul du joueur (pour les succès). */
export function dailyTally(state: DailyState, today: string): Tally {
  return { daily_streak: currentStreak(state, today), best_daily_streak: state.best, daily_days: state.played };
}

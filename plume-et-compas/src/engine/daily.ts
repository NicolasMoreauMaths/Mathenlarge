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
/** Tampon d'un jour : défi relevé (assez de bonnes réponses) ou défi gagné (cachet de cire). */
export type StampKind = "done" | "won";
export type DailyState = {
  /** dernier jour joué */
  last: string | null;
  /** jours d'affilée, arrêtés au dernier jour joué */
  streak: number;
  best: number;
  /** nombre de jours différents joués depuis le début */
  played: number;
  days: Record<string, DailyEntry>;
  /** carnet de tampons : un par jour (AAAA-MM-JJ), gardés pour toujours */
  stamps: Record<string, StampKind>;
  /** défis relevés avant l'arrivée du carnet, dont le jour n'est plus connu */
  before: number;
  /** meilleure série d'avant l'arrivée du carnet (ensuite, elle se compte sur les tampons) */
  best_before: number;
  /** jour d'un tampon gagné que l'élève n'a pas encore vu se poser */
  fresh: string | null;
};
export const emptyDaily = (): DailyState => ({ last: null, streak: 0, best: 0, played: 0, days: {}, stamps: {}, before: 0, best_before: 0, fresh: null });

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
    state: { ...state, last: date, streak, best: Math.max(state.best, streak), played: state.played + (before ? 0 : 1), days },
  };
}

// ── Carnet de tampons ─────────────────────────────────────────────────────
// Un tampon par jour où le défi a été relevé, gardé pour toujours. Les séries
// et les compteurs se recalculent à partir des tampons : rien d'autre à tenir à jour.

/** Le tampon que mérite une partie du jour : `good` bonnes réponses (avec ou sans indice), gagnée ou non. */
export function stampFor(daily: Daily, good: number, victory: boolean): StampKind | null {
  return victory ? "won" : good >= daily.stamp.min_good ? "done" : null;
}

/**
 * Pose le tampon du jour. Seul le défi d'aujourd'hui en donne un : `date` (le jour de la partie) doit être `today`.
 * Un cachet de cire remplace un tampon simple, jamais l'inverse. `change` : ce qui vient de se passer.
 */
export function addStamp(state: DailyState, date: string, kind: StampKind, today: string): { state: DailyState; change: "new" | "upgrade" | null } {
  const had = state.stamps[date];
  if (date !== today || !isDate(date) || had === "won" || had === kind) return { state, change: null };
  return { state: { ...state, stamps: { ...state.stamps, [date]: kind }, fresh: date }, change: had ? "upgrade" : "new" };
}

const stampedDays = (state: DailyState): string[] => Object.keys(state.stamps).filter(isDate).sort();
const daysIn = (month: string): number => new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0)).getUTCDate();

/** Jours d'affilée tamponnés qui se terminent à `date` (0 si ce jour n'a pas de tampon). */
function streakEndingAt(state: DailyState, date: string): number {
  let n = 0;
  for (let d = date; state.stamps[d]; d = shiftDate(d, -1)) n++;
  return n;
}

export type StampStats = {
  /** tampons depuis le début (ceux d'avant le carnet compris) */
  total: number;
  /** jours d'affilée ; la série tient encore si le dernier tampon date d'hier */
  streak: number;
  best: number;
  /** tampons du mois de `today` */
  month: number;
  /** cachets de cire (défis gagnés) */
  seals: number;
  /** mois entiers : un tampon chaque jour du mois */
  fullMonths: number;
};
export function stampStats(state: DailyState, today: string): StampStats {
  const days = stampedDays(state);
  let best = 0, run = 0, prev = "";
  const perMonth: Record<string, number> = {};
  for (const d of days) {
    run = prev && shiftDate(prev, 1) === d ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
    perMonth[d.slice(0, 7)] = (perMonth[d.slice(0, 7)] ?? 0) + 1;
  }
  return {
    total: days.length + state.before,
    streak: streakEndingAt(state, today) || streakEndingAt(state, shiftDate(today, -1)),
    best: Math.max(best, state.best_before),
    month: perMonth[today.slice(0, 7)] ?? 0,
    seals: days.filter((d) => state.stamps[d] === "won").length,
    fullMonths: Object.entries(perMonth).filter(([m, n]) => n === daysIn(m)).length,
  };
}

/** Le premier et le dernier mois que le carnet peut montrer (AAAA-MM) : du premier tampon à aujourd'hui. */
export function stampMonths(state: DailyState, today: string): { first: string; last: string } {
  const last = today.slice(0, 7), first = stampedDays(state)[0]?.slice(0, 7) ?? last;
  return { first: first < last ? first : last, last };
}

/** Décale un mois (AAAA-MM) de `n` mois. */
export function shiftMonth(month: string, n: number): string {
  const d = new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)) - 1 + n, 1));
  return d.toISOString().slice(0, 7);
}

/** Les cases d'un mois, semaine par semaine du lundi au dimanche ; `null` : case vide avant le 1er ou après le dernier jour. */
export function monthDays(month: string): (string | null)[] {
  const first = new Date(`${month}-01T00:00:00Z`), lead = (first.getUTCDay() + 6) % 7;
  const cells: (string | null)[] = Array.from({ length: lead }, () => null);
  for (let i = 1; i <= daysIn(month); i++) cells.push(`${month}-${String(i).padStart(2, "0")}`);
  while (cells.length % 7) cells.push(null);
  return cells;
}

/**
 * Sauvegarde d'avant le carnet : ce qu'elle sait encore devient des tampons. Les jours de l'historique (gagnés ou
 * non), et ceux de la dernière série, dont on connaît la fin et la longueur. Le reste est compté dans `before`.
 */
export function migrateDaily(saved: Partial<DailyState> | undefined): DailyState {
  const state: DailyState = { ...emptyDaily(), ...saved };
  if (saved?.stamps) return state;
  const stamps: Record<string, StampKind> = {};
  for (const [d, e] of Object.entries(state.days)) if (isDate(d)) stamps[d] = e.victory ? "won" : "done";
  if (state.last && isDate(state.last)) for (let i = 0; i < Math.min(state.streak, 3660); i++) stamps[shiftDate(state.last, -i)] ??= "done";
  return { ...state, stamps, before: Math.max(0, state.played - Object.keys(stamps).length), best_before: state.best, fresh: null };
}

/** Ce que le défi du jour apporte au cumul du joueur (pour les succès). */
export function dailyTally(state: DailyState, today: string): Tally {
  const s = stampStats(state, today);
  return { daily_streak: s.streak, best_daily_streak: s.best, daily_days: s.total, daily_seals: s.seals, daily_full_months: s.fullMonths };
}

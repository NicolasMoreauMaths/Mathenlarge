// Une journée au bureau : la pile, les tampons, le chrono, le ticket.
// Chaque fonction renvoie un nouvel état, sans modifier l'ancien.

import type { Content } from "../content/types.ts";
import { VALID_COPY } from "../schemas/common.ts";
import type { Directive } from "../schemas/directives.ts";
import type { Dossier } from "../schemas/dossiers.ts";
import type { DayState, DaySummary, StampInput, StampResult } from "../schemas/save.ts";
import { activeCodes } from "./eligibility.ts";
import { isHalf, judge, stampProblem } from "./verdict.ts";
import type { StampProblem } from "./verdict.ts";

export function directiveOf(content: Content, day: number): Directive {
  const d = content.directives.find((x) => x.day === day);
  if (!d) throw new Error(`jour ${day} absent des directives`);
  return d;
}

export const isTimedOut = (s: DayState): boolean => s.time_limit_ms !== null && s.elapsed_ms >= s.time_limit_ms;
export const isDayOver = (s: DayState): boolean => s.stamped.length === s.pile.length || isTimedOut(s);
/** Temps restant en ms, ou null sans chrono. */
export const timeLeft = (s: DayState): number | null => (s.time_limit_ms === null ? null : Math.max(0, s.time_limit_ms - s.elapsed_ms));

/** La copie posée sur le bureau, ou null si la journée est finie. */
export function currentDossier(content: Content, s: DayState): Dossier | null {
  if (isDayOver(s)) return null;
  const id = s.pile[s.stamped.length];
  const found = content.dossiers.find((d) => d.id === id);
  if (!found) throw new Error(`copie « ${id} » absente des banques`);
  return found;
}

/** Fait avancer le chrono. À appeler seulement quand l'élève travaille (pas pendant une correction ou une pause). */
export function tick(s: DayState, ms: number): DayState {
  if (s.time_limit_ms === null || isDayOver(s) || ms <= 0) return s;
  return { ...s, elapsed_ms: Math.min(s.time_limit_ms, s.elapsed_ms + ms) };
}

export type StampOutcome = { ok: true; state: DayState; result: StampResult } | { ok: false; problem: StampProblem | "day_over" };

export function stamp(content: Content, s: DayState, input: StampInput): StampOutcome {
  const dossier = currentDossier(content, s);
  if (!dossier) return { ok: false, problem: "day_over" };
  const directive = directiveOf(content, s.day);
  const problem = stampProblem(dossier, input, directive, activeCodes(content, directive, s.level));
  if (problem) return { ok: false, problem };
  const result = judge(dossier, input, directive);
  return { ok: true, result, state: { ...s, stamped: [...s.stamped, result] } };
}

const sum = (list: StampResult[], value: (r: StampResult) => number) => list.reduce((t, r) => t + value(r), 0);

/** Gains du jour jusqu'ici. Une copie non traitée (temps écoulé) ne rapporte rien et ne coûte rien. */
export const netPay = (stamped: StampResult[]): number => sum(stamped, (r) => r.reward + r.bonus - r.fine);

export const applyPay = (balance: number, net: number, minBalance: number): number => Math.max(minBalance, balance + net);

export function summarize(s: DayState, account: { balance: number; minBalance: number; counted: boolean }): DaySummary {
  const done = s.stamped;
  const count = (test: (r: StampResult) => boolean) => done.filter(test).length;
  const to_review: Record<string, number> = {};
  for (const r of done) {
    const missed = !r.correct && r.stamp === "approve";
    if (missed || r.exact_reason === false || r.exact_line === false) to_review[r.fault_code] = (to_review[r.fault_code] ?? 0) + 1;
  }
  const net = netPay(done);
  return {
    day: s.day,
    total: s.pile.length,
    treated: done.length,
    correct: count((r) => r.correct),
    caught: count((r) => r.stamp === "reject" && r.fault_code !== VALID_COPY),
    half: count(isHalf),
    exact_reasons: count((r) => r.exact_reason === true),
    exact_lines: count((r) => r.exact_line === true),
    false_alarms: count((r) => r.stamp === "reject" && r.fault_code === VALID_COPY),
    to_review,
    rewards: sum(done, (r) => r.reward),
    bonuses: sum(done, (r) => r.bonus),
    fines: sum(done, (r) => r.fine),
    net,
    extra: s.extra,
    timed_out: done.length < s.pile.length && isTimedOut(s),
    counted: account.counted,
    balance_before: account.balance,
    balance_after: account.counted ? applyPay(account.balance, net + s.extra, account.minBalance) : account.balance,
  };
}

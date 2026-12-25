// Les succès et les records : ce qui reste d'une partie à l'autre.
import type { Content } from "../content/validate.ts";
import type { Achievement, Profile, RunState } from "../schemas/index.ts";
import type { Summary } from "./engine.ts";

export const newProfile = (): Profile => ({ achievements: [], scenarios_finished: 0, audits_right: 0, customers_served: 0, audits_right_by_id: {}, seen: [], best: {}, prologue_done: false, nest_egg: 0 });
type Update = { profile: Profile; unlocked: Achievement[] };
type Test = { metric: string; op: "at_least" | "at_most"; value: number };
const passes = (tests: readonly Test[], values: Readonly<Record<string, number>>) => tests.every((t) => (t.op === "at_least" ? values[t.metric]! >= t.value : values[t.metric]! <= t.value));

function unlock(profile: Profile, content: Content, earned: (when: Achievement["when"]) => boolean): Update {
  const unlocked = content.achievements.filter((a) => !profile.achievements.includes(a.id) && (earned(a.when)
    || (a.when.scope === "career" && passes(a.when.tests, { scenarios_finished: profile.scenarios_finished, audits_right: profile.audits_right, customers_served: profile.customers_served }))));
  return { profile: { ...profile, achievements: [...profile.achievements, ...unlocked.map((a) => a.id)] }, unlocked };
}
/** Après chaque journée */
export function afterDay(profile: Profile, state: RunState, content: Content): Update {
  const d = state.history.at(-1)!;
  return unlock({ ...profile, customers_served: profile.customers_served + d.sold }, content, (w) => w.scope === "day" && (!w.event_id || d.events.includes(w.event_id))
    && passes(w.tests, { profit: d.profit, sold: d.sold, margin_rate_percent: d.margin_rate_percent, waste_percent: d.waste_percent, satisfaction_percent: d.satisfaction_percent, queue_lost: d.lost_queue, day: d.day }));
}
/** Après chaque audit réussi */
export function afterRightAudit(profile: Profile, auditId: string, content: Content): Update {
  const by = { ...profile.audits_right_by_id, [auditId]: (profile.audits_right_by_id[auditId] ?? 0) + 1 };
  return unlock({ ...profile, audits_right: profile.audits_right + 1, audits_right_by_id: by }, content, (w) => w.scope === "audit" && w.audit_id === auditId && by[auditId]! >= w.times);
}
/** À la fin d'un scénario mené jusqu'au bout (une faillite ne compte pas) */
export function afterRun(profile: Profile, state: RunState, s: Summary, content: Content): Update {
  const id = state.scenario_id, old = profile.best[id], best = !old || s.netProfit > old.net_profit ? s.netProfit : old.net_profit;
  const next: Profile = { ...profile, scenarios_finished: profile.scenarios_finished + 1, best: { ...profile.best, [id]: { rank: old && "SABC".indexOf(old.rank) < "SABC".indexOf(s.rank) ? old.rank : s.rank, net_profit: best } } };
  return unlock(next, content, (w) => w.scope === "run" && (!w.scenario_id || w.scenario_id === id) && passes(w.tests, {
    net_profit: s.netProfit, waste_percent: s.wastePercent, satisfaction_percent: s.satisfactionPercent, reputation: s.reputation, rank_points: s.rankPoints,
    upgrades: state.upgrades.length, staff: state.staff.length, extensions: state.upgrades.filter((x) => content.upgrades.find((u) => u.id === x)?.kind === "extension").length,
    stories: state.story.filter((x) => content.story.scenes.find((y) => y.id === x.scene_id)?.choices[x.choice]?.ending).length, audits_right: s.auditsRight, audits_wrong: s.auditsWrong, profitable_days_in_a_row: s.bestStreak,
  }));
}

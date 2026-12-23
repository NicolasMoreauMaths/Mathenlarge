// La progression gardée d'une partie à l'autre, et les succès.
import type { Achievement } from "../schemas/achievement.ts";
import type { Case } from "../schemas/case.ts";
import type { Progress, Result } from "../schemas/save.ts";

export const RANKS = ["C", "B", "A", "S"] as const;
const level = (r: Result["rank"]) => RANKS.indexOf(r);

export function newProgress(): Progress {
  return { counters: { contradictions_found: 0, clues_collected: 0, board_links_created: 0, cases_replayed: 0 }, cases: {}, unlocked: [] };
}
export function caseProgress(p: Progress, id: string) { return (p.cases[id] ??= { results: [], rooms: false, clues: false, contradictions: false }); }

/** Garde un résultat, sauf s'il en existe un au moins aussi bon sur tous les plans */
export function recordResult(p: Progress, id: string, r: Result): void {
  const c = caseProgress(p, id), beats = (a: Result, b: Result) => level(a.rank) >= level(b.rank) && a.errors <= b.errors && a.paid_hints <= b.paid_hints;
  if (c.results.some((old) => beats(old, r))) return;
  c.results = [...c.results.filter((old) => !beats(r, old)), { rank: r.rank, errors: r.errors, paid_hints: r.paid_hints }];
}
export function bestRank(p: Progress, id: string): Result["rank"] | null {
  return (p.cases[id]?.results ?? []).reduce<Result["rank"] | null>((best, r) => (best === null || level(r.rank) > level(best) ? r.rank : best), null);
}

/** L'enquête fait-elle partie de celles que le succès demande ? */
const counts = (c: Case, k: { level?: string | undefined; format?: string | undefined }) => (!k.level || c.level_label === k.level) && (!k.format || c.format === k.format);

export function achievementProgress({ condition: k }: Achievement, p: Progress, cases: Case[]): { value: number; target: number } {
  const target = k.count;
  const value = k.type === "counter" ? p.counters[k.counter]
    : k.type === "pages_found" ? (p.pages ?? []).length
    : k.type === "cases_explored" ? cases.filter((c) => counts(c, k) && p.cases[c.id]?.[k.what]).length
    : cases.filter((c) => counts(c, k) && p.cases[c.id]?.results.some((r) =>
        (!k.min_rank || level(r.rank) >= level(k.min_rank)) && (k.max_errors == null || r.errors <= k.max_errors) && (k.max_paid_hints == null || r.paid_hints <= k.max_paid_hints))).length;
  return { value: Math.min(value, target), target };
}
/** Débloque ce qui doit l'être et renvoie les nouveaux succès. Un succès obtenu n'est jamais repris. */
export function unlock(p: Progress, achievements: Achievement[], cases: Case[]): Achievement[] {
  const fresh = achievements.filter((a) => { const { value, target } = achievementProgress(a, p, cases); return !p.unlocked.includes(a.id) && value >= target; });
  p.unlocked.push(...fresh.map((a) => a.id));
  return fresh;
}

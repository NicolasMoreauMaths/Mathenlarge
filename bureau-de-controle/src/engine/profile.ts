// Ce qui reste d'une partie à l'autre : compteurs, fins vues et succès.

import type { Content } from "../content/types.ts";
import type { Achievement } from "../schemas/achievements.ts";
import type { Career, DaySummary, Profile, StampResult } from "../schemas/save.ts";
import { progressOf } from "./story.ts";

export function recordStamp(p: Profile, r: StampResult): Profile {
  const streak = r.correct ? p.streak + 1 : 0;
  const named = r.exact_reason === true;
  return {
    ...p, streak, best_streak: Math.max(p.best_streak, streak),
    right: p.right + Number(r.correct), bonuses: p.bonuses + Number(r.bonus > 0),
    caught: named ? { ...p.caught, [r.fault_code]: (p.caught[r.fault_code] ?? 0) + 1 } : p.caught,
  };
}

export function recordDay(p: Profile, s: DaySummary, strict: boolean): Profile {
  const complete = s.treated === s.total;
  return { ...p, perfect_days: p.perfect_days + Number(complete && s.correct === s.total), strict_days: p.strict_days + Number(strict && complete) };
}

export const recordEnding = (p: Profile, id: string): Profile => (p.endings.includes(id) ? p : { ...p, endings: [...p.endings, id] });

function reached(content: Content, p: Profile, c: Career | null, a: Achievement): boolean {
  if ("flag" in a.when) return c?.story.flags.includes(a.when.flag) ?? false;
  if ("ending" in a.when) return p.endings.includes(a.when.ending);
  const { metric, min, code } = a.when;
  const caught = Object.values(p.caught).reduce((n, x) => n + x, 0);
  const value: Record<typeof metric, number> = {
    right: p.right, bonuses: p.bonuses, streak: p.best_streak, perfect_days: p.perfect_days, strict_days: p.strict_days, endings: p.endings.length,
    caught: code ? p.caught[code] ?? 0 : caught, codes: Object.keys(p.caught).length,
    goal: c?.home.goal ?? 0, souvenirs: c?.home.souvenirs.length ?? 0, balance: c?.balance ?? 0, pieces: c ? progressOf(content, c).pieces : 0,
  };
  return value[metric] >= min;
}

/** Ajoute les succès tout juste atteints. */
export function unlock(content: Content, p: Profile, c: Career | null): { profile: Profile; fresh: Achievement[] } {
  const fresh = content.achievements.filter((a) => !p.achievements.includes(a.id) && reached(content, p, c, a));
  return { fresh, profile: fresh.length ? { ...p, achievements: [...p.achievements, ...fresh.map((a) => a.id)] } : p };
}

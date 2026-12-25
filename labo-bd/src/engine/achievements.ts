// Succès : lus dans le profil, jamais dans la scène en cours. Une fois gagnés, ils restent.
import type { Content } from "../content/types.ts";
import type { Achievement, SceneRecord } from "../schemas/index.ts";
import { challengeId } from "./challenges.ts";
import { bestRank, isDone, isWon, type Profile } from "./profile.ts";
import { betterRank } from "./ranking.ts";

/** Où en est l'élève. Le succès est gagné quand `value` atteint `goal`. */
export function progressOf(c: Content, p: Profile, a: Pick<Achievement, "condition">): { value: number; goal: number } {
  const k = a.condition, scenes = c.arcs.flatMap((x) => x.scenes);
  const count = (f: (r: SceneRecord) => boolean, among = scenes) => among.filter((s) => { const r = p.scenes[s.id]; return r !== undefined && f(r); }).length;
  const sabotages = scenes.filter((s) => s.kind === "sabotage");
  const trials = () => scenes.flatMap((s) => s.challenges.map((x) => isWon(p, challengeId(s, x))));
  switch (k.type) {
    case "scenes_done": return { value: count((r) => r.done), goal: k.count };
    case "locks_first_try": return { value: count((r) => r.lock_first_try), goal: k.count };
    case "fast_investigation": return { value: count((r) => r.fastest_investigation !== null && r.fastest_investigation < k.seconds), goal: k.count };
    case "decoys_found": return { value: scenes.reduce((n, s) => n + (p.scenes[s.id]?.decoys.length ?? 0), 0), goal: k.count };
    case "first_try": return { value: count((r) => r.first_try), goal: k.count };
    case "par_scripts": return { value: count((r) => r.at_par), goal: k.count };
    case "sabotages_repaired": return { value: count((r) => r.done, sabotages), goal: k.count };
    case "all_sabotages_repaired": return { value: count((r) => r.done, sabotages), goal: sabotages.length };
    // Le meilleur arc : c'est lui que l'élève a le plus de chances de finir.
    case "no_hint_arc": { const best = c.arcs.map((x) => ({ value: count((r) => r.no_paid_hint, x.scenes), goal: x.scenes.length })); return best.reduce((m, x) => (x.value / x.goal > m.value / m.goal ? x : m)); }
    case "arc_done": { const arc = c.arcs.find((x) => x.level === k.level)!; return { value: count((r) => r.done, arc.scenes), goal: arc.scenes.length }; }
    case "all_arcs_done": return { value: c.arcs.filter((x) => x.scenes.every((s) => isDone(p, s.id))).length, goal: c.arcs.length };
    case "scene_ranks": return { value: count((r) => { const b = bestRank(c, r); return b !== null && betterRank(b, k.rank, true); }), goal: k.count };
    case "arc_rank": return { value: c.arcs.some((x) => { const b = bestRank(c, p.arcs[x.id]); return b !== null && betterRank(b, k.rank, true); }) ? 1 : 0, goal: 1 };
    case "rank_improved": return { value: count((r) => r.rank_improved), goal: k.count };
    case "blocked_ways": return { value: count((r) => r.was_blocked), goal: k.count };
    case "challenges_done": return { value: trials().filter(Boolean).length, goal: k.count };
    case "all_challenges": { const all = trials(); return { value: all.filter(Boolean).length, goal: all.length }; }
    case "heroes_played": return { value: new Set(Object.values(p.scenes).flatMap((r) => r.heroes).filter((h) => c.casting.heroes.some((x) => x.id === h))).size, goal: k.count };
  }
}
export const isEarned = (c: Content, p: Profile, a: Pick<Achievement, "condition">): boolean => { const { value, goal } = progressOf(c, p, a); return value >= goal; };

/** Ajoute les succès qui viennent d'être gagnés. */
export function unlockAchievements(c: Content, p: Profile): { profile: Profile; unlocked: Achievement[] } {
  const unlocked = c.achievements.filter((a) => !p.achievements.includes(a.id) && isEarned(c, p, a));
  return { unlocked, profile: unlocked.length ? { ...p, achievements: [...p.achievements, ...unlocked.map((a) => a.id)] } : p };
}

/** L'XP de tous les succès gagnés, dans la forme attendue par `mlXpAteliers.crediter` du site (qui ne paie chaque succès qu'une fois). */
export const siteXp = (c: Content, p: Profile): Record<string, number> => Object.fromEntries(c.achievements.filter((a) => a.site_xp > 0 && p.achievements.includes(a.id)).map((a) => [a.id, a.site_xp]));

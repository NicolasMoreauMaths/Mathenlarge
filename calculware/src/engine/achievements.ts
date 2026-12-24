// Succès : lus dans le profil, jamais dans la partie en cours.

import type { Content } from "../content/types.ts";
import type { Achievement, Condition } from "../schemas/achievements.ts";
import type { Avatar } from "../schemas/avatars.ts";
import { ownedCount } from "./capsules.ts";
import { friendLevel, giftsGiven } from "./friendship.ts";
import type { Profile } from "./profile.ts";
import { stampCount } from "./stamps.ts";
import { crownsOf, medalOf } from "./progress.ts";

/** Ce qui se gagne en jouant : un succès, ou un avatar. */
type Goal = { condition: Condition };

/** Avancement : { value, goal }. Le succès est atteint quand value ≥ goal. */
export function progressOf(content: Content, p: Profile, a: Goal): { value: number; goal: number } {
  const k = a.condition, st = p.stats;
  switch (k.type) {
    case "tempo_reached": return { value: st.top_pace, goal: k.mult };
    case "perfect_run": return { value: st.flawless[k.mode] ?? 0, goal: 1 };
    case "streak": return { value: st.best_streak, goal: k.count };
    case "bosses_beaten": return { value: Object.keys(st.bosses_beaten).length, goal: k.count };
    case "boss_perfect": return { value: Object.keys(st.bosses_perfect).length, goal: k.count };
    case "fast_answers": return { value: st.speed.slice(Math.round(k.time_left_ratio * 10)).reduce((s, n) => s + n, 0), goal: k.count };
    case "collection_count": return { value: ownedCount(content, p), goal: k.count };
    case "collection_complete": return { value: ownedCount(content, p), goal: content.collectibles.length };
    case "duplicates": return { value: st.duplicates, goal: k.count };
    case "survival_rounds": return { value: st.longest_mixtape, goal: k.count };
    case "mechanic_wins": return { value: content.microgames.filter((m) => m.mechanic_type === k.mechanic).reduce((s, m) => s + (st.microgames[m.id]?.won ?? 0), 0), goal: k.count };
    case "modifier_run": return { value: st.modifier_bosses[k.modifier_id] ?? 0, goal: 1 };
    case "relay_played": return { value: st.relays, goal: k.count };
    case "boss_beaten": return { value: st.bosses_beaten[k.microgame_id] ?? 0, goal: 1 };
    case "daily_days": return { value: p.daily_days, goal: k.count };
    case "stamps": return { value: stampCount(content, p, k.grade), goal: k.count };
    case "crowns": { const need = content.rules.difficulties.findIndex((d) => d.id === k.difficulty) + 1; return { value: content.characters.filter((c) => crownsOf(content, p, c.id) >= need).length, goal: k.count }; }
    case "games_found": return { value: content.microgames.filter((m) => (st.microgames[m.id]?.won ?? 0) > 0).length, goal: k.count };
    case "medals": { const need = content.rules.mastery.findIndex((m) => m.id === k.medal) + 1; return { value: content.microgames.filter((m) => medalOf(content, p, m.id) >= need).length, goal: k.count }; }
    case "gold_characters": return { value: p.gold.length, goal: k.count };
    case "free_rounds": return { value: st.longest_free, goal: k.count };
    case "pranks_survived": return { value: st.pranks_survived, goal: k.count };
    case "gifts": return { value: giftsGiven(p), goal: k.count };
    case "friends": return { value: content.characters.filter((c) => friendLevel(content, p, c.id) >= k.level).length, goal: k.count };
    case "friend_of": return { value: friendLevel(content, p, k.character_id), goal: k.level };
    case "last_life_boss": return { value: st.last_life_bosses, goal: 1 };
  }
}

export const earned = (content: Content, p: Profile, a: Goal): boolean => { const { value, goal } = progressOf(content, p, a); return value >= goal; };

/** Ajoute les succès nouvellement atteints et leurs jetons. */
export function unlock(content: Content, before: Profile): { profile: Profile; unlocked: Achievement[] } {
  const unlocked = content.achievements.filter((a) => !before.achievements.includes(a.id) && earned(content, before, a));
  if (!unlocked.length) return { profile: before, unlocked };
  const profile = structuredClone(before);
  profile.achievements.push(...unlocked.map((a) => a.id));
  profile.tokens += unlocked.reduce((s, a) => s + a.reward_tokens, 0);
  return { profile, unlocked };
}

/** Avatars que le joueur peut porter : les offerts, et ceux qu'il a gagnés (pour toujours). */
export const ownsAvatar = (p: Profile, a: Avatar): boolean => a.condition === null || p.avatars.includes(a.id);
/** Avatars dont la condition vient d'être remplie. */
export const newAvatars = (content: Content, p: Profile): Avatar[] => content.avatars.filter((a) => a.condition && !p.avatars.includes(a.id) && earned(content, p, { condition: a.condition }));

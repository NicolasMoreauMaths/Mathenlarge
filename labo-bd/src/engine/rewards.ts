// Le vestiaire : ce que l'élève a gagné et ce qu'il porte. Une récompense gagnée le reste, même si les règles changent.
import type { Content } from "../content/types.ts";
import type { Gear, Outfit, Shout, Trail } from "../schemas/index.ts";
import { isEarned, progressOf } from "./achievements.ts";
import type { Profile } from "./profile.ts";

export type Slot = keyof Gear;
export type Reward = { slot: "outfit"; item: Outfit } | { slot: "trail"; item: Trail } | { slot: "shout"; item: Shout };
export const SLOTS = ["outfit", "trail", "shout"] as const satisfies readonly Slot[];
export const rewardKey = (slot: Slot, id: string): string => `${slot}/${id}`;
export const allRewards = (c: Content): Reward[] => [...c.rewards.outfits.map((item) => ({ slot: "outfit", item }) as const), ...c.rewards.trails.map((item) => ({ slot: "trail", item }) as const), ...c.rewards.shouts.map((item) => ({ slot: "shout", item }) as const)];
export const owns = (p: Profile, slot: Slot, id: string): boolean => p.rewards.includes(rewardKey(slot, id));

export function unlockRewards(c: Content, p: Profile): { profile: Profile; unlocked: Reward[] } {
  const unlocked = allRewards(c).filter((r) => !owns(p, r.slot, r.item.id) && isEarned(c, p, r.item));
  return { unlocked, profile: unlocked.length ? { ...p, rewards: [...p.rewards, ...unlocked.map((r) => rewardKey(r.slot, r.item.id))] } : p };
}
/** Porter, ou ranger avec `null`. Refuse ce qui n'est pas gagné. */
export const wear = (p: Profile, slot: Slot, id: string | null): Profile => (id !== null && !owns(p, slot, id) ? p : { ...p, gear: { ...p.gear, [slot]: id } });
/** Ce qui est porté. Une récompense retirée du jeu, ou pas gagnée, ne compte pas. */
export function worn(c: Content, p: Profile): { outfit: Outfit | null; trail: Trail | null; shout: Shout | null } {
  const pick = <T extends { id: string }>(slot: Slot, list: readonly T[]): T | null => { const id = p.gear[slot]; return id !== null && owns(p, slot, id) ? list.find((x) => x.id === id) ?? null : null; };
  return { outfit: pick("outfit", c.rewards.outfits), trail: pick("trail", c.rewards.trails), shout: pick("shout", c.rewards.shouts) };
}
export const rewardProgress = (c: Content, p: Profile, r: Reward) => progressOf(c, p, r.item);

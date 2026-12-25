// Distributeur de capsules et échange des doublons.

import type { Content } from "../content/types.ts";
import type { Collectible } from "../schemas/collectibles.ts";
import type { Profile } from "./profile.ts";
import { pickWeighted } from "./rng.ts";
import type { Rng } from "./rng.ts";

export const drawCollectible = (items: Collectible[], rng: Rng): Collectible => pickWeighted(rng, items, (c) => c.capsule_weight ?? 0);

/** Bibelots qui sortent des capsules ; les autres sont des trophées. */
export const inCapsules = (content: Content): Collectible[] => content.collectibles.filter((c) => c.capsule_weight !== null);

export type Opened = { item: Collectible; duplicate: boolean; points: number };

export const canOpen = (content: Content, p: Profile): boolean => p.tokens >= content.rules.capsules.price_tokens;

/** Ouvre une capsule ; null s'il manque des jetons. Un doublon devient tout de suite des points. */
export function openCapsule(content: Content, before: Profile): { profile: Profile; opened: Opened } | null {
  if (!canOpen(content, before)) return null;
  const p = structuredClone(before);
  p.tokens -= content.rules.capsules.price_tokens;
  const item = drawCollectible(inCapsules(content), p.capsule_rng);
  const duplicate = (p.collection[item.id] ?? 0) > 0;
  p.collection[item.id] = (p.collection[item.id] ?? 0) + 1;
  p.stats.capsules++;
  const points = duplicate ? item.duplicate_points ?? 0 : 0;
  if (duplicate) { p.points += points; p.stats.duplicates++; }
  return { profile: p, opened: { item, duplicate, points } };
}

export const exchangePrice = (content: Content, item: Collectible): number => content.rules.capsules.exchange_points[item.rarity];

/** Échange des points contre un bibelot manquant ; null si c'est impossible. */
export function exchange(content: Content, before: Profile, id: string): Profile | null {
  const item = content.collectibles.find((c) => c.id === id);
  if (!item || item.won_by || before.collection[id] || before.points < exchangePrice(content, item)) return null;
  const p = structuredClone(before);
  p.points -= exchangePrice(content, item);
  p.collection[id] = 1;
  return p;
}

export const ownedCount = (content: Content, p: Profile): number => content.collectibles.filter((c) => p.collection[c.id]).length;

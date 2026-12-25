// Peut-on vraiment finir la collection ? Simulation (graine fixe) : on ouvre des capsules, les
// doublons donnent des points, et les points s'échangent contre le bibelot manquant le plus rare.

import { drawCollectible } from "../engine/capsules.ts";
import { giftValueOf } from "../engine/friendship.ts";
import type { Character } from "../schemas/characters.ts";
import type { Collectible } from "../schemas/collectibles.ts";
import type { Rules } from "../schemas/rules.ts";

export function averageCapsules(items: Collectible[], rules: Rules, trials = 1500): number {
  const rng = { s: 20261224 };
  const price = rules.capsules.exchange_points;
  const byPrice = [...items].sort((a, b) => price[b.rarity] - price[a.rarity]);
  let opened = 0;
  for (let t = 0; t < trials; t++) {
    const owned = new Set<string>();
    let points = 0;
    while (owned.size < items.length) {
      opened++;
      const got = drawCollectible(items, rng);
      if (owned.has(got.id)) points += got.duplicate_points ?? 0; else owned.add(got.id);
      const target = byPrice.find((c) => !owned.has(c.id));
      if (target && points >= price[target.rarity]) { points -= price[target.rarity]; owned.add(target.id); }
    }
  }
  return opened / trials;
}

/** Capsules à ouvrir pour porter toutes les amitiés au sommet : chaque double va à celui qui l'aime le plus. */
export function averageFriends(items: Collectible[], cast: Character[], rules: Rules, trials = 200): number {
  const rng = { s: 20261224 }, top = rules.friendship.levels.at(-1)!.points;
  let opened = 0;
  for (let t = 0; t < trials; t++) {
    const owned = new Set<string>(), left = new Map(cast.map((c) => [c, top]));
    while (left.size) {
      opened++;
      const got = drawCollectible(items, rng);
      if (!owned.has(got.id)) { owned.add(got.id); continue; }
      const [friend, need] = [...left].sort(([a], [b]) => giftValueOf(rules, b, got) - giftValueOf(rules, a, got))[0]!, rest = need - giftValueOf(rules, friend, got);
      if (rest > 0) left.set(friend, rest); else left.delete(friend);
    }
  }
  return opened / trials;
}

/** Nombre de chapitres réussis pour payer ce nombre de capsules (sans compter records ni succès). */
export function storyRuns(capsules: number, rules: Rules): number {
  const c = rules.capsules;
  return (capsules * c.price_tokens) / (rules.modes.story.rounds_before_boss! * c.tokens_per_success + c.tokens_per_boss);
}

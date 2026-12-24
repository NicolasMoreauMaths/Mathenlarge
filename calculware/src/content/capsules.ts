// Peut-on vraiment finir la collection ? Simulation (graine fixe) : on ouvre des capsules, les
// doublons donnent des points, et les points s'échangent contre le bibelot manquant le plus rare.

import type { Collectible } from "../schemas/collectibles.ts";
import type { Rules } from "../schemas/rules.ts";

function mulberry(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function averageCapsules(items: Collectible[], rules: Rules, trials = 1500): number {
  const random = mulberry(20261224);
  const total = items.reduce((s, c) => s + c.capsule_weight, 0);
  const price = rules.capsules.exchange_points;
  const byPrice = [...items].sort((a, b) => price[b.rarity] - price[a.rarity]);
  let opened = 0;
  for (let t = 0; t < trials; t++) {
    const owned = new Set<string>();
    let points = 0;
    while (owned.size < items.length) {
      opened++;
      let roll = random() * total;
      const got = items.find((c) => (roll -= c.capsule_weight) < 0) ?? items.at(-1)!;
      if (owned.has(got.id)) points += got.duplicate_points; else owned.add(got.id);
      const target = byPrice.find((c) => !owned.has(c.id));
      if (target && points >= price[target.rarity]) { points -= price[target.rarity]; owned.add(target.id); }
    }
  }
  return opened / trials;
}

/** Nombre de chapitres réussis pour payer ce nombre de capsules (sans compter records ni succès). */
export function storyRuns(capsules: number, rules: Rules): number {
  const c = rules.capsules;
  return (capsules * c.price_tokens) / (rules.modes.story.rounds_before_boss! * c.tokens_per_success + c.tokens_per_boss);
}

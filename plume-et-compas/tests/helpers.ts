import { join } from "node:path";
import { loadContent } from "../src/content/load-node.ts";
import type { Content } from "../src/content/types.ts";
import { startCombat } from "../src/engine/combat.ts";
import type { CardInstance, CombatState } from "../src/engine/combat.ts";
import { rngFromSeed } from "../src/engine/rng.ts";

/** Jeu de données figé pour les tests : modifier l'équilibrage du vrai jeu ne casse pas les tests du moteur. */
export const content: Content = loadContent(join(import.meta.dirname, "fixtures", "data"));

export const deckOf = (...ids: string[]): CardInstance[] => ids.map((id, i) => ({ uid: i + 1, id: id.replace(/\+$/, ""), upgraded: id.endsWith("+") }));

export function fight(opts: { deck: string[]; enemies?: string[]; relics?: string[]; seed?: string; hp?: number; streak?: number }): CombatState {
  return startCombat(content, {
    act: 1, tier: "normal", encounter: "test", enemies: opts.enemies ?? ["mannequin"],
    deck: deckOf(...opts.deck), relics: opts.relics ?? [], hp: opts.hp ?? 50, maxHp: 50,
    streak: opts.streak ?? 0, rng: rngFromSeed(opts.seed ?? "test", "combat"),
  });
}

/** uid de la première carte en main portant cet identifiant. */
export function inHand(state: CombatState, id: string): number {
  const c = state.hand.find((h) => h.id === id);
  if (!c) throw new Error(`« ${id} » n'est pas en main (${state.hand.map((h) => h.id).join(", ")})`);
  return c.uid;
}

export const piles = (s: CombatState) => ({ draw: s.draw.length, hand: s.hand.length, discard: s.discard.length, exhaust: s.exhaust.length });
export const allCards = (s: CombatState) => [...s.draw, ...s.hand, ...s.discard, ...s.exhaust].map((c) => c.uid).sort((a, b) => a - b);

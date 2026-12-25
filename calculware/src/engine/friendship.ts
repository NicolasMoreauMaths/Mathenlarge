// L'amitié : on offre ses bibelots en double à un personnage. Elle donne des confidences, des tenues,
// un avatar et un accueil plus chaleureux ; jamais un avantage en jeu.

import type { Content } from "../content/types.ts";
import type { Character } from "../schemas/characters.ts";
import type { Collectible } from "../schemas/collectibles.ts";
import type { Rules } from "../schemas/rules.ts";
import type { Profile } from "./profile.ts";
import { wearsGold } from "./progress.ts";

export type Taste = "love" | "like" | "plain";

const who = (content: Content, id: string): Character | undefined => content.characters.find((c) => c.id === id);

/** Bibelots en double, donc à offrir : le premier exemplaire ne quitte jamais la collection. */
export const spares = (content: Content, p: Profile): { item: Collectible; n: number }[] =>
  content.collectibles.filter((c) => !c.won_by && (p.collection[c.id] ?? 0) > 1).map((item) => ({ item, n: p.collection[item.id]! - 1 }));
export const spareCount = (content: Content, p: Profile): number => spares(content, p).reduce((s, x) => s + x.n, 0);

/** Un coup de cœur précis, une étagère qu'il aime bien, ou un cadeau comme un autre. */
export const tasteOf = (c: Character, item: Collectible): Taste =>
  c.friend.loves.includes(item.id) ? "love" : c.friend.likes.includes(item.category) ? "like" : "plain";
export const giftValueOf = ({ friendship: f }: Rules, c: Character, item: Collectible): number => f.gift_points[item.rarity] * f.taste_mult[tasteOf(c, item)];

/** Niveau d'amitié : 0 (on se connaît à peine), 1, 2… */
export const friendLevel = (content: Content, p: Profile, id: string): number => content.rules.friendship.levels.filter((l) => (p.friendship[id] ?? 0) >= l.points).length;
/** Où en est la jauge : la part du chemin faite vers le niveau suivant ; `goal` null au sommet. */
export function friendGauge(content: Content, p: Profile, id: string): { level: number; value: number; goal: number | null } {
  const { levels } = content.rules.friendship, level = friendLevel(content, p, id), from = levels[level - 1]?.points ?? 0, next = levels[level];
  return { level, value: (p.friendship[id] ?? 0) - from, goal: next ? next.points - from : null };
}
/** Clé d'un cadeau dans le profil : ce personnage a déjà reçu ce bibelot. */
export const giftKey = (character: string, item: string): string => `${character}:${item}`;

export type Given = { profile: Profile; taste: Taste; points: number;
  /** Niveau atteint grâce à ce cadeau ; null s'il n'a pas changé. */
  reached: number | null };

/** Offre un double. Null s'il n'y en a pas, ou si l'amitié est déjà au sommet : aucun cadeau n'est gâché. */
export function give(content: Content, before: Profile, character: string, id: string): Given | null {
  const c = who(content, character), item = spares(content, before).find((x) => x.item.id === id)?.item;
  if (!c || !item || friendGauge(content, before, character).goal === null) return null;
  const p = structuredClone(before), level = friendLevel(content, before, character), points = giftValueOf(content.rules, c, item), key = giftKey(character, id);
  p.collection[id]!--;
  p.friendship[character] = (p.friendship[character] ?? 0) + points;
  p.gifts[key] = (p.gifts[key] ?? 0) + 1;
  const now = friendLevel(content, p, character);
  return { profile: p, taste: tasteOf(c, item), points, reached: now > level ? now : null };
}
export const giftsGiven = (p: Profile): number => Object.values(p.gifts).reduce((s, n) => s + n, 0);

/** Le personnage à qui ce bibelot ferait le plus plaisir, parmi ceux qui ont encore de la place dans le cœur. */
export function bestFriendFor(content: Content, p: Profile, item: Collectible): string | null {
  const open = content.characters.filter((c) => friendGauge(content, p, c.id).goal !== null);
  // Un coup de cœur se découvre : le jeu ne le souffle que s'il est déjà connu.
  const told = (c: Character) => (tasteOf(c, item) === "love" && p.gifts[giftKey(c.id, item.id)] ? 2 : c.friend.likes.includes(item.category) ? 1 : 0);
  return [...open].sort((a, b) => told(b) - told(a) || (p.friendship[b.id] ?? 0) - (p.friendship[a.id] ?? 0))[0]?.id ?? null;
}

// ── Tenues ──

/** La tenue en or, gagnée avec les défis du personnage. */
export const GOLD = "or";
export type Dye = { from: string; to: string };

/** Tenues que le joueur peut faire porter : celle d'origine (""), l'or s'il l'a, celles de l'amitié. */
export const ownsLook = (content: Content, p: Profile, id: string, look: string): boolean =>
  look === "" || (look === GOLD ? p.gold.includes(id) : (who(content, id)?.friend.outfits.some((o) => o.id === look && friendLevel(content, p, id) >= o.level) ?? false));

/** Ce qu'il porte : une tenue offerte par l'amitié, sinon l'or s'il l'a gagné et pas rangé, sinon rien de spécial. */
export function lookOf(content: Content, p: Profile, id: string): string {
  const worn = p.outfits[id];
  return worn && ownsLook(content, p, id, worn) ? worn : wearsGold(p, id) ? GOLD : "";
}
export function wearLook(content: Content, p: Profile, id: string, look: string): Profile {
  if (!ownsLook(content, p, id, look)) return p;
  const { [id]: _, ...outfits } = p.outfits, off = p.gold_off.filter((x) => x !== id);
  // Garder sa tenue d'origine, c'est ranger l'or ; en mettre une autre n'y touche pas.
  return look === GOLD ? { ...p, outfits, gold_off: off } : look === "" ? { ...p, outfits, gold_off: p.gold.includes(id) ? [...off, id] : off } : { ...p, outfits: { ...outfits, [id]: look } };
}

// La monnaie : les pièces qu'un client pose sur le comptoir, et ce qu'on en met de côté pour payer les ingrédients.
import { cents, unitMargin } from "./economics.ts";

/** Les pièces, en centimes, de la plus grande à la plus petite */
export const COINS = [200, 100, 50, 20, 10, 5] as const;
export type Coin = (typeof COINS)[number];
const split = (euros: number): Coin[] => { let left = Math.round(euros * 100); return COINS.flatMap((c) => { const n = Math.floor(left / c); left -= n * c; return Array.from({ length: n }, () => c); }); };
/** Les pièces du client : on peut toujours en tirer exactement le coût des ingrédients */
export const coinsFor = (price: number, cost: number): Coin[] => [...split(cost), ...split(unitMargin(price, cost))].sort((a, b) => b - a);
export const coinsValue = (coins: readonly Coin[]) => cents(coins.reduce((t, c) => t + c, 0) / 100);
/** Les pièces mises de côté paient-elles les ingrédients ? */
export function checkCoins(aside: readonly Coin[], cost: number): "less" | "exact" | "more" { const gap = Math.round(coinsValue(aside) * 100) - Math.round(cost * 100); return gap < 0 ? "less" : gap > 0 ? "more" : "exact"; }
/** Ce que coûte chaque ingrédient d'une portion */
export type Part = { ingredient_id: string; quantity: number; cost: number };

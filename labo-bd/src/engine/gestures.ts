// Les gestes d'enquête : le tirage de chaque petit casse-tête et la règle qui dit s'il est résolu. Aucun affichage ici.
import { plainText, sameAnswer } from "../content/text.ts";
import type { Interaction, Play, Rules } from "../schemas/index.ts";
import { makeRng, seedFrom } from "./rng.ts";

/** Ce que l'élève a fait. Une part va de 0 à 1. */
export type Gesture =
  | { type: "flip" }
  | { type: "lamp" | "wipe" | "trace"; share: number }
  /** L'ordre proposé : rangs des morceaux dans la banque. */
  | { type: "assemble" | "jigsaw" | "dots"; order: readonly number[] }
  | { type: "decode"; text: string }
  | { type: "tune"; value: number }
  /** Prise choisie, et nombre d'erreurs déjà faites (l'emmêlement en dépend). */
  | { type: "cable"; end: number; tries: number; seed: number }
  /** Rangs des éléments marqués comme différents. */
  | { type: "compare"; found: readonly number[] }
  | { type: "safe"; stops: readonly number[] }
  | { type: "gears"; cogs: readonly number[] }
  | { type: "magnify"; found: readonly number[] }
  /** Rangs des poids posés. */
  | { type: "balance"; used: readonly number[] }
  | { type: "crank"; turns: number }
  | { type: "drawers"; open: number }
  | { type: "simon"; played: readonly number[] }
  /** Pour chaque étiquette de gauche, le rang de celle de droite. */
  | { type: "match"; links: readonly number[] }
  | { type: "shake"; hits: number }
  | { type: "catch"; caught: number }
  | { type: "grille"; turn: number }
  /** Interrupteurs touchés, dans l'ordre. */
  | { type: "lights"; presses: readonly number[] }
  | { type: "pipes"; turns: readonly number[] }
  | { type: "tally"; marked: number };

/** Mélange stable : le même indice est présenté de la même façon pendant toute une partie, et jamais déjà résolu. */
export function shuffled(n: number, id: string, seed: number): number[] {
  const rng = makeRng(seedFrom(id, seed)), order = [...Array(n).keys()];
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [order[i], order[j]] = [order[j]!, order[i]!]; }
  if (order.every((x, i) => x === i)) order.push(order.shift()!);
  return order;
}

/** Câbles emmêlés : `lit` est la prise allumée à gauche, `ends[k]` l'endroit où arrive le câble k. */
export function tangle(count: number, id: string, seed: number, tries: number): { lit: number; ends: number[] } {
  return { lit: Math.floor(makeRng(seedFrom(`${id}#${tries}`, seed))() * count), ends: shuffled(count, `${id}/${tries}`, seed) };
}

/** Un interrupteur change son ampoule et celles d'à côté. */
export const pressLight = (on: readonly boolean[], k: number): boolean[] => on.map((x, i) => (Math.abs(i - k) <= 1 ? !x : x));
/** Les interrupteurs à toucher pour tout allumer, ou `null` si c'est impossible. */
export function solveLights(start: readonly boolean[]): number[] | null {
  for (let m = 0; m < 1 << start.length; m++) {
    const ks = start.map((_, i) => i).filter((i) => m & (1 << i));
    if (ks.reduce<boolean[]>(pressLight, [...start]).every(Boolean)) return ks;
  }
  return null;
}

// Côtés d'un tuyau : haut 1, droite 2, bas 4, gauche 8.
const OPEN: Record<string, number> = { " ": 0, "│": 5, "─": 10, "└": 3, "┌": 6, "┐": 12, "┘": 9, "├": 7, "┬": 14, "┤": 13, "┴": 11, "┼": 15 };
const turned = (o: number, q: number): number => { for (let i = 0; i < q % 4; i++) o = ((o << 1) & 15) | (o >> 3); return o; };
export type PipeGrid = Pick<Play<"pipes">, "rows" | "enter" | "exit">;
/** Côtés ouverts d'une case, une fois tournée. */
export const pipeSides = (p: PipeGrid, k: number, turns: readonly number[]): number => { const w = p.rows[0]!.length; return turned(OPEN[p.rows[Math.floor(k / w)]![k % w]!]!, turns[k] ?? 0); };
/** Où l'encre arrive : les cases remplies, et si elle atteint la sortie. */
export function pipeFlow(p: PipeGrid, turns: readonly number[]): { wet: Set<number>; out: boolean } {
  const w = p.rows[0]!.length, h = p.rows.length, wet = new Set<number>(), todo: number[] = [];
  const enter = (k: number, side: number) => { if (!wet.has(k) && pipeSides(p, k, turns) & side) { wet.add(k); todo.push(k); } };
  enter(p.enter * w, 8);
  for (let k = todo.pop(); k !== undefined; k = todo.pop()) {
    const o = pipeSides(p, k, turns), x = k % w, y = Math.floor(k / w);
    if (o & 1 && y > 0) enter(k - w, 4);
    if (o & 2 && x < w - 1) enter(k + 1, 8);
    if (o & 4 && y < h - 1) enter(k + w, 1);
    if (o & 8 && x > 0) enter(k - 1, 2);
  }
  const last = p.exit * w + w - 1;
  return { wet, out: wet.has(last) && (pipeSides(p, last, turns) & 2) !== 0 };
}
/** Tuyaux mélangés, jamais déjà raccordés. */
export function mixedPipes(p: PipeGrid, id: string, seed: number): number[] {
  const n = p.rows[0]!.length * p.rows.length;
  for (let t = 0; t < 50; t++) { const rng = makeRng(seedFrom(`${id}~${t}`, seed)), turns = Array.from({ length: n }, () => Math.floor(rng() * 4)); if (!pipeFlow(p, turns).out) return turns; }
  return Array.from({ length: n }, () => 1);
}

/** Les trous du cache après `turn` quarts de tour, de haut en bas puis de gauche à droite. */
export function grilleHoles(p: Pick<Play<"grille">, "rows" | "holes">, turn: number): [number, number][] {
  const n = p.rows.length;
  return p.holes.map(([r, c]): [number, number] => { for (let i = 0; i < turn % 4; i++) [r, c] = [c, n - 1 - r]; return [r, c]; }).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
}
export const grilleRead = (p: Pick<Play<"grille">, "rows" | "holes">, turn: number): string => grilleHoles(p, turn).map(([r, c]) => p.rows[r]![c]!).join("");

/** Les éléments qui changent d'une case à l'autre. */
export const differences = (p: Pick<Play<"compare">, "items">): number[] => p.items.flatMap((x, i) => (x.change ? [i] : []));

const same = (a: readonly number[], b: readonly number[]) => a.length === b.length && a.every((x, i) => x === b[i]);
const all = (a: readonly number[], wanted: readonly number[]) => same([...new Set(a)].sort((x, y) => x - y), wanted);
const upTo = (n: number) => [...Array(n).keys()];

/** Le geste est-il réussi ? */
export function solved(i: Interaction, g: Gesture, id: string, rules: Pick<Rules, "investigation">): boolean {
  const r = rules.investigation;
  switch (i.type) {
    case "inspect": return true;
    case "flip": return g.type === "flip";
    case "lamp": return g.type === "lamp" && g.share >= r.lamp_share;
    case "wipe": return g.type === "wipe" && g.share >= r.wipe_share;
    case "trace": return g.type === "trace" && g.share >= 1;
    // Deux morceaux identiques sont interchangeables.
    case "assemble": return g.type === "assemble" && all(g.order, upTo(i.pieces.length)) && g.order.length === i.pieces.length && g.order.every((x, k) => i.pieces[x] === i.pieces[k]);
    case "jigsaw": return g.type === "jigsaw" && same(g.order, upTo(i.cols * i.rows));
    case "dots": return g.type === "dots" && same(g.order, upTo(i.points.length));
    case "decode": return g.type === "decode" && plainText(g.text) !== "" && sameAnswer(g.text, i.plain);
    case "tune": return g.type === "tune" && Math.abs(g.value - i.target) < i.step / 2;
    case "cable": { if (g.type !== "cable") return false; const t = tangle(i.count, id, g.seed, g.tries); return t.ends[t.lit] === g.end; }
    case "compare": return g.type === "compare" && all(g.found, differences(i));
    case "safe": return g.type === "safe" && same(g.stops, i.stops);
    case "gears": return g.type === "gears" && same(g.cogs, i.cogs);
    case "magnify": return g.type === "magnify" && all(g.found, upTo(i.spots.length));
    case "balance": return g.type === "balance" && new Set(g.used).size === g.used.length && Math.abs(g.used.reduce((a, k) => a + (i.weights[k] ?? NaN), 0) - i.target) < 1e-9;
    case "crank": return g.type === "crank" && g.turns >= i.turns;
    case "drawers": return g.type === "drawers" && g.open === i.answer;
    case "simon": return g.type === "simon" && same(g.played, i.sequence);
    case "match": return g.type === "match" && same(g.links, upTo(i.pairs.length));
    case "shake": return g.type === "shake" && g.hits >= i.hits;
    case "catch": return g.type === "catch" && g.caught >= i.times;
    case "grille": return g.type === "grille" && ((g.turn % 4) + 4) % 4 === i.turn;
    case "lights": return g.type === "lights" && g.presses.reduce<boolean[]>(pressLight, i.start).every(Boolean);
    case "pipes": return g.type === "pipes" && pipeFlow(i, g.turns).out;
    case "tally": return g.type === "tally" && g.marked >= i.count;
  }
}

/** Le geste juste, sans tâtonner : pour le contrôle du contenu, les tests et le coup de pouce. */
export function rightGesture(i: Interaction, id: string): Gesture | null {
  switch (i.type) {
    case "inspect": return null;
    case "flip": return { type: "flip" };
    case "lamp": case "wipe": case "trace": return { type: i.type, share: 1 };
    case "assemble": return { type: "assemble", order: upTo(i.pieces.length) };
    case "jigsaw": return { type: "jigsaw", order: upTo(i.cols * i.rows) };
    case "dots": return { type: "dots", order: upTo(i.points.length) };
    case "decode": return { type: "decode", text: i.plain };
    case "tune": return { type: "tune", value: i.target };
    case "cable": { const t = tangle(i.count, id, 0, 0); return { type: "cable", end: t.ends[t.lit]!, tries: 0, seed: 0 }; }
    case "compare": return { type: "compare", found: differences(i) };
    case "safe": return { type: "safe", stops: i.stops };
    case "gears": return { type: "gears", cogs: i.cogs };
    case "magnify": return { type: "magnify", found: upTo(i.spots.length) };
    case "balance": { const w = i.weights; for (let m = 0; m < 1 << w.length; m++) { const used = upTo(w.length).filter((k) => m & (1 << k)); if (Math.abs(used.reduce((a, k) => a + w[k]!, 0) - i.target) < 1e-9) return { type: "balance", used }; } return null; }
    case "crank": return { type: "crank", turns: i.turns };
    case "drawers": return { type: "drawers", open: i.answer };
    case "simon": return { type: "simon", played: i.sequence };
    case "match": return { type: "match", links: upTo(i.pairs.length) };
    case "shake": return { type: "shake", hits: i.hits };
    case "catch": return { type: "catch", caught: i.times };
    case "grille": return { type: "grille", turn: i.turn };
    case "lights": { const p = solveLights(i.start); return p && { type: "lights", presses: p }; }
    case "pipes": return { type: "pipes", turns: [] };
    case "tally": return { type: "tally", marked: i.count };
  }
}

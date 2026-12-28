/** La forme des plateaux : île, pont, quai, croix… « ~ » marque une case hors du plateau. */
export type Grille = string[][];
/** Les silhouettes. x et y vont de −1 à 1 ; vrai : hors du plateau. */
export const FORMES: [string, (x: number, y: number, a: number, b: number) => boolean][] = [
  ["losange", (x, y) => Math.abs(x) + Math.abs(y) > 1.4], ["croix", (x, y) => Math.abs(x) > .5 && Math.abs(y) > .5], ["L", (x, y, a, b) => x * a > .1 && y * b > .1], ["S", (x, y, a) => x * a > .3 && y > .3 || x * a < -.3 && y < -.3],
  ["pont", (x, y) => Math.abs(x) > .6 && Math.abs(y) < .4], ["taille", (x, y) => Math.abs(y) > .6 && Math.abs(x) < .4], ["U", (x, y, a) => y * a > .25 && Math.abs(x) < .4], ["C", (x, y, a) => x * a > .25 && Math.abs(y) < .4], ["quai", (_x, y, a) => y * a > .6], ["couloir", (x, _y, a) => x * a > .6],
  ["escalier", (x, y, a, b) => x * a + y * b > .9], ["T", (x, y, a) => y * a < -.1 && Math.abs(x) > .5], ["coins", (x, y) => Math.abs(x) > .9 && Math.abs(y) > .9], ["biais", (x, y, a) => Math.abs(x * a + y) > 1.25],
  ["ile", (x, y, a, b) => Math.hypot(x * (1 + .15 * a), y * (1 + .15 * b)) > 1.02],
];
/** Le plateau est d'un seul tenant. */
export const connexe = (g: Grille): boolean => { const n = g.length, l: number[] = []; g.forEach((q, j) => q.forEach((c, i) => { if (c !== "~") l.push(j * n + i); })); const reste = new Set(l), pile = [l[0]!]; reste.delete(l[0]!); while (pile.length) { const k = pile.pop()!, i = k % n, j = (k - i) / n; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) { const q = (j + b) * n + i + a; if (i + a >= 0 && i + a < n && reste.has(q)) { reste.delete(q); pile.push(q); } } } return !reste.size; };
/** Découpe un plan tiré au hasard (Nuit blanche), sans toucher aux cases déjà occupées. */
export function decouper(g: Grille, al: (n: number) => number): void {
  const r = (g.length - 1) / 2; for (let t = 0; t < 12; t++) { const f = FORMES[al(FORMES.length)]![1], a = al(2) * 2 - 1, b = al(2) * 2 - 1, q = g.map((l, j) => l.map((c, i) => (c === "." && f((i - r) / r, (r - j) / r, a, b) ? "~" : c))), n = q.flat().filter((c) => c === "~").length;
    if (n < 6 || n > g.length ** 2 * .34 || !connexe(q)) continue; q.forEach((l, j) => { g[j] = l; }); return; }
}

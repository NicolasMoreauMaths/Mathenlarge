// La géométrie des planches : où passent les traits, sans rien dessiner. Testable sans navigateur.
export type Point = readonly [number, number];
/** `lines` : hauteur de chaque trait horizontal à gauche et à droite (en %). `cuts` : pour chaque rangée, où passent les traits verticaux, en haut et en bas. */
export interface Mesh { lines: readonly Point[]; cuts: readonly (readonly Point[])[]; /** Bord gauche, en haut et en bas. */ left?: Point }

const BOARDS: Mesh[] = [
  { lines: [[0, 0], [40, 29], [67, 74], [100, 100]], cuts: [[[35, 28], [66, 71]], [[44, 37]], [[34, 39], [70, 63]]] },
  { lines: [[0, 0], [31, 42], [73, 65], [100, 100]], cuts: [[[60, 52]], [[31, 37], [67, 62]], [[33, 28], [68, 73]]] },
  { lines: [[0, 0], [36, 27], [63, 71], [100, 100]], cuts: [[[28, 33], [69, 62]], [[56, 63]], [[38, 32], [66, 71]]] },
  { lines: [[0, 0], [29, 38], [70, 62], [100, 100]], cuts: [[[43, 50]], [[36, 30], [66, 71]], [[30, 35], [71, 65]]] },
];
/** La planche des sept scènes et de la fin. `narrow` : écran étroit, deux cases par rangée. */
export const boardMesh = (i: number, narrow: boolean): Mesh => narrow ? { lines: [[0, 0], [27, 22], [47, 53], [77, 72], [100, 100]], cuts: [[[54, 46]], [[44, 52]], [[56, 48]], [[46, 53]]] } : { ...BOARDS[i % BOARDS.length]!, left: [24, 21] };
/** La couverture d'un album : une case par scène. */
export const coverMesh = (i: number): Mesh => i % 2 ? { lines: [[0, 0], [27, 35], [73, 66], [100, 100]], cuts: [[[44, 54]], [[54, 44]], [[32, 37], [69, 63]]] } : { lines: [[0, 0], [36, 26], [66, 74], [100, 100]], cuts: [[[58, 46]], [[44, 55]], [[37, 31], [64, 70]]] };
/** Une planche d'histoire : les largeurs viennent des données, le biais des traits alterne. */
export function storyMesh(rows: readonly (readonly number[])[], seed: number, /** Biais des traits, en % de la largeur : plus petit dans une longue bande. */ lean = 4.4): Mesh {
  const n = rows.length, tall = rows.map((r) => (r.length === 1 ? 1.06 : 1)), all = tall.reduce((a, b) => a + b, 0); let y = 0;
  const lines: Point[] = [[0, 0]]; tall.slice(0, -1).forEach((t, k) => { y += (t / all) * 100; const d = (seed + k) % 2 ? 5 : -5; lines.push([y - d, y + d]); }); lines.push([100, 100]); void n;
  return { lines, cuts: rows.map((r, k) => { const sum = r.reduce((a, b) => a + b, 0); let x = 0; return r.slice(0, -1).map((w, q) => { x += (w / sum) * 100; const d = (seed + k + q) % 2 ? lean : -lean; return [x - d, x + d] as Point; }); }) };
}

/** Les cases, dans l'ordre de lecture, en % de la page. Avec `left`, la première est la colonne de gauche. */
export function polygons(m: Mesh): Point[][] {
  const at = (k: number, x: number): Point => { const [a, b] = m.lines[k]!, y = a + ((b - a) * x) / 100, L = m.left ? m.left[0] + ((m.left[1] - m.left[0]) * y) / 100 : 0; return [L + ((100 - L) * x) / 100, y]; };
  const cells = m.cuts.flatMap((cut, k) => { const xs: Point[] = [[0, 0], ...cut, [100, 100]]; return xs.slice(0, -1).map((c, i) => { const n = xs[i + 1]!; return [at(k, c[0]), at(k, n[0]), at(k + 1, n[1]), at(k + 1, c[1])]; }); });
  return m.left ? [[[0, 0], [m.left[0], 0], [m.left[1], 100], [0, 100]], ...cells] : cells;
}
/** Rentre chaque côté de `g` pixels : c'est la moitié d'une gouttière. Les bords de la page ne bougent pas. */
export function inset(poly: readonly Point[], g: number, W: number, H: number): Point[] {
  const n = poly.length, sides = poly.map((p, i) => { const q = poly[(i + 1) % n]!, dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || 1, edge = (Math.abs(p[0]) < 0.5 && Math.abs(q[0]) < 0.5) || (Math.abs(p[1]) < 0.5 && Math.abs(q[1]) < 0.5) || (Math.abs(p[0] - W) < 0.5 && Math.abs(q[0] - W) < 0.5) || (Math.abs(p[1] - H) < 0.5 && Math.abs(q[1] - H) < 0.5), s = edge ? 0 : g; return { x: p[0] - (dy / d) * s, y: p[1] + (dx / d) * s, dx, dy }; });
  return sides.map((b, i) => { const a = sides[(i + n - 1) % n]!, det = a.dx * b.dy - a.dy * b.dx; if (Math.abs(det) < 1e-6) return [b.x, b.y]; const t = ((b.x - a.x) * b.dy - (b.y - a.y) * b.dx) / det; return [a.x + a.dx * t, a.y + a.dy * t]; });
}
/** Entre deux hauteurs, jusqu'où peut-on écrire sans sortir de la case ? */
export function span(poly: readonly Point[], y0: number, y1: number): [number, number] {
  let L = -Infinity, R = Infinity; for (const y of [y0, (y0 + y1) / 2, y1]) { const xs: number[] = []; poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length]!; if ((p[1] <= y && q[1] >= y) || (q[1] <= y && p[1] >= y)) { if (Math.abs(p[1] - q[1]) < 0.5) xs.push(p[0], q[0]); else xs.push(p[0] + ((q[0] - p[0]) * (y - p[1])) / (q[1] - p[1])); } }); if (xs.length > 1) { L = Math.max(L, Math.min(...xs)); R = Math.min(R, Math.max(...xs)); } }
  return L > -Infinity ? [L, R] : [0, Math.max(...poly.map((p) => p[0]))];
}

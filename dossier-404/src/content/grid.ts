// Le plan d'une enquête, case par case : sert à vérifier que tout est accessible à pied.
import type { Case, Plan } from "../schemas/case.ts";

export type Pos = { x: number; y: number };
const key = (x: number, y: number) => `${x},${y}`;
const NEAR = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;

export function inside(p: Pos, r: { x: number; y: number; w: number; h: number }): boolean {
  return p.x >= r.x && p.x < r.x + r.w && p.y >= r.y && p.y < r.y + r.h;
}

/** Cases où l'on peut marcher. Un suspect fixe bloque sa case, comme un meuble. */
export function walkable(c: Plan): Set<string> {
  const free = new Set<string>();
  for (const r of c.rooms) {
    for (let x = r.x; x < r.x + r.w; x++) for (let y = r.y; y < r.y + r.h; y++) free.add(key(x, y));
    for (const d of r.doors) free.add(key(d.x, d.y));
  }
  for (const r of c.rooms) for (const o of r.objects) if (o.solid) for (let x = o.x; x < o.x + o.w; x++) for (let y = o.y; y < o.y + o.h; y++) free.delete(key(x, y));
  for (const s of c.suspects) if (s.movement_mode === "fixed") free.delete(key(s.x, s.y));
  return free;
}

/** Toutes les cases que l'on peut rejoindre depuis un point */
export function reachable(free: Set<string>, from: Pos): Set<string> {
  const seen = new Set<string>(), queue: Pos[] = [];
  const visit = (x: number, y: number) => { const k = key(x, y); if (free.has(k) && !seen.has(k)) { seen.add(k); queue.push({ x, y }); } };
  visit(from.x, from.y);
  for (let p = queue.pop(); p; p = queue.pop()) for (const [dx, dy] of NEAR) visit(p.x + dx, p.y + dy);
  return seen;
}
export const has = (cells: Set<string>, p: Pos) => cells.has(key(p.x, p.y));

/** Peut-on se tenir juste à côté (ou dessus) ? */
export function touches(cells: Set<string>, r: { x: number; y: number; w: number; h: number }): boolean {
  for (let x = r.x; x < r.x + r.w; x++) for (let y = r.y; y < r.y + r.h; y++)
    if (cells.has(key(x, y)) || NEAR.some(([dx, dy]) => cells.has(key(x + dx, y + dy)))) return true;
  return false;
}

/** Le plan dessiné en caractères : murs #, portes +, meubles o, preuves ?, objets !, suspects 1 2 3…, joueur @ */
export function draw(c: Case): string {
  const W = Math.max(...c.rooms.map((r) => r.x + r.w)) + 1, H = Math.max(...c.rooms.map((r) => r.y + r.h)) + 1;
  const g = Array.from({ length: H }, () => Array<string>(W).fill("#"));
  const put = (x: number, y: number, s: string) => { if (g[y]?.[x] != null) g[y]![x] = s; };
  for (const r of c.rooms) {
    for (let x = r.x; x < r.x + r.w; x++) for (let y = r.y; y < r.y + r.h; y++) put(x, y, "·");
    for (const o of [...r.objects].sort((a, b) => Number(a.solid) - Number(b.solid)))
      for (let x = o.x; x < o.x + o.w; x++) for (let y = o.y; y < o.y + o.h; y++) put(x, y, o.clue_id ? "?" : o.item_id ? "!" : o.solid ? "o" : "~");
    for (const d of r.doors) put(d.x, d.y, "+");
  }
  c.suspects.forEach((s, i) => put(s.x, s.y, String(i + 1)));
  put(c.player_start.x, c.player_start.y, "@");
  return g.map((l) => l.join("")).join("\n");
}

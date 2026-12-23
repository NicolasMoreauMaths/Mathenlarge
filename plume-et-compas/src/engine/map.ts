// Carte d'acte à embranchements : des chemins partent du bas, se croisent et
// se rejoignent jusqu'au boss. Toute la forme (rangées, couloirs, proportions
// de salles) vient de rules.json.

import type { Rules, RoomType } from "../schemas/rules.ts";
import { nextInt, pick, weightedPick } from "./rng.ts";
import type { RngState } from "./rng.ts";

export type MapNode = { id: string; row: number; lane: number; type: RoomType; next: string[] };
export type ActMap = {
  act: number;
  rows: number;
  lanes: number;
  nodes: Record<string, MapNode>;
  /** salles de départ (première rangée) */
  start: string[];
  boss: string;
};

const nodeId = (row: number, lane: number) => `r${row}-l${lane}`;
const MIDDLE: Exclude<RoomType, "boss">[] = ["combat", "elite", "event", "campfire", "shop"];

export function generateMap(rules: Rules, act: number, rng: RngState): ActMap {
  const def = rules.acts.find((a) => a.id === act);
  if (!def) throw new Error(`acte inconnu : ${act}`);
  const { lanes, paths, rooms, min_row, no_repeat } = rules.map;
  const rows = def.rows;
  const nodes: Record<string, MapNode> = {};
  const ensure = (row: number, lane: number): MapNode => (nodes[nodeId(row, lane)] ??= { id: nodeId(row, lane), row, lane, type: "combat", next: [] });
  const hasEdge = (row: number, from: number, to: number) => nodes[nodeId(row, from)]?.next.includes(nodeId(row + 1, to)) ?? false;

  // 1. tracer les chemins
  const starts: number[] = [];
  for (let p = 0; p < paths; p++) {
    let lane = nextInt(rng, 0, lanes - 1);
    // les deux premiers chemins partent de salles différentes : il y a toujours un choix au départ
    if (p === 1 && lane === starts[0]) lane = (lane + 1 + nextInt(rng, 0, lanes - 2)) % lanes;
    starts.push(lane);
    ensure(1, lane);
    for (let row = 1; row < rows; row++) {
      let to = Math.min(lanes - 1, Math.max(0, lane + pick(rng, [-1, 0, 1])));
      // pas de chemins qui se croisent en X
      if (to !== lane && hasEdge(row, to, lane)) to = lane;
      const from = ensure(row, lane);
      const dest = ensure(row + 1, to);
      if (!from.next.includes(dest.id)) from.next.push(dest.id);
      lane = to;
    }
  }

  // 2. boss : toutes les salles de la dernière rangée y mènent
  const boss: MapNode = { id: "boss", row: rows + 1, lane: (lanes - 1) / 2, type: "boss", next: [] };
  nodes[boss.id] = boss;
  const all = Object.values(nodes);
  for (const n of all) if (n.row === rows) n.next = [boss.id];

  // 3. type des salles, rangée par rangée
  const parentsOf = (n: MapNode) => all.filter((p) => p.next.includes(n.id));
  const allowedAt = (n: MapNode, type: Exclude<RoomType, "boss">): boolean => {
    if (rooms[type] <= 0) return false;
    if (type !== "combat" && type !== "event" && n.row < min_row[type]) return false;
    if (no_repeat.includes(type)) {
      if (parentsOf(n).some((p) => p.type === type)) return false;
      if (n.next.some((id) => nodes[id]!.type === type && nodes[id]!.row <= rows - 1)) return false;
    }
    // la dernière rangée est déjà un lieu de repos : pas de repos juste avant
    if (type === "campfire" && n.row >= rows - 1) return false;
    return true;
  };
  const ordered = all.filter((n) => n.type !== "boss").sort((a, b) => a.row - b.row || a.lane - b.lane);
  for (const n of ordered) {
    if (n.row === 1) n.type = "combat";
    else if (n.row === rows) n.type = "campfire";
    else {
      const options = MIDDLE.filter((t) => allowedAt(n, t));
      n.type = options.length ? weightedPick(rng, options, (t) => rooms[t]) : "combat";
    }
  }

  // 4. garanties : au moins une boutique et une élite par acte (si elles existent dans les réglages)
  for (const type of ["shop", "elite"] as const) {
    if (rooms[type] <= 0 || ordered.some((n) => n.type === type)) continue;
    const candidates = ordered.filter((n) => n.row > 1 && n.row < rows && n.type === "combat" && allowedAt(n, type));
    if (candidates.length) pick(rng, candidates).type = type;
  }

  for (const n of all) n.next.sort((a, b) => nodes[a]!.lane - nodes[b]!.lane);
  return { act, rows, lanes, nodes, start: [...new Set(starts)].sort((a, b) => a - b).map((l) => nodeId(1, l)), boss: boss.id };
}

/** Salles accessibles depuis la position actuelle (null = début de l'acte). */
export function reachableNodes(map: ActMap, position: string | null): string[] {
  return position === null ? map.start : map.nodes[position]?.next ?? [];
}

// Le tableau de liens : des cartes que l'on déplace et des fils que l'on tend entre elles.
import type { Rules } from "../schemas/rules.ts";
import type { BoardLink } from "../schemas/save.ts";
import type { Investigation } from "./investigation.ts";

export type BoardNode = { id: string; kind: "suspect" | "statement" | "clue" | "item"; x: number; y: number };
export type LinkColor = BoardLink["color"];
const clamp = (n: number) => Math.min(1, Math.max(0, n));

/** Les cartes disponibles : seulement ce que le joueur connaît déjà. Positions de 0 à 1, sur la largeur et la hauteur de la toile. */
export function boardNodes({ case: c, state }: Investigation): BoardNode[] {
  const lines: Omit<BoardNode, "x" | "y">[][] = [
    c.suspects.filter((s) => state.met.includes(s.id)).map((s) => ({ id: s.id, kind: "suspect" })),
    c.suspects.flatMap((s) => s.statements).filter((s) => state.heard.includes(s.id)).map((s) => ({ id: s.id, kind: "statement" })),
    state.evidence.map((id) => ({ id, kind: c.clues.some((x) => x.id === id) ? "clue" : "item" })),
  ];
  return lines.flatMap((l, row) => l.map((n, i) => ({ ...n, x: (i + 0.5) / l.length, y: [0.12, 0.5, 0.88][row]!, ...state.board.positions[n.id] })));
}
export function moveCard(inv: Investigation, id: string, x: number, y: number): void {
  if (boardNodes(inv).some((n) => n.id === id)) inv.state.board.positions[id] = { x: clamp(x), y: clamp(y) };
}
/** null : lien impossible (même carte, carte inconnue, déjà reliées, trop de fils) */
export function addLink(inv: Investigation, rules: Rules, from: string, to: string, color: LinkColor, label = ""): BoardLink | null {
  const { links } = inv.state.board, known = new Set(boardNodes(inv).map((n) => n.id));
  if (from === to || !known.has(from) || !known.has(to) || links.length >= rules.board.max_links) return null;
  if (links.some((l) => (l.from === from && l.to === to) || (l.from === to && l.to === from))) return null;
  const link = { id: `${from}~${to}`, from, to, color, label: label.trim().slice(0, rules.board.max_label_length) };
  links.push(link);
  return link;
}
export function editLink(inv: Investigation, rules: Rules, id: string, change: { color?: LinkColor; label?: string }): boolean {
  const link = inv.state.board.links.find((l) => l.id === id);
  if (!link) return false;
  if (change.color) link.color = change.color;
  if (change.label != null) link.label = change.label.trim().slice(0, rules.board.max_label_length);
  return true;
}
export function removeLink(inv: Investigation, id: string): boolean {
  const { links } = inv.state.board, i = links.findIndex((l) => l.id === id);
  if (i >= 0) links.splice(i, 1);
  return i >= 0;
}

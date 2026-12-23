import { validContent } from "../src/content/load.ts";
import { Game } from "../src/engine/game.ts";
import type { GameEvent } from "../src/engine/game.ts";
import type { Target } from "../src/engine/scene.ts";
import type { Store } from "../src/engine/save.ts";

export const content = validContent();
export function memory(): Store & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => { data.set(k, v); }, removeItem: (k) => { data.delete(k); } };
}
export function newGame(store: Store | null = memory()) {
  const game = new Game(content, store), events: GameEvent[] = [];
  game.on((e) => events.push(e));
  return { game, events, unlocked: () => events.flatMap((e) => (e.type === "achievement" ? [e.achievement.id] : [])) };
}
/** Suite de nombres « au hasard », toujours la même */
export function dice(seed: number): () => number {
  return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
}
/** Marche jusqu'à la cible comme après un clic ; renvoie le temps mis, en secondes */
export function walk(game: Game, target: Target): number {
  if (!game.scene!.approach(target)) throw new Error(`pas de chemin vers ${target.id}`);
  for (let t = 0; t < 120; t += 1 / 30) if (game.tick(1 / 30).some((e) => e.type === "arrived")) return t;
  throw new Error(`jamais arrivé à ${target.id}`);
}
export const answerOf = (game: Game, id: string) => {
  const s = game.investigation!.statements.get(id)!, d = s.statement.math_check.answer_decimals;
  return String(d == null ? Number(s.exact.toFixed(6)) : s.exact.toFixed(d)).replace(".", ",");
};
/** Heure : le joueur écrit « 20 h 50 » */
export const typed = (game: Game, id: string) => {
  const s = game.investigation!.statements.get(id)!;
  return s.statement.math_check.unit === "heure" ? `${Math.floor(s.exact / 60)} h ${s.exact % 60}` : answerOf(game, id);
};
export function solve(game: Game, id: string) { return game.confront(id, game.investigation!.statements.get(id)!.clue, typed(game, id)); }

/** Fouille tout à pied, y compris les meubles fermés dès que la clé est trouvée, puis écoute tout le monde */
export function explore(game: Game): void {
  const { case: c, state } = game.investigation!, objects = c.rooms.flatMap((r) => r.objects);
  for (let before = -1; before !== state.inspected.length;) {
    before = state.inspected.length;
    for (const o of objects) if (!state.inspected.includes(o.id)) { walk(game, { kind: "object", id: o.id }); game.inspect(o.id); }
  }
  for (const s of c.suspects) { walk(game, { kind: "suspect", id: s.id }); game.talk(s.id); game.endTalk(); }
}
export function accuseRight(game: Game) {
  const s = game.investigation!.case.solution;
  return game.accuse({ culprit_id: s.culprit_id, method_clue_id: s.method_clue_id, statement_id: s.key_contradiction_statement_id });
}
/** La dernière enquête s'ouvre avec les pages du dossier 404 : on les donne toutes */
export function openCase(game: Game, caseId: string) {
  if (caseId === content.mystery.final_case_id) game.progress.pages = content.mystery.pages.map((p) => p.case_id);
  return game.open(caseId);
}
export function playPerfectly(game: Game, caseId: string) {
  openCase(game, caseId);
  explore(game);
  for (const id of game.investigation!.statements.keys()) solve(game, id);
  return accuseRight(game);
}

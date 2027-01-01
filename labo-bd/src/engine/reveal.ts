// Ce que le dénouement doit montrer, calculé d'après ce que le script a vraiment fait. L'interface ne fait que le jouer.
import type { Reveal, Scene } from "../schemas/index.ts";
import type { CaseResult } from "./judge.ts";
import type { SceneEvent } from "./sandbox/events.ts";

export type Ending = "none" | "less" | "near" | "right" | "more";
export type Show =
  /** `fresh` : pigeons du jour comptés ; `old` : pigeons d'hier ; `forgotten` : pigeons du jour oubliés. */
  | { type: "nuée"; ending: Ending; said: number | null; fresh: number; old: number; forgotten: number }
  /** `wheels` : combien de roues sur chaque planche ; `spare` : celles qui restent. */
  | { type: "montage"; ending: Ending; said: number | null; wheels: number[]; spare: number }
  | { type: "départ"; ending: Ending; x: number };

/** Au-delà, l'œil ne compte plus, et un vieux téléphone peine. */
const CROWD = 70;
/** Le dernier nombre annoncé par quelqu'un. Un texte sans nombre ne compte pas. */
export function announced(events: readonly SceneEvent[], actor: string): number | null {
  for (const e of [...events].reverse()) if (e.type === "say" && e.by === "script" && e.actor === actor) { const t = e.text.trim().replace(",", ".").replace("−", "-"); if (t !== "" && Number.isFinite(Number(t))) return Number(t); }
  return null;
}
const side = (n: number, right: number): Ending => (n === right ? "right" : n < right ? "less" : "more");

export function showOf(r: Reveal, scene: Pick<Scene, "stage">, c: Pick<CaseResult, "opening" | "events">): Show {
  if (r.type === "départ") {
    const from = c.opening.actors[r.who]!.x, last = c.events.findLast((e) => e.type === "move" && e.actor === r.who), x = last?.type === "move" ? last.x : from, z = scene.stage.zones.find((q) => q.id === r.door)!, gap = z.x - z.w / 2 - x;
    return { type: r.type, x, ending: Math.abs(x - from) < 1 ? "none" : gap > 1e-6 ? (gap <= r.near ? "near" : "less") : x > z.x + z.w / 2 + 1e-6 ? "more" : "right" };
  }
  const said = announced(c.events, r.count), n = Math.max(0, Math.floor(said ?? 0));
  if (r.type === "nuée") { const old = n >= r.old ? r.old : 0, fresh = Math.min(CROWD, n - old); return { type: r.type, said, old, fresh, forgotten: Math.max(0, r.real - fresh), ending: n === 0 ? "none" : side(n, r.real) }; }
  const asked = c.events.find((e) => e.type === "ask"), boards = Math.max(1, Math.min(12, Math.floor(Number(asked?.type === "ask" ? asked.answer : 1)) || 1)), wheels = Array.from({ length: boards }, (_, i) => Math.max(0, Math.min(r.per, n - i * r.per)));
  return { type: r.type, said, wheels, spare: Math.min(CROWD, Math.max(0, n - boards * r.per)), ending: n === 0 ? "none" : side(n, boards * r.per) };
}

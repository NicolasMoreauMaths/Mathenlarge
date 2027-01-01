// Ce que le dénouement doit montrer, calculé d'après ce que le script a vraiment fait. L'interface ne fait que le jouer.
import type { Act, Reveal, Scene, TestCase } from "../schemas/index.ts";
import type { CaseResult } from "./judge.ts";
import type { SceneEvent } from "./sandbox/events.ts";

export type Ending = "none" | "less" | "near" | "right" | "more" | "quiet" | "wrong";
export type Show =
  /** `fresh` : pigeons du jour comptés ; `old` : pigeons d'hier ; `forgotten` : pigeons du jour oubliés. */
  | { type: "nuée"; ending: Ending; said: number | null; fresh: number; old: number; forgotten: number }
  /** `wheels` : combien de roues sur chaque planche ; `spare` : celles qui restent. */
  | { type: "montage"; ending: Ending; said: number | null; wheels: number[]; spare: number }
  | { type: "départ"; ending: Ending; x: number }
  /** `acts` : la mise en scène de ce résultat ; les nombres servent à compter les objets. */
  | { type: "gag"; ending: Ending; acts: readonly (Act | readonly Act[])[]; said: number | null; right: number | null; answer: number | null; turns: number; prop: string | null };

/** Au-delà, l'œil ne compte plus, et un vieux téléphone peine. */
const CROWD = 70;
/** Le dernier nombre annoncé par quelqu'un. Un texte sans nombre ne compte pas. */
export function announced(events: readonly SceneEvent[], actor: string): number | null {
  for (const e of [...events].reverse()) if (e.type === "say" && e.by === "script" && e.actor === actor) { const t = e.text.trim().replace(",", ".").replace("−", "-"); if (t !== "" && Number.isFinite(Number(t))) return Number(t); }
  return null;
}
const asNumber = (t: string): number | null => { const n = Number(t.trim().replace(",", ".").replace("−", "-")); return t.trim() !== "" && Number.isFinite(n) ? n : null; };
/** Les sortes de tours d'un numéro inventé : parler, marcher, sauter, se changer, prévenir... Deux phrases comptent pour deux. */
export function turnsOf(events: readonly SceneEvent[], actors: readonly { id: string; x: number; y: number }[] = []): number {
  const at = new Map(actors.map((a) => [a.id, { x: a.x, y: a.y }]));
  const kinds = new Set<string>(); for (const e of events) if (e.type === "say" && e.by === "script") kinds.add(`say ${e.text}`); else if (e.type === "move") { const q = at.get(e.actor) ?? e; kinds.add(`move ${e.actor} ${Math.sign(Math.round(e.x - q.x))} ${Math.sign(Math.round(e.y - q.y))}`); at.set(e.actor, { x: e.x, y: e.y }); } else if (e.type === "costume") kinds.add(`costume ${e.actor} ${e.costume}`); else if (e.type === "turn" || e.type === "ask" || e.type === "onomatopoeia" || e.type === "message" && e.by !== null) kinds.add(e.type);
  return kinds.size;
}
/** La mise en scène ou la réplique d'un résultat, avec ses remplaçants. */
/** Dans une invention, le public juge tout : une consigne oubliée compte autant qu'un but manqué. */
export const asSeen = <C extends Pick<CaseResult, "outcome">>(r: Reveal, c: C, gaps: number): C => (r.type === "gag" && r.of === "tours" && gaps && c.outcome === "success" ? { ...c, outcome: "logic_gap" } : c);
export const pick = <T>(of: Partial<Record<Ending, T | undefined>>, e: Ending): T | undefined => of[e] ?? (e === "quiet" ? of.right : e === "right" ? undefined : of.wrong ?? (e === "near" ? of.less : undefined));
function gagOf(r: Extract<Reveal, { type: "gag" }>, test: TestCase, c: Pick<CaseResult, "events" | "outcome">, actors: Scene["stage"]["actors"]): Show {
  const lines = c.events.filter((e) => e.type === "say" && e.by === "script" && e.actor === r.by).map((e) => (e as { text: string }).text), mine = test.goals.flatMap((g) => (g.type === "said" && g.actor === r.by ? [g.text] : g.type === "said_in_order" ? g.lines.filter((l) => l.actor === r.by).map((l) => l.text) : []));
  const right = mine.map(asNumber).findLast((n) => n !== null) ?? null, said = announced(c.events, r.by), ask = c.events.findLast((e) => e.type === "ask"), answer = ask?.type === "ask" ? asNumber(ask.answer) : null, turns = turnsOf(c.events, actors), good = c.outcome === "success";
  // Rien ne s'est passé : pas un mot pour un nombre ou un mot attendu, pas le moindre effet sinon.
  const acted = lines.length > 0 || (r.of === "essai" && c.events.some((e) => (e.type === "say" && e.by === "script") || e.type === "move" || e.type === "turn" || e.type === "costume" || e.type === "variable" || (e.type === "message" && e.by !== null)));
  const word = mine.includes(r.word ?? ""), told = lines.includes(r.word ?? "");
  const ending: Ending = r.of === "mot" && good ? (word ? "right" : "quiet") : good ? "right" : r.of === "mot" ? (word && !told ? "less" : !word && told ? "more" : "wrong") : r.of === "nombre" && lines.length && said !== null && right !== null && said !== right ? side(said, right) : !acted ? "none" : "wrong";
  return { type: "gag", ending, acts: pick(r.acts, ending) ?? [], said, right, answer, turns, prop: r.vary?.[test.id] ?? null };
}
const side = (n: number, right: number): Ending => (n === right ? "right" : n < right ? "less" : "more");

export function showOf(r: Reveal, scene: Pick<Scene, "stage" | "validation_rules">, c: Pick<CaseResult, "id" | "outcome" | "opening" | "events">): Show {
  if (r.type === "gag") return gagOf(r, scene.validation_rules.cases.find((t) => t.id === c.id) ?? scene.validation_rules.cases[0]!, c, scene.stage.actors);
  if (r.type === "départ") {
    const from = c.opening.actors[r.who]!.x, last = c.events.findLast((e) => e.type === "move" && e.actor === r.who), x = last?.type === "move" ? last.x : from, z = scene.stage.zones.find((q) => q.id === r.door)!, gap = z.x - z.w / 2 - x;
    return { type: r.type, x, ending: Math.abs(x - from) < 1 ? "none" : gap > 1e-6 ? (gap <= r.near ? "near" : "less") : x > z.x + z.w / 2 + 1e-6 ? "more" : "right" };
  }
  const said = announced(c.events, r.count), n = Math.max(0, Math.floor(said ?? 0));
  if (r.type === "nuée") { const old = n >= r.old ? r.old : 0, fresh = Math.min(CROWD, n - old); return { type: r.type, said, old, fresh, forgotten: Math.max(0, r.real - fresh), ending: n === 0 ? "none" : side(n, r.real) }; }
  const asked = c.events.find((e) => e.type === "ask"), boards = Math.max(1, Math.min(12, Math.floor(Number(asked?.type === "ask" ? asked.answer : 1)) || 1)), wheels = Array.from({ length: boards }, (_, i) => Math.max(0, Math.min(r.per, n - i * r.per)));
  return { type: r.type, said, wheels, spare: Math.min(CROWD, Math.max(0, n - boards * r.per)), ending: n === 0 ? "none" : side(n, boards * r.per) };
}

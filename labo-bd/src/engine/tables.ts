// Le moteur des tables de jeu : ce qu'une machine répond, les questions posées à « l'ordinateur », les images d'une planche en vrac.
// Rien ici ne connaît l'écran : tout se calcule à partir du script, joué dans le bac à sable.
import type { Ast, Scene, TestCase } from "../schemas/index.ts";
import { isNode } from "../schemas/index.ts";
import { blockAt } from "./blocks/refs.ts";
import { playCase } from "./judge.ts";
import type { SandboxRules } from "./sandbox/sandbox.ts";
import type { SceneEvent } from "./sandbox/events.ts";
import { pace } from "./sandbox/pace.ts";
import { Playback, type Recording } from "./sandbox/playback.ts";

type Value = number | string;
const answered = (scene: Scene, answers: readonly Value[]): TestCase => { const c = scene.validation_rules.cases[0]!; return { ...c, setup: { ...c.setup, answers: [...answers] } }; };

/** Donne ces nombres à la machine, l'un après l'autre. `out` : ce qu'elle dit pour le dernier. `skip` : blocs déjà vus avant lui. */
export function interrogate(scene: Scene, machine: Ast, inputs: readonly Value[], rules: SandboxRules): { out: string; tape: Recording; skip: number } {
  const r = playCase(scene, machine, answered(scene, inputs), rules), own = new Set(machine.scripts.filter((s) => !s.locked).map((s) => s.id)); let asks = 0, says = 0, blocks = 0, skip = 0, out = "", end = r.events.length;
  for (const [i, e] of r.events.entries()) {
    if (e.type === "block" && own.has(e.script)) { if (out !== "") { end = i; break; } if (blockAt(machine, e.ref)?.op === "ask" && ++asks === inputs.length) skip = blocks; blocks++; }
    if (e.type === "say" && e.by === "script" && e.text !== "" && ++says === inputs.length) out = e.text;
  }
  const kept = r.events.slice(0, end), last = kept.at(-1); return { out, skip, tape: { opening: r.opening, events: last?.type === "end" ? kept : [...kept, { type: "end", at: (r.events[end]?.at ?? last!.at) }] } };
}

/** Une question pour celui qui joue l'ordinateur, juste avant l'évènement `at`. */
export type Quiz = { at: number; ref: string } & ({ kind: "box"; name: string; old: string; answer: string } | { kind: "test"; answer: boolean; loop: boolean } | { kind: "say"; answer: string });
/** Tout ce qu'il faut calculer pour jouer ce script à la main. */
export function quizOf(ast: Ast, events: readonly SceneEvent[], opening: Record<string, Value>): Quiz[] {
  const own = new Set(ast.scripts.filter((s) => !s.locked).map((s) => s.id)), box = { ...opening }, out: Quiz[] = []; let ref = "";
  events.forEach((e, at) => {
    if (e.type === "block") ref = own.has(e.script) ? e.ref : "";
    if (e.type === "variable") { if (ref) out.push({ at, ref, kind: "box", name: e.name, old: String(box[e.name] ?? ""), answer: String(e.value) }); box[e.name] = e.value; }
    if (e.type === "test" && own.has(e.ref.split("/")[0]!)) out.push({ at, ref: e.ref, kind: "test", answer: e.result, loop: blockAt(ast, e.ref)?.op === "repeat_until" });
    if (e.type === "say" && e.by === "script" && ref && isNode(blockAt(ast, ref)?.args?.text ?? null)) out.push({ at, ref, kind: "say", answer: e.text });
  });
  return out;
}

/** La scène arrêtée juste avant l'évènement numéro `i` : rien de ce qui suit n'a commencé, même à la même seconde. */
export function still(tape: Recording, i: number): Playback {
  const past = tape.events.slice(0, i), at = Math.max(past.at(-1)?.at ?? 0, (tape.events[i]?.at ?? tape.events.at(-1)!.at) - 0.01), p = new Playback({ opening: tape.opening, events: [...past, { type: "end", at }] }); p.seek(at); return p;
}
/** Les moments où prendre une image : juste avant le bloc suivant, ou tout à la fin. */
export function momentsOf(ast: Ast, tape: Recording, frames: readonly number[]): number[] {
  const own = new Set(ast.scripts.filter((s) => !s.locked).map((s) => s.id)), at = tape.events.flatMap((e, i) => (e.type === "block" && own.has(e.script) ? [i] : [])); return frames.map((n) => at[n] ?? tape.events.length);
}
/** Ce que montre chaque image, écrit en clair : deux images pareilles ne se rangeraient pas. */
export function filmed(scene: Scene, ast: Ast, frames: readonly number[], rules: SandboxRules): string[] {
  const c = playCase(scene, ast, scene.validation_rules.cases[0]!, rules), tape = pace({ opening: c.opening, events: c.events });
  return momentsOf(ast, tape, frames).map((i) => { const p = still(tape, i), { actors, zones, variables } = p.view; return JSON.stringify([Object.entries(actors).map(([id, a]) => [Math.round(a.x), Math.round(a.y), a.costume, a.visible, p.bubble(id)?.text]), zones, variables]); });
}

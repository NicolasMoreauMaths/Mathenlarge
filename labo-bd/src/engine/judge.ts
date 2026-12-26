// Le verdict : la scène est jouée avec chaque essai, puis on compare le résultat aux buts et le script aux règles de structure.
import { unmetConstraints } from "../content/ast-tools.ts";
import { isNode, type Ast, type Expr, type Goal, type Scene, type Stmt, type TestCase } from "../schemas/index.ts";
import type { Notice } from "../schemas/rules.ts";
import { childRef } from "./blocks/refs.ts";
import { Sandbox, type SandboxRules } from "./sandbox/sandbox.ts";
import type { SceneEvent, SceneView } from "./sandbox/events.ts";
import { same, toText } from "./sandbox/values.ts";

/** Réussite, blocage scénarisé (le héros s'est fait prendre) ou écart de logique (rien ne l'arrête, mais le but n'est pas atteint). */
export type Outcome = "success" | "blocked" | "logic_gap";
/** Deux bulles qui se chevauchent d'un battement (un script démarré par un message part un peu après) se suivent quand même. */
const OVERLAP = 0.12;
/** Distance permise autour d'un point à atteindre. */
const POSITION_MARGIN = 2;

export interface CaseResult {
  id: string;
  label: string;
  outcome: Outcome;
  /** Pourquoi la scène s'est arrêtée, si c'est un blocage. */
  blocked_text: string | null;
  notice: Notice | null;
  /** Ce qui manque, dans l'ordre des buts : une explication, jamais la solution. */
  feedback: string[];
  opening: SceneView;
  events: SceneEvent[];
}
export interface Attempt {
  outcome: Outcome;
  cases: CaseResult[];
  /** Règles de structure non respectées. */
  structure: string[];
  /** L'essai à montrer d'abord : le premier raté, sinon le premier. */
  shown: number;
}

/** Les virages d'un trajet, départ et arrivée compris. Avancer deux fois tout droit ne fait qu'un trait. */
export function pathOf(from: { x: number; y: number }, events: readonly SceneEvent[], actor: string): [number, number][] {
  const out: [number, number][] = [[from.x, from.y]];
  for (const e of events) if (e.type === "move" && e.actor === actor) {
    const a = out.at(-2), b = out.at(-1)!; if (Math.hypot(e.x - b[0], e.y - b[1]) < 0.5) continue;
    const straight = a && Math.abs((b[0] - a[0]) * (e.y - b[1]) - (b[1] - a[1]) * (e.x - b[0])) < 1 && (b[0] - a[0]) * (e.x - b[0]) + (b[1] - a[1]) * (e.y - b[1]) > 0;
    if (straight) out.pop(); out.push([e.x, e.y]);
  }
  return out;
}
/** Deux tracés laissent-ils le même dessin ? On ne regarde que l'encre : ni le sens, ni le point de départ, ni les repasses. */
export function sameInk(a: readonly (readonly [number, number])[], b: readonly (readonly [number, number])[]): boolean {
  const far = ([x, y]: readonly [number, number], line: typeof a) => !line.slice(1).some((q, i) => { const p = line[i]!, dx = q[0] - p[0], dy = q[1] - p[1], t = Math.min(1, Math.max(0, ((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - p[0] - t * dx, y - p[1] - t * dy) <= POSITION_MARGIN; });
  const covers = (line: typeof a, other: typeof a) => line.length > 1 && line.slice(1).every((q, i) => { const p = line[i]!, n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 4)); return Array.from({ length: n + 1 }, (_, k) => k / n).every((t) => !far([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], other)); });
  return covers(a, b) && covers(b, a);
}
/** Combien de blocs de suite, en comptant depuis la fin, `actor` a terminés au même endroit que `other`. */
export function chase(opening: SceneView, events: readonly SceneEvent[], actor: string, other: string): number {
  const at = structuredClone(opening.actors); let hits = 0, started = false, jumped = false, due: { time: number; x: number; y: number } | null = null;
  // À l'instant où `actor` finit un bloc, `other` peut finir le sien juste après : on compare quand cet instant est passé.
  const check = () => { if (due) hits = Math.hypot(due.x - at[other]!.x, due.y - at[other]!.y) <= POSITION_MARGIN ? hits + 1 : 0; due = null; };
  for (const e of events) {
    if (due && e.at > due.time + 1e-6) check();
    if (e.type === "move") Object.assign(at[e.actor]!, { x: e.x, y: e.y });
    // Un saut est déjà fini à l'instant où il part : on n'attend pas le bloc suivant.
    if (e.type === "move" && e.actor === actor && e.how === "jump") { due = { time: e.at, x: e.x, y: e.y }; jumped = true; }
    if ((e.type === "block" || e.type === "script_end") && e.actor === actor) { if (jumped) jumped = false; else if (started) due = { time: e.at, x: at[actor]!.x, y: at[actor]!.y }; started = true; }
  }
  check(); return hits;
}
/** Le numéro d'un personnage : ce qu'il a fait et dit, dans l'ordre, sans les durées. Deux trajets de suite dans la même direction n'en font qu'un. */
function deeds(from: { x: number; y: number }, events: readonly SceneEvent[], actor: string): string[] {
  const out: string[] = [], add = (s: string) => { if (out.at(-1) !== s) out.push(s); }; let { x, y } = from, way: [number, number] | null = null;
  const step = (nx: number, ny: number) => { const dx = nx - x, dy = ny - y; x = nx; y = ny; if (Math.hypot(dx, dy) < 0.5) return; if (way && Math.abs(way[0] * dy - way[1] * dx) < 1 && way[0] * dx + way[1] * dy > 0) { way = [way[0] + dx, way[1] + dy]; out.pop(); } else way = [dx, dy]; out.push(`bouge ${Math.round(way[0])} ${Math.round(way[1])}`); };
  for (const e of events) if ("actor" in e && e.actor === actor) {
    if (e.type === "move") { step(e.x, e.y); continue; } if (["say", "costume", "turn", "visible"].includes(e.type)) way = null;
    if (e.type === "say" && e.by === "script" && e.text) out.push(`dit ${toText(e.text).toLowerCase().replace(/[\s!?.…,]+/g, " ").trim()}`);
    else if (e.type === "costume") add(`porte ${e.costume}`); else if (e.type === "turn") add(`regarde ${e.direction}`); else if (e.type === "visible") add(e.visible ? "apparaît" : "disparaît");
  }
  return out;
}

function reached(g: Goal, box: Sandbox): boolean {
  const { view, said, messages } = box, zone = (id: string) => box.zones.find((z) => z.id === id)!;
  const has = (l: { actor: string; text: string }, x: { actor: string; text: string }) => l.actor === x.actor && same(l.text, x.text);
  const sameList = (a: readonly (string | number)[], b: readonly (string | number)[]) => a.length === b.length && a.every((x, i) => same(x, b[i]!));
  switch (g.type) {
    case "said": return said.some((l) => has(l, g));
    case "spoke": return new Set(said.filter((l) => l.actor === g.actor).map((l) => toText(l.text).toLowerCase().trim())).size >= (g.min ?? 1);
    case "not_said": return !said.some((l) => has(l, g));
    case "said_in_order": {
      // Une réponse du décor ne compte que si le dialogue attendu la contient : on ne doit pas lui couper la parole.
      const lines = [...said, ...box.replies.filter((l) => g.lines.some((x) => x.actor === l.actor))].sort((a, b) => a.at - b.at);
      return lines.length === g.lines.length && lines.every((l, i) => has(l, g.lines[i]!) && (i === 0 || l.at >= lines[i - 1]!.end - OVERLAP));
    }
    case "dialogue": { const l = said.filter((x) => g.actors.includes(x.actor)); return l.length >= g.min && l.every((x, i) => i === 0 || (x.actor !== l[i - 1]!.actor && x.at >= l[i - 1]!.end - OVERLAP)); }
    case "path": { const p = pathOf(box.opening.actors[g.actor]!, box.events, g.actor); if (g.drawing) return sameInk(p, g.points); return p.length === g.points.length && p.every((q, i) => Math.hypot(q[0] - g.points[i]![0], q[1] - g.points[i]![1]) <= POSITION_MARGIN); }
    case "meets": return chase(box.opening, box.events, g.actor, g.other) >= g.times;
    case "mirrors": return JSON.stringify(deeds(box.opening.actors[g.actor]!, box.events, g.actor)) === JSON.stringify(deeds(box.opening.actors[g.model]!, box.events, g.model));
    case "in_zone": { const a = view.actors[g.actor]!, z = zone(g.zone); return Math.abs(a.x - z.x) <= z.w / 2 + 1e-6 && Math.abs(a.y - z.y) <= z.h / 2 + 1e-6; }
    case "position": { const a = view.actors[g.actor]!; return Math.hypot(a.x - g.x, a.y - g.y) <= POSITION_MARGIN; }
    case "touched_in_order": return sameList(box.touched[g.actor]!.filter((z) => g.zones.includes(z)), g.zones);
    case "zone": return view.zones[g.zone] === g.state;
    case "costume": return view.actors[g.actor]!.costume === g.costume;
    case "variable": return same(view.variables[g.name]!, g.equals);
    case "list": return sameList(view.lists[g.name]!, g.equals);
    case "message_count": return messages.filter((m) => m === g.message).length === g.count;
    case "messages_in_order": return sameList(messages, g.messages);
  }
}

export function playCase(scene: Scene, ast: Ast, test: TestCase, rules: SandboxRules): CaseResult {
  const box = new Sandbox(scene, ast.scripts, test, rules).run();
  const missed = test.goals.filter((g) => !reached(g, box));
  // Un script qui tourne encore à la fin n'est pas une faute si tous les buts sont atteints.
  const notice = box.notice === "time_up" && !missed.length ? null : box.notice;
  const outcome = box.view.blocked !== null ? "blocked" : missed.length || notice ? "logic_gap" : "success";
  return { id: test.id, label: test.label, outcome, blocked_text: box.view.blocked, notice, feedback: outcome === "success" ? [] : [...new Set(missed.map((g) => g.feedback))], opening: box.opening, events: box.events };
}

export function judge(scene: Scene, ast: Ast, rules: SandboxRules): Attempt {
  const cases = scene.validation_rules.cases.map((t) => playCase(scene, ast, t, rules));
  const structure = [...new Set(unmetConstraints(ast, scene.validation_rules.structure).map((r) => r.feedback))];
  const failed = cases.findIndex((c) => c.outcome !== "success"), shown = Math.max(0, failed);
  return { outcome: failed >= 0 ? cases[failed]!.outcome : structure.length ? "logic_gap" : "success", cases, structure, shown };
}

/** Un trou à remplir : le bloc, puis le chemin de la case (« condition », « a »…). */
export interface Hole { ref: string; slot: string[] }

/** Les cases vides des scripts de l'élève. */
export function findHoles(ast: Ast): Hole[] {
  const holes: Hole[] = [];
  const look = (e: Expr | undefined, ref: string, slot: string[]): void => {
    if (e === null || e === undefined) holes.push({ ref, slot });
    else if (isNode(e)) for (const [k, x] of Object.entries(e.args ?? {})) look(x, ref, [...slot, k]);
  };
  const pile = (body: readonly Stmt[], parent: string, branch?: "body" | "else"): void => body.forEach((s, i) => {
    const ref = childRef(parent, i, branch);
    for (const [k, x] of Object.entries(s.args ?? {})) look(x, ref, [k]);
    s.call_args?.forEach((x, k) => look(x, ref, [String(k)]));
    pile(s.body ?? [], ref, "body");
    pile(s.else ?? [], ref, "else");
  });
  for (const s of ast.scripts) if (!s.locked) {
    for (const [k, x] of Object.entries(s.hat.args ?? {})) look(x, s.id, [k]);
    pile(s.body, s.id);
  }
  return holes;
}

/** Ce qui empêche de lancer la scène, sans que cela compte comme un essai. */
export function notReady(ast: Ast): { notice: Notice; holes: Hole[] } | null {
  const holes = findHoles(ast);
  if (holes.length) return { notice: "empty_slot", holes };
  return ast.scripts.some((s) => !s.locked && s.body.length) ? null : { notice: "nothing_to_run", holes };
}

/** Le bloc qui a tout fait rater : le dernier joué par l'élève avant l'arrêt. `null` quand rien n'a été arrêté : l'erreur est alors dans l'ensemble du script. */
export function culprit(c: CaseResult, ast: Ast): string | null {
  const own = new Set(ast.scripts.filter((s) => !s.locked).map((s) => s.id)), end = c.events.findIndex((e) => e.type === "blocked" || e.type === "notice"), stopped = end < 0 ? null : c.events[end]!;
  if (!stopped) return null;
  const before = c.events.slice(0, end), who = stopped.type === "blocked" ? stopped.actor : undefined;
  const last = (actor?: string) => before.findLast((e) => e.type === "block" && own.has(e.script) && (actor === undefined || e.actor === actor));
  const e = (who ? last(who) : undefined) ?? last();
  return e?.type === "block" ? e.ref : null;
}

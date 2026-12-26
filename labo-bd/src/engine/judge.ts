// Le verdict : la scène est jouée avec chaque essai, puis on compare le résultat aux buts et le script aux règles de structure.
import { unmetConstraints } from "../content/ast-tools.ts";
import { isNode, type Ast, type Expr, type Goal, type Scene, type Stmt, type TestCase } from "../schemas/index.ts";
import type { Notice } from "../schemas/rules.ts";
import { childRef } from "./blocks/refs.ts";
import { Sandbox, type SandboxRules } from "./sandbox/sandbox.ts";
import type { SceneEvent, SceneView } from "./sandbox/events.ts";
import { same } from "./sandbox/values.ts";

/** Réussite, blocage scénarisé (le héros s'est fait prendre) ou écart de logique (rien ne l'arrête, mais le but n'est pas atteint). */
export type Outcome = "success" | "blocked" | "logic_gap";
/** Distance permise autour d'un point à atteindre. */
/** Deux bulles qui se chevauchent d'un battement (un script démarré par un message part un peu après) se suivent quand même. */
const OVERLAP = 0.12;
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

function reached(g: Goal, box: Sandbox): boolean {
  const { view, said, messages } = box, zone = (id: string) => box.zones.find((z) => z.id === id)!;
  const has = (l: { actor: string; text: string }, x: { actor: string; text: string }) => l.actor === x.actor && same(l.text, x.text);
  const sameList = (a: readonly (string | number)[], b: readonly (string | number)[]) => a.length === b.length && a.every((x, i) => same(x, b[i]!));
  switch (g.type) {
    case "said": return said.some((l) => has(l, g));
    case "spoke": return said.some((l) => l.actor === g.actor);
    case "not_said": return !said.some((l) => has(l, g));
    case "said_in_order": {
      // Une réponse du décor ne compte que si le dialogue attendu la contient : on ne doit pas lui couper la parole.
      const lines = [...said, ...box.replies.filter((l) => g.lines.some((x) => x.actor === l.actor))].sort((a, b) => a.at - b.at);
      return lines.length === g.lines.length && lines.every((l, i) => has(l, g.lines[i]!) && (i === 0 || l.at >= lines[i - 1]!.end - OVERLAP));
    }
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

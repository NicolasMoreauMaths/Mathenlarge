import type { Ast, Expr, Stmt } from "../schemas/ast.ts";
import type { Scene } from "../schemas/index.ts";

// Les erreurs classiques : quand un script raté ressemble à la solution à un détail près, on reconnaît ce détail
// pour pouvoir expliquer pourquoi c'est une erreur. Les phrases sont dans rules.json › mistakes.
export const MISTAKES = ["sign_x", "sign_y", "sign_steps", "arrival", "corner", "count", "mirror", "axis", "word", "order", "out_of_loop", "other_box", "erase"] as const;
export type Mistake = (typeof MISTAKES)[number];

/** Ce que le jeu emporte à la place des solutions : l'empreinte de chaque script raté « classique », et de quoi reconnaître les bons blocs mal rangés. */
export interface Slips { known: Record<string, Mistake>; bags: Record<string, [string, string]> }
type Level = { solution_ast: Ast; stage: Scene["stage"]; slips?: Slips | undefined };

const node = (e: Expr): e is { op: string; args?: Record<string, Expr> } => typeof e === "object" && e !== null;
const tidyE = (e: Expr): unknown => (node(e) ? [e.op, Object.keys(e.args ?? {}).sort().map((k) => [k, tidyE(e.args![k]!)])] : e);
const tidy = (b: Stmt[]): unknown => b.map((s) => [s.op, Object.keys(s.args ?? {}).sort().map((k) => [k, tidyE(s.args![k] ?? null)]), (s.call_args ?? []).map(tidyE), tidy(s.body ?? []), tidy(s.else ?? [])]);
const hash = (x: unknown) => { let h = 2166136261; for (const c of JSON.stringify(x)) { h ^= c.codePointAt(0)!; h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
const print = (id: string, body: Stmt[]) => hash([id, tidy(body)]);
const flat = (body: Stmt[], depth = 0, out: string[] = []): string[] => { for (const s of body) { out.push(`${depth}|${JSON.stringify([s.op, tidy([{ ...s, body: [], else: [] }])])}`); flat(s.body ?? [], depth + 1, out); flat(s.else ?? [], depth + 1, out); } return out; };
const bags = (body: Stmt[]): [string, string] => { const f = flat(body); return [hash(f.map((x) => x.slice(x.indexOf("|") + 1)).sort()), hash([...f].sort())]; };
const all = (body: Stmt[], out: Stmt[] = []): Stmt[] => { for (const s of body) { out.push(s); all(s.body ?? [], out); all(s.else ?? [], out); } return out; };
const SWAP: Record<string, [string, string, string]> = { turn_left: ["turn_right", "degrees", "degrees"], turn_right: ["turn_left", "degrees", "degrees"], change_x: ["change_y", "dx", "dy"], change_y: ["change_x", "dy", "dx"] };
const swap = (s: Stmt) => { const [op, from, to] = SWAP[s.op]!, v = s.args?.[from] ?? null; s.op = op; s.args = { [to]: v }; };

/** Les chemins des blocs ronds « boîte » et « réponse » posés dans les cases d'un bloc, même au fond d'un calcul. */
const readings = (args: Record<string, Expr>, path: string[] = [], out: string[][] = []): string[][] => { for (const [k, v] of Object.entries(args)) if (node(v)) { if (v.op === "variable" || v.op === "answer") out.push([...path, k]); readings(v.args ?? {}, [...path, k], out); } return out; };
const at = (args: Record<string, Expr>, path: string[]): Expr => { let e: Expr = { op: "", args }; for (const k of path) e = (e as { args: Record<string, Expr> }).args[k]!; return e; };

/** Toutes les erreurs classiques qu'on peut faire à partir de la solution, une à la fois. */
export function slipsOf(level: Level): Slips {
  const known: Record<string, Mistake> = {}, out: Slips = { known, bags: {} };
  for (const script of level.solution_ast.scripts) {
    if (script.locked) continue; out.bags[script.id + "="] = [print(script.id, script.body), ""]; const actor = level.stage.actors.find((a) => a.id === script.actor), n = all(script.body).length; const boxes = level.stage.variables.map((v) => v.name), asks = all(script.body).some((s) => s.op === "ask"); out.bags[script.id] = bags(script.body);
    const tryIt = (kind: Mistake, change: (list: Stmt[]) => boolean) => { const body = structuredClone(script.body); if (!change(all(body))) return; const key = print(script.id, body); if (key !== print(script.id, script.body)) known[key] ??= kind; };
    const moved = new Set<string>();
    for (let i = 0; i < n; i++) {
      const s = all(script.body)[i]!, first = !moved.has(s.op === "change_y" ? "y" : "x"); if (s.op === "change_x" || s.op === "move_steps") moved.add("x"); if (s.op === "change_y") moved.add("y"); if (s.op.startsWith("turn_") || s.op === "point_direction") { moved.add("x"); moved.add("y"); }
      for (const [k, v] of Object.entries(s.args ?? {})) {
        const set = (kind: Mistake, value: Expr) => tryIt(kind, (l) => { l[i]!.args![k] = value; return true; });
        if (node(v) && (v.op === "answer" || v.op === "variable")) for (const w of v.op === "answer" ? ["réponse", "Réponse", "reponse", "REPONSE", "RÉPONSE"] : [String(v.args?.variable ?? ""), String(v.args?.variable ?? "").toLowerCase()]) set("word", w);
        if (typeof v !== "number" || v === 0) continue;
        if (s.op === "change_x") set("sign_x", -v); if (s.op === "change_y") set("sign_y", -v); if (s.op === "move_steps") set("sign_steps", -v);
        if (s.op.startsWith("turn_")) set("corner", 180 - v);
        if (s.op === "repeat") { set("count", v + 1); if (v > 1) set("count", v - 1); }
        const from = !actor || !first ? 0 : s.op === "change_y" ? actor.y : s.op === "change_x" || (s.op === "move_steps" && actor.direction === 90) ? actor.x : 0;
        if (from) for (const w of [from + v, -(from + v)]) if (w && Math.abs(w) !== Math.abs(v)) set("arrival", w);
      }
      // Une boîte lue à la place d'une autre (ou « réponse » à la place d'une boîte) : le calcul repart du mauvais nombre.
      for (const path of readings(s.args ?? {})) { const now = at(s.args!, path) as { op: string; args?: Record<string, Expr> }, mine = now.op === "variable" ? String(now.args?.variable ?? "") : null; for (const other of [...boxes.filter((b) => b !== mine).map((b): Expr => ({ op: "variable", args: { variable: b } })), ...(mine !== null && asks ? [{ op: "answer" } as Expr] : [])]) tryIt("other_box", (l) => { const host = path.length > 1 ? at(l[i]!.args!, path.slice(0, -1)) as { args: Record<string, Expr> } : null; if (host) host.args[path.at(-1)!] = other; else l[i]!.args![path[0]!] = other; return true; }); }
      // « Mettre » à la place d'« ajouter » : la boîte est vidée, ce qu'elle contenait est perdu.
      if (s.op === "change_variable") tryIt("erase", (l) => { const x = l[i]!; x.op = "set_variable"; x.args = { variable: x.args!.variable ?? null, value: x.args!.delta ?? null }; return true; });
      if (s.op.startsWith("turn_")) tryIt("mirror", (l) => (swap(l[i]!), true));
      if ((s.op === "change_x" || s.op === "change_y")) tryIt("axis", (l) => (swap(l[i]!), true));
    }
    tryIt("mirror", (l) => l.filter((s) => s.op.startsWith("turn_")).map(swap).length > 1);
    tryIt("axis", (l) => l.filter((s) => (s.op === "change_x" || s.op === "change_y")).map(swap).length > 1);
  }
  return out;
}

/** L'erreur classique que ce script raté fait, s'il y en a une. `sorting` : le niveau consiste justement à remettre en ordre. */
export function diagnose(level: Level, ast: Ast, sorting = false): Mistake | null {
  const slips = level.slips ?? slipsOf(level);
  for (const s of ast.scripts) { const kind = slips.known[print(s.id, s.body)]; if (kind) return kind; }
  for (const s of ast.scripts) { const want = slips.bags[s.id]; if (!want || !s.body.length) continue; const [bare, nested] = bags(s.body); if (bare === want[0]) { if (nested !== want[1]) return "out_of_loop"; if (!sorting && !slips.known[print(s.id, s.body)] && print(s.id, s.body) !== slips.bags[s.id + "="]?.[0]) return "order"; } }
  return null;
}

// Repère les boucles qui ne s'arrêteront jamais, sans exécuter le script : un script saboté doit rater, pas tourner sans fin.
import { isNode, type Ast, type Expr, type Scene, type Script, type Stmt } from "../schemas/index.ts";
import { walkBody } from "./ast-tools.ts";
import type { Say } from "./types.ts";

const MOVES = ["move_steps", "go_to_xy", "glide_to_xy", "glide_to", "change_x", "change_y"];
const COMPARE: Record<string, (a: number, b: number) => boolean> = { equals: (a, b) => a === b, greater: (a, b) => a > b, less: (a, b) => a < b };
const MAX_TURNS = 10_000;

const nodesIn = (e: Expr | undefined): string[] => (isNode(e) ? [e.op, ...Object.values(e.args ?? {}).flatMap(nodesIn)] : []);
const variablesIn = (e: Expr | undefined): string[] => (isNode(e) ? [...(e.op === "variable" ? [String(e.args?.variable)] : []), ...Object.values(e.args ?? {}).flatMap(variablesIn)] : []);

/** Tout ce que peut jouer un corps de boucle, blocs personnalisés compris. */
function reach(body: readonly Stmt[], script: Script, ast: Ast, seen = new Set<string>()): Stmt[] {
  const out: Stmt[] = [];
  walkBody(body, { stmt: (s) => {
    out.push(s);
    const name = s.op === "call_block" ? String(s.args?.block) : "";
    if (!name || seen.has(name)) return;
    seen.add(name);
    const def = ast.scripts.find((d) => d.actor === script.actor && d.hat.op === "define_block" && d.hat.args?.block === name);
    if (def) out.push(...reach(def.body, script, ast, seen));
  } });
  return out;
}

/** Un graphe a-t-il un cycle ? Rend un nœud qui se retrouve lui-même. */
export function findCycle(next: Map<string, string[]>): string | undefined {
  const done = new Set<string>(), path = new Set<string>();
  const visit = (n: string): string | undefined => {
    if (path.has(n)) return n;
    if (done.has(n)) return undefined;
    path.add(n);
    for (const m of next.get(n) ?? []) { const c = visit(m); if (c !== undefined) return c; }
    path.delete(n);
    done.add(n);
    return undefined;
  };
  for (const n of next.keys()) { const c = visit(n); if (c !== undefined) return c; }
  return undefined;
}

export function checkLoops(ast: Ast, label: string, scene: Scene, say: Say): void {
  const { stage, validation_rules: rules } = scene;
  const outside = new Set(stage.zones.flatMap((z) => (z.cycle?.variable ? [z.cycle.variable] : [])));

  for (const script of ast.scripts) {
    const changedElsewhere = new Set(outside);
    for (const s of ast.scripts) if (s !== script) walkBody(s.body, { stmt: (x) => { if (x.op.endsWith("_variable")) changedElsewhere.add(String(x.args?.variable)); } });

    const visit = (body: readonly Stmt[]): void => body.forEach((s, i) => {
      const at = `${label} › ${script.id} › ${s.op}`;
      if (s.op === "forever" && !reach(s.body ?? [], script, ast).some((x) => x.op === "stop")) say(at, "boucle sans fin : rien ne l'arrête");
      if (s.op === "repeat_until" || s.op === "wait_until") {
        const condition = s.args?.condition, ops = nodesIn(condition), names = variablesIn(condition);
        const inner = reach(s.body ?? [], script, ast);
        const canMove = inner.some((x) => MOVES.includes(x.op)) || ast.scripts.some((o) => o !== script && reach(o.body, o, ast).some((x) => MOVES.includes(x.op)));
        const canChange = names.some((n) => changedElsewhere.has(n) || inner.some((x) => x.op.endsWith("_variable") && x.args?.variable === n))
          || (ops.some((o) => ["touching", "x_position", "y_position"].includes(o)) && canMove)
          || (ops.includes("answer") && inner.some((x) => x.op === "ask"))
          || (ops.some((o) => o.startsWith("list_")) && inner.some((x) => ["list_add", "list_clear"].includes(x.op)));
        if (condition && !canChange) say(at, "la condition d'arrêt ne peut jamais changer");
        else if (s.op === "repeat_until") for (const start of startsOf(condition, body.slice(0, i))) if (neverStops(condition, s.body ?? [], start)) say(at, `en partant de ${start}, la condition d'arrêt n'est jamais atteinte`);
      }
      visit(s.body ?? []);
      visit(s.else ?? []);
    });
    visit(script.body);
  }

  /** Les valeurs de départ possibles de la boîte surveillée : le dernier « mettre » avant la boucle, sinon celles des essais. */
  function startsOf(condition: Expr | undefined, before: readonly Stmt[]): number[] {
    const [name, ...others] = [...new Set(variablesIn(condition))];
    if (name === undefined || others.length || outside.has(name)) return [];
    const last = before.findLast((x) => x.op.endsWith("_variable") && x.args?.variable === name);
    const found: unknown[] = last ? (last.op === "set_variable" ? [last.args?.value] : [])
      : rules.cases.map((c) => c.setup.variables?.[name] ?? stage.variables.find((x) => x.name === name)?.initial);
    return [...new Set(found.filter((x): x is number => typeof x === "number"))];
  }

  const sends = new Map<string, string[]>();
  for (const s of ast.scripts) if (s.hat.op === "when_receive") {
    const m = String(s.hat.args?.message);
    sends.set(m, [...(sends.get(m) ?? []), ...reach(s.body, s, ast).filter((x) => x.op.startsWith("broadcast")).map((x) => String(x.args?.message))]);
  }
  const echo = findCycle(sends);
  if (echo !== undefined) say(label, `le message « ${echo} » finit par se renvoyer lui-même, sans fin`);

  const calls = new Map<string, string[]>();
  for (const s of ast.scripts) if (s.hat.op === "define_block") {
    const inner: string[] = [];
    walkBody(s.body, { stmt: (x) => { if (x.op === "call_block") inner.push(`${s.actor}/${String(x.args?.block)}`); } });
    calls.set(`${s.actor}/${String(s.hat.args?.block)}`, inner);
  }
  const self = findCycle(calls);
  if (self !== undefined) say(label, `le bloc « ${self} » s'appelle lui-même, sans fin`);
}

/** Rejoue une boucle toute simple (une boîte, des nombres) : « jusqu'à ce que x = 10 » en ajoutant 2 depuis 3 ne finit jamais. */
function neverStops(condition: Expr | undefined, body: readonly Stmt[], start: number): boolean {
  if (!isNode(condition ?? null) || !isNode(condition!)) return false;
  const test = COMPARE[condition.op], { a, b } = condition.args ?? {};
  if (!test) return false;
  const left = isNode(a ?? null) ? undefined : a, right = isNode(b ?? null) ? undefined : b;
  if ((typeof left === "number") === (typeof right === "number")) return false;
  const watched = typeof left === "number" ? b! : a!;
  if (!isNode(watched) || watched.op !== "variable") return false;
  const name = watched.args?.variable;
  const steps = body.filter((s) => s.op.endsWith("_variable") && s.args?.variable === name);
  let all = 0;
  walkBody(body, { stmt: (s) => { if (s.op === "call_block" || (s.op.endsWith("_variable") && s.args?.variable === name)) all++; } });
  if (!steps.length || all !== steps.length || steps.some((s) => typeof (s.args?.value ?? s.args?.delta) !== "number")) return false;
  let x = start;
  for (let turn = 0; turn < MAX_TURNS; turn++) {
    if (typeof left === "number" ? test(left, x) : test(x, right as number)) return false;
    for (const s of steps) x = s.op === "set_variable" ? (s.args!.value as number) : x + (s.args!.delta as number);
  }
  return true;
}

// Écrire des scripts sans se perdre dans le JSON, et retrouver une scène par le début de son nom.
import assert from "node:assert/strict";
import { readRawContent } from "../src/content/load-node.ts";
import { challengeScene } from "../src/engine/challenges.ts";
import { validateContent } from "../src/content/validate.ts";
import type { Ast, Expr, ExprNode, Scene, Script, Stmt, TestCase } from "../src/schemas/index.ts";
import { Sandbox } from "../src/engine/sandbox/sandbox.ts";

const report = validateContent(readRawContent());
export const content = report.content ?? assert.fail(JSON.stringify(report.issues));
export const allScenes = content.arcs.flatMap((a) => a.scenes);
/** Une scène par le début de son nom. « 5e-04+ » : sa mission hors-série ; « 5e-01+six-marches » : un de ses défis. */
export const scene = (name: string): Scene => {
  const [id = "", trial] = name.split("+"), s = allScenes.find((x) => x.id.startsWith(id)) ?? assert.fail(`scène ${name} introuvable`);
  return trial === undefined ? s : challengeScene(s, s.challenges.find((c) => c.id === (trial || "hors-serie")) ?? assert.fail(`défi ${name} introuvable`), content.rules.challenges);
};

export const b = (op: string, args?: Record<string, Expr>, more: Partial<Stmt> = {}): Stmt => ({ op, ...(args ? { args } : {}), ...more });
export const e = (op: string, args?: Record<string, Expr>): ExprNode => ({ op, ...(args ? { args } : {}) });
export const op2 = (op: string, a: Expr, c: Expr) => e(op, { a, b: c });
export const v = (variable: string) => e("variable", { variable });
export const eq = (a: Expr, c: Expr) => op2("equals", a, c), gt = (a: Expr, c: Expr) => op2("greater", a, c), lt = (a: Expr, c: Expr) => op2("less", a, c), and = (a: Expr, c: Expr) => op2("and", a, c), or = (a: Expr, c: Expr) => op2("or", a, c);
export const answer = e("answer"), item = (index: Expr, list: string) => e("list_item", { index, list }), len = (list: string) => e("list_length", { list });
export const move = (steps: Expr) => b("move_steps", { steps }), dx = (n: Expr) => b("change_x", { dx: n }), dy = (n: Expr) => b("change_y", { dy: n });
export const glide = (seconds: number, x: number, y: number) => b("glide_to_xy", { seconds, x, y });
export const right = b("turn_right", { degrees: 90 }), left = b("turn_left", { degrees: 90 });
export const sayf = (text: Expr, seconds = 2) => b("say_for", { text, seconds }), say = (text: Expr) => b("say", { text });
export const costume = (c: string) => b("switch_costume", { costume: c }), wait = (seconds: number) => b("wait", { seconds });
export const send = (message: string) => b("broadcast", { message }), sendWait = (message: string) => b("broadcast_wait", { message });
export const set = (variable: string, value: Expr) => b("set_variable", { variable, value }), add = (variable: string, delta: Expr = 1) => b("change_variable", { delta, variable });
export const repeat = (times: Expr, body: Stmt[]) => b("repeat", { times }, { body }), until = (condition: Expr, body: Stmt[]) => b("repeat_until", { condition }, { body }), forever = (body: Stmt[]) => b("forever", undefined, { body });
export const iff = (condition: Expr, body: Stmt[]) => b("if", { condition }, { body }), ife = (condition: Expr, body: Stmt[], other: Stmt[]) => b("if_else", { condition }, { body, else: other });
export const ask = b("ask", { question: "?" }), stop = b("stop", { what: "ce script" });
export const call = (block: string, ...call_args: Expr[]) => b("call_block", { block }, call_args.length ? { call_args } : {});

let n = 0;
export const flag = (actor: string, ...body: Stmt[]): Script => ({ id: `s${++n}`, actor, hat: { op: "when_flag" }, body });
export const on = (actor: string, message: string, ...body: Stmt[]): Script => ({ id: `s${++n}`, actor, hat: { op: "when_receive", args: { message } }, body });
export const define = (actor: string, block: string, params: string[], ...body: Stmt[]): Script => ({ id: `s${++n}`, actor, hat: { op: "define_block", args: { block }, ...(params.length ? { params } : {}) }, body });
export const ast = (...scripts: Script[]): Ast => ({ scripts });

/** Une scène nue : un héros en (0, 0) tourné vers la droite, des boîtes a et b, une liste, deux messages. */
export function bare(change: (s: Scene) => void = () => {}): Scene {
  const s = structuredClone(scene("5e-01"));
  s.stage.actors = [{ ...s.stage.actors.find((a) => a.id === "hero")!, x: 0, y: 0, direction: 90, costume: "civil" }, { ...s.stage.actors.find((a) => a.id === "hero")!, id: "ami", x: 100, y: 0, editable: false }];
  s.stage.zones = [];
  s.stage.reactions = [];
  s.stage.variables = [{ name: "a", initial: 0, note: "…" }, { name: "b", initial: 0, note: "…" }];
  s.stage.lists = [{ name: "liste", initial: [4, 7, "Zoé"], note: "…" }];
  s.stage.messages = ["PING", "PONG"];
  s.validation_rules = { time_limit: 10, structure: [], cases: [{ id: "essai-1", label: "…", setup: {}, goals: [] }] };
  change(s);
  return s;
}
export const play = (scripts: Script[], change?: (s: Scene) => void, setup: TestCase["setup"] = {}): Sandbox =>
  new Sandbox(bare(change), scripts, { setup }, content.rules).run();
/** Ce que vaut une expression, dite à voix haute. */
export const spoken = (x: Expr): string => play([flag("hero", say(x))]).said[0]?.text ?? "";
export const kinds = (box: Sandbox, ...types: string[]) => box.events.filter((x) => types.includes(x.type));

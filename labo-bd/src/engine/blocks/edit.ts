// L'atelier sans l'écran : prendre un bloc, savoir où il peut aller, le poser, changer une case. Chaque geste rend un nouveau script.
// Une seule règle décide de ce qui s'emboîte : le contrôleur de scripts, le même que celui du validateur.
import { checkAst } from "../../content/ast-check.ts";
import { readNumber } from "../../content/text.ts";
import { isNode, type Ast, type Block, type Expr, type ExprNode, type Palette, type Param, type PlayScene, type Scene, type Script, type Stmt } from "../../schemas/index.ts";
import { blockAt, childRef, findScript, pileAt, readRef, type PileRef } from "./refs.ts";

export interface Bench { scene: PlayScene; palette: Palette }
/** Ce qu'on tient au bout du doigt : des blocs empilés, ou un bloc à poser dans une case. */
export type Piece = { kind: "stack"; blocks: Stmt[] } | { kind: "value"; node: ExprNode };
/** Où le poser : à un rang d'une pile, ou dans une case (« times », ou « condition », « a » pour une case dans une case). */
export type Spot = { kind: "pile"; pile: PileRef; index: number } | { kind: "slot"; ref: string; slot: string[] };

const definition = ({ palette }: Bench, op: string): Block | undefined => palette.blocks.find((b) => b.op === op);

/** Ce qui cloche dans un script en cours d'écriture ; les cases vides sont permises. */
export function problems(bench: Bench, ast: Ast): string[] {
  const out: string[] = [];
  // Le niveau des blocs se contrôle dans le contenu : ici, la réserve de la scène fait foi (un hors-série prête des blocs plus avancés).
  checkAst(ast, "atelier", { palette: bench.palette, scene: { stage: bench.scene.stage, available_blocks: bench.scene.available_blocks }, allowHoles: true }, (where, message) => { out.push(`${where} : ${message}`); });
  return out;
}
const accepted = (bench: Bench, ast: Ast): Ast | null => (problems(bench, ast).length ? null : ast);
const isLocked = (ast: Ast, script: string): boolean => findScript(ast, script)?.locked === true;

// ── Fabriquer un bloc ──────────────────────────────────────────────────────────

/** Les choix du menu d'une case, pour ce personnage. */
export function menuChoices({ scene }: Bench, script: Pick<Script, "actor" | "hat">, p: Param, ast: Ast): { value: string | number; label: string }[] {
  const { stage } = scene, plain = (names: readonly string[]) => names.map((n) => ({ value: n, label: n }));
  switch (p.type) {
    case "variable": return plain(stage.variables.map((v) => v.name));
    case "list": return plain(stage.lists.map((l) => l.name));
    case "message": return plain(stage.messages);
    case "costume": return plain(stage.actors.find((a) => a.id === script.actor)?.costumes ?? []);
    case "param": return plain(script.hat.params ?? []);
    case "custom_block": return plain(ast.scripts.filter((s) => s.actor === script.actor && s.hat.op === "define_block").map((s) => String(s.hat.args?.block)));
    case "actor": return stage.actors.map((a) => ({ value: a.id, label: a.name }));
    case "target": return [...stage.zones, ...stage.actors.filter((a) => a.id !== script.actor)].map((x) => ({ value: x.id, label: x.name }));
    default: return p.options ?? [];
  }
}

/** Une pièce neuve sortie de la réserve, cases remplies comme dans la palette. `given` impose un choix (la boîte, le bloc personnalisé…). */
export function newPiece(bench: Bench, op: string, script: Pick<Script, "actor" | "hat">, ast: Ast, given: Record<string, Expr> = {}): Piece {
  const def = definition(bench, op);
  if (!def || def.shape === "hat") throw new Error(`« ${op} » n'est pas un bloc à poser`);
  const args = Object.fromEntries(def.params.map((p) => [p.name, given[p.name] ?? (op === "ask" && p.name === "question" ? bench.scene.stage.reply?.question : undefined) ?? p.default ?? menuChoices(bench, script, p, ast)[0]?.value ?? null]));
  const base = { op, ...(def.params.length ? { args } : {}) };
  if (def.shape === "reporter" || def.shape === "boolean") return { kind: "value", node: base };
  const custom = op === "call_block" ? ast.scripts.find((s) => s.actor === script.actor && s.hat.op === "define_block" && s.hat.args?.block === args.block)?.hat.params ?? [] : [];
  return { kind: "stack", blocks: [{ ...base, ...(custom.length ? { call_args: custom.map(() => null) } : {}), ...(def.shape === "c_block" || def.shape === "c_else" ? { body: [] } : {}), ...(def.shape === "c_else" ? { else: [] } : {}) }] };
}

export interface ToolboxFamily { family: string; blocks: { def: Block; given: Record<string, Expr> }[] }
/** La réserve de blocs de cette scène pour un personnage : une entrée par boîte, par bloc personnalisé et par paramètre. */
export function toolbox(bench: Bench, script: Pick<Script, "actor" | "hat">, ast: Ast): ToolboxFamily[] {
  const many: Record<string, string> = { variable: "variable", param: "param", call_block: "block" };
  return bench.palette.families.map((f) => ({
    family: f.id,
    blocks: bench.palette.blocks.filter((b) => b.family === f.id && bench.scene.available_blocks.includes(b.op)).flatMap((def) => {
      const key = many[def.op], param = def.params.find((p) => p.name === key);
      return key && param ? menuChoices(bench, script, param, ast).map((c) => ({ def, given: { [key]: c.value } })) : [{ def, given: {} }];
    }),
  })).filter((f) => f.blocks.length);
}

// ── Prendre et poser ───────────────────────────────────────────────────────────

type Holder = { args?: Record<string, Expr>; call_args?: Expr[] };
/** Le bloc (ou le chapeau) désigné, dans une copie qu'on peut modifier. */
const holderAt = (ast: Ast, ref: string): Holder | undefined => (ref.includes("/") ? blockAt(ast, ref) : findScript(ast, ref)?.hat);

/** Lit ou remplace une case. */
function openSlot(ast: Ast, ref: string, slot: readonly string[]): { get: () => Expr | undefined; set: (e: Expr) => void; op: string } | undefined {
  let holder = holderAt(ast, ref) as (Holder & { op: string }) | undefined;
  for (const [i, name] of slot.entries()) {
    if (!holder) return undefined;
    const byRank = /^\d+$/.test(name), args = byRank ? holder.call_args : holder.args, key = byRank ? Number(name) : name;
    if (!args || !(key in args)) return undefined;
    const box = args as Record<string | number, Expr>;
    if (i === slot.length - 1) return { get: () => box[key], set: (e) => { box[key] = e; }, op: holder.op };
    const inner = box[key];
    holder = isNode(inner) ? inner : undefined;
  }
  return undefined;
}

export const spotRef = (s: Spot): string => (s.kind === "slot" ? `${s.ref}#${s.slot.join(".")}` : `${[s.pile.script, ...s.pile.path].join("/")}@${s.index}`);

/** Pose une pièce, ou rend `null` si elle ne va pas là. `displaced` : le bloc qui occupait la case et qui en est chassé. */
export function drop(bench: Bench, ast: Ast, piece: Piece, spot: Spot): { ast: Ast; displaced: ExprNode | null } | null {
  if (isLocked(ast, spot.kind === "pile" ? spot.pile.script : spot.ref.split("/")[0]!)) return null;
  const next = structuredClone(ast), copy = structuredClone(piece);
  let displaced: ExprNode | null = null;
  if (spot.kind === "pile") {
    const pile = pileAt(next, spot.pile);
    if (copy.kind !== "stack" || !pile || spot.index < 0 || spot.index > pile.length) return null;
    pile.splice(spot.index, 0, ...copy.blocks);
    // Rien ne peut suivre « répéter indéfiniment » ni « stop ».
    if (pile.some((s, i) => i < pile.length - 1 && (s.op === "forever" || definition(bench, s.op)?.shape === "cap"))) return null;
  } else {
    const slot = openSlot(next, spot.ref, spot.slot);
    if (copy.kind !== "value" || !slot) return null;
    const old = slot.get();
    if (isNode(old ?? null)) displaced = old as ExprNode;
    slot.set(copy.node);
  }
  const ok = accepted(bench, next);
  return ok && { ast: ok, displaced };
}

/** Prend un bloc de l'atelier. Comme dans Scratch, il emporte ceux qui sont dessous, sauf avec `alone`. */
export function lift(ast: Ast, ref: string, alone = false): { ast: Ast; piece: Piece } | null {
  const at = readRef(ref);
  if (!at || isLocked(ast, at.pile.script)) return null;
  const next = structuredClone(ast), pile = pileAt(next, at.pile);
  if (!pile || at.index >= pile.length) return null;
  return { piece: { kind: "stack", blocks: pile.splice(at.index, alone ? 1 : pile.length) }, ast: next };
}
/** Prend le bloc posé dans une case ; la case retrouve sa valeur de départ. */
export function liftValue({ palette }: Bench, ast: Ast, ref: string, slot: readonly string[]): { ast: Ast; piece: Piece } | null {
  if (isLocked(ast, ref.split("/")[0]!)) return null;
  const next = structuredClone(ast), s = openSlot(next, ref, slot), node = s?.get();
  if (!s || !isNode(node ?? null)) return null;
  s.set(palette.blocks.find((b) => b.op === s.op)?.params.find((p) => p.name === slot.at(-1))?.default ?? null);
  return { ast: next, piece: { kind: "value", node: node as ExprNode } };
}

/** Tous les endroits où cette pièce peut aller : ce sont ceux que l'atelier éclaire. */
export function spotsFor(bench: Bench, ast: Ast, piece: Piece): Spot[] {
  const spots: Spot[] = [];
  const slots = (e: Expr | undefined, ref: string, slot: string[]): void => {
    spots.push({ kind: "slot", ref, slot });
    if (isNode(e ?? null)) for (const [k, x] of Object.entries((e as ExprNode).args ?? {})) slots(x, ref, [...slot, k]);
  };
  const visit = (body: readonly Stmt[], pile: PileRef): void => {
    if (piece.kind === "stack") for (let i = 0; i <= body.length; i++) spots.push({ kind: "pile", pile, index: i });
    body.forEach((s, i) => {
      const ref = childRef([pile.script, ...pile.path].join("/"), i);
      if (piece.kind === "value") {
        for (const [k, x] of Object.entries(s.args ?? {})) slots(x, ref, [k]);
        s.call_args?.forEach((x, k) => slots(x, ref, [String(k)]));
      }
      if (s.body) visit(s.body, { script: pile.script, path: [...pile.path, i, "body"] });
      if (s.else) visit(s.else, { script: pile.script, path: [...pile.path, i, "else"] });
    });
  };
  for (const s of ast.scripts) if (!s.locked) visit(s.body, { script: s.id, path: [] });
  return spots.filter((s) => drop(bench, ast, piece, s) !== null);
}

/** Écrit dans une case. Une case à nombre accepte la virgule ; du texte qui n'est pas un nombre y est refusé (`null`). */
export function setValue(bench: Bench, ast: Ast, ref: string, slot: readonly string[], typed: string | number): Ast | null {
  if (isLocked(ast, ref.split("/")[0]!)) return null;
  const next = structuredClone(ast), s = openSlot(next, ref, slot);
  if (!s) return null;
  const p = bench.palette.blocks.find((b) => b.op === s.op)?.params.find((x) => x.name === slot.at(-1));
  if (typeof typed === "string" && (p?.type === "number" || p?.type === "direction")) {
    const n = readNumber(typed);
    if (n === undefined && typed.trim() !== "") return null;
    s.set(n ?? null);
  } else s.set(typed);
  return accepted(bench, next);
}

// ── Scripts entiers ────────────────────────────────────────────────────────────

/** Ajoute un chapeau vide. */
export function addScript(bench: Bench, ast: Ast, actor: string, op: string, args: Record<string, Expr> = {}, params: string[] = []): { ast: Ast; id: string } | null {
  const def = definition(bench, op);
  if (def?.shape !== "hat") return null;
  let n = 1;
  while (ast.scripts.some((s) => s.id === `${actor}-${n}`)) n++;
  const id = `${actor}-${n}`, script = { id, actor, hat: { op }, body: [] };
  const filled = Object.fromEntries(def.params.map((p) => [p.name, args[p.name] ?? menuChoices(bench, script, p, ast)[0]?.value ?? null]));
  const next = accepted(bench, { scripts: [...ast.scripts, { ...script, hat: { op, ...(def.params.length ? { args: filled } : {}), ...(params.length ? { params } : {}) } }] });
  return next && { ast: next, id };
}
/** Retire un chapeau et sa pile. `null` si un autre script a encore besoin de ce bloc personnalisé. */
export const removeScript = (bench: Bench, ast: Ast, id: string): Ast | null => (isLocked(ast, id) || !findScript(ast, id) ? null : accepted(bench, { scripts: ast.scripts.filter((s) => s.id !== id) }));

/** Annuler et rétablir. */
export class History {
  #past: Ast[] = [];
  #future: Ast[] = [];
  now: Ast;
  readonly #limit: number;
  constructor(start: Ast, limit = 100) { this.now = start; this.#limit = limit; }
  get canUndo(): boolean { return this.#past.length > 0; }
  get canRedo(): boolean { return this.#future.length > 0; }
  push(next: Ast): void {
    if (JSON.stringify(next) === JSON.stringify(this.now)) return;
    this.#past = [...this.#past, this.now].slice(-this.#limit);
    this.#future = [];
    this.now = next;
  }
  undo(): Ast { const p = this.#past.pop(); if (p) { this.#future.push(this.now); this.now = p; } return this.now; }
  redo(): Ast { const f = this.#future.pop(); if (f) { this.#past.push(this.now); this.now = f; } return this.now; }
}

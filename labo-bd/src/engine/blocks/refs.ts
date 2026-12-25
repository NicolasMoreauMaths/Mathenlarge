// Désigner un bloc dans un script : « hero-principal/0/body/1 » est le 2e bloc du creux du 1er bloc. Le nom du script seul désigne son chapeau.
import type { Ast, Script, Stmt } from "../../schemas/index.ts";

export type Branch = "body" | "else";
/** Une pile : celle d'un script, ou le creux d'un de ses blocs. */
export interface PileRef { script: string; /** Bloc qui contient la pile, et lequel de ses creux ; vide pour la pile du script. */ path: readonly (number | Branch)[] }

export const childRef = (parent: string, index: number, branch?: Branch): string => (branch ? `${parent}/${branch}/${index}` : `${parent}/${index}`);

/** Sépare « a/0/body/1 » en pile (« a », [0, body]) et rang (1). `null` pour un chapeau ou une écriture invalide. */
export function readRef(ref: string): { pile: PileRef; index: number } | null {
  const [script, ...rest] = ref.split("/");
  const path = rest.map((x) => (x === "body" || x === "else" ? x : /^\d+$/.test(x) ? Number(x) : undefined));
  if (!script || !path.length || path.some((x, i) => typeof x !== (i % 2 ? "string" : "number"))) return null;
  const index = path.pop();
  return typeof index === "number" ? { pile: { script, path: path as (number | Branch)[] }, index } : null;
}
export const writeRef = (pile: PileRef, index: number): string => [pile.script, ...pile.path, index].join("/");

export const findScript = (ast: Ast, id: string): Script | undefined => ast.scripts.find((s) => s.id === id);

/** La pile désignée, ou `undefined` si elle n'existe pas. */
export function pileAt(ast: Ast, { script, path }: PileRef): Stmt[] | undefined {
  let pile = findScript(ast, script)?.body;
  for (let i = 0; pile && i < path.length; i += 2) pile = pile[path[i] as number]?.[path[i + 1] as Branch];
  return pile;
}
export function blockAt(ast: Ast, ref: string): Stmt | undefined {
  const r = readRef(ref);
  return r ? pileAt(ast, r.pile)?.[r.index] : undefined;
}

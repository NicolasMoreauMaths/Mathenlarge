import { z } from "zod";
import { Id, OpId, Text } from "./common.ts";

// L'arbre des blocs. Ce schéma vérifie la forme générale ; le détail (quel bloc accepte quels paramètres,
// quelles variables existent…) est vérifié contre block-palette.json et la scène dans src/content/ast-check.ts.

export type Literal = number | string;
/** Un bloc rond ou pointu, posé dans une case. */
export interface ExprNode { op: string; args?: Record<string, Expr> }
/** Le contenu d'une case. `null` : case vide, permise seulement dans un script de départ. */
export type Expr = Literal | ExprNode | null;
/** Un bloc empilable. */
export interface Stmt {
  op: string;
  args?: Record<string, Expr>;
  /** Valeurs données à un bloc personnalisé, dans l'ordre de ses paramètres. */
  call_args?: Expr[];
  /** Blocs dans le premier creux, puis dans le creux « sinon ». */
  body?: Stmt[];
  else?: Stmt[];
}
/** Un bloc chapeau et la pile accrochée dessous. */
export interface Script {
  id: string;
  /** Le personnage de la scène à qui appartient le script. */
  actor: string;
  hat: { op: string; args?: Record<string, Expr>; params?: string[] };
  body: Stmt[];
  /** Script d'un complice ou d'une machine : visible, mais non modifiable. */
  locked?: boolean;
}
export interface Ast { scripts: Script[] }

export const Expr: z.ZodType<Expr> = z.lazy(() => z.union([
  z.number(), z.string(), z.null(),
  z.strictObject({ op: OpId, args: z.record(z.string(), Expr).optional() }),
]));
export const Stmt: z.ZodType<Stmt> = z.lazy(() => z.strictObject({
  op: OpId,
  args: z.record(z.string(), Expr).optional(),
  call_args: z.array(Expr).optional(),
  body: z.array(Stmt).optional(),
  else: z.array(Stmt).optional(),
}));
export const Script: z.ZodType<Script> = z.strictObject({
  id: Id,
  actor: Id,
  hat: z.strictObject({ op: OpId, args: z.record(z.string(), Expr).optional(), params: z.array(Text).max(2).optional() }),
  body: z.array(Stmt),
  locked: z.boolean().optional(),
});
export const Ast: z.ZodType<Ast> = z.strictObject({ scripts: z.array(Script) });

export const isNode = (e: Expr | undefined): e is ExprNode => typeof e === "object" && e !== null;

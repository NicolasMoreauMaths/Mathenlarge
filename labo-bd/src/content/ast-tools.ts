// Petits outils pour parcourir un arbre de blocs. Partagés par le validateur et le moteur.
import { isNode, type Ast, type Constraint, type Expr, type Script, type Stmt } from "../schemas/index.ts";

export interface Visitor { stmt?: (s: Stmt, inside: readonly string[]) => void; expr?: (e: Expr, inside: readonly string[]) => void }

function walkExpr(e: Expr, v: Visitor, inside: readonly string[]): void {
  v.expr?.(e, inside);
  if (isNode(e)) for (const a of Object.values(e.args ?? {})) walkExpr(a, v, inside);
}
export function walkBody(body: readonly Stmt[], v: Visitor, inside: readonly string[] = []): void {
  for (const s of body) {
    v.stmt?.(s, inside);
    for (const e of [...Object.values(s.args ?? {}), ...(s.call_args ?? [])]) walkExpr(e, v, inside);
    const deeper = [...inside, s.op];
    walkBody(s.body ?? [], v, deeper);
    walkBody(s.else ?? [], v, deeper);
  }
}

/** Les scripts que l'élève peut modifier. */
export const ownScripts = (ast: Ast): Script[] => ast.scripts.filter((s) => !s.locked);

/** Nombre de blocs du rang de propreté : chapeaux et blocs empilés. Les blocs posés dans une case ne comptent pas. */
export function countBlocks(ast: Ast): number {
  let n = 0;
  for (const s of ownScripts(ast)) {
    n++;
    walkBody(s.body, { stmt: () => { n++; } });
  }
  return n;
}

/** Tous les noms de blocs d'un ensemble de scripts, avec les blocs qui les entourent. */
export function listOps(scripts: readonly Script[]): { op: string; inside: readonly string[] }[] {
  const out: { op: string; inside: readonly string[] }[] = [];
  for (const s of scripts) {
    out.push({ op: s.hat.op, inside: [] });
    walkBody(s.body, { stmt: (x, inside) => out.push({ op: x.op, inside }), expr: (e, inside) => { if (isNode(e)) out.push({ op: e.op, inside }); } });
  }
  return out;
}

/** Les règles de structure que le script ne respecte pas. */
export function unmetConstraints(ast: Ast, rules: readonly Constraint[]): Constraint[] {
  const scripts = ownScripts(ast), ops = listOps(scripts);
  return rules.filter((r) => {
    switch (r.type) {
      case "requires": return ops.filter((o) => r.any_of.includes(o.op)).length < r.min;
      case "forbids": return ops.some((o) => r.ops.includes(o.op));
      case "nested": {
        // « répéter » accepte aussi ses variantes : l'élève peut choisir une autre boucle.
        const around = r.inside === "repeat" ? ["repeat", "repeat_until", "forever"] : [r.inside];
        return !ops.some((o) => r.any_of.includes(o.op) && o.inside.some((i) => around.includes(i)));
      }
      case "variety": return new Set(ops.filter((o) => !scripts.some((s) => s.hat.op === o.op)).map((o) => o.op)).size < r.kinds;
      case "max_blocks": return countBlocks(ast) > r.count;
      case "custom_block": {
        const definitions = scripts.filter((s) => s.hat.op === "define_block" && s.body.length > 0);
        let calls = 0;
        for (const s of scripts) walkBody(s.body, { stmt: (x) => { if (x.op === "call_block" && definitions.some((d) => d.hat.args?.block === x.args?.block)) calls++; } });
        return calls < r.min_calls || (r.uses_param && !definitions.some((d) => listOps([d]).some((o) => o.op === "param")));
      }
    }
  });
}

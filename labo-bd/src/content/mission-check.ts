// La mission dit le but, jamais la recette : l'élève écrit son programme lui-même, à partir d'un script vide.
import { isNode, type Ast, type Scene } from "../schemas/index.ts";
import { ownScripts, walkBody } from "./ast-tools.ts";
import type { Say } from "./types.ts";

const MAX_LENGTH = 110, MAX_GIVEN = 2;

/** Les nombres et les textes écrits dans la solution : au-delà de deux, une mission qui les cite tous la dicte. */
export function givenAway(mission: string, solution: Ast): string[] {
  const values = new Set<string>();
  for (const s of ownScripts(solution)) {
    if (s.hat.op === "when_receive") values.add(String(s.hat.args?.message));
    walkBody(s.body, { stmt: (b) => { for (const a of Object.values(b.args ?? {})) if (!isNode(a)) values.add(String(a)); }, expr: (e) => { if (isNode(e)) for (const a of Object.values(e.args ?? {})) if (!isNode(a)) values.add(String(a)); } });
  }
  const words = mission.toLowerCase();
  return [...values].filter((v) => new RegExp(`(?<![\\p{L}\\d])${v.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\d])`, "u").test(words));
}
const isBlank = (ast: Ast): boolean => ownScripts(ast).every((s) => !s.body.length);

export function checkMission(scene: Scene, say: Say): void {
  const { mission } = scene.unlock, given = givenAway(mission, scene.solution_ast);
  if (mission.length > MAX_LENGTH) say("unlock › mission", `${mission.length} caractères : une mission tient en ${MAX_LENGTH}, les détails sont dans les indices`);
  if (given.length > MAX_GIVEN) say("unlock › mission", `la mission dicte la solution (${given.join(", ")}) : dis le but, pas les étapes`);
  if (scene.kind !== "sabotage" && !isBlank(scene.starter_ast)) say("starter_ast", "un bout du programme est déjà écrit : seul un script saboté se donne tout fait");
  for (const c of scene.challenges) if (c.starter_ast && !isBlank(c.starter_ast) && !/répare/i.test(c.text)) say(`challenges › ${c.id}`, "un bout du programme est déjà écrit, mais il n'y a rien à réparer");
}

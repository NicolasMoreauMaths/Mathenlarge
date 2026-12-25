// Les défis : une scène déjà réussie, rejouée avec une contrainte. Le défi devient une scène ordinaire, que l'atelier sait déjà jouer.
import { countBlocks } from "../content/ast-tools.ts";
import type { Challenge, Constraint, Rules, Scene, Script } from "../schemas/index.ts";

const MARK = "~";
export const challengeId = (scene: Pick<Scene, "id">, c: Pick<Challenge, "id">): string => `${scene.id}${MARK}${c.id}`;
/** La scène d'où vient un défi (ou la scène elle-même) : ses dessins servent aux deux. */
export const baseScene = (id: string): string => id.split(MARK)[0]!;

export function challengeScene(scene: Scene, c: Challenge, words: Rules["challenges"]): Scene {
  const { stage } = scene, hat: Script = { id: "defi", actor: stage.actors.find((a) => a.editable)!.id, hat: { op: "when_flag" }, body: [] };
  const structure: Constraint[] = [...(c.structure ?? []), ...(c.max_blocks ? [{ type: "max_blocks" as const, count: c.max_blocks, feedback: words.too_long.replaceAll("{n}", String(c.max_blocks)) }] : [])];
  return {
    ...scene, id: challengeId(scene, c), title: c.title, kind: "création", sabotages: [],
    stage: { ...stage, actors: stage.actors.map((a) => ({ ...a, ...c.patch?.actors?.[a.id] })), zones: stage.zones.map((z) => ({ ...z, ...c.patch?.zones?.[z.id] })) },
    available_blocks: [...scene.available_blocks.filter((b) => !c.ban.includes(b)), ...(c.lend ?? [])],
    starter_ast: c.starter_ast ?? { scripts: [...scene.starter_ast.scripts.filter((s) => s.locked), hat] },
    solution_ast: c.solution_ast,
    unlock: { ...scene.unlock, mission: c.text },
    validation_rules: { ...scene.validation_rules, cases: c.cases ?? scene.validation_rules.cases, structure },
    par_block_count: c.max_blocks ?? Math.max(1, countBlocks(c.solution_ast)),
  };
}

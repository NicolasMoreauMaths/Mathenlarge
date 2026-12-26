// Les défis : une scène déjà réussie, rejouée avec une contrainte. Le défi devient une scène ordinaire, que l'atelier sait déjà jouer.
import { countBlocks } from "../content/ast-tools.ts";
import type { Challenge, Constraint, Rules, Scene, Script } from "../schemas/index.ts";

const MARK = "~";
export const challengeId = (scene: Pick<Scene, "id">, c: Pick<Challenge, "id">): string => `${scene.id}${MARK}${c.id}`;
/** La scène d'où vient un défi (ou la scène elle-même) : ses dessins servent aux deux. */
export const baseScene = (id: string): string => id.split(MARK)[0]!;

/** La scène telle qu'un défi la trouve : un hors-série a son propre décor. */
export function groundOf(scene: Scene, c: Challenge): Scene {
  const x = c.hors_serie && scene.hors_serie; if (!x) return scene;
  return { ...scene, stage: x.stage, available_blocks: x.available_blocks, starter_ast: x.starter_ast, new_words: x.new_words, graduated_hints: x.graduated_hints, validation_rules: { ...scene.validation_rules, time_limit: x.time_limit, cases: x.cases } };
}
export function challengeScene(of: Scene, c: Challenge, words: Rules["challenges"]): Scene {
  const scene = groundOf(of, c);
  const { stage } = scene, hat: Script = { id: "defi", actor: stage.actors.find((a) => a.editable)!.id, hat: { op: "when_flag" }, body: [] };
  const structure: Constraint[] = [...(c.structure ?? []), ...(c.max_blocks ? [{ type: "max_blocks" as const, count: c.max_blocks, feedback: words.too_long.replaceAll("{n}", String(c.max_blocks)) }] : [])];
  return {
    ...scene, id: challengeId(scene, c), title: c.title, kind: "création", sabotages: [], sketches: [],
    stage: { ...stage, actors: stage.actors.map((a) => ({ ...a, ...c.patch?.actors?.[a.id] })), zones: stage.zones.map((z) => ({ ...z, ...c.patch?.zones?.[z.id] })) },
    available_blocks: [...scene.available_blocks.filter((b) => !c.ban.includes(b)), ...(c.lend ?? [])],
    starter_ast: c.starter_ast ?? { scripts: [hat, ...scene.starter_ast.scripts.filter((s) => s.locked)] },
    solution_ast: c.solution_ast,
    unlock: { ...scene.unlock, mission: c.text },
    validation_rules: { ...scene.validation_rules, cases: c.cases ?? scene.validation_rules.cases, structure },
    par_block_count: c.max_blocks ?? Math.max(1, countBlocks(c.solution_ast)),
  };
}

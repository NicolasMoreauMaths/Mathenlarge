// L'ouverture du jeu, jouée par le même bac à sable que les scènes.
import type { Opening, PlayScene } from "../schemas/index.ts";

/** L'ouverture, habillée comme une scène : ni énigme, ni essai, ni but. */
export function openingScene(o: Opening): PlayScene {
  const { stage, blocks, script, boom, panels } = o, end = { bubbles: [{ kind: "caption" as const, text: boom.text }], onomatopoeia: boom };
  return { id: "ouverture", stage, available_blocks: blocks, starter_ast: script, validation_rules: { time_limit: 30, cases: [], structure: [] }, verdicts: { success: end, blocked: end, logic_gap: end }, comic_panels: panels } as unknown as PlayScene;
}

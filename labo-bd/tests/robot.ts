// Un élève méthodique : il ouvre tout et fait le bon geste sur chaque indice.
import { rightGesture } from "../src/engine/gestures.ts";
import { newInvestigation, openClue, tryGesture, type Investigation } from "../src/engine/investigation.ts";
import type { Scene } from "../src/schemas/index.ts";
import { content } from "./kit.ts";

/** Fouille tout, comme un élève méthodique. */
export function searchAll(s: Scene, inv: Investigation = newInvestigation()): Investigation {
  for (let turn = 0; turn < s.escape_clues.length; turn++) for (const c of s.escape_clues) {
    inv = openClue(s, inv, c.id);
    const g = rightGesture(c.interaction, c.id);
    if (g) inv = tryGesture(s, inv, c.id, g, content.rules).inv;
  }
  return inv;
}

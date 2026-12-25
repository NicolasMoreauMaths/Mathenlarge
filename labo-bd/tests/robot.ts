// Un élève méthodique : il ouvre tout et fait le bon geste sur chaque indice.
import { decodeWith, newInvestigation, openClue, tryGesture, type Gesture, type Investigation } from "../src/engine/investigation.ts";
import type { Scene } from "../src/schemas/index.ts";
import { content } from "./kit.ts";

/** Le geste juste pour chaque sorte d'indice. */
const rightGesture = (s: Scene, id: string): Gesture | null => {
  const i = s.escape_clues.find((c) => c.id === id)!.interaction;
  switch (i.type) {
    case "inspect": return null;
    case "flip": return { type: "flip" };
    case "lamp": return { type: "lamp", share: 1 };
    case "assemble": return { type: "assemble", order: i.pieces.map((_, k) => k) };
    case "decode": return { type: "decode", text: decodeWith(i.coded, i.cipher) };
  }
};
/** Fouille tout, comme un élève méthodique. */
export function searchAll(s: Scene, inv: Investigation = newInvestigation()): Investigation {
  for (let turn = 0; turn < s.escape_clues.length; turn++) for (const c of s.escape_clues) {
    inv = openClue(s, inv, c.id);
    const g = rightGesture(s, c.id);
    if (g) inv = tryGesture(s, inv, c.id, g, content.rules).inv;
  }
  return inv;
}

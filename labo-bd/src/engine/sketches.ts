// Les esquisses : des niveaux courts qui mènent à une grande scène, une nouveauté à la fois. L'atelier les joue comme n'importe quelle scène.
import type { Scene, Sketch } from "../schemas/index.ts";
import { isDone, type Profile } from "./profile.ts";

/** Le « ~ » relie l'esquisse à sa scène, comme pour un défi : ses objets sont déjà dessinés. */
export const sketchId = (of: Pick<Scene, "id">, k: Pick<Sketch, "id">): string => `${of.id}~esquisse-${k.id}`;
export function sketchScene(of: Scene, k: Sketch): Scene {
  return {
    ...of, id: sketchId(of, k), title: k.title, kind: "création", sabotages: [], new_words: [], sketches: [], challenges: [],
    stage: k.stage, available_blocks: k.available_blocks, starter_ast: k.starter_ast, solution_ast: k.solution_ast, unlock: { ...of.unlock, mission: k.mission },
    validation_rules: k.validation_rules, par_block_count: k.par_block_count,
    graduated_hints: k.hints.map((text, i) => ({ tier: i + 1, about: "méthode", text, cost: i })),
    verdicts: { success: k.verdicts.success, blocked: k.verdicts.missed, logic_gap: k.verdicts.missed },
  };
}
export const isSketched = (p: Profile, of: Scene, k: Sketch): boolean => (p.sketches[sketchId(of, k)]?.wins ?? 0) > 0;
/** « Refaire » s'adresse à ceux qui ont tâtonné : réussir la découverte du premier coup en dispense. */
export function isSpared(p: Profile, of: Scene, k: Sketch): boolean {
  const before = of.sketches[of.sketches.indexOf(k) - 1];
  return k.kind === "refaire" && !isSketched(p, of, k) && before?.kind === "découvrir" && p.sketches[sketchId(of, before)]?.first_try === true;
}
/** La prochaine esquisse à faire, ou `null` quand la grande scène est prête à jouer. */
export const nextSketch = (p: Profile, of: Scene): Sketch | null =>
  // Une scène réussie ou commencée avant l'arrivée des esquisses reste ouverte.
  isDone(p, of.id) || p.drafts[of.id] !== undefined ? null : of.sketches.find((k) => !isSketched(p, of, k) && !isSpared(p, of, k)) ?? null;
/** Une esquisse s'ouvre quand celles d'avant sont faites ; toutes restent rejouables. */
export function isSketchOpen(p: Profile, of: Scene, k: Sketch): boolean {
  const next = nextSketch(p, of);
  return next === null || of.sketches.indexOf(k) <= of.sketches.indexOf(next);
}

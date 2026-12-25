// Une scène en cours, de la première case fouillée jusqu'au verdict. L'état est un simple objet : il se sauvegarde tel quel,
// et l'élève retrouve ses indices et ses blocs s'il ferme la page au milieu.
import { countBlocks, ownScripts } from "../content/ast-tools.ts";
import type { Ast, Hint, Rules, Scene } from "../schemas/index.ts";
import type { Notice } from "../schemas/rules.ts";
import { newInvestigation, tryLock, type Investigation, type LockResult } from "./investigation.ts";
import { judge, notReady, type Attempt, type Hole } from "./judge.ts";
import { scoreScene, type Score } from "./ranking.ts";

export interface Session {
  scene_id: string;
  hero_id: string;
  /** Pour mélanger les morceaux d'indices toujours de la même façon dans cette partie. */
  seed: number;
  phase: "investigation" | "workshop" | "done";
  investigation: Investigation;
  /** L'élève a passé l'enquête d'une scène déjà réussie. */
  skipped: boolean;
  /** Rappels ouverts. */
  hints: number;
  failed_attempts: number;
  was_blocked: boolean;
  /** Secondes passées, pages cachées non comprises. */
  seconds: { investigation: number; workshop: number };
  ast: Ast;
  /** Le dernier script raté : le relancer sans rien changer ne coûte rien. */
  last_failed: string | null;
}
export interface Summary {
  scene_id: string; hero_id: string;
  score: Score;
  blocks: number; par: number;
  failed_attempts: number; hints: number; hint_cost: number; wrong_locks: number;
  first_try: boolean; skipped: boolean; was_blocked: boolean;
  seconds: Session["seconds"];
  decoys: string[];
}

export const newSession = (scene: Scene, hero_id: string, seed: number): Session => ({
  scene_id: scene.id, hero_id, seed, phase: "investigation", investigation: newInvestigation(), skipped: false, hints: 0,
  failed_attempts: 0, was_blocked: false, seconds: { investigation: 0, workshop: 0 }, ast: structuredClone(scene.starter_ast), last_failed: null,
});

/** À appeler régulièrement, seulement quand la page est visible. */
export function passTime(s: Session, seconds: number): Session {
  if (s.phase === "done" || !(seconds > 0)) return s;
  return { ...s, seconds: { ...s.seconds, [s.phase]: s.seconds[s.phase] + seconds } };
}

export const withInvestigation = (s: Session, investigation: Investigation): Session => ({ ...s, investigation });
export function answerLock(scene: Scene, s: Session, answer: string | number): { session: Session; result: LockResult } {
  if (s.phase !== "investigation") return { session: s, result: "open" };
  const { inv, result } = tryLock(scene, s.investigation, answer);
  return { session: { ...s, investigation: inv, phase: inv.unlocked ? "workshop" : "investigation" }, result };
}
/** Aller droit à l'atelier : seulement dans une scène déjà réussie (à vérifier avec le profil). */
export const skipInvestigation = (s: Session): Session => (s.phase === "investigation" ? { ...s, phase: "workshop", skipped: true, investigation: { ...s.investigation, unlocked: true } } : s);

/** Le rappel suivant, ou `null`. Ceux qui parlent du script attendent que l'atelier soit ouvert : ils ne serviraient à rien avant. */
export function nextHint(scene: Scene, s: Session): Hint | null {
  const h = scene.graduated_hints[s.hints];
  return h && s.phase !== "done" && (s.phase === "workshop" || h.about === "enquête") ? h : null;
}
export const openHint = (scene: Scene, s: Session): Session => (nextHint(scene, s) ? { ...s, hints: s.hints + 1 } : s);
export const openedHints = (scene: Scene, s: Session): Hint[] => scene.graduated_hints.slice(0, s.hints);
export const hintCost = (scene: Scene, s: Session): number => openedHints(scene, s).reduce((n, h) => n + h.cost, 0);

export const withScript = (s: Session, ast: Ast): Session => (s.phase === "workshop" ? { ...s, ast } : s);
/** Remet les blocs du début, sans toucher au reste. */
export const resetScript = (scene: Scene, s: Session): Session => withScript(s, structuredClone(scene.starter_ast));

export type Launch =
  /** Rien n'a été lancé : une case est vide, ou il n'y a aucun bloc. Ce n'est pas compté comme un essai. */
  | { session: Session; ready: false; notice: Notice; holes: Hole[] }
  | { session: Session; ready: true; attempt: Attempt; /** Rempli quand la scène est réussie. */ summary: Summary | null };

export function launch(scene: Scene, s: Session, rules: Rules): Launch {
  if (s.phase !== "workshop") throw new Error("la scène ne se lance que depuis l'atelier");
  const stop = notReady(s.ast);
  if (stop) return { session: s, ready: false, ...stop };
  const attempt = judge(scene, s.ast, rules);
  if (attempt.outcome !== "success") {
    const script = JSON.stringify(ownScripts(s.ast)), again = script === s.last_failed;
    return { ready: true, attempt, summary: null, session: { ...s, failed_attempts: s.failed_attempts + (again ? 0 : 1), last_failed: script, was_blocked: s.was_blocked || attempt.outcome === "blocked" } };
  }
  const done: Session = { ...s, phase: "done" };
  return { ready: true, attempt, session: done, summary: summarize(scene, done, rules) };
}

export function summarize(scene: Scene, s: Session, rules: Rules): Summary {
  const blocks = countBlocks(s.ast), hint_cost = hintCost(scene, s), wrong_locks = s.investigation.wrong_answers.length;
  return {
    scene_id: s.scene_id, hero_id: s.hero_id, blocks, par: scene.par_block_count, hint_cost, wrong_locks, hints: s.hints,
    failed_attempts: s.failed_attempts, first_try: s.failed_attempts === 0, skipped: s.skipped, was_blocked: s.was_blocked, seconds: s.seconds,
    score: scoreScene(rules, { failed_attempts: s.failed_attempts, hint_cost, blocks, par: scene.par_block_count, wrong_locks }),
    decoys: scene.escape_clues.filter((c) => c.decoy && s.investigation.opened.includes(c.id)).map((c) => c.id),
  };
}

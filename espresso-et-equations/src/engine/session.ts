// Le fil du jeu pour l'interface : jouer une journée, répondre, terminer, recommencer. Toujours sans rien modifier sur place.
import type { Achievement, Decisions, RunState, Save, Settings } from "../schemas/index.ts";
import type { AuditResult } from "./audits.ts";
import type { Engine } from "./engine.ts";
import { afterDay, afterRightAudit, afterRun } from "./progress.ts";

type Step = { save: Save; unlocked: Achievement[] };
const running = (save: Save): RunState => { if (!save.run) throw new Error("Aucune partie en cours."); return save.run; };

/** Nouvelle partie ou « Rejouer » : les succès et les records restent. `seed` : fournie par l'appelant, pour que le moteur reste prévisible. */
export const startGame = (engine: Engine, save: Save, scenarioId: string, seed: string): Save => ({ ...save, run: engine.startRun(scenarioId, seed, save.settings.zen) });

/** Un réglage changé en cours de route vaut aussi pour la partie en cours (mode zen). */
export const changeSettings = (save: Save, patch: Partial<Settings>): Save => ({ ...save, settings: { ...save.settings, ...patch }, run: save.run && patch.zen != null ? { ...save.run, zen: patch.zen } : save.run });

/** Compte la partie une seule fois, quand elle est finie et le dernier audit rempli. */
function close(engine: Engine, step: Step): Step {
  const run = running(step.save);
  if (run.closed || run.status === "running" || run.pending_audit) return step;
  const save = { ...step.save, run: { ...run, closed: true } };
  if (run.status === "bankrupt") return { ...step, save };
  const { profile, unlocked } = afterRun(save.profile, run, engine.summarize(run), engine.content);
  return { save: { ...save, profile }, unlocked: [...step.unlocked, ...unlocked] };
}
export function playDay(engine: Engine, save: Save, decisions: Decisions): Step {
  const before = running(save), run = engine.stepDay(before, decisions, engine.dayRng(before)), { profile, unlocked } = afterDay(save.profile, run, engine.content);
  return close(engine, { save: { ...save, run, profile }, unlocked });
}
export function submitAudit(engine: Engine, save: Save, typed: number): Step & { result: AuditResult } {
  const before = running(save), { state, result } = engine.answerAudit(before, typed), id = before.pending_audit!.id;
  const { profile, unlocked } = result.right ? afterRightAudit(save.profile, id, engine.content) : { profile: save.profile, unlocked: [] };
  return { ...close(engine, { save: { ...save, run: state, profile }, unlocked }), result };
}

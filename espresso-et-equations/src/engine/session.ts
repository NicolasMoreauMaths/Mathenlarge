// Le fil du jeu pour l'interface : jouer une journée, répondre, terminer, recommencer. Toujours sans rien modifier sur place.
import type { Achievement, Cafe, Decisions, RunState, Save, Settings } from "../schemas/index.ts";
import type { AuditResult } from "./audits.ts";
import { accountsOf, checkAccounts, managerDraft } from "./automation.ts";
import type { AccountsSlip } from "./automation.ts";
import type { Engine } from "./engine.ts";
import { afterDay, afterRightAudit, afterRun } from "./progress.ts";
import { defaultCafe, fitCafe } from "./storage.ts";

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

/** Le café tel que le joueur l'a décoré */
export const cafeOf = (engine: Engine, save: Save): Cafe => save.cafe ?? defaultCafe(engine);
/** Une décoration s'installe si elle est offerte, ou débloquée par un succès */
export const ownsDecor = (engine: Engine, save: Save, id: string) => { const x = engine.content.decor.items.find((i) => i.id === id); return !!x && (!x.unlock_id || save.profile.achievements.includes(x.unlock_id)); };
export function changeCafe(engine: Engine, save: Save, patch: Partial<Cafe>): Save {
  const next = fitCafe(engine, { ...cafeOf(engine, save), ...patch });
  return { ...save, cafe: { ...next, items: next.items.filter((id) => ownsDecor(engine, save, id)) } };
}
/** Les consignes données à la responsable des achats */
export function changeAutomation(engine: Engine, save: Save, patch: Partial<RunState["automation"]>): Save {
  const run = running(save), { min, max } = engine.content.rules.automation.safety_percent, next = { ...run.automation, ...patch };
  return { ...save, run: { ...run, automation: { ...next, safety_percent: Math.min(max, Math.max(min, next.safety_percent)) } } };
}
export const chooseInScene = (engine: Engine, save: Save, sceneId: string, choice: number): Save => ({ ...save, run: engine.tellScene(running(save), sceneId, choice) });

/** Pourquoi la gérante te rappelle */
export type Recall = "done" | "audit" | "scene" | "low_cash" | "over";
/** La gérante tient le café pendant `days` jours, en commençant par tes décisions du matin (`first`). Elle s'arrête dès qu'une décision te revient. */
export function delegate(engine: Engine, save: Save, days: number, first?: Decisions): Step & { from: number; to: number; recall: Recall } {
  const start = running(save), most = Math.min(days, engine.content.rules.automation.manager_days);
  if (start.status !== "running" || start.pending_audit || !engine.can(start, "manager")) throw new Error("Personne ne peut tenir le café à ta place.");
  if (start.accounts) throw new Error("Les comptes de la dernière fois ne sont pas vérifiés.");
  let now: Step = { save, unlocked: [] }, recall: Recall = "done", played = 0;
  while (played < most) {
    const step = playDay(engine, now.save, !played && first ? { ...first, away: true } : managerDraft(engine, running(now.save))); played++;
    now = { save: step.save, unlocked: [...now.unlocked, ...step.unlocked] };
    const run = running(now.save);
    if (run.status !== "running") { recall = "over"; break; }
    if (run.pending_audit) { recall = "audit"; break; }
    if (engine.sceneNow(run, "evening") || engine.sceneNow(run, "morning")) { recall = "scene"; break; }
    if (!run.zen && run.cash < engine.fixedCostsOf(run)) { recall = "low_cash"; break; }
  }
  const to = start.day + played - 1, run = running(now.save);
  return { unlocked: now.unlocked, save: { ...now.save, run: { ...run, accounts: run.status === "running" ? { from: start.day, to, tries: 0 } : null } }, from: start.day, to, recall };
}
const MOST_TRIES = 2;
/** Vérifier les comptes de la gérante. Après deux erreurs, elle montre son calcul : on ne trouve pas en essayant au hasard. */
export function submitAccounts(save: Save, typed: number): { save: Save; right: boolean; slip: AccountsSlip | null; done: boolean } {
  const run = running(save), a = accountsOf(run); if (!a) throw new Error("Aucun compte à vérifier.");
  const { right, slip } = checkAccounts(a, typed), tries = run.accounts!.tries + (right ? 0 : 1), done = right || tries >= MOST_TRIES;
  return { save: { ...save, run: { ...run, accounts: done ? null : { ...run.accounts!, tries } } }, right, slip, done };
}

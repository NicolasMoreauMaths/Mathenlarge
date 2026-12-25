// Le fil du jeu pour l'interface : jouer une journée, répondre, terminer, recommencer. Toujours sans rien modifier sur place.
import type { Achievement, Cafe, Decisions, RunState, Save, Settings } from "../schemas/index.ts";
import type { AuditResult } from "./audits.ts";
import { accountsOf, checkAccounts, managerDraft } from "./automation.ts";
import type { AccountsSlip } from "./automation.ts";
import { cents } from "./economics.ts";
import type { Engine } from "./engine.ts";
import { afterDay, afterRightAudit, afterRun } from "./progress.ts";
import { defaultCafe, fitCafe } from "./storage.ts";

const underway = (engine: Engine, save: Save, prologue: boolean): RunState | null => [save.run, ...save.aside].find((r) => r && !r.free && !r.closed && !!engine.scenarioOf(r).prologue === prologue) ?? null;
/** Le café en train d'être joué, qu'il soit ouvert ou mis de côté */
export const campaignOf = (engine: Engine, save: Save): RunState | null => underway(engine, save, false);
/** Le kiosque commencé et pas encore fini : il vit à côté du café, sans le remplacer */
export const kioskOf = (engine: Engine, save: Save): RunState | null => underway(engine, save, true);
const canGoFree = (r: RunState | null) => !!r && r.closed && r.status === "finished";
/** Le café à retrouver en mode libre : déjà continué, ou tout juste fini */
export const cafeToKeep = (save: Save, scenarioId: string): RunState | null => { const mine = [save.run, ...save.aside].filter((r) => r?.scenario_id === scenarioId); return mine.find((r) => r?.free) ?? mine.find((r) => canGoFree(r)) ?? null; };
/** Range la partie ouverte avant d'en ouvrir une autre : on ne perd ni un café du mode libre, ni un scénario en cours */
function putAside(engine: Engine, save: Save): RunState[] {
  const { run, aside } = save; if (!run) return aside;
  if (run.closed && engine.scenarioOf(run).prologue) return aside; // le kiosque ne se garde pas
  if (run.closed && !run.free) return run.status === "finished" && !cafeToKeep({ ...save, run: null }, run.scenario_id) ? [...aside, engine.goFree(run)] : aside; // une faillite ne se garde pas
  return [...aside, run];
}
/** Reprendre une partie mise de côté, ou continuer en mode libre un café tout juste fini (il remplace alors l'ancien) */
export function openGame(engine: Engine, save: Save, scenarioId: string, kind: "campaign" | "free"): Save {
  const { run } = save;
  if (kind === "free" && run?.scenario_id === scenarioId && canGoFree(run)) return { ...save, run: engine.goFree(run), aside: save.aside.filter((r) => !(r.free && r.scenario_id === scenarioId)) };
  const wanted = kind === "campaign" ? (engine.content.scenarios.find((s) => s.id === scenarioId)?.prologue ? kioskOf : campaignOf)(engine, save) : cafeToKeep(save, scenarioId); if (!wanted) throw new Error("Cette partie n'existe plus.");
  if (wanted === run) return save;
  return { ...save, run: { ...(canGoFree(wanted) ? engine.goFree(wanted) : wanted), zen: save.settings.zen }, aside: putAside(engine, save).filter((r) => r !== wanted) };
}

type Step = { save: Save; unlocked: Achievement[] };
const running = (save: Save): RunState => { if (!save.run) throw new Error("Aucune partie en cours."); return save.run; };

/** Nouvelle partie ou « Rejouer » : les succès et les records restent. `seed` : fournie par l'appelant, pour que le moteur reste prévisible. */
export const startGame = (engine: Engine, save: Save, scenarioId: string, seed: string): Save => {
  // Le kiosque et les cafés ne se remplacent pas l'un l'autre
  const run = engine.startRun(scenarioId, seed, save.settings.zen), prologue = !!engine.scenarioOf(run).prologue, aside = putAside(engine, save).filter((r) => r.free || !!engine.scenarioOf(r).prologue !== prologue), { nest_egg } = save.profile;
  if (prologue) { const tips = engine.content.guide.steps.filter((s) => s.scenario_id === scenarioId).map((s) => s.id); return { ...save, run, aside, profile: { ...save.profile, seen: save.profile.seen.filter((id) => !tips.includes(id)) } }; } // on y revient pour le tuto : il recommence
  if (!nest_egg) return { ...save, run, aside };
  return { ...save, run: { ...run, cash: cents(run.cash + nest_egg), nest_egg }, aside, profile: { ...save.profile, nest_egg: 0 } }; // l'argent du kiosque va dans la première caisse
};
/** Un joueur qui n'a encore rien joué commence par le kiosque ; ceux qui connaissent déjà le jeu choisissent leur café. */
export const mustStartSmall = (engine: Engine, save: Save): boolean => {
  const { profile: p } = save, other = [save.run, ...save.aside].some((r) => r && !engine.scenarioOf(r).prologue);
  return engine.content.scenarios.some((s) => s.prologue) && !p.prologue_done && !other && !p.customers_served && !p.achievements.length && !Object.keys(p.best).length;
};

/** Un réglage changé en cours de route vaut aussi pour la partie en cours (mode zen). */
export const changeSettings = (save: Save, patch: Partial<Settings>): Save => ({ ...save, settings: { ...save.settings, ...patch }, run: save.run && patch.zen != null ? { ...save.run, zen: patch.zen } : save.run });

/** Compte la partie une seule fois, quand elle est finie et le dernier audit rempli. */
function close(engine: Engine, step: Step): Step {
  const run = running(step.save);
  if (run.closed || run.status === "running" || run.pending_audit) return step;
  const save = { ...step.save, run: { ...run, closed: true } };
  if (engine.scenarioOf(run).prologue) return { ...step, save: { ...save, profile: { ...save.profile, prologue_done: true, nest_egg: Math.max(0, run.cash) } } }; // ni rang, ni succès : c'était l'entraînement
  if (run.status === "bankrupt") return { ...step, save };
  const { profile, unlocked } = afterRun(save.profile, run, engine.summarize(run), engine.content);
  return { save: { ...save, profile }, unlocked: [...step.unlocked, ...unlocked] };
}
export function playDay(engine: Engine, save: Save, decisions: Decisions): Step {
  const before = running(save), run = engine.stepDay(before, decisions, engine.dayRng(before)), { profile, unlocked } = engine.scenarioOf(run).prologue ? { profile: save.profile, unlocked: [] } : afterDay(save.profile, run, engine.content);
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

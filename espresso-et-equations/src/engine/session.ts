// Le fil du jeu pour l'interface : jouer une journée, répondre, terminer, recommencer. Toujours sans rien modifier sur place.
import type { Achievement, Cafe, Decisions, RunState, Save, Settings } from "../schemas/index.ts";
import type { AuditResult } from "./audits.ts";
import { accountsOf, checkAccounts, managerDraft } from "./automation.ts";
import type { AccountsSlip } from "./automation.ts";
import { cents } from "./economics.ts";
import type { Engine } from "./engine.ts";
import { afterDay, afterRightAudit, afterRun } from "./progress.ts";
import { defaultCafe, fitCafe, storyOf, withDecor } from "./storage.ts";

const all = (save: Save): RunState[] => [save.run, ...save.aside].filter((r) => !!r);
const isKiosk = (engine: Engine, r: RunState) => !!engine.scenarioOf(r).prologue;
/** Le kiosque par lequel commence l'histoire de ce café */
export const kioskFor = (engine: Engine, cafeId: string) => engine.content.scenarios.find((s) => s.prologue?.leads_to === cafeId) ?? null;
/** Où en est l'histoire d'un café : au kiosque (kiosk), kiosque fini et clés à prendre (keys), ou au café (cafe). null : pas commencée, ou finie.
    Chaque café a la sienne : on peut en mener plusieurs à la fois, ouvertes ou mises de côté. */
export type Chapter = { run: RunState; stage: "kiosk" | "keys" | "cafe" };
export function campaignOf(engine: Engine, save: Save, cafeId: string): Chapter | null {
  const mine = all(save).filter((r) => !r.free && storyOf(engine, r) === cafeId), cafe = mine.find((r) => !isKiosk(engine, r) && !r.closed), kiosk = mine.find((r) => isKiosk(engine, r));
  return cafe ? { run: cafe, stage: "cafe" } : kiosk ? { run: kiosk, stage: kiosk.closed ? "keys" : "kiosk" } : null;
}
/** Toutes les histoires en cours, dans l'ordre des cafés */
export const campaigns = (engine: Engine, save: Save): Chapter[] => engine.content.scenarios.filter((s) => !s.prologue).flatMap((s) => campaignOf(engine, save, s.id) ?? []);
const canGoFree = (r: RunState | null) => !!r && r.closed && r.status === "finished";
/** Le café à retrouver en mode libre : déjà continué, ou tout juste fini */
export const cafeToKeep = (save: Save, scenarioId: string): RunState | null => { const mine = all(save).filter((r) => r.scenario_id === scenarioId); return mine.find((r) => r.free) ?? mine.find((r) => canGoFree(r)) ?? null; };
/** Range la partie ouverte avant d'en ouvrir une autre : on ne perd ni un café du mode libre, ni une histoire en cours, ni un kiosque fini dont on n'a pas encore pris les clés */
function putAside(engine: Engine, save: Save): RunState[] {
  const { run, aside } = save; if (!run) return aside;
  if (run.closed && !run.free && !isKiosk(engine, run)) return run.status === "finished" && !cafeToKeep({ ...save, run: null }, run.scenario_id) ? [...aside, engine.goFree(run)] : aside; // une faillite ne se garde pas
  return [...aside, run];
}
/** Reprendre une partie mise de côté, ou continuer en mode libre un café tout juste fini (il remplace alors l'ancien) */
export function openGame(engine: Engine, save: Save, cafeId: string, kind: "campaign" | "free"): Save {
  const { run } = save;
  if (kind === "free" && run?.scenario_id === cafeId && canGoFree(run)) return withDecor(engine, { ...save, run: engine.goFree(run), aside: save.aside.filter((r) => !(r.free && r.scenario_id === cafeId)) });
  const wanted = kind === "campaign" ? (campaignOf(engine, save, cafeId)?.run ?? null) : cafeToKeep(save, cafeId); if (!wanted) throw new Error("Cette partie n'existe plus.");
  if (wanted === run) return save;
  return withDecor(engine, { ...save, run: { ...(kind === "free" && canGoFree(wanted) ? engine.goFree(wanted) : wanted), zen: save.settings.zen }, aside: putAside(engine, save).filter((r) => r !== wanted) });
}

type Step = { save: Save; unlocked: Achievement[] };
const running = (save: Save): RunState => { if (!save.run) throw new Error("Aucune partie en cours."); return save.run; };

/** Le café ouvre, avec dans sa caisse ce que le kiosque a rapporté. L'histoire de ce café repart de là : son ancienne partie, s'il y en avait une, est remplacée. */
export function openCafe(engine: Engine, save: Save, cafeId: string, seed: string, egg = 0): Save {
  const run = engine.startRun(cafeId, seed, save.settings.zen), aside = putAside(engine, save).filter((r) => r.free || storyOf(engine, r) !== cafeId);
  return withDecor(engine, { ...save, run: { ...run, cash: cents(run.cash + egg), nest_egg: egg }, aside });
}
/** Nouvelle histoire, « Recommencer » ou « Rejouer » : elle commence toujours par le kiosque du café. Les autres cafés, les succès et les records restent.
    `seed` : fournie par l'appelant, pour que le moteur reste prévisible. */
export const startGame = (engine: Engine, save: Save, cafeId: string, seed: string): Save => {
  const kiosk = kioskFor(engine, cafeId), { nest_egg } = save.profile; if (engine.content.scenarios.find((s) => s.id === cafeId)?.prologue) throw new Error("Une histoire commence par son café.");
  // Une sauvegarde d'avant, où le kiosque du début est déjà fini : le premier café choisi ouvre tout de suite, avec cet argent
  if (!kiosk || nest_egg > 0) return openCafe(engine, { ...save, profile: { ...save.profile, nest_egg: 0 } }, cafeId, seed, nest_egg);
  return { ...save, run: engine.startRun(kiosk.id, seed, save.settings.zen), aside: putAside(engine, save).filter((r) => r.free || storyOf(engine, r) !== cafeId) };
};
/** Le kiosque est fini : on prend les clés du café */
export const takeKeys = (engine: Engine, save: Save, cafeId: string, seed: string): Save => {
  const now = campaignOf(engine, save, cafeId); if (now?.stage !== "keys") throw new Error("Le kiosque n'est pas fini.");
  return openCafe(engine, save, cafeId, seed, Math.max(0, now.run.cash));
};

/** Un réglage changé en cours de route vaut aussi pour la partie en cours (mode zen). */
export const changeSettings = (save: Save, patch: Partial<Settings>): Save => ({ ...save, settings: { ...save.settings, ...patch }, run: save.run && patch.zen != null ? { ...save.run, zen: patch.zen } : save.run });

/** Compte la partie une seule fois, quand elle est finie et le dernier audit rempli. */
function close(engine: Engine, step: Step): Step {
  const run = running(step.save);
  if (run.closed || run.status === "running" || run.pending_audit) return step;
  const save = { ...step.save, run: { ...run, closed: true } };
  if (engine.scenarioOf(run).prologue) return { ...step, save: { ...save, profile: { ...save.profile, prologue_done: true } } }; // ni rang, ni succès : ce que le kiosque a rapporté attend dans sa caisse, jusqu'à ce qu'on prenne les clés
  if (run.status === "bankrupt") return { ...step, save };
  const { profile, unlocked } = afterRun(save.profile, run, engine.summarize(run), engine.content);
  return { save: { ...save, profile }, unlocked: [...step.unlocked, ...unlocked] };
}
export function playDay(engine: Engine, save: Save, decisions: Decisions): Step {
  const before = running(save), run = engine.stepDay(before, decisions, engine.dayRng(before)), { profile, unlocked } = engine.scenarioOf(run).prologue ? { profile: save.profile, unlocked: [] } : afterDay(save.profile, run, engine.content);
  // Un objet acheté ce matin est à toi pour toujours, et installé
  const cafe = decisions.buy_decor.length ? ((c) => ({ ...c, owned: [...new Set([...c.owned, ...decisions.buy_decor])], items: [...new Set([...c.items, ...decisions.buy_decor])] }))(cafeOf(engine, save)) : save.cafe;
  return close(engine, { save: { ...save, cafe, run, profile }, unlocked });
}
export function submitAudit(engine: Engine, save: Save, typed: number): Step & { result: AuditResult } {
  const before = running(save), { state, result } = engine.answerAudit(before, typed), id = before.pending_audit!.id;
  const { profile, unlocked } = result.right ? afterRightAudit(save.profile, id, engine.content) : { profile: save.profile, unlocked: [] };
  return { ...close(engine, { save: { ...save, run: state, profile }, unlocked }), result };
}

/** Le café tel que le joueur l'a décoré */
export const cafeOf = (engine: Engine, save: Save): Cafe => save.cafe ?? defaultCafe(engine);
/** Un objet s'installe une fois acheté */
export const ownsDecor = (engine: Engine, save: Save, id: string) => cafeOf(engine, save).owned.includes(id);
/** Changer le nom, les couleurs, les meubles, ou installer et ranger un objet acheté : c'est gratuit, et le bonus d'un objet rangé s'arrête */
export function changeCafe(engine: Engine, save: Save, patch: Partial<Omit<Cafe, "owned">>): Save {
  const next = fitCafe(engine, { ...cafeOf(engine, save), ...patch });
  return withDecor(engine, { ...save, cafe: { ...next, items: next.items.filter((id) => next.owned.includes(id)) } });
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

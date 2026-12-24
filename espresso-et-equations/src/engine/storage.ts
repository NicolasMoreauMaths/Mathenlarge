// La sauvegarde dans le navigateur (localStorage). Une sauvegarde abîmée ne bloque jamais le jeu.
import { Profile, Save, Settings } from "../schemas/index.ts";
import type { Engine } from "./engine.ts";
import { newProfile } from "./progress.ts";

export const SAVE_KEY = "espresso-et-equations";
export type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;
export const newSave = (): Save => ({ version: 1, profile: newProfile(), settings: { zen: false, speed: "animated", volume: 60, muted: false, guide: true }, run: null });

export function loadGame(store: Store, engine: Engine): Save {
  let raw: unknown;
  try { raw = JSON.parse(store.getItem(SAVE_KEY) ?? "null"); } catch { return newSave(); } // illisible, ou stockage interdit
  const whole = Save.safeParse(raw);
  if (whole.success) return { ...whole.data, run: whole.data.run && knows(engine, whole.data.run) ? whole.data.run : null };
  // Partie devenue illisible : on garde quand même les succès et les réglages s'ils le sont.
  const part = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>, fresh = newSave();
  return { ...fresh, profile: Profile.safeParse(part.profile).data ?? fresh.profile, settings: Settings.safeParse(part.settings).data ?? fresh.settings };
}
/** La partie cite-t-elle encore un scénario, des articles et des améliorations qui existent ? (les données ont pu changer) */
function knows(engine: Engine, run: NonNullable<Save["run"]>): boolean {
  const { scenarios, upgrades, events, audits } = engine.content, sc = scenarios.find((s) => s.id === run.scenario_id), has = (list: { id: string }[], id: string) => list.some((x) => x.id === id);
  return !!sc && run.day <= sc.duration_days && Object.keys(run.prices).sort().join() === [...sc.recipes].sort().join() && run.stock.every((b) => engine.shelf.ingredients.has(b.ingredient_id))
    && run.upgrades.every((id) => has(upgrades, id)) && run.events.every((e) => has(events, e.event_id)) && (!run.pending_audit || has(audits, run.pending_audit.id));
}
/** false si le navigateur refuse (navigation privée, mémoire pleine) : la partie continue sans sauvegarde. */
export function saveGame(store: Store, save: Save): boolean {
  try { store.setItem(SAVE_KEY, JSON.stringify(save)); return true; } catch { return false; }
}
export function resetGame(store: Store): Save {
  try { store.removeItem(SAVE_KEY); } catch { /* rien à effacer */ }
  return newSave();
}

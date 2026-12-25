// La sauvegarde dans le navigateur (localStorage). Une sauvegarde abîmée ne bloque jamais le jeu.
import { Cafe, Profile, Save, Settings } from "../schemas/index.ts";
import type { RunState } from "../schemas/index.ts";
import type { Engine } from "./engine.ts";
import { newProfile } from "./progress.ts";

export const SAVE_KEY = "espresso-et-equations";
export type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;
export const newSave = (): Save => ({ version: 1, profile: newProfile(), settings: { zen: false, speed: "animated", volume: 60, muted: false, guide: true, music: true, music_volume: 45, station: "" }, run: null, aside: [], cafe: null });

export function loadGame(store: Store, engine: Engine): Save {
  let raw: unknown;
  try { raw = JSON.parse(store.getItem(SAVE_KEY) ?? "null"); } catch { return newSave(); } // illisible, ou stockage interdit
  const whole = Save.safeParse(raw);
  if (whole.success) return { ...whole.data, cafe: whole.data.cafe && fitCafe(engine, whole.data.cafe), run: whole.data.run && fitRun(engine, whole.data.run), aside: whole.data.aside.flatMap((r) => fitRun(engine, r) ?? []) };
  // Partie devenue illisible : on garde quand même les succès et les réglages s'ils le sont.
  const part = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>, fresh = newSave();
  return { ...fresh, profile: Profile.safeParse(part.profile).data ?? fresh.profile, settings: Settings.safeParse(part.settings).data ?? fresh.settings, cafe: ((c) => c && fitCafe(engine, c))(Cafe.safeParse(part.cafe).data ?? null) };
}
export const defaultCafe = (engine: Engine): Cafe => { const d = engine.content.decor; return { name: d.name.default, floor: d.floors[0]!.id, walls: d.walls[0]!.id, counter: d.counters[0]!.id, furniture: d.furniture[0]!.id, items: [] }; };
/** Un choix qui n'existe plus est remplacé par le premier de la liste ; le nom est coupé s'il est trop long */
export function fitCafe(engine: Engine, c: Cafe): Cafe {
  const d = engine.content.decor, fit = (list: { id: string }[], id: string) => (list.some((x) => x.id === id) ? id : list[0]!.id);
  return { name: c.name.replace(/\s+/g, " ").trim().slice(0, d.name.max_length) || d.name.default, floor: fit(d.floors, c.floor), walls: fit(d.walls, c.walls), counter: fit(d.counters, c.counter), furniture: fit(d.furniture, c.furniture), items: [...new Set(c.items)].filter((id) => d.items.some((x) => x.id === id)) };
}
/** Une partie commencée avant une mise à jour du jeu : ce qui est nouveau à la carte s'y ajoute, ce qui n'existe plus en disparaît, et elle continue.
    null seulement si le scénario n'existe plus, ou s'il dure maintenant moins longtemps que la partie. */
export function fitRun(engine: Engine, run: RunState): RunState | null {
  const { scenarios, upgrades, events, staff, story } = engine.content, has = (list: readonly { id: string }[], id: string) => list.some((x) => x.id === id);
  if (!has(scenarios, run.scenario_id)) return null;
  const sc = engine.scenarioOf(run), { ingredients, recipes } = engine.shelf; if (!run.free && run.day > sc.duration_days) return null;
  const known = <T>(list: Record<string, T>, map: ReadonlyMap<string, unknown>) => Object.fromEntries(Object.entries(list).filter(([id]) => map.has(id)));
  return {
    ...run,
    prices: Object.fromEntries(sc.recipes.map((id) => [id, run.prices[id] ?? recipes.get(id)!.suggested_price])),
    stock: run.stock.filter((b) => ingredients.has(b.ingredient_id)), upgrades: run.upgrades.filter((id) => has(upgrades, id)),
    staff: run.staff.filter((x) => has(staff, x.id) && has(sc.staff, x.id)), events: run.events.filter((e) => has(events, e.event_id)),
    story: run.story.filter((x) => story.scenes.find((y) => y.id === x.scene_id)?.choices[x.choice]),
    path: run.path && sc.path && { ...run.path, done: Math.min(run.path.done, sc.path.steps.length) },
    history: run.history.map((d) => ({ ...d, events: d.events.filter((id) => has(events, id)), items: known(d.items, recipes), missing: known(d.missing, ingredients), wasted: known(d.wasted, ingredients) })),
  };
}
/** false si le navigateur refuse (navigation privée, mémoire pleine) : la partie continue sans sauvegarde. */
export function saveGame(store: Store, save: Save): boolean {
  try { store.setItem(SAVE_KEY, JSON.stringify(save)); return true; } catch { return false; }
}
export function resetGame(store: Store): Save {
  try { store.removeItem(SAVE_KEY); } catch { /* rien à effacer */ }
  return newSave();
}

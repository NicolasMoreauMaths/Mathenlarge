// La sauvegarde dans le navigateur (localStorage). Une sauvegarde abîmée ne bloque jamais le jeu.
import { Cafe, Profile, Save, Settings } from "../schemas/index.ts";
import type { RunState } from "../schemas/index.ts";
import type { Engine } from "./engine.ts";
import { newProfile } from "./progress.ts";

export const SAVE_KEY = "espresso-et-equations";
export type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;
/** Le format d'aujourd'hui : chaque café a son kiosque, plusieurs histoires à la fois, objets de décoration payants */
export const FORMAT = 2;
export const newSave = (): Save => ({ version: 1, format: FORMAT, profile: newProfile(), settings: { zen: false, speed: "animated", volume: 60, muted: false, guide: true, music: true, music_volume: 45, station: "", pace: 1 }, run: null, aside: [], cafe: null });

/** Le café dont cette partie raconte l'histoire : lui-même, ou celui auquel mène son kiosque */
export const storyOf = (engine: Engine, run: RunState): string => engine.scenarioOf(run).prologue?.leads_to ?? run.scenario_id;
/** Les objets dont le bonus compte dans cette partie : ceux qui sont installés. Au kiosque, il n'y a pas de salle à décorer. */
export const decorFor = (engine: Engine, cafe: Cafe | null, run: RunState): string[] => (cafe && engine.scenarioOf(run).place === "salle" ? cafe.items.filter((id) => cafe.owned.includes(id)) : []);
/** La partie ouverte voit toujours la déco telle qu'elle est installée */
export const withDecor = (engine: Engine, save: Save): Save => {
  const { run } = save; if (!run) return save;
  const decor = decorFor(engine, save.cafe, run);
  return decor.join() === run.decor.join() ? save : { ...save, run: { ...run, decor } };
};
/** Une sauvegarde d'avant (format 1) : les objets étaient offerts, ou donnés par un succès. L'élève garde ceux qu'il avait, sans les payer.
    Le kiosque fini mais pas encore suivi d'un café est résumé par profile.nest_egg : le premier café choisi le reçoit. Un kiosque rejoué « pour le tuto » à côté de son café en cours disparaît. */
function upgrade(engine: Engine, save: Save): Save {
  if (save.format >= FORMAT) return save;
  const had = engine.content.decor.items.filter((x) => x.legacy_free || (x.legacy_unlock_id && save.profile.achievements.includes(x.legacy_unlock_id))).map((x) => x.id);
  const cafe = save.cafe ?? defaultCafe(engine), runs = [save.run, ...save.aside].filter((r) => !!r), kiosk = (r: RunState) => !!engine.scenarioOf(r).prologue;
  const stray = (r: RunState) => kiosk(r) && (r.closed || runs.some((x) => !kiosk(x) && !x.free && !x.closed && x.scenario_id === storyOf(engine, r)));
  return { ...save, format: FORMAT, cafe: had.length || save.cafe ? { ...cafe, owned: [...new Set([...cafe.owned, ...had, ...cafe.items])] } : null, run: save.run && stray(save.run) ? null : save.run, aside: save.aside.filter((r) => !stray(r)) };
}

export function loadGame(store: Store, engine: Engine): Save {
  let raw: unknown;
  try { raw = JSON.parse(store.getItem(SAVE_KEY) ?? "null"); } catch { return newSave(); } // illisible, ou stockage interdit
  if (raw == null) return newSave(); // première visite
  const whole = Save.safeParse(raw);
  if (whole.success) return withDecor(engine, upgrade(engine, { ...whole.data, cafe: whole.data.cafe && fitCafe(engine, whole.data.cafe), run: whole.data.run && fitRun(engine, whole.data.run), aside: whole.data.aside.flatMap((r) => fitRun(engine, r) ?? []) }));
  // Partie devenue illisible : on garde quand même les succès et les réglages s'ils le sont.
  const part = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>, fresh = newSave();
  return upgrade(engine, { ...fresh, format: typeof part.format === "number" ? part.format : 1, profile: Profile.safeParse(part.profile).data ?? fresh.profile, settings: Settings.safeParse(part.settings).data ?? fresh.settings, cafe: ((c) => c && fitCafe(engine, c))(Cafe.safeParse(part.cafe).data ?? null) });
}
export const defaultCafe = (engine: Engine): Cafe => { const d = engine.content.decor; return { name: d.name.default, floor: d.floors[0]!.id, walls: d.walls[0]!.id, counter: d.counters[0]!.id, furniture: d.furniture[0]!.id, items: [], owned: [] }; };
/** Un choix qui n'existe plus est remplacé par le premier de la liste ; le nom est coupé s'il est trop long */
export function fitCafe(engine: Engine, c: Cafe): Cafe {
  const d = engine.content.decor, fit = (list: { id: string }[], id: string) => (list.some((x) => x.id === id) ? id : list[0]!.id);
  return { name: c.name.replace(/\s+/g, " ").trim().slice(0, d.name.max_length) || d.name.default, floor: fit(d.floors, c.floor), walls: fit(d.walls, c.walls), counter: fit(d.counters, c.counter), furniture: fit(d.furniture, c.furniture), items: [...new Set(c.items)].filter((id) => d.items.some((x) => x.id === id)), owned: [...new Set(c.owned)].filter((id) => d.items.some((x) => x.id === id)) };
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
    staff: run.staff.filter((x) => has(staff, x.id) && has(sc.staff, x.id)), decor: run.decor.filter((id) => has(engine.content.decor.items, id)), decor_log: Object.fromEntries(Object.entries(run.decor_log).filter(([id]) => has(engine.content.decor.items, id))), events: run.events.filter((e) => has(events, e.event_id)),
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

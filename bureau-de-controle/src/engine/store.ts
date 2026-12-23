// Sauvegarde sur l'appareil. Le stockage du navigateur peut être absent, plein
// ou interdit (navigation privée, ENT dans un cadre) : la partie continue alors
// en mémoire, sans planter.

import type { z } from "zod";
import type { Content } from "../content/types.ts";
import { Career, Profile, Settings, newProfile, newSettings } from "../schemas/save.ts";

export type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;
export type GameStore = {
  loadCareer(content: Content): Career | null;
  /** faux si rien n'a pu être écrit sur l'appareil */
  saveCareer(career: Career): boolean;
  loadProfile(): Profile;
  saveProfile(profile: Profile): boolean;
  loadSettings(): Settings;
  saveSettings(settings: Settings): boolean;
  /** efface tout ce que le jeu a gardé sur l'appareil */
  clearAll(): void;
};

const PREFIX = "bureau-de-controle:";

/** `open` est une fonction, car le simple accès à window.localStorage peut lever une erreur. */
export function createStore(open: () => StorageLike): GameStore {
  const memory = new Map<string, string>();
  const attempt = <T>(action: (s: StorageLike) => T): T | undefined => {
    try { return action(open()); } catch { return undefined; }
  };
  const read = <S extends z.ZodType>(key: string, schema: S): z.infer<S> | null => {
    const text = memory.get(key) ?? attempt((s) => s.getItem(PREFIX + key));
    if (!text) return null;
    try { return schema.safeParse(JSON.parse(text)).data ?? null; } catch { return null; }
  };
  const write = (key: string, value: unknown): boolean => {
    const text = JSON.stringify(value);
    const written = attempt((s) => { s.setItem(PREFIX + key, text); return true; }) ?? false;
    if (written) memory.delete(key); else memory.set(key, text);
    return written;
  };
  return {
    loadCareer(content) {
      const career = read("carriere", Career);
      return career && reconcile(content, career);
    },
    saveCareer: (career) => write("carriere", career),
    loadProfile: () => read("profil", Profile) ?? newProfile(),
    saveProfile: (profile) => write("profil", profile),
    loadSettings: () => read("reglages", Settings) ?? newSettings(),
    saveSettings: (settings) => write("reglages", settings),
    clearAll() {
      memory.clear();
      for (const key of ["carriere", "profil", "reglages"]) attempt((s) => s.removeItem(PREFIX + key));
    },
  };
}

/** Le contenu a pu changer depuis la sauvegarde : on oublie les copies et la journée qui n'existent plus. */
export function reconcile(content: Content, c: Career): Career {
  const known = new Set(content.dossiers.map((d) => d.id));
  const today = c.current;
  const playable = today && content.directives.some((d) => d.day === today.day) && today.pile.every((id) => known.has(id));
  const { situations, expenses } = content.household;
  const has = (list: { id: string }[], id: string) => list.some((x) => x.id === id);
  const home = {
    ...c.home,
    situations: c.home.situations.filter((id) => has(situations, id)),
    unpaid: Object.fromEntries(Object.entries(c.home.unpaid).filter(([id]) => has(expenses, id))),
  };
  return { ...c, home, seen: c.seen.filter((id) => known.has(id)), current: playable ? today : null };
}

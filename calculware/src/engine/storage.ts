// Sauvegarde dans le navigateur (localStorage). Si l'écriture est refusée (navigation privée,
// espace plein), le jeu continue avec une copie en mémoire. Rien n'est envoyé ailleurs.

import type { Content } from "../content/types.ts";
import { newProfile, readProfile } from "./profile.ts";
import type { Profile } from "./profile.ts";

export const SAVE_KEY = "calculware:profil";
/** Une sauvegarde illisible est mise de côté ici avant d'être remplacée. */
export const BROKEN_KEY = "calculware:profil-illisible";

export type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;
export type Loaded = { profile: Profile; status: "new" | "loaded" | "replaced" };

export class ProfileStorage {
  #content: Content;
  #store: Store | null;
  #seed: () => number;
  /** Faux quand la progression ne tient que jusqu'à la fermeture de la page. */
  persistent = true;

  constructor(content: Content, store: Store | null, seed: () => number = () => Math.floor(Math.random() * 2 ** 32)) {
    this.#content = content;
    this.#store = store;
    this.#seed = seed;
    if (!store) this.persistent = false;
  }

  load(): Loaded {
    const fresh = (status: Loaded["status"]): Loaded => ({ profile: newProfile(this.#content, this.#seed()), status });
    let text: string | null = null;
    try { text = this.#store?.getItem(SAVE_KEY) ?? null; } catch { this.persistent = false; }
    if (text === null) return fresh("new");
    let data: unknown;
    try { data = JSON.parse(text); } catch { data = null; }
    const profile = readProfile(this.#content, data, this.#seed());
    if (profile) return { profile, status: "loaded" };
    this.#write(BROKEN_KEY, text);
    return fresh("replaced");
  }

  save(profile: Profile): boolean { return this.#write(SAVE_KEY, JSON.stringify(profile)); }

  #write(key: string, text: string): boolean {
    try {
      if (!this.#store) return false;
      this.#store.setItem(key, text);
      this.persistent = true;
      return true;
    } catch {
      this.persistent = false;
      return false;
    }
  }
}

/** localStorage du navigateur, ou null s'il est interdit (la simple lecture peut lever une erreur). */
export function browserStore(): Store | null {
  try { return globalThis.localStorage ?? null; } catch { return null; }
}

// Sauvegarde dans le navigateur (localStorage). Si l'écriture est refusée (navigation privée, espace plein), le jeu continue
// avec sa copie en mémoire. Rien n'est envoyé ailleurs, et rien n'expire.
import type { Content } from "../content/types.ts";
import { newProfile, readProfile, type Profile } from "./profile.ts";

export const SAVE_KEY = "labo-bd:profil";
/** Une sauvegarde illisible est mise de côté ici avant d'être remplacée. */
export const BROKEN_KEY = "labo-bd:profil-illisible";

export type Store = Pick<Storage, "getItem" | "setItem">;
export interface Loaded { profile: Profile; status: "new" | "loaded" | "replaced" }

export class ProfileStorage {
  readonly #content: Content;
  readonly #store: Store | null;
  readonly #seed: () => number;
  /** Faux quand la progression ne tient que jusqu'à la fermeture de la page : le jeu doit le dire. */
  persistent: boolean;

  constructor(content: Content, store: Store | null, seed: () => number = () => Math.floor(Math.random() * 2 ** 32)) {
    this.#content = content;
    this.#store = store;
    this.#seed = seed;
    this.persistent = store !== null;
  }

  load(): Loaded {
    let text: string | null = null;
    try { text = this.#store?.getItem(SAVE_KEY) ?? null; } catch { this.persistent = false; }
    if (text === null) return { profile: newProfile(this.#content, this.#seed()), status: "new" };
    let data: unknown = null;
    try { data = JSON.parse(text); } catch { /* traité comme illisible */ }
    const profile = readProfile(this.#content, data);
    if (profile) return { profile, status: "loaded" };
    this.#write(BROKEN_KEY, text);
    return { profile: newProfile(this.#content, this.#seed()), status: "replaced" };
  }

  save(profile: Profile): boolean { return this.#write(SAVE_KEY, JSON.stringify(profile)); }

  #write(key: string, text: string): boolean {
    if (!this.#store) return false;
    try { this.#store.setItem(key, text); this.persistent = true; } catch { this.persistent = false; }
    return this.persistent;
  }
}

/** localStorage du navigateur, ou `null` s'il est interdit (la simple lecture peut lever une erreur). */
export function browserStore(): Store | null {
  try { return globalThis.localStorage ?? null; } catch { return null; }
}

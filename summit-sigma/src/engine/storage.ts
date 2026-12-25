// Sauvegarde dans le navigateur (localStorage). Si l'écriture est refusée (navigation privée, espace plein),
// le jeu continue avec la copie en mémoire. Rien n'est envoyé ailleurs, et rien n'expire : une partie suit
// l'élève d'une année à l'autre.

import { z } from "zod";
import type { Content } from "../content/types.ts";
import { newProfile, readProfile } from "./profile.ts";
import type { Profile } from "./profile.ts";
import type { Recording } from "./replay.ts";

export const SAVE_KEY = "summit-sigma:partie";
/** Les fantômes sont à part : s'ils ne tiennent plus en mémoire, la partie, elle, est gardée. */
export const GHOST_KEY = "summit-sigma:traces";
/** Une partie illisible est mise de côté ici avant d'être remplacée. */
export const BROKEN_KEY = "summit-sigma:partie-illisible";

export type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;
export type Loaded = { profile: Profile; status: "new" | "loaded" | "replaced" };
const Ghost = z.object({ engine: z.number().int(), variant: z.string(), profile: z.string(), held: z.number().int().min(0).max(3), keys: z.string() });

export class SaveStorage {
  readonly #content: Content;
  readonly #store: Store | null;
  #ghosts: Record<string, Recording> | null = null;
  /** Faux quand la progression ne tient que jusqu'à la fermeture de la page. */
  persistent = true;

  constructor(content: Content, store: Store | null) { this.#content = content; this.#store = store; if (!store) this.persistent = false; }

  load(): Loaded {
    const text = this.#read(SAVE_KEY);
    if (text === null) return { profile: newProfile(this.#content), status: "new" };
    const profile = readProfile(this.#content, parse(text));
    if (profile) return { profile, status: "loaded" };
    this.#write(BROKEN_KEY, text);
    return { profile: newProfile(this.#content), status: "replaced" };
  }
  save(profile: Profile): boolean { return (this.persistent = this.#write(SAVE_KEY, JSON.stringify(profile))); }

  ghost(room: string): Recording | null { return this.#all()[room] ?? null; }
  saveGhost(room: string, r: Recording): boolean { this.#all()[room] = r; return this.#write(GHOST_KEY, JSON.stringify(this.#all())); }
  clearGhosts(): void { this.#ghosts = {}; try { this.#store?.removeItem(GHOST_KEY); } catch { /* mémoire interdite : rien à effacer */ } }

  #all(): Record<string, Recording> {
    if (this.#ghosts) return this.#ghosts;
    this.#ghosts = {};
    const data = parse(this.#read(GHOST_KEY) ?? "{}");
    if (typeof data === "object" && data !== null) for (const [k, v] of Object.entries(data)) { const g = Ghost.safeParse(v); if (g.success) this.#ghosts[k] = g.data; }
    return this.#ghosts;
  }
  #read(key: string): string | null { try { return this.#store?.getItem(key) ?? null; } catch { this.persistent = false; return null; } }
  #write(key: string, text: string): boolean { try { if (!this.#store) return false; this.#store.setItem(key, text); return true; } catch { return false; } }
}
function parse(text: string): unknown { try { return JSON.parse(text); } catch { return null; } }

/** localStorage du navigateur, ou null s'il est interdit (la simple lecture peut lever une erreur). */
export function browserStore(): Store | null { try { return globalThis.localStorage ?? null; } catch { return null; } }

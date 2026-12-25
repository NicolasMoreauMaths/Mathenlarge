// La partie : le dernier feu, les scènes vues, les lucioles, les phrases choisies. Rien n'est envoyé ailleurs, et rien
// n'expire. Si l'écriture est refusée (navigation privée), le jeu continue en mémoire.
import { z } from "zod";

const Settings = z.object({ music: z.number().min(0).max(1), sfx: z.number().min(0).max(1), wind: z.number().min(0).max(1), calm: z.boolean() });
const Save = z.object({ v: z.literal(1), fire: z.string(), seen: z.array(z.string()), flies: z.array(z.number().int()), choices: z.record(z.string(), z.number().int().min(0).max(1)), done: z.boolean(), settings: Settings });
export type Save = z.infer<typeof Save>;
export type Store = Pick<Storage, "getItem" | "setItem">;
export const newSave = (settings: Save["settings"] = { music: 0.8, sfx: 0.8, wind: 0.6, calm: false }): Save => ({ v: 1, fire: "", seen: [], flies: [], choices: {}, done: false, settings });

export class Keeper {
  readonly #store: Store | null; readonly #key: string;
  constructor(store: Store | null, key: string) { this.#store = store; this.#key = key; }
  load(): Save {
    try {
      const text = this.#store?.getItem(this.#key); if (!text) return newSave();
      const r = Save.safeParse(JSON.parse(text)); if (r.success) return r.data;
      this.#store!.setItem(`${this.#key}:illisible`, text);
    } catch { /* stockage interdit ou texte abîmé : nouvelle partie */ }
    return newSave();
  }
  save(s: Save): void { try { this.#store?.setItem(this.#key, JSON.stringify(s)); } catch { /* la partie reste en mémoire */ } }
}
export function browserStore(): Store | null { try { return globalThis.localStorage ?? null; } catch { return null; } }

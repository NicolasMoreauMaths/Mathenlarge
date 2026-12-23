// Sauvegarde sur l'appareil. Le stockage du navigateur peut être absent, plein
// ou interdit (navigation privée, ENT dans un cadre) : la partie continue alors
// en mémoire, sans planter.

import type { Content } from "../content/types.ts";
import { Career } from "../schemas/save.ts";

export type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;
export type CareerStore = {
  load(content: Content): Career | null;
  /** faux si rien n'a pu être écrit sur l'appareil */
  save(career: Career): boolean;
  clear(): void;
};

const KEY = "bureau-de-controle:carriere";

/** `open` est une fonction, car le simple accès à window.localStorage peut lever une erreur. */
export function createStore(open: () => StorageLike): CareerStore {
  let memory: string | null = null;
  const attempt = <T>(action: (s: StorageLike) => T): T | undefined => {
    try { return action(open()); } catch { return undefined; }
  };
  return {
    load(content) {
      const text = memory ?? attempt((s) => s.getItem(KEY));
      if (!text) return null;
      try {
        const parsed = Career.safeParse(JSON.parse(text));
        return parsed.success ? reconcile(content, parsed.data) : null;
      } catch { return null; }
    },
    save(career) {
      const text = JSON.stringify(career);
      const written = attempt((s) => { s.setItem(KEY, text); return true; }) ?? false;
      memory = written ? null : text;
      return written;
    },
    clear() {
      memory = null;
      attempt((s) => s.removeItem(KEY));
    },
  };
}

/** Le contenu a pu changer depuis la sauvegarde : on oublie les copies et la journée qui n'existent plus. */
export function reconcile(content: Content, c: Career): Career {
  const known = new Set(content.dossiers.map((d) => d.id));
  const today = c.current;
  const playable = today && content.directives.some((d) => d.day === today.day) && today.pile.every((id) => known.has(id));
  return { ...c, seen: c.seen.filter((id) => known.has(id)), current: playable ? today : null };
}

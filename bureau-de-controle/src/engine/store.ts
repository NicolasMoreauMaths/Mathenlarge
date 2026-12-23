// Sauvegarde sur l'appareil. Le stockage du navigateur peut être absent, plein
// ou interdit (navigation privée, ENT dans un cadre) : la partie continue alors
// en mémoire, sans planter.

import { z } from "zod";
import type { Content } from "../content/types.ts";
import { Career } from "../schemas/save.ts";
import type { BankData } from "./bank/import.ts";

export type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;
export type GameStore = {
  loadCareer(content: Content): Career | null;
  /** faux si rien n'a pu être écrit sur l'appareil */
  saveCareer(career: Career): boolean;
  clearCareer(): void;
  /** banques ajoutées par l'enseignant sur cet appareil ; à revérifier avant usage */
  loadBanks(): BankData[];
  saveBanks(banks: BankData[]): boolean;
};

const PREFIX = "bureau-de-controle:";
const BankList = z.array(z.strictObject({ file: z.string(), data: z.unknown() }));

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
    clearCareer() {
      memory.delete("carriere");
      attempt((s) => s.removeItem(PREFIX + "carriere"));
    },
    loadBanks: () => read("banques", BankList) as BankData[] | null ?? [],
    saveBanks: (banks) => write("banques", banks),
  };
}

/** Le contenu a pu changer depuis la sauvegarde : on oublie les copies et la journée qui n'existent plus. */
export function reconcile(content: Content, c: Career): Career {
  const known = new Set(content.dossiers.map((d) => d.id));
  const today = c.current;
  const playable = today && content.directives.some((d) => d.day === today.day) && today.pile.every((id) => known.has(id));
  return { ...c, seen: c.seen.filter((id) => known.has(id)), current: playable ? today : null };
}

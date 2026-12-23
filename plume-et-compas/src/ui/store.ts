// Sauvegarde locale (dans le navigateur de l'élève uniquement : rien n'est envoyé).

import type { QuizHistory } from "../engine/quiz.ts";
import type { RunState } from "../engine/run.ts";

const PREFIX = "plume-et-compas:";
const memory = new Map<string, string>();

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key) ?? memory.get(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    const raw = memory.get(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  }
}
function write(key: string, value: unknown): void {
  const raw = JSON.stringify(value);
  memory.set(key, raw);
  try { localStorage.setItem(PREFIX + key, raw); } catch { /* stockage indisponible (navigation privée, ENT) : on garde en mémoire */ }
}
function remove(key: string): void {
  memory.delete(key);
  try { localStorage.removeItem(PREFIX + key); } catch { /* idem */ }
}

export type Profile = {
  level: string | null;
  quiz: QuizHistory;
  runs: number;
  wins: number;
  bestStreak: number;
  /** poser d'abord les exercices des banques ajoutées */
  preferCustom: boolean;
  helpSeen: boolean;
};
export type CustomBank = { file: string; enabled: boolean; data: unknown };

const DEFAULT_PROFILE: Profile = { level: null, quiz: { recent: [], seen: {} }, runs: 0, wins: 0, bestStreak: 0, preferCustom: true, helpSeen: false };

export const store = {
  loadRun: (): RunState | null => {
    const run = read<RunState | null>("run", null);
    return run && run.version === 1 ? run : null;
  },
  saveRun: (run: RunState): void => write("run", run),
  clearRun: (): void => remove("run"),
  profile: (): Profile => ({ ...DEFAULT_PROFILE, ...read<Partial<Profile>>("profile", {}) }),
  saveProfile: (p: Profile): void => write("profile", p),
  banks: (): CustomBank[] => read<CustomBank[]>("banks", []),
  saveBanks: (b: CustomBank[]): void => write("banks", b),
};

// Sauvegarde locale (dans le navigateur de l'élève uniquement : rien n'est envoyé).

import { migrateDaily } from "../engine/daily.ts";
import type { DailyState } from "../engine/daily.ts";
import type { Tally } from "../engine/progress.ts";
import type { QuizHistory } from "../engine/quiz.ts";
import type { Book } from "../engine/book.ts";
import { migrateRun } from "../engine/run.ts";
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
  /** dernier deck joué (proposé la fois suivante) */
  deck: string | null;
  /** « Coup de pouce » choisi la dernière fois */
  gentle?: boolean;
  quiz: QuizHistory;
  runs: number;
  wins: number;
  bestStreak: number;
  /** poser d'abord les exercices des banques ajoutées */
  preferCustom: boolean;
  /** combat guidé fait ou refusé */
  guided: boolean;
  /** bulles de première fois déjà lues (guide.json, « tips ») */
  tips: string[];
};
/** Progression : cumul des parties, succès obtenus (identifiant → date), défis du jour. */
export type Progress = { career: Tally; earned: Record<string, string>; daily: DailyState; book: Book };
export type Settings = Record<string, boolean | number | string>;
export type CustomBank = { file: string; enabled: boolean; data: unknown };

const DEFAULT_PROFILE: Profile = { level: null, deck: null, quiz: { recent: [], seen: {} }, runs: 0, wins: 0, bestStreak: 0, preferCustom: true, guided: false, tips: [] };

export const store = {
  loadRun: (): RunState | null => {
    const run = read<RunState | null>("run", null);
    return run && run.version === 1 ? migrateRun(run) : null;
  },
  saveRun: (run: RunState): void => write("run", run),
  clearRun: (): void => remove("run"),
  profile: (): Profile => {
    const saved = read<Partial<Profile>>("profile", {});
    // a déjà joué avant l'arrivée du guide : on ne lui réexplique pas ce qu'il connaît
    if (saved.runs && saved.tips === undefined) Object.assign(saved, { guided: true, tips: ["map", "reward", "event", "shop", "campfire"] });
    return { ...DEFAULT_PROFILE, ...saved };
  },
  saveProfile: (p: Profile): void => write("profile", p),
  progress: (): Progress => {
    const saved = read<Partial<Progress>>("progress", {});
    // première ouverture après l'arrivée des succès : on repart des compteurs déjà connus
    const old = read<Partial<Profile>>("profile", {});
    const career = saved.career ?? { runs: old.runs ?? 0, wins: old.wins ?? 0, best_streak: old.bestStreak ?? 0 };
    // une sauvegarde d'avant le carnet de tampons : ce qu'elle sait des défis passés devient des tampons
    return { career, earned: saved.earned ?? {}, daily: migrateDaily(saved.daily), book: saved.book ?? {} };
  },
  saveProgress: (p: Progress): void => write("progress", p),
  settings: (): Settings => read<Settings>("settings", {}),
  saveSettings: (s: Settings): void => write("settings", s),
  /** Efface partie en cours, succès, défis et statistiques ; garde réglages, niveau et banques ajoutées. */
  resetProgress: (): void => {
    const p = { ...DEFAULT_PROFILE, ...read<Partial<Profile>>("profile", {}) };
    remove("run");
    remove("progress");
    write("profile", { ...p, quiz: { recent: [], seen: {} }, runs: 0, wins: 0, bestStreak: 0 });
  },
  banks: (): CustomBank[] => read<CustomBank[]>("banks", []),
  saveBanks: (b: CustomBank[]): void => write("banks", b),
};

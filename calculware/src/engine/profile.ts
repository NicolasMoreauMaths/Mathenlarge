// Le profil du joueur : réglages, jetons, collection, records, statistiques, succès.
// Il reste sur l'appareil. Chaque partie du profil a une valeur de secours : une donnée
// abîmée n'efface qu'elle-même, jamais toute la sauvegarde.

import { z } from "zod";
import type { Content } from "../content/types.ts";
import { Level } from "../schemas/common.ts";
import { earned, newAvatars, ownsAvatar, unlock } from "./achievements.ts";
import { difficultyOf } from "./pranks.ts";
import { conquestKey, goldProgress, medalFor, medalOf } from "./progress.ts";
import type { Medal } from "./progress.ts";
import type { EndRecord, RoundRecord, RunConfig } from "./run.ts";
import type { Achievement } from "../schemas/achievements.ts";
import type { Avatar } from "../schemas/avatars.ts";
import { STYLES } from "../styles/index.ts";

export const PROFILE_VERSION = 1;
/** Nombre de manches que l'on garde en mémoire pour ne pas resservir les mêmes mini-jeux. */
export const RECENT = 160;

const Count = z.number().int().min(0);
// Valeur de secours toujours neuve : un objet partagé ferait avancer plusieurs compteurs à la fois.
const Tally = z.record(z.string(), Count).catch(() => ({}));
/** Joués, gagnés, meilleure part de temps restante. */
const Played = z.record(z.string(), z.object({ played: Count, won: Count, best_time_left: z.number().min(0).max(1) })).catch(() => ({}));

const Day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const Daily = z.object({
  day: Day, level: Level,
  /** Une case par manche jouée. */
  rounds: z.array(z.object({ won: z.boolean(), boss: z.boolean() })).max(50),
  score: Count, done: z.boolean(),
});
export type Daily = z.infer<typeof Daily>;

const Volume = z.number().min(0).max(1);
export type Settings = Content["rules"]["settings_defaults"];

const schemaFor = (content: Content, seed: number) => {
  const { settings_defaults: d, tempo, correction } = content.rules;
  const oneOf = (list: { id: string }[], fallback: string) => z.string().refine((id) => list.some((c) => c.id === id)).catch(fallback);
  return z.object({
    version: z.literal(PROFILE_VERSION),
    settings: z.object({
      music_volume: Volume.catch(d.music_volume), sfx_volume: Volume.catch(d.sfx_volume), muted: z.boolean().catch(d.muted),
      tempo_cap: oneOf(tempo.cap_choices, d.tempo_cap), correction: oneOf(correction.choices, d.correction),
      gimmicks: z.boolean().catch(d.gimmicks), pranks: z.boolean().catch(d.pranks), visual_aids: z.boolean().catch(d.visual_aids), tilt: z.boolean().catch(d.tilt), tilt_offered: z.boolean().catch(d.tilt_offered),
      reduced_motion: z.enum(["system", "on", "off"]).catch(d.reduced_motion),
      style: z.enum(STYLES).catch(d.style),
    }).catch({ ...d }),
    /** Classe choisie ; null : pas encore demandée. */
    level: Level.nullable().catch(null),
    tokens: Count.catch(0),
    points: Count.catch(0),
    /** Bibelot → nombre d'exemplaires sortis. */
    collection: Tally,
    capsule_rng: z.object({ s: Count }).catch({ s: seed }),
    /** Micro-jeux déjà rencontrés (leur annonce devient courte). */
    seen: z.array(z.string()).catch(() => []),
    /** Micro-jeux des dernières parties, du plus ancien au plus récent. */
    recent: z.array(z.string()).max(RECENT).catch(() => []),
    /** Farces déjà subies (on les explique la première fois). */
    pranks_seen: z.array(z.string()).catch(() => []),
    /** Succès débloqués. */
    achievements: z.array(z.string()).catch(() => []),
    /** Personnages passés en or (acquis pour toujours), et ceux dont la tenue est rangée. */
    gold: z.array(z.string()).catch(() => []),
    gold_off: z.array(z.string()).catch(() => []),
    /** Amitié : points par personnage, cadeaux offerts (« tata-tartine:cle-du-fournil »), tenue portée. */
    friendship: Tally,
    gifts: Tally,
    outfits: z.record(z.string(), z.string()).catch(() => ({})),
    /** Meilleurs scores : « story:tata-tartine », « mixtape ». */
    best: Tally,
    stats: z.object({
      rounds: Count.catch(0), wins: Count.catch(0), best_streak: Count.catch(0), top_pace: z.number().min(0).catch(0),
      characters: Played, microgames: Played, bosses_beaten: Tally, bosses_perfect: Tally,
      /** Réussites selon la part de temps restante, par dixième (0-10 %, 10-20 %…). */
      speed: z.array(Count).length(10).catch(() => Array<number>(10).fill(0)),
      modifier_bosses: Tally, last_life_bosses: Count.catch(0),
      flawless: Tally, chapters_won: Tally, longest_mixtape: Count.catch(0), longest_free: Count.catch(0), pranks_survived: Count.catch(0), conquests: Tally, relays: Count.catch(0),
      capsules: Count.catch(0), duplicates: Count.catch(0),
    }).catch(() => emptyStats()),
    /** Dernier défi du jour qui a compté ; null : jamais joué. */
    daily: Daily.nullable().catch(null),
    /** Défis du jour menés jusqu'au bout. */
    daily_days: Count.catch(0),
    /** Carnet du défi du jour : date → réussites et score de chaque défi terminé. */
    days: z.record(Day, z.object({ wins: Count, score: Count })).catch(() => ({})),
    /** Avatar porté, avatars gagnés (acquis pour toujours), et ceux que le joueur a déjà vus dans son profil. */
    avatar: oneOf(content.avatars, content.avatars[0]!.id),
    avatars: z.array(z.string()).catch(() => []),
    avatars_seen: z.array(z.string()).catch(() => []),
  });
};
const emptyStats = () => ({
  rounds: 0, wins: 0, best_streak: 0, top_pace: 0,
  characters: {} as Record<string, PlayedStat>, microgames: {} as Record<string, PlayedStat>,
  bosses_beaten: {} as Record<string, number>, bosses_perfect: {} as Record<string, number>, speed: Array<number>(10).fill(0),
  modifier_bosses: {} as Record<string, number>, last_life_bosses: 0, flawless: {} as Record<string, number>, chapters_won: {} as Record<string, number>,
  longest_mixtape: 0, longest_free: 0, pranks_survived: 0, conquests: {} as Record<string, number>, relays: 0, capsules: 0, duplicates: 0,
});
type PlayedStat = { played: number; won: number; best_time_left: number };

export type Profile = z.infer<ReturnType<typeof schemaFor>>;

export function newProfile(content: Content, seed: number): Profile {
  return {
    version: PROFILE_VERSION, settings: { ...content.rules.settings_defaults }, level: null, tokens: 0, points: 0, collection: {},
    capsule_rng: { s: seed >>> 0 }, seen: [], recent: [], pranks_seen: [], achievements: [], gold: [], gold_off: [], friendship: {}, gifts: {}, outfits: {}, best: {}, stats: emptyStats(), daily: null, daily_days: 0,
    days: {}, avatar: content.avatars[0]!.id, avatars: [], avatars_seen: [],
  };
}

/** Relit un profil enregistré ; null s'il est méconnaissable (ou d'une version future). */
export function readProfile(content: Content, data: unknown, seed: number): Profile | null {
  const r = schemaFor(content, seed >>> 0).safeParse(data);
  if (!r.success) return null;
  const p = r.data;
  // Sauvegarde d'avant le carnet : le dernier défi terminé y entre à sa date.
  if (!(data as { days?: unknown }).days && p.daily?.done) p.days[p.daily.day] = dayResult(p.daily);
  // Avatars déjà mérités : ils attendent dans le profil, sans rafale d'annonces.
  p.avatars.push(...newAvatars(content, p).map((a) => a.id));
  if (!content.avatars.some((a) => a.id === p.avatar && ownsAvatar(p, a))) p.avatar = content.avatars[0]!.id;
  return p;
}
const dayResult = (d: Daily) => ({ wins: d.rounds.filter((x) => x.won).length, score: d.score });

/** Change d'avatar, si le joueur l'a. */
export function wearAvatar(content: Content, p: Profile, id: string): Profile {
  const a = content.avatars.find((x) => x.id === id);
  return a && ownsAvatar(p, a) ? { ...p, avatar: id } : p;
}
/** Avatars gagnés que le joueur n'a pas encore vus dans son profil. */
export const freshAvatars = (p: Profile): string[] => p.avatars.filter((id) => !p.avatars_seen.includes(id));

/** Le jour du joueur, à l'heure de son appareil : « 2026-12-24 ». */
export const dayOf = (d: Date): string => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Le défi du jour : même graine pour tous les élèves d'une classe. Seul le premier essai du jour compte. */
export const dailyRun = (p: Profile, day: string, level: Level, difficulty: string) =>
  ({ mode: "daily", difficulty, target: { kind: "all" }, level, seed: `defi-${day}-${level}`, modifiers: [] as string[], turn_of_day: Math.round(Date.parse(`${day}T00:00:00Z`) / 86_400_000), day: p.daily?.day === day ? null : day }) as const;

/** Réglages de la partie d'après le profil. */
export function configFrom(p: Profile, run: Pick<RunConfig, "mode" | "target" | "seed" | "modifiers" | "level" | "difficulty"> & { day?: string | null }): RunConfig {
  return { day: null, ...run, tempo_cap: p.settings.tempo_cap, correction: p.settings.correction, visual_aids: p.settings.visual_aids, pranks: p.settings.pranks, seen: p.seen, recent: p.recent };
}

export type Progress = { profile: Profile; tokens: number; unlocked: Achievement[]; record: boolean;
  /** Médaille de l'album qui vient de tomber, et trophée gagné. */
  medal: Medal | null; trophy: string | null;
  /** Personnage qui vient de passer en or. */
  gold: string | null;
  /** Avatars qui viennent d'être gagnés. */
  avatars: Avatar[] };

function bump(tally: Record<string, number>, key: string): void { tally[key] = (tally[key] ?? 0) + 1; }

/** Range une manche dans le profil, tout de suite : fermer la page ne fait rien perdre. */
export function applyRound(content: Content, before: Profile, r: RoundRecord): Progress {
  const p = structuredClone(before), st = p.stats, cap = content.rules.capsules;
  let tokens = 0;
  st.rounds++;
  st.top_pace = Math.max(st.top_pace, r.pace);
  st.best_streak = Math.max(st.best_streak, r.streak);
  for (const [table, id] of [[st.characters, r.character_id], [st.microgames, r.microgame_id]] as const) {
    const row = (table[id] ??= { played: 0, won: 0, best_time_left: 0 });
    row.played++;
    if (r.won) { row.won++; row.best_time_left = Math.max(row.best_time_left, r.time_left_ratio); }
  }
  if (!p.seen.includes(r.microgame_id)) p.seen.push(r.microgame_id);
  const passed = [...(r.guests ?? []), r.microgame_id];
  p.recent = [...p.recent.filter((id) => !passed.includes(id)), ...passed].slice(-RECENT);
  for (const id of r.pranks) if (!p.pranks_seen.includes(id)) p.pranks_seen.push(id);
  if (r.mode === "free") st.longest_free = Math.max(st.longest_free, r.round);
  if (r.mode === "mixtape") st.longest_mixtape = Math.max(st.longest_mixtape, r.round);
  if (r.won) {
    st.wins++;
    if (r.pranks.length) st.pranks_survived++;
    st.speed[Math.min(9, Math.floor(r.time_left_ratio * 10))]!++;
    // S'entraîner sur un boss, sans vies à perdre, ne rapporte ni son butin ni ses succès.
    const trophy = r.is_boss && r.mode !== "training";
    tokens = Math.round((trophy ? cap.tokens_per_boss : cap.tokens_per_success) * difficultyOf(content, r.difficulty).tokens_mult);
    if (trophy) {
      bump(st.bosses_beaten, r.microgame_id);
      if (r.perfect) bump(st.bosses_perfect, r.microgame_id);
      if (r.lives_left === 1) st.last_life_bosses++;
      for (const id of r.modifiers) bump(st.modifier_bosses, id);
    }
  }
  if (r.day !== null) {
    if (p.daily?.day !== r.day) p.daily = { day: r.day, level: r.level, rounds: [], score: 0, done: false };
    p.daily.rounds.push({ won: r.won, boss: r.is_boss });
    p.daily.score += r.points;
  }
  // Album : la médaille tombe à la réussite exacte qui la mérite.
  const now = medalOf(content, p, r.microgame_id);
  const medal = r.won && now > medalFor(content, st.microgames[r.microgame_id]!.won - 1) ? content.rules.mastery[now - 1]! : null;
  if (medal) tokens += medal.tokens;
  p.tokens += tokens;
  return { ...reward(content, p, tokens, false), medal: medal && { id: medal.id, microgame_id: r.microgame_id, tokens: medal.tokens } };
}

export const bestKey = (e: EndRecord): string | null =>
  e.mode === "mixtape" ? "mixtape" : e.mode === "free" ? "free" : e.mode === "story" && e.target.kind === "character" ? `story:${e.target.id}` : null;

/** Range la fin de partie : record, sans-faute, relais. */
export function applyEnd(content: Content, before: Profile, e: EndRecord): Progress {
  const p = structuredClone(before);
  let tokens = 0, record = false;
  const key = bestKey(e), score = e.scores[0]!;
  if (key) {
    const old = p.best[key] ?? 0;
    // Une première partie n'est pas un record : il faut battre quelque chose.
    record = old > 0 && score > old;
    if (score > old) p.best[key] = score;
    if (record) tokens = content.rules.capsules.tokens_per_record;
  }
  let trophy: string | null = null;
  if (e.outcome === "won" && e.target.kind === "character") {
    const { id } = e.target;
    bump(p.stats.chapters_won, id);
    // Battre une difficulté vaut aussi pour les plus faciles : leurs trophées viennent avec.
    const { difficulties } = content.rules, top = difficulties.findIndex((d) => d.id === e.difficulty);
    for (const d of difficulties.slice(0, top + 1)) {
      bump(p.stats.conquests, conquestKey(id, d.id));
      const won = content.collectibles.find((c) => c.won_by?.character_id === id && c.won_by.difficulty === d.id);
      if (won && !p.collection[won.id]) { p.collection[won.id] = 1; trophy = won.id; }
    }
  }
  if (e.flawless && (e.outcome === "won" || e.outcome === "done")) bump(p.stats.flawless, e.mode);
  if (e.day !== null && e.outcome === "done" && p.daily?.day === e.day && !p.daily.done) {
    p.daily.done = true;
    p.daily_days++;
    p.days[e.day] = dayResult(p.daily);
    tokens += content.rules.capsules.tokens_per_daily;
  }
  if (e.mode === "relay" && e.outcome === "done") p.stats.relays++;
  p.tokens += tokens;
  return { ...reward(content, p, tokens, record), trophy };
}

/** Débloque les succès atteints (à appeler aussi après une capsule ou un échange). */
export function reward(content: Content, p: Profile, tokens = 0, record = false): Progress {
  // Tous les défis d'un personnage sont faits : il passe en or, pour toujours.
  const gold = content.characters.find((c) => { const { value, goal } = goldProgress(content, p, c.id); return !p.gold.includes(c.id) && goal > 0 && value >= goal; })?.id ?? null;
  if (gold) { p = { ...p, gold: [...p.gold, gold], tokens: p.tokens + content.rules.gold.tokens }; tokens += content.rules.gold.tokens; }
  const { profile, unlocked } = unlock(content, p), avatars = newAvatars(content, profile);
  return { profile: avatars.length ? { ...profile, avatars: [...profile.avatars, ...avatars.map((a) => a.id)] } : profile, tokens, unlocked, record, medal: null, trophy: null, gold, avatars };
}

/** Remet le profil à zéro. Les réglages et la classe restent ; la collection aussi, si on le demande. */
export function resetProfile(content: Content, before: Profile, keepCollection: boolean, seed: number): Profile {
  const p = { ...newProfile(content, seed), settings: { ...before.settings }, level: before.level };
  // Recommencer à zéro ne redonne pas un deuxième essai le même jour.
  p.daily = before.daily && { ...before.daily };
  if (!keepCollection) return p;
  p.collection = { ...before.collection };
  p.points = before.points;
  // Le carnet et les avatars sont une collection comme une autre.
  p.days = { ...before.days }; p.daily_days = before.daily_days;
  p.avatar = before.avatar; p.avatars = [...before.avatars]; p.avatars_seen = [...before.avatars_seen];
  p.gold = [...before.gold]; p.gold_off = [...before.gold_off];
  p.friendship = { ...before.friendship }; p.gifts = { ...before.gifts }; p.outfits = { ...before.outfits };
  // Les trophées gardés gardent aussi leur couronne.
  p.stats = { ...p.stats, conquests: { ...before.stats.conquests }, chapters_won: { ...before.stats.chapters_won }, capsules: before.stats.capsules, duplicates: before.stats.duplicates };
  // Les succès de collection restent acquis, sinon ils paieraient leurs jetons une deuxième fois.
  p.achievements = content.achievements.filter((a) => before.achievements.includes(a.id) && earned(content, p, a)).map((a) => a.id);
  return p;
}

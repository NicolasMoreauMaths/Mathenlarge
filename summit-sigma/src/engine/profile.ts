// La partie du joueur : ses réglages, ses salles, ses trouvailles et ses succès.
// Relecture tolérante : un champ abîmé ou inconnu reprend sa valeur de départ, sans perdre le reste.

import { z } from "zod";
import type { Content } from "../content/types.ts";
import type { Room, UnlockRule } from "../schemas/chapters.ts";
import type { Collectible } from "../schemas/collectibles.ts";
import { MEDALS, Medal } from "../schemas/common.ts";
import { NO_ASSIST, profileOf } from "./rules.ts";

const Count = z.number().int().min(0).catch(0), Volume = z.number().min(0).max(1), Best = z.number().int().min(0).nullable().catch(null);
const Yes = z.boolean().catch(false), Ids = z.array(z.string()).catch([]).transform((a) => [...new Set(a)]);
/** Dictionnaire dont on garde les entrées lisibles. */
const entries = <T extends z.ZodType>(item: T) => z.record(z.string(), z.unknown()).catch({}).transform((r) => {
  const out: Record<string, z.infer<T>> = {};
  for (const [k, v] of Object.entries(r)) { const q = item.safeParse(v); if (q.success) out[k] = q.data; }
  return out;
});

export const Settings = z.object({
  music_volume: Volume.catch(0.7), ambience_volume: Volume.catch(0.6), sfx_volume: Volume.catch(0.8), muted: Yes,
  difficulty: z.string().catch(""),
  assist: z.object({
    "game-speed": z.number().int().min(50).max(100).catch(100),
    "infinite-dash": Yes, invulnerable: Yes, "reveal-maths": Yes, "extra-dash": Yes, "freeze-numbers": Yes,
  }).catch(() => ({ ...NO_ASSIST })),
  /** « auto » suit le réglage de l'appareil. */
  reduced_motion: z.enum(["auto", "on", "off"]).catch("auto"),
  shake: z.boolean().catch(true), ghost: z.boolean().catch(true), chrono: Yes,
});
export type Settings = z.infer<typeof Settings>;

export const RoomProgress = z.object({
  clears: Count, deaths: Count,
  /** Morts depuis la dernière réussite, et le plus grand nombre de morts avant une réussite. */
  since_clear: Count, tenacity: Count,
  /** Meilleur temps en images, sans aide. */
  best_frames: Best, medal: Medal.nullable().catch(null),
  /** Rang du prochain tirage. */
  next: Count,
  /** Tirages réussis depuis la dernière mort ici ; « mastered » quand ils y sont tous passés. */
  streak: Ids, mastered: Yes,
  no_dash: Yes,
});
export type RoomProgress = z.infer<typeof RoomProgress>;
/** Records d'une face grimpée d'une traite et sans aide. */
export const FaceRecord = z.object({ frames: Best, deaths: Best, dashes: Best });
const Streak = z.object({ rooms: Ids, best: Count });

export const Profile = z.object({
  version: z.literal(1),
  settings: z.unknown().transform((v) => Settings.parse(typeof v === "object" && v !== null ? v : {})),
  rooms: entries(RoomProgress), faces: entries(FaceRecord), collectibles: Ids, achievements: Ids,
  /** Salles réussies du premier coup, à la suite, pour chaque mécanique. */
  streaks: entries(Streak),
  totals: z.object({ deaths: Count, dashes: Count, frames: Count, clears: Count }).catch(() => ({ deaths: 0, dashes: 0, frames: 0, clears: 0 })),
  /** Où reprendre. */
  resume: z.object({ chapter: z.string(), face: z.enum(["a", "b"]), room: z.string() }).nullable().catch(null),
});
export type Profile = z.infer<typeof Profile>;

export function newProfile(content: Content): Profile {
  const p = Profile.parse({ version: 1, settings: {} });
  p.settings.difficulty = profileOf(content.physics, "").id;
  return p;
}
/** null si le texte lu n'est pas une partie de ce jeu. */
export function readProfile(content: Content, data: unknown): Profile | null {
  const r = Profile.safeParse(data);
  if (!r.success) return null;
  r.data.settings.difficulty = profileOf(content.physics, r.data.settings.difficulty).id;
  return r.data;
}
/** Recommencer à zéro : les réglages restent, et les succès aussi si le joueur le souhaite. */
export function resetProfile(content: Content, p: Profile, keep_achievements: boolean): Profile {
  return { ...newProfile(content), settings: p.settings, achievements: keep_achievements ? [...p.achievements] : [] };
}

// ── Lecture de la progression ──────────────────────────────────────────────────

/** Fiche d'une salle, créée au besoin. */
export const roomOf = (p: Profile, id: string): RoomProgress => (p.rooms[id] ??= RoomProgress.parse({}));
export const isCleared = (p: Profile, room: string): boolean => (p.rooms[room]?.clears ?? 0) > 0;

export type FaceRef = { chapter: string; face: "a" | "b" };
export const faceKey = (f: FaceRef): string => `${f.chapter}/${f.face}`;
export function faceOf(c: Content, f: FaceRef) {
  const chapter = c.chapters.find((x) => x.id === f.chapter), face = chapter?.faces.find((x) => x.id === f.face);
  if (!chapter || !face) throw new Error(`face inconnue « ${faceKey(f)} »`);
  return { chapter, face };
}
export const faceCleared = (c: Content, p: Profile, f: FaceRef): boolean => faceOf(c, f).face.rooms.every((r) => isCleared(p, r.id));

/** Trouvailles rapportées, toutes ou d'un chapitre. Celles que le jeu ne connaît plus ne comptent pas. */
export function broughtBack(c: Content, p: Profile, chapter?: string): Collectible[] {
  const rooms = chapter ? new Set(c.chapters.find((x) => x.id === chapter)?.faces.flatMap((f) => f.rooms.map((r) => r.id))) : null;
  return c.collectibles.filter((b) => p.collectibles.includes(b.id) && (!rooms || rooms.has(b.room)));
}
export function unlocked(c: Content, p: Profile, rule: UnlockRule): boolean {
  if (rule.type === "start") return true;
  return faceCleared(c, p, rule) && (rule.type === "face-cleared" || broughtBack(c, p, rule.chapter).length >= rule.collectibles);
}
/** Une salle s'ouvre quand toutes celles d'avant, dans la face, sont franchies. */
export function reachable(c: Content, p: Profile, f: FaceRef): Room[] {
  const { face } = faceOf(c, f);
  if (!unlocked(c, p, face.unlock)) return [];
  const stop = face.rooms.findIndex((r) => !isCleared(p, r.id));
  return stop < 0 ? face.rooms : face.rooms.slice(0, stop + 1);
}

export function medalFor(room: Room, frames: number): Medal | null {
  const s = frames / 60;
  return s <= room.medals.sigma ? "sigma" : s <= room.medals.or ? "or" : s <= room.medals.argent ? "argent" : null;
}
export const medalRank = (m: Medal | null): number => (m === null ? 0 : MEDALS.indexOf(m) + 1);

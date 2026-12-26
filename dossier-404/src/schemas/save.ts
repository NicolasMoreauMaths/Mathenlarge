// Ce qui est gardé dans le navigateur. « zod/mini » : ces schémas partent dans le jeu, ils doivent rester légers.
import * as z from "zod/mini";

const Count = z.number().check(z.int(), z.gte(0)), Level = z.number().check(z.gte(0), z.lte(1));
const Ids = z.array(z.string()), RankName = z.enum(["S", "A", "B", "C"]);

/** Réglages (les valeurs de départ sont dans src/data/settings.json) */
export const Settings = z.strictObject({
  /** Lecture à voix haute ; absent des sauvegardes d'avant : alors, non */
  voices: z.optional(z.boolean()),
  /** Ancien réglage de la lecture, encore présent dans des sauvegardes : il n'est plus lu, la voix est donc coupée pour tout le monde */
  read_aloud: z.optional(z.boolean()),
  music_volume: Level, ambience_volume: Level, sfx_volume: Level,
  muted: z.boolean(),
  typewriter: z.boolean(),
  text_speed: z.enum(["slow", "normal", "fast"]),
  reduced_motion: z.boolean(),
  /** Lumières, ombres et météo ; absent des sauvegardes d'avant : alors, oui */
  effects: z.optional(z.boolean()),
  minimap: z.boolean(),
  controls: z.enum(["both", "keyboard", "pointer"]),
  move_sensitivity: z.number().check(z.gte(0.5), z.lte(1.5)),
});
export type Settings = z.infer<typeof Settings>;

export const BoardLink = z.strictObject({ id: z.string(), from: z.string(), to: z.string(), color: z.enum(["red", "green", "yellow"]), label: z.string() });
export const Board = z.strictObject({ positions: z.record(z.string(), z.strictObject({ x: Level, y: Level })), links: z.array(BoardLink) });
export type Board = z.infer<typeof Board>;
export type BoardLink = z.infer<typeof BoardLink>;

export const CaseState = z.strictObject({
  case_id: z.string(),
  /** Le tirage des nombres (voir content/draws.ts) ; absent : celui d'origine */
  draw: z.optional(Count),
  elapsed_seconds: z.number().check(z.gte(0)),
  player: z.strictObject({ x: z.number(), y: z.number() }),
  rooms: Ids, inspected: Ids, evidence: Ids, met: Ids, heard: Ids,
  /** Indices ouverts, par déclaration */
  hints: z.record(z.string(), Count),
  /** found : contradiction levée ; verified : déclaration vraie vérifiée ; revealed : solution demandée */
  judged: z.record(z.string(), z.enum(["found", "verified", "revealed"])),
  wrong_values: z.record(z.string(), Count),
  /** Essais déjà ratés : refaire le même ne coûte rien de plus */
  tried: Ids,
  errors: z.strictObject({ confrontation: Count, accusation: Count }),
  closed: z.nullable(z.strictObject({ rank: RankName })),
  notes: z.string(), scratch: z.string(),
  board: Board,
});
export type CaseState = z.infer<typeof CaseState>;

export const Result = z.strictObject({ rank: RankName, errors: Count, paid_hints: Count });
export type Result = z.infer<typeof Result>;
export const Progress = z.strictObject({
  counters: z.strictObject({ contradictions_found: Count, clues_collected: Count, board_links_created: Count, cases_replayed: Count }),
  cases: z.record(z.string(), z.strictObject({ results: z.array(Result), rooms: z.boolean(), clues: z.boolean(), contradictions: z.boolean() })),
  unlocked: Ids,
  /** Les enquêtes dont la page du dossier 404 est retrouvée ; absent des sauvegardes d'avant */
  pages: z.optional(Ids),
  /** L'allure choisie pour le bureau */
  office_style: z.optional(z.string()),
  /** Le niveau affiché à l'accueil, sur téléphone */
  level: z.optional(z.string()),
});
export type Progress = z.infer<typeof Progress>;

/** Les bulles d'aide déjà vues */
export const GuideState = z.strictObject({ seen: Ids, off: z.boolean() });
export type GuideState = z.infer<typeof GuideState>;

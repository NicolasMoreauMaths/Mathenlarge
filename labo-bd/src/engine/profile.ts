// Ce que le jeu retient d'un élève. Rien ici ne parle au navigateur (voir storage.ts), et rien n'est modifié sur place.
import type { Content } from "../content/types.ts";
import { ArcRecord, ChallengeRecord, type Creation, type Gear, Profile as SavedProfile, SAVE_VERSION, SceneRecord, SessionSave, Settings, SketchRecord, type Arc, type Rank, type Scene } from "../schemas/index.ts";
import { problems } from "./blocks/edit.ts";
import { readCreations } from "./studio.ts";
import { betterRank, rankOf, scoreArc } from "./ranking.ts";
import type { Session, Summary } from "./session.ts";

export interface Profile {
  version: number;
  seed: number;
  hero_id: string | null;
  settings: Settings;
  scenes: Record<string, SceneRecord>;
  arcs: Record<string, ArcRecord>;
  challenges: Record<string, ChallengeRecord>;
  sketches: Record<string, SketchRecord>;
  achievements: string[];
  rewards: string[];
  creations: Creation[];
  gear: Gear;
  tips: string[];
  words: string[];
  drafts: Record<string, unknown>;
}

export const BARE: Gear = { outfit: null, trail: null, shout: null };
export const newProfile = (c: Content, seed: number): Profile => ({ version: SAVE_VERSION, seed, hero_id: null, settings: { ...c.rules.settings.defaults }, scenes: {}, arcs: {}, challenges: {}, sketches: {}, achievements: [], rewards: [], creations: [], gear: { ...BARE }, tips: [], words: [], drafts: {} });
const emptyScene = (): SceneRecord => SceneRecord.parse({});
const emptyArc = (): ArcRecord => ArcRecord.parse({});

function readSettings(c: Content, data: unknown): Settings {
  const { defaults, speeds } = c.rules.settings, given = typeof data === "object" && data !== null ? (data as Record<string, unknown>) : {};
  const out = Object.fromEntries(Object.entries(Settings.shape).map(([k, schema]) => { const r = schema.safeParse(given[k]); return [k, r.success ? r.data : defaults[k as keyof Settings]]; })) as Settings;
  return speeds.some((s) => s.value === out.speed) ? out : { ...out, speed: defaults.speed };
}

/** Relit une sauvegarde. `null` si ce n'en est pas une du tout. */
export function readProfile(c: Content, data: unknown): Profile | null {
  const r = SavedProfile.safeParse(data);
  if (!r.success || typeof data !== "object" || data === null || !("scenes" in data)) return null;
  const p = r.data, known = <T>(rec: Record<string, T | null>) => Object.fromEntries(Object.entries(rec).filter((e): e is [string, T] => e[1] !== null));
  return {
    version: SAVE_VERSION, seed: p.seed, settings: readSettings(c, p.settings), scenes: known(p.scenes), arcs: known(p.arcs), challenges: known(p.challenges), sketches: known(p.sketches), achievements: [...new Set(p.achievements)], rewards: [...new Set(p.rewards)], gear: p.gear, creations: readCreations(c, p.creations, c.casting.heroes.some((h) => h.id === p.hero_id) ? p.hero_id! : c.casting.heroes[0]!.id), tips: [...new Set(p.tips)], words: [...new Set(p.words)], drafts: p.drafts,
    hero_id: c.casting.heroes.some((h) => h.id === p.hero_id) ? p.hero_id : null,
  };
}

/** Recommencer à zéro. Les réglages restent toujours ; les succès, si l'élève le souhaite. */
export const resetProfile = (c: Content, p: Profile, keepAchievements: boolean): Profile => ({ ...newProfile(c, (p.seed + 1) >>> 0), settings: p.settings, creations: p.creations, ...(keepAchievements ? { achievements: p.achievements, rewards: p.rewards, gear: p.gear } : {}) });

// ── Avancement ─────────────────────────────────────────────────────────────────

export const isDone = (p: Profile, sceneId: string): boolean => p.scenes[sceneId]?.done === true;
/** Les quatre arcs sont ouverts dès le départ (un élève de 3e commence par le sien) ; dans un arc, les scènes s'ouvrent l'une après l'autre. */
export const isOpen = (p: Profile, arc: Arc, sceneId: string): boolean => {
  const i = arc.scenes.findIndex((s) => s.id === sceneId);
  return i === 0 || (i > 0 && (isDone(p, sceneId) || isDone(p, arc.scenes[i - 1]!.id)));
};
/** La prochaine scène de la partie en cours, ou `null` si l'arc est fini. */
export const nextScene = (p: Profile, arc: Arc): Scene | null => arc.scenes.find((s) => p.arcs[arc.id]?.run[s.id] === undefined) ?? null;
export const bestRank = (c: Content, r: { best_points: number | null } | undefined): Rank | null => (r?.best_points == null ? null : rankOf(c.rules, r.best_points));
/** Rejouer l'arc : les scènes sont à refaire, mais les meilleurs rangs et les succès restent. */
export const replayArc = (p: Profile, arcId: string): Profile => ({ ...p, arcs: { ...p.arcs, [arcId]: { ...(p.arcs[arcId] ?? emptyArc()), run: {} } } });

export interface SceneOutcome {
  profile: Profile;
  /** Meilleur rang d'avant, s'il y en avait un. */
  previous: Rank | null;
  improved: boolean;
  /** Rempli quand cette scène termine l'arc. */
  arc: { points: number; rank: Rank; best: boolean } | null;
}

const arcOf = (c: Content, sceneId: string): Arc => {
  const a = c.arcs.find((x) => x.scenes.some((s) => s.id === sceneId));
  if (!a) throw new Error(`scène inconnue « ${sceneId} »`);
  return a;
};

/** Note une scène réussie. */
export function recordScene(c: Content, p: Profile, s: Summary): SceneOutcome {
  const arc = arcOf(c, s.scene_id), old = p.scenes[s.scene_id] ?? emptyScene(), previous = bestRank(c, old);
  const improved = previous !== null && betterRank(s.score.rank, previous);
  const searched = !s.skipped, union = (a: readonly string[], b: readonly string[]) => [...new Set([...a, ...b])];
  const record: SceneRecord = {
    done: true, wins: old.wins + 1, fails: old.fails + s.failed_attempts,
    best_points: Math.max(old.best_points ?? 0, s.score.points),
    first_try: old.first_try || s.first_try, at_par: old.at_par || s.blocks <= s.par, no_paid_hint: old.no_paid_hint || s.hint_cost === 0,
    rank_improved: old.rank_improved || improved, was_blocked: old.was_blocked || s.was_blocked,
    // Une enquête passée ne compte pas comme une enquête réussie.
    lock_first_try: old.lock_first_try || (searched && s.wrong_locks === 0),
    fastest_investigation: searched ? Math.min(old.fastest_investigation ?? Infinity, s.seconds.investigation) : old.fastest_investigation,
    heroes: union(old.heroes, [s.hero_id]), decoys: union(old.decoys, s.decoys),
  };
  const before = p.arcs[arc.id] ?? emptyArc(), wasFinished = scoreArc(c.rules, arc, before.run) !== null;
  const run = { ...before.run, [s.scene_id]: Math.max(before.run[s.scene_id] ?? 0, s.score.points) }, total = scoreArc(c.rules, arc, run);
  const arcRecord: ArcRecord = { run, finished: before.finished + (total && !wasFinished ? 1 : 0), best_points: total ? Math.max(before.best_points ?? 0, total.points) : before.best_points };
  const { [s.scene_id]: _, ...drafts } = p.drafts;
  return {
    previous, improved,
    arc: total && !wasFinished ? { ...total, best: before.best_points === null || total.points > before.best_points } : null,
    profile: { ...p, scenes: { ...p.scenes, [s.scene_id]: record }, arcs: { ...p.arcs, [arc.id]: arcRecord }, drafts },
  };
}

export const isWon = (p: Profile, challengeId: string): boolean => (p.challenges[challengeId]?.wins ?? 0) > 0;
/** Note un défi relevé. Le rang de la scène n'y gagne et n'y perd rien. */
export function recordChallenge(p: Profile, id: string, s: Summary): Profile {
  const old = p.challenges[id] ?? ChallengeRecord.parse({}), { [id]: _, ...drafts } = p.drafts;
  return { ...p, drafts, challenges: { ...p.challenges, [id]: { wins: old.wins + 1, fails: old.fails + s.failed_attempts, best_blocks: Math.min(old.best_blocks ?? Infinity, s.blocks) } } };
}

/** Note une esquisse réussie. Elle ne donne ni rang ni points. */
export function recordSketch(p: Profile, id: string, s: Summary): Profile {
  const old = p.sketches[id] ?? SketchRecord.parse({}), { [id]: _, ...drafts } = p.drafts;
  return { ...p, drafts, sketches: { ...p.sketches, [id]: { wins: old.wins + 1, fails: old.fails + s.failed_attempts, first_try: old.first_try || (old.wins === 0 && s.first_try) } } };
}

/** Note un blocage tout de suite : l'élève peut quitter la scène avant de la réussir. */
export function recordBlocked(p: Profile, sceneId: string): Profile {
  const old = p.scenes[sceneId] ?? emptyScene();
  return old.was_blocked ? p : { ...p, scenes: { ...p.scenes, [sceneId]: { ...old, was_blocked: true } } };
}

// ── Scène en cours ─────────────────────────────────────────────────────────────

export function saveDraft(p: Profile, s: Session): Profile {
  if (s.phase === "done") return dropDraft(p, s.scene_id);
  return { ...p, drafts: { ...p.drafts, [s.scene_id]: s } };
}
/** « Rejouer la scène » : oublie la partie en cours, pas les résultats. */
export function dropDraft(p: Profile, sceneId: string): Profile {
  const { [sceneId]: _, ...drafts } = p.drafts;
  return { ...p, drafts };
}
/** Reprend une scène commencée, ou `null` si elle a trop changé depuis (mise à jour du jeu) : mieux vaut repartir du début que planter. */
export function readDraft(c: Content, p: Profile, scene: Scene): Session | null {
  const r = SessionSave.safeParse(p.drafts[scene.id]);
  if (!r.success) return null;
  const s = r.data, clues = new Set(scene.escape_clues.map((x) => x.id)), locked = (ast: Session["ast"]) => JSON.stringify(ast.scripts.filter((x) => x.locked));
  const fits = s.scene_id === scene.id && c.casting.heroes.some((h) => h.id === s.hero_id) && [...s.investigation.opened, ...s.investigation.understood].every((x) => clues.has(x))
    && s.hints <= scene.graduated_hints.length && (s.phase === "investigation") !== s.investigation.unlocked && (!s.skipped || isDone(p, scene.id))
    && locked(s.ast) === locked(scene.starter_ast) && problems({ scene, palette: c.palette }, s.ast).length === 0;
  return fits ? s : null;
}

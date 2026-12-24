// Choisit le micro-jeu et la question de chaque manche.

import type { Content } from "../content/types.ts";
import { LEVELS } from "../schemas/common.ts";
import type { Level } from "../schemas/common.ts";
import type { Preset } from "../schemas/math-presets.ts";
import type { Microgame } from "../schemas/microgames.ts";
import { pickWeighted, shuffle } from "./rng.ts";
import type { Rng } from "./rng.ts";

export type Target = { kind: "all" } | { kind: "character"; id: string } | { kind: "microgame"; id: string };

export const microgameOf = (content: Content, id: string): Microgame => {
  const mg = content.microgames.find((m) => m.id === id);
  if (!mg) throw new Error(`micro-jeu inconnu « ${id} »`);
  return mg;
};
export const presetOf = (content: Content, id: string): Preset => {
  const p = content.presets.find((x) => x.id === id);
  if (!p) throw new Error(`question inconnue « ${id} »`);
  return p;
};

/** Questions que ce joueur a le droit de voir : sa classe et celles d'avant. */
export const openPresets = (content: Content, mg: Microgame, level: Level): Preset[] =>
  content.presets.filter((p) => p.microgame_id === mg.id && LEVELS.indexOf(p.level) <= LEVELS.indexOf(level));

/** Micro-jeux jouables pour cette cible et cette classe (hors boss, sauf si on le demande par son nom). */
export function playable(content: Content, target: Target, level: Level): Microgame[] {
  return content.microgames.filter((m) => {
    if (openPresets(content, m, level).length < m.phases) return false;
    if (target.kind === "microgame") return m.id === target.id;
    return !m.is_boss && (target.kind === "all" || m.character_id === target.id);
  });
}

/** Tire le prochain micro-jeu dans un sac mélangé : tous passent avant qu'un seul revienne. */
export function nextMicrogame(content: Content, rng: Rng, bag: string[], pool: Microgame[], last: string | null): { mg: Microgame; bag: string[] } {
  let rest = bag.filter((id) => pool.some((m) => m.id === id));
  if (!rest.length) {
    rest = shuffle(rng, pool.map((m) => m.id));
    if (rest.length > 1 && rest[0] === last) rest.push(rest.shift()!);
  }
  return { mg: microgameOf(content, rest[0]!), bag: rest.slice(1) };
}

/** Tire une question : effort adapté à l'avancée, classe du joueur en priorité, jamais deux fois la même si possible. */
export function nextPreset(content: Content, rng: Rng, mg: Microgame, level: Level, round: number, seen: { used: string[]; exclude?: string[]; tier?: number }): Preset {
  const { level_weights, tier_from_round } = content.rules.picker;
  const all = openPresets(content, mg, level);
  const allowed = all.filter((p) => !seen.exclude?.includes(p.id));
  const open = allowed.length ? allowed : all;
  const fresh = open.filter((p) => !seen.used.includes(p.id));
  // Toutes déjà vues : n'importe laquelle, sauf la dernière jouée.
  const latest = seen.used.findLast((id) => open.some((p) => p.id === id));
  const pool = fresh.length || open.length === 1 ? (fresh.length ? fresh : open) : open.filter((p) => p.id !== latest);
  const wanted = pool.filter((p) => (seen.tier === undefined ? round >= tier_from_round[p.tier - 1]! : p.tier === seen.tier));
  return pickWeighted(rng, wanted.length ? wanted : pool, (p) => level_weights[LEVELS.indexOf(level) - LEVELS.indexOf(p.level)]!);
}

/** Tire les questions d'un boss, toutes différentes. */
export function bossPresets(content: Content, rng: Rng, mg: Microgame, level: Level, round: number, used: string[]): Preset[] {
  const out: Preset[] = [];
  while (out.length < mg.phases) out.push(nextPreset(content, rng, mg, level, round, { used, exclude: out.map((p) => p.id) }));
  return out;
}

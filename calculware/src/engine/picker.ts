// Choisit le micro-jeu et la question de chaque manche.

import type { Content } from "../content/types.ts";
import { LEVELS } from "../schemas/common.ts";
import type { Level } from "../schemas/common.ts";
import type { Preset } from "../schemas/math-presets.ts";
import type { Microgame } from "../schemas/microgames.ts";
import type { Difficulty } from "../schemas/rules.ts";
import { pickWeighted, random, rngFrom, shuffle } from "./rng.ts";
import type { Rng } from "./rng.ts";

export type Target = { kind: "all" } | { kind: "some"; ids: string[] } | { kind: "character"; id: string } | { kind: "microgame"; id: string };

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

/** Les questions rangées une fois pour toutes par micro-jeu : on les redemande à chaque manche. */
const banks = new WeakMap<Preset[], Map<string, Preset[]>>();
function bankOf(all: Preset[]): Map<string, Preset[]> {
  let bank = banks.get(all);
  if (!bank) {
    banks.set(all, bank = new Map());
    for (const p of all) { const own = bank.get(p.microgame_id); if (own) own.push(p); else bank.set(p.microgame_id, [p]); }
  }
  return bank;
}
/** Questions que ce joueur a le droit de voir : sa classe et celles d'avant. */
export const openPresets = (content: Content, mg: Microgame, level: Level): Preset[] =>
  (bankOf(content.presets).get(mg.id) ?? []).filter((p) => LEVELS.indexOf(p.level) <= LEVELS.indexOf(level));

const rank = (level: Level) => LEVELS.indexOf(level);

/** Personnages dont le stand est ouvert à cette classe. */
export const openCharacters = (content: Content, level: Level): Content["characters"] => content.characters.filter((c) => rank(c.from_level) <= rank(level));

/** Trop facile pour cette classe : même sa question la plus récente a trop d'années de retard. */
const outgrown = (content: Content, mg: Microgame, level: Level): boolean =>
  rank(level) - Math.max(...openPresets(content, mg, level).map((p) => rank(p.level))) > content.rules.picker.max_level_gap;

/** Micro-jeux jouables pour cette cible et cette classe (hors boss, sauf si on le demande par son nom). */
export function playable(content: Content, target: Target, level: Level): Microgame[] {
  const enough = (m: Microgame) => openPresets(content, m, level).length >= m.phases;
  if (target.kind === "microgame") return content.microgames.filter((m) => m.id === target.id && enough(m));
  return openCharacters(content, level).filter((c) => target.kind === "all" || (target.kind === "some" ? target.ids.includes(c.id) : c.id === target.id)).flatMap((c) => {
    const own = content.microgames.filter((m) => m.character_id === c.id && !m.is_boss && enough(m));
    const fitting = own.filter((m) => !outgrown(content, m, level));
    return fitting.length >= content.rules.picker.min_variety ? fitting : own;
  });
}

/** Boss qui peuvent surgir quand tous les personnages sont mélangés. */
export function openBosses(content: Content, level: Level, target: Target = { kind: "all" }): Microgame[] {
  const own = openCharacters(content, level).filter((c) => target.kind !== "some" || target.ids.includes(c.id)).map((c) => microgameOf(content, c.boss_microgame_id)).filter((m) => openPresets(content, m, level).length >= m.phases);
  const fitting = own.filter((m) => !outgrown(content, m, level));
  return fitting.length ? fitting : own;
}

/** Les micro-jeux où la règle du personnage s'applique, et le nombre de manches avant son boss. */
type House = { signature: (m: Microgame) => boolean; before: number };

/** Dans un chapitre, la règle du personnage doit servir : un micro-jeu où elle s'applique dans chaque moitié, avant le boss. */
function weave(out: Microgame[], signature: (m: Microgame) => boolean, before: number): void {
  const half = Math.floor((before - 1) / 2);
  for (const from of [0, half]) {
    if (out.slice(from, from + half).some(signature)) continue;
    const at = out.findIndex((m, i) => i >= from + half && signature(m));
    if (at < 0) return;
    const [m] = out.splice(at, 1), fits = (i: number) => out[i - 1]?.mechanic_type !== m!.mechanic_type && out[i]?.mechanic_type !== m!.mechanic_type;
    const spots = Array.from({ length: half - 1 }, (_, i) => from + half - 1 - i);
    out.splice(spots.find(fits) ?? spots[0]!, 0, m!);
  }
}

/** Un sac neuf : d'abord les mini-jeux jamais rencontrés, puis ceux que l'on n'a pas vus depuis longtemps.
 *  Deux mini-jeux qui se suivent n'ont ni le même geste, ni (si possible) le même personnage,
 *  et un geste ne revient pas tant qu'un autre attend son tour. */
function freshBag(content: Content, rng: Rng, pool: Microgame[], last: Microgame | null, known: string[], recent: string[], house: House | null): string[] {
  const age = (m: Microgame) => (!known.includes(m.id) ? 0 : recent.includes(m.id) ? 2 : 1);
  const left = shuffle(rng, pool).sort((a, b) => age(a) - age(b)), out: Microgame[] = [];
  // À quel moment chaque geste est passé pour la dernière fois : avant ce sac (négatif), ou dedans.
  // Les boss et les mini-jeux d'un autre personnage comptent aussi : c'est la main qui se souvient.
  const turn = new Map<string, number>(), gestureOf = new Map(content.microgames.map((m) => [m.id, m.mechanic_type]));
  recent.forEach((id, i) => { const g = gestureOf.get(id); if (g) turn.set(g, i - recent.length); });
  const waited = (m: Microgame) => turn.get(m.mechanic_type) ?? -Infinity;
  const first = (a: Microgame, b: Microgame) => (waited(a) === waited(b) ? recent.indexOf(a.id) - recent.indexOf(b.id) : waited(a) - waited(b));
  while (left.length) {
    const prev = out.at(-1) ?? last, same = age(left[0]!);
    const near = left.filter((m) => age(m) === same), other = near.filter((m) => m.mechanic_type !== prev?.mechanic_type && m.id !== prev?.id);
    const elsewhere = other.filter((m) => m.character_id !== prev?.character_id), among = elsewhere.length ? elsewhere : other;
    // Un peu de hasard parmi ceux qui attendent depuis le plus longtemps : deux parties ne se suivent pas dans le même ordre.
    const next = among.sort(first)[Math.floor(random(rng) * Math.min(4, among.length))] ?? left.find((m) => m.mechanic_type !== prev?.mechanic_type) ?? left.find((m) => m.id !== prev?.id) ?? left[0]!;
    turn.set(next.mechanic_type, out.length);
    out.push(next);
    left.splice(left.indexOf(next), 1);
  }
  if (house) weave(out, house.signature, house.before);
  return out.map((m) => m.id);
}

/** Tire le prochain micro-jeu dans un sac mélangé : tous passent avant qu'un seul revienne. */
export function nextMicrogame(content: Content, rng: Rng, bag: string[], pool: Microgame[], last: string | null, known: string[] = [], recent: string[] = [], house: House | null = null): { mg: Microgame; bag: string[] } {
  let rest = bag.filter((id) => pool.some((m) => m.id === id));
  if (!rest.length) rest = freshBag(content, rng, pool, content.microgames.find((m) => m.id === (last ?? recent.at(-1))) ?? null, known, recent, house);
  return { mg: microgameOf(content, rest[0]!), bag: rest.slice(1) };
}

/** Le défi d'un jour : les gestes font la ronde d'un jour à l'autre, les mêmes pour toute une classe.
 *  Un geste ne revient donc qu'après le tour complet, et avec un autre mini-jeu quand il y en a un. */
export function dailyPool(content: Content, level: Level, day: number, count: number): Microgame[] {
  const pool = playable(content, { kind: "all" }, level), rng = rngFrom(`ronde-${level}`);
  const kinds = shuffle(rng, [...new Set(pool.map((m) => m.mechanic_type))]);
  return Array.from({ length: Math.min(count, kinds.length) }, (_, i) => {
    const at = day * count + i, own = pool.filter((m) => m.mechanic_type === kinds[at % kinds.length]);
    return own[Math.floor(at / kinds.length) % own.length]!;
  });
}

type Tiers = Difficulty["questions"]["tier_from_round"];
/** Tire une question : effort adapté à l'avancée, classe du joueur en priorité, jamais deux fois la même si possible. */
export function nextPreset(content: Content, rng: Rng, mg: Microgame, level: Level, round: number, tiers: Tiers, seen: { used: string[]; exclude?: string[]; tier?: number }): Preset {
  const { level_weights } = content.rules.picker;
  const all = openPresets(content, mg, level);
  const allowed = all.filter((p) => !seen.exclude?.includes(p.id));
  const open = allowed.length ? allowed : all;
  const fresh = open.filter((p) => !seen.used.includes(p.id));
  // Toutes déjà vues : n'importe laquelle, sauf la dernière jouée.
  const latest = seen.used.findLast((id) => open.some((p) => p.id === id));
  const pool = fresh.length || open.length === 1 ? (fresh.length ? fresh : open) : open.filter((p) => p.id !== latest);
  const wanted = pool.filter((p) => (seen.tier === undefined ? round >= tiers[p.tier - 1]! : p.tier === seen.tier));
  return pickWeighted(rng, wanted.length ? wanted : pool, (p) => level_weights[LEVELS.indexOf(level) - LEVELS.indexOf(p.level)]!);
}

/** Tire les questions d'une manche, toutes différentes : une seule, ou plusieurs pour un boss ou une rafale. */
export function drawPresets(content: Content, rng: Rng, mg: Microgame, level: Level, round: number, tiers: Tiers, used: string[], tier?: number): Preset[] {
  const out: Preset[] = [];
  while (out.length < mg.phases) out.push(nextPreset(content, rng, mg, level, round, tiers, { used, exclude: out.map((p) => p.id), tier }));
  return out;
}

/** Mini-jeux qu'un boss peut emprunter à son personnage, pour cette classe : jamais son propre geste. */
export const guestsOf = (content: Content, boss: Microgame, level: Level): Microgame[] =>
  playable(content, { kind: "character", id: boss.character_id }, level).filter((m) => m.mechanic_type !== boss.mechanic_type);

/** Les épreuves surprises d'un boss : des gestes tous différents, d'abord parmi les mini-jeux que le joueur connaît
 *  et qu'il n'a pas déjà faits dans cette partie. */
export function drawGuests(content: Content, rng: Rng, boss: Microgame, level: Level, known: string[], played: string[] = []): Microgame[] {
  // S'il faut revoir un geste de la partie, c'est le plus ancien.
  const past = played.map((id) => microgameOf(content, id).mechanic_type), since = (m: Microgame) => past.lastIndexOf(m.mechanic_type);
  const rank = (m: Microgame) => (!known.includes(m.id) ? 2 : since(m) < 0 ? 0 : 1);
  const pool = shuffle(rng, guestsOf(content, boss, level)).sort((a, b) => rank(a) - rank(b) || since(a) - since(b)), out: Microgame[] = [];
  for (const m of pool) if (out.length < content.rules.boss.guests && !out.some((x) => x.mechanic_type === m.mechanic_type)) out.push(m);
  return shuffle(rng, out);
}

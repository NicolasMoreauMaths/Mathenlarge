// Ce que le joueur a déjà conquis : couronnes par personnage, médailles par mini-jeu, jeu libre ouvert ou non.

import type { Content } from "../content/types.ts";
import type { Profile } from "./profile.ts";

export type Medal = { id: string; microgame_id: string; tokens: number };

const key = (character: string, difficulty: string) => `${character}:${difficulty}`;
export const conquestKey = key;

/** Difficulté la plus haute battue avec ce personnage : 0 (aucune), 1, 2, 3… */
export function crownsOf(content: Content, p: Profile, character: string): number {
  const { difficulties } = content.rules;
  // Les chapitres gagnés avant l'arrivée des difficultés comptent pour la première.
  const best = difficulties.findLastIndex((d) => (p.stats.conquests[key(character, d.id)] ?? 0) > 0) + 1;
  return Math.max(best, p.stats.chapters_won[character] ? 1 : 0);
}

/** Difficultés que l'on peut choisir : la première, puis chacune quand on a battu la précédente.
 *  Sans personnage précis (Mix Tape, jeu libre), il suffit de l'avoir battue une fois avec n'importe qui. */
export function openDifficulties(content: Content, p: Profile, character: string | null): string[] {
  const best = character ? crownsOf(content, p, character) : Math.max(...content.characters.map((c) => crownsOf(content, p, c.id)));
  return content.rules.difficulties.slice(0, best + 1).map((d) => d.id);
}

/** Personnages battus au moins une fois : ce sont eux que l'on invite dans le jeu libre. */
export const beatenCharacters = (content: Content, p: Profile): string[] => content.characters.filter((c) => crownsOf(content, p, c.id) > 0).map((c) => c.id);

/** Médaille d'un mini-jeu dans l'album : 0 (aucune), 1 bronze, 2 argent, 3 or. */
export const medalFor = (content: Content, wins: number): number => content.rules.mastery.filter((m) => wins >= m.wins).length;
export const medalOf = (content: Content, p: Profile, microgame: string): number => medalFor(content, p.stats.microgames[microgame]?.won ?? 0);

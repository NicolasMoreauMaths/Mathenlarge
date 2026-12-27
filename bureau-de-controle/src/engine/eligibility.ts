// Quelles règles et quelles copies concernent ce joueur, ce jour-là ?

import type { Content } from "../content/types.ts";
import { LEVELS } from "../schemas/common.ts";
import type { Level } from "../schemas/common.ts";
import type { Directive, Mix } from "../schemas/directives.ts";
import type { Dossier } from "../schemas/dossiers.ts";
import { rngFromSeed, shuffle } from "./rng.ts";
import type { FaultCode } from "../schemas/fault-codes.ts";

/** Un élève reçoit les copies de son niveau et celles des niveaux inférieurs. */
export const isReachable = (contentLevel: Level, playerLevel: Level): boolean =>
  LEVELS.indexOf(contentLevel) <= LEVELS.indexOf(playerLevel);

/** Mémo d'une règle, avec les phrases ajoutées à partir de ce niveau. */
export const hintsFor = (code: Pick<FaultCode, "short_hint" | "level_hints">, level: Level): string[] =>
  [code.short_hint, ...code.level_hints.filter((x) => isReachable(x.level, level)).map((x) => x.text)];

/** Règles du jour qui ont un sens pour ce niveau : ce sont les motifs proposés à l'élève. */
export function activeCodes(content: Pick<Content, "faultCodes">, directive: Directive, level: Level): string[] {
  return directive.active_fault_codes.filter((c) => content.faultCodes[c]?.levels.some((l) => isReachable(l, level)));
}

/** Au-delà, la fiche d'erreur ne se lit plus d'un coup d'œil. */
const FORM_MAX = 8;
/**
 * Les cases de la fiche pour cette copie : l'erreur et ce que la copie permet de contrôler, puis des règles
 * voisines, puis d'autres tirées du numéro de la copie (toujours les mêmes). L'ordre du carnet est gardé.
 */
export function proposedCodes(content: Pick<Content, "faultCodes">, dossier: Dossier, codes: readonly string[]): string[] {
  if (codes.length <= FORM_MAX) return [...codes];
  const family = new Set(dossier.directive_tags.map((c) => content.faultCodes[c]?.category));
  const rank = (c: string) => (dossier.directive_tags.includes(c) ? 0 : family.has(content.faultCodes[c]?.category) ? 1 : 2);
  const kept = new Set(shuffle(rngFromSeed(dossier.id, "fiche"), [...codes]).sort((a, b) => rank(a) - rank(b)).slice(0, FORM_MAX));
  return codes.filter((c) => kept.has(c));
}

/** Règles qui n'étaient pas actives la veille. */
export function freshCodes(content: Pick<Content, "directives">, directive: Directive): string[] {
  const before = content.directives.find((d) => d.day === directive.day - 1)?.active_fault_codes ?? [];
  return directive.active_fault_codes.filter((c) => !before.includes(c));
}

/**
 * Une copie fautive ne sort que si son erreur est vérifiée ce jour-là (sinon
 * l'élève serait piégé par une règle qu'il ne connaît pas) ; une copie juste
 * sort dès qu'elle permet de contrôler l'une des règles du jour.
 */
export function isCompatible(dossier: Dossier, directive: Directive): boolean {
  const active = directive.active_fault_codes;
  return dossier.is_valid
    ? dossier.directive_tags.some((t) => active.includes(t))
    : active.includes(dossier.fault_code);
}

export function eligibleDossiers(dossiers: Dossier[], directive: Directive, level: Level): { valid: Dossier[]; invalid: Dossier[] } {
  const list = dossiers.filter((d) => isReachable(d.level, level) && isCompatible(d, directive));
  return { valid: list.filter((d) => d.is_valid), invalid: list.filter((d) => !d.is_valid) };
}

/** Nombre de copies valides [min, max] permis dans une pile de `count` copies. */
export function validCountRange(count: number, mix: Mix): [number, number] {
  return [Math.floor(count * mix.min_valid_share), Math.ceil(count * mix.max_valid_share)];
}

/** Même intervalle, réduit à ce que le stock permet ; null si la pile est impossible à composer. */
export function feasibleValidRange(count: number, mix: Mix, valid: number, invalid: number): [number, number] | null {
  const [min, max] = validCountRange(count, mix);
  const low = Math.max(min, count - invalid), high = Math.min(max, valid);
  return low <= high ? [low, high] : null;
}

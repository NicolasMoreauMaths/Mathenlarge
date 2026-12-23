// Quelles copies peuvent tomber quel jour, et y en a-t-il assez ?

import { LEVELS } from "../schemas/common.ts";
import type { Level } from "../schemas/common.ts";
import type { Directive, Mix } from "../schemas/directives.ts";
import type { Dossier } from "../schemas/dossiers.ts";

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

/** Nombre de copies valides [min, max] permis dans une pile de `count` copies. */
export function validCountRange(count: number, mix: Mix): [number, number] {
  return [Math.floor(count * mix.min_valid_share), Math.ceil(count * mix.max_valid_share)];
}

/** Peut-on composer une pile équilibrée avec ce stock ? */
export function canFillPile(count: number, mix: Mix, valid: number, invalid: number): boolean {
  const [min, max] = validCountRange(count, mix);
  return Math.max(min, count - invalid) <= Math.min(max, valid);
}

export type Stock = { valid: number; invalid: number; enough: boolean };
export type DayCoverage = { day: number; dossier_count: number; all: Stock; byLevel: Record<Level, Stock> };

export function dayCoverage(directive: Directive, mix: Mix, dossiers: Dossier[]): DayCoverage {
  const compatible = dossiers.filter((d) => isCompatible(d, directive));
  const stock = (list: Dossier[]): Stock => {
    const valid = list.filter((d) => d.is_valid).length, invalid = list.length - valid;
    return { valid, invalid, enough: canFillPile(directive.dossier_count, mix, valid, invalid) };
  };
  return {
    day: directive.day,
    dossier_count: directive.dossier_count,
    all: stock(compatible),
    byLevel: Object.fromEntries(LEVELS.map((l) => [l, stock(compatible.filter((d) => d.level === l))])) as Record<Level, Stock>,
  };
}

// Stock de copies par jour, pour un élève de chaque niveau.

import { eligibleDossiers, feasibleValidRange } from "../engine/eligibility.ts";
import { LEVELS } from "../schemas/common.ts";
import type { Level } from "../schemas/common.ts";
import type { Directive, Mix } from "../schemas/directives.ts";
import type { Dossier } from "../schemas/dossiers.ts";

export type Stock = { valid: number; invalid: number; enough: boolean };
export type DayCoverage = { day: number; dossier_count: number; byLevel: Record<Level, Stock> };

export function dayCoverage(directive: Directive, mix: Mix, dossiers: Dossier[]): DayCoverage {
  const stock = (level: Level): Stock => {
    const { valid, invalid } = eligibleDossiers(dossiers, directive, level);
    return { valid: valid.length, invalid: invalid.length, enough: feasibleValidRange(directive.dossier_count, mix, valid.length, invalid.length) !== null };
  };
  return {
    day: directive.day,
    dossier_count: directive.dossier_count,
    byLevel: Object.fromEntries(LEVELS.map((l) => [l, stock(l)])) as Record<Level, Stock>,
  };
}

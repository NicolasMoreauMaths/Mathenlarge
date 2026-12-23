// Composition de la pile du jour : reproductible avec la même graine, équilibrée
// entre copies justes et fausses, et variée dans les erreurs.

import type { Content } from "../content/types.ts";
import type { Level } from "../schemas/common.ts";
import type { Directive } from "../schemas/directives.ts";
import type { Dossier } from "../schemas/dossiers.ts";
import { eligibleDossiers, feasibleValidRange, freshCodes } from "./eligibility.ts";
import { nextInt, shuffle } from "./rng.ts";
import type { RngState } from "./rng.ts";

export type PileRequest = {
  content: Pick<Content, "directives" | "dossiers" | "mix">;
  directive: Directive;
  level: Level;
  rng: RngState;
  /** copies déjà vues, de la plus ancienne à la plus récente : elles ressortent en dernier */
  seen?: readonly string[];
};

/** Renvoie les identifiants des copies, dans l'ordre où elles arrivent sur le bureau. */
export function drawPile({ content, directive, level, rng, seen = [] }: PileRequest): string[] {
  const count = directive.dossier_count;
  const { valid, invalid } = eligibleDossiers(content.dossiers, directive, level);
  const range = feasibleValidRange(count, content.mix, valid.length, invalid.length);
  if (!range) throw new Error(`jour ${directive.day}, ${level} : pas assez de copies pour composer la pile`);
  const validCount = nextInt(rng, ...range);

  // jamais vues d'abord (au hasard), puis les plus anciennes
  const age = new Map(seen.map((id, i) => [id, i]));
  const inOrder = (list: Dossier[]) => shuffle(rng, [...list]).sort((a, b) => (age.get(a.id) ?? -1) - (age.get(b.id) ?? -1));

  const chosen = [
    ...inOrder(valid).slice(0, validCount),
    ...spreadByCode(inOrder(invalid), freshCodes(content, directive), count - validCount, rng),
  ];
  return shuffle(rng, chosen.map((d) => d.id));
}

/** Une copie par type d'erreur à tour de rôle, en commençant par les nouvelles règles du jour. */
function spreadByCode(ordered: Dossier[], fresh: string[], count: number, rng: RngState): Dossier[] {
  const codes = shuffle(rng, [...new Set(ordered.map((d) => d.fault_code))])
    .sort((a, b) => Number(fresh.includes(b)) - Number(fresh.includes(a)));
  const queues = codes.map((c) => ordered.filter((d) => d.fault_code === c));
  const out: Dossier[] = [];
  while (out.length < count) for (const q of queues) if (out.length < count && q.length) out.push(q.shift()!);
  return out;
}

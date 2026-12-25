// Carnet des monstres : combien de fois on a croisé et battu chacun. Il se
// remplit combat après combat, même si la partie est abandonnée ensuite.

import type { Content } from "../content/types.ts";
import type { EnemyDef } from "../schemas/enemies.ts";
import type { Tally } from "./progress.ts";

export type FoeRecord = { met: number; beaten: number };
export type Book = Record<string, FoeRecord>;

const page = (book: Book, id: string): FoeRecord => (book[id] ??= { met: 0, beaten: 0 });

/** Un combat commence. Renvoie les monstres vus pour la première fois. */
export function noteMet(book: Book, ids: readonly string[]): string[] {
  const fresh = [...new Set(ids)].filter((id) => !book[id]?.met);
  for (const id of new Set(ids)) page(book, id).met++;
  return fresh;
}

/** Des monstres viennent d'être battus (deux du même comptent double). */
export function noteBeaten(book: Book, ids: readonly string[]): void {
  for (const id of ids) {
    const p = page(book, id);
    p.beaten++;
    p.met = Math.max(1, p.met); // combat commencé avant l'arrivée du carnet
  }
}

/** Les monstres, rangés dans le chapitre où on les croise d'abord ; les plus faibles en premier. */
export function bookChapters(content: Content): { act: number; foes: EnemyDef[] }[] {
  const rank = { normal: 0, elite: 1, boss: 2 };
  const first = new Map<string, number>();
  for (const e of content.encounters) for (const id of e.enemies) first.set(id, Math.min(first.get(id) ?? Infinity, e.act));
  return content.rules.acts.map((a) => ({
    act: a.id,
    foes: Object.values(content.enemies).filter((e) => first.get(e.id) === a.id).sort((x, y) => rank[x.tier] - rank[y.tier]),
  }));
}

/** Monstres différents croisés et battus : pour les succès. */
export function bookTally(book: Book, content: Content): Tally {
  const known = Object.entries(book).filter(([id]) => content.enemies[id]);
  return { foes_met: known.filter(([, r]) => r.met > 0).length, foes_beaten: known.filter(([, r]) => r.beaten > 0).length };
}

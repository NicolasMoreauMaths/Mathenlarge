// Le carnet du défi du jour : un tampon par défi réussi, rangé à sa date.

import type { Content } from "../content/types.ts";
import type { Profile } from "./profile.ts";

export type Stamp = Content["rules"]["stamps"][number];

/** Le tampon mérité avec ce nombre de réussites ; null : pas encore assez. */
export const stampFor = (content: Content, wins: number): Stamp | null => content.rules.stamps.findLast((g) => wins >= g.wins) ?? null;

/** Le tampon d'un jour ; null : pas de défi terminé, ou pas assez de réussites. */
export const stampOf = (content: Content, p: Profile, day: string): Stamp | null => { const d = p.days[day]; return d ? stampFor(content, d.wins) : null; };

/** Défis terminés avant l'arrivée du carnet : leur date est perdue, mais ils comptent chacun pour un tampon simple. */
export const undatedStamps = (p: Profile): number => Math.max(0, p.daily_days - Object.keys(p.days).length);

/** Nombre de tampons de ce niveau ou plus beaux. */
export function stampCount(content: Content, p: Profile, grade: string = content.rules.stamps[0]!.id): number {
  const rank = content.rules.stamps.findIndex((g) => g.id === grade), need = content.rules.stamps[rank]!.wins;
  return Object.values(p.days).filter((d) => d.wins >= need).length + (rank === 0 ? undatedStamps(p) : 0);
}

/** Les semaines d'un mois, du lundi au dimanche : « 2026-12-01 », ou null hors du mois. */
export function monthWeeks(month: string): (string | null)[][] {
  const [y, m] = month.split("-").map(Number) as [number, number], first = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7, days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const cells = Array.from({ length: Math.ceil((first + days) / 7) * 7 }, (_, i) => { const d = i - first + 1; return d >= 1 && d <= days ? `${month}-${String(d).padStart(2, "0")}` : null; });
  return Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));
}

/** Le mois d'à côté : « 2026-12 », 1 → « 2027-01 ». */
export function monthNextTo(month: string, step: number): string {
  const [y, m] = month.split("-").map(Number) as [number, number], d = new Date(Date.UTC(y, m - 1 + step, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

/** Le dessin du jour : le même pour toute la classe, et différent de la veille. */
export function stampArt(content: Content, day: string): string {
  const { arts } = content.scenes.stamps, [y, m, d] = day.split("-").map(Number) as [number, number, number];
  return arts[Math.round(Date.UTC(y, m - 1, d) / 86_400_000) % arts.length]!;
}

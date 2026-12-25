import type { Content } from "../content/types.ts";
import type { Achievement } from "../schemas/achievements.ts";
import { broughtBack, faceCleared, faceKey, isCleared, medalRank } from "./profile.ts";
import type { FaceRef, Profile } from "./profile.ts";

/** Une montée terminée. « full » : partie de la première salle, sans en sortir. */
export type Summary = FaceRef & { full: boolean; assisted: boolean; frames: number; deaths: number; dashes: number };

const under = (best: number | null | undefined, max: number): boolean => best !== null && best !== undefined && best <= max;

export function isEarned(c: Content, p: Profile, a: Achievement, last: Summary | null = null): boolean {
  const q = a.condition, rooms = c.chapters.flatMap((x) => x.faces.flatMap((f) => f.rooms));
  const progress = rooms.map((r) => ({ room: r, at: p.rooms[r.id] }));
  /** Records sans aide, ou la montée qui vient de finir si le succès accepte les aides. */
  const run = (f: FaceRef, key: "frames" | "deaths" | "dashes", max: number) =>
    under(p.faces[faceKey(f)]?.[key], max) || (!!last && last.full && (a.allowed_with_assist || !last.assisted) && faceKey(last) === faceKey(f) && last[key] <= max);
  switch (q.type) {
    case "rooms-cleared": return rooms.filter((r) => isCleared(p, r.id)).length >= q.count;
    case "face-cleared": return faceCleared(c, p, q);
    case "faces-cleared": return c.chapters.filter((x) => faceCleared(c, p, { chapter: x.id, face: q.face })).length >= q.count;
    case "face-under-deaths": return run(q, "deaths", q.max_deaths);
    case "face-under-time": return run(q, "frames", q.seconds * 60);
    case "face-under-dashes": return run(q, "dashes", q.max_dashes);
    case "total-deaths": return p.totals.deaths >= q.count;
    case "room-cleared-after-deaths": return progress.some((x) => (x.at?.tenacity ?? 0) >= q.count);
    case "room-without-dash": return p.rooms[q.room]?.no_dash === true;
    case "medals": return progress.filter((x) => medalRank(x.at?.medal ?? null) >= medalRank(q.medal)).length >= q.count;
    case "collectibles": return broughtBack(c, p).filter((b) => q.kind === "any" || b.kind === q.kind).length >= q.count;
    case "collectible": return p.collectibles.includes(q.id);
    case "mechanic-streak": return (p.streaks[q.mechanic]?.best ?? 0) >= q.count;
    // Une salle qui n'a qu'un tirage ne prouve rien.
    case "all-variants": return progress.filter((x) => x.room.variants.length > 1 && x.at?.mastered).length >= q.rooms;
  }
}

/** Ajoute les succès qui viennent de tomber et les renvoie. Un succès obtenu ne se perd jamais. */
export function award(c: Content, p: Profile, last: Summary | null = null): Achievement[] {
  const fresh = c.achievements.filter((a) => !p.achievements.includes(a.id) && isEarned(c, p, a, last));
  p.achievements.push(...fresh.map((a) => a.id));
  return fresh;
}

/** Pour mlXpAteliers.crediter("summit-sigma", …) : chaque succès obtenu et l'XP qu'il vaut sur le site. */
export const siteXp = (c: Content, p: Profile): Record<string, number> => Object.fromEntries(c.achievements.filter((a) => p.achievements.includes(a.id)).map((a) => [a.id, a.site_xp]));

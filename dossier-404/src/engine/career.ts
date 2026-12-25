// La carrière du joueur : ses points, son grade, et le bureau où s'installent les souvenirs de ses enquêtes.
import type { Career, Souvenir } from "../schemas/career.ts";
import type { Case, Plan } from "../schemas/case.ts";
import type { RoomObject } from "../schemas/room.ts";
import type { Progress } from "../schemas/save.ts";
import { onWall } from "../schemas/room.ts";
import { bestRank } from "./progress.ts";

type Rank = Career["ranks"][number];
export type Standing = { points: number; rank: Rank; index: number; /** null au dernier grade */ next: Rank | null };

export function standing(career: Career, p: Progress, cases: Case[]): Standing {
  const points = cases.filter((c) => bestRank(p, c.id)).reduce((n, c) => n + career.points[c.format], 0);
  const index = career.ranks.findLastIndex((r) => points >= r.points);
  return { points, rank: career.ranks[index]!, index, next: career.ranks[index + 1] ?? null };
}

export type OfficeThing = { kind: "souvenir" | "box"; souvenir: Souvenir } | { kind: "style" } | { kind: "furniture" };
export type Office = { plan: Plan; things: Map<string, OfficeThing>; earned: number; styles: { style: Career["office"]["styles"][number]; open: boolean; chosen: boolean }[] };

/** Le bureau tel qu'il est aujourd'hui : un souvenir par enquête résolue, un carton vide à la place des autres */
export function office(career: Career, p: Progress, cases: Case[]): Office {
  const { room, souvenirs, box, styles, player_start, style_object_id } = career.office, { points } = standing(career, p, cases);
  const chosen = styles.find((s) => s.id === p.office_style && points >= s.points) ?? styles[0]!;
  const things = new Map<string, OfficeThing>(room.objects.map((o) => [o.id, { kind: o.id === style_object_id ? "style" : "furniture" }]));
  const extra: RoomObject[] = [];
  for (const s of souvenirs) {
    const won = bestRank(p, s.case_id) !== null, id = "souvenir_" + s.case_id;
    if (!won && onWall(s.kind)) continue; // un mur vide ne porte pas de carton
    things.set(id, { kind: won ? "souvenir" : "box", souvenir: s });
    extra.push({ id, name: s.name, kind: won ? s.kind : box, x: s.x, y: s.y, w: s.w, h: s.h, solid: !onWall(s.kind), description: s.text });
  }
  return {
    plan: { rooms: [{ ...room, look: chosen.look, objects: [...room.objects, ...extra] }], suspects: [], player_start: { room_id: room.id, ...player_start }, ambience: { music_mood: "velvet", weather: "none", mood: "cozy", sounds: room.sounds ?? ["clock"] } },
    things, earned: souvenirs.filter((s) => bestRank(p, s.case_id)).length,
    styles: styles.map((style) => ({ style, open: points >= style.points, chosen: style === chosen })),
  };
}

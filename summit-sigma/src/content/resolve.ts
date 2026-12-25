import type { Room, Variant } from "../schemas/chapters.ts";
import { Entity } from "../schemas/entities.ts";

/** La salle telle qu'elle est jouée avec ce tirage : une copie, objets remplacés. */
export function applyVariant(room: Room, variant: Variant): Room {
  return {
    ...room,
    entities: room.entities.map((e) => {
      const change = variant.set[e.id];
      return change ? Entity.parse({ ...e, ...change, id: e.id, kind: e.kind }) : e;
    }),
    points: variant.points ?? room.points,
    vectors: variant.vectors ?? room.vectors,
    mirror: variant.mirror ?? room.mirror,
    pulse: variant.pulse ?? room.pulse,
    charge_start: variant.charge_start ?? room.charge_start,
  };
}

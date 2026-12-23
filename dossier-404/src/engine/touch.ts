import type { RoomObject } from "../schemas/room.ts";

/** Ce que font les objets quand on les examine plusieurs fois. Rien n'est enregistré : tout est remis en place à la prochaine visite. */
export class Touches {
  readonly #times = new Map<string, number>();
  /** Le texte à lire cette fois-ci : la description, puis la suite, puis on recommence */
  touch(o: RoomObject): string {
    const n = this.#times.get(o.id) ?? 0, texts = [o.description, ...(o.reaction?.more ?? [])];
    this.#times.set(o.id, n + 1);
    return texts[n % texts.length]!;
  }
  /** Une lampe touchée un nombre impair de fois est éteinte */
  isOff(o: RoomObject): boolean { return o.reaction?.move === "toggle" && (this.#times.get(o.id) ?? 0) % 2 === 1; }
}

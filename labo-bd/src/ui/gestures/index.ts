// Un geste d'enquête, une façon de l'afficher.
import type { GestureType } from "../../schemas/index.ts";
import { crank, decode, grille, safe, tune } from "./dials.ts";
import type { GestureView } from "./kit.ts";
import { balance, cable, catchIt, drawers, gears, lights, pipes, shake, simon } from "./machines.ts";
import { assemble, compare, dots, jigsaw, match, tally } from "./pieces.ts";
import { lamp, magnify, trace, wipe } from "./surface.ts";

export type PlayedGesture = Exclude<GestureType, "inspect" | "flip">;
/** « inspect » se lit, « flip » retourne l'objet entier : les autres se jouent dans la zone de l'objet. */
export const GESTURES: { [T in PlayedGesture]: GestureView<T> } = { lamp, wipe, magnify, trace, assemble, jigsaw, match, dots, tally, compare, decode, tune, safe, crank, grille, cable, gears, pipes, lights, balance, drawers, simon, shake, catch: catchIt };
/** Gestes où le texte caché apparaît dans la zone de jeu elle-même. */
export const SHOWS_TEXT: ReadonlySet<GestureType> = new Set(["lamp", "wipe", "jigsaw", "assemble", "decode"]);

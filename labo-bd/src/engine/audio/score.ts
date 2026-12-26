// Lecture des partitions de audio.json : des motifs de notes vers des évènements datés.
// Aucun son ici, seulement des nombres : tout se teste sans navigateur.

import { DRUMS, ROLES } from "../../schemas/audio.ts";
import type { Jingle, Theme } from "../../schemas/audio.ts";

/** Note prête à jouer : fréquence, pas de départ, longueur en pas. */
export type Note = { hz: number; step: number; steps: number };

const SEMITONES: Record<string, number> = { C: 0, "C#": 1, D: 2, "D#": 3, E: 4, F: 5, "F#": 6, G: 7, "G#": 8, A: 9, "A#": 10, B: 11 };

/** « A4 » → 440 Hz (tempérament égal). */
export function noteHz(name: string): number {
  const m = /^([A-G]#?)([1-7])$/.exec(name);
  const semi = m && SEMITONES[m[1]!];
  if (!m || semi === undefined || semi === null) throw new Error(`note inconnue « ${name} »`);
  return 440 * 2 ** ((semi - 9) / 12 + Number(m[2]) - 4);
}

export const stepsOf = (pattern: string): string[] => pattern.trim().split(" ");

/** « C4 - . » → une note de deux pas puis un silence. « C4+E4 » → deux notes ensemble. */
export function readPattern(pattern: string): Note[] {
  const notes: Note[] = [];
  let held: Note[] = [];
  stepsOf(pattern).forEach((word, step) => {
    if (word === "-") { for (const n of held) n.steps++; return; }
    held = word === "." ? [] : word.split("+").map((name) => ({ hz: noteHz(name), step, steps: 1 }));
    notes.push(...held);
  });
  return notes;
}

export const secondsPerStep = (piece: Pick<Theme | Jingle, "bpm" | "steps_per_beat">, pace = 1): number => 60 / (piece.bpm * pace) / piece.steps_per_beat;

type Role = (typeof ROLES)[number];
type Drum = (typeof DRUMS)[number];
export type Loop = { length: number; voices: Record<Role, Map<number, Note[]>>; drums: Record<Drum, string> };

function byStep(pattern: string): Map<number, Note[]> {
  const out = new Map<number, Note[]>();
  for (const n of readPattern(pattern)) out.set(n.step, [...(out.get(n.step) ?? []), n]);
  return out;
}

/** Une boucle indexée par pas. Les voix d'un morceau ont toutes la même longueur (vérifié par audio-check.ts). */
export function readLoop(t: Theme): Loop {
  const { gain: _, ...drums } = t.drums;
  return { length: stepsOf(t.voices.lead.notes).length, voices: Object.fromEntries(ROLES.map((r) => [r, byStep(t.voices[r].notes)])) as Loop["voices"], drums };
}

export const jingleSeconds = (j: Jingle): number =>
  Math.max(stepsOf(j.lead).length, j.harmony ? stepsOf(j.harmony).length : 0) * secondsPerStep(j) + j.timbre.release;

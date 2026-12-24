// Lecture des partitions de audio.json : des motifs de notes vers des évènements datés.
// Aucun son ici, seulement des nombres : tout se teste sans navigateur.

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

/** « C4 - . » → une note de deux pas puis un silence. */
export function readPattern(pattern: string): Note[] {
  const notes: Note[] = [];
  let held: Note | null = null;
  stepsOf(pattern).forEach((word, step) => {
    if (word === "-") { if (held) held.steps++; return; }
    held = word === "." ? null : { hz: noteHz(word), step, steps: 1 };
    if (held) notes.push(held);
  });
  return notes;
}

export const secondsPerStep = (piece: Pick<Theme | Jingle, "bpm" | "steps_per_beat">, pace = 1): number => 60 / (piece.bpm * pace) / piece.steps_per_beat;

export type Loop = { length: number; lead: Map<number, Note>; bass: Map<number, Note>; kick: string; snare: string; hat: string };

const byStep = (pattern: string) => new Map(readPattern(pattern).map((n) => [n.step, n]));

/** Une boucle indexée par pas. La plus longue voix donne la longueur ; les autres se répètent. */
export function readLoop(t: Theme): Loop {
  return {
    length: Math.max(stepsOf(t.lead).length, stepsOf(t.bass).length, t.drums.kick.length, t.drums.snare.length, t.drums.hat.length),
    lead: byStep(t.lead), bass: byStep(t.bass), kick: t.drums.kick, snare: t.drums.snare, hat: t.drums.hat,
  };
}

export const jingleSeconds = (j: Jingle): number =>
  Math.max(stepsOf(j.lead).length, j.harmony ? stepsOf(j.harmony).length : 0) * secondsPerStep(j) + j.timbre.release;

// Lecture des partitions : une mesure écrite en degrés de la gamme devient des notes datées.
// Aucun son ici, seulement des nombres : tout se vérifie sans navigateur.

import { DRUMS, SCALES, STEPS, STEPS_PER_BEAT } from "../../schemas/audio.ts";
import type { AudioFile, Drum, Layer, Score, Track } from "../../schemas/audio.ts";

/** Note prête à jouer : hauteur (69 = la à 440 Hz), longueur en pas. */
export type Note = { layer: Exclude<Layer, "drums">; instrument: string; midi: number; steps: number };
export type Hit = { drum: Drum; soft: boolean };

export const midiHz = (midi: number): number => 440 * 2 ** ((midi - 69) / 12);
/** Degré de la gamme en demi-tons ; il peut dépasser l'octave dans les deux sens. */
export function degree(scale: Score["scale"], d: number): number {
  const s = SCALES[scale], n = s.length, i = ((d % n) + n) % n;
  return s[i]! + 12 * ((d - i) / n);
}
export const secondsPerStep = (score: Pick<Score, "beat_frames">, speed = 1): number => score.beat_frames / 60 / STEPS_PER_BEAT / speed;

/** Couches entendues dans une salle : quatre au départ de la face (batterie, basse, mélodie…), toutes avant le dernier tiers. */
export function layersAt(all: Layer[], index: number, rooms: number): Layer[] {
  const part = rooms > 1 ? Math.min(1, index / ((rooms - 1) * 0.65)) : 1;
  return all.slice(0, 4 + Math.floor((all.length - 4) * part + 1e-9));
}

/** Ce qui commence à ce pas, compté depuis le début du morceau. */
export function at(track: Track, score: Score, step: number, layers: Layer[], face: "a" | "b"): { notes: Note[]; hits: Hit[] } {
  const bar = Math.floor(step / STEPS), i = step % STEPS, chord = track.progression[bar % track.progression.length]!, shift = face === "b" ? track.face_b.transpose : 0;
  const notes: Note[] = [], hits: Hit[] = [];
  for (const layer of layers) {
    if (layer === "drums") {
      const kit = face === "b" ? track.face_b.drums : track.drums;
      for (const d of DRUMS) { const c = kit[d][bar % kit[d].length]![i]; if (c !== ".") hits.push({ drum: d, soft: c === "o" }); }
      continue;
    }
    const v = track.voices[layer];
    if (!v) continue;
    const words = v.bars[bar % v.bars.length]!.split(" "), word = words[i]!;
    if (word === "." || word === "-") continue;
    let steps = 1;
    while (words[i + steps] === "-") steps++;
    for (const d of word.split("+")) notes.push({ layer, instrument: v.instrument, midi: score.root_midi + shift + 12 * v.octave + degree(score.scale, chord + Number(d)), steps });
  }
  return { notes, hits };
}
export const trackOf = (file: AudioFile, id: string): Track => { const t = file.tracks.find((x) => x.id === id); if (!t) throw new Error(`morceau inconnu « ${id} »`); return t; };

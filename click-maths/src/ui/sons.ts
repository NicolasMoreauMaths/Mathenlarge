// Les sons sont fabriqués par le navigateur, à partir des notes de sons.json.
import { P, contenu } from "./contexte.ts";

const S = contenu.sons;
let audio: AudioContext | null = null;

function jouer(timbre: OscillatorType, regler: (son: OscillatorNode, volume: GainNode, debut: number) => number): void {
  if (!P.s.snd) return;
  try {
    audio ??= new AudioContext();
    if (audio.state === "suspended") void audio.resume();
    const son = audio.createOscillator(), volume = audio.createGain(), debut = audio.currentTime;
    son.type = timbre;
    son.connect(volume); volume.connect(audio.destination);
    const fin = regler(son, volume, debut);
    son.start(debut); son.stop(fin);
  } catch { /* navigateur sans son */ }
}
export function note(nom: keyof typeof S.notes): void {
  jouer(S.note.timbre, (son, volume, debut) => {
    son.frequency.value = S.notes[nom];
    volume.gain.setValueAtTime(S.note.volume, debut); volume.gain.exponentialRampToValueAtTime(0.001, debut + S.note.duree);
    return debut + S.note.duree + 0.02;
  });
}
let dernier = 0, rang = 0;
/** Le clic : court et doux, un peu plus aigu quand on enchaîne vite */
export function clic(): void {
  const c = S.clic;
  jouer(c.timbre, (son, volume, debut) => {
    rang = debut - dernier < c.enchainement ? Math.min(rang + 1, c.paliers) : 0;
    dernier = debut;
    const f = c.frequence * 2 ** (rang / c.paliersParOctave);
    son.frequency.setValueAtTime(f, debut); son.frequency.exponentialRampToValueAtTime(f * 1.5, debut + 0.05);
    volume.gain.setValueAtTime(0.0001, debut); volume.gain.exponentialRampToValueAtTime(c.volume, debut + 0.004); volume.gain.exponentialRampToValueAtTime(0.0001, debut + c.duree);
    return debut + c.duree + 0.01;
  });
}

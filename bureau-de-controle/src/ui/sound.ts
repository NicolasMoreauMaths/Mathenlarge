// Bruitages et musiques, fabriqués par le navigateur : aucun fichier son, donc
// rien à télécharger. Sans Web Audio, le jeu reste simplement silencieux.

import type { Settings } from "../schemas/save.ts";

/** Une couche de son : une note (f, éventuellement glissée vers to) ou un souffle filtré autour de `noise`. */
export type Layer = { at?: number; d: number; g: number; to?: number } & ({ wave: OscillatorType; f: number } | { noise: number; q?: number });
const chime = (list: number[], gap: number, d: number, g: number, wave: OscillatorType = "triangle"): Layer[] => list.map((f, i) => ({ wave, f, at: i * gap, d, g }));

export const SOUNDS = {
  click: [{ noise: 2600, q: 2, d: .03, g: .35 }, { wave: "triangle", f: 420, to: 300, d: .04, g: .14 }],
  toggle: [{ wave: "triangle", f: 520, to: 700, d: .06, g: .2 }],
  paper: [{ noise: 1800, to: 4200, q: .7, d: .2, g: .22 }, { noise: 3200, to: 1500, q: .8, at: .13, d: .13, g: .14 }],
  page: [{ noise: 900, to: 3800, q: .6, d: .3, g: .3 }],
  pen: [{ noise: 3400, to: 2300, q: 3, d: .15, g: .3 }],
  /** le tampon : un choc sourd, puis le bois qui répond */
  stamp: [{ wave: "sine", f: 150, to: 46, d: .2, g: .7 }, { noise: 420, to: 160, q: .7, d: .1, g: .6 }, { wave: "triangle", f: 310, to: 190, at: .015, d: .06, g: .25 }],
  oops: [{ wave: "triangle", f: 200, to: 150, d: .14, g: .4 }, { wave: "triangle", f: 170, to: 120, at: .12, d: .16, g: .35 }],
  right: chime([659, 880], .09, .22, .3),
  bonus: chime([659, 880, 1175], .08, .26, .28),
  wrong: [{ wave: "triangle", f: 262, to: 233, d: .22, g: .34 }, { wave: "triangle", f: 196, to: 165, at: .17, d: .34, g: .34 }],
  bell: [{ wave: "sine", f: 1568, d: .7, g: .26 }, { wave: "sine", f: 4180, d: .22, g: .07 }],
  coin: [{ wave: "square", f: 988, d: .06, g: .09 }, { wave: "square", f: 1319, at: .06, d: .22, g: .09 }],
  pay: [{ noise: 2200, q: 1.4, d: .06, g: .4 }, { noise: 1500, q: 1.4, at: .09, d: .06, g: .4 }, { wave: "sine", f: 2093, at: .2, d: .6, g: .2 }, { wave: "sine", f: 2637, at: .2, d: .5, g: .12 }],
  print: Array.from({ length: 9 }, (_, i): Layer => ({ noise: i % 3 ? 2400 : 1500, q: 4, at: i * .075, d: .05, g: .28 })),
  tick: [{ noise: 3000, q: 6, d: .025, g: .5 }, { wave: "square", f: 1100, d: .015, g: .06 }],
  door: [{ wave: "sawtooth", f: 90, to: 140, d: .28, g: .06 }, { wave: "sine", f: 95, to: 50, at: .3, d: .18, g: .7 }, { noise: 300, at: .3, d: .08, g: .5 }],
  build: [0, .17, .34].flatMap((at): Layer[] => [{ wave: "square", f: 620, to: 560, at, d: .05, g: .09 }, { noise: 1900, q: 3, at, d: .05, g: .4 }]),
  trophy: [...chime([523, 659, 784], .1, .2, .26), { wave: "triangle", f: 1047, at: .3, d: .6, g: .3 }, { wave: "sine", f: 1319, at: .3, d: .6, g: .14 }],
  whistle: [{ wave: "sine", f: 740, to: 760, d: .7, g: .16 }, { wave: "sine", f: 932, to: 950, d: .7, g: .14 }, { noise: 1200, q: .6, d: .7, g: .08 }],
  mystery: chime([311, 370, 294], .16, .4, .24, "sine"),
  shutter: Array.from({ length: 7 }, (_, i): Layer => ({ noise: 700 + i * 90, q: 2, at: i * .09, d: .06, g: .32 })),
} satisfies Record<string, Layer[]>;
export type SoundName = keyof typeof SOUNDS;

let hiss: AudioBuffer | null = null;
function noiseBuffer(ctx: BaseAudioContext): AudioBuffer {
  if (hiss?.sampleRate === ctx.sampleRate) return hiss;
  hiss = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = hiss.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return hiss;
}

/** Programme un son dans n'importe quel contexte audio (en direct, ou hors ligne pour les essais). */
export function schedule(ctx: BaseAudioContext, out: AudioNode, layers: readonly Layer[], when: number, volume = 1): void {
  for (const l of layers) {
    const t = when + (l.at ?? 0), gain = ctx.createGain();
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(l.g * volume, t + Math.min(.008, l.d / 4));
    gain.gain.exponentialRampToValueAtTime(.0001, t + l.d);
    gain.connect(out);
    if ("wave" in l) {
      const o = ctx.createOscillator();
      o.type = l.wave;
      o.frequency.setValueAtTime(l.f, t);
      if (l.to) o.frequency.exponentialRampToValueAtTime(l.to, t + l.d);
      o.connect(gain);
      o.start(t); o.stop(t + l.d + .02);
    } else {
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter();
      s.buffer = noiseBuffer(ctx); s.loop = true;
      f.type = "bandpass"; f.Q.value = l.q ?? 1;
      f.frequency.setValueAtTime(l.noise, t);
      if (l.to) f.frequency.exponentialRampToValueAtTime(l.to, t + l.d);
      s.connect(f).connect(gain);
      s.start(t, Math.random()); s.stop(t + l.d + .02);
    }
  }
}

// ── musiques : une ligne par instrument, une case par croche ──
type Tune = { bpm: number; tracks: { wave: OscillatorType; g: number; d: number; notes: string }[] };
const SEMITONES: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export function pitch(note: string): number {
  const [, letter, sharp, octave] = /^([A-G])(#?)(\d)$/.exec(note)!;
  return 440 * 2 ** ((SEMITONES[letter!]! + (sharp ? 1 : 0) - 9) / 12 + Number(octave) - 4);
}
const oompah = (bars: [string, string, string][]) => ({
  bass: bars.map(([a, b]) => `${a} . . . ${b} . . .`).join(" "),
  chords: bars.map(([, , c]) => `. . ${c} . . . ${c} .`).join(" "),
});
const am = "A3+C4+E4", dm = "A3+D4+F4", e7 = "G#3+B3+E4", f = "A3+C4+F4", c = "G3+C4+E4", g = "G3+B3+D4";
const minor = oompah([["A2", "E2", am], ["D3", "A2", dm], ["E2", "B2", e7], ["A2", "E2", am], ["F2", "C3", f], ["C3", "G2", c], ["E2", "B2", e7], ["A2", "E2", am]]);
const major = oompah([["C3", "G2", c], ["F2", "C3", f], ["G2", "D3", g], ["C3", "G2", c], ["A2", "E2", am], ["F2", "C3", f], ["G2", "D3", g], ["C3", "G2", c]]);
const arp = (list: string[][]) => list.map((x) => x.join(" ")).join(" ");
const cradle = [["C3", "G3", "E4", "G3", "C4", "G3"], ["A2", "E3", "C4", "E3", "A3", "E3"], ["F2", "C3", "A3", "C3", "F3", "C3"], ["G2", "D3", "B3", "D3", "G3", "D3"]];
export const TUNES = {
  title: { bpm: 100, tracks: [
    { wave: "triangle", g: .34, d: .32, notes: minor.bass }, { wave: "triangle", g: .09, d: .14, notes: minor.chords },
    { wave: "square", g: .06, d: .3, notes: "E4 . A4 B4 C5 . B4 A4 D5 . . C5 A4 . . . B4 . . A4 G#4 . B4 . A4 . . . E4 . . . F4 . A4 C5 F5 . E5 D5 E5 . . D5 C5 . . . B4 . C5 B4 A4 . G#4 . A4 . . . . . . ." },
  ] },
  home: { bpm: 66, tracks: [
    { wave: "sine", g: .2, d: .8, notes: arp([...cradle, ...cradle]) },
    { wave: "triangle", g: .13, d: 1.1, notes: "E5 . . D5 . . C5 . . . . . A4 . . C5 . . B4 . . . . . E5 . . G5 . . E5 . . C5 . . A4 . . B4 . . C5 . . . . ." },
  ] },
  end: { bpm: 112, tracks: [
    { wave: "triangle", g: .34, d: .32, notes: major.bass }, { wave: "triangle", g: .09, d: .14, notes: major.chords },
    { wave: "square", g: .06, d: .3, notes: "G4 . C5 D5 E5 . D5 C5 F5 . . E5 C5 . . . D5 . . C5 B4 . D5 . C5 . . . G4 . . . E5 . C5 E5 A5 . G5 E5 F5 . . E5 D5 . . . G5 . F5 E5 D5 . B4 . C5 . . . . . . ." },
  ] },
} satisfies Record<string, Tune>;
/** « office » : pas de mélodie pendant les calculs, juste la rumeur du hall. */
export type Mood = keyof typeof TUNES | "office" | "none";

/** Notes d'une musique à la case `step` (elle tourne en boucle). */
export function notesAt(tune: Tune, step: number): Layer[] {
  return tune.tracks.flatMap((t) => {
    const cells = t.notes.split(" "), cell = cells[step % cells.length]!;
    return cell === "." ? [] : cell.split("+").map((n): Layer => ({ wave: t.wave, f: pitch(n), d: t.d, g: t.g }));
  });
}

class Sound {
  private ctx: AudioContext | null = null;
  private out: { effects: GainNode; music: GainNode } | null = null;
  private settings: Settings | null = null;
  private mood: Mood = "none";
  private step = 0;
  private next = 0;
  private rumble: { stop: () => void } | null = null;

  /** Souvent, les navigateurs n'autorisent le son qu'après un premier geste : tout commence là. */
  listen(): void {
    const wake = () => {
      try { if (this.ctx) void this.ctx.resume(); else this.open(); } catch { /* pas d'audio ici : tant pis */ }
    };
    for (const type of ["pointerdown", "keydown"]) window.addEventListener(type, wake, { capture: true, once: true });
    // Ou dès l'ouverture, si le navigateur le permet (../son-au-lancement.js)
    (window as { mlSonAuLancement?: (demarrer: () => void) => void }).mlSonAuLancement?.(wake);
    document.addEventListener("visibilitychange", () => { if (this.ctx) void (document.hidden ? this.ctx.suspend() : this.ctx.resume()).catch(() => {}); });
    setInterval(() => this.pump(), 60);
  }

  private open(): void {
    const ctx = new AudioContext(), guard = ctx.createDynamicsCompressor();
    guard.connect(ctx.destination);
    const line = () => { const n = ctx.createGain(); n.connect(guard); return n; };
    this.ctx = ctx;
    this.out = { effects: line(), music: line() };
    if (this.settings) this.configure(this.settings);
    const mood = this.mood;
    this.mood = "none";
    this.play(mood);
  }

  configure(s: Settings): void {
    this.settings = s;
    if (!this.ctx || !this.out) return;
    const level = (percent: number) => (s.muted ? 0 : (percent / 100) ** 1.6);
    this.out.effects.gain.setTargetAtTime(level(s.effects), this.ctx.currentTime, .03);
    this.out.music.gain.setTargetAtTime(level(s.music), this.ctx.currentTime, .15);
  }

  effect(name: SoundName, delay = 0): void {
    if (this.ctx?.state === "running" && this.out && !this.settings?.muted) schedule(this.ctx, this.out.effects, SOUNDS[name], this.ctx.currentTime + delay);
  }

  /** Une petite voix sans paroles, toujours la même pour un même visiteur. */
  voice(name: string, head: "human" | "robot" | "cat" | "alien", text: string): void {
    if (!this.settings?.voices || this.ctx?.state !== "running" || !this.out || this.settings.muted) return;
    const seed = [...name].reduce((n, x) => (n * 31 + x.charCodeAt(0)) % 997, 7), base = 150 + (seed % 17) * 13;
    if (head === "cat") { schedule(this.ctx, this.out.effects, [{ wave: "triangle", f: 520, to: 860, d: .16, g: .22 }, { wave: "triangle", f: 860, to: 430, at: .14, d: .34, g: .22 }], this.ctx.currentTime + .1); return; }
    const count = Math.min(11, 3 + Math.floor(text.length / 8));
    const layers = Array.from({ length: count }, (_, i): Layer => {
      const wobble = 1 + (((seed + i * 53) % 9) - 4) * .045;
      return head === "robot" ? { wave: "square", f: base * 1.6 * (i % 2 ? 1.25 : 1), at: i * .09, d: .06, g: .07 }
        : head === "alien" ? { wave: "sine", f: base * 2.4 * wobble, to: base * 3 * wobble, at: i * .1, d: .09, g: .2 }
          : { wave: "triangle", f: base * wobble, to: base * wobble * .92, at: i * .082, d: .075, g: .24 };
    });
    schedule(this.ctx, this.out.effects, layers, this.ctx.currentTime + .08);
  }

  play(mood: Mood): void {
    if (mood === this.mood) return;
    this.mood = mood;
    this.step = 0;
    this.rumble?.stop();
    this.rumble = null;
    if (!this.ctx || !this.out) return;
    this.next = this.ctx.currentTime + .35;
    if (mood === "office") {
      const s = this.ctx.createBufferSource(), low = this.ctx.createBiquadFilter(), n = this.ctx.createGain();
      s.buffer = noiseBuffer(this.ctx); s.loop = true;
      low.type = "lowpass"; low.frequency.value = 260;
      n.gain.value = .1;
      s.connect(low).connect(n).connect(this.out.music);
      s.start();
      this.rumble = { stop: () => { s.stop(); n.disconnect(); } };
    }
  }

  private pump(): void {
    if (this.ctx?.state !== "running" || !this.out || this.mood === "none") return;
    const now = this.ctx.currentTime;
    if (this.mood === "office") {
      // de temps en temps, une machine à écrire au loin
      if (now < this.next) return;
      this.next = now + 4 + Math.random() * 7;
      schedule(this.ctx, this.out.music, Array.from({ length: 4 + Math.floor(Math.random() * 6) }, (_, i): Layer => ({ noise: 1700 + Math.random() * 900, q: 5, at: i * (.1 + Math.random() * .04), d: .04, g: .3 })), now);
      return;
    }
    if (this.next < now - .5) this.next = now + .1;
    const tune = TUNES[this.mood], beat = 30 / tune.bpm;
    for (; this.next < now + .2; this.next += beat) schedule(this.ctx, this.out.music, notesAt(tune, this.step++), this.next);
  }
}
export const sound = new Sound();

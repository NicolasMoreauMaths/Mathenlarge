// Les sons du jeu : des bruitages enregistrés, le hall au loin, la radio du
// poste et la musique des menus (dossier sons/, voir sons/credits.txt). Quelques
// petits sons d'interface restent fabriqués par le navigateur. Sans Web Audio,
// le jeu reste simplement silencieux.

import type { Settings } from "../schemas/save.ts";
import type { Voice } from "../schemas/visitors.ts";

/** Les enregistrements : sons/<nom>.mp3 */
const RECORDED = [
  "imprime", "arrache", "signe", "point", "coche-1", "coche-2", "surligne", "bouchon", "tampon-valide", "tampon-refuse", "tampon-prend", "tampon-pose",
  "glisse", "rend", "fiche", "ticket", "agrafe", "punaise", "pas-1", "pas-2", "pas-3", "pas-4", "sonnette", "non", "interrupteur", "cran", "recherche",
  "grue", "piece", "lampes", "bilan-3", "bilan-2", "bilan-0",
] as const;
export type RecordedName = (typeof RECORDED)[number];

/** Les stations de la radio : sons/radio-<id>.mp3 */
export const STATIONS = [
  { id: "bossa", name: "Guichet FM", mhz: 88.4, genre: "bossa nova" }, { id: "ragtime", name: "Piano 1900", mhz: 91.8, genre: "ragtime" },
  { id: "swing", name: "Swing 95", mhz: 95.2, genre: "électro-swing" }, { id: "tango", name: "Radio Tango", mhz: 98.9, genre: "tango" },
  { id: "funk", name: "Funk 102", mhz: 102.5, genre: "funk" }, { id: "lofi", name: "Café Lofi", mhz: 106.1, genre: "lofi" },
] as const;
export type Track = (typeof STATIONS)[number]["id"];

/** Le tempo de chaque morceau, et le premier temps, en secondes. */
const BEAT: Record<Track, [bpm: number, first: number]> = { lofi: [95, 0.039], bossa: [140.32, 0.029], funk: [112.25, 0.033], ragtime: [103.03, 0.042], swing: [140, 0.253], tango: [121.02, 0.051] };

/** Où l'on est : au poste, on entend la radio ; ailleurs, un morceau choisi pour l'écran. */
export type Mood = "title" | "home" | "end" | "office" | "none";
const MUSIC: Record<"title" | "home" | "end", Track> = { title: "swing", home: "bossa", end: "ragtime" };

/** Une couche de son : une note (f, éventuellement glissée vers to) ou un souffle filtré autour de `noise`. */
export type Layer = { at?: number; d: number; g: number; to?: number } & ({ wave: OscillatorType; f: number } | { noise: number; q?: number });
const chime = (list: number[], gap: number, d: number, g: number, wave: OscillatorType = "triangle"): Layer[] => list.map((f, i) => ({ wave, f, at: i * gap, d, g }));

export const SOUNDS = {
  click: [{ noise: 2600, q: 2, d: .03, g: .35 }, { wave: "triangle", f: 420, to: 300, d: .04, g: .14 }],
  right: chime([659, 880], .09, .22, .3),
  bonus: chime([659, 880, 1175], .08, .26, .28),
  toggle: [{ wave: "triangle", f: 520, to: 700, d: .06, g: .2 }],
  coin: [{ wave: "square", f: 988, d: .06, g: .09 }, { wave: "square", f: 1319, at: .06, d: .22, g: .09 }],
  pay: [{ noise: 2200, q: 1.4, d: .06, g: .4 }, { noise: 1500, q: 1.4, at: .09, d: .06, g: .4 }, { wave: "sine", f: 2093, at: .2, d: .6, g: .2 }, { wave: "sine", f: 2637, at: .2, d: .5, g: .12 }],
  tick: [{ noise: 3000, q: 6, d: .025, g: .5 }, { wave: "square", f: 1100, d: .015, g: .06 }],
  door: [{ wave: "sawtooth", f: 90, to: 140, d: .28, g: .06 }, { wave: "sine", f: 95, to: 50, at: .3, d: .18, g: .7 }, { noise: 300, at: .3, d: .08, g: .5 }],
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


/** `v` : force, `pitch` : hauteur, `pan` : −1 à gauche, 1 à droite, `at` : secondes d'attente, `far` : aux autres guichets */
export type Play = { v?: number; pitch?: number; pan?: number; at?: number; far?: boolean };
const between = (a: number, b: number) => a + Math.random() * (b - a);
const one = <T>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)]!;
const isRecorded = (name: string): name is RecordedName => (RECORDED as readonly string[]).includes(name);

type Lines = {
  effects: GainNode; far: BiquadFilterNode;
  /** la musique : force, puis mur (étouffée quand on est dehors), puis haut-parleur de la radio */
  music: GainNode; wall: BiquadFilterNode; set: BiquadFilterNode; meter: AnalyserNode;
};

class Sound {
  private ctx: AudioContext | null = null;
  private lines: Lines | null = null;
  private settings: Settings | null = null;
  private mood: Mood = "none";
  private buffers = new Map<string, AudioBuffer>();
  private playing: { source: AudioBufferSourceNode; gain: GainNode; track: Track; since: number } | null = null;
  private wanted: Track | null = null;
  private tuning = 0;
  private hushed = 1;
  private level = new Uint8Array(128);
  /** ce qui a été joué, pour les essais automatiques */
  readonly log: string[] = [];
  /** la musique de la radio commence pour la première fois */
  onRadio: () => void = () => {};

  /** Souvent, les navigateurs n'autorisent le son qu'après un premier geste : tout commence là. */
  listen(): void {
    const gestures = ["pointerdown", "pointerup", "click", "keydown"];
    const wake = () => {
      try {
        if (!this.ctx) this.open();
        void this.ctx!.resume().then(() => { if (this.ctx?.state === "running") for (const g of gestures) window.removeEventListener(g, wake, true); }).catch(() => {});
      } catch { /* pas d'audio ici : tant pis */ }
    };
    const arm = () => { for (const g of gestures) window.addEventListener(g, wake, true); };
    arm();
    // Ou dès l'ouverture, si le navigateur le permet (../son-au-lancement.js)
    (window as { mlSonAuLancement?: (demarrer: () => void) => void }).mlSonAuLancement?.(wake);
    document.addEventListener("visibilitychange", () => {
      if (!this.ctx) return;
      void (document.hidden ? this.ctx.suspend() : this.ctx.resume()).catch(() => {});
      if (!document.hidden) arm();
    });
    const hall = () => setTimeout(() => { if (this.mood === "office" && !document.hidden) this.hall(); hall(); }, between(3500, 9000));
    hall();
  }

  private open(): void {
    const ctx = new AudioContext();
    const gain = (v: number, to: AudioNode) => { const n = ctx.createGain(); n.gain.value = v; n.connect(to); return n; };
    const filter = (type: BiquadFilterType, f: number, to: AudioNode, boost = 0) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = 0.6; n.gain.value = boost; n.connect(to); return n; };
    const guard = ctx.createDynamicsCompressor();
    guard.threshold.value = -10; guard.ratio.value = 6;
    guard.connect(ctx.destination);
    const effects = gain(1, guard);
    // les autres guichets arrivent étouffés, avec l'écho de la salle
    const echo = ctx.createConvolver(), n = Math.round(ctx.sampleRate * 1.5), room = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = room.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.2; }
    echo.buffer = room;
    echo.connect(gain(0.5, effects));
    const far = filter("lowpass", 1500, echo);
    far.connect(gain(0.35, effects));
    const music = gain(0, guard), wall = filter("lowpass", 7200, music);
    // le haut-parleur : peu de graves, un peu de nez
    const set = filter("highpass", 150, filter("peaking", 1500, wall, 3)), meter = ctx.createAnalyser();
    meter.fftSize = 256;
    set.connect(meter);
    this.ctx = ctx;
    this.lines = { effects, far, music, wall, set, meter };
    if (this.settings) this.configure(this.settings);
    for (const name of RECORDED) void this.load(name);
  }
  private async load(name: string): Promise<AudioBuffer | null> {
    const known = this.buffers.get(name);
    if (known) return known;
    try {
      const r = await fetch(`sons/${name}.mp3`);
      if (!r.ok) return null;
      const b = await this.ctx!.decodeAudioData(await r.arrayBuffer());
      // les morceaux sont longs : une fois décodés, on n'en garde qu'un
      if (name.startsWith("radio-")) for (const k of this.buffers.keys()) if (k.startsWith("radio-")) this.buffers.delete(k);
      this.buffers.set(name, b);
      return b;
    } catch { return null; }
  }
  private slide(p: AudioParam, v: number, d = 0.08): void { const t = this.ctx!.currentTime; p.cancelScheduledValues(t); p.setTargetAtTime(v, t, d); }

  configure(s: Settings): void {
    this.settings = s;
    if (!this.ctx || !this.lines) return;
    this.slide(this.lines.effects.gain, s.muted ? 0 : ((s.effects / 100) ** 1.4) * 1.6, 0.03);
    this.volume();
    this.tune();
  }
  private volume(): void {
    if (!this.lines || !this.settings) return;
    const { muted, music } = this.settings, office = this.mood === "office";
    this.slide(this.lines.music.gain, muted ? 0 : (music / 100) ** 1.6 * 0.95 * this.hushed * (office ? 1 : 0.8), 0.12);
  }

  effect(name: SoundName | RecordedName, o: number | Play = {}): void {
    const p: Play = typeof o === "number" ? { at: o } : o;
    if (this.ctx?.state !== "running" || !this.lines || this.settings?.muted) return;
    this.log.push(name);
    if (!isRecorded(name)) { schedule(this.ctx, this.lines.effects, SOUNDS[name], this.ctx.currentTime + (p.at ?? 0), p.v ?? 1); return; }
    const buffer = this.buffers.get(name);
    if (!buffer) return;
    const s = this.ctx.createBufferSource(), g = this.ctx.createGain(), side = this.ctx.createStereoPanner();
    s.buffer = buffer;
    s.playbackRate.value = (p.pitch ?? 1) * between(0.98, 1.02);
    g.gain.value = p.v ?? 1;
    side.pan.value = Math.max(-1, Math.min(1, p.pan ?? 0));
    s.connect(g).connect(side).connect(p.far ? this.lines.far : this.lines.effects);
    s.start(this.ctx.currentTime + (p.at ?? 0));
  }
  /** La vie du hall, loin derrière : des pas, un tampon, du papier. */
  private hall(): void {
    const pan = between(-0.8, 0.8);
    one<() => void>([
      () => { const n = 4 + Math.floor(Math.random() * 4), gap = between(0.42, 0.56); for (let i = 0; i < n; i++) this.effect(`pas-${(1 + (i % 4)) as 1 | 2 | 3 | 4}`, { far: true, v: 0.55, pan: pan + i * 0.09, at: i * gap }); },
      () => this.effect(one(["tampon-valide", "tampon-refuse"]), { far: true, v: 0.32, pan }),
      () => this.effect(one(["glisse", "rend", "fiche"]), { far: true, v: 0.5, pan }),
    ])();
  }

  /** Une petite voix sans paroles, toujours la même pour un même visiteur. */
  voice(name: string, kind: Voice, text: string): void {
    if (!this.settings?.voices || this.ctx?.state !== "running" || !this.lines || this.settings.muted) return;
    const now = this.ctx.currentTime, out = this.lines.effects;
    const seed = [...name].reduce((n, x) => (n * 31 + x.charCodeAt(0)) % 997, 7), base = 150 + (seed % 17) * 13;
    if (kind === "cat") { schedule(this.ctx, out, [{ wave: "triangle", f: 520, to: 860, d: .16, g: .22 }, { wave: "triangle", f: 860, to: 430, at: .14, d: .34, g: .22 }], now + .1); return; }
    const count = Math.min(11, 3 + Math.floor(text.length / 8));
    schedule(this.ctx, out, Array.from({ length: count }, (_, i): Layer => {
      const wobble = 1 + (((seed + i * 53) % 9) - 4) * .045;
      return kind === "robot" ? { wave: "square", f: base * 1.6 * (i % 2 ? 1.25 : 1), at: i * .09, d: .06, g: .07 }
        : kind === "alien" ? { wave: "sine", f: base * 2.4 * wobble, to: base * 3 * wobble, at: i * .1, d: .09, g: .2 }
          : { wave: "triangle", f: base * wobble, to: base * wobble * .92, at: i * .082, d: .075, g: .24 };
    }), now + .08);
  }

  // ── la musique ──
  play(mood: Mood): void {
    if (mood === this.mood) return;
    this.mood = mood;
    this.hushed = 1;
    if (!this.lines) return;
    // au poste, la musique sort du petit haut-parleur ; ailleurs, elle est claire
    const office = mood === "office";
    this.slide(this.lines.set.frequency, office ? 150 : 40, 0.2);
    this.slide(this.lines.wall.frequency, office ? 7200 : 16000, 0.2);
    this.volume();
    this.tune();
  }
  /** Lance, change ou arrête le morceau selon l'écran et la station choisie. */
  private tune(): void {
    if (!this.ctx || !this.lines || !this.settings) return;
    const s = this.settings, office = this.mood === "office";
    const track: Track | null = s.muted || !s.music || this.mood === "none" || (office && !s.radio) ? null : office ? (STATIONS[s.station] ?? STATIONS[0]).id : MUSIC[this.mood as keyof typeof MUSIC];
    if (track === this.wanted) return;
    const search = office && this.wanted !== null && track !== null && this.playing !== null, turn = ++this.tuning;
    this.wanted = track;
    if (this.playing) {
      const { source, gain } = this.playing;
      this.slide(gain.gain, 0, office ? 0.05 : 0.25);
      source.stop(this.ctx.currentTime + (office ? 0.3 : 1.4));
      this.playing = null;
    }
    if (!track) return;
    // entre deux stations, un peu de friture
    const noise = search ? this.buffers.get("recherche") : null;
    if (noise) {
      const n = this.ctx.createBufferSource(), g = this.ctx.createGain();
      n.buffer = noise; g.gain.value = 0.5;
      n.connect(g).connect(this.lines.set);
      n.start();
      this.log.push("recherche");
    }
    void Promise.all([this.load(`radio-${track}`), new Promise((r) => setTimeout(r, search ? 420 : 0))]).then(([buffer]) => {
      if (turn !== this.tuning || !buffer || !this.ctx || !this.lines) return;
      const source = this.ctx.createBufferSource(), gain = this.ctx.createGain();
      source.buffer = buffer;
      source.loop = true;
      gain.gain.value = 0;
      this.slide(gain.gain, 1, 0.12);
      source.connect(gain).connect(this.lines.set);
      // comme une vraie station : l'émission continue pendant qu'on écoute les autres
      const now = this.ctx.currentTime, from = office ? now % buffer.duration : 0;
      source.start(0, from);
      this.playing = { source, gain, track, since: now - from };
      if (office) this.onRadio();
    });
  }
  /** La musique s'efface pendant un moment important (1 : normale). */
  hush(x: number): void { this.hushed = x; if (this.ctx) this.volume(); }
  /** La mesure du morceau qui passe : `turn` avance de 0 à 1 en deux temps. null : pas de musique à entendre. */
  beat(): { track: Track; turn: number } | null {
    const p = this.playing, c = this.ctx;
    if (!p?.source.buffer || c?.state !== "running" || !this.hushed) return null;
    const [bpm, first] = BEAT[p.track], at = ((c.currentTime - (c.outputLatency || 0) - p.since) % p.source.buffer.duration) - first;
    return { track: p.track, turn: (((at * bpm) / 120) % 1 + 1) % 1 };
  }
  /** Force du son de la radio, de 0 à 1 : la lumière du cadran bat avec. */
  pulse(): number {
    if (!this.playing || this.ctx?.state !== "running") return 0;
    this.lines!.meter.getByteTimeDomainData(this.level as Uint8Array<ArrayBuffer>);
    let m = 0;
    for (const x of this.level) m = Math.max(m, Math.abs(x - 128));
    return Math.min(1, m / 70);
  }
  state(): { ctx: string | undefined; track: Track | undefined; volume: number } { return { ctx: this.ctx?.state, track: this.playing?.track, volume: this.lines?.music.gain.value ?? 0 }; }
}
export const sound = new Sound();

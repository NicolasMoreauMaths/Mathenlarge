// Musique, ambiance et bruitages, entièrement fabriqués par le navigateur (Web Audio) : aucun fichier son.
// Les recettes sont dans src/data/audio.json ; ce fichier ne fait que les jouer.
import type { AmbienceSound, Audio, Cue, MusicLayer, MusicMood, MusicScreen, SoundLayer } from "../schemas/audio.ts";

export type Volumes = { music_volume: number; ambience_volume: number; sfx_volume: number; muted: boolean };
export type AudioOptions = { create?: () => AudioContext; every?: (run: () => void, ms: number) => () => void; random?: () => number };
type Voice = { cue: Cue; priority: number; start: number; end: number; out: GainNode; sources: AudioScheduledSourceNode[] };
type Bed = { out: GainNode; sources: AudioScheduledSourceNode[]; events: { every: [number, number]; layers: SoundLayer[]; next: number }[] };

const LAYERS: MusicLayer[] = ["bass", "keys", "brush", "melody", "drone"];
const TICK_MS = 100, SILENCE = 0.0001;
/** Le limiteur du navigateur remonte le volume : cette marge évite de saturer quand tout joue à la fois */
const HEADROOM = 0.7;
const hertz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
/** L'oreille entend mieux les petits volumes : une courbe douce rend le curseur régulier */
const curve = (v: number) => v * v;

export class AudioEngine {
  readonly #data: Audio;
  readonly #create: () => AudioContext;
  readonly #every: NonNullable<AudioOptions["every"]>;
  readonly #random: () => number;
  #ctx: AudioContext | null = null;
  #bus!: { master: GainNode; music: GainNode; ambience: GainNode; sfx: GainNode; tone: BiquadFilterNode; layers: Record<MusicLayer, GainNode> };
  #noise!: AudioBuffer;
  #volumes: Volumes = { music_volume: 1, ambience_volume: 1, sfx_volume: 1, muted: false };
  #presence: "here" | "blurred" | "hidden" = "here";
  #voices: Voice[] = [];
  #last = new Map<Cue, number>();
  #wanted: AmbienceSound[] = [];
  #beds = new Map<AmbienceSound, Bed>();
  #music: { mood: MusicMood; screen: MusicScreen } | null = null;
  #beat = 0;
  #nextBeat = 0;
  #stopTimer: (() => void) | null = null;
  #suspendAt: number | null = null;
  #duck = 1;

  constructor(data: Audio, options: AudioOptions = {}) {
    this.#data = data;
    this.#create = options.create ?? (() => new AudioContext());
    this.#every = options.every ?? ((run, ms) => { const t = setInterval(run, ms); return () => clearInterval(t); });
    this.#random = options.random ?? Math.random;
  }
  get running(): boolean { return this.#ctx?.state === "running"; }
  get voices(): number { return this.#voices.length; }

  /** À appeler au premier clic ou à la première touche : avant, les navigateurs interdisent le son. Sans effet ensuite. */
  start(): void {
    if (!this.#ctx) {
      let ctx: AudioContext;
      try { ctx = this.#create(); } catch { return; } // pas de son sur cet appareil : on joue sans
      this.#ctx = ctx;
      const limiter = ctx.createDynamicsCompressor(), tone = ctx.createBiquadFilter();
      limiter.threshold.value = -10; limiter.knee.value = 8; limiter.ratio.value = 12; limiter.attack.value = 0.003; limiter.release.value = 0.2;
      const gain = (to: AudioNode, v: number) => { const g = ctx.createGain(); g.gain.value = v; g.connect(to); return g; };
      limiter.connect(gain(ctx.destination, HEADROOM));
      const master = gain(limiter, 0), music = gain(master, 0);
      tone.type = "lowpass"; tone.frequency.value = 1800; tone.connect(music);
      this.#bus = { master, music, tone, ambience: gain(master, 0), sfx: gain(master, 0), layers: Object.fromEntries(LAYERS.map((l) => [l, gain(tone, 0)])) as Record<MusicLayer, GainNode> };
      this.#noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
      const samples = this.#noise.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = this.#random() * 2 - 1;
      this.#stopTimer = this.#every(() => this.#tick(), TICK_MS);
      this.#applyVolumes(); this.#applyMusic(); this.#applyAmbience();
    }
    if (this.#presence !== "hidden") void this.#ctx.resume().catch(() => {});
  }
  dispose(): void {
    this.#stopTimer?.(); this.#stopTimer = null;
    void this.#ctx?.close().catch(() => {});
    this.#ctx = null; this.#voices = []; this.#beds.clear(); this.#last.clear();
  }

  setVolumes(v: Volumes): void {
    this.#volumes = { music_volume: v.music_volume, ambience_volume: v.ambience_volume, sfx_volume: v.sfx_volume, muted: v.muted };
    this.#applyVolumes();
  }
  /** Baisse la musique et l'ambiance pendant qu'une voix lit ; 1 : volume normal */
  duck(level: number): void { this.#duck = level; this.#applyVolumes(); }
  /** here : au premier plan ; blurred : une autre fenêtre est active, le son baisse ; hidden : onglet caché, le son s'éteint puis s'arrête */
  setPresence(p: "here" | "blurred" | "hidden"): void {
    this.#presence = p;
    if (!this.#ctx) return;
    this.#suspendAt = p === "hidden" ? this.#ctx.currentTime + this.#data.limits.fade_seconds : null;
    if (p !== "hidden") void this.#ctx.resume().catch(() => {});
    this.#applyVolumes();
  }
  /** Relie le moteur à l'onglet ; renvoie de quoi le détacher */
  watch(win: Window): () => void {
    const update = () => this.setPresence(win.document.hidden ? "hidden" : win.document.hasFocus() ? "here" : "blurred");
    const events: [EventTarget, string][] = [[win.document, "visibilitychange"], [win, "focus"], [win, "blur"], [win, "pagehide"], [win, "pageshow"]];
    for (const [t, e] of events) t.addEventListener(e, update);
    return () => { for (const [t, e] of events) t.removeEventListener(e, update); };
  }
  #ramp(p: AudioParam, to: number, seconds = this.#data.limits.fade_seconds): void {
    const now = this.#ctx!.currentTime;
    p.cancelScheduledValues(now); p.setValueAtTime(p.value, now); p.linearRampToValueAtTime(to, now + seconds);
  }
  #applyVolumes(): void {
    if (!this.#ctx) return;
    const v = this.#volumes, presence = { here: 1, blurred: this.#data.limits.blur_level, hidden: 0 }[this.#presence];
    this.#ramp(this.#bus.master.gain, v.muted ? 0 : presence, this.#presence === "here" ? 0.15 : this.#data.limits.fade_seconds);
    this.#ramp(this.#bus.music.gain, curve(v.music_volume) * this.#duck, 0.1);
    this.#ramp(this.#bus.ambience.gain, curve(v.ambience_volume) * this.#duck, 0.1);
    this.#ramp(this.#bus.sfx.gain, curve(v.sfx_volume), 0.1);
  }

  /* ── Bruitages ── */
  /** Joue un bruitage ; faux s'il a été retenu (trop tôt après le précédent, ou trop de sons à la fois) */
  play(cue: Cue): boolean {
    const ctx = this.#ctx;
    if (!ctx || ctx.state !== "running" || this.#volumes.muted || this.#volumes.sfx_volume === 0 || this.#presence === "hidden") return false;
    const now = ctx.currentTime, sfx = this.#data.sfx[cue], last = this.#last.get(cue);
    this.#clean(now);
    if (last != null && now - last < sfx.cooldown_ms / 1000) return false;
    if (this.#voices.filter((v) => v.cue === cue).length >= sfx.max_voices) return false;
    if (this.#voices.length >= this.#data.limits.max_voices) {
      const weakest = this.#voices.reduce((a, b) => (b.priority < a.priority || (b.priority === a.priority && b.start < a.start) ? b : a));
      if (weakest.priority >= sfx.priority) return false;
      this.#cut(weakest, now);
    }
    this.#last.set(cue, now);
    const out = ctx.createGain(), sources: AudioScheduledSourceNode[] = [], pitch = 1 + (this.#random() * 2 - 1) * sfx.pitch_spread;
    out.connect(this.#bus.sfx);
    let end = now;
    for (const l of sfx.layers) end = Math.max(end, this.#layer(l, now, out, pitch, sources));
    this.#voices.push({ cue, priority: sfx.priority, start: now, end, out, sources });
    return true;
  }
  #clean(now: number): void {
    this.#voices = this.#voices.filter((v) => { if (v.end > now) return true; v.out.disconnect(); return false; });
  }
  #cut(v: Voice, now: number): void {
    this.#ramp(v.out.gain, 0, 0.02);
    for (const s of v.sources) s.stop(now + 0.03);
    this.#voices.splice(this.#voices.indexOf(v), 1);
  }
  /** Une couche de son ; renvoie l'instant où elle se termine */
  #layer(l: SoundLayer, when: number, to: AudioNode, pitch: number, sources: AudioScheduledSourceNode[]): number {
    const ctx = this.#ctx!, at = when + l.at, end = at + l.attack + l.release, g = ctx.createGain();
    g.gain.setValueAtTime(SILENCE, at); g.gain.linearRampToValueAtTime(l.gain, at + l.attack); g.gain.exponentialRampToValueAtTime(SILENCE, end);
    const glide = (p: AudioParam) => { p.setValueAtTime(l.freq * pitch, at); if (l.to_freq) p.exponentialRampToValueAtTime(l.to_freq * pitch, end); };
    let source: AudioScheduledSourceNode;
    if (l.type === "tone") {
      const o = ctx.createOscillator();
      o.type = l.wave; glide(o.frequency); source = o;
      if (l.lowpass) o.connect(this.#filter("lowpass", l.lowpass, 0.7)).connect(g); else o.connect(g);
    } else {
      const n = this.#noiseSource(), f = this.#filter(l.filter, l.freq, l.q);
      glide(f.frequency); n.connect(f).connect(g); source = n;
    }
    g.connect(to);
    source.start(at); source.stop(end + 0.02);
    source.onended = () => g.disconnect();
    sources.push(source);
    return end + 0.02;
  }
  #filter(type: BiquadFilterType, freq: number, q: number): BiquadFilterNode {
    const f = this.#ctx!.createBiquadFilter();
    f.type = type; f.frequency.value = freq; f.Q.value = q;
    return f;
  }
  #noiseSource(): AudioBufferSourceNode {
    const n = this.#ctx!.createBufferSource();
    n.buffer = this.#noise; n.loop = true; n.loopStart = this.#random() * 1.5; n.loopEnd = n.loopStart + 1.4;
    return n;
  }

  /* ── Ambiance ── */
  /** Les bruits du lieu ; ceux qui continuent ne sont pas coupés, les autres s'effacent doucement */
  setAmbience(sounds: AmbienceSound[]): void { this.#wanted = [...new Set(sounds)]; this.#applyAmbience(); }
  #applyAmbience(): void {
    const ctx = this.#ctx, fade = this.#data.limits.fade_seconds;
    if (!ctx) return;
    for (const [id, bed] of this.#beds) if (!this.#wanted.includes(id)) {
      this.#ramp(bed.out.gain, 0, fade * 2);
      for (const s of bed.sources) s.stop(ctx.currentTime + fade * 2 + 0.05);
      this.#beds.delete(id);
    }
    for (const id of this.#wanted) if (!this.#beds.has(id)) {
      const out = ctx.createGain(), bed: Bed = { out, sources: [], events: [] };
      out.gain.value = 0; out.connect(this.#bus.ambience);
      for (const p of this.#data.ambience[id].parts) {
        if (p.type === "events") { bed.events.push({ every: p.every, layers: p.layers, next: ctx.currentTime + p.every[0] * this.#random() }); continue; }
        const g = ctx.createGain(), lfo = ctx.createOscillator(), depth = ctx.createGain();
        g.gain.value = p.gain * (1 - p.lfo_depth / 2); depth.gain.value = (p.gain * p.lfo_depth) / 2; lfo.frequency.value = p.lfo_hz;
        lfo.connect(depth).connect(g.gain); g.connect(out);
        const sources: AudioScheduledSourceNode[] = p.type === "bed" ? [this.#noiseSource()] : p.freqs.map((f) => { const o = ctx.createOscillator(); o.type = p.wave; o.frequency.value = f; return o; });
        for (const s of sources) if (p.type === "bed") s.connect(this.#filter(p.filter, p.freq, p.q)).connect(g); else s.connect(g);
        for (const s of [lfo, ...sources]) { s.start(); bed.sources.push(s); }
      }
      this.#ramp(out.gain, 1, fade * 2);
      this.#beds.set(id, bed);
    }
  }

  /* ── Musique ── */
  /** La tension dépend de l'écran, le morceau dépend de l'enquête (mood absent : musique du titre) */
  setMusic(screen: MusicScreen, mood: MusicMood = this.#data.music.title_mood): void {
    const changed = this.#music?.mood !== mood;
    if (!changed && this.#music?.screen === screen) return;
    this.#music = { mood, screen };
    if (changed) this.#beat = 0;
    this.#applyMusic();
  }
  stopMusic(): void { this.#music = null; if (this.#ctx) for (const l of LAYERS) this.#ramp(this.#bus.layers[l].gain, 0); }
  #applyMusic(): void {
    if (!this.#ctx || !this.#music) return;
    const s = this.#data.music.screens[this.#music.screen], fade = this.#data.limits.fade_seconds * 2;
    for (const l of LAYERS) this.#ramp(this.#bus.layers[l].gain, s.layers[l], fade);
    this.#ramp(this.#bus.tone.frequency, s.brightness, fade);
  }
  #note(layer: MusicLayer, midi: number | null, at: number, force = 1): void {
    const i = this.#data.music.instruments[layer], gain = i.gain * force, shared = { at: 0, attack: i.attack, release: i.release, gain };
    const l: SoundLayer = midi === null ? { type: "noise", filter: "bandpass", freq: i.lowpass, q: 0.6, ...shared } : { type: "tone", wave: i.wave, freq: hertz(midi), lowpass: i.lowpass, ...shared };
    this.#layer(l, at, this.#bus.layers[layer], 1, []);
  }
  #playBeat(at: number, length: number): void {
    const { mood, screen } = this.#music!, m = this.#data.music.moods[mood], on = this.#data.music.screens[screen].layers;
    const beat = this.#beat % 4, bar = m.bars[Math.floor(this.#beat / 4) % m.bars.length]!, offbeat = at + length * (0.5 + m.swing);
    const bass = bar.bass[beat];
    if (on.bass && bass != null) this.#note("bass", bass, at);
    if (on.keys && beat === 0) bar.chord.forEach((n, i) => this.#note("keys", n, at + i * 0.018));
    if (on.keys && beat === 2 && this.#random() < 0.4) for (const n of bar.chord.slice(1)) this.#note("keys", n, offbeat, 0.55);
    if (on.brush) { this.#note("brush", null, at, beat % 2 ? 1 : 0.6); if (beat % 2) this.#note("brush", null, offbeat, 0.5); }
    if (on.melody && this.#random() < m.melody_chance) this.#note("melody", m.melody[Math.floor(this.#random() * m.melody.length)]!, this.#random() < 0.5 ? at : offbeat);
    if (on.drone && beat === 0) this.#note("drone", m.drone, at);
  }

  /** Prépare à l'avance ce qui va bientôt jouer : la musique reste régulière même si la page est occupée */
  #tick(): void {
    const ctx = this.#ctx;
    if (!ctx || ctx.state !== "running") return;
    const now = ctx.currentTime, until = now + this.#data.limits.lookahead_seconds;
    this.#clean(now);
    if (this.#suspendAt !== null) { if (now >= this.#suspendAt) { this.#suspendAt = null; void ctx.suspend().catch(() => {}); } return; }
    for (const { out, events } of this.#beds.values()) for (const e of events) {
      if (e.next < now) e.next = now; // après une pause, on ne rattrape pas les bruits manqués
      while (e.next < until) {
        for (const l of e.layers) this.#layer(l, e.next, out, 1, []);
        e.next += e.every[0] + (e.every[1] - e.every[0]) * this.#random();
      }
    }
    if (!this.#music) return;
    if (this.#nextBeat < now) this.#nextBeat = now + 0.05;
    while (this.#nextBeat < until) {
      const length = 60 / this.#data.music.moods[this.#music.mood].bpm;
      this.#playBeat(this.#nextBeat, length);
      this.#nextBeat += length; this.#beat++;
    }
  }
}

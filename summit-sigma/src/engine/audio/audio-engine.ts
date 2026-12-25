// Moteur sonore : tout est fabriqué avec la Web Audio API, sans aucun fichier son.
//
//   notes ─▶ corps (se creuse à la grosse caisse) ─┐
//   batterie, mélodie, échos ──────────────────────┴▶ filtre (étouffé avant le premier geste) ─▶ musique ─┐
//   vent, gouttes, orage ──────────────────────────────────────────────────────────────────▶ ambiance ─┼▶ général ─▶ limiteur ─▶ sortie
//   bruitages ─────────────────────────────────────────────────────────────────────────────▶ effets ───┘
//
// Le navigateur n'autorise le son qu'après un geste : appeler unlock() à chaque appui.

import type { AudioFile, Cue, Drum, Instrument, Layer, Score, Sound, Track } from "../../schemas/audio.ts";
import { STEPS_PER_BEAT } from "../../schemas/audio.ts";
import { at as readStep, layersAt, midiHz, secondsPerStep, trackOf } from "./score.ts";

export type AudioSettings = { music_volume: number; ambience_volume: number; sfx_volume: number; muted: boolean };
type Ctx = BaseAudioContext & Partial<Pick<AudioContext, "resume" | "suspend">>;
/** Minuteur remplaçable dans les tests. */
export type Timer = { set: (f: () => void, ms: number) => unknown; clear: (id: unknown) => void };
/** Ce qui joue : un morceau, ses réglages, et l'avancée dans la face (elle ajoute des couches). */
export type Scene = { track: string; score: Score; face: "a" | "b"; index: number; rooms: number };

/** Les notes sont programmées un peu en avance : un ralentissement de l'affichage ne casse pas le rythme. */
const LOOKAHEAD = 0.12, PUMP_MS = 30, FADE = 0.06;
/** Écart toléré entre la musique et le compteur avant de la recaler. */
const DRIFT = 0.012;

type Voice = { stop: (at: number) => void; starts: number; ends: number; minor: boolean };
type Nodes = Record<"master" | "music" | "duck" | "ambience" | "sfx", GainNode> & { filter: BiquadFilterNode; echo: GainNode; noise: AudioBuffer };
type Playing = { scene: Scene; track: Track; layers: Layer[]; out: GainNode; body: GainNode; step: number; next: number };

const browserTimer: Timer = { set: (f, ms) => setInterval(f, ms), clear: (id) => clearInterval(id as number) };
/** L'oreille entend mal les petits écarts en haut de l'échelle : un curseur à 50 % doit sonner « moitié ». */
const loudness = (v: number) => v * v;
/** Suite de nombres entre 0 et 1, toujours la même : souffle du vent et moment des gouttes. */
function dice(seed: number): () => number { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; }; }

export class AudioEngine {
  readonly #file: AudioFile;
  readonly #create: () => Ctx;
  readonly #timer: Timer;
  readonly #dice = dice(4096);
  #settings: AudioSettings;
  #ctx: Ctx | null = null;
  #nodes: Nodes | null = null;
  #delay: DelayNode | null = null;
  #voices: Voice[] = [];
  #lastPlayed = new Map<string, number>();
  #scene: Scene | null = null;
  #playing: Playing | null = null;
  #winds: { id: string; out: GainNode; stop: (at: number) => void; next: number[] } | null = null;
  #speed = 1;
  #waiting = false;
  #away = false;
  #pump: unknown = null;
  #sleep: unknown = null;

  constructor(file: AudioFile, settings: AudioSettings, create: () => Ctx = () => new AudioContext({ latencyHint: "interactive" }), timer: Timer = browserTimer) {
    this.#file = file; this.#settings = pick(settings); this.#create = create; this.#timer = timer;
  }

  /** Prépare ou réveille le son. À appeler pendant un appui du joueur. Renvoie faux si le son est impossible. */
  unlock(): boolean {
    if (!this.#ctx) {
      try { this.#ctx = this.#create(); } catch { return false; }
      this.#build(this.#ctx);
      if (this.#scene) this.#start(this.#scene);
    }
    if (!this.#away && this.#ctx.state !== "running") void this.#ctx.resume?.()?.catch(() => {});
    return true;
  }

  #build(ctx: Ctx): void {
    const gain = (value: number, to: AudioNode) => { const g = ctx.createGain(); g.gain.value = value; g.connect(to); return g; };
    const { mix } = this.#file, s = this.#settings;
    // Limiteur : un bruitage, le vent et la musique ensemble ne doivent jamais saturer.
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -8; limiter.knee.value = 6; limiter.ratio.value = 12; limiter.attack.value = 0.003; limiter.release.value = 0.15;
    limiter.connect(gain(0.8, ctx.destination));
    const master = gain(s.muted || this.#away ? 0 : 1, limiter), music = gain(loudness(s.music_volume), master), duck = gain(mix.music_gain, music);
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass"; filter.frequency.value = this.#waiting ? mix.waiting_hz : mix.open_hz; filter.connect(duck);
    // Un seul écho pour toute la musique : trois pas, qui revient en s'éteignant.
    const echo = ctx.createGain(), delay = ctx.createDelay(2), back = ctx.createGain();
    delay.delayTime.value = 0.42; back.gain.value = 0.38;
    echo.connect(delay); delay.connect(back); back.connect(delay); delay.connect(filter);
    const noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 3), ctx.sampleRate), data = noise.getChannelData(0), next = dice(1729);
    for (let i = 0; i < data.length; i++) data[i] = next() * 2 - 1;
    this.#nodes = { master, music, duck, filter, echo, noise, ambience: gain(loudness(s.ambience_volume), master), sfx: gain(loudness(s.sfx_volume), master) };
    this.#delay = delay;
  }

  // ── Réglages et focus ────────────────────────────────────────────────────────

  setSettings(settings: AudioSettings): void {
    const s = (this.#settings = pick(settings)), n = this.#nodes;
    if (!n) return;
    this.#glide(n.music.gain, loudness(s.music_volume), FADE); this.#glide(n.ambience.gain, loudness(s.ambience_volume), FADE); this.#glide(n.sfx.gain, loudness(s.sfx_volume), FADE);
    this.#applyMaster(FADE);
  }
  /** Onglet caché ou fenêtre quittée : le son s'éteint en fondu, puis tout s'arrête. Il reprend au même endroit. */
  setAway(away: boolean): void {
    if (away === this.#away) return;
    this.#away = away;
    if (this.#sleep !== null) { this.#timer.clear(this.#sleep); this.#sleep = null; }
    if (!this.#ctx) return;
    const ms = this.#file.mix.blur_fade_ms;
    this.#applyMaster(ms / 1000);
    if (!away) { void this.#ctx.resume?.()?.catch(() => {}); this.#startPump(); return; }
    this.#sleep = this.#timer.set(() => {
      this.#timer.clear(this.#sleep); this.#sleep = null;
      this.#stopPump();
      void this.#ctx?.suspend?.()?.catch(() => {});
    }, ms + 30);
  }
  #applyMaster(seconds: number): void { if (this.#nodes) this.#glide(this.#nodes.master.gain, this.#settings.muted || this.#away ? 0 : 1, seconds); }
  #glide(p: AudioParam, to: number, seconds: number): void {
    const now = this.#ctx!.currentTime, from = p.value;
    p.cancelScheduledValues(now); p.setValueAtTime(from, now); p.linearRampToValueAtTime(to, now + seconds);
  }

  // ── Musique ──────────────────────────────────────────────────────────────────

  /** Morceau du menu. */
  playMenu(): void { this.play({ track: "menu", score: this.#file.menu, face: "a", index: 1, rooms: 1 }); this.setWaiting(false); }
  /** Change de morceau, ou seulement de couches si c'est déjà le bon. null : silence. */
  play(scene: Scene | null): void {
    if (scene) trackOf(this.#file, scene.track);
    const same = scene && this.#scene && scene.track === this.#scene.track && scene.face === this.#scene.face;
    this.#scene = scene;
    if (!this.#ctx) return;
    if (same && this.#playing) { this.#playing.scene = scene; this.#playing.layers = layersAt(scene.score.layers, scene.index, scene.rooms); return; }
    this.#stop();
    if (scene) this.#start(scene);
  }
  /** Vitesse du jeu choisie dans les aides : la musique ralentit avec les battements. */
  setSpeed(speed: number): void { this.#speed = speed; this.#tuneEcho(); }
  /** Avant le premier geste, le temps est arrêté : la musique s'étouffe. Elle s'ouvre dès que le joueur bouge. */
  setWaiting(waiting: boolean): void {
    if (waiting === this.#waiting) return;
    this.#waiting = waiting;
    const m = this.#file.mix;
    if (this.#nodes) this.#glide(this.#nodes.filter.frequency, waiting ? m.waiting_hz : m.open_hz, m.open_ms / 1000);
  }
  /**
   * Recale la musique sur le compteur : « frames » images restent avant le prochain battement du jeu.
   * À appeler au premier geste, puis à chaque battement. Le morceau saute à la bonne place, comme sous les doigts d'un
   * DJ, et le tempo ne trébuche pas : le décalage ne dépasse jamais un demi-pas (un vingtième de seconde).
   */
  sync(frames: number): void {
    const p = this.#playing, ctx = this.#ctx;
    if (!p || !ctx) return;
    const sec = secondsPerStep(p.scene.score, this.#speed), gap = (ctx.currentTime + frames / 60 / this.#speed - p.next) / sec, whole = Math.round(gap), late = (gap - whole) * sec;
    const off = (((p.step + whole) % STEPS_PER_BEAT) + STEPS_PER_BEAT) % STEPS_PER_BEAT;
    if (off) p.step += off <= p.step && off <= STEPS_PER_BEAT / 2 ? -off : STEPS_PER_BEAT - off;
    if (Math.abs(late) <= DRIFT) return;
    p.next += late;
    if (p.next < ctx.currentTime) { p.next += sec; p.step++; }
  }
  get scene(): Scene | null { return this.#scene; }
  /** Pas suivant du morceau et instant prévu : pour les tests et l'affichage. */
  get cursor(): { step: number; next: number } | null { return this.#playing ? { step: this.#playing.step, next: this.#playing.next } : null; }

  #start(scene: Scene): void {
    const ctx = this.#ctx!, out = ctx.createGain(), body = ctx.createGain();
    out.gain.value = 1; out.connect(this.#nodes!.filter); body.connect(out);
    this.#playing = { scene, track: trackOf(this.#file, scene.track), layers: layersAt(scene.score.layers, scene.index, scene.rooms), out, body, step: 0, next: ctx.currentTime + 0.05 };
    this.#tuneEcho();
    this.#blow(scene.score.ambience);
    this.pump();
    this.#startPump();
  }
  #tuneEcho(): void { const p = this.#playing; if (p && this.#delay) this.#delay.delayTime.value = Math.min(1.9, 3 * secondsPerStep(p.scene.score, this.#speed)); }
  #stop(): void {
    this.#stopPump();
    if (this.#playing) { this.#glide(this.#playing.out.gain, 0, FADE * 4); this.#playing = null; }
    if (!this.#scene) this.#hushWinds();
  }
  #startPump(): void { if (this.#pump === null && this.#playing) this.#pump = this.#timer.set(() => this.pump(), PUMP_MS); }
  #stopPump(): void { if (this.#pump !== null) { this.#timer.clear(this.#pump); this.#pump = null; } }

  /** Programme les pas du morceau jusqu'à l'horizon (en secondes à partir de maintenant). */
  pump(horizon = LOOKAHEAD): void {
    const p = this.#playing, ctx = this.#ctx;
    if (!p || !ctx) return;
    // Après un gel de la page, on repart de maintenant au lieu de rejouer d'un coup les pas manqués.
    if (p.next < ctx.currentTime) p.next = ctx.currentTime + 0.01;
    while (p.next < ctx.currentTime + horizon) {
      const sec = secondsPerStep(p.scene.score, this.#speed), { notes, hits } = readStep(p.track, p.scene.score, p.step, p.layers, p.scene.face), { mix, drum_kit, instruments } = this.#file;
      if (hits.some((h) => h.drum === "kick")) { p.body.gain.setValueAtTime(mix.pump_gain, p.next); p.body.gain.linearRampToValueAtTime(1, p.next + mix.pump_ms / 1000); }
      // La batterie et la basse d'abord : si les voix manquent, ce sont les ornements qui sautent.
      for (const h of hits) this.#sounds(drum_kit[h.drum as Drum], p.out, p.next, h.soft ? 0.45 : 1, 1, h.drum !== "kick" && h.drum !== "snare");
      for (const n of notes) this.#note(midiHz(n.midi), n.steps * sec, instruments[n.instrument]!, n.layer === "pad" || n.layer === "bass" || n.layer === "choir" ? p.body : p.out, p.next, n.layer !== "bass" && n.layer !== "lead");
      p.step++;
      p.next += sec;
    }
    this.#grains();
  }

  // ── Ambiance ─────────────────────────────────────────────────────────────────

  #blow(id: string): void {
    if (this.#winds?.id === id) return;
    this.#hushWinds();
    const ctx = this.#ctx!, a = this.#file.ambiences.find((x) => x.id === id);
    if (!a) throw new Error(`ambiance inconnue « ${id} »`);
    const out = ctx.createGain(), sources: AudioScheduledSourceNode[] = [];
    out.gain.value = 0; out.connect(this.#nodes!.ambience);
    for (const w of a.winds) {
      const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), lfo = ctx.createOscillator(), depth = ctx.createGain(), swell = ctx.createGain();
      src.buffer = this.#nodes!.noise; src.loop = true;
      f.type = w.filter; f.frequency.value = w.hz; f.Q.value = w.q; g.gain.value = w.gain;
      lfo.frequency.value = w.lfo_hz; depth.gain.value = w.lfo_depth_hz; swell.gain.value = w.lfo_gain;
      lfo.connect(depth); depth.connect(f.frequency); lfo.connect(swell); swell.connect(g.gain);
      src.connect(f); f.connect(g); g.connect(out);
      src.start(ctx.currentTime); lfo.start(ctx.currentTime);
      sources.push(src, lfo);
    }
    this.#winds = { id, out, stop: (t) => { for (const s of sources) s.stop(t); }, next: a.grains.map((g) => ctx.currentTime + g.every_min + this.#dice() * (g.every_max - g.every_min)) };
    this.#glide(out.gain, this.#file.mix.ambience_gain, 1.2);
  }
  #hushWinds(): void {
    if (!this.#winds) return;
    this.#glide(this.#winds.out.gain, 0, 0.6);
    this.#winds.stop(this.#ctx!.currentTime + 0.7);
    this.#winds = null;
  }
  #grains(): void {
    const w = this.#winds, now = this.#ctx!.currentTime;
    if (!w) return;
    this.#file.ambiences.find((a) => a.id === w.id)!.grains.forEach((g, i) => {
      if (w.next[i]! > now) return;
      w.next[i] = now + g.every_min + this.#dice() * (g.every_max - g.every_min);
      this.#sounds(this.#sfx(g.sfx).sounds, w.out, now + 0.01, 1, g.rate_min + this.#dice() * (g.rate_max - g.rate_min), true);
    });
  }

  // ── Bruitages ────────────────────────────────────────────────────────────────

  /** Joue le son prévu pour ce moment du jeu, « rate » fois plus aigu. Faux s'il a été ignoré (délai, son coupé, silence voulu). */
  cue(cue: Cue, rate = 1): boolean { const id = this.#file.cues[cue]; return id !== null && this.playSfx(id, rate); }
  playSfx(id: string, rate = 1): boolean {
    const s = this.#sfx(id);
    if (!this.#audible()) return false;
    const now = this.#ctx!.currentTime;
    if (now - (this.#lastPlayed.get(id) ?? -Infinity) < s.cooldown_ms / 1000) return false;
    this.#lastPlayed.set(id, now);
    this.#sounds(s.sounds, this.#nodes!.sfx, now + 0.001, this.#file.mix.sfx_gain, rate, s.minor);
    if (s.duck_ms > 0) this.#duck(s.duck_ms / 1000);
    return true;
  }
  #sfx(id: string) { const s = this.#file.sfx.find((x) => x.id === id); if (!s) throw new Error(`bruitage inconnu « ${id} »`); return s; }
  #duck(seconds: number): void {
    const m = this.#file.mix, p = this.#nodes!.duck.gain, now = this.#ctx!.currentTime, from = p.value;
    p.cancelScheduledValues(now); p.setValueAtTime(from, now);
    p.linearRampToValueAtTime(m.music_gain * m.duck_gain, now + 0.03);
    p.setValueAtTime(m.music_gain * m.duck_gain, now + Math.max(0.03, seconds));
    p.linearRampToValueAtTime(m.music_gain, now + Math.max(0.03, seconds) + 0.25);
  }
  /** Muet, hors focus ou son pas encore autorisé : on ne programme rien (sinon tout sortirait d'un coup au réveil). */
  #audible(): boolean { return this.#ctx !== null && this.#ctx.state === "running" && !this.#away && !this.#settings.muted; }
  /** Voix qui sonnent ou vont sonner. */
  get voices(): number { const now = this.#ctx?.currentTime ?? 0; return this.#voices.filter((v) => v.ends > now).length; }

  // ── Synthèse ─────────────────────────────────────────────────────────────────

  /** Réserve une voix. Au plafond, la plus proche de sa fin cède la place ; un son secondaire, lui, est ignoré (null). */
  #reserve(at: number, ends: number, minor: boolean, to: AudioNode, sources: AudioScheduledSourceNode[]): GainNode | null {
    const now = this.#ctx!.currentTime;
    this.#voices = this.#voices.filter((v) => v.ends > now);
    for (const t of [at, ...this.#voices.map((v) => v.starts).filter((q) => q > at && q < ends)]) {
      const together = this.#voices.filter((v) => v.starts <= t && v.ends > t);
      if (together.length < this.#file.mix.max_voices) continue;
      if (minor) return null;
      const weak = together.filter((v) => v.minor), victim = (weak.length ? weak : together).reduce((a, b) => (b.ends < a.ends ? b : a));
      victim.stop(at); victim.ends = at;
    }
    // Une voix retirée s'éteint par sa propre porte, en douceur : couper net ferait un « clac ».
    const gate = this.#ctx!.createGain();
    gate.gain.value = 1; gate.connect(to);
    this.#voices.push({ stop: (when) => { gate.gain.setTargetAtTime(0, when, 0.008); for (const x of sources) x.stop(when + 0.05); }, starts: at, ends, minor });
    return gate;
  }
  #note(hz: number, seconds: number, t: Instrument, to: AudioNode, at: number, minor: boolean): void {
    const ctx = this.#ctx!, held = Math.max(seconds * 0.92, t.attack + 0.01), end = at + held + t.release, env = ctx.createGain(), filter = ctx.createBiquadFilter();
    // Deux oscillateurs légèrement désaccordés épaississent le son ; un seul suffit sans désaccord.
    const oscillators = (t.detune_cents ? [-t.detune_cents, t.detune_cents] : [0]).map((cents) => {
      const o = ctx.createOscillator();
      o.type = t.wave; o.frequency.value = hz; o.detune.value = cents; o.connect(filter);
      return o;
    });
    const gate = this.#reserve(at, end, minor, to, oscillators);
    if (!gate) return;
    const peak = t.gain / oscillators.length, sustain = Math.max(0.0001, peak * t.sustain);
    filter.type = "lowpass"; filter.frequency.value = t.filter_hz; filter.connect(env); env.connect(gate);
    if (t.echo > 0) { const send = ctx.createGain(); send.gain.value = t.echo; gate.connect(send); send.connect(this.#nodes!.echo); }
    env.gain.setValueAtTime(0, at);
    env.gain.linearRampToValueAtTime(peak, at + t.attack);
    env.gain.linearRampToValueAtTime(sustain, Math.min(at + t.attack + t.decay, at + held));
    env.gain.setValueAtTime(sustain, at + held);
    env.gain.linearRampToValueAtTime(0, end);
    for (const o of oscillators) { o.start(at); o.stop(end + 0.01); }
  }
  #sounds(sounds: Sound[], to: AudioNode, at: number, gain: number, rate: number, minor: boolean): void {
    const ctx = this.#ctx!, hz = (v: number) => Math.min(18000, Math.max(20, v * rate));
    for (const l of sounds) {
      const start = at + l.at, end = start + l.duration, env = ctx.createGain();
      let source: OscillatorNode | AudioBufferSourceNode;
      if (l.kind === "tone") {
        const o = ctx.createOscillator();
        o.type = l.wave; o.frequency.setValueAtTime(hz(l.from_hz), start); o.frequency.exponentialRampToValueAtTime(hz(l.to_hz), end); o.connect(env);
        source = o;
      } else {
        const b = ctx.createBufferSource(), f = ctx.createBiquadFilter();
        b.buffer = this.#nodes!.noise; b.loop = true;
        f.type = l.filter; f.frequency.setValueAtTime(hz(l.from_hz), start); f.frequency.exponentialRampToValueAtTime(hz(l.to_hz), end);
        b.connect(f); f.connect(env);
        source = b;
      }
      const gate = this.#reserve(start, end, minor, to, [source]);
      if (!gate) continue;
      env.connect(gate);
      // Quelques millisecondes de montée : sans elles, chaque bruit commence par un « clac ».
      env.gain.setValueAtTime(0, start);
      env.gain.linearRampToValueAtTime(Math.max(0.0006, l.gain * gain), start + Math.min(0.003, l.duration / 4));
      // Le son s'éteint jusqu'à 5 % de sa force, puis se ferme en 8 ms : plus de corps qu'une chute directe vers zéro.
      env.gain.exponentialRampToValueAtTime(Math.max(0.0005, l.gain * gain * 0.05), end);
      env.gain.linearRampToValueAtTime(0, end + 0.008);
      source.start(start); source.stop(end + 0.015);
    }
  }
}
const pick = (s: AudioSettings): AudioSettings => ({ music_volume: s.music_volume, ambience_volume: s.ambience_volume, sfx_volume: s.sfx_volume, muted: s.muted });

/** Coupe le son quand la page perd l'attention. Renvoie de quoi se débrancher. */
export function followFocus(engine: Pick<AudioEngine, "setAway">, win: Window = window): () => void {
  const update = () => engine.setAway(win.document.hidden || !win.document.hasFocus());
  win.addEventListener("blur", update); win.addEventListener("focus", update); win.document.addEventListener("visibilitychange", update);
  return () => { win.removeEventListener("blur", update); win.removeEventListener("focus", update); win.document.removeEventListener("visibilitychange", update); };
}

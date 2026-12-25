// Moteur sonore : tout est synthétisé avec la Web Audio API, sans aucun fichier son.
//
//   notes du thème ─▶ musique (volume, baisse sous les jingles) ─┐
//   jingles, bruitages ─▶ effets (volume) ───────────────────────┼─▶ général (muet, hors focus) ─▶ limiteur ─▶ sortie
//
// Le navigateur n'autorise le son qu'après un geste : appeler unlock() à chaque appui.

import { DRUMS, ROLES } from "../../schemas/audio.ts";
import type { AudioFile, Cue, Layer, Theme, Timbre } from "../../schemas/audio.ts";
import { jingleSeconds, readLoop, readPattern, secondsPerStep } from "./score.ts";
import type { Loop, Note } from "./score.ts";

export type AudioSettings = { music_volume: number; sfx_volume: number; muted: boolean };
type Ctx = BaseAudioContext & Partial<Pick<AudioContext, "resume" | "suspend">>;
/** Minuteur remplaçable dans les tests. */
export type Timer = { set: (f: () => void, ms: number) => unknown; clear: (id: unknown) => void };

/** Les notes sont programmées un peu en avance : un ralentissement de l'affichage ne casse pas le rythme. */
const LOOKAHEAD_SEC = 0.15;
const PUMP_MS = 40;
const FADE_SEC = 0.06;
/** Ce qu'il reste de la musique pendant une explosion. */
const HUSHED = 0.12;

type Voice = { stop: (at: number) => void; starts: number; ends: number; droppable: boolean };
type Playing = { theme: Theme; loop: Loop; out: GainNode; /** Accords et basse : cette sortie se creuse à chaque grosse caisse, c'est ce qui fait bouger. */ body: GainNode; step: number; next: number };

const browserTimer: Timer = { set: (f, ms) => setInterval(f, ms), clear: (id) => clearInterval(id as number) };

/** L'oreille entend mal les petits écarts en haut de l'échelle : un curseur à 50 % doit sonner « moitié ». */
const loudness = (v: number) => v * v;

export class AudioEngine {
  #file: AudioFile;
  #create: () => Ctx;
  #timer: Timer;
  #settings: AudioSettings;
  #ctx: Ctx | null = null;
  #nodes: { master: GainNode; music: GainNode; duck: GainNode; sfx: GainNode; noise: AudioBuffer } | null = null;
  #voices: Voice[] = [];
  #lastPlayed = new Map<string, number>();
  #playing: Playing | null = null;
  #wanted: string | null = null;
  #timbreFrom: string | null = null;
  #pace = 1;
  #pump: unknown = null;
  #away = false;
  #sleep: unknown = null;

  constructor(file: AudioFile, settings: AudioSettings, create: () => Ctx = () => new AudioContext(), timer: Timer = browserTimer) {
    this.#file = file;
    this.#settings = { ...settings };
    this.#create = create;
    this.#timer = timer;
  }

  /** Prépare ou réveille le son. À appeler pendant un appui du joueur. Renvoie faux si le son est impossible. */
  unlock(): boolean {
    if (!this.#ctx) {
      try { this.#ctx = this.#create(); } catch { return false; }
      this.#build(this.#ctx);
      if (this.#wanted) this.#startTheme(this.#wanted);
    }
    if (!this.#away && this.#ctx.state !== "running") void this.#ctx.resume?.()?.catch(() => {});
    return true;
  }

  #build(ctx: Ctx): void {
    const gain = (value: number, to: AudioNode) => { const g = ctx.createGain(); g.gain.value = value; g.connect(to); return g; };
    // Limiteur : un jingle, un bruitage et la musique ensemble ne doivent jamais saturer.
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -8; limiter.knee.value = 6; limiter.ratio.value = 12; limiter.attack.value = 0.003; limiter.release.value = 0.15;
    // Le limiteur remonte le niveau de lui-même : cette marge évite de dépasser le maximum en sortie.
    const output = ctx.createGain();
    output.gain.value = 0.8;
    output.connect(ctx.destination);
    limiter.connect(output);
    const master = gain(this.#settings.muted || this.#away ? 0 : 1, limiter);
    const music = gain(loudness(this.#settings.music_volume), master);
    const duck = gain(1, music);
    const sfx = gain(loudness(this.#settings.sfx_volume), master);
    const noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 1.5), ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    this.#nodes = { master, music, duck, sfx, noise };
  }

  // ── Réglages et focus ────────────────────────────────────────────────────────

  setSettings(settings: AudioSettings): void {
    this.#settings = { music_volume: settings.music_volume, sfx_volume: settings.sfx_volume, muted: settings.muted };
    if (!this.#nodes) return;
    this.#glide(this.#nodes.music, loudness(settings.music_volume), FADE_SEC);
    this.#glide(this.#nodes.sfx, loudness(settings.sfx_volume), FADE_SEC);
    this.#applyMaster(FADE_SEC);
  }

  /** Onglet caché ou fenêtre quittée : le son s'éteint en fondu, puis tout s'arrête. Il reprend au même endroit. */
  setAway(away: boolean): void {
    if (away === this.#away) return;
    this.#away = away;
    if (this.#sleep !== null) { this.#timer.clear(this.#sleep); this.#sleep = null; }
    if (!this.#ctx) return;
    const fade = this.#file.mix.blur_fade_ms / 1000;
    if (!away) {
      void this.#ctx.resume?.()?.catch(() => {});
      this.#applyMaster(fade);
      this.#startPump();
      return;
    }
    this.#applyMaster(fade);
    this.#sleep = this.#timer.set(() => {
      this.#timer.clear(this.#sleep);
      this.#sleep = null;
      this.#stopPump();
      void this.#ctx?.suspend?.()?.catch(() => {});
    }, this.#file.mix.blur_fade_ms + 30);
  }

  #applyMaster(seconds: number): void {
    if (this.#nodes) this.#glide(this.#nodes.master, this.#settings.muted || this.#away ? 0 : 1, seconds);
  }

  #glide(node: GainNode, to: number, seconds: number): void {
    const now = this.#ctx!.currentTime, p = node.gain;
    const from = p.value;
    p.cancelScheduledValues(now);
    p.setValueAtTime(from, now);
    p.linearRampToValueAtTime(to, now + seconds);
  }

  // ── Musique ──────────────────────────────────────────────────────────────────

  /** Lance un thème en boucle (sans effet s'il joue déjà) ; null pour arrêter. */
  playTheme(id: string | null): void {
    if (id !== null && !this.#file.themes.some((t) => t.id === id)) throw new Error(`thème inconnu « ${id} »`);
    if (id === this.#wanted) return;
    this.#wanted = id;
    if (!this.#ctx) return;
    this.#stopTheme();
    if (id) this.#startTheme(id);
  }

  themeOfCharacter(characterId: string): string {
    const t = this.#file.themes.find((x) => x.character_id === characterId);
    if (!t) throw new Error(`aucun thème pour « ${characterId} »`);
    return t.id;
  }

  /** En Mix Tape ou en relais : le même air, joué avec l'instrument du personnage à l'écran. */
  setTimbreOf(characterId: string | null): void { this.#timbreFrom = characterId; }

  /** La musique suit le tempo de la partie. */
  setPace(mult: number): void { this.#pace = mult; }

  get currentTheme(): string | null { return this.#wanted; }

  #startTheme(id: string): void {
    const ctx = this.#ctx!, theme = this.#file.themes.find((t) => t.id === id)!;
    const out = ctx.createGain();
    out.gain.value = this.#file.mix.theme_gain;
    out.connect(this.#nodes!.duck);
    const body = ctx.createGain();
    body.connect(out);
    this.#playing = { theme, loop: readLoop(theme), out, body, step: 0, next: ctx.currentTime + 0.05 };
    this.pump();
    this.#startPump();
  }

  #stopTheme(): void {
    this.#stopPump();
    const p = this.#playing;
    if (!p) return;
    this.#playing = null;
    this.#glide(p.out, 0, FADE_SEC);
  }

  #startPump(): void {
    if (this.#pump === null && this.#playing) this.#pump = this.#timer.set(() => this.pump(), PUMP_MS);
  }
  #stopPump(): void {
    if (this.#pump !== null) { this.#timer.clear(this.#pump); this.#pump = null; }
  }

  /** Programme les pas du thème jusqu'à l'horizon (en secondes à partir de maintenant). */
  pump(horizon = LOOKAHEAD_SEC): void {
    const p = this.#playing, ctx = this.#ctx;
    if (!p || !ctx) return;
    // Après un gel de la page, on repart de maintenant au lieu de rejouer d'un coup les pas manqués.
    if (p.next < ctx.currentTime) p.next = ctx.currentTime + 0.02;
    while (p.next < ctx.currentTime + horizon) {
      const sec = secondsPerStep(p.theme, this.#pace);
      this.#playStep(p, p.step, p.next + (p.step % 2 ? p.theme.swing * sec : 0), sec);
      p.step = (p.step + 1) % p.loop.length;
      p.next += sec;
    }
  }

  #playStep(p: Playing, step: number, at: number, sec: number): void {
    const { theme, loop } = p, { drum_kit, mix } = this.#file, g = theme.drums.gain;
    const player = this.#file.themes.find((t) => t.character_id !== null && t.character_id === this.#timbreFrom) ?? theme;
    if (loop.drums.kick[step] === "x") {
      p.body.gain.setValueAtTime(mix.pump_gain, at);
      p.body.gain.linearRampToValueAtTime(1, at + mix.pump_ms / 1000);
    }
    // La basse et la batterie d'abord : si les voix manquent, ce sont les ornements qui sautent.
    for (const d of DRUMS) if (loop.drums[d][step] === "x") this.#layers(drum_kit[d], p.out, at, g, d === "hat" || d === "open");
    for (const r of [...ROLES].reverse()) {
      const under = r === "bass" || r === "chords";
      for (const n of loop.voices[r].get(step) ?? []) this.#note(n, (r === "lead" ? player : theme).voices[r].timbre, under ? p.body : p.out, at, sec, r === "extra" || r === "chords");
    }
  }

  // ── Jingles et bruitages ─────────────────────────────────────────────────────

  /** Joue le son prévu pour ce moment du jeu. Renvoie faux s'il a été ignoré (délai anti-saturation, son coupé). */
  cue(cue: Cue): boolean {
    const target = this.#file.cues[cue];
    return target.kind === "jingle" ? this.playJingle(target.id) : this.playSfx(target.id);
  }

  playJingle(id: string): boolean {
    const j = this.#file.jingles.find((x) => x.id === id);
    if (!j) throw new Error(`jingle inconnu « ${id} »`);
    if (!this.#audible()) return false;
    const at = this.#ctx!.currentTime + 0.01, sec = secondsPerStep(j);
    const out = this.#ctx!.createGain();
    out.gain.value = this.#file.mix.jingle_gain;
    out.connect(this.#nodes!.sfx);
    for (const voice of [j.lead, j.harmony]) if (voice) for (const n of readPattern(voice)) this.#note(n, j.timbre, out, at + n.step * sec, sec, false);
    this.#hush(this.#file.mix.duck_gain, jingleSeconds(j));
    return true;
  }

  /** La musique baisse pendant un jingle ou une explosion, puis remonte. */
  #hush(low: number, seconds: number): void {
    const p = this.#nodes!.duck.gain, now = this.#ctx!.currentTime, from = p.value;
    p.cancelScheduledValues(now);
    p.setValueAtTime(from, now);
    p.linearRampToValueAtTime(low, now + 0.03);
    p.setValueAtTime(low, now + Math.max(0.03, seconds));
    p.linearRampToValueAtTime(1, now + seconds + 0.2);
  }

  playSfx(id: string): boolean {
    const s = this.#file.sfx.find((x) => x.id === id);
    if (!s) throw new Error(`bruitage inconnu « ${id} »`);
    if (!this.#audible()) return false;
    const now = this.#ctx!.currentTime;
    if (now - (this.#lastPlayed.get(id) ?? -Infinity) < s.cooldown_ms / 1000) return false;
    this.#lastPlayed.set(id, now);
    this.#layers(s.layers, this.#nodes!.sfx, now + 0.002, this.#file.mix.sfx_gain, s.hush_ms === null);
    if (s.hush_ms !== null) this.#hush(HUSHED, s.hush_ms / 1000);
    return true;
  }

  /** Muet, hors focus ou son pas encore autorisé : on ne programme rien (sinon tout sortirait d'un coup au réveil). */
  #audible(): boolean { return this.#ctx !== null && this.#ctx.state === "running" && !this.#away && !this.#settings.muted; }

  // ── Synthèse ─────────────────────────────────────────────────────────────────

  /** Réserve une voix. Au plafond, la plus proche de sa fin cède la place ; un son secondaire, lui, est ignoré (null). */
  #reserve(at: number, ends: number, droppable: boolean, to: AudioNode, sources: AudioScheduledSourceNode[]): GainNode | null {
    const now = this.#ctx!.currentTime;
    this.#voices = this.#voices.filter((v) => v.ends > now);
    // Beaucoup de notes sont programmées pour plus tard : on compte celles qui sonnent au même instant.
    const instants = [at, ...this.#voices.map((v) => v.starts).filter((t) => t > at && t < ends)];
    for (const t of instants) {
      const together = this.#voices.filter((v) => v.starts <= t && v.ends > t);
      if (together.length < this.#file.mix.max_voices) continue;
      if (droppable) return null;
      const minor = together.filter((v) => v.droppable);
      const victim = (minor.length ? minor : together).reduce((a, b) => (b.ends < a.ends ? b : a));
      victim.stop(at);
      victim.ends = at;
    }
    // Une voix retirée s'éteint par sa propre porte, en douceur : couper net ferait un « clac ».
    const gate = this.#ctx!.createGain();
    gate.gain.value = 1;
    gate.connect(to);
    const stop = (when: number) => { gate.gain.setTargetAtTime(0, when, 0.008); for (const x of sources) x.stop(when + 0.05); };
    this.#voices.push({ stop, starts: at, ends, droppable });
    return gate;
  }

  #note(n: Note, t: Timbre, to: AudioNode, at: number, sec: number, droppable: boolean): void {
    const ctx = this.#ctx!;
    const held = Math.max(n.steps * sec * 0.92, t.attack + 0.01);
    const end = at + held + t.release;
    const env = ctx.createGain(), filter = ctx.createBiquadFilter();
    // Deux oscillateurs légèrement désaccordés épaississent le son ; un seul suffit sans désaccord.
    const oscillators = (t.detune_cents ? [-t.detune_cents, t.detune_cents] : [0]).map((cents) => {
      const o = ctx.createOscillator();
      o.type = t.wave; o.frequency.value = n.hz; o.detune.value = cents;
      o.connect(filter);
      return o;
    });
    const gate = this.#reserve(at, end, droppable, to, oscillators);
    if (!gate) return;
    const peak = t.gain / oscillators.length, sustain = Math.max(0.0001, peak * t.sustain);
    filter.type = "lowpass"; filter.frequency.value = t.filter_hz;
    filter.connect(env); env.connect(gate);
    env.gain.setValueAtTime(0, at);
    env.gain.linearRampToValueAtTime(peak, at + t.attack);
    const decayEnd = Math.min(at + t.attack + t.decay, at + held);
    env.gain.linearRampToValueAtTime(sustain, decayEnd);
    env.gain.setValueAtTime(sustain, at + held);
    env.gain.linearRampToValueAtTime(0, end);
    for (const o of oscillators) { o.start(at); o.stop(end + 0.01); }
  }

  #layers(layers: Layer[], to: AudioNode, at: number, gain: number, droppable: boolean): void {
    const ctx = this.#ctx!;
    for (const l of layers) {
      const start = at + l.at, end = start + l.duration;
      const env = ctx.createGain();
      let source: OscillatorNode | AudioBufferSourceNode;
      if (l.kind === "tone") {
        const o = ctx.createOscillator();
        o.type = l.wave;
        o.frequency.setValueAtTime(l.from_hz, start);
        o.frequency.exponentialRampToValueAtTime(l.to_hz, end);
        o.connect(env);
        source = o;
      } else {
        const b = ctx.createBufferSource(), f = ctx.createBiquadFilter();
        b.buffer = this.#nodes!.noise;
        f.type = l.filter; f.frequency.value = l.filter_hz;
        b.connect(f); f.connect(env);
        source = b;
      }
      const gate = this.#reserve(start, end, droppable, to, [source]);
      if (!gate) continue;
      env.connect(gate);
      // Quelques millisecondes de montée : sans elles, chaque bruit commence par un « clac ».
      env.gain.setValueAtTime(0, start);
      env.gain.linearRampToValueAtTime(l.gain * gain, start + Math.min(0.004, l.duration / 4));
      env.gain.exponentialRampToValueAtTime(0.0005, end);
      source.start(start);
      source.stop(end + 0.01);
    }
  }
}

/** Coupe le son quand la page perd l'attention. Renvoie de quoi se débrancher. */
export function followFocus(engine: Pick<AudioEngine, "setAway">, win: Window = window): () => void {
  const update = () => engine.setAway(win.document.hidden || !win.document.hasFocus());
  win.addEventListener("blur", update);
  win.addEventListener("focus", update);
  win.document.addEventListener("visibilitychange", update);
  return () => {
    win.removeEventListener("blur", update);
    win.removeEventListener("focus", update);
    win.document.removeEventListener("visibilitychange", update);
  };
}

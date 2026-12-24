import assert from "node:assert/strict";
import { test } from "node:test";
import { AudioEngine, followFocus } from "../src/engine/audio/audio-engine.ts";
import type { AudioSettings, Timer } from "../src/engine/audio/audio-engine.ts";
import { jingleSeconds, noteHz, readLoop, readPattern, secondsPerStep } from "../src/engine/audio/score.ts";
import { content } from "./bot.ts";

const file = content.audio;

// Faux contexte audio : il note les sons programmés, sans rien jouer.

type Started = { type: string; at: number; hz: number; stop: number };
class Param {
  value = 0;
  targets: { v: number; at: number }[] = [];
  #to(v: number, at: number) { this.targets.push({ v, at }); this.value = v; return this; }
  setValueAtTime = (v: number, at: number) => this.#to(v, at);
  linearRampToValueAtTime = (v: number, at: number) => this.#to(v, at);
  exponentialRampToValueAtTime = (v: number, at: number) => { assert.ok(v > 0, "rampe exponentielle vers 0"); return this.#to(v, at); };
  setTargetAtTime = (v: number, at: number) => this.#to(v, at);
  cancelScheduledValues = () => this;
}
class FakeContext {
  currentTime = 0; sampleRate = 8000; destination = {}; state = "suspended";
  started: Started[] = []; gains: { gain: Param }[] = [];
  resume = async () => { this.state = "running"; };
  suspend = async () => { this.state = "suspended"; };
  createGain() { const g = { gain: new Param(), connect() {} }; this.gains.push(g); return g; }
  createBiquadFilter() { return { type: "", frequency: new Param(), connect() {} }; }
  createDynamicsCompressor() { return { threshold: new Param(), knee: new Param(), ratio: new Param(), attack: new Param(), release: new Param(), connect() {} }; }
  createBuffer(_: number, n: number) { const d = new Float32Array(n); return { getChannelData: () => d }; }
  #source(kind: string) {
    const log = this.started;
    let me: Started | null = null;
    const s = { type: kind, frequency: new Param(), detune: new Param(), buffer: null, connect() {},
      start(at: number) { me = { type: s.type, at, hz: s.frequency.value, stop: Infinity }; log.push(me); },
      stop(at: number) { assert.ok(me, "stop() avant start()"); me.stop = at; } };
    return s;
  }
  createOscillator() { return this.#source("osc"); }
  createBufferSource() { return this.#source("noise"); }
}
class FakeTimer implements Timer {
  jobs = new Map<number, { f: () => void; ms: number }>();
  #n = 0;
  set = (f: () => void, ms: number) => { this.jobs.set(++this.#n, { f, ms }); return this.#n; };
  clear = (id: unknown) => { this.jobs.delete(id as number); };
  fire() { for (const j of [...this.jobs.values()]) j.f(); }
}
const SOUND: AudioSettings = { music_volume: 1, sfx_volume: 1, muted: false };
function rig(settings = SOUND) {
  const ctx = new FakeContext(), timer = new FakeTimer();
  const engine = new AudioEngine(file, settings, () => ctx as unknown as AudioContext, timer);
  // Ordre de création : sortie, général, musique, baisse sous jingle, effets.
  const bus = () => ({ master: ctx.gains[1]!.gain, music: ctx.gains[2]!.gain, duck: ctx.gains[3]!.gain, sfx: ctx.gains[4]!.gain });
  /** Avance l'horloge en laissant tourner le minuteur, comme un navigateur. */
  const run = (seconds: number) => { for (let t = 0; t < seconds; t += 0.04) { ctx.currentTime += 0.04; timer.fire(); } };
  return { ctx, timer, engine, bus, run };
}

// ── Partitions ───────────────────────────────────────────────────────────────

test("hauteur des notes", () => {
  assert.equal(noteHz("A4"), 440);
  assert.equal(noteHz("A5"), 880);
  assert.ok(Math.abs(noteHz("C4") - 261.63) < 0.01);
  assert.throws(() => noteHz("H4"));
  assert.throws(() => noteHz("E#4"));
});

test("un motif donne départs, tenues et silences", () => {
  assert.deepEqual(readPattern("A4 - . A5").map((n) => [n.hz, n.step, n.steps]), [[440, 0, 2], [880, 3, 1]]);
});

test("tous les thèmes et jingles se lisent et ne durent pas zéro", () => {
  for (const t of file.themes) { const l = readLoop(t); assert.ok(l.voices.lead.size > 40 && l.voices.bass.size > 20 && l.length >= 128, t.id); }
  for (const j of file.jingles) assert.ok(readPattern(j.lead).length > 1 && jingleSeconds(j) > 0.2 && jingleSeconds(j) < 5, j.id);
});

// ── Moteur ───────────────────────────────────────────────────────────────────

test("aucun son avant un geste du joueur, et rien ne casse", () => {
  const { ctx, engine } = rig();
  engine.playTheme("theme-titre");
  assert.equal(engine.cue("ui_click"), false);
  assert.equal(ctx.started.length, 0);
  engine.unlock();
  assert.ok(ctx.started.length > 0, "le thème demandé démarre au premier geste");
});

test("chaque moment du jeu a un son qui se joue", () => {
  for (const cue of Object.keys(file.cues) as (keyof typeof file.cues)[]) {
    const { ctx, engine } = rig();
    engine.unlock();
    assert.equal(engine.cue(cue), true, cue);
    assert.ok(ctx.started.length > 0, cue);
    for (const s of ctx.started) assert.ok(s.stop > s.at && s.stop < s.at + 4, `${cue} ne s'arrête pas`);
  }
});

test("délai anti-saturation : un bruitage répété trop vite est ignoré", () => {
  const { ctx, engine } = rig();
  engine.unlock();
  const s = file.sfx.find((x) => x.id === file.cues.slider_move.id)!;
  assert.equal(engine.cue("slider_move"), true);
  assert.equal(engine.cue("slider_move"), false);
  ctx.currentTime += s.cooldown_ms / 1000 + 0.001;
  assert.equal(engine.cue("slider_move"), true);
});

test("jamais plus de voix que le plafond, même en bombardant de sons", () => {
  const { ctx, engine, run } = rig();
  engine.unlock();
  engine.playTheme("theme-titre");
  for (let i = 0; i < 40; i++) { for (const cue of Object.keys(file.cues) as (keyof typeof file.cues)[]) engine.cue(cue); run(0.08); }
  // Une note compte pour une voix (deux oscillateurs au plus) ; les voix coupées ont 60 ms pour s'éteindre.
  for (let t = 0; t < 3; t += 0.1) assert.ok(ctx.started.filter((s) => s.at <= t && s.stop > t + 0.06).length <= file.mix.max_voices * 2, `à ${t} s`);
});

test("le thème boucle en rythme et suit le tempo", () => {
  const theme = file.themes.find((t) => t.id === "theme-titre")!;
  const beats = (pace: number) => {
    const { ctx, engine, run } = rig();
    engine.setPace(pace); engine.unlock(); engine.playTheme(theme.id); run(readLoop(theme).length * secondsPerStep(theme) * 2.2);
    // Les bruits (claps, charleston) ont leurs propres petits retards : on suit les notes.
    return [...new Set(ctx.started.filter((s) => s.type !== "noise").map((s) => Math.round(s.at * 1e4) / 1e4))].sort((a, b) => a - b);
  };
  for (const pace of [1, 1.5]) {
    const at = beats(pace), step = secondsPerStep(theme, pace);
    assert.ok(at.length > readLoop(theme).length, "plus d'une boucle");
    for (let i = 1; i < 20; i++) assert.ok(Math.abs(at[i]! - at[i - 1]! - step) < 0.002, `pas ${i} au tempo ${pace}`);
  }
});

test("le même air change d'instrument avec le personnage", () => {
  const waves = (who: string | null) => {
    const { ctx, engine, run } = rig();
    engine.setTimbreOf(who); engine.unlock(); engine.playTheme(file.screens.mixtape); run(3);
    return ctx.started.filter((s) => s.type !== "noise").map((s) => s.type).join();
  };
  assert.ok(new Set([null, ...content.characters.map((c) => c.id)].map(waves)).size >= 3);
  const { engine } = rig();
  for (const c of content.characters) assert.ok(engine.themeOfCharacter(c.id));
});

test("la musique baisse pendant un jingle puis remonte", () => {
  const { engine, bus } = rig();
  engine.unlock();
  engine.cue("round_win");
  const t = bus().duck.targets.map((x) => x.v);
  assert.deepEqual([Math.min(...t), t.at(-1)], [file.mix.duck_gain, 1]);
});

test("musiques entraînantes : tempo rapide, grosse caisse, clap et basse dans chaque mesure", () => {
  for (const t of file.themes) {
    const bar = t.steps_per_beat * 4, l = readLoop(t);
    assert.ok(t.bpm >= 150, `${t.id} : ${t.bpm}`);
    for (let at = 0; at < l.length; at += bar) {
      assert.ok([...l.drums.kick.slice(at, at + bar)].filter((x) => x === "x").length >= 3, `${t.id} : grosse caisse à ${at}`);
      assert.ok(l.drums.clap.slice(at, at + bar).includes("x"), `${t.id} : clap à ${at}`);
      assert.ok([...l.voices.bass.keys()].some((s) => s >= at && s < at + bar), `${t.id} : basse à ${at}`);
    }
  }
  const menu = file.themes.find((t) => t.id === file.screens.title)!;
  assert.ok(menu.bpm >= 165, "le menu ne doit pas endormir");
});

test("l'explosion fait taire la musique un instant, puis elle revient", () => {
  for (const cue of ["time_up", "round_fail"] as const) {
    const { engine, bus } = rig();
    engine.unlock();
    engine.cue(cue);
    const t = bus().duck.targets;
    assert.ok(Math.min(...t.map((x) => x.v)) < 0.2 && t.at(-1)!.v === 1 && t.at(-1)!.at < 1.2, cue);
  }
});

test("volumes et muet", () => {
  const { engine, bus } = rig({ music_volume: 0.5, sfx_volume: 0, muted: false });
  engine.unlock();
  assert.deepEqual([bus().music.value, bus().sfx.value, bus().master.value], [0.25, 0, 1]);
  engine.setSettings({ music_volume: 1, sfx_volume: 1, muted: true });
  assert.deepEqual([bus().music.value, bus().master.value], [1, 0]);
  assert.equal(engine.cue("ui_click"), false);
});

test("hors focus : fondu, arrêt complet, puis reprise sans rattraper les notes manquées", async () => {
  const { ctx, engine, bus, run, timer } = rig();
  engine.unlock();
  engine.playTheme("theme-titre");
  run(1);
  engine.setAway(true);
  assert.equal(bus().master.value, 0);
  assert.equal(ctx.state, "running", "le fondu se termine avant la coupure");
  timer.fire();
  await null;
  assert.equal(ctx.state, "suspended");
  assert.equal(timer.jobs.size, 0, "plus aucun minuteur");
  assert.equal(engine.cue("round_win"), false);
  const before = ctx.started.length;
  ctx.currentTime += 30;
  engine.setAway(false);
  await null;
  assert.equal(ctx.state, "running");
  assert.equal(bus().master.value, 1);
  run(0.2);
  assert.ok(ctx.started.length > before && ctx.started.length - before < 25);
});

test("un aller-retour rapide hors focus ne coupe pas le son", async () => {
  const { ctx, engine, timer } = rig();
  engine.unlock();
  engine.playTheme("theme-titre");
  engine.setAway(true);
  engine.setAway(false);
  timer.fire();
  await null;
  assert.equal(ctx.state, "running");
});

test("changer de thème arrête l'ancien ; null coupe la musique", () => {
  const { ctx, engine, run, timer } = rig();
  engine.unlock();
  engine.playTheme("theme-titre");
  engine.playTheme("theme-titre");
  assert.equal(timer.jobs.size, 1);
  engine.playTheme(null);
  const n = ctx.started.length;
  run(1);
  assert.equal(ctx.started.length, n);
  assert.throws(() => engine.playTheme("inconnu"));
});

test("sans Web Audio, le jeu reste muet mais ne plante pas", () => {
  const engine = new AudioEngine(file, SOUND, () => { throw new Error("absent"); });
  assert.equal(engine.unlock(), false);
  engine.playTheme("theme-titre");
  engine.setAway(true);
  engine.setSettings(SOUND);
  assert.equal(engine.cue("round_win"), false);
});

test("followFocus écoute la fenêtre et sait se débrancher", () => {
  const win = Object.assign(new EventTarget(), { document: Object.assign(new EventTarget(), { hidden: false, hasFocus: () => true }) });
  const calls: boolean[] = [];
  const off = followFocus({ setAway: (a) => void calls.push(a) }, win as unknown as Window);
  win.document.hidden = true;
  win.document.dispatchEvent(new Event("visibilitychange"));
  win.document.hidden = false;
  win.dispatchEvent(new Event("focus"));
  off();
  win.dispatchEvent(new Event("blur"));
  assert.deepEqual(calls, [true, false]);
});

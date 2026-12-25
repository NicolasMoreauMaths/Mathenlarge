// Le moteur sonore, avec un faux contexte audio qui note les sons programmés sans rien jouer.
import assert from "node:assert/strict";
import { test } from "node:test";
import { AudioEngine, cueOf, followFocus, type AudioSettings, type Timer } from "../src/engine/audio/audio-engine.ts";
import { jingleSeconds, noteHz, readLoop, readPattern, secondsPerStep } from "../src/engine/audio/score.ts";
import { judge } from "../src/engine/judge.ts";
import { makeRng } from "../src/engine/rng.ts";
import { MOODS, type Cue } from "../src/schemas/index.ts";
import { allScenes, content } from "./kit.ts";

const file = content.audio, cues = Object.keys(file.cues) as Cue[];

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
    const s = { type: kind, frequency: new Param(), detune: new Param(), buffer: null, loop: false, connect() {},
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
const SOUND: AudioSettings = { music: 1, ambience: 1, sfx: 1, muted: false };
function rig(settings = SOUND) {
  const ctx = new FakeContext(), timer = new FakeTimer();
  const engine = new AudioEngine(file, settings, () => ctx as unknown as AudioContext, timer, makeRng(3));
  // Ordre de création : sortie, général, musique, baisse sous jingle, ambiance, effets.
  const bus = () => { const [, master, music, duck, ambience, sfx] = ctx.gains.map((g) => g.gain); return { master: master!, music: music!, duck: duck!, ambience: ambience!, sfx: sfx! }; };
  /** Avance l'horloge en laissant tourner le minuteur, comme un navigateur. */
  const run = (seconds: number) => { for (let t = 0; t < seconds; t += 0.04) { ctx.currentTime += 0.04; timer.fire(); } };
  return { ctx, timer, engine, bus, run };
}
/** Sources qui sonnent encore à l'instant `t`. */
const sounding = (ctx: FakeContext, t: number) => ctx.started.filter((s) => s.at <= t && s.stop > t + 0.06).length;

test("partitions : hauteur des notes, tenues, silences, durées", () => {
  assert.equal(noteHz("A4"), 440);
  assert.throws(() => noteHz("H4"));
  assert.deepEqual(readPattern("A4 - . A5").map((n) => [n.hz, n.step, n.steps]), [[440, 0, 2], [880, 3, 1]]);
  for (const j of file.jingles) assert.ok(jingleSeconds(j) > 0.2 && jingleSeconds(j) < 5, j.id);
});

test("musiques entraînantes : tempo rapide, grosse caisse, claquement et basse dans chaque mesure", () => {
  for (const t of file.themes) {
    const l = readLoop(t);
    assert.ok(t.bpm >= 150, `${t.id} : ${t.bpm}`);
    for (let at = 0; at < l.length; at += 16) {
      assert.ok([...l.drums.kick.slice(at, at + 16)].filter((x) => x === "x").length >= 3, `${t.id} : grosse caisse à ${at}`);
      assert.ok((l.drums.clap.slice(at, at + 16) + l.drums.snare.slice(at, at + 16)).includes("x"), `${t.id} : claquement à ${at}`);
      assert.ok([...l.voices.bass.keys()].some((s) => s >= at && s < at + 16), `${t.id} : basse à ${at}`);
    }
  }
  assert.ok(file.themes.find((t) => t.id === file.screens.title)!.bpm >= 165, "le menu ne doit pas endormir");
  assert.equal(new Set(Object.values(file.arcs)).size, content.arcs.length, "chaque arc a son morceau");
});

test("aucun son avant un geste du joueur ; ce qui était demandé démarre alors", () => {
  const { ctx, engine } = rig();
  engine.playTheme("theme-titre");
  engine.playBackdrop("toit");
  assert.equal(engine.cue("ui_click"), false);
  assert.equal(ctx.started.length, 0);
  engine.unlock();
  assert.ok(ctx.started.some((s) => s.type === "sawtooth") && ctx.started.some((s) => s.stop === Infinity));
});

test("chaque moment du jeu a un son, qui s'arrête", () => {
  for (const cue of cues) {
    const { ctx, engine } = rig();
    engine.unlock();
    assert.equal(engine.cue(cue), true, cue);
    assert.ok(ctx.started.length > 0 && ctx.started.every((s) => s.stop > s.at && s.stop < s.at + 4), cue);
  }
});

test("délai anti-saturation : un bruit répété trop vite est ignoré", () => {
  const { ctx, engine } = rig(), s = file.sfx.find((x) => x.id === file.cues.block_snap.id)!;
  engine.unlock();
  assert.deepEqual([engine.cue("block_snap"), engine.cue("block_snap")], [true, false]);
  ctx.currentTime += s.cooldown_ms / 1000 + 0.001;
  assert.equal(engine.cue("block_snap"), true);
});

test("jamais plus de voix que le plafond, même en bombardant de sons", () => {
  const { ctx, engine, run } = rig();
  engine.unlock();
  engine.playTheme("theme-systemes");
  engine.playBackdrop("rail");
  const beds = file.ambiences.find((a) => a.id === file.backdrops.rail)!.beds.length * 2;
  for (let i = 0; i < 40; i++) { for (const c of cues) engine.cue(c); run(0.08); }
  // Une note compte pour une voix (deux oscillateurs au plus) ; les voix coupées ont 60 ms pour s'éteindre.
  for (let t = 0; t < 3; t += 0.1) assert.ok(sounding(ctx, t) <= file.mix.max_voices * 2 + beds, `${sounding(ctx, t)} à ${t} s`);
});

test("un seul jingle à la fois", () => {
  const { ctx, engine } = rig();
  engine.unlock();
  engine.cue("scene_win");
  engine.cue("arc_fanfare");
  assert.ok(ctx.gains.some((g) => g.gain.targets.length === 2 && g.gain.targets[1]!.v === 0 && g.gain.targets[0]!.v === file.mix.jingle_gain), "l'ancien s'éteint");
});

test("humeurs : l'enquête se joue sans la mélodie, l'exécution au complet et un peu plus vite", () => {
  const theme = file.themes.find((t) => t.id === "theme-origines")!, lead = theme.voices.lead.timbre.wave;
  const played = (mood: (typeof MOODS)[number]) => { const { ctx, engine, run } = rig(); engine.setMood(mood); engine.unlock(); engine.playArc("arc-01-6e-origines"); run(6); return ctx.started; };
  const count = Object.fromEntries(MOODS.map((m) => [m, played(m).length])) as Record<(typeof MOODS)[number], number>;
  assert.ok(count.investigation < count.run && count.workshop < count.run);
  assert.equal(lead, "square");
  const notes = readLoop(theme).voices.lead, leadHz = new Set([...notes.values()].flat().map((n) => n.hz).filter((hz) => hz > 700));
  assert.equal(played("investigation").filter((s) => s.type === "square" && leadHz.has(s.hz)).length, 0);
  assert.ok(played("workshop").some((s) => s.type === "square" && leadHz.has(s.hz)));
});

test("le morceau boucle en rythme", () => {
  const theme = file.themes.find((t) => t.id === "theme-titre")!, step = secondsPerStep(theme), { ctx, engine, run } = rig();
  engine.unlock();
  engine.playTheme(theme.id);
  run(readLoop(theme).length * step * 1.2);
  const at = [...new Set(ctx.started.filter((s) => s.type === "sawtooth").map((s) => Math.round(s.at * 1e4) / 1e4))].sort((a, b) => a - b);
  assert.ok(at.at(-1)! > readLoop(theme).length * step, "il recommence");
  for (const x of at) assert.ok(Math.abs((x - at[0]!) / step - Math.round((x - at[0]!) / step)) < 0.02);
});

test("la musique baisse sous un jingle, s'efface sous un gros choc, puis revient", () => {
  for (const [cue, low] of [["scene_win", file.mix.duck_gain], ["blocked", file.mix.hush_gain]] as const) {
    const { engine, bus } = rig();
    engine.unlock();
    engine.cue(cue);
    const t = bus().duck.targets.map((x) => x.v);
    assert.deepEqual([Math.min(...t), t.at(-1)], [low, 1], cue);
  }
});

test("ambiances : fond continu, petits bruits irréguliers, fondu au changement de décor", () => {
  const { ctx, engine, run, timer } = rig();
  engine.unlock();
  engine.playBackdrop("cave");
  const fixed = () => ctx.started.filter((s) => s.stop === Infinity).length, beds = fixed();
  assert.ok(beds >= 2);
  run(30);
  assert.ok(ctx.started.length > beds + 8, "des gouttes tombent");
  engine.playBackdrop("chaufferie");
  assert.equal(fixed(), beds, "même ambiance : rien ne se coupe");
  engine.playBackdrop(null);
  assert.deepEqual([fixed(), timer.jobs.size], [0, 0]);
  for (const b of content.rules.backdrops) assert.doesNotThrow(() => engine.playBackdrop(b.id));
  assert.throws(() => engine.playBackdrop("plage"));
});

test("volumes séparés, et muet", () => {
  const { engine, bus } = rig({ music: 0.5, ambience: 0.2, sfx: 0, muted: false });
  engine.unlock();
  assert.deepEqual([bus().music.value, bus().ambience.value, bus().sfx.value, bus().master.value], [0.25, 0.2 * 0.2, 0, 1]);
  engine.setSettings({ ...SOUND, muted: true });
  assert.deepEqual([bus().music.value, bus().ambience.value, bus().master.value], [1, 1, 0]);
  assert.equal(engine.cue("ui_click"), false);
});

test("hors focus : fondu, arrêt complet, puis reprise sans rattraper les notes manquées", async () => {
  const { ctx, engine, bus, run, timer } = rig();
  engine.unlock();
  engine.playTheme("theme-titre");
  engine.playBackdrop("rail");
  run(1);
  engine.setAway(true);
  assert.deepEqual([bus().master.value, ctx.state], [0, "running"], "le fondu se termine avant la coupure");
  timer.fire();
  await null;
  assert.deepEqual([ctx.state, timer.jobs.size, engine.cue("scene_win")], ["suspended", 0, false]);
  const before = ctx.started.length;
  ctx.currentTime += 30;
  engine.setAway(false);
  await null;
  assert.deepEqual([ctx.state, bus().master.value], ["running", 1]);
  run(0.2);
  assert.ok(ctx.started.length > before && ctx.started.length - before < 30);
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

test("changer de morceau arrête l'ancien ; `null` coupe la musique mais pas l'ambiance", () => {
  const { ctx, engine, run, timer } = rig();
  engine.unlock();
  engine.playTheme("theme-titre");
  engine.playTheme("theme-titre");
  engine.playBackdrop("toit");
  assert.equal(timer.jobs.size, 1);
  engine.playTheme(null);
  assert.equal(timer.jobs.size, 1);
  engine.playBackdrop(null);
  const n = ctx.started.length;
  run(1);
  assert.deepEqual([ctx.started.length, timer.jobs.size], [n, 0]);
  assert.throws(() => engine.playTheme("inconnu"));
});

test("sans Web Audio, le jeu reste muet mais ne plante pas", () => {
  const engine = new AudioEngine(file, SOUND, () => { throw new Error("absent"); });
  assert.equal(engine.unlock(), false);
  engine.playTheme("theme-titre");
  engine.playBackdrop("toit");
  engine.setAway(true);
  engine.setSettings(SOUND);
  assert.equal(engine.cue("scene_win"), false);
});

test("les évènements de la scène font le bon bruit", () => {
  const door = scene4("4e-02").stage.zones;
  assert.equal(cueOf(file, { type: "zone", zone: "porte", state: "off", at: 0 }, door), "door_open");
  assert.equal(cueOf(file, { type: "zone", zone: "porte", state: "on", at: 0 }, door), "door_close");
  assert.equal(cueOf(file, { type: "zone", zone: "inconnue", state: "on", at: 0 }), "machine");
  assert.equal(cueOf(file, { type: "move", actor: "hero", x: 0, y: 0, how: "glide", at: 0 }), null);
  assert.equal(cueOf(file, { type: "end", at: 0 }), null);
  for (const s of allScenes) assert.ok(judge(s, s.solution_ast, content.rules).cases[0]!.events.some((e) => { const c = cueOf(file, e, s.stage.zones); return c !== null && c !== "block_tick"; }), `${s.id} serait muette`);
});
const scene4 = (id: string) => allScenes.find((s) => s.id.startsWith(id))!;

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

// Le son, sans navigateur : partitions, mise en mesure avec le compteur, limites de voix, coupure hors focus.
import assert from "node:assert/strict";
import { test } from "node:test";
import { AudioEngine, followFocus } from "../src/engine/audio/audio-engine.ts";
import { appearsNext, soundsOf } from "../src/engine/audio/cues.ts";
import { at, degree, layersAt, midiHz, secondsPerStep } from "../src/engine/audio/score.ts";
import { spawn } from "../src/engine/world.ts";
import { STEPS, STEPS_PER_BEAT } from "../src/schemas/audio.ts";
import { content, world } from "./outils.ts";

const file = content.audio;

/** Faux contexte audio : retient ce qui est programmé, avec une horloge que l'on avance à la main. */
class FakeParam { value = 1; log: [string, number, number][] = []; #put(k: string, v: number, t: number) { this.log.push([k, v, t]); this.value = v; } setValueAtTime(v: number, t: number) { this.#put("set", v, t); } linearRampToValueAtTime(v: number, t: number) { this.#put("lin", v, t); } exponentialRampToValueAtTime(v: number, t: number) { assert.ok(v > 0, "une rampe exponentielle ne peut pas atteindre 0"); this.#put("exp", v, t); } setTargetAtTime(v: number, t: number) { this.#put("target", v, t); } cancelScheduledValues() {} }
class FakeNode { gain = new FakeParam(); frequency = new FakeParam(); Q = new FakeParam(); detune = new FakeParam(); delayTime = new FakeParam(); threshold = new FakeParam(); knee = new FakeParam(); ratio = new FakeParam(); attack = new FakeParam(); release = new FakeParam(); type = ""; loop = false; buffer: unknown = null; from = -1; to = Infinity; connect() {} disconnect() {} start(t: number) { this.from = t; } stop(t: number) { this.to = Math.min(this.to, t); } }
class FakeContext {
  currentTime = 0; state = "running"; sampleRate = 8000; destination = new FakeNode(); sources: FakeNode[] = [];
  #node = () => new FakeNode();
  createGain = this.#node; createBiquadFilter = this.#node; createDynamicsCompressor = this.#node; createDelay = this.#node;
  createOscillator = () => { const n = new FakeNode(); this.sources.push(n); return n; };
  createBufferSource = this.createOscillator;
  createBuffer = (_: number, n: number) => ({ getChannelData: () => new Float32Array(n) });
  resume = async () => { this.state = "running"; }; suspend = async () => { this.state = "suspended"; };
}
const settings = { music_volume: 0.7, ambience_volume: 0.5, sfx_volume: 0.8, muted: false };
function setup() {
  const ctx = new FakeContext(), timers = new Map<number, () => void>(); let n = 0;
  const engine = new AudioEngine(file, settings, () => ctx as unknown as AudioContext, { set: (f) => { timers.set(++n, f); return n; }, clear: (id) => { timers.delete(id as number); } });
  return { ctx, engine, tick: () => { for (const f of [...timers.values()]) f(); }, timers };
}
const chapter = content.chapters[0]!;
const scene = (index = 6, face: "a" | "b" = "a") => ({ track: chapter.id, score: chapter.audio, face, index, rooms: 7 });

test("gammes : les degrés tombent juste, au-dessus et en dessous de l'octave", () => {
  assert.deepEqual([0, 1, 2, 7, 9, -1, -7].map((d) => degree("dorian", d)), [0, 2, 3, 12, 15, -2, -12]);
  assert.equal(midiHz(69), 440); assert.equal(midiHz(81), 880);
});

test("un battement du compteur fait exactement huit pas de musique, et ça avance : 135 temps par minute au moins", () => {
  for (const s of [file.menu, ...content.chapters.map((c) => c.audio)]) assert.ok(60 / (4 * secondsPerStep(s)) >= 135);
  for (const c of content.chapters) assert.ok(Math.abs(STEPS_PER_BEAT * secondsPerStep(c.audio) - c.audio.beat_frames / 60) < 1e-12);
});

test("les couches s'ajoutent en montant, et la fin de la face les a toutes", () => {
  for (const c of content.chapters) for (const f of c.faces) {
    const n = f.rooms.map((_, i) => layersAt(c.audio.layers, i, f.rooms.length).length);
    assert.equal(n[0], 4); assert.deepEqual(layersAt(c.audio.layers, 0, f.rooms.length).slice(0, 3), ["drums", "bass", "lead"]); assert.equal(n.at(-1), c.audio.layers.length); n.forEach((v, i) => assert.ok(i === 0 || v >= n[i - 1]!));
  }
});

test("chaque morceau joue vraiment, et les deux faces diffèrent", () => {
  for (const t of file.tracks) {
    const c = content.chapters.find((x) => x.id === t.id), score = c?.audio ?? file.menu, bars = t.progression.length;
    const all = (face: "a" | "b") => Array.from({ length: bars * STEPS }, (_, i) => at(t, score, i, score.layers, face));
    const a = all("a");
    for (const l of score.layers) assert.ok(a.some((s) => (l === "drums" ? s.hits.length : s.notes.some((x) => x.layer === l))), `${t.id} : ${l} se tait`);
    if (c) assert.notDeepEqual(all("b"), a);
    // Jamais un long vide : la musique avance toujours.
    let quiet = 0; for (const s of a) { quiet = s.notes.length || s.hits.length ? 0 : quiet + 1; assert.ok(quiet < 5, `${t.id} : trou de ${quiet} pas`); }
  }
});

test("la mélodie tombe juste : sur les temps forts, jamais un demi-ton contre l'accord", () => {
  for (const t of file.tracks) {
    const score = content.chapters.find((x) => x.id === t.id)?.audio ?? file.menu, bars = t.progression.length;
    for (let step = 0; step < bars * STEPS; step += 4) for (const n of at(t, score, step, ["lead"], "a").notes) {
      const chord = [0, 2, 4].map((d) => degree(score.scale, t.progression[Math.floor(step / STEPS)]! + d) % 12);
      for (const c of chord) assert.ok(![1, 11].includes((((n.midi - score.root_midi - c) % 12) + 12) % 12), `${t.id}, mesure ${Math.floor(step / STEPS) + 1}, pas ${step % STEPS}`);
    }
  }
});

test("la musique se recale sur le compteur sans trébucher : un demi-pas au plus", () => {
  const { ctx, engine } = setup(); engine.play(scene()); engine.unlock();
  const beat = chapter.audio.beat_frames / 60, sec = beat / STEPS_PER_BEAT;
  for (const frames of [42, 30, 11, 1]) {
    ctx.currentTime += 0.37; engine.pump(); const before = engine.cursor!.next; engine.sync(frames);
    const { step, next } = engine.cursor!, mine = next + ((STEPS_PER_BEAT - (step % STEPS_PER_BEAT)) % STEPS_PER_BEAT) * sec, off = (mine - (ctx.currentTime + frames / 60)) / beat;
    assert.ok(Math.abs(off - Math.round(off)) < 0.02, `écart de ${off} battement`);
    assert.ok(next >= ctx.currentTime); const jolt = (next - before) / sec; assert.ok(Math.abs(jolt - Math.floor(jolt + 0.5)) * sec <= sec / 2 && next - before <= sec, `accroc de ${jolt} pas`);
    engine.sync(frames); assert.deepEqual(engine.cursor, { step, next });
  }
});

test("jamais plus de voix que la limite, même en pleine cohue", () => {
  const { ctx, engine } = setup(); engine.play(scene()); engine.unlock();
  for (let i = 0; i < 300; i++) {
    ctx.currentTime += 0.03; engine.pump();
    for (const c of ["dash", "orb", "jump", "gate", "shard", "death"] as const) engine.cue(c);
    const live = ctx.sources.filter((s) => s.from <= ctx.currentTime && s.to > ctx.currentTime + 0.06).length;
    // Deux oscillateurs par note au plus, et le vent.
    assert.ok(live <= file.mix.max_voices * 2 + 4, `${live} sources`);
  }
  // Aucun son lancé ne reste allumé sans fin, hormis les deux souffles du vent et leurs deux vagues.
  assert.equal(ctx.sources.filter((s) => s.from >= 0 && s.to === Infinity).length, 4);
});

test("anti-saturation : le même son deux fois de suite ne part qu'une fois", () => {
  const { ctx, engine } = setup(); engine.unlock();
  assert.ok(engine.cue("dash")); assert.ok(!engine.cue("dash")); ctx.currentTime += 0.2; assert.ok(engine.cue("dash"));
  assert.ok(!engine.cue("exit"), "silence voulu");
});

test("muet ou hors focus : rien n'est programmé, et tout s'endort", async () => {
  const { ctx, engine, tick, timers } = setup(); engine.play(scene()); engine.unlock();
  engine.setSettings({ ...settings, muted: true }); assert.ok(!engine.cue("dash"));
  engine.setSettings(settings); assert.ok(engine.cue("dash"));
  engine.setAway(true); assert.ok(!engine.cue("jump")); tick(); await Promise.resolve();
  assert.equal(ctx.state, "suspended"); assert.equal(timers.size, 0);
  engine.setAway(false); await Promise.resolve(); assert.equal(ctx.state, "running"); assert.ok(engine.cue("jump"));
});

test("le son attend un geste, et un appareil muet n'arrête pas le jeu", () => {
  const { engine } = setup(); engine.play(scene()); assert.ok(!engine.cue("jump"));
  const none = new AudioEngine(file, settings, () => { throw new Error("interdit"); }); assert.ok(!none.unlock()); assert.ok(!none.cue("jump")); none.setWaiting(true); none.sync(4); none.playMenu();
});

test("suivi du focus : branché puis débranché", () => {
  const on: Record<string, () => void> = {}, calls: boolean[] = [], bus = { addEventListener: (k: string, f: () => void) => { on[k] = f; }, removeEventListener: (k: string) => { delete on[k]; } };
  const win = { ...bus, document: { ...bus, hidden: false, hasFocus: () => false } }, off = followFocus({ setAway: (a: boolean) => { calls.push(a); } }, win as unknown as Window);
  on.blur!(); win.document.hasFocus = () => true; on.focus!(); assert.deepEqual(calls, [true, false]);
  off(); assert.deepEqual(Object.keys(on), []);
});

test("la hauteur des sons dit quelque chose : ×3/2 sonne une quinte, le battement monte avant un bloc", () => {
  const w = world({ pulse: { cycle: 4, start: 1 }, entities: [{ kind: "pulse-block", id: "b", x: 20, y: 12, w: 2, h: 1, when: { type: "multiple", of: 3 } }] }, { beat: 30 }), s = { ...spawn(w), t: 30 };
  assert.deepEqual(soundsOf({ type: "gate", x: 0, y: 0, k: { num: 3, den: 2 } }, w, s), [{ cue: "gate", rate: 1.5 }]);
  assert.ok(appearsNext(w, 30)); assert.ok(!appearsNext(w, 0)); assert.ok(!appearsNext(w, 60));
  assert.deepEqual(soundsOf({ type: "beat", n: 2 }, w, s), [{ cue: "beat-warning", rate: 9 / 8 }]);
  assert.equal(soundsOf({ type: "orb", x: 0, y: 0, charge: -3, refills: true }, w, s)[0]!.cue, "orb-negative");
});

import assert from "node:assert/strict";
import { test } from "node:test";
import { AudioEngine } from "../src/audio/engine.ts";
import { AmbienceSound, Cue, MusicMood, MusicScreen } from "../src/schemas/audio.ts";
import { content, dice } from "./helpers.ts";

/** Une fausse carte son : elle note ce qu'on lui demande et refuse, comme une vraie, les valeurs impossibles */
function fake(data = content.audio) {
  const log = { started: 0, live: new Set<object>(), peak: 0, timers: new Set<() => void>() };
  const ctx: any = { currentTime: 0, sampleRate: 8000, state: "suspended", destination: {}, resume: async () => { ctx.state = "running"; }, suspend: async () => { ctx.state = "suspended"; }, close: async () => { ctx.state = "closed"; } };
  const ok = (v: number, t = 0) => { assert.ok(Number.isFinite(v) && Number.isFinite(t) && t >= 0, `valeur ${v} à ${t}`); };
  const param = (value: number) => { const p: any = { value, cancelScheduledValues: () => p, setValueAtTime: (v: number, t: number) => { ok(v, t); p.value = v; return p; }, linearRampToValueAtTime: (v: number, t: number) => { ok(v, t); p.value = v; return p; }, exponentialRampToValueAtTime: (v: number, t: number) => { ok(v, t); assert.ok(v > 0); return p; } }; return p; };
  const node = (extra: object = {}) => { const n: any = { connect: (to: unknown) => { assert.ok(to); return to; }, disconnect: () => {}, ...extra }; return n; };
  const source = (extra: object) => { const n = node({ ...extra, end: Infinity, start: (t = ctx.currentTime) => { ok(t); assert.ok(t >= ctx.currentTime - 1e-9, "son lancé dans le passé"); log.started++; log.live.add(n); }, stop: (t: number) => { ok(t); n.end = t; } }); return n; };
  Object.assign(ctx, {
    createGain: () => node({ gain: param(1) }), createBiquadFilter: () => node({ frequency: param(350), Q: param(1) }), createOscillator: () => source({ frequency: param(440) }), createBufferSource: () => source({}),
    createDynamicsCompressor: () => node(Object.fromEntries(["threshold", "knee", "ratio", "attack", "release"].map((k) => [k, param(0)]))), createBuffer: (_: number, n: number) => ({ getChannelData: () => new Float32Array(n) }),
  });
  const engine = new AudioEngine(data, { create: () => ctx, random: dice(7), every: (run) => { log.timers.add(run); return () => log.timers.delete(run); } });
  const pass = async (seconds: number) => {
    for (let t = 0; t < seconds; t += 0.1) {
      if (ctx.state === "running") ctx.currentTime += 0.1;
      for (const n of log.live as Set<any>) if (n.end <= ctx.currentTime) { log.live.delete(n); n.onended?.(); }
      for (const run of log.timers) run();
      log.peak = Math.max(log.peak, log.live.size);
      await null;
    }
  };
  return { engine, ctx, log, pass };
}

test("aucun son avant le premier geste du joueur, et aucune erreur sans carte son", () => {
  const { engine, log } = fake();
  engine.setVolumes(content.settings); engine.setMusic("title"); engine.setAmbience(["rain"]);
  assert.equal(engine.play("click"), false);
  assert.equal(log.started, 0);
  const none = new AudioEngine(content.audio, { create: () => { throw new Error("NotSupported"); } });
  none.start(); none.setMusic("title"); none.setPresence("hidden");
  assert.equal(none.play("click"), false);
  none.dispose();
});
test("tous les bruitages, ambiances, morceaux et écrans se jouent", async () => {
  const { engine, log, pass } = fake();
  engine.setVolumes(content.settings); engine.start(); await pass(0.2);
  for (const cue of Cue.options) { assert.ok(engine.play(cue), cue); await pass(3); }
  for (const s of AmbienceSound.options) { const n = log.started; engine.setAmbience([s]); await pass(20); assert.ok(log.started > n, s); }
  engine.setAmbience([]); await pass(5);
  for (const mood of MusicMood.options) for (const screen of MusicScreen.options) { const n = log.started; engine.setMusic(screen, mood); await pass(12); assert.ok(log.started > n + 5, `${mood} ${screen}`); }
  engine.stopMusic(); await pass(8);
  assert.equal(log.live.size, 0, "rien ne continue à jouer dans le vide");
});
test("anti-saturation : des bruitages en rafale restent sous la limite", async () => {
  const { engine, log, pass } = fake(), { limits, sfx } = content.audio, roll = dice(1);
  engine.setVolumes(content.settings); engine.start(); await pass(0.1);
  assert.ok(engine.play("step") && !engine.play("step"), "délai minimal entre deux pas");
  let played = 0;
  for (let i = 0; i < 400; i++) { for (let j = 0; j < 20; j++) if (engine.play(Cue.options[Math.floor(roll() * Cue.options.length)]!)) played++; assert.ok(engine.voices <= limits.max_voices); if (i % 2) await pass(0.1); }
  const layers = Math.max(...Object.values(sfx).map((s) => s.layers.length));
  assert.ok(played > 50 && log.peak <= (limits.max_voices + 4) * layers, `${played} joués, ${log.peak} sources`);
});
test("quand tout est occupé, un son important prend la place d'un petit", async () => {
  const tight = structuredClone(content.audio);
  tight.limits.max_voices = 4; for (const s of Object.values(tight.sfx)) { s.cooldown_ms = 0; s.max_voices = 9; }
  const { engine: small, pass } = fake(tight);
  small.setVolumes(content.settings); small.start(); await pass(0.1);
  for (let i = 0; i < 4; i++) assert.ok(small.play("step"));
  assert.equal(small.play("step"), false);
  assert.ok(small.play("contradiction"));
  assert.equal(small.voices, 4);
});
test("onglet caché : le son s'éteint puis s'arrête, et la musique reprend sans rafale", async () => {
  const { engine, ctx, log, pass } = fake();
  engine.setVolumes(content.settings); engine.start(); engine.setMusic("explore", "fog"); engine.setAmbience(["sea", "clock"]); await pass(4);
  engine.setPresence("hidden");
  assert.equal(engine.play("click"), false);
  await pass(1);
  assert.equal(ctx.state, "suspended");
  ctx.currentTime += 600; // dix minutes plus tard
  const n = log.started;
  engine.setPresence("here"); await pass(0.3);
  assert.equal(ctx.state, "running");
  assert.ok(log.started - n < 25, `${log.started - n} sons d'un coup`);
  engine.setPresence("hidden"); engine.setPresence("here"); await pass(2);
  assert.equal(ctx.state, "running", "un aller-retour rapide ne coupe pas le son");
  engine.dispose();
  assert.equal(log.timers.size, 0);
});
test("muet et volume à zéro : aucun bruitage", async () => {
  const { engine, pass } = fake();
  engine.start(); await pass(0.1);
  engine.setVolumes({ ...content.settings, muted: true }); assert.equal(engine.play("click"), false);
  engine.setVolumes({ ...content.settings, sfx_volume: 0 }); assert.equal(engine.play("click"), false);
  engine.setVolumes(content.settings); assert.equal(engine.play("click"), true);
});

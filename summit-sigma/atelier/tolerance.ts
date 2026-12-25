// Quelles salles pardonnent le moins ? Le robot rejoue ses trajets avec des mains humaines : chaque appui tombe
// un peu trop tôt ou un peu trop tard (écart type de 2 images, soit 33 millièmes de seconde).
//
//   npm run tolerance               toutes les salles
//   npm run tolerance -- c1-a3 …    seulement celles-ci
//
// Il cherche d'abord un trajet prudent, dans une version sévère de la salle : pics épaissis de 2 pixels, blocs qui
// arrivent 1/6 de seconde plus tard et partent 1/6 plus tôt, rayons l'inverse, dalles plus pressées. « serré » : la
// salle ne se franchit pas avec cette marge. Le pourcentage est la part d'essais tremblants réussis : il compare les
// salles entre elles, sans rien prédire, car un joueur corrige sa trajectoire en vol et le robot non.

import { execFile } from "node:child_process";
import { readRawContent } from "../src/content/load-node.ts";
import { applyVariant } from "../src/content/resolve.ts";
import type { Input } from "../src/engine/types.ts";
import type { Chapter, Room } from "../src/schemas/chapters.ts";
import type { PhysicsFile } from "../src/schemas/physics.ts";
import type { World } from "../src/engine/types.ts";
import { advance } from "../src/engine/stepPhysics.ts";
import { buildWorld, spawn } from "../src/engine/world.ts";
import { world } from "./monde.ts";
import { replay, search } from "./recherche.ts";

const raw = readRawContent(), physics = (raw.physics as PhysicsFile).physics, TRIES = 300, SPREAD = 2;
const rooms = raw.chapters.flatMap((c) => { const d = c.data as Chapter; return d.faces.flatMap((f) => f.rooms.map((room) => ({ room, beat: d.audio.beat_frames }))); });

/** Hasard reproductible, et tirage gaussien. */
function dice(seed: number) { let a = seed; const u = () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; }; return () => Math.sqrt(-2 * Math.log(u() || 1e-9)) * Math.cos(2 * Math.PI * u()); }
/** Les mêmes gestes, chacun décalé de quelques images. */
function shaky(keys: Input[], g: () => number): Input[] {
  const out = keys.map((k) => ({ ...k }));
  for (const c of ["h", "v", "jump", "dash"] as const) {
    const cuts = [0]; for (let i = 1; i < keys.length; i++) if (keys[i]![c] !== keys[i - 1]![c]) cuts.push(i);
    const at = cuts.map((i) => (i === 0 ? 0 : i + Math.round(g() * SPREAD)));
    for (let k = 1; k < at.length; k++) at[k] = Math.max(at[k]!, at[k - 1]! + 1);
    cuts.forEach((i, k) => { for (let j = at[k]!; j < (at[k + 1] ?? keys.length); j++) if (out[j]) (out[j] as Record<string, unknown>)[c] = keys[i]![c]; });
  }
  return [...out, ...Array.from({ length: 20 }, () => ({ ...keys.at(-1)! }))];
}
/** La même salle, sans indulgence : si elle se franchit ainsi, elle laisse de la marge. */
function severe(room: Room, beat: number): World {
  const p = { ...physics, pulse: { block_grace: 10, beam_grace: 0 }, crumble: { ...physics.crumble, delay_frames: physics.crumble.delay_frames - 8 }, jump: { ...physics.jump, coyote_frames: 2, buffer_frames: 1 } };
  const w = buildWorld(room, { physics: p, spike_forgiveness: -2, extra_dash: 0, infinite_dash: false, invulnerable: false }, beat);
  if (w.cycle === 1) return w;
  // Chaque battement est coupé en k morceaux ; on retire le premier et le dernier de chaque période sûre.
  const k = Math.round(beat / 10) as number, n = w.cycle * k, sub = (on: boolean[], solid: boolean) => {
    const fine = Array.from({ length: n + 1 }, (_, i) => (i ? on[Math.floor((i - 1) / k) + 1]! : false)), near = (i: number) => [i, i === 1 ? n : i - 1, i === n ? 1 : i + 1].map((j) => fine[j]!);
    return fine.map((_, i) => (i === 0 ? false : solid ? near(i).every(Boolean) : near(i).some(Boolean)));
  };
  return { ...w, beat: beat / k, cycle: n, first: (w.first - 1) * k + 1, pulse_blocks: w.pulse_blocks.map((b) => ({ ...b, on: sub(b.on, true) })), beams: w.beams.map((b) => ({ ...b, on: sub(b.on, false) })) };
}
/** Avec un compteur, un joueur attend le bon nombre avant de partir : on essaie chaque battement de départ. */
function patient(w: World, beat: number): { found: boolean; keys: Input[] }[] {
  const out: { found: boolean; keys: Input[] }[] = [], still: Input = { h: 0, v: 0, jump: false, dash: false, grab: false };
  for (let k = 0; k < 24 && out.length < 2; k++) {
    const s = spawn(w), pause: Input[] = [];
    for (let i = 0; i < k * (beat / 2) && !s.dead; i++) { const key = i === 0 ? { ...still, h: s.face } : still; pause.push(key); advance(w, s, key); }
    const r = search(w, { from: s, weight: 1.6, maxNodes: 30_000 });
    if (r.found) out.push({ found: true, keys: [...pause, ...r.keys] });
  }
  return out;
}
function measure(id: string): { safe: boolean; rate: number }[] {
  const { room, beat } = rooms.find((r) => r.room.id === id)!;
  return room.variants.map((v) => {
    const live = applyVariant(room, v), w = world(live, physics, beat), hard = severe(live, beat), g = dice(7), rate = (keys: Input[]) => { let ok = 0; for (let i = 0; i < TRIES; i++) if (replay(w, shaky(keys, g))) ok++; return ok / TRIES; };
    const safe = (w.cycle > 1 ? patient(hard, w.beat) : [true, false].map((noGrab) => search(hard, { weight: 1.6, maxNodes: noGrab ? 300_000 : 80_000, noGrab }))).filter((r) => r.found && replay(w, r.keys));
    if (safe.length) return { safe: true, rate: Math.max(...safe.map((r) => rate(r.keys))) };
    const r = search(w, { weight: 1.3, maxNodes: 200_000 });
    return { safe: false, rate: r.found ? rate(r.keys) : 0 };
  });
}
const args = process.argv.slice(2);
if (args[0] === "--un") process.stdout.write(JSON.stringify(measure(args[1]!)));
else {
  const queue = rooms.map((r) => r.room).filter((r) => !args.length || args.includes(r.id)), out = new Map<string, { safe: boolean; rate: number }[]>();
  await Promise.all(Array.from({ length: 4 }, async () => { for (let r = queue.shift(); r; r = queue.shift()) { const id = r.id; await new Promise<void>((done) => execFile(process.execPath, [import.meta.filename, "--un", id], (e, s) => { if (!e) out.set(id, JSON.parse(s)); else console.log(id, e.message); done(); })); } }));
  for (const { room } of rooms) { const m = out.get(room.id); if (m) console.log(`${room.id}  difficulté ${String(room.difficulty).padStart(2)}   ${m.map((x) => `${String(Math.round(x.rate * 100)).padStart(3)} %${x.safe ? "       " : " serré "}`).join(" ")}  ${room.name}`); }
}

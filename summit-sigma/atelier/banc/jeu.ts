// Banc d'essai : le vrai moteur, la vraie partie et le vrai son, avec un dessin provisoire. Rien n'est sauvegardé.
import contentJson from "virtual:content";
import type { Content } from "../../src/content/types.ts";
import { AudioEngine, followFocus } from "../../src/engine/audio/audio-engine.ts";
import { soundsOf } from "../../src/engine/audio/cues.ts";
import { Climb } from "../../src/engine/climb.ts";
import { isOpen, orbBit, shardBit } from "../../src/engine/maths/charge.ts";
import { imageOf } from "../../src/engine/maths/mirror.ts";
import { forecast, upcoming } from "../../src/engine/maths/pulse.ts";
import { newProfile, roomOf } from "../../src/engine/profile.ts";
import { retrace } from "../../src/engine/replay.ts";
import type { Recording, Trace } from "../../src/engine/replay.ts";
import { NO_ASSIST, rulesFor } from "../../src/engine/rules.ts";
import type { Input } from "../../src/engine/types.ts";
import { buildVariant } from "../../src/engine/world.ts";
import { opLabel, predicateLabel } from "../../src/maths/predicates.ts";
import { minus } from "../../src/maths/format.ts";
import { ratioLabel } from "../../src/maths/ratio.ts";
import type { Entity } from "../../src/schemas/entities.ts";
import { drawRoom } from "../dessin.ts";

const content = contentJson as unknown as Content, $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const canvas = $<HTMLCanvasElement>("ecran"), g = canvas.getContext("2d")!, S = canvas.width / 320, BAND = 26;
const profile = newProfile(content);
for (const c of content.chapters) for (const f of c.faces) for (const r of f.rooms) roomOf(profile, r.id).clears = 1;
profile.collectibles = content.collectibles.map((b) => b.id); profile.achievements = content.achievements.map((a) => a.id);
const audio = new AudioEngine(content.audio, profile.settings), ghosts = new Map<string, Recording>();
followFocus(audio);

let climb!: Climb, back: HTMLImageElement | null = null, ghost: Trace | null = null, shake = 0, note = "", noteFor = 0, paused = false;
const trail: { x: number; y: number; life: number }[] = [], sparks: { x: number; y: number; vx: number; vy: number; life: number; color: string }[] = [];
const DYNAMIC = new Set<Entity["kind"]>(["pulse-block", "pulse-beam", "crumble", "door", "refill", "charge-orb", "shard"]);
const chapterNow = () => content.chapters.find((c) => c.id === climb.at.chapter)!, palette = () => { const t = chapterNow().theme; return climb.index >= climb.rooms.length / 2 ? t.to : t.from; };

function prepare(): void {
  const room = climb.world.room, img = new Image();
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(drawRoom({ ...room, entities: room.entities.filter((e) => !DYNAMIC.has(e.kind)) }, palette(), { play: { hints: climb.hints } }));
  img.onload = () => { back = img; };
  const r = $<HTMLInputElement>("fantome").checked ? ghosts.get(room.id) : undefined;
  ghost = r ? retrace(buildVariant(climb.room, climb.room.variants.find((v) => v.id === r.variant)!, rulesFor(content.physics, r.profile, NO_ASSIST), chapterNow().audio.beat_frames), r) : null;
}
function enter(id: string): void {
  for (const c of content.chapters) for (const f of c.faces) if (f.rooms.some((r) => r.id === id)) climb = new Climb(content, profile, { chapter: c.id, face: f.id }, id);
  scene(); back = null; prepare();
}
function scene(): void { audio.setWaiting(true); const c = chapterNow(); $<HTMLSelectElement>("salle").value = climb.room.id; audio.play({ track: c.id, score: c.audio, face: climb.at.face, index: climb.index, rooms: climb.rooms.length }); }

// ── Clavier ──
const down = new Set<string>(), has = (...k: string[]) => k.some((x) => down.has(x));
addEventListener("keydown", (e) => {
  if (e.target instanceof HTMLSelectElement) return;
  audio.unlock();
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) e.preventDefault();
  if (e.repeat) return;
  down.add(e.code);
  if (e.code === "KeyR") handle(climb.retry());
  if (e.code === "KeyP") paused = !paused;
});
addEventListener("keyup", (e) => down.delete(e.code)); addEventListener("blur", () => down.clear()); addEventListener("pointerdown", () => audio.unlock());
const axis = (minusKeys: string[], plusKeys: string[]): -1 | 0 | 1 => ((has(...plusKeys) ? 1 : 0) - (has(...minusKeys) ? 1 : 0)) as -1 | 0 | 1;
// Codes physiques : KeyW est la touche Z d'un clavier français, KeyA la touche Q.
const input = (): Input => ({ h: axis(["ArrowLeft", "KeyA"], ["ArrowRight", "KeyD"]), v: axis(["ArrowUp", "KeyW"], ["ArrowDown", "KeyS"]), jump: has("Space", "KeyC", "KeyJ"), dash: has("KeyX", "KeyK"), grab: has("KeyZ", "KeyL", "ShiftLeft", "ShiftRight") });

function burst(x: number, y: number, n: number, color: string): void { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; sparks.push({ x, y, vx: Math.cos(a) * (1 + (i % 3) * 0.6), vy: Math.sin(a) * (1 + (i % 3) * 0.6), life: 18, color }); } }
function handle(events: ReturnType<Climb["tick"]>): void {
  const pal = palette();
  for (const e of events) {
    for (const s of soundsOf(e, climb.world, climb.state)) audio.cue(s.cue, s.rate);
    if (e.type === "death") { shake = content.physics.physics.death.shake_frames; burst(e.x, e.y, 14, pal.player); }
    if (e.type === "orb" || e.type === "shard" || e.type === "refill" || e.type === "berry") burst(e.x, e.y, 8, "#8CF5B0");
    if (e.type === "room-cleared") {
      const r = e.result, name = { sigma: "Σ", or: "or", argent: "argent" };
      if (r.record) ghosts.set(r.room, r.record);
      note = `${(r.frames / 60).toFixed(2).replace(".", ",")} s${r.medal ? `, médaille ${name[r.medal]}` : ""}${r.berry ? `, ${content.collectibles.find((b) => b.id === r.berry!.id)!.name}` : ""}`; noteFor = 150;
    }
    if (e.type === "face-cleared") { const ids = content.chapters.flatMap((c) => c.faces.flatMap((f) => f.rooms.map((r) => r.id))); enter(ids[(ids.indexOf(climb.room.id) + 1) % ids.length]!); return; }
    if (e.type === "respawn") prepare();
    if (e.type === "room-entered") { scene(); prepare(); }
  }
}
const inTune = () => climb.world.cycle > 1 && audio.scene?.track === climb.at.chapter;
function tick(): void {
  const t = climb.state.t, b = climb.world.beat;
  handle(climb.tick(input()));
  // La musique ne s'étouffe qu'en découvrant une salle, jamais après une mort. Elle ne se recale que s'il y a un compteur.
  if (t === 0 && climb.state.t === 1) { audio.setWaiting(false); if (inTune()) audio.sync(b - 1); }
  else if (inTune() && climb.state.t > 0 && climb.state.t % b === 0) audio.sync(b);
  if (climb.state.dash > 0 || climb.state.kn > climb.state.kd) trail.push({ x: climb.state.x, y: climb.state.y, life: 14 });
  for (const l of [trail, sparks]) for (let i = l.length - 1; i >= 0; i--) if (--l[i]!.life <= 0) l.splice(i, 1);
  for (const s of sparks) { s.x += s.vx; s.y += s.vy; }
  if (shake > 0) shake--; if (noteFor > 0) noteFor--;
}

// ── Dessin ──
function text(s: string, x: number, y: number, size = 8, color = "#FFFFFF"): void { g.font = `700 ${size}px Verdana, sans-serif`; g.textAlign = "center"; g.lineWidth = 2; g.strokeStyle = palette().sky_top; g.lineJoin = "round"; g.strokeText(s, x, y); g.fillStyle = color; g.fillText(s, x, y); }
function draw(): void {
  const w = climb.world, s = climb.state, pal = palette(), k = content.physics.physics.death.shake_px;
  g.setTransform(S, 0, 0, S, 0, 0); g.globalAlpha = 1; g.fillStyle = "#0C0A18"; g.fillRect(0, 0, 320, 176 + BAND); g.save(); g.beginPath(); g.rect(0, BAND, 320, 176); g.clip(); g.translate(0, BAND);
  if (shake > 0) g.translate(Math.sin(shake * 2.3) * k * (shake / 9), Math.cos(shake * 3.1) * k * (shake / 9));
  if (back) g.drawImage(back, 0, 0, 320, 176);
  const e = (id: string) => w.room.entities.find((x) => x.id === id)!;
  for (const b of [...w.beams.map((x) => ({ ...x, beam: true })), ...w.pulse_blocks.map((x) => ({ ...x, beam: false }))]) {
    const f = forecast(w, b.on, s.t), c = b.beam ? pal.danger : pal.maths, x = e(b.id);
    g.fillStyle = g.strokeStyle = c; g.lineWidth = 1; g.globalAlpha = f.active ? (b.beam ? 0.75 : 0.85) : 0.12; g.fillRect(b.x, b.y, b.w, b.h);
    g.globalAlpha = f.active ? 1 : 0.55; g.strokeRect(b.x + 0.5, b.y + 0.5, b.w - 1, b.h - 1); g.globalAlpha = 1;
    // Décompte : une pastille par battement avant le changement (trois au plus). À la dernière, le bloc se remplit ; avant de partir, il clignote.
    if (f.in !== null) {
      const left = Math.ceil(f.in / w.beat), k = 1 - (f.in - (left - 1) * w.beat) / w.beat;
      if (!f.active && left === 1) { g.globalAlpha = 0.5; if (b.h > b.w * 1.5) g.fillRect(b.x, b.y + b.h * (1 - k), b.w, b.h * k); else g.fillRect(b.x, b.y, b.w * k, b.h); g.globalAlpha = 1; }
      if (!f.active && left <= 3) for (let i = 0; i < left; i++) { g.beginPath(); g.arc(b.x + b.w / 2 + (i - (left - 1) / 2) * 6, b.y + Math.min(b.h / 2, 24) + (b.h > 12 ? 11 : 9), 1.8, 0, 7); g.fillStyle = "#FFFFFF"; g.fill(); }
      if (f.active && f.in < 18 && Math.floor(f.in / 3) % 2) { g.fillStyle = "#FFFFFF"; g.globalAlpha = 0.55; g.fillRect(b.x, b.y, b.w, b.h); g.globalAlpha = 1; }
    }
    if (x.kind === "pulse-block" || x.kind === "pulse-beam") text(predicateLabel(x.when), b.x + b.w / 2, b.y + Math.min(b.h / 2, 24) + 3);
  }
  w.crumbles.forEach((c, i) => { const t = s.timers[w.refills.length + i]!, solid = t === 0 || t > w.rules.physics.crumble.respawn_frames; g.globalAlpha = solid ? 0.8 : 0.15; g.fillStyle = pal.rock_edge; g.fillRect(c.x + (solid && t ? (t % 4) / 2 - 1 : 0), c.y, c.w, c.h); });
  g.globalAlpha = 1;
  for (const d of w.doors) { const open = isOpen(w, s, d.e); g.globalAlpha = open ? 0.15 : 0.8; g.fillStyle = open ? "#8CF5B0" : pal.maths; g.fillRect(d.x, d.y, d.w, d.h); g.globalAlpha = 1; text(d.e.opens.type === "charge" ? predicateLabel(d.e.opens.when) : "◆", d.x + d.w / 2, d.y - 3); }
  const disc = (x: number, y: number, r: number, fill: string | null, line: string) => { g.beginPath(); g.arc(x, y, r, 0, 7); if (fill) { g.fillStyle = fill; g.fill(); } g.strokeStyle = line; g.lineWidth = 1.4; g.stroke(); };
  w.refills.forEach((r, i) => { g.globalAlpha = s.timers[i] ? 0.2 : 1; disc(r.x, r.y, 4, "#8CF5B0", "#FFFFFF"); });
  g.globalAlpha = 1;
  w.orbs.forEach((o, i) => { if (s.taken & orbBit(w, i)) return; disc(o.x, o.y, 7, o.refills ? "#2E8B62" : pal.rock, o.refills ? "#8CF5B0" : pal.maths); text(opLabel(o.op), o.x, o.y + 2.5, 6.5); });
  w.shards.forEach((d, i) => { if (!(s.taken & shardBit(i))) disc(d.x, d.y, 4, d.by_image ? null : pal.maths, pal.maths); });
  if (w.berry && s.berry === "there") { const b = w.berry; disc(b.x * 8, b.y * 8, 4.6, b.kind === "cristal" ? "#7DE3FF" : "#FF4F6D", "#FFFFFF"); if (b.kind === "fraise-ailee") text("ᐯ ᐯ", b.x * 8, b.y * 8 - 6, 5); if (b.condition) text(predicateLabel(b.condition.when), b.x * 8, b.y * 8 - 7, 6.5); }

  const body = (x: number, y: number, up: number, color: string, face: number) => { g.fillStyle = color; g.beginPath(); g.roundRect(x, y, 8, 11, 2.5); g.fill(); g.fillStyle = pal.rock; g.fillRect(x + (face > 0 ? 4.5 : 1.5), y + (up > 0 ? 3 : 6.5), 2, 2); };
  if (ghost && s.t > 0 && ghost[s.t - 1]) { const q = ghost[s.t - 1]!; g.globalAlpha = 0.3; body(q.x, q.y, q.g, "#FFFFFF", q.face); }
  for (const q of trail) { g.globalAlpha = q.life / 28; body(q.x, q.y, 1, pal.player_empty, 1); }
  g.globalAlpha = 1;
  if (climb.phase !== "dying") {
    const color = s.dashes > 0 || (w.dashes === 0 && s.dashes === 0) ? pal.player : pal.player_empty;
    if (w.room.mirror) { const q = imageOf(w, s.x + 4, s.y + 5.5); g.globalAlpha = 0.35; g.strokeStyle = pal.maths; g.lineWidth = 0.7; g.beginPath(); g.moveTo(s.x + 4, s.y + 5.5); g.lineTo(q.x, q.y); g.stroke(); g.globalAlpha = 0.6; body(q.x - 4, q.y - 5.5, s.g, pal.maths, -s.face); g.globalAlpha = 1; }
    // Fatigue : le grimpeur rougit, puis lâche.
    const p = w.rules.physics.climb, tired = s.stamina <= p.tired_at && Math.floor(s.t / 5) % 2 === 0;
    body(s.x, s.y, s.g, tired ? pal.danger : color, s.face);
    if (s.grip || s.stamina < p.stamina) { g.fillStyle = "#00000088"; g.fillRect(s.x - 1, s.y + 13, 10, 1.6); g.fillStyle = s.stamina <= p.tired_at ? pal.danger : "#8CF5B0"; g.fillRect(s.x - 1, s.y + 13, 10 * Math.max(0, s.stamina / p.stamina), 1.6); }
    if (s.grip) { g.fillStyle = pal.player; g.fillRect(s.grip > 0 ? s.x + 7 : s.x - 1, s.y + 3, 2, 2.5); }
    if (w.room.charge_start !== null) text(minus(s.charge), s.x + 4, s.y - 4, 8, "#8CF5B0");
    if (s.kn > 0 && w.gates.length) text(ratioLabel({ form: "fraction", num: s.kn, den: s.kd }), s.x + 4, s.y - 4, 7, "#FFC857");
  }
  for (const q of sparks) { g.globalAlpha = q.life / 18; g.fillStyle = q.color; g.fillRect(q.x - 1, q.y - 1, 2, 2); }
  g.globalAlpha = 1;
  if (s.t === 0 && climb.room.hint) text(climb.room.hint, 160, 20, 7);
  if (noteFor > 0) text(note, 160, 52, 8, "#FFC857");
  if (paused) text("PAUSE", 160, 90, 20);
  g.restore();
  if (w.cycle > 1) {
    // La frise, au-dessus de la salle pour ne rien cacher : le nombre du moment dans son cadre, les suivants qui arrivent.
    const k = (s.t % w.beat) / w.beat, hit = s.t % w.beat < 6 && s.t > 0 ? 1.18 : 1;
    upcoming(w, s.t, 5).forEach((n, i) => { const x = 154 + i * 24 - (i ? k * k * k * 7 : 0); g.globalAlpha = i === 0 ? 1 : 0.85 - i * 0.14; text(String(n), x, i === 0 ? 20 : 18, i === 0 ? 17 * hit : 10, i === 0 ? pal.maths : "#FFFFFF"); });
    g.globalAlpha = 1; g.strokeStyle = pal.maths; g.lineWidth = 1.2; g.beginPath(); g.roundRect(141, 2, 26, 22, 4); g.stroke();
    g.fillStyle = pal.maths; g.fillRect(143, 21.3, 22 * k, 1.4);
  }
  $("etat").textContent = `${climb.deaths} mort${climb.deaths > 1 ? "s" : ""} · ${(s.t / 60).toFixed(1).replace(".", ",")} s · tirage ${climb.room.variants[climb.variant]!.id}`;
}

// ── Réglages ──
const rooms = $<HTMLSelectElement>("salle"), blurAfter = (el: HTMLElement, f: () => void) => el.addEventListener("change", () => { f(); el.blur(); });
for (const c of content.chapters) for (const f of c.faces) { const o = document.createElement("optgroup"); o.label = `${c.name}, face ${f.id.toUpperCase()}`; f.rooms.forEach((r, i) => o.append(new Option(`${c.order}${f.id.toUpperCase()}${i + 1}. ${r.name}`, r.id))); rooms.append(o); }
blurAfter(rooms, () => enter(rooms.value));
const level = $<HTMLSelectElement>("profil"); for (const p of content.physics.profiles) level.append(new Option(p.name, p.id, p.is_default, p.is_default)); blurAfter(level, () => { profile.settings.difficulty = level.value; climb.refresh(); });
const speed = $<HTMLSelectElement>("vitesse"), a = profile.settings.assist; for (const v of [100, 90, 80, 70, 60, 50]) speed.append(new Option(`${v} %`, String(v))); blurAfter(speed, () => { a["game-speed"] = Number(speed.value); audio.setSpeed(a["game-speed"] / 100); });
blurAfter($("indices"), () => { a["reveal-maths"] = $<HTMLInputElement>("indices").checked; prepare(); }); blurAfter($("infini"), () => { a["infinite-dash"] = $<HTMLInputElement>("infini").checked; climb.refresh(); }); blurAfter($("fantome"), prepare);
// Écouter les morceaux à part, sans jouer.
const songs = $<HTMLSelectElement>("morceau"); songs.append(new Option("celle de la salle", ""), new Option("Menu", "menu")); for (const c of content.chapters) for (const f of ["a", "b"] as const) songs.append(new Option(`${c.name}, face ${f.toUpperCase()}`, `${c.id}/${f}`));
blurAfter(songs, () => {
  audio.unlock(); const [id, face] = songs.value.split("/") as [string, "a" | "b"];
  if (!id) return scene();
  if (id === "menu") return audio.playMenu();
  const c = content.chapters.find((x) => x.id === id)!; audio.setWaiting(false); audio.play({ track: id, score: c.audio, face, index: 9, rooms: 9 });
});
$("son").addEventListener("input", () => { const v = Number($<HTMLInputElement>("son").value) / 100; Object.assign(profile.settings, { music_volume: v, ambience_volume: v * 0.85, sfx_volume: Math.min(1, v * 1.15) }); audio.setSettings(profile.settings); });

enter(content.chapters[0]!.faces[0]!.rooms[0]!.id);
let last = performance.now(), due = 0;
function frame(now: number): void {
  // Pas fixe : la vitesse du jeu ne dépend jamais de l'écran (60, 120 ou 144 Hz). Après un gel, on ne rattrape pas.
  due = Math.min(due + ((now - last) / 1000) * 60 * (a["game-speed"] / 100), 5); last = now;
  if (paused) due = 0;
  for (; due >= 1; due--) tick();
  draw(); requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
Object.assign(globalThis, { banc: { get climb() { return climb; }, audio, enter } });

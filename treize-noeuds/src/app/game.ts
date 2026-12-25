// La partie : avance le moteur image par image, joue les scènes de l'histoire, tient la visée et la caméra.
import type { AudioEngine } from "../engine/audio/audio-engine.ts";
import type { Content } from "../engine/load.ts";
import { advance, at, near, throwRope } from "../engine/physics.ts";
import type { Save } from "../engine/save.ts";
import type { GameEvent, Input, Ring, State } from "../engine/types.ts";
import { buildWorld, setLayout, spawn, type Trigger } from "../engine/world.ts";
import type { Cue } from "../schemas/audio.ts";
import { METRE } from "../schemas/common.ts";
import type { Step } from "../schemas/story.ts";
import { type Ctx, view, write } from "./art.ts";
import type { Controls } from "./controls.ts";
import { Fx } from "./fx.ts";
import { type Aim, type Look, type Pose, Scene } from "./scene.ts";
import type { Ui } from "./ui.ts";

const NONE: Input = { h: 0, v: 0, jump: false, dash: false, grab: false, rope: false };
const FLING = ["#FFF6D0", "#FFE08A", "#F2C48A"], DUST = ["#E8DCC8", "#B8A890"], LAG = 26;
type Deps = { content: Content; save: Save; store: () => void; audio: AudioEngine; controls: Controls; ui: Ui; calm: () => boolean; onEnd: (flies: string) => void };

export class Game {
  readonly d: Deps; readonly scene: Scene; readonly fx = new Fx(); readonly world; readonly #triggers: Trigger[];
  s: State; clock = 0; #zone = ""; #events: GameEvent[] = [];
  /** Étapes de la scène en cours, et ce qu'elle attend. */
  #steps: Step[] = []; #wait = 0; busy = false; #hintUntil = 0; #note: { text: string; t: number } | null = null;
  aim: Aim | null = null; #misses = 0; #ring: Ring | null = null; #ghost: Look["ghost"] = null; #proof: Look["proof"] = null; #hold = 0; #threw = 1; #length = 0;
  rope = 6; #fires = new Set<string>(); #flies = new Set<number>(); #run = 0; #runT = 0; #lamps: Record<string, boolean> = { milo: true, nour: false }; #far = 0; #farGoal = 0;
  #shade: "absent" | "la" | "suit" = "absent"; #shadeA = 0; #shadeAt: Pose | null = null; readonly #trail: Pose[] = [];
  #dead = 0; #look = { x: 0, y: 0 }; #speaker: "milo" | "nour" | "ombre" | null = null; #whiffed = 0; #carried = 0;

  constructor(d: Deps) {
    this.d = d; const b = buildWorld(d.content.physics, d.content.sections); this.world = b.world; this.#triggers = b.triggers;
    this.scene = new Scene(b.world, b.placed, d.content.zones, this.fx);
    for (const i of d.save.flies) this.#flies.add(i);
    // La corde, l'Ombre et les lumières se déduisent des scènes déjà vues : la sauvegarde reste minuscule.
    for (const t of this.#triggers) if (d.save.seen.includes(t.scene)) for (const e of d.content.story.scenes[t.scene]!) this.#quick(e);
    const f = this.world.fires.find((q) => q.id === d.save.fire) ?? this.world.fires[0]!;
    for (const q of this.world.fires) if (q.x <= f.x) this.#fires.add(q.id);
    this.s = spawn(this.world, f.x, f.y); this.#aimCamera(); this.scene.cam = { ...this.#look };
  }
  get letters(): string[] { return this.#triggers.filter((t) => this.d.save.seen.includes(t.scene)).flatMap((t) => this.d.content.story.scenes[t.scene]!).flatMap((e) => ("lettre" in e ? [e.lettre] : [])); }

  /** Étape déjà vécue : seul son effet durable compte. */
  #quick(e: Step): void {
    if ("corde" in e) this.rope = e.corde; else if ("ombre" in e) this.#shade = e.ombre === "part" ? "absent" : "suit";
    else if ("lumiere" in e) { if (e.lumiere === "loin") this.#farGoal = this.#far = e.allumee ? 1 : 0; else if (e.lumiere !== "tout") this.#lamps[e.lumiere] = e.allumee; }
  }
  #cue(c: Cue, rate = 1): void { this.d.audio.cue(c, rate); }

  /** Musique et vent de la région. Changer de morceau n'arrive qu'en changeant de région. */
  music(force = false): void {
    const z = this.scene.zoneAt(this.s.x).id; if (z === this.#zone && !force) return;
    this.#zone = z; const m = this.d.content.music[z]!; this.d.audio.play({ track: m.track, score: m.score, face: m.face, index: 1, rooms: 1 });
  }

  // ── Histoire ─────────────────────────────────────────────────
  #start(id: string): void { this.d.save.seen.push(id); this.#steps = [...this.d.content.story.scenes[id]!]; this.busy = true; this.#next(); }
  #next = (): void => {
    const e = this.#steps.shift(), ui = this.d.ui; this.#speaker = null;
    if (!e) { this.busy = false; this.d.controls.release(); this.d.store(); return; }
    if ("qui" in e) { this.#speaker = e.qui; ui.say(e.qui, e.dit, e.humeur ?? "calme", this.#next); return; }
    if ("recit" in e) return ui.tell(e.recit, this.#next);
    if ("lettre" in e) return ui.letter(e.lettre, this.#next);
    if ("choix" in e) return ui.choose(e.choix, (k) => { this.d.save.choices[e.choix] = k; this.#next(); });
    if ("relire" in e) return ui.reply(this.d.save.choices, this.#next);
    if ("fin" in e) { this.#steps = []; this.d.save.done = true; this.d.store(); ui.hint(""); this.d.onEnd(`${this.#flies.size} / ${this.world.flies.length} ${ui.word("lucioles")}`); return; }
    if ("aide" in e) { ui.hint(e.aide); this.#hintUntil = this.#sectionX(e.jusqua); }
    else if ("attendre" in e) { this.#wait = e.attendre; return; }
    else if ("secousse" in e) { this.fx.jolt(e.secousse, 3); this.#cue("crumble"); }
    else if ("corde" in e) { const more = e.corde > this.rope; this.rope = e.corde; this.#cue(more ? "berry-kept" : "door"); this.fx.burst((this.s.x + 4) * 2, this.s.y * 2, 14, FLING, { speed: 2, g: 0 }); this.#say(`${e.corde} ${ui.word("metres")}`); }
    else if ("ombre" in e) {
      if (e.ombre === "vient") { this.#shade = "la"; const p = this.scene.pose(this.s, 0); this.#shadeAt = { ...p, x: this.s.x + 60, face: -1, name: "idle" }; this.#cue("orb-negative", 0.6); } else if (e.ombre === "suit") this.#shade = "suit"; else { this.#shade = "absent"; this.#cue("bubble-out", 0.6); }
    } else if ("lumiere" in e) {
      if (e.lumiere === "loin") this.#farGoal = e.allumee ? 1 : 0; else if (e.lumiere !== "tout") this.#lamps[e.lumiere] = e.allumee;
      if (e.allumee) this.#cue(e.lumiere === "loin" ? "berry" : "room-cleared"); else this.#cue("menu-back", 0.5);
      const t = e.lumiere !== "loin" && this.scene.thing(e.lumiere); if (t && e.allumee) { this.fx.ring(t.x, t.y - 108, "#FFE08A", 5, 40, 6); this.fx.burst(t.x, t.y - 108, 30, FLING, { speed: 3, g: -0.01, life: 60 }); }
    } else if ("lucioles" in e) { const t = this.scene.thing("nour")!; for (let k = 0; k < 26; k++) this.fx.burst((this.s.x + 4) * 2, this.s.y * 2, 1, ["#FFE08A", "#FFF9D8"], { dx: t.x - this.s.x * 2, dy: -70 - k * 3, speed: 4 + (k % 5), spread: 0.4, g: -0.02, life: 50 }); this.#carried = -99; }
    this.#next();
  };
  #sectionX(col: number): number { const t = this.s.x, sec = this.scene.sectionAt(t); return (this.#left(sec.id) + col) * 8; }
  #left(id: string): number { let c = 0; for (const s of this.d.content.sections) { if (s.id === id) return c; c += s.largeur; } return 0; }
  /** Petit mot au-dessus de Milo, sans rien arrêter. */
  #say(text: string, t = 130): void { this.#note = { text, t }; }

  // ── Une image de jeu ─────────────────────────────────────────
  tick(): void {
    const { controls, ui } = this.d, s = this.s; this.clock++; this.fx.calm = this.scene.calm = this.d.calm(); this.fx.tick(); ui.tick();
    this.#far += Math.sign(this.#farGoal - this.#far) * Math.min(0.03, Math.abs(this.#farGoal - this.#far));
    this.#shadeA += ((this.#shade === "absent" ? 0 : 1) - this.#shadeA) * 0.05;
    if (this.#note && --this.#note.t <= 0) this.#note = null;
    if (this.#ghost && --this.#ghost.t <= 0) this.#ghost = null;
    if (this.#proof && --this.#proof.t <= 0) this.#proof = null;
    if (this.#threw < 1) this.#threw = Math.min(1, this.#threw + 0.16);
    const input = controls.read(); this.#aimCamera(); this.#pan();
    if (this.#dead > 0) { if (--this.#dead === 18) this.#revive(); return; }
    if (this.busy && this.#wait > 0 && --this.#wait === 0) this.#next();
    if (this.aim) { this.#aiming(input); return; }
    if (this.busy) { if (!s.dead) this.#step({ ...NONE }); return; }
    // Devant une pierre gravée, la touche corde prépare le grand lancer.
    const r = this.nearRing(); if (r) { if (input.rope && !s.rope_held) { this.#takeAim(r); return; } input.rope = false; }
    this.#step(input);
    if (s.dead) return;
    for (const t of this.#triggers) if (s.x >= t.x && s.x < t.x + 480 && (!t.ground || s.ground) && !this.d.save.seen.includes(t.scene)) { this.#start(t.scene); return; }
  }
  nearRing(): Ring | null { const s = this.s; if (!s.ground || s.rope >= 0) return null; return this.world.rings.find((r) => Math.abs(s.x + 4 - r.x) < 13 && Math.abs(s.y + 11 - r.y) < 3) ?? null; }

  #step(input: Input): void {
    const s = this.s, w = this.world, ev = this.#events; ev.length = 0; advance(w, s, input, ev);
    for (const e of ev) this.#react(e);
    const p = this.scene.pose(s, this.clock); this.#trail.push(p); if (this.#trail.length > LAG + 2) this.#trail.shift();
    if (s.dead) return;
    if (s.dash > 0 || (s.fling && Math.abs(s.vx) > 130) || (s.rope >= 0 && Math.hypot(s.vx, s.vy) > 170)) { if (this.clock % 2 === 0) this.fx.burst((s.x + 4) * 2, (s.y + 6) * 2, 1, FLING, { speed: 0.5, g: 0, life: 18 }); }
    w.fires.forEach((f, i) => {
      if (this.#fires.has(f.id) && this.d.save.fire === f.id) return;
      if (Math.abs(s.x + 4 - f.x) > 14 || Math.abs(s.y + 11 - f.y) > 20 || !s.ground) return;
      const first = !this.#fires.has(f.id); this.#fires.add(f.id); this.d.save.fire = f.id; this.d.store();
      if (first && f.ring < 0 && i > 0) { this.#cue("berry"); this.fx.burst(f.x * 2, f.y * 2 - 14, 16, ["#FFB45C", "#FF7A4A", "#FFE3A0"], { dy: -1, dx: 0.01, speed: 2.4, spread: 1.8, g: 0.02 }); }
    });
    if (this.#runT > 0 && --this.#runT === 0) this.#run = 0;
    w.flies.forEach((q, i) => {
      if (this.#flies.has(i) || Math.abs(q.x - s.x) > 24 || !near(w, s, q.x, q.y, w.physics.firefly.radius)) return;
      this.#flies.add(i); this.d.save.flies.push(i); this.#carried++; this.#cue("shard", [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2][Math.min(5, this.#run++)]!); this.#runT = 70; this.fx.burst(q.x * 2, q.y * 2, 6, ["#FFE08A", "#FFF9D8"], { speed: 1.6, g: 0 });
    });
    if (this.#hintUntil && s.x > this.#hintUntil) { this.#hintUntil = 0; this.d.ui.hint(""); }
    this.#prompt(); this.music();
    if (s.ground && this.#ring && s.x > (this.#ring.gap[1] - 1) * 8) { this.#ring = null; this.#misses = 0; }
  }
  #prompt(): void {
    const ui = this.d.ui, near = this.nearRing(); if (this.#hintUntil && !near) return;
    if (near) { ui.hint(ui.word("viser")); this.#prompted = true; } else if (this.#prompted) { this.#prompted = false; ui.hint(""); }
  }
  #prompted = false;

  #react(e: GameEvent): void {
    const x = e.x * 2, y = e.y * 2, s = this.s;
    switch (e.type) {
      case "jump": case "climb-jump": this.#cue(e.type); this.fx.burst(x, y + 10, 5, DUST, { speed: 1.2, life: 16 }); break;
      case "wall-jump": this.#cue("wall-jump"); this.fx.burst(x, y, 6, DUST, { speed: 1.4, life: 16 }); break;
      case "land": this.#cue("land"); this.fx.burst(x, y + 11, 6, DUST, { speed: 1.3, life: 16 }); break;
      case "dash": this.#cue("dash"); this.fx.ring(x, y, "#FFFFFF", 2.6, 16); this.fx.burst(x, y, 10, ["#FFFFFF", "#FFC2A0", "#FF8A5C"], { dx: -(e.dx ?? 0), dy: -(e.dy ?? 0), speed: 3, spread: 1.4, g: 0 }); this.fx.jolt(4, 1.5); break;
      case "gem": this.#cue("refill"); this.fx.burst(x, y, 12, ["#8CF5B0", "#FFFFFF"], { speed: 2.4, g: 0 }); break;
      case "hook": this.#cue("gate", 1.2); this.#threw = 0; this.fx.ring(x, y, "#FFE08A", 2.4, 18); this.fx.burst(x, y, 8, FLING, { speed: 2 }); break;
      case "taut": this.#cue("bubble-in"); this.fx.burst(x, y, 4, FLING, { speed: 1.4 }); break;
      case "unhook": this.#cue("spring", 1.1); this.fx.burst(x, y, 8, FLING, { dx: -s.vx, dy: -s.vy, speed: 2, spread: 1.4, g: 0 }); break;
      case "whiff": this.#whiffed = 10; this.#cue("menu-back", 1.4); this.fx.burst(x, y - 8, 4, FLING, { dx: s.face, dy: -1, speed: 3, spread: 0.5 }); if (this.world.hooks.some((h) => h.ring >= 0 && h.on && Math.hypot(h.x - e.x, h.y - e.y) < 110) && !s.ground) this.#say(this.d.ui.word("vol"), 220); break;
      case "grab": case "tired": this.#cue(e.type); break;
      case "death": this.#die(e.x, e.y); break;
    }
  }

  // ── Chute ────────────────────────────────────────────────────
  #die(x: number, y: number): void {
    this.#cue("death"); this.fx.jolt(this.world.physics.death.shake_frames, this.world.physics.death.shake_px); this.fx.anim("eclatement", x * 2, y * 2, 3); this.fx.burst(x * 2, y * 2, 18, ["#FF8A5C", "#FFFFFF", "#F2C48A"], { speed: 3.4 }); this.#dead = 44;
    const r = this.#ring; if (!r) return;
    const text = this.d.content.story.anneaux[r.data.id]!;
    if (this.#length > r.layouts[r.layout]!.length) { const h = this.world.hooks[r.hooks[0]!]!; this.#ghost = { x: h.x, y: h.y, r: this.#length * METRE, t: 110 }; this.#say(text.long[this.#misses % text.long.length]!, 230); this.#move(r, false); }
  }
  /** Les mesures changent après une erreur : reprendre au hasard ne mène nulle part. */
  #move(r: Ring, tell: boolean): void {
    this.#misses = 0; if (r.data.genre === "longueur" && r.data.aide === "cercle") return;
    this.#pending = () => { setLayout(this.world, r, r.layout + 1); this.scene.refresh(r); this.#ghost = null; if (tell) this.#say(this.d.ui.word(this.scene.zoneAt(this.s.x).brume ? "engloutie" : "ailleurs"), 220); };
  }
  #pending: (() => void) | null = null;
  #revive(): void {
    this.#pending?.(); this.#pending = null; const f = this.world.fires.find((q) => q.id === this.d.save.fire) ?? this.world.fires[0]!;
    this.s = spawn(this.world, f.x, f.y); this.#trail.length = 0; this.#cue("respawn"); this.fx.ring(f.x * 2, f.y * 2 - 12, "#FFE08A", 2.6, 18);
    this.#aimCamera(); const c = this.scene.cam; if (Math.hypot(c.x - this.#look.x, c.y - this.#look.y) > view.w * 0.7) this.scene.cam = { ...this.#look };
  }

  // ── Grand lancer ─────────────────────────────────────────────
  #takeAim(r: Ring): void {
    const s = this.s; s.x = r.x - 4; s.rx = 0; s.ry = 0; s.vx = 0; s.vy = 0; s.face = 1; s.rope_held = true; s.jump_held = true; s.dash_held = true; this.#ring = r;
    const d = r.data; this.aim = { ring: r, len: d.genre === "anneau" ? d.corde : Math.min(this.#length && this.#misses ? this.#length : 1, d.corde), which: 0, miss: 0, show: d.genre === "anneau" ? "anneau" : d.aide }; this.#hold = 14; this.#cue("menu-ok"); this.#whisper(); this.#prompted = false; this.d.ui.hint(this.d.ui.word(d.genre === "anneau" ? "choisir-anneau" : "choisir"));
  }
  /** L'Ombre donne son avis. Elle se trompe souvent. */
  #whisper(): void {
    const r = this.#ring!, t = this.d.content.story.anneaux[r.data.id]!, l = r.layouts[r.layout]!, low = l.marks.reduce((a, b) => (b.dx + b.dy < a.dx + a.dy ? b : a)), m = r.data.genre === "anneau" ? low : l.marks[0]!;
    const v: Record<string, number> = { a: m.dx, b: m.dy, s: m.dx + m.dy, c: r.data.corde, q: m.dx * m.dx + m.dy * m.dy, n: l.length }, text = this.#misses ? t.court[(this.#misses - 1) % t.court.length] : t.ombre ?? t.avant;
    this.said = text ? { who: this.#misses || t.ombre ? (t.ombre ? "ombre" : "") : "", text: text.replace(/\{(\w)\}/g, (_, k: string) => String(v[k])) } : null;
  }
  said: { who: string; text: string } | null = null;
  #aiming(i: Input): void {
    const a = this.aim!, s = this.s, d = a.ring.data, ev = this.#events; if (this.#hold > 0) this.#hold--;
    if (a.miss > 0) {
      a.miss += 1 / 52; if (a.miss < 1) return;
      a.miss = 0; this.#misses++; this.#whisper();
      // Dans le brouillard, chaque lancer raté laisse l'Ombre approcher. Au deuxième, elle recouvre tout.
      if (this.#misses >= 2 && a.show !== "cercle") { this.aim = null; this.said = null; this.d.ui.hint(""); this.#move(a.ring, true); this.#dead = 44; this.#cue("orb-negative", 0.5); }
      return;
    }
    const jump = i.jump && !s.jump_held, dash = i.dash && !s.dash_held, rope = i.rope && !s.rope_held; s.jump_held = i.jump; s.dash_held = i.dash; s.rope_held = i.rope;
    const dir = d.genre === "anneau" ? i.h : i.v ? -i.v : i.h;
    if (!dir) this.#hold = 0;
    else if (this.#hold <= 0) {
      this.#hold = this.#held ? 7 : 16; const old = d.genre === "anneau" ? a.which : a.len;
      if (d.genre === "anneau") a.which = Math.max(0, Math.min(a.ring.hooks.length - 1, a.which + dir)); else a.len = Math.max(1, Math.min(d.corde, a.len + dir));
      if (old !== (d.genre === "anneau" ? a.which : a.len)) this.#cue("menu-move", d.genre === "anneau" ? 1 : 0.8 + a.len * 0.07);
    }
    this.#held = dir !== 0;
    if (dash) { this.aim = null; this.said = null; this.d.ui.hint(""); this.#cue("menu-back"); return; }
    if (!rope && !jump) return;
    ev.length = 0; this.#length = a.len; const l = a.ring.layouts[a.ring.layout]!;
    if (!throwRope(this.world, s, a.ring, a.which, a.len, ev)) { a.miss = 0.001; this.#cue("bubble-out"); return; }
    this.aim = null; this.said = null; this.d.ui.hint(""); for (const e of ev) this.#react(e);
    if (a.which === l.good && a.len === l.length) { this.#proof = { ring: a.ring, t: 200 }; this.#cue("medal"); }
  }
  #held = false;

  // ── Caméra ───────────────────────────────────────────────────
  #aimCamera(): void {
    const s = this.s, w = this.world, p = at(w, s), a = this.aim; let x = p.x * 2 + s.face * 34 + Math.max(-60, Math.min(60, s.vx * 0.3)), y = p.y * 2 - 26;
    if (a) {
      // Milo reste au-dessus du bandeau, l'anneau sous l'aide.
      const m = a.ring.layouts[a.ring.layout]!.marks, seen = a.show !== "nombres", touch = this.d.controls.device === "touch" ? 44 : 0, hand = seen ? Math.max(view.h * 0.52 - touch, 62 - touch + Math.max(...m.map((q) => q.dy)) * METRE * 2) : view.h * (this.fog > 0.5 && !touch ? 0.58 : 0.5);
      x = a.ring.hand.x * 2 + (seen ? Math.min(view.w * 0.3, Math.max(...m.map((q) => q.dx)) * METRE) : 90); y = a.ring.hand.y * 2 - hand + view.h / 2;
    }
    else if (s.rope >= 0) { const h = w.hooks[s.rope]!; x = p.x * 2 + (h.x - p.x) * 0.5 + s.vx * 0.2; y = p.y * 2 + (h.y - p.y) * 0.5; }
    if (this.#speaker === "nour") { const n = this.scene.thing("nour"); if (n) { x = Math.max(p.x * 2, n.x - 90); y = n.y - 60; } }
    const hw = view.w / 2, hh = view.h / 2; this.#look = { x: Math.max(hw, Math.min(w.cols * 16 - hw, x)), y: Math.max(hh, Math.min(w.rows * 16 - hh, y)) };
  }
  #pan(): void { const c = this.scene.cam, t = this.#look, k = this.busy || this.aim ? 0.07 : this.s.rope >= 0 ? 0.13 : 0.1; c.x += (t.x - c.x) * k; c.y += (t.y - c.y) * k * (Math.abs(t.y - c.y) < 26 && !this.aim ? 0.35 : 1); }

  // ── Dessin ───────────────────────────────────────────────────
  draw(g: Ctx): void {
    const s = this.s, zone = this.scene.zoneAt(s.x), nour = this.scene.thing("nour"), lag = this.#trail[0];
    let shade: Pose | null = this.#shade === "la" ? this.#shadeAt : lag && this.#trail.length > LAG ? { ...lag, x: lag.x - (Math.abs(lag.x - s.x - 4) < 14 ? lag.face * 16 : 0) } : null;
    if (this.#shade === "la" && shade) shade = { ...shade, k: this.clock >> 3 };
    // Chaque lancer raté la rapproche.
    if (this.aim && this.#shade !== "absent") { const d = [92, 34, 12][this.#misses] ?? 12; shade = { ...this.scene.pose(s, this.clock), x: s.x + 4 - 30 - d * 0.5, name: "idle", k: this.clock >> 3, face: 1 }; }
    this.fog += (zone.brume - this.fog) * 0.02;
    this.scene.draw(g, {
      s, clock: this.clock, fires: this.#fires, flies: this.#flies, aim: this.aim, near: this.aim?.ring ?? this.nearRing(), ghost: this.#ghost, proof: this.#proof, throwing: this.#threw, blink: 0, ombre: shade, ombreAlpha: this.#shadeA,
      nour: nour && s.x * 2 > nour.x - 2200 ? { x: nour.x / 2 - 9, y: nour.y / 2, name: "idle", k: this.clock >> 3, face: s.x * 2 > nour.x ? 1 : -1 } : null,
      carried: this.#carried, lamps: this.#lamps, far: zone.id === "maison" || zone.id === "nour" ? this.#far : 0, fog: this.fog, dead: this.#dead,
    });
    if (this.#note && !this.aim) { const c = this.scene.cam; wrap(g, this.#note.text, view.w / 2 + (s.x + 4) * 2 - c.x, Math.max(46, view.h / 2 + s.y * 2 - c.y - 34), Math.min(1, this.#note.t / 20)); }
    if (this.aim) this.#panel(g);
    const dark = this.#dead > 0 ? 1 - Math.abs(this.#dead - 18) / 14 : 0; if (dark > 0.01) { g.globalAlpha = Math.min(1, dark); g.fillStyle = "#0B0718"; g.fillRect(0, 0, view.w, view.h); g.globalAlpha = 1; }
  }
  fog = 0;
  /** La pierre et la corde, agrandies : les mesures gravées et la longueur choisie. */
  #panel(g: Ctx): void {
    const a = this.aim!, ui = this.d.ui, d = a.ring.data, w = 560, h = 46, x = Math.round(view.w / 2 - w / 2), y = view.h - h - (this.d.controls.device === "touch" ? 66 : 16), slab = (yy: number, hh: number, fill: string) => { g.fillStyle = "#0B0718"; g.fillRect(x - 2, yy - 2, w + 4, hh + 4); g.fillStyle = fill; g.fillRect(x, yy, w, hh); };
    slab(y, h, "#4A2438"); g.fillStyle = "#6A3A48"; g.fillRect(x, y, w, 2);
    if (d.genre === "anneau") write(g, `La corde est bloquée : ${a.len} ${ui.word("metres")}`, view.w / 2, y + 30, { color: "#FFE08A" });
    else {
      const m = a.ring.layouts[a.ring.layout]!.marks[0]!; write(g, `${m.dx} m ${ui.word("droite")}, ${m.dy} m ${ui.word("haut")}`, x + 14, y + 30, { align: 1 });
      const n = d.corde, step = Math.min(26, Math.floor(262 / n)), x0 = x + w - 72 - n * step, yy = y + 23; g.fillStyle = "#2B1420"; g.fillRect(x + 214, y + 8, 2, h - 16);
      g.fillStyle = "#2B1420"; g.fillRect(x0, yy - 1, n * step, 4); g.fillStyle = "#F2C48A"; g.fillRect(x0, yy, a.len * step, 2);
      for (let k = 1; k <= n; k++) { const on = k <= a.len, q = x0 + k * step; g.fillStyle = "#2B1420"; g.fillRect(q - 5, yy - 5, 11, 12); g.fillStyle = k === a.len ? "#FFE08A" : on ? "#F2C48A" : "#6A4A58"; g.fillRect(q - 3, yy - 3, 7, 8); }
      write(g, `${a.len} m`, x + w - 6, y + 32, { color: "#FFE08A", align: -1, scale: 1.25 });
    }
    if (!this.said) return;
    const shade = this.said.who === "ombre", lines = split(this.said.text, 84), hh = lines.length * 20 + 10; slab(y - hh - 6, hh, shade ? "#160C2C" : "#1D1230");
    lines.forEach((l, i) => write(g, l, view.w / 2, y - hh + 14 + i * 20, { color: shade ? "#D9C4FF" : "#FFFFFF" }));
  }
}
const split = (text: string, max: number): string[] => { const out: string[] = [""]; for (const w of text.split(" ")) { const l = out.at(-1)!; if (l && l.length + w.length + 1 > max) out.push(w); else out[out.length - 1] = l ? `${l} ${w}` : w; } return out; };
/** Petit mot au-dessus de Milo : une ou deux lignes, coupées entre deux mots, gardées dans l'écran. */
function wrap(g: Ctx, text: string, x: number, y: number, alpha: number): void {
  const lines = split(text, 46), half = Math.max(...lines.map((l) => l.length)) * 4.2, cx = Math.max(half + 8, Math.min(view.w - half - 8, x));
  lines.forEach((l, i) => write(g, l, cx, y - (lines.length - 1 - i) * 20, { alpha }));
}

// Une partie en cours : fait avancer la montée, et la met en scène. Aucune règle du jeu n'est décidée ici.
import { predicateWords } from "../maths/predicates.ts";
import type { Content } from "../content/types.ts";
import type { AudioEngine } from "../engine/audio/audio-engine.ts";
import { soundsOf } from "../engine/audio/cues.ts";
import { Climb } from "../engine/climb.ts";
import type { ClimbEvent, RoomResult } from "../engine/climb.ts";
import type { Summary } from "../engine/achievements.ts";
import { count } from "../engine/maths/pulse.ts";
import type { FaceRef, Profile } from "../engine/profile.ts";
import { retrace } from "../engine/replay.ts";
import type { Trace } from "../engine/replay.ts";
import { NO_ASSIST, rulesFor } from "../engine/rules.ts";
import type { SaveStorage } from "../engine/storage.ts";
import { NO_INPUT } from "../engine/types.ts";
import type { Achievement } from "../schemas/achievements.ts";
import { ROWS } from "../schemas/common.ts";
import type { Predicate } from "../schemas/maths.ts";
import { buildVariant } from "../engine/world.ts";
import { backdrop, type Ctx, decorOf, dice, H, MX, MY, nine, sheet, sprite, view, W, weather, widthOf, write, Z } from "./art.ts";
import type { Decor } from "./art.ts";
import { ACTIONS } from "./controls.ts";
import type { Controls } from "./controls.ts";
import { Fx } from "./fx.ts";
import { RoomView } from "./room-view.ts";

export type PlayDeps = { content: Content; profile: Profile; save: SaveStorage; audio: AudioEngine; controls: Controls; calm: () => boolean; free: boolean; onAchievement: (a: Achievement) => void; onEnd: (s: Summary, rooms: RoomResult[]) => void };
type Puff = { x: number; y: number; life: number; max: number; pose: [string, number]; face: number; g: number; coat: string };
const SLIDE = 26, IRIS = 12, GREEN = ["#8CF5B0", "#FFFFFF", "#3BE08A"], GOLD = ["#FFC857", "#FFF2B0", "#FFFFFF"], FIRE = ["#FFFFFF", "#FFD9A0", "#FF8A4A", "#E8463A"], ICE = ["#FFFFFF", "#9FD8FF", "#4C9BFF"];
/** Quelle page du carnet explique cette étiquette ? */
const WORD: Record<string, string> = { multiple: "Multiple", divisor: "Diviseur", remainder: "Reste", prime: "Nombre premier", square: "Carré parfait" };

export function wrap(s: string, width: number): string[] {
  const out: string[] = []; let line = "";
  for (const w of s.replace(/« /g, "«\u00a0").replace(/ ([»:;!?=×])/g, "\u00a0$1").replace(/([=×]) /g, "$1\u00a0").split(" ")) { const next = line ? `${line} ${w}` : w; if (widthOf(next) > width && line) { out.push(line); line = w; } else line = next; }
  return line ? [...out, line] : out;
}

export class Play {
  readonly d: PlayDeps; readonly climb: Climb; readonly fx = new Fx();
  readonly results: RoomResult[] = [];
  readonly #decor: Decor;
  #view!: RoomView; #hints = false;
  #ghost: Trace | null = null;
  #puffs: Puff[] = []; #past: { x: number; y: number }[] = [];
  #clock = 0; #freeze = 0; #iris = 0; #pop = 0; #squash = 0; #flash = 0; #titleFor = 0; #note: { lines: string[]; icon: string | null; t: number } | null = null;
  #slide: { from: HTMLCanvasElement; t: number; dy: number; x: number; y: number } | null = null;
  #dark: HTMLCanvasElement;
  #ended: { summary: Summary; t: number } | null = null;
  #lastGround = true;

  constructor(d: PlayDeps, at: FaceRef, room?: string) {
    this.d = d; this.climb = new Climb(d.content, d.profile, at, room, d.free); this.#decor = decorOf(at.chapter);
    this.fx.calm = d.calm();
    const { c, g } = sheet(1000, 700), k = g.createRadialGradient(500, 350, 90, 500, 350, 470);
    k.addColorStop(0, "rgba(8,4,24,0)"); k.addColorStop(0.55, "rgba(8,4,24,.28)"); k.addColorStop(1, "rgba(8,4,24,.72)"); g.fillStyle = k; g.fillRect(0, 0, 1000, 700); this.#dark = c;
    this.#enter(); this.#iris = IRIS;
  }

  get #chapter() { return this.d.content.chapters.find((c) => c.id === this.climb.at.chapter)!; }
  get #pal() { const t = this.#chapter.theme; return this.#far > 0.5 ? t.to : t.from; }
  get #far(): number { return this.climb.rooms.length > 1 ? this.climb.index / (this.climb.rooms.length - 1) : 0; }
  get waiting(): boolean { return this.climb.state.t === 0 && this.climb.phase === "climbing"; }

  #rebuild(): void {
    const { climb: c, d } = this; this.#hints = c.hints;
    this.#view = new RoomView(c.world, this.#decor, this.#pal, { hints: c.hints, calm: d.calm() });
    const r = d.profile.settings.ghost ? d.save.ghost(c.room.id) : null, v = r && c.room.variants.find((x) => x.id === r.variant);
    this.#ghost = r && v ? retrace(buildVariant(c.room, v, rulesFor(d.content.physics, r.profile, NO_ASSIST)), r) : null;
  }
  #enter(): void {
    const c = this.climb, ch = this.#chapter;
    this.#rebuild(); this.#puffs = []; this.#past = []; this.#titleFor = 130; this.fx.clear();
    this.d.audio.setWaiting(true); this.d.audio.play({ track: ch.id, score: ch.audio, face: c.at.face, index: c.index, rooms: c.rooms.length });
  }
  /** Les réglages viennent de changer. */
  refresh(): void { this.climb.refresh(); this.fx.calm = this.d.calm(); this.#rebuild(); }
  retry(): void { if (!this.#slide && !this.#ended) this.#handle(this.climb.retry()); }

  tick(): void {
    this.#clock++; this.fx.tick();
    if (this.#titleFor > 0 && !this.#slide) this.#titleFor = this.#titleFor > 20 && !this.waiting ? 20 : this.#titleFor - 1;
    if (this.#note && ++this.#note.t > 170) this.#note = null;
    for (const k of this.#puffs) k.life--;
    this.#puffs = this.#puffs.filter((k) => k.life > 0);
    if (this.#pop > 0) this.#pop--; if (this.#squash > 0) this.#squash--; if (this.#flash > 0) this.#flash--;
    if (this.#ended) { if (++this.#ended.t === 34) this.d.onEnd(this.#ended.summary, this.results); return; }
    if (this.#slide) { if (++this.#slide.t >= SLIDE) this.#slide = null; return; }
    if (this.#freeze > 0) { this.#freeze--; return; }
    if (this.#iris > 0) this.#iris--;
    const { climb: c } = this, input = this.d.controls.read(), before = c.state.t;
    this.#handle(c.tick(this.#iris > IRIS - 3 ? NO_INPUT : input));
    if (this.#ended || this.#slide) return;
    const s = c.state;
    // La musique ne s'étouffe qu'en découvrant une salle, jamais après une mort.
    if (before === 0 && s.t === 1) this.d.audio.setWaiting(false);
    if (c.phase === "dying") { if (c.wait <= 10) this.#iris = Math.max(this.#iris, IRIS + 10 - c.wait); return; }
    this.#past.push({ x: s.x, y: s.y }); if (this.#past.length > 16) this.#past.shift();
    const pose = this.#view.pose(s, this.#clock);
    if (s.dash > 0 && s.dash % 2 === 0) this.#puffs.push({ x: s.x, y: s.y, life: 16, max: 16, pose, face: s.face, g: s.g, coat: "bleu" });
    else if (s.kn > s.kd && this.#clock % 3 === 0) this.#puffs.push({ x: s.x, y: s.y, life: Math.min(30, (10 * s.kn) / s.kd), max: 30, pose, face: s.face, g: s.g, coat: "dore" });
    if (s.ground && Math.abs(s.vx) > 60 && this.#clock % 7 === 0) this.fx.burst((s.x + 4 - s.face * 4) * Z, (s.g > 0 ? s.y + 11 : s.y) * Z, 1, ["#FFFFFF"], { dx: -s.face, dy: -s.g * 0.6, spread: 1, speed: 1, life: 14, g: 0 });
    if (s.slide > 0 && !s.ground && !s.grip && Math.abs(s.vy) > 5 && Math.abs(s.vy) < 90 && s.vx === 0 && this.#clock % 5 === 0) this.fx.burst((s.x + (s.face > 0 ? 8 : 0)) * Z, (s.y + 6) * Z, 1, ["#FFFFFF"], { speed: 0.8, life: 14 });
    if (s.ground && !this.#lastGround) this.#squash = 6;
    this.#lastGround = s.ground;
    if (c.hints !== this.#hints) this.#rebuild();
  }

  #handle(events: ClimbEvent[]): void {
    const { climb: c, d, fx } = this;
    for (const e of events) {
      if (e.type === "room-entered") { this.#go(); continue; }
      for (const s of soundsOf(e, c.world, c.state)) d.audio.cue(s.cue, s.rate);
      const x = "x" in e ? e.x * Z : 0, y = "y" in e ? e.y * Z : 0, s = c.state;
      switch (e.type) {
        case "dash": this.#freeze = d.calm() ? 0 : 2; if (d.profile.settings.shake) fx.jolt(5, 2); fx.ring(x, y, "#9FD8FF", 3, 16); fx.burst(x, y, 12, ICE, { dx: -e.dx, dy: -e.dy, spread: 1.1, speed: 3 }); break;
        case "count": this.#pop = 18; break;
        case "jump": case "climb-jump": fx.burst(x, (s.g > 0 ? s.y + 11 : s.y) * Z, 5, ["#FFFFFF", "#D8DEE9"], { dy: s.g, spread: 2.6, speed: 1.2, life: 16, g: 0 }); break;
        case "wall-jump": fx.burst((s.x + (s.face > 0 ? 0 : 8)) * Z, y, 6, ["#FFFFFF", "#D8DEE9"], { dx: s.face, spread: 2, speed: 1.4, life: 16, g: 0 }); break;
        case "land": fx.burst(x, (s.g > 0 ? s.y + 11 : s.y) * Z, 4, ["#FFFFFF"], { dy: -s.g * 0.3, dx: 0.01, spread: 3, speed: 1.1, life: 12, g: 0 }); break;
        case "spring": fx.ring(x, y, "#FFC857"); fx.burst(x, y, 10, GOLD, { dy: -1, spread: 1.4, speed: 3 }); break;
        case "refill": fx.ring(x, y, "#8CF5B0"); fx.burst(x, y, 12, GREEN); break;
        case "orb": fx.ring(x, y, e.refills ? "#8CF5B0" : this.#pal.maths, 3); fx.burst(x, y, 14, e.refills ? GREEN : [this.#pal.maths, "#FFFFFF"]); this.#pop = 18; break;
        case "shard": fx.anim("etincelle", x + 4, y + 4); fx.burst(x, y, 10, GOLD); break;
        case "berry": fx.ring(x, y, "#FF6B8A", 3, 24); fx.anim("etincelle", x + 4, y + 4); fx.burst(x, y, 16, ["#FF6B8A", "#FFFFFF", "#FFC857"]); break;
        case "berry-flown": fx.burst(x, y, 12, ["#FFFFFF"], { dy: -1, spread: 1.4, speed: 3 }); break;
        case "gate": fx.ring(x, y, this.#pal.maths, 3); this.#pop = 18; break;
        case "flip": fx.burst(x, y, 10, e.g > 0 ? ["#5CC8FF", "#FFFFFF"] : ["#FF7AC8", "#FFFFFF"], { dy: e.g, spread: 1.4, speed: 2.4 }); break;
        case "bubble-in": case "bubble-out": fx.ring(x, y, "#FFFFFF", 2.6); fx.burst(x, y, 8, [this.#pal.maths, "#FFFFFF"]); break;
        case "door": { const q = c.world.doors[0]; if (q) fx.burst((q.x + q.w / 2) * Z, (q.y + q.h / 2) * Z, 16, GOLD, { speed: 2.6 }); break; }
        case "death":
          if (d.profile.settings.shake) fx.jolt(d.content.physics.physics.death.shake_frames, d.content.physics.physics.death.shake_px * 1.6);
          fx.anim("eclatement", x, y); fx.ring(x, y, "#FFFFFF", 4, 20); fx.burst(x, y, 22, FIRE, { speed: 3.6, life: 30, g: 0.03 }); this.#flash = 3; break;
        case "respawn": this.#rebuild(); this.#past = []; this.#puffs = []; this.#iris = IRIS; break;
        case "room-cleared": {
          const r = e.result; this.results.push(r);
          if (r.record) d.save.saveGhost(r.room, r.record);
          d.save.save(d.profile);
          const found = r.berry && d.content.collectibles.find((b) => b.id === r.berry!.id)!, time = `${(r.frames / 60).toFixed(2).replace(".", ",")} s`;
          this.#note = found ? { lines: [`${found.name} : ${found.treasure.number}`, r.berry!.first ? "Son secret est dans ton carnet." : "Déjà dans ton carnet."], icon: found.kind === "cristal" ? "cristal" : "cerise", t: 0 } : r.medal ? { lines: [`Médaille ${{ sigma: "Σ", or: "d'or", argent: "d'argent" }[r.medal]} en ${time}`], icon: `piece-${r.medal}`, t: 0 } : null;
          break;
        }
        case "achievement": d.onAchievement(e.achievement); break;
        case "face-cleared": d.save.save(d.profile); this.#ended = { summary: e.summary, t: 0 }; break;
        default: break;
      }
    }
  }
  /** La caméra glisse vers la salle suivante, d'une ouverture à l'autre. */
  #go(): void {
    const { climb: c } = this, old = c.rooms[c.index - 1]!, room = c.room, from = this.#shot();
    const last = this.#past.at(-1) ?? { x: 312, y: 80 };
    this.#enter();
    this.#slide = this.d.calm() ? null : { from, t: 0, dy: (old.exit.from - room.entry.from) * 16, x: last.x, y: last.y };
    if (!this.#slide) this.#iris = IRIS;
  }
  /** Photo de la salle qu'on quitte, débords compris. */
  #shot(): HTMLCanvasElement {
    const { c, g } = sheet(W + MX * 32, H + MY * 32); g.translate(MX * 16, MY * 16);
    this.#view.draw(g, this.#exitState, this.#clock, { hints: this.#hints, calm: true });
    return c;
  }
  /** Le monde change dès la sortie : on dessine l'ancienne salle sans renard, son dernier état figé. */
  get #exitState() { const w = this.#view.w, s = this.climb.state; return { ...s, x: -99, y: -99, bubble: -1, gate: -1, taken: 0x7fffffff, used: this.#lastUsed, charge: this.#lastCharge, timers: [...w.refills, ...w.crumbles, ...w.bubbles].map(() => 0), berry: "flown" as const, kn: 0 }; }
  #lastUsed = 0; #lastCharge = 0;

  draw(g: Ctx): void {
    const { climb: c, d, fx } = this, s = c.state, calm = d.calm(), far = this.#far, dec = this.#decor, o = fx.offset;
    this.#lastUsed = s.used; this.#lastCharge = s.charge;
    const p = this.#slide ? 1 - (1 - this.#slide.t / SLIDE) ** 3 : 1, shift = (c.index - 1 + p) * 700 + (s.x - 160) * (calm ? 0 : 0.5);
    backdrop(g, dec, shift, far); weather(g, dec, this.#clock, this.#chapter.theme.wind, false, calm);
    g.save(); g.translate(view.ox + o.x, view.oy + o.y);
    const sl = this.#slide;
    if (sl) {
      const edge = Math.round(W * (1 - p)), up = Math.round(sl.dy * p), side = (x: number, w: number) => { g.save(); g.beginPath(); g.rect(x, -view.oy - 9, w, view.h + 18); g.clip(); };
      side(-view.ox - 9, edge + view.ox + 9); g.fillStyle = dec.ink; g.fillRect(edge - W, -up - 900 - MY * 16, W + 200, 900); g.fillRect(edge - W, -up + H + MY * 16, W + 200, 900); g.drawImage(sl.from, edge - W - MX * 16, -up - MY * 16); g.restore();
      side(edge, view.w + 18); g.translate(edge, sl.dy - up); g.fillStyle = dec.ink; g.fillRect(-200, -900 - MY * 16, W + 400, 900); g.fillRect(-200, H + MY * 16, W + 400, 900); this.#view.draw(g, s, this.#clock, { hints: this.#hints, calm }); g.restore();
      // Le renard court d'une ouverture à l'autre.
      const x0 = sl.x + (edge - W) / Z, y0 = sl.y - up / Z, x1 = s.x + edge / Z, y1 = s.y + (sl.dy - up) / Z, q = Math.min(1, sl.t / SLIDE);
      this.#view.fox(g, "renard", x0 * (1 - q) + x1 * q, y0 * (1 - q) + y1 * q, { g: 1, face: 1 }, ["run", this.#clock >> 2]);
      g.restore(); this.#front(g, calm); this.#hud(g); return;
    }
    this.#view.draw(g, s, this.#clock, { hints: this.#hints, calm });
    const v = this.#view, gh = this.#ghost && s.t > 0 && c.phase === "climbing" ? this.#ghost[s.t - 1] : null;
    if (gh) { g.globalAlpha = 0.35; v.fox(g, "blanc", gh.x, gh.y, gh, ["jump", 0]); g.globalAlpha = 1; }
    for (const q of this.#puffs) v.fox(g, q.coat, q.x, q.y, q, q.pose, (q.life / q.max) * 0.55);
    if (s.berry === "held" && c.world.berry && this.#past.length) { const q = this.#past[0]!, k = c.world.berry.kind === "cristal"; sprite(g, k ? "cristal" : "cerise", this.#clock >> 3, (q.x + 4) * Z - s.face * 14 - (k ? 8 : 10), q.y * Z - 14 + Math.sin(this.#clock / 9) * 3); }
    if (c.phase !== "dying" && !(this.#ended && this.#ended.t > 20)) this.#hero(g);
    fx.draw(g);
    g.restore();
    if (this.#flash > 0 && !calm) { g.globalAlpha = 0.25 * this.#flash; g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, view.w, view.h); g.globalAlpha = 1; }
    this.#front(g, calm); this.#hud(g);
    const close = this.#ended ? Math.min(1, this.#ended.t / 30) : this.#iris > 0 ? (this.#iris > IRIS ? (this.#iris - IRIS) / 10 : this.#iris / IRIS) : 0;
    if (close > 0) hole(g, view.ox + (s.x + 4) * Z, view.oy + (s.y + 5) * Z, 1 - close, dec.ink);
  }
  #front(g: Ctx, calm: boolean): void {
    const s = this.climb.state; weather(g, this.#decor, this.#clock, this.#chapter.theme.wind, true, calm);
    const x = this.#slide ? view.w / 2 : view.ox + (s.x + 4) * Z, y = this.#slide ? view.h / 2 : view.oy + (s.y + 5) * Z;
    // Une lampe douce suit le renard ; au loin, il fait plus sombre.
    g.drawImage(this.#dark, 0, 0, 1000, 700, Math.round((x + view.w / 2) / 2 - 700), Math.round((y + view.h / 2) / 2 - 490), 1400, 980);
  }
  #hero(g: Ctx): void {
    const { climb: c } = this, s = c.state, w = c.world, v = this.#view, pose = v.pose(s, this.#clock), p = w.rules.physics.climb;
    // Rouge : le dash est prêt. Bleu : il est parti. Doré : il en reste deux.
    const coat = s.dashes > 1 ? "dore" : s.dashes > 0 || w.dashes === 0 ? "renard" : "bleu", tired = s.stamina <= p.tired_at && Math.floor(this.#clock / 5) % 2 === 0;
    if (w.room.mirror) v.echo(g, s, pose);
    const cx = (s.x + 4) * Z, foot = (s.g > 0 ? s.y + 11 : s.y) * Z, q = this.#squash / 6, stretch = !s.ground && Math.abs(s.vy) > 120 ? 0.1 : 0;
    g.save(); g.translate(cx, foot); g.scale(1 + q * 0.22 - stretch, 1 - q * 0.22 + stretch); g.translate(-cx, -foot); v.fox(g, tired ? "blanc" : coat, s.x, s.y, s, pose); g.restore();
    if (s.grip || s.stamina < p.stamina) { const k = Math.max(0, s.stamina / p.stamina); g.fillStyle = this.#decor.ink; g.fillRect(cx - 12, foot + s.g * 5 - 2, 24, 5); g.fillStyle = s.stamina <= p.tired_at ? "#FF5470" : "#8CF5B0"; g.fillRect(cx - 11, foot + s.g * 5 - 1, Math.round(22 * k), 3); }
    const n = v.number(s);
    if (n !== null) { const k = this.#pop / 18, up = Math.sin(k * Math.PI) * 9; write(g, n, cx, (s.g > 0 ? s.y : s.y + 11) * Z + (s.g > 0 ? -12 - up : 30 + up), { color: k > 0.5 ? "#FFFFFF" : "#FFC857", ink: this.#decor.ink, scale: this.#pop > 0 ? 2 : 1.5 }); }
  }

  // ── Autour du jeu ────────────────────────────────────────────
  #hud(g: Ctx): void {
    const { climb: c, d } = this, s = c.state, ink = this.#decor.ink, y = 18;
    sprite(g, "crane", 0, 8, y - 11); write(g, String(c.deaths), 20, y, { ink, align: 1 });
    const b = d.content.collectibles.find((x) => x.room === c.room.id);
    if (b) { const x = 34 + widthOf(String(c.deaths)); g.globalAlpha = d.profile.collectibles.includes(b.id) || s.berry === "held" ? 1 : 0.35; sprite(g, b.kind === "cristal" ? "cristal" : "cerise", 0, x, b.kind === "cristal" ? y - 13 : y - 17); g.globalAlpha = 1; }
    if (d.profile.settings.chrono) write(g, ((c.frames + (c.phase === "climbing" ? s.t : 0)) / 60).toFixed(1).replace(".", ","), view.w - 60, y, { ink, align: -1 });
    if (c.world.cycle > 1 && !this.#slide) this.#series(g, y);
    if (this.#titleFor > 0) { const a = Math.min(1, this.#titleFor / 20), n = `${this.#chapter.order}${c.at.face.toUpperCase()}${c.index + 1}`; g.globalAlpha = a * 0.78; g.fillStyle = ink; g.fillRect(0, view.oy + 46, view.w, 42); g.globalAlpha = 1; write(g, `${n}. ${c.room.name}`, view.w / 2, view.oy + 77, { ink, scale: 2, alpha: a }); }
    if (this.waiting && !this.#slide) this.#board(g);
    if (this.#note) this.#banner(g, this.#note);
  }
  /** Le nombre du moment, puis ceux que donneront les prochains dashs. */
  #series(g: Ctx, y: number): void {
    const { world: w, state: s } = this.climb, ink = this.#decor.ink, list = Array.from({ length: Math.min(6, w.cycle) }, (_, i) => count(w, s.used + i)), wide = 24 + (list.length - 1) * 30, x0 = Math.round(view.w / 2 - wide / 2) + 12;
    g.globalAlpha = 0.62; g.fillStyle = ink; g.fillRect(x0 - 18, 2, wide + 14, 21); g.globalAlpha = 1;
    list.forEach((n, i) => { const x = x0 + i * 30; write(g, String(n), x, y + (i ? 0 : 1), { ink, color: i === 0 ? "#FFC857" : "#FFFFFF", alpha: i === 0 ? 1 : 0.85 - i * 0.1, scale: 1 }); if (i) { g.fillStyle = "#9FD8FF"; g.globalAlpha = 0.8; g.fillRect(x - 18, y - 6, 4, 2); g.fillRect(x - 15, y - 7, 2, 4); g.globalAlpha = 1; } });
    nine(g, "cadre-or", x0 - 19, 1, 38, 2);
  }
  /** Avant le premier geste, le temps est arrêté : c'est là qu'on lit et qu'on calcule. */
  #board(g: Ctx): void {
    const { climb: c, d } = this, room = c.room, words = d.content.mechanics.find((m) => m.id === "pulse")!.words, lines: { s: string; color: string }[] = [];
    if (room.hint) for (const s of wrap(room.hint, view.w - 90)) lines.push({ s, color: "#FFFFFF" });
    const seen = new Set<string>();
    for (const e of c.world.room.entities) if (e.kind === "pulse-block" || e.kind === "pulse-beam") {
      const label = predicateWords(e.when as Predicate), two = label === "pair" ? 0 : label === "impair" ? 1 : -1, k = two < 0 ? WORD[(e.when as Predicate).type] : "Pair, impair", def = k && words.find((q) => q.word === k), key = `${k}${two}`;
      // Une phrase suffit ici ; le reste est dans le carnet.
      if (def && !seen.has(key)) { seen.add(key); const said = def.meaning.split(/(?<=\.) /)[Math.max(0, two)]!; if (seen.size < 3) for (const s of wrap(two < 0 ? `${def.word} : ${said.charAt(0).toLowerCase()}${said.slice(1)}` : said, view.w - 90)) lines.push({ s, color: "#FFE3A0" }); }
    }
    const keys = c.index === 0 && this.#chapter.order === 1 && c.at.face === "a" && d.controls.device !== "touch";
    if (!lines.length && !keys) return;
    const h = lines.length * 20 + (keys ? 30 : 0) + 14, y = view.oy + ROWS * 16 - 6 - h, wide = Math.min(view.w - 30, Math.max(keys ? 560 : 0, ...lines.map((l) => widthOf(l.s))) + 44), x = Math.round((view.w - wide) / 2);
    g.globalAlpha = 0.86; g.fillStyle = "#120B26"; g.fillRect(x, y, wide, h); g.globalAlpha = 1; g.strokeStyle = "#FFC857"; g.lineWidth = 2; g.strokeRect(x + 3, y + 3, wide - 6, h - 6);
    lines.forEach((l, i) => write(g, l.s, view.w / 2, y + 21 + i * 20, { color: l.color, ink: "#120B26" }));
    if (keys) {
      const pad = d.controls.device === "pad", list = ([["Courir", pad ? ["Croix"] : ["←", "→"]], ["Sauter", pad ? ["A"] : [ACTIONS.find((a) => a.id === "jump")!.keys[0]!]], ["Dash", pad ? ["X"] : [ACTIONS.find((a) => a.id === "dash")!.keys[0]!]], ["S'agripper", pad ? ["LB"] : [ACTIONS.find((a) => a.id === "grab")!.keys[0]!]]] as [string, string[]][]);
      const size = (l: [string, string[]]) => l[1].reduce((n, k) => n + widthOf(k) + 18, 0) + widthOf(l[0]) + 26; let cx = view.w / 2 - list.reduce((n, l) => n + size(l), 0) / 2 + 10;
      const ky = y + lines.length * 20 + 12;
      for (const l of list) { for (const k of l[1]) { const kw = widthOf(k) + 14; g.fillStyle = "#0A0618"; g.fillRect(cx, ky + 3, kw, 20); g.fillStyle = "#E8DFFF"; g.fillRect(cx, ky, kw, 20); g.fillStyle = "#FFFFFF"; g.fillRect(cx + 2, ky + 2, kw - 4, 2); write(g, k, cx + kw / 2, ky + 16, { color: "#2B1F55", ink: "#E8DFFF" }); cx += kw + 4; } write(g, l[0], cx + 4, ky + 16, { align: 1, ink: "#120B26" }); cx += widthOf(l[0]) + 26; }
    }
  }
  #banner(g: Ctx, n: { lines: string[]; icon: string | null; t: number }): void {
    const w = Math.max(...n.lines.map(widthOf)) + 60, h = n.lines.length * 20 + 16, k = Math.min(1, n.t / 12, (170 - n.t) / 12), x = Math.round((view.w - w) / 2), y = Math.round(28 + (k - 1) * 70);
    g.globalAlpha = 0.9; g.fillStyle = "#120B26"; g.fillRect(x, y, w, h); g.globalAlpha = 1; g.strokeStyle = "#FFC857"; g.lineWidth = 2; g.strokeRect(x + 3, y + 3, w - 6, h - 6);
    if (n.icon) sprite(g, n.icon, this.#clock >> 3, x + 12, y + h / 2 - 9);
    n.lines.forEach((l, i) => write(g, l, x + 38, y + 23 + i * 20, { align: 1, ink: "#120B26", color: i ? "#D9D0F5" : "#FFE3A0" }));
  }
}

/** Le décor se referme en rond autour d'un point. « open » : de 0 (fermé) à 1 (ouvert). */
export function hole(g: Ctx, x: number, y: number, open: number, color: string): void {
  const r = open * Math.hypot(view.w, view.h) * 0.75;
  g.fillStyle = color; g.beginPath(); g.rect(-4, -4, view.w + 8, view.h + 8); g.moveTo(x + r, y); g.arc(x, y, Math.max(0, r), 0, Math.PI * 2, true); g.fill("evenodd");
  if (r > 0 && open < 1) { g.strokeStyle = "#FFC857"; g.globalAlpha = 0.7; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.globalAlpha = 1; }
}
export { dice };

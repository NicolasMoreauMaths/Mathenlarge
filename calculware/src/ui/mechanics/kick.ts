import type { SkinOf } from "../../schemas/scenes.ts";
import { clamp } from "../dom.ts";
import { Arena, lerp } from "./arena.ts";
import type { Spot, Tok } from "./arena.ts";
import type { Deps } from "./base.ts";
import { INK } from "./draw.ts";

const SHOT_SEC = 0.32, BACK_SEC = 0.25;

/** Tir au but : on lance le ballon d'un coup de doigt, sans se faire arrêter par le gardien. */
export class Kick extends Arena {
  #ball: HTMLElement;
  #keeper: HTMLElement;
  #net = this.sheet();
  #time = Math.random() * 6;
  #from: Spot | null = null;
  #shot: { to: Spot; hit: Tok | null; t: number; saved: boolean } | null = null;
  #back = 0;

  constructor(d: Deps) {
    const skin = d.skin as SkinOf<"kick">;
    super(d, "kick", null, { keys: true });
    this.el.style.setProperty("--ground", skin.ground);
    this.stage.prepend(Object.assign(document.createElement("i"), { className: "soil" }));
    this.#keeper = this.prop(skin.keeper, "keeper");
    this.#ball = this.prop(skin.ball, "football");
    this.el.append(this.#ball);
    this.follow({ down: (p) => { this.#from = p; }, up: (p) => this.#release(p) });
  }
  get #home(): Spot { return { x: this.w / 2, y: this.hgt * 0.84 }; }
  protected arrange(): void {
    const n = this.toks.length;
    this.resize(Math.min(this.hgt * 0.24, this.w * 0.14), this.w * 0.86 / n);
    this.el.style.setProperty("--soil", `${this.hgt * 0.42}px`);
    this.toks.forEach((t) => this.settle(t, this.w * (0.07 + 0.86 * (t.i + 0.5) / n), this.hgt * 0.22));
    const x0 = this.w * 0.05, x1 = this.w * 0.95, y0 = this.hgt * 0.05, y1 = this.hgt * 0.6;
    let net = "";
    for (let x = x0; x < x1; x += 26) net += `M${x} ${y0}V${y1}`;
    for (let y = y0; y < y1; y += 26) net += `M${x0} ${y}H${x1}`;
    this.#net.innerHTML = `<path d="${net}" stroke="#fff" stroke-width="2.5" opacity=".75"/><path d="M${x0} ${y1}V${y0}H${x1}V${y1}" fill="none" stroke="${INK}" stroke-width="20" stroke-linejoin="round" stroke-linecap="round"/><path d="M${x0} ${y1}V${y0}H${x1}V${y1}" fill="none" stroke="#fff" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/>`;
    this.#draw();
  }
  #release(p: Spot): void {
    const a = this.#from;
    this.#from = null;
    if (!a) return;
    const dx = p.x - a.x, dy = p.y - a.y, h = this.#home, goal = this.hgt * 0.24;
    // Un appui net sur une cible la vise ; sinon c'est l'élan du doigt qui donne la direction.
    if (Math.hypot(dx, dy) < 16) { const t = this.nearest(p, this.w * 0.5 / this.toks.length + 20); if (t && p.y < this.hgt * 0.5) this.#shoot({ x: t.x, y: t.y }); return; }
    if (dy > -12) return;
    this.#shoot({ x: h.x + dx / -dy * (h.y - goal), y: goal });
  }
  #shoot(to: Spot): void {
    if (this.#shot || this.#back > 0) return;
    const n = this.toks.length, wide = to.x < this.w * 0.05 || to.x > this.w * 0.95, hit = wide ? null : this.toks[clamp(Math.floor((to.x / this.w - 0.07) / 0.86 * n), 0, n - 1)]!;
    this.#shot = { to, hit, t: 0, saved: false };
    this.d.cue("bounce");
  }
  get #kx() { return this.w * (0.5 + 0.36 * Math.sin(this.#time * 2.1 * Math.sqrt(this.d.view.speed))); }
  tick(dt: number): void {
    if (!this.w) return;
    if (!this.locked) this.#time += dt;
    this.#back -= dt;
    const s = this.#shot;
    if (s) {
      const was = s.t;
      s.t += dt / SHOT_SEC;
      // Le gardien est au milieu du trajet, bras levés.
      if (was < 0.5 && s.t >= 0.5 && Math.abs(lerp(this.#home.x, s.to.x, 0.55) - this.#kx) < this.s * 0.42) { s.saved = true; this.#shot = null; this.#back = BACK_SEC; this.d.cue("key_press"); }
      else if (s.t >= 1) { this.#shot = null; this.#back = BACK_SEC; if (s.hit) this.pick(s.hit); }
    }
    this.#draw();
  }
  after(dt: number): void { if (!this.el.classList.contains("solved")) this.tick(dt); }
  #draw(): void {
    const s = this.#shot, h = this.#home, k = s ? s.t : 0;
    this.pose(this.#keeper, this.#kx, this.hgt * 0.53 - Math.abs(Math.sin(this.#time * 6)) * 7);
    this.pose(this.#ball, s ? lerp(h.x, s.to.x, k) : h.x, (s ? lerp(h.y, s.to.y, k) : h.y) - (s ? Math.sin(k * Math.PI) * this.hgt * 0.06 : 0), `rotate(${k * 540}deg) scale(${1 - k * 0.35})`);
  }
  key(key: string): boolean { const t = this.byKey(key); if (!t) return false; this.begin(); this.#shoot({ x: t.x, y: t.y }); return true; }
}

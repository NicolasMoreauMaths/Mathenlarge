import type { SkinOf } from "../../schemas/scenes.ts";
import { Arena, ease, lerp, wrap } from "./arena.ts";
import type { Spot, Tok } from "./arena.ts";
import type { Deps } from "./base.ts";
import { INK } from "./draw.ts";

const DROP_SEC = 0.16, LIFT_SEC = 0.26;

/** Des poissons passent : on lance la ligne là où ils seront. */
export class Fish extends Arena {
  #boat: HTMLElement;
  #line = this.sheet();
  #time = Math.random() * 9;
  #cast: { to: Spot; t: number; up: boolean; prey: Tok | null } | null = null;
  #x = 0;
  #want: number | null = null;

  constructor(d: Deps) {
    const skin = d.skin as SkinOf<"fish">;
    super(d, "fish", skin.item, { keys: true });
    this.el.style.setProperty("--water", skin.water);
    this.stage.prepend(Object.assign(document.createElement("i"), { className: "water" }));
    this.#boat = this.prop(skin.tool, "boat");
    this.follow({ down: (p) => this.#throw(p), move: (p) => { this.#want = p.x; } });
  }
  get #top() { return this.hgt * 0.24; }
  protected arrange(): void {
    const rows = Math.min(3, this.toks.length);
    this.resize(Math.min((this.hgt - this.#top) / rows * 0.74, this.w * 0.2), this.w * 0.36);
    this.#x ||= this.w / 2;
    this.#swim();
  }
  #swim(): void {
    const rows = Math.min(3, this.toks.length), lane = (this.hgt - this.#top) / rows, loop = this.w + this.s * 2;
    for (const t of this.left) {
      if (t === this.#cast?.prey) continue;
      const r = t.i % rows, dir = r % 2 ? -1 : 1, x = wrap((r * 0.37 + Math.floor(t.i / rows) * 0.47 + dir * this.#time / (4.6 + r * 0.5)) * loop, loop) - this.s;
      this.put(t, x, this.#top + lane * (r + 0.5) + Math.sin(this.#time * 2.4 + t.i * 2) * lane * 0.07);
      t.el.classList.toggle("flip", dir < 0 !== this.d.view.mirror);
    }
  }
  #throw(to: Spot): void {
    if (this.#cast) return;
    this.#want = to.x;
    this.#x = to.x;
    this.#cast = { to: { x: to.x, y: Math.max(to.y, this.#top + 10) }, t: 0, up: false, prey: null };
    this.d.cue("slider_move");
  }
  tick(dt: number): void {
    if (!this.w) return;
    if (!this.locked) this.#time += dt * this.d.view.speed;
    if (this.#want !== null) this.#x += (this.#want - this.#x) * Math.min(1, dt * 12);
    this.#swim();
    const c = this.#cast, y0 = this.#top * 0.55;
    this.pose(this.#boat, this.#x, this.#top * 0.62 + Math.sin(this.#time * 2) * 3, `rotate(${Math.sin(this.#time * 1.6) * 3}deg)`);
    if (!c) { this.#line.innerHTML = ""; return; }
    c.t += dt / (c.up ? LIFT_SEC : DROP_SEC);
    const k = c.up ? 1 - ease(c.t) : ease(c.t), tip = { x: c.to.x, y: lerp(y0, c.to.y, Math.max(0, k)) };
    if (c.prey) this.put(c.prey, tip.x, tip.y + this.s * 0.2, "rotate(-14deg)");
    this.#line.innerHTML = `<path d="M${this.#x} ${y0}L${tip.x} ${tip.y}" stroke="${INK}" stroke-width="4"/><path d="M${tip.x} ${tip.y}v12a9 9 0 0 1-18 0v-5" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
    if (c.t < 1) return;
    if (c.up) { this.#cast = null; if (c.prey) c.prey.el.classList.add("away"); return; }
    c.up = true; c.t = 0;
    const prey = this.nearest(c.to, this.s * 0.95);
    if (prey) { c.prey = prey; this.pick(prey); }
  }
  after(dt: number): void { if (!this.el.classList.contains("solved")) this.tick(dt); }
  key(key: string): boolean { const t = this.byKey(key); if (!t) return false; this.#throw({ x: t.x, y: t.y }); return true; }
}

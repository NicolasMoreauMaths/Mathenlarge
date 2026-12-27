import type { SkinOf } from "../../schemas/scenes.ts";
import { place } from "../art.ts";
import { clamp } from "../dom.ts";
import { Arena, ease } from "./arena.ts";
import type { Spot } from "./arena.ts";
import type { Deps } from "./base.ts";
import { GOOD, INK, ink, line, text } from "./draw.ts";
import { nice } from "./track.ts";

const DIVE_SEC = 0.42;
const tidy = (v: number) => Math.round(v * 1e6) / 1e6;

/** Une règle dans laquelle on plonge : on touche le bon intervalle, il grandit, et de plus petites graduations apparaissent. */
export class Zoom extends Arena {
  #sheet = this.sheet();
  #skin: SkinOf<"zoom">;
  #range: [number, number];
  #depth = 0;
  #dive: { to: [number, number]; from: [number, number]; t: number } | null = null;
  #hot: number | null = null;
  #truth = false;

  constructor(d: Deps) {
    super(d, "zoomed", null, { labels: [] });
    this.#skin = d.skin as SkinOf<"zoom">;
    this.#range = [d.view.axis!.min, d.view.axis!.max];
    this.follow({ down: (p) => { this.#hot = this.#seg(p); this.#draw(); }, move: (p) => { this.#hot = this.#seg(p); this.#draw(); }, up: (p) => this.#enter(this.#seg(p)) });
  }
  get #cuts(): number { return this.#depth === 0 ? Math.round((this.d.view.axis!.max - this.d.view.axis!.min) / this.d.view.axis!.tick) : 10; }
  #seg(p: Spot): number { return clamp(Math.floor((p.x / this.w - 0.05) / 0.9 * this.#cuts), 0, this.#cuts - 1); }
  #enter(i: number): void {
    if (this.locked || this.#dive) return;
    this.begin();
    const [a, b] = this.#range, w = (b - a) / this.#cuts, to: [number, number] = [tidy(a + i * w), tidy(a + (i + 1) * w)];
    this.#hot = null;
    this.d.cue("throw");
    this.#dive = { from: [a, b], to, t: 0 };
  }
  tick(dt: number): void {
    const v = this.#dive;
    if (!v || this.locked) return;
    v.t = Math.min(1, v.t + dt / DIVE_SEC);
    const k = ease(v.t);
    this.#range = [v.from[0] + (v.to[0] - v.from[0]) * k, v.from[1] + (v.to[1] - v.from[1]) * k];
    this.#draw();
    if (v.t < 1) return;
    this.#range = v.to; this.#depth++; this.#dive = null;
    const mid = tidy((v.to[0] + v.to[1]) / 2), w = v.to[1] - v.to[0], goal = this.d.solution.kind === "number" ? this.d.solution.value : 0;
    // Dernière plongée, ou plongée au mauvais endroit : c'est la réponse.
    if (this.#depth >= (this.d.view.kit.depth as number) || Math.abs(goal - mid) > w / 2) this.d.answer({ kind: "value", value: mid });
    else { this.d.cue("piece_drop"); this.#draw(); }
  }
  protected arrange(): void { this.#draw(); }
  #draw(): void {
    if (!this.w) return;
    const [a, b] = this.#range, X = (v: number) => this.w * (0.05 + 0.9 * (v - a) / (b - a)), y = this.hgt * 0.62, s = this.#skin, dive = this.#dive, base = dive ? dive.from : this.#range, w = (base[1] - base[0]) / this.#cuts, fs = clamp(this.w * 0.042, 15, 34), first = this.#depth === 0;
    let out = `<path d="M0 ${y}H${this.w}V${this.hgt}H0Z" fill="${s.ground}"/>`;
    for (let i = 0; i < this.#cuts; i++) {
      const v0 = base[0] + i * w, on = dive ? Math.abs(v0 - dive.to[0]) < 1e-9 : this.#hot === i;
      out += `<rect x="${X(v0)}" y="${this.hgt * 0.14}" width="${X(v0 + w) - X(v0)}" height="${y - this.hgt * 0.14}" fill="${on ? "#FFD23F" : i % 2 ? s.band : "#fff"}" stroke="${INK}" stroke-width="3" stroke-opacity=".35"/>`;
    }
    out += line(X(a), y, X(b), y, 8);
    for (let i = 0; i <= this.#cuts; i++) {
      const v = tidy(base[0] + i * w), end = i === 0 || i === this.#cuts, main = first || end;
      out += line(X(v), y, X(v), y + (main ? 26 : i === this.#cuts / 2 ? 21 : 14), main ? 7 : 4);
      if (main) out += text(clamp(X(v), end && !first ? fs * 1.3 : -99, end && !first ? this.w - fs * 1.3 : this.w + 99), y + 26 + fs * 0.85, nice(v), fs, "middle", "#fff", `stroke="${INK}" stroke-width="7" paint-order="stroke" stroke-linejoin="round"`);
    }
    out += place(this.#truth ? "coche" : s.tool, this.w * 0.5, this.hgt * 0.36, Math.min(this.hgt * 0.24, this.w * 0.15) * (this.#truth ? 0 : first ? 0.8 : 1.15));
    if (this.#truth && this.d.solution.kind === "number") { const x = X(this.d.solution.value); out += line(x, this.hgt * 0.24, x, y, 9, GOOD) + `<circle cx="${x}" cy="${y}" r="12" fill="${GOOD}" ${ink(5)}/>` + place("coche", x, this.hgt * 0.2, 44); }
    this.#sheet.innerHTML = out;
  }
  /** La correction remonte à une règle entière où le nombre a sa place. */
  reveal(): void {
    const { min, max } = this.d.view.axis!, goal = this.d.solution.kind === "number" ? this.d.solution.value : 0;
    this.#truth = true; this.#dive = null; this.#hot = null;
    if ((this.d.view.kit.depth as number) > 1) { this.#range = [Math.floor(goal), Math.floor(goal) + 1]; this.#depth = 1; } else { this.#range = [min, max]; this.#depth = 0; }
    this.el.classList.add("told");
    this.#draw();
  }
  key(key: string): boolean {
    if (this.locked || this.#dive) return false;
    const side = this.d.view.mirror ? -1 : 1, by = key === "ArrowRight" ? side : key === "ArrowLeft" ? -side : 0;
    if (by) { this.begin(); this.#hot = this.#hot === null ? 0 : clamp(this.#hot + by, 0, this.#cuts - 1); this.#draw(); return true; }
    if ((key === "Enter" || key === " ") && this.#hot !== null) { this.#enter(this.#hot); return true; }
    return false;
  }
}

// Ce qu'ont en commun les gestes où l'on vise une place sur une règle, un pont ou un circuit : on vise,
// on lâche, et la scène montre ce qui arrive avant que la réponse ne parte. Le nombre est une position ou une longueur.

import { formatNumber } from "../../engine/math/quantity.ts";
import { clamp } from "../dom.ts";
import { Arena } from "./arena.ts";
import type { Deps } from "./base.ts";
import { GOOD, INK, line, rect, text, tickMark } from "./draw.ts";

export const nice = (v: number): string => formatNumber(v).replace("-", "−");

export abstract class Track extends Arena {
  protected value: number;
  protected truth: number | null = null;
  /** Avancée de ce qui se passe après le geste, de 0 à 1 ; null : le joueur vise encore. */
  protected fly: number | null = null;
  protected ground = this.sheet();
  /** Durée de ce qui se passe après le geste. */
  protected flySec = 0.5;
  protected touched = false;
  #lastTick = 0;

  constructor(d: Deps, cls: string) {
    super(d, `runway ${cls}`, null, { labels: [] });
    this.value = d.view.axis!.min;
    this.el.setAttribute("aria-label", d.view.prompt);
  }
  protected get axis() { return this.d.view.axis!; }
  protected kit(name: string): number { return this.d.view.kit[name] as number; }
  /** Marge permise de chaque côté de la réponse : la largeur d'un matelas ou d'un pilier la montre pour de vrai. */
  protected get tol(): number { return this.kit("tolerance"); }
  protected get goal(): number { return this.d.solution.kind === "number" ? this.d.solution.value : 0; }
  protected get hit(): boolean { return Math.abs(this.value - this.goal) <= this.tol + 1e-9; }
  protected get busy(): boolean { return this.locked || this.fly !== null; }
  protected pad = 0.08;
  protected X(v: number): number { const { min, max } = this.axis; return this.w * (this.pad + (1 - 2 * this.pad) * (v - min) / (max - min)); }
  protected V(x: number): number { const { min, max } = this.axis; return min + (x / this.w - this.pad) / (1 - 2 * this.pad) * (max - min); }

  protected set(v: number): void {
    if (this.busy) return;
    const { min, max, tick } = this.axis;
    this.begin();
    this.value = clamp(v, min, max);
    this.touched = true;
    const n = Math.floor((this.value - min) / tick * 2);
    if (n !== this.#lastTick) { this.#lastTick = n; this.d.cue("slider_move"); }
    this.d.draft({ kind: "value", value: this.value });
    this.paint();
  }
  /** Le geste est fini : la scène joue la suite, puis la réponse part. Si le temps s'arrête entre-temps, elle compte déjà. */
  protected release(): void {
    if (this.busy || !this.touched) return;
    this.fly = 0;
    this.launched();
  }
  protected launched(): void {}
  protected landed(): void {}
  tick(dt: number): void {
    if (this.fly !== null && !this.locked) {
      this.fly = Math.min(1, this.fly + dt / this.flySec);
      this.paint();
      if (this.fly >= 1) { this.landed(); this.d.answer({ kind: "value", value: this.value }); }
      return;
    }
    if (!this.locked && this.w) this.live(dt);
  }
  after(dt: number): void { if (this.w) this.settling(dt); }
  protected live(_dt: number): void {}
  protected settling(_dt: number): void {}
  protected abstract paint(): void;
  protected arrange(): void { this.paint(); }
  reveal(): void { this.truth = this.goal; this.el.classList.add("told"); this.paint(); }

  protected get fs(): number { return clamp(Math.min(this.hgt * 0.075, this.w * 0.045), 14, 30); }
  /** Une règle graduée, posée à la hauteur y : les grandes graduations portent leur nombre. */
  protected ruler(y: number, color = "#fff", down = 1): string {
    const { min, max, tick } = this.axis, major = this.kit("major"), fs = this.fs, n = Math.round((max - min) / tick), u = this.d.view.unit;
    let out = line(this.X(min), y, this.X(max), y, 7);
    for (let i = 0; i <= n; i++) {
      const v = min + i * tick, k = (v - min) / major, main = Math.abs(k - Math.round(k)) < 1e-6;
      if (!main && !this.d.view.guides) continue;
      out += line(this.X(v), y, this.X(v), y + down * (main ? 22 : 13), main ? 6 : 3.5);
      if (main) out += text(clamp(this.X(v), fs, this.w - fs), y + down * (22 + fs * 0.85), nice(Math.round(v * 1000) / 1000) + (i === n && u && u.length < 3 ? ` ${u}` : ""), fs, "middle", color, color === "#fff" ? `stroke="${INK}" stroke-width="6" paint-order="stroke" stroke-linejoin="round"` : "");
    }
    return out;
  }
  /** La bonne place, à la correction. */
  protected mark(y: number, high = 40): string { return this.truth === null ? "" : line(this.X(this.truth), y - high, this.X(this.truth), y + 12, 9, GOOD) + tickMark(this.X(this.truth), y - high - 14, 40); }
  protected plank(x: number, y: number, w: number, h: number, fill: string): string { return rect(x, y, w, h, Math.min(10, h / 2), fill, 5) + `<path d="M${x + 8} ${y + h * 0.3}h${Math.max(0, w - 16)}" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".45"/>`; }

  /** Au clavier : les flèches visent, Entrée ou Espace lâche. */
  key(key: string): boolean {
    if (this.busy) return false;
    const { min, max } = this.axis, step = (max - min) / 100, side = this.d.view.mirror ? -1 : 1;
    const by = { ArrowRight: side, ArrowLeft: -side, ArrowUp: 1, ArrowDown: -1 }[key];
    if (by) { this.set(this.value + by * step); return true; }
    if (key === "Enter" || key === " ") { this.release(); return true; }
    return false;
  }
}

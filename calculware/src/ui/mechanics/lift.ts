import type { SkinOf } from "../../schemas/scenes.ts";
import { clamp } from "../dom.ts";
import { Arena } from "./arena.ts";
import type { Spot } from "./arena.ts";
import type { Deps } from "./base.ts";
import { GOOD, INK, ink, line, rect, text } from "./draw.ts";
import { nice } from "./track.ts";

const OPEN_SEC = 0.3;

/** Une cabine que l'on tire vers le haut ou vers le bas, étage par étage. Les portes s'ouvrent dès qu'on lâche. */
export class Lift extends Arena {
  #sheet = this.sheet();
  #hero: HTMLElement;
  #skin: SkinOf<"lift">;
  #v: number;
  #shown: number;
  #from: { p: Spot; v: number } | null = null;
  #open: number | null = null;
  #truth: number | null = null;

  constructor(d: Deps) {
    super(d, "lift", null, { labels: [] });
    this.#skin = d.skin as SkinOf<"lift">;
    this.#v = this.#shown = this.#kit("from");
    this.#hero = this.prop(this.#skin.hero, "lead");
    this.follow({ down: (p) => { this.#from = { p, v: this.#v }; }, move: (p, held) => { if (held && this.#from) this.#to(Math.round(this.#from.v + (this.#from.p.y - p.y) / Math.max(this.#gap, 26))); }, up: () => { this.#from = null; this.#leave(); } });
    // À la molette, un cran par étage ; un clic ouvre les portes.
    this.el.addEventListener("wheel", (e) => { e.preventDefault(); if (Math.abs(e.deltaY) > 2) this.#to(this.#v - Math.sign(e.deltaY)); }, { passive: false });
  }
  #kit(k: string): number { return this.d.view.kit[k] as number; }
  get #n() { return this.#kit("max") - this.#kit("min") + 1; }
  get #gap() { return this.hgt * 0.94 / this.#n; }
  #y(v: number): number { return this.hgt * 0.97 - (v - this.#kit("min") + 0.5) * this.#gap; }
  #to(v: number): void {
    v = clamp(v, this.#kit("min"), this.#kit("max"));
    if (this.locked || this.#open !== null || v === this.#v) return;
    this.begin();
    this.#v = v;
    this.d.cue("key_press");
    this.d.draft({ kind: "value", value: v });
  }
  #leave(): void { if (this.locked || this.#open !== null || this.#v === this.#kit("from")) return; this.#open = 0; this.d.cue("even"); }
  tick(dt: number): void {
    if (this.locked || !this.w) return;
    this.#shown += (this.#v - this.#shown) * Math.min(1, dt * 18);
    if (this.#open !== null) { this.#open = Math.min(1, this.#open + dt / OPEN_SEC); if (this.#open >= 1) { this.#draw(); this.d.answer({ kind: "value", value: this.#v }); return; } }
    this.#draw();
  }
  protected arrange(): void { this.#hero.style.setProperty("--p", `${Math.min(this.#gap * 1.5, this.hgt * 0.2, this.w * 0.16)}px`); this.#draw(); }
  #draw(): void {
    if (!this.w) return;
    const g = this.#gap, min = this.#kit("min"), from = this.#kit("from"), bw = Math.min(this.w * 0.62, 460), x0 = (this.w - bw) / 2, s = this.#skin, fs = clamp(g * 0.62, 13, 30), zero = this.#y(0) + g / 2, sw = Math.min(bw * 0.3, 130), sx = this.w / 2 - sw / 2, below = min < 0;
    let out = below ? `<rect x="0" y="${zero}" width="${this.w}" height="${this.hgt}" fill="${s.under}"/>` : "";
    for (let i = 0; i < this.#n; i++) {
      const v = min + i, y = this.#y(v) - g / 2;
      out += `<rect x="${x0}" y="${y}" width="${bw}" height="${g}" fill="${v < 0 ? s.cellar : s.wall}" ${ink(4)}/>`;
      for (const k of [0.13, 0.87]) out += `<rect x="${x0 + bw * k - g * 0.42}" y="${y + g * 0.22}" width="${g * 0.84}" height="${g * 0.5}" rx="4" fill="${v < 0 ? "#14101c66" : "#FFF3B0"}" ${ink(3)}/>`;
      // Seuls le niveau zéro et l'étage de départ sont écrits : le reste se compte.
      if (v === 0 || v === from) out += rect(x0 - fs * 2.5, y + g / 2 - fs * 0.72, fs * 2.3, fs * 1.44, 8, v === from ? "#FFD23F" : "#fff", 4) + text(x0 - fs * 1.35, y + g / 2, nice(v), fs);
    }
    if (below) out += line(0, zero, this.w, zero, 7);
    out += `<rect x="${sx}" y="${this.hgt * 0.03}" width="${sw}" height="${this.hgt * 0.94}" fill="#14101cb8"/>`;
    const cy = this.#y(this.#shown), ch = Math.min(g * 1.02, 130);
    out += line(this.w / 2, this.hgt * 0.03, this.w / 2, cy - ch / 2, 5, "#C3CBDD") + rect(sx + 3, cy - ch / 2, sw - 6, ch, 7, s.cabin, 5);
    if (this.#truth !== null) out += rect(sx - 8, this.#y(this.#truth) - ch / 2 - 3, sw + 16, ch + 6, 9, "none", 0) + `<rect x="${sx - 7}" y="${this.#y(this.#truth) - ch / 2 - 3}" width="${sw + 14}" height="${ch + 6}" rx="9" fill="none" stroke="${GOOD}" stroke-width="9"/>` + rect(x0 + bw + fs * 0.3, this.#y(this.#truth) - fs * 0.72, fs * 2.3, fs * 1.44, 8, "#8CEBB4", 4) + text(x0 + bw + fs * 1.45, this.#y(this.#truth), nice(this.#truth), fs);
    const shut = this.#open === null ? 0.5 : 0.5 * (1 - this.#open);
    const doors = `<rect x="${sx + 6}" y="${cy - ch / 2 + 5}" width="${(sw - 12) * shut}" height="${ch - 10}" fill="#ffffff55" ${ink(3)}/><rect x="${sx + sw - 6 - (sw - 12) * shut}" y="${cy - ch / 2 + 5}" width="${(sw - 12) * shut}" height="${ch - 10}" fill="#ffffff55" ${ink(3)}/>`;
    this.#sheet.innerHTML = out + doors + `<path d="M${sx + sw + 13} ${cy - 5}l8 -10l8 10M${sx + sw + 13} ${cy + 5}l8 10l8 -10" fill="none" ${ink(5)}/>`;
    this.pose(this.#hero, this.w / 2, cy);
  }
  reveal(): void { if (this.d.solution.kind === "number") this.#truth = this.d.solution.value; this.el.classList.add("told"); this.#shown = this.#v; this.#draw(); }
  key(key: string): boolean {
    if (this.locked) return false;
    if (key === "ArrowUp" || key === "ArrowDown") { this.#to(this.#v + (key === "ArrowUp" ? 1 : -1)); return true; }
    if (key === "Enter" || key === " ") { this.#leave(); return true; }
    return false;
  }
}

import type { SkinOf } from "../../schemas/scenes.ts";
import { clamp } from "../dom.ts";
import { Arena, SPACE, lerp } from "./arena.ts";
import type { Spot } from "./arena.ts";
import type { Deps } from "./base.ts";
import { INK, ink } from "./draw.ts";

const FLY_SEC = 0.42;

/** Pendu à une corde qui se balance : on lâche au bon moment pour tomber sur la bonne plateforme. */
export class Swing extends Arena {
  #sheet = this.sheet();
  #hero: HTMLElement;
  #time = Math.random() * 6;
  #fly: { from: Spot; to: number; t: number } | null = null;
  #done = false;

  constructor(d: Deps) {
    const skin = d.skin as SkinOf<"swing">;
    super(d, "swing", skin.pad);
    this.el.style.setProperty("--ground", skin.ground);
    this.stage.append(Object.assign(document.createElement("i"), { className: "soil" }));
    this.#hero = this.prop(skin.hero, "lead");
    this.el.append(this.#hero);
    this.follow({ down: () => this.#drop() });
  }
  protected arrange(): void {
    const n = this.toks.length;
    this.resize(Math.min(this.hgt * 0.2, this.w / n * 0.66), this.w / n * 0.98);
    this.el.style.setProperty("--soil", `${this.hgt * 0.14}px`);
    this.#hero.style.setProperty("--p", `${Math.min(this.hgt * 0.24, this.w * 0.16)}px`);
    this.toks.forEach((t) => this.settle(t, this.w * (t.i + 0.5) / n, this.hgt - this.s * 0.68));
    this.#draw();
  }
  /** Où l'on tomberait en lâchant maintenant. */
  get #aim(): number { return this.w * (0.5 + 0.43 * Math.sin(this.#time)); }
  get #bob(): Spot { const a = Math.sin(this.#time) * 1.02, r = this.hgt * 0.5; return { x: this.w / 2 + Math.sin(a) * Math.min(r * 1.5, this.w * 0.36), y: Math.cos(a) * r - this.hgt * 0.02 }; }
  #slot(x: number): number { const n = this.toks.length; return clamp(Math.floor(x / this.w * n), 0, n - 1); }
  #drop(): void { if (this.#fly || this.#done) return; this.#fly = { from: this.#bob, to: this.#aim, t: 0 }; this.d.cue("cut"); }
  tick(dt: number): void {
    if (!this.w) return;
    const f = this.#fly;
    if (!f && !this.locked && !this.#done) this.#time += dt * this.d.view.speed * 6.3 / (this.toks.length * 0.75 + 0.9);
    if (f && !this.#done && (f.t += dt / FLY_SEC) >= 1) { f.t = 1; this.#done = true; this.pick(this.toks[this.#slot(f.to)]!); }
    this.#draw();
  }
  #draw(): void {
    const f = this.#fly, b = this.#bob, y1 = this.hgt - this.s * 1.45, p = f ? { x: lerp(f.from.x, f.to, f.t), y: lerp(f.from.y, y1, f.t * f.t) } : b, aim = f?.to ?? this.#aim, over = this.#slot(aim);
    this.#sheet.innerHTML = `<path d="M${this.w / 2} -6L${f ? f.from.x : b.x} ${f ? f.from.y : b.y}" ${ink(7)}/>${f || !this.d.view.guides ? "" : `<path d="M${b.x} ${b.y + 20}Q${(b.x + aim) / 2 + (aim - b.x) * 0.4} ${(b.y + y1) / 2} ${aim} ${y1}" fill="none" stroke="${INK}" stroke-width="4" stroke-dasharray="2 13" stroke-linecap="round" opacity=".5"/><path d="M${aim - 15} ${y1 - 13}L${aim} ${y1 + 7}L${aim + 15} ${y1 - 13}Z" fill="#FFD23F" ${ink(5)}/>`}`;
    this.pose(this.#hero, p.x, p.y, `rotate(${f ? f.t * 360 : Math.sin(this.#time) * -28}deg)`);
    this.toks.forEach((t, i) => t.el.classList.toggle("hot", this.d.view.guides && i === over));
  }
  key(key: string): boolean { if (this.locked || !SPACE.includes(key)) return false; this.begin(); this.#drop(); return true; }
}

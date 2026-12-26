import type { SkinOf } from "../../schemas/scenes.ts";
import { clamp, h } from "../dom.ts";
import { Arena } from "./arena.ts";
import type { Spot } from "./arena.ts";
import type { Deps } from "./base.ts";
import { INK, ink } from "./draw.ts";

const TURN = 7.5, START_LINKS = 7;

/** Un serpent qui suit le doigt : il mange ce qu'il touche. */
export class Snake extends Arena {
  #head: HTMLElement;
  #links: HTMLElement[] = [];
  #trail: Spot[] = [];
  #p: Spot = { x: 0, y: 0 };
  #a = 0;
  #goal: Spot | null = null;
  #keys: number | null = null;
  #moving = false;

  constructor(d: Deps) {
    const skin = d.skin as SkinOf<"snake">;
    super(d, "snake", skin.item);
    this.el.style.setProperty("--skin", skin.body);
    this.#head = h("div", { class: "actor snake-head", html: `<svg viewBox="0 0 72 72" class="art"><path d="M60 36h9M67 36l4-4M67 36l4 4" fill="none" stroke="#E0355C" stroke-width="3" stroke-linecap="round"/><circle cx="36" cy="36" r="29" fill="${skin.body}" ${ink(5)}/><circle cx="46" cy="24" r="8" fill="#fff" ${ink(3.5)}/><circle cx="46" cy="48" r="8" fill="#fff" ${ink(3.5)}/><circle cx="49" cy="24" r="3.6" fill="${INK}"/><circle cx="49" cy="48" r="3.6" fill="${INK}"/></svg>` });
    this.stage.append(this.#head);
    this.#grow(START_LINKS);
    this.follow({ down: (p) => this.#lead(p), move: (p) => { if (this.held || this.#moving) this.#lead(p); } });
  }
  #lead(p: Spot): void { this.#goal = p; this.#keys = null; this.#moving = true; }
  #grow(n: number): void { for (let i = 0; i < n; i++) { const el = h("i", { class: "link-ball", style: `--k:${this.#links.length % 2}` }); this.#links.push(el); this.stage.prepend(el); } }
  protected arrange(): void {
    const n = this.toks.length;
    this.resize(Math.min(this.hgt * 0.22, this.w * 0.15), this.w * 0.28);
    this.toks.forEach((t) => { const a = (t.i + 0.5) / n * 2 * Math.PI - Math.PI / 2; if (!this.picked.includes(t.label)) this.settle(t, this.w / 2 + Math.cos(a) * (this.w / 2 - Math.max(this.s * 0.8, this.w * 0.15)), this.hgt / 2 + Math.sin(a) * (this.hgt / 2 - this.s * 0.72)); });
    if (!this.#trail.length) { this.#p = { x: this.w / 2, y: this.hgt / 2 }; this.#trail = Array.from({ length: 120 }, (_, i) => ({ x: this.w / 2 - i * 3, y: this.hgt / 2 })); }
    this.#draw();
  }
  tick(dt: number): void {
    if (this.locked || !this.w) return;
    if (this.#moving) {
      const v = Math.min(this.w, this.hgt * 1.7) * 0.62 * Math.sqrt(this.d.view.speed) * dt, g = this.#goal, near = g ? Math.hypot(g.x - this.#p.x, g.y - this.#p.y) : Infinity;
      const want = this.#keys ?? (g ? Math.atan2(g.y - this.#p.y, g.x - this.#p.x) : this.#a);
      let da = want - this.#a;
      while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
      this.#a += clamp(da, -TURN * dt, TURN * dt);
      // Arrivé sous le doigt, il attend.
      if (near > 12) {
        this.#p.x = clamp(this.#p.x + Math.cos(this.#a) * v, 12, this.w - 12); this.#p.y = clamp(this.#p.y + Math.sin(this.#a) * v, 12, this.hgt - 12);
        this.#trail.unshift({ ...this.#p });
        this.#trail.length = Math.min(this.#trail.length, 260);
      }
      const t = this.nearest(this.#p, this.s * 0.55);
      if (t) { this.#grow(2); t.el.classList.add("eaten"); this.pick(t); }
    }
    this.#draw();
  }
  #draw(): void {
    const gap = this.s * 0.24;
    let k = 0, far = 0;
    this.#links.forEach((el, i) => {
      while (k < this.#trail.length - 1 && far < (i + 1) * gap) { far += Math.hypot(this.#trail[k]!.x - this.#trail[k + 1]!.x, this.#trail[k]!.y - this.#trail[k + 1]!.y); k++; }
      const p = this.#trail[k]!;
      this.pose(el, p.x, p.y, `scale(${1 - i / this.#links.length * 0.45})`);
    });
    this.pose(this.#head, this.#p.x, this.#p.y, `rotate(${(this.d.view.mirror ? Math.PI - this.#a : this.#a) * 180 / Math.PI}deg)`);
  }
  key(key: string): boolean {
    const a = { ArrowRight: 0, ArrowDown: Math.PI / 2, ArrowLeft: Math.PI, ArrowUp: -Math.PI / 2 }[key];
    if (this.locked || a === undefined) return false;
    this.begin();
    this.#keys = this.d.view.mirror && key !== "ArrowUp" && key !== "ArrowDown" ? Math.PI - a : a; this.#goal = null; this.#moving = true;
    return true;
  }
}

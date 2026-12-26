import type { SkinOf } from "../../schemas/scenes.ts";
import { clamp } from "../dom.ts";
import type { Spot } from "./arena.ts";
import type { Deps } from "./base.ts";
import { Composer } from "./dials.ts";
import { INK, ink } from "./draw.ts";

/** Tours affichés avant d'arriver tout en haut. */
const MOST = 16;

/** Une manivelle : chaque quart de tour ajoute toujours la même chose. */
export class Crank extends Composer {
  #sheet = this.sheet();
  #load: HTMLElement;
  #turn = 0;
  #shown = 0;
  #last: number | null = null;
  #color: string;

  constructor(d: Deps) {
    super(d, "crank", "gesture.crank_ok");
    const skin = d.skin as SkinOf<"crank">;
    this.#color = skin.wheel;
    this.#load = this.prop(skin.item, "hoisted");
    this.el.append(this.screen, this.ok);
    this.show();
    this.follow({ down: (p) => { this.#last = this.#angle(p); }, move: (p, held) => { if (held) this.#wind(p); }, up: () => { this.#last = null; } });
    this.el.addEventListener("wheel", (e) => { e.preventDefault(); if (Math.abs(e.deltaY) > 2) this.#add(Math.sign(e.deltaY) * 0.5); }, { passive: false });
  }
  get #wide() { return this.w > this.hgt * 1.1; }
  get #hub(): Spot { return this.#wide ? { x: this.w * 0.27, y: this.hgt * 0.5 } : { x: this.w * 0.36, y: this.hgt * 0.6 }; }
  get #r() { return Math.min(this.hgt * 0.38, this.w * (this.#wide ? 0.22 : 0.32)); }
  #angle(p: Spot): number { return Math.atan2(p.y - this.#hub.y, p.x - this.#hub.x); }
  #wind(p: Spot): void {
    const a = this.#angle(p), was = this.#last ?? a;
    let da = a - was;
    if (da > Math.PI) da -= 2 * Math.PI; else if (da < -Math.PI) da += 2 * Math.PI;
    this.#last = a;
    // Tout près du moyeu, un petit geste ferait un tour entier.
    if (Math.hypot(p.x - this.#hub.x, p.y - this.#hub.y) > this.#r * 0.2) this.#add(da / (Math.PI / 2));
  }
  /** En quarts de tour. */
  #add(q: number): void {
    if (this.locked) return;
    this.#turn = clamp(this.#turn + q, 0, MOST + 0.4);
    const v = Math.round(this.#turn - 0.12) * this.d.view.step!;
    if (v !== this.value) { this.d.cue("key_press"); this.set(Math.max(0, v)); }
    this.#draw();
  }
  tick(): void { this.#draw(); }
  protected arrange(): void { this.el.classList.toggle("tall", !this.#wide); this.#load.style.setProperty("--p", `${Math.min(this.hgt * 0.24, this.w * 0.2)}px`); this.#draw(); }
  #draw(): void {
    if (!this.w) return;
    this.#shown += (this.#turn - this.#shown) * 0.35;
    const { x, y } = this.#hub, r = this.#r, a = this.#shown * 90 - 90, lx = this.w * (this.#wide ? 0.59 : 0.82), low = this.hgt * 0.66, high = this.hgt * 0.16, ly = low + (high - low) * clamp(this.#shown / MOST, 0, 1);
    const spokes = [0, 45, 90, 135].map((k) => `<path d="M${-r * 0.8} 0H${r * 0.8}" transform="rotate(${k})" ${ink(7)}/>`).join("");
    this.#sheet.innerHTML = `<path d="M${x} ${y - r * 0.2}L${lx} 8V${ly - 20}" fill="none" ${ink(6)}/><g transform="translate(${x} ${y})"><g transform="rotate(${a})"><circle r="${r * 0.86}" fill="${this.#color}" ${ink(8)}/><circle r="${r * 0.62}" fill="#fff" ${ink(6)}/>${spokes}<circle r="${r * 0.18}" fill="${this.#color}" ${ink(6)}/><g transform="translate(${r * 0.86} 0)"><circle r="${r * 0.2}" cy="4" fill="${INK}"/><circle r="${r * 0.2}" fill="#FFD23F" ${ink(6)}/></g></g></g>`;
    this.pose(this.#load, lx, ly);
  }
  reveal(): void { super.reveal(); this.#turn = this.truth! / this.d.view.step!; this.#shown = this.#turn; this.#draw(); }
  key(key: string): boolean {
    if (this.locked) return false;
    if (key === "Enter") { this.submit(); return true; }
    const q = { ArrowRight: 1, ArrowUp: 1, " ": 1, ArrowLeft: -1, ArrowDown: -1 }[key];
    if (!q) return false;
    this.#turn = Math.round(this.#turn); this.#add(q);
    return true;
  }
}

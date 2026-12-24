import type { SkinOf } from "../../schemas/scenes.ts";
import { icon } from "../art.ts";
import { clamp, h, replay } from "../dom.ts";
import { Mechanic } from "./base.ts";
import type { Deps } from "./base.ts";
import { grade, kbd, longest, plate, spot, truths } from "./sign.ts";

/** Temps avant le premier portail, puis entre deux portails, à la vitesse 1. */
export const LEAD_SEC = 2.5, GAP_SEC = 2;

/** La route avance toute seule : on change de file pour passer sous le bon panneau. */
export class Drive extends Mechanic {
  #gates: { label: string; el: HTMLElement }[][] = [];
  #rows: HTMLElement[] = [];
  #lanes: number;
  #lane: number;
  #time = 0;
  #path: string[] = [];
  #car: HTMLElement;
  #road = h("i", { class: "asphalt" });

  constructor(d: Deps) {
    super(d, "drive");
    const skin = d.skin as SkinOf<"drive">, { choices } = d.view;
    this.#lanes = (d.view.microgame.view as { row: number }).row;
    this.#lane = this.#lanes === 3 ? 1 : 0;
    this.el.style.cssText = `--tint:${skin.tint};--road:${skin.road};--lanes:${this.#lanes};--len:${longest(choices)}`;
    for (let i = 0; i < choices.length; i += this.#lanes) {
      const gate = choices.slice(i, i + this.#lanes).map((label, k) => ({ label, el: h("div", { class: "panel", "data-label": label }, plate(label), i === 0 ? kbd(k) : null) }));
      this.#gates.push(gate);
      this.#rows.push(h("div", { class: "gate" }, ...gate.map((g) => g.el)));
    }
    this.#car = h("div", { class: "car" }, icon(skin.car));
    this.el.append(this.#road, ...this.#rows, this.#car);
    const steer = (e: PointerEvent) => { if (!this.locked) this.#to(Math.floor((spot(this.el, e).x - this.#edge) / (this.w - 2 * this.#edge) * this.#lanes)); };
    this.el.addEventListener("pointerdown", (e) => { this.el.setPointerCapture(e.pointerId); steer(e); });
    this.el.addEventListener("pointermove", (e) => { if (e.buttons) steer(e); });
  }
  /** Bas-côté : sur grand écran, la route ne prend pas toute la largeur. */
  get #edge() { return Math.max(0, (this.w - Math.max(this.hgt * 1.5, 320)) / 2); }
  protected layout(): void { this.el.style.setProperty("--edge", `${this.#edge}px`); this.#place(); }
  #zone: number | null = null;
  /** Pencher change de file ; à trois files, on revient au milieu en se redressant. */
  tilt(side: number): void {
    const zone = Math.abs(side) < 0.3 ? 0 : Math.sign(side);
    if (this.locked || zone === this.#zone) return;
    const first = this.#zone === null;
    this.#zone = zone;
    if (zone) this.#to(zone > 0 ? this.#lanes - 1 : 0);
    else if (!first && this.#lanes === 3) this.#to(1);
  }
  #to(lane: number): void {
    const next = clamp(lane, 0, this.#lanes - 1);
    if (next === this.#lane) return;
    this.#lane = next;
    this.d.cue("slider_move");
    this.#place();
  }
  #at(i: number): number { return LEAD_SEC + i * GAP_SEC; }
  #place(): void {
    if (this.locked) return;
    const line = this.hgt - Math.min(this.hgt * 0.24, 96), step = this.hgt * 0.42;
    this.#car.style.left = `calc(var(--edge) + ${(this.#lane + 0.5) / this.#lanes} * (100% - 2 * var(--edge)))`;
    this.#road.style.backgroundPositionY = `${this.#time / GAP_SEC * step}px`;
    this.#rows.forEach((el, i) => { el.style.transform = `translateY(${line - (this.#at(i) - this.#time) / GAP_SEC * step}px) translateY(-100%)`; el.classList.toggle("now", i === this.#path.length); });
  }
  tick(dt: number): void {
    if (this.locked || !this.w) return;
    this.#time += dt * this.d.view.speed;
    const n = this.#path.length, gate = this.#gates[n];
    this.#place();
    if (!gate || this.#time < this.#at(n)) return;
    const g = gate[this.#lane]!;
    this.#path.push(g.label);
    g.el.classList.add("passed");
    replay(this.#car.firstElementChild!, "leap");
    this.d.cue("piece_drop");
    this.d.answer({ kind: "labels", labels: [...this.#path] });
  }
  reveal(): void {
    const good = truths(this.d);
    this.el.classList.add("solved");
    for (const el of this.#rows) el.style.transform = "";
    for (const g of this.#gates.flat()) grade(g.el, good.includes(g.label), this.#path.includes(g.label));
  }
  key(key: string): boolean {
    const side = key === "ArrowLeft" ? -1 : key === "ArrowRight" ? 1 : 0, n = Number(key);
    if (this.locked || (!side && !(n >= 1 && n <= this.#lanes))) return false;
    this.#to(side ? this.#lane + side : n - 1);
    return true;
  }
}

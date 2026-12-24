import type { SkinOf } from "../../schemas/scenes.ts";
import { icon } from "../art.ts";
import { clamp, h, replay } from "../dom.ts";
import { Mechanic } from "./base.ts";
import type { Deps } from "./base.ts";
import { grade, longest, plate, spot, truths } from "./sign.ts";

type Drop = { label: string; el: HTMLElement; lane: number; y: number; state: "wait" | "fall" | "caught" };
/** Temps de chute et temps entre deux objets, à la vitesse 1. */
const FALL_SEC = 2.7, EVERY_SEC = 0.85;

/** Des objets tombent : on déplace le panier pour n'attraper que les bons. Un objet manqué retombe plus tard. */
export class Catch extends Mechanic {
  #drops: Drop[];
  #queue: Drop[];
  #lanes = 4;
  #x = 0.5;
  #last = 1;
  #wait = 0.05;
  #basket: HTMLElement;
  #got: string[] = [];

  constructor(d: Deps) {
    super(d, "catch");
    const skin = d.skin as SkinOf<"catch">;
    this.el.style.setProperty("--tint", skin.tint);
    this.el.style.setProperty("--len", String(longest(d.view.choices)));
    this.#drops = d.view.choices.map((label) => ({ label, el: h("div", { class: "faller", "data-label": label }, icon(skin.item), plate(label)), lane: 0, y: -1, state: "wait" as const }));
    this.#queue = [...this.#drops];
    this.#basket = h("div", { class: "basket" }, icon(skin.basket));
    this.el.append(...this.#drops.map((x) => x.el), this.#basket);
    this.el.tabIndex = 0;
    const follow = (e: PointerEvent) => { if (!this.locked) this.#aim(spot(this.el, e).x / (this.w || 1)); };
    this.el.addEventListener("pointerdown", (e) => { this.el.setPointerCapture(e.pointerId); follow(e); });
    // À la souris, le panier suit sans qu'on ait besoin d'appuyer.
    this.el.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse" || e.buttons) follow(e); });
  }
  protected layout(): void {
    this.#lanes = clamp(Math.floor(this.w / 150), 3, 5);
    this.el.style.setProperty("--lanes", String(this.#lanes));
    for (const x of this.#drops) x.lane = Math.min(x.lane, this.#lanes - 1);
    this.#place();
  }
  #leant = 0;
  /** Le panier glisse du côté où l'on penche. Immobile, l'appareil laisse la main au doigt. */
  tilt(side: number): void {
    if (this.locked || Math.abs(side - this.#leant) < 0.03) return;
    this.#leant = side;
    this.#aim(0.5 + side * 0.5);
  }
  #aim(x: number): void { this.#x = clamp(x, 0.06, 0.94); this.#place(); }
  #center(lane: number) { return (lane + 0.5) / this.#lanes; }
  #place(): void {
    if (this.locked) return;
    this.#basket.style.transform = `translate(${this.#x * this.w}px, 0)`;
    for (const x of this.#drops) { x.el.style.visibility = x.state === "fall" ? "visible" : "hidden"; x.el.style.transform = `translate(${this.#center(x.lane) * this.w}px, ${x.y * this.hgt}px)`; }
  }
  tick(dt: number): void {
    if (this.locked || !this.w) return;
    const { speed } = this.d.view;
    this.#wait -= dt * speed;
    if (this.#wait <= 0 && this.#queue.length) {
      const next = this.#queue.shift()!;
      // Jamais deux chutes de suite dans la même colonne.
      next.lane = this.#last = (this.#last + (this.#lanes === 4 ? 1 : 2) + (this.#queue.length % 2 && this.#lanes > 3 ? 1 : 0)) % this.#lanes;
      next.y = -0.12; next.state = "fall";
      this.#wait = EVERY_SEC;
    }
    const line = 1 - Math.min(0.26, 104 / this.hgt);
    for (const x of this.#drops) {
      if (x.state !== "fall") continue;
      const before = x.y;
      x.y += dt * speed / FALL_SEC;
      if (before < line && x.y >= line && Math.abs(this.#center(x.lane) - this.#x) < 0.62 / this.#lanes) { this.#catch(x); if (this.locked) return; }
      else if (x.y > 1.12) { x.state = "wait"; this.#queue.push(x); }
    }
    this.#place();
  }
  #catch(x: Drop): void {
    x.state = "caught";
    this.#got.push(x.label);
    this.d.cue("piece_drop");
    replay(this.#basket.firstElementChild!, "gulp");
    this.#place();
    this.d.answer({ kind: "labels", labels: [...this.#got] });
  }
  reveal(): void {
    const good = truths(this.d);
    this.el.classList.add("solved");
    this.#basket.remove();
    for (const x of this.#drops) { x.el.style.cssText = ""; grade(x.el, good.includes(x.label), this.#got.includes(x.label)); }
  }
  key(key: string): boolean {
    const side = key === "ArrowLeft" ? -1 : key === "ArrowRight" ? 1 : 0, n = Number(key);
    if (this.locked || (!side && !(n >= 1 && n <= this.#lanes))) return false;
    const lane = side ? clamp(Math.floor(this.#x * this.#lanes) + side, 0, this.#lanes - 1) : n - 1;
    this.#aim(this.#center(lane));
    return true;
  }
}

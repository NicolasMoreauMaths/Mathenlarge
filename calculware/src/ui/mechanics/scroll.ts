import type { SkinOf } from "../../schemas/scenes.ts";
import { Arena, wrap } from "./arena.ts";
import type { Spot, Tok } from "./arena.ts";
import type { Deps } from "./base.ts";
import { h } from "../dom.ts";

/** Une longue liste qui tourne en rond : on la fait défiler d'un coup de pouce, ou à la molette, puis on touche la bonne au centre. */
export class Scroll extends Arena {
  #pos: number;
  #v = 0;
  #last: { y: number; t: number } | null = null;
  #far = 0;
  #lens = h("i", { class: "lens" });

  constructor(d: Deps) {
    const skin = d.skin as SkinOf<"scroll">;
    super(d, "scroll", skin.item);
    this.#pos = Math.floor(Math.random() * this.toks.length);
    this.stage.append(this.#lens);
    this.follow({
      down: (p) => { this.#last = { y: p.y, t: performance.now() }; this.#v = 0; this.#far = 0; },
      move: (p, held) => { if (held) this.#drag(p); },
      // Doigt arrêté avant de se lever : on pose, on ne lance pas.
      up: (p) => { if (this.#last && performance.now() - this.#last.t > 70) this.#v = 0; this.#last = null; if (this.#far < 12) this.#tap(p); },
    });
    this.el.addEventListener("wheel", (e) => { e.preventDefault(); if (this.locked) return; this.begin(); this.#v = Math.max(-9, Math.min(9, this.#v + e.deltaY * (e.deltaMode ? 0.9 : 0.028))); }, { passive: false });
  }
  get #step() { return this.hgt * 0.36; }
  #drag(p: Spot): void {
    const l = this.#last!, now = performance.now(), dy = p.y - l.y;
    this.#far += Math.abs(dy);
    this.#pos -= dy / this.#step;
    this.#v = this.#v * 0.4 - dy / this.#step / Math.max(0.008, (now - l.t) / 1000) * 0.6;
    this.#last = { y: p.y, t: now };
  }
  get #center(): Tok { return this.toks[wrap(Math.round(this.#pos), this.toks.length)]!; }
  /** Toucher une voisine l'amène au centre ; toucher celle du centre la choisit. */
  #tap(p: Spot): void { const k = Math.round((p.y - this.hgt / 2) / this.#step); if (k) { this.#pos = Math.round(this.#pos) + k * 0.51; this.#v = k * 3; this.d.cue("ui_click"); } else this.#take(); }
  #take(): void { this.pick(this.#center); }
  protected arrange(): void { this.resize(Math.min(this.#step * 0.74, this.w * 0.2), this.w * 0.56); this.el.style.setProperty("--step", `${this.#step}px`); this.pose(this.#lens, this.w / 2, this.hgt / 2); this.#draw(); }
  tick(dt: number): void {
    if (this.locked || !this.w) return;
    if (!this.#last) {
      const was = Math.round(this.#pos), snap = was - this.#pos;
      this.#pos += this.#v * dt;
      this.#v *= Math.exp(-dt * 3.2);
      // Presque arrêtée : elle se cale toute seule.
      if (Math.abs(this.#v) < 1.6) { this.#v *= Math.exp(-dt * 9); this.#pos += snap * Math.min(1, dt * 14); }
      if (Math.round(this.#pos) !== was) this.d.cue("slider_move");
    }
    this.#draw();
  }
  #draw(): void {
    const n = this.toks.length, mid = this.#center;
    for (const t of this.toks) {
      const k = wrap(t.i - this.#pos + n / 2, n) - n / 2;
      this.put(t, this.w / 2, this.hgt / 2 + k * this.#step, `scale(${1 - Math.min(0.42, Math.abs(k) * 0.3)})`);
      t.el.style.opacity = String(Math.max(0, 1.25 - Math.abs(k) * 0.75));
      t.el.classList.toggle("hot", t === mid);
    }
  }
  reveal(): void { for (const t of this.toks) t.el.style.opacity = ""; super.reveal(); }
  key(key: string): boolean {
    if (this.locked) return false;
    if (key === "Enter" || key === " ") { this.#take(); return true; }
    const k = key === "ArrowDown" ? 1 : key === "ArrowUp" ? -1 : 0;
    if (!k) return false;
    this.begin(); this.#pos = Math.round(this.#pos) + k * 0.51; this.#v = k * 3;
    return true;
  }
}

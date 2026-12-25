// De petits objets qui tombent et rebondissent pour le plaisir des yeux : débris, averse, boules du
// distributeur. Rien ici ne touche à la question ni à la réponse.

import { Flat, STEP } from "./flat.ts";
import type { Make, Thing } from "./flat.ts";

export class Heap {
  readonly flat: Flat;
  #each: ((dt: number) => void) | null = null;
  #paint: (t: Thing, at: { x: number; y: number; a: number }) => void;
  #frame = 0;
  #last = 0;
  #left = 0;

  /** paint : pose un objet à l'écran, d'après sa place dans le monde (y vers le haut). */
  constructor(gravity: number, paint: (t: Thing, at: { x: number; y: number; a: number }) => void) { this.flat = new Flat(gravity); this.#paint = paint; }
  add(m: Make): Thing { return this.flat.add(m); }
  /** Avance d'un coup, puis dessine. */
  tick(dt: number): void {
    // Un appareil lent, ou un onglet qui revient : on ne rattrape pas tout.
    this.flat.run(Math.min(dt, 0.05), (step) => this.#each?.(step));
    this.draw();
  }
  draw(): void { for (const t of this.flat.things) this.#paint(t, this.flat.at(t)); }
  /** Laisse tout se poser sans rien montrer. */
  settle(sec: number): void { for (let s = 0; s < sec; s += STEP) this.flat.run(STEP, () => {}); this.draw(); }
  /** Tourne tout seul pendant ce temps, puis s'arrête. each : une poussée à chaque pas. */
  play(sec: number, each: ((dt: number) => void) | null = null): void {
    this.#each = each; this.#left = sec;
    if (this.#frame) return;
    this.#last = performance.now();
    const go = (now: number) => {
      const dt = Math.max(0, now - this.#last) / 1000;
      this.#last = now;
      this.tick(dt);
      this.#frame = (this.#left -= dt) > 0 ? requestAnimationFrame(go) : 0;
    };
    this.#frame = requestAnimationFrame(go);
  }
  stop(): void { cancelAnimationFrame(this.#frame); this.#frame = 0; }
}

import type { SkinOf } from "../../schemas/scenes.ts";
import { clamp } from "../dom.ts";
import { Arena, lerp } from "./arena.ts";
import type { Tok } from "./arena.ts";
import type { Deps } from "./base.ts";

const LOOK = { base: 0.5, cup: 0.4, letter: 0.03 }, FALL_SEC = 0.22, SWAP_SEC = 0.42, SWAPS = 3;

/** Bonneteau : chaque réponse passe sous un gobelet, les gobelets se mélangent, on suit le bon des yeux. */
export class Shell extends Arena {
  #cups: HTMLElement[];
  /** Place occupée par chaque gobelet. */
  #slot: number[];
  #t = 0;
  #look: number;
  #moves: [number, number][] = [];
  #open: number | null = null;
  #lift = 0;

  constructor(d: Deps) {
    const skin = d.skin as SkinOf<"shell">;
    super(d, "shell", null);
    this.el.style.setProperty("--ground", skin.ground);
    this.#cups = this.toks.map(() => this.prop(skin.cup, `cup ${skin.upside ? "upside" : ""}`));
    this.el.append(...this.#cups);
    this.#slot = this.toks.map((_, i) => i);
    this.#look = LOOK.base + this.toks.reduce((n, t) => n + LOOK.cup + t.label.length * LOOK.letter, 0);
    const n = this.toks.length;
    for (let k = 0; k < SWAPS; k++) { let a = 0, b = 0; do { a = Math.floor(Math.random() * n); b = Math.floor(Math.random() * n); } while (a === b || this.#moves.at(-1)?.every((x) => x === a || x === b)); this.#moves.push([a, b]); }
    this.follow({ down: (p) => { const k = clamp(Math.floor(p.x / this.w * n), 0, n - 1); this.#choose(k); } });
  }
  protected arrange(): void {
    const n = this.toks.length;
    this.resize(Math.min(this.w / n * 0.8, this.hgt * 0.52), this.w / n * 0.94);
    this.el.style.setProperty("--fs", `${this.font(this.w / n * 0.86, Math.min(this.hgt * 0.14, 76))}px`);
    this.#draw();
  }
  get #swapSec() { return SWAP_SEC / Math.min(1.25, this.d.view.speed); }
  get #ready() { return this.#t > this.#look + FALL_SEC + 0.1 + SWAPS * this.#swapSec; }
  #choose(place: number): void {
    const i = this.#slot.indexOf(place);
    if (this.locked || !this.#ready || this.#open !== null) return;
    this.#open = i;
    this.pick(this.toks[i]!);
  }
  tick(dt: number): void {
    if (!this.w || (this.#open !== null && !this.locked)) return;
    const before = this.#done;
    this.#t += dt;
    // Un échange fini : les deux gobelets ont changé de place.
    for (let k = before; k < this.#done; k++) { const [a, b] = this.#moves[k]!, i = this.#slot.indexOf(a), j = this.#slot.indexOf(b); this.#slot[i] = b; this.#slot[j] = a; this.d.cue("slider_move"); }
    this.#draw();
  }
  after(dt: number): void { if (this.#open !== null && !this.el.classList.contains("solved")) { this.#lift = Math.min(1, this.#lift + dt * 6); this.#draw(); } }
  get #done() { return clamp(Math.floor((this.#t - this.#look - FALL_SEC - 0.1) / this.#swapSec), 0, SWAPS); }
  #draw(): void {
    const n = this.toks.length, at = (p: number) => this.w * (p + 0.5) / n, y = this.hgt * 0.56, fall = clamp((this.#t - this.#look) / FALL_SEC, 0, 1);
    const k = this.#done, part = clamp((this.#t - this.#look - FALL_SEC - 0.1) / this.#swapSec - k, 0, 1), move = k < SWAPS && part > 0 ? this.#moves[k]! : null, e = part * part * (3 - 2 * part);
    this.toks.forEach((t, i) => {
      const p = this.#slot[i]!;
      let x = at(p), dy = 0, z = 1;
      if (move?.includes(p)) { const to = p === move[0] ? move[1] : move[0], front = p === move[0]; x = lerp(at(p), at(to), e); dy = Math.sin(part * Math.PI) * this.hgt * (front ? 0.13 : -0.1); z = front ? 3 : 0; }
      const cup = this.#cups[i]!, up = this.#open === i ? this.#lift : 0;
      cup.style.zIndex = String(4 + z);
      this.pose(cup, x, lerp(-this.s, y + dy, fall * fall) - up * this.s * 0.75, `rotate(${up * -16}deg)`);
      this.put(t, x, y + this.s * 0.18);
      t.el.style.visibility = fall < 1 || this.#open === i ? "" : "hidden";
    });
    this.el.classList.toggle("guess", this.#ready);
  }
  reveal(): void { for (const t of this.toks) t.el.style.visibility = ""; for (const c of this.#cups) c.style.display = "none"; super.reveal(); }
  key(key: string): boolean { const k = Number(key) - 1; if (this.locked || !(k >= 0 && k < this.toks.length)) return false; this.#choose(this.d.view.mirror ? this.toks.length - 1 - k : k); return true; }
}

import type { SkinOf } from "../../schemas/scenes.ts";
import { h, replay } from "../dom.ts";
import { icon } from "../art.ts";
import { Arena, SPACE, wrap } from "./arena.ts";
import type { Tok } from "./arena.ts";
import type { Deps } from "./base.ts";
import { INK, ink } from "./draw.ts";

const FLY_SEC = 0.12, STUCK_SEC = 0.25;

/** Une roue tourne : la fléchette part quand on touche, et se plante en haut de la roue. */
export class Dart extends Arena {
  #sheet = this.sheet("wheel-sheet");
  #dart: HTMLElement;
  #colors: string[];
  #a = Math.random() * 6;
  #fly: number | null = null;
  #wait = 0;
  #stuck: { el: HTMLElement; a: number }[] = [];
  #art: string;

  constructor(d: Deps) {
    const skin = d.skin as SkinOf<"dart">;
    super(d, "dart", null);
    this.#colors = skin.slices;
    this.#art = skin.dart;
    this.#dart = this.prop(skin.dart, "dart-tip");
    this.follow({ down: () => this.#throw() });
  }
  get #r() { return Math.min(this.hgt * 0.42, this.w * 0.46); }
  get #o() { return { x: this.w / 2, y: this.hgt * 0.56 }; }
  protected arrange(): void {
    const n = this.toks.length;
    this.resize(this.#r * 0.6, this.#r * (n <= 3 ? 1.05 : n === 4 ? 0.95 : 0.8));
    const r = this.#r, wedge = (i: number) => { const p = (k: number) => `${Math.sin(k / n * 2 * Math.PI) * r} ${-Math.cos(k / n * 2 * Math.PI) * r}`; return `<path d="M0 0L${p(i - 0.5)}A${r} ${r} 0 0 1 ${p(i + 0.5)}Z" fill="${this.#colors[i % 3 + (n % 3 === 1 && i === n - 1 ? 1 : 0)]}" ${ink(5)}/>`; };
    this.#sheet.innerHTML = `<circle cx="${this.#o.x}" cy="${this.#o.y + 9}" r="${r + 8}" fill="${INK}"/><g transform="translate(${this.#o.x} ${this.#o.y})"><g class="disc"><circle r="${r + 8}" fill="${INK}"/>${this.toks.map((t) => wedge(t.i)).join("")}<circle r="${r * 0.13}" fill="#fff" ${ink(5)}/></g></g>`;
    this.#draw();
  }
  /** Le quartier qui passe en haut, sauf si c'est juste sur un trait. */
  #top(): Tok | null { const n = this.toks.length, k = wrap(-this.#a / (2 * Math.PI) * n, n), i = Math.round(k); return Math.abs(k - i) > 0.46 ? null : this.toks[i % n]!; }
  #throw(): void { if (this.#fly === null && this.#wait <= 0) { this.#fly = 0; this.d.cue("cut"); } }
  tick(dt: number): void {
    if (!this.w) return;
    this.#wait -= dt;
    if (!this.locked) this.#a += dt * this.d.view.speed * 2 * Math.PI / (this.toks.length * 0.85);
    if (this.#fly !== null && (this.#fly += dt / FLY_SEC) >= 1) {
      this.#fly = null; this.#wait = STUCK_SEC;
      const t = this.#top();
      replay(this.el, "jolted");
      if (t && !this.picked.includes(t.label)) { const el = h("div", { class: "actor dart-tip stuck" }, icon(this.#art)); this.stage.append(el); this.#stuck.push({ el, a: this.#a }); this.pick(t); } else this.d.cue("key_press");
    }
    this.#draw();
  }
  after(dt: number): void { if (!this.el.classList.contains("solved")) this.tick(dt); }
  #draw(): void {
    const n = this.toks.length, { x, y } = this.#o, r = this.#r;
    this.#sheet.querySelector(".disc")?.setAttribute("transform", `rotate(${this.#a * 180 / Math.PI})`);
    for (const t of this.toks) { const a = this.#a + t.i / n * 2 * Math.PI; this.put(t, x + Math.sin(a) * r * 0.6, y - Math.cos(a) * r * 0.6); }
    const tip = (a: number, far: number) => ({ x: x + Math.sin(a) * far, y: y - Math.cos(a) * far });
    for (const s of this.#stuck) { const a = this.#a - s.a, p = tip(a, r * 0.98); this.pose(s.el, p.x, p.y, `rotate(${(this.d.view.mirror ? -a : a) * 180 / Math.PI}deg)`); }
    const p = tip(0, r * (1.12 - 0.14 * (this.#fly ?? 0)));
    this.pose(this.#dart, p.x, p.y, `scale(${this.#wait > 0 ? 0 : 1})`);
  }
  key(key: string): boolean { if (this.locked || !SPACE.includes(key)) return false; this.begin(); this.#throw(); return true; }
}

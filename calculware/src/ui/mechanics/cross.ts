import type { SkinOf } from "../../schemas/scenes.ts";
import { clamp, h, replay } from "../dom.ts";
import { icon } from "../art.ts";
import { Arena, wrap } from "./arena.ts";
import type { Spot } from "./arena.ts";
import type { Deps } from "./base.ts";

const LANES = 2, HOP_SEC = 0.11, STUN_SEC = 0.35;

/** Traverser la route jusqu'à la bonne porte. Se faire bousculer ramène au départ, sans rien coûter d'autre que du temps. */
export class Cross extends Arena {
  #hero: HTMLElement;
  #cars: { el: HTMLElement; lane: number; k: number }[] = [];
  /** Côté du personnage et des véhicules. */
  #size = 60;
  #col: number;
  #row = 0;
  #p: Spot = { x: 0, y: 0 };
  #time = Math.random() * 5;
  #stun = 0;
  #from: Spot | null = null;
  #lanes: HTMLElement[];

  constructor(d: Deps) {
    const skin = d.skin as SkinOf<"cross">, n = d.view.choices.length;
    super(d, "cross", skin.door);
    this.el.style.setProperty("--road", skin.road);
    this.#lanes = Array.from({ length: LANES }, () => { const el = h("i", { class: "lane" }); this.stage.append(el); return el; });
    for (let lane = 0; lane < LANES; lane++) for (let k = 0; k < 2; k++) this.#cars.push({ el: this.prop(skin.traffic[lane]!, "traffic"), lane, k });
    this.#hero = h("div", { class: "actor lead" }, icon(skin.hero));
    this.el.append(this.#hero);
    this.#col = Math.floor(n / 2);
    this.follow({ down: (p) => { this.#from = p; }, up: (p) => this.#gesture(p) });
  }
  /** Rangée 0 : le trottoir ; la dernière : les portes. */
  #y(row: number): number { const top = this.hgt * 0.36; return row > LANES ? this.hgt * 0.17 : this.hgt * 0.985 - (row + 0.5) * (this.hgt - top) / (LANES + 1); }
  #x(col: number): number { return this.w * (col + 0.5) / this.toks.length; }
  protected arrange(): void {
    const n = this.toks.length, lane = (this.hgt * 0.64) / (LANES + 1);
    this.resize(Math.min(this.hgt * 0.25, this.w / n * 0.7), this.w / n * 0.98);
    this.toks.forEach((t) => this.put(t, this.#x(t.i), this.#y(LANES + 1)));
    this.#lanes.forEach((el, i) => { el.style.top = `${this.#y(i + 1) - lane / 2}px`; el.style.height = `${lane}px`; });
    this.#size = Math.min(lane * 0.92, this.w * 0.18);
    this.stage.style.setProperty("--p", `${this.#size}px`);
    this.#hero.style.setProperty("--p", `${this.#size}px`);
    this.#p = { x: this.#x(this.#col), y: this.#y(this.#row) };
    this.#draw();
  }
  /** Glisser donne la direction ; un appui aussi, selon l'endroit touché par rapport au personnage. */
  #gesture(p: Spot): void {
    const a = this.#from!, slid = Math.hypot(p.x - a.x, p.y - a.y) > 22, dx = slid ? p.x - a.x : p.x - this.#p.x, dy = slid ? p.y - a.y : p.y - this.#p.y;
    if (Math.abs(dx) > Math.abs(dy) && (slid || Math.abs(dx) > this.w / this.toks.length * 0.45)) this.#hop(Math.sign(dx), 0); else if (dy < 0 || !slid) this.#hop(0, dy > this.hgt * 0.12 ? -1 : 1); else this.#hop(0, -1);
  }
  #hop(dx: number, dy: number): void {
    if (this.#stun > 0 || this.locked || this.#row > LANES) return;
    this.#col = clamp(this.#col + dx, 0, this.toks.length - 1); this.#row = Math.max(0, this.#row + dy);
    replay(this.#hero.firstElementChild!, "leap");
    this.d.cue("slider_move");
  }
  /** Sur un écran étroit, un seul véhicule par voie : sinon il n'y a plus de trou où passer. */
  get #traffic() { return this.w < this.#size * 8 ? this.#cars.filter((c) => !c.k) : this.#cars; }
  #carX(c: { lane: number; k: number }): number { const loop = this.w + this.s * 2, dir = c.lane % 2 ? -1 : 1; return wrap((c.k / 2 + dir * this.#time / (3.3 + c.lane * 0.7)) * loop, loop) - this.s; }
  tick(dt: number): void {
    if (!this.w) return;
    if (!this.locked) this.#time += dt * Math.sqrt(this.d.view.speed);
    this.#stun -= dt;
    const to = { x: this.#x(this.#col), y: this.#y(this.#row) }, k = Math.min(1, dt / HOP_SEC * 1.6);
    this.#p.x += (to.x - this.#p.x) * k; this.#p.y += (to.y - this.#p.y) * k;
    if (!this.locked && this.#row > 0 && this.#row <= LANES && this.#traffic.some((c) => c.lane === this.#row - 1 && Math.abs(this.#carX(c) - this.#p.x) < this.#size * 0.78)) {
      this.#row = 0; this.#stun = STUN_SEC; this.d.cue("key_press");
      replay(this.#hero, "dizzy"); replay(this.el, "jolted");
    }
    if (this.#row > LANES && Math.abs(this.#p.y - to.y) < 8) this.pick(this.toks[this.#col]!);
    this.#draw();
  }
  #draw(): void {
    for (const c of this.#cars) c.el.hidden = !this.#traffic.includes(c);
    for (const c of this.#traffic) this.pose(c.el, this.#carX(c), this.#y(c.lane + 1), (c.lane % 2 ? 1 : -1) * (this.d.view.mirror ? -1 : 1) < 0 ? "scaleX(-1)" : "");
    this.pose(this.#hero, this.#p.x, this.#p.y);
  }
  key(key: string): boolean {
    const go = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], " ": [0, 1], ArrowDown: [0, -1] }[key];
    if (this.locked || !go) return false;
    this.begin(); this.#hop(this.d.view.mirror ? -go[0]! : go[0]!, go[1]!);
    return true;
  }
}

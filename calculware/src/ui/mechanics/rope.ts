import type { SkinOf } from "../../schemas/scenes.ts";
import { onHit, turn, wake } from "../physics/flat.ts";
import type { Thing } from "../physics/flat.ts";
import { sprite } from "../physics/sprite.ts";
import type { Deps } from "./base.ts";
import { PhysicalMechanic } from "./physical.ts";
import { grade, kbd, plate, truths } from "./sign.ts";

const GRAVITY = 32;
/** Le plafond, et un objet pendu. */
const CEILING = 7.8, W = 2.25, H = 1.95;
/** Longueur des cordes, l'une après l'autre : deux voisins ne sont jamais à la même hauteur. */
const LONG = [2.3, 4.1, 2.9, 4.5, 2.4];
const PLACES: Record<number, number[]> = { 2: [-2.6, 2.6], 3: [-4, 0, 4], 4: [-4.65, -1.55, 1.55, 4.65], 5: [-5, -2.5, 0, 2.5, 5] };
const FLOOR = 1;

type Hung = { label: string; thing: Thing; x: number; long: number; state: "hung" | "cut"; end: { x: number; y: number; t: number } | null };
type Pt = { x: number; y: number };

const side = (a: Pt, b: Pt, c: Pt) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
/** Le doigt, d'un point à l'autre, a-t-il traversé la corde ? */
const crosses = (a: Pt, b: Pt, c: Pt, d: Pt): boolean => side(a, b, c) * side(a, b, d) <= 0 && side(c, d, a) * side(c, d, b) <= 0;

/** Des objets se balancent au bout d'une corde : on tranche les bonnes. */
export class Rope extends PhysicalMechanic {
  #hung: Hung[];
  #got: string[] = [];
  #clock = 0;
  #trail: (Pt & { t: number })[] = [];
  #new: Hung[] = [];

  constructor(d: Deps) {
    super(d, "rope", GRAVITY);
    const skin = d.skin as SkinOf<"rope">;
    this.el.style.setProperty("--tint", skin.tint);
    this.el.style.setProperty("--ground", skin.ground);
    this.floor(FLOOR);
    this.put({ x: 0, y: CEILING + 0.1, w: 15, h: 0.36, mass: 0 }, "rail").body.collisionFilterMask = 0;
    const places = PLACES[d.view.choices.length]!;
    this.#hung = d.view.choices.map((label, i) => {
      const x = places[i]!, long = LONG[i]!;
      const thing = this.put({ x, y: CEILING - long - H / 2, w: W, h: H, mass: 0, bounce: 0.35 }, "hung", sprite(skin.item), plate(label), kbd(i));
      thing.el.dataset.label = label;
      thing.body.collisionFilterMask = 0;
      onHit(thing.body, (_, force) => { if (force > 4) this.d.cue("box_land"); });
      return { label, thing, x, long, state: "hung", end: null };
    });
    let pointer: number | null = null, last: Pt = { x: 0, y: 0 }, from = last, tapped: Hung | null = null;
    this.el.addEventListener("pointerdown", (e) => {
      if (this.locked || pointer !== null) return;
      pointer = e.pointerId;
      this.el.setPointerCapture(e.pointerId);
      last = this.where(e);
      this.#trail = [{ ...last, t: this.#clock }];
      // Toucher l'objet, ou sa corde, la tranche aussi ; mais si le doigt part en glissant, c'est son trait qui compte.
      const up = this.#hung.filter((x) => x.state === "hung"), rope = up.find((x) => { const p = this.#top(x), k = (last.y - p.y) / (CEILING - p.y); return k > 0 && k < 1 && Math.abs(p.x + (x.x - p.x) * k - last.x) < 0.55; });
      const it = this.nearest(up, last, 0.15) ?? rope;
      tapped = it ?? null; from = last;
    });
    this.el.addEventListener("pointermove", (e) => {
      if (e.pointerId !== pointer || this.locked) return;
      const p = this.where(e);
      this.#trail.push({ ...p, t: this.#clock });
      for (const x of this.#hung) if (!this.locked && x.state === "hung" && crosses(last, p, { x: x.x, y: CEILING }, this.#foot(x))) this.#cut(x);
      if (Math.hypot(p.x - from.x, p.y - from.y) > 0.5) tapped = null;
      last = p;
    });
    const leave = (e: PointerEvent) => {
      if (e.pointerId !== pointer) return;
      pointer = null;
      if (e.type === "pointerup" && !this.locked && tapped?.state === "hung") this.#cut(tapped);
      tapped = null;
    };
    this.el.addEventListener("pointerup", leave);
    this.el.addEventListener("pointercancel", leave);
  }
  #swing(x: Hung): number { return Math.sin(this.#clock * (2.9 - x.long * 0.25) + x.x) * 0.42 / x.long; }
  /** Où la corde s'attache à l'objet. */
  #top(x: Hung): Pt { const a = this.#swing(x); return { x: x.x + Math.sin(a) * x.long, y: CEILING - Math.cos(a) * x.long }; }
  /** Le bas de l'objet : le traverser en glissant coupe aussi. */
  #foot(x: Hung): Pt { const a = this.#swing(x), long = x.long + H * 0.8; return { x: x.x + Math.sin(a) * long, y: CEILING - Math.cos(a) * long }; }
  #cut(x: Hung): void {
    this.begin();
    const p = this.#top(x), b = x.thing.body, { x: vx } = b.velocity;
    x.state = "cut";
    x.end = { ...p, t: 0 };
    b.collisionFilterMask = -1;
    wake(b, 1, vx, 0, (this.#got.length % 2 ? 1 : -1) * 1.2);
    this.#got.push(x.label);
    this.#new.push(x);
    this.d.cue("cut");
    this.d.draft({ kind: "labels", labels: [...this.#got] });
  }
  protected each(dt: number): void {
    this.#clock += dt;
    for (const x of this.#hung) {
      if (x.end) x.end.t += dt;
      if (x.state === "cut") continue;
      const a = this.#swing(x), far = x.long + H / 2, b = x.thing.body, nx = x.x + Math.sin(a) * far;
      b.velocity.set((nx - b.position.x) / dt, 0, 0);
      b.position.set(nx, CEILING - Math.cos(a) * far, 0);
      turn(b, a);
    }
  }
  protected settle(): void {
    for (const x of this.#new) if (!this.locked) this.d.answer({ kind: "labels", labels: this.#got.slice(0, this.#got.indexOf(x.label) + 1) });
    this.#new = [];
  }
  protected paint(): void {
    super.paint();
    const f = (n: number) => n.toFixed(3);
    // Coupée, la corde remonte en se tortillant.
    this.back.innerHTML = this.#hung.map((x) => {
      if (!x.end) { const p = this.#top(x); return `<path class="cord" d="M${x.x} ${-CEILING}L${f(p.x)} ${f(-p.y)}"/>`; }
      const k = Math.exp(-x.end.t * 7), y = CEILING - 0.9 - (CEILING - x.end.y - 0.9) * k, w = Math.sin(x.end.t * 22) * 0.7 * k;
      return `<path class="cord" d="M${x.x} ${-CEILING}Q${f(x.x + w)} ${f(-(CEILING + y) / 2)} ${f(x.x - w * 0.6)} ${f(-y)}"/>`;
    }).join("");
    this.#trail = this.#trail.filter((p) => this.#clock - p.t < 0.14);
    const path = this.#trail.length > 1 ? this.#trail.map((p, i) => `${i ? "L" : "M"}${f(p.x)} ${f(-p.y)}`).join("") : "";
    if (path !== this.#path) { this.#path = path; this.ink.innerHTML = path && `<path class="blade-edge" d="${path}"/><path class="blade" d="${path}"/>`; }
  }
  #path = "";
  reveal(): void {
    const good = truths(this.d);
    for (const x of this.#hung) grade(x.thing.el, good.includes(x.label), this.#got.includes(x.label));
  }
  key(key: string): boolean {
    const x = this.#hung[Number(key) - 1];
    if (this.locked || x?.state !== "hung") return false;
    this.#cut(x);
    return true;
  }
}

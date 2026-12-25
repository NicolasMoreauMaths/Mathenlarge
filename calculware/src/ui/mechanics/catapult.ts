import type { SkinOf } from "../../schemas/scenes.ts";
import { replay } from "../dom.ts";
import { onHit, turn, wake } from "../physics/flat.ts";
import type { Thing } from "../physics/flat.ts";
import { sprite } from "../physics/sprite.ts";
import type { Deps } from "./base.ts";
import { PhysicalMechanic } from "./physical.ts";
import { grade, kbd, plate, truths } from "./sign.ts";

const GRAVITY = 26;
/** La machine, l'axe de son bras, et la longueur du bras. */
const TOOL = 2.8, AXLE = { x: -4.4, y: 0.85 }, ARM = 1.85;
/** Angle du bras au repos (couché vers la gauche) et tiré à fond ; il lâche presque à la verticale. */
const REST = 2.72, LOW = 3.02, UP = 1.75;
/** Les bacs. */
const W = 2.15, H = 1.95;
const PLACES: Record<number, number[]> = { 2: [0.2, 4], 3: [-1, 2, 5], 4: [-1.95, 0.55, 3.05, 5.4] };
/** Le point de chute va et vient entre ces deux bouts, en autant de secondes. */
const NEAR = -3.2, FAR = 6.3, SWEEP_SEC = 2.1;
/** Hauteur du lancer au-dessus du sol, et temps de vol. */
const FLIGHT = 0.62;
const FLOOR = 1;

type Bin = { label: string; thing: Thing; x: number };

/** On appuie, le point de chute se promène ; on lâche quand il est sur le bon bac. */
/** Un simple toucher ne vise rien : la visée part juste après. */
const TAP = 0.18;

export class Catapult extends PhysicalMechanic {
  #bins: Bin[];
  #ammo: Thing;
  #arm: Thing;
  #state: "ready" | "charge" | "swing" | "fly" | "back" | "over" = "ready";
  #angle = REST;
  /** Temps depuis qu'on charge : à la même cadence quel que soit le tempo du jeu. */
  #load = 0;
  #to: number | null = null;
  #aim = NEAR;
  #t = 0;
  #from = { x: 0, y: 0 };
  #landed = false;
  #keyed = false;

  constructor(d: Deps) {
    super(d, "catapult", GRAVITY);
    const skin = d.skin as SkinOf<"catapult">;
    this.el.style.setProperty("--tint", skin.tint);
    this.el.style.setProperty("--ground", skin.ground);
    this.floor(FLOOR);
    this.#arm = this.put({ ...AXLE, w: ARM + 0.5, h: 0.62, mass: 0 }, "launch-arm", sprite("catapulte-bras"));
    this.put({ x: AXLE.x, y: TOOL * 0.3, w: TOOL, h: TOOL * 0.62, mass: 0 }, "tool", sprite("catapulte"));
    const n = d.view.choices.length;
    this.#bins = d.view.choices.map((label, i) => {
      const x = PLACES[n]![i]!, thing = this.put({ x, y: H / 2, w: W, h: H, mass: 0 }, "bin", sprite(skin.bin), plate(label), kbd(i));
      thing.el.dataset.label = label;
      return { label, thing, x };
    });
    this.#ammo = this.put({ x: 0, y: 0, w: 1.05, h: 1.05, round: true, mass: 0, bounce: 0.4 }, "ammo", sprite(skin.ammo));
    for (const t of this.flat.things) t.body.collisionFilterMask = 0;
    onHit(this.#ammo.body, (_, force) => { if (this.#state === "over" && force > 3) this.d.cue("bounce"); });

    let pointer: number | null = null;
    this.el.addEventListener("pointerdown", (e) => {
      if (this.locked || pointer !== null || this.#state !== "ready") return;
      pointer = e.pointerId;
      this.el.setPointerCapture(e.pointerId);
      this.el.classList.add("holding");
      this.#charge();
    });
    const leave = (e: PointerEvent) => {
      if (e.pointerId !== pointer) return;
      pointer = null;
      this.el.classList.remove("holding");
      if (this.#state !== "charge") return;
      // Un appui trop bref ne lance rien : on n'a encore rien visé.
      if (e.type === "pointerup" && this.#load > TAP) this.#fire(this.#aimed); else this.#state = "ready";
    };
    this.el.addEventListener("pointerup", leave);
    this.el.addEventListener("pointercancel", leave);
  }
  #charge(): void { this.begin(); this.#state = "charge"; this.#load = 0; this.#aim = NEAR; this.d.cue("sling_pull"); }
  /** Le bac sous le point de chute. */
  get #aimed(): number | null { const i = this.#bins.findIndex((b) => Math.abs(b.x - this.#aim) < W / 2 + 0.12); return i < 0 ? null : i; }
  #fire(to: number | null): void {
    this.#state = "swing"; this.#to = to; this.#keyed = false;
    if (to !== null) { this.#aim = this.#bins[to]!.x; this.d.draft({ kind: "labels", labels: [this.#bins[to]!.label] }); }
    this.d.cue("sling_shot");
  }
  /** Là où se tient le projectile dans sa cuillère. */
  get #spoon(): { x: number; y: number } { return { x: AXLE.x + Math.cos(this.#angle) * ARM * 0.86 + Math.sin(this.#angle) * 0.42, y: AXLE.y + Math.sin(this.#angle) * ARM * 0.86 - Math.cos(this.#angle) * 0.42 }; }
  /** Vitesse pour tomber à « x » au bout du temps de vol. */
  #throw(from: { x: number; y: number }, x: number): { vx: number; vy: number; sec: number } {
    const sec = FLIGHT + (x - NEAR) * 0.028, end = 1.2;
    return { vx: (x - from.x) / sec, vy: (end - from.y) / sec + GRAVITY * sec / 2, sec };
  }
  protected each(dt: number): void {
    const s = this.#state, b = this.#ammo.body;
    if (s === "charge") {
      this.#load += dt / this.d.view.speed;
      const k = Math.max(0, this.#load - TAP) / SWEEP_SEC % 2, w = k < 1 ? k : 2 - k;
      this.#aim = NEAR + (FAR - NEAR) * w;
      this.#angle += (LOW - this.#angle) * Math.min(1, dt * 12);
    } else if (s === "swing") {
      this.#angle -= 26 * dt;
      if (this.#angle <= UP) {
        this.#angle = UP; this.#state = "fly"; this.#t = 0;
        this.#from = this.#spoon;
      }
    } else this.#angle += (REST - this.#angle) * Math.min(1, dt * 5);
    if (this.#state === "fly") {
      this.#t += dt;
      const { vx, vy, sec } = this.#throw(this.#from, this.#aim), t = Math.min(this.#t, sec);
      b.position.set(this.#from.x + vx * t, this.#from.y + vy * t - GRAVITY * t * t / 2, 0);
      turn(b, -t * 9);
      if (this.#t >= sec) this.#landed = true;
    } else if (this.#state !== "over") {
      const p = this.#spoon;
      b.position.set(p.x, p.y, 0); turn(b, 0);
      if (this.#state === "back" && (this.#t += dt) > 0.18) this.#state = "ready";
    }
    // Le bras tourne autour de l'axe, pas autour de son milieu.
    this.#arm.body.position.set(AXLE.x + Math.cos(this.#angle) * (ARM / 2 - 0.1), AXLE.y + Math.sin(this.#angle) * (ARM / 2 - 0.1), 0);
    turn(this.#arm.body, this.#angle - Math.PI);
  }
  protected settle(): void {
    if (!this.#landed) return;
    this.#landed = false;
    // À côté de tout : rien n'est perdu, on recharge.
    if (this.#to === null) { this.#state = "back"; this.#t = 0; this.d.cue("bounce"); return; }
    const bin = this.#bins[this.#to]!;
    this.#state = "over";
    replay(bin.thing.el, "gulp-in");
    this.#ammo.el.classList.add("inside");
    this.d.cue("hole_in");
    this.d.answer({ kind: "labels", labels: [bin.label] });
  }
  protected paint(): void {
    super.paint();
    const on = this.#state === "charge" && !this.locked, hit = this.#aimed;
    this.#bins.forEach((x, i) => x.thing.el.classList.toggle("aimed", on && i === hit));
    let drawn = "";
    if (on && this.d.view.guides) {
      const from = { x: AXLE.x + Math.cos(UP) * ARM, y: AXLE.y + Math.sin(UP) * ARM }, { vx, vy, sec } = this.#throw(from, this.#aim);
      for (let t = 0.04, k = 0; t < sec; t += sec / 16, k++) drawn += `<circle cx="${(from.x + vx * t).toFixed(3)}" cy="${(-(from.y + vy * t - GRAVITY * t * t / 2)).toFixed(3)}" r="${(0.14 - k * 0.003).toFixed(3)}"/>`;
      drawn = `<g class="path ${hit === null ? "lost" : ""}">${drawn}</g>`;
    }
    if (on) drawn += `<path class="mark-down ${hit === null ? "lost" : ""}" d="M${this.#aim.toFixed(3)} ${-H - 0.15}l-.42 -.62h.84z"/>`;
    if (drawn !== this.#drawn) { this.#drawn = drawn; this.ink.innerHTML = drawn; }
  }
  #drawn = "";
  reveal(): void {
    const good = truths(this.d), i = this.#state === "over" ? this.#to : null;
    this.#bins.forEach((x, k) => grade(x.thing.el, good.includes(x.label), k === i));
    this.#state = "over";
    if (i === null || good.includes(this.#bins[i]!.label)) return;
    // Mauvais bac : le projectile en ressort.
    const b = this.#ammo.body;
    this.#ammo.el.classList.remove("inside");
    b.position.y = 2.4; b.collisionFilterMask = FLOOR;
    wake(b, 1, -4, 12, 6);
  }
  key(key: string): boolean {
    if (this.locked) return false;
    const n = Number(key) - 1;
    if (this.#state === "ready" && this.#bins[n]) { this.begin(); this.#fire(n); return true; }
    if (key !== "Enter" && key !== " ") return false;
    // Au clavier : un appui pour charger, un autre pour lâcher.
    if (this.#state === "ready") { this.#charge(); this.#keyed = true; } else if (this.#state === "charge" && this.#keyed) this.#fire(this.#aimed);
    return true;
  }
}

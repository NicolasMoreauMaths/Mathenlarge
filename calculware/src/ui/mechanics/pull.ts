import type { SkinOf } from "../../schemas/scenes.ts";
import { icon } from "../art.ts";
import { clamp } from "../dom.ts";
import { onHit, turn, wake } from "../physics/flat.ts";
import type { Thing } from "../physics/flat.ts";
import { sprite } from "../physics/sprite.ts";
import type { Deps } from "./base.ts";
import { PhysicalMechanic } from "./physical.ts";
import { grade, kbd, plate, truths } from "./sign.ts";

const GRAVITY = 46;
/** Un étage de la tour, et l'objet posé tout en haut. */
const W = 4.6, H = 1.42, TOP = 1.75;
/** Tiré d'autant, l'étage est sorti pour de bon. */
const OUT = 1.35, ASIDE = 4.1;
const FLOOR = 1;

type Block = { label: string | null; thing: Thing; dx: number; state: "in" | "held" | "auto" | "back" | "out"; side: number };

/** Une tour en équilibre : on tire le bon étage sur le côté, le reste descend d'un cran. Le mauvais, et tout s'écroule. */
export class Pull extends PhysicalMechanic {
  /** De bas en haut ; le dernier est l'objet du sommet. */
  #tower: Block[];
  #held: Block | null = null;
  #start = 0;
  #out: Block | null = null;
  #gone = false;
  /** Hauteur dont le haut de la tour doit encore descendre, et sa vitesse. */
  #gap = 0;
  #speed = 0;
  #squash = 0;
  #shiver = 0;
  #clock = 0;
  #broken = false;
  #notch = 0;

  constructor(d: Deps) {
    super(d, "pull", GRAVITY);
    const skin = d.skin as SkinOf<"pull">;
    this.el.style.setProperty("--tint", skin.tint);
    this.el.style.setProperty("--ground", skin.ground);
    this.floor(FLOOR);
    const make = (label: string | null, i: number): Block => {
      const top = label === null, thing = this.put({ x: 0, y: i * H + (top ? TOP : H) / 2, w: top ? TOP : W, h: top ? TOP : H, mass: 0 }, top ? "rider" : "block", sprite(top ? skin.top : skin.block), top ? null : plate(label), top ? null : kbd(d.view.choices.length - 1 - i));
      if (label !== null) thing.el.dataset.label = label;
      thing.body.collisionFilterMask = 0;
      onHit(thing.body, (_, force) => { if (force > 4) this.d.cue("box_land"); });
      return { label, thing, dx: 0, state: "in", side: 0 };
    };
    // Le premier choix est en haut : on lit la tour de haut en bas.
    this.#tower = [...[...d.view.choices].reverse(), null].map(make);
    let pointer: number | null = null;
    this.el.addEventListener("pointerdown", (e) => {
      if (this.locked || pointer !== null || this.#out) return;
      const p = this.where(e), b = this.nearest(this.#tower.filter((x) => x.label !== null && x.state !== "auto"), p, 0.9);
      if (!b) return;
      pointer = e.pointerId;
      this.begin();
      this.el.setPointerCapture(e.pointerId);
      this.el.classList.add("holding");
      this.#held = b; this.#start = p.x - b.dx; b.state = "held";
      b.thing.el.classList.add("held");
      this.d.cue("ui_click");
    });
    this.el.addEventListener("pointermove", (e) => { if (e.pointerId === pointer && this.#held) this.#slide(this.#held, this.where(e).x - this.#start); });
    const leave = (e: PointerEvent) => {
      if (e.pointerId !== pointer) return;
      pointer = null;
      this.el.classList.remove("holding");
      const b = this.#held;
      this.#held = null;
      if (!b || b.state !== "held") return;
      b.thing.el.classList.remove("held");
      // Un simple appui suffit : l'étage sort tout seul.
      if (e.type === "pointerup" && !this.locked && Math.abs(b.dx) < 0.12) this.#auto(b); else b.state = "back";
    };
    this.el.addEventListener("pointerup", leave);
    this.el.addEventListener("pointercancel", leave);
  }
  #slide(b: Block, dx: number): void {
    if (b.state === "out" || this.locked) return;
    b.dx = dx;
    this.#shiver = Math.min(0.06, Math.abs(dx) * 0.05);
    const notch = Math.floor(Math.abs(dx) / 0.35);
    if (notch !== this.#notch) { this.#notch = notch; this.d.cue("wood_slide"); }
    if (Math.abs(dx) >= OUT) this.#leave(b);
  }
  #auto(b: Block): void { b.state = "auto"; b.side = this.#tower.indexOf(b) % 2 ? -1 : 1; this.d.draft({ kind: "labels", labels: [b.label!] }); }
  /** L'étage est sorti : il file sur le côté, tout ce qui était dessus tombe d'un cran. */
  #leave(b: Block): void {
    const side = Math.sign(b.dx);
    b.state = "out"; this.#out = b; this.#gone = true;
    b.thing.el.classList.remove("held");
    b.thing.el.classList.add("struck");
    b.thing.body.position.x = b.dx;
    b.thing.body.collisionFilterMask = FLOOR;
    wake(b.thing.body, 1, side * 15, 3, -side * 2.4);
    this.#gap = H; this.#speed = 0;
  }
  protected each(dt: number): void {
    this.#clock += dt;
    this.#shiver *= Math.exp(-4 * dt); this.#squash *= Math.exp(-11 * dt);
    const cut = this.#out ? this.#tower.indexOf(this.#out) : -1;
    if (this.#gap > 0) {
      this.#speed += GRAVITY * dt;
      this.#gap -= this.#speed * dt;
      if (this.#gap <= 0) { this.#gap = 0; this.#thump = true; }
    }
    // Il file jusqu'au bord, sans cacher la tour.
    if (this.#out && Math.abs(this.#out.thing.body.position.x) < ASIDE) this.#out.thing.body.velocity.x = Math.sign(this.#out.dx) * 13;
    if (this.#broken) return;
    let y = 0;
    this.#tower.forEach((b, i) => {
      const high = b.label === null ? TOP : H;
      if (b.state === "auto") { b.dx += b.side * 13 * dt; if (Math.abs(b.dx) >= OUT) this.#leave(b); }
      if (b.state === "back") { b.dx *= Math.exp(-18 * dt); if (Math.abs(b.dx) < 0.01) { b.dx = 0; b.state = "in"; } }
      if (b.state === "out") return;
      const above = this.#held && i > this.#tower.indexOf(this.#held) ? clamp(this.#held.dx * 0.07, -0.12, 0.12) : 0;
      b.thing.body.position.set(b.dx + above + Math.sin(this.#clock * 33 + i) * this.#shiver * (i + 1) * 0.35, y + high / 2 + (cut >= 0 && i > cut ? this.#gap : 0), 0);
      turn(b.thing.body, Math.sin(this.#clock * 29 + i * 2) * this.#shiver * 0.3);
      y += high;
    });
  }
  #thump = false;
  protected settle(): void {
    if (this.#gone) {
      this.#gone = false;
      this.d.cue("throw");
      this.d.answer({ kind: "labels", labels: [this.#out!.label!] });
    }
    if (this.#thump) {
      this.#thump = false;
      if (this.#broken) return;
      this.#squash = 0.16; this.#shiver = 0.07;
      this.d.cue("box_land");
      const y = this.#tower.indexOf(this.#out!) * H;
      for (const s of [-1, 1]) this.puff(icon("fumee", s < 0 ? "flip" : ""), s * (W / 2 + 0.4), y + 0.2, 1);
    }
  }
  protected paint(): void {
    for (const b of this.#tower) if (b.state !== "out") { b.thing.sy = 1 - this.#squash * 0.8; b.thing.sx = 1 + this.#squash * 0.25; }
    super.paint();
  }
  reveal(): void {
    const good = truths(this.d), wrong = this.#out && !good.includes(this.#out.label!);
    for (const b of this.#tower) if (b.label !== null) grade(b.thing.el, good.includes(b.label), b === this.#out);
    if (!wrong) return;
    // Tout s'écroule, sauf le bon étage : il reste au milieu, pour qu'on le lise.
    this.#broken = true;
    this.d.cue("collapse");
    this.jolt();
    this.#tower.forEach((b, i) => {
      if (b.state === "out") return;
      const side = i % 2 ? 1 : -1, keep = b.label !== null && good.includes(b.label);
      b.thing.body.collisionFilterMask = FLOOR;
      wake(b.thing.body, 1, keep ? 0 : side * (9 + i * 1.5), keep ? 1 : 7 + i * 1.8, keep ? 0 : -side * (1.5 + i * 0.8));
      if (!keep) b.thing.el.classList.add("struck");
    });
  }
  key(key: string): boolean {
    const n = Number(key), b = n >= 1 ? this.#tower[this.d.view.choices.length - n] : undefined;
    if (this.locked || this.#out || !b || b.label === null || b.state !== "in") return false;
    this.begin();
    this.#auto(b);
    return true;
  }
}

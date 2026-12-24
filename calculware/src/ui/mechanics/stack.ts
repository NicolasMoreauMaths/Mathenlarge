import type { SkinOf } from "../../schemas/scenes.ts";
import { icon } from "../art.ts";
import { clamp, h } from "../dom.ts";
import { angleOf, freeze, onHit, turn, wake } from "../physics/flat.ts";
import type { Thing } from "../physics/flat.ts";
import { sprite } from "../physics/sprite.ts";
import type { Deps } from "./base.ts";
import { PhysicalMechanic } from "./physical.ts";
import { grade, kbd, plate, truths } from "./sign.ts";

const GRAVITY = 48;
/** Largeur et hauteur d'un objet selon sa forme. La palette : largeur et hauteur ; un autre support est plus haut. */
const SHAPES = { crate: [2.6, 1.5], flat: [3.3, 1.12], ball: [2.05, 1.62] } as const, PW = 3.4, PALLET = 0.5, BASE = 1.15;
/** On attend de chaque côté, par terre ou sur une étagère. */
const WAIT = [{ x: -4.75, y: 0.75 }, { x: 4.75, y: 0.75 }, { x: -4.75, y: 3.6 }, { x: 4.75, y: 3.6 }, { x: -4.75, y: 6.45 }, { x: 4.75, y: 6.45 }];
/** Lâchée à moins de tant du milieu, la caisse tombe sur la pile ; ce décalage est en grande partie rattrapé. */
const CATCH = 2.5, KEEP = 0.14, MAX_OFF = 0.26;

/** Groupes de collision : le sol, les caisses (la valeur par défaut est 1). */
const FLOOR = 4;

type Crate = { label: string; thing: Thing; home: { x: number; y: number }; state: "wait" | "held" | "fall" | "back" | "down"; t: number; from: { x: number; y: number } };

/** Empiler dans l'ordre. Une caisse trop lourde écrase celle du dessous, et tout s'écroule. */
export class Stack extends PhysicalMechanic {
  /** Taille d'un objet, et hauteur du support. */
  #w: number;
  #h: number;
  #ph: number;
  #crates: Crate[];
  #pile: Crate[] = [];
  #held: Crate | null = null;
  #hand = { x: 0, y: 0 };
  #grip = { x: 0, y: 0 };
  #landed: Crate[] = [];
  /** La tour frémit après chaque choc. */
  #shiver = 0;
  #clock = 0;
  #squash = new Map<Crate, number>();
  #art: { dust: string };

  constructor(d: Deps) {
    super(d, "stack", GRAVITY);
    const skin = d.skin as SkinOf<"stack">;
    [this.#w, this.#h] = SHAPES[skin.shape];
    this.#ph = skin.base ? BASE : PALLET;
    this.#art = { dust: skin.dust };
    this.el.style.setProperty("--tint", skin.tint);
    this.el.style.setProperty("--ground", skin.ground);
    this.floor(FLOOR);
    if (skin.base) this.put({ x: 0, y: this.#ph / 2, w: PW * 0.8, h: this.#ph, mass: 0 }, "base", sprite(skin.base));
    else this.put({ x: 0, y: this.#ph / 2, w: PW, h: this.#ph, mass: 0 }, "pallet", h("i"), h("i"), h("i"));
    this.#crates = d.view.choices.map((label, i) => {
      const home = { x: WAIT[i]!.x, y: WAIT[i]!.y - WAIT[0]!.y + this.#h / 2 };
      if (home.y > 1) this.put({ x: home.x + Math.sign(home.x) * 6, y: home.y - this.#h / 2 - 0.13, w: this.#w + 12.4, h: 0.26, mass: 0 }, "ledge").body.collisionFilterMask = 0;
      const thing = this.put({ ...home, w: this.#w, h: this.#h, mass: 0 }, `crate ${skin.shape}`, sprite(skin.block), plate(label), kbd(i));
      thing.el.dataset.label = label;
      const c: Crate = { label, thing, home, state: "wait", t: 0, from: home };
      thing.body.collisionFilterMask = 0;
      onHit(thing.body, (_, force) => {
        if (c.state === "fall") { if (!this.#landed.includes(c)) this.#landed.push(c); }
        else if (this.#fallen && force > 4) this.d.cue("box_land");
      });
      return c;
    });
    let pointer: number | null = null;
    this.el.addEventListener("pointerdown", (e) => {
      if (this.locked || pointer !== null) return;
      const p = this.where(e);
      // La caisse la plus proche du doigt, sans avoir à la viser juste.
      const near = this.#crates.filter((c) => c.state === "wait" || c.state === "back" || this.#loose(c)).map((c) => { const b = c.thing.body.position; return { c, far: Math.max(Math.abs(b.x - p.x) - this.#w / 2, Math.abs(b.y - p.y) - this.#h / 2) }; }).sort((a, b) => a.far - b.far)[0];
      if (!near || near.far > 0.9) return;
      pointer = e.pointerId;
      this.begin();
      this.el.setPointerCapture(e.pointerId);
      this.el.classList.add("holding");
      const b = near.c.thing.body.position;
      this.#grip = { x: clamp(b.x - p.x, -this.#w / 2, this.#w / 2), y: clamp(b.y - p.y, -this.#h / 2, this.#h / 2) };
      this.#hand = { x: p.x + this.#grip.x, y: p.y + this.#grip.y };
      if (near.c.state === "down") this.#lift();
      this.#held = near.c;
      near.c.state = "held";
      near.c.thing.el.classList.add("held");
      wake(near.c.thing.body, 1);
      this.d.cue("ui_click");
    });
    this.el.addEventListener("pointermove", (e) => { if (e.pointerId === pointer) { const p = this.where(e); this.#hand = { x: p.x + this.#grip.x, y: p.y + this.#grip.y }; } });
    const let_go = (e: PointerEvent) => {
      if (e.pointerId !== pointer) return;
      pointer = null;
      this.el.classList.remove("holding");
      const c = this.#held;
      this.#held = null;
      if (!c || c.state !== "held") return;
      c.thing.el.classList.remove("held");
      if (e.type === "pointerup" && !this.locked && Math.abs(this.#hand.x) < CATCH) this.#drop(c); else this.#home(c);
    };
    this.el.addEventListener("pointerup", let_go);
    this.el.addEventListener("pointercancel", let_go);
  }
  /** Tout ce qui est posé ou en train de tomber sur la pile. */
  get #height(): number { return this.#ph + this.#pile.length * this.#h; }

  /** Quand il faut faire un compte exact, celle du dessus peut se reprendre. */
  #loose(c: Crate): boolean { return this.d.view.weights !== null && c.state === "down" && c === this.#pile.at(-1); }
  #lift(): void {
    const c = this.#pile.pop()!;
    this.#squash.delete(c);
    this.d.draft({ kind: "labels", labels: this.#pile.map((q) => q.label) });
  }
  #home(c: Crate): void { c.state = "back"; c.t = 0; const p = c.thing.body.position; c.from = { x: p.x, y: p.y }; }
  /** La caisse part vers la pile : presque au milieu, où qu'on l'ait lâchée. */
  #drop(c: Crate): void {
    const b = c.thing.body, top = this.#height + this.#h / 2, x = clamp(b.position.x * KEEP, -MAX_OFF, MAX_OFF), a = clamp(angleOf(b), -0.12, 0.12);
    const y = Math.max(b.position.y, top + 0.75);
    b.position.set(b.position.x, y, 0);
    turn(b, a);
    const sec = Math.sqrt(2 * (y - top) / GRAVITY);
    this.#pile.push(c);
    c.state = "fall"; c.t = 0;
    wake(b, 1, (x - b.position.x) / sec, 0, -a / sec);
    b.collisionFilterMask = -1;
    // La caisse est lâchée : si le temps s'arrête avant qu'elle touche, elle compte.
    this.d.draft({ kind: "labels", labels: this.#pile.map((q) => q.label) });
  }
  /** Au clavier : la caisse saute toute seule au-dessus de la pile. */
  #hop(c: Crate): void {
    const b = c.thing.body;
    wake(b, 1);
    b.position.set(c.home.x * 0.2, Math.max(c.home.y, this.#height + this.#h / 2 + 1.1), 0);
    this.#drop(c);
  }
  protected each(dt: number): void {
    this.#clock += dt;
    this.#shiver *= Math.exp(-5.5 * dt);
    for (const [c, v] of this.#squash) if (v < 0.004) this.#squash.delete(c); else this.#squash.set(c, v * Math.exp(-13 * dt));
    if (this.#fallen) {
      // Une fois écartées, les caisses se cognent de nouveau entre elles.
      if (this.#clock > 0.22 && this.#clock - dt <= 0.22) for (const c of this.#crates) c.thing.body.collisionFilterMask = -1;
      return;
    }
    for (const c of this.#crates) {
      const b = c.thing.body;
      if (c.state === "held") {
        // Tenue par le doigt, elle suit et se balance.
        const vx = (this.#hand.x - b.position.x) * 26, vy = (Math.max(this.#hand.y, this.#h / 2) - b.position.y) * 26;
        b.velocity.set(vx, vy + GRAVITY * dt, 0);
        const a = clamp(-vx * 0.016, -0.3, 0.3);
        b.angularVelocity.set(0, 0, (a - angleOf(b)) * 16);
      } else if (c.state === "back") {
        // Lâchée à côté : elle retourne à sa place d'un petit bond.
        c.t = Math.min(1, c.t + dt / 0.22);
        const k = c.t;
        freeze(b);
        b.position.set(c.from.x + (c.home.x - c.from.x) * k, c.from.y + (c.home.y - c.from.y) * k + Math.sin(k * Math.PI) * 0.7, 0);
        turn(b, angleOf(b) * (1 - k));
        if (k === 1) { c.state = "wait"; b.collisionFilterMask = 0; }
      } else if (c.state === "fall" && this.#landed.includes(c)) c.t += dt;
    }
  }
  protected settle(): void {
    for (const c of this.#landed) {
      if (c.state !== "fall") continue;
      const b = c.thing.body, i = this.#pile.indexOf(c);
      // Posée : elle ne bougera plus, sauf si tout s'écroule.
      freeze(b);
      b.position.set(clamp(b.position.x, -MAX_OFF, MAX_OFF), this.#ph + (i + 0.5) * this.#h, 0);
      turn(b, 0);
      c.state = "down";
      this.#shiver = 0.09; this.#clock = 0;
      this.#pile.slice(0, i + 1).forEach((q, k) => this.#squash.set(q, 0.2 / (1 + (i - k) * 0.7)));
      this.d.cue("box_land");
      for (const s of [-1, 1]) this.puff(icon(this.#art.dust, s < 0 ? "flip" : ""), b.position.x + s * (this.#w / 2 + 0.35), this.#ph + i * this.#h + 0.25, 1);
      this.d.answer({ kind: "labels", labels: this.#pile.slice(0, i + 1).map((q) => q.label) });
    }
    this.#landed = [];
  }
  protected paint(): void {
    for (const c of this.#crates) {
      const s = this.#squash.get(c) ?? 0, k = this.#pile.indexOf(c), t = c.thing, up = c.state === "down" && !this.#fallen;
      t.sy = 1 - s; t.sx = 1 + s * 0.6;
      // Chaque caisse descend de ce que celles du dessous ont perdu en hauteur.
      t.dy = up ? -this.#pile.slice(0, k).reduce((a, q) => a + (this.#squash.get(q) ?? 0) * this.#h, 0) - s * this.#h / 2 : 0;
      t.dx = up ? Math.sin(this.#clock * 30) * this.#shiver * (k + 0.6) : 0;
    }
    super.paint();
  }
  #fallen = false;
  /** La pile cède : la dernière caisse écrase celle du dessous, le reste s'éparpille. */
  #collapse(): void {
    this.#fallen = true; this.#clock = 0;
    this.d.cue("collapse");
    this.jolt();
    this.#pile.forEach((c, i) => {
      const side = i % 2 ? 1 : -1, up = i / Math.max(1, this.#pile.length - 1);
      c.thing.body.collisionFilterMask = FLOOR;
      wake(c.thing.body, 1, side * (9 + (i % 3) * 2), 5 + up * 5, -side * (2 + up * 3));
      c.thing.body.angularDamping = 0.3;
    });
  }
  reveal(): void {
    const { weights } = this.d.view, heavy = weights !== null && this.#pile.reduce((s, c) => s + weights.each[this.#crates.indexOf(c)]!, 0) > weights.goal + 1e-9;
    const good = truths(this.d), placed = this.#pile.map((c) => c.label), broken = !weights && placed.some((l, i) => i > 0 && good.indexOf(l) < good.indexOf(placed[i - 1]!));
    if (this.#held) { this.#held.thing.el.classList.remove("held"); this.#home(this.#held); this.#held = null; }
    if (broken || heavy) this.#collapse();
    if (weights) { for (const c of this.#crates) grade(c.thing.el, good.includes(c.label), placed.includes(c.label)); return; }
    // Le rang de chaque caisse : 1 tout en bas.
    for (const c of this.#crates) c.thing.el.append(h("b", { class: "rank" }, String(good.indexOf(c.label) + 1)));
  }
  key(key: string): boolean {
    const c = this.#crates[Number(key) - 1];
    if (this.locked || !c) return false;
    if (this.#loose(c)) { this.#lift(); this.#home(c); return true; }
    if (c.state !== "wait") return false;
    this.#hop(c);
    return true;
  }
}

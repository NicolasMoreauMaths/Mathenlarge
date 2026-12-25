import type { SkinOf } from "../../schemas/scenes.ts";
import { clamp, h } from "../dom.ts";
import { freeze, onHit, turn, wake } from "../physics/flat.ts";
import type { Thing } from "../physics/flat.ts";
import { sprite } from "../physics/sprite.ts";
import type { Deps } from "./base.ts";
import { PhysicalMechanic } from "./physical.ts";
import { grade, kbd, plate, truths } from "./sign.ts";

const GRAVITY = 42;
/** L'axe, la longueur d'un bras, celle des chaînes, et la largeur d'un plateau. */
const AXIS = 6.75, ARM = 3.95, CHAIN = 2.35, PAN = 4;
/** Un poids. */
const W = 1.85, H = 1.6, PAN_H = 0.5;
/** Inclinaison au départ (il manque un poids à droite), puis au plus fort. */
const EMPTY = -0.13, FULL = 0.27;
const FLOOR = 1;

type Weight = { label: string; thing: Thing; home: { x: number; y: number }; worth: number; state: "wait" | "held" | "fall" | "back" | "on"; vy: number; t: number; from: { x: number; y: number } };

/** Une balance à deux plateaux : il manque un poids à droite. Trop lourd ou trop léger, elle bascule. */
export class Balance extends PhysicalMechanic {
  #weights: Weight[];
  #beam: Thing;
  #pans: { side: -1 | 1; pan: Thing; load: Thing }[];
  #hole: Thing;
  /** Angle du fléau (positif : la gauche monte), sa vitesse, et là où il veut aller. */
  #a = EMPTY;
  #va = 0;
  #want = EMPTY;
  #held: Weight | null = null;
  #hand = { x: 0, y: 0 };
  #chosen: Weight | null = null;
  #landed = false;
  #tossed = false;
  #clock = 0;

  constructor(d: Deps) {
    super(d, "balance", GRAVITY);
    const skin = d.skin as SkinOf<"balance">, { left, right } = d.view.pans!, { each, goal } = d.view.weights!;
    this.el.style.setProperty("--tint", skin.tint);
    this.el.style.setProperty("--ground", skin.ground);
    this.el.style.setProperty("--len", String(Math.max(3, ...[left, right, ...d.view.choices].map((l) => l.length))));
    this.floor(FLOOR);
    const still = (t: Thing) => { t.body.collisionFilterMask = 0; return t; };
    still(this.put({ x: 0, y: (AXIS + 0.7) / 2, w: 2.3, h: AXIS + 0.7, mass: 0 }, "stand", sprite("balance-pied")));
    this.#beam = still(this.put({ x: 0, y: AXIS, w: ARM * 2 + 0.3, h: 0.95, mass: 0 }, "beam", sprite("balance-fleau")));
    this.#pans = ([-1, 1] as const).map((side) => ({ side,
      pan: still(this.put({ x: 0, y: 0, w: PAN, h: PAN_H, mass: 0 }, "pan", sprite("balance-plateau"))),
      load: still(this.put({ x: 0, y: 0, w: W, h: H, mass: 0 }, "weight", sprite(skin.weight), plate(side < 0 ? left : right))) }));
    this.#hole = still(this.put({ x: 0, y: 0, w: W, h: H, mass: 0 }, "socket", h("span", {}, "?")));
    const n = d.view.choices.length;
    this.#weights = d.view.choices.map((label, i) => {
      // Rien au milieu : le pied de la balance y est.
      const home = { x: (n === 3 ? [-4.6, 2.2, 5] : [-5.2, -2.4, 2.4, 5.2])[i]!, y: H / 2 };
      const thing = still(this.put({ ...home, w: W, h: H, mass: 0 }, "weight free", sprite(skin.weight), plate(label), kbd(i)));
      thing.el.dataset.label = label;
      onHit(thing.body, (_, force) => { if (this.#tossed && force > 4) this.d.cue("box_land"); });
      return { label, thing, home, worth: each[i]! - goal, state: "wait" as const, vy: 0, t: 0, from: home };
    });
    let pointer: number | null = null, start = { x: 0, y: 0 };
    this.el.addEventListener("pointerdown", (e) => {
      if (this.locked || pointer !== null || this.#chosen) return;
      const p = this.where(e), w = this.nearest(this.#weights.filter((x) => x.state === "wait" || x.state === "back"), p, 0.7);
      if (!w) return;
      pointer = e.pointerId; start = p;
      this.begin();
      this.el.setPointerCapture(e.pointerId);
      this.el.classList.add("holding");
      this.#held = w; w.state = "held"; this.#hand = p;
      w.thing.el.classList.add("held");
      this.d.cue("ui_click");
    });
    this.el.addEventListener("pointermove", (e) => { if (e.pointerId === pointer) this.#hand = this.where(e); });
    const let_go = (e: PointerEvent) => {
      if (e.pointerId !== pointer) return;
      pointer = null;
      this.el.classList.remove("holding");
      const w = this.#held;
      this.#held = null;
      if (!w || w.state !== "held") return;
      w.thing.el.classList.remove("held");
      const p = this.#hand, tap = Math.hypot(p.x - start.x, p.y - start.y) < 0.5, over = p.y > 1.9 && p.x > -0.6;
      // Un simple appui suffit : le poids saute tout seul sur le plateau.
      if (e.type === "pointerup" && !this.locked && (tap || over)) this.#drop(w); else this.#home(w);
    };
    this.el.addEventListener("pointerup", let_go);
    this.el.addEventListener("pointercancel", let_go);
  }
  #home(w: Weight): void { const { x, y } = w.thing.body.position; w.state = "back"; w.t = 0; w.from = { x, y }; }
  #drop(w: Weight): void {
    const b = w.thing.body.position, slot = this.#spot(1, true);
    w.state = "fall"; w.vy = 0; this.#chosen = w;
    // Il part d'un peu au-dessus de sa place, et tombe dessus.
    b.set(slot.x, clamp(b.y, slot.y + 0.9, slot.y + 1.8), 0);
    this.#hole.el.classList.add("taken");
    this.d.draft({ kind: "labels", labels: [w.label] });
  }
  /** Bout du bras, puis plateau qui pend dessous. */
  #tip(side: number): { x: number; y: number } { return { x: side * ARM * Math.cos(this.#a), y: AXIS - side * ARM * Math.sin(this.#a) }; }
  /** Place d'un poids sur un plateau : le premier à l'intérieur, l'autre à l'extérieur. */
  #spot(side: number, second: boolean): { x: number; y: number } {
    const t = this.#tip(side);
    return { x: t.x + (side < 0 ? 0 : second ? 0.96 : -0.96), y: t.y - CHAIN + H / 2 };
  }
  #toss: { w: Weight; left: number } | null = null;
  protected each(dt: number): void {
    this.#clock += dt;
    if (this.#toss && (this.#toss.left -= dt) <= 0) {
      const { w } = this.#toss, b = w.thing.body;
      this.#toss = null;
      freeze(b); b.position.set(w.home.x, w.home.y, 0); turn(b, 0);
      this.#thud = true;
    }
    this.#va += ((this.#want - this.#a) * 70 - this.#va * 7.5) * dt;
    this.#a = clamp(this.#a + this.#va * dt, -FULL - 0.05, FULL + 0.05);
    turn(this.#beam.body, -this.#a);
    for (const { side, pan, load } of this.#pans) {
      const t = this.#tip(side);
      pan.body.position.set(t.x, t.y - CHAIN - PAN_H / 2, 0);
      if (load !== this.#flown) { const s = this.#spot(side, false); load.body.position.set(s.x, s.y, 0); }
    }
    const s = this.#spot(1, true);
    this.#hole.body.position.set(s.x, s.y, 0);
    for (const w of this.#weights) {
      const p = w.thing.body.position;
      if (w.state === "held") {
        const vx = this.#hand.x - p.x;
        p.set(p.x + vx * Math.min(1, dt * 30), p.y + (Math.max(this.#hand.y, H / 2) - p.y) * Math.min(1, dt * 30), 0);
        turn(w.thing.body, clamp(-vx * 0.35, -0.3, 0.3));
      } else if (w.state === "back") {
        w.t = Math.min(1, w.t + dt / 0.2);
        p.set(w.from.x + (w.home.x - w.from.x) * w.t, w.from.y + (w.home.y - w.from.y) * w.t + Math.sin(w.t * Math.PI) * 0.6, 0);
        turn(w.thing.body, 0);
        if (w.t === 1) w.state = "wait";
      } else if (w.state === "fall") {
        w.vy -= GRAVITY * dt;
        p.set(s.x, p.y + w.vy * dt, 0);
        turn(w.thing.body, 0);
        if (p.y <= s.y) { w.state = "on"; this.#landed = true; }
      } else if (w.state === "on" && !this.#tossed) p.set(s.x, s.y, 0);
    }
  }
  #flown: Thing | null = null;
  #thud = false;
  protected settle(): void {
    if (this.#thud) { this.#thud = false; this.d.cue("box_land"); }
    if (!this.#landed) return;
    this.#landed = false;
    const w = this.#chosen!, even = Math.abs(w.worth) < 1e-9;
    this.#va += 1.6;
    this.#want = even ? 0 : Math.sign(w.worth) * FULL;
    this.d.cue("box_land");
    this.d.cue(even ? "even" : "creak");
    this.d.answer({ kind: "labels", labels: [w.label] });
  }
  protected paint(): void {
    super.paint();
    const line = (x1: number, y1: number, x2: number, y2: number) => `M${x1.toFixed(3)} ${(-y1).toFixed(3)}L${x2.toFixed(3)} ${(-y2).toFixed(3)}`;
    const drawn = [-1, 1].map((side) => { const t = this.#tip(side); return line(t.x, t.y, t.x - PAN / 2 + 0.15, t.y - CHAIN) + line(t.x, t.y, t.x + PAN / 2 - 0.15, t.y - CHAIN); }).join("");
    if (drawn !== this.#drawn) { this.#drawn = drawn; this.back.innerHTML = `<path class="cord" d="${drawn}"/>`; }
  }
  #drawn = "";
  reveal(): void {
    const good = truths(this.d), w = this.#chosen;
    for (const x of this.#weights) grade(x.thing.el, good.includes(x.label), x === w);
    if (w?.state !== "on" || Math.abs(w.worth) < 1e-9) return;
    // Le côté trop léger est catapulté.
    this.#tossed = true;
    const up = w.worth > 0 ? this.#pans[0]!.load : w.thing, side = w.worth > 0 ? -1 : 1;
    this.#flown = w.worth > 0 ? up : null;
    if (w.worth > 0) this.#pin = w;
    up.body.collisionFilterMask = FLOOR;
    if (w.worth > 0) { wake(up.body, 1, side * 2.6, 15, -side * 5); up.el.classList.add("struck"); return; }
    // Le poids trop léger retombe à la place où on l'avait pris.
    const p = up.body.position, vy = 14, sec = (vy + Math.sqrt(vy * vy + 2 * GRAVITY * (p.y - w.home.y))) / GRAVITY;
    this.#toss = { w, left: sec };
    wake(up.body, 1, (w.home.x - p.x) / sec, vy, -side * 2 * Math.PI / sec);
    up.body.linearDamping = up.body.angularDamping = 0;
    up.el.classList.add("struck");
  }
  /** Trop lourd, il reste au fond de son plateau. */
  #pin: Weight | null = null;
  after(dt: number): void {
    super.after(dt);
    if (this.#pin) { const s = this.#spot(1, true); this.#pin.thing.body.position.set(s.x, s.y, 0); }
  }
  key(key: string): boolean {
    const w = this.#weights[Number(key) - 1];
    if (this.locked || this.#chosen || w?.state !== "wait") return false;
    this.begin();
    this.#drop(w);
    return true;
  }
}

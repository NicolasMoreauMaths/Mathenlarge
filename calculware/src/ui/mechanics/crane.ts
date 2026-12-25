import type { SkinOf } from "../../schemas/scenes.ts";
import { clamp, h, replay } from "../dom.ts";
import { onHit, turn, wake } from "../physics/flat.ts";
import type { Thing } from "../physics/flat.ts";
import { sprite } from "../physics/sprite.ts";
import type { Deps } from "./base.ts";
import { PhysicalMechanic } from "./physical.ts";
import { grade, kbd, plate, truths } from "./sign.ts";

const GRAVITY = 46;
/** Le rail, le câble, la charge, et les bacs posés au sol. */
const RAIL = 7.55, CABLE = 1.9, LW = 1.9, LH = 1.5, BH = 2.3;
const PLACES: Record<number, number[]> = { 2: [-3.4, 3.4], 3: [-4.3, 0, 4.3], 4: [-4.95, -1.65, 1.65, 4.95] };
/** Le chariot suit le doigt à cette cadence ; il lâche quand il est à moins de NEAR du milieu du bac. */
const CHASE = 13, NEAR = 0.8;
const FLOOR = 1;

type Bin = { label: string; thing: Thing; x: number; kids: HTMLElement };
type Load = { label: string | null; thing: Thing; state: "hung" | "fall" | "in" | "out" };

/** On promène une charge qui se balance au bout d'un câble, et on la lâche au-dessus du bon bac. */
export class Crane extends PhysicalMechanic {
  #bins: Bin[];
  #queue: (string | null)[];
  #load: Load | null = null;
  /** Charges lâchées, dans l'ordre, et combien sont arrivées. */
  #done: { label: string; bin: number }[] = [];
  #landed = 0;
  #skin: SkinOf<"crane">;
  #trolley: Thing;
  /** Chariot : place, vitesse, place voulue. */
  #x = 0;
  #vx = 0;
  #want = 0;
  /** Balancement du câble : angle et vitesse. */
  #a = 0.25;
  #va = 0;
  #armed = false;
  /** Longueur de câble déroulé : la charge suivante descend du rail. */
  #out = 0.4;
  /** Ce qui tombe, dans l'ordre où on l'a lâché : pendant ce temps, la charge suivante est déjà au crochet. */
  #falling: { load: Load; bin: number; vy: number }[] = [];
  #sorting: boolean;

  constructor(d: Deps) {
    super(d, "crane", GRAVITY);
    const skin = this.#skin = d.skin as SkinOf<"crane">, { slots } = d.view.microgame.view as { slots: string[] | null };
    this.#sorting = slots !== null;
    this.el.style.setProperty("--tint", skin.tint);
    this.el.style.setProperty("--ground", skin.ground);
    if (slots) this.el.style.setProperty("--len", String(Math.max(3, ...d.view.choices.map((l) => l.length))));
    this.floor(FLOOR);
    const names = slots ?? d.view.choices, places = PLACES[names.length]!, wide = Math.min(4.2, places[1]! - places[0]! - 0.35);
    this.put({ x: 0, y: RAIL + 0.1, w: 15, h: 0.34, mass: 0 }, "rail").body.collisionFilterMask = 0;
    this.#trolley = this.put({ x: 0, y: RAIL, w: 1.5, h: 0.62, mass: 0 }, "trolley", h("i"), h("i"));
    this.#trolley.body.collisionFilterMask = 0;
    this.#bins = names.map((label, i) => {
      const kids = h("div", { class: "kids" });
      const thing = this.put({ x: places[i]!, y: BH / 2, w: wide, h: BH, mass: 0 }, "bin", sprite(skin.bin), plate(label), kbd(i), kids);
      thing.el.dataset.label = label;
      thing.el.style.setProperty("--len", String(Math.max(3, ...names.map((l) => l.length))));
      thing.el.style.setProperty("--room", String(wide * 1.35));
      thing.body.collisionFilterMask = 0;
      return { label, thing, x: places[i]!, kids };
    });
    this.#queue = slots ? [...d.view.choices] : [null];
    this.#hang();

    let pointer: number | null = null, from: { x: number; y: number } | null = null;
    this.el.addEventListener("pointerdown", (e) => {
      if (this.locked || pointer !== null) return;
      pointer = e.pointerId;
      this.el.setPointerCapture(e.pointerId);
      this.el.classList.add("holding");
      from = { x: -999, y: 0 };
      this.#move(this.where(e).x);
    });
    this.el.addEventListener("pointermove", (e) => {
      if (e.pointerId === pointer) { this.#move(this.where(e).x); return; }
      if (e.pointerType !== "mouse") return;
      // Une souris déjà posée quelque part ne bouge rien tant qu'on ne l'a pas vraiment bougée.
      from ??= { x: e.clientX, y: e.clientY };
      if (Math.hypot(e.clientX - from.x, e.clientY - from.y) < 14) return;
      from = { x: -999, y: 0 };
      this.#move(this.where(e).x);
    });
    this.el.addEventListener("pointerup", (e) => { if (e.pointerId !== pointer) return; pointer = null; this.el.classList.remove("holding"); this.#move(this.where(e).x); this.#arm(); });
    this.el.addEventListener("pointercancel", () => { pointer = null; this.el.classList.remove("holding"); });
  }
  #hang(): void {
    const label = this.#queue.shift();
    if (label === undefined) { this.#load = null; return; }
    const thing = this.put({ x: this.#x, y: RAIL - 0.4, w: LW, h: LH, mass: 0 }, "load", h("div", { class: "hook" }, sprite(this.#skin.hook)), sprite(this.#skin.load), label === null ? null : plate(label));
    thing.el.style.width = `${LW * this.u}px`; thing.el.style.height = `${LH * this.u}px`;
    thing.body.collisionFilterMask = 0;
    if (label !== null) thing.el.dataset.label = label;
    this.#load = { label, thing, state: "hung" };
    onHit(thing.body, (_, force) => { if (this.locked && force > 4) this.d.cue("box_land"); });
    this.#out = 0.4; this.#a = 0.2 * (this.#done.length % 2 ? -1 : 1); this.#va = 0;
  }
  #move(x: number): void {
    if (this.locked) return;
    this.begin();
    if (!this.#armed) this.#want = clamp(x, -5.6, 5.6);
  }
  #arm(): void { if (!this.locked && this.#load?.state === "hung") this.#armed = true; }
  #leant = 0;
  /** L'appareil penché promène le chariot ; il faut toujours toucher pour lâcher. */
  tilt(side: number): void {
    if (this.locked || Math.abs(side - this.#leant) < 0.03) return;
    this.#leant = side;
    this.#move(this.flip * side * 5.6);
  }
  /** Le bac au-dessus duquel on est : celui où la charge tombera, même si elle se balance. */
  get #aimed(): number { let best = 0; this.#bins.forEach((b, i) => { if (Math.abs(b.x - this.#want) < Math.abs(this.#bins[best]!.x - this.#want)) best = i; }); return best; }

  #drop(): void {
    const bin = this.#aimed, l = this.#load!, p = l.thing.body.position;
    this.#armed = false;
    l.state = "fall";
    l.thing.el.classList.add("free");
    this.#falling.push({ load: l, bin, vy: 0 });
    l.thing.body.velocity.set((this.#bins[bin]!.x - p.x) / Math.sqrt(2 * (p.y - 1) / GRAVITY), 0, 0);
    if (l.label !== null) this.#done.push({ label: l.label, bin });
    this.d.cue("throw");
    this.d.draft(this.#answer(bin, this.#done.length));
    this.#hang();
  }
  #answer(bin: number, count: number): Parameters<Deps["answer"]>[0] {
    if (!this.#sorting) return { kind: "labels", labels: [this.#bins[bin]!.label] };
    const all = this.#done.slice(0, count);
    return { kind: "bins", bins: this.#bins.map((_, i) => all.filter((x) => x.bin === i).map((x) => x.label)) };
  }
  protected each(dt: number): void {
    const before = this.#vx;
    this.#vx = (this.#want - this.#x) * CHASE;
    this.#x += this.#vx * dt;
    this.#trolley.body.position.x = this.#x;
    this.#out = Math.min(CABLE, this.#out + dt * 9);
    // Le câble traîne derrière le chariot, puis se balance.
    const push = clamp((this.#vx - before) / dt, -120, 120);
    this.#va += (-26 * Math.sin(this.#a) - push * 0.16 * Math.cos(this.#a) - 2.6 * this.#va) * dt;
    this.#a = clamp(this.#a + this.#va * dt, -0.75, 0.75);
    for (const f of this.#falling) {
      const b = f.load.thing.body, p = b.position, to = this.#bins[f.bin]!.x, vx = b.velocity.x, x = p.x + vx * dt;
      if (f.load.state !== "fall") continue;
      f.vy -= GRAVITY * dt;
      p.set(vx > 0 ? Math.min(x, to) : Math.max(x, to), p.y + f.vy * dt, 0);
      if (p.y <= 1.35) { f.load.state = "in"; b.velocity.setZero(); }
    }
    const l = this.#load;
    if (l) {
      const p = l.thing.body.position;
      const long = this.#out + LH / 2 + 0.35;
      p.set(this.#x + long * Math.sin(this.#a), RAIL - long * Math.cos(this.#a), 0);
      turn(l.thing.body, this.#a);
      if (this.#armed && Math.abs(this.#x - this.#bins[this.#aimed]!.x) < Math.max(NEAR, Math.abs(this.#want - this.#bins[this.#aimed]!.x) + 0.15)) this.#drop();
    }
  }
  protected settle(): void {
    while (this.#falling[0]?.load.state === "in") {
      const { load, bin } = this.#falling.shift()!;
      this.#last = { load, bin };
      replay(this.#bins[bin]!.thing.el, "gulp-in");
      this.d.cue("box_land");
      this.#landed++;
      if (!this.locked) this.d.answer(this.#answer(bin, this.#landed));
      // Rangée : la charge disparaît au fond du bac.
      if (!this.locked) this.flat.drop(load.thing);
    }
  }
  #last: { load: Load; bin: number } | null = null;
  protected paint(): void {
    super.paint();
    this.#bins.forEach((b, i) => b.thing.el.classList.toggle("aimed", !this.locked && this.#load?.state === "hung" && i === this.#aimed));
    const l = this.#load?.state === "hung" ? this.#load.thing.body.position : null, long = this.#out + 0.1;
    const end = l ? { x: this.#x + long * Math.sin(this.#a), y: RAIL - long * Math.cos(this.#a) } : { x: this.#x + 0.7 * Math.sin(this.#a), y: RAIL - 0.7 };
    const drawn = `<path class="cord" d="M${this.#x.toFixed(3)} ${-RAIL}L${end.x.toFixed(3)} ${(-end.y).toFixed(3)}"/>`;
    if (drawn !== this.#drawn) { this.#drawn = drawn; this.back.innerHTML = drawn; }
  }
  #drawn = "";
  reveal(): void {
    if (!this.#sorting) {
      const good = truths(this.d);
      this.#bins.forEach((b, i) => grade(b.thing.el, good.includes(b.label), this.#last?.bin === i));
      if (this.#last && !good.includes(this.#bins[this.#last.bin]!.label)) this.#spit(this.#last.load);
      return;
    }
    const bins = this.d.solution.kind === "bins" ? this.d.solution.bins : [], last = this.#last;
    // Chaque charge s'affiche au-dessus du bac où elle va.
    this.#bins.forEach((b, i) => { b.kids.replaceChildren(...bins[i]!.map((l) => { const k = plate(l); if (last && last.load.label === l && last.bin !== i) k.classList.add("moved"); return k; })); });
    if (last && !bins[last.bin]!.includes(last.load.label!)) this.#spit(last.load);
    this.#load?.thing.el.remove();
    for (const f of this.#falling) f.load.thing.el.remove();
  }
  /** Mauvais bac : la charge en ressort aussitôt. */
  #spit(l: Load): void {
    const b = l.thing.body;
    l.state = "out";
    l.thing.el.classList.add("struck", "bad");
    b.collisionFilterMask = FLOOR;
    b.position.y = 2.6;
    wake(b, 1, b.position.x > 0 ? -6 : 6, 13, 5);
  }
  key(key: string): boolean {
    if (this.locked) return false;
    const n = Number(key) - 1;
    if (this.#bins[n]) { this.#move(this.#bins[n].x); this.#arm(); return true; }
    const side = this.flip * (key === "ArrowLeft" ? -1 : key === "ArrowRight" ? 1 : 0);
    if (side) { this.#move(this.#bins[clamp(this.#aimed + side, 0, this.#bins.length - 1)]!.x); return true; }
    if (key === "Enter" || key === " " || key === "ArrowDown") { this.begin(); this.#arm(); return true; }
    return false;
  }
}

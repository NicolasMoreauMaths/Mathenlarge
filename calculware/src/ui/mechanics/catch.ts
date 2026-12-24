import type { SkinOf } from "../../schemas/scenes.ts";
import { icon } from "../art.ts";
import { clamp, h, replay } from "../dom.ts";
import { DRUM, FALL_GRAVITY, LINE, PATHS, RAMPS, SIZE, furnish, launch } from "../physics/falls.ts";
import { freeze, onHit } from "../physics/flat.ts";
import type { Thing } from "../physics/flat.ts";
import { sprite } from "../physics/sprite.ts";
import type { Deps } from "./base.ts";
import { PhysicalMechanic } from "./physical.ts";
import { grade, plate, truths } from "./sign.ts";

type Drop = { label: string; thing: Thing; state: "wait" | "fall" | "lost" | "caught"; t: number };
/** Temps entre deux arrivées en bas, à la vitesse 1, et moment de la première. */
const EVERY_SEC = 0.85, FIRST_SEC = 2.45;
/** Le panier : demi-largeur où il attrape, et jusqu'où il va. */
const REACH = 1.3, EDGE = 5.6;
/** Au clavier : cinq arrêts. */
const STOPS = [-4.6, -2.9, 0, 2.9, 4.6];

/** Des objets tombent, roulent et rebondissent : on déplace le panier pour n'attraper que les bons. Un objet manqué revient plus tard. */
export class Catch extends PhysicalMechanic {
  #drops: Drop[];
  #queue: Drop[];
  #basket: Thing;
  #x = 0;
  #clock = 0;
  /** Heure de la prochaine arrivée en bas, et rang du prochain chemin. */
  #due = FIRST_SEC;
  #way = 0;
  #got: string[] = [];
  #new: Drop[] = [];

  constructor(d: Deps) {
    super(d, "catch", FALL_GRAVITY);
    const skin = d.skin as SkinOf<"catch">;
    this.el.style.setProperty("--tint", skin.tint);
    this.el.style.setProperty("--ground", skin.ground);
    this.floor(1, false);
    furnish(this.flat);
    for (const r of RAMPS) this.put({ ...r, mass: 0 }, "shelf").body.collisionFilterMask = 0;
    this.put({ ...DRUM, mass: 0 }, "bumper", sprite(skin.drum)).body.collisionFilterMask = 0;
    this.#drops = d.view.choices.map((label) => {
      const art = sprite(skin.item), thing = this.put({ x: 0, y: 12, w: SIZE, h: SIZE, round: true, mass: 0, bounce: 0.95 }, "faller", art, plate(label));
      thing.spins = art;
      thing.el.dataset.label = label;
      thing.el.style.visibility = "hidden";
      thing.body.collisionFilterMask = 0;
      const x: Drop = { label, thing, state: "wait", t: 0 };
      onHit(thing.body, (_, force) => { if (x.state !== "caught" && force > 2.2) this.d.cue("bounce"); });
      return x;
    });
    this.#queue = [...this.#drops];
    this.#basket = this.put({ x: 0, y: 0.72, w: 2.9, h: 1.7, mass: 0 }, "basket", sprite(skin.basket));
    this.#basket.body.collisionFilterMask = 0;
    const follow = (e: PointerEvent) => { if (!this.locked) { this.begin(); this.#aim(this.where(e).x); } };
    this.el.addEventListener("pointerdown", (e) => { this.el.setPointerCapture(e.pointerId); follow(e); });
    // À la souris, le panier suit sans qu'on ait besoin d'appuyer.
    let from: { x: number; y: number } | null = null;
    this.el.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") { if (e.buttons) follow(e); return; }
      from ??= { x: e.clientX, y: e.clientY };
      if (Math.hypot(e.clientX - from.x, e.clientY - from.y) < 8) return;
      from = { x: -999, y: 0 };
      follow(e);
    });
  }
  #leant = 0;
  /** Le panier glisse du côté où l'on penche. Immobile, l'appareil laisse la main au doigt. */
  tilt(side: number): void {
    if (this.locked || Math.abs(side - this.#leant) < 0.03) return;
    this.#leant = side;
    this.#aim(this.flip * side * EDGE);
  }
  #aim(x: number): void { this.#x = clamp(x, -EDGE, EDGE); }

  protected each(dt: number): void {
    this.#clock += dt;
    const b = this.#basket.body, before = b.position.x;
    b.position.x += (this.#x - b.position.x) * Math.min(1, dt * 40);
    this.#basket.dy = -Math.min(0.06, Math.abs(b.position.x - before) * 0.4);
    for (const x of this.#drops) {
      if (x.state === "fall" || x.state === "lost") x.t += dt;
      const p = x.thing.body.position;
      if (x.state === "fall" && p.y <= LINE) {
        // Le moment où il se joue : dans le panier, ou par terre, et là il ne compte plus.
        if (!this.locked && Math.abs(p.x - b.position.x) < REACH) { x.state = "caught"; this.#new.push(x); }
        else { x.state = "lost"; x.t = 0; x.thing.el.classList.add("lost"); }
      } else if (x.state === "lost" && x.t > 0.75) this.#rest(x);
      else if (x.state === "caught") { p.x = b.position.x; p.y += (0.95 - p.y) * Math.min(1, dt * 18); }
    }
    const way = PATHS[this.#way % PATHS.length]!;
    if (this.locked || !this.#queue.length || this.#clock < this.#due - way.sec) return;
    const x = this.#queue.shift()!;
    x.state = "fall"; x.t = 0;
    x.thing.el.style.visibility = "visible";
    launch(x.thing.body, way);
    // Le prochain arrive en bas un peu après celui-ci, quel que soit le chemin de chacun.
    this.#due = this.#clock + way.sec + EVERY_SEC;
    this.#way++;
  }
  /** Tombé à côté : il attend son tour pour revenir. */
  #rest(x: Drop): void {
    x.state = "wait";
    x.thing.el.style.visibility = "hidden"; x.thing.el.classList.remove("lost");
    freeze(x.thing.body); x.thing.body.collisionFilterMask = 0; x.thing.body.position.set(0, 12, 0);
    this.#queue.push(x);
  }
  protected settle(): void {
    for (const x of this.#new) {
      if (this.locked) break;
      freeze(x.thing.body); x.thing.body.collisionFilterMask = 0;
      x.thing.el.classList.add("in-basket");
      this.#got.push(x.label);
      this.d.cue("piece_drop");
      replay(this.#basket.el.firstElementChild!, "gulp");
      const { x: at } = this.#basket.body.position;
      this.puff(icon("etincelles"), at, 2.3, 1.5);
      this.d.answer({ kind: "labels", labels: [...this.#got] });
    }
    this.#new = [];
  }
  reveal(): void {
    const good = truths(this.d);
    this.el.classList.add("solved");
    // On range tout à plat pour lire la correction ; le décor s'efface.
    for (const t of this.flat.things) t.el.remove();
    this.el.append(h("div", { class: "answers" }, ...this.#drops.map((x) => { const el = h("div", { class: "answer", "data-label": x.label }, icon((this.d.skin as SkinOf<"catch">).item), plate(x.label)); grade(el, good.includes(x.label), this.#got.includes(x.label)); return el; })));
  }
  key(key: string): boolean {
    const side = this.flip * (key === "ArrowLeft" ? -1 : key === "ArrowRight" ? 1 : 0), n = Number(key);
    if (this.locked || (!side && !(n >= 1 && n <= STOPS.length))) return false;
    this.begin();
    const near = STOPS.reduce((best, x, i) => (Math.abs(x - this.#x) < Math.abs(STOPS[best]! - this.#x) ? i : best), 0);
    this.#aim(side ? STOPS[clamp(near + side, 0, STOPS.length - 1)]! : STOPS[this.flip > 0 ? n - 1 : STOPS.length - n]!);
    return true;
  }
}

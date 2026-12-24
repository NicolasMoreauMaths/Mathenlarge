import type { SkinOf } from "../../schemas/scenes.ts";
import { icon } from "../art.ts";
import { onHit, turn, wake } from "../physics/flat.ts";
import type { Thing } from "../physics/flat.ts";
import { sprite } from "../physics/sprite.ts";
import type { Deps } from "./base.ts";
import { PhysicalMechanic } from "./physical.ts";
import { grade, kbd, plate, truths } from "./sign.ts";

const GRAVITY = 34;
/** Une boîte : largeur et hauteur. Hauteur des deux étagères, et de leur planche. */
const W = 2.1, H = 2.2, SHELVES = [4.75, 1.45] as const, BOARD = 0.28;
/** Places selon le nombre de boîtes : [étagère, x]. */
const PLACES: Record<number, [number, number][]> = {
  2: [[1, -2.4], [1, 2.4]],
  3: [[0, 0], [1, -3], [1, 3]],
  4: [[0, -2.4], [0, 2.4], [1, -2.4], [1, 2.4]],
  5: [[0, -2.4], [0, 2.4], [1, -4.2], [1, 0], [1, 4.2]],
  6: [[0, -4.2], [0, 0], [0, 4.2], [1, -4.2], [1, 0], [1, 4.2]],
};
/** Vol de la balle, en secondes, et va-et-vient des étagères qui bougent. */
const FLIGHT = 0.17, SWAY = 0.85;
/** Le sol, et les boîtes tombées : celles qui tiennent encore debout ne gênent personne. */
const FLOOR = 1, FALLEN = 2;

type Can = { label: string; thing: Thing; x: number; row: number; state: "up" | "aimed" | "down"; shake: number };
type Shot = { thing: Thing; can: Can; t: number; from: { x: number; y: number } };

/** Chamboule-tout : on touche une boîte, une balle part et la renverse. Aucune boîte n'en entraîne une autre. */
export class Knock extends PhysicalMechanic {
  #cans: Can[];
  #boards: { thing: Thing; row: number }[] = [];
  #shots: Shot[] = [];
  #got: string[] = [];
  #skin: SkinOf<"knock">;
  #clock = 0;

  constructor(d: Deps) {
    super(d, "knock", GRAVITY);
    const skin = this.#skin = d.skin as SkinOf<"knock">;
    this.el.style.setProperty("--tint", skin.tint);
    this.el.style.setProperty("--ground", skin.ground);
    this.floor(FLOOR);
    const places = PLACES[d.view.choices.length]!, wide = Math.max(...places.map(([, x]) => Math.abs(x))) * 2 + W + 1;
    for (const row of new Set(places.map(([r]) => r))) {
      const y = SHELVES[row]!;
      if (!skin.moving) for (const s of [-1, 1]) this.put({ x: s * (wide / 2 - 0.7), y: y / 2 - 0.1, w: 0.32, h: y, mass: 0 }, "post").body.collisionFilterMask = 0;
      const thing = this.put({ x: 0, y: y - BOARD / 2, w: wide, h: BOARD, mass: 0 }, "shelf");
      thing.body.collisionFilterMask = 0;
      this.#boards.push({ thing, row });
    }
    this.#cans = d.view.choices.map((label, i) => {
      const [row, x] = places[i]!;
      const thing = this.put({ x, y: SHELVES[row]! + H / 2, w: W, h: H, mass: 0 }, "can", sprite(skin.can), plate(label), kbd(i));
      thing.el.dataset.label = label;
      thing.body.collisionFilterMask = 0;
      const can: Can = { label, thing, x, row, state: "up", shake: 0 };
      onHit(thing.body, (_, force) => { if (can.state === "down" && force > 4) this.d.cue("bounce"); });
      return can;
    });
    this.el.addEventListener("pointerdown", (e) => {
      if (this.locked) return;
      const can = this.nearest(this.#cans.filter((c) => c.state === "up"), this.where(e), 0.8);
      if (can) this.#throw(can);
    });
  }
  #throw(can: Can): void {
    this.begin();
    can.state = "aimed";
    const from = { x: can.thing.body.position.x * 0.35, y: -0.4 };
    const thing = this.put({ ...from, w: 1.05, h: 1.05, round: true, mass: 0 }, "shot", sprite(this.#skin.ball));
    thing.body.collisionFilterMask = 0;
    thing.el.style.width = thing.el.style.height = `${thing.w * this.u}px`;
    this.#shots.push({ thing, can, t: 0, from });
    this.d.cue("throw");
    // Le choix est fait : si le temps s'arrête pendant le vol, il compte.
    this.#got.push(can.label);
    this.d.draft({ kind: "labels", labels: [...this.#got] });
  }
  #slide(row: number): number { return this.#skin.moving ? Math.sin(this.#clock * 1.5 + row * Math.PI) * SWAY : 0; }
  protected each(dt: number): void {
    if (!this.locked) this.#clock += dt;
    for (const { thing, row } of this.#boards) thing.body.position.x = this.#slide(row);
    for (const c of this.#cans) {
      if (c.state === "down") continue;
      c.shake *= Math.exp(-6 * dt);
      c.thing.body.position.x = c.x + this.#slide(c.row);
      turn(c.thing.body, Math.sin(this.#clock * 34 + c.x) * c.shake);
    }
    for (const s of this.#shots) {
      s.t += dt;
      const k = Math.min(1, s.t / FLIGHT), to = s.can.thing.body.position;
      // La balle s'éloigne : elle rapetisse en volant.
      s.thing.body.position.set(s.from.x + (to.x - s.from.x) * k, s.from.y + (to.y - s.from.y) * k + Math.sin(k * Math.PI) * 1.1, 0);
      s.thing.sx = s.thing.sy = 2 - k * 1.1;
      turn(s.thing.body, -k * 5);
    }
  }
  protected settle(): void {
    for (const s of this.#shots.filter((x) => x.t >= FLIGHT)) {
      this.#shots.splice(this.#shots.indexOf(s), 1);
      const { can } = s, b = can.thing.body, { x, y } = b.position, side = Math.sign(x - s.from.x) || 1;
      this.flat.drop(s.thing);
      can.state = "down";
      can.thing.el.classList.add("struck");
      b.collisionFilterGroup = FALLEN; b.collisionFilterMask = FLOOR | FALLEN;
      wake(b, 1, side * (3 + this.#got.length), 11, -side * 7);
      for (const c of this.#cans) if (c.state === "up" && c.row === can.row) c.shake = 0.07;
      this.puff(icon("boum"), x, y, 3);
      this.d.cue("metal_hit");
      if (this.locked) continue;
      this.d.answer({ kind: "labels", labels: this.#got.slice(0, this.#cans.filter((c) => c.state === "down").length) });
    }
  }
  reveal(): void {
    const good = truths(this.d);
    for (const c of this.#cans) grade(c.thing.el, good.includes(c.label), this.#got.includes(c.label));
  }
  key(key: string): boolean {
    const c = this.#cans[Number(key) - 1];
    if (this.locked || c?.state !== "up") return false;
    this.#throw(c);
    return true;
  }
}

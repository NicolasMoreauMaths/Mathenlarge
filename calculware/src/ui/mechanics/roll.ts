import type { SkinOf } from "../../schemas/scenes.ts";
import { clamp, h } from "../dom.ts";
import { onHit } from "../physics/flat.ts";
import type { Thing } from "../physics/flat.ts";
import { sprite } from "../physics/sprite.ts";
import type { Deps } from "./base.ts";
import { HIGH, PhysicalMechanic, WIDE } from "./physical.ts";
import { grade, kbd, plate, truths } from "./sign.ts";

/** Bille et trous. Les trous sont dans les coins, à égale distance du départ : aucun n'est sur la route d'un autre. */
const BALL = 0.62, HOLE = 0.95;
const SPOTS = [{ x: -4.95, y: 2.4 }, { x: 4.95, y: 2.4 }, { x: -4.95, y: -2.4 }, { x: 4.95, y: -2.4 }];
const THREE = [SPOTS[0]!, SPOTS[1]!, { x: 0, y: -2.5 }];
/** Poussée du plateau penché à fond (u/s²), et inclinaison dessinée (degrés). */
const PUSH = 27, LEAN_DEG = 13;
/** Le doigt penche à fond dès qu'il est à tant d'unités du milieu. */
const REACH = 2.4;
/** Un trou attire une bille qui passe tout près, et la prend si elle ne va pas trop vite. */
const LURE = 1.45, LURE_PUSH = 34, TOO_FAST = 15;

type Hole = { label: string; el: HTMLElement; x: number; y: number };

/** Un plateau que l'on penche pour faire rouler la bille dans le bon trou. */
export class Roll extends PhysicalMechanic {
  #board: HTMLElement;
  #holes: Hole[];
  #ball: Thing;
  /** Inclinaison voulue, et celle du plateau, qui la suit avec un peu de retard. */
  #want = { x: 0, y: 0 };
  #lean = { x: 0, y: 0 };
  #keys = new Set<string>();
  #inside: number | null = null;
  #sink = 0;
  #said = false;

  constructor(d: Deps) {
    super(d, "roll", 0, true);
    const skin = d.skin as SkinOf<"roll">;
    this.el.style.setProperty("--tint", skin.tint);
    this.el.style.setProperty("--board", skin.board);
    this.#board = h("div", { class: "roll-board" });
    this.el.append(this.#board);
    const n = d.view.choices.length;
    this.#holes = d.view.choices.map((label, i) => {
      const p = (n <= 3 ? THREE : SPOTS)[i]!;
      const el = h("div", { class: `pit ${p.y > 0 ? "high" : "low"}`, "data-label": label }, h("i"), plate(label), kbd(i));
      this.#board.append(el);
      return { label, el, ...p };
    });
    // Le bord du plateau et de quoi rebondir.
    const edge = { mass: 0, bounce: 0.42 };
    for (const s of [-1, 1]) { this.flat.solid({ x: 0, y: s * (HIGH / 2 + 0.65), w: WIDE + 4, h: 2, ...edge }); this.flat.solid({ x: s * (WIDE / 2 + 0.65), y: 0, w: 2, h: HIGH + 4, ...edge }); }
    for (const y of n <= 3 ? [2.65] : [2.65, -2.65]) this.put({ x: 0, y, w: 1.5, h: 1.5, round: true, mass: 0, bounce: 0.9 }, "bumper", sprite(skin.bumper));
    this.#ball = this.put({ x: 0, y: 0, w: BALL * 2, h: BALL * 2, round: true, mass: 1, bounce: 0.42 }, "ball", sprite(skin.ball));
    this.#ball.body.linearDamping = 0.3;
    this.#ball.body.angularDamping = 1;
    onHit(this.#ball.body, (_, force) => { if (force > 2.5) this.d.cue("bounce"); });

    let from: { x: number; y: number } | null = null;
    const follow = (e: PointerEvent) => { const p = this.where(e); this.begin(); this.#push(p.x / REACH, p.y / REACH); };
    this.el.addEventListener("pointerdown", (e) => { this.el.setPointerCapture(e.pointerId); from = { x: -999, y: 0 }; follow(e); });
    this.el.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") { if (e.buttons) follow(e); return; }
      // Une souris déjà posée quelque part ne penche rien tant qu'on ne l'a pas vraiment bougée.
      from ??= { x: e.clientX, y: e.clientY };
      if (Math.hypot(e.clientX - from.x, e.clientY - from.y) < 14) return;
      from = { x: -999, y: 0 };
      follow(e);
    });
    const flat = (e: PointerEvent) => { if (e.pointerType !== "mouse") this.#push(0, 0); };
    this.el.addEventListener("pointerup", flat);
    this.el.addEventListener("pointercancel", flat);
    window.addEventListener("keyup", this.#keyup);
  }
  protected get ground(): HTMLElement { return this.#board; }
  protected get home(): { x: number; y: number } { return { x: WIDE / 2 * this.u, y: HIGH / 2 * this.u }; }
  protected layout(): void {
    super.layout();
    const o = this.home;
    for (const p of this.#holes) p.el.style.transform = `translate(${o.x + this.flip * p.x * this.u}px, ${o.y - p.y * this.u}px)`;
  }

  // ── Pencher ──
  #push(x: number, y: number): void { if (this.locked) return; const far = Math.max(1, Math.hypot(x, y)); this.#want = { x: x / far, y: y / far }; }
  tilt(side: number, forth: number): void { if (!this.#keys.size && (this.#leant || Math.hypot(side, forth) > 0.08)) { this.#leant = true; this.#push(this.flip * side * 1.3, forth * 1.3); } }
  /** Le téléphone a déjà servi à pencher : à plat, il remet aussi le plateau à plat. */
  #leant = false;
  #steer(): void {
    const on = (k: string) => +this.#keys.has(k);
    this.#push(this.flip * (on("ArrowRight") - on("ArrowLeft")), on("ArrowUp") - on("ArrowDown"));
  }
  key(key: string): boolean {
    if (this.locked || !key.startsWith("Arrow")) return false;
    this.#keys.add(key); this.begin(); this.#steer();
    return true;
  }
  #keyup = (e: KeyboardEvent): void => { if (this.#keys.delete(e.key)) this.#steer(); };

  protected each(dt: number): void {
    const b = this.#ball.body, k = Math.min(1, dt * 14);
    this.#lean.x += (this.#want.x - this.#lean.x) * k; this.#lean.y += (this.#want.y - this.#lean.y) * k;
    if (this.#inside !== null) {
      // Dans le trou : elle tourne un peu au fond en s'enfonçant.
      const p = this.#holes[this.#inside]!;
      this.#sink = Math.min(1, this.#sink + dt * 7);
      b.velocity.set((p.x - b.position.x) * 16, (p.y - b.position.y) * 16, 0);
      return;
    }
    b.velocity.x += this.#lean.x * PUSH * dt; b.velocity.y += this.#lean.y * PUSH * dt;
    b.angularVelocity.z = -b.velocity.x / BALL * 0.8;
    this.#holes.forEach((p, i) => {
      const dx = p.x - b.position.x, dy = p.y - b.position.y, far = Math.hypot(dx, dy), speed = b.velocity.length();
      if (far < HOLE * 0.72 && speed < TOO_FAST) { this.#inside = i; return; }
      if (far < LURE && speed < TOO_FAST) { b.velocity.x += dx / far * LURE_PUSH * dt; b.velocity.y += dy / far * LURE_PUSH * dt; }
    });
  }
  protected settle(): void {
    if (this.#inside === null || this.#said) return;
    this.#said = true;
    this.#want = { x: 0, y: 0 };
    this.d.cue("hole_in");
    const p = this.#holes[this.#inside]!;
    p.el.classList.add("filled");
    this.d.answer({ kind: "labels", labels: [p.label] });
  }
  lock(): void { super.lock(); this.#want = { x: 0, y: 0 }; }
  protected paint(): void {
    const { x, y } = this.#lean, b = this.#ball;
    this.#board.style.transform = `rotateX(${y * LEAN_DEG}deg) rotateY(${this.flip * x * LEAN_DEG}deg)`;
    this.#board.style.setProperty("--sx", `${(-this.flip * x * 0.16 + 0.03) * this.u}px`);
    this.#board.style.setProperty("--sy", `${(y * 0.16 + 0.1) * this.u}px`);
    b.sx = b.sy = 1 - this.#sink * 0.34;
    b.el.style.setProperty("--deep", String(clamp(this.#sink, 0, 1)));
    super.paint();
  }
  reveal(): void {
    const good = truths(this.d);
    this.#holes.forEach((p, i) => grade(p.el, good.includes(p.label), this.#inside === i));
  }
  destroy(): void { window.removeEventListener("keyup", this.#keyup); super.destroy(); }
}

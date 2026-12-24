import type { SkinOf } from "../../schemas/scenes.ts";
import { icon } from "../art.ts";
import { clamp, h } from "../dom.ts";
import { onHit, turn, wake } from "../physics/flat.ts";
import type { Thing } from "../physics/flat.ts";
import { sprite } from "../physics/sprite.ts";
import type { Deps } from "./base.ts";
import { PhysicalMechanic, WIDE } from "./physical.ts";
import { grade, kbd, plate, truths } from "./sign.ts";

const GRAVITY = 22;
/** Où l'on pose les cibles : assez écartées pour que deux tirs voisins ne se confondent jamais, et aucune devant une autre. */
const SPOTS = [{ x: -1.6, y: 6.55 }, { x: 2.5, y: 5.75 }, { x: 5.2, y: 3.6 }, { x: 1.5, y: 1.25 }];
const FEW = [0, 2, 3];
/** Pendues au plafond : la plus basse s'écarte un peu, pour que sa corde ne passe devant personne. */
const HUNG = [{ x: -1.9, y: 6.35 }, { x: 2.6, y: 5.5 }, { x: 4.9, y: 3.6 }, { x: 0.3, y: 1.5 }], CEILING = 9;
/** Cible : largeur et hauteur. */
const TW = 1.9, TH = 2.5;
/** La poche au repos, les deux pointes de la fronde, sa taille. */
const REST = { x: -4.5, y: 3.15 }, TIPS = [{ x: -5.35, y: 2.95 }, { x: -3.6, y: 3.35 }] as const, TOOL = 5;
/** Va-et-vient des cibles sur rails. */
const SWAY = 0.7;
/** Tirer : au moins, au plus ; vitesse de départ entre les deux. */
const MIN_PULL = 0.4, MAX_PULL = 1.8, SLOW = 18, FAST = 22;
/** L'élastique s'accroche à la cible la plus proche, à tant de radians près. */
const HELP = 0.24;
/** Groupes de collision : le sol, puis chaque cible. */
const FLOOR = 1, AMMO = 2, FREE = 4, targetBit = (i: number) => 16 << i;

type Target = { label: string; thing: Thing; home: { x: number; y: number }; down: boolean };
type Aim = { angle: number; speed: number; target: number | null };

/** Tirer l'élastique, viser, lâcher. La cible se choisit au moment où l'on lâche : le vol ne fait que la montrer. */
export class Sling extends PhysicalMechanic {
  #targets: Target[];
  #ammo: Thing;
  #front: SVGSVGElement;
  #state: "ready" | "pull" | "auto" | "fly" | "back" | "over" = "ready";
  /** La poche de la fronde, et sa vitesse quand elle revient. */
  #pouch = { ...REST };
  #snap = { x: 0, y: 0 };
  #from = { x: 0, y: 0 };
  #aim: Aim | null = null;
  #chosen: number | null = null;
  #layout: SkinOf<"sling">["layout"];
  /** Heure du monde : c'est elle qui fait bouger les cibles. */
  #clock = 0;
  /** Où le doigt tire ; la visée suit les cibles qui bougent. */
  #hand = { x: 0, y: 0 };
  #hit = false;
  #timer = 0;
  #notch = 0;

  constructor(d: Deps) {
    super(d, "sling", GRAVITY);
    const skin = d.skin as SkinOf<"sling">;
    this.el.style.setProperty("--tint", skin.tint);
    this.el.style.setProperty("--ground", skin.ground);
    this.floor(FLOOR, false);
    this.#layout = skin.layout;
    const n = d.view.choices.length, places = n <= 3 ? FEW : [0, 1, 2, 3];
    this.#targets = d.view.choices.map((label, i) => {
      const at = (skin.layout === "ropes" ? HUNG : SPOTS)[places[i]!]!, p = { x: skin.layout === "rails" ? Math.min(at.x, WIDE - TW / 2 - SWAY) : at.x, y: at.y }, low = p.y - TH / 2;
      if (skin.layout === "rails") this.put({ x: p.x, y: low - 0.13, w: TW + 2 * SWAY + 0.3, h: 0.26, mass: 0 }, "shelf").body.collisionFilterMask = 0;
      if (skin.layout === "shelves" && low > 0.1) {
        this.put({ x: p.x, y: low / 2 - 0.1, w: 0.34, h: low, mass: 0 }, "post").body.collisionFilterMask = 0;
        const shelf = this.put({ x: p.x, y: low - 0.15, w: TW + 0.7, h: 0.3, mass: 0 }, "shelf").body;
        shelf.collisionFilterGroup = FREE; shelf.collisionFilterMask = FREE | (15 * 16);
      }
      const thing = this.put({ x: p.x, y: p.y, w: TW, h: TH, mass: 0 }, `target ${skin.layout}`, sprite(skin.target), plate(label), kbd(i));
      thing.el.dataset.label = label;
      thing.body.collisionFilterGroup = targetBit(i);
      return { label, thing, home: p, down: false };
    });
    this.put({ x: REST.x, y: TOOL / 2 - 0.25, w: TOOL * 0.52, h: TOOL * 0.77, mass: 0 }, "tool", sprite(skin.tool)).body.collisionFilterMask = 0;
    this.#ammo = this.put({ ...REST, w: 1.25, h: 1.25, round: true, mass: 0, bounce: 0.45 }, "ammo", sprite(skin.ammo));
    this.#ammo.body.collisionFilterGroup = AMMO; this.#ammo.body.collisionFilterMask = 0;
    onHit(this.#ammo.body, (other, force) => {
      if (this.#state === "fly" && this.#chosen !== null && other === this.#targets[this.#chosen]!.thing.body) this.#hit = true;
      else if (force > 2) this.d.cue("bounce");
    });
    for (const { thing } of this.#targets) onHit(thing.body, (_, force) => { if (this.#state === "over" && force > 3) this.d.cue("metal_hit"); });
    this.#front = this.sheet("front");
    this.el.append(this.#front);

    let pointer: number | null = null;
    this.el.addEventListener("pointerdown", (e) => {
      if (this.locked || pointer !== null || this.#state !== "ready") return;
      pointer = e.pointerId;
      this.el.setPointerCapture(e.pointerId);
      this.#from = this.where(e);
      this.#state = "pull";
      this.begin();
      this.el.classList.add("holding");
    });
    this.el.addEventListener("pointermove", (e) => { if (e.pointerId === pointer && this.#state === "pull") { const p = this.where(e); this.#pull(p.x - this.#from.x, p.y - this.#from.y); } });
    const leave = (e: PointerEvent, shoot: boolean) => {
      if (e.pointerId !== pointer) return;
      pointer = null;
      this.el.classList.remove("holding");
      if (this.#state !== "pull") return;
      if (shoot && this.#aim) this.#shoot(); else this.#release();
    };
    this.el.addEventListener("pointerup", (e) => leave(e, true));
    this.el.addEventListener("pointercancel", (e) => leave(e, false));
  }

  // ── Viser ──
  #pull(dx: number, dy: number): void {
    const far = Math.hypot(dx, dy), k = far > MAX_PULL ? MAX_PULL / far : 1, len = far * k;
    this.#hand = { x: dx, y: dy };
    // La poche ne passe pas sous le sol ni derrière le bord.
    this.#pouch = { x: Math.max(REST.x + dx * k, -WIDE / 2 + 0.4), y: Math.max(REST.y + dy * k, 0.7) };
    const notch = Math.floor(len / 0.3);
    if (notch !== this.#notch) { this.#notch = notch; this.d.cue("sling_pull"); }
    this.#aim = len < MIN_PULL ? null : this.#aimAt(Math.atan2(-dy, -dx), SLOW + (FAST - SLOW) * clamp((len - MIN_PULL) / (MAX_PULL - MIN_PULL), 0, 1));
    this.#mark();
  }
  /** Où est une cible à cette heure-là : les étagères ne bougent pas, le reste va et vient. */
  #place(i: number, t: number): { x: number; y: number; a: number } {
    const { x, y } = this.#targets[i]!.home, k = i * 2.1;
    switch (this.#layout) {
      case "shelves": return { x, y, a: 0 };
      case "rails": return { x: x + Math.sin(t * 1.5 + k) * SWAY, y, a: 0 };
      case "balloons": return { x: x + Math.sin(t * 1.1 + k) * 0.3, y: y + Math.sin(t * 1.9 + k) * 0.42, a: Math.sin(t * 1.4 + k) * 0.09 };
      case "ropes": { const long = CEILING - y, a = Math.sin(t * 1.8 + k) * 0.6 / long; return { x: x + long * Math.sin(a), y: CEILING - long * Math.cos(a), a }; }
    }
  }
  /** Angle qu'il faut pour toucher une cible, à cette vitesse, en partant de la poche : on vise là où elle sera. */
  #angleTo(i: number, speed: number): number {
    const v2 = speed * speed;
    let angle = 0, sec = 0;
    for (let k = 0; k < 4; k++) {
      const p = this.#place(i, this.#clock + sec), dx = p.x - this.#pouch.x, dy = p.y - this.#pouch.y;
      angle = Math.atan2(v2 - Math.sqrt(Math.max(0, v2 * v2 - GRAVITY * (GRAVITY * dx * dx + 2 * dy * v2))), GRAVITY * dx);
      sec = dx / (Math.cos(angle) * speed);
    }
    return angle;
  }
  /** Temps de vol jusqu'à la cible visée. */
  #flight(aim: Aim): number {
    let sec = 0;
    for (let k = 0; k < 4; k++) sec = (this.#place(aim.target!, this.#clock + sec).x - this.#pouch.x) / (Math.cos(aim.angle) * aim.speed);
    return sec;
  }
  /** On tire à l'opposé de ce que l'on vise, tout droit : la fronde se charge de lever un peu le tir pour compenser le poids. */
  #aimAt(angle: number, speed: number): Aim {
    let best: Aim = { angle: angle + Math.cos(angle) * GRAVITY * 7 / (2 * speed * speed), speed, target: null }, gap = HELP;
    this.#targets.forEach(({ thing: { body: { position: b } } }, i) => {
      const a = Math.atan2(b.y - REST.y, b.x - REST.x), d = Math.abs(Math.atan2(Math.sin(a - angle), Math.cos(a - angle)));
      if (d < gap) { gap = d; best = { angle: this.#angleTo(i, speed), speed, target: i }; }
    });
    return best;
  }
  #mark(): void { this.#targets.forEach((x, i) => x.thing.el.classList.toggle("aimed", this.#aim?.target === i)); }

  // ── Tirer ──
  #release(): void { this.#state = "ready"; this.#aim = null; this.#mark(); }
  #shoot(): void {
    const { angle, speed, target } = this.#aim!, b = this.#ammo.body;
    this.#state = "fly"; this.#chosen = target; this.#hit = false; this.#timer = 0;
    b.position.set(this.#pouch.x, this.#pouch.y, 0);
    b.collisionFilterMask = target === null ? FLOOR : FLOOR | targetBit(target);
    wake(b, 1, Math.cos(angle) * speed, Math.sin(angle) * speed, -14);
    this.#snap = { x: Math.cos(angle) * 30, y: Math.sin(angle) * 30 };
    this.d.cue("sling_shot");
    if (target !== null) this.#timer = this.#flight(this.#aim!);
    // Le choix est fait : si le temps s'arrête pendant le vol, il compte.
    if (target !== null) this.d.draft({ kind: "labels", labels: [this.#targets[target]!.label] });
  }
  /** Tir sans viser, au clavier : la fronde se tend toute seule. */
  #auto(i: number): void {
    const a = this.#angleTo(i, FAST);
    this.#state = "auto"; this.#timer = 0.12;
    this.#pull(-Math.cos(a) * MAX_PULL, -Math.sin(a) * MAX_PULL);
    this.#aim = { angle: this.#angleTo(i, FAST), speed: FAST, target: i };
    this.#mark();
  }
  protected each(dt: number): void {
    const s = this.#state, b = this.#ammo.body, p = this.#pouch;
    if (!this.locked) this.#clock += dt;
    if (this.#layout !== "shelves") this.#targets.forEach((t, i) => {
      if (t.down) return;
      const q = this.#place(i, this.#clock);
      t.thing.body.position.set(q.x, q.y, 0); turn(t.thing.body, q.a);
    });
    // La cible bouge pendant qu'on vise : la visée la suit.
    if (s === "pull" && this.#aim?.target != null && this.#layout !== "shelves") this.#aim.angle = this.#angleTo(this.#aim.target, this.#aim.speed);
    if (s === "fly" && this.#chosen !== null && (this.#timer -= dt) < -0.06) this.#hit = true;
    if (s === "auto" && (this.#timer -= dt) <= 0) this.#shoot();
    if (s === "ready" || s === "back" || s === "fly" || s === "over") {
      // L'élastique revient et tremble un peu.
      this.#snap.x += ((REST.x - p.x) * 900 - this.#snap.x * 16) * dt; this.#snap.y += ((REST.y - p.y) * 900 - this.#snap.y * 16) * dt;
      if (Math.hypot(this.#snap.x, this.#snap.y, p.x - REST.x, p.y - REST.y) < 0.02) { this.#snap = { x: 0, y: 0 }; Object.assign(p, REST); }
      p.x = clamp(p.x + this.#snap.x * dt, REST.x - 2, REST.x + 0.9); p.y = clamp(p.y + this.#snap.y * dt, REST.y - 2, REST.y + 0.9);
    }
    if (s === "fly" && this.#chosen === null) {
      this.#timer += dt;
      // Tir dans le vide : rien n'est perdu, le projectile revient dans la poche.
      if (this.#timer > 0.55 || Math.abs(b.position.x) > WIDE) { wake(b, 0); b.collisionFilterMask = 0; this.#state = "back"; this.#timer = 0; }
    }
    if (s === "back" && (this.#timer += dt) > 0.12) this.#release();
    if (this.#state !== "fly" && this.#state !== "over") {
      b.velocity.setZero(); b.angularVelocity.setZero();
      const k = this.#state === "back" ? 0.25 : 1;
      b.position.set(b.position.x + (p.x - b.position.x) * k, b.position.y + (p.y - b.position.y) * k, 0);
      turn(b, 0);
    }
  }
  protected settle(): void {
    if (!this.#hit || this.#state !== "fly") return;
    const i = this.#chosen!, target = this.#targets[i]!, { label, thing } = target, b = this.#ammo.body, { angle, speed } = this.#aim!;
    this.#state = "over"; this.#aim = null; this.#mark();
    // Le choc : la cible part avec l'élan du projectile, qui rebondit.
    // Elle passe devant les étagères des autres : rien ne l'arrête avant le sol.
    b.collisionFilterMask = FLOOR | targetBit(i); b.velocity.set(-Math.cos(angle) * speed * 0.25, 5, 0);
    thing.body.collisionFilterMask = FLOOR | AMMO;
    wake(thing.body, 1.4, 5 + Math.cos(angle) * 5, 5.5 + Math.sin(angle) * 2, -4 - (i % 2) * 2);
    thing.el.classList.add("struck");
    target.down = true;
    this.puff(icon("boum"), (b.position.x + thing.body.position.x) / 2, (b.position.y + thing.body.position.y) / 2, 3);
    this.d.cue(this.#layout === "balloons" ? "balloon_pop" : "metal_hit");
    this.jolt();
    this.d.answer({ kind: "labels", labels: [label] });
  }

  // ── Dessiner ──
  protected paint(): void {
    super.paint();
    const p = this.#pouch;
    const band = (tip: { x: number; y: number }) => `<path class="band-edge" d="M${tip.x} ${-tip.y}L${p.x} ${-p.y}"/><path class="band" d="M${tip.x} ${-tip.y}L${p.x} ${-p.y}"/>`;
    let dots = "";
    if (this.#aim && this.d.view.guides && !this.locked) {
      const { angle, speed, target } = this.#aim, vx = Math.cos(angle) * speed, vy = Math.sin(angle) * speed;
      // Jusqu'à la cible, ou un petit bout de chemin si l'on ne vise rien.
      const end = target === null ? 0.3 : this.#flight(this.#aim) - 0.04;
      for (let t = 0.05, k = 0; t < end; t += 0.033, k++) dots += `<circle cx="${p.x + vx * t}" cy="${-(p.y + vy * t - GRAVITY * t * t / 2)}" r="${Math.max(0.07, 0.15 - k * 0.004)}"/>`;
      dots = `<g class="path ${target === null ? "lost" : ""}">${dots}</g>`;
    }
    if (this.#layout === "ropes") this.back.innerHTML = this.#targets.filter((t) => !t.down).map((t) => { const { x, y } = t.thing.body.position, a = Math.atan2(x - t.home.x, CEILING - y); return `<path class="cord" d="M${t.home.x} ${-CEILING - 3}V${-CEILING}L${x - Math.sin(a) * TH / 2} ${-y - Math.cos(a) * TH / 2}"/>`; }).join("");
    const drawn = band(TIPS[1]) + dots;
    if (drawn === this.#drawn) return;
    this.#drawn = drawn;
    this.ink.innerHTML = drawn;
    this.#front.innerHTML = band(TIPS[0]);
  }
  #drawn = "";
  reveal(): void {
    const good = truths(this.d);
    this.#targets.forEach((x, i) => grade(x.thing.el, good.includes(x.label), this.#state === "over" && this.#chosen === i));
    this.#state = "over"; this.#aim = null; this.#mark();
  }
  key(key: string): boolean {
    if (this.locked || this.#state !== "ready" && this.#state !== "pull") return false;
    const n = Number(key) - 1;
    if (this.#targets[n]) { this.#auto(n); return true; }
    // Aux flèches : une cible après l'autre, de haut en bas, puis Entrée.
    const step = key === "ArrowUp" || key === "ArrowLeft" ? -1 : key === "ArrowDown" || key === "ArrowRight" ? 1 : 0;
    if (step) {
      const i = this.#aim?.target ?? (step > 0 ? -1 : this.#targets.length), next = clamp(i + step, 0, this.#targets.length - 1), a = this.#angleTo(next, FAST);
      this.#state = "pull";
      this.#pull(-Math.cos(a) * MAX_PULL, -Math.sin(a) * MAX_PULL);
      this.#aim = { angle: this.#angleTo(next, FAST), speed: FAST, target: next };
      this.#mark();
      return true;
    }
    if ((key === "Enter" || key === " ") && this.#aim) { this.#shoot(); return true; }
    return false;
  }
}

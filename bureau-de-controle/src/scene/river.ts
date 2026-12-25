// Le fleuve : la ville d'un côté, la maison des parents de l'autre, et le pont
// au milieu, dans son état exact. Les deux grues posent les pièces du jour.

import { h, reducedMotion } from "../ui/dom.ts";
import { sound } from "../ui/sound.ts";
import { loadImage } from "./decor.ts";
import { CRANES, PARTS } from "./parts.ts";

export type Hour = "jour" | "soir" | "nuit";
const W = 1920, H = 864;
const smooth = (x: number) => x * x * (3 - 2 * x);
const clamp = (x: number) => Math.min(1, Math.max(0, x));
/** La maison d'en face : chaque palier de pièces allume quelque chose de plus. */
const LIGHTS = [4, 10, 16, 22, 28];
export const houseStage = (pieces: number): number => LIGHTS.filter((n) => pieces >= n).length;
/** où elle est sur l'image, et la taille d'une vignette de la planche (paliers 1 à 5) */
const HOUSE = { x: 1290, y: 130, w: 630, h: 734 };
type Load = { part: number; x: number; y: number };

export class River {
  readonly el = h("canvas", { class: "river", width: W, height: H, role: "img" });
  readonly ready: Promise<void>;
  private hour: Hour;
  private images: Record<string, CanvasImageSource> = {};
  private placed: number;
  /** palier de la maison ; entre deux entiers, un fondu */
  private lit: number;
  private hold: { g: Load | null; d: Load | null } = { g: null, d: null };
  private trolley = { g: 0.12, d: 0.12 };
  private gone = false;
  private hurry = false;

  constructor(hour: Hour, pieces: number, label = "") {
    this.hour = hour;
    this.placed = River.shown(pieces);
    this.lit = houseStage(this.placed);
    if (label) this.el.setAttribute("aria-label", label); else this.el.setAttribute("aria-hidden", "true");
    const names = [`fond-${hour}`, `pieces-${hour}`, `grue-g-${hour}`, `grue-d-${hour}`, `maison-${hour}`];
    this.ready = Promise.all(names.map(async (n) => { const im = await loadImage(n); if (im) this.images[n.replace(`-${hour}`, "")] = im; })).then(() => this.paint());
  }
  static readonly total = 28;
  /** Au-delà de 28, les pièces renforcent le pont : l'image ne change plus. */
  static shown(pieces: number): number { return Math.min(River.total, Math.max(0, pieces)); }
  stop(): void { this.gone = true; }
  /** Accélérer (un clic) : les grues se dépêchent, mais on les voit travailler. */
  skip(): void { this.hurry = true; }

  private paint(): void {
    const c = this.el.getContext("2d")!, im = this.images;
    if (!im.fond || !im.pieces || !im["grue-g"] || !im["grue-d"]) return;
    c.drawImage(im.fond, 0, 0, W, H);
    this.house(Math.floor(this.lit), 1);
    this.house(Math.ceil(this.lit), this.lit % 1);
    for (const s of ["g", "d"] as const) {
      const k = CRANES[s], crane = im[`grue-${s}`]!, [x, y] = this.rail(s, this.trolley[s]), load = this.hold[s];
      c.drawImage(crane, k.x, k.y);
      c.fillStyle = "#3a4148";
      c.fillRect(x - 13, y - 3, 26, 9);
      const hook = load ? load.y : y + 62;
      c.strokeStyle = "#2b3036";
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(x - 5, y + 6); c.lineTo(x - 2, hook - 14); c.moveTo(x + 5, y + 6); c.lineTo(x + 2, hook - 14);
      if (load) { const w = PARTS[this.hour][load.part]![2]; c.moveTo(x, hook - 12); c.lineTo(x - w * 0.36, hook + 6); c.moveTo(x, hook - 12); c.lineTo(x + w * 0.36, hook + 6); }
      c.stroke();
      c.fillStyle = "#efb02e";
      c.fillRect(x - 6, hook - 20, 12, 10);
    }
    for (let i = 0; i < this.placed; i++) if (i !== this.hold.g?.part && i !== this.hold.d?.part) this.part(i);
    for (const s of ["g", "d"] as const) { const l = this.hold[s]; if (l) this.part(l.part, l.x, l.y); }
  }
  private house(stage: number, alpha: number): void {
    const c = this.el.getContext("2d")!, { x, y, w, h: height } = HOUSE;
    if (!stage || !alpha || !this.images.maison) return;
    c.globalAlpha = alpha;
    c.drawImage(this.images.maison, (stage - 1) * w, 0, w, height, x, y, w, height);
    c.globalAlpha = 1;
  }
  private part(i: number, x?: number, y?: number): void {
    const [sx, sy, w, height, px, py] = PARTS[this.hour][i]!;
    this.el.getContext("2d")!.drawImage(this.images.pieces!, sx, sy, w, height, x === undefined ? px : x - w / 2, y ?? py, w, height);
  }
  private rail(s: "g" | "d", u: number): [number, number] { const [a, b] = CRANES[s].rail; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; }

  private play(ms: number, step: (x: number) => void): Promise<void> {
    return new Promise((ok) => {
      let last = 0, x = 0;
      const frame = (now: number) => {
        if (this.gone) return;
        x = reducedMotion() ? 1 : clamp(x + ((last ? now - last : 0) * (this.hurry ? 3.5 : 1)) / ms);
        last = now;
        step(x);
        if (x < 1) requestAnimationFrame(frame); else ok();
      };
      requestAnimationFrame(frame);
    });
  }
  /** Une grue pose (ou retire) une pièce : le chariot roule, la pièce descend, elle s'emboîte. */
  private async carry(s: "g" | "d", i: number, away: boolean): Promise<void> {
    const [, , w, , px, py] = PARTS[this.hour][i]!, [a, b] = CRANES[s].rail, goal = clamp((px + w / 2 - a[0]) / (b[0] - a[0])), from = 0.06;
    const load: Load = { part: i, x: 0, y: 0 }, high = a[1] + 74, pan = (px / W) * 1.6 - 0.8;
    const set = (u: number, y: number) => { this.trolley[s] = u; load.x = this.rail(s, u)[0]; load.y = y; };
    if (away) {
      this.hold[s] = load;
      await this.play(460, (x) => set(goal, py + (high - py) * smooth(x)));
      await this.play(520, (x) => set(goal + (from - goal) * smooth(x), high));
      this.hold[s] = null;
      return;
    }
    const back = this.trolley[s];
    await this.play(back > from + 0.02 ? 330 : 1, (x) => { this.trolley[s] = back + (from - back) * smooth(x); });
    this.hold[s] = load;
    await this.play(620, (x) => set(from + (goal - from) * smooth(x), high));
    await this.play(470, (x) => set(goal, high + (py - high) * smooth(x)));
    sound.effect("piece", { v: this.hurry ? 0.35 : 0.55, pan });
    this.hold[s] = null;
    this.placed = Math.max(this.placed, i + 1);
  }
  /** Les deux grues travaillent ensemble, chacune de son côté ; `count` suit le nombre de pièces posées. Puis la maison d'en face s'éclaire (`lights`). */
  async build(to: number, count: (n: number) => void = () => {}, lights: () => void = () => {}): Promise<void> {
    await this.ready;
    const a = this.placed, b = River.shown(to);
    if (a === b) return;
    let alive = true;
    const loop = () => { if (!alive || this.gone) return; this.paint(); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
    const away = b < a, list = Array.from({ length: Math.abs(b - a) }, (_, i) => (away ? a - 1 - i : a + i)), side = (i: number) => { const [, , w, , x] = PARTS[this.hour][i]!; return x + w / 2 < 860 ? "g" : "d"; };
    for (let k = 0; k < list.length;) {
      const one = list[k]!, two = list[k + 1], pair = two !== undefined && side(two) !== side(one);
      if (away) { await Promise.all([this.carry(side(one), one, true), pair ? this.carry(side(two), two, true) : null]); this.placed = pair ? two : one; }
      else await Promise.all([this.carry(side(one), one, false), pair ? this.play(170, () => {}).then(() => this.carry(side(two), two, false)) : null]);
      if (this.gone) return;
      k += pair ? 2 : 1;
      count(Math.abs(k));
    }
    const before = this.lit, after = houseStage(b);
    if (after !== before) {
      if (after > before) { lights(); await this.play(650, () => {}); sound.effect("lampes", { pan: 0.5 }); }
      await this.play(1300, (x) => { this.lit = before + (after - before) * smooth(x); });
      if (after > before) await this.play(1500, () => {});
      if (this.gone) return;
    }
    alive = false;
    this.lit = after;
    this.trolley = { g: 0.12, d: 0.12 };
    this.paint();
  }
}

/** Ce qu'on voit par les fenêtres du hall : le même pont, au même stade. */
export async function riverWindow(pieces: number): Promise<HTMLCanvasElement> {
  const river = new River("jour", pieces);
  await river.ready;
  const c = h("canvas", { width: 1263, height: 306 });
  c.getContext("2d")!.drawImage(river.el, 0, 285, W, 465, 0, 0, 1263, 306);
  return c;
}

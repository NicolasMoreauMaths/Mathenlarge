import { lookup } from "../../engine/math/expr.ts";
import type { Node } from "../../engine/math/expr.ts";
import type { SkinOf } from "../../schemas/scenes.ts";
import { clamp } from "../dom.ts";
import type { Deps } from "./base.ts";
import { GOOD, INK, PAPER, ink, line, rect, text } from "./draw.ts";
import { Track, nice } from "./track.ts";

/** Temps pour suivre la courbe d'un bout à l'autre. */
export const RIDE_SEC = 5;

/** On glisse sur une courbe, comme sur des montagnes russes : on saute au bon endroit. */
export class Ride extends Track {
  #hero: HTMLElement;
  #skin: SkinOf<"ride">;
  #nodes: Node[];
  #time = 0;
  #x: number;

  constructor(d: Deps) {
    super(d, "ride");
    this.#skin = d.skin as SkinOf<"ride">;
    this.#nodes = d.params[d.view.kit.curve as string] as Node[];
    this.#x = this.#nodes[0]!.x;
    this.#hero = this.prop(this.#skin.hero, "lead");
    this.flySec = 0.3;
    this.follow({ down: () => this.#jump() });
  }
  get #byX() { return this.d.view.kit.read === "x"; }
  protected live(dt: number): void {
    this.#time += dt * this.d.view.speed / RIDE_SEC;
    const k = this.#time % 2, a = this.#nodes[0]!.x, b = this.#nodes.at(-1)!.x;
    this.#x = clamp(a + (b - a) * (k < 1 ? k : 2 - k), a, b);
    this.value = this.#byX ? this.#x : lookup(this.#nodes, this.#x);
    this.paint();
  }
  #jump(): void { if (this.busy) return; this.touched = true; this.begin(); this.d.draft({ kind: "value", value: this.value }); this.release(); }
  protected launched(): void { this.d.cue("bounce"); }
  protected arrange(): void { this.#hero.style.setProperty("--p", `${Math.min(this.hgt * 0.2, this.w * 0.13)}px`); this.paint(); }
  protected paint(): void {
    if (!this.w) return;
    const other = { min: this.kit("other_min"), max: this.kit("other_max"), tick: this.kit("other_tick") }, ax = this.#byX ? this.axis : other, ay = this.#byX ? other : this.axis, fs = this.fs, kit = this.d.view.kit;
    const x0 = 22 + fs * 2, x1 = this.w - 26, y0 = this.hgt - 18 - fs * 1.7, y1 = 20 + fs * 1.5, X = (v: number) => x0 + (v - ax.min) / (ax.max - ax.min) * (x1 - x0), Y = (v: number) => y0 - (v - ay.min) / (ay.max - ay.min) * (y0 - y1);
    let out = rect(6, 6, this.w - 12, this.hgt - 12, 16, PAPER, 4);
    const every = (n: number, room: number) => Math.max(1, Math.ceil(room / n));
    const ny = Math.round((ay.max - ay.min) / ay.tick), nx = Math.round((ax.max - ax.min) / ax.tick), ey = every((y0 - y1) / ny, fs * 1.2), ex = every((x1 - x0) / nx, fs * 2);
    for (let i = 0; i <= ny; i++) { const v = ay.min + i * ay.tick; out += line(x0, Y(v), x1, Y(v), Math.abs(v) < 1e-9 ? 4 : 1.7, Math.abs(v) < 1e-9 ? INK : "#AEB6CC"); if (i % ey === 0 || v === 0) out += text(x0 - 9, Y(v), nice(v), fs, "end"); }
    for (let i = 0; i <= nx; i++) { const v = ax.min + i * ax.tick; out += line(X(v), y0, X(v), y1, Math.abs(v) < 1e-9 && ax.min < 0 ? 4 : 1.7, Math.abs(v) < 1e-9 && ax.min < 0 ? INK : "#AEB6CC"); if (i % ex === 0) out += text(X(v), y0 + fs * 0.95, nice(v), fs); }
    out += text(x0 - 8, y1 - fs * 0.95, kit.y_name as string, fs * 0.95, "start") + text(x1 - 4, Y(this.#nodes.at(-1)!.y) > y0 - fs * 3 ? y1 - fs * 0.95 : y0 - fs * 0.8, `${kit.x_name as string} →`, fs * 0.95, "end", INK, `stroke="#fff" stroke-width="6" paint-order="stroke"`);
    const path = `M${this.#nodes.map((p) => `${X(p.x)} ${Y(p.y)}`).join("L")}`;
    out += `<path d="${path}" fill="none" ${ink(13)}/><path d="${path}" fill="none" stroke="${this.#skin.rail}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>`;
    const y = lookup(this.#nodes, this.#x);
    if (this.truth !== null) {
      // Le trajet de lecture : de l'axe donné jusqu'à la courbe.
      if (this.#byX) { const v = lookup(this.#nodes, this.truth); out += line(X(this.truth), y0, X(this.truth), Y(v), 6, GOOD, 'stroke-dasharray="4 11"') + `<circle cx="${X(this.truth)}" cy="${Y(v)}" r="13" fill="${GOOD}" ${ink(5)}/>`; }
      else { out += line(x0, Y(this.truth), x1, Y(this.truth), 6, GOOD, 'stroke-dasharray="4 11"'); for (const c of this.#crossings(this.truth)) out += `<circle cx="${X(c)}" cy="${Y(this.truth)}" r="13" fill="${GOOD}" ${ink(5)}/>`; }
    } else out += `<circle cx="${X(this.#x)}" cy="${Y(y)}" r="8" fill="#FFD23F" ${ink(4)}/>`;
    this.ground.innerHTML = out;
    const p = Math.min(this.hgt * 0.2, this.w * 0.13), up = this.fly === null ? 0 : Math.sin(Math.min(1, this.fly) * Math.PI) * this.hgt * 0.16;
    this.pose(this.#hero, X(this.#x), Y(y) - p * 0.5 - up, this.fly === null ? "" : `rotate(${this.fly * 360}deg)`);
  }
  /** Là où la courbe passe à cette hauteur. */
  #crossings(v: number): number[] {
    const out: number[] = [];
    this.#nodes.forEach((p, i) => { const q = this.#nodes[i + 1]; if (p.y === v) out.push(p.x); else if (q && (p.y - v) * (q.y - v) < 0) out.push(p.x + (q.x - p.x) * (v - p.y) / (q.y - p.y)); });
    return out;
  }
  key(key: string): boolean { if (this.busy || (key !== " " && key !== "Enter")) return false; this.#jump(); return true; }
}

import type { SkinOf } from "../../schemas/scenes.ts";
import { place } from "../art.ts";
import type { Deps } from "./base.ts";
import { INK, ink, line, rect } from "./draw.ts";
import { Track } from "./track.ts";

/** Durée d'un aller du curseur, d'un bout à l'autre de la règle. */
export const SWEEP_SEC = 2.8;

/** Le grand marteau de la foire : un curseur va et vient sur une règle, on frappe quand il passe sur le nombre. */
export class Hammer extends Track {
  #mallet: HTMLElement;
  #skin: SkinOf<"hammer">;
  #time = 0;

  constructor(d: Deps) {
    super(d, "hammer");
    this.#skin = d.skin as SkinOf<"hammer">;
    this.#mallet = this.prop(this.#skin.mallet, "mallet");
    this.flySec = 0.38;
    this.follow({ down: () => this.#strike() });
  }
  protected override X(v: number): number { const { min, max } = this.axis; return this.w * (0.07 + 0.66 * (v - min) / (max - min)); }
  protected live(dt: number): void {
    // Le curseur garde presque la même allure quand la partie accélère : il faut le temps de frapper juste.
    this.#time += dt * this.d.view.speed / SWEEP_SEC;
    const k = this.#time % 2, { min, max } = this.axis;
    this.value = min + (max - min) * (k < 1 ? k : 2 - k);
    this.paint();
  }
  #strike(): void {
    if (this.busy) return;
    this.touched = true;
    this.begin();
    this.d.draft({ kind: "value", value: this.value });
    this.release();
  }
  protected launched(): void { this.d.cue("metal_hit"); }
  protected landed(): void { if (this.hit) this.d.cue("even"); }
  protected arrange(): void { this.#mallet.style.setProperty("--p", `${Math.min(this.hgt * 0.42, this.w * 0.26)}px`); this.paint(); }
  protected paint(): void {
    if (!this.w) return;
    const y = this.hgt * 0.7, x = this.X(this.value), tx = this.w * 0.87, tw = Math.min(this.w * 0.11, 84), top = this.hgt * 0.2, low = this.hgt * 0.84, { min, max } = this.axis;
    // Le palet monte aussi haut que la force frappée.
    const rise = this.fly === null ? 0 : (1 - (1 - this.fly) ** 2) * (this.value - min) / (max - min), py = low - 14 - (low - top - 26) * rise;
    this.ground.innerHTML = `<path d="M0 ${this.hgt * 0.88}H${this.w}V${this.hgt}H0Z" fill="${this.#skin.ground}"/>${line(0, this.hgt * 0.88, this.w, this.hgt * 0.88, 6)}`
      + rect(tx - tw / 2, top, tw, this.hgt * 0.88 - top, 12, this.#skin.tower, 6) + rect(tx - tw * 0.14, top + 12, tw * 0.28, low - top - 12, 8, INK, 0)
      + place(this.#skin.bell, tx, top - tw * 0.32, tw * 1.05, this.fly !== null && this.fly >= 1 && this.hit ? 14 : 0)
      + rect(tx - tw * 0.42, py - 9, tw * 0.84, 18, 8, "#E5203A", 5)
      + this.ruler(y) + `<path d="M${x} ${y - 6}l-17 -30h34Z" fill="#E5203A" ${ink(5)}/>` + line(x, y - 4, x, y + 12, 5, "#E5203A") + this.mark(y, 52);
    const down = this.fly === null ? 0 : Math.min(1, this.fly * 4);
    this.pose(this.#mallet, this.w * 0.4, this.hgt * 0.27, `rotate(${-28 + down * 74}deg)`);
  }
  key(key: string): boolean { if (this.busy || (key !== " " && key !== "Enter")) return false; this.#strike(); return true; }
}

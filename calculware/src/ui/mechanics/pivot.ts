import type { SkinOf } from "../../schemas/scenes.ts";
import { clamp } from "../dom.ts";
import type { Deps } from "./base.ts";
import { INK, ink, line } from "./draw.ts";
import { Track } from "./track.ts";

/** Deux passagers sur une planche graduée : le pivot se glisse dessous, au milieu. À côté, tout penche. */
export class Pivot extends Track {
  #riders: HTMLElement[];
  #skin: SkinOf<"pivot">;
  #wobble = 0;

  constructor(d: Deps) {
    super(d, "pivot");
    this.#skin = d.skin as SkinOf<"pivot">;
    this.#riders = [this.prop(this.#skin.left, "rider"), this.prop(this.#skin.right, "rider")];
    this.flySec = 0.5;
    this.follow({ down: (p) => this.set(this.V(p.x)), move: (p, held) => { if (held) this.set(this.V(p.x)); }, up: () => this.release() });
  }
  protected launched(): void { this.d.cue("creak"); }
  protected landed(): void { this.d.cue(this.hit ? "even" : "box_land"); }
  protected settling(dt: number): void { if (this.fly !== null) { this.#wobble += dt; this.paint(); } }
  protected arrange(): void { for (const r of this.#riders) r.style.setProperty("--p", `${Math.min(this.hgt * 0.25, this.w * 0.15)}px`); this.paint(); }
  protected paint(): void {
    if (!this.w) return;
    const y = this.hgt * 0.47, x = this.touched ? this.X(this.value) : this.X(this.axis.min), p = Math.min(this.hgt * 0.25, this.w * 0.15), { min, max } = this.axis, th = Math.min(20, this.hgt * 0.06), foot = this.hgt * 0.27;
    // Le côté le plus long l'emporte : la planche tombe de ce côté-là.
    const gap = (this.goal - this.value) / (max - min), k = this.fly ?? 0, lean = this.hit ? Math.sin(k * 9 + this.#wobble * 9) * 2.5 * (1 - Math.min(1, k * 0.6 + this.#wobble * 1.5)) : Math.sign(gap) * clamp(8 + Math.abs(gap) * 60, 0, 17) * k * k;
    const beam = `<g transform="rotate(${lean} ${x} ${y})">${this.plank(this.X(min) - 16, y - th, this.X(max) - this.X(min) + 32, th, this.#skin.wood)}${this.fly === null ? "" : ""}</g>`;
    this.ground.innerHTML = `<path d="M0 ${y + foot}H${this.w}V${this.hgt}H0Z" fill="${this.#skin.ground}"/>${line(0, y + foot, this.w, y + foot, 6)}`
      + `<path d="M${x} ${y + 3}L${x - foot * 0.42} ${y + foot}H${x + foot * 0.42}Z" fill="#E5203A" ${ink(6)}/><circle cx="${x}" cy="${y + foot * 0.62}" r="${foot * 0.1}" fill="#fff"/>` + beam
      + (this.fly === null || this.truth !== null ? `<g opacity="${this.truth === null ? 1 : 0.9}">${this.ruler(y + 4)}</g>` : "") + this.mark(y - th, 24);
    [this.kit("a"), this.kit("b")].forEach((v, i) => {
      const dx = this.X(v) - x, a = lean * Math.PI / 180, r = this.#riders[i]!;
      this.pose(r, x + dx * Math.cos(a) + (th + p * 0.44) * Math.sin(a), y + dx * Math.sin(a) - (th + p * 0.44) * Math.cos(a), `rotate(${lean}deg)`);
    });
    // Sous chaque passager, sa graduation.
    if (this.fly === null) this.ground.innerHTML += [this.kit("a"), this.kit("b")].map((v) => `<path d="M${this.X(v)} ${y - 2}l-11 -${th + 6}h22Z" fill="${INK}"/>`).join("");
  }
}

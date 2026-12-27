import type { SkinOf } from "../../schemas/scenes.ts";
import { clamp } from "../dom.ts";
import type { Deps } from "./base.ts";
import { GOOD, INK, ink, line, text } from "./draw.ts";
import { Track, nice } from "./track.ts";

/** Temps pour dresser la planche la plus longue. */
const FULL_SEC = 3.4;

/** Tant qu'on appuie, la planche pousse ; dès qu'on lâche, elle bascule et sert de pont. L'autre rive est dans la brume. */
export class Bridge extends Track {
  #hero: HTMLElement;
  #skin: SkinOf<"bridge">;
  #on = false;
  #step = 0;

  constructor(d: Deps) {
    super(d, "bridge");
    this.#skin = d.skin as SkinOf<"bridge">;
    this.#hero = this.prop(this.#skin.hero, "lead");
    this.flySec = 0.85;
    this.follow({ down: () => { this.#on = !this.busy; }, up: () => this.#stop() });
    this.el.addEventListener("pointercancel", () => { this.#on = false; });
  }
  #stop(): void { if (!this.#on) return; this.#on = false; const { min, max } = this.axis; if ((this.value - min) / (max - min) > 0.02) this.release(); }
  protected live(dt: number): void {
    if (!this.#on) return;
    const { min, max } = this.axis;
    this.set(this.value + dt * (max - min) / FULL_SEC);
  }
  /** Pixels pour une unité : la même échelle debout et couchée. */
  get #u() { const { min, max } = this.axis; return Math.min(this.hgt * 0.6, this.w * 0.62) / (max - min); }
  protected launched(): void { this.d.cue("creak"); }
  protected landed(): void { this.d.cue(this.hit ? "box_land" : "collapse"); }
  protected arrange(): void { this.#hero.style.setProperty("--p", `${Math.min(this.hgt * 0.22, this.w * 0.15)}px`); this.paint(); }
  protected settling(dt: number): void { if (this.fly !== null && !this.hit) { this.#step += dt; this.paint(); } }
  protected paint(): void {
    if (!this.w) return;
    const u = this.#u, x0 = this.w * 0.24, y0 = this.hgt * 0.76, { min, max, tick } = this.axis, len = (this.value - min) * u, major = this.kit("major"), fs = this.fs, s = this.#skin, unit = this.d.view.unit;
    const k = this.fly, turn = k === null ? 0 : clamp(k / 0.42, 0, 1) ** 2 * 90, walk = k === null ? 0 : clamp((k - 0.45) / 0.55, 0, 1), far = x0 + (this.goal - min) * u, half = this.tol * u, shown = k !== null || this.truth !== null;
    let out = `<rect x="0" y="${y0 + 40}" width="${this.w}" height="${this.hgt}" fill="${s.gulf}"/><path d="M0 ${y0}H${x0}V${this.hgt}H0Z" fill="${s.cliff}" ${ink(6)}/><path d="M4 ${y0 + 8}H${x0 - 4}" stroke="#fff" stroke-width="7" opacity=".4"/>`;
    if (shown) out += `<path d="M${far - half} ${y0}H${far + half}V${this.hgt}H${far - half}Z" fill="${s.cliff}" ${ink(6)}/>`;
    else for (let i = 0; i < 7; i++) out += `<ellipse cx="${x0 + (this.w - x0) * (0.12 + i * 0.15)}" cy="${y0 + 26 + (i % 2) * 26}" rx="${this.w * 0.12}" ry="${this.hgt * 0.13}" fill="#fff" opacity=".85"/>`;
    // La règle de la planche, debout sur le bord.
    if (k === null) for (let i = 0, n = Math.round((max - min) / tick); i <= n; i++) {
      const v = i * tick, main = Math.abs(v / major - Math.round(v / major)) < 1e-6;
      if (!main && !this.d.view.guides) continue;
      out += line(x0 - 20 - (main ? 10 : 0), y0 - v * u, x0 - 14, y0 - v * u, main ? 6 : 3.5);
      if (main && i) out += text(x0 - 38, y0 - v * u, nice(Math.round(v * 1000) / 1000) + (i === n && unit ? ` ${unit}` : ""), fs, "end");
    }
    const joints = Array.from({ length: Math.floor((this.value - min) / major + 1e-6) }, (_, i) => line(x0 - 7, y0 - (i + 1) * major * u, x0 + 7, y0 - (i + 1) * major * u, 4)).join("");
    out += `<g transform="rotate(${turn} ${x0} ${y0})">${len > 1 ? this.plank(x0 - 8, y0 - len, 16, len, s.wood) + joints : ""}</g>`;
    if (this.truth !== null) out += line(x0, y0 - 22, far, y0 - 22, 7, GOOD) + line(x0, y0 - 34, x0, y0 - 10, 7, GOOD) + line(far, y0 - 34, far, y0 - 10, 7, GOOD) + text((x0 + far) / 2, y0 - 26 - fs, nice(this.truth) + (unit ? ` ${unit}` : ""), fs * 1.3, "middle", GOOD, `stroke="#fff" stroke-width="7" paint-order="stroke"`);
    this.ground.innerHTML = out;
    const p = Math.min(this.hgt * 0.22, this.w * 0.15), end = this.hit ? far : x0 + len, x = x0 * 0.45 + (end - x0 * 0.45) * walk;
    this.pose(this.#hero, x, y0 - p * 0.46 - 8 * +(walk > 0) + (this.hit ? 0 : Math.min(1, this.#step * 2.4) ** 2 * this.hgt * 0.5), this.hit ? "" : `rotate(${Math.min(1, this.#step * 2.4) * 200}deg)`);
  }
  key(key: string): boolean { if (this.busy || (key !== " " && key !== "Enter")) return false; if (this.#on) this.#stop(); else { this.#on = true; this.begin(); } return true; }
}

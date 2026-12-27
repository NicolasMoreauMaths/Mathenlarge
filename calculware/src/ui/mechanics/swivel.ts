import type { SkinOf } from "../../schemas/scenes.ts";
import type { Spot } from "./arena.ts";
import type { Deps } from "./base.ts";
import { GOOD, INK, ink, line } from "./draw.ts";
import { Track } from "./track.ts";

/** Rotation : on attrape la figure et on la fait tourner autour de son centre, dans un sens ou dans l'autre. */
export class Swivel extends Track {
  #skin: SkinOf<"swivel">;
  #hero: HTMLElement;
  #ghost: HTMLElement;
  #last: number | null = null;
  /** Angle vraiment tourné : négatif en sens anti-horaire. La réponse, elle, est la position finale. */
  #turned = 0;

  constructor(d: Deps) {
    // Dans un miroir, le sens horaire s'inverse : ce geste garde toujours la vue normale.
    super({ ...d, view: { ...d.view, mirror: false } }, "swivel");
    this.#skin = d.skin as SkinOf<"swivel">;
    this.value = 0;
    this.#ghost = this.prop(this.#skin.hero, "rider ghost");
    this.#hero = this.prop(this.#skin.hero, "rider");
    this.flySec = 0.35;
    this.follow({
      down: (p) => { this.#last = this.#angle(p); },
      move: (p, held) => { if (!held || this.#last === null || this.busy) return; const a = this.#angle(p); let by = a - this.#last; if (by > 180) by -= 360; else if (by < -180) by += 360; this.#last = a; this.#spin(by); },
      up: () => { this.#last = null; if (Math.abs(this.#turned) > this.tol) this.release(); },
    });
  }
  #spin(by: number): void { this.#turned = Math.max(-360, Math.min(360, this.#turned + by)); this.set((this.#turned % 360 + 360) % 360); }
  get #c(): Spot { return { x: this.w / 2, y: this.hgt / 2 }; }
  get #r(): number { return Math.min(this.hgt, this.w) * 0.33; }
  /** Degrés depuis le haut, dans le sens des aiguilles d'une montre. */
  #angle(p: Spot): number { const c = this.#c; return Math.atan2(p.x - c.x, c.y - p.y) * 180 / Math.PI; }
  protected landed(): void { this.d.cue(this.hit ? "even" : "box_land"); }
  protected arrange(): void { for (const e of [this.#hero, this.#ghost]) e.style.setProperty("--p", `${this.#r * 0.72}px`); this.paint(); }
  protected paint(): void {
    if (!this.w) return;
    const { x, y } = this.#c, r = this.#r, s = this.#skin, tick = this.axis.tick, v = this.#turned, at = (a: number, k: number) => ({ x: x + Math.sin(a * Math.PI / 180) * r * k, y: y - Math.cos(a * Math.PI / 180) * r * k });
    let out = `<circle cx="${x}" cy="${y}" r="${r * 1.42}" fill="${s.ground}" ${ink(6)}/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${INK}" stroke-width="4" stroke-dasharray="5 13" opacity=".5"/>`;
    if (this.d.view.guides) for (let a = 0; a < 360; a += tick) { const p = at(a, 1.42), q = at(a, a % 90 ? 1.33 : 1.25); out += line(p.x, p.y, q.x, q.y, a % 90 ? 4 : 7); }
    const arc = (to: number, k: number, color: string, w: number) => { if (Math.abs(to) < 3) return ""; const a = at(0, k), b = at(to, k); return `<path d="M${a.x} ${a.y}A${r * k} ${r * k} 0 ${Math.abs(to) > 180 ? 1 : 0} ${to > 0 ? 1 : 0} ${b.x} ${b.y}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`; };
    out += arc(v, 0.5, s.trail, 11);
    if (this.truth !== null) { const p = at(this.truth, 1), q = at(this.truth, 1.42); out += arc(this.kit("turn"), 0.36, GOOD, 11) + line(x, y, q.x, q.y, 6, GOOD, 'stroke-dasharray="4 12"') + `<circle cx="${p.x}" cy="${p.y}" r="${r * 0.4}" fill="#8CEBB4" fill-opacity=".7" stroke="${GOOD}" stroke-width="7"/>`; }
    const h = at(v, 1);
    out += line(x, y, h.x, h.y, 5) + `<circle cx="${x}" cy="${y}" r="10" fill="#E5203A" ${ink(5)}/>`;
    this.ground.innerHTML = out;
    const g = at(0, 1);
    this.pose(this.#ghost, g.x, g.y);
    this.pose(this.#hero, h.x, h.y, `rotate(${v}deg)`);
  }
  key(key: string): boolean {
    if (this.busy) return false;
    const by = { ArrowRight: 5, ArrowLeft: -5, ArrowDown: 5, ArrowUp: -5 }[key];
    if (by) { this.begin(); this.#spin(by); return true; }
    if ((key === "Enter" || key === " ") && Math.abs(this.#turned) > this.tol) { this.release(); return true; }
    return false;
  }
}

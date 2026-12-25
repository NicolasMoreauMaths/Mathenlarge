import type { SkinOf } from "../../schemas/scenes.ts";
import { place } from "../art.ts";
import { clamp } from "../dom.ts";
import { ValueMechanic } from "./base.ts";
import type { Deps } from "./base.ts";
import { GOOD, INK, grip, ink, line, text, tickMark } from "./draw.ts";

const RAD = Math.PI / 180;
/** Largeur du cran de départ d'un disque, en degrés de chaque côté. */
const NOTCH = 16;

/** Un angle à ouvrir : rapporteur (depuis la droite, vers le haut) ou disque (depuis le haut), ou horloge (de 0 à 60 minutes). */
export class AngleDial extends ValueMechanic {
  #skin: SkinOf<"angle_dial">;
  constructor(d: Deps) { super(d, "angle-dial"); this.#skin = d.skin as SkinOf<"angle_dial">; }

  get #round() { return this.#skin.form !== "protractor"; }
  /** Valeur → degrés : une horloge fait son tour en 60 minutes. */
  #deg(v: number) { return this.#skin.form === "clock" ? v * 360 / this.axis.max : v; }
  #geo() {
    const half = this.#skin.form !== "clock" && this.axis.max <= 180;
    const r = half ? Math.min(this.w / 2 - 66, this.hgt - 92) : Math.min(this.w, this.hgt) / 2 - 52;
    return { half, r: Math.max(60, r), cx: this.w / 2, cy: half ? this.hgt / 2 + r / 2 : this.hgt / 2 };
  }
  /** Direction d'une valeur, en degrés de l'écran (sens des aiguilles d'une montre depuis la droite). */
  #dir(v: number) { return this.#round ? this.#deg(v) - 90 : -v; }
  #at(v: number, r: number) { const { cx, cy } = this.#geo(), a = this.#dir(v) * RAD; return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as const; }

  protected valueAt(x: number, y: number): number {
    const { cx, cy, half } = this.#geo(), { max } = this.axis;
    let a = Math.atan2(y - cy, x - cx) / RAD;
    a = this.#round ? (a + 90 + 360) % 360 : (360 - a) % 360;
    if (half) return a > 270 ? 0 : Math.min(a, 180);
    // Tour complet : l'aiguille suit le doigt des deux côtés. Un cran autour du départ évite
    // de passer de 0° à 360° au moindre tremblement.
    const now = this.#deg(this.value), gap = Math.abs(a - now), full = 360 / max;
    if (gap > 180 && Math.min(a, 360 - a) < NOTCH) return this.value > max / 2 ? max : 0;
    return this.#skin.form === "clock" ? a / full : a;
  }
  protected released(): void { this.d.cue("piece_drop"); }

  #sector(v: number, r: number, fill: string, extra = ""): string {
    const { cx, cy } = this.#geo();
    if (this.#deg(v) >= 359.9) return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" ${extra}/>`;
    const [x0, y0] = this.#at(0, r), [x1, y1] = this.#at(v, r);
    return `<path d="M${cx} ${cy}L${x0} ${y0}A${r} ${r} 0 ${this.#deg(v) > 180 ? 1 : 0} ${this.#round ? 1 : 0} ${x1} ${y1}Z" fill="${fill}" ${extra}/>`;
  }

  protected draw(): string {
    const { half, r, cx, cy } = this.#geo(), { max, tick } = this.axis, s = this.#skin, pie = s.form === "pie", disc = s.form === "disc" || pie, clock = s.form === "clock", v = this.value;
    const plate = half ? `<path d="M${cx - r - 14} ${cy + 16}V${cy}A${r + 14} ${r + 14} 0 0 1 ${cx + r + 14} ${cy}V${cy + 16}Z" fill="#fff" ${ink(5)}/>` : `<circle cx="${cx}" cy="${cy}" r="${r + 14}" fill="${pie ? "#D98E3A" : disc ? "#8FCBFF" : "#fff"}" ${ink(5)}/>`;
    let out = `<g transform="translate(6 7)" opacity=".9">${plate.replace(/fill="[^"]*"/, `fill="${INK}"`)}</g>${plate}`;
    // La tarte : une croûte dentelée, la crème, et des fraises qui restent dans leur coin.
    if (pie) out += Array.from({ length: 28 }, (_, i) => { const [x, y] = this.#at((i / 28) * max, r + 10); return `<circle cx="${x}" cy="${y}" r="${r * 0.075}" fill="#E9A85B" ${ink(3)}/>`; }).join("") + `<circle cx="${cx}" cy="${cy}" r="${r * 0.93}" fill="#FFE7B0" ${ink(4)}/>` + Array.from({ length: 9 }, (_, i) => { const [x, y] = this.#at((i / 9) * max + 20, r * (i % 2 ? 0.42 : 0.7)); return place("fraise", x, y, r * 0.24); }).join("");
    else if (disc) out += place("nuage", cx + r * 0.45, cy + r * 0.45, r * 0.5) + place("nuage", cx - r * 0.5, cy + r * 0.1, r * 0.42);
    out += this.#sector(v, disc ? r + 12 : r * 0.62, s.fill, ink(4)) + (disc && !pie && v > 25 ? place(s.tool, ...this.#at(v / 2, r * 0.58), clamp(r * 0.5, 30, 96)) : "");
    if (clock) {
      const fs = clamp(r * 0.13, 14, 30);
      for (let m = 0; m < max; m++) out += line(...this.#at(m, r + 8), ...this.#at(m, r - (m % 5 ? 0 : 12)), m % 5 ? 2.5 : 5);
      if (this.d.view.guides) for (let g = 0; g < max; g += tick) { const [tx, ty] = this.#at(g, r - 18 - fs * 0.7); out += text(tx, ty, String(g), fs); }
    } else if (this.d.view.guides) {
      const fs = clamp(r * 0.105, 13, 24);
      for (let g = 0; g <= max && !(g === max && max === 360); g += tick) {
        const big = disc || tick >= 30 || g % 30 === 0;
        out += line(...this.#at(g, r + 11), ...this.#at(g, r - (big ? 9 : 1)), big ? 4 : 3);
        if (!disc && big) { const [tx, ty] = this.#at(g, r - 14 - fs * 0.75); out += text(tx, g % 180 ? ty : ty - fs * 0.85, `${g}°`, fs); }
      }
    }
    if (half && this.d.view.guides && this.d.view.microgame.visual_guides.includes("angle-droit")) out += line(cx, cy, cx, cy - r + 44, 3, INK, 'stroke-dasharray="3 9" opacity=".5"') + `<path d="M${cx + 20} ${cy}V${cy - 20}H${cx}" fill="none" ${ink(3)} opacity=".5"/>`;
    if (this.truth !== null) { out += this.#sector(this.truth, disc ? r + 12 : r * 0.62, GOOD, 'opacity=".28"') + line(cx, cy, ...this.#at(this.truth, r), 8, GOOD, 'class="truth"') + tickMark(...this.#at(this.truth, r + 4), 38); }
    out += line(cx, cy, ...this.#at(0, r + 8), 7) + line(cx, cy, ...this.#at(v, r + 8), 7) + `<circle cx="${cx}" cy="${cy}" r="10" fill="${INK}"/>`;
    const [gx, gy] = this.#at(v, r + 16), [px, py] = this.#at(v, r * 0.5);
    if (s.form === "protractor") out += `<g transform="translate(${px} ${py}) rotate(${this.#dir(v) + (v > 90 && v < 270 ? 180 : 0)}) translate(0 -14)">${place(s.tool, 0, 0, clamp(r * 0.36, 44, 90))}</g>`;
    return out + `<g transform="translate(${gx} ${gy}) rotate(${this.#dir(v) + 90})">${grip(0, 0, 27, "turn")}</g>`;
  }
}

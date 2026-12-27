import type { SkinOf } from "../../schemas/scenes.ts";
import type { Spot } from "./arena.ts";
import type { Deps } from "./base.ts";
import { GOOD, INK, ink, text, tickMark } from "./draw.ts";
import { Track, nice } from "./track.ts";

/** Temps d'un tour complet, et temps d'arrêt après lequel on s'installe. */
const FULL_SEC = 4.6, STILL_SEC = 0.5;

/** On court autour d'un terrain tant qu'on appuie : il faut s'arrêter après la bonne longueur, ou le bon angle. */
export class Lap extends Track {
  #hero: HTMLElement;
  #skin: SkinOf<"lap">;
  #on = false;
  #still = 0;

  constructor(d: Deps) {
    super(d, "lap");
    this.#skin = d.skin as SkinOf<"lap">;
    this.#hero = this.prop(this.#skin.hero, "lead");
    this.follow({ down: () => { this.#on = true; }, up: () => { this.#on = false; } });
    this.el.addEventListener("pointercancel", () => { this.#on = false; });
  }
  get #round() { return this.d.view.kit.form === "circle"; }
  /** Le circuit : un cercle, ou un rectangle à la bonne échelle. */
  get #box() {
    const sx = this.#round ? 1 : this.kit("width"), sy = this.#round ? 1 : this.kit("height"), k = Math.min(this.w * 0.64 / sx, this.hgt * 0.6 / sy), w = sx * k, h = sy * k;
    return { x: (this.w - w) / 2, y: (this.hgt - h) / 2, w, h, k };
  }
  #at(v: number): Spot {
    const b = this.#box, { max } = this.axis;
    if (this.#round) { const a = v / max * 2 * Math.PI - Math.PI / 2; return { x: this.w / 2 + Math.cos(a) * b.w / 2, y: this.hgt / 2 + Math.sin(a) * b.h / 2 }; }
    // Dans le sens des aiguilles d'une montre, en partant du coin en haut à gauche. Un tour compte tous les côtés.
    let far = v / max * (2 * b.w + 2 * b.h);
    if (far <= b.w) return { x: b.x + far, y: b.y };
    if ((far -= b.w) <= b.h) return { x: b.x + b.w, y: b.y + far };
    if ((far -= b.h) <= b.w) return { x: b.x + b.w - far, y: b.y + b.h };
    return { x: b.x, y: b.y + b.h - Math.min(b.h, far - b.w) };
  }
  protected live(dt: number): void {
    const { min, max } = this.axis;
    if (this.#on) { this.#still = 0; this.set(this.value + dt * (max - min) / FULL_SEC); } else if (this.touched && (this.value - min) / (max - min) > 0.02 && (this.#still += dt) >= STILL_SEC) { this.d.cue("piece_drop"); this.locked = true; this.d.answer({ kind: "value", value: this.value }); }
  }
  protected arrange(): void { this.#hero.style.setProperty("--p", `${Math.min(this.hgt * 0.23, this.w * 0.15)}px`); this.paint(); }
  #trail(v: number, color: string, w: number): string { const n = Math.max(2, Math.ceil(v / this.axis.max * 80)); return `<path d="M${Array.from({ length: n + 1 }, (_, i) => { const p = this.#at(v * i / n); return `${p.x.toFixed(1)} ${p.y.toFixed(1)}`; }).join("L")}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`; }
  protected paint(): void {
    if (!this.w) return;
    const b = this.#box, road = Math.min(46, this.hgt * 0.13), { max, tick } = this.axis, s = this.#skin, fs = this.fs * 1.15, unit = this.d.view.unit ? ` ${this.d.view.unit}` : "";
    const shape = this.#round ? `<circle cx="${this.w / 2}" cy="${this.hgt / 2}" r="${b.w / 2}"` : `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="4"`;
    let out = `${shape} fill="${s.field}" ${ink(road + 11)}/>${shape} fill="none" stroke="${s.road}" stroke-width="${road}" stroke-linejoin="round"/>`;
    if (this.value > this.axis.min) out += this.#trail(this.value, "#FFD23F", road * 0.42);
    // Des bornes le long de la route : on peut compter.
    if (this.d.view.guides) for (let v = 0; v < max - 1e-9; v += tick) { const p = this.#at(v); out += `<circle cx="${p.x}" cy="${p.y}" r="${road * 0.13}" fill="#fff" ${ink(3)}/>`; }
    if (!this.#round) out += text(b.h - 2 * road < fs * 4 ? b.x + b.w * 0.36 : this.w / 2, b.y + road + fs * 0.5, nice(this.kit("width")) + unit, fs, "middle", INK) + text(b.x + b.w - road * 0.8, this.hgt / 2, nice(this.kit("height")) + unit, fs, "end", INK);
    else out += `<path d="M${this.w / 2} ${this.hgt / 2}V${this.hgt / 2 - b.h / 2}" stroke="${INK}" stroke-width="4" stroke-dasharray="4 10" stroke-linecap="round"/>`;
    const o = this.#at(0);
    // Le départ, et le sens de la course.
    out += `<g transform="translate(${o.x} ${o.y})"><path d="M0 ${-road * 0.7}V${road * 0.7}" stroke="#fff" stroke-width="11"/><path d="M0 ${-road * 0.7}V${road * 0.7}" stroke="${INK}" stroke-width="11" stroke-dasharray="8 8"/></g><path transform="translate(${o.x + road * 1.1} ${o.y + (this.#round ? road * 0.12 : 0)})" d="M-9 -11L7 0L-9 11" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
    if (this.truth !== null) { const p = this.#at(this.truth); out += this.#trail(this.truth, GOOD, road * 0.3) + `<circle cx="${p.x}" cy="${p.y}" r="${road * 0.5}" fill="${GOOD}" ${ink(5)}/>` + tickMark(p.x, p.y, road * 0.9); }
    this.ground.innerHTML = out;
    const p = this.#at(this.value);
    this.pose(this.#hero, p.x, p.y - road * 0.3, this.#on ? `rotate(${Math.sin(this.value / max * 90) * 7}deg)` : "");
  }
  key(key: string): boolean { if (this.busy || (key !== " " && key !== "Enter" && key !== "ArrowRight")) return false; this.#on = !this.#on; return true; }
}

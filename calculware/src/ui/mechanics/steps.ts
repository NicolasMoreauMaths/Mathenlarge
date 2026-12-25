import { formatNumber } from "../../engine/math/quantity.ts";
import type { SkinOf } from "../../schemas/scenes.ts";
import { h, replay } from "../dom.ts";
import type { Deps } from "./base.ts";
import { Composer } from "./dials.ts";
import { GOOD, INK, ink, line, text } from "./draw.ts";

const nice = (v: number) => formatNumber(v).replace("-", "−");

/** Une droite graduée et de grands boutons : on avance par bonds jusqu'à la réponse. */
export class Steps extends Composer {
  #sheet = this.sheet();
  #hero: HTMLElement;
  #x = 0;
  #hops: { from: number; to: number }[] = [];
  #buttons: HTMLButtonElement[];
  #color: string;

  constructor(d: Deps) {
    super(d, "steps", "gesture.steps_ok");
    const skin = d.skin as SkinOf<"steps">, { jumps, from } = d.view.track!;
    this.#color = skin.ground;
    this.value = this.#x = from;
    this.#hero = this.prop(skin.hero, "lead");
    this.#buttons = jumps.map((j, i) => this.button(`${j > 0 ? "+" : "−"}${Math.abs(j)}`, `jump ${j > 0 ? "plus" : "minus"}`, () => this.#jump(j)));
    this.#buttons.forEach((b, i) => b.append(h("kbd", {}, String(i + 1))));
    this.el.append(this.screen, h("div", { class: "jumps" }, ...this.#buttons, this.ok));
    this.show();
  }
  #jump(j: number): void {
    const { min, max } = this.d.view.track!, to = this.value + j;
    if (this.locked) return;
    if (to < min || to > max) { replay(this.el, "nope"); return; }
    this.#hops.push({ from: this.value, to });
    this.d.cue("bounce");
    replay(this.#hero.firstElementChild!, "leap");
    this.set(to);
  }
  get #range() { return this.d.view.track!; }
  #at(v: number): number { const { min, max } = this.#range; return this.w * (0.06 + 0.88 * (v - min) / (max - min)); }
  protected arrange(): void { this.#hero.style.setProperty("--p", `${Math.min(this.hgt * 0.26, this.w * 0.16)}px`); this.#draw(); }
  tick(dt: number): void { this.#x += (this.value - this.#x) * Math.min(1, dt * 16); this.#draw(); }
  #draw(): void {
    if (!this.w) return;
    const { min, max, from } = this.#range, y = this.hgt * 0.56, span = max - min, big = span > 60 ? 20 : span > 24 ? 10 : span > 12 ? 5 : 2, small = span > 60 ? 5 : 1, fs = Math.max(14, Math.min(this.hgt * 0.065, this.w * 0.045));
    let out = `<path d="M0 ${y}H${this.w}V${this.hgt}H0Z" fill="${this.#color}"/>${line(0, y, this.w, y, 7)}`;
    for (let v = Math.ceil(min / small) * small; v <= max; v += small) { const main = v % big === 0; if (!main && !this.d.view.guides) continue; out += line(this.#at(v), y, this.#at(v), y + (main ? 20 : 11), main ? 6 : 3); if (main) out += text(this.#at(v), y + 20 + fs * 0.8, nice(v), fs, "middle", "#fff", `stroke="${INK}" stroke-width="6" paint-order="stroke" stroke-linejoin="round"`); }
    for (const p of this.#hops.slice(-6)) { const a = this.#at(p.from), b = this.#at(p.to), up = Math.min(this.hgt * 0.24, 16 + Math.abs(b - a) * 0.45); out += `<path d="M${a} ${y}Q${(a + b) / 2} ${y - up * 1.6} ${b} ${y}" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="3 11" stroke-linecap="round"/>`; }
    out += `<circle cx="${this.#at(from)}" cy="${y}" r="9" fill="#FFD23F" ${ink(4)}/>`;
    if (this.truth !== null) out += `<circle cx="${this.#at(this.truth)}" cy="${y}" r="15" fill="${GOOD}" ${ink(5)}/>`;
    this.#sheet.innerHTML = out;
    this.pose(this.#hero, this.#at(this.#x), y - parseFloat(this.#hero.style.getPropertyValue("--p")) * 0.46);
  }
  reveal(): void { super.reveal(); this.#draw(); }
  key(key: string): boolean {
    if (this.locked) return false;
    if (key === "Enter") { this.submit(); return true; }
    const { jumps } = this.#range, ups = [...jumps].sort((a, b) => a - b), n = Number(key) - 1;
    const j = key === "ArrowRight" ? ups.find((x) => x > 0) : key === "ArrowLeft" ? ups.findLast((x) => x < 0) : key === "ArrowUp" ? ups.at(-1) : key === "ArrowDown" ? ups[0]! < 0 ? ups[0] : undefined : jumps[n];
    if (j === undefined) return false;
    this.begin(); this.#jump(j);
    return true;
  }
}

import type { SkinOf } from "../../schemas/scenes.ts";
import { icon } from "../art.ts";
import { h, replay } from "../dom.ts";
import { Mechanic } from "./base.ts";
import type { Deps } from "./base.ts";
import { longest, plate, truths } from "./sign.ts";

/** Étiquettes par seconde, à la vitesse 1. */
const PER_SEC = 1.45;

/** Un rouleau qui tourne : on l'arrête quand la bonne réponse passe dans le cadre. */
export class Stop extends Mechanic {
  #strip: HTMLElement[];
  #n: number;
  #at = -0.45;
  #reel = h("div", { class: "reel" });
  #lever: HTMLElement;

  constructor(d: Deps) {
    super(d, "stop");
    const skin = d.skin as SkinOf<"stop">;
    this.el.style.setProperty("--tint", skin.tint);
    this.el.style.setProperty("--len", String(longest(d.view.choices)));
    this.#n = d.view.choices.length;
    // Deux tours complets d'étiquettes : le rouleau n'a jamais de trou.
    this.#strip = [...d.view.choices, ...d.view.choices].map((label) => h("div", { class: "facet", "data-label": label }, icon(skin.card), plate(label)));
    this.#reel.append(...this.#strip, h("i", { class: "frame" }));
    this.#lever = h("div", { class: "stop-btn" }, d.t("gesture.stop_button"));
    this.el.append(this.#reel, this.#lever);
    this.el.addEventListener("pointerdown", () => this.#stop());
  }
  get #flat() { return this.w > this.hgt * 1.25; }
  protected layout(): void { this.el.classList.toggle("flat", this.#flat); this.#place(); }
  #place(): void {
    const { offsetWidth: w, offsetHeight: hgt } = this.#reel, size = this.#flat ? Math.min(w / 2.6, 330) : hgt / 2.6, len = this.#strip.length;
    this.el.style.setProperty("--facet", `${size}px`);
    this.#strip.forEach((el, k) => {
      const off = ((((k - this.#at) % len) + len + len / 2) % len) - len / 2, px = off * size;
      el.style.transform = this.#flat ? `translate(${w / 2 + px}px, ${hgt / 2}px) translate(-50%, -50%)` : `translate(${w / 2}px, ${hgt / 2 + px}px) translate(-50%, -50%)`;
      el.style.opacity = String(Math.abs(off) > 2 ? 0 : 1 - Math.min(0.45, Math.abs(off) * 0.35));
    });
  }
  #heard = 0;
  tick(dt: number): void {
    if (this.locked || !this.w) return;
    this.#at += dt * PER_SEC * this.d.view.speed;
    if (Math.round(this.#at) !== this.#heard) { this.#heard = Math.round(this.#at); this.d.cue("slider_move"); }
    this.#place();
  }
  #stop(): void {
    if (this.locked) return;
    this.#at = Math.round(this.#at);
    this.#place();
    replay(this.#lever, "pressed");
    this.d.cue("piece_drop");
    this.d.answer({ kind: "labels", labels: [this.d.view.choices[((this.#at % this.#n) + this.#n) % this.#n]!] });
  }
  reveal(): void {
    const i = this.d.view.choices.indexOf(truths(this.d)[0]!);
    if (i >= 0) this.#at = i;
    this.el.classList.add("solved");
    this.#place();
  }
  key(key: string): boolean { if (this.locked || (key !== " " && key !== "Enter")) return false; this.#stop(); return true; }
}

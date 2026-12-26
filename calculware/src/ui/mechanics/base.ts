// Ce qu'ont en commun tous les gestes.

import type { Answer } from "../../engine/judge.ts";
import type { Solution } from "../../engine/math/solve.ts";
import type { RoundView } from "../../engine/round-view.ts";
import type { Cue } from "../../schemas/audio.ts";
import type { Skin } from "../../schemas/scenes.ts";
import { clamp, h } from "../dom.ts";
import { spot } from "./sign.ts";

export type Deps = {
  view: RoundView;
  params: Record<string, unknown>;
  skin: Skin;
  solution: Solution;
  t: (key: string, holes?: Record<string, unknown>) => string;
  cue: (cue: Cue) => void;
  /** Geste en cours : jugé seulement si le temps s'arrête. */
  draft: (a: Answer) => void;
  answer: (a: Answer) => void;
};

export abstract class Mechanic {
  readonly el: HTMLElement;
  protected d: Deps;
  protected w = 0;
  protected hgt = 0;
  protected locked = false;
  #watch: ResizeObserver;

  constructor(d: Deps, cls: string) {
    this.d = d;
    this.el = h("div", { class: `mech ${cls}` });
    this.#watch = new ResizeObserver(() => this.measure());
    this.#watch.observe(this.el);
  }
  /** À appeler une fois l'élément dans la page. */
  measure(): void {
    const { clientWidth: w, clientHeight: hgt } = this.el;
    if (!w || !hgt || (w === this.w && hgt === this.hgt)) return;
    this.w = w; this.hgt = hgt;
    this.layout();
  }
  protected abstract layout(): void;
  /** Montre la bonne réponse sur l'instrument. */
  abstract reveal(): void;
  /** Le temps passe (jamais pendant la pause) : pour ce qui bouge tout seul. */
  tick(_dt: number): void {}
  /** Pareil une fois la réponse donnée : ce qui tombe finit de tomber. */
  after(_dt: number): void {}
  /** L'appareil penche, de −1 (à gauche) à 1 (à droite), et de −1 (vers nous) à 1 (vers le fond). Seuls les gestes qui se penchent s'en servent. */
  tilt(_side: number, _forth: number): void {}
  /** L'appareil a été secoué. Vrai si ce geste s'en sert. */
  shake(): boolean { return false; }
  /** Touche du clavier ; renvoie vrai si elle a servi. */
  key(_key: string): boolean { return false; }
  lock(): void { this.locked = true; this.el.classList.add("locked"); }
  destroy(): void { this.#watch.disconnect(); }
}

/** Geste à viser : une valeur sur un axe. On glisse n'importe où, on lâche pour valider. */
export abstract class ValueMechanic extends Mechanic {
  protected value: number;
  protected truth: number | null = null;
  protected svg: SVGSVGElement;
  protected touched = false;
  #lastTick = 0;

  constructor(d: Deps, cls: string) {
    super(d, `aim ${cls}`);
    this.value = d.view.axis!.start;
    this.svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    this.svg.setAttribute("aria-hidden", "true");
    this.el.append(this.svg);
    this.el.tabIndex = 0;
    this.el.setAttribute("role", "slider");
    this.el.setAttribute("aria-label", d.view.prompt);
    this.el.setAttribute("aria-valuemin", String(this.axis.min));
    this.el.setAttribute("aria-valuemax", String(this.axis.max));
    let pointer: number | null = null;
    this.el.addEventListener("pointerdown", (e) => {
      if (this.locked || pointer !== null) return;
      pointer = e.pointerId;
      this.el.setPointerCapture(e.pointerId);
      this.el.classList.add("holding");
      this.#follow(e);
    });
    this.el.addEventListener("pointermove", (e) => { if (e.pointerId === pointer && !this.locked) this.#follow(e); });
    this.el.addEventListener("pointerup", (e) => { if (e.pointerId === pointer) { pointer = null; this.el.classList.remove("holding"); this.submit(); } });
    this.el.addEventListener("pointercancel", () => { pointer = null; this.el.classList.remove("holding"); });
  }
  protected get axis() { return this.d.view.axis!; }
  /** Position du doigt (dans l'instrument) → valeur de l'axe. */
  protected abstract valueAt(x: number, y: number): number;
  protected abstract draw(): string;
  protected released(): void {}

  #follow(e: PointerEvent): void {
    const p = spot(this.el, e);
    this.set(this.valueAt(p.x, p.y));
  }
  protected set(v: number): void {
    const { min, max, tick } = this.axis;
    this.value = clamp(v, min, max);
    this.touched = true;
    const n = Math.floor((this.value - min) / tick * 2);
    if (n !== this.#lastTick) { this.#lastTick = n; this.d.cue("slider_move"); }
    this.d.draft({ kind: "value", value: this.value });
    this.render();
  }
  protected submit(): void {
    if (this.locked || !this.touched) return;
    this.released();
    this.d.answer({ kind: "value", value: this.value });
  }
  protected layout(): void { this.render(); }
  protected render(): void {
    if (!this.w) return;
    this.svg.setAttribute("viewBox", `0 0 ${this.w} ${this.hgt}`);
    this.svg.innerHTML = this.draw();
    this.el.setAttribute("aria-valuenow", String(Math.round(this.value * 100) / 100));
  }
  reveal(): void { if (this.d.solution.kind === "number") this.truth = this.d.solution.value;
    this.render(); }

  key(key: string): boolean {
    if (this.locked) return false;
    const { min, max } = this.axis, step = (max - min) / 100;
    const up = key === "ArrowRight" || key === "ArrowUp", down = key === "ArrowLeft" || key === "ArrowDown";
    if (up || down) { this.set(this.value + (up ? step : -step)); return true; }
    if (key === "Enter" || key === " ") { this.submit(); return true; }
    return false;
  }
  /** Graduations de l'axe, bornes comprises. */
  protected ticks(): number[] {
    const { min, max, tick } = this.axis, n = Math.round((max - min) / tick);
    return Array.from({ length: n + 1 }, (_, i) => min + i * tick);
  }
}

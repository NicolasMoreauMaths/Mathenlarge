import type { SkinOf } from "../../schemas/scenes.ts";
import { icon } from "../art.ts";
import { clamp, h, replay } from "../dom.ts";
import { Arena, SPACE } from "./arena.ts";
import type { Deps } from "./base.ts";
import { grade, truths } from "./sign.ts";

const FLAP_LEAD = 3.2, FLAP_GAP = 2;
/** Chute et coup d'aile, en hauteurs de cabinet. */
const FALL = 1.9, BEAT = 0.68;

/** Voler d'ouverture en ouverture : on bat des ailes pour monter, on se laisse tomber pour descendre. */
export class Flap extends Arena {
  #bird: HTMLElement;
  #poles: HTMLElement[] = [];
  #row: number;
  #time = 0;
  #y = 0.5;
  #v = 0;
  #flying = false;
  #next = 0;

  constructor(d: Deps) {
    const skin = d.skin as SkinOf<"flap">;
    super(d, "flap", null);
    this.el.style.setProperty("--pole", skin.pole);
    this.#row = (d.view.microgame.view as { row: number }).row;
    for (let i = 0; i < this.toks.length / this.#row; i++) { const p = h("div", { class: "pole", style: `--row:${this.#row}` }, ...Array.from({ length: this.#row + 1 }, () => h("i"))); this.#poles.push(p); this.stage.append(p); }
    this.#bird = h("div", { class: "actor bird" }, h("div", { class: "bird-in" }, icon(skin.bird)));
    this.stage.append(this.#bird);
    this.follow({ down: () => this.#beat() });
  }
  #beat(): void { this.#flying = true; this.#v = -BEAT; this.d.cue("slider_move"); replay(this.#bird.firstElementChild!, "beat"); }
  protected arrange(): void { this.resize(Math.min(this.hgt * 0.2, this.w * 0.16), this.w * 0.34); this.el.style.setProperty("--h", `${this.hgt}px`); this.#draw(); }
  #gateX(i: number): number { return this.w * 0.2 + (FLAP_LEAD + i * FLAP_GAP - this.#time) / FLAP_GAP * this.w * 0.56; }
  tick(dt: number): void {
    if (this.locked || !this.w) return;
    const t = dt * this.d.view.speed;
    this.#time += t;
    // Sans rien faire, l'oiseau finit par descendre : c'est aussi une réponse.
    if ((FLAP_LEAD - this.#time) / this.d.view.speed < 0.9) this.#flying = true;
    if (this.#flying) {
      // La pesanteur ne suit pas le tempo : le coup d'aile garde toujours la même portée.
      this.#v += FALL * dt; this.#y += this.#v * dt;
      if (this.#y > 0.93) { this.#y = 0.93; this.#v = 0; } if (this.#y < 0.06) { this.#y = 0.06; this.#v = Math.max(0, this.#v); }
    } else this.#y = 0.5 + Math.sin(this.#time * 5) * 0.03;
    if (this.#time >= FLAP_LEAD + this.#next * FLAP_GAP && this.#next < this.#poles.length) {
      const tok = this.toks[this.#next * this.#row + clamp(Math.floor(this.#y * this.#row), 0, this.#row - 1)]!;
      this.#next++;
      this.pick(tok);
    }
    this.#draw();
  }
  #draw(): void {
    this.toks.forEach((t) => { const g = Math.floor(t.i / this.#row); this.put(t, this.#gateX(g), this.hgt * (t.i % this.#row + 0.5) / this.#row); t.el.classList.toggle("now", g === this.#next); });
    this.#poles.forEach((p, i) => { this.pose(p, this.#gateX(i), this.hgt / 2); });
    this.pose(this.#bird, this.w * 0.2, this.#y * this.hgt, `rotate(${clamp(this.#v * 34, -24, 40)}deg)`);
  }
  /** Une colonne par passage, dans l'ordre du vol. */
  reveal(): void {
    const good = truths(this.d), n = this.#poles.length;
    this.el.classList.add("solved");
    this.resize(this.s, this.w / n);
    for (const t of this.toks) { this.put(t, this.w * (Math.floor(t.i / this.#row) + 0.5) / n, this.hgt * (t.i % this.#row + 0.5) / this.#row); grade(t.el.firstElementChild as HTMLElement, good.includes(t.label), this.picked.includes(t.label)); }
  }
  key(key: string): boolean { if (this.locked || !(SPACE.includes(key) || key === "ArrowUp")) return false; this.begin(); this.#beat(); return true; }
}

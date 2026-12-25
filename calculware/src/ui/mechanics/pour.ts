import { formatNumber } from "../../engine/math/quantity.ts";
import type { SkinOf } from "../../schemas/scenes.ts";
import { place } from "../art.ts";
import { clamp } from "../dom.ts";
import { Arena } from "./arena.ts";
import type { Spot } from "./arena.ts";
import type { Deps } from "./base.ts";
import { GOOD, INK, ink, line, rect, text, tickMark } from "./draw.ts";

/** Temps pour tout remplir, carafe penchée à fond. */
const FULL_SEC = 2.6, STILL_SEC = 0.45;

/** Pencher la carafe pour verser, la redresser pour s'arrêter. On ne reprend pas ce qui est versé. */
export class Pour extends Arena {
  #sheet = this.sheet();
  #jug: HTMLElement;
  #v: number;
  #tilt = 0;
  #lean = 0;
  #from: Spot | null = null;
  #hand = 0;
  #still = 0;
  #truth: number | null = null;
  #keys = false;
  #fill: string;
  #lastTick = 0;

  constructor(d: Deps) {
    super(d, "pour", null, { labels: [] });
    const skin = d.skin as SkinOf<"pour">;
    this.#fill = skin.fill;
    this.#v = d.view.axis!.min;
    this.#jug = this.prop(skin.jug, "jug");
    // Plus le doigt s'écarte de son point de départ, plus la carafe penche.
    this.follow({ down: (p) => { this.#from = p; }, move: (p, held) => { if (held && this.#from) this.#hand = clamp((this.#from.x - p.x + Math.max(0, p.y - this.#from.y)) / Math.min(170, this.w * 0.24), 0, 1); }, up: () => { this.#from = null; this.#hand = 0; } });
    window.addEventListener("keyup", this.#stop);
  }
  tilt(side: number): void { this.#lean = clamp(-(this.d.view.mirror ? -side : side) * 1.5, 0, 1); }
  tick(dt: number): void {
    if (this.locked || !this.w) return;
    const { min, max, tick } = this.d.view.axis!, want = Math.max(this.#hand, this.#lean, this.#keys ? 0.6 : 0);
    this.#tilt += (want - this.#tilt) * Math.min(1, dt * 13);
    const flow = Math.max(0, this.#tilt - 0.14) / 0.86;
    if (flow > 0.02) {
      this.begin();
      this.#v = Math.min(max, this.#v + dt * (max - min) / FULL_SEC * flow);
      this.d.draft({ kind: "value", value: this.#v });
      const n = Math.floor((this.#v - min) / tick * 2);
      if (n !== this.#lastTick) { this.#lastTick = n; this.d.cue("slider_move"); }
      this.#still = 0;
    } else if ((this.#v - min) / (max - min) > 0.02 && !this.#from && (this.#still += dt) >= STILL_SEC) { this.d.answer({ kind: "value", value: this.#v }); return; }
    this.#draw(flow);
  }
  protected arrange(): void { this.#jug.style.setProperty("--p", `${Math.min(this.hgt * 0.42, this.w * 0.26)}px`); this.#draw(0); }
  #draw(flow: number): void {
    const { min, max, tick } = this.d.view.axis!, gw = clamp(this.w * 0.2, 80, 170), gh = this.hgt * 0.7, gx = Math.max(this.w * 0.3 - gw / 2, clamp(this.hgt * 0.05, 14, 24) * 3.6), gy = this.hgt * 0.25, y = (v: number) => gy + gh * (1 - (v - min) / (max - min)), fs = clamp(this.hgt * 0.05, 14, 24), ly = y(this.#v), p = Math.min(this.hgt * 0.42, this.w * 0.26);
    const jx = gx + gw * 0.5 + p * 0.62, jy = this.hgt * 0.22, u = this.d.view.unit;
    let out = `<defs><clipPath id="pour"><path d="M${gx} ${gy}H${gx + gw}V${gy + gh - 18}q0 18 -18 18H${gx + 18}q-18 0 -18 -18Z"/></clipPath></defs>`;
    if (flow > 0.02) out += `<path d="M${gx + gw * 0.5} ${jy - p * 0.04}V${ly}" stroke="${INK}" stroke-width="${12 + flow * 14}" stroke-linecap="round"/><path d="M${gx + gw * 0.5} ${jy - p * 0.04}V${ly + 4}" stroke="${this.#fill}" stroke-width="${5 + flow * 12}" stroke-linecap="round"/>`;
    out += `<g clip-path="url(#pour)">${rect(gx, gy, gw, gh, 0, "#ffffffcc", 0)}<rect x="${gx}" y="${ly}" width="${gw}" height="${gy + gh - ly}" fill="${this.#fill}"/><path d="M${gx} ${ly}h${gw}" stroke="#fff" stroke-width="6" opacity=".7"/></g><path d="M${gx} ${gy}V${gy + gh - 18}q0 18 18 18H${gx + gw - 18}q18 0 18 -18V${gy}" fill="none" ${ink(7)}/>`;
    const n = Math.round((max - min) / tick), every = Math.max(1, Math.ceil(fs * 1.3 / (gh / n)));
    for (let i = 0; i <= n; i++) { const v = min + i * tick, main = i === n || (i % every === 0 && n - i >= every); if (!main && !this.d.view.guides) continue; out += line(gx, y(v), gx + (main ? 24 : 13), y(v), 4); if (main) out += text(gx - 12, y(v), formatNumber(v) + (i === n && u ? ` ${u}` : ""), fs, "end"); }
    if (this.#truth !== null) out += line(gx - 8, y(this.#truth), gx + gw + 8, y(this.#truth), 9, GOOD) + tickMark(gx + gw + 30, y(this.#truth), 42);
    this.#sheet.innerHTML = out + (this.#truth === null ? "" : place("coche", -99, -99, 1));
    this.pose(this.#jug, jx, jy, `rotate(${(this.d.view.mirror ? 1 : -1) * this.#tilt * 82}deg)`);
  }
  reveal(): void { if (this.d.solution.kind === "number") this.#truth = this.d.solution.value; this.#tilt = 0; this.el.classList.add("told"); this.#draw(0); }
  #stop = (e: KeyboardEvent): void => { if (e.key === " " || e.key === "ArrowLeft") this.#keys = false; };
  /** Au clavier : la carafe reste penchée tant que la touche est enfoncée. */
  key(key: string): boolean { if (this.locked || (key !== " " && key !== "ArrowLeft")) return false; this.begin(); this.#keys = true; return true; }
  destroy(): void { window.removeEventListener("keyup", this.#stop); super.destroy(); }
}

import type { SkinOf } from "../../schemas/scenes.ts";
import type { Spot } from "./arena.ts";
import type { Deps } from "./base.ts";
import { INK, ink, line } from "./draw.ts";
import { Track } from "./track.ts";

/** On tire en arrière, on lâche : ça glisse le long d'une règle et ça s'arrête. Une cible fantôme dit où. */
export class Curling extends Track {
  #stone: HTMLElement;
  #skin: SkinOf<"curling">;
  #from: Spot | null = null;
  #pull = 0;

  constructor(d: Deps) {
    super(d, "curling");
    this.#skin = d.skin as SkinOf<"curling">;
    this.#stone = this.prop(this.#skin.stone, "puck");
    this.flySec = 0.75;
    this.pad = 0.11;
    // Peu importe d'où l'on part : c'est la longueur tirée vers l'arrière qui compte.
    this.follow({
      down: (p) => { this.#from = p; },
      move: (p, held) => { if (held && this.#from) this.#to(Math.max(0, this.#from.x - p.x + Math.max(0, p.y - this.#from.y) * 0.5) / this.#reach); },
      up: () => { this.#from = null; if (this.#pull > 0.03) this.release(); else this.#pull = 0; },
    });
  }
  get #reach() { return Math.min(this.w * 0.5, 460); }
  #to(k: number): void { const { min, max } = this.axis; this.#pull = Math.min(1, k); this.set(min + (max - min) * this.#pull); }
  protected launched(): void { this.d.cue("sling_shot"); }
  protected landed(): void { this.d.cue(this.hit ? "even" : "wood_slide"); }
  protected arrange(): void { this.#stone.style.setProperty("--p", `${Math.min(this.hgt * 0.24, this.w * 0.15)}px`); this.paint(); }
  protected paint(): void {
    if (!this.w) return;
    const y = this.hgt * 0.62, p = Math.min(this.hgt * 0.24, this.w * 0.15), x0 = this.X(this.axis.min), x1 = this.X(this.value), k = this.fly === null ? 0 : 1 - (1 - this.fly) ** 3;
    const { min, max } = this.axis, pulled = (this.value - min) / (max - min) * Math.min(x0 * 0.62, 60), aim = this.fly === null && this.touched;
    this.ground.innerHTML = `<path d="M0 ${y - p * 0.62}H${this.w}V${this.hgt}H0Z" fill="${this.#skin.lane}"/><path d="M0 ${y - p * 0.62}H${this.w}" ${ink(5)}/>`
      + `<path d="M0 ${y - p * 0.4}H${this.w}M0 ${y - p * 0.2}H${this.w}" stroke="#fff" stroke-width="5" opacity=".35"/>` + this.ruler(y)
      // Là où ça s'arrêtera, tant que l'on tire.
      + (aim ? `<path d="M${x0} ${y - p * 0.3}H${x1}" stroke="${INK}" stroke-width="5" stroke-dasharray="3 14" stroke-linecap="round"/><circle cx="${x1}" cy="${y - p * 0.3}" r="${p * 0.42}" fill="#ffffff90" stroke="${INK}" stroke-width="5" stroke-dasharray="9 9"/>${line(x1, y - p * 0.1, x1, y + 6, 5, "#E5203A")}` : "")
      + (this.fly === null ? `<path d="M${x0 - 6} ${y - p * 0.75}L${x0 - pulled} ${y - p * 0.36}L${x0 - 6} ${y + 6}" fill="none" ${ink(9)}/><path d="M${x0 - 6} ${y - p * 0.75}L${x0 - pulled} ${y - p * 0.36}L${x0 - 6} ${y + 6}" fill="none" stroke="#FFD23F" stroke-width="4"/>` : "")
      + this.mark(y, p * 0.9);
    this.pose(this.#stone, this.fly === null ? x0 - pulled : x0 - pulled + (x1 - x0 + pulled) * k, y - p * 0.4, this.#skin.rolls ? `rotate(${k * (this.value - min) / (max - min) * 720}deg)` : "");
  }
  key(key: string): boolean {
    if (this.busy) return false;
    if (key === "ArrowLeft" || key === "ArrowRight") { this.#to(this.#pull + ((key === "ArrowLeft") !== this.d.view.mirror ? 0.02 : -0.02)); return true; }
    return super.key(key);
  }
}

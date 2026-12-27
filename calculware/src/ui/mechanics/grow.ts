import type { SkinOf } from "../../schemas/scenes.ts";
import type { Deps } from "./base.ts";
import { GOOD, INK, grip, ink, line, text } from "./draw.ts";
import { Track } from "./track.ts";

/** La figure de départ, en longueurs OA : une voile dont le pied est au point A. */
const SAIL: [number, number][] = [[1, 0], [1, 0.95], [0.45, 0.12]];

/** Homothétie : on tire le point A le long de sa droite. La voile grandit, rétrécit, ou passe de l'autre côté du centre. */
export class Grow extends Track {
  #skin: SkinOf<"grow">;

  constructor(d: Deps) {
    super(d, "grow");
    this.#skin = d.skin as SkinOf<"grow">;
    this.flySec = 0.35;
    this.follow({ down: (p) => this.set(this.V(p.x)), move: (p, held) => { if (held) this.set(this.V(p.x)); }, up: () => this.release() });
  }
  protected pad = 0.04;
  protected landed(): void { this.d.cue(this.hit ? "even" : "box_land"); }
  protected paint(): void {
    if (!this.w) return;
    const s = this.#skin, u = this.X(1) - this.X(0), y = this.hgt * 0.52, o = this.X(0), k = this.touched ? this.value : 1, { min, max, tick } = this.axis, fs = this.fs, tall = Math.min(1, this.hgt * 0.4 / (3 * u * 0.95));
    const shape = (m: number) => `M${SAIL.map(([a, b]) => `${(o + a * m * u).toFixed(1)} ${(y - b * tall * m * u).toFixed(1)}`).join("L")}Z`;
    let out = line(this.X(min), y, this.X(max), y, 5);
    if (this.d.view.guides) for (let v = min; v <= max + 1e-9; v += tick) out += line(this.X(v), y - 9, this.X(v), y + 9, Math.abs(v - Math.round(v)) < 1e-6 ? 5 : 3);
    // Les deux rayons partis du centre : l'image reste toujours dessus.
    const ray = (m: number, color: string) => { const [a, b] = SAIL[1]!; return `<path d="M${o} ${y}L${o + a * m * u} ${y - b * tall * m * u}" stroke="${color}" stroke-width="3.5" stroke-dasharray="9 8"/>`; };
    out += ray(Math.max(1, k), INK) + (k < 0 ? ray(k, INK) : "") + `<path d="${shape(1)}" fill="${s.sail}" ${ink(5)} stroke-linejoin="round"/>`;
    if (this.touched && Math.abs(k) > 0.02) out += `<path d="${shape(k)}" fill="${s.image}" fill-opacity=".75" ${ink(6)} stroke-linejoin="round"/>`;
    if (this.truth !== null) out += ray(this.truth, GOOD) + `<path d="${shape(this.truth)}" fill="#8CEBB4" fill-opacity=".8" stroke="${GOOD}" stroke-width="8" stroke-linejoin="round"/>`;
    const name = (v: number, t: string, below = 1) => text(this.X(v), y + below * (fs * 1.25), t, fs * 1.2, "middle", INK, `stroke="#fff" stroke-width="7" paint-order="stroke"`);
    out += `<circle cx="${o}" cy="${y}" r="9" fill="#E5203A" ${ink(4)}/>` + name(0, "O") + name(1, "A");
    if (this.fly === null && this.truth === null) out += grip(this.X(k), y, Math.max(16, this.hgt * 0.045), "x");
    if (this.truth !== null) out += name(this.truth, "A′", this.truth < 0 ? -1 : 1);
    this.ground.innerHTML = out;
  }
}

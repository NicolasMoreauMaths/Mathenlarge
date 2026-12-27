import type { SkinOf } from "../../schemas/scenes.ts";
import { clamp } from "../dom.ts";
import { Arena } from "./arena.ts";
import type { Spot } from "./arena.ts";
import type { Deps } from "./base.ts";
import { GOOD, INK, badge, ink, rect, text } from "./draw.ts";

/** Le tableau de deux dés : les cases d'une même somme forment une diagonale. On la barre d'un trait. */
export class Streak extends Arena {
  #sheet = this.sheet();
  #skin: SkinOf<"streak">;
  #from: Spot | null = null;
  #to: Spot | null = null;
  #sum: number | null = null;
  #fly: number | null = null;
  #told = false;

  constructor(d: Deps) {
    super(d, "streak", null, { labels: [] });
    this.#skin = d.skin as SkinOf<"streak">;
    this.follow({
      down: (p) => { if (this.#fly !== null) return; this.#from = this.#to = p; this.#aim(); },
      move: (p, held) => { if (!held || !this.#from || this.#fly !== null) return; this.#to = p; this.#aim(); },
      up: () => this.#send(),
    });
  }
  get #n(): number { return this.d.view.kit.size as number; }
  get #grid() { const n = this.#n + 1, u = Math.min(this.w * 0.95 / n, this.hgt * 0.95 / n); return { u, x: (this.w - n * u) / 2, y: (this.hgt - n * u) / 2 }; }
  /** Nombre de cases où cette somme apparaît. */
  #ways(sum: number): number { return this.#n - Math.abs(sum - this.#n - 1); }
  /** La diagonale barrée : celle qui passe au milieu du trait. */
  #aim(): void {
    const g = this.#grid, a = this.#from!, b = this.#to!, m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, last = 2 * this.#n;
    const sum = clamp(Math.round((m.x - g.x) / g.u + (m.y - g.y) / g.u - 1), 2, last);
    if (sum !== this.#sum) { this.#sum = sum; this.d.cue("slider_move"); }
    this.#draw();
  }
  /** Un trait trop court ne barre rien, sauf dans un coin où il n'y a qu'une case. */
  #send(): void {
    if (this.#sum === null || !this.#from || this.#fly !== null) return;
    const g = this.#grid, long = Math.hypot(this.#to!.x - this.#from.x, this.#to!.y - this.#from.y), n = this.#ways(this.#sum);
    if (n > 1 && long < g.u * Math.min(1.1, (n - 1) * 0.8)) { this.#sum = null; this.#from = null; this.#draw(); return; }
    this.d.cue("cut");
    this.d.draft({ kind: "value", value: n });
    this.#fly = 0;
  }
  tick(dt: number): void {
    if (this.#fly === null || this.locked) return;
    this.#fly = Math.min(1, this.#fly + dt / 0.45);
    this.#draw();
    if (this.#fly >= 1) this.d.answer({ kind: "value", value: this.#ways(this.#sum!) });
  }
  protected arrange(): void { this.#draw(); }
  #draw(): void {
    if (!this.w) return;
    const g = this.#grid, n = this.#n, s = this.#skin, fs = g.u * 0.46;
    let out = rect(g.x + 6, g.y + 7, (n + 1) * g.u, (n + 1) * g.u, 10, INK, 0) + rect(g.x, g.y, (n + 1) * g.u, (n + 1) * g.u, 10, s.board, 5);
    for (let i = 1; i <= n; i++) {
      out += rect(g.x + i * g.u + 3, g.y + 3, g.u - 6, g.u - 6, g.u * 0.2, s.first, 3) + text(g.x + (i + 0.5) * g.u, g.y + g.u * 0.52, String(i), fs)
        + rect(g.x + 3, g.y + i * g.u + 3, g.u - 6, g.u - 6, g.u * 0.2, s.second, 3) + text(g.x + g.u * 0.5, g.y + (i + 0.52) * g.u, String(i), fs);
    }
    out += text(g.x + g.u * 0.5, g.y + g.u * 0.5, "+", fs * 1.2);
    let seen = 0;
    for (let c = 1; c <= n; c++) for (let r = n; r >= 1; r--) {
      const on = c + r === this.#sum, x = g.x + c * g.u, y = g.y + r * g.u;
      if (on) seen++;
      const lit = on && (this.#fly === null || this.#told || seen <= Math.ceil(this.#fly * this.#ways(this.#sum!)));
      out += `<rect x="${x}" y="${y}" width="${g.u}" height="${g.u}" fill="${lit ? (this.#told ? "#8CEBB4" : s.chosen) : "#fff"}" stroke="${INK}" stroke-width="2.5" stroke-opacity=".5"/>` + text(x + g.u / 2, y + g.u * 0.53, String(c + r), fs, "middle", INK, lit ? "" : 'opacity=".72"');
    }
    if (this.#from && this.#to && this.#fly === null && !this.#told) out += `<path d="M${this.#from.x} ${this.#from.y}L${this.#to.x} ${this.#to.y}" stroke="#E5203A" stroke-width="9" stroke-linecap="round"/>`;
    if (this.#told && this.#sum !== null) {
      const k = this.#ways(this.#sum), c0 = Math.max(1, this.#sum - n), r0 = this.#sum - c0, P = (c: number, r: number) => `${g.x + (c + 0.5) * g.u} ${g.y + (r + 0.5) * g.u}`;
      out += `<path d="M${P(c0, r0)}L${P(r0, c0)}" stroke="${GOOD}" stroke-width="7" stroke-linecap="round" opacity=".6"/>` + badge(g.x + (n + 1) * g.u / 2, g.y + (n + 0.55) * g.u, `${k}/${n * n}`, fs * 1.15);
    }
    out += `<rect x="${g.x}" y="${g.y}" width="${(n + 1) * g.u}" height="${(n + 1) * g.u}" rx="10" fill="none" ${ink(5)}/>`;
    this.#sheet.innerHTML = out;
  }
  /** Deux sommes peuvent avoir la même chance : celle du joueur compte si elle va, sinon la plus petite. */
  reveal(): void {
    const want = this.d.solution.kind === "number" ? this.d.solution.value : 1;
    if (this.#sum === null || this.#ways(this.#sum) !== want) this.#sum = want + 1;
    this.#told = true;
    this.el.classList.add("told");
    this.#draw();
  }
  key(key: string): boolean {
    if (this.locked || this.#fly !== null) return false;
    const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[key];
    if (by) { this.begin(); this.#sum = clamp((this.#sum ?? (by > 0 ? 1 : 2 * this.#n + 1)) + by, 2, 2 * this.#n); this.d.cue("slider_move"); this.#draw(); return true; }
    if ((key === "Enter" || key === " ") && this.#sum !== null) { this.d.cue("cut"); this.#fly = 0; return true; }
    return false;
  }
}

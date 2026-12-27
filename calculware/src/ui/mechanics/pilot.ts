import type { SkinOf } from "../../schemas/scenes.ts";
import { clamp, replay } from "../dom.ts";
import { Arena } from "./arena.ts";
import type { Spot } from "./arena.ts";
import type { Deps } from "./base.ts";
import { GOOD, INK, PAPER, ink, line, rect, text } from "./draw.ts";
import { nice } from "./track.ts";

/** Piloter depuis l'origine, case par case : d'abord de côté, puis vers le haut ou le bas. */
export class Pilot extends Arena {
  #sheet = this.sheet();
  #hero: HTMLElement;
  #skin: SkinOf<"pilot">;
  #at: Spot = { x: 0, y: 0 };
  #shown: Spot = { x: 0, y: 0 };
  #trail: Spot[] = [{ x: 0, y: 0 }];
  #from: Spot | null = null;
  #ok: HTMLButtonElement;
  #truth = false;

  constructor(d: Deps) {
    super(d, "pilot", null, { labels: [] });
    this.#skin = d.skin as SkinOf<"pilot">;
    this.#hero = this.prop(this.#skin.hero, "lead");
    this.#ok = this.button(d.t("gesture.pilot_ok"), "do-it", () => this.#send());
    this.el.append(this.#ok);
    // On pousse le pilote d'où l'on veut : il avance d'une case à chaque case parcourue par le doigt.
    this.follow({
      down: (p) => { this.#from = p; },
      move: (p, held) => {
        if (!held || !this.#from) return;
        const u = Math.max(this.#u, 26), dx = p.x - this.#from.x, dy = p.y - this.#from.y;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < u * 0.8) return;
        const step = Math.abs(dx) > Math.abs(dy) ? { x: Math.sign(dx), y: 0 } : { x: 0, y: -Math.sign(dy) };
        this.#from = { x: this.#from.x + step.x * u, y: this.#from.y - step.y * u };
        if (step.x) this.#from.y = p.y; else this.#from.x = p.x;
        this.#go(step.x, step.y);
      },
      up: () => { this.#from = null; },
    });
  }
  get #g() { const k = this.d.view.kit; return { min: k.min as number, max: k.max as number }; }
  get #wide() { return this.w > this.hgt * 1.05; }
  get #u() { const { min, max } = this.#g, n = max - min + 1.3; return Math.min(this.hgt * (this.#wide ? 0.98 : 0.8) / n, this.w * (this.#wide ? 0.7 : 0.98) / n); }
  #X(v: number): number { const { min, max } = this.#g; return this.w * (this.#wide ? 0.42 : 0.5) + (v - (min + max) / 2) * this.#u; }
  #Y(v: number): number { const { min, max } = this.#g; return this.hgt * (this.#wide ? 0.5 : 0.42) - (v - (min + max) / 2) * this.#u; }
  #go(dx: number, dy: number): void {
    const { min, max } = this.#g, to = { x: this.#at.x + dx, y: this.#at.y + dy };
    if (this.locked) return;
    if (to.x < min || to.x > max || to.y < min || to.y > max) { replay(this.el, "nope"); return; }
    this.begin();
    this.#at = to;
    this.#trail.push(to);
    this.d.cue("slider_move");
    this.d.draft({ kind: "point", x: to.x, y: to.y });
  }
  #send(): void { if (this.#trail.length < 2) { replay(this.#ok, "shake"); return; } this.d.cue("piece_drop"); this.d.answer({ kind: "point", x: this.#at.x, y: this.#at.y }); }
  tick(dt: number): void { const k = Math.min(1, dt * 20); this.#shown = { x: this.#shown.x + (this.#at.x - this.#shown.x) * k, y: this.#shown.y + (this.#at.y - this.#shown.y) * k }; this.#draw(); }
  protected arrange(): void { this.#hero.style.setProperty("--p", `${clamp(this.#u * 1.25, 34, 84)}px`); this.#draw(); }
  #draw(): void {
    if (!this.w) return;
    const { min, max } = this.#g, u = this.#u, X = (v: number) => this.#X(v), Y = (v: number) => this.#Y(v), fs = clamp(u * 0.4, 11, 22);
    let out = rect(X(min) - u * 0.6, Y(max) - u * 0.6, (max - min + 1.2) * u, (max - min + 1.2) * u, 14, this.#skin.map ?? PAPER, 5);
    for (let v = min; v <= max; v++) out += line(X(v), Y(min), X(v), Y(max), v ? 2 : 6, v ? "#14101c44" : INK) + line(X(min), Y(v), X(max), Y(v), v ? 2 : 6, v ? "#14101c44" : INK);
    for (let v = min; v <= max; v++) if (v && (this.d.view.guides || v === 1)) out += text(X(v), Y(0) + fs, nice(v), fs) + text(X(0) - fs * 0.85, Y(v), nice(v), fs);
    out += `<circle cx="${X(0)}" cy="${Y(0)}" r="8" fill="#FFD23F" ${ink(4)}/>`;
    if (this.#trail.length > 1) { const d = `M${[...this.#trail.slice(0, -1), this.#shown].map((p) => `${X(p.x)} ${Y(p.y)}`).join("L")}`; out += `<path d="${d}" fill="none" ${ink(11)}/><path d="${d}" fill="none" stroke="${this.#skin.trail}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`; }
    if (this.#truth && this.d.solution.kind === "point") {
      const t = this.d.solution.at, d = `M${X(0)} ${Y(0)}H${X(t.x)}V${Y(t.y)}`;
      out += `<path d="${d}" fill="none" stroke="${GOOD}" stroke-width="9" stroke-dasharray="4 13" stroke-linecap="round"/><circle cx="${X(t.x)}" cy="${Y(t.y)}" r="${u * 0.36}" fill="${GOOD}" ${ink(5)}/>`;
    }
    this.#sheet.innerHTML = out;
    this.pose(this.#hero, X(this.#shown.x), Y(this.#shown.y) - u * 0.1);
  }
  reveal(): void { this.#truth = true; this.#shown = this.#at; this.el.classList.add("told"); this.#draw(); }
  key(key: string): boolean {
    if (this.locked) return false;
    const side = this.d.view.mirror ? -1 : 1, d = { ArrowRight: [side, 0], ArrowLeft: [-side, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[key];
    if (d) { this.#go(d[0]!, d[1]!); return true; }
    if (key === "Enter" || key === " ") { this.#send(); return true; }
    return false;
  }
}

import type { SkinOf } from "../../schemas/scenes.ts";
import { h, press, replay } from "../dom.ts";
import type { Spot } from "./arena.ts";
import type { Deps } from "./base.ts";
import { Composer } from "./dials.ts";
import { GOOD, INK, ink } from "./draw.ts";

/** Coups de couteau au plus : douze parts. */
const MOST = 6;

/** Chaque coup traverse tout le disque : deux parts de plus, toujours égales. Combien de coups faut-il ? */
export class Share extends Composer {
  #sheet = this.sheet();
  #skin: SkinOf<"share">;
  #cuts = 0;
  #shown = 0;
  #from: Spot | null = null;
  #slash: { a: Spot; b: Spot; t: number } | null = null;
  #glue: HTMLButtonElement;

  constructor(d: Deps) {
    super(d, "share", "gesture.share_ok");
    this.#skin = d.skin as SkinOf<"share">;
    this.value = 1;
    this.#glue = press(h("button", { type: "button", class: "undo", "aria-label": d.t("gesture.share_undo") }, d.t("gesture.share_undo")), () => { if (this.#cuts) this.#count(this.#cuts - 1); });
    this.el.append(this.screen, this.ok, this.#glue);
    this.show();
    this.follow({
      down: (p) => { this.#from = p; },
      move: (p, held) => { if (held && this.#from && Math.hypot(p.x - this.#from.x, p.y - this.#from.y) > this.#r * 1.15 && this.#crosses(this.#from, p)) { this.#cut(this.#from, p); this.#from = null; } },
      up: (p) => { if (this.#from && Math.hypot(p.x - this.#from.x, p.y - this.#from.y) > this.#r * 0.7 && this.#crosses(this.#from, p)) this.#cut(this.#from, p); this.#from = null; },
    });
  }
  /** « 1 parts » ne se dit pas : avant le premier coup, le nombre reste seul. */
  protected show(): void { super.show(); if (this.value === 1 && this.truth === null) this.screen.querySelector("i")?.remove(); }
  get #r() { return Math.min(this.hgt * 0.34, this.w * 0.33); }
  get #c(): Spot { return { x: this.w / 2, y: this.hgt * 0.47 }; }
  /** Le geste passe-t-il sur le disque ? */
  #crosses(a: Spot, b: Spot): boolean { const c = this.#c, dx = b.x - a.x, dy = b.y - a.y, k = Math.max(0, Math.min(1, ((c.x - a.x) * dx + (c.y - a.y) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(a.x + dx * k - c.x, a.y + dy * k - c.y) < this.#r * 0.8; }
  #cut(a: Spot, b: Spot): void {
    if (this.locked) return;
    if (this.#cuts >= MOST) { replay(this.el, "nope"); return; }
    this.#slash = { a, b, t: 0 };
    this.d.cue("cut");
    this.#count(this.#cuts + 1);
  }
  #count(n: number): void { this.#cuts = n; this.set(n ? n * 2 : 1); }
  tick(dt: number): void { this.#shown += (this.#cuts - this.#shown) * Math.min(1, dt * 14); if (this.#slash && (this.#slash.t += dt / 0.22) >= 1) this.#slash = null; this.#draw(); }
  protected arrange(): void { this.#draw(); }
  #draw(): void {
    if (!this.w) return;
    const { x, y } = this.#c, r = this.#r, s = this.#skin, n = this.truth ?? (this.#cuts ? this.#cuts * 2 : 1), apart = n > 1 ? r * 0.05 : 0;
    let out = `<ellipse cx="${x}" cy="${y + r * 0.12}" rx="${r * 1.28}" ry="${r * 1.24}" fill="${s.plate}" ${ink(6)}/>`;
    for (let i = 0; i < n; i++) {
      // Les parts s'écartent un peu : on les voit toutes égales.
      const a = i / n * 2 * Math.PI - Math.PI / 2, b = (i + 1) / n * 2 * Math.PI - Math.PI / 2, m = (a + b) / 2, ox = x + Math.cos(m) * apart, oy = y + Math.sin(m) * apart, P = (t: number, k: number) => `${(ox + Math.cos(t) * r * k).toFixed(1)} ${(oy + Math.sin(t) * r * k).toFixed(1)}`;
      const wedge = (k: number) => n === 1 ? `M${x - r * k} ${y}a${r * k} ${r * k} 0 1 1 ${2 * r * k} 0a${r * k} ${r * k} 0 1 1 ${-2 * r * k} 0Z` : `M${ox} ${oy}L${P(a, k)}A${r * k} ${r * k} 0 0 1 ${P(b, k)}Z`;
      out += `<path d="${wedge(1)}" fill="${this.truth !== null && i === 0 ? GOOD : s.crust}" ${ink(6)}/><path d="${wedge(0.82)}" fill="${this.truth !== null && i === 0 ? "#8CEBB4" : s.fill}"/>`;
      for (const [k, t] of [[0.6, 0.5], [0.42, 0.2]] as const) if (n <= 6 || k === 0.6) out += `<circle cx="${ox + Math.cos(a + (b - a) * t) * r * k}" cy="${oy + Math.sin(a + (b - a) * t) * r * k}" r="${r * 0.07}" fill="${s.topping}" ${ink(3)}/>`;
    }
    if (n === 1) out += [0, 1, 2, 3, 4].map((i) => `<circle cx="${x + Math.cos(i * 1.257) * r * 0.5}" cy="${y + Math.sin(i * 1.257) * r * 0.5}" r="${r * 0.08}" fill="${s.topping}" ${ink(3)}/>`).join("");
    if (this.#slash) out += `<path d="M${this.#slash.a.x} ${this.#slash.a.y}L${this.#slash.b.x} ${this.#slash.b.y}" stroke="#fff" stroke-width="${16 * (1 - this.#slash.t)}" stroke-linecap="round"/>`;
    this.#sheet.innerHTML = out;
  }
  reveal(): void { super.reveal(); this.#draw(); }
  key(key: string): boolean {
    if (this.locked) return false;
    if (key === "Enter") { this.submit(); return true; }
    if (key === " " || key === "ArrowUp" || key === "ArrowRight") { const c = this.#c, r = this.#r, a = this.#cuts * 0.9; this.#cut({ x: c.x - Math.cos(a) * r, y: c.y - Math.sin(a) * r }, { x: c.x + Math.cos(a) * r, y: c.y + Math.sin(a) * r }); return true; }
    if ((key === "Backspace" || key === "ArrowDown" || key === "ArrowLeft") && this.#cuts) { this.#count(this.#cuts - 1); return true; }
    return false;
  }
}

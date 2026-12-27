import type { SkinOf } from "../../schemas/scenes.ts";
import { h } from "../dom.ts";
import { Arena, ease, lerp } from "./arena.ts";
import type { Spot, Tok } from "./arena.ts";
import type { Deps } from "./base.ts";
import { ink, lotteryWheel, rect } from "./draw.ts";

/** Trois jeux de hasard dessinés, sans aucun nombre : on compare d'un coup d'œil, et on lance son jeton. */
export class Bet extends Arena {
  #chip: HTMLElement;
  #at: Spot = { x: 0, y: 0 };
  #home: Spot = { x: 0, y: 0 };
  #grab: Spot | null = null;
  #goal: Tok | null = null;
  #start: Spot = { x: 0, y: 0 };
  #fly = 0;
  #spin = 0;
  #boards: SVGSVGElement[] = [];
  #skin: SkinOf<"bet">;

  constructor(d: Deps) {
    super(d, "bet", null, { keys: true });
    this.#skin = d.skin as SkinOf<"bet">;
    for (const t of this.toks) {
      const box = h("div", { class: "booth" });
      box.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"></svg>';
      this.#boards.push(box.firstElementChild as SVGSVGElement);
      t.el.firstElementChild!.prepend(box);
      this.#picture(t.i, 0);
    }
    this.#chip = this.prop(this.#skin.chip, "chip");
    this.follow({
      down: (p) => { if (this.#goal) return; this.#grab = p; },
      move: (p, held) => { if (!held || !this.#grab || this.#goal) return; this.#at = { x: this.#home.x + p.x - this.#grab.x, y: this.#home.y + p.y - this.#grab.y }; this.#draw(); },
      up: (p) => this.#throw(p),
    });
  }
  /** Une roue, un sac ou des cartes : « a » cas gagnants sur « b », dessinés. */
  #picture(i: number, turn: number): void {
    const [a, b] = this.toks[i]!.label.split("/").map(Number) as [number, number], s = this.#skin;
    let out = "";
    if (i % 3 === 0) out = lotteryWheel(50, 48, 42, a, b, s.win, s.lose, turn);
    else {
      const cols = b <= 4 ? 2 : b <= 9 ? 3 : 4, rows = Math.ceil(b / cols), u = Math.min(86 / cols, 84 / rows), wob = Math.sin(turn * 25) * 3;
      if (i % 3 === 1) out = `<path d="M26 5C30 16 4 34 6 78Q8 96 26 96H74Q92 96 94 78C96 34 70 16 74 5Z" fill="${s.cloth}" ${ink(4)}/>`;
      for (let k = 0; k < b; k++) {
        const r = Math.floor(k / cols), inRow = Math.min(cols, b - r * cols), x = 50 + (k % cols - (inRow - 1) / 2) * u, y = (i % 3 === 1 ? 93 : 50 + rows * u / 2) - (r + 0.5) * u + (i % 3 === 1 ? 0 : 0), fill = k < a ? s.win : s.lose;
        // Dans le sac, les boules sont en vrac ; sur la table, les cartes sont rangées.
        out += i % 3 === 1 ? `<circle cx="${50 + (x - 50) * 0.86 + (r % 2 ? wob : -wob)}" cy="${y * 0.93 + 4}" r="${u * 0.39}" fill="${fill}" ${ink(3)}/>` : rect(x - u * 0.36, y - u * 0.43 + (k % 2 ? wob : -wob), u * 0.72, u * 0.86, u * 0.12, fill, 3);
      }
    }
    this.#boards[i]!.innerHTML = out;
  }
  /** Le jeton file dans la direction du geste, vers le jeu le plus proche de cette ligne. */
  #throw(p: Spot): void {
    if (!this.#grab || this.#goal) return;
    const dx = p.x - this.#grab.x, dy = p.y - this.#grab.y;
    this.#grab = null;
    let best: Tok | null = null, gap = 0.6;
    if (Math.hypot(dx, dy) > 28) for (const t of this.toks) {
      // Posé sur un jeu, le jeton y reste. Sinon, seule la direction du geste compte.
      if (Math.hypot(t.x - this.#at.x, t.y - this.#at.y) < this.s * 0.36) { best = t; break; }
      const a = Math.abs(Math.atan2(dy, dx) - Math.atan2(t.y - this.#home.y, t.x - this.#home.x)), off = Math.min(a, 2 * Math.PI - a);
      if (off < gap) { gap = off; best = t; }
    }
    if (best) this.#go(best); else { this.#at = { ...this.#home }; this.#draw(); }
  }
  #go(t: Tok): void { this.begin(); this.#goal = t; this.#start = { ...this.#at }; this.#fly = 0; this.d.cue("throw"); this.d.draft({ kind: "labels", labels: [t.label] }); }
  tick(dt: number): void {
    if (!this.#goal || this.locked) return;
    this.#fly = Math.min(1, this.#fly + dt / 0.32);
    const k = ease(this.#fly), t = this.#goal;
    this.#at = { x: lerp(this.#start.x, t.x, k), y: lerp(this.#start.y, t.y + this.s * 0.36, k) };
    this.#draw(k * 540);
    if (this.#fly >= 1) this.pick(t);
  }
  /** Le jeu choisi se met en marche. */
  after(dt: number): void { if (!this.#goal || this.#spin >= 1) return; this.#spin = Math.min(1, this.#spin + dt / 1.1); this.#picture(this.#goal.i, ease(this.#spin) * 2); }
  protected arrange(): void {
    const n = this.toks.length, wide = this.w > this.hgt * 1.05;
    this.resize(wide ? Math.min(this.hgt * 0.56, this.w / n * 0.74) : Math.min(this.hgt * 0.29, this.w * 0.44), this.w / n);
    this.toks.forEach((t) => { if (wide) this.put(t, this.w * (t.i + 0.5) / n, this.hgt * 0.36); else if (t.i) this.put(t, this.w * (t.i % 2 ? 0.25 : 0.75), this.hgt * 0.52); else this.put(t, this.w / 2, this.hgt * 0.18); });
    this.#home = { x: this.w / 2, y: this.hgt * 0.87 };
    this.#chip.style.setProperty("--p", `${Math.min(this.hgt * 0.2, 92)}px`);
    if (!this.#goal) this.#at = { ...this.#home };
    this.#draw();
  }
  #draw(turn = 0): void { this.pose(this.#chip, this.#at.x, this.#at.y, `rotate(${turn}deg)`); }
  key(key: string): boolean { const t = this.byKey(key); if (!t || this.#goal) return false; this.#go(t); return true; }
}

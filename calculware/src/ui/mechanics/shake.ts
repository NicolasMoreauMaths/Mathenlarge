import type { SkinOf } from "../../schemas/scenes.ts";
import { icon } from "../art.ts";
import { h, replay } from "../dom.ts";
import { Arena, wrap } from "./arena.ts";
import type { Spot } from "./arena.ts";
import type { Deps } from "./base.ts";

/** Secouer fait apparaître une autre réponse : on s'arrête quand c'est la bonne.
 *  Au téléphone, on secoue pour de vrai ou on frotte de haut en bas ; à la souris, on agite en gardant le clic. */
export class Shake extends Arena {
  #tool: HTMLElement;
  #now = -1;
  #keep: HTMLButtonElement;
  #last: Spot | null = null;
  #dir = 0;
  #run = 0;
  #turns = 0;
  #rest = 0;

  constructor(d: Deps) {
    const skin = d.skin as SkinOf<"shake">;
    super(d, "shake", null);
    this.#tool = h("div", { class: "actor shaker" }, icon(skin.tool));
    this.stage.append(this.#tool);
    this.#keep = this.button(d.t("gesture.shake_ok"), "do-it", () => this.#take());
    this.#keep.disabled = true;
    this.el.append(this.#keep, h("div", { class: "dots-of" }, ...this.toks.map(() => h("i"))));
    this.follow({
      down: (p) => { this.#last = p; this.#dir = 0; this.#run = this.#turns = 0; },
      move: (p, held) => { if (held) this.#rub(p); },
    });
  }
  /** Deux allers-retours, dans n'importe quel sens, valent une secousse. */
  #rub(p: Spot): void {
    const a = this.#last!, far = Math.abs(p.y - a.y) > Math.abs(p.x - a.x) ? p.y - a.y : p.x - a.x;
    this.#last = p;
    if (!far) return;
    const dir = Math.sign(far);
    this.#tool.style.translate = `${(p.x - this.w / 2) * 0.14}px ${(p.y - this.hgt / 2) * 0.2}px`;
    if (dir !== this.#dir) { if (this.#dir && this.#run > 22) this.#turns++; this.#dir = dir; this.#run = 0; if (this.#turns >= 2) { this.#turns = 0; this.shake(); } }
    this.#run += Math.abs(far);
  }
  shake(): boolean {
    if (this.locked || this.#rest > 0) return true;
    this.begin();
    this.#rest = 0.24;
    this.#now = (this.#now + 1) % this.toks.length;
    this.#keep.disabled = false;
    this.d.cue("bounce");
    replay(this.#tool, "rattle");
    this.#show();
    return true;
  }
  #take(): void { if (this.#now >= 0) this.pick(this.toks[this.#now]!); }
  protected arrange(): void {
    this.resize(Math.min(this.hgt * 0.66, this.w * 0.46), this.w * 0.62);
    this.el.style.setProperty("--fs", `${this.font(this.w * 0.6, Math.min(this.hgt * 0.15, 62))}px`);
    this.pose(this.#tool, this.w / 2, this.hgt * 0.4);
    this.#show();
  }
  #show(): void {
    this.toks.forEach((t, i) => { this.put(t, this.w / 2, this.hgt * 0.42); t.el.style.visibility = i === this.#now ? "" : "hidden"; if (i === this.#now) replay(t.el.firstElementChild!, "appear"); });
    this.el.querySelectorAll(".dots-of i").forEach((d, i) => d.classList.toggle("on", i === this.#now));
  }
  tick(dt: number): void { this.#rest -= dt; if (!this.held && this.#tool.style.translate) this.#tool.style.translate = ""; }
  reveal(): void { for (const t of this.toks) t.el.style.visibility = ""; super.reveal(); }
  key(key: string): boolean {
    if (this.locked) return false;
    if (key === "Enter") { this.#take(); return true; }
    if (key === " " || key.startsWith("Arrow")) { if (key === "ArrowLeft") this.#now = wrap(this.#now - 2, this.toks.length); this.shake(); return true; }
    return false;
  }
}

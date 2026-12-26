import type { SkinOf } from "../../schemas/scenes.ts";
import { h, replay } from "../dom.ts";
import { Arena } from "./arena.ts";
import type { Tok } from "./arena.ts";
import type { Deps } from "./base.ts";
import { mathHtml } from "../math-text.ts";

/** Un doigt levé trop tôt compte encore un court instant : personne n'appuie exactement en même temps. */
const GRACE_MS = 450;

/** Deux étiquettes à la fois : deux doigts, ou deux touches du clavier. À la souris, l'une après l'autre. */
export class Duo extends Arena {
  #held = new Map<string, { t: Tok; until: number }>();
  #goal: HTMLElement;

  constructor(d: Deps) {
    const skin = d.skin as SkinOf<"duo">;
    super(d, "duo", skin.item, { keys: true });
    this.#goal = h("div", { class: "goal-disc" }, h("b", { html: mathHtml(d.view.goal!) }));
    this.stage.append(this.#goal);
    for (const t of this.toks) t.el.addEventListener("pointerdown", (e) => { if (this.locked) return; e.preventDefault(); this.#press(e.pointerType === "mouse" ? `m${t.i}` : `p${e.pointerId}`, t); });
    const off = (e: PointerEvent) => { if (e.pointerType !== "mouse") this.#release(`p${e.pointerId}`); };
    this.el.addEventListener("pointerup", off);
    this.el.addEventListener("pointercancel", off);
    window.addEventListener("keyup", this.#up);
  }
  protected arrange(): void {
    const n = this.toks.length, wide = this.w > this.hgt * 1.05, left = Math.ceil(n / 2);
    this.resize(Math.min(this.hgt / left * 0.5, this.w * (wide ? 0.17 : 0.25)), this.w * (wide ? 0.29 : 0.34));
    // De part et d'autre de l'écran : un pouce de chaque côté.
    this.toks.forEach((t) => { const side = t.i < left ? 0 : 1, inCol = side ? n - left : left, k = side ? t.i - left : t.i; this.settle(t, this.w * (side ? (wide ? 0.84 : 0.82) : wide ? 0.16 : 0.18), this.hgt * (k + 0.5) / inCol); });
    this.pose(this.#goal, this.w / 2, this.hgt / 2);
  }
  #press(id: string, t: Tok): void {
    this.begin();
    const mine = [...this.#held.values()].some((x) => x.t === t);
    // Recliquer relâche.
    if (mine && id[0] === "m") { this.#held.delete(id); this.#paint(); return; }
    this.#held.set(id, { t, until: Infinity });
    this.d.cue("ui_click");
    this.#paint();
    const pair = [...new Set([...this.#held.values()].map((x) => x.t))];
    if (pair.length < 2) return;
    this.picked = pair.slice(0, 2).map((x) => x.label);
    this.d.cue("piece_drop");
    this.d.answer({ kind: "labels", labels: [...this.picked] });
  }
  #release(id: string): void { const x = this.#held.get(id); if (x) x.until = performance.now() + GRACE_MS; }
  #up = (e: KeyboardEvent): void => this.#release(`k${e.key}`);
  tick(): void {
    if (this.locked) return;
    let gone = false;
    for (const [id, x] of this.#held) if (performance.now() > x.until) { this.#held.delete(id); gone = true; replay(this.#goal, "shake"); }
    if (gone) this.#paint();
  }
  #paint(): void { const on = [...this.#held.values()].map((x) => x.t); for (const t of this.toks) t.el.classList.toggle("down", on.includes(t)); }
  reveal(): void {
    if (this.d.solution.kind === "labels") for (const t of this.toks) t.el.classList.remove("down");
    super.reveal();
  }
  key(key: string): boolean { const t = this.toks[Number(key) - 1]; if (this.locked || !t) return false; if (!this.#held.has(`k${key}`)) this.#press(`k${key}`, t); else this.#held.get(`k${key}`)!.until = Infinity; return true; }
  destroy(): void { window.removeEventListener("keyup", this.#up); super.destroy(); }
}

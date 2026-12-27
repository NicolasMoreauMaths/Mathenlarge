import type { SkinOf } from "../../schemas/scenes.ts";
import { replay } from "../dom.ts";
import { Arena, lerp } from "./arena.ts";
import type { Deps } from "./base.ts";
import { INK, ink, line } from "./draw.ts";
import { truths } from "./sign.ts";

/** Tir à la corde : on change des tireurs de camp jusqu'à deux équipes de même force, puis on siffle. */
export class Tug extends Arena {
  #sheet = this.sheet();
  #skin: SkinOf<"tug">;
  #ok: HTMLButtonElement;
  #at: number[];
  #pull: number | null = null;
  #told = false;

  constructor(d: Deps) {
    const skin = d.skin as SkinOf<"tug">;
    super(d, "tug", skin.puller, { keys: true });
    this.#skin = skin;
    this.#at = this.toks.map(() => 0);
    this.#ok = this.button(d.t("gesture.tug_ok"), "do-it", () => this.#go());
    this.el.append(this.#ok);
    for (const t of this.toks) t.el.addEventListener("pointerdown", (e) => { e.preventDefault(); this.#switch(t.i); });
  }
  #switch(i: number): void {
    if (this.locked || this.#pull !== null) return;
    this.begin();
    const { label } = this.toks[i]!;
    this.picked = this.picked.includes(label) ? this.picked.filter((l) => l !== label) : [...this.picked, label];
    this.d.cue("bounce");
    this.d.draft({ kind: "labels", labels: [...this.picked] });
  }
  #sum(right: boolean): number { const w = this.d.view.weights!; return this.toks.reduce((n, t) => n + (this.picked.includes(t.label) === right ? w.each[t.i]! : 0), 0); }
  #go(): void {
    if (this.#pull !== null) return;
    if (!this.picked.length) { replay(this.#ok, "shake"); return; }
    this.#pull = 0;
    this.d.cue("creak");
  }
  tick(dt: number): void {
    if (this.locked || !this.w) return;
    this.toks.forEach((t) => { const want = this.picked.includes(t.label) ? 1 : 0; this.#at[t.i]! += (want - this.#at[t.i]!) * Math.min(1, dt * 15); });
    if (this.#pull !== null && (this.#pull = Math.min(1, this.#pull + dt / 0.6)) >= 1) { this.d.cue(this.#sum(true) === this.#sum(false) ? "even" : "collapse"); this.d.answer({ kind: "labels", labels: [...this.picked] }); }
    this.#place();
  }
  protected arrange(): void {
    const n = this.toks.length;
    this.resize(Math.min(this.hgt * 0.27, this.w / n * 0.6, 120), this.w / n * 0.86);
    this.#place();
  }
  #place(): void {
    const y = this.hgt * 0.5, n = this.toks.length, win = this.#pull === null ? 0 : (this.#sum(true) - this.#sum(false)) / Math.max(1, this.#sum(true) + this.#sum(false));
    const slide = this.#pull === null ? 0 : this.#pull ** 2 * win * this.w * 0.5 + Math.sin(this.#pull * 40) * 3, gap = this.w * 0.44 / n;
    // Chaque camp se serre sur sa moitié de corde ; les étiquettes alternent dessus, dessous.
    for (const side of [0, 1]) this.toks.filter((t) => +this.picked.includes(t.label) === side).forEach((t, k) => { const X = (s: number) => this.w / 2 + (s ? 1 : -1) * (this.w * 0.09 + (k + 0.35) * gap * (s ? 1 : 1)); this.settle(t, lerp(X(0), X(1), this.#at[t.i]!) + slide, y + (k % 2 ? 1 : -1) * this.hgt * 0.2 - Math.sin(this.#at[t.i]! * Math.PI) * this.hgt * 0.12); t.el.style.setProperty("--lean", side ? "9deg" : "-9deg"); });
    const m = this.w / 2 + slide, s = this.#skin;
    this.#sheet.innerHTML = `<rect width="${this.w / 2}" height="${this.hgt}" fill="${s.left}"/><rect x="${this.w / 2}" width="${this.w / 2}" height="${this.hgt}" fill="${s.right}"/><path d="M${this.w / 2} 0V${this.hgt}" stroke="${INK}" stroke-width="6" stroke-dasharray="14 14"/>`
      + line(-40, y, this.w + 40, y, 20) + `<path d="M-40 ${y}H${this.w + 40}" stroke="#D9A35B" stroke-width="10" stroke-dasharray="15 7" stroke-dashoffset="${-slide}"/><path d="M${m} ${y - 2}v34l15 -9l15 9v-34Z" fill="#E5203A" ${ink(5)} transform="translate(-15 0)"/>`;
  }
  /** Les deux équipes, bien rangées de chaque côté. */
  reveal(): void {
    this.#told = true;
    const good = truths(this.d), mine = [...this.picked], fair = this.#sum(true) === this.#sum(false) && mine.length;
    super.reveal();
    if (!fair) this.picked = good;
    this.el.classList.remove("solved");
    this.el.classList.add("told");
    this.#pull = null;
    this.toks.forEach((t) => { this.#at[t.i] = +this.picked.includes(t.label); const el = t.el.firstElementChild as HTMLElement; el.classList.remove("bad", "off"); el.classList.add("good"); el.querySelector(".mark")?.remove(); });
    this.#place();
  }
  protected layout(): void { super.layout(); if (this.#told) this.#place(); }
  key(key: string): boolean {
    if (this.locked) return false;
    if (key === "Enter" || key === " ") { this.#go(); return true; }
    const t = this.toks[Number(key) - 1];
    if (!t) return false;
    this.#switch(t.i);
    return true;
  }
}

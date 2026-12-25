import type { SkinOf } from "../../schemas/scenes.ts";
import { icon } from "../art.ts";
import { clamp, h, replay } from "../dom.ts";
import { Mechanic } from "./base.ts";
import type { Deps } from "./base.ts";
import { longest, plate, zoomOf } from "./sign.ts";

/** Une pile de cartes : chacune se jette d'un coup de doigt à gauche ou à droite. */
export class Swipe extends Mechanic {
  #left: string[];
  #bins: string[][] = [[], []];
  #pile = h("div", { class: "pile" });
  #doors: HTMLElement[];
  #skin: SkinOf<"swipe">;

  constructor(d: Deps) {
    super(d, "swipe");
    this.#skin = d.skin as SkinOf<"swipe">;
    this.#left = [...d.view.choices];
    this.el.style.setProperty("--tint", this.#skin.tint);
    this.el.style.setProperty("--len", String(longest(this.#left)));
    const names = (d.view.microgame.view as { slots: string[] }).slots;
    this.#doors = names.map((name, i) => h("button", { type: "button", class: `door ${i ? "right" : "left"}`, onclick: () => this.#throw(i) },
      icon(i ? this.#skin.right_art : this.#skin.left_art), h("b", {}, name), h("kbd", {}, i ? "→" : "←"), h("span", { class: "caught" })));
    this.el.append(this.#doors[0]!, this.#pile, this.#doors[1]!);
    for (const label of [...this.#left].reverse()) this.#pile.append(this.#card(label));
    this.#stack();
  }
  protected layout(): void {}
  /** Les cartes du dessous dépassent un peu : on voit ce qu'il reste. */
  #stack(): void {
    const all = [...this.#pile.querySelectorAll<HTMLElement>(".toss:not(.gone)")].reverse();
    all.forEach((c, i) => { c.style.setProperty("--k", String(i)); c.classList.toggle("top", i === 0); });
  }
  #card(label: string): HTMLElement {
    const el = h("div", { class: "toss", "data-label": label }, icon(this.#skin.card), plate(label));
    let start: { x: number; id: number } | null = null, dx = 0;
    const lean = () => { el.style.translate = `${dx}px 0`; el.style.rotate = `${dx / 14}deg`; this.#doors.forEach((door, i) => door.classList.toggle("near", Math.abs(dx) > 40 && (dx > 0) === (i === 1))); };
    el.addEventListener("pointerdown", (e) => { if (this.locked || start || !el.classList.contains("top")) return; start = { x: e.clientX, id: e.pointerId }; el.setPointerCapture(e.pointerId); el.classList.add("held"); });
    el.addEventListener("pointermove", (e) => { if (start?.id !== e.pointerId || this.locked) return; dx = (e.clientX - start.x) * zoomOf(this.el); lean(); });
    const up = (e: PointerEvent, ok: boolean) => {
      if (start?.id !== e.pointerId) return;
      start = null; el.classList.remove("held");
      const side = dx > 0 ? 1 : 0, far = Math.abs(dx) > clamp(this.w * 0.09, 34, 90);
      this.#doors.forEach((x) => x.classList.remove("near"));
      if (ok && far && !this.locked) this.#throw(side); else { dx = 0; lean(); }
    };
    el.addEventListener("pointerup", (e) => up(e, true));
    el.addEventListener("pointercancel", (e) => up(e, false));
    return el;
  }
  #ready = true;
  /** La carte penche avec l'appareil ; à fond, elle part. Il faut se redresser avant de jeter la suivante. */
  tilt(side: number): void {
    if (this.locked) return;
    if (Math.abs(side) < 0.3) this.#ready = true;
    const card = this.#pile.querySelector<HTMLElement>(".toss.top:not(.held)");
    if (!card || !this.#ready) return;
    if (Math.abs(side) > 0.85) { this.#ready = false; card.style.translate = card.style.rotate = ""; this.#throw(side > 0 ? 1 : 0); return; }
    card.style.translate = `${side * 60}px 0`; card.style.rotate = `${side * 9}deg`;
  }
  #throw(side: number): void {
    const label = this.#left[0];
    if (this.locked || label === undefined) return;
    this.#left.shift();
    this.#bins[side]!.push(label);
    const el = this.#pile.querySelector<HTMLElement>(".toss.top")!;
    el.classList.add("gone", side ? "to-right" : "to-left");
    el.classList.remove("top");
    this.#stack();
    replay(this.#doors[side]!, "thud");
    this.d.cue("slider_move"); this.d.cue("piece_drop");
    this.d.answer({ kind: "bins", bins: this.#bins.map((b) => [...b]) });
  }
  reveal(): void {
    const { solution } = this.d;
    if (solution.kind !== "bins") return;
    this.#pile.replaceChildren();
    this.el.classList.add("solved");
    solution.bins.forEach((bin, i) => this.#doors[i]!.querySelector(".caught")!.replaceChildren(...bin.map((label) => {
      const p = plate(label);
      p.classList.add(this.#bins[1 - i]!.includes(label) ? "fixed" : "fine");
      return p;
    })));
  }
  key(key: string): boolean {
    if (this.locked || (key !== "ArrowLeft" && key !== "ArrowRight" && key !== "1" && key !== "2")) return false;
    this.#throw(key === "ArrowRight" || key === "2" ? 1 : 0);
    return true;
  }
}

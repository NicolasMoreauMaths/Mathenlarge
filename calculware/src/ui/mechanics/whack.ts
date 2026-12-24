import type { SkinOf } from "../../schemas/scenes.ts";
import { icon } from "../art.ts";
import { h, replay } from "../dom.ts";
import { Mechanic } from "./base.ts";
import type { Deps } from "./base.ts";
import { grade, kbd, longest, plate, truths } from "./sign.ts";

const HOLES = 6, UP_SEC = 2.1, EVERY_SEC = 0.42;
type Mole = { label: string; hole: number | null; left: number; hit: boolean };

/** Des têtes sortent des trous avec une pancarte : on ne tape que les bonnes. */
export class Whack extends Mechanic {
  #moles: Mole[];
  #queue: Mole[];
  #holes: HTMLElement[];
  #wait = 0;
  #next = 0;
  #hits: string[] = [];
  #skin: SkinOf<"whack">;

  constructor(d: Deps) {
    super(d, "whack");
    this.#skin = d.skin as SkinOf<"whack">;
    this.el.style.setProperty("--tint", this.#skin.tint);
    this.el.style.setProperty("--len", String(longest(d.view.choices)));
    this.#moles = d.view.choices.map((label) => ({ label, hole: null, left: 0, hit: false }));
    this.#queue = [...this.#moles];
    this.#holes = Array.from({ length: HOLES }, (_, i) => h("button", { type: "button", class: "hole", onpointerdown: () => this.#hit(i) }, h("span", { class: "peek" }), h("i", { class: "rim" }), kbd(i)));
    this.el.append(h("div", { class: "holes" }, ...this.#holes));
  }
  protected layout(): void {}
  tick(dt: number): void {
    if (this.locked) return;
    const t = dt * this.d.view.speed;
    for (const m of this.#moles) if (m.hole !== null && (m.left -= t) <= 0) { this.#holes[m.hole]!.classList.remove("up", "bonk"); m.hole = null; if (!m.hit) this.#queue.push(m); }
    this.#wait -= t;
    if (this.#wait > 0 || !this.#queue.length) return;
    const free = [0, 1, 2, 3, 4, 5].map((k) => (this.#next + k * 5) % HOLES).find((i) => !this.#moles.some((m) => m.hole === i));
    if (free === undefined) return;
    this.#wait = EVERY_SEC;
    this.#next = (free + 4) % HOLES;
    const m = this.#queue.shift()!, hole = this.#holes[free]!;
    m.hole = free; m.left = UP_SEC;
    hole.dataset.label = m.label;
    hole.querySelector(".peek")!.replaceChildren(icon(this.#skin.creature), plate(m.label));
    replay(hole, "up");
  }
  #hit(i: number): void {
    const m = this.#moles.find((x) => x.hole === i);
    if (this.locked || !m || m.hit) return;
    m.hit = true; m.left = 0.35;
    this.#hits.push(m.label);
    this.#holes[i]!.classList.add("bonk");
    this.d.cue("piece_drop");
    this.d.answer({ kind: "labels", labels: [...this.#hits] });
  }
  reveal(): void {
    const good = truths(this.d);
    this.el.classList.add("solved");
    this.#holes.forEach((hole, i) => {
      const m = this.#moles[i];
      hole.className = `hole ${m ? "up" : ""}`;
      hole.querySelector(".peek")!.replaceChildren(...(m ? [icon(this.#skin.creature), plate(m.label)] : []));
      if (m) grade(hole, good.includes(m.label), this.#hits.includes(m.label));
    });
  }
  key(key: string): boolean {
    const i = Number(key) - 1;
    if (this.locked || !this.#holes[i]) return false;
    this.#hit(i);
    return true;
  }
}

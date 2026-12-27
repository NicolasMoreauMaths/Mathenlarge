import type { SkinOf } from "../../schemas/scenes.ts";
import { icon } from "../art.ts";
import { h, replay } from "../dom.ts";
import { ease } from "./arena.ts";
import type { Spot } from "./arena.ts";
import type { Deps } from "./base.ts";
import { Composer } from "./dials.ts";

const FACES = ["front", "right", "back", "left", "top", "bottom"] as const;

/** Un dé vierge en volume : on le fait tourner du doigt, et on colle une gommette sur les faces qui gagnent. */
export class Cube extends Composer {
  #die = h("div", { class: "die" });
  #room = h("div", { class: "die-room" }, this.#die);
  #faces: HTMLElement[];
  #turn = { x: -26, y: -34 };
  #from: Spot | null = null;
  #far = 0;
  #spin = 0;
  /** Où le dé s'arrête : du côté des faces qui comptent. */
  #stop = -34;

  constructor(d: Deps) {
    super(d, "cube", "gesture.cube_ok");
    const s = d.skin as SkinOf<"cube">;
    this.#faces = FACES.map((f) => h("div", { class: `side-face f-${f}` }, icon(s.sticker)));
    this.#die.append(...this.#faces);
    this.el.style.setProperty("--die", s.die);
    this.el.append(this.#room, h("div", { class: "die-side" }, this.screen, this.ok));
    this.show();
    this.follow({
      down: (p) => { this.#from = p; this.#far = 0; },
      move: (p, held) => {
        if (!held || !this.#from) return;
        const dx = p.x - this.#from.x, dy = p.y - this.#from.y;
        this.#far += Math.hypot(dx, dy);
        this.#from = p;
        if (this.#far < 9) return;
        this.#turn.y += (this.d.view.mirror ? -dx : dx) * 0.75;
        this.#turn.x = Math.max(-80, Math.min(80, this.#turn.x - dy * 0.75));
        this.#pose();
      },
      up: (_, e) => {
        const face = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>(".side-face"), i = face ? this.#faces.indexOf(face) : -1;
        if (this.#far < 9 && i >= 0) this.#stick(i);
        this.#from = null;
      },
    });
  }
  #stick(i: number): void {
    if (this.locked) return;
    this.#faces[i]!.classList.toggle("on");
    this.d.cue("piece_drop");
    this.set(this.#faces.filter((f) => f.classList.contains("on")).length);
  }
  protected show(): void { super.show(); if (this.value < 2 && this.truth === null) { const u = this.screen.querySelector("i"); if (u) u.textContent = this.d.t("gesture.cube_one"); } }
  #pose(): void { this.#die.style.transform = `rotateX(${this.#turn.x}deg) rotateY(${this.#turn.y}deg)`; }
  protected arrange(): void { this.el.style.setProperty("--k", `${Math.min(this.hgt * (this.w > this.hgt * 1.05 ? 0.5 : 0.32), this.w * (this.w > this.hgt * 1.05 ? 0.28 : 0.48), 260)}px`); this.#pose(); }
  /** Une fois la réponse donnée, le dé roule sur lui-même : on voit toutes ses faces. */
  after(dt: number): void { if (this.#spin >= 1) return; this.#spin = Math.min(1, this.#spin + dt / 1.3); this.#turn.x = -26; this.#turn.y = this.#stop - 360 * (1 - ease(this.#spin)); this.#pose(); }
  reveal(): void {
    super.reveal();
    const on = this.#faces.filter((f) => f.classList.contains("on")), off = this.#faces.filter((f) => !on.includes(f)), want = this.truth ?? 0;
    const kept = [...on, ...off].slice(0, want);
    if (!kept.some((f) => f.matches(".f-front, .f-right, .f-top"))) this.#stop = 146;
    [...on, ...off].forEach((f, i) => { f.classList.toggle("on", i < want); f.classList.toggle("fine", i < want); });
  }
  key(key: string): boolean {
    if (this.locked) return false;
    const turn = { ArrowLeft: [0, -90], ArrowRight: [0, 90], ArrowUp: [1, 0], ArrowDown: [-1, 0] }[key];
    if (turn) { this.begin(); this.#turn.y += turn[1]!; if (turn[0]) this.#turn.x = turn[0]! * -30; this.#pose(); return true; }
    if (key === "Enter") { this.submit(); return true; }
    // Espace ou un chiffre : la première face encore vierge.
    if (key === " ") { const i = this.#faces.findIndex((f) => !f.classList.contains("on")); if (i >= 0) this.#stick(i); else replay(this.el, "nope"); return true; }
    if (key === "Backspace") { const i = this.#faces.findLastIndex((f) => f.classList.contains("on")); if (i >= 0) this.#stick(i); return true; }
    return false;
  }
}

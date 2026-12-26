import type { SkinOf } from "../../schemas/scenes.ts";
import { h, replay } from "../dom.ts";
import { Arena, wrap } from "./arena.ts";
import type { Spot, Tok } from "./arena.ts";
import type { Deps } from "./base.ts";

const RELOAD_SEC = 0.35;

/** Safari photo : tout le monde court, on cadre et on déclenche. */
export class Photo extends Arena {
  #frame = h("div", { class: "viewfinder" }, h("i"), h("i"), h("i"), h("i"), h("b"));
  #album = h("div", { class: "album-strip" });
  #p: Spot | null = null;
  #time = Math.random() * 9;
  #wait = 0;

  constructor(d: Deps) {
    const skin = d.skin as SkinOf<"photo">;
    super(d, "photo", skin.item, { keys: true });
    this.el.style.setProperty("--ground", skin.ground);
    this.stage.append(Object.assign(document.createElement("i"), { className: "soil" }));
    this.el.append(this.#frame, this.#album);
    this.follow({ down: (p) => { this.#p = p; this.#aim(); this.#snap(); }, move: (p) => { this.#p = p; this.#aim(); } });
  }
  protected arrange(): void {
    this.resize(Math.min(this.hgt * 0.27, this.w * 0.17), this.w * 0.32);
    this.el.style.setProperty("--soil", `${this.hgt * 0.45}px`);
    this.#p ??= { x: this.w / 2, y: this.hgt / 2 };
    this.#run(); this.#aim();
  }
  #run(): void {
    const n = this.toks.length, rows = Math.min(3, n), loop = this.w + this.s * 2.4;
    for (const t of this.left) {
      const r = t.i % rows, dir = r % 2 ? 1 : -1, x = wrap((r * 0.29 + 0.2 + Math.floor(t.i / rows) * 0.47 + dir * this.#time / (4.4 - r * 0.4)) * loop, loop) - this.s * 1.2;
      this.put(t, x, this.hgt * (0.2 + 0.6 * r / Math.max(1, rows - 1)) - Math.abs(Math.sin(this.#time * 7 + t.i)) * this.s * 0.16, `rotate(${Math.sin(this.#time * 7 + t.i) * 5}deg)`);
      t.el.classList.toggle("flip", dir > 0 !== this.d.view.mirror);
      t.el.style.zIndex = String(r + 1);
    }
  }
  #aim(): void { this.pose(this.#frame, this.#p!.x, this.#p!.y); }
  #snap(): void {
    if (this.#wait > 0) return;
    this.#wait = RELOAD_SEC;
    replay(this.#frame, "click");
    const t = this.nearest(this.#p!, this.s * 1.05);
    if (!t) { this.d.cue("key_press"); return; }
    this.#print(t);
    this.pick(t);
  }
  #print(t: Tok): void { this.#album.append(h("div", { class: "print" }, t.el.querySelector(".tok-in")!.cloneNode(true) as HTMLElement)); t.el.classList.add("away"); }
  tick(dt: number): void { if (this.locked || !this.w) return; this.#wait -= dt; this.#time += dt * this.d.view.speed; this.#run(); }
  reveal(): void { for (const t of this.toks) t.el.classList.remove("away", "flip"); this.#album.remove(); super.reveal(); }
  key(key: string): boolean { const t = this.byKey(key); if (!t) return false; this.begin(); this.#p = { x: t.x, y: t.y }; this.#aim(); this.#snap(); return true; }
}

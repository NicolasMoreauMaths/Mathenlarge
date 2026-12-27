import type { SkinOf } from "../../schemas/scenes.ts";
import { icon } from "../art.ts";
import { clamp, h, press, replay } from "../dom.ts";
import { Arena, ease } from "./arena.ts";
import type { Deps } from "./base.ts";
import { GOOD, ink, line, rect, text } from "./draw.ts";

type Weight = { el: HTMLElement; side: 0 | 1; gone: number | null };

/** Une balance en équilibre et une caisse mystère : on retire des poids, autant de chaque côté, jusqu'à ce qu'elle soit seule. */
export class Unload extends Arena {
  #sheet = this.sheet();
  #skin: SkinOf<"unload">;
  #weights: Weight[];
  #box: HTMLElement;
  #ok: HTMLButtonElement;
  #lean = 0;
  #truth = false;

  constructor(d: Deps) {
    super(d, "unload", null, { labels: [] });
    this.#skin = d.skin as SkinOf<"unload">;
    const make = (side: 0 | 1): Weight => {
      const el = h("button", { type: "button", class: "actor kilo", tabindex: "-1", "aria-label": d.t("gesture.unload") }, icon(this.#skin.weight)), w: Weight = { el, side, gone: null };
      press(el, () => this.#off(w));
      this.el.append(el);
      return w;
    };
    this.#weights = [...Array.from({ length: d.view.kit.a as number }, () => make(0)), ...Array.from({ length: d.view.kit.b as number }, () => make(1))];
    this.#box = this.prop(this.#skin.box, "mystery");
    this.#ok = this.button(d.t("gesture.unload_ok"), "do-it", () => this.#send());
    this.el.append(this.#ok);
    this.#paintOk();
  }
  #on(side: 0 | 1): Weight[] { return this.#weights.filter((w) => w.side === side && w.gone === null); }
  #off(w: Weight): void {
    if (this.locked || w.gone !== null) return;
    this.begin();
    w.gone = 0;
    this.d.cue("throw");
    // Tant qu'il reste des poids à côté de la caisse, on ne sait pas ce qu'elle pèse.
    if (!this.#on(0).length) this.d.draft({ kind: "value", value: this.#on(1).length });
    this.#paintOk();
  }
  #paintOk(): void { this.#ok.classList.toggle("asleep", this.#on(0).length > 0); }
  #send(): void { if (this.#on(0).length) { replay(this.#ok, "shake"); replay(this.el, "nope"); return; } this.d.answer({ kind: "value", value: this.#on(1).length }); }
  get #x(): number { return this.d.solution.kind === "number" ? this.d.solution.value : 0; }
  tick(dt: number): void {
    if (!this.w) return;
    for (const w of this.#weights) if (w.gone !== null) w.gone = Math.min(1, w.gone + dt / 0.35);
    const gap = this.#on(1).length - this.#on(0).length - this.#x;
    this.#lean += (clamp(gap * 3.4, -13, 13) - this.#lean) * Math.min(1, dt * 9);
    this.#draw();
  }
  after(dt: number): void { this.tick(dt); }
  protected arrange(): void { this.#draw(); }
  #draw(): void {
    if (!this.w) return;
    const wide = this.w > this.hgt * 1.05, cx = this.w / 2, y = this.hgt * (wide ? 0.62 : 0.58), arm = this.w * (wide ? 0.27 : 0.255), pw = this.w * (wide ? 0.4 : 0.46), a = this.#lean * Math.PI / 180, s = this.#skin;
    const end = (k: -1 | 1) => ({ x: cx + k * arm * Math.cos(a), y: y + k * arm * Math.sin(a) });
    const L = end(-1), R = end(1), p = clamp(Math.min(pw / 5.4, this.hgt * 0.15), 34, 84), foot = this.hgt * 0.92;
    let out = `<path d="M0 ${foot}H${this.w}V${this.hgt}H0Z" fill="${s.ground}"/>${line(0, foot, this.w, foot, 6)}<path d="M${cx - 12} ${y}h24l14 ${foot - y}h-52Z" fill="#C3CBDD" ${ink(6)}/>${line(L.x, L.y, R.x, R.y, 17)}${line(L.x, L.y, R.x, R.y, 7, "#FFD23F")}<circle cx="${cx}" cy="${y}" r="15" fill="#E5203A" ${ink(5)}/>`;
    const tray = (q: { x: number; y: number }, good: boolean) => rect(q.x - pw / 2, q.y - 24, pw, 18, 9, good ? GOOD : "#fff", 5) + line(q.x, q.y - 6, q.x, q.y, 9);
    out += tray(L, false) + tray(R, this.#truth);
    const top = (q: { y: number }) => q.y - 26;
    if (this.#truth) out += text(cx, this.hgt * 0.12, `? = ${this.#x} ${this.d.view.unit ?? ""}`, Math.min(this.hgt * 0.13, 48), "middle", GOOD, `stroke="#fff" stroke-width="9" paint-order="stroke"`);
    this.#sheet.innerHTML = out;
    // À gauche : la caisse, puis ses poids en rangées de deux. À droite : des rangées de cinq.
    const big = p * 1.75;
    this.#box.style.setProperty("--p", `${big}px`);
    this.pose(this.#box, L.x - pw / 2 + big / 2 + 3, top(L) - big * 0.46);
    for (const side of [0, 1] as const) {
      const q = side ? R : L, room = side ? pw : pw - big - 6, cols = Math.max(1, Math.floor(room / (p * 0.92))), x0 = side ? q.x - Math.min(cols, 5) * p * 0.46 : q.x - pw / 2 + big + 6;
      this.#weights.filter((w) => w.side === side).forEach((w, i) => {
        const c = i % Math.min(cols, 5), r = Math.floor(i / Math.min(cols, 5)), out2 = w.gone ?? 0, k = ease(out2);
        w.el.style.setProperty("--p", `${p}px`);
        w.el.style.opacity = String(1 - out2 ** 2);
        w.el.style.pointerEvents = w.gone === null ? "auto" : "none";
        this.pose(w.el, x0 + (c + 0.5) * p * 0.92 + (side ? 1 : -1) * k * 60, top(q) - (r + 0.48) * p * 0.86 - k * this.hgt * 0.3, `rotate(${k * 120}deg)`);
      });
    }
  }
  reveal(): void {
    this.#truth = true;
    const x = this.#x;
    this.#weights.filter((w) => w.side === 0).forEach((w) => { w.gone = 1; });
    this.#weights.filter((w) => w.side === 1).forEach((w, i) => { w.gone = i < x ? null : 1; });
    this.el.classList.add("told");
    this.#draw();
  }
  key(key: string): boolean {
    if (this.locked) return false;
    const m = this.d.view.mirror, side = key === (m ? "ArrowRight" : "ArrowLeft") ? 0 : key === (m ? "ArrowLeft" : "ArrowRight") ? 1 : null;
    if (side !== null) { const w = this.#on(side).at(-1); if (w) this.#off(w); return true; }
    if (key === "Enter" || key === " ") { this.#send(); return true; }
    return false;
  }
}

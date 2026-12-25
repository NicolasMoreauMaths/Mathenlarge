import { itemsOf } from "../../engine/math/solve.ts";
import type { SkinOf } from "../../schemas/scenes.ts";
import { icon } from "../art.ts";
import { h, replay } from "../dom.ts";
import { Mechanic } from "./base.ts";
import type { Deps } from "./base.ts";
import { GOOD, INK } from "./draw.ts";
import { kbd, longest, plate, spot } from "./sign.ts";

type End = { label: string; side: 0 | 1; el: HTMLElement; to: End | null };

/** Relier deux colonnes : on tire un fil d'une étiquette à son amie, ou on les touche l'une après l'autre. */
export class Link extends Mechanic {
  #ends: End[][];
  #order: string[];
  #held: End | null = null;
  #finger: { x: number; y: number } | null = null;
  #svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  #truth: [End, End][] = [];

  constructor(d: Deps) {
    super(d, "link");
    const skin = d.skin as SkinOf<"link">, rule = d.view.microgame.validator_rule as { over: string };
    this.#order = itemsOf(d.view.microgame, d.params, rule.over).map((it) => it.label);
    this.el.style.setProperty("--tint", skin.tint);
    this.el.style.setProperty("--len", String(longest([...d.view.choices, ...d.view.partners])));
    this.el.style.setProperty("--n", String(d.view.choices.length));
    const col = (labels: string[], side: 0 | 1, art: string): End[] => labels.map((label, i) => ({ label, side, to: null, el: h("button", { type: "button", class: "plug", "data-label": label, "data-side": side }, icon(art), plate(label), h("i", { class: "pin" }), kbd(i)) }));
    this.#ends = [col(d.view.choices, 0, skin.left_art), col(d.view.partners, 1, skin.right_art)];
    this.#svg.setAttribute("aria-hidden", "true");
    this.el.append(...this.#ends.map((c, i) => h("div", { class: `col c${i}` }, ...c.map((e) => e.el))), this.#svg);
    /** second : l'autre bout, touché après le premier. Le fil se noue au relâchement, comme quand on tire. */
    let from: End | null = null, second: End | null = null, moved = false;
    this.el.addEventListener("pointerdown", (e) => {
      const end = this.#under(e);
      if (this.locked || !end || end.to) return;
      this.el.setPointerCapture(e.pointerId);
      moved = false;
      if (this.#held && this.#held.side !== end.side) { second = end; end.el.classList.add("near"); return; }
      from = end; this.#hold(end);
      this.d.cue("ui_click");
    });
    this.el.addEventListener("pointermove", (e) => {
      // Tiré ailleurs : c'était un nouveau fil, pas le deuxième bout de l'autre.
      if (second && !this.locked && this.#under(e) !== second) { from = second; second = null; this.#hold(from); }
      if (!from || this.locked) return;
      moved = true; this.#finger = spot(this.el, e);
      const over = this.#under(e);
      for (const x of this.#ends.flat()) x.el.classList.toggle("near", x === over && x.side !== from.side && !x.to);
      this.#draw();
    });
    this.el.addEventListener("pointerup", (e) => {
      if (second) {
        const a = this.#held, b = second;
        second = null; b.el.classList.remove("near");
        if (a && !this.locked && this.#under(e) === b) { this.#hold(null); this.#join(a, b); }
        return;
      }
      if (!from) return;
      const a = from, b = moved ? this.#under(e) : null;
      from = null; this.#finger = null;
      for (const x of this.#ends.flat()) x.el.classList.remove("near");
      if (b && b.side !== a.side && !b.to && !this.locked) { this.#hold(null); this.#join(a, b); } else this.#draw();
    });
    this.el.addEventListener("pointercancel", () => { second?.el.classList.remove("near"); from = second = null; this.#finger = null; this.#draw(); });
  }
  protected layout(): void { this.#svg.setAttribute("viewBox", `0 0 ${this.w} ${this.hgt}`); this.#draw(); }
  #under(e: PointerEvent): End | null { const hit = document.elementFromPoint(e.clientX, e.clientY)?.closest(".plug"); return this.#ends.flat().find((x) => x.el === hit) ?? null; }
  #hold(end: End | null): void { this.#held = end; for (const x of this.#ends.flat()) x.el.classList.toggle("chosen", x === end); }
  #pin(x: End): { x: number; y: number } {
    const r = x.el.getBoundingClientRect(), b = this.el.getBoundingClientRect(), k = this.w / (b.width || 1);
    return { x: ((x.side ? r.left : r.right) - b.left) * k, y: (r.top + r.height / 2 - b.top) * k };
  }
  #wire(a: { x: number; y: number }, b: { x: number; y: number }, color: string, cls = ""): string {
    const mid = (a.x + b.x) / 2, path = `M${a.x} ${a.y}C${mid} ${a.y + 14} ${mid} ${b.y + 14} ${b.x} ${b.y}`;
    return `<path d="${path}" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><path d="${path}" fill="none" stroke="${color}" stroke-width="7" stroke-linecap="round" class="${cls}"/>`;
  }
  #draw(): void {
    let out = this.#ends[0]!.filter((x) => x.to && !this.#truth.length).map((x) => this.#wire(this.#pin(x), this.#pin(x.to!), "#FFD23F")).join("");
    if (this.#held && this.#finger) out += this.#wire(this.#pin(this.#held), this.#finger, "#FF5CA8");
    out += this.#truth.map(([a, b]) => this.#wire(this.#pin(a), this.#pin(b), GOOD, "truth")).join("");
    this.#svg.innerHTML = out;
  }
  #join(a: End, b: End): void {
    a.to = b; b.to = a;
    for (const x of [a, b]) { x.el.classList.add("joined"); replay(x.el, "thud"); }
    this.#draw();
    this.d.cue("piece_drop");
    this.d.answer({ kind: "bins", bins: this.#order.map((l) => { const e = this.#ends[0]!.find((x) => x.label === l); return e?.to ? [e.to.label] : []; }) });
  }
  reveal(): void {
    const { solution } = this.d;
    if (solution.kind !== "bins") return;
    this.#hold(null);
    this.#order.forEach((l, i) => {
      const a = this.#ends[0]!.find((x) => x.label === l), b = this.#ends[1]!.find((x) => x.label === solution.bins[i]![0]);
      if (!a || !b) return;
      const bad = a.to !== null && a.to !== b;
      for (const x of [a, b]) x.el.classList.add(bad ? "fixed" : "good");
      this.#truth.push([a, b]);
    });
    this.#draw();
  }
  key(key: string): boolean {
    const side = this.#held ? 1 : 0, end = this.#ends[side]![Number(key) - 1];
    if (key === "Escape" && this.#held) { this.#hold(null); return true; }
    if (this.locked || !end || end.to) return false;
    if (this.#held) { const a = this.#held; this.#hold(null); this.#join(a, end); } else this.#hold(end);
    return true;
  }
}

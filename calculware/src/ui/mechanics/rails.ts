import type { SkinOf } from "../../schemas/scenes.ts";
import { h, replay } from "../dom.ts";
import { Arena } from "./arena.ts";
import type { Spot } from "./arena.ts";
import type { Deps } from "./base.ts";
import { INK } from "./draw.ts";
import { truths } from "./sign.ts";

/** Durée de chaque tronçon, à la vitesse 1. */
const LEGS = [3.4, 1.8, 1];
/** Sifflet : le train file tout droit. */
const RUSH = 5;

type Leg = { from: Spot; to: Spot };

/** Un train avance tout seul : on règle les aiguillages pour qu'il entre dans la bonne gare. */
export class Rails extends Arena {
  #sheet = this.sheet();
  #train: HTMLElement;
  /** Aiguillage de tête, puis celui du haut et celui du bas. 0 : vers le haut, 1 : vers le bas. */
  #set: [number, number, number];
  #levers: HTMLButtonElement[];
  #leg = 0;
  #k = 0;
  #fast = false;
  /** Où est le train. */
  #at: Spot = { x: 0, y: 0 };
  #end = false;

  constructor(d: Deps) {
    const skin = d.skin as SkinOf<"rails">, n = d.view.choices.length, goal = d.view.choices.findIndex((c) => truths(d).includes(c));
    super(d, "rails", skin.station);
    // Au départ, les aiguillages ne mènent jamais à la bonne gare : il faut agir.
    const bit = () => +(Math.random() < 0.5);
    do this.#set = [bit(), bit(), bit()]; while (this.#station(n) === goal);
    this.#train = this.prop(skin.train, "train");
    // Le clic ne sert qu'aux aides à la navigation : au doigt et à la souris, c'est #press qui décide.
    this.#levers = [0, 1, 2].map((k) => h("button", { type: "button", class: "switch", onclick: (e: MouseEvent) => { if (!e.detail && !(e as PointerEvent).pointerType) this.#flip(k); } }, h("i"), h("kbd", {}, String(k + 1))) as HTMLButtonElement);
    if (n === 3) this.#levers[1]!.hidden = true;
    this.el.append(...this.#levers);
    // Dès que le doigt se pose : après, le train est passé et c'est lui qui se trouve dessous.
    this.el.addEventListener("pointerdown", (e) => this.#press(this.at(e)));
  }
  /** À trois gares, la voie du haut est directe. */
  #station(n: number): number { const [a, b, c] = this.#set; return n === 3 ? (a ? 1 + c : 0) : a * 2 + (a ? c : b); }
  /** Un doigt est large : sur un aiguillage, c'est lui ; à côté, c'est ce qu'il y a de plus proche. */
  #press(p: Spot): void {
    if (this.locked) return;
    const { a, b, c } = this.#nodes, away = (q: Spot) => Math.hypot(p.x - q.x, p.y - q.y), r = this.#levers[0]!.offsetWidth / 2;
    const [k, gap] = [a, b, c].map((q, i) => [i, this.#levers[i]!.hidden || this.#leg > (i ? 1 : 0) ? Infinity : away(q)] as const).reduce((m, x) => (x[1] < m[1] ? x : m));
    const train = away(this.#at);
    if (gap <= r || (gap < train && gap < r * 1.7)) this.#flip(k);
    else if (train < Math.max(this.#train.offsetWidth * 0.7, 44)) { this.#fast = true; this.begin(); this.d.cue("bounce"); }
  }
  #flip(k: number): void {
    if (this.locked || this.#leg > (k ? 1 : 0)) return;
    this.begin();
    this.#set[k] = 1 - this.#set[k]!;
    this.d.cue("ui_click");
    replay(this.#levers[k]!, "hit");
    this.#track();
  }
  #y(i: number): number { return this.hgt * (i + 0.5) / this.toks.length; }
  get #nodes() {
    const n = this.toks.length, last = n - 1;
    return { start: { x: -this.s * 0.2, y: this.hgt / 2 }, a: { x: this.w * 0.27, y: this.hgt / 2 }, b: { x: this.w * 0.5, y: n === 3 ? this.#y(0) : (this.#y(0) + this.#y(1)) / 2 }, c: { x: this.w * 0.5, y: (this.#y(last - 1) + this.#y(last)) / 2 } };
  }
  #door(i: number): Spot { return { x: this.w * 0.76, y: this.#y(i) }; }
  #legs(): Leg[] {
    const { start, a, b, c } = this.#nodes, mid = this.#set[0] ? c : b, to = this.#door(this.#station(this.toks.length));
    return [{ from: start, to: a }, { from: a, to: mid }, { from: mid, to }];
  }
  protected arrange(): void {
    this.resize(Math.min(this.hgt / this.toks.length * 0.8, this.w * 0.12), this.w * 0.26);
    this.toks.forEach((t) => this.settle(t, this.w * 0.875, this.#y(t.i)));
    this.#train.style.setProperty("--p", `${Math.min(this.hgt * 0.25, this.w * 0.12)}px`);
    const { a, b, c } = this.#nodes;
    [a, b, c].forEach((p, k) => this.pose(this.#levers[k]!, p.x, p.y));
    this.#track();
  }
  #curve(l: Leg): string { const m = (l.from.x + l.to.x) / 2; return `M${l.from.x} ${l.from.y}C${m} ${l.from.y} ${m} ${l.to.y} ${l.to.x} ${l.to.y}`; }
  #track(): void {
    if (!this.w) return;
    const { start, a, b, c } = this.#nodes, n = this.toks.length;
    const all: Leg[] = [{ from: start, to: a }, { from: a, to: b }, { from: a, to: c }, ...(n === 3 ? [[b, 0], [c, 1], [c, 2]] : [[b, 0], [b, 1], [c, 2], [c, 3]]).map(([p, i]) => ({ from: p as Spot, to: this.#door(i as number) }))];
    const draw = (l: Leg, on: boolean) => `<path d="${this.#curve(l)}" fill="none" stroke="${INK}" stroke-width="22"/><path d="${this.#curve(l)}" fill="none" stroke="${on ? "#FFD23F" : "#B9B4C7"}" stroke-width="13"/><path d="${this.#curve(l)}" fill="none" stroke="${INK}" stroke-width="13" stroke-dasharray="4 15" opacity=".5"/>`;
    // La voie choisie se dessine en dernier : elle passe au-dessus des autres.
    this.#sheet.innerHTML = all.map((l) => draw(l, false)).join("") + this.#legs().map((l) => draw(l, true)).join("");
    this.#levers.forEach((b, k) => b.style.setProperty("--dir", `${this.#set[k] ? 32 : -32}deg`));
    this.#ride();
  }
  #ride(): void {
    const l = this.#legs()[Math.min(this.#leg, 2)]!, t = Math.min(1, this.#k), m = (l.from.x + l.to.x) / 2, u = 1 - t;
    const at = (p: number, q: number, r: number, s: number) => u ** 3 * p + 3 * u * u * t * q + 3 * u * t * t * r + t ** 3 * s;
    const dx = 3 * u * u * (m - l.from.x) + 3 * t * t * (l.to.x - m), dy = 6 * u * t * (l.to.y - l.from.y), a = Math.atan2(dy, dx || 1) * 180 / Math.PI;
    this.#at = { x: at(l.from.x, m, m, l.to.x), y: at(l.from.y, l.from.y, l.to.y, l.to.y) };
    this.pose(this.#train, this.#at.x, this.#at.y, `rotate(${this.d.view.mirror ? -a : a}deg)${this.d.view.mirror ? " scaleX(-1)" : ""}`);
  }
  tick(dt: number): void {
    if (this.locked || !this.w || this.#end) return;
    this.#k += dt * this.d.view.speed * (this.#fast ? RUSH : 1) / LEGS[this.#leg]!;
    if (this.#k >= 1) {
      this.#k -= 1; this.#leg++;
      if (this.#leg <= 2) this.d.cue("slider_move");
      this.#levers.forEach((b, k) => b.classList.toggle("spent", this.#leg > (k ? 1 : 0)));
      if (this.#leg > 2) { this.#leg = 2; this.#k = 1; this.#end = true; this.#ride(); this.pick(this.toks[this.#station(this.toks.length)]!); return; }
    }
    this.#ride();
  }
  key(key: string): boolean {
    if (this.locked) return false;
    if (key === " " || key === "Enter") { this.#fast = true; this.begin(); return true; }
    const k = Number(key) - 1;
    if (!(k >= 0 && k < 3) || this.#levers[k]!.hidden) return false;
    this.#flip(k);
    return true;
  }
}

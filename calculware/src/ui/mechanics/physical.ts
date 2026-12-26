// Ce qu'ont en commun les gestes à vraie pesanteur : un monde de taille fixe, centré dans le cabinet.

import { h, replay } from "../dom.ts";
import { Flat } from "../physics/flat.ts";
import type { Make, Thing } from "../physics/flat.ts";
import { Mechanic } from "./base.ts";
import type { Deps } from "./base.ts";
import { longest, spot } from "./sign.ts";

/** Taille du monde, la même partout : tout le monde joue la même partie, sur téléphone comme sur grand écran. */
export const WIDE = 13, HIGH = 8;
/** Hauteur de sol que l'on voit, en vue de côté. */
const FLOOR = 0.55;

export abstract class PhysicalMechanic extends Mechanic {
  protected flat: Flat;
  /** Pixels par unité, et place du point (0 ; 0) du monde. */
  protected u = 1;
  protected ox = 0;
  protected oy = 0;
  /** Lignes tracées par-dessus le décor : élastique, visée. */
  protected ink: SVGSVGElement;
  /** Derrière les objets : cordes, câbles, rails. */
  protected back: SVGSVGElement;
  /** Jeu en miroir : tout le décor passe de l'autre côté, comme dans un miroir. Les étiquettes restent lisibles. */
  protected flip: 1 | -1;
  /** Vue de côté : le sol est en bas. Vue de dessus : le milieu est au milieu. */
  #above: boolean;

  constructor(d: Deps, cls: string, gravity: number, above = false) {
    super(d, `physical ${cls}`);
    this.#above = above;
    this.flat = new Flat(gravity);
    this.flip = d.view.mirror ? -1 : 1;
    this.el.classList.toggle("mirror", d.view.mirror);
    this.ink = this.sheet("");
    this.back = this.sheet("back");
    this.el.style.setProperty("--len", String(longest(d.view.choices)));
    this.el.append(this.back, this.ink);
    this.el.tabIndex = 0;
  }
  /** Une feuille où tracer des lignes, dans les unités du monde. */
  protected sheet(cls: string): SVGSVGElement {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", `ink ${cls}`);
    svg.setAttribute("aria-hidden", "true");
    this.#sheets.push(svg);
    return svg;
  }
  #sheets: SVGSVGElement[] = [];
  /** Le sol, et des murs pour garder sous les yeux ce qui s'éparpille. */
  protected floor(group = 1, walls = true): void {
    this.flat.solid({ x: 0, y: -2, w: 80, h: 4, mass: 0 }).collisionFilterGroup = group;
    if (walls) for (const x of [-7.4, 7.4]) this.flat.solid({ x, y: 20, w: 1, h: 60, mass: 0 }).collisionFilterGroup = group;
    this.el.prepend(h("div", { class: "floor" }));
  }
  /** L'objet le plus près du doigt, s'il en est à moins de « margin ». */
  protected nearest<T extends { thing: Thing }>(list: T[], p: { x: number; y: number }, margin: number): T | null {
    let best: T | null = null, gap = margin;
    for (const it of list) {
      const { thing: { body: { position: b }, w, h: high } } = it, far = Math.max(Math.abs(b.x - p.x) - w / 2, Math.abs(b.y - p.y) - high / 2);
      if (far < gap) { gap = far; best = it; }
    }
    return best;
  }
  /** Où l'on range les objets : le cabinet, ou un plateau qui penche. */
  protected get ground(): HTMLElement { return this.el; }
  /** Place du point (0 ; 0) dans ce rangement. */
  protected get home(): { x: number; y: number } { return { x: this.ox, y: this.oy }; }
  protected put(m: Omit<Make, "el">, cls: string, ...kids: (HTMLElement | null)[]): Thing {
    const t = this.flat.add({ ...m, el: h("div", { class: `thing ${cls}` }, h("div", { class: "skin" }, ...kids)) });
    this.ground.append(t.el);
    return t;
  }
  protected layout(): void {
    this.u = this.#above ? Math.min(this.w / (WIDE + 0.9), this.hgt / (HIGH + 0.4)) : Math.min(this.w / WIDE, this.hgt / (HIGH + FLOOR));
    this.ox = this.w / 2;
    this.oy = this.#above ? this.hgt / 2 : this.hgt - FLOOR * this.u;
    // La main qui montre le geste se place, elle aussi, dans ce monde.
    for (const el of [this.el, this.el.parentElement]) el?.style.setProperty("--u", `${this.u}px`);
    this.el.style.setProperty("--floor", `${this.hgt - this.oy}px`);
    for (const s of this.#sheets) s.setAttribute("viewBox", `${-this.ox / this.u} ${-this.oy / this.u} ${this.w / this.u} ${this.hgt / this.u}`);
    for (const t of this.flat.things) { t.el.style.width = `${t.w * this.u}px`; t.el.style.height = `${t.h * this.u}px`; }
    this.paint();
  }
  /** Position du doigt dans le monde. */
  protected where(e: PointerEvent): { x: number; y: number } {
    const p = spot(this.el, e);
    return { x: this.flip * (p.x - this.ox) / this.u, y: (this.oy - p.y) / this.u };
  }
  /** Vitesse du monde : celle du jeu, sauf pour ce qui se dirige à la main. */
  protected get pace(): number { return this.d.view.speed; }
  tick(dt: number): void { this.#run(dt); }
  after(dt: number): void { this.#run(dt); }
  #run(dt: number): void {
    if (!this.w) return;
    this.flat.run(dt * this.pace, (s) => this.each(s));
    this.settle();
    this.paint();
  }
  /** Le joueur s'y met : la main qui montrait le geste s'en va. */
  protected begin(): void { this.el.parentElement?.querySelector(".demo")?.remove(); }
  /** À chaque pas du monde. */
  protected each(_dt: number): void {}
  /** Après les pas : c'est ici que l'on répond, jamais au milieu d'un calcul. */
  protected settle(): void {}
  protected paint(): void {
    for (const t of this.flat.things) this.pose(t);
  }
  protected pose(t: Thing): void {
    const p = this.flat.at(t), o = this.home;
    const a = (-this.flip * p.a).toFixed(4), pose = `translate(${(o.x + (this.flip * (p.x + t.dx) - t.w / 2) * this.u).toFixed(2)}px, ${(o.y - (p.y + t.dy + t.h / 2) * this.u).toFixed(2)}px) ${t.spins ? "" : `rotate(${a}rad)`} scale(${t.sx.toFixed(3)}, ${t.sy.toFixed(3)})`;
    // Ce qui n'a pas bougé ne coûte rien.
    if (pose === this.#poses.get(t)) return;
    this.#poses.set(t, pose);
    t.el.style.transform = pose;
    if (t.spins) t.spins.style.transform = `rotate(${a}rad)`;
  }
  #poses = new WeakMap<Thing, string>();
  /** Un dessin qui claque à un endroit du monde, puis s'efface. */
  protected puff(art: HTMLElement, x: number, y: number, size: number): void {
    const o = this.home, el = h("div", { class: "puff", style: `left:${o.x + this.flip * x * this.u}px;top:${o.y - y * this.u}px;width:${size * this.u}px;height:${size * this.u}px` }, art);
    this.ground.append(el);
    el.addEventListener("animationend", () => el.remove());
  }
  /** Le cabinet encaisse le choc. */
  protected jolt(): void { replay(this.el, "jolted"); }
}

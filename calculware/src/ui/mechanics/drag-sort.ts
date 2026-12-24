import type { SkinOf } from "../../schemas/scenes.ts";
import { icon } from "../art.ts";
import { h, replay } from "../dom.ts";
import { mathHtml } from "../math-text.ts";
import { zoomOf } from "./sign.ts";
import { Mechanic } from "./base.ts";
import type { Deps } from "./base.ts";
import { FigureBox } from "./figures.ts";

type Card = { label: string; el: HTMLElement; home: HTMLElement; at: number | null };

/** Étiquettes à glisser : dans l'ordre (une par case), ou par familles (plusieurs par case).
 *  On peut aussi toucher : l'étiquette va dans la première case libre, ou dans la case touchée ensuite. */
export class DragSort extends Mechanic {
  #cards: Card[] = [];
  #slots: HTMLElement[] = [];
  #bins: boolean;
  #chosen: Card | null = null;
  #figure: FigureBox | null;

  constructor(d: Deps) {
    super(d, `drag-sort ${d.view.figure ? "has-figure" : ""}`);
    const skin = d.skin as SkinOf<"drag_sort">, names = (d.view.microgame.view as { slots: string[] }).slots;
    this.#bins = d.view.microgame.validator_rule.check === "bins";
    this.el.classList.add(this.#bins ? "bins" : "order");
    this.el.style.setProperty("--tint", skin.tint);
    this.#figure = d.view.figure ? new FigureBox(d) : null;
    const n = d.view.choices.length, count = this.#bins ? names.length : n;
    this.el.style.setProperty("--n", String(Math.max(count, n)));
    for (let i = 0; i < count; i++) {
      const name = this.#bins ? names[i]! : i === 0 ? names[0]! : i === count - 1 ? names[names.length - 1]! : "";
      const well = h("div", { class: "well", onclick: () => this.#tapSlot(i) });
      this.#slots.push(well);
      if (!this.#bins && i) well.dataset.sign = "<";
      well.dataset.name = name;
    }
    const tray = h("div", { class: "tray" });
    d.view.choices.forEach((label, i) => {
      const home = h("div", { class: "home" });
      const el = h("button", { type: "button", class: "tag" }, icon(skin.card), h("span", { class: "card-label", html: mathHtml(label) }), h("kbd", {}, String(i + 1)));
      const card: Card = { label, el, home, at: null };
      this.#cards.push(card);
      this.#grab(card);
      home.append(el);
      tray.append(home);
    });
    this.el.append(...(this.#figure ? [this.#figure.el] : []), h("div", { class: "board" },
      h("div", { class: "slots" }, ...this.#slots.map((s) => h("div", { class: "slot" }, s, h("span", { class: "slot-name" }, s.dataset.name || "\u00A0")))), tray));
  }
  protected layout(): void { this.#figure?.render(); }

  // ── Glisser ou toucher ──
  #grab(card: Card): void {
    const { el } = card;
    let start: { x: number; y: number; id: number } | null = null, moved = false;
    el.addEventListener("pointerdown", (e) => {
      if (this.locked || start) return;
      start = { x: e.clientX, y: e.clientY, id: e.pointerId };
      moved = false;
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener("pointermove", (e) => {
      if (!start || e.pointerId !== start.id || this.locked) return;
      const k = zoomOf(this.el), dx = (e.clientX - start.x) * k, dy = (e.clientY - start.y) * k;
      if (!moved && Math.hypot(dx, dy) < 7) return;
      if (!moved) { moved = true; el.classList.add("held"); this.el.classList.add("dragging"); this.#select(null); }
      el.style.translate = `${dx}px ${dy}px`;
      const near = this.#nearest(el);
      this.#slots.forEach((s, i) => s.classList.toggle("near", i === near));
    });
    const drop = (e: PointerEvent, cancelled: boolean) => {
      if (!start || e.pointerId !== start.id) return;
      start = null;
      if (!moved) return;
      const near = cancelled || this.locked ? null : this.#nearest(el);
      this.#slots.forEach((s) => s.classList.remove("near"));
      this.el.classList.remove("dragging");
      el.classList.remove("held");
      this.#move(card, near);
      // Le clic qui suit un glisser ne compte pas.
      setTimeout(() => { moved = false; });
    };
    el.addEventListener("pointerup", (e) => drop(e, false));
    el.addEventListener("pointercancel", (e) => drop(e, true));
    el.addEventListener("click", (e) => { e.stopPropagation(); if (!moved) this.#tap(card); });
  }
  /** La case la plus proche de l'étiquette tenue, avec beaucoup de marge. */
  #nearest(el: HTMLElement): number | null {
    const a = el.getBoundingClientRect(), x = a.left + a.width / 2, y = a.top + a.height / 2;
    let best: number | null = null, far = Infinity;
    this.#slots.forEach((s, i) => {
      const r = s.getBoundingClientRect();
      const dx = Math.max(0, r.left - x, x - r.right), dy = Math.max(0, r.top - y, y - r.bottom), d = Math.hypot(dx, dy) + Math.hypot(x - r.left - r.width / 2, y - r.top - r.height / 2) * 0.01;
      if (d < far) { far = d; best = i; }
    });
    return far < Math.max(60, a.height * 0.9) ? best : null;
  }
  #select(card: Card | null): void {
    this.#chosen = card;
    for (const c of this.#cards) c.el.classList.toggle("chosen", c === card);
    this.el.classList.toggle("choosing", card !== null);
  }
  #tap(card: Card): void {
    if (this.locked) return;
    if (card.at !== null) {
      // Une étiquette choisie peut être posée sur une case déjà occupée.
      if (this.#chosen && this.#chosen !== card) return this.#tapSlot(card.at);
      return this.#move(card, null);
    }
    if (this.#bins) { this.d.cue("ui_click"); return this.#select(this.#chosen === card ? null : card); }
    const free = this.#slots.findIndex((_, i) => !this.#cards.some((c) => c.at === i));
    if (free >= 0) this.#move(card, free);
  }
  #tapSlot(i: number): void { if (!this.locked && this.#chosen) this.#move(this.#chosen, i); }

  /** Déplace une étiquette (null : retour à sa place) ; celle qu'elle remplace lui cède sa case. */
  #move(card: Card, to: number | null): void {
    const touched = new Set([card]), from = card.at;
    const before = new Map(this.#cards.map((c) => [c, c.el.getBoundingClientRect()]));
    if (to !== null && !this.#bins) { const other = this.#cards.find((c) => c.at === to && c !== card); if (other) { other.at = from; touched.add(other); } }
    card.at = to;
    this.#select(null);
    for (const c of touched) { c.el.style.translate = ""; (c.at === null ? c.home : this.#slots[c.at]!).append(c.el); }
    // L'étiquette rejoint sa case en glissant depuis l'endroit où on l'a lâchée.
    if (!document.documentElement.classList.contains("calm")) for (const c of this.#cards) {
      const a = before.get(c)!, b = c.el.getBoundingClientRect(), dx = a.left - b.left, dy = a.top - b.top;
      if (Math.hypot(dx, dy) > 2) c.el.animate([{ translate: `${dx}px ${dy}px` }, { translate: "0 0" }], { duration: 170, easing: "cubic-bezier(.2,1.3,.4,1)" });
    }
    this.d.cue(to === null ? "slider_move" : "piece_drop");
    if (to !== null) replay(this.#slots[to]!, "thud");
    if (this.#cards.every((c) => c.at !== null)) this.d.answer(this.#answer());
  }
  #answer() {
    const inside = (i: number) => this.#cards.filter((c) => c.at === i).map((c) => c.label);
    return this.#bins ? { kind: "bins" as const, bins: this.#slots.map((_, i) => inside(i)) } : { kind: "labels" as const, labels: this.#slots.flatMap((_, i) => inside(i)) };
  }

  reveal(): void {
    const s = this.d.solution;
    this.#figure?.render();
    this.#select(null);
    for (const c of this.#cards) {
      const to = s.kind === "bins" ? s.bins.findIndex((b) => b.includes(c.label)) : s.kind === "labels" ? s.labels.indexOf(c.label) : -1;
      if (to < 0) continue;
      c.el.classList.add(c.at === to ? "good" : "moved");
      c.el.style.translate = "";
      this.#slots[to]!.append(c.el);
      c.at = to;
    }
    // Dans une même case, l'ordre d'affichage suit l'ordre des étiquettes.
  }
  key(key: string): boolean {
    if (this.locked) return false;
    if (key === "Backspace") { const last = this.#cards.filter((c) => c.at !== null).pop(); if (last) this.#move(last, null); return !!last; }
    if (key === "Escape" && this.#chosen) { this.#select(null); return true; }
    const i = Number(key) - 1;
    if (this.#bins && this.#chosen && this.#slots[i]) { this.#move(this.#chosen, i); return true; }
    const card = this.#cards[i];
    if (!card) return false;
    this.#tap(card);
    return true;
  }
  destroy(): void { this.#figure?.destroy(); super.destroy(); }
}

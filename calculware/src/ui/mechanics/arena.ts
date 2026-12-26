// Ce qu'ont en commun les gestes où des étiquettes vivent leur vie dans un décor : elles nagent, tournent,
// tombent ou se cachent. L'arène les dessine, les place, et les range en grille lisible pour la correction.

import { icon } from "../art.ts";
import { clamp, h, press, replay } from "../dom.ts";
import { Mechanic } from "./base.ts";
import type { Deps } from "./base.ts";
import { grade, kbd, longest, plate, spot, truths } from "./sign.ts";

export type Spot = { x: number; y: number };
/** Une étiquette et son dessin ; x, y : son milieu, en pixels du cabinet. */
export type Tok = { label: string; i: number; el: HTMLElement; x: number; y: number };
type Follow = { down?: (p: Spot, e: PointerEvent) => void; move?: (p: Spot, held: boolean) => void; up?: (p: Spot, e: PointerEvent) => void };

export abstract class Arena extends Mechanic {
  protected toks: Tok[];
  protected picked: string[] = [];
  /** Côté d'un dessin, en pixels. */
  protected s = 0;
  /** Le décor : il s'efface à la correction. */
  protected stage = h("div", { class: "arena-stage", "aria-hidden": "true" });
  protected held = false;
  #len: number;
  #sheets: SVGSVGElement[] = [];

  /** keys : le numéro s'affiche sur chaque étiquette (sur ordinateur, il sert de raccourci). */
  constructor(d: Deps, cls: string, art: string | null, opts: { keys?: boolean; labels?: string[] } = {}) {
    super(d, `arena ${cls.replace(/(\S+)$/, "g-$1")}`);
    const labels = opts.labels ?? d.view.choices;
    this.#len = longest(labels);
    this.el.style.setProperty("--tint", d.skin.mechanic_type === "cut_bar" || !("tint" in d.skin) ? "#fff" : d.skin.tint);
    this.toks = labels.map((label, i) => ({ label, i, x: 0, y: 0, el: h("div", { class: "tok", "data-label": label }, h("div", { class: "tok-in" }, art ? icon(art) : null, plate(label), opts.keys ? kbd(i) : null)) }));
    this.el.append(this.stage, ...this.toks.map((t) => t.el));
    this.el.tabIndex = 0;
    this.el.addEventListener("contextmenu", (e) => e.preventDefault());
  }

  // ── Placer ──
  /** Taille des dessins, et des lettres pour qu'une étiquette tienne dans « room » pixels. */
  protected resize(size: number, room: number): void {
    this.s = clamp(size, 34, 190);
    this.el.style.setProperty("--s", `${this.s}px`);
    this.el.style.setProperty("--fs", `${this.font(room, Math.max(17, Math.min(this.s * 0.45, 60)))}px`);
  }
  /** Taille de lettres qui fait tenir la plus longue étiquette dans cette largeur. */
  protected font(room: number, max: number): number { return clamp((room - 24) / (this.#len * 0.55), 12, max); }
  /** Commandes inversées : le décor passe de l'autre côté, les mots restent lisibles. */
  protected fx(x: number): number { return this.d.view.mirror ? this.w - x : x; }
  protected pose(el: HTMLElement | SVGElement, x: number, y: number, more = ""): void { el.style.transform = `translate(${this.fx(x).toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%) ${more}`; }
  protected put(t: Tok, x: number, y: number, more = ""): void { t.x = x; t.y = y; this.pose(t.el, x, y, more); }
  /** Comme « put », mais l'étiquette ne dépasse jamais du cabinet. */
  protected settle(t: Tok, x: number, y: number): void {
    const hw = Math.min(this.w / 2, t.el.offsetWidth / 2 + 6), hh = Math.min(this.hgt / 2, t.el.offsetHeight / 2 + 9);
    this.put(t, clamp(x, hw, this.w - hw), clamp(y, hh, this.hgt - hh));
  }
  /** Une feuille où dessiner, en pixels du cabinet. */
  protected sheet(cls = ""): SVGSVGElement {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", `ink-sheet ${cls}`);
    svg.setAttribute("aria-hidden", "true");
    this.#sheets.push(svg);
    this.stage.append(svg);
    return svg;
  }
  /** Un objet du décor, à placer avec « pose ». */
  protected prop(art: string, cls: string, ...kids: (HTMLElement | null)[]): HTMLElement { const el = h("div", { class: `actor ${cls}` }, icon(art), ...kids); this.stage.append(el); return el; }

  protected layout(): void {
    for (const s of this.#sheets) { s.setAttribute("viewBox", `0 0 ${this.w} ${this.hgt}`); s.style.transform = this.d.view.mirror ? "scaleX(-1)" : ""; }
    if (this.el.classList.contains("solved")) this.#grid(); else this.arrange();
  }
  /** Calcule les tailles et place tout. */
  protected abstract arrange(): void;

  // ── Répondre ──
  /** Les étiquettes encore en jeu. */
  protected get left(): Tok[] { return this.toks.filter((t) => !this.picked.includes(t.label)); }
  protected pick(t: Tok): void {
    if (this.locked || this.picked.includes(t.label)) return;
    this.begin();
    this.picked.push(t.label);
    t.el.classList.add("got");
    this.d.cue("piece_drop");
    this.d.answer({ kind: "labels", labels: [...this.picked] });
  }
  /** Où commencer : jamais sur une bonne réponse, sinon elle s'allume avant qu'on ait cherché. */
  protected elsewhere(): number {
    const good = truths(this.d), wrong = this.toks.filter((t) => !good.includes(t.label));
    return (wrong[Math.floor(Math.random() * wrong.length)] ?? this.toks[0]!).i;
  }
  protected nearest(p: Spot, reach: number, among = this.left): Tok | null {
    let best: Tok | null = null, gap = reach;
    for (const t of among) { const far = Math.hypot(t.x - p.x, (t.y - p.y) * 1.1); if (far < gap) { gap = far; best = t; } }
    return best;
  }
  /** Le joueur s'y met : la main qui montrait le geste s'en va. */
  protected begin(): void { this.el.parentElement?.querySelector(".demo")?.remove(); }

  // ── Suivre le doigt ──
  protected at(e: MouseEvent): Spot { const p = spot(this.el, e); return { x: this.fx(p.x), y: p.y }; }
  protected follow(f: Follow): void {
    let id: number | null = null;
    this.el.addEventListener("pointerdown", (e) => {
      if (this.locked || id !== null || (e.target as Element).closest("button")) return;
      id = e.pointerId; this.held = true;
      this.el.setPointerCapture(id);
      this.begin();
      f.down?.(this.at(e), e);
    });
    this.el.addEventListener("pointermove", (e) => {
      if (this.locked || (id === null ? e.pointerType !== "mouse" : e.pointerId !== id)) return;
      f.move?.(this.at(e), id !== null);
    });
    this.el.addEventListener("pointerup", (e) => { if (e.pointerId !== id) return; id = null; this.held = false; if (!this.locked) f.up?.(this.at(e), e); });
    this.el.addEventListener("pointercancel", (e) => { if (e.pointerId === id) { id = null; this.held = false; } });
  }
  /** Bouton posé dans le décor. */
  protected button(label: string, cls: string, act: () => void): HTMLButtonElement {
    const b = press(h("button", { type: "button", class: cls }, label), () => { if (this.locked) return; this.begin(); replay(b, "hit"); act(); });
    return b;
  }

  // ── Correction ──
  reveal(): void {
    this.el.classList.add("solved");
    this.#grid();
    const good = truths(this.d);
    for (const t of this.toks) grade(t.el.firstElementChild as HTMLElement, good.includes(t.label), this.picked.includes(t.label));
  }
  /** Toutes les étiquettes au garde-à-vous, dans l'ordre où elles étaient. */
  #grid(): void {
    const n = this.toks.length, cols = this.w > this.hgt * 1.1 ? (n <= 4 ? n : Math.ceil(n / 2)) : n <= 3 ? 1 : 2, rows = Math.ceil(n / cols);
    this.resize(Math.min(this.w / cols * 0.52, this.hgt / rows * 0.55, 150), this.w / cols * 0.94);
    this.toks.forEach((t, k) => { const r = Math.floor(k / cols), inRow = r === rows - 1 ? n - r * cols : cols; this.put(t, this.w * (k % cols + 0.5) / inRow, this.hgt * (r + 0.5) / rows); });
  }
  /** Numéro tapé au clavier → étiquette. */
  protected byKey(key: string): Tok | null { const t = this.toks[Number(key) - 1]; return !this.locked && t && !this.picked.includes(t.label) ? t : null; }
}

/** Reste dans [0 ; n[, même pour un nombre négatif. */
export const wrap = (x: number, n: number): number => ((x % n) + n) % n;
export const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
/** Départ vif, arrivée douce. */
export const ease = (k: number): number => 1 - (1 - clamp(k, 0, 1)) ** 3;
export const shuffled = <T>(list: T[]): T[] => { const out = [...list]; for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [out[i], out[j]] = [out[j]!, out[i]!]; } return out; };
export const SPACE = [" ", "Enter"];

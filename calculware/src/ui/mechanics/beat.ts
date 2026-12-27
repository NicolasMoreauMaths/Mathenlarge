import type { SkinOf } from "../../schemas/scenes.ts";
import { replay } from "../dom.ts";
import { Arena, SPACE } from "./arena.ts";
import type { Deps } from "./base.ts";
import { INK, ink } from "./draw.ts";
import { truths } from "./sign.ts";

/** Secondes entre deux nombres, à vitesse normale. */
export const BEAT_SEC = 0.72;

/** Les nombres arrivent en rythme sur le tambour, dans l'ordre : on frappe seulement les bons. */
export class Beat extends Arena {
  #sheet = this.sheet();
  #drum: HTMLElement;
  #pulse: HTMLElement;
  #skin: SkinOf<"beat">;
  /** Rang du nombre qui est sur le tambour, avec sa fraction de battement. */
  #pos = -1.4;
  #last = -2;
  #flash = 0;

  constructor(d: Deps) {
    super(d, "beat", null);
    this.#skin = d.skin as SkinOf<"beat">;
    this.#drum = this.prop(this.#skin.drum, "drum");
    this.#pulse = this.prop(this.#skin.stick, "stick");
    this.follow({ down: () => this.#hit() });
  }
  get #gap() { return Math.min(this.w * 0.24, 210); }
  get #home() { return { x: this.w * 0.3, y: this.hgt * 0.36 }; }
  protected arrange(): void {
    this.resize(Math.min(this.hgt * 0.42, this.w * 0.24), this.#gap * 0.92);
    this.el.style.setProperty("--fs", `${this.font(this.#gap * 0.92, Math.min(this.hgt * 0.17, 66))}px`);
    this.#drum.style.setProperty("--p", `${Math.min(this.hgt * 0.5, this.w * 0.34)}px`);
    this.#pulse.style.setProperty("--p", `${Math.min(this.hgt * 0.34, this.w * 0.22)}px`);
    this.#place();
  }
  tick(dt: number): void {
    if (this.locked || !this.w) return;
    this.#pos += dt * this.d.view.speed / BEAT_SEC;
    this.#flash = Math.max(0, this.#flash - dt * 6);
    // Au bout de la série, elle recommence : un bon oublié peut encore se frapper.
    if (this.#pos > this.toks.length + 0.4) { this.#pos = -1; this.#last = -2; }
    const n = Math.floor(this.#pos + 0.5);
    if (n !== this.#last) { this.#last = n; if (this.toks[n]) this.d.cue("ui_click"); }
    this.#place();
  }
  #place(): void {
    const { x, y } = this.#home, g = this.#gap, n = Math.floor(this.#pos + 0.5), frac = this.#pos + 0.5 - n;
    // Le nombre reste sur le tambour presque tout le battement, puis la file avance d'un coup.
    const at = n - 0.5 + (frac < 0.76 ? 0.5 : 0.5 + ((frac - 0.76) / 0.24) ** 2 * 1);
    this.toks.forEach((t) => { const k = t.i - at; t.el.hidden = k < -1.7 || k > 4; this.put(t, x + k * g, y + (k < -0.02 ? Math.min(1, -k) * -this.hgt * 0.2 : 0), t.i === n ? "scale(1.18)" : "scale(.82)"); t.el.classList.toggle("hot", t.i === n); });
    this.pose(this.#drum, x, this.hgt * 0.72);
    this.pose(this.#pulse, x + this.w * 0.17, this.hgt * 0.56 + this.#flash * this.hgt * 0.06, `rotate(${-24 - this.#flash * 34}deg)`);
    this.#sheet.innerHTML = `<path d="M0 ${y + this.hgt * 0.14}H${this.w}" ${ink(12)}/><path d="M0 ${y + this.hgt * 0.14}H${this.w}" stroke="${this.#skin.belt}" stroke-width="5" stroke-dasharray="18 12"/><path d="M${x} ${y + this.hgt * 0.17}l-14 22h28Z" fill="${INK}"/>` + (this.#flash > 0 ? `<circle cx="${x}" cy="${this.hgt * 0.62}" r="${(1.6 - this.#flash) * this.hgt * 0.2}" fill="none" stroke="#fff" stroke-width="${10 * this.#flash}"/>` : "");
  }
  #hit(): void {
    if (this.locked) return;
    // Un doigt un peu en retard compte pour le nombre qui vient de partir.
    const late = 0.09 * this.d.view.speed / BEAT_SEC, n = Math.floor(this.#pos + 0.5), before = Math.floor(this.#pos + 0.5 - late);
    // Entre deux nombres, le doute profite au joueur.
    const good = truths(this.d), near = [this.toks[n], this.toks[before]].filter((x) => x && !this.picked.includes(x.label)), t = near.find((x) => good.includes(x!.label)) ?? this.toks[n];
    this.#flash = 1;
    replay(this.#drum.firstElementChild!, "leap");
    if (t && !this.picked.includes(t.label)) this.pick(t); else this.d.cue("box_land");
  }
  key(key: string): boolean { if (this.locked || !SPACE.includes(key)) return false; this.#hit(); return true; }
  reveal(): void { for (const t of this.toks) { t.el.hidden = false; t.el.classList.remove("hot"); } super.reveal(); }
}

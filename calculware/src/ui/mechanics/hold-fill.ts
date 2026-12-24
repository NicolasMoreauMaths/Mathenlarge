import { formatNumber } from "../../engine/math/quantity.ts";
import type { SkinOf } from "../../schemas/scenes.ts";
import { place } from "../art.ts";
import { clamp } from "../dom.ts";
import { Mechanic } from "./base.ts";
import type { Deps } from "./base.ts";
import { GOOD, INK, ink, line, rect, text, tickMark } from "./draw.ts";

/** Temps pour remplir toute la jauge, à la vitesse 1. */
const FULL_SEC = 3.6;

/** Appuyer sans lâcher : la jauge monte toute seule, on relâche au bon moment. */
export class HoldFill extends Mechanic {
  #svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  #skin: SkinOf<"hold_fill">;
  #value: number;
  #on = false;
  #truth: number | null = null;
  #lastTick = 0;

  constructor(d: Deps) {
    super(d, "hold-fill");
    this.#skin = d.skin as SkinOf<"hold_fill">;
    this.#value = d.view.axis!.min;
    this.#svg.setAttribute("aria-hidden", "true");
    this.el.append(this.#svg);
    this.el.tabIndex = 0;
    this.el.setAttribute("role", "slider");
    this.el.setAttribute("aria-label", d.view.prompt);
    this.el.addEventListener("pointerdown", (e) => { if (this.locked) return; this.el.setPointerCapture(e.pointerId); this.#start(); });
    this.el.addEventListener("pointerup", () => this.#release());
    // Le téléphone reprend la main (appel, geste du système) : on ne valide pas à la place du joueur.
    this.el.addEventListener("pointercancel", () => { this.#on = false; });
    this.el.addEventListener("contextmenu", (e) => e.preventDefault());
  }
  #start(): void { this.#on = true; this.el.classList.add("holding"); }
  #release(): void {
    if (!this.#on || this.locked) return;
    this.#on = false;
    this.el.classList.remove("holding");
    // Un simple effleurement ne compte pas.
    const { min, max } = this.d.view.axis!;
    if ((this.#value - min) / (max - min) < 0.02) return;
    this.d.cue("piece_drop");
    this.d.answer({ kind: "value", value: this.#value });
  }
  tick(dt: number): void {
    if (!this.#on || this.locked) return;
    const { min, max, tick } = this.d.view.axis!;
    this.#value = Math.min(max, this.#value + dt * (max - min) / FULL_SEC * Math.sqrt(this.d.view.speed));
    const n = Math.floor((this.#value - min) / tick * 2);
    if (n !== this.#lastTick) { this.#lastTick = n; this.d.cue("slider_move"); }
    this.d.draft({ kind: "value", value: this.#value });
    this.#draw();
  }
  protected layout(): void { this.#draw(); }
  reveal(): void { if (this.d.solution.kind === "number") this.#truth = this.d.solution.value; this.#draw(); }

  #draw(): void {
    if (!this.w) return;
    const { min, max, tick } = this.d.view.axis!, wide = this.w > this.hgt * 0.95, s = this.#skin;
    const gh = this.hgt - 70, gw = clamp(this.w * 0.17, 56, 120), gy = 38, y = (v: number) => gy + gh * (1 - (v - min) / (max - min)), fs = clamp(this.hgt * 0.045, 14, 22);
    // La jauge laisse à sa droite la place de la plus longue étiquette, unité comprise.
    const u = this.d.view.unit, unit = !u ? "" : u === "°" ? u : ` ${u}`, longest = (formatNumber(max) + unit).length, gx = Math.min(this.w * (wide ? 0.64 : 0.68), this.w - gw - 24 - longest * fs * 0.62);
    const cx = Math.min(this.w * (wide ? 0.3 : 0.29), gx / 2 - 3), cy = this.hgt * 0.5, r = Math.min(this.hgt * 0.36, this.w * (wide ? 0.2 : 0.24), gx / 2 - 17); const push = this.#on ? 8 : 0;
    // Le gros bouton.
    let out = `<circle cx="${cx}" cy="${cy + 14}" r="${r}" fill="${INK}"/><g transform="translate(0 ${push})"><circle cx="${cx}" cy="${cy}" r="${r}" fill="${this.#on ? "#FFD23F" : "#fff"}" ${ink(6)}/>${place(s.machine, cx, cy, r * 1.35)}</g>`;
    // Le tuyau jusqu'à la jauge.
    out = `<path d="M${cx} ${cy + r * 0.6}V${gy + gh - 16}H${gx + 10}" fill="none" ${ink(24)}/><path d="M${cx} ${cy + r * 0.6}V${gy + gh - 16}H${gx + 10}" fill="none" stroke="${this.#on ? s.fill : "#C3CBDD"}" stroke-width="13" stroke-linejoin="round"/>` + out;
    const ly = y(this.#value);
    out += `<defs><clipPath id="hf"><rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" rx="18"/></clipPath></defs>` + rect(gx + 6, gy + 7, gw, gh, 18, INK, 0) + rect(gx, gy, gw, gh, 18, "#fff", 0) + `<g clip-path="url(#hf)"><rect x="${gx}" y="${ly}" width="${gw}" height="${gy + gh - ly}" fill="${s.fill}"/><path d="M${gx} ${ly}h${gw}" stroke="#fff" stroke-width="6" opacity=".7"/></g>` + rect(gx, gy, gw, gh, 18, "none", 6);
    const n = Math.round((max - min) / tick), keep = this.d.view.guides || !this.d.view.microgame.visual_guides.includes("graduations"), every = Math.max(1, Math.ceil(fs * 1.25 / (gh / n)));
    for (let i = 0; i <= n; i++) {
      const v = min + i * tick, label = i === 0 || i === n || (keep && i % every === 0 && n - i >= every);
      if (!keep && !label) continue;
      out += line(gx, y(v), gx + (label ? 20 : 12), y(v), 3.5);
      if (label) out += text(gx + gw + 14, y(v), formatNumber(v) + (i === n ? unit : ""), fs, "start");
    }
    if (this.#truth !== null) out += line(gx - 14, y(this.#truth), gx + gw + 6, y(this.#truth), 8, GOOD, 'class="truth"') + tickMark(gx - 32, y(this.#truth), 38);
    this.#svg.setAttribute("viewBox", `0 0 ${this.w} ${this.hgt}`);
    this.#svg.innerHTML = out;
  }
  /** Au clavier : un appui pour lancer, un autre pour arrêter. */
  key(key: string): boolean { if (this.locked || (key !== " " && key !== "Enter")) return false; if (this.#on) this.#release(); else this.#start(); return true; }
}

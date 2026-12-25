// Écran titre : la montagne au crépuscule, et le renard qui court. « summit » : la même scène une fois tout en haut.
import { backdrop, type Ctx, decorOf, dice, frames, mix, nine, sheet, sizeOf, sprite, textImage, tileAt, view, weather, write } from "./art.ts";

const T = 16, INK = "#1A0F2E";
/** « SUMMIT Σ » en grands pixels, avec un dégradé et une ombre portée. */
function makeLogo(): HTMLCanvasElement {
  const { c, g } = sheet(600, 130), s = textImage("Σ", "#FFFFFF", INK), k = 4;
  const grad = (im: HTMLCanvasElement, from: string, mid: string, to: string) => { const q = sheet(im.width, im.height), d = im.getContext("2d")!.getImageData(0, 0, im.width, im.height), rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); for (let y = 0; y < im.height; y++) { const t = Math.min(1, Math.max(0, (y - 8) / 12)), col = rgb(t < 0.5 ? mix(from, mid, t * 2) : mix(mid, to, t * 2 - 1)); for (let x = 0; x < im.width; x++) { const i = (y * im.width + x) * 4; if (d.data[i]! > 200 && d.data[i + 3]) { d.data[i] = col[0]!; d.data[i + 1] = col[1]!; d.data[i + 2] = col[2]!; } } } q.g.putImageData(d, 0, 0); return q.c; };
  const A = [..."SUMMIT"].map((l) => grad(textImage(l, "#FFFFFF", INK), "#FFFFFF", "#FFE9D0", "#FF9E6B")), S = grad(s, "#FFF7C8", "#FFC857", "#E8783A"), wide = A.reduce((n, l) => n + (l.width - 4) * k, 0), w = wide + S.width * (k + 1) + 4; let x = Math.round((600 - w) / 2);
  for (const l of A) { g.drawImage(l, x, 12, l.width * k, l.height * k); x += (l.width - 4) * k; } g.drawImage(S, x + 8, 0, S.width * (k + 1), S.height * (k + 1));
  return c;
}
export class TitleScene {
  readonly calm: () => boolean; summit = false; #clock = 0; #logo = makeLogo(); #leave = 0; #in = 0;
  constructor(calm: () => boolean) { this.calm = calm; }
  /** Le renard file en dash vers la suite. */
  leave(): void { this.#leave = 1; }
  back(): void { this.#leave = 0; this.#in = 0; }
  tick(): void { this.#clock++; if (this.#in < 60) this.#in++; if (this.#leave) this.#leave++; }
  draw(g: Ctx): void {
    const d = decorOf("titre"), t = this.#clock, run = this.summit || this.calm() ? 0 : t * 1.7, floor = view.h - 40;
    backdrop(g, d, run * 1.4 + (this.summit ? 400 : 0), 0, false);
    // Une étoile filante de temps en temps.
    const q = t % 420; if (q < 40 && !this.calm()) { const n = Math.floor(t / 420), x = dice(n, 5) * view.w * 0.7 + q * 7, y = 14 + dice(n, 6) * 50 + q * 2; for (let i = 0; i < 9; i++) { g.globalAlpha = (1 - i / 9) * (1 - q / 40); g.fillStyle = "#FFFFFF"; g.fillRect(x - i * 6, y - i * 1.7, 4, 2); } g.globalAlpha = 1; }
    weather(g, d, t, 0.5, false, this.calm());
    // Le chemin défile sous les pattes, toujours le même pour un même endroit.
    const c0 = Math.floor(run / T), top = (_: number) => 0, solid = (_: number, r: number) => r >= top(0);
    g.save(); g.translate(-Math.round(run), floor);
    for (let c = c0 - 3; c < c0 + view.w / T + 9; c++) { if (dice(c, 1) > 0.86) { const n = dice(c, 3) > 0.5 ? "sapin" : "arbre", s = sizeOf(n); sprite(g, n, 0, c * T - s.w / 2, -s.h + 4); } }
    g.fillStyle = INK; g.globalAlpha = 0.34; g.fillRect(run - 10, -200, view.w + 20, 200); g.globalAlpha = 1;
    for (let c = c0 - 2; c < c0 + view.w / T + 3; c++) { if (dice(c, 7) < 0.55 && !(this.summit && Math.abs((c + 0.5) * T - run - view.w / 2 - 20) < 80)) { const k = Math.floor(dice(c, 8) ** 1.7 * frames("deco-val")), s = sizeOf("deco-val", k); sprite(g, "deco-val", k, c * T + 8 - s.w / 2, -s.h + 2); } for (let r = 0; r < 3; r++) tileAt(g, "tuiles-val", c, r, solid); }
    g.restore();
    const k = this.#leave, x = view.w * (this.summit ? 0.5 : 0.24) + (k ? k * k * 1.6 : 0) - (1 - Math.min(1, this.#in / 50)) * 260;
    if (this.summit) { nine(g, "cadre-or", view.w / 2 + 26, floor - 58, 52, 58); write(g, "Σ", view.w / 2 + 52, floor - 14, { scale: 2.5, color: "#FFF2B0", ink: INK }); }
    for (let i = k ? 6 : 0; i > 0; i--) { g.globalAlpha = 0.12 * (7 - i); sprite(g, "bleu-jump", 0, x - 16 - i * (6 + k), floor - 32); }
    g.globalAlpha = 1; sprite(g, this.summit ? "dore-idle" : k ? "bleu-jump" : this.calm() ? "renard-idle" : "renard-run", this.summit || this.calm() ? t >> 3 : t >> 2, x - 16, floor - 31 + (this.summit && t % 60 < 20 ? -Math.sin(((t % 60) / 20) * Math.PI) * 14 : 0));
    weather(g, d, t, 0.6, true, this.calm());
    if (!this.summit) { const w = 600, s = 1, y = Math.max(8, view.h * 0.07) - (1 - Math.min(1, this.#in / 30)) ** 2 * 140 + (this.calm() ? 0 : Math.round(Math.sin(t / 40) * 2)); g.drawImage(this.#logo, Math.round((view.w - w * s) / 2), Math.round(y), w * s, 130 * s); }
  }
}

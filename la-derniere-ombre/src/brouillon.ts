/** La feuille de brouillon du téléphone : on y écrit au doigt ou à la souris. Les traits sont gardés avec la partie. */
export type Trait = number[]; // x, y, x, y… ; 1000 = la taille moyenne de la feuille, 0 = son centre
const MAX = 9000, GRAS = 7;
export const traitsValides = (x: unknown): Trait[] => (Array.isArray(x) ? x.filter((t): t is Trait => Array.isArray(t) && t.length > 1 && t.length % 2 === 0 && t.every((n) => Number.isFinite(n) && Math.abs(n) < 5000)) : []);

export class Brouillon {
  traits: Trait[] = []; private jetee: Trait[] | null = null; private u = 1; private cx = 0; private cy = 0; private doigt = -1; private c: CanvasRenderingContext2D; private toile: HTMLCanvasElement; private change: () => void;
  constructor(toile: HTMLCanvasElement, change: () => void) {
    this.toile = toile; this.change = change; this.c = toile.getContext("2d")!;
    toile.addEventListener("pointerdown", (e) => { if (this.doigt >= 0 || e.button > 0) return; this.doigt = e.pointerId; try { toile.setPointerCapture(e.pointerId); } catch { /* pointeur déjà levé */ } this.traits.push(this.point(e)); this.jetee = null; this.dessiner(); e.preventDefault(); });
    toile.addEventListener("pointermove", (e) => {
      if (e.pointerId !== this.doigt) return; const t = this.traits.at(-1)!, l = e.getCoalescedEvents?.() ?? []; for (const x of l.length ? l : [e]) { const [a, b] = this.point(x) as [number, number]; if (Math.hypot(a - t.at(-2)!, b - t.at(-1)!) > 3) t.push(a, b); } this.dessiner();
    });
    for (const n of ["pointerup", "pointercancel"] as const) toile.addEventListener(n, (e) => { if (e.pointerId === this.doigt) this.lever(); });
  }
  private lever(): void { this.doigt = -1; let n = this.traits.reduce((s, t) => s + t.length, 0); while (n > MAX && this.traits.length > 1) n -= this.traits.shift()!.length; this.change(); }
  private point(e: PointerEvent): Trait { const r = this.toile.getBoundingClientRect(); return [Math.round((e.clientX - r.left - r.width / 2) / this.u + this.cx), Math.round((e.clientY - r.top - r.height / 2) / this.u + this.cy)]; }
  /** À l'ouverture, ou quand l'écran tourne : tout ce qui est écrit reste visible. */
  ouvrir(): void {
    const w = this.toile.clientWidth, h = this.toile.clientHeight, d = Math.min(3, devicePixelRatio || 1); if (!w || !h) return; if (this.doigt >= 0) this.lever(); this.toile.width = Math.round(w * d); this.toile.height = Math.round(h * d); this.u = Math.sqrt(w * h) / 1000; this.cx = this.cy = 0;
    const x = this.traits.flatMap((t) => t.filter((_, i) => i % 2 === 0)), y = this.traits.flatMap((t) => t.filter((_, i) => i % 2)), b = [Math.min(...x) - 60, Math.max(...x) + 60, Math.min(...y) - 60, Math.max(...y) + 60] as const, L = w / this.u / 2, H = h / this.u / 2;
    if (x.length && (b[0] < -L || b[1] > L || b[2] < -H || b[3] > H)) { this.u *= Math.min(1, 2 * L / (b[1] - b[0]), 2 * H / (b[3] - b[2])); this.cx = (b[0] + b[1]) / 2; this.cy = (b[2] + b[3]) / 2; } this.dessiner();
  }
  private dessiner(): void {
    const c = this.c, k = this.toile.width / this.toile.clientWidth * this.u; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.toile.width, this.toile.height); c.setTransform(k, 0, 0, k, this.toile.width / 2 - this.cx * k, this.toile.height / 2 - this.cy * k); c.strokeStyle = c.fillStyle = "#1d2a5c"; c.lineWidth = GRAS; c.lineCap = c.lineJoin = "round";
    for (const t of this.traits) { c.beginPath(); if (t.length < 4) { c.arc(t[0]!, t[1]!, GRAS * .7, 0, 7); c.fill(); continue; } c.moveTo(t[0]!, t[1]!); for (let i = 2; i < t.length - 2; i += 2) c.quadraticCurveTo(t[i]!, t[i + 1]!, (t[i]! + t[i + 2]!) / 2, (t[i + 1]! + t[i + 3]!) / 2); c.lineTo(t.at(-2)!, t.at(-1)!); c.stroke(); }
    this.toile.parentElement!.classList.toggle("vierge", !this.traits.length);
  }
  /** Enlève le dernier trait, ou rend la page que l'on vient de jeter. */
  annuler(): void { if (this.jetee) { this.traits = this.jetee; this.jetee = null; } else this.traits.pop(); this.ouvrir(); this.change(); }
  jeter(): void { if (!this.traits.length) return; this.jetee = this.traits; this.traits = []; this.ouvrir(); this.change(); }
  reprendre(t: Trait[]): void { this.traits = t; this.jetee = null; }
}

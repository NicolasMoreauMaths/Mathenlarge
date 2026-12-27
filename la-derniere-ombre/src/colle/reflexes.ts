// Ce qui se joue avec les réflexes : ne plus bouger, et taper au bon moment.
import { borne } from "../monde/outils.ts";

type Autorisation = typeof DeviceMotionEvent & { requestPermission?: () => Promise<"granted" | "denied"> };
const LIMITE = { tour: 14, elan: .9 };
/** De 0 (posé sur une table) à 3 et plus (secoué). 1 : la main bouge nettement plus qu'une main qui tient un téléphone. tour : degrés par seconde ; elan : mètres par seconde, chaque seconde. */
export const agitation = (tour: number, elan: number) => Math.max(tour / LIMITE.tour, elan / LIMITE.elan);
/** Ce que l'on remplit en bougeant, à chaque instant. repos : ce que le téléphone bouge déjà tout seul, en bus par exemple. */
export const bruitDe = (niveau: number, repos: number) => Math.max(0, borne(niveau, 0, 3) - borne(repos * 1.6, 1, 2.5)) * 1.1;

/** Le capteur de mouvement du téléphone. Il ne sert qu'ici : rien n'est gardé, rien n'est envoyé. */
export class Capteur {
  present = false; niveau = 0; repos = 0; private ecoute = false; private pesanteur: [number, number, number] | null = null;
  /** Sur iPhone, il faut l'accord de l'élève, demandé pendant un appui. Ailleurs, le capteur répond tout de suite, ou jamais. */
  async demander(): Promise<void> {
    if (this.ecoute || typeof DeviceMotionEvent === "undefined") return; const D = DeviceMotionEvent as Autorisation;
    try { if (D.requestPermission && await D.requestPermission() !== "granted") return; } catch { return; }
    if (!this.ecoute) { this.ecoute = true; addEventListener("devicemotion", this.lire); }
  }
  arreter(): void { removeEventListener("devicemotion", this.lire); this.ecoute = this.present = false; this.niveau = this.repos = 0; }
  private lire = (e: DeviceMotionEvent): void => {
    const r = e.rotationRate, a = e.acceleration, g = e.accelerationIncludingGravity, tour = r && r.alpha !== null ? Math.hypot(r.alpha ?? 0, r.beta ?? 0, r.gamma ?? 0) : 0; let elan = 0;
    if (a && a.x !== null) elan = Math.hypot(a.x, a.y ?? 0, a.z ?? 0); else if (g && g.x !== null) { const n: [number, number, number] = [g.x, g.y ?? 0, g.z ?? 0], p = this.pesanteur ?? n; elan = Math.hypot(n[0] - p[0], n[1] - p[1], n[2] - p[2]); this.pesanteur = [0, 1, 2].map((i) => p[i]! + (n[i]! - p[i]!) * .1) as [number, number, number]; } else if (!tour) return;
    this.present = true; this.niveau += (agitation(tour, elan) - this.niveau) * .5; this.repos += (Math.min(this.niveau, 2) - this.repos) * .012;
  };
}

const LETTRES = ["E", "R", "T", "F", "G", "C", "V", "B", "N", "H", "Y"] as const;
export interface Defi { titre: string; /** « suite » : une cible après l'autre. « marteler » : la même, très vite. */ genre: "suite" | "marteler"; n: number; /** Le temps de chaque cible, ou de tout le martèlement. */ temps: number; /** Le geste à faire, écrit sous le titre. */ geste?: string }
export interface Cible { lettre: string; x: number; y: number }
/** Les cibles : jamais deux fois la même lettre de suite, et toujours loin des bords et de la précédente. */
export function cibles(h: () => number, d: Defi, doigt: boolean): Cible[] {
  const n = d.genre === "marteler" ? 1 : d.n, r: Cible[] = [];
  for (let i = 0; i < n; i++) { let c: Cible, q = 0; do c = { lettre: LETTRES[Math.floor(h() * LETTRES.length)]!, x: doigt ? .2 + h() * .6 : .5 + (i - (n - 1) / 2) * .13, y: doigt ? .32 + h() * .4 : .5 }; while (q++ < 60 && r.length && (r.some((x) => x.lettre === c.lettre) || (doigt && Math.hypot(r.at(-1)!.x - c.x, r.at(-1)!.y - c.y) < .22))); r.push(c); }
  return r;
}

/** Des ronds de craie à l'écran : une touche du clavier, ou un doigt au bon endroit. */
export class Reflexe {
  actif = false; private z: HTMLElement; private d!: Defi; private l: Cible[] = []; private i = 0; private coups = 0; private t = 0; private fin: ((ok: boolean) => void) | null = null; private ronds: HTMLButtonElement[] = []; quand: { bon?: (i: number) => void; faux?: () => void } = {};
  constructor(z: HTMLElement) { this.z = z; }
  lancer(d: Defi, doigt: boolean, fin: (ok: boolean) => void): void {
    this.d = d; this.fin = fin; this.i = this.coups = 0; this.t = d.temps * 1.25; this.actif = true; this.l = cibles(Math.random, d, doigt); this.z.className = doigt ? "doigt" : "clavier"; const p = document.createElement("p"); p.textContent = d.titre; if (d.geste) { const g = document.createElement("small"); g.textContent = d.geste; p.append(g); } this.ronds = this.l.map((c, i) => { const b = document.createElement("button"); b.type = "button"; b.tabIndex = -1; b.style.left = `${c.x * 100}%`; b.style.top = `${c.y * 100}%`; b.innerHTML = `<svg viewBox="0 0 120 120" aria-hidden="true"><circle class="fond" cx="60" cy="60" r="50"/><circle class="tour" cx="60" cy="60" r="50" pathLength="1"/></svg><b>${doigt ? "" : c.lettre}</b>`; b.setAttribute("aria-label", doigt ? "Touche ici" : `Touche ${c.lettre}`); b.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); if (i === this.i) this.bon(); }); return b; });
    this.z.replaceChildren(p, ...this.ronds); this.z.hidden = false; this.peindre();
  }
  /** Une lettre au clavier. Une autre touche fait perdre un peu de temps, rien de plus. */
  taper(k: string): void { if (!this.actif) return; const c = this.l[this.i]!; if (k.toUpperCase() === c.lettre) this.bon(); else if (/^[a-z]$/i.test(k)) { this.t -= .2; this.quand.faux?.(); } }
  private bon(): void { this.quand.bon?.(this.d.genre === "marteler" ? this.coups : this.i); if (this.d.genre === "marteler") { if (++this.coups >= this.d.n) { this.ronds[0]!.classList.add("fait"); this.finir(true); } else { const b = this.ronds[0]!; b.classList.remove("tape"); void b.offsetWidth; b.classList.add("tape"); } } else { this.ronds[this.i]!.classList.add("fait"); if (++this.i >= this.l.length) this.finir(true); else this.t = this.d.temps; } if (this.actif) this.peindre(); }
  private finir(ok: boolean): void { this.actif = false; const f = this.fin; this.fin = null; this.z.classList.add(ok ? "gagne" : "perdu"); setTimeout(() => { if (!this.actif) this.z.hidden = true; }, 350); f?.(ok); }
  arreter(): void { this.actif = false; this.fin = null; this.z.hidden = true; }
  private peindre(): void { this.ronds.forEach((b, i) => { b.classList.toggle("ici", i === this.i); if (i === this.i) { b.style.setProperty("--t", String(borne(this.t / this.d.temps, 0, 1))); b.style.setProperty("--k", String(this.d.genre === "marteler" ? this.coups / this.d.n : 0)); } }); }
  image(dt: number): void { if (!this.actif) return; this.t -= dt; if (this.t <= 0) { this.ronds[this.i]!.classList.add("rate"); this.finir(false); } else this.peindre(); }
}

/** « Ne bouge plus » : un trait de craie qui tremble dès que l'on bouge. Plein, il a compris. */
export class Guet {
  actif = false; bruit = 0; private t = 0; private d = 1; private grace = 0; private temps = 0; private seuil = 1; private fin: ((ok: boolean) => void) | null = null; private z: HTMLElement; private c: HTMLCanvasElement; capteur: Capteur;
  constructor(z: HTMLElement, capteur: Capteur) { this.z = z; this.c = z.querySelector("canvas")!; this.capteur = capteur; }
  lancer(d: number, seuil: number, fin: (ok: boolean) => void): void { this.actif = true; this.bruit = 0; this.t = 0; this.d = d; this.grace = .8; this.seuil = seuil; this.fin = fin; this.z.hidden = false; this.z.classList.remove("fort"); }
  arreter(): void { this.actif = false; this.fin = null; this.z.hidden = true; }
  /** k : de combien ce geste s'entend. */
  bouger(k: number): void { if (this.actif && this.grace <= 0) this.bruit += k / this.seuil; }
  image(dt: number): void {
    if (!this.actif) return; this.temps += dt; this.grace -= dt; if (this.grace <= 0) { this.t += dt; if (this.capteur.present) this.bruit += bruitDe(this.capteur.niveau, this.capteur.repos) * dt / this.seuil; } this.bruit = Math.max(0, this.bruit - dt * .3); this.tracer(); this.z.classList.toggle("fort", this.bruit > .5);
    if (this.bruit >= 1 || this.t >= this.d) { const ok = this.bruit < 1, f = this.fin; this.arreter(); f?.(ok); }
  }
  private tracer(): void {
    const c = this.c, k = c.getContext("2d")!, L = c.width, H = c.height, a = 1.5 + borne(this.bruit, 0, 1) * H * .42, f = borne(this.t / this.d, 0, 1); k.clearRect(0, 0, L, H); k.lineCap = "round"; for (const [de, a1, op] of [[0, 1, .28], [0, 1 - f, 1]] as const) { k.globalAlpha = op; k.strokeStyle = this.bruit > .5 ? "#ff9b86" : "#f6f3e4"; k.lineWidth = 7; k.beginPath(); for (let x = 12 + de; x <= 12 + (L - 24) * a1; x += 5) { const y = H / 2 + Math.sin(x * .11 + this.temps * 21) * a * Math.sin(x * .031 + this.temps * 7); if (x === 12) k.moveTo(x, y); else k.lineTo(x, y); } k.stroke(); } k.globalAlpha = 1; k.globalCompositeOperation = "destination-out"; for (let i = 0; i < 70; i++) k.fillRect((i * 97.3) % L, (i * 53.7) % H, 3, 2); k.globalCompositeOperation = "source-over";
  }
}
/** Une petite secousse dans la main, sur les téléphones qui savent le faire. */
export const vibrer = (t: number | number[]): void => { try { navigator.vibrate?.(t); } catch { /* refusé : tant pis */ } };

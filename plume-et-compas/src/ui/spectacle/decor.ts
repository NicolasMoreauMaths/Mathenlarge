// Le décor vit derrière le combat : un brouillon qui se griffonne et se corrige,
// des remarques à l'encre rouge, l'horloge du contrôle qui avance à chaque tour.
// Rien ne passe jamais sous un texte du jeu : on n'écrit que là où la page est vide.

import plan from "./decor.json";
import { hasard, parmi } from "./scene.ts";
import type { Nom, Scene } from "./scene.ts";

type Chapitre = keyof typeof plan;
type Note = { el: HTMLElement; fin: number };
const PALE = { brouillon: "#5d6796", marge: "#d7442f", controle: "#4a5590" } as const;
/** Une note vit une vingtaine de secondes. */
const VIE = 22000;

export class Decor {
  private el = document.createElement("div");
  private chapitre: Chapitre | null = null;
  private notes: Note[] = [];
  private minuteur = 0;
  private anime = true;
  private tour = 0;
  private pendule: { el: HTMLElement; h: SVGElement; m: SVGElement; mot: HTMLElement; minute: number } | null = null;
  /** ce qui vient d'être écrit ne revient pas tout de suite */
  private dits: string[] = [];
  private scene: Scene;
  constructor(scene: Scene) {
    this.scene = scene;
    this.el.className = "decor";
    this.el.setAttribute("aria-hidden", "true");
    addEventListener("resize", () => this.vider());
  }

  /** Après chaque affichage. `anime` : faux avec les effets légers, le décor est alors posé une fois pour toutes. */
  monter(combat: HTMLElement | null, anime: boolean, tour: number): void {
    if (!combat) { this.el.remove(); this.vider(); this.chapitre = null; clearTimeout(this.minuteur); this.minuteur = 0; return; }
    const c = (Object.keys(plan) as Chapitre[]).find((k) => combat.classList.contains(`bg-${k}`)) ?? null;
    combat.prepend(this.el);
    if (c !== this.chapitre || anime !== this.anime) { this.vider(); this.chapitre = c; this.anime = anime; }
    this.tour = tour;
    if (this.pendule) this.avancer();
    if (!this.minuteur && c) this.minuteur = window.setTimeout(this.battre, 350);
  }
  vider(): void { for (const n of this.notes) n.el.remove(); this.notes = []; this.pendule?.el.remove(); this.pendule = null; }

  private battre = (): void => {
    this.minuteur = 0;
    if (!this.chapitre || !this.el.isConnected) return;
    const t = performance.now(), place = this.large ? 8 : 3;
    if (this.anime) for (const n of this.notes.filter((x) => x.fin < t)) { this.notes.splice(this.notes.indexOf(n), 1); void n.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, fill: "forwards" }).finished.then(() => n.el.remove()); }
    // une fenêtre ouverte, un onglet caché : on n'écrit pas pour rien
    if (!document.hidden && this.notes.length < place) this.ecrire();
    if (this.anime || this.notes.length < Math.min(4, place)) this.minuteur = window.setTimeout(this.battre, this.anime ? hasard(1100, 2400) : 400);
  };
  private get large(): boolean { return this.el.clientWidth >= 900; }

  // ── Où écrire ────────────────────────────────────────────────────────────

  /** Un coin de page vide de cette taille, ou null. */
  private libre(l: number, h: number, essais = 26): { x: number; y: number } | null {
    const r = this.el.getBoundingClientRect(), zone = (this.el.parentElement?.querySelector(".arena") ?? this.el).getBoundingClientRect(), m = 10;
    if (zone.width < l + 2 * m) return null;
    for (let i = essais; i--;) {
      const x = hasard(zone.left + m, zone.right - l - m), y = hasard(zone.top + m, Math.min(innerHeight, r.bottom) - h - m);
      if (this.notes.some(({ el }) => { const b = el.getBoundingClientRect(); return x < b.right + 14 && x + l > b.left - 14 && y < b.bottom + 10 && y + h > b.top - 10; })) continue;
      const p = this.pendule?.el.getBoundingClientRect();
      if (p && x < p.right + 10 && x + l > p.left - 10 && y < p.bottom + 10 && y + h > p.top - 10) continue;
      let vide = true;
      for (let a = 0; a <= 6 && vide; a++) for (let b = 0; b <= 3 && vide; b++) vide = this.page(x - 4 + ((l + 8) * a) / 6, y - 4 + ((h + 8) * b) / 3);
      if (vide) return { x: x - r.left, y: y - r.top };
    }
    return null;
  }
  /** Ce point est-il du papier nu ? */
  private page(x: number, y: number): boolean {
    const e = document.elementFromPoint(x, y);
    if (!e?.closest(".combat") || e.closest(".hud, .panel, .enemy, .hero, .card, button, .controls > *:not(.hand)") || (!e.childElementCount && (e.textContent ?? "").trim())) return false;
    // tout ce qui a son propre fond ou son cadre est un encadré du jeu
    for (let p: Element | null = e; p && !p.matches(".combat, .arena"); p = p.parentElement) { const s = getComputedStyle(p); if (s.backgroundColor !== "rgba(0, 0, 0, 0)" || s.backgroundImage !== "none" || s.borderTopWidth !== "0px") return false; }
    return true;
  }

  // ── Ce qui s'écrit ───────────────────────────────────────────────────────

  private note(html: string, classe = ""): HTMLElement {
    const n = document.createElement("p");
    n.className = `note ${classe}`; n.innerHTML = html;
    n.style.color = PALE[this.chapitre!];
    n.style.fontSize = `${this.large ? hasard(1.35, 1.9) : hasard(1.05, 1.3)}rem`;
    n.style.rotate = `${this.chapitre === "controle" ? 0 : hasard(-7, 4)}deg`;
    n.style.visibility = "hidden";
    this.el.append(n);
    return n;
  }
  private choisir<T>(l: readonly T[]): T { const ici = this.notes.map((n) => n.el.textContent ?? ""), nouveaux = l.filter((x) => !ici.some((t) => t.startsWith(String(Array.isArray(x) ? x[0] : x)))), reste = nouveaux.filter((x) => !this.dits.includes(String(x))), x = parmi(reste.length ? reste : nouveaux.length ? nouveaux : l); this.dits.push(String(x)); if (this.dits.length > 7) this.dits.shift(); return x; }
  /** Une image de la planche, en encre pâle, à la suite d'une note ou seule. */
  private image(nom: Nom, l: number, h = 1): HTMLElement {
    const t = this.scene.tampon(nom, PALE[this.chapitre!]), c = document.createElement("canvas"), k = l / Math.max(t.width, t.height);
    c.width = t.width; c.height = t.height; c.getContext("2d")!.drawImage(t, 0, 0);
    c.style.width = `${t.width * k}px`; c.style.height = `${t.height * k * h}px`;
    return c;
  }
  private ecrire(): void {
    const c = this.chapitre!;
    if (c === "controle" && !this.pendule && this.poserPendule()) return;
    let n: HTMLElement;
    if (c === "brouillon") {
      const d = Math.random();
      if (d < 0.6) { const [a, faux, juste] = this.choisir(plan.brouillon.erreurs) as [string, string, string]; n = this.note(`<span>${a} </span><s>${faux}</s><b>${juste}</b>`, "calcul"); }
      else if (d < 0.85) n = this.note(`<span>${this.choisir(plan.brouillon.notes)}</span>`);
      else { n = this.note(""); n.append(this.image(parmi(plan.brouillon.tampons as Nom[]), this.large ? hasard(46, 80) : hasard(30, 44))); }
    } else {
      n = this.note(`<span>${this.choisir(plan[c].notes)}</span>`);
      if (c === "marge" && Math.random() < 0.6) n.append(this.image(parmi(plan.marge.tampons as Nom[]), n.offsetWidth * 1.05, 0.5));
    }
    const p = this.libre(n.offsetWidth, n.offsetHeight);
    if (!p) { n.remove(); return; }
    n.style.left = `${p.x}px`; n.style.top = `${p.y}px`; n.style.visibility = "";
    this.notes.push({ el: n, fin: performance.now() + VIE * hasard(0.8, 1.3) });
    if (this.anime) this.tracer(n);
  }
  /** L'écriture avance de gauche à droite ; l'erreur est barrée, puis corrigée. */
  private tracer(n: HTMLElement): void {
    let t = 0;
    const devoiler = (e: Element, ms: number): void => { e.animate([{ clipPath: "inset(-20% 100% -20% 0)" }, { clipPath: "inset(-20% -5% -20% 0)" }], { duration: ms, delay: t, fill: "backwards", easing: "linear" }); t += ms; };
    const duree = (e: Element): number => 260 + (e.textContent ?? "").length * 62;
    for (const e of n.children) {
      if (e.tagName === "S") { devoiler(e, duree(e)); t += 650; e.animate([{ backgroundSize: "0% .12em" }, { backgroundSize: "100% .12em" }], { duration: 260, delay: t, fill: "backwards", easing: "ease-out" }); t += 500; }
      else { devoiler(e, e.tagName === "CANVAS" ? 420 : duree(e)); t += 90; }
    }
  }

  // ── L'horloge du contrôle ────────────────────────────────────────────────

  private poserPendule(): boolean {
    // en grand si la page le permet, sinon un peu plus petite
    const bord = this.large ? 16 : 6; // le mot dessous peut dépasser le cadran
    let l = this.large ? Math.min(150, innerHeight * 0.17) : 58, p: { x: number; y: number } | null = null;
    for (let k = 0; k < 3 && !p; k++) { if (k) l *= 0.8; p = this.libre(l + 2 * bord, l + (this.large ? 34 : 20), 40); }
    if (!p) return false;
    p.x += bord;
    const traits = Array.from({ length: 60 }, (_, i) => (i % 5 && !this.large ? "" : `<path d="M0 -43V${i % 15 ? (i % 5 ? -41 : -37) : -34}" stroke-width="${i % 5 ? 1 : 3}" transform="rotate(${i * 6})"/>`)).join("");
    const el = document.createElement("div");
    el.className = "pendule"; el.style.left = `${p.x}px`; el.style.top = `${p.y}px`; el.style.width = `${l}px`;
    el.innerHTML = `<svg viewBox="-50 -50 100 100" fill="none" stroke="#4a5590" stroke-linecap="round"><circle r="47" fill="#fffdf6" fill-opacity=".7" stroke-width="5"/>${traits}<path class="h" d="M0 5V-23" stroke-width="6"/><path class="m" d="M0 6V-34" stroke-width="4"/><path class="s" d="M0 9V-38" stroke="#d7442f" stroke-width="1.6"/><circle r="3" fill="#d7442f" stroke="none"/></svg><span></span>`;
    this.el.append(el);
    this.pendule = { el, h: el.querySelector(".h")!, m: el.querySelector(".m")!, mot: el.querySelector("span")!, minute: -1 };
    // la trotteuse bat vraiment la seconde
    if (this.anime) el.querySelector(".s")!.animate([{ transform: "rotate(0deg)" }, { transform: "rotate(360deg)" }], { duration: 60000, iterations: Infinity, easing: "steps(60)" });
    this.avancer();
    if (this.anime) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700 });
    return true;
  }
  /** Cinq minutes par tour : 55 minutes d'épreuve, de 9 h 05 à 10 h. */
  private avancer(): void {
    const q = this.pendule!, { duree, pas, reste, fin } = plan.controle, passees = Math.min(duree, Math.max(0, this.tour - 1) * pas), minute = 60 - duree + passees;
    if (minute === q.minute) return;
    const de = q.minute < 0 ? minute : q.minute;
    q.minute = minute;
    q.mot.textContent = passees >= duree ? fin : reste.replace("{n}", String(duree - passees));
    for (const [e, tour] of [[q.m, 6], [q.h, 0.5]] as const) {
      const a = (n: number): string => `rotate(${(e === q.h ? 270 : 0) + n * tour}deg)`;
      e.style.transform = a(minute);
      if (this.anime && de !== minute) e.animate([{ transform: a(de) }, { transform: a(minute) }], { duration: 900, easing: "cubic-bezier(.4, 0, .2, 1)" });
    }
  }
}

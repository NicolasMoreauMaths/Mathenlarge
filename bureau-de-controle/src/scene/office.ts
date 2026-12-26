// Le guichet vu de la chaise : le hall et ses visiteurs, la caméra qui se penche
// sur la table, la bulle, et la mise en page de tout ce qui est posé devant
// l'élève. Ce fichier ne connaît ni les copies ni les règles du jeu.

import type { Voice } from "../schemas/visitors.ts";
import { glue, h, reducedMotion } from "../ui/dom.ts";
import { sound } from "../ui/sound.ts";
import type { Track } from "../ui/sound.ts";
import { Decor, TABLE, VIEWS, VISITOR, WALL, wallPlane } from "./decor.ts";
import type { Walker } from "./decor.ts";

/** `portrait` : images/<portrait>.webp (en buste) et images/<portrait>-pied.webp */
export type Person = { portrait: string; name: string; voice: Voice };
/** Rangées de l'image en buste. */
export const FACE = { neutral: 0, happy: 1, sad: 2 } as const;

/** Les places de la file d'attente, dans l'image du guichet ; celui qui arrive entre par la gauche. */
const PLACES = [[470, 196], [322, 168], [182, 200], [58, 170]] as const;
const DOOR = [-190, 200] as const, COUNTER = [690, 190] as const;
/** Les petits et les grands chapeaux : combien la bouche est plus bas que d'habitude. */
const LOWER: Record<string, number> = { cuisinier: 88, extraterrestre: 62 };
/** Le bord de la tablette, d'où glisse la copie. */
const SHELF = 0.93;

const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const smooth = (v: number) => { const x = clamp(v); return x * x * x * (x * (x * 6 - 15) + 10); };

// Le décor est partagé : ses images restent prêtes d'une journée à l'autre.
let shared: Decor | null = null;
function theDecor(): Decor {
  shared ??= new Decor();
  measure(shared);
  return shared;
}
function measure(d: Decor): void {
  const w = innerWidth, height = innerHeight;
  d.w = w; d.h = height;
  d.name = w / height < 0.68 ? "tel" : "pc";
  d.view = VIEWS[d.name];
  d.S = Math.max(w / d.view.W, height / d.view.H);
  // sur un écran étroit, on se tourne vers la vitre
  d.shift = d.name === "tel" ? Math.max(0, (d.S * 1000 - w) / 2) : (1170 - Math.max(1170 - (d.S * 2340 - w) / 2 / d.S, Math.min(1170, 390 + w / d.S / 2))) * d.S;
}
/** Télécharge le décor à l'avance, pendant que l'élève lit ses consignes. */
export function prepareOffice(): void { void theDecor().load().catch(() => {}); }

export class Office {
  readonly el: HTMLElement;
  /** ce qui est posé à plat devant l'élève, dessiné tel qu'on le voit une fois penché */
  readonly table = h("main", { class: "table" });
  /** ce qui est accroché au mur, dans les pixels de l'image du guichet (2340 × 900) */
  readonly wall = h("div", { class: "wall-plane", "aria-hidden": "true" });
  readonly decor = theDecor();
  /** objets qui suivent la caméra : `t` va de 0 (guichet) à 1 (table) ; `clear` : opacité pendant un fondu */
  readonly followers: ((t: number, clear: number) => void)[] = [];
  readonly onLayout: (() => void)[] = [];
  /** une unité de la table, en pixels */
  k = 1;
  /** fenêtre étroite ou presque carrée : tout se range l'un sous l'autre */
  narrow = false;
  low = false;
  /** largeur de la radio posée près de la copie */
  radio = 200;
  /** fenêtre moyenne : la copie se range à gauche, la fiche d'erreur prend la place des tampons */
  mid = false;
  /** le milieu de la copie, en pixels */
  centre = 0;
  gone = false;
  private bubble = h("p", { class: "bubble", "aria-live": "polite" }, h("strong"), h("span"));
  private curtain = h("div", { class: "curtain", role: "status" });
  private waiting: string[] = [];
  /** la station préférée de chacun : quand elle passe, il danse */
  loves: Record<string, Track> = {};
  private person: Person | null = null;
  private hour = 0;
  private breath = { row: 0, t: 0, speed: 3.2 };
  private heavy = 0;
  private hurry: (() => void) | null = null;
  private paper: HTMLElement | null = null;

  constructor(opening: string) {
    this.el = h("div", { class: "office" }, this.decor.canvas, this.wall, this.bubble, this.table, this.curtain);
    this.curtain.append(h("p", {}, opening), h("span", {}, h("i")));
    this.decor.front = null;
    this.decor.queue = [];
    this.decor.t = 0;
    this.decor.onSimple = () => this.show(this.decor.t);
    window.addEventListener("resize", this.resized);
    this.el.addEventListener("pointerdown", (e) => { if (!(e.target as HTMLElement).closest("button, .radio, .veil")) this.hurry?.(); });
    document.addEventListener("keydown", this.key);
  }
  private key = (e: KeyboardEvent) => { if ((e.key === "Enter" || e.key === " ") && this.hurry && !(e.target as HTMLElement).closest("button, dialog")) { e.preventDefault(); this.hurry(); } };
  private resized = () => { this.layout(); void this.decor.load(); };
  destroy(): void {
    this.gone = true;
    window.removeEventListener("resize", this.resized);
    document.removeEventListener("keydown", this.key);
    this.decor.onSimple = () => {};
  }

  /** Lève le rideau quand tout est prêt : le décor, puis les premiers de la file. */
  async open(people: string[], first: string | null): Promise<void> {
    this.waiting = people;
    this.layout();
    const bar = this.curtain.querySelector("i")!;
    await Promise.all([
      this.decor.load((x) => { bar.style.transform = `scaleX(${x})`; }), document.fonts.ready,
      ...people.slice(0, PLACES.length).map((id) => this.decor.take(`${id}-pied`)), first ? this.decor.take(first) : null,
    ]);
    this.decor.queue = people.slice(0, PLACES.length).map((id, i) => walker(id, PLACES[i]!));
    await this.decor.rehearse();
    if (this.gone) return;
    this.layout();
    this.loop();
    this.curtain.classList.add("up");
    await this.wait(reducedMotion() ? 0 : 350);
    this.curtain.remove();
  }

  // ── le temps : si l'on quitte le guichet, plus rien ne continue ──
  wait(ms: number): Promise<void> { return new Promise((ok) => setTimeout(() => { if (!this.gone) ok(); }, reducedMotion() ? Math.min(ms, 60) : ms)); }
  /** Un seul mouvement : `step` de 0 à 1. Renvoie la durée moyenne d'une image. */
  play(ms: number, step: (x: number) => void): Promise<number> {
    return new Promise((ok) => {
      let start = 0, n = 0;
      const frame = (now: number) => {
        if (this.gone) return;
        start ||= now;
        n++;
        const x = reducedMotion() ? 1 : clamp((now - start) / ms);
        step(x);
        if (x < 1) requestAnimationFrame(frame); else ok(ms / n);
      };
      requestAnimationFrame(frame);
    });
  }
  private watch(perFrame: number): void {
    if (reducedMotion() || document.hidden || this.decor.mode !== "gl" || (window as { FORCE_GL?: boolean }).FORCE_GL) return;
    if (perFrame > 30 && ++this.heavy > 1) void this.decor.simple();
  }

  // ── la caméra ──
  point(x: number, y: number, z: number, t: number): { x: number; y: number; w: number } { return this.decor.point(x, y, z, t); }
  /** Pose une image plate dans l'espace : colonnes de M, où vont (1,0,0), (0,1,0) et (0,0,1). */
  private matrix(M: number[][], t: number): string {
    const c = M.map(this.decor.project(t)), d = Math.abs(c[2]![2]) || 1, v = (i: number, j: number) => (c[i]![j]! / d).toFixed(9);
    return `matrix3d(${v(0, 0)},${v(0, 1)},0,${v(0, 2)},${v(1, 0)},${v(1, 1)},0,${v(1, 2)},0,0,1,0,${v(2, 0)},${v(2, 1)},0,${v(2, 2)})`;
  }
  private tablePlane(): number[][] {
    const { view, S, w, h: height } = this.decor, [x, y, z] = view.b as [number, number, number], q = (z - TABLE) / (S * view.F);
    return [[q, 0, 0, 0], [0, -q, 0, 0], [x - (w / 2) * q, y + (height / 2) * q, TABLE, 1]];
  }
  show(t: number): void {
    const d = this.decor;
    d.t = t; d.dirty = true;
    d.paint();
    // sans carte graphique, on passe d'une vue à l'autre par un fondu
    const fade = d.mode === "2d", at = fade ? (t < 0.5 ? 0 : 1) : t, clear = fade ? Math.abs(t - 0.5) * 2 : 1;
    this.wall.hidden = t > 0.62;
    if (!this.wall.hidden) this.wall.style.transform = this.matrix(wallPlane(WALL), at);
    this.wall.style.opacity = fade ? String(1 - clamp(t * 2)) : "";
    this.table.style.transform = at === 1 ? "none" : this.matrix(this.tablePlane(), at);
    for (const f of this.followers) f(at, clear);
  }
  /** `c` : 0, le papier est encore sur la tablette ; 1, il est sous nos yeux. */
  private slidePaper(c: number): void {
    const { view, S } = this.decor, edge = -((SHELF - view.b[1]!) * S * view.F) / (view.b[2]! - TABLE), s = this.paper!.style;
    s.transform = c === 1 ? "" : `translateY(${edge * (1 - c)}px) rotate(${(1 - c) * -5}deg)`;
    s.opacity = String(Math.max(0.01, clamp(c * 14))); // jamais tout à fait 0 : le navigateur prépare le papier avant la descente
  }
  /** Le visiteur pousse son papier vers nous, et l'on se penche dessus. */
  setPaper(el: HTMLElement): void { this.paper = el; el.style.visibility = "visible"; this.slidePaper(0); }
  async lean(): Promise<void> {
    sound.effect("glisse", { at: 0.05 });
    this.watch(await this.play(1050, (x) => { this.slidePaper(smooth(x / 0.78)); this.show(smooth((x - 0.3) / 0.7)); }));
  }
  async rise(): Promise<void> {
    sound.effect("rend", { at: 0.12 });
    const ms = await this.play(900, (x) => { this.show(1 - smooth(x / 0.72)); this.slidePaper(1 - smooth((x - 0.22) / 0.78)); });
    this.paper!.style.visibility = "hidden";
    this.watch(ms);
  }
  pan(x: number): number { return ((x / innerWidth) * 2 - 1) * 0.6; }

  // ── mise en page ──
  layout(): void {
    const d = this.decor;
    measure(d);
    d.resize();
    const { w, h: height } = d, narrow = this.narrow = w / height < 1.2, set = (name: string, x: number) => this.el.style.setProperty(name, `${x}px`);
    // téléphone couché : la copie large à gauche ; la consigne, la radio et les tampons (ou la fiche) à droite
    const low = this.low = !narrow && height < 520, mid = this.mid = low || (!narrow && w / height < 1.62);
    this.el.classList.toggle("narrow", narrow);
    this.el.classList.toggle("mid", mid);
    this.el.classList.toggle("low", low);
    const k = this.k = narrow ? Math.min(w / 620, 1) : low ? height / 900 : mid ? Math.min(height / 900, (w - 82) / 1096) : Math.min(height / 900, w / 1620);
    const wide = Math.min(480, Math.max((w - 84) * 0.55, Math.min(350, w - 316))), side = Math.min(380, w - 88 - wide), px = 80 + wide + (w - 88 - wide - side) / 2;
    const c = this.centre = low ? 72 + wide / 2 : mid ? 74 + 316 * k + (w - 82 - 1096 * k) * 0.45 : w / 2;
    set("--k", k);
    const cw = narrow ? Math.min(w - 12, 600) : low ? wide : 632 * k, ch = low ? height - 10 : narrow ? Math.min(height - 62 - 136, cw * 1.5) : 860 * k, cy = narrow ? 62 + (height - 62 - 136 - ch) / 2 : (height - ch) / 2;
    set("--cw", cw); set("--ch", ch); set("--cx", c - cw / 2); set("--cy", cy);
    set("--px", low ? px : c + 366 * k); set("--py", low ? 6 : height / 2 - 400 * k); set("--rw", side);
    // étroit : la radio tient entière à gauche des tampons
    this.radio = narrow ? Math.min(200, Math.max(88, w - 236 - 26)) : low ? Math.min(150, (height - 222) / 0.72) : 330 * k;
    set("--tx", narrow ? Math.max((w - 236) / 2, this.radio + 20) : low ? px + (side - 224) / 2 : c + 350 * k); set("--ty", narrow || low ? height - 134 : height / 2 + 132 * k);
    for (const f of this.onLayout) f();
    this.show(d.t);
    this.placeBubble();
  }

  // ── les visiteurs ──
  /** La radio joue : ceux qui aiment ce morceau dansent, les autres battent un peu la mesure. */
  private groove(): void {
    const d = this.decor, now = sound.beat(), move = (id: string, sheet: string) => {
      if (!now || this.loves[id] !== now.track) return null;
      void d.take(sheet);
      return Math.floor(now.turn * 16) / 16;
    };
    for (const q of d.queue) {
      const dance = move(q.id, `danse-${q.id}-pied`), bob = now && dance === null ? Math.round(3 * Math.sin(Math.PI * ((now.turn * 2 + q.x / 900) % 1)) ** 2) * 2 : 0;
      if (dance === q.dance && bob === q.bob) continue;
      q.dance = dance; q.bob = bob; d.dirty = true;
    }
    const v = d.front, dance = v && this.breath.row !== FACE.sad ? move(v.id, `danse-${v.id}`) : null;
    if (v && dance !== v.dance) { v.dance = dance; d.dirty = true; }
  }
  private last = 0;
  private loop = (now = performance.now()): void => {
    if (this.gone) return;
    requestAnimationFrame(this.loop);
    const d = this.decor, dt = Math.min(0.1, (now - this.last) / 1000), calm = reducedMotion();
    this.last = now;
    if (d.hour !== this.hour) {
      const gap = this.hour - d.hour;
      d.hour = Math.abs(gap) < 0.004 || calm ? this.hour : d.hour + gap * Math.min(1, dt * 0.9);
      d.dirty = true;
    }
    if (d.t === 0 || d.t === 1) d.paint();
    if (calm || d.t > 0.62) return; // penché sur la table, on ne les voit pas
    this.groove();
    for (const a of d.queue) {
      if (!a.walking) continue;
      a.step += dt * 11;
      const i = 1 + (Math.floor(a.step) % 8);
      if (i === a.i) continue;
      if (i % 4 === 1) sound.effect(`pas-${(1 + Math.floor(Math.random() * 4)) as 1 | 2 | 3 | 4}`, { v: a === d.queue.at(-1) ? 0.3 : 0.6, pan: this.pan(d.w / 2 + d.shift + (a.x - 1170) * d.S) });
      a.i = i;
      d.dirty = true;
    }
    const v = d.front;
    if (v) {
      this.breath.t += dt * this.breath.speed;
      const q = Math.floor(this.breath.t) % 14, i = q < 8 ? q : 14 - q;
      if (i !== v.col || v.row !== this.breath.row) { v.col = i; v.row = this.breath.row; d.dirty = true; }
    }
  };
  /** La lumière du hall : 0 le matin, 1 le soir. `now` : sans transition. */
  setHour(x: number, now = false): void { this.hour = clamp(x); if (now) { this.decor.hour = this.hour; this.decor.dirty = true; } }
  face(row: number): void { this.breath = { row, t: 0, speed: row ? 9 : 3.2 }; }
  private async walk(a: Walker, [x, y]: readonly [number, number], ms: number): Promise<void> {
    const x0 = a.x, y0 = a.y;
    a.walking = true;
    await this.play(ms, (q) => { a.x = x0 + (x - x0) * q; a.y = y0 + (y - y0) * q; this.decor.dirty = true; });
    a.walking = false;
    a.i = 0;
    this.decor.dirty = true;
  }
  /** Quelqu'un vient au guichet : le premier de la file, ou une personne qui passe devant tout le monde. */
  async enter(who: Person, queued: boolean): Promise<void> {
    const d = this.decor;
    this.person = who;
    sound.effect("sonnette", { v: 0.55, pan: -0.3 });
    await Promise.all([d.take(who.portrait), queued ? null : d.take(`${who.portrait}-pied`)]);
    if (this.gone) return;
    let a: Walker;
    if (queued) {
      a = d.queue.shift() ?? walker(who.portrait, DOOR);
      this.waiting.shift();
      d.queue.forEach((q, i) => void this.walk(q, PLACES[i]!, 900));
      const next = this.waiting[PLACES.length - 1];
      if (next) void d.take(`${next}-pied`).then(() => { if (this.gone) return; const n = walker(next, DOOR); d.queue.push(n); void this.walk(n, PLACES[PLACES.length - 1]!, 1000); });
    } else a = walker(who.portrait, DOOR);
    d.queue.push(a); // dessiné devant les autres
    await this.walk(a, [COUNTER[0] + d.stand, COUNTER[1]], queued ? 1100 : 1700);
    d.queue.splice(d.queue.indexOf(a), 1);
    this.face(FACE.neutral);
    const v = d.front = { id: who.portrait, col: 0, row: 0, op: 0, sc: 0.8, tx: 0, ty: 0.26 };
    await this.play(480, (x) => { const q = 1 - (1 - x) ** 3 + 0.25 * x * (1 - x) ** 2; v.op = clamp(x / 0.35); v.sc = 0.8 + 0.2 * q; v.ty = 0.26 * (1 - q); d.dirty = true; });
  }
  async leave(): Promise<void> {
    const v = this.decor.front, d = this.decor;
    if (v) await this.play(420, (x) => { const q = x * x; v.op = 1 - q; v.tx = 0.38 * q; v.ty = 0.06 * q; d.dirty = true; });
    d.front = null;
    if (this.person) { d.drop(this.person.portrait); d.drop(`danse-${this.person.portrait}`); }
    this.person = null;
  }
  /** Prépare le prochain visiteur pendant qu'on travaille. */
  soon(portrait: string | null): void {
    if (!portrait) return;
    void this.decor.take(portrait);
    if (!reducedMotion() && this.loves[portrait] === sound.beat()?.track) void this.decor.take(`danse-${portrait}`);
  }

  // ── la bulle : à côté du visage s'il y a la place, sinon juste dessous ; la pointe vise la bouche ──
  private placeBubble(): void {
    const { w, h: height, S, name } = this.decor, b = this.bubble, s = b.style, low = LOWER[this.person?.portrait ?? ""] ?? 0;
    // un danseur se balance : la bulle lui laisse de la place
    const sway = !reducedMotion() && this.person && sound.beat()?.track === this.loves[this.person.portrait] ? 1 : 0;
    const cheek = this.decor.onWall(VISITOR, 868 + sway * 62 + this.decor.stand, 262 + low, 0), chin = this.decor.onWall(VISITOR, 762 + this.decor.stand, 322 + low * 0.7 + sway * 74, 0), room = w - cheek.x - 46, beside = room > 270;
    const size = clamp(27 * S * (name === "tel" ? 1.6 : 1), 18, 28) * (document.documentElement.classList.contains("large") ? 1.15 : 1);
    b.classList.toggle("below", !beside);
    s.fontSize = `${size}px`;
    s.width = "max-content";
    s.maxWidth = `${Math.min(beside ? room : w - 24, size * 17)}px`;
    const W = b.offsetWidth, H = b.offsetHeight;
    const x = beside ? cheek.x + 34 : clamp(chin.x - W / 2, 12, w - W - 12), y = beside ? Math.max(10, cheek.y - H * 0.55) : Math.min(height - H - 10, chin.y + 30);
    s.left = `${Math.round(x)}px`;
    s.top = `${Math.round(y)}px`;
    const p = beside ? clamp(cheek.y - y, 26, H - 26) : clamp(chin.x - x, 30, W - 30);
    s.setProperty("--p", `${p}px`);
    s.transformOrigin = beside ? `-30px ${p}px` : `${p}px -26px`;
  }
  /** La personne parle, le temps de lire ; un clic ou Entrée passe à la suite. */
  async say(text: string): Promise<void> {
    const who = this.person;
    if (!who) return;
    sound.voice(who.name, who.voice, text);
    this.bubble.children[0]!.textContent = who.name;
    this.bubble.children[1]!.textContent = glue(text);
    this.placeBubble();
    this.bubble.classList.add("on");
    await this.pause(1500 + text.length * 48);
    this.bubble.classList.remove("on");
  }
  /** Le temps de lire ; un clic ou Entrée passe à la suite. */
  pause(ms: number): Promise<void> {
    return new Promise<void>((ok) => {
      const done = () => { clearTimeout(timer); this.hurry = null; if (!this.gone) ok(); }, timer = setTimeout(done, ms);
      this.hurry = done;
    });
  }
}
const walker = (id: string, [x, y]: readonly [number, number]): Walker => ({ id, x, y, i: 0, walking: false, step: 0 });

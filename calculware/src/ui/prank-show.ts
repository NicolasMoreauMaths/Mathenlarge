// Les farces en scène : ce qui se pose, coule ou tombe sur l'écran de jeu. Aucune ne touche à la question,
// et toutes finissent par se retirer : au pire, il suffit d'attendre.

import type { Ad } from "../schemas/scenes.ts";
import type { Prank } from "../schemas/pranks.ts";
import type { Mechanic as Gesture } from "../schemas/common.ts";
import { icon } from "./art.ts";
import { clamp, h, replay } from "./dom.ts";
import { Heap } from "./physics/heap.ts";

type Stage = {
  /** L'écran de jeu, le bandeau de la consigne, et la page entière. */
  cabinet: HTMLElement; banner: HTMLElement; page: HTMLElement;
  /** Le geste de la question en cours : chez un boss, il change d'une épreuve à l'autre. */
  gesture: Gesture;
  calm: boolean;
  art: (id: string) => string;
  ads: Ad[];
  /** Un petit bruit quand on chasse quelque chose. */
  shoo: () => void;
};
type Act = { el?: HTMLElement; tick?: (t: number, dt: number, part: number) => void; end?: () => void;
  /** Doigt posé, puis qui glisse, en part de l'écran. Vrai : la farce garde ce geste pour elle. */
  touch?: (x: number, y: number, down: boolean, mouse: boolean) => boolean;
  /** L'appareil a été secoué. */
  shake?: () => void };

/** Farces que l'on chasse en secouant l'appareil. */
export const SHAKEABLE: Prank["type"][] = ["cat_paw", "paint_splat", "fog", "popups", "snow", "rain"];

/** Ces gestes-là dirigent ou règlent quelque chose, sans jamais valider d'un appui : essuyer et jouer vont ensemble. */
const STEERS: Gesture[] = ["catch", "drive", "roll", "maze", "snake", "land", "level", "bump", "cross", "rails", "crank", "scroll", "pinch", "combo", "abacus"];
const smooth = (x: number) => { const k = clamp(x, 0, 1); return k * k * (3 - 2 * k); };

export class PrankShow {
  #acts: Act[];
  #s: Stage;
  #layer = h("div", { class: "pranks", "aria-hidden": "true" });
  #time = 0;
  #wiping: number | null = null;
  #swallow = false;

  constructor(pranks: Prank[], s: Stage) {
    this.#s = s;
    this.#acts = pranks.map((p) => this.#make(p));
    for (const a of this.#acts) if (a.el) this.#layer.append(a.el);
    for (const type of ["pointerdown", "pointermove", "pointerup", "pointercancel", "click"] as const) s.cabinet.addEventListener(type, this.#pointer as EventListener, { capture: true });
  }
  /** À chaque question : le mini-jeu vient d'être redessiné, la farce repasse devant. */
  mount(gesture: Gesture): void { this.#s.gesture = gesture; this.#s.cabinet.append(this.#layer); this.#layer.hidden = false; }
  hide(on: boolean): void { this.#layer.hidden = on; this.#s.page.classList.toggle("prank-rest", on); }
  /** part : ce qui s'est écoulé de la mèche, de 0 à 1. */
  tick(dt: number, part: number): void { this.#time += dt; for (const a of this.#acts) a.tick?.(this.#time, dt, part); }
  shake(): void {
    const mine = this.#layer.hidden ? [] : this.#acts.filter((a) => a.shake);
    for (const a of mine) a.shake!();
    if (mine.length) { this.#s.shoo(); replay(this.#layer, "shaken"); }
  }
  destroy(): void {
    for (const a of this.#acts) a.end?.();
    for (const type of ["pointerdown", "pointermove", "pointerup", "pointercancel", "click"] as const) this.#s.cabinet.removeEventListener(type, this.#pointer as EventListener, { capture: true });
    this.#layer.remove();
    this.#s.page.classList.remove("prank-rest");
  }

  /** Les farces voient passer le doigt avant le mini-jeu : essuyer ne doit pas répondre par accident. */
  #pointer = (e: PointerEvent): void => {
    if (this.#layer.hidden || !this.#layer.isConnected) return;
    if (e.type === "click") { if (this.#swallow && e.detail) { this.#swallow = false; e.stopPropagation(); e.preventDefault(); } return; }
    // Fermer une fausse pub ne doit pas appuyer sur ce qu'elle cachait.
    if ((e.target as Element).closest(".pranks")) { this.#swallow = e.type === "pointerdown" || this.#swallow; return; }
    const r = this.#s.cabinet.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height, mouse = e.pointerType === "mouse";
    if (e.type === "pointerdown") {
      this.#swallow = false;
      const kept = this.#acts.map((a) => a.touch?.(x, y, true, mouse) ?? false).some(Boolean);
      if (kept && !STEERS.includes(this.#s.gesture)) { this.#wiping = e.pointerId; this.#swallow = true; e.stopPropagation(); e.preventDefault(); }
      return;
    }
    const mine = this.#wiping === e.pointerId;
    if (e.type === "pointermove") { if (mouse || e.buttons) for (const a of this.#acts) a.touch?.(x, y, false, mouse); }
    else if (mine) this.#wiping = null;
    if (mine) e.stopPropagation();
  };

  #make(p: Prank): Act {
    const { page, banner, cabinet, calm, shoo } = this.#s, art = this.#s.art(p.id);
    /** Une farce qui tient dans une classe de la page. */
    const dress = (cls: string): (() => void) => { page.classList.add(cls); return () => page.classList.remove(cls); };
    switch (p.type) {
      case "cat_paw": {
        // La patte vient d'un bord, se pose, et revient d'un autre bord quand on la chasse.
        const paw = h("button", { type: "button", class: "paw", tabindex: "-1" }, h("i", { class: "arm" }), icon(art));
        const homes = [{ x: 62, y: 46, a: 0 }, { x: 36, y: 44, a: 90 }, { x: 66, y: 52, a: -90 }, { x: 40, y: 50, a: 180 }, { x: 34, y: 48, a: 0 }];
        let i = Math.floor(Math.random() * homes.length), away = 0.25, visits = 0;
        const go = () => { const v = homes[i]!; paw.style.left = `${v.x}%`; paw.style.top = `${v.y}%`; paw.style.setProperty("--turn", `${v.a}deg`); };
        const leave = (sec: number) => { paw.classList.remove("in"); away = sec; };
        go();
        paw.addEventListener("pointerdown", (e) => { e.stopPropagation(); e.preventDefault(); if (!paw.classList.contains("in")) return; shoo(); leave(1.9); });
        let stay = 0;
        return { el: paw, shake: () => { if (paw.classList.contains("in")) leave(1.9); }, tick: (_t, dt) => {
          if (paw.classList.contains("in")) { if ((stay -= dt) <= 0) leave(1.1); return; }
          if (visits >= 5 || (away -= dt) > 0) return;
          visits++; stay = 3; i = (i + 2) % homes.length; go(); void paw.offsetWidth; paw.classList.add("in");
        } };
      }
      case "paint_splat": case "fog": return this.#smear(p.type === "fog");
      case "blackout": {
        const el = h("div", { class: "blackout" }, h("i"), h("i"));
        // Le noir tombe et se lève lentement : jamais de clignotement.
        return { el, tick: (t) => { const k = (t % 2.8) / 2.8; el.style.setProperty("--dark", String(k < 0.3 ? smooth(k / 0.24) : 1 - smooth((k - 0.42) / 0.2))); } };
      }
      case "torch": {
        const el = h("div", { class: "torch" });
        let x = 0.5, y = 0.5, size = 0;
        const paint = () => { el.style.setProperty("--x", `${x * 100}%`); el.style.setProperty("--y", `${y * 100}%`); el.style.setProperty("--size", `${size}px`); };
        return { el, touch: (nx, ny, down, mouse) => {
          const { clientWidth: w, clientHeight: hh } = cabinet, far = Math.hypot((nx - x) * w, (ny - y) * hh) > size * 0.8;
          x = nx; y = ny; paint();
          return down && far && !mouse;
        }, tick: (_t, _dt, part) => { size = Math.min(cabinet.clientWidth, cabinet.clientHeight) * (0.3 + 1.5 * smooth((part - 0.45) / 0.4)); paint(); } };
      }
      case "popups": {
        const spots = [[8, 10], [46, 34], [18, 52], [52, 6]], from = Math.floor(Math.random() * this.#s.ads.length);
        const el = h("div", { class: "popups" }, ...[0, 1, 2].map((k) => {
          const ad = this.#s.ads[(from + k) % this.#s.ads.length]!, [x, y] = spots[(from + k) % spots.length]!;
          const box = h("div", { class: "ad", style: `left:${x}%;top:${y}%;--i:${k}` }, h("b", {}, ad.title), icon(ad.art), h("span", {}, ad.text));
          const shut = h("button", { type: "button", class: "ad-shut", tabindex: "-1" }, "×");
          shut.addEventListener("pointerdown", (e) => { e.stopPropagation(); e.preventDefault(); shoo(); box.remove(); });
          box.addEventListener("pointerdown", (e) => { e.stopPropagation(); replay(box, "nope"); });
          box.append(shut);
          return box;
        }));
        return { el, shake: () => el.lastElementChild?.remove(), tick: (_t, _dt, part) => { if (part > 0.75) el.replaceChildren(); } };
      }
      case "melting_prompt": {
        const melt = (v: number) => banner.style.setProperty("--melt", String(v));
        // L'encre revient à la fin, pour qui a oublié.
        return { tick: (_t, _dt, part) => melt(part > 0.78 ? 1 - smooth((part - 0.78) / 0.08) : smooth((part - 0.16) / 0.26)), end: () => melt(0) };
      }
      case "flipped_prompt": return { end: dress("prank-flip") };
      case "short_fuse": return { end: dress("prank-fuse") };
      case "pocket_screen": return { end: dress("prank-pocket") };
      case "quake": {
        const el = () => cabinet.querySelector<HTMLElement>(".mech"), stop = () => { const m = el(); if (m) { m.style.translate = ""; m.style.rotate = ""; } };
        return { end: stop, tick: (t) => { const m = el(); if (!m || calm) return; m.style.translate = `${Math.sin(t * 21) * 7}px ${Math.sin(t * 27 + 1) * 6}px`; m.style.rotate = `${Math.sin(t * 9) * 1.3}deg`; } };
      }
      case "parade": {
        const el = h("div", { class: "parade" }, ...[0, 1, 2, 3, 4].map((k) => { const a = icon(art); a.style.setProperty("--i", String(k)); return a; }));
        return { el, tick: (t) => el.style.setProperty("--walk", String(calm ? 0.55 : (t % 4.6) / 4.6)) };
      }
      case "rain": return this.#rain(art);
      case "snow": {
        // Une secousse fait tomber la moitié des flocons.
        const el = h("div", { class: "snow" }, ...Array.from({ length: 34 }, (_, k) => h("i", { style: `--x:${(k * 37) % 100}%;--y:${(k * 23) % 90}%;--d:${-((k * 0.41) % 3).toFixed(2)}s;--s:${0.6 + ((k * 7) % 5) / 5}` })));
        return { el, shake: () => [...el.children].filter((_, k) => k % 2).forEach((x) => x.remove()) };
      }
    }
  }

  /** Des objets ronds tombent, rebondissent et s'entassent devant le jeu. On les pousse du doigt ; à la fin, le sol s'ouvre. */
  #rain(art: string): Act {
    const { cabinet, calm } = this.#s, el = h("div", { class: "rain" }), HIGH = 10, SIZE = 1.7;
    let u = 0, wide = 0, open = false, sent = 0, floor: ReturnType<Heap["flat"]["solid"]> | null = null;
    const heap = new Heap(24, (t, p) => { t.el.style.transform = `translate(${(p.x * u).toFixed(1)}px, ${((HIGH - p.y) * u).toFixed(1)}px) translate(-50%, -50%) rotate(${(-p.a).toFixed(3)}rad)`; });
    const send = () => {
      const k = sent++, d = icon(art), size = SIZE * (0.8 + (k % 3) * 0.16);
      d.style.width = d.style.height = `${size * u}px`;
      el.append(d);
      const t = heap.add({ x: wide * (0.08 + ((k * 0.37) % 0.84)), y: HIGH + 1 + (calm ? k * 0.6 : 0), w: size, h: size, round: true, mass: 1, el: d, bounce: 0.55 });
      t.body.velocity.set(((k * 5) % 7) - 3, 0, 0); t.body.angularVelocity.set(0, 0, ((k * 3) % 7) - 3);
    };
    const ready = () => {
      if (!cabinet.clientHeight) return false;
      u = cabinet.clientHeight / HIGH; wide = cabinet.clientWidth / u;
      floor = heap.flat.solid({ x: wide / 2, y: -1, w: wide * 2, h: 2, mass: 0 });
      for (const x of [-1, wide + 1]) heap.flat.solid({ x, y: HIGH, w: 2, h: HIGH * 6, mass: 0 });
      // Animations réduites : tout est déjà posé.
      if (calm) { while (sent < 9) send(); heap.settle(3); }
      return true;
    };
    const push = (x: number, y: number, reach: number, force: number) => {
      for (const { body: b } of heap.flat.things) {
        const dx = b.position.x - x * wide, dy = b.position.y - (1 - y) * HIGH, far = Math.hypot(dx, dy);
        if (far < reach) { b.wakeUp(); b.velocity.set((dx / (far + 0.1)) * force, (dy / (far + 0.1)) * force + force * 0.5, 0); }
      }
    };
    return {
      el,
      touch: (x, y, down) => { push(x, y, down ? 2.3 : 1.5, down ? 15 : 9); return false; },
      shake: () => push(0.5, 1.2, 99, 19),
      tick: (t, dt, part) => {
        if (!floor && !ready()) return;
        const most = Math.min(16, Math.round(wide * 0.9));
        if (!calm && sent < most && t > 0.15 + sent * 0.11) send();
        if (part > 0.62 && !open) { open = true; heap.flat.world.removeBody(floor!); for (const { body } of heap.flat.things) body.wakeUp(); }
        heap.tick(dt);
      },
    };
  }

  /** Peinture ou buée : une couche opaque que l'on enlève en frottant. */
  #smear(fog: boolean): Act {
    const canvas = h("canvas", { class: `smear ${fog ? "fog" : "splat"}` }), { cabinet, shoo } = this.#s, g = canvas.getContext("2d", { willReadFrequently: true })!;
    const COLORS = ["#FF3D8B", "#00B4D8", "#FFB703", "#7B2CBF", "#2DC653"];
    let ready = false, last: { x: number; y: number } | null = null, heard = 0;
    const cover = () => {
      const w = (canvas.width = Math.round(cabinet.clientWidth)), hh = (canvas.height = Math.round(cabinet.clientHeight));
      if (!w || !hh) return;
      ready = true;
      if (fog) {
        const sky = g.createLinearGradient(0, 0, 0, hh);
        sky.addColorStop(0, "#EAF6FF"); sky.addColorStop(1, "#B9D9EE");
        g.globalAlpha = 0.96; g.fillStyle = sky; g.fillRect(0, 0, w, hh);
        g.globalAlpha = 0.5; g.fillStyle = "#fff";
        for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(Math.random() * w, Math.random() * hh, 3 + Math.random() * 9, 0, 7); g.fill(); }
        return;
      }
      const R = Math.min(w, hh) * 0.23, wide = w > hh, cols = wide ? 3 : 2, rows = wide ? 2 : 3;
      for (let i = 0; i < cols * rows; i++) {
        const x = w * ((i % cols) + 0.35 + Math.random() * 0.3) / cols, y = hh * (Math.floor(i / cols) + 0.35 + Math.random() * 0.3) / rows, r = R * (0.85 + Math.random() * 0.4);
        // Une tache : un cœur, des éclats, des coulures ; d'abord l'encre, puis la couleur.
        const bits = Array.from({ length: 11 }, () => { const a = Math.random() * 7, d = r * (0.75 + Math.random() * 0.7); return [x + Math.cos(a) * d, y + Math.sin(a) * d, r * (0.1 + Math.random() * 0.24)] as const; });
        const drips = [-0.45, 0.05, 0.5].map((k) => [x + r * k, r * (0.9 + Math.random() * 0.8), r * 0.13] as const);
        for (const [grow, color] of [[5, "#14101C"], [0, COLORS[i % COLORS.length]!]] as const) {
          g.fillStyle = color; g.strokeStyle = color; g.lineCap = "round";
          g.beginPath(); g.arc(x, y, r + grow, 0, 7); g.fill();
          for (const [bx, by, br] of bits) { g.beginPath(); g.arc(bx, by, br + grow, 0, 7); g.fill(); }
          for (const [dx, len, dw] of drips) { g.lineWidth = dw * 2 + grow * 2; g.beginPath(); g.moveTo(dx, y); g.lineTo(dx, y + len); g.stroke(); }
        }
        g.fillStyle = "#ffffffb0"; g.beginPath(); g.ellipse(x - r * 0.35, y - r * 0.4, r * 0.24, r * 0.12, -0.6, 0, 7); g.fill();
      }
    };
    // Chaque secousse en fait partir une bonne moitié.
    let shaken = 1;
    return {
      el: canvas,
      shake: () => { shaken = shaken > 0.6 ? 0.45 : 0; },
      tick: (_t, _dt, part) => { if (!ready) cover(); canvas.style.opacity = String(shaken * (1 - smooth((part - 0.5) / 0.25))); },
      touch: (px, py, down) => {
        if (!ready) return false;
        const x = px * canvas.width, y = py * canvas.height, wide = Math.max(34, Math.min(canvas.width, canvas.height) * (fog ? 0.13 : 0.1));
        const hidden = Number(canvas.style.opacity || 1) > 0.5 && g.getImageData(clamp(Math.round(x), 0, canvas.width - 1), clamp(Math.round(y), 0, canvas.height - 1), 1, 1).data[3]! > 120;
        g.save(); g.globalAlpha = 1; g.globalCompositeOperation = "destination-out"; g.lineCap = "round"; g.lineWidth = wide * 2; g.strokeStyle = "#000";
        const a = down || !last ? { x, y } : last;
        g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(x + 0.01, y); g.stroke(); g.restore();
        last = { x, y };
        if (hidden && performance.now() - heard > 260) { heard = performance.now(); shoo(); }
        return down && hidden;
      },
    };
  }
}

// Ce que chaque geste reçoit, et les petits outils qu'ils partagent.
import type { Gesture } from "../../engine/gestures.ts";
import type { EscapeClue, GestureType, Play, Scene } from "../../schemas/index.ts";
import { h } from "../dom.ts";
import type { Game } from "../game.ts";

/** Un geste en cours. Il se dessine dans `area` ; s'il a besoin de boutons sous l'objet, dans `tool`. */
export interface Bench<T extends GestureType = GestureType> {
  g: Game; scene: Scene; clue: EscapeClue; play: Play<T>; seed: number;
  area: HTMLElement; tool: HTMLElement; thing: HTMLElement; front: HTMLElement; text: HTMLElement;
  known(): boolean;
  /** Propose le geste au moteur. `true` : c'est gagné. */
  attempt(x: Gesture): boolean;
  /** Dit que ça ne va pas, avec la phrase prévue pour ce geste. */
  wrong(): void;
  tell(message: string): void;
  /** Ce qui doit s'arrêter quand on range l'objet. */
  onLeave(stop: () => void): void;
}
/** Le geste rend son coup de pouce : il fait avancer d'un pas vers la solution. */
export type GestureView<T extends GestureType> = (b: Bench<T>) => { assist?: () => void } | void;

/** Position du pointeur dans un cadre, de 0 à 1. */
export const within = (e: { clientX: number; clientY: number }, el: Element): [number, number] => { const r = el.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
export const ARROWS: Record<string, readonly [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

/** Un bouton qu'on fait tourner : à la souris, au doigt, à la molette ou aux flèches. `turn` reçoit des degrés. */
export function spinner(el: HTMLElement, turn: (deg: number) => void, key = 15): void {
  let last: number | null = null;
  const angle = (e: PointerEvent) => { const r = el.getBoundingClientRect(); return (Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180) / Math.PI; };
  el.addEventListener("pointerdown", (e) => { e.preventDefault(); el.setPointerCapture(e.pointerId); last = angle(e); el.focus({ preventScroll: true }); });
  el.addEventListener("pointermove", (e) => { if (last === null) return; const a = angle(e); let d = a - last; if (d > 180) d -= 360; if (d < -180) d += 360; last = a; turn(d); });
  for (const t of ["pointerup", "pointercancel"]) el.addEventListener(t, () => { last = null; });
  el.addEventListener("wheel", (e) => { e.preventDefault(); turn(Math.sign(e.deltaY) * key); }, { passive: false });
  el.addEventListener("keydown", (e) => { const d = ARROWS[e.key]; if (d) { e.preventDefault(); turn((d[0] || -d[1]) * key); } });
}
/** Glisser un objet jusqu'à une cible ; un simple clic compte aussi. */
export function carry(el: HTMLElement, drop: (x: number, y: number) => boolean, tap: () => void): void {
  let from: { x: number; y: number } | null = null, moved = false;
  el.addEventListener("pointerdown", (e) => { if (e.button) return; from = { x: e.clientX, y: e.clientY }; moved = false; el.setPointerCapture(e.pointerId); });
  el.addEventListener("pointermove", (e) => { if (!from) return; const dx = e.clientX - from.x, dy = e.clientY - from.y; if (!moved && Math.hypot(dx, dy) < 6) return; moved = true; el.classList.add("portee"); el.style.translate = `${dx}px ${dy}px`; });
  const end = (e: PointerEvent, cancel: boolean) => { if (!from) return; from = null; el.classList.remove("portee"); el.style.translate = ""; if (moved && !cancel) drop(e.clientX, e.clientY); };
  el.addEventListener("pointerup", (e) => end(e, false)); el.addEventListener("pointercancel", (e) => end(e, true));
  // Au clavier, `click` arrive sans pointeur ; à la souris, il suit le glisser et ne doit pas compter deux fois.
  el.addEventListener("click", () => { if (moved) { moved = false; return; } tap(); });
}
/** Un rendez-vous qu'on peut repousser : sert à attendre que l'élève s'arrête. */
export function settle(b: Pick<Bench, "onLeave">, ms: number, then: () => void): { touch: () => void; stop: () => void } {
  let t = 0; const stop = () => clearTimeout(t); b.onLeave(stop); return { touch: () => { stop(); t = window.setTimeout(then, ms); }, stop };
}
export const picture = (src: string, cls = ""): HTMLImageElement => h("img", { src, alt: "", class: cls, draggable: "false" });

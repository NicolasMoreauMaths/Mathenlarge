// Clavier, manette et boutons tactiles, réunis. Les touches sont décrites dans src/data/controls.json.
import controlsJson from "../data/controls.json";
import type { Input } from "../engine/types.ts";

export type ActionId = "left" | "right" | "up" | "down" | "jump" | "dash" | "grab" | "rope" | "pause";
export type Action = { id: ActionId; name: string; keys: string[]; codes: string[]; pad: number[] };
export const ACTIONS = controlsJson.actions as Action[];
const byCode = new Map(ACTIONS.flatMap((a) => a.codes.map((c) => [c, a.id] as const)));
export type Nav = "left" | "right" | "up" | "down" | "ok" | "back";

export class Controls {
  readonly #down = new Set<string>();
  /** Appui trop bref pour être encore tenu à l'image suivante : il compte quand même. */
  readonly #tapped = new Set<ActionId>();
  readonly #touch = new Set<ActionId>();
  #pad = new Set<ActionId>();
  /** Un appui vient d'arriver. */
  onPress: (a: ActionId, from: "key" | "pad" | "touch") => void = () => {};
  /** Dernier appareil utilisé : les aides affichent ses touches. */
  device: "key" | "pad" | "touch" = "key";

  constructor(win: Window = window) {
    win.addEventListener("keydown", (e) => {
      const a = byCode.get(e.code), typing = e.target instanceof HTMLInputElement;
      if (!a || e.ctrlKey || e.metaKey || e.altKey) return;
      if (!typing && (e.code.startsWith("Arrow") || e.code === "Space")) e.preventDefault();
      if (e.repeat) return;
      this.device = "key"; this.#down.add(e.code); this.#tapped.add(a); this.onPress(a, "key");
    });
    win.addEventListener("keyup", (e) => { this.#down.delete(e.code); });
    win.addEventListener("blur", () => this.release());
  }
  release(): void { this.#down.clear(); this.#tapped.clear(); this.#touch.clear(); this.#pad.clear(); }
  touch(a: ActionId, on: boolean): void {
    this.device = "touch";
    if (on === this.#touch.has(a)) return;
    if (on) { this.#touch.add(a); this.#tapped.add(a); this.onPress(a, "touch"); } else this.#touch.delete(a);
  }
  /** Lit la manette : à appeler à chaque image. */
  poll(): void {
    const now = new Set<ActionId>();
    for (const p of navigator.getGamepads?.() ?? []) {
      if (!p) continue;
      for (const a of ACTIONS) if (a.pad.some((b) => p.buttons[b]?.pressed)) now.add(a.id);
      const x = p.axes[0] ?? 0, y = p.axes[1] ?? 0;
      if (x < -0.45) now.add("left"); if (x > 0.45) now.add("right"); if (y < -0.55) now.add("up"); if (y > 0.55) now.add("down");
    }
    for (const a of now) if (!this.#pad.has(a)) { this.device = "pad"; this.#tapped.add(a); this.onPress(a, "pad"); }
    this.#pad = now;
  }
  held(a: ActionId): boolean { return this.#touch.has(a) || this.#pad.has(a) || ACTIONS.find((x) => x.id === a)!.codes.some((c) => this.#down.has(c)); }
  /** Les touches de cette image, pour le moteur. */
  read(): Input {
    const on = (a: ActionId) => this.held(a) || this.#tapped.has(a), axis = (m: ActionId, p: ActionId) => ((on(p) ? 1 : 0) - (on(m) ? 1 : 0)) as -1 | 0 | 1;
    const i: Input = { h: axis("left", "right"), v: axis("up", "down"), jump: on("jump"), dash: on("dash"), grab: on("grab"), rope: on("rope") };
    this.#tapped.clear();
    return i;
  }
}

/** Croix flottante à gauche, quatre boutons à droite. Ils n'apparaissent qu'au premier toucher. */
export function touchPad(controls: Controls, root: HTMLElement): { show(on: boolean, aim?: "longueur" | "anneau" | null): void } {
  const box = document.createElement("div"); box.id = "tactile"; box.hidden = true;
  const T = controlsJson.touch_names, V = controlsJson.touch_aim, round = (c: string, t: string) => `<button class="rond ${c}" tabindex="-1">${t}</button>`, flat = (c: string, t: string) => `<button class="bouton ${c}" tabindex="-1">${t}</button>`;
  box.innerHTML = `<div class="manche" aria-hidden="true"><i></i></div>${round("prise", T.grab)}${round("corde", T.rope)}${round("dash", T.dash)}${round("saut", T.jump)}<div class="viseur">${flat("moins", "")}${flat("plus", "")}${flat("annule", V.cancel)}${flat("lance", V.throw)}</div>`;
  root.append(box);
  const stick = box.querySelector<HTMLElement>(".manche")!, knob = stick.firstElementChild as HTMLElement; let id = -1;
  const move = (e: PointerEvent) => {
    const r = stick.getBoundingClientRect(), x = (e.clientX - r.left - r.width / 2) / (r.width / 2), y = (e.clientY - r.top - r.height / 2) / (r.height / 2), n = Math.hypot(x, y), far = n > 0.22;
    controls.touch("left", far && x < -0.38 * n); controls.touch("right", far && x > 0.38 * n); controls.touch("up", far && y < -0.38 * n); controls.touch("down", far && y > 0.38 * n);
    const k = Math.min(1, 0.7 / (n || 1)); knob.style.transform = `translate(${x * k * 50}%, ${y * k * 50}%)`;
  };
  const stop = () => { id = -1; for (const a of ["left", "right", "up", "down"] as const) controls.touch(a, false); knob.style.transform = ""; };
  stick.addEventListener("pointerdown", (e) => { id = e.pointerId; stick.setPointerCapture(id); move(e); e.preventDefault(); });
  stick.addEventListener("pointermove", (e) => { if (e.pointerId === id) move(e); });
  stick.addEventListener("pointerup", stop); stick.addEventListener("pointercancel", stop);
  for (const [c, a] of [["saut", "jump"], ["dash", "dash"], ["prise", "grab"], ["corde", "rope"], ["moins", "left"], ["plus", "right"], ["annule", "dash"], ["lance", "rope"]] as const) {
    const b = box.querySelector<HTMLElement>(`.${c}`)!;
    b.addEventListener("pointerdown", (e) => { e.preventDefault(); b.setPointerCapture(e.pointerId); b.classList.add("tenu"); controls.touch(a, true); });
    for (const k of ["pointerup", "pointercancel"] as const) b.addEventListener(k, () => { b.classList.remove("tenu"); controls.touch(a, false); });
  }
  box.addEventListener("contextmenu", (e) => e.preventDefault());
  let touched = false, wanted = false; const apply = () => { box.hidden = !(touched && wanted); };
  addEventListener("pointerdown", (e) => { const t = e.pointerType === "touch"; if (t) controls.device = "touch"; if (t !== touched && (t || e.pointerType === "mouse")) { touched = t; apply(); } }, true);
  if (matchMedia("(hover: none) and (pointer: coarse)").matches) { touched = true; controls.device = "touch"; }
  let aim: string | null = null; const label = (c: string, t: string) => { box.querySelector(`.${c}`)!.textContent = t; };
  return { show(on, kind = null) {
    if (kind !== aim) { aim = kind; stop(); for (const a of ["rope", "dash"] as const) controls.touch(a, false); for (const b of box.querySelectorAll(".tenu")) b.classList.remove("tenu"); box.classList.toggle("vise", !!kind); if (kind) { label("moins", V[kind][0]!); label("plus", V[kind][1]!); } }
    if (on !== wanted) { wanted = on; apply(); }
  } };
}

// Lecture d'un essai déjà joué : en continu à la vitesse choisie, pas à pas, ou retour en arrière.
import { applyEvent, type SceneEvent, type SceneView } from "./events.ts";

export interface Recording { opening: SceneView; events: readonly SceneEvent[] }

export class Playback {
  readonly #tape: Recording;
  #cursor = 0;
  #clock = 0;
  view: SceneView;
  /** Le bloc allumé dans chaque script. */
  current = new Map<string, string>();

  constructor(tape: Recording) {
    this.#tape = tape;
    this.view = structuredClone(tape.opening);
  }

  get done(): boolean { return this.#cursor >= this.#tape.events.length; }
  get time(): number { return this.#clock; }
  get duration(): number { return this.#tape.events.at(-1)?.at ?? 0; }

  #next(): SceneEvent {
    const e = this.#tape.events[this.#cursor++]!;
    applyEvent(this.view, e);
    if (e.type === "block") this.current.set(e.script, e.ref);
    if (e.type === "script_end") this.current.delete(e.script);
    if (e.type === "end") this.current.clear();
    this.#clock = Math.max(this.#clock, e.at);
    return e;
  }

  /** Avance de `seconds` secondes de scène et rend ce qui vient de se passer. */
  advance(seconds: number): SceneEvent[] {
    const until = this.#clock + Math.max(0, seconds), out: SceneEvent[] = [];
    while (!this.done && this.#tape.events[this.#cursor]!.at <= until + 1e-6) out.push(this.#next());
    this.#clock = this.done ? this.duration : until;
    this.view.time = this.#clock;
    return out;
  }

  /** Pas à pas : joue tout jusqu'au prochain bloc (compris), ou jusqu'à la fin. `scripts` : ne s'arrêter que dans ceux-là. */
  stepBlock(scripts?: ReadonlySet<string>): SceneEvent[] {
    const out: SceneEvent[] = [];
    while (!this.done) {
      const e = this.#next();
      out.push(e);
      if (e.type === "block" && (!scripts || scripts.has(e.script))) break;
    }
    return out;
  }

  /** Repart du début et rejoue sans bruit jusqu'à cet instant. */
  seek(time: number): void {
    this.view = structuredClone(this.#tape.opening);
    this.current.clear();
    this.#cursor = 0;
    this.#clock = 0;
    this.advance(time);
  }

  /** La bulle visible d'un personnage à cet instant. */
  bubble(actor: string): { text: string; kind: "speech" | "thought" } | null {
    const b = this.view.actors[actor]?.bubble;
    return b && (b.until === null || this.#clock < b.until - 1e-6) ? b : null;
  }
}

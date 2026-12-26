// Une petite projection sur la scène, sans quitter l'atelier : un film à revoir, un numéro à imiter, un ordre donné à la télécommande.
import type { SceneEvent } from "../engine/sandbox/events.ts";
import { still } from "../engine/tables.ts";
import { pace } from "../engine/sandbox/pace.ts";
import { Playback, type Recording } from "../engine/sandbox/playback.ts";
import { clamp } from "./dom.ts";
import type { StageView } from "./stage.ts";

export interface ReelOptions {
  speed: () => number;
  react: (e: SceneEvent) => void;
  /** Les blocs en train d'être joués. */
  lights?: (lit: ReadonlySet<string>) => void;
}
export class Reel {
  readonly #stage: StageView; readonly #o: ReelOptions; #play: Playback | null = null; #raf = 0; #done: (() => void) | null = null;
  constructor(stage: StageView, o: ReelOptions) { this.#stage = stage; this.#o = o; }
  get busy(): boolean { return this.#play !== null; }

  /** `skip` : nombre de blocs de ces scripts déjà vus. La projection commence au suivant. */
  play(tape: Recording, o: { skip?: number; scripts?: ReadonlySet<string>; done?: () => void } = {}): void {
    this.stop(); const p = this.#play = new Playback(pace(tape)); this.#done = o.done ?? null; let last = performance.now();
    for (let k = 0; k < (o.skip ?? 0) + (o.skip === undefined ? 0 : 1); k++) p.stepBlock(o.scripts);
    if (!o.skip) this.#stage.snap(p.view);
    const loop = (now: number): void => {
      if (this.#play !== p) return; const dt = clamp((now - last) / 1000, 0, 0.1) * this.#o.speed(); last = now;
      for (const e of p.advance(dt)) this.#o.react(e); if (this.#play !== p) return;
      this.#stage.frame(p, dt); this.#o.lights?.(new Set(p.current.values()));
      if (p.done) this.#end(); else this.#raf = requestAnimationFrame(loop);
    };
    this.#raf = requestAnimationFrame(loop);
  }
  /** Va tout de suite à la fin. */
  finish(): void { const p = this.#play; if (!p) return; p.seek(p.duration); this.#stage.snap(p.view); this.#end(); }
  stop(): void { cancelAnimationFrame(this.#raf); this.#play = null; this.#done = null; this.#o.lights?.(new Set()); }
  #end(): void { const f = this.#done; this.stop(); f?.(); }
  /** Montre la scène juste avant l'évènement numéro `i` d'un enregistrement déjà étiré. */
  freeze(tape: Recording, i: number): void { this.stop(); this.#stage.hold(still(tape, i)); }
  /** Montre la scène telle qu'elle est à la fin d'un enregistrement. */
  settle(tape: Recording): void { this.stop(); const p = new Playback(pace(tape)); p.seek(p.duration); this.#stage.snap(p.view); }
}

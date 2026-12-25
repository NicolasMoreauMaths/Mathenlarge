// Un essai se résume à ses touches : le moteur étant déterministe, les rejouer redonne le même trajet.
// Écriture compacte : deux caractères par changement (la touche, la durée), 300 octets environ par salle.

import type { Input, State, World } from "./types.ts";
import { advance, ENGINE_VERSION } from "./stepPhysics.ts";
import { spawn } from "./world.ts";

export type Recording = { engine: number; variant: string; profile: string; /** Touches déjà enfoncées au départ : 1 saut, 2 dash. */ held: number; keys: string };

const code = (i: Input): number => i.h + 1 + (i.v + 1) * 3 + (i.jump ? 9 : 0) + (i.dash ? 18 : 0) + (i.grab ? 36 : 0);
const decode = (n: number): Input => ({ h: ((n % 3) - 1) as Input["h"], v: ((Math.floor(n / 3) % 3) - 1) as Input["v"], jump: Math.floor(n / 9) % 2 === 1, dash: Math.floor(n / 18) % 2 === 1, grab: n >= 36 });

export class Recorder {
  #runs: [number, number][] = [];
  add(input: Input): void {
    const c = code(input), last = this.#runs.at(-1);
    if (last && last[0] === c && last[1] < 35) last[1]++; else this.#runs.push([c, 1]);
  }
  clear(): void { this.#runs = []; }
  /** Une combinaison de touches s'écrit d'un caractère, de « 0 » à « w » (72 valeurs) ; une durée de 1 à 35 en base 36. */
  get keys(): string { return this.#runs.map(([c, n]) => String.fromCharCode(48 + c) + n.toString(36)).join(""); }
}

/** null si le texte n'est pas un enregistrement lisible. */
export function readKeys(keys: string): Input[] | null {
  if (keys.length % 2) return null;
  const out: Input[] = [];
  for (let i = 0; i < keys.length; i += 2) {
    const c = keys.charCodeAt(i) - 48, n = parseInt(keys[i + 1]!, 36);
    if (c < 0 || c >= 72 || !(n > 0)) return null;
    for (let k = 0; k < n; k++) out.push(decode(c));
  }
  return out;
}

export type Trace = { x: number; y: number; g: 1 | -1; face: 1 | -1 }[];
/** Le trajet du fantôme, image par image depuis le premier geste. null si l'essai ne vaut plus (moteur ou salle changés). */
export function retrace(w: World, r: Recording): Trace | null {
  const inputs = r.engine === ENGINE_VERSION ? readKeys(r.keys) : null;
  if (!inputs) return null;
  const s: State = spawn(w), path: Trace = [];
  s.jump_held = (r.held & 1) > 0; s.dash_held = (r.held & 2) > 0;
  for (const i of inputs) { advance(w, s, i); path.push({ x: s.x, y: s.y, g: s.g, face: s.face }); }
  return s.out ? path : null;
}

import * as THREE from "three";
import type { Effets } from "./monde/effets.ts";
import type { Monde } from "./monde/monde.ts";
import { borne } from "./monde/outils.ts";
import type { Son } from "./son.ts";

/** Le battement que l'on entend, lu dans le son lui-même : l'image bat avec lui, même s'il accélère. */
export class Pouls {
  private son: Son; private ecoute: { s: AudioNode; a: AnalyserNode; d: Float32Array<ArrayBuffer> } | null = null; private k = 0; private t = 0; private aMoi = -1;
  constructor(son: Son) { this.son = son; }
  image(dt: number): number {
    const S = this.son, c = S["c"], n = S["nappes"].get("coeur"), [veut, vite] = S["veut"].get("coeur") ?? [0, 1]; this.k *= Math.exp(-dt * 7); if (veut <= 0) return this.k; let x = 0;
    if (c && n && c.state === "running") { if (this.ecoute?.s !== n.s) { const a = c.createAnalyser(); a.fftSize = 1024; n.s.connect(a); this.ecoute = { s: n.s, a, d: new Float32Array(1024) }; } const { a, d } = this.ecoute; a.getFloatTimeDomainData(d); let e = 0; for (const y of d) e += y * y; x = borne((Math.sqrt(e / d.length) - .06) / .4, 0, 1); }
    else { this.t = (this.t + dt * vite) % .87; x = this.t < .06 ? 1 : 0; } // sans le son, le même rythme à l'horloge
    return this.k = Math.max(this.k, x);
  }
  /** Quand elle approche et que l'histoire n'a pas déjà lancé le cœur, il se met à battre tout seul. */
  suivre(m: number, doux: boolean): void {
    const S = this.son, veut = S["veut"].get("coeur")?.[0] ?? 0; if (this.aMoi >= 0 && veut !== this.aMoi) this.aMoi = -1; if (this.aMoi < 0 && (veut > 0 || m < .3)) return;
    if (m < .16) { this.aMoi = -1; S.nappe("coeur", 0); return; } const k = Math.round(borne(m * .95, 0, 1) * (doux ? .5 : 1) * 20) / 20; if (k !== this.aMoi) { this.aMoi = k; S.nappe("coeur", k, .95 + .5 * m); }
  }
  lacher(): void { this.aMoi = -1; }
}

/** Ce que le moment du jeu demande à l'image. */
export interface Moment { mode: string; lisible: boolean; bruit: number; ecrit: boolean; poursuite: boolean; vitesse: number; capture: number; fin: number }
/** À chaque image : où est-elle, de quel côté, la voit-on ? */
export function sentir(E: Effets, M: Monde, pouls: Pouls, dt: number, q: Moment): void {
  const w = E.vue, c = M.camera, o = M.ombre, f = new THREE.Vector3(), d = o.p.clone().sub(c.position); c.getWorldDirection(f); d.y = f.y = 0; const l = d.length(), fin = q.mode === "fin";
  let m = o.visible && !fin ? borne(1 - (l - 1.7) / 10.3, 0, 1) ** 1.35 : 0; if (q.mode === "accueil") m *= .45; if (q.ecrit) m = Math.max(m, .3); if (!fin && q.mode !== "accueil") m = Math.max(m, [0, 0, .22, .8][q.bruit] ?? .8); if (q.capture > 0) m = 1;
  if (fin) m = q.fin > 10 ? .42 * borne((q.fin - 10) / 3, 0, 1) : 0;
  w.menace = m; if (o.visible && l > .01) { f.normalize(); d.divideScalar(l); w.cote.set(d.z * f.x - d.x * f.z, Math.min(0, f.dot(d)) * .8); } else w.cote.set(0, 0);
  const vue = o.visible && o.vue(c, fin ? [] : M.lieu.solides); if (vue) { const t = o.tete().project(c); w.tete.set((t.x + 1) / 2, (t.y + 1) / 2, 1); w.cote.set(0, 0); } else w.tete.z = 0; if (q.capture > 0) w.tete.set(.5, .52, 1);
  w.lisible = q.lisible ? 1 : 0; w.capture = q.capture; w.poursuite = q.poursuite ? borne(.25 + .55 * borne(1 - (l - 1.5) / 7, 0, 1) + .3 * borne((q.vitesse - 2.7) / 1.8, 0, 1), 0, 1) : 0; w.alarme = M.alarme ? 1 : 0; w.violet = M.violette && M.lampe && !fin ? 1 : 0; w.aube = M.jour ? 1 : 0; w.ebloui = fin && M.jour ? Math.exp(-q.fin / .9) : 0;
  if (!fin && q.mode !== "accueil") pouls.suivre(q.lisible ? 0 : m, E.douce); w.coeur = pouls.image(dt);
}

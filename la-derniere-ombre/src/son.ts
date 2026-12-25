import type { PerspectiveCamera, Vector3 } from "three";
import { octets } from "./monde/modeles.ts";

const FICHIERS = ["nuit", "pas1", "pas2", "pas3", "porte", "aigu", "basse", "sourd", "grave", "choc", "monte", "traque", "coeur", "souffle", "cri", "grogne", "rugit", "rale", "claque", "bois", "grince", "casier", "ferme", "serrure", "cles", "disj-oui", "disj-non", "eau", "verse", "neige", "lourd", "craie1", "craie2"] as const;
/** Les sons de « La chaise vide ». */
const FICHIERS2 = ["pluie", "tic", "couverts", "tasse", "inter", "oiseaux", "recre", "espoir", "piano", "manivelle"] as const;
/** Les sons de « Heure de colle ». */
const FICHIERS3 = ["cloche", "eclate", "page"] as const;
export type Bruit = (typeof FICHIERS)[number] | (typeof FICHIERS2)[number] | (typeof FICHIERS3)[number];
interface Options { vol?: number; v?: number; coupe?: number; retard?: number; ou?: Vector3 | null }
const BOUCLES = { nuit: .34, traque: .8, coeur: .9, neige: .3, pluie: .75, tic: .5, oiseaux: .55, recre: .5, piano: .6 } as const; type Boucle = keyof typeof BOUCLES;

/** Enregistrements CC0 (voir licences.txt), sauf la sonnerie, le téléphone et les clics, fabriqués par le navigateur. */
export class Son {
  private c: AudioContext | null = null; private sortie!: GainNode; private ambiant!: GainNode; private filtreA = .7; private filtreB = .8; private bruit!: AudioBuffer; private b = new Map<string, AudioBuffer>(); private nappes = new Map<string, { g: GainNode; s: AudioBufferSourceNode }>(); private veut = new Map<string, [number, number]>([["nuit", [1, 1]]]); private n = 0; camera: PerspectiveCamera | null = null;
  /** Mode « moins forte » : les coups les plus durs baissent. */
  doux = false; private fichiers: readonly Bruit[];
  constructor(plus: boolean | "colle" = false) { this.fichiers = plus ? [...FICHIERS, ...FICHIERS2, ...(plus === "colle" ? FICHIERS3 : [])] : FICHIERS; }
  demarrer(): void {
    if (this.c) { void this.c.resume(); return; } const A = window.AudioContext; if (!A) return; const c = this.c = new A(), l = c.createDynamicsCompressor(); l.threshold.value = -10; l.ratio.value = 6; l.connect(c.destination); // un limiteur : un sursaut ne dépasse jamais ce plafond
    this.sortie = c.createGain(); this.sortie.gain.value = this.filtreB; this.sortie.connect(l); this.ambiant = c.createGain(); this.ambiant.gain.value = this.filtreA; this.ambiant.connect(l);
    const n = c.sampleRate * 2, b = this.bruit = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    for (const f of this.fichiers) void octets(`sons/${f}.mp3`).then((o) => c.decodeAudioData(o)).then((x) => { this.b.set(f, x); const k = this.veut.get(f); if (k) this.nappe(f as Boucle, ...k); }).catch(() => { /* un son manque : le jeu continue */ });
  }
  /** Un fond sonore continu. k : force de 0 à 1 ; v : vitesse. */
  nappe(f: Boucle, k: number, v = 1): void {
    this.veut.set(f, [k, v]); const x = this.b.get(f), c = this.c; if (!c || !x) return; let n = this.nappes.get(f);
    if (!n) { if (k <= 0) return; const s = c.createBufferSource(), g = c.createGain(); s.buffer = x; s.loop = true; s.loopStart = .03; s.loopEnd = x.duration - .06; g.gain.value = 0; s.connect(g).connect(f === "coeur" ? this.sortie : this.ambiant); s.start(); n = { g, s }; this.nappes.set(f, n); }
    n.g.gain.setTargetAtTime(BOUCLES[f] * k, c.currentTime, f === "traque" ? .9 : .5); n.s.playbackRate.setTargetAtTime(v, c.currentTime, .4);
  }
  taire(): void { for (const f of ["traque", "coeur", "neige"] as const) this.nappe(f, 0); }
  /** Deux volumes, de 0 à 100. */
  regler(ambiance: number, bruitages: number): void { this.filtreA = (ambiance / 100) ** 1.5 * 1.2; this.filtreB = (bruitages / 100) ** 1.5 * 1.1; if (this.c) { this.ambiant.gain.setTargetAtTime(this.filtreA, this.c.currentTime, .06); this.sortie.gain.setTargetAtTime(this.filtreB, this.c.currentTime, .06); } }
  /** iPhone : le son peut être coupé par le système (appel, verrouillage). On le relance au premier geste. */
  reveiller(): void { if (this.c && this.c.state !== "running") void this.c.resume(); }
  pause(oui: boolean): void { if (this.c) void (oui ? this.c.suspend() : this.c.resume()); }
  /** Un son, à un endroit du collège : on l'entend à gauche ou à droite, plus faible au loin. */
  jouer(f: Bruit, { vol = .7, v = 1, coupe = 0, retard = 0, ou = null }: Options = {}): void {
    const x = this.b.get(f), c = this.c; if (!c || !x) return; let k = vol * (!this.doux ? 1 : ["choc", "cri", "aigu", "rugit"].includes(f) ? .2 : ["claque", "casier", "ferme", "sourd", "basse", "grave", "monte", "lourd"].includes(f) ? .45 : 1), cote = 0;
    if (ou && this.camera) { const e = this.camera.matrixWorld.elements, dx = ou.x - e[12]!, dz = ou.z - e[14]!, d = Math.hypot(dx, dz) || .01; cote = (dx * e[0]! + dz * e[2]!) / d * .85; k *= Math.min(1, 3.2 / (d + .6)) ** .8; if (d > 9 && !coupe) coupe = 1400; }
    const s = c.createBufferSource(), g = c.createGain(), p = c.createStereoPanner(); s.buffer = x; s.playbackRate.value = v; g.gain.value = k; p.pan.value = cote; if (coupe) { const q = c.createBiquadFilter(); q.type = "lowpass"; q.frequency.value = coupe; s.connect(q).connect(g); } else s.connect(g); g.connect(p).connect(this.sortie); s.start(c.currentTime + retard); s.onended = () => p.disconnect();
  }
  private note(f: number, vol: number, d: number, type: OscillatorType = "sine", fin = f, retard = 0, monte = .006): void { if (!this.c) return; const c = this.c, t = c.currentTime + retard, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(fin, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + monte); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(this.sortie); o.start(t); o.stop(t + d + .05); }
  private frotte(f: number, q: number, vol: number, d: number, fin = f, monte = .01, retard = 0): void { if (!this.c) return; const c = this.c, t = c.currentTime + retard, s = c.createBufferSource(), x = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.bruit; s.loop = true; x.type = "bandpass"; x.Q.value = q; x.frequency.setValueAtTime(f, t); x.frequency.exponentialRampToValueAtTime(fin, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + monte); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(x).connect(g).connect(this.sortie); s.start(t); s.stop(t + d + .05); }
  pas(course = false): void { this.jouer(`pas${1 + (this.n++ % 3)}` as Bruit, { vol: course ? .42 : .24, v: .85 + Math.random() * .2 }); }
  /** Un ballon qui rebondit sur un parquet. */
  rebond(k: number, ou: Vector3): void { if (!this.camera) return; const e = this.camera.matrixWorld.elements, d = Math.hypot(ou.x - e[12]!, ou.z - e[14]!), a = k * Math.min(1, 5 / (d + 1)); this.note(118, .5 * a, .2, "sine", 54); this.frotte(900, .7, .22 * a, .07, 300); this.note(62, .22 * a, .5, "sine", 48, .03); }
  /** Une phrase qui sort d'un haut-parleur : on n'entend que le souffle et l'accord, le texte est à l'écran. */
  parole(i: number): void { [0, 1, 2].forEach((n) => this.note([196, 220, 262, 294, 330][i % 5]! * [1, 1.25, 1.5][n]!, .055, 2.6, "triangle", [196, 220, 262, 294, 330][i % 5]! * [1, 1.25, 1.5][n]!, n * .07, .25)); this.frotte(1700, .5, .03, 1.4, 1500, .2); }
  /** Le petit air de M. Malice : sifflé, plus faible quand il est loin. */
  siffler(ou: Vector3 | null = null, n = 9): void { let k = .06; if (ou && this.camera) { const e = this.camera.matrixWorld.elements; k *= Math.min(1, 6 / (Math.hypot(ou.x - e[12]!, ou.z - e[14]!) + 2)); } const air = [[784, .22], [988, .22], [1175, .4], [1047, .2], [988, .2], [880, .42], [988, .2], [784, .2], [659, .6]] as const; let t = 0; for (const [f, d] of air.slice(0, n)) { this.note(f * .985, k, d * 1.15, "sine", f, t, .04); this.frotte(f * 2, 9, k * .35, d, f * 2, .03, t); t += d; } }
  /** Un coup de craie : le trait, puis le tac. */
  craie(k = 1, ou: Vector3 | null = null): void { this.jouer(this.n++ % 2 ? "craie1" : "craie2", { vol: .5 * k, v: .9 + Math.random() * .25, ou }); }
  clic(): void { this.note(880, .04, .05, "square", 700); }
  cran(): void { this.frotte(2200, 3, .12, .05); this.note(210, .06, .05, "triangle", 120); }
  vibre(): void { for (const r of [0, .22]) this.note(150, .09, .16, "sawtooth", 146, r, .01); }
  papier(): void { this.frotte(3200, .8, .13, .22, 1900, .05); this.frotte(2600, .8, .08, .16, 3600, .03, .14); }
  photo(): void { this.note(1400, .05, .04, "square", 900); this.frotte(4200, 2, .07, .1); }
  reussi(): void { [196, 294, 392].forEach((f, i) => this.note(f, .1, 1.1, "triangle", f, i * .13)); }
  bip(bon: boolean): void { if (bon) this.note(1180, .07, .3, "square", 1180); else for (const r of [0, .2]) this.note(220, .1, .15, "square", 210, r); }
  touche(): void { this.note(740, .045, .07, "square", 740); }
  /** La vieille sonnerie du collège : deux cloches frappées très vite. */
  sonnerie(d = 3.2): void {
    if (!this.c) return; const c = this.c, t = c.currentTime, g = c.createGain(), m = c.createGain(), l = c.createOscillator(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(this.doux ? .05 : .11, t + .02); g.gain.setValueAtTime(this.doux ? .05 : .11, t + d); g.gain.exponentialRampToValueAtTime(.0001, t + d + 1.4); m.gain.value = .55; l.type = "square"; l.frequency.value = 21; const k = c.createGain(); k.gain.value = .45; l.connect(k).connect(m.gain); m.connect(g).connect(this.sortie); l.start(t); l.stop(t + d);
    for (const [f, v] of [[1240, .5], [1493, .45], [2790, .3], [3380, .22], [5120, .1]] as const) { const o = c.createOscillator(), q = c.createGain(); o.frequency.value = f; q.gain.value = v; o.connect(q).connect(m); o.start(t); o.stop(t + d + 1.5); }
  }
}

import { octets } from "./monde/modeles.ts";

/** Nappe, pas, porte et chat : enregistrements CC0 (voir licences.txt). Le reste est fabriqué par le navigateur. Rien n'est jamais soudain ni fort. */
export class Son {
  private c: AudioContext | null = null; private sortie!: GainNode; private ambiant!: GainNode; private filtreA = .7; private filtreB = .8; private bruit!: AudioBuffer; private b = new Map<string, AudioBuffer>(); private nappe: GainNode | null = null; private grogne: { g: GainNode; s: AudioBufferSourceNode } | null = null; private n = 0;
  demarrer(): void {
    if (this.c) { void this.c.resume(); return; } const A = window.AudioContext; if (!A) return; const c = this.c = new A(); this.sortie = c.createGain(); this.sortie.gain.value = this.filtreB; this.sortie.connect(c.destination); this.ambiant = c.createGain(); this.ambiant.gain.value = this.filtreA; this.ambiant.connect(c.destination);
    const n = c.sampleRate * 2, b = this.bruit = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    for (const f of ["nuit", "miaou", "ronron", "porte", "pas1", "pas2", "pas3"]) void octets(`sons/${f}.mp3`).then((o) => c.decodeAudioData(o)).then((x) => { this.b.set(f, x); if (f === "nuit") this.boucler(); }).catch(() => { /* un son manque : le jeu continue */ });
  }
  private boucler(): void { // deux passages qui se chevauchent : la boucle ne s'entend pas
    const c = this.c!, x = this.b.get("nuit")!, g = this.nappe = c.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(.34, c.currentTime, 2.5); g.connect(this.ambiant);
    const jouer = (t: number) => { const s = c.createBufferSource(), k = c.createGain(), d = x.duration; s.buffer = x; k.gain.setValueAtTime(0, t); k.gain.linearRampToValueAtTime(1, t + 4); k.gain.setValueAtTime(1, t + d - 4.2); k.gain.linearRampToValueAtTime(0, t + d - .2); s.connect(k).connect(g); s.start(t); s.onended = () => s.disconnect(); setTimeout(() => jouer(t + d - 4), Math.max(500, (t - c.currentTime + d - 9) * 1000)); }; jouer(c.currentTime + .05);
  }
  fond(k: number): void { if (this.c && this.nappe) this.nappe.gain.setTargetAtTime(.34 * k, this.c.currentTime, 1.2); }
  /** Deux volumes, de 0 à 100 : l'ambiance (musique, grondement) et les bruitages. */
  regler(ambiance: number, bruitages: number): void { this.filtreA = (ambiance / 100) ** 1.5 * 1.2; this.filtreB = (bruitages / 100) ** 1.5 * 1.1; if (this.c) { this.ambiant.gain.setTargetAtTime(this.filtreA, this.c.currentTime, .06); this.sortie.gain.setTargetAtTime(this.filtreB, this.c.currentTime, .06); } }
  /** iPhone : le son peut être coupé par le système (appel, verrouillage). On le relance au premier geste. */
  reveiller(): void { if (this.c && this.c.state !== "running") void this.c.resume(); }
  pause(oui: boolean): void { if (this.c) void (oui ? this.c.suspend() : this.c.resume()); }
  private jouer(f: string, vol: number, vitesse = 1, coupe = 0, retard = 0): void { const x = this.b.get(f); if (!this.c || !x) return; const s = this.c.createBufferSource(), g = this.c.createGain(); s.buffer = x; s.playbackRate.value = vitesse; g.gain.value = vol; if (coupe) { const q = this.c.createBiquadFilter(); q.type = "lowpass"; q.frequency.value = coupe; s.connect(q).connect(g); } else s.connect(g); g.connect(this.sortie); s.start(this.c.currentTime + retard); }
  private note(f: number, vol: number, d: number, type: OscillatorType = "sine", fin = f, retard = 0, monte = .006): void { if (!this.c) return; const c = this.c, t = c.currentTime + retard, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(fin, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + monte); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(this.sortie); o.start(t); o.stop(t + d + .05); }
  private souffle(f: number, q: number, vol: number, d: number, fin = f, monte = .01): void { if (!this.c) return; const c = this.c, t = c.currentTime, s = c.createBufferSource(), x = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.bruit; s.loop = true; x.type = "bandpass"; x.Q.value = q; x.frequency.setValueAtTime(f, t); x.frequency.exponentialRampToValueAtTime(fin, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + monte); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(x).connect(g).connect(this.sortie); s.start(t); s.stop(t + d + .05); }
  pas(): void { this.jouer(`pas${1 + (this.n++ % 3)}`, .3, .9 + Math.random() * .25); }
  saut(): void { this.note(260, .07, .16, "triangle", 470); }
  chute(): void { this.note(420, .1, .5, "triangle", 90); this.note(520, .06, .25, "sine", 780, .55); }
  clic(): void { this.note(880, .05, .05, "square", 700); }
  cran(k = 0): void { this.note(170 + k * 90, .09, .06, "triangle", 110); this.souffle(1800, 3, .07, .04); }
  mesure(): void { this.souffle(2600, 5, .12, .35, 4200, .05); this.note(660, .07, .12, "triangle", 660, .3); this.note(990, .07, .2, "triangle", 990, .4); }
  etoile(): void { [784, 988, 1319].forEach((f, i) => this.note(f, .08, .3, "triangle", f, i * .07)); }
  talkie(): void { this.souffle(2100, 1.4, .07, .16); this.note(1250, .025, .06, "square", 1250, .03); }
  lampe(oui: boolean): void { this.note(oui ? 90 : 120, .12, .3, "sawtooth", oui ? 118 : 60, 0, .05); this.souffle(3000, 2, .05, .12); }
  rate(): void { this.note(196, .1, .4, "triangle", 150); this.note(147, .1, .6, "triangle", 110, .22); }
  /** Quelqu'un marche, loin, derrière un mur. */
  auLoin(): void { for (let i = 0; i < 5; i++) this.jouer("pas2", .5, .5, 260, i * .72); }
  passage(): void { this.souffle(240, 1.2, .24, 3.4, 120, 1.4); }
  reussi(): void { [392, 494, 587, 784].forEach((f, i) => this.note(f, .09, .7, "triangle", f, i * .11)); }
  roule(): void { this.souffle(300, 2, .1, .16, 220); this.note(120, .05, .08, "triangle", 90); }
  photo(): void { this.note(1400, .05, .04, "square", 900); this.note(700, .06, .06, "square", 420, .16); this.souffle(4200, 2, .06, .1); }
  porte(): void { this.jouer("porte", .9, .62, 1600); this.note(55, .16, 1.9, "sawtooth", 42, 0, .25); }
  miaou(v = 1, vol = .7): void { this.jouer("miaou", vol, v); }
  /** Le grondement derrière la vitre… est un ronronnement très ralenti. k : force ; douceur : 0 grondement, 1 vrai ronron. */
  gronder(k: number, douceur = 0): void {
    const x = this.b.get("ronron"); if (!this.c || !x) return; const t = this.c.currentTime; if (!this.grogne) { if (k <= 0) return; const s = this.c.createBufferSource(), g = this.c.createGain(); s.buffer = x; s.loop = true; g.gain.value = 0; s.connect(g).connect(this.ambiant); s.start(); this.grogne = { g, s }; }
    this.grogne.g.gain.setTargetAtTime(k * .3, t, .5); this.grogne.s.playbackRate.setTargetAtTime(.4 + .6 * douceur, t, .7);
  }
}

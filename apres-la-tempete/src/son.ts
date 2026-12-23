// Les bruits sont fabriqués par le navigateur. Seules les voix viennent d'un fichier : sons/voix.mp3, préparé par atelier/voix.py.
import voix from "./voix.json" with { type: "json" };
const PHRASES = voix as unknown as Record<string, [debut: number, duree: number]>;
/** Par où passe une voix : juste à côté, dans le talkie, ou dans le haut-parleur du port. */
export type Canal = "pres" | "talkie" | "port";
export class Son {
  private c: AudioContext | null = null;
  private sortie!: GainNode; private mur!: BiquadFilterNode; private exterieur!: GainNode; private echo!: GainNode; private rafale = 0; private bruit!: AudioBuffer; private vent!: GainNode; private treuil: { g: GainNode; o: OscillatorNode } | null = null;
  private suivantes = { mouette: 6, vague: 1 };
  actif = true;
  private fichier: Promise<ArrayBuffer | null> | null = null; private phrases: AudioBuffer | null = null; private enCours: { s: AudioBufferSourceNode | null; g: GainNode; souffle?: AudioBufferSourceNode } | null = null; private mesure!: AnalyserNode; private onde = new Float32Array(512); private fondSonore!: GainNode;
  /** À appeler dès l'ouverture de la page : les voix arrivent pendant qu'on lit l'accueil. */
  charger(url: string): void { this.fichier = fetch(url).then((r) => r.ok ? r.arrayBuffer() : null).catch(() => null); }
  demarrer(): void {
    if (this.c) { void this.c.resume(); return; }
    const A = window.AudioContext; if (!A) return;
    const c = this.c = new A(); this.sortie = c.createGain(); this.sortie.gain.value = this.actif ? .8 : 0; this.sortie.connect(c.destination);
    // Dehors, puis à travers les murs du phare : le même son, étouffé ; et l'écho de l'escalier
    this.exterieur = c.createGain(); this.mur = c.createBiquadFilter(); this.mur.type = "lowpass"; this.mur.frequency.value = 18000; this.fondSonore = c.createGain(); this.exterieur.connect(this.mur).connect(this.fondSonore).connect(this.sortie); this.mesure = c.createAnalyser(); this.mesure.fftSize = 512;
    void this.fichier?.then((b) => b && c.decodeAudioData(b)).then((b) => { this.phrases = b || null; }).catch(() => { /* pas de voix : les textes suffisent */ });
    this.echo = c.createGain(); this.echo.gain.value = 0; const re = c.createConvolver(), im = c.createBuffer(2, c.sampleRate * 1.9, c.sampleRate); for (let k = 0; k < 2; k++) { const q = im.getChannelData(k); for (let i = 0; i < q.length; i++) q[i] = (Math.random() * 2 - 1) * (1 - i / q.length) ** 3.2; } re.buffer = im; this.echo.connect(re).connect(this.sortie);
    const n = c.sampleRate * 4, b = this.bruit = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); let brun = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; brun = (brun + .03 * w) / 1.03; d[i] = brun * 2.6 + w * .12; }
    this.fond(420, .5, .34, .11, .16); this.vent = this.fond(760, 1.6, .06, .19, .045); this.fond(2600, .7, .05, .13, .03);
  }
  regler(oui: boolean): void { this.actif = oui; if (this.c) this.sortie.gain.setTargetAtTime(oui ? .8 : 0, this.c.currentTime, .1); }
  pause(oui: boolean): void { if (this.c) void (oui ? this.c.suspend() : this.c.resume()); }
  private fond(freq: number, q: number, vol: number, rythme: number, ampleur: number): GainNode {
    const c = this.c!, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain();
    s.buffer = this.bruit; s.loop = true; s.playbackRate.value = .8 + Math.random() * .3; f.type = q > 1 ? "bandpass" : freq > 2000 ? "highpass" : "lowpass"; f.frequency.value = freq; f.Q.value = q; g.gain.value = vol; l.frequency.value = rythme; lg.gain.value = ampleur;
    l.connect(lg).connect(g.gain); s.connect(f).connect(g).connect(this.exterieur); s.start(0, Math.random() * 3); l.start(); return g;
  }
  private souffle(freq: number, q: number, vol: number, duree: number, type: BiquadFilterType = "bandpass", attaque = .004, fin = freq): void {
    if (!this.c) return; const c = this.c, t = c.currentTime, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.bruit; f.type = type; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(fin, t + duree); f.Q.value = q; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attaque); g.gain.exponentialRampToValueAtTime(.0001, t + duree);
    s.connect(f).connect(g).connect(this.sortie); g.connect(this.echo); s.start(t, Math.random() * 3, duree + .05);
  }
  private note(freq: number, vol: number, duree: number, type: OscillatorType = "sine", fin = freq, retard = 0, attaque = .006): void {
    if (!this.c) return; const c = this.c, t = c.currentTime + retard, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(fin, t + duree);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attaque); g.gain.exponentialRampToValueAtTime(.0001, t + duree); o.connect(g).connect(this.sortie); o.start(t); o.stop(t + duree + .05);
  }
  /** Dit une phrase et donne sa durée en secondes, ou 0 si elle ne peut pas être entendue. */
  parler(texte: string, canal: Canal): number {
    this.seTaire(); const p = PHRASES[texte], c = this.c; if (!c || !p || !this.actif || !this.fichier) return 0;
    const g = c.createGain(), moi: NonNullable<typeof this.enCours> = this.enCours = { s: null, g }, limite = performance.now() + 2500; this.brancher(g, canal);
    const partir = () => {
      if (this.enCours !== moi) return; if (!this.phrases) { if (performance.now() < limite) setTimeout(partir, 60); else this.enCours = null; return; }
      const s = moi.s = c.createBufferSource(), t = c.currentTime + (canal === "pres" ? .02 : .2); s.buffer = this.phrases; s.connect(this.mesure); s.connect(g); s.start(t, p[0], p[1] + .12); this.fondSonore.gain.setTargetAtTime(.35, t, .15);
      if (canal === "talkie") { const b = moi.souffle = c.createBufferSource(), f = c.createBiquadFilter(), v = c.createGain(); b.buffer = this.bruit; b.loop = true; f.type = "bandpass"; f.frequency.value = 2300; f.Q.value = .6; v.gain.value = .04; b.connect(f).connect(v).connect(this.sortie); b.start(t); b.stop(t + p[1] + .1); }
      s.onended = () => { if (this.enCours !== moi) return; this.enCours = null; this.fondSonore.gain.setTargetAtTime(1, c.currentTime, .4); if (canal === "talkie") { this.souffle(2400, 1.6, .16, .12, "bandpass", .004); this.note(1320, .03, .06, "square"); } };
    };
    partir(); return p[1] + (canal === "pres" ? .02 : .2);
  }
  private brancher(g: GainNode, canal: Canal): void {
    const c = this.c!, F = (type: BiquadFilterType, f: number, q = .8, gain = 0) => { const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.gain.value = gain; return b; };
    if (canal === "pres") { g.gain.value = 1.9; g.connect(this.sortie); return; }
    // Petit haut-parleur : ni graves ni aigus, un médium qui ressort, et un peu de saturation
    const s = c.createWaveShaper(), k = canal === "talkie" ? 3.4 : 2.2, n = new Float32Array(1025); for (let i = 0; i < 1025; i++) n[i] = Math.tanh((i / 512 - 1) * k); s.curve = n; s.oversample = "2x"; g.gain.value = 1.5;
    const v = c.createGain(); v.gain.value = canal === "talkie" ? .4 : .55; g.connect(F("highpass", canal === "talkie" ? 420 : 320)).connect(s).connect(F("peaking", 1700, .9, 5)).connect(F("lowpass", canal === "talkie" ? 3300 : 4300)).connect(F("highpass", canal === "talkie" ? 380 : 260)).connect(v).connect(this.sortie);
    if (canal === "port") for (const [r, a] of [[.17, .3], [.39, .16]] as const) { const d = c.createDelay(1), q = c.createGain(); d.delayTime.value = r; q.gain.value = a; v.connect(d).connect(q).connect(this.sortie); }
  }
  seTaire(): void { const e = this.enCours; if (!e || !this.c) return; this.enCours = null; const t = this.c.currentTime; e.g.gain.setTargetAtTime(0, t, .025); e.s?.stop(t + .15); e.souffle?.stop(t + .05); this.fondSonore.gain.setTargetAtTime(1, t, .3); }
  get parle(): boolean { return !!this.enCours; }
  /** Force de la voix à cet instant, de 0 à 1 : les lèvres du technicien la suivent. */
  niveau(): number { if (!this.enCours?.s) return 0; this.mesure.getFloatTimeDomainData(this.onde); let q = 0; for (const x of this.onde) q += x * x; return Math.min(1, Math.sqrt(q / this.onde.length) / .15); }
  /** Où est-on ? Au sol, dans l'escalier (tout est étouffé, les pas résonnent) ou sur la galerie, en plein vent. */
  lieu(ou: "sol" | "escalier" | "galerie"): void { if (!this.c) return; const t = this.c.currentTime, d = ou === "escalier"; this.mur.frequency.setTargetAtTime(d ? 330 : 18000, t, .15); this.exterieur.gain.setTargetAtTime(d ? .75 : 1, t, .2); this.echo.gain.setTargetAtTime(d ? .5 : 0, t, .1); this.rafale = ou === "galerie" ? .34 : 0; }
  cran(vite: number): void { this.souffle(2300, 4, .34, .03); this.note(300 + vite * 40, .05, .05, "triangle", 160); }
  porte(): void { this.note(130, .07, .7, "sawtooth", 92, 0, .12); this.souffle(260, 1, 1, .4, "lowpass", .02); this.note(70, .3, .3, "triangle", 48, .62); }
  pas(gravier: boolean): void { if (gravier) { this.souffle(2400, .8, .5, .13, "bandpass", .01, 1300); this.souffle(3800, 1, .25, .08); } else { this.souffle(330, 1, .85, .09, "lowpass"); this.souffle(1700, 1.2, .16, .06); } }
  clic(): void { this.souffle(3200, 3, .5, .035); this.note(1900, .05, .04, "square"); }
  prise(): void { this.souffle(700, 1, .8, .12); this.note(240, .16, .12, "triangle", 120); }
  radio(): void { this.souffle(2100, 1.4, .3, .24, "bandpass", .01); this.note(1180, .05, .07, "square", 1180, .05); this.souffle(2600, 2, .12, .5, "bandpass", .2); }
  charniere(): void { this.note(420, .03, .5, "sawtooth", 610, 0, .1); this.souffle(900, 3, .2, .35, "bandpass", .05); }
  erreur(): void { this.note(190, .16, .3, "triangle", 130); }
  gerbe(): void { this.souffle(1500, .5, .3, 1.5, "bandpass", .28, 520); }
  dérouler(oui: boolean): void {
    if (!this.c) return; const t = this.c.currentTime;
    if (oui && !this.treuil) { const o = this.c.createOscillator(), g = this.c.createGain(), f = this.c.createBiquadFilter(); o.type = "sawtooth"; o.frequency.value = 74; f.type = "lowpass"; f.frequency.value = 520; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.13, t + .3); o.connect(f).connect(g).connect(this.sortie); o.start(); this.treuil = { g, o }; }
    else if (!oui && this.treuil) { this.treuil.g.gain.setTargetAtTime(0, t, .06); this.treuil.o.stop(t + .5); this.treuil = null; this.souffle(420, 1, .9, .22, "lowpass"); this.note(150, .2, .3, "triangle", 70); }
  }
  contact(): void { this.prise(); for (const [f, r] of [[98, .5], [196, .55], [294, .7], [392, .85]] as const) this.note(f, .055, 7, "sine", f * 1.001, r, 1.6); this.note(50, .07, 5, "sawtooth", 50.5, .3, .5); }
  corne(): void { for (const f of [87, 131, 174]) this.note(f, .085, 3.6, "sawtooth", f * .985, 0, .35); }
  /** Mouettes et vagues, de temps en temps. */
  ambiance(dt: number, nuit: boolean): void {
    if (!this.c) return; const s = this.suivantes;
    if ((s.vague -= dt) < 0) { s.vague = 2.5 + Math.random() * 5; this.gerbe(); }
    if (!nuit && (s.mouette -= dt) < 0) { s.mouette = 7 + Math.random() * 14; const n = 2 + Math.floor(Math.random() * 4), f = 900 + Math.random() * 350; for (let i = 0; i < n; i++) this.note(f * 1.35, .018 + Math.random() * .012, .26, "sawtooth", f * .8, i * .33, .05); }
    this.vent.gain.setTargetAtTime(.05 + this.rafale * (.6 + .4 * Math.random()) + Math.random() * .05, this.c.currentTime, 1.5);
  }
}

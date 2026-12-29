// Musique du parcours et bruitages
const FX = ['putt', 'mur', 'trou', 'clic', 'faux', 'tunnel', 'plateau', 'pose', 'bravo', 'eau'];
const V = { jardin: .42, plage: .42, neige: .42, nuit: .46 };
export class Son {
  constructor(reg) { this.reg = reg; this.T = {}; }
  demarrer() {
    if (!this.c) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const c = this.c = new A(); this.gM = c.createGain(); this.gF = c.createGain(); const s = c.createDynamicsCompressor(); this.gM.connect(s); this.gF.connect(s); s.connect(c.destination); this.volumes(); FX.forEach(n => this.lire(n)); if (this.voulue) this.musique(this.voulue); document.addEventListener('visibilitychange', () => document.hidden ? c.suspend() : c.resume()); }
    if (this.c.state === 'suspended' && !document.hidden) this.c.resume().catch(() => {});
  }
  volumes() { if (!this.c) return; const t = this.c.currentTime; this.gM.gain.setTargetAtTime(this.reg.musique ** 2, t, .05); this.gF.gain.setTargetAtTime(this.reg.bruits ** 2, t, .05); }
  lire(n) { return this.T[n] ??= fetch(`sons/${n}.mp3`).then(r => r.arrayBuffer()).then(b => this.c.decodeAudioData(b)).then(b => (this.T[n].b = b)).catch(() => null); }
  fx(n, v = 1, vit = 1) { const b = this.c?.state === 'running' && this.T[n]?.b; if (!b) return; const s = this.c.createBufferSource(), g = this.c.createGain(); s.buffer = b; s.playbackRate.value = vit; g.gain.value = v; s.connect(g).connect(this.gF); s.start(); }
  async musique(n) { this.voulue = n; if (!this.c || this.en === n) return; const b = await this.lire(n); if (!b || this.voulue !== n || this.en === n) return; const t = this.c.currentTime, a = this.mus; if (a) { a.g.gain.setTargetAtTime(0, t, .4); a.s.stop(t + 2); } this.en = n; const s = this.c.createBufferSource(), g = this.c.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0; g.gain.setTargetAtTime(V[n], t, .5); s.connect(g).connect(this.gM); s.start(); this.mus = { s, g }; }
}

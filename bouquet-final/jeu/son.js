// Musiques et bruitages, placés à gauche ou à droite selon l'endroit du tir, avec le retard de la distance.
const FX = ['bravo', 'choix', 'clic', 'crepite', 'depart', 'eclat1', 'eclat2', 'eclat3', 'eclat4', 'faux', 'foule', 'juste', 'meche', 'ooh', 'ouvre', 'vague'];
/** bpm et instant du premier temps, mesurés sur les fichiers */
export const MUSIQUES = { soiree: { v: .5 }, direct: { v: .75, bpm: 140, t0: .251, d: 82.3 }, libre: { v: .62, bpm: 128, t0: .069, d: 68.7 }, final: { v: .85, bpm: 115.5, t0: .193, d: 72 } };
export class Son {
  constructor(reg) { this.reg = reg; this.T = {}; this.pret = false; }
  demarrer() {
    if (!this.c) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const c = this.c = new A(); this.sortie = c.createDynamicsCompressor(); this.sortie.threshold.value = -10; this.sortie.ratio.value = 5; this.sortie.connect(c.destination); this.gM = c.createGain(); this.gF = c.createGain(); this.gM.connect(this.sortie); this.gF.connect(this.sortie); this.volumes(); for (const n of FX) this.lire(n); this.ambiance(); if (this.voulue) { const v = this.voulue; this.voulue = null; this.musique(v); } }
    if (this.c.state === 'suspended' && !document.hidden) this.c.resume().catch(() => {});
  }
  volumes() { if (!this.c) return; const t = this.c.currentTime; this.gM.gain.setTargetAtTime(this.reg.musique ** 2, t, .05); this.gF.gain.setTargetAtTime(this.reg.bruits ** 2 * 1.1, t, .05); }
  lire(n) { return this.T[n] ??= fetch(`sons/${n}.mp3`).then(r => r.arrayBuffer()).then(b => this.c.decodeAudioData(b)).then(b => (this.T[n].b = b)).catch(() => null); }
  /** pan : −1 (gauche) à 1 (droite) ; retard en secondes */
  fx(n, { v = 1, pan = 0, retard = 0, vit = 1, boucle = false } = {}) { const b = this.c && this.T[n]?.b; if (!b || this.c.state !== 'running') return null; const s = this.c.createBufferSource(), g = this.c.createGain(); s.buffer = b; s.playbackRate.value = vit; s.loop = boucle; g.gain.value = v; let f = g; if (this.c.createStereoPanner) { const p = this.c.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p); f = p; } f.connect(this.gF); s.connect(g); s.start(this.c.currentTime + retard); return { s, g, stop: (d = .3) => { g.gain.setTargetAtTime(0, this.c.currentTime, d / 3); s.stop(this.c.currentTime + d * 2); } }; }
  async ambiance() { await this.lire('vague'); if (this.mer) return; const b = this.T.vague.b; if (!b) return; const s = this.c.createBufferSource(), g = this.c.createGain(); s.buffer = b; s.loop = true; s.playbackRate.value = .7; g.gain.value = .22; s.connect(g); g.connect(this.gF); s.start(); this.mer = s; }
  async musique(n, { boucle = true, fondu = 1 } = {}) { this.voulue = n; if (!this.c) return null; const b = await this.lire(n); if (this.voulue !== n || !b) return null; this.taire(fondu); const M = MUSIQUES[n], s = this.c.createBufferSource(), g = this.c.createGain(); s.buffer = b; s.loop = boucle; const t = this.c.currentTime + .06; g.gain.setValueAtTime(fondu ? 0.0001 : M.v, t); if (fondu) g.gain.linearRampToValueAtTime(M.v, t + fondu); s.connect(g); g.connect(this.gM); s.start(t); return this.mus = { n, s, g, t0: t, M }; }
  taire(d = 1) { const m = this.mus; if (!m) return; this.mus = null; const t = this.c.currentTime; m.g.gain.cancelScheduledValues(t); m.g.gain.setTargetAtTime(0, t, d / 3 + .02); m.s.stop(t + d * 1.6 + .1); }
  baisser(k = .35, d = .3) { if (this.mus) this.mus.g.gain.setTargetAtTime(this.mus.M.v * k, this.c.currentTime, d); }
  /** Position dans la musique, en secondes (null si le son est coupé par le navigateur). */
  temps() { return this.mus && this.c.state === 'running' ? this.c.currentTime - this.mus.t0 : null; }
  pan(x) { return x / 26; }
  siffle(d, x0, x1) { if (!this.c || this.c.state !== 'running') return; this.fx('depart', { v: .75, pan: this.pan(x0) }); const c = this.c, t = c.currentTime, o = c.createOscillator(), g = c.createGain(), p = c.createStereoPanner?.(); o.type = 'sine'; const f = 900 + Math.random() * 500; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 2.1, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.035, t + .12); g.gain.linearRampToValueAtTime(.012, t + d * .8); g.gain.linearRampToValueAtTime(0, t + d); const v = c.createOscillator(), vg = c.createGain(); v.frequency.value = 17; vg.gain.value = 26; v.connect(vg); vg.connect(o.frequency); v.start(t); v.stop(t + d); o.connect(g); if (p) { p.pan.setValueAtTime(this.pan(x0), t); p.pan.linearRampToValueAtTime(this.pan(x1), t + d); g.connect(p); p.connect(this.gF); } else g.connect(this.gF); o.start(t); o.stop(t + d + .02); }
  eclat(x, y, gros = 1) { const n = 1 + Math.random() * 4 | 0; this.fx('eclat' + n, { v: .95 * gros, pan: this.pan(x), retard: .04 + y * .0014, vit: .88 + Math.random() * .26 }); this.fx('eclat3', { v: .22, pan: -this.pan(x) * .6, retard: .34 + Math.random() * .1, vit: .7 }); }
  crepite(x) { this.fx('crepite', { v: .8, pan: this.pan(x), retard: .35, vit: 1.25 }); }
  clic() { this.fx('clic', { v: .8 }); }
}

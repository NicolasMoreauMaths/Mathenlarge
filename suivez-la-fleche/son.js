/* son.js — Suivez la flèche ! : musique, bruitages, et les petits cris des animaux (fabriqués à la volée). */
const ICI = new URL('sons/', import.meta.url).href, F = ['pose', 'prend', 'jette', 'tourne', 'clic', 'plouf', 'etoile', 'saute', 'bouton', 'cogne', 'rate', 'gagne', 'juste', 'tic', 'demenage'];
// hauteur de départ, hauteur d'arrivée, durée, forme, nombre de cris
const CRIS = { chick: [1900, 2700, .07, 'sine', 2], parrot: [900, 1700, .12, 'sawtooth', 2], pig: [240, 170, .11, 'sawtooth', 2], hog: [190, 120, .16, 'sawtooth', 2], cow: [170, 120, .55, 'sawtooth', 1], dog: [420, 260, .1, 'square', 2], cat: [620, 880, .3, 'triangle', 1], bunny: [1100, 1400, .05, 'sine', 3], monkey: [700, 1200, .09, 'triangle', 4], elephant: [330, 620, .45, 'sawtooth', 1], giraffe: [300, 380, .25, 'triangle', 1], caterpillar: [1300, 1000, .05, 'sine', 4], fish: [500, 900, .06, 'sine', 3], lion: [150, 80, .6, 'sawtooth', 1], tiger: [170, 90, .5, 'sawtooth', 1] };
export class Son {
  constructor(muet) { this.muet = muet; this.T = {}; this.brut = {}; }
  pret() { for (const n of F) this.brut[n] = fetch(ICI + n + '.mp3').then(r => r.arrayBuffer()).catch(() => null); }
  demarre() {
    if (!this.c) {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const c = this.c = new A(); this.g = c.createGain(); this.g.gain.value = this.muet ? 0 : 1; this.g.connect(c.destination);
      for (const n in this.brut) this.brut[n].then(b => b && c.decodeAudioData(b)).then(b => { this.T[n] = b; }).catch(() => {});
      fetch(ICI + 'musique.mp3').then(r => r.arrayBuffer()).then(b => c.decodeAudioData(b)).then(b => { const s = c.createBufferSource(), g = c.createGain(); g.gain.value = .2; s.buffer = b; s.loop = true; s.connect(g).connect(this.g); s.start(); }).catch(() => {});
    }
    if (this.c.state === 'suspended' && !document.hidden) this.c.resume().catch(() => {});
  }
  couper(m) { this.muet = m; if (!m) this.demarre(); if (this.g) this.g.gain.setTargetAtTime(m ? 0 : 1, this.c.currentTime, .03); }
  pause(p) { if (this.c) p ? this.c.suspend().catch(() => {}) : this.c.resume().catch(() => {}); }
  joue(n, v = .55) {
    if (!this.c || this.c.state !== 'running') return; if (n === 'rentre') { this.note = ((this.note ?? -1) + 1) % 8; this.bip([523, 587, 659, 698, 784, 880, 988, 1047][this.note], .16, .13); return; }
    if (n === 'depart') { this.note = -1; [392, 523, 784].forEach((f, i) => this.bip(f, .12, .12, i * .09)); return; }
    const b = this.T[n]; if (!b) return; const s = this.c.createBufferSource(), g = this.c.createGain(); g.gain.value = v; s.buffer = b; s.connect(g).connect(this.g); s.start();
  }
  bip(f, d, v, apres = 0, f2 = f, forme = 'triangle') { const c = this.c, t = c.currentTime + apres, o = c.createOscillator(), g = c.createGain(); o.type = forme; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.001, t + d + .05); o.connect(g).connect(this.g); o.start(t); o.stop(t + d + .08); }
  pas() { if (this.c?.state === 'running') { this.pied = !this.pied; this.bip(this.pied ? 210 : 180, .03, .05, 0, 120); } }
  cri(e) { const x = CRIS[e]; if (!x || this.c?.state !== 'running') return; for (let i = 0; i < x[4]; i++) this.bip(x[0], x[2], x[3] === 'sine' ? .2 : .09, i * (x[2] + .06), x[1], x[3]); }
}

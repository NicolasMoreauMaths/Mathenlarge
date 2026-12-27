// Bruitages et radio. Le son part au premier appui (règle des navigateurs).
import { PISTES } from './histoire.js';
const NOMS = ['rebond', 'arceau', 'filet', 'tir', 'refus', 'buzzer', 'swish', 'parole', 'clic', 'feu', 'raquette', 'frappe', 'sifflet', 'foule', 'roule', 'quille', 'quilles', 'corde', 'plante'];
let ctx, sortie, gm, gf, ana, bandes, radio; const tampons = {};
export const son = {
  muet: false, piste: 0, marche: true, vm: .6, vf: .8, bas: false, onchange: null,
  async lancer() {
    if (ctx) { if (ctx.state === 'suspended' && !document.hidden) ctx.resume(); return; }
    ctx = new (window.AudioContext || window.webkitAudioContext)(); sortie = ctx.createGain(); sortie.gain.value = this.muet ? 0 : 1; sortie.connect(ctx.destination);
    gf = ctx.createGain(); gf.gain.value = this.vf; gf.connect(sortie); gm = ctx.createGain(); gm.gain.value = this.niveau(); gm.connect(sortie);
    ana = ctx.createAnalyser(); ana.fftSize = 256; ana.smoothingTimeConstant = .55; bandes = new Uint8Array(ana.frequencyBinCount);
    radio = new Audio(); radio.preload = 'auto'; ctx.createMediaElementSource(radio).connect(ana).connect(gm); radio.addEventListener('ended', () => this.changer(1)); if (this.marche) this.jouerPiste();
    for (const n of NOMS) fetch(`sons/${n}.mp3`).then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b)).then(b => { tampons[n] = b; }).catch(() => {});
  },
  niveau() { return this.vm * (this.bas ? .45 : 1); },
  jouerPiste() { if (!radio) return; const u = `sons/radio_${PISTES[this.piste][1]}.mp3`; if (!radio.src.endsWith(u)) radio.src = u; radio.play().catch(() => {}); this.onchange && this.onchange(); },
  changer(d) { this.piste = (this.piste + d + PISTES.length) % PISTES.length; this.marche = true; this.jouerPiste(); this.onchange && this.onchange(); },
  arreter() { this.marche = !this.marche; if (radio) this.marche ? this.jouerPiste() : radio.pause(); this.onchange && this.onchange(); },
  regler() { if (!ctx) return; const t = ctx.currentTime; gm.gain.setTargetAtTime(this.niveau(), t, .1); gf.gain.setTargetAtTime(this.vf, t, .03); sortie.gain.setTargetAtTime(this.muet ? 0 : 1, t, .03); },
  sourdine(b) { this.bas = b; this.regler(); }, couper(m) { this.muet = m; this.regler(); },
  jouer(n, vol = 1, vitesse = 1) { if (!ctx || !tampons[n]) return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = tampons[n]; s.playbackRate.value = vitesse; g.gain.value = vol; s.connect(g).connect(gf); s.start(); },
  note(i) { if (!ctx) return; const f = 440 * [1, 1.189, 1.335, 1.498, 2][i % 5], o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.24, t); g.gain.exponentialRampToValueAtTime(.001, t + .4); o.connect(g).connect(gf); o.start(t); o.stop(t + .42); },
  veille(v) { if (ctx) v ? ctx.suspend() : ctx.resume(); },
  get enMarche() { return !!radio && !radio.paused; },
  battement() { if (!ana || !this.marche || radio.paused) return 0; ana.getByteFrequencyData(bandes); const x = (bandes[0] + bandes[1] + bandes[2]) / 765; this.m = (this.m ?? x) * .97 + x * .03; return Math.min(1, Math.max(0, (x - this.m) * 5)); }
};

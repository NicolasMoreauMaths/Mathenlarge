// Sons et musique. La musique part au premier appui (règle des navigateurs).
const NOMS = ['rebond', 'arceau', 'filet', 'tir', 'refus', 'buzzer', 'swish', 'parole', 'clic', 'feu'];
const BOUCLE = 35.5555556, BPM = 108;
let ctx, sortie, gm, t0 = 0, src; const tampons = {};
export const son = {
  muet: false,
  async lancer() {
    if (ctx) { ctx.resume(); return; }
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    sortie = ctx.createGain(); sortie.gain.value = this.muet ? 0 : 1; sortie.connect(ctx.destination);
    gm = ctx.createGain(); gm.gain.value = .5; gm.connect(sortie);
    const lire = async n => { try { tampons[n] = await ctx.decodeAudioData(await (await fetch(`sons/${n}.mp3`)).arrayBuffer()); } catch (e) {} };
    NOMS.forEach(lire); await lire('musique');
    if (!tampons.musique) return;
    src = ctx.createBufferSource(); src.buffer = tampons.musique; src.loop = true; src.loopStart = .1; src.loopEnd = .1 + BOUCLE; src.connect(gm);
    t0 = ctx.currentTime + .02; src.start(t0);
  },
  jouer(n, vol = 1, vitesse = 1) {
    if (!ctx || !tampons[n]) return;
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = tampons[n]; s.playbackRate.value = vitesse; g.gain.value = vol; s.connect(g).connect(sortie); s.start();
  },
  note(i) {   // une note de plus en plus haute à chaque filet traversé
    if (!ctx) return;
    const f = 440 * [1, 1.189, 1.335, 1.498, 2][i % 5], o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
    o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.28, t); g.gain.exponentialRampToValueAtTime(.001, t + .4); o.connect(g).connect(sortie); o.start(t); o.stop(t + .42);
  },
  sourdine(bas) { if (gm) gm.gain.setTargetAtTime(bas ? .22 : .5, ctx.currentTime, .1); },
  couper(m) { this.muet = m; if (sortie) sortie.gain.setTargetAtTime(m ? 0 : 1, ctx.currentTime, .03); },
  veille(v) { if (ctx) v ? ctx.suspend() : ctx.resume(); },
  battement(t) { const x = (ctx && t0 ? ctx.currentTime - t0 : t) * BPM / 60; return Math.exp(-(((x % 1) + 1) % 1) * 5); }
};

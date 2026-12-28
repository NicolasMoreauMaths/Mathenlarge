// Sons courts en Web Audio, musiques en lecture continue.
const COURTS = 'coup1 coup2 coup3 coup4 coup5 air1 air3 air5 air7 air9 air11 feu foudre1 foudre2 surcharge garde fracas chute parade clic valide survol retour v_fight v_ready v_round_1 v_round_2 v_final_round v_you_win v_you_lose v_winner v_flawless_victory v_time v_combo_breaker v_player_1 v_player_2 v_prepare_yourself v_choose_your_character v_its_a_tie'.split(' ');
export class Sons {
  constructor(base, reglages) { this.base = base; this.r = reglages; this.b = {}; this.piste = null; }
  async charger(suivi) {
    this.ctx = new (window.AudioContext || window.webkitAudioContext)(); this.gain = this.ctx.createGain(); this.comp = this.ctx.createDynamicsCompressor(); this.gain.connect(this.comp).connect(this.ctx.destination); this.volume();
    await Promise.all(COURTS.map(async n => { try { this.b[n] = await this.ctx.decodeAudioData(await (await fetch(`${this.base}son/${n}.mp3`)).arrayBuffer()); } catch { /* un son absent ne bloque pas le jeu */ } suivi?.(); }));
  }
  volume() { if (this.gain) this.gain.gain.value = this.r.effets; if (this.piste) this.piste.volume = this.r.musique * .6; }
  reveiller() { this.ctx?.resume(); if (this.piste?.paused && !this.muet) this.piste.play().catch(() => {}); }
  jouer(n, { v = 1, h = 1, duree = 0, x = 0, debut = 0 } = {}) {
    const b = this.b[n]; if (!b || this.ctx.state !== 'running') return;
    const s = this.ctx.createBufferSource(), g = this.ctx.createGain(), p = this.ctx.createStereoPanner(), t = this.ctx.currentTime; s.buffer = b; s.playbackRate.value = h; p.pan.value = Math.max(-.6, Math.min(.6, x / 8)); g.gain.value = v;
    if (duree) { g.gain.setValueAtTime(v, t + duree * .5); g.gain.linearRampToValueAtTime(0, t + duree); }
    s.connect(g).connect(p).connect(this.gain); s.start(t, debut); if (duree) s.stop(t + duree);
  }
  voix(n) { this.jouer('v_' + n, { v: 1.1 }); }
  musique(n) {
    if (this.nom === n) return; this.nom = n; const vieille = this.piste;
    if (vieille) { const i = setInterval(() => { vieille.volume = Math.max(0, vieille.volume - .05); if (vieille.volume <= 0) { vieille.pause(); clearInterval(i); } }, 40); }
    this.piste = new Audio(`${this.base}son/${n}.mp3`); this.piste.loop = true; this.volume(); if (!this.muet) this.piste.play().catch(() => {});
  }
  silence(oui) { this.muet = oui; if (oui) { this.piste?.pause(); this.ctx?.suspend(); } else this.reveiller(); }
}
const h = () => .92 + Math.random() * .16, un = a => a[Math.random() * a.length | 0];
export const elan = (s, f, x) => s.jouer(un(f > 2 ? ['air7', 'air9'] : ['air1', 'air3', 'air5', 'air11']), { v: .5, h: h() * (f > 2 ? .85 : 1.05), x });
// Trois couches : le claquement, le corps du coup, et la basse pour les coups qui pèsent.
export const choc = (s, f, x) => {
  const c = () => un(['coup1', 'coup2', 'coup3', 'coup4', 'coup5']);
  s.jouer(c(), { v: .75 + f * .12, h: h() * [1, 1.25, 1.02, .85][f], x }); s.jouer(c(), { v: .3 + f * .15, h: h() * [1, .8, .62, .48][f], x });
  if (f > 1) s.jouer('chute', { v: .2 + f * .16, h: h() * 1.25, x }); if (f > 2) { s.jouer('fracas', { v: .55, h: h(), x }); s.jouer('fracas', { v: .5, h: .55, x }); }
};

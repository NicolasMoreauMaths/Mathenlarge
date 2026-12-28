/** Musiques et bruitages. La musique boucle en fondu ; les bruitages sont chargés au premier geste. */
const FX = "clic choix fantome juste faux ouvre ferme refus pas saut pli tourne zoom reduit onde rayon tir obus choc boum effondre chute sortie bouche cage elan etoile gagne perdu tour tick texte bouclier".split(" ");
const GAINS: Record<string, number> = { texte: .25, tick: .35, pas: .35, clic: .5, choix: .5, fantome: .5, rayon: .7, onde: .7 };
export class Sons {
  private ctx: AudioContext | null = null; private bruits = new Map<string, AudioBuffer>(); private bus: GainNode | null = null; private piste: HTMLAudioElement | null = null; private nom = ""; private voulue = "menu"; musique = .55; effets = .8; private actif = false; private racine: string;
  constructor(racine: string) { this.racine = racine; document.addEventListener("visibilitychange", () => { if (document.hidden) { this.piste?.pause(); void this.ctx?.suspend(); } else if (this.actif) { void this.piste?.play().catch(() => {}); void this.ctx?.resume(); } }); }
  /** Premier geste (ou permission du navigateur) : tout démarre. */
  reveiller(): void {
    if (!this.ctx) { try { this.ctx = new AudioContext(); } catch { return; } this.bus = this.ctx.createGain(); this.bus.gain.value = this.effets; this.bus.connect(this.ctx.destination); for (const f of FX) void fetch(`${this.racine}sons/fx/${f}.mp3`).then((r) => r.arrayBuffer()).then((b) => this.ctx!.decodeAudioData(b)).then((b) => this.bruits.set(f, b)).catch(() => {}); }
    void this.ctx.resume(); this.actif = true; if (this.piste) void this.piste.play().catch(() => {}); else this.jouer(this.voulue);
  }
  jouer(nom: string): void {
    this.voulue = nom; if (!this.actif || this.nom === nom) return; const avant = this.piste; if (avant) this.fondre(avant, 0, 700, () => avant.pause());
    const p = new Audio(`${this.racine}sons/${nom}.mp3`); p.loop = true; p.volume = 0; this.piste = p; this.nom = nom; void p.play().then(() => this.fondre(p, this.musique, 900)).catch(() => { this.nom = ""; this.piste = null; });
  }
  private fondre(a: HTMLAudioElement, v: number, ms: number, fin?: () => void): void { const d = a.volume, t0 = performance.now(); const pas = (): void => { const t = Math.min(1, (performance.now() - t0) / ms); try { a.volume = d + (v - d) * t; } catch { /* volume géré par le téléphone */ } if (t < 1) setTimeout(pas, 40); else fin?.(); }; pas(); }
  regler(musique: number, effets: number): void { this.musique = musique; this.effets = effets; if (this.piste) { this.piste.volume = musique; this.piste.muted = musique === 0; } if (this.bus) this.bus.gain.value = effets; }
  fx(nom: string, hauteur = 1): void { const b = this.bruits.get(nom); if (!b || !this.ctx || !this.bus || !this.effets) return; const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = b; s.playbackRate.value = hauteur; g.gain.value = GAINS[nom] ?? .8; s.connect(g).connect(this.bus); s.start(); }
}

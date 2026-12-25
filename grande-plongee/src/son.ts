// Sons et musiques. Rien ne se charge avant que le navigateur autorise le son (à l'ouverture ou au premier geste de l'élève).
const MUSIQUES = ["port", "plongee", "abysses"], BRUITS = ["perle", "tresor", "juste", "rate", "clic", "cran", "photo", "ouvre", "fini", "radio", "sonar", "bulles", "bulle1", "bulle2", "bulle3", "coeur", "souffle", "grogne", "rugit", "lourd", "grave", "serrure", "eau"];
export class Son {
  private c?: AudioContext; private b = new Map<string, AudioBuffer>(); private bruit?: GainNode; private mus?: GainNode; private joue?: { nom: string; n: AudioBufferSourceNode; g: GainNode }; private voulue = ""; private vb = .8; private vm = .55; private base: string;
  constructor(base: string) { this.base = base; }
  eveiller(): void {
    if (this.c) { if (this.c.state === "suspended") void this.c.resume(); return; }
    try { this.c = new AudioContext(); } catch { return; } this.bruit = this.c.createGain(); this.mus = this.c.createGain(); this.bruit.connect(this.c.destination); this.mus.connect(this.c.destination); this.regler(this.vb, this.vm);
    for (const n of BRUITS) void this.lire(n); if (this.voulue) void this.musique(this.voulue);
  }
  private async lire(n: string): Promise<AudioBuffer | undefined> { if (this.b.has(n)) return this.b.get(n); try { const u = (globalThis as { __RES?: Record<string, string> }).__RES?.[`sons/${n}.mp3`] ?? `${this.base}sons/${n}.mp3`, a = await this.c!.decodeAudioData(await (await fetch(u)).arrayBuffer()); this.b.set(n, a); return a; } catch { return undefined; } }
  regler(bruit: number, musique: number): void { this.vb = bruit; this.vm = musique; if (this.bruit) this.bruit.gain.value = bruit; if (this.mus) this.mus.gain.value = musique * .7; }
  jouer(n: string, v = 1, hauteur = 1): void { const a = this.b.get(n); if (!a || !this.c || this.vb === 0) return; const s = this.c.createBufferSource(), g = this.c.createGain(); s.buffer = a; s.playbackRate.value = hauteur; g.gain.value = v; s.connect(g).connect(this.bruit!); s.start(); }
  async musique(n: string): Promise<void> {
    this.voulue = n; if (!this.c || this.joue?.nom === n || !MUSIQUES.includes(n)) return; const a = await this.lire(n); if (!a || this.voulue !== n || this.joue?.nom === n) return; const t = this.c.currentTime, v = this.joue; if (v) { v.g.gain.setTargetAtTime(0, t, .8); v.n.stop(t + 4); }
    const s = this.c.createBufferSource(), g = this.c.createGain(); s.buffer = a; s.loop = true; g.gain.value = 0; g.gain.setTargetAtTime(1, t, 1.2); s.connect(g).connect(this.mus!); s.start(); this.joue = { nom: n, n: s, g };
  }
  pause(oui: boolean): void { if (this.c) void (oui ? this.c.suspend() : this.c.resume()); }
}

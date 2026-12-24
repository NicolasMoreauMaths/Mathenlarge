// Tous les sons sont fabriqués par le navigateur (Web Audio) : aucun fichier à charger. Rien ne joue avant le premier geste du joueur.
type Sound = "click" | "coin" | "register" | "machine" | "bell" | "alert" | "right" | "wrong" | "unlock" | "fanfare";

export function createAudio(settings: () => { volume: number; muted: boolean }) {
  let ctx: AudioContext | null = null, master: GainNode | null = null, noise: AudioBuffer | null = null;
  const level = () => { const { volume, muted } = settings(); return muted ? 0 : (volume / 100) ** 1.6 * 0.6; };
  function ready(): boolean {
    if (!level()) return false;
    try {
      if (!ctx) {
        ctx = new AudioContext(); master = ctx.createGain(); master.connect(ctx.destination);
        noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const data = noise.getChannelData(0); for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      }
      if (ctx.state === "suspended") void ctx.resume();
      master!.gain.value = level();
      return true;
    } catch { return false; } // pas de son sur cet appareil : le jeu continue
  }
  /** Une note : fréquence, départ, durée, force */
  function tone(f: number, at: number, length: number, gain: number, type: OscillatorType = "sine", slide = f) {
    const o = ctx!.createOscillator(), g = ctx!.createGain(), t = ctx!.currentTime + at;
    o.type = type; o.frequency.setValueAtTime(f, t); if (slide !== f) o.frequency.exponentialRampToValueAtTime(slide, t + length);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + length);
    o.connect(g).connect(master!); o.start(t); o.stop(t + length + 0.02);
  }
  /** Un souffle filtré : vapeur, frottement */
  function hiss(at: number, length: number, gain: number, freq: number, q = 1, type: BiquadFilterType = "bandpass", to = freq) {
    const n = ctx!.createBufferSource(), f = ctx!.createBiquadFilter(), g = ctx!.createGain(), t = ctx!.currentTime + at;
    n.buffer = noise; n.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(freq, t); f.frequency.linearRampToValueAtTime(to, t + length);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(gain, t + Math.min(0.15, length / 3)); g.gain.linearRampToValueAtTime(0.0001, t + length);
    n.connect(f).connect(g).connect(master!); n.start(t, Math.random()); n.stop(t + length + 0.02);
  }
  const SOUNDS: Record<Sound, () => void> = {
    click: () => tone(520, 0, 0.05, 0.12, "triangle", 380),
    coin: () => { const k = 1 + Math.random() * 0.12; tone(1560 * k, 0, 0.09, 0.09, "triangle"); tone(2350 * k, 0.05, 0.16, 0.07, "triangle"); },
    register: () => { hiss(0, 0.07, 0.35, 2600, 2); tone(1320, 0.07, 0.5, 0.22, "triangle"); tone(1980, 0.09, 0.6, 0.16); hiss(0.16, 0.16, 0.14, 900, 1.5); [0, 0.05, 0.11].forEach((d) => tone(3100 + d * 4000, 0.28 + d, 0.08, 0.06, "triangle")); },
    machine: () => { tone(98, 0, 1.5, 0.12, "sawtooth", 104); hiss(0.05, 1.5, 0.12, 320, 1.2); hiss(0.9, 1.3, 0.16, 3800, 0.8, "bandpass", 5200); tone(740, 2.15, 0.16, 0.08, "triangle"); },
    bell: () => { tone(1870, 0, 0.7, 0.09); tone(2490, 0.02, 0.5, 0.06); tone(1870, 0.16, 0.6, 0.06); },
    alert: () => { tone(494, 0, 0.22, 0.16, "triangle"); tone(392, 0.17, 0.34, 0.16, "triangle"); },
    right: () => [523, 659, 784].forEach((f, i) => tone(f, i * 0.09, 0.32, 0.16, "triangle")),
    wrong: () => { tone(311, 0, 0.24, 0.14, "triangle", 294); tone(262, 0.18, 0.4, 0.14, "triangle", 247); },
    unlock: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, i * 0.07, 0.4, 0.11, "triangle")),
    fanfare: () => { [523, 523, 659, 784, 1047].forEach((f, i) => tone(f, [0, 0.14, 0.28, 0.42, 0.6][i]!, i === 4 ? 0.9 : 0.2, 0.15, "triangle")); [262, 330, 392].forEach((f) => tone(f, 0.6, 0.9, 0.08)); },
  };
  return { play(name: Sound) { if (ready()) SOUNDS[name](); }, refresh() { if (master) master.gain.value = level(); } };
}
export type Audio = ReturnType<typeof createAudio>;

// Les bruits du café (sons/bruits), quelques petits airs fabriqués par le navigateur, et la radio (sons/radio). Rien ne joue avant que le navigateur l'autorise (à l'ouverture ou au premier geste).
import type { Radio, Settings } from "../schemas/index.ts";

/** Les bruits enregistrés ; plusieurs noms : on en tire un au hasard, pour ne pas lasser */
const FILES = {
  click: ["clic"], open: ["ouvre"], close: ["ferme"], pose: ["pose"], coin: ["piece1", "piece2", "piece3"], register: ["caisse"], bell: ["clochette"], steam: ["vapeur", "vapeur2"], cup: ["tasse", "couvert", "vaisselle"],
  stir: ["cuillere"], paper: ["papier"], page: ["page"], knob: ["bouton"], door: ["porte"], tools: ["outils"], hammer: ["marteau"],
} as const;
const LOUD: Partial<Record<keyof typeof FILES, number>> = { click: 0.5, open: 0.45, close: 0.45, coin: 0.32, register: 0.6, bell: 0.28, steam: 0.5, cup: 0.4, stir: 0.35, paper: 0.7, page: 0.7, pose: 0.6, door: 0.5 };
export type Sound = keyof typeof FILES | "alert" | "right" | "wrong" | "unlock" | "fanfare" | "level" | "shutter";
export const SOUND_FILES: string[] = Object.values(FILES).flat().map((f) => `sons/bruits/${f}.mp3`);

export function createAudio(settings: () => Settings, stations: Radio["stations"], changed: () => void) {
  let ctx: AudioContext | null = null, master: GainNode | null = null, tuner: GainNode | null = null, touched = false, wanted = false;
  const buffers = new Map<string, AudioBuffer | null>(), radio = new Audio(); radio.loop = true; radio.preload = "none"; let broken = false, tuned = "", fading = 0; const FADE = 0.5;
  const level = () => { const { volume, muted } = settings(); return muted ? 0 : (volume / 100) ** 1.6 * 0.9; };
  function ready(): boolean {
    if (!level() || !wake()) return false;
    master!.gain.value = level(); return true;
  }
  /** Le moteur de son du navigateur, réveillé si besoin (un appel téléphonique le met en pause) */
  function wake(): boolean {
    if (!touched) return false;
    try {
      if (!ctx) { ctx = new AudioContext(); master = ctx.createGain(); master.connect(ctx.destination); for (const f of SOUND_FILES) void fetchSound(f); }
      if (ctx.state !== "running") void ctx.resume();
      // Sur iPhone et iPad, un lecteur ignore son propre volume : la radio passe donc par un bouton de volume à part.
      if (!tuner) { const g = ctx.createGain(); g.gain.value = 0; ctx.createMediaElementSource(radio).connect(g).connect(ctx.destination); tuner = g; }
      return true;
    } catch { return false; } // pas de son sur cet appareil : le jeu continue
  }
  async function fetchSound(file: string) { if (buffers.has(file)) return; buffers.set(file, null); try { buffers.set(file, await ctx!.decodeAudioData(await (await fetch(file)).arrayBuffer())); } catch { /* ce bruit manquera, c'est tout */ } }
  function sample(name: keyof typeof FILES) {
    const list = FILES[name], file = `sons/bruits/${list[Math.floor(Math.random() * list.length)]}.mp3`, buffer = buffers.get(file); if (!buffer) return;
    const n = ctx!.createBufferSource(), g = ctx!.createGain(); n.buffer = buffer; n.playbackRate.value = 0.95 + Math.random() * 0.1; g.gain.value = LOUD[name] ?? 0.6; n.connect(g).connect(master!); n.start();
  }
  /** Une note : fréquence, départ, durée, force */
  function tone(f: number, at: number, length: number, gain: number, type: OscillatorType = "triangle", slide = f) {
    const o = ctx!.createOscillator(), g = ctx!.createGain(), t = ctx!.currentTime + at;
    o.type = type; o.frequency.setValueAtTime(f, t); if (slide !== f) o.frequency.exponentialRampToValueAtTime(slide, t + length);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + length);
    o.connect(g).connect(master!); o.start(t); o.stop(t + length + 0.02);
  }
  const TUNES: Record<Exclude<Sound, keyof typeof FILES>, () => void> = {
    alert: () => { tone(494, 0, 0.22, 0.13); tone(392, 0.17, 0.34, 0.13); },
    right: () => [523, 659, 784].forEach((f, i) => tone(f, i * 0.09, 0.32, 0.13)),
    wrong: () => { tone(311, 0, 0.24, 0.12, "triangle", 294); tone(262, 0.18, 0.4, 0.12, "triangle", 247); },
    unlock: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, i * 0.07, 0.4, 0.09)),
    shutter: () => { tone(2400, 0, 0.03, 0.12, "square", 900); tone(1500, 0.09, 0.05, 0.1, "square", 500); },
    level: () => [392, 523, 659, 784].forEach((f, i) => tone(f, i * 0.1, 0.35, 0.11)),
    fanfare: () => { [523, 523, 659, 784, 1047].forEach((f, i) => tone(f, [0, 0.14, 0.28, 0.42, 0.6][i]!, i === 4 ? 0.9 : 0.2, 0.13)); [262, 330, 392].forEach((f) => tone(f, 0.6, 0.9, 0.07)); },
  };

  // ─── La radio ───
  const station = () => stations.find((s) => s.id === settings().station) ?? stations[0]!;
  const musicLevel = () => { const { music_volume, muted, music } = settings(); return muted || !music ? 0 : (music_volume / 100) ** 1.5 * 0.7; };
  /** Monter ou baisser la radio en douceur */
  function fade(to: number, then?: () => void) {
    clearTimeout(fading); if (!ctx || !tuner) return;
    const t = ctx.currentTime; tuner.gain.cancelScheduledValues(t); tuner.gain.setValueAtTime(tuner.gain.value, t); tuner.gain.linearRampToValueAtTime(to, t + FADE);
    if (then) fading = window.setTimeout(then, FADE * 1000 + 40);
  }
  function tune() {
    if (!wanted || !musicLevel()) { if (!radio.paused) fade(0, () => { radio.pause(); changed(); }); return; }
    if (!wake() || !tuner) return;
    const s = station(); if (tuned !== s.id) { tuned = s.id; broken = false; radio.src = `sons/radio/${s.file}`; tuner.gain.cancelScheduledValues(0); tuner.gain.value = 0; }
    if (broken) return;
    fade(musicLevel()); if (radio.paused) radio.play().then(changed, () => {});
  }
  radio.addEventListener("error", () => { if (radio.src) { broken = true; changed(); } });
  // Le navigateur n'autorise le son qu'après un geste
  const first = () => { touched = true; ready(); tune(); removeEventListener("pointerup", first, true); removeEventListener("keydown", first, true); };
  addEventListener("pointerup", first, true); addEventListener("keydown", first, true);
  // Ou dès l'ouverture, si le navigateur le permet (../son-au-lancement.js)
  (window as { mlSonAuLancement?: (demarrer: () => void) => void }).mlSonAuLancement?.(first);
  document.addEventListener("visibilitychange", () => { if (document.hidden) radio.pause(); else tune(); });

  return {
    play(name: Sound) { if (!ready()) return; if (name in FILES) sample(name as keyof typeof FILES); else TUNES[name as keyof typeof TUNES](); },
    refresh() { if (master) master.gain.value = level(); tune(); },
    /** La radio s'allume quand on entre dans le café */
    radio(on: boolean) { wanted = on; tune(); },
    station, playing: () => !radio.paused && !broken, broken: () => broken,
  };
}
export type AudioKit = ReturnType<typeof createAudio>;

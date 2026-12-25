// Lecture des sons. Ce fichier ne connaît aucun son : il joue ce
// qu'audio.json associe au MOMENT signalé (cue) ou à l'AMBIANCE (scene).
// Rien n'est chargé tant que le joueur n'a pas activé le son, et rien ne
// joue avant que le navigateur l'autorise (à l'ouverture ou au premier geste).

import type { Cue, Scene } from "../schemas/audio.ts";
import { app } from "./app.ts";
import { fraction, on, onPrefsChange } from "./prefs.ts";

type Track = { id: string; el: HTMLAudioElement; base: number; level: number; target: number; gain: GainNode | null };

let ctx: AudioContext | null = null;
let sfxOut: GainNode | null = null;
let unlocked = false;
let wanted: string | null = null;
let tracks: Track[] = [];
let fading = 0;
let played = 0;
const buffers = new Map<string, AudioBuffer | "loading" | "failed">();
const last = new Map<string, number>();
/** Ouvert depuis un fichier (double-clic) : pas de fetch, on passe par des éléments audio simples. */
const plain = location.protocol === "file:";
const STEP = 50;

const url = (file: string): string => `${app.content.audio.folder}/${file}`;

function context(): AudioContext | null {
  if (plain) return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    try { ctx = new AC(); } catch { return null; }
    sfxOut = ctx.createGain();
    sfxOut.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume().catch(() => { /* le prochain geste réessaiera */ });
  return ctx;
}

function load(file: string): void {
  const c = context();
  if (!c || buffers.has(file)) return;
  buffers.set(file, "loading");
  fetch(url(file))
    .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
    .then((data) => c.decodeAudioData(data))
    .then((buf) => { buffers.set(file, buf); })
    .catch(() => { buffers.set(file, "failed"); });
}

/** Précharge les bruitages (petits fichiers) dès que le son est actif. */
function preload(): void {
  for (const s of app.content.audio.sounds) for (const f of s.files) load(f);
}

function play(file: string, volume: number, rate: number): void {
  const c = context();
  if (!c || !sfxOut) {
    const a = new Audio(url(file));
    a.volume = Math.min(1, volume);
    a.playbackRate = rate;
    void a.play().catch(() => { /* fichier absent ou lecture refusée : le jeu continue en silence */ });
    played++;
    return;
  }
  const buf = buffers.get(file);
  if (!buf) { load(file); return; }
  if (typeof buf === "string") return;
  const src = c.createBufferSource();
  const g = c.createGain();
  src.buffer = buf;
  src.playbackRate.value = rate;
  g.gain.value = volume;
  src.connect(g).connect(sfxOut);
  src.start();
  played++;
}

const active = (): boolean => on("sound") && unlocked && !document.hidden;

/** Signale un moment du jeu ; les données décident du bruitage (ou du silence). */
/** `who` : le monstre ou l'objet qui a peut-être le sien. */
export function cue(name: Cue, who?: string): void {
  if (!active()) return;
  const a = app.content.audio, deck = app.view === "game" ? app.run?.deckId : undefined;
  const id = (who && (a.enemies[who] ?? a.items[who])?.[name]) ?? (deck && a.decks[deck]?.[name]) ?? a.cues[name];
  const def = id ? app.content.audio.sounds.find((s) => s.id === id) : undefined;
  const volume = fraction("sfx_volume");
  if (!def || volume <= 0) return;
  const now = performance.now();
  if (now - (last.get(def.id) ?? -1e9) < 45) return;
  last.set(def.id, now);
  const file = def.files[Math.floor(Math.random() * def.files.length)]!;
  const rate = def.pitch ? def.pitch[0] + Math.random() * (def.pitch[1] - def.pitch[0]) : 1;
  play(file, def.volume * volume, rate);
}

function setLevel(t: Track): void {
  const v = Math.max(0, Math.min(1, t.level * t.base * fraction("music_volume")));
  if (t.gain) t.gain.gain.value = v; else t.el.volume = v;
}

function syncMusic(): void {
  const id = active() && fraction("music_volume") > 0 ? wanted : null;
  for (const t of tracks) t.target = t.id === id ? 1 : 0;
  if (id && !tracks.some((t) => t.id === id)) {
    const def = app.content.audio.music.find((m) => m.id === id);
    if (def) {
      const el = new Audio(url(def.file));
      el.loop = true;
      el.preload = "auto";
      let gain: GainNode | null = null;
      const c = context();
      // par un nœud de gain quand c'est possible : sur iPhone, le volume d'un élément audio ne se règle pas
      if (c) { try { gain = c.createGain(); c.createMediaElementSource(el).connect(gain).connect(c.destination); } catch { gain = null; } }
      const t: Track = { id, el, base: def.volume, level: 0, target: 1, gain };
      setLevel(t);
      tracks.push(t);
    }
  }
  for (const t of tracks) if (t.target > 0 && t.el.paused) void t.el.play().catch(() => { /* lecture refusée : on réessaie au prochain geste */ });
  if (!fading) fading = window.setInterval(fadeStep, STEP);
}

function fadeStep(): void {
  const step = STEP / app.content.audio.fade_ms;
  let moving = false;
  for (const t of tracks) {
    if (t.level !== t.target) { t.level = t.target > t.level ? Math.min(t.target, t.level + step) : Math.max(t.target, t.level - step); moving = true; }
    setLevel(t);
    if (t.level === 0 && t.target === 0) { t.el.pause(); t.el.removeAttribute("src"); t.el.load(); }
  }
  tracks = tracks.filter((t) => !(t.level === 0 && t.target === 0));
  if (!moving) { window.clearInterval(fading); fading = 0; }
}

/** Indique où se trouve le joueur ; les données choisissent la musique de fond. */
export function scene(name: Scene, act?: number): void {
  const rules = app.content.audio.scenes;
  const rule = rules.find((r) => r.scene === name && r.act !== undefined && r.act === act) ?? rules.find((r) => r.scene === name && r.act === undefined);
  wanted = rule?.music ?? null;
  syncMusic();
}

function refresh(): void {
  if (active()) { context(); preload(); }
  syncMusic();
}

export function initAudio(): void {
  const unlock = (): void => { unlocked = true; if (on("sound")) refresh(); };
  document.addEventListener("pointerdown", unlock, true);
  document.addEventListener("keydown", unlock, true);
  // Ou dès l'ouverture, si le navigateur le permet (../son-au-lancement.js)
  (window as { mlSonAuLancement?: (demarrer: () => void) => void }).mlSonAuLancement?.(unlock);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) for (const t of tracks) t.el.pause();
    else refresh();
  });
  onPrefsChange(refresh);
  // pour les vérifications automatiques : état du lecteur
  (window as unknown as { plumeAudio?: unknown }).plumeAudio = () => ({
    context: ctx?.state ?? null, wanted, played,
    tracks: tracks.map((t) => ({ id: t.id, level: Math.round(t.level * 100) / 100, paused: t.el.paused, time: t.el.currentTime })),
    buffers: [...buffers.values()].filter((b) => typeof b !== "string").length,
  });
}

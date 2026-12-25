// Les bruitages et la musique. Ce fichier ne connaît aucun son : il joue ce qu'audio.json (fichiers)
// et sons.json (notes) associent au MOMENT signalé ou à l'ÉCRAN affiché.
// Rien n'est téléchargé tant que le son est coupé, et rien ne joue avant que le navigateur l'autorise (à l'ouverture ou au premier geste).
import { M } from "./contexte.ts";
import { profil } from "./sauvegarde.ts";
import { jouerNotes } from "./synthe.ts";
import type { ECRANS } from "../schemas/habillage.ts";

const A = M.contenu.audio, { niveaux } = A.volumes, PAS = 50, REPETITION = 45;
type Piste = { id: string; el: HTMLAudioElement; base: number; niveau: number; but: number; gain: GainNode | null };
export type Reglage = "musique" | "bruitages";
/** Page ouverte par un double-clic sur le fichier : pas de téléchargement possible, on passe par des éléments audio */
const LOCAL = location.protocol === "file:";
let ctx: AudioContext | null = null, geste = false, voulue: string | null = null, pistes: Piste[] = [], fondu = 0, joues = 0;
const memoire = new Map<string, AudioBuffer | "attente" | "absent">(), dernier = new Map<string, number>();
const adresse = (fichier: string) => `${A.dossier}/${fichier}`;

function contexte(): AudioContext | null {
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    try { ctx = new AC(); } catch { return null; }
  }
  if (ctx.state === "suspended") ctx.resume().catch(() => { /* le prochain geste réessaiera */ });
  return ctx;
}
const actif = () => profil.son && geste && !document.hidden;

/* ── Volumes ── */
export function niveau(quoi: Reglage): number { return Math.min(niveaux.length - 1, profil.volumes?.[quoi] ?? A.volumes[quoi]); }
export const NIVEAU_MAX = niveaux.length - 1;
export function reglerNiveau(quoi: Reglage, n: number): void { profil.volumes = { ...profil.volumes, [quoi]: n }; actualiserSons(); }
const volume = (quoi: Reglage) => niveaux[niveau(quoi)]!;

/* ── Bruitages ── */
function charger(fichier: string): void {
  const c = contexte();
  if (!c || LOCAL || memoire.has(fichier)) return;
  memoire.set(fichier, "attente");
  fetch(adresse(fichier)).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status))))).then((d) => c.decodeAudioData(d))
    .then((b) => { memoire.set(fichier, b); }).catch(() => { memoire.set(fichier, "absent"); });
}
function jouerFichier(c: AudioContext, fichier: string, vol: number, hauteur: number): void {
  if (LOCAL) {
    const a = new Audio(adresse(fichier));
    a.volume = Math.min(1, vol); a.playbackRate = hauteur;
    a.play().catch(() => { /* fichier absent : le jeu continue en silence */ });
    return;
  }
  const b = memoire.get(fichier);
  if (!b) { charger(fichier); return; }
  if (typeof b === "string") return;
  const src = c.createBufferSource(), g = c.createGain();
  src.buffer = b; src.playbackRate.value = hauteur; g.gain.value = vol;
  src.connect(g); g.connect(c.destination); src.start();
  joues++;
}
/** Signale un moment du jeu. i : rang du son dans une suite qui monte (calcul des points) */
export function son(moment: string, i?: number): void {
  const vol = volume("bruitages");
  if (!actif() || !vol) return;
  try {
    const c = contexte();
    if (!c) return;
    jouerNotes(c, moment, i, vol);
    const b = A.bruitages.find((x) => x.id === A.moments[moment]), t = performance.now();
    if (!b || t - (dernier.get(b.id) ?? -1e9) < REPETITION) return;
    dernier.set(b.id, t);
    const [bas, haut] = b.hauteur ?? [1, 1];
    jouerFichier(c, b.fichiers[Math.floor(Math.random() * b.fichiers.length)]!, b.volume * vol, bas + Math.random() * (haut - bas));
  } catch { /* pas de son sur cet appareil : le jeu continue */ }
}

/* ── Musique ── */
function doser(p: Piste): void { const v = Math.min(1, p.niveau * p.base * volume("musique")); if (p.gain) p.gain.gain.value = v; else p.el.volume = v; }
function accorder(): void {
  const id = actif() && volume("musique") > 0 ? voulue : null;
  for (const p of pistes) p.but = p.id === id ? 1 : 0;
  const def = pistes.some((p) => p.id === id) ? null : A.musiques.find((m) => m.id === id);
  if (def) {
    const el = new Audio(adresse(def.fichier)), c = LOCAL ? null : contexte();
    let gain: GainNode | null = null;
    el.loop = true;
    // sur iPhone, le volume d'un élément audio ne se règle pas : on passe par un nœud de gain
    if (c) try { gain = c.createGain(); c.createMediaElementSource(el).connect(gain); gain.connect(c.destination); } catch { gain = null; }
    pistes.push({ id: def.id, el, base: def.volume, niveau: 0, but: 1, gain });
  }
  for (const p of pistes) { doser(p); if (p.but > 0 && p.el.paused) p.el.play().catch(() => { /* refusé : le prochain geste réessaiera */ }); }
  if (pistes.length && !fondu) fondu = window.setInterval(fondre, PAS);
}
function fondre(): void {
  const pas = PAS / A.fondu;
  let bouge = false;
  for (const p of pistes) {
    if (p.niveau !== p.but) { p.niveau = p.but > p.niveau ? Math.min(p.but, p.niveau + pas) : Math.max(p.but, p.niveau - pas); bouge = true; }
    doser(p);
    if (!p.niveau && !p.but) { p.el.pause(); p.el.removeAttribute("src"); p.el.load(); p.gain?.disconnect(); }
  }
  pistes = pistes.filter((p) => p.niveau || p.but);
  if (!bouge) { clearInterval(fondu); fondu = 0; }
}
/** Dit quel écran est affiché ; audio.json choisit la musique */
export function ambiance(ecran: (typeof ECRANS)[number], decor?: string): void {
  voulue = A.ambiances.find((a) => a.ecran === ecran && (!a.decor || a.decor === decor))?.musique ?? null;
  accorder();
}
/** À appeler quand un réglage du son change */
export function actualiserSons(): void {
  if (actif() && volume("bruitages") > 0) for (const b of A.bruitages) b.fichiers.forEach(charger);
  accorder();
}
export function installerSons(): void {
  const debloquer = (): void => {
    if (!geste) { geste = true; if (profil.son) actualiserSons(); return; }
    if (profil.son && (ctx?.state === "suspended" || pistes.some((p) => p.but && p.el.paused))) actualiserSons();
  };
  for (const ev of ["pointerdown", "pointerup", "keydown"]) document.addEventListener(ev, debloquer, true);
  // Ou dès l'ouverture, si le navigateur le permet (../son-au-lancement.js)
  (window as { mlSonAuLancement?: (demarrer: () => void) => void }).mlSonAuLancement?.(debloquer);
  document.addEventListener("visibilitychange", () => { if (document.hidden) for (const p of pistes) p.el.pause(); else actualiserSons(); });
}
/** Pour les essais automatiques */
export function etatSons() {
  return { contexte: ctx?.state ?? null, voulue, joues, charges: [...memoire.values()].filter((b) => typeof b !== "string").length, pistes: pistes.map((p) => ({ id: p.id, niveau: p.niveau, pause: p.el.paused, temps: p.el.currentTime })) };
}

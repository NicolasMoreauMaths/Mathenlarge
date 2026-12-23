// Petit synthétiseur : il joue les bruitages décrits dans sons.json (aucun fichier audio).
// Chaque son est fait de quelques « voix » : oscillateur → filtre → enveloppe. Tout passe
// par un compresseur (jamais de saturation) et une réverbération légère, pour un rendu
// doux même sur les haut-parleurs d'une tablette.
import { formule } from "../engine/formule.ts";
import { M } from "./contexte.ts";
import { profil } from "./sauvegarde.ts";

const S = M.contenu.sons, { sortie: SORTIE, timbres: TIMBRES } = S;
type Sortie = { ctx: BaseAudioContext; entree: GainNode; bruit: AudioBuffer };
type Voix = { f: number; dur?: number | undefined; vol?: number | undefined; quand?: number | undefined; type?: OscillatorType | undefined; att?: number | undefined; filtre?: number | undefined; glisse?: number | undefined; q?: number | undefined };
let audio: AudioContext | null = null, sortie: Sortie | null = null;

function bruitBlanc(donnees: Float32Array, forme: (i: number) => number): void { for (let i = 0; i < donnees.length; i++) donnees[i] = (Math.random() * 2 - 1) * forme(i); }
function brancher(ctx: BaseAudioContext): Sortie {
  const { compresseur: c, reverberation: r } = SORTIE;
  const maitre = ctx.createGain(), comp = ctx.createDynamicsCompressor(), echo = ctx.createGain();
  maitre.gain.value = SORTIE.volume;
  comp.threshold.value = c.seuil; comp.knee.value = c.genou; comp.ratio.value = c.rapport; comp.attack.value = c.attaque; comp.release.value = c.relache;
  const n = Math.floor(ctx.sampleRate * r.duree), salle = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let k = 0; k < 2; k++) bruitBlanc(salle.getChannelData(k), (i) => Math.pow(1 - i / n, r.extinction));
  const rev = ctx.createConvolver();
  rev.buffer = salle;
  echo.gain.value = r.volume;
  maitre.connect(comp); maitre.connect(rev); rev.connect(echo); echo.connect(comp); comp.connect(ctx.destination);
  const bruit = ctx.createBuffer(1, Math.floor(ctx.sampleRate * SORTIE.dureeBruit), ctx.sampleRate);
  bruitBlanc(bruit.getChannelData(0), () => 1);
  return { ctx, entree: maitre, bruit };
}
function voix(s: Sortie, o: Voix): void {
  if (o.f > SORTIE.frequenceMax) return;
  const { ctx } = s, t = ctx.currentTime + (o.quand || 0) + SORTIE.avance, dur = o.dur || 0.15, vol = o.vol || 0.1;
  const osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = o.type || "sine";
  osc.frequency.setValueAtTime(o.f, t);
  if (o.glisse) osc.frequency.exponentialRampToValueAtTime(o.f * o.glisse, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + (o.att || 0.006));
  g.gain.exponentialRampToValueAtTime(0.0006, t + dur);
  g.gain.linearRampToValueAtTime(0, t + dur + 0.02);
  if (o.filtre) {
    const fl = ctx.createBiquadFilter();
    fl.type = "lowpass"; fl.Q.value = 0.7;
    fl.frequency.setValueAtTime(o.filtre, t);
    fl.frequency.exponentialRampToValueAtTime(Math.max(180, o.filtre * 0.35), t + dur);
    osc.connect(fl); fl.connect(g);
  } else osc.connect(g);
  g.connect(s.entree);
  osc.start(t); osc.stop(t + dur + 0.05);
}
/** Bruit filtré : cartes qui glissent, vent */
function souffle(s: Sortie, o: Voix): void {
  const { ctx } = s, t = ctx.currentTime + (o.quand || 0) + SORTIE.avance, dur = o.dur || 0.08;
  const src = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
  src.buffer = s.bruit; src.loop = true;
  fl.type = "bandpass"; fl.Q.value = o.q || 0.8;
  fl.frequency.setValueAtTime(o.f, t);
  if (o.glisse) fl.frequency.exponentialRampToValueAtTime(o.f * o.glisse, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(o.vol || 0.08, t + (o.att || 0.01));
  g.gain.exponentialRampToValueAtTime(0.0006, t + dur);
  src.connect(fl); fl.connect(g); g.connect(s.entree);
  src.start(t, Math.random() * 0.4); src.stop(t + dur + 0.04);
}
function timbre(s: Sortie, nom: string, o: Voix): void {
  if (nom === "voix") return voix(s, o);
  if (nom === "souffle") return souffle(s, o);
  const T = TIMBRES[nom]!, vol = o.vol || T.vol, dur = o.dur || T.dur;
  for (const v of T.voix) voix(s, { ...v, f: o.f * v.f, vol: vol * v.vol, dur: v.duree ?? dur * (v.dur ?? 1), quand: o.quand });
}
/** i : rang du son dans une suite qui monte (calcul des points) */
function jouerSon(s: Sortie, nom: string, i?: number): void {
  const { depart, demiTons } = S.gamme;
  const env = { ...S.notes, gamme: depart * Math.pow(2, demiTons[Math.min(i || 0, demiTons.length - 1)]! / 12) };
  const frequence = (f: number | string): number => (typeof f === "number" ? f : formule(f)(env));
  for (const { timbre: nomTimbre, notes, pas, f, ...o } of S.bruitages[nom] ?? [])
    (notes ?? [f!]).forEach((x, k) => timbre(s, nomTimbre, { ...o, f: frequence(x), quand: (o.quand ?? 0) + k * (pas ?? 0) }));
}
export function son(nom: string, i?: number): void {
  if (!profil.son) return;
  try {
    if (!audio || !sortie) { audio = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)(); sortie = brancher(audio); }
    if (audio.state === "suspended") void audio.resume();
    jouerSon(sortie, nom, i);
  } catch { /* pas de son sur cet appareil : le jeu continue */ }
}
/** Pour les essais : calcule un son hors ligne et mesure son niveau */
export async function mesurerSon(nom: string, i?: number) {
  const ctx = new OfflineAudioContext(2, 44100 * 3, 44100);
  jouerSon(brancher(ctx), nom, i);
  const d = (await ctx.startRendering()).getChannelData(0);
  let pic = 0, carre = 0, fin = 0;
  for (let k = 0; k < d.length; k++) { const a = Math.abs(d[k]!); if (a > pic) pic = a; carre += a * a; if (a > 0.002) fin = k; }
  return { pic, rms: Math.sqrt(carre / Math.max(1, fin)), duree: fin / 44100 };
}

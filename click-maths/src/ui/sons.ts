// La musique d'ambiance et les bruits du bureau : de vrais enregistrements (dossier sons/, réglages dans sons.json).
import type { SONS } from "../schemas/jeu.ts";
import { P, contenu, nuit } from "./contexte.ts";

const S = contenu.sons, fichier = (nom: string) => `click-maths/sons/${nom}.mp3`;
const auHasard = <T>(l: T[]) => l[Math.floor(Math.random() * l.length)]!;

let audio: AudioContext | null = null, volume: GainNode, lecteur: HTMLAudioElement, moment = "";
const bruits = new Map<string, AudioBuffer>();

/** Les navigateurs n'autorisent le son qu'après un geste de l'élève : on prépare tout à ce moment-là. */
function demarrer(): void {
  if (audio) return;
  try {
    const session = (navigator as { audioSession?: { type: string } }).audioSession;
    if (session) session.type = "playback"; // iPhone : le son sort même si le petit bouton « silencieux » est mis
    audio = new AudioContext();
    volume = audio.createGain(); volume.gain.value = 0; volume.connect(audio.destination);
    lecteur = new Audio(); lecteur.preload = "none"; lecteur.onended = morceauSuivant;
    audio.createMediaElementSource(lecteur).connect(volume);
  } catch { audio = null; return; } // navigateur sans son
  for (const nom of new Set(Object.values(S.bruits).flatMap((b) => b.fichiers))) void fetch(fichier(nom)).then((r) => r.arrayBuffer()).then((d) => audio!.decodeAudioData(d)).then((d) => bruits.set(nom, d)).catch(() => {});
}
function morceauSuivant(): void {
  const liste = S.musique[(moment = nuit() ? "nuit" : "jour") as "jour" | "nuit"], autres = liste.filter((m) => !lecteur.src.endsWith(fichier(m)));
  lecteur.src = fichier(auHasard(autres.length ? autres : liste));
  void lecteur.play().catch(() => {});
}
/** Met la musique en accord avec les réglages, la page affichée, le jour et la nuit */
export function suivreMusique(): void {
  if (!audio) return;
  const joue = P.s.mus && !document.hidden, maintenant = audio.currentTime;
  volume.gain.cancelScheduledValues(maintenant); volume.gain.setTargetAtTime(joue ? S.musique.volume : 0, maintenant, joue ? 0.8 : 0.08);
  if (!joue) lecteur.pause();
  else if (!lecteur.src || moment !== (nuit() ? "nuit" : "jour")) morceauSuivant();
  else if (lecteur.paused) void lecteur.play().catch(() => {});
}
/** Un bruit ; la hauteur change un tout petit peu à chaque fois, comme en vrai */
export function bruit(nom: (typeof SONS)[number]): void {
  const { fichiers, volume: fort } = S.bruits[nom], son = bruits.get(auHasard(fichiers));
  if (!P.s.bru || !audio || audio.state !== "running" || !son) return;
  const source = audio.createBufferSource(), gain = audio.createGain();
  source.buffer = son; source.playbackRate.value = fichiers.length > 1 ? 0.94 + 0.12 * Math.random() : 1;
  gain.gain.value = fort; source.connect(gain); gain.connect(audio.destination);
  source.start();
}
export function brancherSons(): void {
  const geste = () => {
    if (!P.s.mus && !P.s.bru) return;
    const premier = !audio;
    demarrer();
    if (audio && (premier || audio.state !== "running")) void audio.resume().then(suivreMusique);
  };
  for (const e of ["pointerdown", "pointerup", "click", "keydown"]) addEventListener(e, geste, { capture: true, passive: true });
  // Ou dès l'ouverture, si le navigateur le permet (../son-au-lancement.js)
  (window as { mlSonAuLancement?: (demarrer: () => void) => void }).mlSonAuLancement?.(geste);
  document.addEventListener("visibilitychange", suivreMusique);
}

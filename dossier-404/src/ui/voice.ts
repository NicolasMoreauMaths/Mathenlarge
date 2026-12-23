// La lecture à voix haute à l'écran : les boutons « Écouter », et la lecture automatique quand elle est choisie dans les réglages.
import type { Suspect } from "../schemas/suspect.ts";
import { audio, content, game, reader, T } from "./app.ts";
import { h } from "./dom.ts";
import { icon } from "./icons.ts";

const voiceOf = (who?: Suspect) => who?.voice ?? content.voices.narrator;
/** Lecture automatique, à la suite de ce qui est déjà lu ; ne fait rien si elle n'est pas choisie */
export function speak(text: string, who?: Suspect): void { if (game.settings.read_aloud && !game.settings.muted) reader.say(text, voiceOf(who), true); }

const mark = (b: HTMLElement) => { const on = reader.reading === b.dataset.say; b.setAttribute("aria-pressed", String(on)); b.setAttribute("aria-label", T(on ? "voice.stop" : "voice.listen")); };
/** Le petit haut-parleur à côté d'un texte. Caché par les styles si la lecture n'est pas choisie ou s'il n'y a pas de voix. */
export function listenTo(text: string, who?: Suspect): HTMLButtonElement {
  const b = h("button", { type: "button", class: "say", "data-say": text, title: T("voice.listen"), onclick: () => { if (reader.reading === text) reader.stop(); else reader.say(text, voiceOf(who)); } }, icon("sound"));
  mark(b);
  return b;
}
/** Propose la lecture au tout début ; disparaît une fois choisie */
export function voiceOffer(text: string): HTMLButtonElement {
  return h("button", { type: "button", class: "btn small ghostly voice-offer", onclick: () => { game.changeSettings({ read_aloud: true, muted: false }); reader.say(text); } }, icon("sound"), T("voice.turn_on"));
}

/** Dit aux styles s'il y a une voix, et si la lecture est choisie */
export function applyVoice(): void {
  const root = document.documentElement.dataset;
  root.voice = String(reader.available); root.reading = String(!!game.settings.read_aloud);
  if (!game.settings.read_aloud || game.settings.muted) reader.stop();
}
export function watchVoice(): void {
  reader.onchange = (text) => { audio.duck(text === null ? 1 : content.voices.music_level); document.querySelectorAll<HTMLElement>(".say").forEach(mark); };
  reader.onvoices = applyVoice;
  window.addEventListener("pagehide", () => reader.stop());
  document.addEventListener("visibilitychange", () => { if (document.hidden) reader.stop(); });
  applyVoice();
}

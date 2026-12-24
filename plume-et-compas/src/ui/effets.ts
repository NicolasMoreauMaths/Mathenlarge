// Les effets de combat, côté jeu : ils arrivent après lui, dans leur propre
// fichier (effets.js). Tant qu'ils ne sont pas là, ou s'ils ne marchent pas sur
// cet appareil, le jeu garde ses animations simples.

import svgs from "virtual:assets";
import type { Creer } from "./spectacle/entree.ts";
import type { Hote } from "./spectacle/hote.ts";
import type { Spectacle } from "./spectacle/spectacle.ts";
import { app } from "./app.ts";
import { cue } from "./audio.ts";
import { reducedMotion } from "./dom.ts";
import { onPrefsChange, pref } from "./prefs.ts";

let spectacle: Spectacle | null = null;
let demande = false;

export const hoteDuJeu: Hote = { app, svgs, son: cue, niveau: () => String(pref("effects")) };
/** Les effets, s'ils sont là et voulus. */
export const effets = (): Spectacle | null => spectacle;
export const brancher = (s: Spectacle | null): void => { spectacle = s; spectacle?.monter(); };

function charger(): void {
  if (demande || pref("effects") === "aucun" || reducedMotion()) return;
  demande = true;
  const s = document.createElement("script");
  s.src = __EFFETS__;
  s.onload = () => { void (globalThis as { plumeEffets?: Creer }).plumeEffets?.(hoteDuJeu).then(brancher); };
  s.onerror = () => { demande = false; s.remove(); }; // hors connexion : on réessaiera au prochain réglage ou à la prochaine visite
  document.head.append(s);
}
/** Quand le jeu est affiché et que l'appareil souffle. */
export function initEffets(): void {
  onPrefsChange(() => { charger(); spectacle?.monter(); });
  if ("requestIdleCallback" in window) requestIdleCallback(charger, { timeout: 2500 }); else setTimeout(charger, 600);
}

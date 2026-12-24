// L'entrée du fichier effets.js : le jeu l'appelle quand il est arrivé.

import feuille from "./spectacle.css";
import { poserHote } from "./hote.ts";
import type { Hote } from "./hote.ts";
import { Spectacle } from "./spectacle.ts";

export async function creer(h: Hote): Promise<Spectacle | null> {
  poserHote(h);
  const s = await Spectacle.creer();
  if (!s) return null;
  const st = document.createElement("style");
  st.textContent = feuille;
  document.head.append(st);
  return s;
}
export type Creer = typeof creer;
(globalThis as { plumeEffets?: Creer }).plumeEffets = creer;

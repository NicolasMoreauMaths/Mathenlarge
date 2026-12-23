// Ce que l'élève écrit au tableau, touche après touche. Le texte obtenu (« 3/4 », « 2^5 ») est lu par reponse.ts.
import type { Reponses } from "../schemas/jeu.ts";
import { genre, mettreEnPage, rapport } from "./ecriture.ts";
import type { Genre } from "./ecriture.ts";

/** « ici » : l'endroit où s'écrira le prochain signe */
export type Saisie = { texte: string; ici: number };
export const VIDE: Saisie = { texte: "", ici: 0 };
const PLUS_LONG = 24;

export function taper({ texte, ici }: Saisie, signe: string): Saisie {
  if (texte.length >= PLUS_LONG) return { texte, ici };
  if (signe === "/") {
    if (texte.includes("/")) return { texte, ici: texte.length }; // deuxième appui : on passe au dénominateur
    return { texte: texte + "/", ici: /\d/.test(texte) ? texte.length + 1 : texte.length }; // rien d'écrit : on commence par le numérateur
  }
  if (signe === "^" && !/\d/.test(texte[ici - 1] ?? "")) return { texte, ici }; // une puissance de rien
  return { texte: texte.slice(0, ici) + signe + texte.slice(ici), ici: ici + 1 };
}
export function effacer({ texte, ici }: Saisie): Saisie {
  return ici ? { texte: texte.slice(0, ici - 1) + texte.slice(ici), ici: ici - 1 } : { texte: texte.slice(1), ici: 0 };
}
export function deplacer({ texte, ici }: Saisie, pas: number): Saisie { return { texte, ici: Math.max(0, Math.min(texte.length, ici + pas)) }; }

const CURSEUR = "|", TROU = `<i class="trou"></i>`;
/** La saisie comme on l'écrit à la main : une vraie barre de fraction, un exposant en haut, et une case là où il manque un nombre */
export function ecrireSaisie({ texte, ici }: Saisie, curseur = true): string {
  const complet = (s: string) => (s.replace(CURSEUR, "") ? s : TROU + s);
  const partie = (s: string) => mettreEnPage(complet(s).replace(/\^([\d|]*)/g, (_, e: string) => `<sup>${complet(e)}</sup>`)).replace(/-/g, "−").replace(/([+−×])(?=[^<]*(?:<|$))/g, (o, _, i: number, t: string) => (/[\dx)|>]/.test(t.slice(0, i).replace(CURSEUR, "").slice(-1)) ? ` ${o} ` : o));
  const s = texte.slice(0, ici) + (curseur ? CURSEUR : "") + texte.slice(ici), [haut = "", bas] = s.split("/");
  if (!texte) return s.replace(CURSEUR, `<i class="ici"></i>`);
  return (bas == null ? partie(haut) : rapport(partie(haut), partie(bas))).replace(CURSEUR, `<i class="ici"></i>`);
}

const TYPES: Record<Genre, keyof Reponses["claviers"]> = { num: "nombre", frac: "fraction", lit: "expression", fac: "factorisation", facto: "facteurs", sci: "scientifique", pow: "puissance" };
/** Le clavier d'une question. S'il y a des fractions dans l'air, on garde la touche fraction même quand le résultat est entier : le clavier ne doit rien trahir. */
export function clavierDe(q: { enonce: string; indice: string; reponse: string }): keyof Reponses["claviers"] {
  const type = TYPES[genre(q.reponse)];
  return type === "nombre" && /\d\/\d|class="fr"/.test(q.enonce + q.indice) ? "fraction" : type;
}
/** Une touche du vrai clavier → un signe du clavier affiché, ou rien */
export function signeTape(touche: string, rangees: string[]): string | null {
  const signes = rangees.join(""), voulu = ({ ".": ",", "*": "×", "−": "-", "Dead": "^", "÷": "/", ":": "/", "X": "x" } as Record<string, string>)[touche] ?? touche;
  if (voulu.length !== 1) return null;
  if (signes.includes(voulu)) return voulu;
  return voulu === "x" && signes.includes("×") ? "×" : null;
}

// Les missions données par la radio : une à la fois, choisies parmi celles que cette plongée permet vraiment.
import type { Hasard } from "./hasard.ts";

export type Sorte = "creature" | "epave" | "serie" | "perles" | "seul" | "gardien" | "pince" | "theme" | "zone" | "butin";
export interface Mission { sorte: Sorte; texte: string; court: string; but: number; fait: number; prime: number; theme?: string; finie: boolean }
export interface Possibles { zone: number; valeur: number; restantes: number; parZone: number; pinces: number; epaves: boolean; theme?: string; record: number; butin: number; deja: Sorte[] }
const ZONE = ["", "la zone du crépuscule", "la zone de minuit", "les abysses"];
export function tirer(p: Possibles, h: Hasard): Mission | undefined {
  const m = (sorte: Sorte, but: number, texte: string, court: string, k = 1, plus: Partial<Mission> = {}): Mission => ({ sorte, but, texte, court, fait: 0, finie: false, prime: Math.round((p.valeur * 2 * k) / 5) * 5, ...plus }), l: Mission[] = [];
  if (p.restantes >= 4) l.push(m("creature", 2, "photographie deux créatures", "Photographie 2 créatures"), m("serie", 4, "donne quatre bonnes réponses d'affilée", "4 bonnes réponses d'affilée", 1.25), m("seul", 4, "réussis quatre questions sans coup de pouce", "4 réussites sans coup de pouce"));
  if (p.restantes >= 3) l.push(m("perles", 40, "ramasse quarante perles en chemin", "Ramasse 40 perles en chemin"), m("gardien", 1, "fais reculer un gardien", "Fais reculer un gardien", 1.25));
  if (p.epaves && p.restantes >= p.parZone) l.push(m("epave", 1, "ouvre le coffre d'une épave", "Ouvre une épave", 1.25)); if (p.pinces >= 3 && p.restantes >= 4) l.push(m("pince", 1, "réussis une réponse avec la pince", "Réussis avec la pince"));
  if (p.theme && p.restantes >= 4) l.push(m("theme", 2, `réussis deux questions du thème « ${p.theme} »`, `2 réussites : ${p.theme}`, 1.5, { theme: p.theme }));
  if (p.zone < 3 && p.restantes > p.parZone) l.push(m("zone", 1, `descends jusqu'à ${ZONE[p.zone + 1]}`, `Atteins ${ZONE[p.zone + 1]}`));
  const but = Math.max(50, Math.ceil((p.butin + p.valeur * Math.min(6, p.restantes)) / 50) * 50); l.push(m("butin", but, `remonte avec au moins ${but} perles`, `Remonte avec ${but} perles`));
  const neuves = l.filter((x) => !p.deja.includes(x.sorte)); return neuves.length ? h.parmi(neuves) : undefined;
}

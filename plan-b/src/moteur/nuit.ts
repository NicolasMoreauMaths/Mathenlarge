/** « Nuit blanche » : une suite de quartiers tirés au hasard, de plus en plus chargés. Entre deux, on choisit une amélioration. */
import { decouper } from "./formes.ts";
import { MODULES } from "./progres.ts";
import { type Plan, monterPlan } from "./missions.ts";
import { type Etat, type Machine, type Robot, ROBOTS, hasard } from "./regles.ts";
export interface Nuit { graine: number; etage: number; equipe: Robot[]; modules: Partial<Record<Robot, string[]>>; reseau: number; pv: Partial<Record<Robot, number>>; justes: number; essais: number; reprises: number }
export const RESEAU = 6;
export const nouvelleNuit = (graine: number, equipe: Robot[]): Nuit => ({ graine, etage: 1, equipe, modules: {}, reseau: RESEAU, pv: {}, justes: 0, essais: 0, reprises: 1 });
export type Gain = { sorte: "module"; robot: Robot; id: string; nom: string; texte: string } | { sorte: "immeuble"; nom: string; texte: string } | { sorte: "repos"; nom: string; texte: string } | { sorte: "coque"; robot: Robot; nom: string; texte: string };
const melange = <T>(l: T[], h: { graine: number }): T[] => l.map((x) => [hasard(h), x] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
/** Trois améliorations au choix, jamais deux fois la même. */
export function gains(n: Nuit): Gain[] {
  const h = { graine: n.graine * 31 + n.etage * 977 }, l: Gain[] = [];
  for (const r of n.equipe) { for (const m of MODULES[r]) if (!n.modules[r]?.includes(m.id)) l.push({ sorte: "module", robot: r, id: m.id, nom: m.nom, texte: m.texte }); if (!n.modules[r]?.includes("coque")) l.push({ sorte: "coque", robot: r, nom: "Blindage", texte: `${ROBOTS[r].nom} gagne 2 points de vie.` }); }
  const d = melange(l, h).slice(0, 3); const abime = n.equipe.some((r) => (n.pv[r] ?? 9) < ROBOTS[r].pv);
  if (n.reseau < RESEAU) d[2] = { sorte: "immeuble", nom: "Reconstruire", texte: "Un immeuble perdu est rebâti." }; else if (abime || d.length < 3) d.splice(2, 1, { sorte: "repos", nom: "Révision", texte: "Tous les robots retrouvent leurs points de vie." }); return d;
}
export function prendre(n: Nuit, g: Gain): void { if (g.sorte === "module") (n.modules[g.robot] ??= []).push(g.id); else if (g.sorte === "coque") { (n.modules[g.robot] ??= []).push("coque"); if (n.pv[g.robot]) n.pv[g.robot]! += 2; } else if (g.sorte === "immeuble") n.reseau = Math.min(RESEAU, n.reseau + 1); else n.pv = {}; }
export const CIELS_NUIT = ["matin", "midi", "brume", "soir", "nuit"];
/** Le plan d'un étage : symétries, trous et immeubles tirés au hasard, toujours le même pour une graine donnée. */
export function etage(n: Nuit): Etat {
  const h = { graine: n.graine * 7 + n.etage * 7919 }, r = 4, k = 2 * r + 1, g = Array.from({ length: k }, () => Array<string>(k).fill(".")); const al = (a: number): number => Math.floor(hasard(h) * a);
  const libre = (x: number, y: number): boolean => g[y]?.[x] === "."; [[4, 4], [3, 5], [5, 5]].forEach(([x, y], i) => { if (n.equipe[i]) g[y!]![x!] = String(i + 1); });
  const mettre = (c: string, nb: number, marge: number): void => { for (let i = 0, t = 0; i < nb && t < 300; t++) { const x = marge + al(k - 2 * marge), y = marge + al(k - 2 * marge); if (!libre(x, y)) continue; let autour = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (g[y + b]?.[x + a] === c) autour++; if (autour) continue; g[y]![x] = c; i++; } };
  mettre("B", n.reseau, 1); mettre("O", 2 + al(2), 0); mettre("T", al(3), 0); decouper(g, al);
  const base: Machine[] = n.etage < 2 ? ["rampant", "mortier"] : n.etage < 4 ? ["rampant", "mortier", "tireur", "drone", "petard"] : ["mortier", "tireur", "drone", "blinde", "tireur", "petard"], tirer = (q: number): Machine[] => Array.from({ length: q }, () => base[al(base.length)]!);
  const tours = n.etage < 3 ? 3 : 4, nb = Math.min(4, 2 + Math.floor(n.etage / 3)), vagues = Array.from({ length: tours - 1 }, (_, i) => tirer(Math.min(3, 1 + Math.floor((n.etage + i) / 3))));
  const plan: Plan = { r, plan: g.map((l) => l.join("")), depart: tirer(nb), vagues, objectif: { sorte: "tenir", tours }, reseau: n.reseau, graine: (n.graine % 9973) + n.etage * 13 };
  const e = monterPlan(plan, n.equipe, n.modules); for (const u of e.unites) if (u.genre === "robot") { const v = n.pv[u.type as Robot]; if (v) u.pv = Math.min(u.max, v); } return e;
}
/** Après un étage gagné : on garde les immeubles debout et les points de vie. Un robot en panne revient avec 1 point. */
export function monterDunEtage(n: Nuit, e: Etat): void { n.reseau = e.reseau; n.pv = {}; for (const r of n.equipe) n.pv[r] = e.unites.find((u) => u.genre === "robot" && u.type === r)?.pv ?? 1; n.justes += e.justes; n.essais += e.essais; n.etage++; }
